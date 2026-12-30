"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "framer-motion";
import { SpotifyLogo } from "@/components/spotify-now";
import {
  hydrateStudioSettings,
  subscribeStudio,
  type StudioModeId,
} from "@/lib/scene-studio";

export interface SpotifyPremiumStatus {
  authenticated: boolean;
  configured: boolean;
  oauthConfigured: boolean;
  connected: boolean;
  displayName?: string;
  product?: string;
}

export interface SpotifyDevice {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  volumePercent: number | null;
}

export interface PremiumPlayerTrack {
  id: string;
  uri: string;
  title: string;
  artist: string;
  art: string;
  durationMs: number;
}

interface SdkPlaybackState {
  paused: boolean;
  position: number;
  duration: number;
  track_window?: {
    current_track?: {
      id?: string | null;
      uri?: string;
      name?: string;
      artists?: Array<{ name?: string }>;
      album?: { images?: Array<{ url?: string }> };
      duration_ms?: number;
    };
  };
}

interface SpotifySdkPlayer {
  connect: () => Promise<boolean>;
  disconnect: () => void;
  addListener: (event: string, cb: (payload: unknown) => void) => boolean;
  activateElement?: () => Promise<void>;
  togglePlay: () => Promise<void>;
  previousTrack: () => Promise<void>;
  nextTrack: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  setVolume: (volume: number) => Promise<void>;
}

declare global {
  interface Window {
    Spotify?: {
      Player: new (opts: {
        name: string;
        getOAuthToken: (cb: (token: string) => void) => void;
        volume?: number;
      }) => SpotifySdkPlayer;
    };
    onSpotifyWebPlaybackSDKReady?: () => void;
  }
}

function formatMs(ms: number): string {
  if (!ms || ms <= 0) return "0:00";
  const s = Math.floor(ms / 1000);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

const WEB_PLAYER_NAME = "Portfolio Web Player";

export function useSpotifyPremiumPlayer(
  status: SpotifyPremiumStatus,
  onTrackChange?: (track: PremiumPlayerTrack, paused: boolean) => void,
) {
  const [browserDeviceId, setBrowserDeviceId] = useState<string | null>(null);
  const [devices, setDevices] = useState<SpotifyDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [paused, setPaused] = useState(true);
  const [positionMs, setPositionMs] = useState(0);
  const [positionAnchorAt, setPositionAnchorAt] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [currentTrack, setCurrentTrack] = useState<PremiumPlayerTrack | null>(null);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const playerRef = useRef<SpotifySdkPlayer | null>(null);
  const browserDeviceIdRef = useRef<string | null>(null);
  const selectedDeviceIdRef = useRef<string | null>(null);
  const devicesRef = useRef<SpotifyDevice[]>([]);
  const lastSigRef = useRef<string>("");
  const onTrackChangeRef = useRef(onTrackChange);
  onTrackChangeRef.current = onTrackChange;

  useEffect(() => {
    selectedDeviceIdRef.current = selectedDeviceId;
  }, [selectedDeviceId]);

  const fetchFreshToken = useCallback(async (): Promise<string> => {
    const res = await fetch("/api/spotify/player?withToken=1", { cache: "no-store" });
    const data = (await res.json()) as { accessToken?: string };
    return data.accessToken || "";
  }, []);

  const refreshDevices = useCallback(async (): Promise<SpotifyDevice[]> => {
    if (!status.authenticated || !status.connected) return [];
    try {
      const res = await fetch("/api/spotify/player?state=1", { cache: "no-store" });
      const data = (await res.json()) as {
        devices?: SpotifyDevice[];
        activeDeviceId?: string | null;
      };
      if (Array.isArray(data.devices)) {
        devicesRef.current = data.devices;
        setDevices(data.devices);
        // Heal stale selectedDeviceId if it's gone from Spotify's live device list
        const curSel = selectedDeviceIdRef.current;
        const curBrowser = browserDeviceIdRef.current;
        const curSelExists =
          curSel &&
          (curSel === curBrowser || data.devices.some((d) => d.id === curSel));
        if (!curSelExists) {
          const fallback =
            (curBrowser && data.devices.some((d) => d.id === curBrowser)
              ? curBrowser
              : null) ??
            data.devices.find((d) => d.name === WEB_PLAYER_NAME)?.id ??
            curBrowser ??
            data.devices.find((d) => d.isActive)?.id ??
            data.devices[0]?.id ??
            null;
          if (fallback) {
            selectedDeviceIdRef.current = fallback;
            setSelectedDeviceId(fallback);
          }
        }
        return data.devices;
      }
    } catch {
      /* ignore */
    }
    return [];
  }, [status.authenticated, status.connected]);

  // Mount official Spotify Web Playback SDK when Pro Admin + Premium connected
  useEffect(() => {
    if (!status.authenticated || !status.connected) return;
    let disposed = false;

    const initPlayer = () => {
      if (disposed || !window.Spotify || playerRef.current) return;
      const player = new window.Spotify.Player({
        name: WEB_PLAYER_NAME,
        getOAuthToken: (cb) => {
          void fetchFreshToken().then((tok) => {
            if (tok) cb(tok);
          });
        },
        volume: 0.75,
      });

      player.addListener("ready", (payload) => {
        const p = payload as { device_id?: string };
        if (p?.device_id) {
          browserDeviceIdRef.current = p.device_id;
          setBrowserDeviceId(p.device_id);
          // Only preserve selectedDeviceId if user explicitly chose a live external device
          const curSel = selectedDeviceIdRef.current;
          const keepingExternal =
            curSel &&
            devicesRef.current.some(
              (d) => d.id === curSel && d.name !== WEB_PLAYER_NAME,
            );
          if (!keepingExternal) {
            selectedDeviceIdRef.current = p.device_id;
            setSelectedDeviceId(p.device_id);
          }
          setSdkReady(true);
          setPlayerError(null);
          void refreshDevices();
        }
      });

      player.addListener("not_ready", () => {
        setSdkReady(false);
        // Reconnect quietly if Spotify dropped the WebSocket while browser was idle
        window.setTimeout(() => {
          if (!disposed && playerRef.current) {
            void playerRef.current.connect();
          }
        }, 1200);
      });

      player.addListener("initialization_error", (payload) => {
        const p = payload as { message?: string };
        setPlayerError(p?.message || "Web Playback initialization failed.");
      });
      player.addListener("authentication_error", (payload) => {
        const p = payload as { message?: string };
        setPlayerError(p?.message || "Spotify authentication expired — reconnect.");
      });
      player.addListener("account_error", (payload) => {
        const p = payload as { message?: string };
        setPlayerError(p?.message || "Spotify Premium is required for browser playback.");
      });

      player.addListener("player_state_changed", (raw) => {
        const st = raw as SdkPlaybackState | null;
        if (!st) return;
        const isPaused = Boolean(st.paused);
        setPaused(isPaused);
        setPositionMs(st.position ?? 0);
        setPositionAnchorAt(Date.now());
        const t = st.track_window?.current_track;
        if (t?.name) {
          const nextTrack: PremiumPlayerTrack = {
            id: t.id || "",
            uri: t.uri || (t.id ? `spotify:track:${t.id}` : ""),
            title: t.name,
            artist: (t.artists ?? []).map((a) => a.name).filter(Boolean).join(", "),
            art: t.album?.images?.[0]?.url ?? "",
            durationMs: t.duration_ms ?? st.duration ?? 0,
          };
          setDurationMs(nextTrack.durationMs);
          setCurrentTrack(nextTrack);
          const sig = `${nextTrack.id}|${nextTrack.title}|${isPaused}`;
          if (sig !== lastSigRef.current) {
            lastSigRef.current = sig;
            onTrackChangeRef.current?.(nextTrack, isPaused);
            window.dispatchEvent(new CustomEvent("shuv-spotify-refresh"));
          }
        }
      });

      playerRef.current = player;
      void player.connect();
    };

    if (window.Spotify) {
      initPlayer();
    } else {
      window.onSpotifyWebPlaybackSDKReady = initPlayer;
      if (!document.getElementById("spotify-sdk-script")) {
        const script = document.createElement("script");
        script.id = "spotify-sdk-script";
        script.src = "https://sdk.scdn.co/spotify-player.js";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      disposed = true;
      if (playerRef.current) {
        playerRef.current.disconnect();
        playerRef.current = null;
      }
      browserDeviceIdRef.current = null;
      setSdkReady(false);
    };
  }, [status.authenticated, status.connected, fetchFreshToken, refreshDevices]);

  const pickTargetDeviceId = useCallback((): string | undefined => {
    const sel = selectedDeviceIdRef.current;
    const browserId = browserDeviceIdRef.current;
    const live = devicesRef.current;
    if (sel && (sel === browserId || live.some((d) => d.id === sel))) {
      return sel;
    }
    return (
      browserId ??
      live.find((d) => d.name === WEB_PLAYER_NAME)?.id ??
      live.find((d) => d.isActive)?.id ??
      live[0]?.id ??
      undefined
    );
  }, []);

  const callPlaybackApi = useCallback(
    async (payload: Record<string, unknown>, retryOn404 = true): Promise<boolean> => {
      setPlayerError(null);
      const send = async (bodyPayload: Record<string, unknown>) => {
        const res = await fetch("/api/spotify/player", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyPayload),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          resolvedDeviceId?: string | null;
          devices?: SpotifyDevice[];
        };
        return { res, data };
      };

      let { res, data } = await send({
        preferredDeviceName: WEB_PLAYER_NAME,
        ...payload,
      });

      if (res.status === 404 && retryOn404) {
        if (playerRef.current && !browserDeviceIdRef.current) {
          void playerRef.current.connect();
        }
        await new Promise((r) => setTimeout(r, 650));
        const liveList = await refreshDevices();
        const refreshedTarget =
          browserDeviceIdRef.current ??
          liveList.find((d) => d.name === WEB_PLAYER_NAME)?.id ??
          liveList.find((d) => d.isActive)?.id ??
          liveList[0]?.id;
        ({ res, data } = await send({
          preferredDeviceName: WEB_PLAYER_NAME,
          ...payload,
          ...(refreshedTarget ? { deviceId: refreshedTarget } : {}),
        }));
      }

      if (Array.isArray(data.devices)) {
        devicesRef.current = data.devices;
        setDevices(data.devices);
      }
      if (data.resolvedDeviceId) {
        selectedDeviceIdRef.current = data.resolvedDeviceId;
        setSelectedDeviceId(data.resolvedDeviceId);
      }

      if (!res.ok || !data.ok) {
        setPlayerError(data.error || "Playback command failed.");
        return false;
      }
      return true;
    },
    [refreshDevices],
  );

  const playUri = useCallback(
    async (opts: {
      uri?: string;
      contextUri?: string;
      offsetUri?: string;
      fallbackMeta?: Partial<PremiumPlayerTrack>;
    }) => {
      void playerRef.current?.activateElement?.();
      const targetDevice = pickTargetDeviceId();
      if (opts.fallbackMeta?.title) {
        const optimTrack: PremiumPlayerTrack = {
          id: opts.fallbackMeta.id || "",
          uri: opts.offsetUri || opts.uri || "",
          title: opts.fallbackMeta.title,
          artist: opts.fallbackMeta.artist || "",
          art: opts.fallbackMeta.art || "",
          durationMs: opts.fallbackMeta.durationMs || 0,
        };
        setCurrentTrack(optimTrack);
        setPositionMs(0);
        setPositionAnchorAt(Date.now());
        setDurationMs(optimTrack.durationMs);
        onTrackChangeRef.current?.(optimTrack, false);
      }
      const ok = await callPlaybackApi({
        action: "play",
        uri: opts.uri,
        contextUri: opts.contextUri,
        offsetUri: opts.offsetUri,
        deviceId: targetDevice,
      });
      if (ok) {
        setPaused(false);
        window.dispatchEvent(new CustomEvent("shuv-spotify-refresh"));
        window.setTimeout(() => void refreshDevices(), 700);
      }
      return ok;
    },
    [pickTargetDeviceId, callPlaybackApi, refreshDevices],
  );

  const togglePlay = useCallback(async () => {
    void playerRef.current?.activateElement?.();
    const targetDevice = pickTargetDeviceId();
    if (playerRef.current && sdkReady && targetDevice === browserDeviceIdRef.current) {
      try {
        await playerRef.current.togglePlay();
        return;
      } catch {
        /* fallback to REST control */
      }
    }
    const ok = await callPlaybackApi({
      action: paused ? "resume" : "pause",
      deviceId: targetDevice,
    });
    if (ok) setPaused((p) => !p);
  }, [pickTargetDeviceId, sdkReady, paused, callPlaybackApi]);

  const skipNext = useCallback(async () => {
    void playerRef.current?.activateElement?.();
    const targetDevice = pickTargetDeviceId();
    if (playerRef.current && sdkReady && targetDevice === browserDeviceIdRef.current) {
      try {
        await playerRef.current.nextTrack();
        return;
      } catch {
        /* fallback to REST */
      }
    }
    await callPlaybackApi({ action: "next", deviceId: targetDevice });
  }, [pickTargetDeviceId, sdkReady, callPlaybackApi]);

  const skipPrev = useCallback(async () => {
    void playerRef.current?.activateElement?.();
    const targetDevice = pickTargetDeviceId();
    if (playerRef.current && sdkReady && targetDevice === browserDeviceIdRef.current) {
      try {
        await playerRef.current.previousTrack();
        return;
      } catch {
        /* fallback to REST */
      }
    }
    await callPlaybackApi({ action: "previous", deviceId: targetDevice });
  }, [pickTargetDeviceId, sdkReady, callPlaybackApi]);

  const seekTo = useCallback(
    async (ms: number) => {
      const targetDevice = pickTargetDeviceId();
      setPositionMs(ms);
      setPositionAnchorAt(Date.now());
      if (playerRef.current && sdkReady && targetDevice === browserDeviceIdRef.current) {
        try {
          await playerRef.current.seek(ms);
          return;
        } catch {
          /* fallback to REST */
        }
      }
      await callPlaybackApi({
        action: "seek",
        positionMs: ms,
        deviceId: targetDevice,
      });
    },
    [pickTargetDeviceId, sdkReady, callPlaybackApi],
  );

  const changeVolume = useCallback(
    async (nextVol: number) => {
      const clamped = Math.min(1, Math.max(0, nextVol));
      setVolume(clamped);
      const targetDevice = pickTargetDeviceId();
      if (playerRef.current && sdkReady && targetDevice === browserDeviceIdRef.current) {
        try {
          await playerRef.current.setVolume(clamped);
          return;
        } catch {
          /* fallback to REST */
        }
      }
      await callPlaybackApi({
        action: "volume",
        volumePercent: Math.round(clamped * 100),
        deviceId: targetDevice,
      });
    },
    [pickTargetDeviceId, sdkReady, callPlaybackApi],
  );

  const switchDevice = useCallback(
    async (deviceId: string) => {
      selectedDeviceIdRef.current = deviceId;
      setSelectedDeviceId(deviceId);
      await callPlaybackApi({ action: "transfer", deviceId });
      window.setTimeout(() => void refreshDevices(), 600);
    },
    [callPlaybackApi, refreshDevices],
  );

  return {
    browserDeviceId,
    devices,
    selectedDeviceId,
    sdkReady,
    paused,
    positionMs,
    positionAnchorAt,
    durationMs,
    volume,
    currentTrack,
    playerError,
    playUri,
    togglePlay,
    skipNext,
    skipPrev,
    seekTo,
    changeVolume,
    switchDevice,
    refreshDevices,
    clearTrack: () => {
      if (playerRef.current && !paused) {
        void playerRef.current.togglePlay().catch(() => {});
      }
      setCurrentTrack(null);
      setPlayerError(null);
    },
  };
}

interface SpotifyPlayerContextValue {
  status: SpotifyPremiumStatus;
  refreshStatus: () => Promise<void>;
  player: ReturnType<typeof useSpotifyPremiumPlayer>;
}

const SpotifyPlayerContext = createContext<SpotifyPlayerContextValue | null>(null);

export function useSpotifyPlayerContext(): SpotifyPlayerContextValue {
  const ctx = useContext(SpotifyPlayerContext);
  if (!ctx) {
    throw new Error("useSpotifyPlayerContext must be used inside SpotifyPlayerProvider");
  }
  return ctx;
}

export function SpotifyPlayerProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SpotifyPremiumStatus>({
    authenticated: false,
    configured: false,
    oauthConfigured: false,
    connected: false,
  });
  const [studioMode, setStudioMode] = useState<StudioModeId>("classic");

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/spotify/player", { cache: "no-store" });
      if (!res.ok) return;
      const st = (await res.json()) as Partial<SpotifyPremiumStatus> & { ok?: boolean };
      if (st.ok) {
        setStatus({
          authenticated: Boolean(st.authenticated),
          configured: Boolean(st.configured),
          oauthConfigured: Boolean(st.oauthConfigured),
          connected: Boolean(st.connected),
          displayName: st.displayName,
          product: st.product,
        });
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
    const { settings } = hydrateStudioSettings();
    setStudioMode(settings.mode);
    return subscribeStudio((s) => setStudioMode(s.mode));
  }, [refreshStatus]);

  const player = useSpotifyPremiumPlayer(status);

  return (
    <SpotifyPlayerContext.Provider value={{ status, refreshStatus, player }}>
      {children}
      <SpotifyPremiumDock
        studioMode={studioMode}
        track={player.currentTrack}
        paused={player.paused}
        positionMs={player.positionMs}
        positionAnchorAt={player.positionAnchorAt}
        durationMs={player.durationMs}
        volume={player.volume}
        devices={player.devices}
        selectedDeviceId={player.selectedDeviceId}
        browserDeviceId={player.browserDeviceId}
        error={player.playerError}
        onTogglePlay={() => void player.togglePlay()}
        onNext={() => void player.skipNext()}
        onPrev={() => void player.skipPrev()}
        onSeek={(ms) => void player.seekTo(ms)}
        onVolume={(v) => void player.changeVolume(v)}
        onSelectDevice={(id) => void player.switchDevice(id)}
        onClose={() => player.clearTrack()}
      />
    </SpotifyPlayerContext.Provider>
  );
}

export function SpotifyAdminPanel({
  status,
  sdkReady,
  onClose,
  onRefreshStatus,
}: {
  status: SpotifyPremiumStatus;
  sdkReady: boolean;
  onClose: () => void;
  onRefreshStatus: () => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const rawOrigin = typeof window !== "undefined" ? window.location.origin : "";
  const origin = rawOrigin.replace("://localhost", "://127.0.0.1");

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch("/api/public-thinking/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErr(data.error || "Invalid passphrase.");
        return;
      }
      setPassword("");
      await onRefreshStatus();
    } catch {
      setErr("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLock() {
    setBusy(true);
    try {
      await fetch("/api/public-thinking/auth", { method: "DELETE" });
      await onRefreshStatus();
    } finally {
      setBusy(false);
    }
  }

  async function handleDisconnect() {
    setBusy(true);
    try {
      await fetch("/api/spotify/player", { method: "DELETE" });
      await onRefreshStatus();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="border-t border-line/70 bg-panel/75 text-ink">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs sm:px-8">
        {!status.authenticated ? (
          <form onSubmit={handleUnlock} className="flex flex-1 flex-wrap items-center gap-3">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-soft">
              Spotify Premium Admin
            </span>
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin passphrase…"
              className="min-w-[180px] flex-1 border-0 border-b border-current/25 bg-transparent px-0 py-1 text-xs text-ink placeholder:text-current/55 focus:border-accent focus:outline-none sm:max-w-xs"
            />
            <button
              type="submit"
              disabled={busy || !password}
              className="rounded-full bg-ink px-3.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-bg transition-colors hover:bg-accent disabled:opacity-40"
            >
              {busy ? "Checking…" : "Unlock"}
            </button>
            {err && <span className="text-red-500">{err}</span>}
          </form>
        ) : (
          <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-emerald-500">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                {status.connected
                  ? `Spotify ${status.product === "premium" ? "Premium" : status.product || ""} (${status.displayName || "Connected"})`
                  : "Pro Admin"}
              </span>

              {status.connected ? (
                <>
                  <span className="font-mono text-[10.5px] text-muted">
                    · {sdkReady ? "Browser Web Player ready" : "Connecting Web Player…"}
                  </span>
                  <button
                    type="button"
                    onClick={handleDisconnect}
                    disabled={busy}
                    className="font-mono text-[10.5px] text-muted underline underline-offset-4 hover:text-ink"
                  >
                    Disconnect Spotify
                  </button>
                </>
              ) : status.oauthConfigured ? (
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="/api/spotify/authorize"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3.5 py-1 font-mono text-[10.5px] font-semibold text-[#08110b] transition-opacity hover:opacity-90"
                  >
                    Connect Spotify Premium ↗
                  </a>
                  <span className="font-mono text-[10px] text-muted">
                    Redirect URI: <code>{origin}/api/spotify/callback</code>
                  </span>
                </div>
              ) : (
                <span className="font-mono text-[10.5px] text-muted">
                  Set SPOTIFY_CLIENT_ID &amp; SPOTIFY_CLIENT_SECRET first.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleLock}
              disabled={busy}
              className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted hover:text-ink"
            >
              Lock
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          Hide
        </button>
      </div>
    </div>
  );
}

function DockSeekProgress({
  paused,
  basePositionMs,
  positionAnchorAt,
  durationMs,
  trackKey,
  onSeek,
}: {
  paused: boolean;
  basePositionMs: number;
  positionAnchorAt: number;
  durationMs: number;
  trackKey: string;
  onSeek: (ms: number) => void;
}) {
  const [livePosMs, setLivePosMs] = useState(basePositionMs);

  useEffect(() => {
    setLivePosMs(basePositionMs);
  }, [basePositionMs, positionAnchorAt, trackKey]);

  useEffect(() => {
    if (paused || !durationMs) return;
    const sync = () => {
      const elapsed = positionAnchorAt > 0 ? Math.max(0, Date.now() - positionAnchorAt) : 0;
      setLivePosMs(Math.min(durationMs, basePositionMs + elapsed));
    };
    sync();
    const id = window.setInterval(sync, 500);
    return () => window.clearInterval(id);
  }, [paused, basePositionMs, positionAnchorAt, durationMs]);

  const ratio = durationMs > 0 ? Math.min(1, Math.max(0, livePosMs / durationMs)) : 0;

  return (
    <div className="space-y-1">
      <div
        role="slider"
        aria-label="Track progress"
        aria-valuemin={0}
        aria-valuemax={durationMs || 100}
        aria-valuenow={livePosMs}
        tabIndex={0}
        onClick={(e) => {
          if (!durationMs) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const r = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          onSeek(Math.round(r * durationMs));
        }}
        className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/15"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-[#1DB954] transition-transform duration-300 ease-linear"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
      <div className="flex justify-between font-mono text-[10px] text-white/45 tabular-nums">
        <span>{formatMs(livePosMs)}</span>
        <span>{formatMs(durationMs)}</span>
      </div>
    </div>
  );
}

export function SpotifyPremiumDock({
  studioMode,
  track,
  paused,
  positionMs,
  positionAnchorAt,
  durationMs,
  volume,
  devices,
  selectedDeviceId,
  browserDeviceId,
  error,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolume,
  onSelectDevice,
  onClose,
}: {
  studioMode: StudioModeId;
  track: PremiumPlayerTrack | null;
  paused: boolean;
  positionMs: number;
  positionAnchorAt: number;
  durationMs: number;
  volume: number;
  devices: SpotifyDevice[];
  selectedDeviceId: string | null;
  browserDeviceId: string | null;
  error: string | null;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (ms: number) => void;
  onVolume: (v: number) => void;
  onSelectDevice: (id: string) => void;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [minimized, setMinimized] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || (!track && !error)) return null;

  const mobileBottomClass =
    studioMode === "studio"
      ? "bottom-[max(4.6rem,calc(env(safe-area-inset-bottom)+4rem))] sm:bottom-5"
      : "bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-5";

  if (minimized && track) {
    return createPortal(
      <div
        aria-label="Spotify Premium mini player"
        className={`fixed right-3 ${mobileBottomClass} z-[92] flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0d12]/[0.96] py-1.5 pl-2 pr-2.5 text-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] sm:right-5 ${
          studioMode === "studio" ? "studio-music-font" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="flex min-w-0 items-center gap-2 text-left"
          title="Expand Spotify player"
        >
          {track.art ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={track.art} alt="" className="size-7 shrink-0 rounded-full object-cover" />
          ) : (
            <SpotifyLogo className="size-5 shrink-0" />
          )}
          <span className="max-w-[130px] truncate text-xs font-semibold text-white">
            {track.title}
          </span>
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={paused ? "Play" : "Pause"}
          className="grid size-7 shrink-0 place-items-center rounded-full bg-[#1DB954] text-xs font-bold text-[#08110b]"
        >
          {paused ? "▶" : "⏸"}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-[10px] hover:bg-white/20"
        >
          ⏭
        </button>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <AnimatePresence>
      {(track || error) && (
        <m.aside
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Spotify Premium Web Player"
          className={`fixed inset-x-3 ${mobileBottomClass} z-[92] overflow-hidden rounded-2xl border border-white/15 bg-[#0b0d12]/[0.97] text-white shadow-[0_24px_56px_-16px_rgba(0,0,0,0.85)] sm:inset-x-auto sm:right-5 sm:w-[390px] ${
            studioMode === "studio" ? "studio-music-font" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2 text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.16em] text-[#1DB954]">
              <SpotifyLogo className="size-3.5 shrink-0" />
              <span>Spotify Premium</span>
            </span>
            <div className="flex items-center gap-3">
              {pathname !== "/music" && (
                <Link
                  href="/music"
                  className="font-mono uppercase tracking-[0.14em] text-white/70 hover:text-white"
                >
                  Music ↗
                </Link>
              )}
              {track && (
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  aria-label="Minimize Spotify player"
                  className="font-mono uppercase tracking-[0.16em] text-white/55 hover:text-white"
                >
                  Min
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="font-mono uppercase tracking-[0.16em] text-white/55 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>

          <div className="space-y-3 p-4">
            {error && <p className="text-xs text-amber-400">{error}</p>}

            {track && (
              <>
                <div className="flex items-center gap-3">
                  {track.art ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={track.art}
                      alt=""
                      className="size-12 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-white/10">
                      <SpotifyLogo className="size-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-white">{track.title}</p>
                    <p className="truncate text-xs text-white/65">{track.artist}</p>
                  </div>
                </div>

                {/* Progress Seek Bar — isolated so ticks never re-render MusicPage */}
                <DockSeekProgress
                  paused={paused}
                  basePositionMs={positionMs}
                  positionAnchorAt={positionAnchorAt}
                  durationMs={durationMs}
                  trackKey={track.id || track.title}
                  onSeek={onSeek}
                />

                {/* Transport + Volume + Output Device */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous track"
                      className="grid size-8 place-items-center rounded-full bg-white/[0.07] text-xs hover:bg-white/15"
                    >
                      ⏮
                    </button>
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={paused ? "Play" : "Pause"}
                      className="grid size-9 place-items-center rounded-full bg-[#1DB954] text-sm font-bold text-[#08110b] transition-transform hover:scale-105"
                    >
                      {paused ? "▶" : "⏸"}
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next track"
                      className="grid size-8 place-items-center rounded-full bg-white/[0.07] text-xs hover:bg-white/15"
                    >
                      ⏭
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(volume * 100)}
                      onChange={(e) => onVolume(Number(e.target.value) / 100)}
                      aria-label="Volume"
                      className="w-16 accent-[#1DB954]"
                    />
                    {devices.length > 0 && (
                      <select
                        aria-label="Playback device"
                        value={selectedDeviceId || ""}
                        onChange={(e) => onSelectDevice(e.target.value)}
                        className="max-w-[125px] truncate rounded-md border border-white/15 bg-white/[0.06] px-2 py-1 font-mono text-[10px] text-white/85 focus:outline-none"
                      >
                        {devices.map((d) => (
                          <option key={d.id} value={d.id} className="bg-[#111318] text-white">
                            {d.id === browserDeviceId ? "This Browser" : d.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </m.aside>
      )}
    </AnimatePresence>,
    document.body,
  );
}
