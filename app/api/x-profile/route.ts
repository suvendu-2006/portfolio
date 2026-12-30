import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_THINKING_POSTS } from "@/data/public-thinking";
import { getCustomPostsState } from "@/lib/public-thinking-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HANDLE_RE = /^[A-Za-z0-9_]{1,15}$/;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB cap

const FALLBACK_USER = {
  name: "subh",
  screenName: "subh792465",
  description:
    "AI/ML student | Building AI projects: SATARK, Orbit, Allcited | Python • ML • Agents | Learning in public",
  location: "india",
  joinedLabel: "Joined January 2026",
  following: 57,
  followers: 0,
  tweets: 37,
  avatarUrl: null as string | null,
  isDefaultAvatar: true,
  bannerUrl: null as string | null,
};

function formatJoined(raw?: string): string {
  if (!raw) return FALLBACK_USER.joinedLabel;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return FALLBACK_USER.joinedLabel;
  return `Joined ${parsed.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })}`;
}

async function getLiveXMeta(handle: string) {
  let user = { ...FALLBACK_USER, screenName: handle };
  let live = false;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://api.fxtwitter.com/${encodeURIComponent(handle)}`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "shuv-portfolio/1.0 (+x-card-sync)",
          Accept: "application/json",
        },
        next: { revalidate: 300 },
      },
    );
    clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as {
        code?: number;
        user?: {
          screen_name?: string;
          name?: string;
          description?: string;
          location?: string;
          joined?: string;
          followers?: number;
          following?: number;
          tweets?: number;
          avatar_url?: string;
          banner_url?: string;
        };
      };

      if (json.code === 200 && json.user) {
        live = true;
        const rawAvatar = json.user.avatar_url || "";
        const isDefault =
          !rawAvatar || rawAvatar.includes("default_profile");
        const hiResAvatar = isDefault
          ? null
          : rawAvatar.replace(/_normal(\.[a-z0-9]+)$/i, "_400x400$1");

        user = {
          name: json.user.name?.trim() || FALLBACK_USER.name,
          screenName: json.user.screen_name?.trim() || handle,
          description:
            json.user.description?.replace(/\s{2,}/g, " ").trim() ||
            FALLBACK_USER.description,
          location: json.user.location?.trim() || FALLBACK_USER.location,
          joinedLabel: formatJoined(json.user.joined),
          following:
            typeof json.user.following === "number"
              ? json.user.following
              : FALLBACK_USER.following,
          followers:
            typeof json.user.followers === "number"
              ? json.user.followers
              : FALLBACK_USER.followers,
          tweets:
            typeof json.user.tweets === "number"
              ? json.user.tweets
              : FALLBACK_USER.tweets,
          avatarUrl: hiResAvatar,
          isDefaultAvatar: isDefault,
          bannerUrl: json.user.banner_url?.trim() || null,
        };
      }
    }
  } catch {
    /* fallback cleanly */
  }

  let recentPost = {
    text: "Most bugs disappear right after you explain your code out loud to nobody",
    date: "Dec 29, 2026",
    url: `https://x.com/${handle}`,
  };

  try {
    const state = await getCustomPostsState();
    const hidden = new Set(state.hiddenIds);
    const merged = [...state.posts, ...PUBLIC_THINKING_POSTS].filter(
      (p) => !hidden.has(p.id),
    );
    const latest =
      merged.find((p) => p.platform === "X") ?? merged[0] ?? null;
    if (latest && latest.text) {
      const oneLine = latest.text.replace(/\s+/g, " ").trim();
      recentPost = {
        text: oneLine.length > 140 ? `${oneLine.slice(0, 137)}…` : oneLine,
        date: latest.date,
        url: latest.url || `https://x.com/${handle}`,
      };
    }
  } catch {
    /* keep fallback */
  }

  return { ok: true, live, user, recentPost };
}

/**
 * Proxies public X profile avatar (default) OR returns synced X profile +
 * latest Public thinking metadata when `?meta=1` is requested.
 */
export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("handle") ?? "")
    .trim()
    .replace(/^@+/, "");
  if (!HANDLE_RE.test(raw)) {
    return NextResponse.json(
      { ok: false, error: "Invalid X handle" },
      { status: 400 },
    );
  }

  if (req.nextUrl.searchParams.get("meta") === "1") {
    const meta = await getLiveXMeta(raw);
    return NextResponse.json(meta, {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }

  const fresh = req.nextUrl.searchParams.get("fresh") === "1";
  const upstreamUrl = `https://unavatar.io/x/${encodeURIComponent(raw)}?fallback=false`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(upstreamUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "shuv-portfolio/1.0 (+avatar-preview)",
        Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
      },
      ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 3600 } }),
    });
    clearTimeout(timer);

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Avatar unavailable" },
        { status: 404, headers: { "Cache-Control": "public, max-age=300" } },
      );
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (!contentType.startsWith("image/")) {
      return NextResponse.json(
        { ok: false, error: "Not an image" },
        { status: 502 },
      );
    }

    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Invalid image size" },
        { status: 502 },
      );
    }

    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType.split(";")[0],
        "Cache-Control": fresh
          ? "no-store, max-age=0"
          : "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach avatar service" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
