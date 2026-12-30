/* ============================================================
   /api/spotify — real-time now-playing for the header/footer widget.
   ============================================================ */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { Redis } from "@upstash/redis";
import { getValidSpotifyPlayerAuth } from "@/lib/spotify-player";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

const REDIS_CACHE_KEY = "shuv:spotify:cache";
const REDIS_LAST_KEY = "shuv:spotify:last_track";
const REDIS_RP_AT_KEY = "shuv:spotify:rp_checked_at";
const REDIS_TOKEN_KEY = "shuv:spotify:oauth";
const LOCAL_LAST_FILE = path.join(os.tmpdir(), "shuv-spotify-last.json");

const PLAYING_CACHE_MS = 2500;
const IDLE_CACHE_MS = 4000;
const FRESH_MIN_AGE_MS = 1200;
const RECENTLY_PLAYED_COOLDOWN_MS = 15_000;

interface CachedOAuth {
  token: string;
  expiry: number;
}

interface CachedBody {
  at: number;
  body: TrackResponse;
}

interface SpotifyImage {
  url: string;
  width?: number | null;
  height?: number | null;
}

interface SpotifyTrack {
  name?: string;
  artists?: { name: string }[];
  album?: {
    images?: SpotifyImage[];
  };
  external_urls?: {
    spotify?: string;
  };
  duration_ms?: number;
}

interface SpotifyItemContainer {
  track?: SpotifyTrack;
  progress_ms?: number;
  name?: string;
  artists?: { name: string }[];
  album?: { images?: SpotifyImage[] };
  images?: SpotifyImage[];
  show?: { images?: SpotifyImage[] };
  external_urls?: { spotify?: string };
  duration_ms?: number;
}

export interface TrackResponse {
  playing: boolean;
  title: string | null;
  artist: string | null;
  art: string;
  url: string;
  progressMs: number | null;
  durationMs: number | null;
  idle?: boolean;
}

const EMPTY_TRACK: TrackResponse = {
  playing: false,
  title: null,
  artist: null,
  art: "",
  url: "https://open.spotify.com",
  progressMs: null,
  durationMs: null,
  idle: true,
};

let lastKnownTrack: TrackResponse | null = null;
let lastKnownTrackAt = 0;
let lastRecentlyPlayed: TrackResponse | null = null;
let lastRecentlyPlayedCheckedAt = 0;
let lastPersistedSig = "";
let cpRetryUntil = 0;
let rpRetryUntil = 0;
let cached: { at: number; body: TrackResponse | null } = { at: 0, body: null };
let accessToken: string | null = null;
let tokenExpiry = 0;
let redisClient: Redis | null | undefined;
let localCredsCache: Record<string, string> | null = null;
let inflightRefresh: Promise<TrackResponse> | null = null;

function readEnvLocalFallback(): Record<string, string> {
  if (localCredsCache) return localCredsCache;
  try {
    const p = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(p)) {
      localCredsCache = {};
      return localCredsCache;
    }
    const out: Record<string, string> = {};
    for (const raw of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      out[k] = v;
    }
    localCredsCache = out;
    return out;
  } catch {
    return {};
  }
}

function getSpotifyCreds() {
  const isReal = (v?: string) => Boolean(v && !v.includes("[SENSITIVE]"));
  let clientId = process.env.SPOTIFY_CLIENT_ID;
  let clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  let refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  // Locally `next start` loads `.env.production.local` (where `vercel env pull` writes `[SENSITIVE]`)
  // ahead of `.env.local`; fall back to `.env.local` if placeholders are detected.
  if (!isReal(clientId) || !isReal(clientSecret) || !isReal(refreshToken)) {
    const local = readEnvLocalFallback();
    if (!isReal(clientId)) clientId = local.SPOTIFY_CLIENT_ID;
    if (!isReal(clientSecret)) clientSecret = local.SPOTIFY_CLIENT_SECRET;
    if (!isReal(refreshToken)) refreshToken = local.SPOTIFY_REFRESH_TOKEN;
  }
  return { clientId, clientSecret, refreshToken };
}

function getRedis(): Redis | null {
  if (redisClient !== undefined) return redisClient;
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    process.env.STORAGE_REST_API_URL ||
    process.env.STORAGE_URL ||
    process.env.REDIS_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.STORAGE_REST_API_TOKEN ||
    process.env.STORAGE_TOKEN ||
    process.env.REDIS_REST_API_TOKEN;
  if (!url || !token || url.includes("[SENSITIVE]") || token.includes("[SENSITIVE]")) {
    redisClient = null;
    return null;
  }
  redisClient = new Redis({ url, token });
  return redisClient;
}

async function persistTrack(
  track: TrackResponse,
  cacheTtlSec = 4,
  updatedOAuth?: CachedOAuth,
  rpAtNow?: number
) {
  const hasTitle = Boolean(track.title);
  const sig = hasTitle ? `${track.title}|${track.artist}|${track.url}` : "";
  const cleanIdle: TrackResponse | null = hasTitle
    ? { ...track, playing: false, progressMs: null }
    : null;
  if (hasTitle && sig !== lastPersistedSig) {
    try {
      fs.writeFileSync(LOCAL_LAST_FILE, JSON.stringify(cleanIdle), "utf8");
    } catch {}
  }
  const redis = getRedis();
  if (!redis) {
    if (hasTitle) lastPersistedSig = sig;
    return;
  }
  try {
    const pipe = redis.pipeline();
    let count = 0;
    if (hasTitle) {
      pipe.set(REDIS_CACHE_KEY, { at: Date.now(), body: track }, { ex: cacheTtlSec });
      count++;
      if (sig !== lastPersistedSig && cleanIdle) {
        lastPersistedSig = sig;
        pipe.set(REDIS_LAST_KEY, cleanIdle);
        count++;
      }
    }
    if (updatedOAuth) {
      const ttlSec = Math.max(60, Math.floor((updatedOAuth.expiry - Date.now()) / 1000));
      pipe.set(REDIS_TOKEN_KEY, updatedOAuth, { ex: ttlSec });
      count++;
    }
    if (typeof rpAtNow === "number") {
      pipe.set(REDIS_RP_AT_KEY, rpAtNow, { ex: 60 });
      count++;
    }
    if (count > 0) await pipe.exec();
  } catch {
    /* non-fatal if Redis write fails */
  }
}

async function readLastPersistedTrack(): Promise<TrackResponse | null> {
  const redis = getRedis();
  if (redis) {
    try {
      const saved = await redis.get<TrackResponse>(REDIS_LAST_KEY);
      if (saved && saved.title) {
        return { ...saved, playing: false, progressMs: null, idle: true };
      }
    } catch {}
  }
  try {
    if (fs.existsSync(LOCAL_LAST_FILE)) {
      const saved = JSON.parse(fs.readFileSync(LOCAL_LAST_FILE, "utf8")) as TrackResponse;
      if (saved && saved.title) {
        return { ...saved, playing: false, progressMs: null, idle: true };
      }
    }
  } catch {}
  return null;
}

/**
 * Bounded timeout so a slow/dropped socket fails over in ~3.5s instead of stalling
 * the client poll loop for 30-40s. Retries once only on transient non-abort errors.
 */
async function spotifyFetch(url: string, init: RequestInit = {}, timeoutMs = 3500): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...init, signal: ctrl.signal, cache: "no-store" });
      clearTimeout(t);
      return res;
    } catch (err) {
      clearTimeout(t);
      lastErr = err;
      if (err instanceof Error && err.name === "AbortError") break;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("spotify fetch failed");
}

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  refreshToken: string
): Promise<{ token: string; updatedOAuth?: CachedOAuth }> {
  if (accessToken && Date.now() < tokenExpiry) return { token: accessToken };
  const res = await spotifyFetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    },
    4500
  );
  if (!res.ok) throw new Error("token refresh failed: " + res.status);
  const data = await res.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 90) * 1000;
  return {
    token: accessToken as string,
    updatedOAuth: { token: accessToken as string, expiry: tokenExpiry },
  };
}

function pickAvatarUrl(images?: SpotifyImage[]): string {
  if (!Array.isArray(images) || images.length === 0) return "";
  // Navbar disc is 32x32 CSS px (64x64 Retina). Prefer the compact ~64px/300px
  // thumbnail (~2KB) over the 640px image (~100KB) so the avatar never lags behind text.
  const sorted = [...images].sort((a, b) => (a.width ?? 9999) - (b.width ?? 9999));
  const compact = sorted.find((img) => (img.width ?? 0) >= 64);
  return (compact ?? sorted[sorted.length - 1] ?? images[0]).url ?? "";
}

function mapTrack(item: SpotifyItemContainer, playing: boolean, progressMs?: number): TrackResponse | null {
  if (!item) return null;
  const t = item.track || item;
  if (!t || !t.name) return null;

  const images =
    t.album?.images ?? (t as SpotifyItemContainer).images ?? (t as SpotifyItemContainer).show?.images;

  return {
    playing,
    title: t.name,
    artist: Array.isArray(t.artists) ? t.artists.map((a) => a.name).join(", ") : "",
    art: pickAvatarUrl(images),
    url: t.external_urls ? t.external_urls.spotify ?? "" : "",
    progressMs: playing ? (progressMs ?? item.progress_ms ?? null) : null,
    durationMs: playing && t.duration_ms ? t.duration_ms : null,
  };
}

async function refreshFromUpstream(
  clientId: string,
  clientSecret: string,
  refreshToken: string,
  fresh: boolean
): Promise<TrackResponse> {
  const now = Date.now();
  const redis = getRedis();

  let sharedLast: TrackResponse | null = null;
  let sharedWasPlaying = false;
  let sharedRpAt = lastRecentlyPlayedCheckedAt;

  // Single-roundtrip batched Redis read for micro-cache, shared OAuth token, last track & RP cooldown
  if (redis) {
    try {
      const [sharedCache, sharedOAuth, persistedLast, storedRpAt] = await redis.mget<
        [CachedBody | null, CachedOAuth | null, TrackResponse | null, number | null]
      >(REDIS_CACHE_KEY, REDIS_TOKEN_KEY, REDIS_LAST_KEY, REDIS_RP_AT_KEY);

      if (sharedOAuth?.token && typeof sharedOAuth.expiry === "number" && now < sharedOAuth.expiry) {
        if (!accessToken || sharedOAuth.expiry > tokenExpiry) {
          accessToken = sharedOAuth.token;
          tokenExpiry = sharedOAuth.expiry;
        }
      }
      if (persistedLast?.title) {
        sharedLast = { ...persistedLast, playing: false, progressMs: null, idle: true };
        if (!lastRecentlyPlayed) lastRecentlyPlayed = sharedLast;
      }
      if (typeof storedRpAt === "number") {
        sharedRpAt = Math.max(sharedRpAt, storedRpAt);
      }

      if (sharedCache?.body?.title) {
        sharedWasPlaying = Boolean(sharedCache.body.playing);
        const sharedTtl = fresh
          ? FRESH_MIN_AGE_MS
          : sharedCache.body.playing
            ? PLAYING_CACHE_MS
            : IDLE_CACHE_MS;
        if (now - sharedCache.at < sharedTtl) {
          cached = { at: sharedCache.at, body: sharedCache.body };
          return sharedCache.body;
        }
      }
    } catch {
      /* continue to live Spotify fetch */
    }
  }

  // If both endpoints are currently rate-limited, return genuine cached/persisted track
  if (now < cpRetryUntil && now < rpRetryUntil) {
    return lastRecentlyPlayed || lastKnownTrack || sharedLast || (await readLastPersistedTrack()) || EMPTY_TRACK;
  }

  const playerAuth = await getValidSpotifyPlayerAuth().catch(() => null);
  let { token, updatedOAuth } = playerAuth?.accessToken
    ? { token: playerAuth.accessToken, updatedOAuth: undefined }
    : await getAccessToken(clientId, clientSecret, refreshToken);
  const wasPlaying = Boolean(lastKnownTrack?.playing || sharedWasPlaying);

  // Query currently-playing (handles both playing & paused tracks/episodes)
  if (now >= cpRetryUntil) {
    let playingRes = await spotifyFetch(
      "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (playingRes.status === 401) {
      accessToken = null;
      tokenExpiry = 0;
      const refreshed = await getAccessToken(clientId, clientSecret, refreshToken);
      token = refreshed.token;
      updatedOAuth = refreshed.updatedOAuth;
      playingRes = await spotifyFetch(
        "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
        { headers: { Authorization: `Bearer ${token}` } }
      );
    }

    if (playingRes.status === 429) {
      const retryHeader = playingRes.headers.get("retry-after");
      const parsed = retryHeader ? parseInt(retryHeader, 10) : 15;
      const retrySec = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 30) : 15;
      cpRetryUntil = Date.now() + retrySec * 1000;
      // Return immediately instead of falling through to /recently-played (avoids a second 429
      // and avoids overwriting the real playing track with stale idle state).
      return lastKnownTrack || lastRecentlyPlayed || sharedLast || (await readLastPersistedTrack()) || EMPTY_TRACK;
    } else if (playingRes.status === 200) {
      const data = await playingRes.json().catch(() => null);
      if (data && data.item) {
        const isPlaying = Boolean(data.is_playing);
        const mapped = mapTrack(data.item, isPlaying, data.progress_ms);
        if (mapped && mapped.title) {
          const settledAt = Date.now();
          const sig = `${mapped.title}|${mapped.artist}|${mapped.url}`;
          const needsAwait = Boolean(updatedOAuth || sig !== lastPersistedSig);
          lastKnownTrack = mapped;
          lastKnownTrackAt = settledAt;
          cached = { at: settledAt, body: mapped };
          const p = persistTrack(mapped, 4, updatedOAuth);
          if (needsAwait) await p;
          else void p;
          return mapped;
        }
      }
    }
  }

  if (lastKnownTrack) lastKnownTrack = { ...lastKnownTrack, playing: false };

  // Player idle -> poll /recently-played at most every 15s (or immediately when playback just stopped)
  const preRpNow = Date.now();
  if ((wasPlaying || preRpNow - sharedRpAt >= RECENTLY_PLAYED_COOLDOWN_MS) && preRpNow >= rpRetryUntil) {
    lastRecentlyPlayedCheckedAt = preRpNow;
    try {
      const recentRes = await spotifyFetch(
        "https://api.spotify.com/v1/me/player/recently-played?limit=5",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (recentRes.ok) {
        const recentData = await recentRes.json().catch(() => null);
        const items = recentData?.items;
        if (Array.isArray(items) && items.length > 0) {
          for (const entry of items) {
            const mapped = mapTrack(entry, false);
            if (mapped && mapped.title) {
              const settledAt = Date.now();
              const playedAtMs = entry?.played_at ? Date.parse(entry.played_at) : 0;
              if (
                lastKnownTrack &&
                lastKnownTrack.title &&
                settledAt - lastKnownTrackAt < 10 * 60_000 &&
                playedAtMs > 0 &&
                lastKnownTrackAt > playedAtMs + 5000
              ) {
                const recentFromActive: TrackResponse = {
                  ...lastKnownTrack,
                  playing: false,
                  progressMs: null,
                };
                lastRecentlyPlayedCheckedAt = settledAt;
                cached = { at: settledAt, body: recentFromActive };
                await persistTrack(recentFromActive, 4, updatedOAuth, settledAt);
                return recentFromActive;
              }

              lastRecentlyPlayed = { ...mapped, playing: false, progressMs: null };
              lastRecentlyPlayedCheckedAt = settledAt;
              cached = { at: settledAt, body: lastRecentlyPlayed };
              await persistTrack(lastRecentlyPlayed, 4, updatedOAuth, settledAt);
              return lastRecentlyPlayed;
            }
          }
        }
      } else if (recentRes.status === 429) {
        const retryHeader = recentRes.headers.get("retry-after");
        const parsed = retryHeader ? parseInt(retryHeader, 10) : 300;
        const retrySec = Number.isFinite(parsed) && parsed > 0
          ? Math.min(Math.max(parsed, 60), 6 * 3600)
          : 300;
        rpRetryUntil = Date.now() + retrySec * 1000;
      }
    } catch (err) {
      console.error("Spotify recently-played fetch error:", err);
    }
  }

  // Fallback to in-memory or Redis/disk persisted real track
  const idleTrack =
    lastRecentlyPlayed ||
    (lastKnownTrack?.title ? { ...lastKnownTrack, playing: false, progressMs: null } : null) ||
    sharedLast ||
    (await readLastPersistedTrack());

  if (idleTrack) {
    const settledAt = Date.now();
    lastRecentlyPlayed = idleTrack;
    cached = { at: settledAt, body: idleTrack };
    const p = persistTrack(idleTrack, 4, updatedOAuth);
    if (updatedOAuth) await p;
    else void p;
    return idleTrack;
  }

  return EMPTY_TRACK;
}

export async function GET(req: NextRequest) {
  if (process.env.SPOTIFY_DEMO === "1") {
    return Response.json(
      {
        playing: true,
        title: "Demo track",
        artist: "Spotify widget preview",
        art: "",
        url: "",
        progressMs: 61000,
        durationMs: 244000,
      },
      { headers: NO_CACHE_HEADERS }
    );
  }

  const { clientId, clientSecret, refreshToken } = getSpotifyCreds();
  if (!clientId || !clientSecret || !refreshToken) {
    return Response.json(
      { ok: false, error: "spotify_not_configured" },
      { status: 501, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const now = Date.now();
    const fresh = req.nextUrl.searchParams.get("fresh") === "1";

    // 1. In-memory zero-hop micro-cache (2.5s playing, 4s idle, 1.2s on explicit wakeup)
    //    Balances snappy track changes against Spotify's rolling 30s rate limit.
    const cacheTtl = fresh
      ? FRESH_MIN_AGE_MS
      : cached.body?.playing
        ? PLAYING_CACHE_MS
        : IDLE_CACHE_MS;
    if (cached.body && cached.body.title && now - cached.at < cacheTtl) {
      return Response.json(cached.body, { headers: NO_CACHE_HEADERS });
    }

    // 2. Single-flight deduplication across concurrent requests on the same instance
    if (!inflightRefresh) {
      inflightRefresh = refreshFromUpstream(clientId, clientSecret, refreshToken, fresh).finally(
        () => {
          inflightRefresh = null;
        }
      );
    }

    const body = await inflightRefresh;
    return Response.json(body, { headers: NO_CACHE_HEADERS });
  } catch (err) {
    console.error("Spotify API route error:", err);
    const fallback =
      lastRecentlyPlayed || lastKnownTrack || (await readLastPersistedTrack()) || EMPTY_TRACK;
    return Response.json(
      {
        ...fallback,
        idle: true,
        playing: false,
        progressMs: null,
      },
      { headers: NO_CACHE_HEADERS }
    );
  }
}
