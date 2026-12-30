import { NextResponse } from "next/server";
import {
  buildAdminCookieHeader,
  checkLoginRateLimit,
  clearFailedLogins,
  createAdminSessionToken,
  getClientIp,
  isAdminConfigured,
  isAdminRequest,
  isHttpsRequest,
  recordFailedLogin,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { isLinkedInOAuthConfigured } from "@/lib/linkedin-publish";
import {
  getStoredLinkedInAuth,
  getStoredXAuth,
  saveStoredLinkedInAuth,
  saveStoredXAuth,
} from "@/lib/public-thinking-store";
import { getValidXAuth, isXOAuthConfigured } from "@/lib/x-publish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET(req: Request) {
  const authenticated = isAdminRequest(req);
  const configured = isAdminConfigured();
  const liOAuthReady = isLinkedInOAuthConfigured();
  const liAuth = authenticated ? await getStoredLinkedInAuth() : null;
  const xOAuthReady = isXOAuthConfigured();
  const xAuth = authenticated ? ((await getValidXAuth()) ?? (await getStoredXAuth())) : null;

  return NextResponse.json(
    {
      ok: true,
      authenticated,
      configured,
      linkedin: {
        oauthConfigured: liOAuthReady,
        connected: Boolean(liAuth && (!liAuth.expiresAt || liAuth.expiresAt > Date.now())),
        name: liAuth?.name ?? null,
        expiresAt: liAuth?.expiresAt ?? null,
      },
      x: {
        oauthConfigured: xOAuthReady,
        connected: Boolean(
          xAuth && (xAuth.refreshToken || !xAuth.expiresAt || xAuth.expiresAt > Date.now()),
        ),
        username: xAuth?.username ?? null,
        name: xAuth?.name ?? null,
        expiresAt: xAuth?.expiresAt ?? null,
      },
    },
    { headers: NO_STORE },
  );
}

export async function POST(req: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Pro Admin is not configured yet. Set ADMIN_PASSWORD in environment variables.",
      },
      { status: 503, headers: NO_STORE },
    );
  }

  const ip = getClientIp(req);
  const limit = await checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many attempts. Try again in ${limit.retryAfterSec ?? 60}s.`,
      },
      { status: 429, headers: NO_STORE },
    );
  }

  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";

  if (!verifyAdminPassword(password)) {
    await recordFailedLogin(ip);
    return NextResponse.json(
      { ok: false, error: "Incorrect admin passphrase." },
      { status: 401, headers: NO_STORE },
    );
  }

  await clearFailedLogins(ip);
  const token = createAdminSessionToken();
  return NextResponse.json(
    { ok: true, authenticated: true },
    {
      headers: {
        ...NO_STORE,
        "Set-Cookie": buildAdminCookieHeader(token, false, isHttpsRequest(req)),
      },
    },
  );
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope");
  if (scope === "linkedin") {
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { ok: false, error: "Admin authentication required." },
        { status: 401, headers: NO_STORE },
      );
    }
    await saveStoredLinkedInAuth(null);
    return NextResponse.json({ ok: true, disconnected: "linkedin" }, { headers: NO_STORE });
  }
  if (scope === "x") {
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { ok: false, error: "Admin authentication required." },
        { status: 401, headers: NO_STORE },
      );
    }
    await saveStoredXAuth(null);
    return NextResponse.json({ ok: true, disconnected: "x" }, { headers: NO_STORE });
  }

  return NextResponse.json(
    { ok: true, authenticated: false },
    {
      headers: {
        ...NO_STORE,
        "Set-Cookie": buildAdminCookieHeader("", true, isHttpsRequest(req)),
      },
    },
  );
}
