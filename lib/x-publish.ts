import fs from "node:fs";
import path from "node:path";
import { getEnvValue } from "@/lib/admin-auth";
import {
  getStoredXAuth,
  loadUploadedImageFromRedis,
  saveStoredXAuth,
  type XAuthRecord,
} from "@/lib/public-thinking-store";

export function isXOAuthConfigured(): boolean {
  return Boolean(getEnvValue("X_CLIENT_ID") && getEnvValue("X_CLIENT_SECRET"));
}

export function buildXBasicAuthHeader(clientId: string, clientSecret: string): string {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
}

async function resolveImageBytes(
  src: string,
): Promise<{ bytes: Buffer; mime: string } | null> {
  if (src.startsWith("/api/public-thinking/image/")) {
    const id = src.replace("/api/public-thinking/image/", "").split("?")[0];
    return loadUploadedImageFromRedis(id);
  }
  if (src.startsWith("/images/")) {
    const safeRel = path.normalize(src).replace(/^(\.\.(\/|\\|$))+/, "");
    const abs = path.join(process.cwd(), "public", safeRel);
    if (!fs.existsSync(abs)) return null;
    const ext = path.extname(abs).toLowerCase();
    const mime =
      ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
    return { bytes: fs.readFileSync(abs), mime };
  }
  return null;
}

export async function getValidXAuth(): Promise<XAuthRecord | null> {
  const auth = await getStoredXAuth();
  if (!auth) return null;

  // Refresh if token expires within 2 minutes and refreshToken exists
  if (auth.expiresAt && auth.expiresAt <= Date.now() + 120_000) {
    if (!auth.refreshToken) return null;
    const clientId = getEnvValue("X_CLIENT_ID");
    const clientSecret = getEnvValue("X_CLIENT_SECRET");
    if (!clientId || !clientSecret) return null;

    const tokenRes = await fetch("https://api.x.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: buildXBasicAuthHeader(clientId, clientSecret),
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: auth.refreshToken,
        client_id: clientId,
      }),
    });

    if (!tokenRes.ok) {
      return null;
    }

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
    };
    if (!tokenData.access_token) return null;

    const nextAuth: XAuthRecord = {
      ...auth,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || auth.refreshToken,
      expiresAt: Date.now() + (tokenData.expires_in ?? 7200) * 1000,
    };
    await saveStoredXAuth(nextAuth);
    return nextAuth;
  }

  return auth;
}

async function uploadImageToX(
  accessToken: string,
  src: string,
): Promise<string | null> {
  const img = await resolveImageBytes(src);
  if (!img) return null;

  // 1. Initialize X v2 media upload session
  const initRes = await fetch("https://api.x.com/2/media/upload/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      media_type: img.mime,
      total_bytes: img.bytes.byteLength,
      media_category: "tweet_image",
    }),
  });

  if (!initRes.ok) {
    const errText = await initRes.text().catch(() => "");
    throw new Error(`X media init failed (${initRes.status}): ${errText.slice(0, 160)}`);
  }

  const initJson = (await initRes.json()) as { data?: { id?: string } };
  const mediaId = initJson.data?.id;
  if (!mediaId) {
    throw new Error("X media init did not return media id.");
  }

  // 2. Append binary payload (compressed photos are <= 2.5 MB, single segment)
  const form = new FormData();
  form.append("segment_index", "0");
  form.append(
    "media",
    new Blob([new Uint8Array(img.bytes)], { type: img.mime }),
    `upload.${img.mime === "image/png" ? "png" : img.mime === "image/webp" ? "webp" : "jpg"}`,
  );

  const appendRes = await fetch(`https://api.x.com/2/media/upload/${mediaId}/append`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  if (!appendRes.ok) {
    const errText = await appendRes.text().catch(() => "");
    throw new Error(`X media append failed (${appendRes.status}): ${errText.slice(0, 160)}`);
  }

  // 3. Finalize media upload
  const finRes = await fetch(`https://api.x.com/2/media/upload/${mediaId}/finalize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!finRes.ok) {
    const errText = await finRes.text().catch(() => "");
    throw new Error(`X media finalize failed (${finRes.status}): ${errText.slice(0, 160)}`);
  }

  return mediaId;
}

function formatXText(text: string, linkUrl?: string): string {
  const clean = text.trim();
  if (!linkUrl) {
    return clean.length <= 280 ? clean : `${clean.slice(0, 277).trimEnd()}...`;
  }
  const suffix = `\n\n${linkUrl}`;
  const budget = Math.max(40, 280 - suffix.length);
  const clipped =
    clean.length <= budget ? clean : `${clean.slice(0, budget - 3).trimEnd()}...`;
  return `${clipped}${suffix}`;
}

export class XPublishError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function publishPostToX({
  text,
  images,
  linkUrl,
}: {
  text: string;
  images: string[];
  linkUrl?: string;
}): Promise<{ id: string; postUrl: string; username: string }> {
  const auth = await getValidXAuth();
  if (!auth) {
    throw new XPublishError("X account is not connected yet (or session expired).", 401);
  }

  let mediaIds: string[] = [];
  if (images.length > 0) {
    const uploaded = await Promise.all(
      images.slice(0, 4).map((src) => uploadImageToX(auth.accessToken, src)),
    );
    mediaIds = uploaded.filter((id): id is string => Boolean(id));
  }

  const tweetText = formatXText(text, linkUrl);
  const payload: Record<string, unknown> = { text: tweetText };
  if (mediaIds.length > 0) {
    payload.media = { media_ids: mediaIds };
  }

  const res = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${auth.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    if (res.status === 402 || errText.includes("CreditsDepleted")) {
      throw new XPublishError(
        "X Developer balance is $0.00 (CreditsDepleted). Top up credits or use 1-click composer.",
        402,
      );
    }
    throw new XPublishError(
      `X API error (${res.status}): ${errText.slice(0, 180) || "Failed to publish"}`,
      res.status,
    );
  }

  const json = (await res.json()) as { data?: { id?: string } };
  const tweetId = json.data?.id || "";
  const username = auth.username || "subh792465";
  const postUrl = tweetId
    ? `https://x.com/${encodeURIComponent(username)}/status/${tweetId}`
    : `https://x.com/${encodeURIComponent(username)}`;

  return { id: tweetId, postUrl, username };
}
