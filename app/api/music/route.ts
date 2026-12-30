import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getValidSpotifyPlayerAuth } from "@/lib/spotify-player";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_CACHE = { "Cache-Control": "no-store, max-age=0" };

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
  updatedAt: number;
}

let cachedToken: { token: string; expiry: number } | null = null;
let cachedPayload: { at: number; data: MusicPayload } | null = null;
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

    const [cpRes, rpRes] = await Promise.all([
      fetchWithTimeout(
        "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode",
        { headers }
      ).catch(() => null),
      fetchWithTimeout(
        "https://api.spotify.com/v1/me/player/recently-played?limit=50",
        { headers }
      ).catch(() => null),
    ]);

    let nowPlaying: MusicTrack | null = null;
    if (cpRes && cpRes.status === 200) {
      const cp = await cpRes.json().catch(() => null);
      if (cp?.item) {
        nowPlaying = mapTrack(cp.item, {
          playing: Boolean(cp.is_playing),
          progressMs: typeof cp.progress_ms === "number" ? cp.progress_ms : null,
        });
      }
    }

    const recentAll: Array<{ track: MusicTrack; artists: SpotifyArtist[] }> = [];
    if (rpRes && rpRes.ok) {
      const rp = await rpRes.json().catch(() => null);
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
    }

    // Deduplicate recent tracks for a crisp tracklist while keeping order
    const seenTrackIds = new Set<string>();
    const uniqueRecent: MusicTrack[] = [];
    for (const row of recentAll) {
      if (seenTrackIds.has(row.track.id)) continue;
      seenTrackIds.add(row.track.id);
      uniqueRecent.push(row.track);
      if (uniqueRecent.length >= 12) break;
    }

    // Compute genuine artist frequency across all 50 recent plays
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
    const regulars: RegularArtist[] = sortedArtists.slice(0, 5);
    const lineup = sortedArtists.slice(0, 8).map((a) => ({
      name: a.name,
      count: a.count,
      art: a.art,
      url: a.url,
    }));

    const totalDurationMs = recentAll.reduce((acc, r) => acc + (r.track.durationMs || 0), 0);

    const payload: MusicPayload = {
      ok: true,
      configured: true,
      nowPlaying: nowPlaying ?? (uniqueRecent[0] ? { ...uniqueRecent[0], playing: false } : null),
      recentTracks: uniqueRecent,
      regulars,
      lineup,
      totalDurationMs,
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
