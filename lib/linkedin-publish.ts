import fs from "node:fs";
import path from "node:path";
import { getEnvValue } from "@/lib/admin-auth";
import {
  getStoredLinkedInAuth,
  loadUploadedImageFromRedis,
} from "@/lib/public-thinking-store";

export function isLinkedInOAuthConfigured(): boolean {
  return Boolean(
    getEnvValue("LINKEDIN_CLIENT_ID") && getEnvValue("LINKEDIN_CLIENT_SECRET"),
  );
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

async function uploadImageToLinkedIn(
  accessToken: string,
  personUrn: string,
  src: string,
): Promise<string | null> {
  const img = await resolveImageBytes(src);
  if (!img) return null;

  const initRes = await fetch(
    "https://api.linkedin.com/rest/images?action=initializeUpload",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "LinkedIn-Version": "202411",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        initializeUploadRequest: {
          owner: personUrn,
        },
      }),
    },
  );
  if (!initRes.ok) {
    throw new Error(`LinkedIn image init failed (${initRes.status})`);
  }
  const initData = (await initRes.json()) as {
    value?: { uploadUrl?: string; image?: string };
  };
  const uploadUrl = initData.value?.uploadUrl;
  const imageUrn = initData.value?.image;
  if (!uploadUrl || !imageUrn) return null;

  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": img.mime,
    },
    body: new Uint8Array(img.bytes),
  });
  if (!putRes.ok) {
    throw new Error(`LinkedIn image upload failed (${putRes.status})`);
  }
  return imageUrn;
}

export async function publishPostToLinkedIn({
  text,
  images,
  linkUrl,
}: {
  text: string;
  images: string[];
  linkUrl?: string;
}): Promise<{ urn: string; postUrl: string }> {
  const auth = await getStoredLinkedInAuth();
  if (!auth) {
    throw new Error("LinkedIn account is not connected yet.");
  }
  if (auth.expiresAt && auth.expiresAt < Date.now()) {
    throw new Error("LinkedIn access token expired. Reconnect LinkedIn in Pro Admin.");
  }

  let mediaUrns: string[] = [];
  if (images.length > 0) {
    const uploaded = await Promise.all(
      images
        .slice(0, 20)
        .map((src) => uploadImageToLinkedIn(auth.accessToken, auth.personUrn, src)),
    );
    mediaUrns = uploaded.filter((u): u is string => Boolean(u));
  }

  const body: Record<string, unknown> = {
    author: auth.personUrn,
    commentary: text,
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  if (mediaUrns.length === 1) {
    body.content = {
      media: {
        title: "Attachment",
        id: mediaUrns[0],
      },
    };
  } else if (mediaUrns.length > 1) {
    body.content = {
      multiImage: {
        images: mediaUrns.map((id, i) => ({
          id,
          altText: `Attachment ${i + 1}`,
        })),
      },
    };
  } else if (linkUrl) {
    body.content = {
      article: {
        source: linkUrl,
        title: linkUrl,
      },
    };
  }

  const res = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${auth.accessToken}`,
      "Content-Type": "application/json",
      "LinkedIn-Version": "202411",
      "X-Restli-Protocol-Version": "2.0.0",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `LinkedIn API error (${res.status}): ${errText.slice(0, 200) || "Failed to publish"}`,
    );
  }

  const urn =
    res.headers.get("x-restli-id") ||
    res.headers.get("X-RestLi-Id") ||
    "";
  const postUrl = urn
    ? `https://www.linkedin.com/feed/update/${encodeURIComponent(urn)}/`
    : "https://www.linkedin.com/in/suvendu-kumar/recent-activity/all/";

  return { urn, postUrl };
}
