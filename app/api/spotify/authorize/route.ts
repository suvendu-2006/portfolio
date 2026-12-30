import crypto from "node:crypto";
import { getEnvValue, isAdminRequest, isHttpsRequest } from "@/lib/admin-auth";
import { SPOTIFY_PLAYER_SCOPES } from "@/lib/spotify-player";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return new Response(
      "Pro Admin session required before connecting Spotify Premium.",
      { status: 401, headers: { "Content-Type": "text/plain" } },
    );
  }

  const clientId = getEnvValue("SPOTIFY_CLIENT_ID");
  if (!clientId) {
    return new Response(
      "Spotify OAuth not configured — set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET.",
      { status: 501, headers: { "Content-Type": "text/plain" } },
    );
  }

  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/spotify/callback`;
  const state = crypto.randomBytes(16).toString("hex");

  const authorizeUrl =
    `https://accounts.spotify.com/authorize` +
    `?response_type=code` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&scope=${encodeURIComponent(SPOTIFY_PLAYER_SCOPES)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&state=${encodeURIComponent(state)}` +
    `&show_dialog=true`;

  const secure = isHttpsRequest(req);
  const cookie = [
    `shuv_sp_oauth=${state}`,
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
