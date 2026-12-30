import { NextResponse } from "next/server";
import { isAdminConfigured, isAdminRequest } from "@/lib/admin-auth";
import { saveStoredSpotifyPlayerAuth } from "@/lib/public-thinking-store";
import {
  fetchSpotifyDevicesAndState,
  getValidSpotifyPlayerAuth,
  isSpotifyOAuthConfigured,
} from "@/lib/spotify-player";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET(req: Request) {
  const authenticated = isAdminRequest(req);
  const configured = isAdminConfigured();
  const oauthConfigured = isSpotifyOAuthConfigured();

  if (!authenticated) {
    return NextResponse.json(
      {
        ok: true,
        authenticated: false,
        configured,
        oauthConfigured,
        connected: false,
      },
      { headers: NO_STORE },
    );
  }

  const auth = await getValidSpotifyPlayerAuth();
  if (!auth) {
    return NextResponse.json(
      {
        ok: true,
        authenticated: true,
        configured,
        oauthConfigured,
        connected: false,
      },
      { headers: NO_STORE },
    );
  }

  const url = new URL(req.url);
  const withToken = url.searchParams.get("withToken") === "1";
  const withState = url.searchParams.get("state") === "1";

  let devices: Awaited<ReturnType<typeof fetchSpotifyDevicesAndState>>["devices"] = [];
  let isPlaying = false;
  let progressMs = 0;
  let activeDeviceId: string | null = null;

  if (withState) {
    try {
      const live = await fetchSpotifyDevicesAndState(auth.accessToken);
      devices = live.devices;
      isPlaying = live.isPlaying;
      progressMs = live.progressMs;
      activeDeviceId = live.activeDeviceId;
    } catch {
      /* ignore transient device fetch failure */
    }
  }

  return NextResponse.json(
    {
      ok: true,
      authenticated: true,
      configured,
      oauthConfigured,
      connected: true,
      displayName: auth.displayName,
      product: auth.product,
      ...(withToken ? { accessToken: auth.accessToken } : {}),
      ...(withState ? { devices, isPlaying, progressMs, activeDeviceId } : {}),
    },
    { headers: NO_STORE },
  );
}

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE },
    );
  }

  const auth = await getValidSpotifyPlayerAuth();
  if (!auth) {
    return NextResponse.json(
      { ok: false, error: "Connect Spotify Premium first." },
      { status: 400, headers: NO_STORE },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    action?: unknown;
    uri?: unknown;
    contextUri?: unknown;
    offsetUri?: unknown;
    deviceId?: unknown;
    positionMs?: unknown;
    volumePercent?: unknown;
  } | null;

  const action = typeof body?.action === "string" ? body.action : "";
  const deviceId = typeof body?.deviceId === "string" ? body.deviceId.trim() : "";
  const deviceQs = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : "";

  let endpoint = "";
  let method: "PUT" | "POST" = "PUT";
  let payload: unknown;

  if (action === "play") {
    endpoint = `https://api.spotify.com/v1/me/player/play${deviceQs}`;
    if (typeof body?.contextUri === "string" && body.contextUri) {
      payload = {
        context_uri: body.contextUri,
        ...(typeof body?.offsetUri === "string" && body.offsetUri
          ? { offset: { uri: body.offsetUri } }
          : {}),
      };
    } else if (typeof body?.uri === "string" && body.uri) {
      payload = { uris: [body.uri] };
    }
  } else if (action === "pause") {
    endpoint = `https://api.spotify.com/v1/me/player/pause${deviceQs}`;
  } else if (action === "resume") {
    endpoint = `https://api.spotify.com/v1/me/player/play${deviceQs}`;
  } else if (action === "next") {
    method = "POST";
    endpoint = `https://api.spotify.com/v1/me/player/next${deviceQs}`;
  } else if (action === "previous") {
    method = "POST";
    endpoint = `https://api.spotify.com/v1/me/player/previous${deviceQs}`;
  } else if (action === "seek") {
    const pos = Math.max(0, Math.round(Number(body?.positionMs ?? 0)));
    endpoint = `https://api.spotify.com/v1/me/player/seek?position_ms=${pos}${
      deviceId ? `&device_id=${encodeURIComponent(deviceId)}` : ""
    }`;
  } else if (action === "volume") {
    const vol = Math.min(100, Math.max(0, Math.round(Number(body?.volumePercent ?? 75))));
    endpoint = `https://api.spotify.com/v1/me/player/volume?volume_percent=${vol}${
      deviceId ? `&device_id=${encodeURIComponent(deviceId)}` : ""
    }`;
  } else if (action === "transfer" && deviceId) {
    endpoint = "https://api.spotify.com/v1/me/player";
    payload = { device_ids: [deviceId], play: true };
  } else {
    return NextResponse.json(
      { ok: false, error: "Unsupported playback action." },
      { status: 400, headers: NO_STORE },
    );
  }

  const res = await fetch(endpoint, {
    method,
    headers: {
      Authorization: `Bearer ${auth.accessToken}`,
      ...(payload ? { "Content-Type": "application/json" } : {}),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });

  if (res.status === 204 || res.ok) {
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }

  const errText = await res.text().catch(() => "");
  let message = `Spotify error (${res.status})`;
  try {
    const ej = JSON.parse(errText) as { error?: { message?: string; reason?: string } };
    if (ej.error?.message) message = ej.error.message;
  } catch {
    /* keep status message */
  }
  return NextResponse.json(
    { ok: false, error: message },
    { status: res.status === 404 ? 404 : 502, headers: NO_STORE },
  );
}

export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE },
    );
  }
  await saveStoredSpotifyPlayerAuth(null);
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
