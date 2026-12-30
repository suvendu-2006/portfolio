import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getRedisClient } from "@/lib/admin-auth";
import { getValidSpotifyPlayerAuth } from "@/lib/spotify-player";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE = { "Cache-Control": "no-store, max-age=0" };
const REDIS_HISTORY_KEY = "shuv:music:history:v1";
const REDIS_FALLBACK_KEY = "shuv:music:playlist_fallback:v1";
const REDIS_RP_RETRY_KEY = "shuv:music:rp_retry_until:v1";
const REDIS_LAST_FULL_KEY = "shuv:music:last_full_track:v1";
const REDIS_SPOTIFY_LAST_KEY = "shuv:spotify:last_track";
const HISTORY_REFRESH_MS = 5 * 60_000;
const FALLBACK_CACHE_TTL_SEC = 15 * 60;
const HISTORY_CACHE_TTL_SEC = 7 * 24 * 3600;

interface SharedSpotifyLastTrack {
  title?: string | null;
  artist?: string | null;
  art?: string;
  url?: string;
  durationMs?: number | null;
}

function trackFromSharedLast(
  last: SharedSpotifyLastTrack | null | undefined,
): MusicTrack | null {
  if (!last?.title) return null;
  const url = last.url || "https://open.spotify.com";
  const idMatch = /\/track\/([A-Za-z0-9]+)/.exec(url);
  const id = idMatch?.[1] || `${last.title}-${last.artist ?? ""}`;
  const rawArt = last.art || "";
  const artLarge = rawArt.includes("ab67616d00004851")
    ? rawArt.replace("ab67616d00004851", "ab67616d0000b273")
    : rawArt;
  const art = rawArt.includes("ab67616d00004851")
    ? rawArt.replace("ab67616d00004851", "ab67616d00001e02")
    : rawArt;
  return {
    id,
    title: last.title,
    artist: last.artist || "",
    album: "",
    art,
    artLarge,
    url,
    durationMs: typeof last.durationMs === "number" ? last.durationMs : 0,
    playedAt: null,
    playing: false,
    progressMs: null,
  };
}

interface SpotifyImage {
  url: string;
  width?: number | null;
  height?: number | null;
}

interface SpotifyArtist {
  id?: string;
  name: string;
  external_urls?: { spotify?: string };
}

interface SpotifyTrackObj {
  id?: string;
  name?: string;
  duration_ms?: number;
  artists?: SpotifyArtist[];
  album?: { name?: string; images?: SpotifyImage[] };
  external_urls?: { spotify?: string };
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  art: string;
  artLarge: string;
  url: string;
  durationMs: number;
  playedAt: string | null;
  playing: boolean;
  progressMs: number | null;
}

export interface RegularArtist {
  name: string;
  count: number;
  url: string;
  art: string;
  sampleTrack: {
    id: string;
    title: string;
    url: string;
  };
}

export interface MusicPayload {
  ok: boolean;
  configured: boolean;
  nowPlaying: MusicTrack | null;
  recentTracks: MusicTrack[];
  regulars: RegularArtist[];
  lineup: Array<{ name: string; count: number; art: string; url: string }>;
  totalDurationMs: number;
  historySource?: "history" | "playlists";
  updatedAt: number;
}

interface StoredHistory {
  recentTracks: MusicTrack[];
  regulars: RegularArtist[];
  lineup: Array<{ name: string; count: number; art: string; url: string }>;
  totalDurationMs: number;
  savedAt: number;
  source: "history" | "playlists";
}

let cachedToken: { token: string; expiry: number } | null = null;
let cachedPayload: { at: number; data: MusicPayload } | null = null;
let cachedHistory: StoredHistory | null = null;
let rpRetryUntilMem = 0;
let localCreds: Record<string, string> | null = null;

function readEnvLocal(): Record<string, string> {
  if (localCreds) return localCreds;
  try {
    const p = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(p)) {
      localCreds = {};
      return localCreds;
    }
    const out: Record<string, string> = {};
    for (const raw of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    }
    localCreds = out;
    return out;
  } catch {
    return {};
  }
}

function getCreds() {
  const real = (v?: string) => Boolean(v && !v.includes("[SENSITIVE]"));
  let clientId = process.env.SPOTIFY_CLIENT_ID;
  let clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  let refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!real(clientId) || !real(clientSecret) || !real(refreshToken)) {
    const local = readEnvLocal();
    if (!real(clientId)) clientId = local.SPOTIFY_CLIENT_ID;
    if (!real(clientSecret)) clientSecret = local.SPOTIFY_CLIENT_SECRET;
    if (!real(refreshToken)) refreshToken = local.SPOTIFY_REFRESH_TOKEN;
  }
  return { clientId, clientSecret, refreshToken };
}

function pickImage(images: SpotifyImage[] | undefined, preferLarge: boolean): string {
  if (!Array.isArray(images) || images.length === 0) return "";
  const sorted = [...images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  if (preferLarge) {
    return (sorted[sorted.length - 1] ?? images[0]).url ?? "";
  }
  const mid = sorted.find((i) => (i.width ?? 0) >= 200);
  return (mid ?? sorted[sorted.length - 1] ?? images[0]).url ?? "";
}

async function fetchWithTimeout(url: string, init: RequestInit, ms = 4500): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

async function getAccessToken(id: string, secret: string, refresh: string): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiry) return cachedToken.token;
  const res = await fetchWithTimeout("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refresh,
    }),
  });
  if (!res.ok) throw new Error(`Spotify token error ${res.status}`);
  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiry: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 90) * 1000,
  };
  return cachedToken.token;
}

function mapTrack(
  t: SpotifyTrackObj | undefined,
  opts: { playedAt?: string | null; playing?: boolean; progressMs?: number | null } = {}
): MusicTrack | null {
  if (!t || !t.name) return null;
  const id = t.id || `${t.name}-${t.artists?.[0]?.name ?? ""}`;
  return {
    id,
    title: t.name,
    artist: Array.isArray(t.artists) ? t.artists.map((a) => a.name).join(", ") : "",
    album: t.album?.name ?? "",
    art: pickImage(t.album?.images, false),
    artLarge: pickImage(t.album?.images, true),
    url: t.external_urls?.spotify ?? "https://open.spotify.com",
    durationMs: typeof t.duration_ms === "number" ? t.duration_ms : 0,
    playedAt: opts.playedAt ?? null,
    playing: Boolean(opts.playing),
    progressMs: opts.progressMs ?? null,
  };
}

function buildStats(
  recentAll: Array<{ track: MusicTrack; artists: SpotifyArtist[] }>,
  source: "history" | "playlists",
): StoredHistory {
  const seenTrackIds = new Set<string>();
  const uniqueRecent: MusicTrack[] = [];
  for (const row of recentAll) {
    if (seenTrackIds.has(row.track.id)) continue;
    seenTrackIds.add(row.track.id);
    uniqueRecent.push(row.track);
    if (uniqueRecent.length >= 12) break;
  }

  const artistStats = new Map<
    string,
    {
      name: string;
      count: number;
      url: string;
      art: string;
      sampleTrack: { id: string; title: string; url: string };
    }
  >();

  for (const row of recentAll) {
    const primary = row.artists[0];
    if (!primary?.name) continue;
    const key = primary.name.toLowerCase();
    const prev = artistStats.get(key);
    if (prev) {
      prev.count += 1;
      if (!prev.art && row.track.art) prev.art = row.track.art;
    } else {
      artistStats.set(key, {
        name: primary.name,
        count: 1,
        url: primary.external_urls?.spotify ?? row.track.url,
        art: row.track.artLarge || row.track.art,
        sampleTrack: {
          id: row.track.id,
          title: row.track.title,
          url: row.track.url,
        },
      });
    }
  }

  const sortedArtists = Array.from(artistStats.values()).sort((a, b) => b.count - a.count);
  return {
    recentTracks: uniqueRecent,
    regulars: sortedArtists.slice(0, 5),
    lineup: sortedArtists.slice(0, 8).map((a) => ({
      name: a.name,
      count: a.count,
      art: a.art,
      url: a.url,
    })),
    totalDurationMs: recentAll.reduce((acc, r) => acc + (r.track.durationMs || 0), 0),
    savedAt: Date.now(),
    source,
  };
}

async function fetchOwnedPlaylistFallback(
  headers: Record<string, string>,
  ownerUserId?: string,
): Promise<StoredHistory | null> {
  const plRes = await fetchWithTimeout(
    "https://api.spotify.com/v1/me/playlists?limit=20",
    { headers },
  ).catch(() => null);
  if (!plRes || !plRes.ok) return null;
  const plData = (await plRes.json().catch(() => null)) as {
    items?: Array<{ id?: string; public?: boolean; owner?: { id?: string } } | null>;
  } | null;

  const candidates = (plData?.items ?? [])
    .filter((p): p is { id: string; public?: boolean; owner?: { id?: string } } => {
      if (!p?.id || p.public === false) return false;
      if (ownerUserId && p.owner?.id) return p.owner.id === ownerUserId;
      return true;
    })
    .slice(0, 5);

  if (candidates.length === 0) return null;

  const recentAll: Array<{ track: MusicTrack; artists: SpotifyArtist[] }> = [];
  const results = await Promise.all(
    candidates.map(async (pl) => {
      let r = await fetchWithTimeout(
        `https://api.spotify.com/v1/playlists/${encodeURIComponent(pl.id)}/items?limit=20`,
        { headers },
      ).catch(() => null);
      if (r && r.status === 404) {
        r = await fetchWithTimeout(
          `https://api.spotify.com/v1/playlists/${encodeURIComponent(pl.id)}/tracks?limit=20`,
          { headers },
        ).catch(() => null);
      }
      if (!r || !r.ok) return [];
      const j = (await r.json().catch(() => null)) as {
        items?: Array<{ item?: SpotifyTrackObj | null; track?: SpotifyTrackObj | null }>;
      } | null;
      return Array.isArray(j?.items) ? j.items : [];
    }),
  );

  for (const list of results) {
    for (const entry of list) {
      const raw = entry?.item ?? entry?.track;
      if (!raw) continue;
      const mapped = mapTrack(raw);
      if (!mapped) continue;
      recentAll.push({
        track: mapped,
        artists: Array.isArray(raw.artists) ? raw.artists : [],
      });
    }
  }

  if (recentAll.length === 0) return null;
  return buildStats(recentAll, "playlists");
}

export async function GET(req: NextRequest) {
  const fresh = req.nextUrl.searchParams.get("fresh") === "1";
  const playerAuth = await getValidSpotifyPlayerAuth();
  const { clientId, clientSecret, refreshToken } = getCreds();
  if (!playerAuth && (!clientId || !clientSecret || !refreshToken)) {
    return NextResponse.json(
      {
        ok: true,
        configured: false,
        nowPlaying: null,
        recentTracks: [],
        regulars: [],
        lineup: [],
        totalDurationMs: 0,
        updatedAt: Date.now(),
      } satisfies MusicPayload,
      { headers: NO_CACHE }
    );
  }

  // Gentle 20s server cache unless `?fresh=1` is requested after a track switch
  if (!fresh && cachedPayload && Date.now() - cachedPayload.at < 20_000) {
    return NextResponse.json(cachedPayload.data, { headers: NO_CACHE });
  }

  try {
    const token =
      playerAuth?.accessToken ||
      (await getAccessToken(
        clientId as string,
        clientSecret as string,
        refreshToken as string,
      ));
    const headers = { Authorization: `Bearer ${token}` };
    const redis = getRedisClient();
    const now = Date.now();

    let storedHistory: StoredHistory | null = cachedHistory;
    let storedFallback: StoredHistory | null = null;
    let storedLastFull: MusicTrack | null = null;
    let sharedSpotifyLast: SharedSpotifyLastTrack | null = null;
    let rpRetryUntil = rpRetryUntilMem;

    if (redis) {
      try {
        const [rHist, rFall, rRetry, rLastFull, rSpotifyLast] = await redis.mget<
          [
            StoredHistory | null,
            StoredHistory | null,
            number | null,
            MusicTrack | null,
            SharedSpotifyLastTrack | null,
          ]
        >(
          REDIS_HISTORY_KEY,
          REDIS_FALLBACK_KEY,
          REDIS_RP_RETRY_KEY,
          REDIS_LAST_FULL_KEY,
          REDIS_SPOTIFY_LAST_KEY,
        );
        if (rHist && Array.isArray(rHist.recentTracks) && rHist.recentTracks.length > 0) {
          storedHistory = rHist;
          cachedHistory = rHist;
        }
        if (rFall && Array.isArray(rFall.recentTracks) && rFall.recentTracks.length > 0) {
          storedFallback = rFall;
        }
        if (typeof rRetry === "number") {
          rpRetryUntil = Math.max(rpRetryUntil, rRetry);
          rpRetryUntilMem = rpRetryUntil;
        }
        if (rLastFull?.title) {
          storedLastFull = rLastFull;
        }
        if (rSpotifyLast?.title) {
          sharedSpotifyLast = rSpotifyLast;
        }
      } catch {
        /* non-fatal */
      }
    }

    const shouldFetchRecent =
      now >= rpRetryUntil &&
      (!storedHistory || now - storedHistory.savedAt >= (fresh ? 60_000 : HISTORY_REFRESH_MS));

    const [cpRes, rpRes] = await Promise.all([
      fetchWithTimeout(
        "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
        { headers }
      ).catch(() => null),
      shouldFetchRecent
        ? fetchWithTimeout(
            "https://api.spotify.com/v1/me/player/recently-played?limit=50",
            { headers }
          ).catch(() => null)
        : Promise.resolve(null),
    ]);

    let nowPlaying: MusicTrack | null = null;
    if (cpRes && cpRes.status === 200) {
      const cp = await cpRes.json().catch(() => null);
      if (cp?.item) {
        nowPlaying = mapTrack(cp.item, {
          playing: Boolean(cp.is_playing),
          progressMs: typeof cp.progress_ms === "number" ? cp.progress_ms : null,
        });
        if (nowPlaying && redis) {
          void redis
            .set(REDIS_LAST_FULL_KEY, { ...nowPlaying, playing: false, progressMs: null }, { ex: HISTORY_CACHE_TTL_SEC })
            .catch(() => {});
        }
      }
    }

    let activeHistory: StoredHistory | null = storedHistory;

    if (rpRes) {
      if (rpRes.ok) {
        const rp = await rpRes.json().catch(() => null);
        const recentAll: Array<{ track: MusicTrack; artists: SpotifyArtist[] }> = [];
        if (Array.isArray(rp?.items)) {
          for (const entry of rp.items) {
            const mapped = mapTrack(entry?.track, {
              playedAt: typeof entry?.played_at === "string" ? entry.played_at : null,
            });
            if (mapped) {
              recentAll.push({
                track: mapped,
                artists: Array.isArray(entry?.track?.artists) ? entry.track.artists : [],
              });
            }
          }
        }
        if (recentAll.length > 0) {
          activeHistory = buildStats(recentAll, "history");
          cachedHistory = activeHistory;
          rpRetryUntilMem = 0;
          if (redis) {
            void Promise.all([
              redis.set(REDIS_HISTORY_KEY, activeHistory, { ex: HISTORY_CACHE_TTL_SEC }),
              redis.del(REDIS_RP_RETRY_KEY),
            ]).catch(() => {});
          }
        }
      } else if (rpRes.status === 429) {
        const retryHeader = rpRes.headers.get("retry-after");
        const parsed = retryHeader ? parseInt(retryHeader, 10) : 300;
        const retrySec = Number.isFinite(parsed) && parsed > 0
          ? Math.min(Math.max(parsed, 60), 6 * 3600)
          : 300;
        const until = Date.now() + retrySec * 1000;
        rpRetryUntilMem = until;
        if (redis) {
          void redis.set(REDIS_RP_RETRY_KEY, until, { ex: retrySec }).catch(() => {});
        }
      }
    }

    // If Spotify's recently-played is cooling down (429) and we have no cached history yet,
    // pull real tracks from the owner's public Spotify playlists so the page stays alive.
    if (!activeHistory) {
      if (storedFallback) {
        activeHistory = storedFallback;
      } else {
        const fallback = await fetchOwnedPlaylistFallback(headers, playerAuth?.userId);
        if (fallback) {
          activeHistory = fallback;
          if (redis) {
            void redis
              .set(REDIS_FALLBACK_KEY, fallback, { ex: FALLBACK_CACHE_TTL_SEC })
              .catch(() => {});
          }
        }
      }
    }

    const recentTracks = activeHistory?.recentTracks ?? [];
    const fromSharedLast = trackFromSharedLast(sharedSpotifyLast);
    const persistedHero =
      storedLastFull && (!fromSharedLast || storedLastFull.url === fromSharedLast.url)
        ? { ...storedLastFull, playing: false, progressMs: null }
        : fromSharedLast ??
          (storedLastFull ? { ...storedLastFull, playing: false, progressMs: null } : null);
    const payload: MusicPayload = {
      ok: true,
      configured: true,
      nowPlaying:
        nowPlaying ??
        persistedHero ??
        (recentTracks[0] ? { ...recentTracks[0], playing: false } : null),
      recentTracks,
      regulars: activeHistory?.regulars ?? [],
      lineup: activeHistory?.lineup ?? [],
      totalDurationMs: activeHistory?.totalDurationMs ?? 0,
      historySource: activeHistory?.source,
      updatedAt: Date.now(),
    };

    cachedPayload = { at: Date.now(), data: payload };
    return NextResponse.json(payload, { headers: NO_CACHE });
  } catch (err) {
    console.error("/api/music error:", err);
    if (cachedPayload) {
      return NextResponse.json(cachedPayload.data, { headers: NO_CACHE });
    }
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        nowPlaying: null,
        recentTracks: [],
        regulars: [],
        lineup: [],
        totalDurationMs: 0,
        updatedAt: Date.now(),
      } satisfies MusicPayload,
      { status: 500, headers: NO_CACHE }
    );
  }
}
