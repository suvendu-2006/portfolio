import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_THINKING_POSTS } from "@/data/public-thinking";
import { getCustomPostsState } from "@/lib/public-thinking-store";

export const runtime = "nodejs";

const HANDLE_RE = /^[A-Za-z0-9_]{1,15}$/;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB cap

interface FxTwitterUser {
  name?: string;
  screen_name?: string;
  description?: string;
  location?: string;
  joined?: string;
  following?: number;
  followers?: number;
  tweets?: number;
  avatar_url?: string;
  banner_url?: string;
}

function formatJoined(raw?: string): string {
  if (!raw) return "Joined January 2026";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "Joined January 2026";
  return `Joined ${d.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`;
}

function pickLatestStandaloneXPost(
  posts: ReadonlyArray<{
    id: string;
    platform: string;
    kind: string;
    text: string;
    date: string;
    url: string;
  }>,
  hiddenSet: Set<string>
): { text: string; date: string; url: string } {
  const candidates = posts.filter(
    (p) =>
      !hiddenSet.has(p.id) &&
      p.platform === "X" &&
      p.kind === "original" &&
      p.text.trim().length > 0
  );
  // Prefer a real standalone post over an @-reply mention
  const standalone =
    candidates.find((p) => !p.text.trim().startsWith("@") && p.text.trim().length > 26) ??
    candidates.find((p) => !p.text.trim().startsWith("@")) ??
    candidates[0];

  if (!standalone) {
    return {
      text: "wow I just connected my x to my personal website",
      date: "Dec 30, 2026",
      url: "https://x.com/subh792465/status/2138273860726501401",
    };
  }
  return {
    text: standalone.text.replace(/\s+/g, " ").trim(),
    date: standalone.date,
    url: standalone.url,
  };
}

/**
 * Dual-mode X profile endpoint:
 * - `?meta=1` -> live JSON profile metadata + latest non-reply original X post
 * - default   -> proxies live X profile avatar as same-origin image bytes (CORS-safe for PNG export)
 */
export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("handle") ?? "").trim().replace(/^@+/, "");
  if (!HANDLE_RE.test(raw)) {
    return NextResponse.json({ ok: false, error: "Invalid X handle" }, { status: 400 });
  }

  const wantsMeta = req.nextUrl.searchParams.get("meta") === "1";
  const fresh = req.nextUrl.searchParams.get("fresh") === "1";

  if (wantsMeta) {
    let fxUser: FxTwitterUser | null = null;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(raw)}`, {
        signal: controller.signal,
        headers: { "User-Agent": "shuv-portfolio/1.0 (+x-hover-card)" },
        ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 900 } }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as { user?: FxTwitterUser };
        if (json?.user) fxUser = json.user;
      }
    } catch {
      /* fallback cleanly below */
    }

    let customPosts: typeof PUBLIC_THINKING_POSTS = [];
    let hiddenIds: string[] = [];
    try {
      const state = await getCustomPostsState();
      customPosts = state.posts;
      hiddenIds = state.hiddenIds;
    } catch {
      /* ignore */
    }
    const merged = [...customPosts, ...PUBLIC_THINKING_POSTS];
    const recentPost = pickLatestStandaloneXPost(merged, new Set(hiddenIds));

    const avatarUrl =
      fxUser?.avatar_url && !fxUser.avatar_url.includes("default_profile")
        ? fxUser.avatar_url
        : `/api/x-profile?handle=${encodeURIComponent(raw)}`;

    return NextResponse.json(
      {
        ok: true,
        live: Boolean(fxUser),
        user: {
          name: fxUser?.name || "subh",
          screenName: fxUser?.screen_name || raw,
          description:
            fxUser?.description ||
            "AI/ML student | Building AI projects: SATARK, Orbit, Allcited | Python • ML • Agents | Learning in public",
          location: fxUser?.location || "india",
          joinedLabel: formatJoined(fxUser?.joined),
          following: fxUser?.following ?? 57,
          followers: fxUser?.followers ?? 0,
          tweets: fxUser?.tweets ?? 38,
          avatarUrl,
          isDefaultAvatar: false,
          bannerUrl: fxUser?.banner_url || null,
        },
        recentPost,
      },
      {
        headers: {
          "Cache-Control": fresh
            ? "no-store, max-age=0"
            : "public, max-age=600, s-maxage=900, stale-while-revalidate=3600",
        },
      }
    );
  }

  // Default: same-origin image proxy for live X avatar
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
        { status: 404, headers: { "Cache-Control": "public, max-age=300" } }
      );
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ ok: false, error: "Not an image" }, { status: 502 });
    }

    const buf = await res.arrayBuffer();
    if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ ok: false, error: "Invalid image size" }, { status: 502 });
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
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
