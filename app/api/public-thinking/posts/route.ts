import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  PUBLIC_THINKING_POSTS,
  type PublicThinkingPost,
} from "@/data/public-thinking";
import { isAdminRequest } from "@/lib/admin-auth";
import { publishPostToLinkedIn } from "@/lib/linkedin-publish";
import { publishPostToX } from "@/lib/x-publish";
import {
  getCustomPostsState,
  getStoredLinkedInAuth,
  getStoredXAuth,
  saveCustomPostsState,
  saveUploadedImage,
} from "@/lib/public-thinking-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function formatDisplayDate(d = new Date()): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function buildMergedFeed(customPosts: PublicThinkingPost[], hiddenIds: string[]) {
  const hidden = new Set(hiddenIds);
  const seenIds = new Set<string>();
  const combined: PublicThinkingPost[] = [];

  for (const post of customPosts) {
    if (hidden.has(post.id) || seenIds.has(post.id)) continue;
    seenIds.add(post.id);
    combined.push(post);
  }
  for (const post of PUBLIC_THINKING_POSTS) {
    if (hidden.has(post.id) || seenIds.has(post.id)) continue;
    seenIds.add(post.id);
    combined.push(post);
  }
  return combined;
}

export async function GET(req: Request) {
  const { posts: customPosts, hiddenIds } = await getCustomPostsState();
  const isAdmin = isAdminRequest(req);
  const merged = buildMergedFeed(customPosts, hiddenIds);
  return NextResponse.json(
    { ok: true, isAdmin, posts: merged },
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

  const body = (await req.json().catch(() => null)) as {
    text?: unknown;
    images?: unknown;
    linkUrl?: unknown;
    publishToLinkedIn?: unknown;
    publishToX?: unknown;
  } | null;

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, error: "Invalid payload." },
      { status: 400, headers: NO_STORE },
    );
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (text.length < 1 || text.length > 3000) {
    return NextResponse.json(
      { ok: false, error: "Post text must be between 1 and 3,000 characters." },
      { status: 400, headers: NO_STORE },
    );
  }

  const rawLink = typeof body.linkUrl === "string" ? body.linkUrl.trim() : "";
  let cleanLinkUrl = "";
  if (rawLink) {
    try {
      const parsed = new URL(rawLink);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        cleanLinkUrl = parsed.toString();
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "Link URL must be a valid http(s) URL." },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  const rawImages = Array.isArray(body.images)
    ? body.images.filter((v): v is string => typeof v === "string").slice(0, 20)
    : [];

  const savedImages: string[] = [];
  for (const item of rawImages) {
    if (/^\/api\/public-thinking\/image\/[a-z0-9._-]+$/i.test(item)) {
      savedImages.push(item);
      continue;
    }
    try {
      const imgPath = await saveUploadedImage(item);
      savedImages.push(imgPath);
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          error: err instanceof Error ? err.message : "Failed to save uploaded image.",
        },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  const id = `admin-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  let linkedinPostUrl: string | undefined;
  let linkedinStatus: "published" | "fallback" | "skipped" = "skipped";
  let linkedinError: string | undefined;

  if (body.publishToLinkedIn === true) {
    const auth = await getStoredLinkedInAuth();
    if (auth && (!auth.expiresAt || auth.expiresAt > Date.now())) {
      try {
        const res = await publishPostToLinkedIn({
          text,
          images: savedImages,
          linkUrl: cleanLinkUrl || undefined,
        });
        linkedinPostUrl = res.postUrl;
        linkedinStatus = "published";
      } catch (err) {
        linkedinStatus = "fallback";
        linkedinError = err instanceof Error ? err.message : "LinkedIn publish failed";
      }
    } else {
      linkedinStatus = "fallback";
    }
  }

  let xPostUrl: string | undefined;
  let xStatus: "published" | "fallback" | "skipped" = "skipped";
  let xError: string | undefined;

  if (body.publishToX === true) {
    const xAuth = await getStoredXAuth();
    if (xAuth) {
      try {
        const res = await publishPostToX({
          text,
          images: savedImages,
          linkUrl: cleanLinkUrl || undefined,
        });
        xPostUrl = res.postUrl;
        xStatus = "published";
      } catch (err) {
        xStatus = "fallback";
        xError = err instanceof Error ? err.message : "X publish failed";
      }
    } else {
      xStatus = "fallback";
    }
  }

  const newPost: PublicThinkingPost = {
    id,
    platform: linkedinPostUrl ? "LinkedIn" : "X",
    kind: "original",
    authorName: "Suvendu Kumar",
    authorHandle: linkedinPostUrl ? "suvendu-kumar" : "@subh792465",
    date: formatDisplayDate(),
    field: "Tech",
    text,
    url:
      xPostUrl ||
      linkedinPostUrl ||
      cleanLinkUrl ||
      "https://x.com/subh792465",
    images: savedImages,
    ...(cleanLinkUrl
      ? {
          linkPreview: {
            title: new URL(cleanLinkUrl).hostname.replace(/^www\./, ""),
            href: cleanLinkUrl,
          },
        }
      : {}),
  };

  const state = await getCustomPostsState();
  const nextCustom = [newPost, ...state.posts];
  await saveCustomPostsState(nextCustom, state.hiddenIds);

  return NextResponse.json(
    {
      ok: true,
      post: newPost,
      posts: buildMergedFeed(nextCustom, state.hiddenIds),
      linkedinStatus,
      linkedinPostUrl: linkedinPostUrl ?? null,
      linkedinError: linkedinError ?? null,
      xStatus,
      xPostUrl: xPostUrl ?? null,
      xError: xError ?? null,
    },
    { status: 201, headers: NO_STORE },
  );
}

export async function PATCH(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    id?: unknown;
    action?: unknown;
    text?: unknown;
    postUrl?: unknown;
  } | null;

  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Missing post id." },
      { status: 400, headers: NO_STORE },
    );
  }

  const state = await getCustomPostsState();
  const idx = state.posts.findIndex((p) => p.id === id);

  if (body?.action === "publish-linkedin") {
    const target =
      idx >= 0
        ? state.posts[idx]
        : PUBLIC_THINKING_POSTS.find((p) => p.id === id);
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "Post not found." },
        { status: 404, headers: NO_STORE },
      );
    }

    const auth = await getStoredLinkedInAuth();
    if (!auth || (auth.expiresAt && auth.expiresAt <= Date.now())) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          error: "LinkedIn API not connected — open share sheet fallback.",
        },
        { status: 200, headers: NO_STORE },
      );
    }

    try {
      const published = await publishPostToLinkedIn({
        text: target.text,
        images: [...target.images],
        linkUrl: target.linkPreview?.href,
      });

      const nextCustom = [...state.posts];
      if (idx >= 0) {
        nextCustom[idx] = {
          ...nextCustom[idx],
          platform: "LinkedIn",
          url: published.postUrl,
        };
        await saveCustomPostsState(nextCustom, state.hiddenIds);
      }

      return NextResponse.json(
        {
          ok: true,
          linkedinPostUrl: published.postUrl,
          posts: buildMergedFeed(nextCustom, state.hiddenIds),
        },
        { headers: NO_STORE },
      );
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to publish post to LinkedIn.",
        },
        { status: 502, headers: NO_STORE },
      );
    }
  }

  if (body?.action === "publish-x") {
    const target =
      idx >= 0
        ? state.posts[idx]
        : PUBLIC_THINKING_POSTS.find((p) => p.id === id);
    if (!target) {
      return NextResponse.json(
        { ok: false, error: "Post not found." },
        { status: 404, headers: NO_STORE },
      );
    }

    const xAuth = await getStoredXAuth();
    if (!xAuth) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          error: "X API not connected — open X composer fallback.",
        },
        { status: 200, headers: NO_STORE },
      );
    }

    try {
      const published = await publishPostToX({
        text: target.text,
        images: [...target.images],
        linkUrl: target.linkPreview?.href,
      });

      const nextCustom = [...state.posts];
      if (idx >= 0) {
        nextCustom[idx] = {
          ...nextCustom[idx],
          platform: "X",
          url: published.postUrl,
        };
        await saveCustomPostsState(nextCustom, state.hiddenIds);
      }

      return NextResponse.json(
        {
          ok: true,
          xPostUrl: published.postUrl,
          posts: buildMergedFeed(nextCustom, state.hiddenIds),
        },
        { headers: NO_STORE },
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Failed to publish post to X.";
      if (errMsg.includes("CreditsDepleted") || errMsg.includes("402")) {
        return NextResponse.json(
          { ok: false, fallback: true, error: errMsg },
          { status: 200, headers: NO_STORE },
        );
      }
      return NextResponse.json(
        { ok: false, error: errMsg },
        { status: 502, headers: NO_STORE },
      );
    }
  }

  if (idx === -1) {
    return NextResponse.json(
      { ok: false, error: "Only admin-created posts can be edited here." },
      { status: 404, headers: NO_STORE },
    );
  }

  const updated: PublicThinkingPost = { ...state.posts[idx] };
  if (typeof body?.text === "string" && body.text.trim().length > 0) {
    updated.text = body.text.trim().slice(0, 3000);
  }
  if (typeof body?.postUrl === "string" && body.postUrl.trim().length > 0) {
    try {
      const parsed = new URL(body.postUrl.trim());
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        updated.url = parsed.toString();
        if (parsed.hostname.includes("linkedin.com")) {
          updated.platform = "LinkedIn";
        }
      }
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid post URL." },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  const nextCustom = [...state.posts];
  nextCustom[idx] = updated;
  await saveCustomPostsState(nextCustom, state.hiddenIds);

  return NextResponse.json(
    { ok: true, post: updated, posts: buildMergedFeed(nextCustom, state.hiddenIds) },
    { headers: NO_STORE },
  );
}

export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE },
    );
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim() || "";
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Missing post id." },
      { status: 400, headers: NO_STORE },
    );
  }

  const state = await getCustomPostsState();
  const inCustom = state.posts.some((p) => p.id === id);
  const nextCustom = state.posts.filter((p) => p.id !== id);
  const nextHidden = inCustom
    ? state.hiddenIds
    : Array.from(new Set([...state.hiddenIds, id]));

  await saveCustomPostsState(nextCustom, nextHidden);

  return NextResponse.json(
    { ok: true, posts: buildMergedFeed(nextCustom, nextHidden) },
    { headers: NO_STORE },
  );
}
