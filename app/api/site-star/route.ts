import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getEnvValue, getRedisClient } from "@/lib/admin-auth";

export const runtime = "nodejs";

const VOTERS_KEY = "portfolio:site_star:voters:v1";
const DEVICES_KEY = "portfolio:site_star:devices:v1";
const COOKIE_NAME = "shuv_site_star_vid";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

// Dev fallback when Redis env vars are not set locally (never dirties git working tree).
const memoryVoters = new Set<string>();
const memoryDevices = new Set<string>();

function getSalt(): string {
  return getEnvValue("VISITOR_SALT") || "shuv_portfolio_site_star_salt_2026";
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "127.0.0.1"
  );
}

function hashValue(prefix: string, value: string): string {
  return crypto
    .createHash("sha256")
    .update(`site-star::${prefix}::${value}::${getSalt()}`)
    .digest("hex");
}

function computeIdentity(req: NextRequest): {
  cookieHash: string | null;
  deviceHash: string;
} {
  const existingId = req.cookies.get(COOKIE_NAME)?.value;
  const cookieHash =
    existingId && existingId.length >= 16 && existingId.length <= 64
      ? hashValue("ck", existingId)
      : null;
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";
  const deviceHash = hashValue("dev", `${ip}::${ua}`);
  return { cookieHash, deviceHash };
}

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol;
  return proto.includes("https");
}

export async function GET(req: NextRequest) {
  const { cookieHash, deviceHash } = computeIdentity(req);
  const redis = getRedisClient();

  if (!redis) {
    const starred =
      (cookieHash !== null && memoryVoters.has(cookieHash)) ||
      memoryDevices.has(deviceHash);
    return NextResponse.json(
      {
        ok: true,
        count: memoryVoters.size,
        starred,
        persistent: false,
      },
      { headers: NO_STORE }
    );
  }

  try {
    const [count, hasCookie, hasDevice] = await Promise.all([
      redis.scard(VOTERS_KEY),
      cookieHash ? redis.sismember(VOTERS_KEY, cookieHash) : Promise.resolve(0),
      redis.sismember(DEVICES_KEY, deviceHash),
    ]);
    return NextResponse.json(
      {
        ok: true,
        count: Number(count) || 0,
        starred: Boolean(hasCookie || hasDevice),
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
  let action: "star" | "unstar" | "toggle" = "toggle";
  try {
    const body = (await req.json()) as { action?: unknown };
    if (body?.action === "star" || body?.action === "unstar" || body?.action === "toggle") {
      action = body.action;
    }
  } catch {
    /* default toggle */
  }

  let visitorId = req.cookies.get(COOKIE_NAME)?.value;
  let shouldSetCookie = false;
  if (!visitorId || visitorId.length < 16 || visitorId.length > 64) {
    visitorId = crypto.randomBytes(18).toString("hex");
    shouldSetCookie = true;
  }

  const cookieHash = hashValue("ck", visitorId);
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";
  const deviceHash = hashValue("dev", `${ip}::${ua}`);
  const redis = getRedisClient();

  // Strictly 1 star per user: dedupe by BOTH HttpOnly cookie AND device+network hash
  // so cleared cookies, incognito windows, and rapid double-clicks can never add a 2nd star.
  let count = 0;
  let starred = false;
  let persistent = false;

  if (!redis) {
    const already = memoryVoters.has(cookieHash) || memoryDevices.has(deviceHash);
    const shouldStar = action === "star" ? true : action === "unstar" ? false : !already;
    if (shouldStar && !already) {
      memoryVoters.add(cookieHash);
      memoryDevices.add(deviceHash);
    } else if (!shouldStar && already) {
      memoryVoters.delete(cookieHash);
      memoryDevices.delete(deviceHash);
    }
    starred = shouldStar;
    count = memoryVoters.size;
  } else {
    persistent = true;
    try {
      const [hasCookie, hasDevice] = await Promise.all([
        redis.sismember(VOTERS_KEY, cookieHash),
        redis.sismember(DEVICES_KEY, deviceHash),
      ]);
      const already = Boolean(hasCookie || hasDevice);
      const shouldStar = action === "star" ? true : action === "unstar" ? false : !already;

      if (shouldStar) {
        if (!already) {
          // Canonical key = deviceHash so even cleared-cookie repeat POSTs never inflate SCARD
          await Promise.all([
            redis.sadd(VOTERS_KEY, deviceHash),
            redis.sadd(DEVICES_KEY, deviceHash),
          ]);
        }
        starred = true;
      } else {
        if (already) {
          await Promise.all([
            redis.srem(VOTERS_KEY, deviceHash),
            redis.srem(VOTERS_KEY, cookieHash),
            redis.srem(DEVICES_KEY, deviceHash),
          ]);
        }
        starred = false;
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
