import {
  escapeHtml,
  getEnvValue,
  isAdminRequest,
  parseCookies,
} from "@/lib/admin-auth";
import { saveStoredLinkedInAuth } from "@/lib/public-thinking-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function renderPage(title: string, body: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  body { background: #0a0a0b; color: #f4f4f5; font-family: ui-sans-serif, system-ui, sans-serif;
         display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 24px; }
  .card { max-width: 460px; border: 1px solid #27272a; border-radius: 16px; padding: 28px;
          background: #111113; }
  h1 { font-size: 18px; margin: 0 0 10px; }
  p { color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 18px; }
  a { display: inline-block; padding: 8px 14px; border-radius: 8px; background: #f4f4f5;
      color: #0a0a0b; text-decoration: none; font-size: 13px; font-weight: 600; }
</style>
</head>
<body><div class="card">${body}</div></body>
</html>`;
}

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return new Response(
      renderPage(
        "Admin Required",
        `<h1>Pro Admin session required</h1><p>Sign in as Pro Admin in Public thinking first, then connect LinkedIn.</p><a href="/?space=public-thinking">Return to site</a>`,
      ),
      { status: 401, headers: { "Content-Type": "text/html" } },
    );
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookies = parseCookies(req.headers.get("cookie"));

  if (!code || !state || cookies.shuv_li_oauth_state !== state) {
    return new Response(
      renderPage(
        "LinkedIn Auth Cancelled",
        `<h1>LinkedIn authorization failed</h1><p>Missing code or state mismatch. Please try again from Pro Admin.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 400, headers: { "Content-Type": "text/html" } },
    );
  }

  const clientId = getEnvValue("LINKEDIN_CLIENT_ID");
  const clientSecret = getEnvValue("LINKEDIN_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    return new Response(
      renderPage(
        "Missing Config",
        `<h1>LinkedIn credentials missing</h1><p>Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET in your environment.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 501, headers: { "Content-Type": "text/html" } },
    );
  }

  const redirectUri = `${url.origin}/api/linkedin/callback`;
  const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    return new Response(
      renderPage(
        "Token Exchange Failed",
        `<h1>Token exchange failed (${tokenRes.status})</h1><p>Double-check your redirect URL in LinkedIn Developers matches <code>${escapeHtml(redirectUri)}</code>.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      {
        status: 502,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) {
    return new Response(
      renderPage(
        "No Token",
        `<h1>No access token returned</h1><p>Try connecting LinkedIn again from Pro Admin.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 502, headers: { "Content-Type": "text/html" } },
    );
  }

  const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!profileRes.ok) {
    return new Response(
      renderPage(
        "Profile Lookup Failed",
        `<h1>Could not read LinkedIn profile (${profileRes.status})</h1><p>Make sure the "Sign In with LinkedIn using OpenID Connect" product is enabled on your LinkedIn app.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 502, headers: { "Content-Type": "text/html" } },
    );
  }

  const userInfo = (await profileRes.json()) as { sub?: string; name?: string };
  if (!userInfo.sub) {
    return new Response(
      renderPage(
        "Missing Person URN",
        `<h1>Could not read LinkedIn member ID</h1><p>Ensure <code>openid</code> and <code>profile</code> scopes are enabled.</p><a href="/?space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 502, headers: { "Content-Type": "text/html" } },
    );
  }

  await saveStoredLinkedInAuth({
    accessToken: tokenData.access_token,
    personUrn: `urn:li:person:${userInfo.sub}`,
    name: userInfo.name || "LinkedIn Member",
    expiresAt: Date.now() + (tokenData.expires_in ?? 60 * 60 * 24 * 60) * 1000,
    connectedAt: Date.now(),
  });

  return new Response(
    renderPage(
      "LinkedIn Connected",
      `<h1>LinkedIn connected (${escapeHtml(userInfo.name || "Profile")})</h1><p>Pro Admin can now publish posts directly to your LinkedIn feed from your portfolio.</p><a href="/?space=public-thinking">Back to Public thinking</a>`,
    ),
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
        "Set-Cookie": "shuv_li_oauth_state=; Path=/; HttpOnly; Max-Age=0",
      },
    },
  );
}
