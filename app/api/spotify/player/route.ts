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

function buildSpotifyPlaybackRequest(
  action: string,
  body: {
    uri?: unknown;
    contextUri?: unknown;
    offsetUri?: unknown;
    positionMs?: unknown;
    volumePercent?: unknown;
  },
  deviceId: string,
): { endpoint: string; method: "PUT" | "POST"; payload?: unknown } | null {
  const deviceQs = deviceId ? `?device_id=${encodeURIComponent(deviceId)}` : "";

  if (action === "play") {
    let payload: unknown;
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
    return {
      endpoint: `https://api.spotify.com/v1/me/player/play${deviceQs}`,
      method: "PUT",
      payload,
    };
  }
  if (action === "pause") {
    return {
      endpoint: `https://api.spotify.com/v1/me/player/pause${deviceQs}`,
      method: "PUT",
    };
  }
  if (action === "resume") {
    return {
      endpoint: `https://api.spotify.com/v1/me/player/play${deviceQs}`,
      method: "PUT",
    };
  }
  if (action === "next") {
    return {
      endpoint: `https://api.spotify.com/v1/me/player/next${deviceQs}`,
      method: "POST",
    };
  }
  if (action === "previous") {
    return {
      endpoint: `https://api.spotify.com/v1/me/player/previous${deviceQs}`,
      method: "POST",
    };
  }
  if (action === "seek") {
    const pos = Math.max(0, Math.round(Number(body?.positionMs ?? 0)));
    return {
      endpoint: `https://api.spotify.com/v1/me/player/seek?position_ms=${pos}${
        deviceId ? `&device_id=${encodeURIComponent(deviceId)}` : ""
      }`,
      method: "PUT",
    };
  }
  if (action === "volume") {
    const vol = Math.min(100, Math.max(0, Math.round(Number(body?.volumePercent ?? 75))));
    return {
      endpoint: `https://api.spotify.com/v1/me/player/volume?volume_percent=${vol}${
        deviceId ? `&device_id=${encodeURIComponent(deviceId)}` : ""
      }`,
      method: "PUT",
    };
  }
  if (action === "transfer" && deviceId) {
    return {
      endpoint: "https://api.spotify.com/v1/me/player",
      method: "PUT",
      payload: { device_ids: [deviceId], play: true },
    };
  }
  return null;
}

async function execSpotifyCommand(
  accessToken: string,
  reqSpec: { endpoint: string; method: "PUT" | "POST"; payload?: unknown },
) {
  return fetch(reqSpec.endpoint, {
    method: reqSpec.method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(reqSpec.payload ? { "Content-Type": "application/json" } : {}),
    },
    ...(reqSpec.payload ? { body: JSON.stringify(reqSpec.payload) } : {}),
  });
}

function sleepMs(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
    preferredDeviceName?: unknown;
    positionMs?: unknown;
    volumePercent?: unknown;
  } | null;

  const action = typeof body?.action === "string" ? body.action : "";
  let deviceId = typeof body?.deviceId === "string" ? body.deviceId.trim() : "";
  const preferredName =
    typeof body?.preferredDeviceName === "string" && body.preferredDeviceName.trim()
      ? body.preferredDeviceName.trim()
      : "Portfolio Web Player";

  const initialReq = buildSpotifyPlaybackRequest(action, body ?? {}, deviceId);
  if (!initialReq) {
    return NextResponse.json(
      { ok: false, error: "Unsupported playback action." },
      { status: 400, headers: NO_STORE },
    );
  }

  let res = await execSpotifyCommand(auth.accessToken, initialReq);
  let resolvedDevices: Awaited<ReturnType<typeof fetchSpotifyDevicesAndState>>["devices"] | undefined;

  if (res.status === 204 || res.ok) {
    return NextResponse.json(
      { ok: true, resolvedDeviceId: deviceId || null },
      { headers: NO_STORE },
    );
  }

  // Handle Spotify Web Playback SDK 404 races ("Device not found" right after connect or stale ID):
  // 1) Activate/transfer the device on Spotify's cloud player state, wait briefly, then retry.
  // 2) If that device is stale, resolve live devices and fall back to Portfolio Web Player or active device.
  if (res.status === 404) {
    if (deviceId && action !== "transfer") {
      await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          device_ids: [deviceId],
          play: action === "resume",
        }),
      }).catch(() => null);
      await sleepMs(260);
      res = await execSpotifyCommand(auth.accessToken, initialReq);
      if (res.status === 204 || res.ok) {
        return NextResponse.json(
          { ok: true, resolvedDeviceId: deviceId },
          { headers: NO_STORE },
        );
      }
    }

    if (res.status === 404) {
      await sleepMs(250);
      const live = await fetchSpotifyDevicesAndState(auth.accessToken).catch(() => null);
      resolvedDevices = live?.devices;
      if (live && live.devices.length > 0) {
        const match =
          live.devices.find((d) => d.id === deviceId) ??
          live.devices.find((d) => d.name === preferredName) ??
          live.devices.find((d) => d.isActive) ??
          live.devices[0];

        if (match?.id) {
          deviceId = match.id;
          await fetch("https://api.spotify.com/v1/me/player", {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${auth.accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              device_ids: [deviceId],
              play: action === "resume",
            }),
          }).catch(() => null);
          await sleepMs(240);

          const retrySpec = buildSpotifyPlaybackRequest(action, body ?? {}, deviceId);
          if (retrySpec) {
            res = await execSpotifyCommand(auth.accessToken, retrySpec);
            if (res.status === 204 || res.ok) {
              return NextResponse.json(
                {
                  ok: true,
                  resolvedDeviceId: deviceId,
                  devices: resolvedDevices,
                },
                { headers: NO_STORE },
              );
            }
          }
        }
      }
    }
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
    { ok: false, error: message, devices: resolvedDevices },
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
