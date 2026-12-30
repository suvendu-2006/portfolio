import {
  escapeHtml,
  getEnvValue,
  isAdminRequest,
  parseCookies,
} from "@/lib/admin-auth";
import { saveStoredXAuth } from "@/lib/public-thinking-store";
import { buildXBasicAuthHeader } from "@/lib/x-publish";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HTML_HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
} as const;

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
  .card { max-width: 480px; border: 1px solid #27272a; border-radius: 16px; padding: 28px;
          background: #111113; }
  h1 { font-size: 18px; margin: 0 0 10px; }
  p { color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 18px; }
  code { background: #1c1c20; padding: 2px 6px; border-radius: 5px; font-size: 12px; color: #e4e4e7; }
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
        `<h1>Pro Admin session required</h1><p>Sign in as Pro Admin in Public thinking first, then connect X.</p><a href="/?mode=studio&space=public-thinking">Return to site</a>`,
      ),
      { status: 401, headers: HTML_HEADERS },
    );
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error");

  if (errorParam) {
    return new Response(
      renderPage(
        "X Auth Cancelled",
        `<h1>X authorization declined (${escapeHtml(errorParam)})</h1><p>Please try again from Public thinking Pro Admin.</p><a href="/?mode=studio&space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 400, headers: HTML_HEADERS },
    );
  }

  const cookies = parseCookies(req.headers.get("cookie"));
  let storedState = "";
  let codeVerifier = "";
  try {
    if (cookies.shuv_x_oauth) {
      const parsed = JSON.parse(
        Buffer.from(cookies.shuv_x_oauth, "base64url").toString("utf8"),
      ) as { state?: string; codeVerifier?: string };
      storedState = parsed.state || "";
      codeVerifier = parsed.codeVerifier || "";
    }
  } catch {
    /* ignore */
  }

  if (!code || !state || !storedState || state !== storedState || !codeVerifier) {
    return new Response(
      renderPage(
        "X Auth State Mismatch",
        `<h1>X authorization failed</h1><p>Missing authorization code or state mismatch. Please click Connect X again from Pro Admin.</p><a href="/?mode=studio&space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 400, headers: HTML_HEADERS },
    );
  }

  const clientId = getEnvValue("X_CLIENT_ID");
  const clientSecret = getEnvValue("X_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    return new Response(
      renderPage(
        "Missing Config",
        `<h1>X credentials missing</h1><p>Set <code>X_CLIENT_ID</code> and <code>X_CLIENT_SECRET</code> in your environment.</p><a href="/?mode=studio&space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 501, headers: HTML_HEADERS },
    );
  }

  const redirectUri = `${url.origin}/api/x/callback`;
  const tokenRes = await fetch("https://api.x.com/2/oauth2/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: buildXBasicAuthHeader(clientId, clientSecret),
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
      client_id: clientId,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => "");
    return new Response(
      renderPage(
        "Token Exchange Failed",
        `<h1>X token exchange failed (${tokenRes.status})</h1><p>Make sure your Callback URI in the X Developer Console matches <code>${escapeHtml(redirectUri)}</code> and App permissions are set to Read and Write.</p><p>${escapeHtml(errText.slice(0, 220))}</p><a href="/?mode=studio&space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 502, headers: HTML_HEADERS },
    );
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) {
    return new Response(
      renderPage(
        "No Token",
        `<h1>No X access token returned</h1><p>Try connecting X again from Pro Admin.</p><a href="/?mode=studio&space=public-thinking">Return to Public thinking</a>`,
      ),
      { status: 502, headers: HTML_HEADERS },
    );
  }

  const meRes = await fetch("https://api.x.com/2/users/me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  let userId = "unknown";
  let username = "subh792465";
  let name = "subh";
  if (meRes.ok) {
    const meJson = (await meRes.json()) as {
      data?: { id?: string; username?: string; name?: string };
    };
    if (meJson.data?.id) userId = meJson.data.id;
    if (meJson.data?.username) username = meJson.data.username;
    if (meJson.data?.name) name = meJson.data.name;
  }

  await saveStoredXAuth({
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    userId,
    username,
    name,
    expiresAt: Date.now() + (tokenData.expires_in ?? 7200) * 1000,
    connectedAt: Date.now(),
  });

  return new Response(
    renderPage(
      "X Connected",
      `<h1>X connected (@${escapeHtml(username)})</h1><p>Pro Admin can now publish text &amp; photos straight to X from Public thinking (whenever your X API credits are funded, with automatic 1-click composer fallback otherwise).</p><a href="/?mode=studio&space=public-thinking">Back to Public thinking</a>`,
    ),
    {
      headers: {
        ...HTML_HEADERS,
        "Set-Cookie": "shuv_x_oauth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      },
    },
  );
}
