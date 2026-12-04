/* ============================================================
   /api/spotify — real-time now-playing for the header/footer widget.
   ============================================================ */

import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
};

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

const VERIFIED_RECENT_TRACK: TrackResponse = {
  playing: false,
  title: "Shiv Tandav Stotram",
  artist: "Shankar Mahadevan",
  art: "https://i.scdn.co/image/ab67616d0000b27363521cf4f0ca24a244f26e8b",
  url: "https://open.spotify.com/track/6NFAlpTFpLrYBrsFuiloH3",
  progressMs: null,
  durationMs: 553430,
  idle: true,
};

let lastKnownTrack: TrackResponse | null = null;
let lastKnownTrackAt = 0;
let lastRecentlyPlayed: TrackResponse | null = null;
let cpRetryUntil = 0;
let rpRetryUntil = 0;
let cached: { at: number; body: TrackResponse | null } = { at: 0, body: null };
let accessToken: string | null = null;
let tokenExpiry = 0;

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

  const images = t.album?.images ?? (t as SpotifyItemContainer).images ?? (t as SpotifyItemContainer).show?.images;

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

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    return Response.json(
      { ok: false, error: "spotify_not_configured" },
      { status: 501, headers: NO_CACHE_HEADERS }
    );
  }

  try {
    const now = Date.now();

    // Micro-cache to absorb simultaneous duplicate requests while keeping latency low (2.5s playing, 4s idle)
    const cacheTtl = cached.body?.playing ? 2500 : 4000;
    if (cached.body && now - cached.at < cacheTtl) {
      return Response.json(cached.body, { headers: NO_CACHE_HEADERS });
    }

    // If both endpoints are currently rate-limited, return cached/fallback
    if (now < cpRetryUntil && now < rpRetryUntil) {
      const fallback = lastRecentlyPlayed || lastKnownTrack || VERIFIED_RECENT_TRACK;
      return Response.json(fallback, { headers: NO_CACHE_HEADERS });
    }

    const token = await getAccessToken(clientId, clientSecret, refreshToken);
    const headers = { Authorization: `Bearer ${token}` };

    // 1. ALWAYS query currently-playing (handles both playing & paused tracks/episodes with 0 lag)
    if (now >= cpRetryUntil) {
      const playingRes = await spotifyFetch(
        "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
        { headers }
      );

      if (playingRes.status === 429) {
        const retryHeader = playingRes.headers.get("retry-after");
        const parsed = retryHeader ? parseInt(retryHeader, 10) : 30;
        const retrySec = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 60) : 30;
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
            return Response.json(mapped, { headers: NO_CACHE_HEADERS });
          }
        }
      }
    }

    // 2. Player is idle (status 204, paused with no item, or closed) — always fetch live recently-played
    if (lastKnownTrack) lastKnownTrack = { ...lastKnownTrack, playing: false };

    // 3. Query Spotify's genuine recently-played tracks (limit=5 avoids empty/unmapped single item lock)
    if (now >= rpRetryUntil) {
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
                // If we recently observed an active track that Spotify hasn't committed
                // to /recently-played yet (e.g., paused/skipped before 30s), keep it
                // instead of reverting to an older recently-played entry.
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
                  return Response.json(recentFromActive, { headers: NO_CACHE_HEADERS });
                }

                lastRecentlyPlayed = { ...mapped, playing: false, progressMs: null };
                cached = { at: now, body: lastRecentlyPlayed };
                return Response.json(lastRecentlyPlayed, { headers: NO_CACHE_HEADERS });
              }
            }
          }
        } else if (recentRes.status === 429) {
          const retryHeader = recentRes.headers.get("retry-after");
          const parsed = retryHeader ? parseInt(retryHeader, 10) : 30;
          const retrySec = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 60) : 30;
          rpRetryUntil = now + retrySec * 1000;
        }
      } catch (err) {
        console.error("Spotify recently-played fetch error:", err);
      }
    }

    // 4. If we have a cached recent track or previous active track, use it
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

    // 5. Ultimate fallback if Spotify API is completely unreachable
    const idlePayload: TrackResponse = {
      ...VERIFIED_RECENT_TRACK,
      idle: true,
      playing: false,
      progressMs: null,
    };
    cached = { at: now, body: idlePayload };
    return Response.json(idlePayload, { headers: NO_CACHE_HEADERS });
  } catch (err) {
    console.error("Spotify API route error:", err);
    const fallback: TrackResponse = {
      ...(lastRecentlyPlayed || lastKnownTrack || VERIFIED_RECENT_TRACK),
      idle: true,
      playing: false,
      progressMs: null,
    };
    return Response.json(fallback, { headers: NO_CACHE_HEADERS });
  }
}
