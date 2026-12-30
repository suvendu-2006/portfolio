import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getEnvValue, getRedisClient } from "@/lib/admin-auth";

export const runtime = "nodejs";

const VOTERS_KEY = "portfolio:site_star:voters:v1";
const COOKIE_NAME = "shuv_site_star_vid";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

// Dev fallback when Redis env vars are not set locally (never dirties git working tree).
const memoryVoters = new Set<string>();

function getSalt(): string {
  return getEnvValue("VISITOR_SALT") || "shuv_portfolio_site_star_salt_2026";
}

function hashVisitorId(id: string): string {
  return crypto
    .createHash("sha256")
    .update(`site-star::${id}::${getSalt()}`)
    .digest("hex");
}

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol;
  return proto.includes("https");
}

export async function GET(req: NextRequest) {
  const existingId = req.cookies.get(COOKIE_NAME)?.value;
  const voterHash = existingId ? hashVisitorId(existingId) : null;
  const redis = getRedisClient();

  if (!redis) {
    return NextResponse.json(
      {
        ok: true,
        count: memoryVoters.size,
        starred: Boolean(voterHash && memoryVoters.has(voterHash)),
        persistent: false,
      },
      { headers: NO_STORE }
    );
  }

  try {
    const [count, starred] = await Promise.all([
      redis.scard(VOTERS_KEY),
      voterHash ? redis.sismember(VOTERS_KEY, voterHash) : Promise.resolve(0),
    ]);
    return NextResponse.json(
      {
        ok: true,
        count: Number(count) || 0,
        starred: Boolean(starred),
        persistent: true,
      },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("Site star GET error:", err);
    return NextResponse.json(
      { ok: false, count: 0, starred: false },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function POST(req: NextRequest) {
  let visitorId = req.cookies.get(COOKIE_NAME)?.value;
  let shouldSetCookie = false;
  if (!visitorId || visitorId.length < 16 || visitorId.length > 64) {
    visitorId = crypto.randomBytes(18).toString("hex");
    shouldSetCookie = true;
  }
  const voterHash = hashVisitorId(visitorId);
  const redis = getRedisClient();

  let count = 0;
  let starred = false;
  let persistent = false;

  if (!redis) {
    if (memoryVoters.has(voterHash)) {
      memoryVoters.delete(voterHash);
      starred = false;
    } else {
      memoryVoters.add(voterHash);
      starred = true;
    }
    count = memoryVoters.size;
  } else {
    persistent = true;
    try {
      const already = await redis.sismember(VOTERS_KEY, voterHash);
      if (already) {
        await redis.srem(VOTERS_KEY, voterHash);
        starred = false;
      } else {
        await redis.sadd(VOTERS_KEY, voterHash);
        starred = true;
      }
      count = Number(await redis.scard(VOTERS_KEY)) || 0;
    } catch (err) {
      console.error("Site star POST error:", err);
      return NextResponse.json(
        { ok: false, error: "Could not save star right now." },
        { status: 500, headers: NO_STORE }
      );
    }
  }

  const res = NextResponse.json(
    { ok: true, count, starred, persistent },
    { headers: NO_STORE }
  );

  if (shouldSetCookie) {
    res.cookies.set(COOKIE_NAME, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(req),
      path: "/",
      maxAge: 60 * 60 * 24 * 365 * 2, // 2 years
    });
  }

  return res;
}
