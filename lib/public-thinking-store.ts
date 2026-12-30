import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { PublicThinkingPost } from "@/data/public-thinking";
import { getRedisClient } from "@/lib/admin-auth";

const POSTS_KEY = "portfolio:public_thinking:custom_posts:v1";
const HIDDEN_IDS_KEY = "portfolio:public_thinking:hidden_ids:v1";
const LINKEDIN_AUTH_KEY = "portfolio:public_thinking:linkedin_auth:v1";
const X_AUTH_KEY = "portfolio:public_thinking:x_auth:v1";
const SPOTIFY_AUTH_KEY = "portfolio:spotify:player_oauth:v1";
const IMAGE_KEY_PREFIX = "portfolio:public_thinking:img:v1:";

const CUSTOM_STORE_FILE = path.join(process.cwd(), "data", "public-thinking-custom.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "images", "public-thinking", "uploads");

export interface LinkedInAuthRecord {
  accessToken: string;
  personUrn: string;
  name: string;
  expiresAt: number;
  connectedAt: number;
}

export interface XAuthRecord {
  accessToken: string;
  refreshToken?: string;
  userId: string;
  username: string;
  name: string;
  expiresAt: number;
  connectedAt: number;
}

export interface SpotifyPlayerAuthRecord {
  accessToken: string;
  refreshToken?: string;
  userId: string;
  displayName: string;
  product: string;
  expiresAt: number;
  connectedAt: number;
}

interface LocalCustomStore {
  posts: PublicThinkingPost[];
  hiddenIds: string[];
  linkedinAuth?: LinkedInAuthRecord | null;
  xAuth?: XAuthRecord | null;
  spotifyAuth?: SpotifyPlayerAuthRecord | null;
}

function readLocalStore(): LocalCustomStore {
  try {
    if (!fs.existsSync(CUSTOM_STORE_FILE)) {
      return { posts: [], hiddenIds: [], linkedinAuth: null, xAuth: null, spotifyAuth: null };
    }
    const parsed = JSON.parse(fs.readFileSync(CUSTOM_STORE_FILE, "utf8")) as Partial<LocalCustomStore>;
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      hiddenIds: Array.isArray(parsed.hiddenIds) ? parsed.hiddenIds : [],
      linkedinAuth: parsed.linkedinAuth ?? null,
      xAuth: parsed.xAuth ?? null,
      spotifyAuth: parsed.spotifyAuth ?? null,
    };
  } catch {
    return { posts: [], hiddenIds: [], linkedinAuth: null, xAuth: null, spotifyAuth: null };
  }
}

function writeLocalStore(next: LocalCustomStore): void {
  try {
    fs.mkdirSync(path.dirname(CUSTOM_STORE_FILE), { recursive: true });
    fs.writeFileSync(CUSTOM_STORE_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    /* ignore on read-only serverless fs */
  }
}

export async function getCustomPostsState(): Promise<{
  posts: PublicThinkingPost[];
  hiddenIds: string[];
}> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const [posts, hiddenIds] = await Promise.all([
        redis.get<PublicThinkingPost[]>(POSTS_KEY),
        redis.get<string[]>(HIDDEN_IDS_KEY),
      ]);
      return {
        posts: Array.isArray(posts) ? posts : [],
        hiddenIds: Array.isArray(hiddenIds) ? hiddenIds : [],
      };
    } catch {
      /* fallback below */
    }
  }
  const local = readLocalStore();
  return { posts: local.posts, hiddenIds: local.hiddenIds };
}

export async function saveCustomPostsState(
  posts: PublicThinkingPost[],
  hiddenIds?: string[],
): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    await redis.set(POSTS_KEY, posts);
    if (hiddenIds) {
      await redis.set(HIDDEN_IDS_KEY, hiddenIds);
    }
    return;
  }
  const cur = readLocalStore();
  writeLocalStore({
    ...cur,
    posts,
    hiddenIds: hiddenIds ?? cur.hiddenIds,
  });
}

export async function getStoredLinkedInAuth(): Promise<LinkedInAuthRecord | null> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const rec = await redis.get<LinkedInAuthRecord>(LINKEDIN_AUTH_KEY);
      return rec && rec.accessToken ? rec : null;
    } catch {
      return null;
    }
  }
  const local = readLocalStore();
  return local.linkedinAuth && local.linkedinAuth.accessToken
    ? local.linkedinAuth
    : null;
}

export async function saveStoredLinkedInAuth(
  record: LinkedInAuthRecord | null,
): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    if (record) {
      await redis.set(LINKEDIN_AUTH_KEY, record);
    } else {
      await redis.del(LINKEDIN_AUTH_KEY);
    }
    return;
  }
  const cur = readLocalStore();
  writeLocalStore({
    ...cur,
    linkedinAuth: record,
  });
}

export async function getStoredXAuth(): Promise<XAuthRecord | null> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const rec = await redis.get<XAuthRecord>(X_AUTH_KEY);
      return rec && rec.accessToken ? rec : null;
    } catch {
      return null;
    }
  }
  const local = readLocalStore();
  return local.xAuth && local.xAuth.accessToken ? local.xAuth : null;
}

export async function saveStoredXAuth(record: XAuthRecord | null): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    if (record) {
      await redis.set(X_AUTH_KEY, record);
    } else {
      await redis.del(X_AUTH_KEY);
    }
    return;
  }
  const cur = readLocalStore();
  writeLocalStore({
    ...cur,
    xAuth: record,
  });
}

export async function getStoredSpotifyPlayerAuth(): Promise<SpotifyPlayerAuthRecord | null> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const rec = await redis.get<SpotifyPlayerAuthRecord>(SPOTIFY_AUTH_KEY);
      return rec && rec.accessToken ? rec : null;
    } catch {
      return null;
    }
  }
  const local = readLocalStore();
  return local.spotifyAuth && local.spotifyAuth.accessToken ? local.spotifyAuth : null;
}

export async function saveStoredSpotifyPlayerAuth(
  record: SpotifyPlayerAuthRecord | null,
): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    if (record) {
      await redis.set(SPOTIFY_AUTH_KEY, record);
    } else {
      await redis.del(SPOTIFY_AUTH_KEY);
    }
    return;
  }
  const cur = readLocalStore();
  writeLocalStore({
    ...cur,
    spotifyAuth: record,
  });
}

interface StoredImagePayload {
  mime: string;
  base64: string;
}

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function saveUploadedImage(dataUrl: string): Promise<string> {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim(),
  );
  if (!match) {
    throw new Error("Unsupported image format. Please use JPG, PNG, or WebP.");
  }
  const mime = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  const base64 = match[2];
  const byteLength = Buffer.byteLength(base64, "base64");
  if (byteLength > 2.5 * 1024 * 1024) {
    throw new Error("Image exceeds 2.5 MB after compression.");
  }

  const ext = ALLOWED_MIME[mime] ?? "jpg";
  const id = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}`;

  const redis = getRedisClient();
  if (redis) {
    await redis.set<StoredImagePayload>(
      `${IMAGE_KEY_PREFIX}${id}`,
      { mime, base64 },
      { ex: 60 * 60 * 24 * 365 * 2 },
    );
    return `/api/public-thinking/image/${id}`;
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const filename = `${id}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), Buffer.from(base64, "base64"));
  return `/api/public-thinking/image/${id}`;
}

export async function loadUploadedImageFromRedis(
  id: string,
): Promise<{ mime: string; bytes: Buffer } | null> {
  if (!/^[a-zA-Z0-9_-]{6,64}$/.test(id)) return null;
  const redis = getRedisClient();
  if (redis) {
    const payload = await redis.get<StoredImagePayload>(`${IMAGE_KEY_PREFIX}${id}`);
    if (payload?.base64 && payload?.mime) {
      return {
        mime: payload.mime,
        bytes: Buffer.from(payload.base64, "base64"),
      };
    }
  }

  for (const [ext, mime] of [
    ["jpg", "image/jpeg"],
    ["png", "image/png"],
    ["webp", "image/webp"],
  ] as const) {
    const filePath = path.join(UPLOAD_DIR, `${id}.${ext}`);
    if (fs.existsSync(filePath)) {
      return { mime, bytes: fs.readFileSync(filePath) };
    }
  }
  return null;
}
