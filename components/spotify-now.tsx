"use client";

import Link from "next/link";
import { useEffect, useState, useCallback, useRef } from "react";

interface Track {
  playing: boolean;
  title: string | null;
  artist: string | null;
  url: string;
  art?: string;
  progressMs?: number | null;
  durationMs?: number | null;
  idle?: boolean;
}

const STORAGE_KEY = "shuv_spotify_v2";
const POLL_PLAYING_MS = 3000;
const POLL_IDLE_MS = 5000;
const FETCH_TIMEOUT_MS = 4500;
const FOCUS_DEBOUNCE_MS = 800;

/** Preload & decode album art before rendering so title and avatar appear together with zero lag. */
function preloadArt(url?: string, maxWaitMs = 140): Promise<boolean> {
  if (!url || typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    const timer = window.setTimeout(() => done(true), maxWaitMs);
    const img = new window.Image();
    img.referrerPolicy = "no-referrer";
    img.onload = () => {
      window.clearTimeout(timer);
      done(true);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done(false);
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      window.clearTimeout(timer);
      done(true);
    }
  });
}

/** The official Spotify mark. */
export function SpotifyLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="#1DB954" aria-hidden="true">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.56.3z" />
    </svg>
  );
}

/**
 * Header brand slot (far left):
 * Displays real-time Spotify information (100% genuine data, zero fake placeholders):
 * - Spinning vinyl album poster disc
 * - Live status indicator (Now playing / Recently played)
 * - Song title
 * - Artist name
 */
export function SpotifyBrand() {
  const [track, setTrack] = useState<Track | null>(null);
  const [artFailed, setArtFailed] = useState(false);
  const trackRef = useRef<Track | null>(track);
  const containerRef = useRef<HTMLAnchorElement>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    trackRef.current = track;
    setArtFailed(false);
  }, [track]);

  // Clear any legacy localStorage track cache on mount so reloads always
  // reflect the exact server state instead of flashing an outdated song.
  useEffect(() => {
    try {
      localStorage.removeItem("shuv_spotify_track");
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore storage clear error */
    }
  }, []);

  const lastPollRef = useRef(0);
  const errStreakRef = useRef(0);

  const poll = useCallback(async (fresh = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    lastPollRef.current = Date.now();
    const ctrl = new AbortController();
    const abortTimer = window.setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
    try {
      const qs = fresh ? `fresh=1&_t=${Date.now()}` : `_t=${Date.now()}`;
      const res = await fetch(`/api/spotify?${qs}`, {
        cache: "no-store",
        headers: { Pragma: "no-cache" },
        signal: ctrl.signal,
      });
      window.clearTimeout(abortTimer);
      if (res.status === 501 || !res.ok) {
        errStreakRef.current = Math.min(errStreakRef.current + 1, 3);
        return;
      }

      errStreakRef.current = 0;
      const data: Track = await res.json();
      if (!data) return;

      // Handle server fallback vs genuine track
      if (data.idle) {
        if (data.art && trackRef.current?.art !== data.art) {
          await preloadArt(data.art);
        }
        setTrack((prev) => {
          if (prev?.title && !prev.idle) {
            return { ...prev, playing: false };
          }
          if (!data.title && prev?.title) {
            return { ...prev, playing: false };
          }
          return data;
        });
        return;
      }

      // Preload album art BEFORE committing track state so song text & avatar
      // appear in the exact same paint frame instead of avatar lagging behind
      if (data.art && trackRef.current?.art !== data.art) {
        await preloadArt(data.art);
      }

      // Genuine active or recently-played track from Spotify
      setTrack((prev) => {
        if (
          prev &&
          prev.title === data.title &&
          prev.artist === data.artist &&
          prev.playing === data.playing &&
          prev.art === data.art
        ) {
          trackRef.current = data;
          return prev;
        }
        return data;
      });
    } catch {
      errStreakRef.current = Math.min(errStreakRef.current + 1, 3);
      /* preserve existing track on transient network blip */
    } finally {
      window.clearTimeout(abortTimer);
      inFlightRef.current = false;
    }
  }, []);

  /**
   * RELIABLE LOW-LATENCY ADAPTIVE POLLING:
   * - Tab visible + playing: poll every 3s (plus exact track-end snap +350ms)
   * - Tab visible + idle/paused: poll every 5s
   * - Hard 4.5s fetch timeout so a hung socket never stalls polling for 30-40s
   * - Tab hidden/background: 0 polling (preserves battery & avoids Spotify 429s)
   * - Immediate `?fresh=1` sync on focus, visibility restore, or intro -> hero reveal
   */
  useEffect(() => {
    let active = true;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const getDelay = () => {
      if (errStreakRef.current > 0) {
        return Math.min(12000, 3000 * 2 ** (errStreakRef.current - 1));
      }
      const current = trackRef.current;
      let delay = current?.playing ? POLL_PLAYING_MS : POLL_IDLE_MS;

      // Smart track transition snap: if nearing end of song, poll right at track completion (+350ms)
      if (current?.playing && current.durationMs && current.progressMs !== null && current.progressMs !== undefined) {
        const remaining = current.durationMs - current.progressMs;
        if (remaining > 200 && remaining < delay) {
          delay = remaining + 350;
        }
      }
      return delay;
    };

    const scheduleNext = (delayMs: number) => {
      if (!active) return;
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => void tick(false), delayMs);
    };

    const tick = async (fresh = false) => {
      if (!active) return;
      if (document.visibilityState !== "visible") return;
      if (inFlightRef.current) return;
      if (timerId) {
        clearTimeout(timerId);
        timerId = undefined;
      }

      await poll(fresh);
      if (!active || document.visibilityState !== "visible") return;

      scheduleNext(getDelay());
    };

    // Initial live fetch immediately on mount
    void tick(true);

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        if (Date.now() - lastPollRef.current >= FOCUS_DEBOUNCE_MS) {
          void tick(true);
        } else {
          scheduleNext(getDelay());
        }
      } else {
        if (timerId) clearTimeout(timerId);
      }
    };

    // Also refresh immediately when intro curtain opens onto the Hero
    let introObserver: MutationObserver | undefined;
    const html = document.documentElement;
    if (html.dataset.intro !== "done") {
      introObserver = new MutationObserver(() => {
        if (html.dataset.intro === "done") {
          introObserver?.disconnect();
          if (document.visibilityState === "visible" && Date.now() - lastPollRef.current >= FOCUS_DEBOUNCE_MS) {
            void tick(true);
          }
        }
      });
      introObserver.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    }

    const onManualRefresh = () => {
      if (document.visibilityState === "visible") {
        void tick(true);
      }
    };

    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("shuv-spotify-refresh", onManualRefresh);

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
      introObserver?.disconnect();
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("shuv-spotify-refresh", onManualRefresh);
    };
  }, [poll]);

  const albumArtLogo = (
    <div
      className="relative size-8 shrink-0 select-none"
      aria-label="Spotify playback indicator"
    >
      {!track ? (
        <div className="size-8 animate-pulse rounded-full border border-line bg-line/70" />
      ) : track.art && !artFailed ? (
        <div
          className={`relative size-8 overflow-hidden rounded-full border border-line bg-panel shadow-sm ${
            track.playing ? "animate-[spin_8s_linear_infinite] motion-reduce:animate-none" : ""
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={track.art}
            alt={track.title || "Album art"}
            referrerPolicy="no-referrer"
            decoding="sync"
            fetchPriority="high"
            onError={() => setArtFailed(true)}
            className="size-full object-cover"
          />
          {/* Vinyl center hole */}
          <span className="absolute inset-0 m-auto size-2 rounded-full border border-black/50 bg-bg" />
        </div>
      ) : (
        <div className="flex size-8 items-center justify-center">
          <SpotifyLogo className="size-[22px] shrink-0" />
        </div>
      )}
      {track?.art && !artFailed && (
        <span className="absolute -bottom-0.5 -right-0.5 flex size-3.5 items-center justify-center rounded-full bg-black ring-1 ring-bg">
          <SpotifyLogo className="size-2.5" />
        </span>
      )}
    </div>
  );

  return (
    <Link
      ref={containerRef}
      href="/music"
      aria-label={track?.title ? `Open Music window — ${track.title} by ${track.artist}` : "Open Music window"}
      title="Open Music window"
      className="group relative flex min-w-0 shrink items-center gap-2 rounded-full border border-line/80 bg-panel/60 py-1 pl-1.5 pr-2.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_6px_20px_-10px_rgb(0_0_0/0.45)] backdrop-blur-md transition-all duration-300 select-none hover:-translate-y-[1px] hover:border-accent/55 hover:bg-panel/90 hover:shadow-[0_10px_28px_-12px_rgb(var(--accent)/0.45)] active:scale-[0.98] sm:shrink-0 sm:gap-2.5 sm:pl-1.5 sm:pr-3"
    >
      {/* Subtle pulsing Spotify glow ring when actively playing */}
      {track?.playing && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-0.5 top-1/2 size-9 -translate-y-1/2 rounded-full border border-[#1db954]/50 animate-ping motion-reduce:hidden"
        />
      )}

      {albumArtLogo}

      {track && track.title ? (
        <span className="flex min-w-0 max-w-[140px] flex-col justify-center min-[390px]:max-w-[165px] sm:max-w-[205px] lg:max-w-[235px]">
          <span className="flex items-center gap-1.5 leading-none">
            <span
              aria-hidden="true"
              className={`size-1.5 shrink-0 rounded-full ${
                track.playing ? "bg-[#1db954] motion-safe:animate-pulse" : "bg-accent"
              }`}
            />
            <span className="truncate text-[8px] font-semibold uppercase tracking-[0.16em] text-soft transition-colors group-hover:text-accent">
              {track.playing ? "Now playing" : "Last played"}
            </span>
          </span>
          <span className="mt-0.5 truncate text-[11.5px] font-bold leading-tight text-ink transition-colors group-hover:text-accent sm:text-[12.5px]">
            {track.title}
          </span>
          {track.artist && (
            <span className="hidden truncate text-[9.5px] leading-tight text-muted sm:block">
              {track.artist}
            </span>
          )}
        </span>
      ) : track ? (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
          <span>Music</span>
        </span>
      ) : (
        <span className="flex min-w-0 flex-col gap-1" aria-hidden="true">
          <span className="h-2 w-14 animate-pulse rounded bg-ink/15" />
          <span className="h-2.5 w-20 animate-pulse rounded bg-ink/15" />
        </span>
      )}

      {/* Clear clickable affordance badge inviting visitors into /music */}
      <span
        aria-hidden="true"
        className="hidden shrink-0 items-center gap-1 rounded-full border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-accent transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-bg md:inline-flex"
      >
        <span>Music</span>
        <span className="transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px">
          ↗
        </span>
      </span>
      <span
        aria-hidden="true"
        className="shrink-0 font-mono text-[10px] text-accent transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px md:hidden"
      >
        ↗
      </span>
    </Link>
  );
}
