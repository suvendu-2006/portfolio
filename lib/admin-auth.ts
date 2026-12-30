import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";

const SESSION_COOKIE = "shuv_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 6;

const localAttempts = new Map<string, { count: number; resetAt: number }>();
let cachedLocalEnv: Record<string, string> | null = null;

export function readLocalEnv(): Record<string, string> {
  if (cachedLocalEnv) return cachedLocalEnv;
  try {
    const p = path.join(process.cwd(), ".env.local");
    if (!fs.existsSync(p)) {
      cachedLocalEnv = {};
      return cachedLocalEnv;
    }
    const out: Record<string, string> = {};
    for (const raw of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const idx = line.indexOf("=");
      out[line.slice(0, idx).trim()] = line
        .slice(idx + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
    }
    cachedLocalEnv = out;
    return out;
  } catch {
    return {};
  }
}

export function getEnvValue(key: string): string {
  const fromProc = process.env[key];
  if (fromProc && !fromProc.includes("[SENSITIVE]")) return fromProc.trim();
  const local = readLocalEnv();
  const fromLocal = local[key];
  if (fromLocal && !fromLocal.includes("[SENSITIVE]")) return fromLocal.trim();
  return "";
}

export function getRedisClient(): Redis | null {
  const url =
    getEnvValue("UPSTASH_REDIS_REST_URL") ||
    getEnvValue("KV_REST_API_URL") ||
    getEnvValue("STORAGE_REST_API_URL") ||
    getEnvValue("REDIS_REST_API_URL");
  const token =
    getEnvValue("UPSTASH_REDIS_REST_TOKEN") ||
    getEnvValue("KV_REST_API_TOKEN") ||
    getEnvValue("STORAGE_REST_API_TOKEN") ||
    getEnvValue("REDIS_REST_API_TOKEN");
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export function isAdminConfigured(): boolean {
  return getEnvValue("ADMIN_PASSWORD").length >= 6;
}

function getSigningSecret(): string {
  const explicit = getEnvValue("ADMIN_SESSION_SECRET");
  if (explicit) return explicit;
  const pw = getEnvValue("ADMIN_PASSWORD");
  if (!pw) return "";
  return crypto.createHash("sha256").update(`shuv_admin_key_v1::${pw}`).digest("hex");
}

function timingSafeMatch(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getEnvValue("ADMIN_PASSWORD");
  if (!expected || expected.length < 6 || !candidate) return false;
  return timingSafeMatch(candidate, expected);
}

export function createAdminSessionToken(): string {
  const secret = getSigningSecret();
  if (!secret) throw new Error("Admin password is not configured");
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("hex");
  const payload = `${exp}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getSigningSecret();
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000) || !nonce || !sig) {
    return false;
  }
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${expStr}.${nonce}`)
    .digest("base64url");
  return timingSafeMatch(sig, expectedSig);
}

export function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function isAdminRequest(req: Request): boolean {
  const cookies = parseCookies(req.headers.get("cookie"));
  return verifyAdminSessionToken(cookies[SESSION_COOKIE]);
}

export function isHttpsRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (proto === "https") return true;
  if (proto === "http") return false;
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function buildAdminCookieHeader(
  token: string,
  clear = false,
  secure = false,
): string {
  const parts = [
    `${SESSION_COOKIE}=${clear ? "" : encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${clear ? 0 : SESSION_TTL_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function getClientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

const LOGIN_RL_TTL_SECONDS = 15 * 60;
const LOGIN_RL_KEY_PREFIX = "portfolio:admin_login_rl:v1:";

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLoginRlKey(ip: string): string {
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24);
  return `${LOGIN_RL_KEY_PREFIX}${ipHash}`;
}

export async function checkLoginRateLimit(
  ip: string,
): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const key = getLoginRlKey(ip);
      const count = await redis.get<number>(key);
      if (typeof count === "number" && count >= RATE_LIMIT_MAX_ATTEMPTS) {
        const ttl = await redis.ttl(key);
        return {
          allowed: false,
          retryAfterSec: ttl > 0 ? ttl : LOGIN_RL_TTL_SECONDS,
        };
      }
      return { allowed: true };
    } catch {
      /* fallback cleanly to memory */
    }
  }

  const now = Date.now();
  const entry = localAttempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  return { allowed: true };
}

export async function recordFailedLogin(ip: string): Promise<void> {
  const now = Date.now();
  const existing = localAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    localAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }

  const redis = getRedisClient();
  if (redis) {
    try {
      const key = getLoginRlKey(ip);
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, LOGIN_RL_TTL_SECONDS);
      }
    } catch {
      /* ignore transient Redis failure */
    }
  }
}

export async function clearFailedLogins(ip: string): Promise<void> {
  localAttempts.delete(ip);
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.del(getLoginRlKey(ip));
    } catch {
      /* ignore */
    }
  }
}
