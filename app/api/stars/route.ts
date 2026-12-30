import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { Redis } from "@upstash/redis";
import {
  getClientIp,
  getEnvValue,
  getRedisClient,
  isAdminRequest,
  isHttpsRequest,
} from "@/lib/admin-auth";
import {
  findOpenStarSlot,
  MAX_STARS,
  validateStarInput,
  type PublicStar,
  type StoredStar,
} from "@/lib/constellation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STARS_KEY = "portfolio:constellation:stars";
const ARCHIVE_KEY = "portfolio:constellation:archive";
const RATE_KEY_PREFIX = "portfolio:constellation:rl:";
const COOKIE_NAME = "shuv_star_vid";
const SALT = getEnvValue("VISITOR_SALT") || "shuv_portfolio_visitor_secret_salt_2026";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function sha256Hex(str: string): string {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

function computeOwnerHashes(req: NextRequest, existingCookie?: string) {
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";
  const ipHash = sha256Hex(`ip::${ip}::${ua}::${SALT}`);
  const cookieHash = existingCookie ? sha256Hex(`ck::${existingCookie}::${SALT}`) : null;
  return { ipHash, cookieHash, primary: cookieHash ?? ipHash };
}

function toPublic(stars: StoredStar[], ownerHashes: Set<string>): {
  publicStars: PublicStar[];
  myStarId: string | null;
} {
  let myStarId: string | null = null;
  const publicStars = stars.map((s) => {
    const isMine = ownerHashes.has(s.ownerHash);
    if (isMine) myStarId = s.id;
    return {
      id: s.id,
      x: s.x,
      y: s.y,
      name: s.name,
      note: s.note,
      tint: s.tint,
      createdAt: s.createdAt,
      ...(isMine ? { isMine: true } : {}),
    };
  });
  return { publicStars, myStarId };
}

async function readStars(redis: Redis): Promise<StoredStar[]> {
  try {
    const raw = await redis.get<StoredStar[]>(STARS_KEY);
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json(
      { ok: true, configured: false, maxStars: MAX_STARS, stars: [], myStarId: null },
      { headers: NO_STORE }
    );
  }

  try {
    const existingCookie = req.cookies.get(COOKIE_NAME)?.value;
    const { ipHash, cookieHash } = computeOwnerHashes(req, existingCookie);
    const ownerSet = new Set<string>([ipHash, ...(cookieHash ? [cookieHash] : [])]);
    const stored = await readStars(redis);
    const { publicStars, myStarId } = toPublic(stored, ownerSet);
    return NextResponse.json(
      { ok: true, configured: true, maxStars: MAX_STARS, stars: publicStars, myStarId },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("Constellation GET error:", err);
    return NextResponse.json(
      { ok: false, configured: true, maxStars: MAX_STARS, stars: [], myStarId: null },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function POST(req: NextRequest) {
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Star storage is offline right now." },
      { status: 503, headers: NO_STORE }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = validateStarInput(rawBody);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400, headers: NO_STORE });
  }

  try {
    const existingCookie = req.cookies.get(COOKIE_NAME)?.value;
    const freshCookie = existingCookie || crypto.randomUUID();
    const { ipHash, cookieHash } = computeOwnerHashes(req, existingCookie);
    const ownerSet = new Set<string>([ipHash, ...(cookieHash ? [cookieHash] : [])]);
    const primaryOwner = ipHash; // IP+UA keeps 1 star per visitor even if cookies are cleared

    // Rate limit: max 5 updates per 60 seconds per visitor fingerprint
    const rlKey = `${RATE_KEY_PREFIX}${primaryOwner.slice(0, 24)}`;
    const hits = await redis.incr(rlKey);
    if (hits === 1) await redis.expire(rlKey, 60);
    if (hits > 5) {
      return NextResponse.json(
        { ok: false, error: "Easy — wait a moment before moving your star again." },
        { status: 429, headers: NO_STORE }
      );
    }

    const stored = await readStars(redis);
    const existingIdx = stored.findIndex((s) => ownerSet.has(s.ownerHash) || s.ownerHash === primaryOwner);
    const existingStar = existingIdx >= 0 ? stored[existingIdx] : undefined;

    // 5s cooldown on consecutive edits by the same visitor
    const now = Date.now();
    if (existingStar && now - existingStar.createdAt < 5000) {
      return NextResponse.json(
        { ok: false, error: "Give it a few seconds before updating again." },
        { status: 429, headers: NO_STORE }
      );
    }

    // Prevent overlapping blobs server-side
    const open = findOpenStarSlot(parsed.data.x, parsed.data.y, stored, existingStar?.id);

    const record: StoredStar = {
      id: existingStar?.id ?? crypto.randomUUID().slice(0, 10),
      x: open.x,
      y: open.y,
      name: parsed.data.name,
      note: parsed.data.note,
      tint: parsed.data.tint,
      createdAt: now,
      ownerHash: primaryOwner,
    };

    const next = existingIdx >= 0
      ? stored.map((s, idx) => (idx === existingIdx ? record : s))
      : [...stored, record];

    // Enforce hard visual cap of MAX_STARS = 36 (archive oldest safely in Redis)
    let visible = next;
    if (next.length > MAX_STARS) {
      const overflow = next.slice(0, next.length - MAX_STARS);
      visible = next.slice(next.length - MAX_STARS);
      try {
        for (const old of overflow) {
          await redis.lpush(ARCHIVE_KEY, JSON.stringify(old));
        }
        await redis.ltrim(ARCHIVE_KEY, 0, 199);
      } catch {
        /* non-fatal archive write */
      }
    }

    await redis.set(STARS_KEY, visible);

    const { publicStars, myStarId } = toPublic(visible, new Set([primaryOwner]));
    const res = NextResponse.json(
      {
        ok: true,
        configured: true,
        maxStars: MAX_STARS,
        stars: publicStars,
        myStarId,
        updated: Boolean(existingStar),
      },
      { headers: NO_STORE }
    );

    if (!existingCookie) {
      res.cookies.set(COOKIE_NAME, freshCookie, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttpsRequest(req),
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return res;
  } catch (err) {
    console.error("Constellation POST error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not save your star right now." },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing star id" }, { status: 400, headers: NO_STORE });
  }
  const redis = getRedisClient();
  if (!redis) {
    return NextResponse.json({ ok: false, error: "Redis not configured" }, { status: 503, headers: NO_STORE });
  }
  const stored = await readStars(redis);
  const filtered = stored.filter((s) => s.id !== id);
  await redis.set(STARS_KEY, filtered);
  return NextResponse.json(
    { ok: true, removed: stored.length - filtered.length, remaining: filtered.length },
    { headers: NO_STORE }
  );
}
