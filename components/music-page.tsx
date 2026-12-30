"use client";

import Link from "next/link";
import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { musicConfig } from "@/data/music";
import type { MusicPayload, MusicTrack } from "@/app/api/music/route";
import type {
  SpotifyPlaylistSummary,
  SpotifyPlaylistTrack,
} from "@/app/api/spotify/playlists/route";
import { SpotifyLogo } from "@/components/spotify-now";
import {
  SpotifyAdminPanel,
  useSpotifyPlayerContext,
} from "@/components/spotify-premium-dock";
import { ThemeToggle } from "@/components/theme-toggle";
import { HairLine } from "@/components/hairline";
import { getStudioSettings, hydrateStudioSettings, subscribeStudio, type StudioModeId } from "@/lib/scene-studio";

interface BoardSong {
  id: string;
  song: string;
  artist: string;
  likes: number;
  liked?: boolean;
  createdAt: number;
}

function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return "—";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatRelative(iso: string | null): string {
  if (!iso) return "";
  const diffMs = Date.now() - Date.parse(iso);
  if (!Number.isFinite(diffMs) || diffMs < 0) return "";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

/** Crisp geometric tally bars inspired by studio setlists, styled in portfolio accent mint. */
function TallyMarks({ count }: { count: number }) {
  const capped = Math.min(count, 25);
  const groups = Math.floor(capped / 5);
  const rem = capped % 5;

  return (
    <div className="flex flex-wrap items-center gap-2.5" aria-hidden="true">
      {Array.from({ length: groups }).map((_, g) => (
        <svg key={g} viewBox="0 0 28 20" className="h-4 w-6 text-accent/85">
          {[4, 10, 16, 22].map((x) => (
            <line key={x} x1={x} y1="2" x2={x} y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          ))}
          <line x1="1" y1="16" x2="26" y2="4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ))}
      {rem > 0 && (
        <svg viewBox={`0 0 ${rem * 6 + 4} 20`} className="h-4 text-accent/85" style={{ width: `${rem * 6 + 4}px` }}>
          {Array.from({ length: rem }).map((_, i) => (
            <line key={i} x1={i * 6 + 4} y1="2" x2={i * 6 + 4} y2="18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          ))}
        </svg>
      )}
    </div>
  );
}

/** Sleek floating Spotify Embed Dock (bottom-right on desktop, full-width bottom sheet on mobile). */
function SpotifyDock({
  embed,
  onClose,
  studioMode,
}: {
  embed: { type: "track" | "playlist"; id: string; title: string; url: string } | null;
  onClose: () => void;
  studioMode: StudioModeId;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const mobileBottomClass =
    studioMode === "studio"
      ? "bottom-[max(4.6rem,calc(env(safe-area-inset-bottom)+4rem))] sm:bottom-5"
      : "bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-5";

  return createPortal(
    <AnimatePresence>
      {embed ? (
        <m.aside
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Spotify player"
          className={`fixed inset-x-3 ${mobileBottomClass} z-[90] overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d12]/[0.97] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.85)] sm:inset-x-auto sm:right-5 sm:w-[390px] ${
            studioMode === "studio" ? "studio-music-font" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 text-xs">
            <a
              href={embed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-accent"
            >
              <SpotifyLogo className="size-3.5 shrink-0" />
              <span className="truncate">{embed.title}</span>
              <span aria-hidden="true" className="shrink-0">↗</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Spotify player"
              className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="relative bg-[#121212]">
            <p className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
              Loading Spotify player…
            </p>
            <iframe
              key={`${embed.type}-${embed.id}`}
              src={`https://open.spotify.com/embed/${embed.type}/${encodeURIComponent(embed.id)}?utm_source=generator&theme=0`}
              width="100%"
              height="152"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              title={`Spotify player — ${embed.title}`}
              className="relative z-[1] block border-0 bg-transparent"
            />
          </div>
          <p className="border-t border-white/10 bg-[#0b0d12] px-4 py-1.5 text-center font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/45">
            Tap play inside Spotify to listen
          </p>
        </m.aside>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

/** Interactive Visitor Song Board modal styled in portfolio glass/surface aesthetic. */
function SongBoardModal({
  open,
  onClose,
  studioMode,
}: {
  open: boolean;
  onClose: () => void;
  studioMode: StudioModeId;
}) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [songs, setSongs] = useState<BoardSong[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(false);
  const [songInput, setSongInput] = useState("");
  const [artistInput, setArtistInput] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);
    fetch("/api/song-board", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setConfigured(Boolean(data?.configured));
        if (Array.isArray(data?.songs)) setSongs(data.songs);
      })
      .catch(() => setConfigured(false))
      .finally(() => setLoading(false));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    window.setTimeout(() => inputRef.current?.focus(), 160);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const submitSong = async (e: React.FormEvent) => {
    e.preventDefault();
    const s = songInput.trim();
    const a = artistInput.trim();
    if (!s || !a || submitting) {
      setError("Enter both a song title and artist.");
      return;
    }

    if (!configured) {
      const localEntry: BoardSong = {
        id: `local-${Date.now()}`,
        song: s,
        artist: a,
        likes: 1,
        liked: true,
        createdAt: Date.now(),
      };
      setSongs((prev) => [localEntry, ...prev]);
      setSongInput("");
      setArtistInput("");
      setError(null);
      setNotice("Preview added locally — live saving activates on production.");
      window.setTimeout(() => setNotice(null), 3200);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/song-board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ song: s, artist: a, website }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(data?.error || "Could not add song right now.");
        return;
      }
      if (Array.isArray(data.songs)) setSongs(data.songs);
      setSongInput("");
      setArtistInput("");
      setNotice("Added to the board.");
      window.setTimeout(() => setNotice(null), 2600);
    } catch {
      setError("Connection interrupted — try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleLike = async (id: string) => {
    if (!configured) {
      setSongs((prev) =>
        prev
          .map((item) =>
            item.id === id
              ? { ...item, liked: !item.liked, likes: item.liked ? Math.max(0, item.likes - 1) : item.likes + 1 }
              : item
          )
          .sort((a, b) => b.likes - a.likes || b.createdAt - a.createdAt)
      );
      return;
    }
    try {
      const res = await fetch("/api/song-board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "like", id }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.songs)) setSongs(data.songs);
    } catch {
      /* ignore transient error */
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="scroll-contain fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="The Song Board"
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`editorial-surface relative my-auto w-full max-w-2xl overflow-hidden rounded-[24px] bg-bg p-6 sm:p-8 ${
              studioMode === "studio" ? "studio-music-font" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="editorial-kicker mb-2">Community</p>
                <h3 className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                  The Song{" "}
                  <span className="font-serif font-normal italic text-accent">Board</span>
                </h3>
                <p className="mt-1.5 text-sm text-soft">
                  Put up a track I should hear. The songs people like climb to the top.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close song board"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-panel/70 text-soft transition-colors hover:border-accent/50 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form onSubmit={submitSong} className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input
                ref={inputRef}
                type="text"
                value={songInput}
                onChange={(e) => setSongInput(e.target.value)}
                maxLength={48}
                placeholder="Song title"
                aria-label="Song title"
                className="editorial-input rounded-xl px-4 py-3 text-base text-ink placeholder:text-muted sm:text-sm"
              />
              <input
                type="text"
                value={artistInput}
                onChange={(e) => setArtistInput(e.target.value)}
                maxLength={36}
                placeholder="Artist"
                aria-label="Artist"
                className="editorial-input rounded-xl px-4 py-3 text-base text-ink placeholder:text-muted sm:text-sm"
              />
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
              />
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[46px] rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-bg transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Adding…" : "Put it up"}
              </button>
            </form>

            {(error || notice) && (
              <p
                role={error ? "alert" : "status"}
                className={`mt-3 font-mono text-[11px] ${error ? "text-rose-400" : "text-accent"}`}
              >
                {error || notice}
              </p>
            )}

            <div className="mt-6 max-h-[320px] divide-y divide-line overflow-y-auto pr-1">
              {loading ? (
                <div className="space-y-3 py-4">
                  {[0, 1, 2].map((n) => (
                    <div key={n} className="h-12 animate-pulse rounded-xl bg-line/40" />
                  ))}
                </div>
              ) : songs.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted">
                  Quiet board so far — suggest the first track above.
                </p>
              ) : (
                songs.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-bold text-ink">{item.song}</p>
                      <p className="truncate text-xs text-soft">{item.artist}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <a
                        href={`https://open.spotify.com/search/${encodeURIComponent(`${item.song} ${item.artist}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent"
                      >
                        Listen ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleLike(item.id)}
                        aria-pressed={Boolean(item.liked)}
                        aria-label={`Like ${item.song} (${item.likes} likes)`}
                        className={`inline-flex min-h-[34px] min-w-[54px] items-center justify-center gap-1.5 rounded-full border px-3 font-mono text-xs transition-all active:scale-95 ${
                          item.liked
                            ? "border-accent/60 bg-accent/15 text-accent"
                            : "border-line text-soft hover:border-accent/40 hover:text-ink"
                        }`}
                      >
                        <span aria-hidden="true">{item.liked ? "♥" : "♡"}</span>
                        <span>{item.likes}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}

export function MusicPage() {
  const [data, setData] = useState<MusicPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [embed, setEmbed] = useState<{
    type: "track" | "playlist";
    id: string;
    title: string;
    url: string;
  } | null>(null);
  const [boardOpen, setBoardOpen] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [playlists, setPlaylists] = useState<SpotifyPlaylistSummary[]>([]);
  const [playlistsNeedReconnect, setPlaylistsNeedReconnect] = useState(false);
  const [playlistsLoading, setPlaylistsLoading] = useState(false);
  const [openPlaylistId, setOpenPlaylistId] = useState<string | null>(null);
  const [playlistTracks, setPlaylistTracks] = useState<
    Record<string, SpotifyPlaylistTrack[]>
  >({});
  const [restrictedPlaylists, setRestrictedPlaylists] = useState<Record<string, boolean>>({});
  const [playlistTracksLoading, setPlaylistTracksLoading] = useState<string | null>(
    null,
  );
  const {
    status: premiumStatus,
    refreshStatus: refreshPremiumStatus,
    player: premiumPlayer,
  } = useSpotifyPlayerContext();

  const load = useCallback(async (fresh = false) => {
    try {
      const qs = fresh ? `?fresh=1&_t=${Date.now()}` : "";
      const res = await fetch(`/api/music${qs}`, { cache: "no-store" });
      const json: MusicPayload = await res.json();
      setData(json);
    } catch {
      /* leave state as-is */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPlaylists = useCallback(async () => {
    setPlaylistsLoading(true);
    try {
      const res = await fetch("/api/spotify/playlists", { cache: "no-store" });
      const json = (await res.json()) as {
        ok?: boolean;
        needsReconnect?: boolean;
        playlists?: SpotifyPlaylistSummary[];
      };
      if (json.ok) {
        setPlaylistsNeedReconnect(Boolean(json.needsReconnect));
        if (Array.isArray(json.playlists)) {
          setPlaylists(json.playlists);
        }
      }
    } catch {
      /* ignore */
    } finally {
      setPlaylistsLoading(false);
    }
  }, []);

  const syncRefreshTimerRef = useRef<number | null>(null);
  const activeTrackSig = `${premiumPlayer.currentTrack?.id ?? ""}|${premiumPlayer.paused}`;
  useEffect(() => {
    if (!premiumPlayer.currentTrack) return;
    if (syncRefreshTimerRef.current !== null) {
      window.clearTimeout(syncRefreshTimerRef.current);
    }
    syncRefreshTimerRef.current = window.setTimeout(() => {
      syncRefreshTimerRef.current = null;
      void load(true);
      window.dispatchEvent(new CustomEvent("shuv-spotify-refresh"));
    }, 1100);
  }, [activeTrackSig, premiumPlayer.currentTrack, load]);

  useEffect(() => {
    void load();
    void refreshPremiumStatus();
    void loadPlaylists();

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void load(false);
      }
    }, 30_000);

    const onFocus = () => {
      if (document.visibilityState === "visible") {
        void load(false);
      }
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
      if (syncRefreshTimerRef.current !== null) {
        window.clearTimeout(syncRefreshTimerRef.current);
      }
    };
  }, [load, refreshPremiumStatus, loadPlaylists]);

  useEffect(() => {
    if (premiumStatus.connected) {
      void loadPlaylists();
    }
  }, [premiumStatus.connected, premiumStatus.authenticated, loadPlaylists]);

  const togglePlaylistExpand = async (pl: SpotifyPlaylistSummary) => {
    if (openPlaylistId === pl.id) {
      setOpenPlaylistId(null);
      return;
    }
    setOpenPlaylistId(pl.id);
    if (playlistTracks[pl.id]) return;

    setPlaylistTracksLoading(pl.id);
    try {
      const res = await fetch(
        `/api/spotify/playlists?id=${encodeURIComponent(pl.id)}`,
        { cache: "no-store" },
      );
      const json = (await res.json()) as {
        ok?: boolean;
        needsReconnect?: boolean;
        restricted?: boolean;
        tracks?: SpotifyPlaylistTrack[];
      };
      if (json.needsReconnect) {
        setPlaylistsNeedReconnect(true);
      } else if (json.restricted) {
        setRestrictedPlaylists((prev) => ({ ...prev, [pl.id]: true }));
        setPlaylistTracks((prev) => ({ ...prev, [pl.id]: [] }));
      } else if (json.ok && Array.isArray(json.tracks)) {
        setPlaylistTracks((prev) => ({ ...prev, [pl.id]: json.tracks ?? [] }));
      }
    } finally {
      setPlaylistTracksLoading(null);
    }
  };

  const playPlaylist = (pl: SpotifyPlaylistSummary) => {
    if (pl.isLikedSongs) {
      void togglePlaylistExpand(pl);
      return;
    }
    if (premiumStatus.authenticated && premiumStatus.connected && pl.uri) {
      setEmbed(null);
      void premiumPlayer.playUri({
        contextUri: pl.uri,
        fallbackMeta: {
          title: pl.name,
          artist: pl.owner || "Spotify Playlist",
          art: pl.art,
        },
      });
      return;
    }
    setEmbed({
      type: "playlist",
      id: pl.id,
      title: pl.name,
      url: pl.url,
    });
  };

  const playTrack = (
    track: Pick<MusicTrack, "id" | "title" | "url"> &
      Partial<Pick<MusicTrack, "artist" | "art" | "artLarge" | "durationMs">>,
    contextUri?: string,
  ) => {
    if (!track.id || track.id.includes("-")) {
      window.open(track.url || "https://open.spotify.com", "_blank", "noopener,noreferrer");
      return;
    }
    if (premiumStatus.authenticated && premiumStatus.connected) {
      setEmbed(null);
      const trackUri = `spotify:track:${track.id}`;
      void premiumPlayer.playUri({
        ...(contextUri
          ? { contextUri, offsetUri: trackUri }
          : { uri: trackUri }),
        fallbackMeta: {
          id: track.id,
          title: track.title,
          artist: track.artist || "",
          art: track.artLarge || track.art || "",
          durationMs: track.durationMs || 0,
        },
      });
      return;
    }
    setEmbed({
      type: "track",
      id: track.id,
      title: track.title,
      url: track.url,
    });
  };

  const [studioMode, setStudioMode] = useState<StudioModeId>("classic");

  useEffect(() => {
    const { settings } = hydrateStudioSettings();
    setStudioMode(settings.mode);
    return subscribeStudio((s) => setStudioMode(s.mode));
  }, []);

  useEffect(() => {
    if (studioMode !== "studio") {
      delete document.documentElement.dataset.studioPage;
      return;
    }
    document.documentElement.dataset.studioPage = "music";
    return () => {
      delete document.documentElement.dataset.studioPage;
    };
  }, [studioMode]);

  const rawHeroTrack = data?.nowPlaying ?? null;
  const sdkTrack = premiumPlayer.currentTrack;
  const heroTrack: MusicTrack | null = sdkTrack
    ? {
        id: sdkTrack.id || rawHeroTrack?.id || "",
        title: sdkTrack.title,
        artist: sdkTrack.artist || rawHeroTrack?.artist || "",
        album:
          rawHeroTrack?.id === sdkTrack.id
            ? rawHeroTrack.album
            : "Streaming in Spotify Premium",
        art: sdkTrack.art || rawHeroTrack?.art || "",
        artLarge: sdkTrack.art || rawHeroTrack?.artLarge || rawHeroTrack?.art || "",
        url: sdkTrack.id
          ? `https://open.spotify.com/track/${sdkTrack.id}`
          : rawHeroTrack?.url || "https://open.spotify.com",
        durationMs: sdkTrack.durationMs || rawHeroTrack?.durationMs || 0,
        playedAt: null,
        playing: !premiumPlayer.paused,
        progressMs: premiumPlayer.positionMs,
      }
    : rawHeroTrack;

  const recentTracks = data?.recentTracks ?? [];
  const regulars = data?.regulars ?? [];
  const lineup =
    musicConfig.lineupOverride.length > 0
      ? musicConfig.lineupOverride.map((name) => ({ name, count: 0, art: "", url: `https://open.spotify.com/search/${encodeURIComponent(name)}` }))
      : data?.lineup ?? [];

  const totalMins = data?.totalDurationMs ? Math.round(data.totalDurationMs / 60_000) : 0;

  return (
    <div
      className={
        studioMode === "studio"
          ? "studio-music-shell relative z-10 min-h-screen overflow-x-clip text-ink"
          : "relative z-10 min-h-screen overflow-x-clip bg-bg text-ink"
      }
    >
      {/* Clean Sticky Header aligned with Portfolio / Mode 2 Studio Aesthetic */}
      <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/95">
        <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              href={studioMode === "studio" ? "/?mode=studio" : "/"}
              className={
                studioMode === "studio"
                  ? "inline-flex items-center gap-1.5 rounded-lg border border-current/20 bg-current/[0.05] px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-current/[0.1]"
                  : "lg-glass-pill lg-glass-pill-live inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-line/70 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/55 sm:gap-2 sm:px-3.5"
              }
            >
              <span aria-hidden="true">←</span>
              <span>{studioMode === "studio" ? "Back to Journal" : "Portfolio"}</span>
            </Link>
            <div className="hidden items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted sm:flex">
              <SpotifyLogo className="size-3.5" />
              <span>{studioMode === "studio" ? "Home / Music" : "Music"}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setAdminOpen((v) => !v)}
              aria-expanded={adminOpen}
              className={
                studioMode === "studio"
                  ? `inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                      premiumStatus.authenticated && premiumStatus.connected
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                        : "border-current/15 opacity-70 hover:opacity-100"
                    }`
                  : `lg-glass-pill inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors ${
                      premiumStatus.authenticated && premiumStatus.connected
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                        : "border-line/70 text-soft hover:text-ink"
                    }`
              }
            >
              <span
                className={`size-1.5 rounded-full ${
                  premiumStatus.authenticated && premiumStatus.connected
                    ? "bg-[#1DB954]"
                    : "bg-current opacity-50"
                }`}
              />
              <span>{premiumStatus.connected ? "Premium" : "Player"}</span>
            </button>

            <button
              type="button"
              onClick={() => setBoardOpen(true)}
              className={
                studioMode === "studio"
                  ? "inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-current/20 bg-current/[0.05] px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-current/[0.12]"
                  : "lg-glass-pill inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/45 bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent backdrop-blur-md transition-colors hover:bg-accent hover:text-bg sm:px-4"
              }
            >
              <span>Suggest a song</span>
            </button>
            {studioMode !== "studio" && <ThemeToggle />}
          </div>
        </div>

        {adminOpen && (
          <SpotifyAdminPanel
            status={premiumStatus}
            sdkReady={premiumPlayer.sdkReady}
            onClose={() => setAdminOpen(false)}
            onRefreshStatus={refreshPremiumStatus}
          />
        )}
      </header>

      <main className="mood-studio relative z-10 overflow-x-clip">
        {/* HERO — Now Spinning / Playlist Showcase */}
        <section aria-label="Introduction" className="mx-auto max-w-content px-4 py-12 sm:px-8 sm:py-24">
          <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="editorial-kicker mb-3">{musicConfig.eyebrow}</p>
              <h1 className="font-display text-[clamp(2.15rem,7.2vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-ink">
                {musicConfig.title}{" "}
                <span className="font-serif font-normal italic text-accent">
                  {musicConfig.titleAccent}
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-soft sm:mt-5 sm:text-lg">
                {musicConfig.blurb}
              </p>

              {/* Live Session Stats Pill Row */}
              {!loading && data?.configured && (
                <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:mt-6 sm:gap-2.5 sm:text-[10.5px] sm:tracking-[0.18em]">
                  <span className="rounded-full border border-line bg-panel/60 px-2.5 py-1 sm:px-3">
                    {recentTracks.length} recent tracks
                  </span>
                  {totalMins > 0 && (
                    <span className="rounded-full border border-line bg-panel/60 px-2.5 py-1 sm:px-3">
                      ~{totalMins} mins logged
                    </span>
                  )}
                  <span className="rounded-full border border-line bg-panel/60 px-2.5 py-1 sm:px-3">
                    {regulars.length} top artists
                  </span>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                {heroTrack ? (
                  <button
                    type="button"
                    onClick={() => playTrack(heroTrack)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-bg transition-all hover:scale-[1.02] hover:bg-accent active:scale-[0.98] sm:min-h-[46px] sm:gap-2.5 sm:px-6 sm:text-sm"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>
                      {(premiumPlayer.currentTrack?.id || embed?.id) === heroTrack.id
                        ? "Playing now"
                        : premiumStatus.connected
                          ? "Play full track"
                          : "Play in dock"}
                    </span>
                  </button>
                ) : musicConfig.playlistId ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (premiumStatus.authenticated && premiumStatus.connected) {
                        setEmbed(null);
                        void premiumPlayer.playUri({
                          contextUri: `spotify:playlist:${musicConfig.playlistId}`,
                          fallbackMeta: { title: musicConfig.playlistLabel, artist: "Spotify Playlist" },
                        });
                      } else {
                        setEmbed({
                          type: "playlist",
                          id: musicConfig.playlistId as string,
                          title: musicConfig.playlistLabel,
                          url: `https://open.spotify.com/playlist/${musicConfig.playlistId}`,
                        });
                      }
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-bg transition-all hover:scale-[1.02] hover:bg-accent active:scale-[0.98] sm:min-h-[46px] sm:gap-2.5 sm:px-6 sm:text-sm"
                  >
                    <span aria-hidden="true">▶</span>
                    <span>Play playlist</span>
                  </button>
                ) : null}

                <a
                  href={heroTrack?.url || "https://open.spotify.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-panel/50 px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/55 hover:text-accent sm:min-h-[46px] sm:px-5 sm:text-sm"
                >
                  <SpotifyLogo className="size-4 shrink-0" />
                  <span>Open in Spotify</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            {/* Live Now Playing / Last Played Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="editorial-surface relative overflow-hidden rounded-[24px] p-5 sm:p-7">
                {loading ? (
                  <div className="space-y-4">
                    <div className="aspect-square w-full animate-pulse rounded-2xl bg-line/40" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-line/40" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-line/40" />
                  </div>
                ) : heroTrack ? (
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                        <span
                          className={`size-1.5 rounded-full ${
                            heroTrack.playing ? "bg-[#1db954] animate-pulse" : "bg-muted"
                          }`}
                          aria-hidden="true"
                        />
                        {heroTrack.playing ? "Now playing" : "Last played"}
                      </span>
                      {heroTrack.playedAt && !heroTrack.playing && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                          {formatRelative(heroTrack.playedAt)}
                        </span>
                      )}
                    </div>

                    <div className="relative overflow-hidden rounded-2xl border border-line/70 bg-panel">
                      {heroTrack.artLarge || heroTrack.art ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={heroTrack.artLarge || heroTrack.art}
                          alt={heroTrack.title}
                          referrerPolicy="no-referrer"
                          className="aspect-square w-full object-cover transition-transform duration-300 ease-out hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="grid aspect-square w-full place-items-center">
                          <SpotifyLogo className="size-16" />
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-end justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate font-display text-xl font-extrabold tracking-[-0.02em] text-ink sm:text-2xl">
                          {heroTrack.title}
                        </p>
                        <p className="mt-1 truncate text-sm text-soft">{heroTrack.artist}</p>
                        {heroTrack.album && (
                          <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                            {heroTrack.album}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => playTrack(heroTrack)}
                        aria-label={`Play ${heroTrack.title}`}
                        className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-bg shadow-lg shadow-accent/25 transition-transform hover:scale-105 active:scale-95"
                      >
                        <span aria-hidden="true" className="pl-0.5 text-sm">▶</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <SpotifyLogo className="mx-auto size-10" />
                    <p className="mt-4 font-display text-lg font-bold text-ink">
                      Spotify is quiet right now
                    </p>
                    <p className="mt-1.5 text-sm text-muted">
                      Check back once the next track starts spinning.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 01 — Recent Tracklist ("How the session goes") */}
        <section className="mood-slate py-16 sm:py-24">
          <HairLine />
          <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="editorial-kicker mb-3">01 · Tracklist</p>
                <h2 className="editorial-heading text-balance">
                  How the session{" "}
                  <span className="font-serif font-normal italic text-accent">goes</span>
                </h2>
                <p className="mt-3 max-w-lg text-sm text-soft sm:text-base">
                  {data?.historySource === "playlists"
                    ? "Tracks from my Spotify playlists while recent-history sync cools down. Tap any row to listen inside the player dock."
                    : "Recent stops straight from my Spotify history, in the order they came up. Tap any row to listen inside the player dock."}
                </p>
              </div>
              {heroTrack && (
                <button
                  type="button"
                  onClick={() => playTrack(heroTrack)}
                  className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-accent underline underline-offset-4 transition-opacity hover:opacity-80"
                >
                  Play latest track →
                </button>
              )}
            </div>

            <div className="editorial-surface overflow-hidden rounded-[22px]">
              {loading ? (
                <div className="divide-y divide-line">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-4 px-5 py-4">
                      <div className="h-10 w-10 animate-pulse rounded-lg bg-line/40" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-48 animate-pulse rounded bg-line/40" />
                        <div className="h-3 w-32 animate-pulse rounded bg-line/40" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentTracks.length === 0 ? (
                <p className="px-6 py-14 text-center text-sm text-muted">
                  No recent tracks available right now.
                </p>
              ) : (
                <ol className="divide-y divide-line">
                  {recentTracks.map((track, i) => {
                    const isActive =
                      (premiumPlayer.currentTrack?.id || embed?.id) === track.id;
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => playTrack(track)}
                          className={`group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors sm:gap-5 sm:px-6 sm:py-4 ${
                            isActive ? "bg-accent/10" : "hover:bg-panel/80"
                          }`}
                        >
                          <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-muted">
                            {String(i + 1).padStart(2, "0")}
                          </span>

                          {track.art ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={track.art}
                              alt=""
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="size-10 shrink-0 rounded-lg border border-line/70 object-cover sm:size-11"
                            />
                          ) : (
                            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line/70 bg-panel sm:size-11">
                              <SpotifyLogo className="size-5" />
                            </span>
                          )}

                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate font-display text-sm font-bold sm:text-base ${
                                isActive ? "text-accent" : "text-ink group-hover:text-accent"
                              }`}
                            >
                              {track.title}
                            </span>
                            <span className="block truncate text-xs text-soft sm:text-[13px]">
                              {track.artist}
                            </span>
                          </span>

                          <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-muted md:inline">
                            {isActive
                              ? !premiumPlayer.paused && premiumPlayer.currentTrack
                                ? "Playing now"
                                : "Active"
                              : formatRelative(track.playedAt)}
                          </span>

                          <span className="hidden shrink-0 font-mono text-xs tabular-nums text-muted sm:inline">
                            {formatDuration(track.durationMs)}
                          </span>

                          <span
                            aria-hidden="true"
                            className={`grid size-8 shrink-0 place-items-center rounded-full border text-[10px] transition-all ${
                              isActive
                                ? "border-accent bg-accent text-bg"
                                : "border-line text-soft group-hover:border-accent/60 group-hover:text-accent"
                            }`}
                          >
                            {isActive ? "♪" : "▶"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 02 — Synced Spotify Playlists */}
        {(playlists.length > 0 || playlistsNeedReconnect || playlistsLoading) && (
          <section className="mood-studio py-16 sm:py-24">
            <HairLine />
            <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="editorial-kicker mb-3">02 · Playlists</p>
                  <h2 className="editorial-heading text-balance">
                    Synced from{" "}
                    <span className="font-serif font-normal italic text-accent">
                      Spotify
                    </span>
                  </h2>
                  <p className="mt-3 max-w-lg text-sm text-soft sm:text-base">
                    Open any playlist to inspect its tracks, or hit play to stream it straight inside your browser.
                  </p>
                </div>

                {playlistsNeedReconnect && (
                  <a
                    href="/api/spotify/authorize"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.11em] text-[#08110b] transition-opacity hover:opacity-90"
                  >
                    Grant Playlist Access ↗
                  </a>
                )}
              </div>

              {playlistsNeedReconnect && playlists.length === 0 ? (
                <div className="editorial-surface rounded-[22px] p-6 sm:p-8">
                  <p className="text-sm text-soft">
                    Spotify needs one quick re-approval to include your playlist permissions (
                    <code>playlist-read-private</code>).
                  </p>
                  <a
                    href="/api/spotify/authorize"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2 text-xs font-semibold text-[#08110b] transition-opacity hover:opacity-90"
                  >
                    Reconnect Spotify Premium ↗
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {playlists.map((pl) => {
                      const isExpanded = openPlaylistId === pl.id;
                      return (
                        <div
                          key={pl.id}
                          className={`editorial-surface group flex flex-col justify-between overflow-hidden rounded-[20px] p-4 transition-colors duration-200 ${
                            isExpanded ? "ring-1 ring-accent/55" : ""
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            {pl.art ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={pl.art}
                                alt={pl.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="size-16 shrink-0 rounded-xl border border-line/70 object-cover"
                              />
                            ) : (
                              <div className="grid size-16 shrink-0 place-items-center rounded-xl border border-line/70 bg-gradient-to-br from-[#450af5]/40 to-[#c4efd9]/30">
                                <span className="text-lg text-ink">
                                  {pl.isLikedSongs ? "♥" : "♫"}
                                </span>
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <h3 className="truncate font-display text-base font-bold text-ink">
                                {pl.name}
                              </h3>
                              <p className="mt-0.5 truncate font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                                {typeof pl.trackCount === "number"
                                  ? `${pl.trackCount} ${pl.trackCount === 1 ? "track" : "tracks"}`
                                  : "Playlist"}
                                {pl.owner ? ` · ${pl.owner}` : ""}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {!pl.isLikedSongs && (
                              <button
                                type="button"
                                onClick={() => playPlaylist(pl)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-bg transition-colors hover:bg-accent"
                              >
                                <span aria-hidden="true" className="text-[10px]">▶</span>
                                <span>Play</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void togglePlaylistExpand(pl)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel/60 px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/55 hover:text-accent"
                            >
                              <span>{isExpanded ? "Hide tracks" : "View tracks"}</span>
                            </button>
                            <a
                              href={pl.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${pl.name} in Spotify`}
                              className="ml-auto font-mono text-[11px] text-muted transition-colors hover:text-accent"
                            >
                              ↗
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Expanded Playlist Tracklist — crisp GPU-only fade & slide */}
                  <AnimatePresence initial={false}>
                    {openPlaylistId && (
                      <m.div
                        key={openPlaylistId}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="editorial-surface overflow-hidden rounded-[22px]"
                      >
                      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
                        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                          {playlists.find((p) => p.id === openPlaylistId)?.name || "Playlist Tracks"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOpenPlaylistId(null)}
                          className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted hover:text-ink"
                        >
                          Close ×
                        </button>
                      </div>

                      {playlistTracksLoading === openPlaylistId ? (
                        <p className="px-5 py-8 text-center font-mono text-xs text-muted">
                          Loading tracks…
                        </p>
                      ) : (playlistTracks[openPlaylistId]?.length ?? 0) === 0 ? (
                        restrictedPlaylists[openPlaylistId] ? (
                          <div className="px-5 py-8 text-center">
                            <p className="text-sm text-muted">
                              Spotify restricts reading tracklists for playlists owned by other users.
                            </p>
                            {(() => {
                              const activePl = playlists.find((p) => p.id === openPlaylistId);
                              if (!activePl) return null;
                              return (
                                <a
                                  href={activePl.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-panel/60 px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/55 hover:text-accent"
                                >
                                  Open in Spotify ↗
                                </a>
                              );
                            })()}
                          </div>
                        ) : (
                          <p className="px-5 py-8 text-center text-sm text-muted">
                            No playable tracks found in this playlist.
                          </p>
                        )
                      ) : (
                        <ol className="divide-y divide-line">
                          {(playlistTracks[openPlaylistId] ?? []).map((t, idx) => {
                            const activePl = playlists.find((p) => p.id === openPlaylistId);
                            const isPlayingThis =
                              (premiumPlayer.currentTrack?.id || embed?.id) === t.id;
                            return (
                              <li key={`${t.id}-${idx}`}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    playTrack(
                                      {
                                        id: t.id,
                                        title: t.title,
                                        artist: t.artist,
                                        art: t.art,
                                        artLarge: t.art,
                                        url: t.url,
                                        durationMs: t.durationMs,
                                      },
                                      activePl?.uri || undefined,
                                    )
                                  }
                                  className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors sm:px-5 ${
                                    isPlayingThis ? "bg-accent/10" : "hover:bg-panel/80"
                                  }`}
                                >
                                  <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-muted">
                                    {String(idx + 1).padStart(2, "0")}
                                  </span>
                                  {t.art ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={t.art}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      loading="lazy"
                                      className="size-9 shrink-0 rounded-md border border-line/70 object-cover"
                                    />
                                  ) : null}
                                  <span className="min-w-0 flex-1">
                                    <span
                                      className={`block truncate text-sm font-semibold ${
                                        isPlayingThis ? "text-accent" : "text-ink group-hover:text-accent"
                                      }`}
                                    >
                                      {t.title}
                                    </span>
                                    <span className="block truncate text-xs text-soft">
                                      {t.artist}
                                    </span>
                                  </span>
                                  <span className="hidden shrink-0 font-mono text-xs tabular-nums text-muted sm:inline">
                                    {formatDuration(t.durationMs)}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className={`grid size-7 shrink-0 place-items-center rounded-full border text-[10px] ${
                                      isPlayingThis
                                        ? "border-accent bg-accent text-bg"
                                        : "border-line text-soft group-hover:border-accent/60 group-hover:text-accent"
                                    }`}
                                  >
                                    {isPlayingThis ? "♪" : "▶"}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </section>
        )}

        {/* SECTION 03 — The Regulars (Artist counts + tally marks) */}
        {regulars.length > 0 && (
          <section className="mood-studio py-16 sm:py-24">
            <HairLine />
            <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
              <div className="mb-10">
                <p className="editorial-kicker mb-3">03 · The Regulars</p>
                <h2 className="editorial-heading text-balance">
                  Who keeps turning{" "}
                  <span className="font-serif font-normal italic text-accent">up</span>
                </h2>
                <p className="mt-3 max-w-lg text-sm text-soft sm:text-base">
                  Counted automatically from the latest 50 Spotify plays.
                </p>
              </div>

              <div className="divide-y divide-line border-y border-line">
                {regulars.map((artist) => (
                  <div
                    key={artist.name}
                    className="grid gap-4 py-6 md:grid-cols-12 md:items-center md:gap-6"
                  >
                    <div className="min-w-0 flex items-center gap-3.5 md:col-span-4">
                      {artist.art ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={artist.art}
                          alt=""
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="size-11 shrink-0 rounded-full border border-line object-cover"
                        />
                      ) : null}
                      <h3 className="truncate font-display text-2xl font-extrabold tracking-[-0.025em] text-ink sm:text-[26px]">
                        {artist.name}
                      </h3>
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center gap-4 md:col-span-5">
                      <TallyMarks count={artist.count} />
                      <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                        {artist.count} {artist.count === 1 ? "play" : "plays"}
                      </span>
                    </div>

                    <div className="flex min-w-0 md:col-span-3 md:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          playTrack({
                            id: artist.sampleTrack.id,
                            title: artist.sampleTrack.title,
                            url: artist.sampleTrack.url,
                          })
                        }
                        className="inline-flex min-h-[38px] max-w-full items-center gap-2 rounded-full border border-line bg-panel/60 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        <span aria-hidden="true" className="text-[10px]">▶</span>
                        <span className="truncate">{artist.sampleTrack.title}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 03 — My Line-Up (Staggered editorial artist cards) */}
        {lineup.length > 0 && (
          <section className="mood-night py-16 sm:py-24">
            <HairLine />
            <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
              <div className="mb-10">
                <p className="editorial-kicker mb-3">04 · Line-Up</p>
                <h2 className="editorial-heading text-balance">
                  Always in{" "}
                  <span className="font-serif font-normal italic text-accent">rotation</span>
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {lineup.map((artist, i) => {
                  const wide = i === 0 || i === 5 || i === 6 || i === 7;
                  return (
                    <a
                      key={artist.name}
                      href={artist.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`editorial-surface group relative flex min-h-[150px] flex-col justify-between overflow-hidden rounded-[22px] p-6 transition-transform duration-200 ease-out hover:-translate-y-0.5 ${
                        wide ? "sm:col-span-2" : ""
                      }`}
                    >
                      {artist.art ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={artist.art}
                            alt=""
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 size-full object-cover opacity-[0.14] transition-opacity duration-200 group-hover:opacity-[0.22]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/55 to-bg/30"
                          />
                        </>
                      ) : null}

                      <div className="relative z-[1] flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-mono text-[10px] text-muted transition-colors group-hover:text-accent">
                          ↗
                        </span>
                      </div>

                      <div className="relative z-[1] mt-6">
                        <p className="font-display text-2xl font-extrabold tracking-[-0.03em] text-ink transition-colors group-hover:text-accent sm:text-3xl">
                          {artist.name}
                        </p>
                        {artist.count > 0 && (
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-soft">
                            {artist.count} recent {artist.count === 1 ? "play" : "plays"}
                          </p>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* OPTIONAL — Curated Videos (only renders once configured in data/music.ts) */}
        {musicConfig.videos.length > 0 && (
          <section className="mood-slate py-16 sm:py-24">
            <HairLine />
            <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
              <p className="editorial-kicker mb-3">04 · Videos</p>
              <h2 className="editorial-heading mb-10 text-balance">
                Worth <span className="font-serif font-normal italic text-accent">watching</span>
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                {musicConfig.videos.map((v) => {
                  const playing = playingVideoId === v.youtubeId;
                  return (
                    <div key={v.youtubeId} className="editorial-surface overflow-hidden rounded-[22px]">
                      <div className="relative aspect-video bg-black">
                        {playing ? (
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0`}
                            title={`${v.title} by ${v.artist}`}
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                            className="size-full border-0"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPlayingVideoId(v.youtubeId)}
                            className="group relative grid size-full place-items-center"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`}
                              alt={`${v.title} thumbnail`}
                              className="absolute inset-0 size-full object-cover opacity-75 transition-transform duration-700 group-hover:scale-105"
                            />
                            <span className="relative grid size-14 place-items-center rounded-full bg-accent text-bg shadow-xl transition-transform group-hover:scale-110">
                              ▶
                            </span>
                          </button>
                        )}
                      </div>
                      <div className="p-6">
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                          {v.artist}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold text-ink">{v.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-soft">{v.note}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* OPTIONAL — Live Concerts Wishlist (only renders once configured in data/music.ts) */}
        {(musicConfig.concerts.been.length > 0 || musicConfig.concerts.next.length > 0) && (
          <section className="mood-studio py-16 sm:py-24">
            <HairLine />
            <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
              <p className="editorial-kicker mb-3">Live</p>
              <h2 className="editorial-heading mb-10 text-balance">
                Concerts <span className="font-serif font-normal italic text-accent">wishlist</span>
              </h2>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="editorial-surface rounded-[22px] p-6 sm:p-8">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-accent">Been</p>
                  <ul className="mt-4 divide-y divide-line">
                    {musicConfig.concerts.been.map((c) => (
                      <li key={c.name} className="flex items-center gap-3 py-3.5">
                        <span className="text-accent" aria-hidden="true">✓</span>
                        <span className="font-display text-lg font-bold text-ink">{c.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="editorial-surface rounded-[22px] p-6 sm:p-8">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-muted">Next</p>
                  <ul className="mt-4 divide-y divide-line">
                    {musicConfig.concerts.next.map((c) => (
                      <li key={c.name} className="py-3.5">
                        <p className="font-display text-lg font-bold text-ink">{c.name}</p>
                        {c.note && <p className="mt-0.5 text-xs text-muted">{c.note}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CLOSING CTA — Open The Song Board */}
        <section className="py-20 sm:py-28">
          <HairLine />
          <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
            <div className="editorial-surface rounded-[26px] px-6 py-12 text-center sm:px-12 sm:py-16">
              <p className="editorial-kicker mb-3">Drop a recommendation</p>
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl">
                Got a track I should{" "}
                <span className="font-serif font-normal italic text-accent">hear?</span>
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-soft sm:text-base">
                Put any song on the board — any genre, any mood. The ones visitors like climb right to the top.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setBoardOpen(true)}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-bg transition-all hover:scale-[1.02] hover:brightness-105 active:scale-[0.98]"
                >
                  <span>Open the Song Board</span>
                  <span aria-hidden="true">→</span>
                </button>
                <Link
                  href={studioMode === "studio" ? "/?mode=studio" : "/"}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-line bg-panel/60 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/55 hover:text-accent"
                >
                  <span>{studioMode === "studio" ? "← Back to Journal" : "← Back to portfolio"}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={`relative z-10 border-t border-line py-8 text-center font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted ${studioMode === "studio" ? "pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] md:pb-8" : "pb-[max(2rem,env(safe-area-inset-bottom))]"}`}>
        Powered live by Spotify · Tracks belong to their creators
      </footer>

      <SpotifyDock embed={embed} onClose={() => setEmbed(null)} studioMode={studioMode} />
      <SongBoardModal open={boardOpen} onClose={() => setBoardOpen(false)} studioMode={studioMode} />
    </div>
  );
}
