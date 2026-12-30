import crypto from "node:crypto";
import { getEnvValue, isAdminRequest, isHttpsRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Kicks off the WakaTime OAuth flow — gated by Pro Admin + CSRF state cookie.
 */
export async function GET(request: Request) {
  if (!isAdminRequest(request)) {
    return new Response("Pro Admin authentication required before connecting WakaTime.", {
      status: 401,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const clientId = getEnvValue("WAKATIME_CLIENT_ID");
  if (!clientId) {
    return new Response(
      "WakaTime OAuth app not configured yet — WAKATIME_CLIENT_ID is missing.",
      { status: 501, headers: { "Content-Type": "text/plain" } },
    );
  }

  const origin = new URL(request.url).origin;
  const redirectUri = `${origin}/api/wakatime/callback`;
  const state = crypto.randomBytes(16).toString("hex");
  const authorizeUrl =
    `https://wakatime.com/oauth/authorize` +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&response_type=code` +
    `&scope=read_stats` +
    `&state=${encodeURIComponent(state)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}`;

  const secure = isHttpsRequest(request);
  const cookie = [
    `shuv_wt_oauth_state=${state}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=600",
    ...(secure ? ["Secure"] : []),
  ].join("; ");

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizeUrl,
      "Set-Cookie": cookie,
    },
  });
}
