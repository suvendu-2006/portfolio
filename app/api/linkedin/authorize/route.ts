import crypto from "node:crypto";
import { getEnvValue, isAdminRequest, isHttpsRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return new Response("Pro Admin login required before connecting LinkedIn.", {
      status: 401,
      headers: { "Content-Type": "text/plain" },
    });
  }

  const clientId = getEnvValue("LINKEDIN_CLIENT_ID");
  if (!clientId) {
    return new Response(
      "LinkedIn OAuth app not configured — set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.",
      { status: 501, headers: { "Content-Type": "text/plain" } },
    );
  }

  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/linkedin/callback`;
  const state = crypto.randomBytes(16).toString("hex");
  const scope = "openid profile w_member_social";

  const authorizeUrl =
    `https://www.linkedin.com/oauth/v2/authorization` +
    `?response_type=code` +
    `&client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&state=${encodeURIComponent(state)}` +
    `&scope=${encodeURIComponent(scope)}`;

  const secure = isHttpsRequest(req);
  const cookie = [
    `shuv_li_oauth_state=${state}`,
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
