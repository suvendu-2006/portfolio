import { getEnvValue } from "@/lib/admin-auth";
import {
  getStoredSpotifyPlayerAuth,
  saveStoredSpotifyPlayerAuth,
  type SpotifyPlayerAuthRecord,
} from "@/lib/public-thinking-store";

export const SPOTIFY_PLAYER_SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-read-playback-state",
  "user-modify-playback-state",
  "user-read-currently-playing",
  "user-read-recently-played",
  "playlist-read-private",
  "playlist-read-collaborative",
  "user-library-read",
].join(" ");

export function isSpotifyOAuthConfigured(): boolean {
  return Boolean(
    getEnvValue("SPOTIFY_CLIENT_ID") && getEnvValue("SPOTIFY_CLIENT_SECRET"),
  );
}

export function buildSpotifyBasicAuthHeader(
  clientId: string,
  clientSecret: string,
): string {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
}

export function getSpotifyRedirectUri(req: Request): string {
  const url = new URL(req.url);
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || req.headers.get("host")?.trim() || url.host;
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
  const proto =
    forwardedProto || (isLocal ? "http" : url.protocol.replace(":", "") || "https");
  const normalizedHost = host.replace(/^localhost(?=:\d+|$)/i, "127.0.0.1");
  return `${proto}://${normalizedHost}/api/spotify/callback`;
}

export async function getValidSpotifyPlayerAuth(): Promise<SpotifyPlayerAuthRecord | null> {
  const auth = await getStoredSpotifyPlayerAuth();
  if (!auth) return null;

  if (!auth.expiresAt || auth.expiresAt <= Date.now() + 120_000) {
    if (!auth.refreshToken) return null;
    const clientId = getEnvValue("SPOTIFY_CLIENT_ID");
    const clientSecret = getEnvValue("SPOTIFY_CLIENT_SECRET");
    if (!clientId || !clientSecret) return null;

    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: buildSpotifyBasicAuthHeader(clientId, clientSecret),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: auth.refreshToken,
      }),
    });

    if (!tokenRes.ok) {
      return null;
    }

    const data = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) return null;

    const nextAuth: SpotifyPlayerAuthRecord = {
      ...auth,
      accessToken: data.access_token,
      refreshToken: data.refresh_token || auth.refreshToken,
      expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
    };
    await saveStoredSpotifyPlayerAuth(nextAuth);
    return nextAuth;
  }

  return auth;
}

export interface SpotifyDeviceInfo {
  id: string;
  name: string;
  type: string;
  isActive: boolean;
  volumePercent: number | null;
}

export async function fetchSpotifyDevicesAndState(accessToken: string) {
  const [devicesRes, stateRes] = await Promise.all([
    fetch("https://api.spotify.com/v1/me/player/devices", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }),
    fetch("https://api.spotify.com/v1/me/player?additional_types=track,episode", {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }),
  ]);

  let devices: SpotifyDeviceInfo[] = [];
  if (devicesRes.ok) {
    const dj = (await devicesRes.json()) as {
      devices?: Array<{
        id?: string | null;
        name?: string;
        type?: string;
        is_active?: boolean;
        volume_percent?: number | null;
      }>;
    };
    devices = (dj.devices ?? [])
      .filter((d): d is typeof d & { id: string } => Boolean(d.id))
      .map((d) => ({
        id: d.id,
        name: d.name || "Spotify Device",
        type: d.type || "Speaker",
        isActive: Boolean(d.is_active),
        volumePercent: d.volume_percent ?? null,
      }));
  }

  let isPlaying = false;
  let progressMs = 0;
  let activeDeviceId: string | null = null;
  if (stateRes.status === 200) {
    const sj = (await stateRes.json()) as {
      is_playing?: boolean;
      progress_ms?: number | null;
      device?: { id?: string | null };
    };
    isPlaying = Boolean(sj.is_playing);
    progressMs = sj.progress_ms ?? 0;
    activeDeviceId = sj.device?.id ?? null;
  }

  return { devices, isPlaying, progressMs, activeDeviceId };
}
