"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  PERSONAL_LANGUAGES,
  personalLifeByLang,
  type PersonalFriendItem,
  type PersonalPostCard,
  type PersonalPresenceLink,
  type PersonalSectionBlock,
  type PersonalTextSegment,
  type PersonalWordEntry,
  type PersonalZoomFigure,
  type StreamingPlatform,
} from "@/data/personal-life";
import {
  getStudioSettings,
  hydrateStudioSettings,
  subscribeStudio,
  updateStudioSettings,
  type StudioLangId,
} from "@/lib/scene-studio";
import { site, socials } from "@/data/content";

function PlatformBadge({
  platform,
  label,
  href,
}: {
  platform: StreamingPlatform;
  label: string;
  href?: string;
}) {
  const badgeClass =
    "ml-1.5 inline-flex items-center gap-1.5 rounded-[6px] border px-1.5 py-0.5 align-middle font-body text-[0.72em] leading-none transition-transform duration-150";
  const badgeStyle = {
    borderColor: "color-mix(in srgb, currentColor 18%, transparent)",
    backgroundColor: "color-mix(in srgb, currentColor 7%, transparent)",
  };
  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-white/95 p-[1.5px] shadow-[0_1px_2px_rgba(0,0,0,0.2)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/images/platforms/${platform}.png`}
          alt={label}
          width={14}
          height={14}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </span>
      <span>{label}</span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={`Watch on ${label}`}
        aria-label={`Watch on ${label}`}
        className={`${badgeClass} hover:-translate-y-0.5 hover:opacity-100`}
        style={badgeStyle}
      >
        {content}
      </a>
    );
  }

  return (
    <span className={badgeClass} style={badgeStyle}>
      {content}
    </span>
  );
}

function renderSegments(segments: ReadonlyArray<PersonalTextSegment>) {
  return segments.map((seg, idx) => {
    if (seg.type === "avatar") {
      return (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={idx}
          src={seg.src}
          alt={seg.alt}
          width={32}
          height={32}
          loading="lazy"
          className="ml-2 inline-block h-8 w-8 rounded-full border border-current/25 object-cover object-top align-middle shadow-sm"
        />
      );
    }
    if (seg.type === "platform") {
      return (
        <PlatformBadge
          key={idx}
          platform={seg.platform}
          label={seg.label}
          href={seg.href}
        />
      );
    }
    if (seg.type === "chip") {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-block rounded-[5px] border px-1.5 py-0.5 font-mono text-[0.78em] leading-none"
          style={{
            borderColor: "color-mix(in srgb, currentColor 18%, transparent)",
            backgroundColor: "color-mix(in srgb, currentColor 8%, transparent)",
          }}
        >
          {seg.value}
        </span>
      );
    }
    if (seg.type === "wavy") {
      const inner = <span className="studio-wavy-underline">{seg.value}</span>;
      return seg.href ? (
        <a
          key={idx}
          href={seg.href}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-opacity hover:opacity-75"
        >
          {inner}
        </a>
      ) : (
        <span key={idx}>{inner}</span>
      );
    }
    return <span key={idx}>{seg.value}</span>;
  });
}

const DAU_APPS: ReadonlyArray<{
  name: string;
  icon: string;
  href: string;
  bg?: string;
}> = [
  { name: "Claude", icon: "/images/apps/claude.png", href: "https://claude.ai/download", bg: "#FFFFFF" },
  { name: "Gemini", icon: "/images/apps/gemini-orig.png", href: "https://gemini.google.com/", bg: "#FFFFFF" },
  { name: "Antigravity", icon: "/images/apps/antigravity-orig.png", href: "https://antigravity.google/", bg: "#FFFFFF" },
  { name: "Wispr Flow", icon: "/images/apps/wispr-flow.png", href: "https://wisprflow.ai/downloads", bg: "#111827" },
  { name: "Notion", icon: "/images/apps/notion.svg", href: "https://www.notion.so/desktop", bg: "#FFFFFF" },
  { name: "Obsidian", icon: "/images/apps/obsidian-orig.png", href: "https://obsidian.md/download", bg: "#1E1B2E" },
  { name: "X", icon: "/images/apps/x.svg", href: "https://x.com/download", bg: "#09090B" },
  { name: "Spotify", icon: "/images/apps/spotify.svg", href: "https://www.spotify.com/download/", bg: "#1DB954" },
  { name: "Duolingo", icon: "/images/apps/duolingo-orig.png", href: "https://www.duolingo.com/", bg: "#58CC02" },
  { name: "Slack", icon: "/images/apps/slack.svg", href: "https://slack.com/downloads", bg: "#FFFFFF" },
  { name: "Vercel", icon: "/images/apps/vercel.svg", href: "https://vercel.com/download", bg: "#000000" },
];

function DauAppsStrip() {
  return (
    <div
      className="flex flex-wrap items-center gap-2 pt-1"
      aria-label="Daily active apps"
    >
      {DAU_APPS.map((app) => (
        <a
          key={app.name}
          href={app.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`${app.name} — official download`}
          aria-label={`${app.name} download`}
          className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-[10px] border border-black/10 p-2 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
          style={{ backgroundColor: app.bg ?? "#FFFFFF" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={app.icon}
            alt={app.name}
            width={24}
            height={24}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </a>
      ))}
    </div>
  );
}

function BookCoverGrid({
  section,
}: {
  section: PersonalSectionBlock;
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const covers = section.bookCovers ?? [];
  const wikiUrls = section.bookWikiUrls ?? [];
  const bookSubs = (section.subBlocks ?? []).filter((s) => Boolean(s.lead));
  const trailingSubs = (section.subBlocks ?? []).filter((s) => !s.lead);
  const activeBook = activeIdx !== null ? bookSubs[activeIdx] : null;

  return (
    <div className="space-y-4">
      <div
        className={`grid gap-2.5 sm:gap-3 ${
          covers.length === 5
            ? "grid-cols-2 min-[460px]:grid-cols-3 sm:grid-cols-5"
            : "grid-cols-2 sm:grid-cols-4"
        }`}
      >
        {bookSubs.map((sub, idx) => {
          const cover = covers[idx];
          const wikiUrl = wikiUrls[idx];
          const isOpen = activeIdx === idx;
          const coverImg = cover ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={cover}
              alt={sub.lead ?? "Book cover"}
              loading="lazy"
              className="aspect-[2/3] w-full rounded-[6px] object-cover shadow-sm"
            />
          ) : null;

          return (
            <div
              key={idx}
              onMouseEnter={() => setActiveIdx(idx)}
              className={`group relative rounded-xl border p-2 transition-all duration-200 ${
                isOpen
                  ? "border-current/35 bg-current/[0.11] shadow-md"
                  : "border-current/10 bg-current/[0.05] hover:-translate-y-0.5 hover:border-current/25 hover:bg-current/[0.09]"
              }`}
            >
              {wikiUrl ? (
                <a
                  href={wikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Open ${sub.lead ?? "book"} on Wikipedia`}
                  aria-label={`Open ${sub.lead ?? "book"} on Wikipedia`}
                  className="block"
                >
                  {coverImg}
                </a>
              ) : (
                coverImg
              )}
              <button
                type="button"
                aria-label={`Info about ${sub.lead ?? "book"}`}
                aria-expanded={isOpen}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveIdx(isOpen ? null : idx);
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-black/65 font-mono text-[10px] font-bold text-white backdrop-blur-sm transition-transform hover:scale-110 sm:right-2.5 sm:top-2.5 sm:h-4 sm:w-4 sm:text-[9px]"
              >
                i
              </button>
            </div>
          );
        })}
      </div>

      {activeBook && (
        <div
          className="rounded-xl border p-4 transition-all duration-200"
          style={{
            borderColor: "color-mix(in srgb, currentColor 18%, transparent)",
            backgroundColor: "color-mix(in srgb, currentColor 6%, transparent)",
          }}
        >
          <p className="font-semibold">{activeBook.lead}</p>
          {activeBook.paragraphs?.map((segs, pIdx) => (
            <p key={pIdx} className="mt-1.5 text-[0.94em] opacity-90">
              {renderSegments(segs)}
            </p>
          ))}
        </div>
      )}

      {trailingSubs.map((sub, sIdx) => (
        <div key={sIdx} className="pt-1">
          {sub.paragraphs?.map((segs, pIdx) => (
            <p key={pIdx}>{renderSegments(segs)}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

const INSTITUTION_ITEMS: ReadonlyArray<{
  name: string;
  logo: string;
  href: string;
  bg: string;
}> = [
  { name: "Apple", logo: "/images/institutions/apple.svg", href: "https://www.apple.com", bg: "#FFFFFF" },
  { name: "X", logo: "/images/institutions/x.svg", href: "https://x.com", bg: "#09090B" },
  { name: "Y Combinator", logo: "/images/institutions/yc.svg", href: "https://www.ycombinator.com", bg: "#F26522" },
  { name: "Nike", logo: "/images/institutions/nike.svg", href: "https://www.nike.com", bg: "#FFFFFF" },
  { name: "Starbucks", logo: "/images/institutions/starbucks.svg", href: "https://www.starbucks.com", bg: "#00704A" },
  { name: "Coca-Cola", logo: "/images/institutions/coca-cola.svg", href: "https://www.coca-colacompany.com", bg: "#F40009" },
  { name: "one8", logo: "/images/institutions/one8.svg", href: "https://www.one8.com", bg: "#111111" },
];

function InstitutionsGrid() {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
      {INSTITUTION_ITEMS.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-3 rounded-lg py-1.5 transition-opacity hover:opacity-100"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-black/10 p-1 shadow-sm"
              style={{ backgroundColor: item.bg }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.logo}
                alt={item.name}
                width={24}
                height={24}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="truncate font-medium">{item.name}</span>
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-sm opacity-45 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
          >
            ↗
          </span>
        </a>
      ))}
    </div>
  );
}

function MoviePosterList({
  section,
}: {
  section: PersonalSectionBlock;
}) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const posters = section.moviePosters ?? [];
  const subs = section.subBlocks ?? [];
  const hasAnyInfo = subs.some((s) => Boolean(s.paragraphs && s.paragraphs.length > 0));

  if (!hasAnyInfo) {
    return (
      <div className="space-y-2.5">
        {subs.map((sub, idx) => {
          const poster = posters[idx];
          const parts = (sub.lead ?? "").split(" \u2013 ");
          const title = parts[0] ?? sub.lead ?? "";
          const meta = parts.slice(1).join(" \u2013 ");
          return (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border p-2.5 sm:items-center"
              style={{
                borderColor: "color-mix(in srgb, currentColor 10%, transparent)",
                backgroundColor: "color-mix(in srgb, currentColor 3%, transparent)",
              }}
            >
              {poster && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={poster}
                  alt={title}
                  width={52}
                  height={76}
                  loading="lazy"
                  className="h-[76px] w-[52px] shrink-0 rounded-[6px] border border-current/15 object-cover shadow-md"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{title}</p>
                {meta && <p className="text-[0.84em] opacity-75">{meta}</p>}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const activeSub = subs[activeIdx] ?? subs[0];
  const activeParts = (activeSub?.lead ?? "").split(" \u2013 ");
  const activeTitle = activeParts[0] ?? activeSub?.lead ?? "";
  const activeMeta = activeParts.slice(1).join(" \u2013 ");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {subs.map((sub, idx) => {
          const poster = posters[idx];
          const isActive = activeIdx === idx;
          const parts = (sub.lead ?? "").split(" \u2013 ");
          const title = parts[0] ?? sub.lead ?? "";
          const meta = parts.slice(1).join(" \u2013 ");

          return (
            <button
              key={idx}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              aria-pressed={isActive}
              className={`group relative flex flex-col rounded-xl border p-2 text-left transition-all duration-200 ${
                isActive
                  ? "border-current/35 bg-current/[0.11] shadow-md"
                  : "border-current/10 bg-current/[0.04] hover:-translate-y-0.5 hover:border-current/25 hover:bg-current/[0.08]"
              }`}
            >
              {poster && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={poster}
                  alt={title}
                  loading="lazy"
                  className="aspect-[2/3] w-full rounded-[6px] object-cover shadow-sm"
                />
              )}
              <div className="mt-2 min-w-0">
                <p className="line-clamp-2 text-[clamp(11.5px,0.74em,14.5px)] font-semibold leading-snug">
                  {title}
                </p>
                {meta && (
                  <p className="mt-0.5 line-clamp-2 text-[clamp(10px,0.64em,12.5px)] leading-snug opacity-70">
                    {meta}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {activeSub && (
        <div
          aria-live="polite"
          className="min-h-[92px] rounded-xl border p-4 transition-all duration-200"
          style={{
            borderColor: "color-mix(in srgb, currentColor 18%, transparent)",
            backgroundColor: "color-mix(in srgb, currentColor 6%, transparent)",
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold">{activeTitle}</p>
            {activeMeta && (
              <span className="text-[0.82em] opacity-70">{activeMeta}</span>
            )}
          </div>
          {activeSub.paragraphs?.map((segs, pIdx) => (
            <p key={pIdx} className="mt-1.5 text-[0.94em] opacity-90">
              {renderSegments(segs)}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function formatEditedAgo(isoDate = "2026-12-29"): string {
  const edited = new Date(`${isoDate}T00:00:00`);
  const now = new Date();
  const diffDays = Math.max(
    0,
    Math.floor((now.getTime() - edited.getTime()) / (1000 * 60 * 60 * 24))
  );
  if (diffDays === 0) return "edited today";
  if (diffDays === 1) return "edited 1 day ago";
  if (diffDays < 7) return `edited ${diffDays} days ago`;
  const weeks = Math.floor(diffDays / 7);
  if (weeks === 1) return "edited 1 wk ago";
  if (diffDays < 30) return `edited ${weeks} wks ago`;
  const months = Math.floor(diffDays / 30);
  if (months === 1) return "edited 1 mo ago";
  if (diffDays < 365) return `edited ${months} mos ago`;
  const years = Math.floor(diffDays / 365);
  return years === 1 ? "edited 1 yr ago" : `edited ${years} yrs ago`;
}

function SectionHeadingRow({
  headingId,
  heading,
  editedAt,
}: {
  headingId: string;
  heading: string;
  editedAt?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${headingId}`;
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${window.location.search}#${headingId}`
    );
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="group/heading flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <div className="relative flex min-w-0 items-baseline gap-2">
        <h2 className="min-w-0 tracking-[-0.01em]">{heading}</h2>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy link to ${heading}`}
          className={`peer inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-opacity duration-150 focus-visible:opacity-100 sm:absolute sm:-left-7 sm:top-[0.12em] ${
            copied
              ? "opacity-100"
              : "opacity-0 group-hover/heading:opacity-65 hover:!opacity-100"
          }`}
        >
          {copied ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6.8 9.2a3.2 3.2 0 0 0 4.5 0l1.9-1.9a3.2 3.2 0 0 0-4.5-4.5L7.6 3.9" />
              <path d="M9.2 6.8a3.2 3.2 0 0 0-4.5 0L2.8 8.7a3.2 3.2 0 0 0 4.5 4.5l1.1-1.1" />
            </svg>
          )}
        </button>
        <span
          role="tooltip"
          className={`pointer-events-none absolute -top-8 left-0 z-20 max-w-[calc(100vw-3rem)] whitespace-nowrap rounded-md bg-[#1f1f1f] px-2.5 py-1 font-body text-[11px] font-medium text-white shadow-md transition-opacity duration-150 sm:-left-7 ${
            copied
              ? "opacity-100"
              : "opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100"
          }`}
        >
          {copied ? "Copied link!" : "Copy link to this section"}
        </span>
      </div>

      <span
        suppressHydrationWarning
        className="shrink-0 text-[0.76em] font-normal tracking-normal opacity-60 sm:text-[0.8em]"
      >
        {formatEditedAgo(editedAt)}
      </span>
    </div>
  );
}

function PodcastAvatarList({
  section,
}: {
  section: PersonalSectionBlock;
}) {
  const avatars = section.podcastAvatars ?? [];
  const rows = section.subBlocks?.[0]?.paragraphs ?? [];

  return (
    <div className="space-y-3">
      {rows.map((segs, idx) => {
        const avatar = avatars[idx];
        const linkSeg = segs.find(
          (s): s is Extract<PersonalTextSegment, { type: "wavy" }> =>
            s.type === "wavy" && Boolean(s.href)
        );
        const restSegs = segs.filter((s) => s !== linkSeg);

        return (
          <div
            key={idx}
            className="flex items-start justify-between gap-3 rounded-xl border px-3 py-2.5 sm:items-center"
            style={{
              borderColor: "color-mix(in srgb, currentColor 10%, transparent)",
              backgroundColor: "color-mix(in srgb, currentColor 3%, transparent)",
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              {avatar && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatar}
                  alt={linkSeg?.value ?? "Podcaster"}
                  width={44}
                  height={44}
                  loading="lazy"
                  className="h-11 w-11 shrink-0 rounded-full border border-current/25 object-cover object-top shadow-sm"
                />
              )}
              <p className="min-w-0 leading-snug">
                {linkSeg && (
                  <span className="font-semibold">{linkSeg.value}</span>
                )}
                <span className="opacity-85">{renderSegments(restSegs)}</span>
              </p>
            </div>

            {linkSeg?.href && (
              <a
                href={linkSeg.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${linkSeg.value} on YouTube`}
                title={`Open ${linkSeg.value} on YouTube`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm transition-transform hover:-translate-y-0.5 hover:translate-x-0.5"
                style={{
                  borderColor: "color-mix(in srgb, currentColor 22%, transparent)",
                  backgroundColor: "color-mix(in srgb, currentColor 6%, transparent)",
                }}
              >
                ↗
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}

function FriendsDirectoryGrid({
  friends,
}: {
  friends: ReadonlyArray<PersonalFriendItem>;
}) {
  const [openMenuIdx, setOpenMenuIdx] = useState<number | null>(null);

  const renderSlot = (href: string | undefined, label: string, glyph: React.ReactNode) => {
    const active = Boolean(href);
    const cls = `inline-flex size-6 items-center justify-center rounded-md border transition-opacity ${
      active
        ? "border-current/15 bg-current/[0.04] opacity-70 hover:opacity-100"
        : "pointer-events-none border-transparent opacity-10"
    }`;
    if (!active) {
      return (
        <span aria-hidden="true" className={cls}>
          {glyph}
        </span>
      );
    }
    return (
      <a
        href={href}
        target={href?.startsWith("http") ? "_blank" : undefined}
        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
        aria-label={label}
        title={label}
        className={cls}
      >
        {glyph}
      </a>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
      {friends.map((friend, idx) => (
        <div
          key={`${friend.name}-${idx}`}
          className="relative flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-current/[0.04]"
        >
          <span
            className={`min-w-0 truncate ${
              friend.isPlaceholder ? "italic opacity-65" : "font-medium"
            }`}
          >
            {friend.name}
          </span>

          {/* Desktop 3-icon slot alignment */}
          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            {renderSlot(
              friend.site,
              `${friend.name} website`,
              <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <circle cx="8" cy="8" r="6" />
                <path d="M2 8h12M8 2a9 9 0 010 12M8 2a9 9 0 000 12" />
              </svg>
            )}
            {renderSlot(
              friend.x,
              `${friend.name} on X`,
              <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
              </svg>
            )}
            {renderSlot(
              friend.linkedin,
              `${friend.name} on LinkedIn`,
              <span className="font-sans text-[10px] font-bold leading-none">in</span>
            )}
          </div>

          {/* Mobile compact kebab trigger */}
          <div className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setOpenMenuIdx(openMenuIdx === idx ? null : idx)}
              aria-label={`Links for ${friend.name}`}
              aria-expanded={openMenuIdx === idx}
              className="inline-flex h-6 w-7 items-center justify-center rounded-md border border-current/15 text-xs opacity-70"
            >
              •••
            </button>
            {openMenuIdx === idx && (
              <div className="absolute right-0 top-7 z-30 flex items-center gap-1 rounded-lg border border-line/80 bg-bg/95 p-1 shadow-lg backdrop-blur-md">
                {renderSlot(
                  friend.site,
                  `${friend.name} website`,
                  <span className="text-[10px]">Web</span>
                )}
                {renderSlot(
                  friend.x,
                  `${friend.name} on X`,
                  <span className="text-[10px]">X</span>
                )}
                {renderSlot(
                  friend.linkedin,
                  `${friend.name} on LinkedIn`,
                  <span className="text-[10px]">in</span>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function EmbeddedPostCard({ post }: { post: PersonalPostCard }) {
  const inner = (
    <div className="max-w-[480px] rounded-2xl border border-current/15 bg-current/[0.04] p-4 transition-colors hover:bg-current/[0.07]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-current/25 bg-current/[0.08] font-serif text-sm font-semibold">
            {post.initial}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[0.9em] font-semibold">{post.author}</p>
            <p className="truncate text-[0.76em] opacity-65">{post.handle}</p>
          </div>
        </div>
        {post.href && <span className="shrink-0 text-sm opacity-55">↗</span>}
      </div>
      <p className="mt-3 text-[0.94em] leading-relaxed opacity-90">{post.text}</p>
    </div>
  );

  if (post.href) {
    return (
      <a
        href={post.href}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        {inner}
      </a>
    );
  }
  return inner;
}

function ZoomableFigureCard({ fig }: { fig: PersonalZoomFigure }) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed]);

  return (
    <>
      <figure className="space-y-2">
        <button
          type="button"
          onClick={() => setZoomed(true)}
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-current/15 bg-current/[0.04] text-left transition-colors hover:border-current/35"
        >
          {fig.src ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={fig.src}
              alt={fig.label}
              loading="lazy"
              className="w-full object-cover"
            />
          ) : (
            <div className="grid aspect-[16/9] place-items-center border border-dashed border-current/20 p-6 text-center">
              <div className="space-y-1 opacity-75">
                <p className="font-mono text-[0.74em] uppercase tracking-[0.14em]">
                  {fig.label}
                </p>
                <p className="text-[0.82em] opacity-75">
                  Click to preview lightbox container
                </p>
              </div>
            </div>
          )}
        </button>
        <figcaption className="mx-auto max-w-[340px] text-center text-[0.8em] italic opacity-75">
          {fig.caption}
        </figcaption>
      </figure>

      {zoomed &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={fig.label}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-[120] grid place-items-center bg-black/75 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl space-y-3 rounded-2xl border border-white/20 bg-bg/95 p-4 text-ink shadow-2xl"
            >
              {fig.src ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={fig.src}
                  alt={fig.label}
                  className="max-h-[75dvh] w-full rounded-xl object-contain"
                />
              ) : (
                <div className="grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-line/80 p-8 text-center">
                  <p className="text-sm text-soft">{fig.caption}</p>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-soft">{fig.caption}</p>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  className="rounded-lg border border-line/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] hover:border-accent"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function WordsGlossaryList({
  entries,
}: {
  entries: ReadonlyArray<PersonalWordEntry>;
}) {
  return (
    <dl className="space-y-4">
      {entries.map((entry) => (
        <div key={entry.term}>
          <dt className="flex flex-wrap items-baseline gap-2">
            {entry.href ? (
              <a
                href={entry.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline decoration-current/35 underline-offset-4 hover:decoration-current"
              >
                {entry.term}
              </a>
            ) : (
              <span className="font-medium underline decoration-current/35 underline-offset-4">
                {entry.term}
              </span>
            )}
            <span className="text-[0.82em] italic opacity-65">
              {entry.pos}
            </span>
          </dt>
          <dd className="mt-1 text-[0.94em] leading-relaxed opacity-88">
            {entry.definition}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function PresenceLinksList({
  links,
}: {
  links: ReadonlyArray<PersonalPresenceLink>;
}) {
  return (
    <ul className="space-y-1.5">
      {links.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group -mx-2 inline-flex min-w-0 items-baseline gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-current/[0.06]"
          >
            <span className="font-medium underline decoration-current/30 underline-offset-4 transition-colors group-hover:decoration-current">
              {item.label}
            </span>
            {item.handle && (
              <span className="truncate text-[0.84em] opacity-65">
                {item.handle}
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Mode 2 (`studio`) Centered Frosted Editorial Reading Column —
 * with 5-language flag switcher (English, Español, Français, Italiano, 日本語).
 */
export function PersonalStudioColumn() {
  const [lang, setLang] = useState<StudioLangId>(() => getStudioSettings().lang);
  const [langOpen, setLangOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { settings } = hydrateStudioSettings();
    setLang(settings.lang);
    return subscribeStudio((s) => setLang(s.lang));
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  const copy = personalLifeByLang[lang] ?? personalLifeByLang.en;
  const activeLang =
    PERSONAL_LANGUAGES.find((l) => l.id === lang) ?? PERSONAL_LANGUAGES[0];

  return (
    <article
      aria-label="Personal Life Journal"
      className="min-h-screen px-5 py-9 sm:px-12 sm:py-14 md:px-14"
    >
      {/* Top Greeting Line + 5-Language Flag Switcher */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="leading-relaxed">{copy.greeting}</p>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setLangOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            aria-label={`Language: ${activeLang.label}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-current/15 bg-current/[0.04] px-2 py-1 text-sm transition-colors hover:border-current/35 hover:bg-current/[0.08]"
          >
            <span className="text-[16px] leading-none" aria-hidden="true">
              {activeLang.flag}
            </span>
            <svg
              viewBox="0 0 16 16"
              className={`size-3 opacity-60 transition-transform ${
                langOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {langOpen && (
            <ul
              role="listbox"
              aria-label="Select reading language"
              className="absolute right-0 top-full z-40 mt-2 w-40 overflow-hidden rounded-2xl border border-line/70 bg-panel/95 p-1.5 text-ink shadow-2xl backdrop-blur-2xl"
            >
              {PERSONAL_LANGUAGES.map((opt) => {
                const selected = opt.id === lang;
                return (
                  <li key={opt.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        updateStudioSettings({ lang: opt.id });
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left font-journal text-[15px] transition-colors ${
                        selected
                          ? "bg-ink/10 font-semibold text-ink"
                          : "text-soft hover:bg-ink/[0.06] hover:text-ink"
                      }`}
                    >
                      <span className="text-[16px] leading-none" aria-hidden="true">
                        {opt.flag}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </header>

      <p className="studio-journal-body mt-4 opacity-95">{copy.subtitle}</p>

      {/* Populated Sections */}
      <div className="studio-journal-body mt-7 space-y-10 opacity-95">
        {copy.sections.map((section) => (
          <section
            key={section.headingId}
            id={section.headingId}
            className="scroll-mt-10 space-y-5"
          >
            {section.heading && (
              <SectionHeadingRow
                headingId={section.headingId}
                heading={section.heading}
                editedAt={section.editedAt}
              />
            )}

            {section.dauApps && <DauAppsStrip />}

            {section.paragraphs.map((segs, idx) => (
              <p key={idx}>{renderSegments(segs)}</p>
            ))}

            {section.rcbLogo && (
              <div className="inline-flex items-center gap-3 rounded-xl border border-[#f2c94c]/35 bg-gradient-to-br from-[#C8102E] to-[#7A091B] px-3.5 py-2.5 text-white shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/rcb-logo.png"
                  alt="Royal Challengers Bengaluru official crest"
                  width={40}
                  height={52}
                  loading="lazy"
                  className="h-12 w-auto shrink-0 object-contain drop-shadow"
                />
                <div className="leading-tight">
                  <p className="font-semibold tracking-wide text-[#f7d86b]">
                    Royal Challengers Bengaluru
                  </p>
                  <p className="text-[0.82em] text-white/90">
                    IPL Champions · 2025
                  </p>
                </div>
              </div>
            )}

            {section.institutions ? (
              <InstitutionsGrid />
            ) : section.bookCovers ? (
              <BookCoverGrid section={section} />
            ) : section.moviePosters ? (
              <MoviePosterList section={section} />
            ) : section.podcastAvatars ? (
              <PodcastAvatarList section={section} />
            ) : section.friends ? (
              <FriendsDirectoryGrid friends={section.friends} />
            ) : section.postCard ? (
              <EmbeddedPostCard post={section.postCard} />
            ) : section.zoomFigure ? (
              <ZoomableFigureCard fig={section.zoomFigure} />
            ) : section.wordsGlossary ? (
              <WordsGlossaryList entries={section.wordsGlossary} />
            ) : section.presenceLinks ? (
              <PresenceLinksList links={section.presenceLinks} />
            ) : (
              section.subBlocks?.map((sub, sIdx) => (
                <div
                  key={sIdx}
                  className={`space-y-2.5 pt-2 ${sub.indent ? "pl-6" : ""}`}
                >
                  {sub.lead && (
                    <p className="font-semibold">{sub.lead}</p>
                  )}

                  {sub.quote && (
                    <blockquote className="space-y-2.5">
                      <p>{renderSegments(sub.quote.segments)}</p>
                      <footer className="text-[0.94em] italic opacity-75">
                        {sub.quote.attribution}
                      </footer>
                    </blockquote>
                  )}

                  {sub.paragraphs?.map((segs, pIdx) => (
                    <p key={pIdx}>{renderSegments(segs)}</p>
                  ))}
                </div>
              ))
            )}

            {section.timeline && section.timeline.length > 0 && (
              <div className="mt-4 space-y-0">
                {section.timeline.map((item, tIdx) => {
                  const isFirst = tIdx === 0;
                  const isLast = tIdx === section.timeline!.length - 1;
                  return (
                    <div
                      key={`${item.era}-${item.name}`}
                      className="flex items-stretch gap-3 sm:gap-4"
                    >
                      {/* Era label (desktop/tablet right-aligned in proportional em track) */}
                      <div className="hidden sm:flex sm:w-[8.6em] sm:shrink-0 sm:items-center sm:justify-end sm:py-2 sm:text-right sm:text-[0.82em] sm:leading-tight sm:tabular-nums sm:opacity-75">
                        <span className="whitespace-nowrap">{item.era}</span>
                      </div>

                      {/* Continuous vertical gold timeline + node */}
                      <div className="relative flex w-4 shrink-0 items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 w-[2px] -translate-x-1/2 bg-[#d49b27]/85"
                          style={{
                            top: isFirst ? "50%" : "0",
                            bottom: isLast ? "50%" : "0",
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="relative z-10 h-2.5 w-2.5 rounded-full bg-[#d49b27] ring-2 ring-[#d49b27]/25"
                        />
                      </div>

                      {/* Mobile stacked era + Circular portrait + Name & note */}
                      <div className="min-w-0 flex-1 py-2 sm:py-1.5">
                        <span className="mb-1 block text-[0.76em] tabular-nums opacity-70 sm:hidden">
                          {item.era}
                        </span>
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt={item.name}
                            width={40}
                            height={40}
                            loading="lazy"
                            className="h-10 w-10 shrink-0 rounded-full border border-current/25 object-cover object-top shadow-sm"
                          />
                          <p className="min-w-0 leading-snug">
                            <span className="font-medium underline decoration-current/30 underline-offset-4">
                              {item.name}
                            </span>
                            {item.note && (
                              <span className="opacity-85">, {item.note}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Handwritten Sign-off */}
      <p className="mt-12 -rotate-2 font-hand text-[34px] font-semibold leading-none">
        {copy.signOff}
      </p>

      {/* Minimal Literary Colophon Footer */}
      <footer className="mt-14 border-t border-current/15 pt-6 font-body text-xs opacity-75">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p>
            Copyright <span suppressHydrationWarning>{new Date().getFullYear()}</span> {site.name}.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity hover:opacity-100 hover:underline"
              >
                {s.label}
              </a>
            ))}
            <Link href="/music" className="font-semibold underline underline-offset-4">
              Music ↗
            </Link>
          </div>
        </div>
      </footer>
    </article>
  );
}
