import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

export const runtime = "edge";

const BOARD_KEY = "portfolio:music:songboard";
const RL_PREFIX = "portfolio:music:rl:";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };
const MAX_SONGS = 40;
const SONG_MAX = 48;
const ARTIST_MAX = 36;

export interface SongSuggestion {
  id: string;
  song: string;
  artist: string;
  likes: number;
  likedBy?: string[];
  createdAt: number;
}

const URL_PATTERN = /(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|dev|xyz|co|in|app|gg|ly|me)\b)/i;
const PROFANITY_PATTERN =
  /\b(fuck|shit|bitch|asshole|cunt|dick|pussy|bastard|nigger|faggot|slut|whore|porn|viagra|casino)\b/i;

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
  if (!url || !token || url.includes("[SENSITIVE]") || token.includes("[SENSITIVE]")) {
    return null;
  }
  return new Redis({ url, token });
}

function clean(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

async function sha256Hex(str: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf))
    .slice(0, 10)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getVisitorIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

function toPublic(songs: SongSuggestion[], vidHash: string) {
  return [...songs]
    .sort((a, b) => b.likes - a.likes || b.createdAt - a.createdAt)
    .map((s) => ({
      id: s.id,
      song: s.song,
      artist: s.artist,
      likes: s.likes,
      liked: Boolean(vidHash && s.likedBy?.includes(vidHash)),
      createdAt: s.createdAt,
    }));
}

async function readSongs(redis: Redis): Promise<SongSuggestion[]> {
  try {
    const raw = await redis.get<SongSuggestion[]>(BOARD_KEY);
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      { ok: true, configured: false, songs: [] },
      { headers: NO_STORE }
    );
  }
  const vidHash = await sha256Hex(
    `${getVisitorIp(req)}::${req.headers.get("user-agent") || ""}::shuv_music_v1`
  );
  const songs = await readSongs(redis);
  return NextResponse.json(
    { ok: true, configured: true, songs: toPublic(songs, vidHash) },
    { headers: NO_STORE }
  );
}

export async function POST(req: NextRequest) {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Song board runs in preview mode locally." },
      { status: 503, headers: NO_STORE }
    );
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400, headers: NO_STORE });
  }
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: false, error: "Rejected." }, { status: 400, headers: NO_STORE });
  }

  const vidHash = await sha256Hex(
    `${getVisitorIp(req)}::${req.headers.get("user-agent") || ""}::shuv_music_v1`
  );

  // Like / unlike toggle
  if (body.action === "like" && typeof body.id === "string") {
    const songs = await readSongs(redis);
    const updated = songs.map((s) => {
      if (s.id !== body.id) return s;
      const set = new Set(Array.isArray(s.likedBy) ? s.likedBy : []);
      if (set.has(vidHash)) set.delete(vidHash);
      else set.add(vidHash);
      return { ...s, likedBy: Array.from(set), likes: set.size };
    });
    await redis.set(BOARD_KEY, updated);
    return NextResponse.json(
      { ok: true, configured: true, songs: toPublic(updated, vidHash) },
      { headers: NO_STORE }
    );
  }

  // New song submission
  const song = clean(body.song, SONG_MAX);
  const artist = clean(body.artist, ARTIST_MAX);
  if (!song || !artist) {
    return NextResponse.json(
      { ok: false, error: "Add both a song name and artist." },
      { status: 400, headers: NO_STORE }
    );
  }
  if (URL_PATTERN.test(song) || URL_PATTERN.test(artist)) {
    return NextResponse.json(
      { ok: false, error: "No links allowed inside suggestions." },
      { status: 400, headers: NO_STORE }
    );
  }
  if (PROFANITY_PATTERN.test(song) || PROFANITY_PATTERN.test(artist)) {
    return NextResponse.json(
      { ok: false, error: "Please keep the song board respectful." },
      { status: 400, headers: NO_STORE }
    );
  }

  const rlKey = `${RL_PREFIX}${vidHash}`;
  const hits = await redis.incr(rlKey);
  if (hits === 1) await redis.expire(rlKey, 60);
  if (hits > 5) {
    return NextResponse.json(
      { ok: false, error: "Easy — wait a minute before adding another song." },
      { status: 429, headers: NO_STORE }
    );
  }

  const songs = await readSongs(redis);
  const dupe = songs.find(
    (s) => s.song.toLowerCase() === song.toLowerCase() && s.artist.toLowerCase() === artist.toLowerCase()
  );
  if (dupe) {
    return NextResponse.json(
      { ok: false, error: "That song is already on the board — give it a like instead." },
      { status: 409, headers: NO_STORE }
    );
  }

  const entry: SongSuggestion = {
    id: crypto.randomUUID().slice(0, 10),
    song,
    artist,
    likes: 1,
    likedBy: [vidHash],
    createdAt: Date.now(),
  };

  const next = [entry, ...songs].slice(0, MAX_SONGS);
  await redis.set(BOARD_KEY, next);

  return NextResponse.json(
    { ok: true, configured: true, songs: toPublic(next, vidHash) },
    { headers: NO_STORE }
  );
}
