"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { githubUser, socials } from "@/data/content";
import fallbackContributions from "@/data/github-contributions-fallback.json";

interface DayCell {
  date: string;
  count: number;
  level: number;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDayShort(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(dt);
  } catch {
    return dateStr;
  }
}

/* ============================================================================
   BESPOKE ATELIER BRAND ICONS (Recognizable Silhouettes + Sculpted Craft)
   ============================================================================ */

export function BespokeLinkedInIcon({ className = "size-[19px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      {/* Crisp high-contrast rounded square frame */}
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="4.6"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Mathematically centered official-proportion 'in' mark */}
      <circle cx="7.45" cy="7.6" r="1.32" fill="currentColor" />
      <rect x="6.3" y="10.1" width="2.3" height="7.4" rx="0.4" fill="currentColor" />
      <path
        d="M10.55 10.1h2.2v1.05h.03c.35-.65 1.18-1.28 2.4-1.28 2.02 0 2.62 1.32 2.62 3.35V17.5h-2.3v-3.72c0-.95-.28-1.7-1.22-1.7-.95 0-1.43.68-1.43 1.7V17.5h-2.3v-7.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BespokeXIcon({ className = "size-[17px]" }: { className?: string }) {
  return (
    <svg
      viewBox="-1 -1 26 26"
      className={className}
      fill="currentColor"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      {/* Official high-precision double-rail X mark */}
      <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
    </svg>
  );
}

export function BespokeGitHubIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      {/* Open orbital astrolabe ring framing the Octocat */}
      <path
        d="M4.6 7.5A9.4 9.4 0 0 1 19.4 7.5M19.8 15.8A9.4 9.4 0 0 1 4.2 15.8"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.35"
      />
      {/* Recognizable precision Octocat silhouette */}
      <path
        d="M12 4.2c-4.3 0-7.8 3.5-7.8 7.82 0 3.45 2.24 6.37 5.34 7.4.39.07.53-.17.53-.38 0-.18-.01-.8-.01-1.45-2.17.47-2.63-.92-2.63-.92-.35-.9-.87-1.14-.87-1.14-.71-.49.05-.48.05-.48.79.05 1.2.81 1.2.81.7 1.2 1.83.85 2.28.65.07-.5.27-.85.5-1.05-1.73-.2-3.55-.87-3.55-3.87 0-.86.3-1.56.8-2.1-.08-.2-.35-1 .08-2.08 0 0 .66-.21 2.15.8a7.4 7.4 0 0 1 3.92 0c1.49-1.01 2.15-.8 2.15-.8.43 1.08.16 1.88.08 2.08.5.54.8 1.24.8 2.1 0 3.01-1.83 3.67-3.57 3.86.28.24.53.72.53 1.46 0 1.05-.01 1.9-.01 2.16 0 .21.14.45.54.38 3.1-1.03 5.33-3.95 5.33-7.4 0-4.32-3.49-7.82-7.79-7.82Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BespokeEmailIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="2.75"
        y="5.25"
        width="18.5"
        height="13.5"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M3.6 7.1 10.9 12.6a1.85 1.85 0 0 0 2.2 0L20.4 7.1"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.3 17.5 8.7 13.3M19.7 17.5l-4.4-4.2"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.45"
      />
      <circle cx="12" cy="13.2" r="1.15" fill="currentColor" opacity="0.85" />
    </svg>
  );
}

/* ============================================================================
   HOVER POPOVER CARDS (GitHub Heatmap + LinkedIn + X)
   ============================================================================ */

type SocialKind = "linkedin" | "x" | "github";

const LIGHT_CELL_COLORS = [
  "#eae7df",
  "#9be9a8",
  "#40c463",
  "#30a14e",
  "#216e39",
];

const DARK_CELL_COLORS = [
  "#1e232e",
  "#0e4429",
  "#006d32",
  "#26a641",
  "#39d353",
];

function GithubHoverCalendarCard({
  isDark,
  href,
  days,
  total,
}: {
  isDark: boolean;
  href: string;
  days: DayCell[] | null;
  total: number;
}) {
  const [hoveredDay, setHoveredDay] = useState<DayCell | null>(null);
  const year = new Date().getFullYear();

  const sortedDays = useMemo(
    () => [...(days ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
    [days]
  );

  const weeks = useMemo(() => {
    if (!sortedDays.length) return [];
    const firstWeekday = new Date(sortedDays[0].date + "T12:00:00Z").getUTCDay();
    const padded: Array<DayCell | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...sortedDays,
    ];
    const cols: Array<Array<DayCell | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      cols.push(slice);
    }
    return cols;
  }, [sortedDays]);

  const monthStarts = useMemo(() => {
    const out: Array<{ col: number; label: string }> = [];
    let lastM = -1;
    let lastCol = -9;
    weeks.forEach((wk, col) => {
      const first = wk.find((d) => d !== null);
      if (!first) return;
      const m = Number(first.date.slice(5, 7)) - 1;
      if (m !== lastM && col - lastCol >= 3) {
        out.push({ col, label: MONTHS[m] });
        lastM = m;
        lastCol = col;
      }
    });
    return out;
  }, [weeks]);

  const colors = isDark ? DARK_CELL_COLORS : LIGHT_CELL_COLORS;
  const activeCountDays = useMemo(
    () => sortedDays.filter((d) => d.count > 0).length,
    [sortedDays]
  );

  return (
    <div
      className={`w-[540px] max-w-[calc(100vw-88px)] rounded-2xl border p-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] backdrop-blur-2xl ${
        isDark
          ? "border-white/15 bg-[#11151d]/[0.97] text-white"
          : "border-[#d8d3c8] bg-[#FAF8F4]/[0.98] text-[#141311]"
      }`}
    >
      {/* Header Row: Avatar + Handle + Total Commits + Open Profile */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/shuv-avatar.jpg"
            alt={githubUser}
            className="size-9 rounded-full border border-black/15 object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-bold tracking-tight">
                @{githubUser}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  isDark
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-emerald-700/10 text-emerald-800"
                }`}
              >
                {total.toLocaleString("en-IN")} commits · {year}
              </span>
            </div>
            <p
              className={`text-[11px] ${
                isDark ? "text-white/65" : "text-[#4a4741]"
              }`}
            >
              {activeCountDays} active shipping days · 18 public repositories
            </p>
          </div>
        </div>

        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
            isDark
              ? "bg-white text-[#111318] hover:bg-white/85"
              : "bg-[#18181b] text-white hover:bg-black"
          }`}
        >
          Open GitHub →
        </a>
      </div>

      {/* Mode 1 Contribution Calendar Table (Full 52-Week Heatmap) */}
      <div
        className={`mt-3.5 rounded-xl border p-3 ${
          isDark
            ? "border-white/10 bg-[#0b0e14]/90"
            : "border-[#dfdacf] bg-white"
        }`}
      >
        {weeks.length === 0 ? (
          <div className="h-[88px] animate-pulse rounded bg-black/10" />
        ) : (
          <div className="overflow-x-auto pb-0.5">
            {/* Month Labels */}
            <div
              className="relative mb-1.5 grid min-w-[470px] text-[9.5px] font-medium"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                gap: "2px",
              }}
            >
              {weeks.map((_, col) => {
                const match = monthStarts.find((m) => m.col === col);
                return (
                  <span
                    key={col}
                    className={`truncate ${
                      isDark ? "text-white/55" : "text-[#57534c]"
                    }`}
                  >
                    {match ? match.label : ""}
                  </span>
                );
              })}
            </div>

            {/* 7-row × ~53-col Heatmap Grid */}
            <div
              onMouseLeave={() => setHoveredDay(null)}
              className="grid min-w-[470px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                gap: "2px",
              }}
            >
              {weeks.map((week, colIdx) => (
                <div key={colIdx} className="grid grid-rows-7 gap-[2px]">
                  {week.map((day, rowIdx) => {
                    if (!day) {
                      return <span key={rowIdx} className="aspect-square w-full" />;
                    }
                    const lvl = Math.max(0, Math.min(4, day.level ?? 0));
                    const isHovered = hoveredDay?.date === day.date;
                    return (
                      <span
                        key={day.date}
                        onMouseEnter={() => setHoveredDay(day)}
                        title={`${formatDayShort(day.date)}: ${day.count} contribution${day.count === 1 ? "" : "s"}`}
                        style={{ backgroundColor: colors[lvl] }}
                        className={`block aspect-square w-full rounded-[1.5px] transition-transform ${
                          isHovered
                            ? isDark
                              ? "scale-125 ring-1 ring-white"
                              : "scale-125 ring-1 ring-black/60"
                            : ""
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Day Readout + Scale Legend */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
          <span
            className={`font-medium ${
              isDark ? "text-white/80" : "text-[#2c2a26]"
            }`}
          >
            {hoveredDay ? (
              <>
                <span className="font-bold">
                  {hoveredDay.count} contribution{hoveredDay.count === 1 ? "" : "s"}
                </span>{" "}
                on {formatDayShort(hoveredDay.date)}
              </>
            ) : (
              "Hover any square to inspect daily commit counts"
            )}
          </span>
          <div className="flex items-center gap-1">
            <span className={isDark ? "text-white/50" : "text-[#57534c]"}>Less</span>
            {colors.map((c, idx) => (
              <span
                key={idx}
                style={{ backgroundColor: c }}
                className="inline-block size-2.5 rounded-[2px]"
              />
            ))}
            <span className={isDark ? "text-white/50" : "text-[#57534c]"}>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function LinkedInDefaultAvatar({ isDark }: { isDark: boolean }) {
  return (
    <div
      className={`grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] shadow-md ${
        isDark
          ? "border-[#11151d] bg-[#2a323d] text-[#8d9aa8]"
          : "border-[#FAF8F4] bg-[#dfe5ec] text-[#7a8796]"
      }`}
      aria-label="suvendu kumar default LinkedIn avatar"
    >
      <svg viewBox="0 0 64 64" className="size-12 translate-y-1.5" fill="currentColor" aria-hidden="true">
        <circle cx="32" cy="22" r="11" />
        <path d="M12 58c0-11.05 8.95-20 20-20s20 8.95 20 20H12Z" />
      </svg>
    </div>
  );
}

function XDefaultAvatar({ isDark }: { isDark: boolean }) {
  return (
    <div
      className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] shadow-sm ${
        isDark
          ? "border-[#0d1016] bg-[#cfd9de] text-[#657786]"
          : "border-[#FAF8F4] bg-[#cfd9de] text-[#657786]"
      }`}
      aria-label="subh default X avatar"
    >
      <svg viewBox="0 0 64 64" className="size-10 translate-y-1" fill="currentColor" aria-hidden="true">
        <circle cx="32" cy="22" r="11" />
        <path d="M13 58c0-10.49 8.51-19 19-19s19 8.51 19 19H13Z" />
      </svg>
    </div>
  );
}

function LinkedInHoverProfileCard({
  isDark,
  href,
}: {
  isDark: boolean;
  href: string;
}) {
  return (
    <div
      className={`w-[320px] overflow-hidden rounded-2xl border shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] backdrop-blur-2xl ${
        isDark
          ? "border-white/15 bg-[#11151d]/[0.97] text-white"
          : "border-[#d8d3c8] bg-[#FAF8F4]/[0.98] text-[#141311]"
      }`}
    >
      {/* LinkedIn Authentic Geometric Cover Strip */}
      <div className="relative h-14 overflow-hidden bg-[#dbe4ec]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-85"
          style={{
            background:
              "linear-gradient(125deg, #cbd8e4 0%, #dbe4ec 45%, #b9c9d6 45%, #b9c9d6 100%)",
          }}
        />
        <span className="absolute right-3 top-2.5 rounded bg-[#0A66C2] px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-white">
          in / suvendu-kumar
        </span>
      </div>

      <div className="px-4 pb-4">
        {/* Real LinkedIn Default Silhouette Avatar + Blue CTA */}
        <div className="-mt-7 flex items-end justify-between gap-2">
          <LinkedInDefaultAvatar isDark={isDark} />
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-[#0A66C2] px-3.5 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#004182]"
          >
            View LinkedIn →
          </a>
        </div>

        <h3 className="mt-2.5 text-[15.5px] font-bold leading-snug">
          suvendu kumar
        </h3>
        <p
          className={`mt-0.5 text-[12px] font-medium leading-snug ${
            isDark ? "text-white/85" : "text-[#2c2a26]"
          }`}
        >
          Student at Trident Academy of Technology (TAT), Bhubaneswar
        </p>
        <p
          className={`mt-1 text-[11px] ${
            isDark ? "text-white/60" : "text-[#57534c]"
          }`}
        >
          Bhubaneshwar, Odisha, India
        </p>

        <div className="mt-2 flex items-center gap-3 text-[11px] font-semibold text-[#0A66C2]">
          <span>84 connections</span>
          <span className={isDark ? "text-white/35" : "text-[#a09a8f]"}>·</span>
          <span>89 followers</span>
        </div>

        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-[11px] ${
            isDark
              ? "border-white/10 bg-white/[0.04]"
              : "border-[#dfdacf] bg-white"
          }`}
        >
          <p className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-white/50" : "text-[#6b665d]"}`}>
            Featured
          </p>
          <p className="mt-0.5 font-semibold">
            Suvendu Kumar | AI/ML Portfolio
          </p>
        </div>
      </div>
    </div>
  );
}

interface XProfileMeta {
  live: boolean;
  user: {
    name: string;
    screenName: string;
    description: string;
    location: string;
    joinedLabel: string;
    following: number;
    followers: number;
    tweets: number;
    avatarUrl: string | null;
    isDefaultAvatar: boolean;
    bannerUrl: string | null;
  };
  recentPost: {
    text: string;
    date: string;
    url: string;
  };
}

function XHoverProfileCard({
  isDark,
  href,
  meta,
}: {
  isDark: boolean;
  href: string;
  meta: XProfileMeta | null;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = meta?.user.name || "subh";
  const handle = meta?.user.screenName || "subh792465";
  const bio =
    meta?.user.description ||
    "AI/ML student | Building AI projects: SATARK, Orbit, Allcited | Python • ML • Agents | Learning in public";
  const location = meta?.user.location || "india";
  const joinedLabel = meta?.user.joinedLabel || "Joined January 2026";
  const following = meta?.user.following ?? 57;
  const followers = meta?.user.followers ?? 0;
  const tweets = meta?.user.tweets ?? 38;
  const avatarUrl =
    !imgFailed ? meta?.user.avatarUrl || `/api/x-profile?handle=${encodeURIComponent(handle)}` : null;
  const bannerUrl = meta?.user.bannerUrl || null;
  const recentPost = meta?.recentPost ?? {
    text: "Guys, can someone tell me how to market the product you made?",
    date: "Dec 8, 2026",
    url: "https://x.com/subh792465/status/2130286791530033192",
  };

  return (
    <div
      className={`w-[318px] overflow-hidden rounded-2xl border shadow-[0_24px_60px_-15px_rgba(0,0,0,0.35)] backdrop-blur-2xl ${
        isDark
          ? "border-white/15 bg-[#0d1016]/[0.98] text-white"
          : "border-[#d8d3c8] bg-[#FAF8F4]/[0.98] text-[#141311]"
      }`}
    >
      {/* Live X Banner (or Authentic Dark Slate Default Header) */}
      <div
        className="h-12 bg-[#333639] bg-cover bg-center"
        style={bannerUrl ? { backgroundImage: `url(${bannerUrl})` } : undefined}
      />

      <div className="px-4 pb-4">
        <div className="-mt-6 flex items-end justify-between gap-2">
          {avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={avatarUrl}
              alt={`${name} on X`}
              onError={() => setImgFailed(true)}
              className={`size-14 rounded-full border-[3px] object-cover ${
                isDark ? "border-[#0d1016]" : "border-[#FAF8F4]"
              }`}
            />
          ) : (
            <XDefaultAvatar isDark={isDark} />
          )}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition ${
              isDark
                ? "bg-white text-black hover:bg-white/85"
                : "bg-[#18181b] text-white hover:bg-black"
            }`}
          >
            Open on 𝕏 →
          </a>
        </div>

        <div className="mt-2">
          <p className="text-[15px] font-bold leading-tight">{name}</p>
          <p
            className={`text-[12px] ${
              isDark ? "text-white/55" : "text-[#57534c]"
            }`}
          >
            @{handle}
          </p>
        </div>

        <p
          className={`mt-2.5 text-[12px] leading-relaxed ${
            isDark ? "text-white/90" : "text-[#1f1e1b]"
          }`}
        >
          {bio}
        </p>

        <div
          className={`mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] ${
            isDark ? "text-white/60" : "text-[#57534c]"
          }`}
        >
          <span>📍 {location}</span>
          <span>·</span>
          <span>{joinedLabel}</span>
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[11.5px]">
          <span>
            <strong className="font-bold">{following}</strong>{" "}
            <span className={isDark ? "text-white/60" : "text-[#57534c]"}>Following</span>
          </span>
          <span>
            <strong className="font-bold">{followers}</strong>{" "}
            <span className={isDark ? "text-white/60" : "text-[#57534c]"}>Followers</span>
          </span>
          <span>
            <strong className="font-bold">{tweets}</strong>{" "}
            <span className={isDark ? "text-white/60" : "text-[#57534c]"}>Posts</span>
          </span>
        </div>

        <a
          href={recentPost.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-3 block rounded-xl border px-3 py-2 text-[11px] leading-snug transition-colors ${
            isDark
              ? "border-white/10 bg-white/[0.04] text-white/85 hover:border-white/25"
              : "border-[#dfdacf] bg-white text-[#2c2a26] hover:border-[#b8b1a3]"
          }`}
        >
          <span className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider ${
                isDark ? "text-white/50" : "text-[#6b665d]"
              }`}
            >
              Recent Post
            </span>
            <span
              className={`font-mono text-[9.5px] ${
                isDark ? "text-white/40" : "text-[#7a746a]"
              }`}
            >
              {recentPost.date}
            </span>
          </span>
          <p className="mt-0.5 line-clamp-2">
            &ldquo;{recentPost.text}&rdquo;
          </p>
        </a>
      </div>
    </div>
  );
}

/* ============================================================================
   LEFT RAIL SOCIAL DOCK SECTION
   ============================================================================ */

export function StudioSocialRail({
  isLightRail,
  isDarkChrome,
  contactCopied,
  onCopyContact,
}: {
  isLightRail: boolean;
  isDarkChrome: boolean;
  contactCopied: boolean;
  onCopyContact: () => void;
}) {
  const [activeSocial, setActiveSocial] = useState<{
    kind: SocialKind;
    href: string;
    bottomPx: number;
  } | null>(null);
  const [ghDays, setGhDays] = useState<DayCell[] | null>(null);
  const [ghTotal, setGhTotal] = useState<number>(0);
  const [xMeta, setXMeta] = useState<XProfileMeta | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    const loadXMeta = () => {
      fetch("/api/x-profile?handle=subh792465&meta=1", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: (XProfileMeta & { ok?: boolean }) | null) => {
          if (alive && d?.ok) setXMeta(d);
        })
        .catch(() => {});
    };
    loadXMeta();
    window.addEventListener("shuv-public-thinking-updated", loadXMeta);
    return () => {
      alive = false;
      window.removeEventListener("shuv-public-thinking-updated", loadXMeta);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const year = new Date().getFullYear();
    fetch(`/api/github?y=${year}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("api"))))
      .then((d) => {
        if (!alive) return;
        const list: DayCell[] = Array.isArray(d.contributions) ? d.contributions : [];
        if (!list.length) throw new Error("empty");
        const tot = Number(
          d.total?.[String(year)] ??
            d.total?.["lastYear"] ??
            list.reduce((acc, cur) => acc + (cur.count || 0), 0)
        );
        setGhDays(list);
        setGhTotal(tot);
      })
      .catch(() => {
        if (!alive) return;
        const fbDays: DayCell[] = Array.isArray(fallbackContributions.contributions)
          ? fallbackContributions.contributions
          : [];
        const fbTot = Number(
          (fallbackContributions.total as Record<string, number>)?.[String(year)] ??
            (fallbackContributions.total as Record<string, number>)?.["lastYear"] ??
            fbDays.reduce((acc, cur) => acc + (cur.count || 0), 0)
        );
        setGhDays(fbDays);
        setGhTotal(fbTot);
      });
    return () => {
      alive = false;
    };
  }, []);

  const openCard = (kind: SocialKind, href: string, el: HTMLElement) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const rect = el.getBoundingClientRect();
    const bottomPx = Math.max(12, Math.round(window.innerHeight - rect.bottom));
    setActiveSocial({ kind, href, bottomPx });
  };

  const scheduleClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setActiveSocial(null);
    }, 150);
  };

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      {socials.slice(0, 3).map((s) => {
        const lower = s.label.toLowerCase();
        const kind: SocialKind = lower.includes("github")
          ? "github"
          : lower.includes("linkedin")
            ? "linkedin"
            : "x";

        const isHovered = activeSocial?.kind === kind;

        const hoverBrandClass =
          kind === "linkedin"
            ? isLightRail
              ? "hover:bg-[#0A66C2]/10 hover:text-[#0A66C2]"
              : "hover:bg-[#0A66C2]/25 hover:text-[#70b5f9]"
            : kind === "github"
              ? isLightRail
                ? "hover:bg-[#2da44e]/10 hover:text-[#1a7f37]"
                : "hover:bg-[#3fb950]/20 hover:text-[#3fb950]"
              : isLightRail
                ? "hover:bg-black/[0.08] hover:text-black"
                : "hover:bg-white/15 hover:text-white";

        return (
          <a
            key={s.label}
            href={s.href}
            target={s.href.startsWith("http") ? "_blank" : undefined}
            rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
            aria-label={s.label}
            onMouseEnter={(e) => openCard(kind, s.href, e.currentTarget)}
            onFocus={(e) => openCard(kind, s.href, e.currentTarget)}
            onMouseLeave={scheduleClose}
            onBlur={scheduleClose}
            className={`group grid size-8 place-items-center rounded-[9px] transition-all duration-150 ${hoverBrandClass} ${
              isHovered ? "scale-105" : ""
            } ${
              isLightRail
                ? "text-[#2b2926]"
                : "text-white/75"
            }`}
          >
            {kind === "github" ? (
              <BespokeGitHubIcon />
            ) : kind === "linkedin" ? (
              <BespokeLinkedInIcon />
            ) : (
              <BespokeXIcon />
            )}
          </a>
        );
      })}

      {/* Email / Contact Copy Icon (Kept simple copy action + bespoke seal envelope icon) */}
      <button
        type="button"
        onClick={onCopyContact}
        aria-label={contactCopied ? "Copied X link!" : "Copy X contact link"}
        title={contactCopied ? "Copied contact link!" : "Copy X contact link"}
        className={`grid size-8 place-items-center rounded-[9px] transition-colors ${
          isLightRail
            ? "text-[#2b2926] hover:bg-black/[0.06] hover:text-black"
            : "text-white/75 hover:bg-white/15 hover:text-white"
        }`}
      >
        {contactCopied ? (
          <svg
            viewBox="0 0 24 24"
            className="size-[18px] text-emerald-600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            aria-hidden="true"
          >
            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <BespokeEmailIcon />
        )}
      </button>

      {/* Interactive Rich Hover Card (anchored beside left dock, stays open while inspecting) */}
      {activeSocial ? (
        <div
          role="dialog"
          aria-label={`${activeSocial.kind} profile preview`}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          style={{ bottom: `${activeSocial.bottomPx}px` }}
          className="fixed left-[56px] z-[85] hidden md:block"
        >
          {activeSocial.kind === "github" ? (
            <GithubHoverCalendarCard
              isDark={isDarkChrome}
              href={activeSocial.href}
              days={ghDays}
              total={ghTotal}
            />
          ) : activeSocial.kind === "linkedin" ? (
            <LinkedInHoverProfileCard
              isDark={isDarkChrome}
              href={activeSocial.href}
            />
          ) : (
            <XHoverProfileCard
              isDark={isDarkChrome}
              href={activeSocial.href}
              meta={xMeta}
            />
          )}
        </div>
      ) : null}
    </>
  );
}
