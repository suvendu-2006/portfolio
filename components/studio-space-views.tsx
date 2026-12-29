"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LEFT_RAIL_HUBS,
  PG_ESSAY_GROUPS,
  STUDY_SHELVES,
  WRITING_ESSAYS,
  findSubItemById,
} from "@/data/studio-spaces";
import { PERSONAL_HEADINGS } from "@/data/personal-life";
import {
  CURATED_MUSEUM_PAINTINGS,
  type CuratedArtwork,
} from "@/data/curated-paintings";
import { STUDIO_TYPEFACES, setStudioSpace, updateStudioSettings } from "@/lib/scene-studio";

function StudyWorkspaceView() {
  const [activeShelfId, setActiveShelfId] = useState(STUDY_SHELVES[0].id);
  const [activeTopic, setActiveTopic] = useState(STUDY_SHELVES[0].topics[0]);

  const activeShelf =
    STUDY_SHELVES.find((s) => s.id === activeShelfId) ?? STUDY_SHELVES[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[1.45em] font-semibold tracking-tight">
          Study of the World
        </h1>
        <p className="text-[0.9em] opacity-75">
          Two-pane wiki workspace across 8 shelves and{" "}
          {STUDY_SHELVES.reduce((acc, s) => acc + s.topics.length, 0)} topics.
          Select any topic to read or fill in your notes later.
        </p>
      </div>

      {/* Mobile / Small Tablet horizontal shelf selector */}
      <div className="flex flex-wrap gap-1.5 md:hidden">
        {STUDY_SHELVES.map((shelf) => {
          const active = shelf.id === activeShelf.id;
          return (
            <button
              key={shelf.id}
              type="button"
              onClick={() => {
                setActiveShelfId(shelf.id);
                setActiveTopic(shelf.topics[0]);
              }}
              className={`rounded-lg border px-2.5 py-1 text-[0.76em] transition-colors ${
                active
                  ? "border-current/45 bg-current/[0.12] font-semibold"
                  : "border-current/15 bg-current/[0.04] opacity-75 hover:opacity-100"
              }`}
            >
              {shelf.title}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {/* Left Tree Sidebar (~210px on md+) */}
        <aside
          aria-label="Study of the World topics"
          className="w-full shrink-0 space-y-4 rounded-xl border border-current/15 bg-current/[0.03] p-3 md:w-[210px]"
        >
          {STUDY_SHELVES.map((shelf) => (
            <div key={shelf.id} className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setActiveShelfId(shelf.id);
                  setActiveTopic(shelf.topics[0]);
                }}
                className={`w-full text-left text-[0.74em] font-semibold uppercase tracking-[0.08em] transition-opacity ${
                  shelf.id === activeShelf.id ? "opacity-95" : "opacity-55 hover:opacity-85"
                }`}
              >
                {shelf.title}
              </button>
              <ul
                className={`space-y-0.5 pl-2 ${
                  shelf.id === activeShelf.id ? "block" : "hidden md:block"
                }`}
              >
                {shelf.topics.map((topic) => {
                  const selected = topic === activeTopic;
                  return (
                    <li key={topic}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveShelfId(shelf.id);
                          setActiveTopic(topic);
                        }}
                        className={`w-full rounded-md px-2 py-1 text-left text-[0.8em] leading-snug transition-colors ${
                          selected
                            ? "bg-current/[0.12] font-semibold"
                            : "opacity-75 hover:bg-current/[0.06] hover:opacity-100"
                        }`}
                      >
                        {topic}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        {/* Right Reader Canvas */}
        <div className="min-w-0 flex-1 space-y-4 rounded-2xl border border-current/15 bg-current/[0.04] p-5 sm:p-6">
          <div className="space-y-1 border-b border-current/10 pb-3">
            <p className="font-mono text-[0.72em] uppercase tracking-[0.14em] opacity-60">
              {activeShelf.title}
            </p>
            <h2 className="text-[1.35em] font-semibold leading-tight">
              {activeTopic}
            </h2>
          </div>

          <div className="space-y-3 text-[0.94em] leading-relaxed opacity-85">
            <p className="italic opacity-75">
              Placeholder topic flash-report for <strong>{activeTopic}</strong>.
            </p>
            <div className="rounded-xl border border-dashed border-current/20 p-4 text-[0.88em]">
              <p className="font-semibold">Core summary &amp; mental model</p>
              <p className="mt-1 opacity-75">
                Ready for your personal notes, diagrams, real-world examples, and key takeaways.
              </p>
            </div>
            <div className="rounded-xl border border-dashed border-current/20 p-4 text-[0.88em]">
              <p className="font-semibold">References &amp; further reading</p>
              <p className="mt-1 opacity-75">
                Add papers, books, or links connected to {activeTopic}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WritingWorkspaceView() {
  const [selectedId, setSelectedId] = useState(WRITING_ESSAYS[0].id);
  const current =
    WRITING_ESSAYS.find((e) => e.id === selectedId) ?? WRITING_ESSAYS[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[1.45em] font-semibold tracking-tight">Writing</h1>
        <p className="text-[0.9em] opacity-75">
          10 long-form essay slots ready for your drafts and reflections.
        </p>
      </div>

      <div className="grid gap-1.5 sm:grid-cols-2">
        {WRITING_ESSAYS.map((essay, idx) => {
          const active = essay.id === current.id;
          return (
            <button
              key={essay.id}
              type="button"
              onClick={() => setSelectedId(essay.id)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                active
                  ? "border-current/40 bg-current/[0.12] font-semibold"
                  : "border-current/15 bg-current/[0.03] opacity-80 hover:border-current/25 hover:opacity-100"
              }`}
            >
              <span className="min-w-0 truncate text-[0.86em]">
                {idx + 1}. {essay.title}
              </span>
              <span className="shrink-0 font-mono text-[0.68em] opacity-55">
                ↗
              </span>
            </button>
          );
        })}
      </div>

      <article className="space-y-4 rounded-2xl border border-current/15 bg-current/[0.04] p-5 sm:p-7">
        <h2 className="text-[1.4em] font-semibold leading-tight">
          {current.title}
        </h2>
        <p className="font-mono text-[0.72em] uppercase tracking-[0.12em] opacity-60">
          {current.eta} · Awaiting essay content
        </p>
        <p className="opacity-85">
          This essay layout preserves wide literary margins and clean paragraph pacing. Send the full text or bullet points whenever you&apos;re ready to publish this piece.
        </p>
      </article>
    </div>
  );
}

function PublicThinkingView() {
  const samplePosts = [
    {
      date: "Pin · Scaffold #1",
      text: "Short, raw observations on AI systems, taste, building in public, and unexpected bugs — styled cleanly in chronological card blocks.",
      mediaLayout: "2-up",
    },
    {
      date: "Scaffold #2",
      text: "Supports 2×2, 3-up, or 4-across image attachments and inline links cleanly in both Dark and Light reading column presets.",
      mediaLayout: "3-up",
    },
    {
      date: "Scaffold #3",
      text: "Drop your exported X / Twitter posts or hand-picked thoughts here anytime.",
      mediaLayout: "text",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-current/15 pb-3">
        <div>
          <h1 className="text-[1.45em] font-semibold tracking-tight">
            Public thinking
          </h1>
          <p className="text-[0.88em] opacity-75">
            Chronological post archive &amp; media-card feed scaffold
          </p>
        </div>
        <span className="rounded-full border border-current/15 bg-current/[0.06] px-2.5 py-0.5 font-mono text-[0.72em] opacity-75">
          Feed layout ready
        </span>
      </div>

      <div className="space-y-4">
        {samplePosts.map((post, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-current/15 bg-current/[0.04] p-4 transition-colors hover:bg-current/[0.07]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-full border border-current/25 bg-current/[0.08] font-serif text-sm font-semibold">
                  S
                </span>
                <div className="leading-tight">
                  <p className="text-[0.9em] font-semibold">Shuv</p>
                  <p className="text-[0.75em] opacity-60">@subh792465</p>
                </div>
              </div>
              <span className="font-mono text-[0.7em] opacity-55">
                {post.date}
              </span>
            </div>

            <p className="mt-3 text-[0.94em] leading-relaxed opacity-90">
              {post.text}
            </p>

            {post.mediaLayout !== "text" && (
              <div
                className={`mt-3 grid gap-2 ${
                  post.mediaLayout === "2-up"
                    ? "grid-cols-2"
                    : "grid-cols-3"
                }`}
              >
                {Array.from({
                  length: post.mediaLayout === "2-up" ? 2 : 3,
                }).map((_, mIdx) => (
                  <div
                    key={mIdx}
                    className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-current/20 bg-current/[0.03] text-[0.72em] opacity-60"
                  >
                    Media slot {mIdx + 1}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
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

function ArtGalleryView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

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

  const goPrev = useCallback(() => {
    setActiveIdx((prev) =>
      prev === null ? null : (prev - 1 + totalWorks) % totalWorks
    );
  }, [totalWorks]);

  const goNext = useCallback(() => {
    setActiveIdx((prev) => (prev === null ? null : (prev + 1) % totalWorks));
  }, [totalWorks]);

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

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="w-full"
        aria-label={`Curated museum gallery (${totalWorks} artworks)`}
      >
        {rows.length > 0 ? (
          <div className="flex flex-col" style={{ gap: `${gap}px` }}>
            {rows.map((row, rIdx) => (
              <div
                key={rIdx}
                className="flex items-stretch"
                style={{ gap: `${gap}px`, height: `${Math.round(row.height)}px` }}
              >
                {row.items.map(({ art, index, width }) => (
                  <button
                    key={art.id}
                    type="button"
                    data-artwork-card={art.id}
                    onClick={() => setActiveIdx(index)}
                    aria-label={`${art.title} by ${art.artist}`}
                    style={{ width: `${width}px`, height: `${Math.round(row.height)}px` }}
                    className="group relative shrink-0 overflow-hidden rounded-[6px] bg-black/10 transition-[border-radius] duration-300 ease-out hover:rounded-[22px] focus-visible:rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`${art.thumb}?v=hd`}
                      alt={`${art.title} — ${art.artist}`}
                      loading={index < 16 ? "eager" : "lazy"}
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {CURATED_MUSEUM_PAINTINGS.map((art, index) => {
              const ratio = Math.max(0.4, art.width / Math.max(1, art.height));
              return (
                <button
                  key={art.id}
                  type="button"
                  data-artwork-card={art.id}
                  onClick={() => setActiveIdx(index)}
                  aria-label={`${art.title} by ${art.artist}`}
                  style={{
                    flexGrow: ratio,
                    flexBasis: `${Math.round(ratio * 168)}px`,
                  }}
                  className="group relative h-[168px] overflow-hidden rounded-[6px] bg-black/10 transition-[border-radius] duration-300 ease-out hover:rounded-[22px] focus-visible:rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${art.thumb}?v=hd`}
                    alt={`${art.title} — ${art.artist}`}
                    loading={index < 16 ? "eager" : "lazy"}
                    decoding="async"
                    className="size-full object-cover"
                  />
                </button>
              );
            })}
            <div className="grow-[10]" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Full-Screen Museum Lightbox */}
      {activeArt &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeArt.title} by ${activeArt.artist}`}
            data-art-lightbox="open"
            onClick={() => setActiveIdx(null)}
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/95 px-10 py-6 backdrop-blur-md sm:px-16"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIdx(null);
              }}
              aria-label="Close artwork lightbox"
              className="fixed right-4 top-4 z-20 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            >
              ×
            </button>

            {/* Previous artwork arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous artwork"
              className="fixed left-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:left-6"
            >
              ‹
            </button>

            {/* Next artwork arrow */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next artwork"
              className="fixed right-2.5 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:right-6"
            >
              ›
            </button>

            {/* Artwork frame + museum caption stack */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-full max-w-full flex-col items-center text-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeArt.full}
                alt={`${activeArt.title} by ${activeArt.artist}`}
                className="max-h-[68vh] max-w-[82vw] rounded-[4px] object-contain shadow-[0_28px_90px_rgba(0,0,0,0.88)]"
              />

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
          </div>,
          document.body
        )}
    </div>
  );
}

function PodcastsSpaceView() {
  const placeholderEpisodes = [
    {
      show: "Huberman Lab",
      episode: "Science tools & protocol episodes go here",
      year: "Ongoing",
    },
    {
      show: "Dwarkesh / Lex Fridman Podcast",
      episode: "Long-form AI researcher conversations go here",
      year: "Ongoing",
    },
    {
      show: "Figuring Out — Raj Shamani",
      episode: "Favorite Indian founder & builder conversations",
      year: "Ongoing",
    },
    {
      show: "The Diary of a CEO / The Game",
      episode: "Saved episodes & timestamped highlights",
      year: "Ongoing",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[1.45em] font-semibold tracking-tight">
          Podcasts Listening Log
        </h1>
        <p className="text-[0.9em] opacity-75">
          Chronological episode and show shelf — send favorite episodes or timestamps to populate each entry.
        </p>
      </div>

      <div className="space-y-2">
        {placeholderEpisodes.map((ep, idx) => (
          <div
            key={idx}
            className="flex items-start justify-between gap-3 rounded-xl border border-current/15 bg-current/[0.04] px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <p className="text-[0.92em] font-semibold">{ep.episode}</p>
              <p className="text-[0.8em] opacity-70">{ep.show}</p>
            </div>
            <span className="shrink-0 font-mono text-[0.74em] opacity-60">
              {ep.year}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PgEssaysView() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-[1.45em] font-semibold tracking-tight">
          PG Essays
        </h1>
        <p className="text-[0.9em] opacity-75">
          Curated index grouped by year with links to Paul Graham&apos;s archive. Add your personal shortlist and margin notes.
        </p>
      </div>

      <div className="space-y-6">
        {PG_ESSAY_GROUPS.map((group) => (
          <section key={group.year} className="space-y-2.5">
            <h2 className="border-b border-current/15 pb-1.5 text-[1em] font-semibold opacity-80">
              {group.year}
            </h2>
            <ul className="space-y-1.5">
              {group.items.map((item) => (
                <li key={item.title}>
                  <a
                    href={item.url || "https://paulgraham.com/articles.html"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-current/[0.07]"
                  >
                    <span className="text-[0.92em]">{item.title}</span>
                    <span className="shrink-0 text-sm opacity-45 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function SubItemWorkspaceView({ spaceId }: { spaceId: string }) {
  const [draftTweet, setDraftTweet] = useState(
    "Building a quiet digital sanctuary for unruly thoughts."
  );

  const match = findSubItemById(spaceId);
  const hub = match?.hub ?? LEFT_RAIL_HUBS[5];
  const sub = match?.item ?? hub.subItems?.[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[0.72em] uppercase tracking-[0.14em] opacity-60">
          {hub.label}
        </p>
        <h1 className="text-[1.45em] font-semibold tracking-tight">
          {sub?.label ?? hub.label}
        </h1>
        <p className="text-[0.9em] opacity-75">
          {sub?.subtitle ?? hub.summary}
        </p>
      </div>

      {/* Sibling navigation pills inside this flyout group */}
      {hub.subItems && hub.subItems.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {hub.subItems.map((sib) => {
            const active = sib.id === sub?.id;
            return (
              <button
                key={sib.id}
                type="button"
                onClick={() => setStudioSpace(sib.id)}
                className={`rounded-lg border px-2.5 py-1 text-[0.76em] transition-colors ${
                  active
                    ? "border-current/45 bg-current/[0.12] font-semibold"
                    : "border-current/15 bg-current/[0.03] opacity-75 hover:opacity-100"
                }`}
              >
                {sib.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Special interactive scaffolds for Typeface, X Preview & Sitemap */}
      {spaceId === "explorations:typeface" ? (
        <div className="space-y-3">
          {STUDIO_TYPEFACES.map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => updateStudioSettings({ typeface: tf.id })}
              className="block w-full rounded-xl border border-current/15 bg-current/[0.04] p-4 text-left transition-colors hover:border-current/35 hover:bg-current/[0.08]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[0.72em] opacity-65">
                  {tf.label} {tf.tag ? `· ${tf.tag}` : ""}
                </span>
                <span className="font-mono text-[0.68em] opacity-55">
                  Click to apply
                </span>
              </div>
              <p
                className="mt-1.5 text-[1.25em] leading-snug"
                style={{ fontFamily: tf.family }}
              >
                Born of Bhubaneswar&apos;s sunshine — comprehension before invocation.
              </p>
            </button>
          ))}
        </div>
      ) : spaceId === "tools:x-preview" ? (
        <div className="space-y-4">
          <textarea
            value={draftTweet}
            onChange={(e) => setDraftTweet(e.target.value)}
            rows={3}
            aria-label="Draft X post preview"
            className="w-full rounded-xl border border-current/20 bg-current/[0.04] p-3 text-[0.92em] focus:border-current/50 focus:outline-none"
          />
          <div className="rounded-2xl border border-current/15 bg-current/[0.05] p-4">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full border border-current/25 font-serif text-sm font-semibold">
                S
              </span>
              <div>
                <p className="text-[0.9em] font-semibold leading-tight">Shuv</p>
                <p className="text-[0.75em] opacity-60">@subh792465</p>
              </div>
            </div>
            <p className="mt-2.5 whitespace-pre-wrap text-[0.94em] leading-relaxed">
              {draftTweet || "Type something above to preview your post card..."}
            </p>
          </div>
        </div>
      ) : spaceId === "more:sitemap" ? (
        <div className="space-y-5">
          <div>
            <h2 className="mb-2 text-[0.95em] font-semibold opacity-80">
              Home Chapters ({PERSONAL_HEADINGS.length})
            </h2>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {PERSONAL_HEADINGS.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    setStudioSpace("home");
                    window.setTimeout(() => {
                      document
                        .getElementById(h.id)
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 80);
                  }}
                  className="flex items-center gap-2 rounded-lg border border-current/10 bg-current/[0.03] px-2.5 py-1.5 text-left text-[0.8em] transition-colors hover:bg-current/[0.08]"
                >
                  <span className="font-mono text-[0.78em] opacity-50">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate">{h.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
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
    </div>
  );
}

export function StudioSpaceView({ spaceId }: { spaceId: string }) {
  const match = findSubItemById(spaceId);

  const isArtSpace = spaceId === "art";

  return (
    <article
      aria-label="Personal Life Journal"
      className={
        isArtSpace
          ? "min-h-screen px-3 py-3 sm:px-5 sm:py-4"
          : "min-h-screen px-5 py-9 sm:px-12 sm:py-14 md:px-14"
      }
    >
      {/* Top Space Breadcrumb + Return Home (hidden in full-page Art gallery) */}
      {!isArtSpace && (
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-3">
          <div className="flex items-center gap-2 font-mono text-[0.74em] uppercase tracking-[0.14em] opacity-70">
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-current/20 bg-current/[0.05] px-2.5 py-1 font-mono text-[0.72em] uppercase tracking-[0.12em] transition-colors hover:bg-current/[0.1]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Journal</span>
          </button>
        </div>
      )}

      {spaceId === "study" ? (
        <StudyWorkspaceView />
      ) : spaceId === "writing" ? (
        <WritingWorkspaceView />
      ) : spaceId === "public-thinking" ? (
        <PublicThinkingView />
      ) : spaceId === "art" ? (
        <ArtGalleryView />
      ) : spaceId === "podcasts" ? (
        <PodcastsSpaceView />
      ) : spaceId === "pg-essays" ? (
        <PgEssaysView />
      ) : (
        <SubItemWorkspaceView spaceId={spaceId} />
      )}
    </article>
  );
}
