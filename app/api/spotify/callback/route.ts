import {
  escapeHtml,
  getEnvValue,
  isAdminRequest,
  parseCookies,
} from "@/lib/admin-auth";
import { saveStoredSpotifyPlayerAuth } from "@/lib/public-thinking-store";
import {
  buildSpotifyBasicAuthHeader,
  getSpotifyRedirectUri,
} from "@/lib/spotify-player";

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
  .card { max-width: 480px; border: 1px solid #27272a; border-radius: 16px; padding: 28px;
          background: #111113; }
  h1 { font-size: 18px; margin: 0 0 10px; }
  p { color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 18px; }
  code { background: #1c1c20; padding: 2px 6px; border-radius: 5px; font-size: 12px; color: #e4e4e7; }
  a { display: inline-block; padding: 8px 14px; border-radius: 8px; background: #1DB954;
      color: #08110b; text-decoration: none; font-size: 13px; font-weight: 700; }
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
        `<h1>Pro Admin session required</h1><p>Unlock Admin on the Music page first, then connect Spotify Premium.</p><a href="/music">Return to Music</a>`,
      ),
      { status: 401, headers: { "Content-Type": "text/html" } },
    );
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error");

  if (errorParam) {
    return new Response(
      renderPage(
        "Spotify Auth Cancelled",
        `<h1>Spotify authorization declined (${escapeHtml(errorParam)})</h1><p>Please try again from the Music page.</p><a href="/music">Return to Music</a>`,
      ),
      {
        status: 400,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const cookies = parseCookies(req.headers.get("cookie"));
  if (!code || !state || !cookies.shuv_sp_oauth || state !== cookies.shuv_sp_oauth) {
    return new Response(
      renderPage(
        "Spotify Auth Failed",
        `<h1>Spotify authorization state mismatch</h1><p>Please click Connect Spotify Premium again on the Music page.</p><a href="/music">Return to Music</a>`,
      ),
      { status: 400, headers: { "Content-Type": "text/html" } },
    );
  }

  const clientId = getEnvValue("SPOTIFY_CLIENT_ID");
  const clientSecret = getEnvValue("SPOTIFY_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    return new Response(
      renderPage(
        "Missing Config",
        `<h1>Spotify credentials missing</h1><p>Set <code>SPOTIFY_CLIENT_ID</code> and <code>SPOTIFY_CLIENT_SECRET</code>.</p><a href="/music">Return to Music</a>`,
      ),
      { status: 501, headers: { "Content-Type": "text/html" } },
    );
  }

  const redirectUri = getSpotifyRedirectUri(req);
  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: buildSpotifyBasicAuthHeader(clientId, clientSecret),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text().catch(() => "");
    return new Response(
      renderPage(
        "Token Exchange Failed",
        `<h1>Spotify token exchange failed (${tokenRes.status})</h1><p>Make sure Redirect URI in your Spotify Developer Dashboard includes <code>${escapeHtml(redirectUri)}</code>.</p><p>${escapeHtml(errText.slice(0, 220))}</p><a href="/music">Return to Music</a>`,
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
    refresh_token?: string;
    expires_in?: number;
  };
  if (!tokenData.access_token) {
    return new Response(
      renderPage(
        "No Token",
        `<h1>No Spotify access token returned</h1><p>Try connecting Spotify again from the Music page.</p><a href="/music">Return to Music</a>`,
      ),
      { status: 502, headers: { "Content-Type": "text/html" } },
    );
  }

  let userId = "spotify-user";
  let displayName = "Spotify User";
  let product = "free";
  const meRes = await fetch("https://api.spotify.com/v1/me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (meRes.ok) {
    const meJson = (await meRes.json()) as {
      id?: string;
      display_name?: string;
      product?: string;
    };
    if (meJson.id) userId = meJson.id;
    if (meJson.display_name) displayName = meJson.display_name;
    if (meJson.product) product = meJson.product;
  }

  const now = Date.now();
  await saveStoredSpotifyPlayerAuth({
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token,
    userId,
    displayName,
    product,
    expiresAt: now + Math.max(60, (tokenData.expires_in ?? 3600) - 60) * 1000,
    connectedAt: now,
  });

  return new Response(
    renderPage(
      "Spotify Connected",
      `<h1>Spotify Premium connected (${escapeHtml(displayName)})</h1><p>Account tier: <code>${escapeHtml(product)}</code>. Full-track Web Playback &amp; remote device control are now active on your Music page.</p><a href="/music">Back to Music</a>`,
    ),
    {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
        "Set-Cookie": "shuv_sp_oauth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      },
    },
  );
}
