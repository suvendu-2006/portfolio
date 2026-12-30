"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ShapeOfMindsView } from "./shape-of-minds-view";
import { MsPaintView } from "./ms-paint-view";
import {
  AgentBuildersView,
  DesktopWallpapersView,
  QuotesWallView,
  ShaderPaperLabView,
  TypefaceSpecimenView,
} from "./explorations-views";
import { EverythingElseWorkspaceView } from "./everything-else-views";
import { NetflixSeriesView } from "./netflix-series-view";
import {
  ImaginationEngineeringView,
  ShapeOfMindsDataDocView,
  ShapeOfMindsDesignDocView,
  ShapeOfMindsHighlightsView,
} from "./shape-of-minds-docs";
import {
  LEFT_RAIL_HUBS,
  PG_ESSAYS,
  PODCAST_EPISODES,
  STUDY_SHELVES,
  WRITING_ESSAYS,
  findSubItemById,
} from "@/data/studio-spaces";
import {
  AI_FUNDAMENTALS_REPORTS,
  ALL_STUDY_REPORTS,
  COMPANIES_EMPIRES_REPORTS,
  CURIOSITIES_REPORTS,
  HISTORY_CIVILIZATION_REPORTS,
  MIND_HEART_REPORTS,
  PHILOSOPHY_REPORTS,
  THEORIES_I_LIVE_BY_REPORTS,
  type PhilosopherEntry,
  type StudyArticleReport,
  findStudyReportByTopic,
} from "@/data/study-reports";
import {
  PUBLIC_THINKING_POSTS,
  type PublicThinkingPost,
} from "@/data/public-thinking";
import {
  PublicThinkingAdminPanel,
  buildXShareIntentUrl,
  copyTextQuietly,
  openLinkedInShareFallback,
  type AdminAuthStatus,
} from "@/components/public-thinking-admin";
import {
  CURATED_MUSEUM_PAINTINGS,
  type CuratedArtwork,
} from "@/data/curated-paintings";
import {
  AttentionVisualizerTool,
  RcbCopiumMeterTool,
  ReadingStackTool,
  ScentCatalogTool,
  XCardPreviewTool,
} from "@/components/studio-tools";
import {
  ColorContrastStudioTool,
  LlmTokenCostLabTool,
  MarkdownThreadFormatterTool,
} from "@/components/studio-new-tools";
import { pushStudioQueryParam, setStudioSpace } from "@/lib/scene-studio";

const STUDY_COLLECTION_BY_SHELF: Record<
  string,
  { id: string; reports: ReadonlyArray<StudyArticleReport> }
> = {
  "The Mind & the Heart": { id: "mind-heart", reports: MIND_HEART_REPORTS },
  "Theories I Live By": { id: "theories-live-by", reports: THEORIES_I_LIVE_BY_REPORTS },
  "Companies & Empires": { id: "companies-empires", reports: COMPANIES_EMPIRES_REPORTS },
  "History & Civilization": {
    id: "history-civilization",
    reports: HISTORY_CIVILIZATION_REPORTS,
  },
  Philosophy: {
    id: "philosophy",
    reports: PHILOSOPHY_REPORTS,
  },
  "AI Fundamentals": {
    id: "ai-fundamentals",
    reports: AI_FUNDAMENTALS_REPORTS,
  },
  Curiosities: {
    id: "curiosities",
    reports: CURIOSITIES_REPORTS,
  },
};

const STUDY_INTRO_GROUPS: ReadonlyArray<{
  shelfId: string;
  label: string;
  reports: ReadonlyArray<StudyArticleReport>;
}> = [
  {
    shelfId: "mind-heart",
    label: `The Mind & the Heart · ${MIND_HEART_REPORTS.length} Illustrated Flash Reports`,
    reports: MIND_HEART_REPORTS,
  },
  {
    shelfId: "theories-live-by",
    label: `Theories I Live By · ${THEORIES_I_LIVE_BY_REPORTS.length} Illustrated Flash Reports`,
    reports: THEORIES_I_LIVE_BY_REPORTS,
  },
  {
    shelfId: "companies-empires",
    label: `Companies & Empires · ${COMPANIES_EMPIRES_REPORTS.length} Illustrated Flash Reports`,
    reports: COMPANIES_EMPIRES_REPORTS,
  },
  {
    shelfId: "history-civilization",
    label: `History & Civilization · ${HISTORY_CIVILIZATION_REPORTS.length} Illustrated Flash Reports`,
    reports: HISTORY_CIVILIZATION_REPORTS,
  },
  {
    shelfId: "philosophy",
    label: `Philosophy · ${PHILOSOPHY_REPORTS.length} Illustrated Gallery`,
    reports: PHILOSOPHY_REPORTS,
  },
  {
    shelfId: "ai-fundamentals",
    label: `AI Fundamentals · ${AI_FUNDAMENTALS_REPORTS.length} Illustrated Flash Reports`,
    reports: AI_FUNDAMENTALS_REPORTS,
  },
  {
    shelfId: "curiosities",
    label: `Curiosities · ${CURIOSITIES_REPORTS.length} Illustrated Flash Reports`,
    reports: CURIOSITIES_REPORTS,
  },
];

const STUDY_TOPIC_STORAGE_KEY = "shuv_study_topic_v1";

/** Shared editorial deceleration curve — calm, weighted, zero cheap bounce */
const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

function StudyWorkspaceView() {
  const reduced = useReducedMotion();
  const [activeShelfId, setActiveShelfId] = useState(STUDY_SHELVES[0].id);
  const [activeTopic, setActiveTopic] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const t = new URLSearchParams(window.location.search).get("studyTopic");
    if (t && findStudyReportByTopic(t)) return t;
    try {
      const saved = window.localStorage.getItem(STUDY_TOPIC_STORAGE_KEY);
      if (saved && findStudyReportByTopic(saved)) return saved;
    } catch {
      /* ignore */
    }
    return null;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [philosopherLightboxIdx, setPhilosopherLightboxIdx] = useState<number | null>(null);
  const [navDir, setNavDir] = useState<-1 | 0 | 1>(0);
  const [lightboxDir, setLightboxDir] = useState<-1 | 1>(1);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const activeShelf =
    STUDY_SHELVES.find((s) => s.id === activeShelfId) ?? STUDY_SHELVES[0];
  const report = findStudyReportByTopic(activeTopic);
  const reportCollection = report
    ? (STUDY_COLLECTION_BY_SHELF[report.shelf]?.reports ?? MIND_HEART_REPORTS)
    : MIND_HEART_REPORTS;
  const globalIdx = report
    ? ALL_STUDY_REPORTS.findIndex((r) => r.topic === report.topic)
    : -1;
  const prevReport =
    globalIdx > 0
      ? ALL_STUDY_REPORTS[globalIdx - 1]
      : ALL_STUDY_REPORTS[ALL_STUDY_REPORTS.length - 1];
  const nextReport =
    globalIdx >= 0 && globalIdx < ALL_STUDY_REPORTS.length - 1
      ? ALL_STUDY_REPORTS[globalIdx + 1]
      : ALL_STUDY_REPORTS[0];

  const philosopherEntries = useMemo<ReadonlyArray<PhilosopherEntry>>(() => {
    if (!report) return [];
    for (const block of report.blocks) {
      if (block.kind === "philosophers") return block.entries;
    }
    return [];
  }, [report]);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("studyTopic");
    let targetTopic = fromUrl;
    if (!targetTopic) {
      try {
        targetTopic = window.localStorage.getItem(STUDY_TOPIC_STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }
    if (targetTopic) {
      const matched = findStudyReportByTopic(targetTopic);
      if (matched) {
        const shelfMeta = STUDY_COLLECTION_BY_SHELF[matched.shelf];
        if (shelfMeta) setActiveShelfId(shelfMeta.id);
        setActiveTopic(matched.topic);
        pushStudioQueryParam("studyTopic", matched.topic, { replace: true });
      }
    }

    const syncTopicFromUrl = () => {
      const t = new URLSearchParams(window.location.search).get("studyTopic");
      if (!t) {
        setActiveTopic(null);
        setLightboxOpen(false);
        setPhilosopherLightboxIdx(null);
        return;
      }
      const matched = findStudyReportByTopic(t);
      if (matched) {
        const shelfMeta = STUDY_COLLECTION_BY_SHELF[matched.shelf];
        if (shelfMeta) setActiveShelfId(shelfMeta.id);
        setActiveTopic(matched.topic);
      }
    };

    window.addEventListener("shuv-studio-popstate", syncTopicFromUrl);
    return () => {
      window.removeEventListener("shuv-studio-popstate", syncTopicFromUrl);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (activeTopic) {
        window.localStorage.setItem(STUDY_TOPIC_STORAGE_KEY, activeTopic);
      } else {
        window.localStorage.removeItem(STUDY_TOPIC_STORAGE_KEY);
      }
    } catch {
      /* ignore */
    }
  }, [activeTopic]);

  const copySectionLink = useCallback((topic: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", "studio");
    url.searchParams.set("space", "study");
    url.searchParams.set("studyTopic", topic);
    const shareUrl = url.toString();
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }, []);

  const selectStudyReport = useCallback(
    (target: StudyArticleReport, keepLightbox = false, wheelStep: -1 | 0 | 1 = 0) => {
      const shelfMeta = STUDY_COLLECTION_BY_SHELF[target.shelf];
      if (shelfMeta) setActiveShelfId(shelfMeta.id);
      if (wheelStep !== 0) {
        setNavDir(wheelStep);
        setLightboxDir(wheelStep);
        setWheelDeg((d) => d + wheelStep * 60);
      } else {
        const nextIdx = ALL_STUDY_REPORTS.findIndex((r) => r.topic === target.topic);
        const dir: -1 | 0 | 1 =
          globalIdx >= 0 && nextIdx >= 0 && nextIdx !== globalIdx
            ? nextIdx > globalIdx
              ? 1
              : -1
            : 0;
        setNavDir(dir);
      }
      setActiveTopic(target.topic);
      pushStudioQueryParam("studyTopic", target.topic);
      setLightboxOpen(keepLightbox);
      setPhilosopherLightboxIdx(null);
    },
    [globalIdx],
  );

  // GPU-only scroll reading hairline (zero React re-renders during scroll)
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!bar) return;
    if (!activeTopic) {
      bar.style.transform = "scaleX(0)";
      return;
    }
    let raf = 0;
    const sync = () => {
      raf = 0;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activeTopic]);

  useEffect(() => {
    if (philosopherLightboxIdx !== null && philosopherEntries.length > 0) {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setPhilosopherLightboxIdx(null);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          setLightboxDir(-1);
          setPhilosopherLightboxIdx((idx) =>
            idx === null
              ? 0
              : (idx - 1 + philosopherEntries.length) % philosopherEntries.length,
          );
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setLightboxDir(1);
          setPhilosopherLightboxIdx((idx) =>
            idx === null ? 0 : (idx + 1) % philosopherEntries.length,
          );
        }
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }

    if (!lightboxOpen || !report) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft" && prevReport) {
        e.preventDefault();
        selectStudyReport(prevReport, true, -1);
      } else if (e.key === "ArrowRight" && nextReport) {
        e.preventDefault();
        selectStudyReport(nextReport, true, 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    lightboxOpen,
    philosopherLightboxIdx,
    philosopherEntries.length,
    report,
    prevReport,
    nextReport,
    selectStudyReport,
  ]);

  const enterY = reduced ? 0 : navDir === 0 ? 12 : navDir * 16;
  const exitY = reduced ? 0 : navDir === 0 ? -8 : -navDir * 10;

  return (
    <div className="relative flex min-h-screen w-full flex-col md:flex-row">
      {/* GPU-composited reading progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] md:left-[306px]"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-current/30 will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Mobile Compact Topic Switcher Bar (< md) */}
      <div className="border-b border-current/[0.08] px-4 py-3 md:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-current/15 bg-current/[0.03] px-3 py-2 text-left text-[13px] transition-colors active:scale-[0.99]"
        >
          <span className="truncate font-medium">
            {activeTopic ?? "Introduction: Study of the World"}
          </span>
          <span className="ml-2 shrink-0 font-mono text-[11px] opacity-60">
            {mobileMenuOpen ? "Close ×" : "Topics ▾"}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <m.div
              key="study-mobile-drawer"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
              transition={{ duration: 0.2, ease: STUDIO_EASE }}
              className="mt-2 max-h-[55vh] origin-top space-y-3 overflow-y-auto rounded-xl border border-current/10 bg-current/[0.02] p-3"
            >
              <button
                type="button"
                onClick={() => {
                  setNavDir(-1);
                  setActiveTopic(null);
                  pushStudioQueryParam("studyTopic", null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                  activeTopic === null
                    ? "bg-current/[0.07] font-medium"
                    : "opacity-75 hover:bg-current/[0.04]"
                }`}
              >
                Study of the World
              </button>
              {STUDY_SHELVES.map((shelf) => (
                <div key={shelf.id} className="pt-2.5">
                  <p className="px-2.5 pb-1.5 text-[11.5px] opacity-70">
                    <span className="study-curve-subheading">{shelf.title}</span>
                  </p>
                  <div className="space-y-0.5">
                    {shelf.topics.map((topic) => {
                      const selected = activeTopic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => {
                            setNavDir(1);
                            setActiveShelfId(shelf.id);
                            setActiveTopic(topic);
                            pushStudioQueryParam("studyTopic", topic);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full rounded-md px-2.5 py-1 text-left text-[13.5px] leading-snug transition-colors ${
                            selected
                              ? "bg-current/[0.07] font-medium opacity-100"
                              : "opacity-90 hover:bg-current/[0.04] hover:opacity-100"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Left Sub-Navigation Sidebar (flush full-height next to 48px dock) */}
      <aside
        aria-label="Study of the World topics"
        className="hidden md:sticky md:top-0 md:block md:h-screen md:w-[258px] md:shrink-0 md:overflow-y-auto md:border-r md:border-current/[0.07] md:bg-current/[0.015] md:px-3 md:py-4"
      >
        <button
          type="button"
          onClick={() => {
            setNavDir(-1);
            setActiveTopic(null);
            pushStudioQueryParam("studyTopic", null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={`relative w-full rounded-[6px] px-2.5 py-1.5 text-left text-[14px] leading-snug transition-[transform,opacity,background-color] duration-200 ${
            activeTopic === null
              ? "bg-current/[0.06] font-medium opacity-100"
              : "opacity-90 hover:translate-x-[2px] hover:bg-current/[0.04] hover:opacity-100"
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 left-0.5 top-1.5 w-[2px] origin-center rounded-full bg-current/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: activeTopic === null ? "scaleY(1)" : "scaleY(0)" }}
          />
          Study of the World
        </button>

        <div className="mt-4 space-y-5 pb-10">
          {STUDY_SHELVES.map((shelf) => (
            <div key={shelf.id} className="pt-1">
              <p className="px-2.5 pb-2 text-[11.5px] font-medium leading-tight opacity-70">
                <span className="study-curve-subheading">{shelf.title}</span>
              </p>
              <ul className="space-y-0.5">
                {shelf.topics.map((topic) => {
                  const selected = activeTopic === topic;
                  return (
                    <li key={topic}>
                      <button
                        type="button"
                        onClick={() => {
                          const targetReport = findStudyReportByTopic(topic);
                          if (targetReport) {
                            selectStudyReport(targetReport);
                          } else {
                            setNavDir(1);
                            setActiveShelfId(shelf.id);
                            setActiveTopic(topic);
                            pushStudioQueryParam("studyTopic", topic);
                          }
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`relative w-full rounded-[6px] px-2.5 py-1 text-left text-[13.5px] leading-[1.45] transition-[transform,opacity,background-color] duration-200 ${
                          selected
                            ? "bg-current/[0.07] font-semibold opacity-100"
                            : "opacity-85 hover:translate-x-[2px] hover:bg-current/[0.04] hover:opacity-100"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 left-0.5 top-1.5 w-[2px] origin-center rounded-full bg-current/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{ transform: selected ? "scaleY(1)" : "scaleY(0)" }}
                        />
                        {topic}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* Right Reading Canvas */}
      <div className="min-w-0 flex-1 px-4 pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] pt-7 sm:px-10 md:px-14 md:py-10">
        <div className={`mx-auto w-full ${report ? "max-w-[700px]" : "max-w-[560px]"}`}>
          <AnimatePresence mode="wait" initial={false}>
            {activeTopic === null ? (
              <m.div
                key="study-intro"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: STUDIO_EASE }}
              >
                <h1 className="text-[1.9rem] font-medium leading-[1.28] tracking-tight sm:text-[2.1rem]">
                  Introduction: Study of the World
                </h1>
                <p className="mt-5 text-[15px] leading-[1.78] opacity-95">
                  I make short flash reports on concepts I find useful to know to
                  navigate life. Some are things I wish I had learned earlier in
                  life. Others are just the 80/20 of an idea I wanted to understand
                  quickly. I add one whenever curiosity sends me somewhere new.
                </p>

                {/* Choreographed shelf index cards */}
                <div className="mt-10 space-y-8 border-t border-current/10 pt-7">
                  {STUDY_INTRO_GROUPS.map((group, gIdx) => (
                    <m.div
                      key={group.shelfId}
                      initial={reduced ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.34,
                        delay: reduced ? 0 : Math.min(gIdx * 0.045, 0.24),
                        ease: STUDIO_EASE,
                      }}
                    >
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] opacity-60">
                        {group.label}
                      </p>
                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {group.reports.map((item) => (
                          <button
                            key={item.topic}
                            type="button"
                            onClick={() => {
                              selectStudyReport(item);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="group flex items-center gap-3 rounded-lg border border-current/[0.08] bg-current/[0.015] p-2 text-left transition-all duration-200 hover:-translate-y-[1px] hover:border-current/25 hover:bg-current/[0.04] active:translate-y-0 active:scale-[0.99]"
                          >
                            <span className="h-9 w-14 shrink-0 overflow-hidden rounded-[4px] border border-current/10">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.image}
                                alt={item.topic}
                                width={56}
                                height={32}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-mono text-[10px] opacity-65">
                                {item.number}
                              </span>
                              <span className="block truncate text-[13.5px] font-medium leading-snug opacity-95 group-hover:underline">
                                {item.topic}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </m.div>
                  ))}
                </div>
              </m.div>
            ) : report ? (
              <m.div
                key={`study-report-${report.topic}`}
                initial={{ opacity: 0, y: enterY }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: exitY }}
                transition={{ duration: 0.3, ease: STUDIO_EASE }}
                className="space-y-6"
              >
              <header className="space-y-2 pb-1">
                <div className="group/title relative flex items-start justify-between gap-4">
                  {/* Hover-revealed Share Link + Tooltip on the Heading */}
                  <div className="relative flex min-w-0 items-center">
                    <div className="group/copy absolute -left-8 top-1/2 hidden -translate-y-1/2 opacity-0 transition-opacity duration-150 group-hover/title:opacity-100 focus-within:opacity-100 md:block">
                      <button
                        type="button"
                        onClick={() => copySectionLink(report.topic)}
                        aria-label={`Copy link to ${report.topic}`}
                        className="grid size-7 place-items-center rounded-md text-current/45 transition-colors hover:bg-current/[0.06] hover:text-current/85"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="size-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                      </button>
                      <span
                        role="status"
                        className="pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1c1c1e] px-2.5 py-1 text-[11.5px] font-medium text-white shadow-lg group-hover/copy:block group-focus-within/copy:block"
                      >
                        {copiedLink ? "Copied link!" : "Copy link to this section"}
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-[#1c1c1e]"
                        />
                      </span>
                    </div>

                    <h1 className="text-[1.8rem] font-medium leading-[1.2] tracking-tight sm:text-[2.05rem]">
                      {report.topic}
                    </h1>

                    {/* Compact mobile share-link button */}
                    <button
                      type="button"
                      onClick={() => copySectionLink(report.topic)}
                      aria-label={`Copy link to ${report.topic}`}
                      title={copiedLink ? "Copied!" : "Copy link to this section"}
                      className="ml-2 grid size-7 shrink-0 place-items-center rounded-md text-current/45 transition-colors hover:bg-current/[0.06] hover:text-current/85 md:hidden"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                    </button>
                  </div>

                  {/* Kinetic Rotating Wheel Toggle Control (Backward / Wheel / Forward) */}
                  <div
                    role="group"
                    aria-label="Chapter wheel navigation"
                    className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-current/[0.12] bg-current/[0.025] px-1.5 py-1 shadow-xs"
                  >
                    <m.button
                      type="button"
                      data-wheel-nav="prev"
                      whileTap={reduced ? undefined : { scale: 0.88 }}
                      onClick={() => {
                        selectStudyReport(prevReport, false, -1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title={`Previous: ${prevReport.topic}`}
                      aria-label={`Previous section (${prevReport.topic})`}
                      className="grid size-6 place-items-center rounded-full text-current/60 transition-colors hover:bg-current/[0.08] hover:text-current"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4.5 9.5 8 6l3.5 3.5" />
                      </svg>
                    </m.button>

                    <m.button
                      type="button"
                      data-wheel-dial="true"
                      data-wheel-angle={wheelDeg}
                      whileTap={reduced ? undefined : { scale: 0.9 }}
                      onClick={() => {
                        selectStudyReport(nextReport, false, 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title={`Roll forward to ${nextReport.topic}`}
                      aria-label="Rotate chapter wheel forward"
                      className="grid size-6 place-items-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `rotate(${wheelDeg}deg)` }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-[19px] text-current/75"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <circle cx="12" cy="12" r="9.25" />
                        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
                        <line x1="12" y1="2.75" x2="12" y2="9.8" />
                        <line x1="12" y1="14.2" x2="12" y2="21.25" />
                        <line x1="4" y1="7.4" x2="10.1" y2="10.9" />
                        <line x1="13.9" y1="13.1" x2="20" y2="16.6" />
                        <line x1="20" y1="7.4" x2="13.9" y2="10.9" />
                        <line x1="10.1" y1="13.1" x2="4" y2="16.6" />
                      </svg>
                    </m.button>

                    <m.button
                      type="button"
                      data-wheel-nav="next"
                      whileTap={reduced ? undefined : { scale: 0.88 }}
                      onClick={() => {
                        selectStudyReport(nextReport, false, 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title={`Next: ${nextReport.topic}`}
                      aria-label={`Next section (${nextReport.topic})`}
                      className="grid size-6 place-items-center rounded-full text-current/60 transition-colors hover:bg-current/[0.08] hover:text-current"
                    >
                      <svg
                        viewBox="0 0 16 16"
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.65"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M4.5 6.5 8 10l3.5-3.5" />
                      </svg>
                    </m.button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] opacity-45">
                  <span>{report.createdAgo ?? "Created recently"}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em]">
                    {report.shelf} ·{" "}
                    {String(report.number)} /{" "}
                    {String(reportCollection.length).padStart(2, "0")}
                  </span>
                </div>

                {report.tagline && (
                  <p className="border-l-2 border-current/25 pl-3.5 pt-1 text-[15px] italic leading-relaxed opacity-85">
                    {report.tagline}
                  </p>
                )}
              </header>

              {/* Clickable Compact Explanatory Plate — gentle scale settle on enter */}
              {report.showHeroPlate !== false && (
                <m.figure
                  initial={reduced ? false : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.36, delay: reduced ? 0 : 0.05, ease: STUDIO_EASE }}
                  className="space-y-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Inspect full plate: ${report.topic}`}
                    className="group relative inline-block max-w-full cursor-zoom-in overflow-hidden rounded-xl border border-current/[0.12] bg-[#141416]/[0.03] shadow-sm transition-[border-radius,box-shadow] duration-300 ease-out hover:rounded-[18px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.image}
                      alt={`${report.topic} — ${report.imageStyleLabel}`}
                      className="block max-h-[210px] w-auto max-w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] sm:max-h-[245px]"
                    />
                  </button>
                  <figcaption className="flex flex-col gap-0.5 text-[11.5px] leading-snug opacity-60 sm:flex-row sm:items-baseline sm:gap-3">
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em]">
                      {report.imageStyleLabel}
                    </span>
                    <span className="hidden opacity-40 sm:inline">·</span>
                    <span className="italic">{report.imageCaption}</span>
                  </figcaption>
                </m.figure>
              )}

              {/* Varied Editorial Essay Blocks (each chapter has its own voice & rhythm) */}
              <m.div
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, delay: reduced ? 0 : 0.08, ease: STUDIO_EASE }}
                className="space-y-4"
              >
                {report.blocks.map((block, idx) => {
                  if (block.kind === "lead") {
                    return (
                      <p
                        key={idx}
                        className="text-[16px] leading-[1.68] opacity-95 sm:text-[16.5px]"
                      >
                        {block.text}
                      </p>
                    );
                  }
                  if (block.kind === "prose") {
                    return (
                      <p
                        key={idx}
                        className="text-[15px] leading-[1.72] opacity-95"
                      >
                        {block.text}
                      </p>
                    );
                  }
                  if (block.kind === "quote") {
                    return (
                      <blockquote
                        key={idx}
                        className="my-6 border-y border-current/10 py-4 text-center text-[17px] italic leading-relaxed opacity-95"
                      >
                        “{block.text}”
                      </blockquote>
                    );
                  }
                  if (block.kind === "split") {
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-6 border-t border-current/10 pt-5 sm:grid-cols-2"
                      >
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-65">
                            {block.left.label}
                          </p>
                          <p className="mt-2 text-[14.5px] leading-[1.78] opacity-95">
                            {block.left.body}
                          </p>
                        </div>
                        <div className="sm:border-l sm:border-current/10 sm:pl-6">
                          <p className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-65">
                            {block.right.label}
                          </p>
                          <p className="mt-2 text-[14.5px] leading-[1.78] opacity-95">
                            {block.right.body}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  if (block.kind === "rows") {
                    return (
                      <dl
                        key={idx}
                        className="divide-y divide-current/[0.08] border-y border-current/[0.08]"
                      >
                        {block.items.map((item) => (
                          <div
                            key={item.label}
                            className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6"
                          >
                            <dt className="w-full shrink-0 text-[14.5px] font-medium opacity-100 sm:w-48">
                              {item.label}
                            </dt>
                            <dd className="text-[14.5px] leading-relaxed opacity-90">
                              {item.text}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    );
                  }
                  if (block.kind === "sequence") {
                    return (
                      <div
                        key={idx}
                        className="border-t border-current/10 pt-5"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-[14.5px] font-medium opacity-95">
                          {block.steps.map((step, sIdx) => (
                            <span key={step} className="inline-flex items-center gap-2">
                              {sIdx > 0 && (
                                <span aria-hidden="true" className="opacity-55">
                                  →
                                </span>
                              )}
                              <span>{step}</span>
                            </span>
                          ))}
                        </div>
                        {block.caption && (
                          <p className="mt-2 text-[14px] italic opacity-80">
                            {block.caption}
                          </p>
                        )}
                      </div>
                    );
                  }
                  if (block.kind === "philosophers") {
                    return (
                      <div key={idx} className="space-y-7 pt-1">
                        {block.entries.map((p, pIdx) => (
                          <div
                            key={p.name}
                            className="flex items-start gap-4 sm:gap-5"
                          >
                            <button
                              type="button"
                              onClick={() => setPhilosopherLightboxIdx(pIdx)}
                              aria-label={`Inspect portrait of ${p.name}`}
                              className="mt-0.5 shrink-0 cursor-zoom-in overflow-hidden rounded-[8px] border border-current/[0.12] bg-current/[0.04] shadow-xs transition-[border-radius,box-shadow] duration-300 ease-out hover:rounded-[18px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={p.image}
                                alt={`${p.name} (${p.years})`}
                                loading={pIdx < 5 ? "eager" : "lazy"}
                                decoding="async"
                                className="h-[88px] w-[70px] object-cover object-top sm:h-[104px] sm:w-[82px]"
                              />
                            </button>

                            <p className="min-w-0 flex-1 text-[15.5px] leading-[1.78] opacity-95">
                              {p.name} ({p.years}) — {p.bio}
                            </p>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  if (block.kind === "metric") {
                    return (
                      <div
                        key={idx}
                        className="flex flex-col gap-1 border-t border-current/10 pt-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <span className="font-mono text-[17.5px] font-semibold tracking-tight opacity-100">
                          {block.value}
                        </span>
                        <span className="text-[14px] italic opacity-80 sm:text-right">
                          {block.caption}
                        </span>
                      </div>
                    );
                  }
                  if (block.kind === "figure") {
                    return (
                      <figure key={idx} className="space-y-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          aria-label={`Inspect full plate: ${report.heading ?? report.topic}`}
                          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-current/[0.1] bg-white shadow-xs transition-[border-radius,box-shadow] duration-300 ease-out hover:rounded-[20px] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={block.image}
                            alt={block.alt}
                            className="block h-auto w-full object-cover"
                          />
                        </button>
                        {block.caption && (
                          <figcaption className="text-[12.5px] italic leading-relaxed opacity-65">
                            {block.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  }
                  return (
                    <p
                      key={idx}
                      className="border-t border-current/[0.08] pt-4 text-[14.5px] italic leading-relaxed opacity-85"
                    >
                      {block.text}
                    </p>
                  );
                })}
              </m.div>

              {/* Smooth Chapter Navigation (Prev / All / Next) */}
              <nav
                aria-label="Study report chapter navigation"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-5 text-[12.5px]"
              >
                {prevReport ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectStudyReport(prevReport, false, -1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-3 py-1.5 text-left transition-colors hover:border-current/35 hover:bg-current/[0.04]"
                  >
                    <span aria-hidden="true" className="opacity-60">←</span>
                    <span className="truncate font-medium group-hover:underline">
                      {prevReport.topic}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNavDir(-1);
                      setActiveTopic(null);
                      pushStudioQueryParam("studyTopic", null);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-3 py-1.5 opacity-70 transition-colors hover:opacity-100"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Introduction</span>
                  </button>
                )}

                {nextReport && (
                  <button
                    type="button"
                    onClick={() => {
                      selectStudyReport(nextReport, false, 1);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group ml-auto inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-3 py-1.5 text-right transition-colors hover:border-current/35 hover:bg-current/[0.04]"
                  >
                    <span className="truncate font-medium group-hover:underline">
                      {nextReport.topic}
                    </span>
                    <span aria-hidden="true" className="opacity-60">→</span>
                  </button>
                )}
              </nav>
            </m.div>
          ) : (
            <m.div
              key={`study-placeholder-${activeTopic}`}
              initial={{ opacity: 0, y: enterY }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: exitY }}
              transition={{ duration: 0.28, ease: STUDIO_EASE }}
              className="space-y-5"
            >
              <div>
                <p className="text-[12px] font-medium opacity-60">
                  {activeShelf.title}
                </p>
                <h1 className="mt-2 text-[1.85rem] font-medium leading-[1.22] tracking-tight sm:text-[2.05rem]">
                  {activeTopic}
                </h1>
              </div>

              <div className="space-y-4 border-t border-current/10 pt-5 text-[15px] leading-[1.78] opacity-90">
                <p>
                  Flash report note for <strong>{activeTopic}</strong> — send me
                  your personal takeaways, examples, or favorite references
                  whenever you want to populate this chapter.
                </p>
              </div>
            </m.div>
          )}
          </AnimatePresence>
        </div>
      </div>

      {/* Persistent Plate Lightbox Portal — backdrop stays rock-steady while plates cross-slide */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && report && (
              <m.div
                key="study-plate-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={`${report.topic} — ${report.imageStyleLabel}`}
                data-study-lightbox="open"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: STUDIO_EASE }}
                onClick={() => setLightboxOpen(false)}
                className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/95 px-10 py-6 backdrop-blur-md sm:px-16"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(false);
                  }}
                  aria-label="Close plate lightbox"
                  className="fixed right-4 top-4 z-20 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  ×
                </button>

                {prevReport && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectStudyReport(prevReport, true, -1);
                    }}
                    aria-label={`Previous plate: ${prevReport.topic}`}
                    className="fixed left-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:left-6"
                  >
                    ‹
                  </button>
                )}

                {nextReport && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectStudyReport(nextReport, true, 1);
                    }}
                    aria-label={`Next plate: ${nextReport.topic}`}
                    className="fixed right-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:right-6"
                  >
                    ›
                  </button>
                )}

                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={report.topic}
                    initial={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: lightboxDir * 24, scale: 0.97 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: -lightboxDir * 18, scale: 0.98 }
                    }
                    transition={{ duration: 0.24, ease: STUDIO_EASE }}
                    onClick={(e) => e.stopPropagation()}
                    className="flex max-h-full max-w-full flex-col items-center text-center"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.image}
                      alt={`${report.topic} — ${report.imageStyleLabel}`}
                      className="max-h-[70vh] max-w-[84vw] rounded-[4px] object-contain shadow-[0_28px_90px_rgba(0,0,0,0.88)]"
                    />

                    <p
                      style={{ fontVariantNumeric: "oldstyle-nums" }}
                      className="mt-3 font-journal text-[11.5px] font-normal tracking-[0.02em] text-white/50 sm:text-[12px]"
                    >
                      {report.shelf} · {report.imageStyleLabel}
                    </p>

                    <h2 className="mt-2 font-journal text-[16.5px] font-normal leading-snug tracking-[0.005em] text-white sm:text-[17.5px]">
                      {report.heading ?? report.topic}
                    </h2>

                    <p className="mt-1 max-w-xl font-journal text-[13px] font-normal italic text-white/65 sm:text-[13.5px]">
                      {report.imageCaption}
                    </p>
                  </m.div>
                </AnimatePresence>
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {/* Persistent Philosopher Portrait Lightbox Portal */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {philosopherLightboxIdx !== null &&
              philosopherEntries[philosopherLightboxIdx] && (
                <m.div
                  key="study-philosopher-lightbox"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${philosopherEntries[philosopherLightboxIdx].name} (${philosopherEntries[philosopherLightboxIdx].years})`}
                  data-study-lightbox="open"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: STUDIO_EASE }}
                  onClick={() => setPhilosopherLightboxIdx(null)}
                  className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/95 px-10 py-6 backdrop-blur-md sm:px-16"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhilosopherLightboxIdx(null);
                    }}
                    aria-label="Close portrait lightbox"
                    className="fixed right-4 top-4 z-20 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                  >
                    ×
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxDir(-1);
                      setPhilosopherLightboxIdx((idx) =>
                        idx === null
                          ? 0
                          : (idx - 1 + philosopherEntries.length) %
                            philosopherEntries.length,
                      );
                    }}
                    aria-label="Previous philosopher portrait"
                    className="fixed left-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:left-6"
                  >
                    ‹
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxDir(1);
                      setPhilosopherLightboxIdx((idx) =>
                        idx === null
                          ? 0
                          : (idx + 1) % philosopherEntries.length,
                      );
                    }}
                    aria-label="Next philosopher portrait"
                    className="fixed right-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:right-6"
                  >
                    ›
                  </button>

                  <AnimatePresence mode="wait" initial={false}>
                    <m.div
                      key={philosopherEntries[philosopherLightboxIdx].name}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: lightboxDir * 24, scale: 0.97 }
                      }
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: -lightboxDir * 18, scale: 0.98 }
                      }
                      transition={{ duration: 0.24, ease: STUDIO_EASE }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex max-h-full max-w-full flex-col items-center text-center"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={philosopherEntries[philosopherLightboxIdx].image}
                        alt={philosopherEntries[philosopherLightboxIdx].name}
                        className="max-h-[68vh] max-w-[82vw] rounded-[4px] object-contain shadow-[0_28px_90px_rgba(0,0,0,0.88)]"
                      />
                      <p
                        style={{ fontVariantNumeric: "oldstyle-nums" }}
                        className="mt-3 font-journal text-[11.5px] font-normal tracking-[0.02em] text-white/50 sm:text-[12px]"
                      >
                        {philosopherEntries[philosopherLightboxIdx].portraitLabel}
                      </p>
                      <h2 className="mt-2 font-journal text-[17px] font-normal text-white sm:text-[18px]">
                        {philosopherEntries[philosopherLightboxIdx].name} (
                        {philosopherEntries[philosopherLightboxIdx].years})
                      </h2>
                      <p className="mt-1.5 max-w-xl font-journal text-[13.5px] font-normal italic leading-relaxed text-white/70">
                        {philosopherEntries[philosopherLightboxIdx].bio}
                      </p>
                    </m.div>
                  </AnimatePresence>
                </m.div>
              )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

function WritingWorkspaceView() {
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(() => {
    if (typeof window === "undefined") return WRITING_ESSAYS[0].id;
    const essayParam = new URLSearchParams(window.location.search).get("essay");
    if (essayParam && WRITING_ESSAYS.some((e) => e.id === essayParam)) {
      return essayParam;
    }
    return WRITING_ESSAYS[0].id;
  });
  const [turnDir, setTurnDir] = useState<-1 | 1>(1);
  const [wavePulse, setWavePulse] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEssayId, setCopiedEssayId] = useState<string | null>(null);

  useEffect(() => {
    const syncEssayFromUrl = () => {
      const essayParam = new URLSearchParams(window.location.search).get("essay");
      if (essayParam && WRITING_ESSAYS.some((e) => e.id === essayParam)) {
        setSelectedId(essayParam);
      } else {
        setSelectedId(WRITING_ESSAYS[0].id);
      }
    };
    window.addEventListener("shuv-studio-popstate", syncEssayFromUrl);
    return () => {
      window.removeEventListener("shuv-studio-popstate", syncEssayFromUrl);
    };
  }, []);

  const currentIdx = Math.max(
    0,
    WRITING_ESSAYS.findIndex((e) => e.id === selectedId),
  );
  const current = WRITING_ESSAYS[currentIdx] ?? WRITING_ESSAYS[0];
  const prevEssay =
    currentIdx > 0 ? WRITING_ESSAYS[currentIdx - 1] : null;
  const nextEssay =
    currentIdx < WRITING_ESSAYS.length - 1
      ? WRITING_ESSAYS[currentIdx + 1]
      : null;

  const selectEssay = useCallback(
    (targetId: string) => {
      if (targetId === selectedId) return;
      const nextIdx = WRITING_ESSAYS.findIndex((e) => e.id === targetId);
      setTurnDir(nextIdx >= currentIdx ? 1 : -1);
      setWavePulse((p) => p + 1);
      setSelectedId(targetId);
      pushStudioQueryParam("essay", targetId);
      setMobileMenuOpen(false);
    },
    [selectedId, currentIdx],
  );

  const copyEssayLink = useCallback((essayId: string) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("mode", "studio");
    url.searchParams.set("space", "writing");
    url.searchParams.set("essay", essayId);
    url.hash = "";
    const shareUrl = url.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}`,
    );
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedEssayId(essayId);
    window.setTimeout(() => {
      setCopiedEssayId((prev) => (prev === essayId ? null : prev));
    }, 1800);
  }, []);

  const themeVars = {
    "--writing-bg-light": current.bgLight,
    "--writing-bg-dark": current.bgDark,
    "--writing-curve-light": current.curveLight,
    "--writing-curve-dark": current.curveDark,
  } as React.CSSProperties;

  const folioEase = [0.19, 1, 0.22, 1] as const;

  return (
    <div
      style={themeVars}
      data-writing-topic={current.id}
      data-writing-curve={current.curveLight}
      className="writing-workspace-surface flex min-h-screen w-full flex-col md:flex-row"
    >
      {/* Mobile Top Bar with Compact Back-to-Journal on Left + Animated Essay Switcher */}
      <div className="px-4 pb-2 pt-3 md:hidden">
        <div className="flex items-center justify-between gap-2 pb-2.5">
          <button
            type="button"
            onClick={() => setStudioSpace("home")}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] opacity-65 transition-opacity hover:opacity-100"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Journal</span>
          </button>
          <span className="font-mono text-[10.5px] tracking-[0.14em] opacity-45">
            {String(currentIdx + 1).padStart(2, "0")} /{" "}
            {String(WRITING_ESSAYS.length).padStart(2, "0")}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-current/15 bg-current/[0.02] px-3 py-2 text-left text-[13.5px] transition-colors active:scale-[0.99]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full transition-colors duration-500"
              style={{ backgroundColor: "var(--writing-curve-light)" }}
            />
            <span className="truncate font-medium">{current.title}</span>
          </span>
          <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-mono text-[11px] opacity-60">
            <span>{mobileMenuOpen ? "Close" : "Essays"}</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]"
              style={{ transform: mobileMenuOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            >
              ▾
            </span>
          </span>
        </button>

        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <m.div
              key="writing-mobile-menu"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
              transition={{ duration: 0.22, ease: folioEase }}
              className="mt-2 origin-top space-y-0.5 rounded-xl border border-current/10 bg-current/[0.02] p-2"
            >
              {WRITING_ESSAYS.map((essay) => {
                const active = essay.id === current.id;
                return (
                  <button
                    key={essay.id}
                    type="button"
                    onClick={() => {
                      selectEssay(essay.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13.5px] transition-colors ${
                      active
                        ? "bg-current/[0.07] font-medium opacity-100"
                        : "opacity-55 hover:bg-current/[0.04] hover:opacity-90"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full transition-transform duration-300"
                      style={{
                        backgroundColor: essay.curveLight,
                        transform: active ? "scale(1)" : "scale(0)",
                      }}
                    />
                    <span className="truncate">{essay.title}</span>
                  </button>
                );
              })}
            </m.div>
          )}
        </AnimatePresence>

        <m.div
          key={`writing-wave-h-${wavePulse}`}
          aria-hidden="true"
          initial={reduced ? false : { opacity: 0.35, scaleX: 0.96 }}
          animate={{ opacity: 0.58, scaleX: 1 }}
          transition={{ duration: 0.55, ease: folioEase }}
          className="writing-curvy-horizontal mt-3 origin-left"
        />
      </div>

      {/* Desktop Left Sidebar — pigment dot blooms beside active essay (distinct from Study's bar) */}
      <aside
        aria-label="Writing essays navigation"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-[264px] md:shrink-0 md:flex-col md:px-5 md:py-5"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setStudioSpace("home")}
            className="inline-flex w-fit items-center gap-1.5 rounded-md px-1.5 py-1 text-[12.5px] opacity-55 transition-all hover:bg-current/[0.04] hover:opacity-95"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Journal</span>
          </button>

          {/* Rolling Folio Number Counter */}
          <div
            aria-label={`Essay ${currentIdx + 1} of ${WRITING_ESSAYS.length}`}
            className="flex items-center gap-1 overflow-hidden font-mono text-[10.5px] tracking-[0.12em] opacity-45"
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.span
                key={currentIdx}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: turnDir * 9 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -turnDir * 9 }}
                transition={{ duration: 0.24, ease: folioEase }}
                className="inline-block"
              >
                {String(currentIdx + 1).padStart(2, "0")}
              </m.span>
            </AnimatePresence>
            <span>/</span>
            <span>{String(WRITING_ESSAYS.length).padStart(2, "0")}</span>
          </div>
        </div>

        <nav
          aria-label="Essay titles"
          className="my-auto flex flex-col space-y-2.5 py-8 pl-1"
        >
          {WRITING_ESSAYS.map((essay) => {
            const active = essay.id === current.id;
            return (
              <button
                key={essay.id}
                type="button"
                onClick={() => {
                  selectEssay(essay.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="group relative flex w-full items-center text-left text-[13.5px] leading-snug focus-visible:outline-none"
              >
                {/* Blooming pigment dot in the essay's signature curve hue */}
                <span
                  aria-hidden="true"
                  className="mr-2 size-[6px] shrink-0 rounded-full transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)]"
                  style={{
                    backgroundColor: essay.curveLight,
                    opacity: active ? 0.95 : 0,
                    transform: active ? "scale(1)" : "scale(0.25)",
                  }}
                />
                <span
                  className={`transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${
                    active
                      ? "translate-x-[2px] font-medium opacity-100"
                      : "-translate-x-2 opacity-42 group-hover:translate-x-0 group-hover:opacity-82"
                  }`}
                >
                  {essay.title}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Continuous Color-Shifting Vertical Curvy Divider with gentle breathing settle on switch */}
      <m.div
        key={`writing-wave-v-${wavePulse}`}
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0.3, scaleY: 0.985 }}
        animate={{ opacity: 0.58, scaleY: 1 }}
        transition={{ duration: 0.65, ease: folioEase }}
        className="writing-curvy-vertical hidden shrink-0 origin-center self-stretch md:block"
      />

      {/* Spacious Centered Essay Reading Canvas — Horizontal Folio Turn + Paper Unfold */}
      <div className="flex min-w-0 flex-1 justify-center px-5 pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] pt-6 sm:px-12 md:px-16 md:py-20">
        <AnimatePresence mode="wait" initial={false}>
          <m.article
            key={current.id}
            aria-label={current.title}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, x: turnDir * 22, scale: 0.992 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, x: -turnDir * 16, scale: 0.995 }
            }
            transition={{ duration: 0.32, ease: folioEase }}
            className="w-full max-w-[540px] space-y-7 pt-2 md:pt-8"
          >
            {/* Letterpress Curtain Title Reveal + Hover-revealed Share Link */}
            <header className="space-y-2">
              <div className="group/title relative flex min-w-0 items-center">
                <div
                  className={`group/copy absolute -left-8 top-1/2 hidden w-8 -translate-y-1/2 pr-1 transition-opacity duration-150 focus-within:opacity-100 md:flex md:items-center ${
                    copiedEssayId === current.id
                      ? "opacity-100"
                      : "opacity-0 group-hover/title:opacity-100"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => copyEssayLink(current.id)}
                    aria-label={`Copy link to ${current.title}`}
                    className="grid size-7 place-items-center rounded-md text-current/45 transition-colors hover:bg-current/[0.06] hover:text-current/85"
                  >
                    {copiedEssayId === current.id ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        className="size-3.5"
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
                        viewBox="0 0 24 24"
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                    )}
                  </button>
                  <span
                    role="status"
                    className={`pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1c1c1e] px-2.5 py-1 text-[11.5px] font-medium text-white shadow-lg ${
                      copiedEssayId === current.id
                        ? "block"
                        : "hidden group-hover/copy:block group-focus-within/copy:block"
                    }`}
                  >
                    {copiedEssayId === current.id
                      ? "Copied link!"
                      : "Copy link to this article"}
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-[#1c1c1e]"
                    />
                  </span>
                </div>

                <m.h1
                  initial={
                    reduced
                      ? false
                      : {
                          opacity: 0,
                          clipPath: "inset(0 100% 0 0)",
                        }
                  }
                  animate={
                    reduced
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          clipPath: "inset(0 0% 0 0)",
                        }
                  }
                  transition={{ duration: 0.55, ease: folioEase }}
                  className="min-w-0 text-[1.75rem] font-normal leading-tight tracking-tight sm:text-[1.95rem]"
                >
                  {current.title}
                </m.h1>

                {/* Compact mobile share-link button */}
                <button
                  type="button"
                  onClick={() => copyEssayLink(current.id)}
                  aria-label={`Copy link to ${current.title}`}
                  title={
                    copiedEssayId === current.id
                      ? "Copied link!"
                      : "Copy link to this article"
                  }
                  className="ml-2 grid size-7 shrink-0 place-items-center rounded-md text-current/45 transition-colors hover:bg-current/[0.06] hover:text-current/85 md:hidden"
                >
                  {copiedEssayId === current.id ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-3.5"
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
                      viewBox="0 0 24 24"
                      className="size-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  )}
                </button>
              </div>
              <m.p
                initial={reduced ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 0.45, x: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: folioEase }}
                className="text-[11.5px] uppercase tracking-[0.14em]"
              >
                {current.styleTag}
              </m.p>
            </header>

            <div className="space-y-6 text-[15.5px] leading-[1.78] opacity-90">
              {current.blocks.map((block, idx) => {
                const blockAnim = reduced
                  ? {}
                  : {
                      initial: { opacity: 0, x: turnDir * 10 },
                      animate: { opacity: 1, x: 0 },
                      transition: {
                        duration: 0.38,
                        delay: Math.min(0.06 + idx * 0.035, 0.28),
                        ease: folioEase,
                      },
                    };

                if (block.type === "lead") {
                  return (
                    <m.p
                      key={idx}
                      {...blockAnim}
                      className="text-[17px] leading-[1.68] tracking-[-0.005em] opacity-100"
                    >
                      {block.text}
                    </m.p>
                  );
                }
                if (block.type === "quote") {
                  return (
                    <m.blockquote
                      key={idx}
                      {...blockAnim}
                      className="border-l border-current/25 py-0.5 pl-4 text-[15.5px] italic leading-[1.72] opacity-85"
                    >
                      {block.text}
                      {block.attribution && (
                        <footer className="mt-1.5 text-[12px] not-italic opacity-60">
                          — {block.attribution}
                        </footer>
                      )}
                    </m.blockquote>
                  );
                }
                if (block.type === "contrast") {
                  return (
                    <m.div
                      key={idx}
                      {...blockAnim}
                      className="grid gap-4 rounded-xl border border-current/[0.12] bg-current/[0.025] p-4 sm:grid-cols-2 sm:gap-5 sm:p-5"
                    >
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-55">
                          {block.leftLabel}
                        </div>
                        <p className="text-[14px] leading-[1.68] opacity-90">
                          {block.leftText}
                        </p>
                      </div>
                      <div className="space-y-1.5 sm:border-l sm:border-current/10 sm:pl-5">
                        <div className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-55">
                          {block.rightLabel}
                        </div>
                        <p className="text-[14px] leading-[1.68] opacity-90">
                          {block.rightText}
                        </p>
                      </div>
                    </m.div>
                  );
                }
                if (block.type === "metric") {
                  return (
                    <m.div
                      key={idx}
                      {...blockAnim}
                      className="grid grid-cols-1 gap-3 border-y border-current/[0.12] py-4 sm:grid-cols-3 sm:gap-4"
                    >
                      {block.items.map((item) => (
                        <div key={item.label} className="space-y-0.5">
                          <div className="font-mono text-[20px] font-medium tracking-tight opacity-100">
                            {item.value}
                          </div>
                          <div className="text-[12px] leading-snug opacity-60">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </m.div>
                  );
                }
                if (block.type === "steps") {
                  return (
                    <m.ol
                      key={idx}
                      {...blockAnim}
                      className="space-y-3.5 border-l border-current/15 pl-4"
                    >
                      {block.items.map((item) => (
                        <li key={item.step} className="space-y-0.5">
                          <div className="text-[14px] font-medium opacity-95">
                            {item.step}
                          </div>
                          <p className="text-[14.5px] leading-[1.68] opacity-80">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </m.ol>
                  );
                }
                if (block.type === "aphorisms") {
                  return (
                    <m.div key={idx} {...blockAnim} className="space-y-5 py-1">
                      {block.items.map((item) => (
                        <div key={item.numeral} className="flex gap-3.5">
                          <span className="w-6 shrink-0 pt-0.5 font-serif text-[13.5px] opacity-45">
                            {item.numeral}
                          </span>
                          <p className="text-[15.25px] leading-[1.76] opacity-90">
                            {item.text}
                          </p>
                        </div>
                      ))}
                    </m.div>
                  );
                }
                if (block.type === "pairs") {
                  return (
                    <m.div
                      key={idx}
                      {...blockAnim}
                      className="divide-y divide-current/10 rounded-xl border border-current/[0.12] bg-current/[0.02]"
                    >
                      {block.rows.map((row) => (
                        <div key={row.label} className="space-y-2 p-4">
                          <div className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-50">
                            {row.label}
                          </div>
                          <div className="space-y-1 text-[14px] leading-[1.6]">
                            <p className="opacity-55 line-through decoration-current/35">
                              {row.before}
                            </p>
                            <p className="opacity-95">{row.after}</p>
                          </div>
                        </div>
                      ))}
                    </m.div>
                  );
                }
                return (
                  <m.p key={idx} {...blockAnim}>
                    {block.text}
                  </m.p>
                );
              })}
            </div>

            <m.footer
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.22, ease: folioEase }}
              className="mt-10 border-t border-current/[0.12] pt-5"
            >
              <div className="text-[10.5px] font-medium uppercase tracking-[0.14em] opacity-45">
                Reference &amp; Further Reading
              </div>
              <a
                href={current.reference.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2 inline-flex items-baseline gap-1.5 text-[14px] font-medium leading-snug opacity-90 underline decoration-current/25 underline-offset-4 transition-opacity hover:opacity-100 hover:decoration-current/70"
              >
                <span>{current.reference.title}</span>
                <span
                  aria-hidden="true"
                  className="text-[12px] opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
              <div className="mt-1 text-[12.5px] leading-snug opacity-65">
                {current.reference.author} · {current.reference.venue}
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed opacity-55">
                {current.reference.note}
              </p>

              {/* Quiet Folio Turn Navigation (Prev / Next Essay) */}
              <div className="mt-8 flex items-center justify-between gap-4 border-t border-current/[0.08] pt-5 text-[13px]">
                {prevEssay ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectEssay(prevEssay.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group inline-flex min-w-0 items-center gap-2 opacity-60 transition-all hover:-translate-x-0.5 hover:opacity-100"
                  >
                    <span aria-hidden="true">←</span>
                    <span className="truncate">{prevEssay.title}</span>
                  </button>
                ) : (
                  <span />
                )}

                {nextEssay && (
                  <button
                    type="button"
                    onClick={() => {
                      selectEssay(nextEssay.id);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group ml-auto inline-flex min-w-0 items-center gap-2 opacity-60 transition-all hover:translate-x-0.5 hover:opacity-100"
                  >
                    <span className="truncate text-right">{nextEssay.title}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            </m.footer>
          </m.article>
        </AnimatePresence>
      </div>
    </div>
  );
}

const DISPATCH_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.78,
};

function PublicThinkingCard({
  post,
  index,
  isAdmin,
  reduced,
  onInspectImage,
  onPushToLinkedIn,
  onPushToX,
  onDeletePost,
}: {
  post: PublicThinkingPost;
  index: number;
  isAdmin: boolean;
  reduced: boolean | null;
  onInspectImage: (src: string, post: PublicThinkingPost) => void;
  onPushToLinkedIn: (post: PublicThinkingPost) => Promise<void>;
  onPushToX: (post: PublicThinkingPost) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const hasMedia = post.images.length > 0;
  const isLong = post.text.length > 340;
  const displayText =
    isLong && !expanded ? `${post.text.slice(0, 320).trimEnd()}…` : post.text;
  const visibleImages = post.images.slice(0, 4);
  const aboveFold = index < 4;

  return (
    <m.article
      initial={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, y: 16, scale: 0.988 }
      }
      animate={aboveFold ? { opacity: 1, y: 0, scale: 1 } : undefined}
      whileInView={aboveFold ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={aboveFold ? undefined : { once: true, amount: "some" }}
      exit={
        reduced
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.965, y: -8, transition: { duration: 0.18 } }
      }
      transition={
        reduced
          ? { duration: 0.18 }
          : {
              ...DISPATCH_SPRING,
              delay: aboveFold ? index * 0.045 : 0,
            }
      }
      className={`group relative border-b border-current/[0.09] py-5 transition-colors duration-200 sm:py-6 ${
        hasMedia ? "grid grid-cols-1 items-start gap-5 sm:grid-cols-[minmax(0,1fr)_210px]" : ""
      }`}
    >
      {/* Text Column */}
      <div className="flex min-w-0 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <AnimatePresence mode="wait" initial={false}>
              <m.p
                key={expanded ? "full" : "snippet"}
                initial={reduced ? { opacity: 0 } : { opacity: 0.4, y: 3 }}
                animate={{ opacity: 0.9, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -2 }}
                transition={{ duration: 0.16, ease: STUDIO_EASE }}
                className="whitespace-pre-line break-words text-[14.5px] leading-[1.68] sm:text-[15px]"
              >
                {displayText}
              </m.p>
            </AnimatePresence>
            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="font-mono text-[10.5px] uppercase tracking-[0.12em] opacity-55 transition-opacity hover:opacity-100"
              >
                {expanded ? "Show less" : "Read full post"}
              </button>
            )}
            {post.linkPreview && (
              <a
                href={post.linkPreview.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full items-center gap-1 text-[12px] underline decoration-current/25 underline-offset-4 opacity-70 transition-opacity hover:opacity-100"
              >
                <span className="truncate">{post.linkPreview.title}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            )}
          </div>

          <m.a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open original post by ${post.authorName}`}
            title="View original post"
            whileTap={reduced ? undefined : { scale: 0.88 }}
            className="grid size-7 shrink-0 place-items-center rounded-full text-[13px] opacity-40 transition-all duration-200 hover:bg-current/[0.06] hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            ↗
          </m.a>
        </div>

        {/* Quiet Metadata Footer + Borderless Admin Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-45">
            <span className="normal-case tracking-normal">{post.authorName}</span>
            <span aria-hidden="true">·</span>
            <span>{post.date}</span>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.09em] opacity-65">
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  try {
                    await onPushToLinkedIn(post);
                  } finally {
                    setActionBusy(false);
                  }
                }}
                className="underline decoration-current/25 underline-offset-4 transition-opacity hover:opacity-100 disabled:opacity-40"
              >
                {actionBusy ? "Sending…" : "Post to LinkedIn"}
              </button>
              <span aria-hidden="true" className="opacity-35">·</span>
              <a
                href={buildXShareIntentUrl(post.text, post.linkPreview?.href)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const cleanLink = post.linkPreview?.href?.trim();
                  copyTextQuietly(
                    cleanLink ? `${post.text.trim()}\n\n${cleanLink}` : post.text.trim(),
                  );
                  onPushToX(post);
                }}
                className="underline decoration-current/25 underline-offset-4 transition-opacity hover:opacity-100"
              >
                Share on X ↗
              </a>
              <span aria-hidden="true" className="opacity-35">·</span>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  setActionBusy(true);
                  try {
                    await onDeletePost(post.id);
                  } finally {
                    setActionBusy(false);
                  }
                }}
                className="text-red-500/80 underline decoration-red-500/30 underline-offset-4 transition-colors hover:text-red-500 disabled:opacity-40"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Soft Rounded Borderless Media Mosaic */}
      {hasMedia && (
        <div
          className={`overflow-hidden rounded-[10px] ${
            visibleImages.length === 1
              ? "aspect-[16/10] sm:aspect-[4/3]"
              : visibleImages.length === 2
                ? "grid grid-cols-2 gap-1 aspect-[16/10] sm:aspect-[4/3]"
                : "grid grid-cols-2 grid-rows-2 gap-1 aspect-[16/10] sm:aspect-[4/3]"
          }`}
        >
          {visibleImages.map((src, idx) => {
            const extraCount = post.images.length - 4;
            const showOverflowBadge = idx === 3 && extraCount > 0;
            return (
              <m.button
                key={`${src}-${idx}`}
                type="button"
                whileTap={reduced ? undefined : { scale: 0.97 }}
                onClick={() => onInspectImage(src, post)}
                aria-label={
                  showOverflowBadge
                    ? `View ${extraCount} more attachments (${post.images.length} total)`
                    : `Inspect attachment ${idx + 1}`
                }
                className="relative block size-full min-h-[92px] cursor-zoom-in overflow-hidden bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${post.authorName} attachment ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.045]"
                />
                {showOverflowBadge && (
                  <span className="absolute inset-0 grid place-items-center bg-black/55 font-mono text-[15px] font-semibold tracking-tight text-white backdrop-blur-[1px]">
                    +{extraCount}
                  </span>
                )}
              </m.button>
            );
          })}
        </div>
      )}
    </m.article>
  );
}

const DEFAULT_ADMIN_STATUS: AdminAuthStatus = {
  authenticated: false,
  configured: false,
  linkedin: {
    oauthConfigured: false,
    connected: false,
    name: null,
    expiresAt: null,
  },
  x: {
    oauthConfigured: false,
    connected: false,
    username: null,
    name: null,
    expiresAt: null,
  },
};

function PublicThinkingView() {
  const reduced = useReducedMotion();
  const [posts, setPosts] = useState<PublicThinkingPost[]>([...PUBLIC_THINKING_POSTS]);
  const [adminStatus, setAdminStatus] = useState<AdminAuthStatus>(DEFAULT_ADMIN_STATUS);
  const [adminOpen, setAdminOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("admin") === "1";
  });
  const [toast, setToast] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ index: number; post: PublicThinkingPost } | null>(
    null,
  );

  const refreshAdminStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/public-thinking/auth", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as Partial<AdminAuthStatus> & { ok?: boolean };
      if (data.ok) {
        setAdminStatus({
          authenticated: Boolean(data.authenticated),
          configured: Boolean(data.configured),
          linkedin: data.linkedin ?? DEFAULT_ADMIN_STATUS.linkedin,
          x: data.x ?? DEFAULT_ADMIN_STATUS.x,
        });
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [postsRes, authRes] = await Promise.all([
          fetch("/api/public-thinking/posts", { cache: "no-store" }),
          fetch("/api/public-thinking/auth", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (postsRes.ok) {
          const pData = (await postsRes.json()) as {
            ok?: boolean;
            posts?: PublicThinkingPost[];
          };
          if (pData.ok && Array.isArray(pData.posts)) {
            setPosts(pData.posts);
          }
        }
        if (authRes.ok) {
          const aData = (await authRes.json()) as Partial<AdminAuthStatus> & { ok?: boolean };
          if (aData.ok) {
            setAdminStatus({
              authenticated: Boolean(aData.authenticated),
              configured: Boolean(aData.configured),
              linkedin: aData.linkedin ?? DEFAULT_ADMIN_STATUS.linkedin,
              x: aData.x ?? DEFAULT_ADMIN_STATUS.x,
            });
          }
        }
      } catch {
        /* keep baked archive */
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
      } else if (e.key === "ArrowRight" && lightbox.post.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index: (prev.index + 1) % prev.post.images.length,
              }
            : null,
        );
      } else if (e.key === "ArrowLeft" && lightbox.post.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.post.images.length) %
                  prev.post.images.length,
              }
            : null,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  async function handlePushToLinkedIn(post: PublicThinkingPost) {
    setToast(null);
    const res = await fetch("/api/public-thinking/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, action: "publish-linkedin" }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      fallback?: boolean;
      posts?: PublicThinkingPost[];
      error?: string;
    };
    if (res.ok && data.ok) {
      if (Array.isArray(data.posts)) setPosts(data.posts);
      setToast("Posted to LinkedIn.");
      return;
    }
    if (data.fallback) {
      openLinkedInShareFallback(post.text);
      setToast("Copied post & opened LinkedIn share box.");
      return;
    }
    setToast(data.error || "Failed to send post to LinkedIn.");
  }

  async function handlePushToX(post: PublicThinkingPost) {
    setToast(
      post.images.length > 0
        ? "Opened X share composer & copied text (attach images manually in X)."
        : "Opened X with text pre-filled — press Post in X.",
    );
  }

  async function handleDeletePost(id: string) {
    setToast(null);
    const res = await fetch(
      `/api/public-thinking/posts?id=${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      posts?: PublicThinkingPost[];
      error?: string;
    };
    if (res.ok && data.ok && Array.isArray(data.posts)) {
      setPosts(data.posts);
      window.dispatchEvent(new Event("shuv-public-thinking-updated"));
      setToast("Post removed from feed.");
    } else {
      setToast(data.error || "Could not remove post.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-current/[0.1] pb-4">
        <div>
          <h1 className="text-[1.45em] font-semibold tracking-tight">
            Public thinking
          </h1>
          <p className="mt-0.5 text-[0.88em] opacity-65">
            Selected notes, ideas, and highlights — published here and shared outward.
          </p>
        </div>

        <div className="flex items-center gap-2.5 font-mono text-[11px]">
          <span className="opacity-45">
            {posts.length} {posts.length === 1 ? "entry" : "entries"}
          </span>
          <span aria-hidden="true" className="opacity-30">·</span>
          <m.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            onClick={() => setAdminOpen((v) => !v)}
            aria-expanded={adminOpen}
            className={`inline-flex items-center gap-1.5 uppercase tracking-[0.11em] transition-opacity ${
              adminStatus.authenticated
                ? "text-emerald-600 opacity-100"
                : "opacity-60 hover:opacity-100"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${
                adminStatus.authenticated ? "bg-emerald-500" : "bg-current opacity-50"
              }`}
            />
            <span>{adminStatus.authenticated ? "Pro Admin" : "Admin"}</span>
          </m.button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {adminOpen && (
          <m.div
            key="pt-admin-panel"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
            transition={DISPATCH_SPRING}
            className="origin-top"
          >
            <PublicThinkingAdminPanel
              status={adminStatus}
              onClose={() => setAdminOpen(false)}
              onAuthChanged={refreshAdminStatus}
              onPostsUpdated={(next) => {
                setPosts(next);
                window.dispatchEvent(new Event("shuv-public-thinking-updated"));
              }}
            />
          </m.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {toast && (
          <m.div
            key={`pt-toast-${toast}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
            transition={DISPATCH_SPRING}
            className="flex items-center justify-between gap-2 border-l-2 border-current/25 pl-3 font-mono text-[11px] opacity-80"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="opacity-60 hover:opacity-100"
            >
              ×
            </button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Open Editorial Feed Stream — hairline rules, zero boxy borders */}
      {posts.length === 0 ? (
        <p className="py-10 text-center text-[13.5px] opacity-55">
          No entries yet.
        </p>
      ) : (
        <div>
          <AnimatePresence initial={false}>
            {posts.map((post, idx) => (
              <PublicThinkingCard
                key={post.id}
                post={post}
                index={idx}
                isAdmin={adminStatus.authenticated}
                reduced={reduced}
                onInspectImage={(src, p) => {
                  const found = p.images.indexOf(src);
                  setLightbox({ index: found >= 0 ? found : 0, post: p });
                }}
                onPushToLinkedIn={handlePushToLinkedIn}
                onPushToX={handlePushToX}
                onDeletePost={handleDeletePost}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Full-Screen Attachment Lightbox — Polaroid print spring pop + tilt settle */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {lightbox && (
              <m.div
                key="pt-attachment-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label="Post attachment preview"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: STUDIO_EASE }}
                onClick={() => setLightbox(null)}
                className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/90 px-6 py-8 backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox(null);
                  }}
                  aria-label="Close attachment preview"
                  className="fixed right-4 top-4 z-20 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  ×
                </button>
                <m.div
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.9, rotate: -0.9 }
                  }
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.93, rotate: 0.5 }
                  }
                  transition={DISPATCH_SPRING}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-full max-w-4xl flex-col items-center text-center"
                >
                  <div className="relative flex items-center justify-center">
                    {lightbox.post.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  index:
                                    (prev.index - 1 + prev.post.images.length) %
                                    prev.post.images.length,
                                }
                              : null,
                          )
                        }
                        aria-label="Previous attachment"
                        className="mr-3 grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-base text-white/85 transition-colors hover:bg-white/25"
                      >
                        ←
                      </button>
                    )}

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={lightbox.post.images[lightbox.index] ?? lightbox.post.images[0]}
                      alt={`${lightbox.post.authorName} post attachment ${lightbox.index + 1}`}
                      className="max-h-[70vh] max-w-[82vw] rounded-lg object-contain shadow-2xl"
                    />

                    {lightbox.post.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  index: (prev.index + 1) % prev.post.images.length,
                                }
                              : null,
                          )
                        }
                        aria-label="Next attachment"
                        className="ml-3 grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-base text-white/85 transition-colors hover:bg-white/25"
                      >
                        →
                      </button>
                    )}
                  </div>

                  {lightbox.post.images.length > 1 && (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                      <span className="mr-1 font-mono text-[11px] text-white/70">
                        {lightbox.index + 1} / {lightbox.post.images.length}
                      </span>
                      {lightbox.post.images.map((thumbSrc, idx) => (
                        <button
                          key={`${thumbSrc}-${idx}`}
                          type="button"
                          onClick={() => setLightbox({ ...lightbox, index: idx })}
                          aria-label={`View attachment ${idx + 1}`}
                          className={`size-10 overflow-hidden rounded border transition-all ${
                            idx === lightbox.index
                              ? "border-white ring-2 ring-white/50"
                              : "border-white/20 opacity-55 hover:opacity-90"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumbSrc}
                            alt=""
                            className="size-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <a
                    href={lightbox.post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-white/20"
                  >
                    <span>Open original post</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}

interface JustifiedCell {
  art: CuratedArtwork;
  index: number;
  width: number;
  height: number;
}

interface JustifiedRow {
  height: number;
  items: JustifiedCell[];
}

/**
 * Balanced linear-partition justified gallery layout:
 * - Preserves every painting's exact natural aspect ratio
 * - Fills 100% of containerWidth on EVERY row (including the final row)
 * - Keeps minimal uniform gaps with zero uneven whitespace
 */
function computeJustifiedRows(
  items: ReadonlyArray<CuratedArtwork>,
  containerWidth: number,
  targetHeight: number,
  gap: number
): JustifiedRow[] {
  const n = items.length;
  if (n === 0 || containerWidth <= 0) return [];

  const aspects = items.map((a) => Math.max(0.32, a.width / Math.max(1, a.height)));
  const prefix = new Array<number>(n + 1).fill(0);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + aspects[i];

  const totalAspect = prefix[n];
  const estRows = Math.max(1, Math.round((totalAspect * targetHeight) / containerWidth));
  const rowCount = Math.min(n, estRows);

  if (rowCount <= 1) {
    const rowH = (containerWidth - gap * (n - 1)) / Math.max(0.5, totalAspect);
    return [
      {
        height: rowH,
        items: items.map((art, index) => ({
          art,
          index,
          width: rowH * aspects[index],
          height: rowH,
        })),
      },
    ];
  }

  // DP minimizing squared height error from targetHeight across all rows
  const dp: number[][] = Array.from({ length: rowCount + 1 }, () =>
    new Array<number>(n + 1).fill(Number.POSITIVE_INFINITY)
  );
  const split: number[][] = Array.from({ length: rowCount + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  dp[0][0] = 0;

  for (let r = 1; r <= rowCount; r++) {
    for (let i = r; i <= n - (rowCount - r); i++) {
      for (let j = r - 1; j < i; j++) {
        if (!Number.isFinite(dp[r - 1][j])) continue;
        const count = i - j;
        const sumA = prefix[i] - prefix[j];
        const availW = containerWidth - gap * (count - 1);
        if (availW <= 20) continue;
        const h = availW / Math.max(0.2, sumA);
        const err = (h - targetHeight) * (h - targetHeight);
        const cost = dp[r - 1][j] + err;
        if (cost < dp[r][i]) {
          dp[r][i] = cost;
          split[r][i] = j;
        }
      }
    }
  }

  const bounds: Array<[number, number]> = [];
  let cur = n;
  for (let r = rowCount; r >= 1; r--) {
    const prev = split[r][cur];
    bounds.unshift([prev, cur]);
    cur = prev;
  }

  return bounds.map(([start, end]) => {
    const count = end - start;
    const sumA = prefix[end] - prefix[start];
    const availW = containerWidth - gap * (count - 1);
    const rowH = availW / Math.max(0.2, sumA);

    // Distribute exact pixel widths so sum(widths) + gaps === containerWidth with zero gap
    let used = 0;
    const rowItems: JustifiedCell[] = [];
    for (let idx = start; idx < end; idx++) {
      const isLast = idx === end - 1;
      const exactW = isLast
        ? Math.max(1, availW - used)
        : Math.max(1, Math.round(rowH * aspects[idx]));
      used += exactW;
      rowItems.push({
        art: items[idx],
        index: idx,
        width: exactW,
        height: rowH,
      });
    }
    return { height: rowH, items: rowItems };
  });
}

/** Calm, unhurried museum exhibition curve — distinct from Study & Writing */
const GALLERY_EASE = [0.16, 1, 0.3, 1] as const;

const STUDIO_BLOB_PREFIX =
  "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/";

function getArtLightboxUrl(rawUrl: string, isMobileView: boolean): string {
  if (!rawUrl.startsWith(STUDIO_BLOB_PREFIX)) return rawUrl;
  const w = isMobileView ? 1080 : 1920;
  const q = isMobileView ? 82 : 85;
  return `/_next/image?url=${encodeURIComponent(rawUrl)}&w=${w}&q=${q}`;
}

const preloadedArtUrls = new Set<string>();
const decodedOriginalUrls = new Set<string>();

function preloadArtUrl(url: string, onDecoded?: () => void) {
  if (typeof window === "undefined" || !url) return;
  if (preloadedArtUrls.has(url)) {
    if (decodedOriginalUrls.has(url)) onDecoded?.();
    return;
  }
  preloadedArtUrls.add(url);
  const img = new window.Image();
  img.decoding = "async";
  img.src = url;
  if (typeof img.decode === "function") {
    img
      .decode()
      .then(() => {
        decodedOriginalUrls.add(url);
        onDecoded?.();
      })
      .catch(() => {
        // Fallback if decode rejects but image loaded
        if (img.complete && img.naturalWidth > 0) {
          decodedOriginalUrls.add(url);
          onDecoded?.();
        }
      });
  } else {
    img.onload = () => {
      decodedOriginalUrls.add(url);
      onDecoded?.();
    };
  }
}

function shouldFetchFullOriginal(): boolean {
  if (typeof navigator === "undefined") return true;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !conn?.saveData;
}

function ArtLightboxImage({
  art,
  fullUrl,
  onOriginalReady,
}: {
  art: CuratedArtwork;
  fullUrl: string;
  onOriginalReady?: () => void;
}) {
  const hdRef = useRef<HTMLImageElement>(null);
  const origUrl = art.full;
  const isDistinctOrig = origUrl !== fullUrl;
  const [hdLoaded, setHdLoaded] = useState(() => decodedOriginalUrls.has(fullUrl));
  const [origLoaded, setOrigLoaded] = useState(() =>
    decodedOriginalUrls.has(origUrl)
  );
  const onReadyRef = useRef(onOriginalReady);
  onReadyRef.current = onOriginalReady;

  useEffect(() => {
    const hdAlready = decodedOriginalUrls.has(fullUrl);
    const origAlready = decodedOriginalUrls.has(origUrl);
    setHdLoaded(hdAlready);
    setOrigLoaded(origAlready);
    const el = hdRef.current;
    if (!hdAlready && el && el.complete && el.naturalWidth > 0) {
      setHdLoaded(true);
    }
    if (origAlready) {
      onReadyRef.current?.();
      return;
    }
    if (!isDistinctOrig || !shouldFetchFullOriginal()) return;

    // Wait briefly so rapid swiping doesn't waste bandwidth on skipped originals,
    // then upgrade seamlessly to 100% untouched archival 4K pixels.
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const origImg = new window.Image();
      origImg.decoding = "async";
      origImg.src = origUrl;
      const markReady = () => {
        decodedOriginalUrls.add(origUrl);
        if (!cancelled) {
          setOrigLoaded(true);
          onReadyRef.current?.();
        }
      };
      if (typeof origImg.decode === "function") {
        origImg
          .decode()
          .then(markReady)
          .catch(() => {
            if (origImg.complete && origImg.naturalWidth > 0) markReady();
          });
      } else {
        origImg.onload = markReady;
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [fullUrl, origUrl, isDistinctOrig]);

  const aspectRatio = `${Math.max(1, art.width)} / ${Math.max(1, art.height)}`;

  return (
    <div
      className="relative flex max-h-[68vh] max-w-[82vw] items-center justify-center overflow-hidden rounded-[4px] bg-black/40 shadow-[0_28px_90px_rgba(0,0,0,0.88)]"
      style={{
        aspectRatio,
        width: `min(82vw, calc(68vh * ${art.width} / ${Math.max(1, art.height)}))`,
      }}
    >
      {/* Tier 1 (0ms): already-cached local thumbnail — zero black screen */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${art.thumb}?v=hd`}
        alt=""
        aria-hidden="true"
        decoding="sync"
        className={`absolute inset-0 size-full object-contain transition-opacity duration-200 ${
          hdLoaded || origLoaded ? "opacity-0" : "opacity-100"
        }`}
      />
      {/* Tier 2 (fast HD): preloaded AVIF/WebP preview (76-94% smaller) */}
      {!origLoaded && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={hdRef}
          src={fullUrl}
          alt={`${art.title} by ${art.artist}`}
          decoding="async"
          fetchPriority="high"
          onLoad={() => setHdLoaded(true)}
          className={`relative z-[1] size-full object-contain transition-opacity duration-200 ${
            hdLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      {/* Tier 3 (100% original archival 4K): exact untouched pixels, zero quality loss */}
      {origLoaded && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={origUrl}
          alt={`${art.title} by ${art.artist}`}
          decoding="sync"
          className="relative z-[2] size-full object-contain"
        />
      )}
    </div>
  );
}

function ArtGalleryView() {
  const reduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isNarrowViewport, setIsNarrowViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsNarrowViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isMobile = containerWidth > 0 && containerWidth < 600;
  const gap = isMobile ? 6 : 8;
  const targetHeight = isMobile ? 128 : 172;

  const rows = useMemo(
    () =>
      containerWidth > 0
        ? computeJustifiedRows(CURATED_MUSEUM_PAINTINGS, containerWidth, targetHeight, gap)
        : [],
    [containerWidth, targetHeight, gap]
  );

  const totalWorks = CURATED_MUSEUM_PAINTINGS.length;
  const activeArt = activeIdx !== null ? CURATED_MUSEUM_PAINTINGS[activeIdx] : null;
  const activeFullUrl = activeArt
    ? getArtLightboxUrl(activeArt.full, isNarrowViewport)
    : "";

  const goPrev = useCallback(() => {
    setActiveIdx((prev) =>
      prev === null ? null : (prev - 1 + totalWorks) % totalWorks
    );
  }, [totalWorks]);

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev === null ? null : (prev + 1) % totalWorks));
  }, [totalWorks]);

  // Proactively preload & decode current + adjacent fast-HD previews (0ms swipe)
  useEffect(() => {
    if (activeIdx === null || totalWorks === 0) return;
    const offsets = [0, 1, 2, -1, 3, -2];
    offsets.forEach((off) => {
      const idx = (activeIdx + off + totalWorks) % totalWorks;
      const item = CURATED_MUSEUM_PAINTINGS[idx];
      if (item) {
        preloadArtUrl(getArtLightboxUrl(item.full, isNarrowViewport));
      }
    });
  }, [activeIdx, totalWorks, isNarrowViewport]);

  // After current painting finishes upgrading to 100% original 4K, quietly warm next 1 original
  const handleOriginalReady = useCallback(() => {
    if (activeIdx === null || totalWorks === 0 || !shouldFetchFullOriginal()) return;
    const nextItem = CURATED_MUSEUM_PAINTINGS[(activeIdx + 1) % totalWorks];
    if (!nextItem) return;
    const warm = () => preloadArtUrl(nextItem.full);
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === "function") {
      win.requestIdleCallback(warm, { timeout: 600 });
    } else {
      window.setTimeout(warm, 200);
    }
  }, [activeIdx, totalWorks]);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIdx(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div className="space-y-4 overflow-x-clip">
      <h1 className="sr-only">Curated Art Gallery</h1>
      <div
        ref={containerRef}
        onMouseLeave={() => setHoveredIdx(null)}
        className="w-full overflow-x-clip"
        aria-label={`Curated museum gallery (${totalWorks} artworks)`}
      >
        {rows.length > 0 ? (
          <div className="flex flex-col" style={{ gap: `${gap}px` }}>
            {rows.map((row, rIdx) => {
              const immediate = rIdx < 2;
              return (
                <m.div
                  key={rIdx}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={immediate ? { opacity: 1, y: 0 } : undefined}
                  whileInView={immediate ? undefined : { opacity: 1, y: 0 }}
                  viewport={immediate ? undefined : { once: true, amount: "some" }}
                  transition={{
                    duration: 0.6,
                    delay: reduced ? 0 : immediate ? rIdx * 0.08 : 0,
                    ease: GALLERY_EASE,
                  }}
                  className="flex items-stretch"
                  style={{ gap: `${gap}px`, height: `${Math.round(row.height)}px` }}
                >
                  {row.items.map(({ art, index, width }) => {
                    const dimmed = hoveredIdx !== null && hoveredIdx !== index;
                    return (
                      <button
                        key={art.id}
                        type="button"
                        data-artwork-card={art.id}
                        onClick={() => setActiveIdx(index)}
                        onMouseEnter={() => {
                          setHoveredIdx(index);
                          preloadArtUrl(getArtLightboxUrl(art.full, isNarrowViewport));
                        }}
                        onFocus={() => {
                          setHoveredIdx(index);
                          preloadArtUrl(getArtLightboxUrl(art.full, isNarrowViewport));
                        }}
                        onBlur={() => setHoveredIdx(null)}
                        aria-label={`${art.title} by ${art.artist}`}
                        style={{
                          width: `${width}px`,
                          height: `${Math.round(row.height)}px`,
                          opacity: dimmed ? 0.54 : 1,
                        }}
                        className="group relative shrink-0 overflow-hidden rounded-[6px] bg-black/10 transition-[opacity,border-radius] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rounded-[20px] focus-visible:rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`${art.thumb}?v=hd`}
                          alt={`${art.title} — ${art.artist}`}
                          loading={index < 16 ? "eager" : "lazy"}
                          decoding="async"
                          className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                        />
                      </button>
                    );
                  })}
                </m.div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {CURATED_MUSEUM_PAINTINGS.map((art, index) => {
              const ratio = Math.max(0.4, art.width / Math.max(1, art.height));
              const dimmed = hoveredIdx !== null && hoveredIdx !== index;
              return (
                <button
                  key={art.id}
                  type="button"
                  data-artwork-card={art.id}
                  onClick={() => setActiveIdx(index)}
                  onMouseEnter={() => {
                    setHoveredIdx(index);
                    preloadArtUrl(getArtLightboxUrl(art.full, isNarrowViewport));
                  }}
                  onFocus={() => {
                    setHoveredIdx(index);
                    preloadArtUrl(getArtLightboxUrl(art.full, isNarrowViewport));
                  }}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`${art.title} by ${art.artist}`}
                  style={{
                    flexGrow: ratio,
                    flexBasis: `${Math.round(ratio * 168)}px`,
                    opacity: dimmed ? 0.54 : 1,
                  }}
                  className="group relative h-[168px] overflow-hidden rounded-[6px] bg-black/10 transition-[opacity,border-radius] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:rounded-[20px] focus-visible:rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${art.thumb}?v=hd`}
                    alt={`${art.title} — ${art.artist}`}
                    loading={index < 16 ? "eager" : "lazy"}
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                  />
                </button>
              );
            })}
            <div className="grow-[10]" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Full-Screen Museum Lightbox — Instant Cached Thumbnail + Optimized HD Crossfade + Swipe */}
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {activeArt && activeIdx !== null && (
              <m.div
                key="art-gallery-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={`${activeArt.title} by ${activeArt.artist}`}
                data-art-lightbox="open"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: GALLERY_EASE }}
                onClick={() => setActiveIdx(null)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/95 px-10 py-6 backdrop-blur-md sm:px-16"
              >
                {/* Quiet Plate Counter */}
                <span
                  style={{ fontVariantNumeric: "oldstyle-nums" }}
                  className="fixed left-5 top-5 z-20 font-journal text-[12px] tracking-[0.06em] text-white/45"
                >
                  {String(activeIdx + 1).padStart(2, "0")} /{" "}
                  {String(totalWorks).padStart(2, "0")}
                </span>

                {/* Close button */}
                <m.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIdx(null);
                  }}
                  aria-label="Close artwork lightbox"
                  className="fixed right-4 top-4 z-20 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  ×
                </m.button>

                {/* Previous artwork arrow */}
                <m.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous artwork"
                  className="fixed left-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:left-6"
                >
                  ‹
                </m.button>

                {/* Next artwork arrow */}
                <m.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next artwork"
                  className="fixed right-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:right-6"
                >
                  ›
                </m.button>

                {/* Artwork frame + museum caption stack — snappy non-blocking transition */}
                <m.div
                  key={activeArt.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0.35, scale: 0.99 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.18, ease: GALLERY_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex max-h-full max-w-full flex-col items-center text-center"
                >
                  <ArtLightboxImage
                    art={activeArt}
                    fullUrl={activeFullUrl}
                    onOriginalReady={handleOriginalReady}
                  />

                  <div className="flex flex-col items-center">
                    <p
                      style={{ fontVariantNumeric: "oldstyle-nums" }}
                      className="mt-3 font-journal text-[11.5px] font-normal tracking-[0.02em] text-white/50 sm:text-[12px]"
                    >
                      {activeArt.width.toLocaleString("en-US")} ×{" "}
                      {activeArt.height.toLocaleString("en-US")} px ·{" "}
                      {((activeArt.width * activeArt.height) / 1_000_000).toFixed(1)} MP
                    </p>

                    <h2 className="mt-2.5 font-journal text-[16.5px] font-normal leading-snug tracking-[0.005em] text-white sm:text-[17.5px]">
                      {activeArt.title}
                    </h2>

                    <p
                      style={{ fontVariantNumeric: "oldstyle-nums" }}
                      className="mt-0.5 font-journal text-[13px] font-normal text-white/60 sm:text-[13.5px]"
                    >
                      {activeArt.artist} · {activeArt.year}
                    </p>

                    {activeArt.source_page && (
                      <a
                        href={activeArt.source_page}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 border-b border-white/30 pb-0.5 font-journal text-[12px] font-normal text-white/75 transition-colors hover:border-white hover:text-white sm:text-[12.5px]"
                      >
                        <span>More about this piece</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

/** Crisp tape-rack easing — distinct from Study, Writing, Public Thinking & Art */
const RACK_EASE = [0.25, 1, 0.5, 1] as const;

function PodcastsSpaceView() {
  const reduced = useReducedMotion();

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-8 px-2 py-8 sm:px-4 sm:py-14 lg:flex-row lg:items-start lg:gap-12 lg:py-20">
      {/* Left Intro Column — calm anchored presence */}
      <m.div
        initial={reduced ? false : { opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, ease: RACK_EASE }}
        className="w-full shrink-0 lg:sticky lg:top-16 lg:w-[245px]"
      >
        <h1 className="text-[1.7rem] font-normal leading-tight tracking-tight">
          Podcasts
        </h1>
        <div className="mt-4 space-y-3.5 text-[15.5px] leading-[1.66] opacity-85">
          <p>I like podcasts.</p>
          <p>
            I started listening two years ago because they help me learn about
            different fields. One conversation can take me from science to
            business to technology, often through people who have spent years in
            those areas.
          </p>
          <p>
            They also show me how other people see the world. Sometimes a guest
            describes a mistake, and I realise I have been making it too.
          </p>
          <p>
            I don&apos;t remember everything I hear, but if one idea changes how I
            think or act, the episode was worth it.
          </p>
        </div>
      </m.div>

      {/* Right Episode List — vinyl sleeve / tape-deck slide-in */}
      <div className="min-w-0 flex-1 divide-y divide-current/10 overflow-hidden pb-16 md:pb-6">
        {PODCAST_EPISODES.map((ep, idx) => {
          const immediate = idx < 10;
          return (
            <m.a
              key={ep.id}
              href={ep.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${ep.title} — ${ep.show}`}
              initial={reduced ? false : { opacity: 0, x: 18 }}
              animate={immediate ? { opacity: 1, x: 0 } : undefined}
              whileInView={immediate ? undefined : { opacity: 1, x: 0 }}
              viewport={immediate ? undefined : { once: true, amount: "some" }}
              transition={{
                duration: 0.34,
                delay: reduced ? 0 : immediate ? idx * 0.028 : 0,
                ease: RACK_EASE,
              }}
              className="group flex w-full max-w-full items-center justify-between gap-3 overflow-hidden py-[7px] transition-[background-color,transform] duration-250 ease-[cubic-bezier(0.25,1,0.5,1)] hover:translate-x-[5px] hover:bg-current/[0.03] sm:gap-5 sm:px-1"
            >
              <span className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ep.thumb}
                  alt={ep.title}
                  width={24}
                  height={24}
                  loading="lazy"
                  decoding="async"
                  className="size-6 shrink-0 rounded-[4px] border border-current/15 object-cover shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:rotate-[2deg] group-hover:scale-[1.12]"
                />
                <span className="min-w-0 flex-1 truncate text-[13px] leading-snug">
                  {ep.title}
                </span>
              </span>
              <span className="flex max-w-[34%] shrink-0 items-center gap-1.5 text-right text-[11.5px] opacity-60 transition-opacity duration-200 group-hover:opacity-95 sm:max-w-[38%] sm:text-[12px]">
                <span className="truncate">{ep.show}</span>
                <span
                  aria-hidden="true"
                  className="hidden shrink-0 -translate-x-1 text-[10.5px] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-80 sm:inline"
                >
                  ↗
                </span>
              </span>
            </m.a>
          );
        })}
      </div>
    </div>
  );
}

/** Pure calm editorial fade curve for PG Essays catalog (no bounce, no dividers) */
const LEDGER_EASE = [0.2, 0, 0, 1] as const;

function PgEssaysView() {
  const reduced = useReducedMotion();

  return (
    <div className="mx-auto w-full max-w-[660px] pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] pt-0 md:pb-20">
      <m.header
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: LEDGER_EASE }}
        className="space-y-4"
      >
        <h1 className="text-[2.25rem] font-normal leading-tight tracking-tight sm:text-[2.6rem]">
          PG Essays
        </h1>
        <p className="text-[15px] leading-[1.72] opacity-80">
          I had always known Paul Graham by name, yet I had never actually sat
          down to read his essays. While drawing inspiration from{" "}
          <span className="underline decoration-current/55 underline-offset-4">
            Eve Bouffard
          </span>
          , I noticed how deeply PG&apos;s thinking shapes her craft, which
          pushed me to finally open the archive myself. This index is a quiet
          work in progress — I haven&apos;t finished all of them yet, so I&apos;m
          working through these pieces one by one to study how he thinks and
          writes. Thank you to{" "}
          <span className="underline decoration-current/55 underline-offset-4">
            Eve
          </span>{" "}
          for bringing this corner of the web onto my radar.
        </p>
        <p className="text-[14.5px] opacity-80">
          Source:{" "}
          <a
            href="https://www.paulgraham.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-current/50 underline-offset-4 transition-opacity hover:opacity-100"
          >
            www.paulgraham.com
          </a>
        </p>
      </m.header>

      <ul className="mt-8 space-y-1">
        {PG_ESSAYS.map((item, idx) => {
          const animateIn = !reduced && idx < 18;
          return animateIn ? (
            <m.li
              key={item.url}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.3,
                delay: 0.06 + idx * 0.018,
                ease: LEDGER_EASE,
              }}
            >
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 py-1.5 opacity-85 transition-opacity duration-200 hover:opacity-100"
              >
                <span className="relative text-[15px] leading-snug">
                  {item.year ? `${item.title} - ${item.year}` : item.title}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[1px] origin-left scale-x-0 bg-current/55 transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[13px] opacity-40 transition-[transform,opacity] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-95"
                >
                  ↗
                </span>
              </a>
            </m.li>
          ) : (
            <li key={item.url}>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 py-1.5 opacity-85 transition-opacity duration-200 hover:opacity-100"
              >
                <span className="relative text-[15px] leading-snug">
                  {item.year ? `${item.title} - ${item.year}` : item.title}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[1px] origin-left scale-x-0 bg-current/55 transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-x-100"
                  />
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[13px] opacity-40 transition-[transform,opacity] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-95"
                >
                  ↗
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const INSTRUMENT_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
  mass: 0.65,
};

function SubItemWorkspaceView({ spaceId }: { spaceId: string }) {
  const reduced = useReducedMotion();
  const match = findSubItemById(spaceId);
  const hub = match?.hub ?? LEFT_RAIL_HUBS[5];
  const sub = match?.item ?? hub.subItems?.[0];
  const isToolSpace = spaceId.startsWith("tools:");
  const isExplorationSpace = spaceId.startsWith("explorations:");
  const isEverythingElseSpace = spaceId.startsWith("more:");
  const isSitemapSpace = spaceId === "more:sitemap";

  // Distinct entrance personality per hub family
  const contentAnim = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.16 },
      }
      : isExplorationSpace
      ? {
          initial: {
            opacity: 0,
            y: 10,
            scale: 0.992,
          },
          animate: {
            opacity: 1,
            y: 0,
            scale: 1,
          },
          exit: {
            opacity: 0,
            scale: 0.995,
          },
          transition: { duration: 0.3, ease: GALLERY_EASE },
        }
      : isToolSpace
        ? {
            initial: { opacity: 0, scale: 0.982, y: 6 },
            animate: { opacity: 1, scale: 1, y: 0 },
            exit: { opacity: 0, scale: 0.988, y: -4 },
            transition: INSTRUMENT_SPRING,
          }
        : {
            initial: { opacity: 0, scale: 0.992 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0 },
            transition: { duration: 0.24, ease: LEDGER_EASE },
          };

  return (
    <div className={isExplorationSpace ? "space-y-8" : "space-y-6"}>
      {!isToolSpace &&
        !isSitemapSpace &&
        (isExplorationSpace ? (
          <header className="flex flex-col gap-2 border-b border-current/[0.12] pb-6">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] opacity-45">
              Explorations
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h1 className="font-serif text-[clamp(2rem,3.6vw,2.9rem)] font-normal leading-[1.08] tracking-tight">
                {sub?.label ?? hub.label}
              </h1>
              <p className="max-w-md text-[13.5px] leading-relaxed opacity-65 sm:text-right">
                {sub?.subtitle ?? hub.summary}
              </p>
            </div>
          </header>
        ) : (
          <div className="space-y-1.5">
            <p className="font-mono text-[0.72em] uppercase tracking-[0.14em] opacity-60">
              {hub.label}
            </p>
            <h1 className="text-[1.45em] font-semibold tracking-tight">
              {sub?.label ?? hub.label}
            </h1>
            {sub?.subtitle ? (
              <p className="text-[0.9em] opacity-75">{sub.subtitle}</p>
            ) : null}
          </div>
        ))}

      {/* Sibling navigation pills (precision instrument tap feedback on Tools) */}
      {!isExplorationSpace &&
        !isEverythingElseSpace &&
        hub.subItems &&
        hub.subItems.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {hub.subItems.map((sib) => {
            const active = sib.id === sub?.id;
            return (
              <m.button
                key={sib.id}
                type="button"
                whileTap={reduced ? undefined : { scale: 0.94 }}
                onClick={() => setStudioSpace(sib.id)}
                className={`rounded-lg border px-2.5 py-1 text-[0.76em] transition-colors ${
                  active
                    ? "border-current/45 bg-current/[0.12] font-semibold"
                    : "border-current/15 bg-current/[0.03] opacity-75 hover:opacity-100"
                }`}
              >
                {sib.label}
              </m.button>
            );
          })}
        </div>
      )}

      {/* Interactive Tools, Explorations & Everything Else */}
      <m.div key={spaceId} {...contentAnim}>
        {spaceId === "tools:attention-visualizer" ? (
          <AttentionVisualizerTool />
        ) : spaceId === "tools:x-preview" ? (
          <XCardPreviewTool />
        ) : spaceId === "tools:token-cost-lab" ? (
          <LlmTokenCostLabTool />
        ) : spaceId === "tools:color-contrast" ? (
          <ColorContrastStudioTool />
        ) : spaceId === "tools:markdown-thread" ? (
          <MarkdownThreadFormatterTool />
        ) : spaceId === "more:scent-catalog" || spaceId === "tools:scent-catalog" ? (
          <ScentCatalogTool />
        ) : spaceId === "more:reading-stack" || spaceId === "tools:reading-stack" ? (
          <ReadingStackTool />
        ) : spaceId === "more:rcb-copium" || spaceId === "tools:rcb-copium" ? (
          <RcbCopiumMeterTool />
        ) : spaceId === "explorations:shader-lab" ||
            spaceId === "explorations:paper-effects" ||
            spaceId === "explorations:paper-filters" ? (
          <ShaderPaperLabView />
        ) : spaceId === "explorations:agent-builders" ? (
          <AgentBuildersView />
        ) : spaceId === "explorations:wallpapers" ? (
          <DesktopWallpapersView />
        ) : spaceId === "explorations:quotes" ? (
          <QuotesWallView />
        ) : spaceId === "explorations:typeface" ? (
          <TypefaceSpecimenView />
        ) : spaceId.startsWith("more:") ? (
          <EverythingElseWorkspaceView spaceId={spaceId} />
        ) : (
          <div className="space-y-3 rounded-2xl border border-dashed border-current/20 bg-current/[0.03] p-6">
            <p className="font-semibold">
              {sub?.label ?? hub.label} — Ready for content
            </p>
            <p className="text-[0.9em] opacity-75">
              This dedicated view is wired cleanly into the Left Navigation Dock and responsive mobile Spaces drawer. Send screenshots, markdown notes, or interactive specs whenever you want to populate it.
            </p>
          </div>
        )}
      </m.div>
    </div>
  );
}

class ShapeOfMindsErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(err: unknown) {
    console.error("Shape of Minds error:", err);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EFE6D0] px-6 py-16 text-center text-[#3D372B]">
          <h1 className="font-serif text-2xl font-normal">
            Shape of Minds couldn&apos;t load on this device
          </h1>
          <p className="mt-2 max-w-sm text-sm opacity-75">
            Tap retry to reload the canvas, or head back to the Journal.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="rounded-full bg-[#3D372B] px-5 py-2 text-xs font-medium text-[#F6EFDD]"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="rounded-full border border-[#3D372B]/25 px-5 py-2 text-xs font-medium text-[#3D372B]"
            >
              Back to Journal
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function StudioSpaceView({ spaceId }: { spaceId: string }) {
  const reduced = useReducedMotion();
  const match = findSubItemById(spaceId);

  const isArtSpace = spaceId === "art";
  const isStudySpace = spaceId === "study";
  const isWritingSpace = spaceId === "writing";
  const isShapeFamilySpace =
    spaceId === "playground" || spaceId.startsWith("playground:");
  const isMsPaintSpace = spaceId === "explorations:ms-paint";
  const isNetflixSeriesSpace =
    spaceId === "more:dark" || spaceId === "more:sex-education";
  const isExplorationEditorial =
    spaceId.startsWith("explorations:") && !isMsPaintSpace;
  const isPgEssaysSpace = spaceId === "pg-essays";
  const isPublicThinkingSpace = spaceId === "public-thinking";
  const isToolSpace = spaceId === "tools" || spaceId.startsWith("tools:");
  const isFullCanvasSpace =
    isArtSpace ||
    isStudySpace ||
    isWritingSpace ||
    isShapeFamilySpace ||
    isMsPaintSpace ||
    isNetflixSeriesSpace ||
    spaceId === "podcasts";

  const spaceKey = spaceId.startsWith("tools:")
    ? "tools-group"
    : spaceId.startsWith("explorations:") && !isMsPaintSpace
      ? `exp:${spaceId}`
      : spaceId;

  return (
    <article
      aria-label="Personal Life Journal"
      className={
        isNetflixSeriesSpace
          ? "min-h-screen bg-[#141414] p-0 text-white"
          : isStudySpace || isWritingSpace || isShapeFamilySpace || isMsPaintSpace
            ? "min-h-screen p-0"
          : isFullCanvasSpace
            ? "min-h-screen px-3 py-3 sm:px-5 sm:py-4"
            : isExplorationEditorial
              ? "mx-auto min-h-screen w-full max-w-[1220px] px-5 py-7 sm:px-10 sm:py-10 md:px-[76px]"
              : isPgEssaysSpace
                ? "min-h-screen w-full px-5 py-4 sm:px-8 sm:py-5"
                : isPublicThinkingSpace || isToolSpace
                  ? "mx-auto min-h-screen w-full max-w-[960px] bg-white px-5 py-9 text-[#18181b] sm:px-12 sm:py-14 md:px-14"
                  : "mx-auto min-h-screen w-full max-w-[960px] px-5 py-9 sm:px-12 sm:py-14 md:px-14"
      }
    >
      {/* Top Bar: Quiet minimal hairline on Explorations; compact right-aligned on PG Essays; standard elsewhere */}
      {!isFullCanvasSpace && isExplorationEditorial ? (
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStudioSpace("home")}
            className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] opacity-55 transition-opacity hover:opacity-100"
          >
            <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">
              ←
            </span>
            <span>Back to Journal</span>
          </button>
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.15em] opacity-45">
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="transition-opacity hover:opacity-100"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span>Explorations</span>
            {match?.item && (
              <>
                <span aria-hidden="true">/</span>
                <span className="opacity-90">{match.item.label}</span>
              </>
            )}
          </div>
        </div>
      ) : !isFullCanvasSpace && isPgEssaysSpace ? (
        <div className="mb-1 flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2 font-mono text-[0.72em] uppercase tracking-[0.14em] opacity-60">
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="hover:underline"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span>{match?.hub.label ?? spaceId}</span>
          </div>
          <button
            type="button"
            onClick={() => setStudioSpace("home")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 bg-current/[0.05] px-2.5 py-1 font-mono text-[0.7em] uppercase tracking-[0.12em] transition-colors hover:bg-current/[0.1]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Journal</span>
          </button>
        </div>
      ) : (
        !isFullCanvasSpace && (
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-3">
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 bg-current/[0.05] px-2.5 py-1 font-mono text-[0.72em] uppercase tracking-[0.12em] transition-colors hover:bg-current/[0.1]"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Journal</span>
            </button>
            <div className="flex items-center gap-2 font-mono text-[0.74em] uppercase tracking-[0.14em] opacity-65">
              <button
                type="button"
                onClick={() => setStudioSpace("home")}
                className="hover:underline"
              >
                Home
              </button>
              <span aria-hidden="true">/</span>
              <span>{match?.hub.label ?? spaceId}</span>
            </div>
          </div>
        )
      )}

      {/* Seamless outer veil cross-fade so each space's own signature motion leads */}
      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={spaceKey}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.996 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2, ease: STUDIO_EASE }}
        >
          {spaceId === "playground" || spaceId === "playground:shape-of-minds" ? (
            <ShapeOfMindsErrorBoundary>
              <ShapeOfMindsView />
            </ShapeOfMindsErrorBoundary>
          ) : spaceId === "playground:highlights" ? (
            <ShapeOfMindsHighlightsView />
          ) : spaceId === "playground:design-md" ? (
            <ShapeOfMindsDesignDocView />
          ) : spaceId === "playground:data-md" ? (
            <ShapeOfMindsDataDocView />
          ) : spaceId === "playground:imagination" ? (
            <ImaginationEngineeringView />
          ) : spaceId === "study" ? (
            <StudyWorkspaceView />
          ) : spaceId === "writing" ? (
            <WritingWorkspaceView />
          ) : spaceId === "public-thinking" ? (
            <PublicThinkingView />
          ) : spaceId === "art" ? (
            <ArtGalleryView />
          ) : spaceId === "podcasts" ? (
            <PodcastsSpaceView />
          ) : spaceId === "explorations:ms-paint" ? (
            <MsPaintView />
          ) : isNetflixSeriesSpace ? (
            <NetflixSeriesView spaceId={spaceId} />
          ) : spaceId === "pg-essays" ? (
            <PgEssaysView />
          ) : (
            <SubItemWorkspaceView spaceId={spaceId} />
          )}
        </m.div>
      </AnimatePresence>
    </article>
  );
}
