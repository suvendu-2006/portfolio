/* ============================================================
   /api/spotify — real-time now-playing for the header/footer widget.
   ============================================================ */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { Redis } from "@upstash/redis";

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
const LOCAL_LAST_FILE = path.join(os.tmpdir(), "shuv-spotify-last.json");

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

function readEnvLocalFallback(): Record<string, string> {
  try {
    const p = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(p)) return {};
    const out: Record<string, string> = {};
    for (const raw of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      out[k] = v;
    }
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
  if (!url || !token || url.includes("[SENSITIVE]") || token.includes("[SENSITIVE]")) return null;
  return new Redis({ url, token });
}

async function persistTrack(track: TrackResponse, cacheTtlSec = 10) {
  if (!track.title) return;
  const sig = `${track.title}|${track.artist}|${track.url}`;
  const cleanIdle: TrackResponse = { ...track, playing: false, progressMs: null };
  if (sig !== lastPersistedSig) {
    try {
      fs.writeFileSync(LOCAL_LAST_FILE, JSON.stringify(cleanIdle), "utf8");
    } catch {}
  }
  const redis = getRedis();
  if (!redis) {
    lastPersistedSig = sig;
    return;
  }
  try {
    const cacheEntry = { at: Date.now(), body: track };
    const ops: Promise<unknown>[] = [redis.set(REDIS_CACHE_KEY, cacheEntry, { ex: cacheTtlSec })];
    if (sig !== lastPersistedSig) {
      lastPersistedSig = sig;
      ops.push(redis.set(REDIS_LAST_KEY, cleanIdle));
    }
    await Promise.all(ops);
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
 * fetch with an abort timeout + one retry. Spotify connects can hang on
 * flaky networks / cold CDNs — a single slow connect used to instantly
 * fall back to stale data; a retry usually gets through.
 */
async function spotifyFetch(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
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
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("spotify fetch failed");
}

async function getAccessToken(clientId: string, clientSecret: string, refreshToken: string) {
  if (accessToken && Date.now() < tokenExpiry) return accessToken;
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
    10000
  );
  if (!res.ok) throw new Error("token refresh failed: " + res.status);
  const data = await res.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return accessToken as string;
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

export async function GET(_req: NextRequest) {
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

    // 1. In-memory micro-cache (8s playing, 20s idle)
    const cacheTtl = cached.body?.playing ? 8000 : 20000;
    if (cached.body && cached.body.title && now - cached.at < cacheTtl) {
      return Response.json(cached.body, { headers: NO_CACHE_HEADERS });
    }

    // 2. Shared cross-instance Redis micro-cache (prevents multi-instance bursts triggering 429)
    const redis = getRedis();
    if (redis) {
      try {
        const shared = await redis.get<{ at: number; body: TrackResponse }>(REDIS_CACHE_KEY);
        const sharedTtl = shared?.body?.playing ? 8000 : 20000;
        if (shared?.body?.title && now - shared.at < sharedTtl) {
          cached = { at: shared.at, body: shared.body };
          return Response.json(shared.body, { headers: NO_CACHE_HEADERS });
        }
      } catch {
        /* continue to live Spotify fetch */
      }
    }

    // 3. If both endpoints are currently rate-limited, return genuine cached/persisted track
    if (now < cpRetryUntil && now < rpRetryUntil) {
      const fallback =
        lastRecentlyPlayed || lastKnownTrack || (await readLastPersistedTrack()) || EMPTY_TRACK;
      return Response.json(fallback, { headers: NO_CACHE_HEADERS });
    }

    const token = await getAccessToken(clientId, clientSecret, refreshToken);
    const headers = { Authorization: `Bearer ${token}` };

    // Track whether player was active on previous check so stop/pause triggers immediate history refresh
    const wasPlaying = Boolean(lastKnownTrack?.playing);

    // 4. Query currently-playing (handles both playing & paused tracks/episodes)
    if (now >= cpRetryUntil) {
      const playingRes = await spotifyFetch(
        "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
        { headers }
      );

      if (playingRes.status === 429) {
        const retryHeader = playingRes.headers.get("retry-after");
        const parsed = retryHeader ? parseInt(retryHeader, 10) : 60;
        const retrySec = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 300) : 60;
        cpRetryUntil = now + retrySec * 1000;
      } else if (playingRes.status === 200) {
        const data = await playingRes.json().catch(() => null);
        if (data && data.item) {
          const isPlaying = Boolean(data.is_playing);
          const mapped = mapTrack(data.item, isPlaying, data.progress_ms);
          if (mapped && mapped.title) {
            lastKnownTrack = mapped;
            lastKnownTrackAt = now;
            cached = { at: now, body: mapped };
            void persistTrack(mapped, isPlaying ? 8 : 15);
            return Response.json(mapped, { headers: NO_CACHE_HEADERS });
          }
        }
      }
    }

    if (lastKnownTrack) lastKnownTrack = { ...lastKnownTrack, playing: false };

    // 5. Player idle -> only poll /recently-played at most once every 90s across instances
    // (unless playback just stopped) so Spotify's /recently-played quota is never exhausted.
    let sharedRpAt = lastRecentlyPlayedCheckedAt;
    if (!wasPlaying && redis && now - sharedRpAt >= 90_000) {
      try {
        const storedAt = await redis.get<number>(REDIS_RP_AT_KEY);
        if (typeof storedAt === "number") sharedRpAt = Math.max(sharedRpAt, storedAt);
      } catch {}
    }

    if ((wasPlaying || now - sharedRpAt >= 90_000) && now >= rpRetryUntil) {
      lastRecentlyPlayedCheckedAt = now;
      if (redis) {
        void redis.set(REDIS_RP_AT_KEY, now, { ex: 120 }).catch(() => {});
      }
      try {
        const recentRes = await spotifyFetch(
          "https://api.spotify.com/v1/me/player/recently-played?limit=5",
          { headers }
        );

        if (recentRes.ok) {
          const recentData = await recentRes.json().catch(() => null);
          const items = recentData?.items;
          if (Array.isArray(items) && items.length > 0) {
            for (const entry of items) {
              const mapped = mapTrack(entry, false);
              if (mapped && mapped.title) {
                const playedAtMs = entry?.played_at ? Date.parse(entry.played_at) : 0;
                if (
                  lastKnownTrack &&
                  lastKnownTrack.title &&
                  now - lastKnownTrackAt < 10 * 60_000 &&
                  playedAtMs > 0 &&
                  lastKnownTrackAt > playedAtMs + 5000
                ) {
                  const recentFromActive: TrackResponse = {
                    ...lastKnownTrack,
                    playing: false,
                    progressMs: null,
                  };
                  cached = { at: now, body: recentFromActive };
                  void persistTrack(recentFromActive, 15);
                  return Response.json(recentFromActive, { headers: NO_CACHE_HEADERS });
                }

                lastRecentlyPlayed = { ...mapped, playing: false, progressMs: null };
                cached = { at: now, body: lastRecentlyPlayed };
                void persistTrack(lastRecentlyPlayed, 15);
                return Response.json(lastRecentlyPlayed, { headers: NO_CACHE_HEADERS });
              }
            }
          }
        } else if (recentRes.status === 429) {
          const retryHeader = recentRes.headers.get("retry-after");
          const parsed = retryHeader ? parseInt(retryHeader, 10) : 120;
          const retrySec = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 300) : 120;
          rpRetryUntil = now + retrySec * 1000;
        }
      } catch (err) {
        console.error("Spotify recently-played fetch error:", err);
      }
    }

    // 6. Fallback to in-memory or Redis-persisted real track (never a hardcoded fake song)
    if (lastRecentlyPlayed) {
      cached = { at: now, body: lastRecentlyPlayed };
      return Response.json(lastRecentlyPlayed, { headers: NO_CACHE_HEADERS });
    }

    if (lastKnownTrack && lastKnownTrack.title) {
      const idlePayload: TrackResponse = {
        ...lastKnownTrack,
        playing: false,
        progressMs: null,
      };
      cached = { at: now, body: idlePayload };
      return Response.json(idlePayload, { headers: NO_CACHE_HEADERS });
    }

    const persisted = await readLastPersistedTrack();
    if (persisted) {
      lastRecentlyPlayed = persisted;
      cached = { at: now, body: persisted };
      return Response.json(persisted, { headers: NO_CACHE_HEADERS });
    }

    return Response.json(EMPTY_TRACK, { headers: NO_CACHE_HEADERS });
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
