"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  ATTENTION_PRESETS,
  READING_STACK,
  SCENT_CATALOG,
  type ReadingCategory,
  type ReadingStackBook,
  type ScentItem,
  type ScentTag,
} from "@/data/studio-tools";

/* ============================================================================
   1. SCENT CATALOG — Editorial Lookbook & Fragrance Archive
   ============================================================================ */

const SCENT_FILTERS: ReadonlyArray<"All" | ScentTag> = [
  "All",
  "Aquatic",
  "Fresh",
  "Daily Wear",
  "Statement",
];

function ScentBottleArt({ scent }: { scent: ScentItem }) {
  return (
    <div
      className="relative mx-auto flex h-36 w-28 items-end justify-center select-none"
      aria-hidden="true"
    >
      {/* Ambient note halo behind bottle */}
      <span
        className="absolute inset-x-3 bottom-4 top-6 rounded-full opacity-35 blur-xl transition-opacity duration-300 group-hover:opacity-65"
        style={{ background: scent.swatchHex }}
      />
      {/* Bottle cap */}
      <div className="relative flex flex-col items-center">
        <div
          className="h-5 w-7 rounded-t-[4px] border border-black/15 shadow-inner"
          style={{ background: scent.capHex }}
        />
        <div className="h-1.5 w-4 bg-black/20" />
        {/* Sculptural glass body */}
        <div
          className="relative flex h-24 w-[74px] flex-col items-center justify-center rounded-[10px] border border-white/30 px-2 shadow-[0_14px_26px_-10px_rgba(0,0,0,0.38)] transition-transform duration-300 group-hover:-translate-y-1"
          style={{ background: scent.bottleGradient }}
        >
          <span className="pointer-events-none absolute inset-y-1 left-1 w-2 rounded-l-[8px] bg-white/15" />
          <div className="w-full rounded-[3px] border border-white/25 bg-[#faf7f2]/90 px-1.5 py-1 text-center text-[#19191c] shadow-sm">
            <p className="truncate font-serif text-[8.5px] font-semibold leading-tight">
              {scent.house}
            </p>
            <p className="mt-0.5 truncate font-mono text-[6.5px] uppercase tracking-[0.08em] opacity-65">
              {scent.concentration.replace("Eau de ", "Ed")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ScentCatalogTool() {
  const [filter, setFilter] = useState<"All" | ScentTag>("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ScentItem | null>(null);

  const visibleScents = useMemo(
    () =>
      filter === "All"
        ? SCENT_CATALOG
        : SCENT_CATALOG.filter((item) => item.tags.includes(filter)),
    [filter]
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <div className="space-y-6">
      {/* Editorial masthead + filter bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-4">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] opacity-55">
            Archive No. 01 · Fragrance Index
          </p>
          <h1 className="mt-1 font-serif text-[1.85rem] font-normal tracking-tight">
            Scent Catalog
          </h1>
          <p className="mt-1 max-w-xl text-[0.92em] opacity-75">
            A minimalist lookbook for the current fragrance rotation. Hover any bottle for its primary mood tint, or click to inspect the pyramid.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter scents">
          {SCENT_FILTERS.map((tag) => {
            const active = filter === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setFilter(tag)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-all ${
                  active
                    ? "border-current bg-current/[0.12] font-semibold"
                    : "border-current/20 opacity-65 hover:border-current/45 hover:opacity-100"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Editorial Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleScents.map((scent) => {
          const isHovered = hoveredId === scent.id;
          return (
            <button
              key={scent.id}
              type="button"
              onClick={() => setSelected(scent)}
              onMouseEnter={() => setHoveredId(scent.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                backgroundColor: isHovered ? scent.tintBg : "rgba(250, 246, 239, 0.78)",
                color: isHovered ? "#18181b" : undefined,
              }}
              className="group flex flex-col justify-between rounded-2xl border border-current/15 p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-current/35 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">
                  {scent.house}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-current/15 px-2 py-0.5 font-mono text-[9.5px] opacity-80"
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: scent.swatchHex }}
                  />
                  {scent.primaryNote}
                </span>
              </div>

              <div className="my-5">
                <ScentBottleArt scent={scent} />
              </div>

              <div>
                <h2 className="font-serif text-[1.12rem] font-semibold leading-snug">
                  {scent.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-[0.84em] leading-relaxed opacity-75">
                  {scent.noteSummary}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {scent.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-current/[0.06] px-2 py-0.5 font-mono text-[10px] opacity-75"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Click-to-Inspect Slide-Over Drawer */}
      {selected &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.name} notes`}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[210] flex justify-end bg-black/45 backdrop-blur-[2px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ backgroundColor: selected.tintBg }}
              className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-black/15 p-6 text-[#18181b] shadow-2xl sm:p-8"
            >
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-black/55">
                      {selected.house} · {selected.concentration}
                    </p>
                    <h2 className="mt-1 font-serif text-[1.75rem] font-semibold leading-tight">
                      {selected.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close scent drawer"
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-black/15 bg-white/70 text-lg text-black/75 hover:bg-white"
                  >
                    ×
                  </button>
                </div>

                {/* Pyramid */}
                <div className="space-y-3 rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
                    Olfactory Pyramid
                  </p>
                  {[
                    ["Top", selected.topNotes],
                    ["Heart", selected.heartNotes],
                    ["Base", selected.baseNotes],
                  ].map(([tier, notes]) => (
                    <div key={String(tier)} className="border-t border-black/10 pt-2.5 first:border-t-0 first:pt-0">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-black/50">
                        {tier} Notes
                      </span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {(notes as ReadonlyArray<string>).map((n) => (
                          <span
                            key={n}
                            className="rounded-full border border-black/10 bg-white/85 px-2.5 py-0.5 text-[12px]"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Performance bars */}
                <div className="space-y-3 rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
                    Performance Profile
                  </p>
                  {[
                    ["Longevity", selected.longevity],
                    ["Projection", selected.projection],
                  ].map(([label, score]) => (
                    <div key={String(label)} className="space-y-1">
                      <div className="flex justify-between font-mono text-[11px]">
                        <span>{label}</span>
                        <span>{score}/10</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-black/10">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Number(score) * 10}%`,
                            backgroundColor: selected.swatchHex,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Best Worn When */}
                <div className="rounded-2xl border border-black/10 bg-white/80 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-black/55">
                    Best Worn When
                  </p>
                  <p className="mt-1.5 font-serif text-[1.08rem] italic leading-relaxed text-black/90">
                    &ldquo;{selected.bestWornWhen}&rdquo;
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mt-6 w-full rounded-xl border border-black/20 bg-white/85 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors hover:bg-white"
              >
                Close Card
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/* ============================================================================
   2. ATTENTION VISUALIZER — Interactive Self-Attention Playground
   ============================================================================ */

export function AttentionVisualizerTool() {
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const sentence = ATTENTION_PRESETS[sentenceIdx];
  const [headIdx, setHeadIdx] = useState(0);
  const [focusIdx, setFocusIdx] = useState(sentence.defaultFocusIdx);
  const [showMath, setShowMath] = useState(false);

  const rowRef = useRef<HTMLDivElement>(null);
  const tokenRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [positions, setPositions] = useState<{
    width: number;
    centers: number[];
  }>({ width: 760, centers: [] });

  useEffect(() => {
    setHeadIdx(0);
    setFocusIdx(ATTENTION_PRESETS[sentenceIdx].defaultFocusIdx);
  }, [sentenceIdx]);

  const measureTokens = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const rowRect = row.getBoundingClientRect();
    const centers = sentence.tokens.map((_, i) => {
      const btn = tokenRefs.current[i];
      if (!btn) return 0;
      const r = btn.getBoundingClientRect();
      return r.left - rowRect.left + r.width / 2;
    });
    setPositions({ width: Math.max(200, rowRect.width), centers });
  }, [sentence.tokens]);

  useEffect(() => {
    measureTokens();
    const row = rowRef.current;
    if (!row || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measureTokens);
    ro.observe(row);
    window.addEventListener("resize", measureTokens);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureTokens);
    };
  }, [measureTokens]);

  const activeHead = sentence.heads[headIdx] ?? sentence.heads[0];
  const weights = activeHead.weights[focusIdx] ?? activeHead.weights[0];

  // Reverse softmax log-odds strictly from w_i so "Peek at the Math" reconciles identically with softmax(QK^T / sqrt(d_k))
  const mathBreakdown = useMemo(() => {
    const sqrtDk = 8; // d_k = 64 -> sqrt(d_k) = 8
    const shift = 4.2;
    return sentence.tokens.map((tok, i) => {
      const w = Math.max(0.004, weights[i] ?? 0.004);
      const scaled = Math.log(w) + shift;
      const rawDot = scaled * sqrtDk;
      return {
        token: tok,
        rawDot,
        scaled,
        weight: weights[i] ?? 0,
      };
    });
  }, [sentence.tokens, weights]);

  const arcSvgHeight = 148;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
            Tool 01
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal tracking-tight text-neutral-900">
            Attention Visualizer
          </h1>
          <p className="mt-1 max-w-xl text-[15px] text-neutral-500">
            Click any word below to see which other words the AI pays attention to.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMath((v) => !v)}
          className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-all ${
            showMath
              ? "border-neutral-900 bg-neutral-900 font-semibold text-white"
              : "border-neutral-300 text-neutral-700 hover:border-neutral-900"
          }`}
        >
          {showMath ? "Hide math" : "Show math"}
        </button>
      </div>

      {/* Controls: Presets + Head Switcher */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">
            Preset Sentence
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ATTENTION_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSentenceIdx(idx)}
                className={`rounded-lg border px-2.5 py-1 text-[12px] transition-colors ${
                  idx === sentenceIdx
                    ? "border-current bg-current/[0.12] font-semibold"
                    : "border-current/15 opacity-70 hover:opacity-100"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">
            Attention Head
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sentence.heads.map((h, idx) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setHeadIdx(idx)}
                className={`rounded-lg border px-2.5 py-1 text-[12px] transition-colors ${
                  idx === headIdx
                    ? "border-accent bg-accent/15 font-semibold text-accent"
                    : "border-current/15 opacity-70 hover:opacity-100"
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Swiss Diagram Canvas */}
      <div className="rounded-2xl border border-current/15 bg-current/[0.025] p-4 sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] opacity-70">
            Query Token:{" "}
            <span className="rounded bg-accent/20 px-1.5 py-0.5 font-semibold text-accent">
              &ldquo;{sentence.tokens[focusIdx]}&rdquo;
            </span>
          </p>
          <p className="text-[12px] opacity-65">{activeHead.description}</p>
        </div>

        {/* Horizontally scrollable only on tiny phones if long sentence */}
        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] opacity-50 sm:hidden">
          Swipe tokens →
        </p>
        <div className="scroll-contain overflow-x-auto pb-2">
          <div ref={rowRef} className="relative min-w-[540px] pt-2">
            {/* SVG Quadratic Bézier Attention Arcs */}
            <svg
              width={positions.width}
              height={arcSvgHeight}
              viewBox={`0 0 ${positions.width} ${arcSvgHeight}`}
              className="pointer-events-none block w-full overflow-visible"
              aria-hidden="true"
            >
              {positions.centers.length === sentence.tokens.length &&
                sentence.tokens.map((tok, j) => {
                  const x1 = positions.centers[focusIdx];
                  const x2 = positions.centers[j];
                  const w = weights[j] ?? 0;
                  if (w < 0.015) return null;
                  const dist = Math.abs(x2 - x1);
                  const baseY = arcSvgHeight - 2;
                  const midX = (x1 + x2) / 2;
                  const peakY =
                    j === focusIdx
                      ? arcSvgHeight - 48
                      : Math.max(12, baseY - Math.min(arcSvgHeight - 16, dist * 0.42 + 28));
                  const d =
                    j === focusIdx
                      ? `M ${x1 - 7} ${baseY} Q ${x1} ${peakY} ${x1 + 7} ${baseY}`
                      : `M ${x1} ${baseY} Q ${midX} ${peakY} ${x2} ${baseY}`;
                  const strokeW = Math.max(1, 1 + w * 7);
                  const opacity = Math.min(0.95, 0.12 + w * 1.35);
                  return (
                    <path
                      key={`${tok}-${j}`}
                      d={d}
                      fill="none"
                      stroke={j === focusIdx ? "rgb(var(--accent))" : "#2563eb"}
                      strokeWidth={strokeW}
                      strokeOpacity={opacity}
                      strokeLinecap="round"
                    />
                  );
                })}
            </svg>

            {/* Interactive Token Row */}
            <div className="flex items-stretch justify-between gap-1.5 border-t border-current/15 pt-3">
              {sentence.tokens.map((tok, i) => {
                const w = weights[i] ?? 0;
                const isFocus = i === focusIdx;
                return (
                  <button
                    key={`${tok}-${i}`}
                    ref={(el) => {
                      tokenRefs.current[i] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setFocusIdx(i)}
                    onFocus={() => setFocusIdx(i)}
                    onClick={() => setFocusIdx(i)}
                    style={{
                      backgroundColor: isFocus
                        ? "rgba(45, 212, 191, 0.18)"
                        : `rgba(37, 99, 235, ${(w * 0.42).toFixed(3)})`,
                    }}
                    className={`flex flex-1 flex-col items-center rounded-xl border px-1.5 py-2 transition-all ${
                      isFocus
                        ? "border-accent font-semibold ring-1 ring-accent"
                        : "border-current/15 hover:border-current/45"
                    }`}
                  >
                    <span className="text-[13px] leading-tight sm:text-[14px]">
                      {tok}
                    </span>
                    <span className="mt-1 font-mono text-[10px] tabular-nums opacity-70">
                      {Math.round(w * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Peek at the Math Drawer */}
      {showMath && (
        <div className="space-y-4 rounded-2xl border border-current/20 bg-current/[0.03] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">
                Scaled Dot-Product Formula (d_k = 64, √d_k = 8)
              </p>
              <p className="mt-1 font-serif text-[1.15rem]">
                Attention(<em>Q</em>, <em>K</em>, <em>V</em>) = softmax( (<em>Q</em> · <em>K</em><sup>T</sup>) / √<em>d</em><sub>k</sub> ) · <em>V</em>
              </p>
            </div>
            <span className="rounded-lg border border-current/15 px-2.5 py-1 font-mono text-[11px] opacity-75">
              Σ softmax = {weights.reduce((a, b) => a + b, 0).toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {mathBreakdown.map((item, idx) => (
              <div
                key={`${item.token}-${idx}`}
                className={`rounded-xl border p-2.5 font-mono text-[11px] ${
                  idx === focusIdx
                    ? "border-accent bg-accent/10"
                    : "border-current/[0.12] bg-current/[0.02]"
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span>{item.token}</span>
                  <span>{(item.weight * 100).toFixed(0)}%</span>
                </div>
                <p className="mt-1 text-[10px] opacity-65">
                  Q·K = {item.rawDot.toFixed(1)} · scaled {item.scaled.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. X CARD PREVIEW — Split-Screen Studio, Fold Checker & OG Link Tester
   ============================================================================ */

interface OgPreviewData {
  url: string;
  domain: string;
  title: string;
  description: string;
  image: string;
}

const AVATAR_OVERRIDE_KEY = "shuv_x_avatar_override_v1";

type XCardTheme = "light" | "dim" | "dark";

const X_THEME_STYLES: Record<
  XCardTheme,
  { card: string; subtle: string; divider: string; hexBg: string; hexBorder: string; hexText: string; hexMuted: string; hexCardBg: string }
> = {
  light: {
    card: "border-[#eff3f4] bg-white text-[#0f1419]",
    subtle: "text-[#536471]",
    divider: "border-[#eff3f4]",
    hexBg: "#ffffff",
    hexBorder: "#eff3f4",
    hexText: "#0f1419",
    hexMuted: "#536471",
    hexCardBg: "#f7f9f9",
  },
  dim: {
    card: "border-[#38444d] bg-[#15202b] text-[#f7f9f9]",
    subtle: "text-[#8b98a5]",
    divider: "border-[#38444d]",
    hexBg: "#15202b",
    hexBorder: "#38444d",
    hexText: "#f7f9f9",
    hexMuted: "#8b98a5",
    hexCardBg: "#192734",
  },
  dark: {
    card: "border-[#2f3336] bg-black text-[#e7e9ea]",
    subtle: "text-[#71767b]",
    divider: "border-[#2f3336]",
    hexBg: "#000000",
    hexBorder: "#2f3336",
    hexText: "#e7e9ea",
    hexMuted: "#71767b",
    hexCardBg: "#16181c",
  },
};

export function XCardPreviewTool() {
  const [name, setName] = useState("Shuv");
  const [handle, setHandle] = useState("@subh792465");
  const [verified, setVerified] = useState(true);
  const [cardTheme, setCardTheme] = useState<XCardTheme>("light");
  const [showThread, setShowThread] = useState(false);
  const [replyCopy, setReplyCopy] = useState(
    "Link below — built cleanly with live avatar sync, Light/Dim/Dark themes, and zero broken CORS exports."
  );
  const [copy, setCopy] = useState(
    "Most bugs disappear right after you explain your code out loud to nobody.\n\nSo I upgraded my X preview composer to pull my real profile photo live whenever I change it on X."
  );
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [ogUrlInput, setOgUrlInput] = useState("https://shuv-ml.vercel.app");
  const [ogData, setOgData] = useState<OgPreviewData | null>({
    url: "https://shuv-ml.vercel.app",
    domain: "shuv-ml.vercel.app",
    title: "Suvendu Kumar — AI/ML builder who ships real systems",
    description:
      "AI/ML portfolio featuring SATARK-MPLADS, Allcited, Echo voice agent, interactive museum shaders, and Landsat tiles.",
    image: "",
  });
  const [ogLoading, setOgLoading] = useState(false);
  const [ogError, setOgError] = useState<string | null>(null);
  const [showExpanded, setShowExpanded] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // 3-layer live avatar: 1) custom override (localStorage) -> 2) live /api/x-profile -> 3) monogram fallback
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);
  const [liveAvatarSrc, setLiveAvatarSrc] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [avatarSyncTick, setAvatarSyncTick] = useState(0);
  const [avatarSyncLabel, setAvatarSyncLabel] = useState<string>("Syncing live…");

  const fileRef = useRef<HTMLInputElement>(null);
  const avatarFileRef = useRef<HTMLInputElement>(null);

  const cleanHandle = handle.trim().replace(/^@+/, "");
  const themeStyle = X_THEME_STYLES[cardTheme];

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AVATAR_OVERRIDE_KEY);
      if (saved) setCustomAvatar(saved);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (customAvatar) {
      setAvatarSyncLabel("Using custom photo override");
      return;
    }
    if (!/^[A-Za-z0-9_]{1,15}$/.test(cleanHandle)) {
      setLiveAvatarSrc(null);
      setAvatarFailed(true);
      setAvatarSyncLabel("Enter valid @handle");
      return;
    }
    setAvatarSyncLabel("Checking live X photo…");
    const timer = window.setTimeout(() => {
      const freshParam = avatarSyncTick > 0 ? `&fresh=1&t=${avatarSyncTick}` : "";
      setAvatarFailed(false);
      setLiveAvatarSrc(`/api/x-profile?handle=${encodeURIComponent(cleanHandle)}${freshParam}`);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [cleanHandle, avatarSyncTick, customAvatar]);

  const activeAvatar = customAvatar || (!avatarFailed ? liveAvatarSrc : null);

  const chars = copy.length;
  const lineBreaks = (copy.match(/\n/g) || []).length;
  const hitsFold = chars > 280 || lineBreaks >= 4;
  const displayedCopy =
    hitsFold && !showExpanded ? `${copy.slice(0, 265).trimEnd()}...` : copy;

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setUploadedImage(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomAvatar(reader.result);
        setAvatarFailed(false);
        try {
          window.localStorage.setItem(AVATAR_OVERRIDE_KEY, reader.result);
        } catch {
          /* ignore quota */
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const clearAvatarOverride = () => {
    setCustomAvatar(null);
    setAvatarFailed(false);
    setAvatarSyncTick((t) => t + 1);
    try {
      window.localStorage.removeItem(AVATAR_OVERRIDE_KEY);
    } catch {
      /* ignore */
    }
  };

  const fetchOgCard = async (targetUrl?: string) => {
    const urlToFetch = (targetUrl ?? ogUrlInput).trim();
    if (!urlToFetch) {
      setOgData(null);
      setOgError(null);
      return;
    }
    setOgLoading(true);
    setOgError(null);
    try {
      const res = await fetch(`/api/og-preview?url=${encodeURIComponent(urlToFetch)}`);
      const data = await res.json();
      if (!data.ok) {
        setOgError(data.error || "Failed to fetch link card.");
      } else {
        setOgData({
          url: data.url,
          domain: data.domain,
          title: data.title,
          description: data.description,
          image: data.image,
        });
      }
    } catch {
      setOgError("Network error while fetching link metadata.");
    } finally {
      setOgLoading(false);
    }
  };

  const exportCardPng = async () => {
    try {
      const canvas = document.createElement("canvas");
      const W = 1120;
      const padding = 56;
      const fontSpec = "400 28px -apple-system, BlinkMacSystemFont, sans-serif";
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.font = fontSpec;
      const maxTextW = W - padding * 2;
      const lines: string[] = [];
      for (const para of displayedCopy.split("\n")) {
        if (!para) {
          lines.push("");
          continue;
        }
        let line = "";
        for (const word of para.split(" ")) {
          const test = line ? `${line} ${word}` : word;
          if (ctx.measureText(test).width > maxTextW) {
            lines.push(line);
            line = word;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
      }

      const textH = Math.max(44, lines.length * 40);
      const extraCardH = ogData ? 175 : 0;
      const H = Math.max(360, 175 + textH + extraCardH + 70);
      canvas.width = W;
      canvas.height = H;

      ctx.fillStyle = themeStyle.hexBg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = themeStyle.hexBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(12, 12, W - 24, H - 24);

      // Circular avatar (live same-origin image OR custom upload OR monogram fallback)
      const ax = padding + 36;
      const ay = padding + 36;
      let drewImg = false;
      if (activeAvatar) {
        try {
          const avatarImg = await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = activeAvatar;
          });
          ctx.save();
          ctx.beginPath();
          ctx.arc(ax, ay, 36, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(avatarImg, ax - 36, ay - 36, 72, 72);
          ctx.restore();
          drewImg = true;
        } catch {
          drewImg = false;
        }
      }
      if (!drewImg) {
        ctx.fillStyle = "#1d9bf0";
        ctx.beginPath();
        ctx.arc(ax, ay, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 32px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((name[0] || "S").toUpperCase(), ax, ay + 1);
      }

      // Author text
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = themeStyle.hexText;
      ctx.font = "700 26px -apple-system, sans-serif";
      ctx.fillText(name || "Shuv", padding + 92, padding + 34);
      ctx.fillStyle = themeStyle.hexMuted;
      ctx.font = "400 22px -apple-system, sans-serif";
      ctx.fillText(handle || "@subh792465", padding + 92, padding + 64);

      // Body copy
      let curY = padding + 124;
      ctx.fillStyle = themeStyle.hexText;
      ctx.font = fontSpec;
      for (const l of lines) {
        ctx.fillText(l, padding, curY);
        curY += 40;
      }

      // Optional Link card box
      if (ogData && !uploadedImage) {
        curY += 16;
        ctx.strokeStyle = themeStyle.hexBorder;
        ctx.fillStyle = themeStyle.hexCardBg;
        ctx.fillRect(padding, curY, maxTextW, 130);
        ctx.strokeRect(padding, curY, maxTextW, 130);
        ctx.fillStyle = themeStyle.hexMuted;
        ctx.font = "400 20px -apple-system, sans-serif";
        ctx.fillText(ogData.domain, padding + 24, curY + 42);
        ctx.fillStyle = themeStyle.hexText;
        ctx.font = "600 24px -apple-system, sans-serif";
        ctx.fillText(ogData.title.slice(0, 62), padding + 24, curY + 78);
        ctx.fillStyle = themeStyle.hexMuted;
        ctx.font = "400 19px -apple-system, sans-serif";
        ctx.fillText(ogData.description.slice(0, 74), padding + 24, curY + 110);
      }

      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "x-card-preview.png";
      a.click();
      setExportStatus("Downloaded x-card-preview.png");
      window.setTimeout(() => setExportStatus(null), 2400);
    } catch {
      setExportStatus("Could not export PNG.");
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={avatarFileRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
        aria-label="Upload custom X profile photo"
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
            Tool 02
          </p>
          <h1 className="mt-1 font-serif text-[2rem] font-normal tracking-tight text-neutral-900">
            X Card Preview
          </h1>
          <p className="mt-1 max-w-xl text-[15px] text-neutral-500">
            Write a post to see how it looks on X with your live profile photo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-current/20 p-0.5 font-mono text-[10.5px]">
            {(["light", "dim", "dark"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setCardTheme(t)}
                className={`rounded-full px-2.5 py-0.5 uppercase tracking-[0.08em] ${
                  cardTheme === t ? "bg-current/15 font-semibold" : "opacity-65 hover:opacity-100"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportCardPng}
            className="rounded-full bg-accent px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-bg transition-opacity hover:opacity-90"
          >
            Export PNG
          </button>
        </div>
      </div>

      {exportStatus && (
        <p className="font-mono text-[11.5px] text-accent">{exportStatus}</p>
      )}

      {/* Split-screen Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-4 rounded-2xl border border-current/15 bg-current/[0.025] p-4 sm:p-5 lg:col-span-5">
          {/* Live Profile Photo Sync Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-current/[0.12] bg-current/[0.03] px-3 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                title="Click to upload a custom avatar override"
                className="relative size-9 shrink-0 overflow-hidden rounded-full bg-[#1d9bf0] text-sm font-bold text-white ring-1 ring-current/20"
              >
                {activeAvatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={activeAvatar}
                    alt="Profile avatar"
                    onLoad={() => {
                      if (!customAvatar) setAvatarSyncLabel("Synced live from X");
                    }}
                    onError={() => {
                      if (!customAvatar) {
                        setAvatarFailed(true);
                        setAvatarSyncLabel("Offline / fallback monogram");
                      }
                    }}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="grid size-full place-items-center font-serif">
                    {(name[0] || "S").toUpperCase()}
                  </span>
                )}
              </button>
              <div className="min-w-0">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] opacity-55">
                  Profile Photo
                </p>
                <p className="truncate font-mono text-[10.5px] opacity-85">
                  {avatarSyncLabel}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => avatarFileRef.current?.click()}
                className="rounded-md border border-current/20 px-2 py-0.5 hover:bg-current/[0.08]"
              >
                Upload
              </button>
              {customAvatar ? (
                <button
                  type="button"
                  onClick={clearAvatarOverride}
                  className="rounded-md border border-current/20 px-2 py-0.5 opacity-80 hover:opacity-100"
                >
                  Use live
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAvatarFailed(false);
                    setAvatarSyncTick((t) => t + 1);
                  }}
                  className="rounded-md border border-current/20 px-2 py-0.5 hover:bg-current/[0.08]"
                >
                  Sync
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-[12px]">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] opacity-65">
                Display Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-black/20 bg-white/75 px-2.5 py-1.5 text-[13px] text-[#111] focus:border-accent focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-[12px]">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] opacity-65">
                Handle
              </span>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full rounded-lg border border-black/20 bg-white/75 px-2.5 py-1.5 text-[13px] text-[#111] focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={(e) => setVerified(e.target.checked)}
                  className="accent-accent"
                />
                <span>Verified</span>
              </label>
              <label className="flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showThread}
                  onChange={(e) => setShowThread(e.target.checked)}
                  className="accent-accent"
                />
                <span>Thread reply</span>
              </label>
            </div>

            <span
              className={`font-mono text-[11px] tabular-nums ${
                chars > 280 ? "font-semibold text-amber-600" : "opacity-65"
              }`}
            >
              {chars} / 280 {hitsFold ? "· Fold triggers" : ""}
            </span>
          </div>

          <textarea
            rows={5}
            value={copy}
            onChange={(e) => setCopy(e.target.value)}
            aria-label="X post copy"
            placeholder="Write your X post..."
            className="w-full rounded-xl border border-black/20 bg-white/80 p-3 text-[13.5px] leading-relaxed text-[#111] focus:border-accent focus:outline-none"
          />

          {showThread && (
            <textarea
              rows={2}
              value={replyCopy}
              onChange={(e) => setReplyCopy(e.target.value)}
              aria-label="Follow-up reply copy"
              placeholder="Write follow-up thread reply..."
              className="w-full rounded-xl border border-black/20 bg-white/80 p-2.5 text-[12.5px] leading-relaxed text-[#111] focus:border-accent focus:outline-none"
            />
          )}

          {hitsFold && (
            <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 font-mono text-[11px] text-amber-600">
              Timeline fold warning: copy exceeds ~280 chars or 4 lines and will collapse behind &ldquo;Show more&rdquo;.
            </div>
          )}

          {/* Media + OG Link Card Tester */}
          <div className="space-y-2 border-t border-current/15 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-current/25 px-2.5 py-1 font-mono text-[11px] hover:bg-current/[0.06]"
              >
                {uploadedImage ? "Change Image" : "+ Attach Image"}
              </button>
              {uploadedImage && (
                <button
                  type="button"
                  onClick={() => setUploadedImage(null)}
                  className="rounded-lg border border-red-400/40 px-2.5 py-1 font-mono text-[11px] text-red-600"
                >
                  Remove Image
                </button>
              )}
            </div>

            <div className="pt-1">
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] opacity-65">
                URL Link Card Tester (OG Tags)
              </p>
              <div className="flex gap-1.5">
                <input
                  type="url"
                  value={ogUrlInput}
                  onChange={(e) => setOgUrlInput(e.target.value)}
                  placeholder="https://example.com"
                  className="min-w-0 flex-1 rounded-lg border border-black/20 bg-white/80 px-2.5 py-1.5 text-[12.5px] text-[#111] focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  disabled={ogLoading}
                  onClick={() => void fetchOgCard()}
                  className="shrink-0 rounded-lg border border-current/25 bg-current/[0.08] px-3 py-1.5 font-mono text-[11px] font-semibold hover:bg-current/[0.14] disabled:opacity-50"
                >
                  {ogLoading ? "..." : "Fetch OG"}
                </button>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    setOgUrlInput("https://shuv-ml.vercel.app");
                    void fetchOgCard("https://shuv-ml.vercel.app");
                  }}
                  className="rounded border border-current/15 px-1.5 py-0.5 opacity-70 hover:opacity-100"
                >
                  shuv-ml.vercel.app
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOgUrlInput("https://github.com/suvendu-2006");
                    void fetchOgCard("https://github.com/suvendu-2006");
                  }}
                  className="rounded border border-current/15 px-1.5 py-0.5 opacity-70 hover:opacity-100"
                >
                  github.com/suvendu-2006
                </button>
                {ogData && (
                  <button
                    type="button"
                    onClick={() => {
                      setOgData(null);
                      setOgError(null);
                    }}
                    className="ml-auto text-red-500 hover:underline"
                  >
                    Clear card
                  </button>
                )}
              </div>
              {ogError && (
                <p className="mt-1 font-mono text-[10.5px] text-red-600">{ogError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Floating Pixel-Accurate X Card */}
        <div className="flex items-start justify-center lg:col-span-7">
          <div
            className={`w-full max-w-[560px] rounded-2xl border p-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] transition-colors sm:p-5 ${themeStyle.card}`}
          >
            {/* Card header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-[#1d9bf0] font-serif text-base font-bold text-white">
                  {activeAvatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={activeAvatar}
                      alt={name || "Profile"}
                      onError={() => {
                        if (!customAvatar) setAvatarFailed(true);
                      }}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="grid size-full place-items-center">
                      {(name[0] || "S").toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-[15px] font-bold leading-tight">
                      {name || "Shuv"}
                    </span>
                    {verified && (
                      <svg viewBox="0 0 22 22" className="size-4 text-[#1d9bf0]" fill="currentColor" aria-label="Verified">
                        <path d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z" />
                      </svg>
                    )}
                  </div>
                  <p className={`text-[13.5px] ${themeStyle.subtle}`}>
                    {handle || "@subh792465"}
                  </p>
                </div>
              </div>
              <span className="text-lg font-bold">𝕏</span>
            </div>

            {/* Post body + fold indicator */}
            <p className="mt-3.5 whitespace-pre-wrap text-[15px] leading-[1.45]">
              {displayedCopy || "Your X post preview appears here..."}
            </p>
            {hitsFold && (
              <button
                type="button"
                onClick={() => setShowExpanded((v) => !v)}
                className="mt-1 text-[14px] text-[#1d9bf0] hover:underline"
              >
                {showExpanded ? "Show less" : "Show more"}
              </button>
            )}

            {/* Uploaded media */}
            {uploadedImage && (
              <div className={`mt-3 overflow-hidden rounded-2xl border ${themeStyle.divider}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedImage}
                  alt="Attached preview"
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}

            {/* OG Link Card */}
            {ogData && !uploadedImage && (
              <a
                href={ogData.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-3 block overflow-hidden rounded-2xl border transition-opacity hover:opacity-95 ${
                  cardTheme === "light"
                    ? "border-[#cfd9de] bg-[#f7f9f9]"
                    : cardTheme === "dim"
                      ? "border-[#38444d] bg-[#192734]"
                      : "border-[#2f3336] bg-[#16181c]"
                }`}
              >
                {ogData.image && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={ogData.image}
                    alt={ogData.title}
                    className="max-h-56 w-full object-cover"
                  />
                )}
                <div className="p-3">
                  <p className={`text-[12px] ${themeStyle.subtle}`}>
                    {ogData.domain}
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold leading-snug">
                    {ogData.title}
                  </p>
                  {ogData.description && (
                    <p className={`mt-0.5 line-clamp-2 text-[12.5px] ${themeStyle.subtle}`}>
                      {ogData.description}
                    </p>
                  )}
                </div>
              </a>
            )}

            {/* Timestamp + engagement icons */}
            <div className={`mt-3.5 border-t pt-3 ${themeStyle.divider}`}>
              <div className={`flex items-center justify-between text-[12.5px] ${themeStyle.subtle}`}>
                <span>Now · Preview</span>
                <span className="font-mono text-[11px]">Live card</span>
              </div>
              <div className={`mt-2.5 flex items-center justify-between border-t pt-2.5 text-[12px] ${themeStyle.divider} ${themeStyle.subtle}`}>
                <span>💬 12</span>
                <span>↻ 8</span>
                <span>♡ 94</span>
                <span>🔖 19</span>
                <span>↗</span>
              </div>
            </div>

            {/* Optional Thread Reply Preview */}
            {showThread && (
              <div className={`mt-3 flex gap-3 border-t pt-3 ${themeStyle.divider}`}>
                <div className="flex flex-col items-center">
                  <div className="relative size-8 shrink-0 overflow-hidden rounded-full bg-[#1d9bf0] text-xs font-bold text-white">
                    {activeAvatar ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={activeAvatar} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="grid size-full place-items-center font-serif">
                        {(name[0] || "S").toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13.5px]">
                    <span className="font-bold">{name || "Shuv"}</span>
                    <span className={themeStyle.subtle}>{handle || "@subh792465"}</span>
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-[14px] leading-snug">
                    {replyCopy || "Thread follow-up..."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. READING STACK — Physical Digital Bookshelf & Anti-Goodreads Index Cards
   ============================================================================ */

const BOOK_CATEGORIES: ReadonlyArray<"All" | ReadingCategory> = [
  "All",
  "Philosophy",
  "Literature",
  "Papers",
  "Non-Fiction",
];

export function ReadingStackTool() {
  const [category, setCategory] = useState<"All" | ReadingCategory>("All");
  const [selected, setSelected] = useState<ReadingStackBook>(READING_STACK[0]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-4">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] opacity-55">
            Archive No. 04 · Anti-Goodreads Shelf
          </p>
          <h1 className="mt-1 font-serif text-[1.85rem] font-normal tracking-tight">
            Reading Stack
          </h1>
          <p className="mt-1 max-w-xl text-[0.92em] opacity-75">
            Zero star ratings, zero dry book reports. Pull any spine off the shelf for the sharp one-liner and quote.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter bookshelf">
          {BOOK_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-all ${
                  active
                    ? "border-current bg-current/[0.12] font-semibold"
                    : "border-current/20 opacity-65 hover:opacity-100"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Physical Bookshelf Row */}
      <div className="overflow-x-auto pt-4">
        <div className="inline-flex min-w-full flex-col">
          <div className="flex items-end justify-center gap-1.5 px-4 sm:gap-2.5">
            {READING_STACK.map((book) => {
              const matches = category === "All" || book.category === category;
              const isSelected = selected.id === book.id;
              const fontClass =
                book.fontStyle === "mono"
                  ? "font-mono"
                  : book.fontStyle === "sans"
                    ? "font-sans"
                    : "font-serif";
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelected(book)}
                  aria-label={`${book.title} by ${book.author}`}
                  style={{
                    height: `${book.heightPx}px`,
                    width: `${book.widthPx}px`,
                    backgroundColor: book.spineColor,
                    color: book.textColor,
                  }}
                  className={`group relative flex shrink-0 flex-col items-center justify-between rounded-t-[4px] border border-black/20 px-1 py-3 shadow-[2px_0_8px_rgba(0,0,0,0.16)] transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isSelected
                      ? "-translate-y-4 ring-2 ring-accent"
                      : "hover:-translate-y-3 hover:-rotate-1"
                  } ${matches ? "opacity-100" : "opacity-20 saturate-[0.3]"}`}
                >
                  <span
                    className="h-1 w-4/5 rounded-full"
                    style={{ backgroundColor: book.accentColor }}
                  />
                  <span
                    style={{ writingMode: "vertical-rl" }}
                    className={`${fontClass} rotate-180 truncate text-[11px] font-medium tracking-[0.03em]`}
                  >
                    {book.title}
                  </span>
                  <span className="font-mono text-[8px] opacity-65">
                    {book.year.slice(-4)}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Architectural shelf plank */}
          <div className="h-3 w-full rounded-full border-t border-black/15 bg-gradient-to-b from-[#d6c7b2] to-[#b59f84] shadow-md" />
        </div>
      </div>

      {/* Library Index Card for Selected Book */}
      <div className="rounded-2xl border border-current/20 bg-current/[0.03] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-current/[0.12] pb-3">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] opacity-60">
              {selected.category} · {selected.author} · {selected.year}
            </p>
            <h2 className="mt-1 font-serif text-[1.45rem] font-semibold">
              {selected.title}
            </h2>
          </div>
          <span className="rounded-full border border-accent/45 bg-accent/15 px-3 py-1 font-mono text-[11px] font-semibold text-accent">
            {selected.statusTag}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">
              Honest Verdict
            </p>
            <p className="mt-1.5 text-[0.98em] leading-relaxed">
              {selected.verdict}
            </p>
          </div>
          <div className="border-l-2 border-accent/50 pl-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-55">
              Standout Line
            </p>
            <blockquote className="mt-1.5 font-serif text-[1.02rem] italic leading-relaxed opacity-90">
              &ldquo;{selected.quote}&rdquo;
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. RCB COPIUM METER — Deadpan Scientific Qualification Optimism Gauge
   ============================================================================ */

interface CopiumScenario {
  id: string;
  label: string;
  pos: number;
  matchesLeft: number;
  nrr: number;
  teamsMustLose: number;
}

const COPIUM_SCENARIOS: ReadonlyArray<CopiumScenario> = [
  {
    id: "opening",
    label: "Opening Match Hype",
    pos: 2,
    matchesLeft: 13,
    nrr: 0.45,
    teamsMustLose: 0,
  },
  {
    id: "collapse",
    label: "Mid-Season Collapse",
    pos: 8,
    matchesLeft: 5,
    nrr: -0.68,
    teamsMustLose: 3,
  },
  {
    id: "miracle",
    label: "1% Qualification Miracle",
    pos: 9,
    matchesLeft: 2,
    nrr: -1.15,
    teamsMustLose: 5,
  },
];

function diagnoseCopium(score: number): { label: string; note: string; color: string } {
  if (score <= 20) {
    return {
      label: "Suspiciously Optimistic",
      note: "Mathematically calm. Enjoy it before the powerplay starts.",
      color: "#16a34a",
    };
  }
  if (score <= 45) {
    return {
      label: "Controlled Hopium",
      note: "Still pretending it is strictly about process, not net run rate.",
      color: "#ca8a04",
    };
  }
  if (score <= 72) {
    return {
      label: "Calculator Open on Desk",
      note: "Checking weather radar and opponent batting averages at 11 PM.",
      color: "#ea580c",
    };
  }
  return {
    label: 'Peak "Ee Sala Cup Namde" Territory',
    note: "Zero statistical humility left. 18 years of faith validated in 2025 anyway.",
    color: "#dc2626",
  };
}

export function RcbCopiumMeterTool() {
  const [pos, setPos] = useState(8);
  const [matchesLeft, setMatchesLeft] = useState(5);
  const [nrr, setNrr] = useState(-0.68);
  const [teamsMustLose, setTeamsMustLose] = useState(3);

  const score = useMemo(() => {
    const posTerm = ((pos - 1) / 9) * 32;
    const remTerm = ((14 - matchesLeft) / 14) * 20;
    const nrrTerm = Math.max(0, (0.8 - nrr) / 3.3) * 23;
    const dominoTerm = (teamsMustLose / 6) * 25;
    return Math.max(4, Math.min(100, Math.round(posTerm + remTerm + nrrTerm + dominoTerm)));
  }, [pos, matchesLeft, nrr, teamsMustLose]);

  const diag = diagnoseCopium(score);

  // SVG Semi-circle gauge geometry
  const radius = 110;
  const arcLen = Math.PI * radius;
  const dashOffset = arcLen * (1 - score / 100);
  const needleDeg = -90 + (score / 100) * 180;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-4">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] opacity-55">
            Laboratory Instrument · Unit RCB-18
          </p>
          <h1 className="mt-1 font-serif text-[1.85rem] font-normal tracking-tight">
            RCB Copium Meter
          </h1>
          <p className="mt-1 max-w-xl text-[0.92em] opacity-75">
            Deadpan seasonal telemetry estimating the exact optimism dose needed to survive the IPL points table.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COPIUM_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setPos(sc.pos);
                setMatchesLeft(sc.matchesLeft);
                setNrr(sc.nrr);
                setTeamsMustLose(sc.teamsMustLose);
              }}
              className="rounded-lg border border-current/20 px-2.5 py-1 font-mono text-[10.5px] transition-colors hover:bg-current/[0.08]"
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Centerpiece Gauge */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-current/20 bg-current/[0.025] p-6 text-center lg:col-span-6">
          <svg
            viewBox="0 0 280 165"
            className="w-full max-w-[300px] overflow-visible"
            aria-label={`Copium index ${score} percent`}
          >
            {/* Background track */}
            <path
              d="M 30 140 A 110 110 0 0 1 250 140"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="18"
              strokeLinecap="round"
            />
            {/* Dynamic active arc */}
            <path
              d="M 30 140 A 110 110 0 0 1 250 140"
              fill="none"
              stroke={diag.color}
              strokeWidth="18"
              strokeLinecap="round"
              strokeDasharray={arcLen}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 260ms ease-out, stroke 260ms ease" }}
            />
            {/* Rotating precision needle */}
            <g
              transform={`translate(140, 140) rotate(${needleDeg})`}
              style={{ transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)" }}
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="-92"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="0" cy="0" r="7" fill="currentColor" />
            </g>
            <text
              x="140"
              y="124"
              textAnchor="middle"
              className="fill-current font-mono text-[28px] font-bold"
            >
              {score}%
            </text>
          </svg>

          <p
            className="mt-2 font-serif text-[1.28rem] font-semibold"
            style={{ color: diag.color }}
          >
            {diag.label}
          </p>
          <p className="mt-1 max-w-sm text-[0.88em] opacity-75">{diag.note}</p>

          <div className="mt-4 grid w-full grid-cols-1 gap-2.5 border-t border-current/[0.12] pt-3 font-mono text-[10.5px] sm:grid-cols-3 sm:gap-2">
            <div>
              <p className="opacity-55">Calc Tabs</p>
              <p className="mt-0.5 font-semibold">{Math.max(1, Math.round(score / 7))}</p>
            </div>
            <div>
              <p className="opacity-55">Heart Rate</p>
              <p className="mt-0.5 font-semibold">{72 + Math.round(score * 0.68)} bpm</p>
            </div>
            <div>
              <p className="opacity-55">Trophy Status</p>
              <p className="mt-0.5 font-semibold text-emerald-600">2025 Won ✓</p>
            </div>
          </div>
        </div>

        {/* Variable Sliders */}
        <div className="space-y-4 rounded-2xl border border-current/20 bg-current/[0.025] p-5 lg:col-span-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-60">
            Seasonal Input Parameters
          </p>

          {[
            {
              label: "Current Table Position",
              display: `#${pos}`,
              min: 1,
              max: 10,
              step: 1,
              value: pos,
              set: setPos,
            },
            {
              label: "Matches Remaining",
              display: `${matchesLeft}`,
              min: 0,
              max: 14,
              step: 1,
              value: matchesLeft,
              set: setMatchesLeft,
            },
            {
              label: "Net Run Rate (NRR)",
              display: `${nrr >= 0 ? "+" : ""}${nrr.toFixed(2)}`,
              min: -2.5,
              max: 2.5,
              step: 0.05,
              value: nrr,
              set: setNrr,
            },
            {
              label: "Other Teams That Must Lose Simultaneously",
              display: `${teamsMustLose} teams`,
              min: 0,
              max: 6,
              step: 1,
              value: teamsMustLose,
              set: setTeamsMustLose,
            },
          ].map((ctrl) => (
            <label key={ctrl.label} className="block space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium">{ctrl.label}</span>
                <span className="font-mono text-[11.5px] font-semibold tabular-nums">
                  {ctrl.display}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#dc2626]"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
