"use client";

import {
  useState,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import type { PublicThinkingPost } from "@/data/public-thinking";

export interface AdminAuthStatus {
  authenticated: boolean;
  configured: boolean;
  linkedin: {
    oauthConfigured: boolean;
    connected: boolean;
    name: string | null;
    expiresAt: number | null;
  };
  x: {
    oauthConfigured: boolean;
    connected: boolean;
    username: string | null;
    name: string | null;
    expiresAt: number | null;
  };
}

export const MAX_POST_IMAGES = 20;

async function compressImageFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(bitmap, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", 0.84);
  } finally {
    bitmap.close();
  }
}

export function openLinkedInShareFallback(text: string): void {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  const url = `https://www.linkedin.com/feed/?shareActive=true&mini=true&text=${encodeURIComponent(
    text.slice(0, 2900),
  )}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export function buildXShareIntentUrl(text: string, linkUrl?: string): string {
  const cleaned = text.trim();
  const cleanLink = linkUrl?.trim();
  const suffix = cleanLink ? `\n\n${cleanLink}` : "";
  const maxBody = Math.max(40, 276 - suffix.length);
  const body =
    cleaned.length > maxBody ? `${cleaned.slice(0, maxBody - 1).trimEnd()}…` : cleaned;
  return `https://x.com/intent/post?text=${encodeURIComponent(`${body}${suffix}`)}`;
}

export function copyTextQuietly(text: string): void {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

export function openXShareFallback(text: string, linkUrl?: string): void {
  const cleaned = text.trim();
  const cleanLink = linkUrl?.trim();
  const fullText = cleanLink ? `${cleaned}\n\n${cleanLink}` : cleaned;
  copyTextQuietly(fullText);
  window.open(buildXShareIntentUrl(cleaned, cleanLink), "_blank", "noopener,noreferrer");
}

export function PublicThinkingAdminPanel({
  status,
  onClose,
  onAuthChanged,
  onPostsUpdated,
}: {
  status: AdminAuthStatus;
  onClose: () => void;
  onAuthChanged: () => Promise<void>;
  onPostsUpdated: (posts: PublicThinkingPost[]) => void;
}) {
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [text, setText] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [publishToLinkedIn, setPublishToLinkedIn] = useState(true);
  const [publishToX, setPublishToX] = useState(true);
  const [postBusy, setPostBusy] = useState(false);
  const [postFeedback, setPostFeedback] = useState<{
    kind: "ok" | "err" | "warn";
    message: string;
    xShareUrl?: string;
    xShareFullText?: string;
  } | null>(null);

  async function handleUnlock(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch("/api/public-thinking/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Failed to unlock admin mode.");
        return;
      }
      setPassword("");
      await onAuthChanged();
    } catch {
      setAuthError("Network error while verifying passphrase.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    try {
      await fetch("/api/public-thinking/auth", { method: "DELETE" });
      await onAuthChanged();
    } finally {
      setAuthBusy(false);
    }
  }

  async function handlePickImages(files: FileList | File[] | null) {
    if (!files || files.length === 0) return;
    setPostFeedback(null);
    const remaining = Math.max(0, MAX_POST_IMAGES - images.length);
    const selected = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remaining);
    if (selected.length === 0) return;
    try {
      const encoded = await Promise.all(selected.map(compressImageFile));
      setImages((prev) => [...prev, ...encoded].slice(0, MAX_POST_IMAGES));
    } catch {
      setPostFeedback({
        kind: "err",
        message: "Could not read one of the selected image files.",
      });
    }
  }

  function handleDrop(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    setDragActive(false);
    if (images.length >= MAX_POST_IMAGES) return;
    void handlePickImages(e.dataTransfer.files);
  }

  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const pastedFiles: File[] = [];
    for (const item of Array.from(e.clipboardData.items)) {
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) pastedFiles.push(f);
      }
    }
    if (pastedFiles.length > 0) {
      void handlePickImages(pastedFiles);
    }
  }

  async function handlePublish(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setPostFeedback({ kind: "err", message: "Write something before publishing." });
      return;
    }
    setPostBusy(true);
    setPostFeedback(null);
    const trimmedLink = linkUrl.trim() || undefined;
    try {
      // Upload each image individually first so large multi-photo posts never exceed JSON body limits.
      const uploadedImageUrls: string[] = [];
      for (let i = 0; i < images.length; i += 1) {
        const upRes = await fetch("/api/public-thinking/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl: images[i] }),
        });
        const upData = (await upRes.json().catch(() => ({}))) as {
          ok?: boolean;
          url?: string;
          error?: string;
        };
        if (!upRes.ok || !upData.ok || !upData.url) {
          setPostFeedback({
            kind: "err",
            message: upData.error || `Failed to upload image ${i + 1}.`,
          });
          return;
        }
        uploadedImageUrls.push(upData.url);
      }

      const res = await fetch("/api/public-thinking/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          linkUrl: trimmedLink,
          images: uploadedImageUrls,
          publishToLinkedIn,
          publishToX: false,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        posts?: PublicThinkingPost[];
        linkedinStatus?: "published" | "fallback" | "skipped";
        linkedinPostUrl?: string | null;
        linkedinError?: string | null;
        xStatus?: "published" | "fallback" | "skipped";
        xPostUrl?: string | null;
        xError?: string | null;
      };
      if (!res.ok || !data.ok) {
        setPostFeedback({
          kind: "err",
          message: data.error || "Could not publish post.",
        });
        return;
      }

      if (Array.isArray(data.posts)) {
        onPostsUpdated(data.posts);
      }

      const publishedTargets = ["your website"];
      const fallbackNotes: string[] = [];
      let pendingXShareUrl: string | undefined;
      let pendingXFullText: string | undefined;

      if (data.linkedinStatus === "published") {
        publishedTargets.push("LinkedIn");
      } else if (data.linkedinStatus === "fallback") {
        openLinkedInShareFallback(trimmed);
        fallbackNotes.push(
          data.linkedinError
            ? `LinkedIn fallback (${data.linkedinError})`
            : "LinkedIn share tab opened",
        );
      }

      if (data.xStatus === "published") {
        publishedTargets.push("X");
      } else if (publishToX) {
        pendingXShareUrl = buildXShareIntentUrl(trimmed, trimmedLink);
        pendingXFullText = trimmedLink ? `${trimmed}\n\n${trimmedLink}` : trimmed;
        openXShareFallback(trimmed, trimmedLink);
        if (data.xStatus === "fallback" && data.xError) {
          fallbackNotes.push(`Opened X share button (${data.xError})`);
        }
      }

      setPostFeedback({
        kind: fallbackNotes.length > 0 ? "warn" : "ok",
        message:
          fallbackNotes.length > 0
            ? `Saved on ${publishedTargets.join(" & ")}. ${fallbackNotes.join("; ")}.`
            : publishToX
              ? `Published to ${publishedTargets.join(" & ")} — X composer opened with your post ready.`
              : `Published to ${publishedTargets.join(", ")}.`,
        xShareUrl: pendingXShareUrl,
        xShareFullText: pendingXFullText,
      });

      setText("");
      setLinkUrl("");
      setImages([]);
    } catch {
      setPostFeedback({ kind: "err", message: "Network error while publishing." });
    } finally {
      setPostBusy(false);
    }
  }

  if (!status.authenticated) {
    return (
      <section
        aria-label="Pro Admin Sign In"
        className="border-b border-current/[0.1] pb-5 pt-1"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[14px] font-medium tracking-tight">
              Pro Admin
            </h2>
            <p className="mt-0.5 text-[12.5px] opacity-60">
              Unlock with your passphrase to write notes or share to LinkedIn and X.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-[10.5px] uppercase tracking-[0.11em] opacity-50 transition-opacity hover:opacity-100"
          >
            Close
          </button>
        </div>

        {!status.configured ? (
          <p className="mt-3 text-[12.5px] text-amber-600">
            Admin login requires <code>ADMIN_PASSWORD</code> in your environment.
          </p>
        ) : (
          <form onSubmit={handleUnlock} className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Passphrase…"
              autoComplete="current-password"
              className="min-w-[210px] flex-1 border-0 border-b border-current/25 bg-transparent px-0 py-1.5 text-[14px] placeholder:text-current placeholder:opacity-60 focus:border-current/55 focus:outline-none"
            />
            <button
              type="submit"
              disabled={authBusy || !password}
              className="rounded-full bg-current/[0.1] px-4 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-current/[0.18] disabled:opacity-40"
            >
              {authBusy ? "Verifying…" : "Unlock"}
            </button>
          </form>
        )}

        {authError && (
          <p className="mt-2 text-[12px] text-red-500">
            {authError}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Pro Admin Composer"
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDragActive(false);
        }
      }}
      onDrop={handleDrop}
      className={`space-y-4 border-b border-current/[0.12] pb-6 pt-1 transition-colors ${
        dragActive ? "bg-current/[0.03]" : ""
      }`}
    >
      {/* Clean Minimal Header */}
      <div className="flex items-center justify-between gap-4 text-[11px]">
        <span className="inline-flex items-center gap-2 font-mono text-emerald-600">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          New entry
        </span>

        <div className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-50">
          <button
            type="button"
            onClick={handleSignOut}
            disabled={authBusy}
            className="transition-opacity hover:opacity-100"
          >
            Lock
          </button>
          <span aria-hidden="true" className="opacity-40">·</span>
          <button
            type="button"
            onClick={onClose}
            className="transition-opacity hover:opacity-100"
          >
            Hide
          </button>
        </div>
      </div>

      {/* Borderless Editorial Composer */}
      <form onSubmit={handlePublish} className="space-y-3.5">
        <textarea
          rows={3}
          maxLength={3000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={handlePaste}
          placeholder="Write a note, thought, or update… (paste or drop images anytime)"
          className="w-full resize-none border-0 border-b border-current/[0.1] bg-transparent px-0 py-1.5 text-[15px] leading-[1.65] placeholder:text-current placeholder:opacity-60 focus:border-current/35 focus:outline-none focus:ring-0"
        />

        {/* Media Thumbnails + Quick Add Tile */}
        {images.length > 0 && (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {images.map((src, i) => (
                <div
                  key={i}
                  className="group/thumb relative aspect-[4/3] overflow-hidden rounded-[10px] bg-black/5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Attachment ${i + 1}`}
                    className="size-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove image"
                    className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-black/70 text-[11px] text-white opacity-85 transition-opacity hover:bg-black hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              ))}
              {images.length < MAX_POST_IMAGES && (
                <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-[10px] border border-dashed border-current/20 text-center font-mono text-[10.5px] opacity-60 transition-all hover:border-current/40 hover:bg-current/[0.03] hover:opacity-100">
                  <span>+ Add</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    onChange={(e) => {
                      void handlePickImages(e.target.files);
                      e.currentTarget.value = "";
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            {images.length > 4 && (
              <p className="font-mono text-[10.5px] opacity-50">
                All {images.length} photos appear on your site &amp; LinkedIn; X allows up to 4 per tweet.
              </p>
            )}
          </div>
        )}

        {/* Link + Photo Attachment Strip */}
        <div className="flex flex-wrap items-center gap-4 border-b border-current/[0.14] pb-2.5">
          <div className="flex min-w-[210px] flex-1 items-center gap-2">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-3.5 shrink-0 opacity-55"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.5 9.5a3 3 0 0 0 4.24 0l2-2a3 3 0 0 0-4.24-4.24l-1 1M9.5 6.5a3 3 0 0 0-4.24 0l-2 2a3 3 0 1 0 4.24 4.24l1-1"
              />
            </svg>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="Reference URL (optional)"
              className="w-full border-0 bg-transparent px-0 py-1 text-[13.5px] placeholder:text-current placeholder:opacity-60 focus:outline-none focus:ring-0"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-current/[0.06] px-3 py-1 font-mono text-[10.5px] opacity-75 transition-all hover:bg-current/[0.12] hover:opacity-100">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="size-3.5"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <rect x="2" y="3" width="12" height="10" rx="2" />
              <circle cx="5.75" cy="6.5" r="1" fill="currentColor" stroke="none" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 11.5 7 8l2.5 2.5L11 9l2.5 2.5" />
            </svg>
            <span>
              {images.length === 0
                ? "Attach photos"
                : `Photos (${images.length}/${MAX_POST_IMAGES})`}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              disabled={images.length >= MAX_POST_IMAGES}
              onChange={(e) => {
                void handlePickImages(e.target.files);
                e.currentTarget.value = "";
              }}
              className="hidden"
            />
          </label>
        </div>

        {/* Share Targets + Publish Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <div className="flex flex-wrap items-center gap-4 text-[12.5px] opacity-75">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-55">
              Also share
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-100">
              <input
                type="checkbox"
                checked={publishToLinkedIn}
                onChange={(e) => setPublishToLinkedIn(e.target.checked)}
                className="size-3.5 rounded accent-current"
              />
              <span>LinkedIn</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-100">
              <input
                type="checkbox"
                checked={publishToX}
                onChange={(e) => setPublishToX(e.target.checked)}
                className="size-3.5 rounded accent-current"
              />
              <span>X</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {text.length > 0 && (
              <span className="font-mono text-[10.5px] opacity-40">
                {text.length}/3000
              </span>
            )}

            {text.trim() && (
              <a
                href={buildXShareIntentUrl(text, linkUrl.trim() || undefined)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const cleanLink = linkUrl.trim();
                  copyTextQuietly(
                    cleanLink ? `${text.trim()}\n\n${cleanLink}` : text.trim(),
                  );
                }}
                className="font-mono text-[10.5px] uppercase tracking-[0.1em] underline decoration-current/30 underline-offset-4 opacity-65 transition-opacity hover:opacity-100"
              >
                Share on X ↗
              </a>
            )}

            <button
              type="submit"
              disabled={postBusy || !text.trim()}
              className="rounded-full bg-current/[0.11] px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.11em] transition-colors hover:bg-current/[0.19] disabled:opacity-35"
            >
              {postBusy
                ? "Publishing…"
                : publishToLinkedIn || publishToX
                  ? "Publish & Share"
                  : "Publish"}
            </button>
          </div>
        </div>

        {postFeedback && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 text-[12px] ${
              postFeedback.kind === "err"
                ? "text-red-500"
                : postFeedback.kind === "warn"
                  ? "text-amber-600"
                  : "text-emerald-600"
            }`}
          >
            <span>{postFeedback.message}</span>
            {postFeedback.xShareUrl && (
              <a
                href={postFeedback.xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (postFeedback.xShareFullText) {
                    copyTextQuietly(postFeedback.xShareFullText);
                  }
                }}
                className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] underline underline-offset-4"
              >
                Open X to Post ↗
              </a>
            )}
          </div>
        )}
      </form>
    </section>
  );
}
