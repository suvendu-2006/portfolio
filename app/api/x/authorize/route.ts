import crypto from "node:crypto";
import { getEnvValue, isAdminRequest, isHttpsRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return new Response("Pro Admin login required before connecting X.", {
      status: 401,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const clientId = getEnvValue("X_CLIENT_ID");
  if (!clientId) {
    return new Response(
      "X OAuth 2.0 not configured — set X_CLIENT_ID and X_CLIENT_SECRET.",
      { status: 501, headers: { "Content-Type": "text/plain" } },
    );
  }

  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/x/callback`;
  const state = crypto.randomBytes(16).toString("hex");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const scope = "tweet.read tweet.write users.read media.write offline.access";

  const authorizeUrl =
    `https://x.com/i/oauth2/authorize` +
    `?response_type=code` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&state=${encodeURIComponent(state)}` +
    `&code_challenge=${encodeURIComponent(codeChallenge)}` +
    `&code_challenge_method=S256`;

  const cookiePayload = Buffer.from(
    JSON.stringify({ state, codeVerifier }),
    "utf8",
  ).toString("base64url");

  const secure = isHttpsRequest(req);
  const cookie = [
    `shuv_x_oauth=${cookiePayload}`,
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
