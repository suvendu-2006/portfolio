"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SHAPE_DIMENSIONS,
  SHAPE_MINDS,
  SPECIMEN_PIGMENTS,
  ShapeMind,
  getTraitColor,
} from "@/data/shape-of-minds";
import {
  buildFullDatasetMarkdown,
  buildPersonMarkdown,
} from "@/lib/shape-of-minds-store";
import { setStudioSpace } from "@/lib/scene-studio";

const SERIF_STACK =
  '"Hoefler Text", Georgia, "Iowan Old Style", "Times New Roman", serif';

const COLLAGE_SPRITES = Array.from(
  { length: 16 },
  (_, idx) => `/images/shape-nodes/n${String(idx + 1).padStart(2, "0")}.png`,
);

const SELECTED_MIND_EVENT = "shuv-shape-focus-mind";
let pendingFocusMindId: string | null = null;

export function focusMindInSwarm(mindId: string) {
  pendingFocusMindId = mindId;
  try {
    window.sessionStorage.setItem("shuv_shape_selected_mind", mindId);
    window.dispatchEvent(new CustomEvent(SELECTED_MIND_EVENT, { detail: mindId }));
  } catch {
    /* noop */
  }
  setStudioSpace("playground:shape-of-minds");
}

export function consumeFocusedMindId(): string | null {
  if (pendingFocusMindId) {
    const id = pendingFocusMindId;
    pendingFocusMindId = null;
    return id;
  }
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem("shuv_shape_selected_mind");
  } catch {
    return null;
  }
}

export function openPersonMarkdownDoc(mindId: string) {
  try {
    window.sessionStorage.setItem("shuv_shape_md_person", mindId);
  } catch {
    /* noop */
  }
  setStudioSpace("playground:data-md");
}

function downloadMarkdownFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function FolioHeaderBar({
  activeSpace,
}: {
  activeSpace:
    | "playground:highlights"
    | "playground:design-md"
    | "playground:data-md"
    | "playground:imagination";
}) {
  const links: ReadonlyArray<{
    id:
      | "playground:shape-of-minds"
      | "playground:highlights"
      | "playground:design-md"
      | "playground:data-md"
      | "playground:imagination";
    label: string;
  }> = [
    { id: "playground:shape-of-minds", label: "Shape of Minds" },
    { id: "playground:highlights", label: "Highlights" },
    { id: "playground:design-md", label: "shape-of-minds-design.md" },
    { id: "playground:data-md", label: "shape-of-minds-data.md" },
    { id: "playground:imagination", label: "Imagination Engineering" },
  ];

  return (
    <header className="border-b border-[#3D372B]/[0.14] pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setStudioSpace("playground:shape-of-minds")}
          className="text-[13px] font-normal text-[#3D372B] underline-offset-4 hover:underline"
        >
          ← Back to Butterfly Swarm
        </button>
        <button
          type="button"
          onClick={() => setStudioSpace("home")}
          className="text-[13px] font-normal text-[#3D372B] underline-offset-4 hover:underline"
        >
          Back to Journal
        </button>
      </div>
      <nav
        aria-label="Shape of Minds files"
        className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] font-normal text-[#3D372B]"
      >
        {links.map((item) => {
          const active = item.id === activeSpace;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStudioSpace(item.id)}
              className={`bg-transparent p-0 font-normal text-[#3D372B] transition-all ${
                active
                  ? "underline decoration-[#3D372B] decoration-[1px] underline-offset-[4px]"
                  : "hover:underline hover:decoration-[#3D372B]/35 hover:underline-offset-[4px]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

function useLiveMinds(): {
  minds: ReadonlyArray<ShapeMind>;
} {
  return { minds: SHAPE_MINDS };
}

/**
 * Read-only editorial browser for `shape-of-minds-data.md` and each individual `<person>.md` file.
 * Supports full dataset browsing, per-person .md files, search, raw markdown toggle, and copy/download.
 */
export function ShapeOfMindsDataDocView() {
  const { minds } = useLiveMinds();
  const [selectedPersonId, setSelectedPersonId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"rendered" | "raw">("rendered");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const requested = window.sessionStorage.getItem("shuv_shape_md_person");
      if (requested && SHAPE_MINDS.some((m) => m.id === requested)) {
        setSelectedPersonId(requested);
        window.sessionStorage.removeItem("shuv_shape_md_person");
      }
    } catch {
      /* noop */
    }
  }, []);

  const filteredMinds = useMemo(() => {
    const q = search.trim().toLowerCase();
    const baseList =
      selectedPersonId === "all"
        ? minds
        : minds.filter((m) => m.id === selectedPersonId);
    if (!q) return baseList;
    return baseList.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        SHAPE_DIMENSIONS.some(
          (d) =>
            m.dimensions[d.id].note.toLowerCase().includes(q) ||
            m.dimensions[d.id].traits.some((t) => t.toLowerCase().includes(q)),
        ),
    );
  }, [minds, selectedPersonId, search]);

  const activeMind = useMemo(
    () =>
      selectedPersonId === "all"
        ? null
        : minds.find((m) => m.id === selectedPersonId) ?? null,
    [minds, selectedPersonId],
  );

  const activeFileName = activeMind
    ? `${activeMind.id}.md`
    : "shape-of-minds-data.md";

  const activeMarkdownText = useMemo(() => {
    if (activeMind) return buildPersonMarkdown(activeMind);
    return buildFullDatasetMarkdown(minds);
  }, [activeMind, minds]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeMarkdownText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* noop */
    }
  };

  return (
    <div
      className="shape-of-minds-folio min-h-screen w-full bg-[#F1E3C4] px-5 py-7 text-[#3D372B] sm:px-10 md:px-14"
      style={{
        fontFamily: SERIF_STACK,
        fontWeight: 400,
        backgroundImage:
          "radial-gradient(ellipse at 50% 35%, rgba(248, 238, 214, 0.72) 0%, rgba(228, 209, 172, 0.48) 100%)",
      }}
    >
      <div className="mx-auto max-w-[1040px] space-y-6 pb-20">
        <FolioHeaderBar activeSpace="playground:data-md" />

        {/* Document Header */}
        <div className="flex flex-col gap-4 border-b border-[#3D372B]/[0.14] pb-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-[1.95rem] font-normal leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              {activeFileName}
            </h1>
            <p className="text-[14px] leading-relaxed">
              {activeMind
                ? `Individual research file for ${activeMind.name} (${activeMind.dates}) across all ${SHAPE_DIMENSIONS.length} dimensions.`
                : `Complete research ledger across all ${minds.length} collected minds and ${SHAPE_DIMENSIONS.length} dimensions. Click any mind below to open their individual .md file.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <button
              type="button"
              onClick={() =>
                setViewMode((v) => (v === "rendered" ? "raw" : "rendered"))
              }
              className="border border-[#3D372B]/20 bg-[#F6EFDD]/60 px-3 py-1.5 text-[#3D372B] hover:bg-[#F6EFDD]"
            >
              {viewMode === "rendered" ? "View raw .md" : "View rendered folio"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="border border-[#3D372B]/20 bg-[#F6EFDD]/60 px-3 py-1.5 text-[#3D372B] hover:bg-[#F6EFDD]"
            >
              {copied ? "Copied .md" : "Copy .md"}
            </button>
            <button
              type="button"
              onClick={() =>
                downloadMarkdownFile(activeFileName, activeMarkdownText)
              }
              className="border border-[#3D372B]/20 bg-[#F6EFDD]/60 px-3 py-1.5 text-[#3D372B] hover:bg-[#F6EFDD]"
            >
              Download {activeFileName}
            </button>
          </div>
        </div>

        {/* Per-Person .md Selector Strip + Search */}
        <div className="space-y-3 border-b border-[#3D372B]/[0.14] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[13.5px]">
              Markdown files ({minds.length} individual .md + master data.md):
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search minds, traits, or notes..."
              aria-label="Filter Shape of Minds dataset"
              className="w-full border border-[#3D372B]/20 bg-[#F6EFDD]/65 px-3 py-1.5 text-[13px] text-[#3D372B] placeholder:text-[#3D372B]/50 focus:border-[#3D372B]/50 focus:outline-none sm:w-[270px]"
            />
          </div>

          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px]">
            <button
              type="button"
              onClick={() => setSelectedPersonId("all")}
              className={`bg-transparent p-0 text-[#3D372B] ${
                selectedPersonId === "all"
                  ? "underline decoration-[#3D372B] underline-offset-[4px]"
                  : "hover:underline hover:decoration-[#3D372B]/35 hover:underline-offset-[4px]"
              }`}
            >
              All ({minds.length}) · shape-of-minds-data.md
            </button>
            {minds.map((m) => {
              const active = selectedPersonId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedPersonId(m.id)}
                  className={`bg-transparent p-0 text-[#3D372B] ${
                    active
                      ? "underline decoration-[#3D372B] underline-offset-[4px]"
                      : "hover:underline hover:decoration-[#3D372B]/35 hover:underline-offset-[4px]"
                  }`}
                >
                  {m.id}.md
                </button>
              );
            })}
          </div>
        </div>

        {/* Raw Markdown Source View OR Structured Editorial Folio View */}
        {viewMode === "raw" ? (
          <pre className="overflow-x-auto border border-[#3D372B]/[0.14] bg-[#F6EFDD]/75 p-5 font-mono text-[12.5px] leading-[1.65] text-[#3D372B]">
            {activeMarkdownText}
          </pre>
        ) : (
          <div className="space-y-12">
            {filteredMinds.length === 0 ? (
              <p className="py-10 text-[14.5px]">
                No matching personalities or traits found for that filter.
              </p>
            ) : (
              filteredMinds.map((mind) => (
                <section
                  key={mind.id}
                  id={mind.id}
                  className="space-y-5 border-b border-[#3D372B]/[0.14] pb-10 last:border-b-0"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={mind.portrait}
                        alt={mind.name}
                        className="h-[96px] w-[80px] shrink-0 border border-[#3D372B]/15 object-cover object-[center_20%]"
                      />
                      <div className="space-y-1">
                        <h2 className="text-[1.55rem] font-normal leading-tight text-[#3D372B]">
                          {mind.name}
                        </h2>
                        <p className="text-[13.5px] text-[#3D372B]">
                          {mind.dates} · {mind.role}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[12.5px]">
                          <button
                            type="button"
                            onClick={() => setSelectedPersonId(mind.id)}
                            className="underline decoration-[#3D372B]/35 underline-offset-4 hover:decoration-[#3D372B]"
                          >
                            {mind.id}.md
                          </button>
                          <button
                            type="button"
                            onClick={() => focusMindInSwarm(mind.id)}
                            className="underline decoration-[#3D372B]/35 underline-offset-4 hover:decoration-[#3D372B]"
                          >
                            Locate in butterfly swarm ↗
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadMarkdownFile(
                                `${mind.id}.md`,
                                buildPersonMarkdown(mind),
                              )
                            }
                            className="underline decoration-[#3D372B]/35 underline-offset-4 hover:decoration-[#3D372B]"
                          >
                            Download .md
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* All 16 Dimensions Grid cleanly presented for this Mind */}
                  <div className="grid grid-cols-1 gap-x-10 gap-y-6 pt-2 md:grid-cols-2">
                    {SHAPE_DIMENSIONS.map((dim) => {
                      const entry = mind.dimensions[dim.id];

                      return (
                        <div
                          key={dim.id}
                          className="space-y-1.5 border-t border-[#3D372B]/[0.1] pt-3"
                        >
                          <div>
                            <span className="text-[14.5px] text-[#3D372B] underline decoration-[#3D372B]/35 underline-offset-4">
                              {dim.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px]">
                            {entry.traits.map((t) => (
                              <span
                                key={t}
                                className="inline-flex items-center gap-1.5"
                              >
                                <span
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full"
                                  style={{
                                    backgroundColor: getTraitColor(t),
                                  }}
                                />
                                <span>{t}</span>
                              </span>
                            ))}
                          </div>
                          <p className="text-[13.5px] leading-[1.58] text-[#3D372B]">
                            {entry.note}
                          </p>
                          <div className="flex flex-wrap gap-3 text-[12px]">
                            {entry.sources.map((s) => (
                              <a
                                key={s.url}
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#3D372B] underline-offset-2 hover:underline"
                              >
                                {s.label}
                              </a>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * `shape-of-minds-design.md` — Editorial architecture specification matching evebouffard.com/shape-of-minds-design.
 */
export function ShapeOfMindsDesignDocView() {
  const [copied, setCopied] = useState(false);

  const designMarkdown = `# Shape of Minds — design language

A decomposition of the lepidopterist folio reference images and WebGL PaperTexture architecture, written as the design source-of-truth for Shuv's Shape of Minds space.

## 0. Non-negotiable rules

1. **One font, page-wide.** Everything — DOM chrome, canvas labels, axes, and drawers — is set in the old-style serif stack (\`"Hoefler Text", Georgia, "Iowan Old Style", "Times New Roman", serif\`). Only the compact dark hover tooltips use UI sans for legibility.
2. **Zero bold, anywhere.** Every typographic hierarchy step uses regular weight 400. Active states and emphasis rely solely on underline, size, or negative space.
3. **One ink.** All text sits on \`#3D372B\`. Hairline dividers use \`rgba(61, 55, 43, 0.14)\`.
4. **No floating cards.** Controls dock edge-to-edge as frosted full-height aged paper panels (\`52px\` right icon strip + \`320px\` inspector drawer).
5. **No italics.** Pure upright literary plate engraving style.
6. **Bare axis toggles.** Dimension words carry zero box borders, fills, or pills — just underline + dictionary tooltip on hover.
7. **Pigment strictly on specimens and trait dots.** Connecting filaments stay subtle warm gold \`#C9B46A\` over paper.

## 1. Color & Living Paper Shader

- Paper base: \`#EFE6D0\` (lit center \`#F6EFDD\`)
- Paper fold / aged vignette edge: \`#E6DABD\`
- Single ink: \`#3D372B\`
- Filament threads: \`rgba(186, 160, 74, 0.25–0.72)\`
- Living WebGL GLSL shader controls: \`Base colour\`, \`Fold colour\`, \`Contrast (1.00)\`, \`Roughness (0.40)\`, \`Fiber (0.30)\`, \`Fiber size (0.20)\`, \`Crumples (0.30)\`, \`Crumple size (0.35)\`, \`Folds (0.65)\`, \`Fade (0.00)\`, \`Drops (0.20)\`, \`Fold count (5)\`, \`Scale (0.60)\`, \`Seed (6)\`.

## 2. 3D Agent Swarm & Elevated Outliers

- All 30 approved minds spin smoothly around a vertical 3D Y-axis with continuous wing flutter and spring clustering.
- Minds most emblematic or rare along the active Dimension rise upward into clear space above the main lower swarm while trailing golden filament branches down to shared hubs.
- Hovering picks up a specimen (\`1.25x\` scale, faded neighbors); clicking pins their full research profile and \`<id>.md\` link.

## 3. Portraits & Specimens

- 16 transparent vintage natural-history butterfly/moth plates extracted onto anti-aliased RGBA sprites (\`/images/shape-nodes/n01.png\` – \`n16.png\`).
- Portrait frames keep uniform \`5:6\` aspect ratio (\`max-width: 200px\`, \`object-position: center 20%\`) over a 4×4 butterfly plate mosaic placeholder.
`;

  return (
    <div
      className="shape-of-minds-folio min-h-screen w-full bg-[#F1E3C4] px-5 py-7 text-[#3D372B] sm:px-10 md:px-14"
      style={{
        fontFamily: SERIF_STACK,
        fontWeight: 400,
        backgroundImage:
          "radial-gradient(ellipse at 50% 35%, rgba(248, 238, 214, 0.72) 0%, rgba(228, 209, 172, 0.48) 100%)",
      }}
    >
      <div className="mx-auto max-w-[820px] space-y-8 pb-20">
        <FolioHeaderBar activeSpace="playground:design-md" />

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#3D372B]/[0.14] pb-5">
          <div>
            <h1 className="text-[1.95rem] font-normal leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              shape-of-minds-design.md
            </h1>
            <p className="mt-1.5 text-[14px]">
              Specimen · paper · current — complete visual grammar for the butterfly swarm.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(designMarkdown);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }}
            className="border border-[#3D372B]/20 bg-[#F6EFDD]/60 px-3 py-1.5 text-[13px] text-[#3D372B] hover:bg-[#F6EFDD]"
          >
            {copied ? "Copied design.md" : "Copy design.md"}
          </button>
        </div>

        {/* Swatches & Specimen Plates Showcase */}
        <section className="space-y-4">
          <h2 className="text-[1.35rem] font-normal underline decoration-[#3D372B]/35 underline-offset-4">
            Paper, Ink & Naturalist Pigments
          </h2>
          <div className="flex flex-wrap gap-3 text-[12px]">
            {[
              { hex: "#EFE6D0", label: "Paper base" },
              { hex: "#E6DABD", label: "Fold tint" },
              { hex: "#3D372B", label: "Single ink" },
              ...SPECIMEN_PIGMENTS.map((hex, i) => ({
                hex,
                label: `Pigment ${i + 1}`,
              })),
            ].map((s) => (
              <div key={s.hex + s.label} className="flex items-center gap-2 border border-[#3D372B]/15 bg-[#F6EFDD]/50 px-2.5 py-1.5">
                <span
                  aria-hidden="true"
                  className="size-4 border border-[#3D372B]/20"
                  style={{ backgroundColor: s.hex }}
                />
                <span>{s.label} · {s.hex}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-[1.35rem] font-normal underline decoration-[#3D372B]/35 underline-offset-4">
            16 Extracted Specimen Plates (n01–n16)
          </h2>
          <div className="grid grid-cols-4 gap-3 border border-[#3D372B]/[0.14] bg-[#F6EFDD]/45 p-4 sm:grid-cols-8">
            {COLLAGE_SPRITES.map((src, idx) => (
              <div key={src} className="flex flex-col items-center gap-1 py-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Specimen ${idx + 1}`}
                  className="h-12 w-12 object-contain"
                />
                <span className="text-[11px]">n{String(idx + 1).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-t border-[#3D372B]/[0.14] pt-6">
          <h2 className="text-[1.35rem] font-normal underline decoration-[#3D372B]/35 underline-offset-4">
            Full Specification Text
          </h2>
          <pre className="whitespace-pre-wrap border border-[#3D372B]/[0.14] bg-[#F6EFDD]/60 p-5 text-[13.5px] leading-[1.7] text-[#3D372B]">
            {designMarkdown}
          </pre>
        </section>
      </div>
    </div>
  );
}

/**
 * `Highlights` — 16 editorial figure syntheses matching evebouffard.com/shape-of-minds-highlights:
 * warm aged parchment substrate (#EFE6D0), 620px column, 16 distinct rotated butterfly specimens
 * pairing each figure's tags and qualities with clickable specimen names from our 30 minds.
 */
interface HighlightFigure {
  fig: number;
  sprite: string;
  angle: number;
  kicker: string;
  title: string;
  body: string;
  specimens: ReadonlyArray<{ id: string; label: string }>;
  suffixNote?: string;
}

const HIGHLIGHT_FIGURES: ReadonlyArray<HighlightFigure> = [
  {
    fig: 1,
    sprite: "/images/shape-nodes/n04.png",
    angle: -18,
    kicker: "Fig. 1 · Thinking · first-principles 21, contrarian-persistence 9",
    title: "Starting from bedrock physics, never borrowed assumptions",
    body: "Twenty-one of the thirty minds refuse inherited wisdom whenever an assumption can be tested directly. Socrates tore down confident Athenian definitions in person; Alan Turing reduced mind to paper tape and symbols; Jensen Huang and Elon Musk recalculated silicon and rocket costs straight from atomic bills of materials.",
    specimens: [
      { id: "socrates", label: "Socrates" },
      { id: "plato", label: "Plato" },
      { id: "alexander-the-great", label: "Alexander" },
      { id: "alan-turing", label: "Turing" },
      { id: "claude-shannon", label: "Shannon" },
      { id: "jensen-huang", label: "Huang" },
      { id: "elon-musk", label: "Musk" },
    ],
  },
  {
    fig: 2,
    sprite: "/images/shape-nodes/n08.png",
    angle: -7,
    kicker: "Fig. 2 · Thinking + Risks · defied-orthodoxy 14, ai-winter-persistence 4",
    title: "The breakthroughs everyone mocked for twenty years",
    body: "Geoffrey Hinton, Yann LeCun, Yoshua Bengio, and Jürgen Schmidhuber kept debugging backpropagation and convolutional nets across decades when flagship conferences rejected neural network papers on sight. Richard Sutton argued compute beats human hand-coding long before GPUs made scaling obvious.",
    specimens: [
      { id: "geoffrey-hinton", label: "Hinton" },
      { id: "yann-lecun", label: "LeCun" },
      { id: "yoshua-bengio", label: "Bengio" },
      { id: "jurgen-schmidhuber", label: "Schmidhuber" },
      { id: "richard-sutton", label: "Sutton" },
    ],
  },
  {
    fig: 3,
    sprite: "/images/shape-nodes/n02.png",
    angle: 4,
    kicker: "Fig. 3 · Thinking · visual-thinking 7, mental-simulation 4",
    title: "They saw the machine spin before writing one line",
    body: "Nikola Tesla rotated alternating-current armatures mentally for weeks to inspect brush wear before touching brass. John Carmack visualized binary space partitions and ray bounds natively, while Steve Jobs and Fei-Fei Li judged ideas straight through spatial proportion and visual perception.",
    specimens: [
      { id: "nikola-tesla", label: "Tesla" },
      { id: "plato", label: "Plato" },
      { id: "yann-lecun", label: "LeCun" },
      { id: "fei-fei-li", label: "Fei-Fei Li" },
      { id: "john-carmack", label: "Carmack" },
      { id: "steve-jobs", label: "Jobs" },
    ],
  },
  {
    fig: 4,
    sprite: "/images/shape-nodes/n11.png",
    angle: 15,
    kicker: "Fig. 4 · Habits + Quirks · frugal-solitude 8, shed-science 3",
    title: "Outsized systems forged inside tiny austere rooms",
    body: "Marie Curie boiled tons of pitchblende ore inside an unheated leaky Paris shed for four years to isolate milligrams of radium. John Carmack locked himself into quiet hotel rooms with zero internet for Quake sprints; Linus Torvalds still steers the Linux kernel from an ordinary home desk in Portland.",
    specimens: [
      { id: "marie-curie", label: "Curie" },
      { id: "john-carmack", label: "Carmack" },
      { id: "linus-torvalds", label: "Torvalds" },
      { id: "richard-sutton", label: "Sutton" },
    ],
  },
  {
    fig: 5,
    sprite: "/images/shape-nodes/n06.png",
    angle: -10,
    kicker: "Fig. 5 · Routines · walking-inquiry 6, walking-meetings 3",
    title: "Footsteps were the oldest debugger in history",
    body: "Socrates paced Athenian marketplaces barefoot; Alan Turing ran marathon distances between Bletchley Park cryptanalysis shifts; Nikola Tesla conceived the polyphase AC magnetic field sketching vectors in park dirt on a Budapest evening stroll; Steve Jobs walked Palo Alto sidewalks on every major product decision.",
    specimens: [
      { id: "socrates", label: "Socrates" },
      { id: "alan-turing", label: "Turing" },
      { id: "nikola-tesla", label: "Tesla" },
      { id: "steve-jobs", label: "Jobs" },
    ],
  },
  {
    fig: 6,
    sprite: "/images/shape-nodes/n13.png",
    angle: 1,
    kicker: "Fig. 6 · Worldview + Legacy · royalty-free-commons 5, unpatented-science 3",
    title: "Giving the crown jewel away made the world explode",
    body: "Marie Curie refused to patent radium extraction so hospitals everywhere could build cancer clinics free. Tim Berners-Lee convinced CERN to release URLs, HTTP, and HTML royalty-free in 1993; Yann LeCun and Linus Torvalds defended open kernels and weights so no single monopoly could lock up intelligence.",
    specimens: [
      { id: "marie-curie", label: "Curie" },
      { id: "tim-berners-lee", label: "Berners-Lee" },
      { id: "linus-torvalds", label: "Torvalds" },
      { id: "yann-lecun", label: "LeCun" },
      { id: "andrej-karpathy", label: "Karpathy" },
    ],
  },
  {
    fig: 7,
    sprite: "/images/shape-nodes/n09.png",
    angle: 12,
    kicker: "Fig. 7 · Curiosity · cross-domain-leap 9, playful-toys 5",
    title: "Playful side toys seeded billion-dollar fields",
    body: "Claude Shannon built a robotic copper mouse solving relay mazes in 1950 before formalizing cybernetics. Marvin Minsky tinkered with baroque piano fugues and microscopes; Demis Hassabis coded Theme Park at seventeen; Ada Lovelace drafted 'Flyology' at twelve while modeling wing aerodynamics.",
    specimens: [
      { id: "claude-shannon", label: "Shannon" },
      { id: "marvin-minsky", label: "Minsky" },
      { id: "demis-hassabis", label: "Hassabis" },
      { id: "ada-lovelace", label: "Lovelace" },
    ],
  },
  {
    fig: 8,
    sprite: "/images/shape-nodes/n15.png",
    angle: -13,
    kicker: "Fig. 8 · Principles + Craft · defensive-reliability 4, no-happy-paths 4",
    title: "Software fails where optimism stops checking",
    body: "Margaret Hamilton asked what happens if an astronaut accidentally presses prelaunch keys mid-flight—and her priority executive saved Apollo 11 minutes before touchdown. Grace Hopper championed readable English compilers, while Linus Torvalds guards kernel reliability with one iron commandment: never break user space.",
    specimens: [
      { id: "margaret-hamilton", label: "Hamilton" },
      { id: "grace-hopper", label: "Hopper" },
      { id: "linus-torvalds", label: "Torvalds" },
      { id: "john-carmack", label: "Carmack" },
    ],
  },
  {
    fig: 9,
    sprite: "/images/shape-nodes/n03.png",
    angle: -2,
    kicker: "Fig. 9 · Craft · data-before-tweaks 3, empirical-error-analysis 4",
    title: "Inspecting raw data beat clever math tweaks",
    body: "While computer vision starved on tiny 20-class toy datasets, Fei-Fei Li spent years gathering 14 million clean ImageNet photographs—turning AlexNet's 2012 jump possible. Andrew Ng starts debugging every ML model by reading a hundred mislabeled errors by eye before inventing fancier losses.",
    specimens: [
      { id: "fei-fei-li", label: "Fei-Fei Li" },
      { id: "andrew-ng", label: "Andrew Ng" },
      { id: "andrej-karpathy", label: "Karpathy" },
    ],
  },
  {
    fig: 10,
    sprite: "/images/shape-nodes/n07.png",
    angle: 9,
    kicker: "Fig. 10 · Knowledge + Thinking · scaling-laws-and-simplicity 6, clean-code 5",
    title: "Compression and clean scaling beat ornate pipelines",
    body: "Ilya Sutskever saw next-token compression building rich internal world models if trained honestly at scale. Ashish Vaswani stripped slow recurrence out of translation for parallel self-attention, and Andrej Karpathy teaches frontier AI by writing entire Transformers from scratch in one C file.",
    specimens: [
      { id: "ilya-sutskever", label: "Sutskever" },
      { id: "ashish-vaswani", label: "Vaswani" },
      { id: "andrej-karpathy", label: "Karpathy" },
      { id: "richard-sutton", label: "Sutton" },
    ],
  },
  {
    fig: 11,
    sprite: "/images/shape-nodes/n12.png",
    angle: -16,
    kicker: "Fig. 11 · Origins · immigrant-grit 9, underground-or-self-taught 7",
    title: "Blocked doors produced ferocious self-educators",
    body: "Marie Curie studied inside Poland's secret 'Flying University' when women were barred from college; Fei-Fei Li ran a family New Jersey dry-cleaner as a teen; Jensen Huang scrubbed reform-school bathrooms at nine; Elon Musk read through local library shelves in Pretoria before leaving home at seventeen.",
    specimens: [
      { id: "marie-curie", label: "Curie" },
      { id: "fei-fei-li", label: "Fei-Fei Li" },
      { id: "jensen-huang", label: "Huang" },
      { id: "elon-musk", label: "Musk" },
      { id: "andrew-ng", label: "Andrew Ng" },
    ],
  },
  {
    fig: 12,
    sprite: "/images/shape-nodes/n05.png",
    angle: -5,
    kicker: "Fig. 12 · Mentors + Collaboration · unbroken-lineage 8, mentored-successors 10",
    title: "Every giant answered a teacher two centuries back",
    body: "Socrates sharpened Plato; Plato built the Academy; Aristotle tutored young Alexander. Across modern AI, Geoffrey Hinton trained Ilya Sutskever and Yann LeCun; Fei-Fei Li mentored Andrej Karpathy; Andrew Ng trained legions across Stanford and Coursera—proof that breakthroughs travel along living human chains.",
    specimens: [
      { id: "socrates", label: "Socrates" },
      { id: "plato", label: "Plato" },
      { id: "geoffrey-hinton", label: "Hinton" },
      { id: "ilya-sutskever", label: "Sutskever" },
      { id: "fei-fei-li", label: "Fei-Fei Li" },
      { id: "andrew-ng", label: "Andrew Ng" },
    ],
  },
  {
    fig: 13,
    sprite: "/images/shape-nodes/n01.png",
    angle: 6,
    kicker: "Fig. 13 · Quirks · bird-companion-and-threes 1, clock-backwards 1",
    title: "Eccentric rituals protected fierce focus",
    body: "Grace Hopper mounted a wall clock running counter-clockwise so teams stopped repeating 'we always did it this way.' Nikola Tesla circled blocks three times and loved one white Manhattan pigeon gently in old age, while Geoffrey Hinton stood upright for twenty years of Turing-winning work to save his spine.",
    specimens: [
      { id: "grace-hopper", label: "Hopper" },
      { id: "nikola-tesla", label: "Tesla" },
      { id: "geoffrey-hinton", label: "Hinton" },
      { id: "john-von-neumann", label: "von Neumann" },
    ],
  },
  {
    fig: 14,
    sprite: "/images/shape-nodes/n14.png",
    angle: 17,
    kicker: "Fig. 14 · Quotes · epistemic-humility 6, bias-to-action 6",
    title: "The rarest mark of mastery is ruthless subtraction",
    body: "Steve Jobs chopped Apple's bloated hardware grid down to four squares; Elon Musk warns if you aren't occasionally adding parts back you aren't deleting enough; Claude Shannon urged students to toss nonessential noise until toy math speaks clearly; John Carmack calls focus deciding what not to build.",
    specimens: [
      { id: "steve-jobs", label: "Jobs" },
      { id: "elon-musk", label: "Musk" },
      { id: "claude-shannon", label: "Shannon" },
      { id: "john-carmack", label: "Carmack" },
    ],
  },
  {
    fig: 15,
    sprite: "/images/shape-nodes/n10.png",
    angle: -8,
    kicker: "Fig. 15 · Habits · notebooks-and-plans 6, hand-verified-tables 3",
    title: "Nothing left to vague memory",
    body: "Marie Curie's fractionated crystal lab notebooks still carry faint radiation in Paris. Ada Lovelace audited every loop register of Note G by hand in ink; John Carmack shared raw '.plan' engineering logs weekly; Jensen Huang reads five raw engineer bullets every week to catch reality before management filters it.",
    specimens: [
      { id: "marie-curie", label: "Curie" },
      { id: "ada-lovelace", label: "Lovelace" },
      { id: "john-carmack", label: "Carmack" },
      { id: "jensen-huang", label: "Huang" },
    ],
  },
  {
    fig: 16,
    sprite: "/images/shape-nodes/n16.png",
    angle: 3,
    kicker: "Fig. 16 · Obsessions + Worldview · safety-urgency 4, humanist-stewardship 5",
    title: "The builders who pause to ask where the ship leads",
    body: "After spending forty years proving artificial neural networks could outgrow biological brains, Geoffrey Hinton walked away from Big Tech alongside Yoshua Bengio and Ilya Sutskever to demand real safety verification—proving the boldest pioneers care just as deeply about steering power wisely as building it.",
    specimens: [
      { id: "geoffrey-hinton", label: "Hinton" },
      { id: "yoshua-bengio", label: "Bengio" },
      { id: "ilya-sutskever", label: "Sutskever" },
      { id: "alan-turing", label: "Turing" },
    ],
  },
];

export function ShapeOfMindsHighlightsView() {
  return (
    <div
      className="shape-of-minds-folio relative min-h-screen w-full bg-[#F1E3C4] text-[#3D372B]"
      style={{ fontFamily: SERIF_STACK, fontWeight: 400 }}
    >
      {/* Subtle Warm Aged Paper Radial Vignette Matching Reference Highlights Page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(248, 238, 214, 0.68) 0%, rgba(228, 209, 172, 0.5) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[660px] px-6 pb-24 pt-12 sm:px-8 sm:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] font-normal">
          <button
            type="button"
            onClick={() => setStudioSpace("playground:shape-of-minds")}
            className="text-[#3D372B] underline-offset-4 hover:underline"
          >
            ← Shape of Minds
          </button>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setStudioSpace("playground:data-md")}
              className="text-[#3D372B] underline-offset-4 hover:underline"
            >
              shape-of-minds-data.md
            </button>
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="text-[#3D372B] underline-offset-4 hover:underline"
            >
              Back to Journal
            </button>
          </div>
        </div>

        <h1 className="mt-7 text-[30px] font-normal leading-tight tracking-[-0.005em] text-[#3D372B]">
          Highlights
        </h1>
        <p className="mt-3 max-w-[520px] text-[15px] font-normal leading-[1.6] text-[#3D372B]">
          The sharpest and most counter-intuitive patterns across our 30 minds of
          AI, engineering, science, and ancient philosophy — each figure pairs a
          distinct butterfly specimen with the exact traits and names behind it.
        </p>

        <div className="mt-8">
          {HIGHLIGHT_FIGURES.map((item) => (
            <section
              key={item.fig}
              aria-label={`Figure ${item.fig}: ${item.title}`}
              className="border-t border-[#3D372B]/[0.14] pt-[30px] pb-[34px]"
            >
              <div className="flex items-start gap-[14px]">
                {/* Distinct Specimen Sprite per Figure at Unique Naturalist Angle */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.sprite}
                  alt=""
                  aria-hidden="true"
                  className="mt-1 h-[40px] w-[40px] shrink-0 object-contain"
                  style={{ transform: `rotate(${item.angle}deg)` }}
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="text-[11px] font-normal leading-snug tracking-[0.08em] text-[#3D372B]">
                    {item.kicker}
                  </div>
                  <h2 className="text-[19px] font-normal leading-[1.3] text-[#3D372B]">
                    {item.title}
                  </h2>
                  <p className="text-[15px] font-normal leading-[1.62] text-[#3D372B]">
                    {item.body}
                  </p>
                  <div className="pt-0.5 text-[13px] font-normal leading-[1.5] text-[#3D372B]">
                    {item.specimens.map((sp, idx) => (
                      <span key={sp.id}>
                        {idx > 0 && <span aria-hidden="true"> · </span>}
                        <button
                          type="button"
                          onClick={() => focusMindInSwarm(sp.id)}
                          className="bg-transparent p-0 font-normal text-[#3D372B] underline-offset-4 hover:underline"
                        >
                          {sp.label}
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        <footer className="border-t border-[#3D372B]/[0.14] pt-7 text-[14.5px] font-normal leading-[1.62] text-[#3D372B]">
          Every observation above comes from the tags and researched notes behind
          our 30-mind dataset. To explore who connects to whom and inspect each
          person&apos;s .md file,{" "}
          <button
            type="button"
            onClick={() => setStudioSpace("playground:shape-of-minds")}
            className="bg-transparent p-0 font-normal text-[#3D372B] underline underline-offset-4"
          >
            open the Shape of Minds graph
          </button>{" "}
          and switch dimensions.
        </footer>
      </div>
    </div>
  );
}

/**
 * `Imagination Engineering` — Complete five-part manifesto & interactive finale tailored to Shuv:
 * 1) Comprehension Before Conjuring
 * 2) From "Bicycle" to "Rocket Ship" for the Mind
 * 3) Real Proof from My Own Builds (SATARK-MPLADS Python/FastAPI → Rust, Allcited & ORBIT, Live Site)
 * 4) Four Principles (`Taste over boilerplate`, `Playful seriousness`, `Comprehension before delegation`, `Ship unfinished truth cleanly`)
 * 5) Interactive `Imagination vs. Execution` Finale + Butterfly + Projects / Highlights / data.md links
 */
const IMAGINATION_PRINCIPLES: ReadonlyArray<{
  fig: string;
  sprite: string;
  angle: number;
  title: string;
  body: string;
}> = [
  {
    fig: "Principle 1",
    sprite: "/images/shape-nodes/n05.png",
    angle: -14,
    title: "Taste over boilerplate",
    body: "Steal proportions from Botticelli canvases and 19th-century field folios, not generic SaaS templates. Once models write working React and CSS in seconds, visual restraint is the only moat left.",
  },
  {
    fig: "Principle 2",
    sprite: "/images/shape-nodes/n09.png",
    angle: 7,
    title: "Playful seriousness",
    body: "Treat absurd side ideas—butterflies spinning in WebGL, tactile paper folds, scent pyramids, and Bhubaneswar weather shaders—with the exact same systems rigor you give forensic databases.",
  },
  {
    fig: "Principle 3",
    sprite: "/images/shape-nodes/n03.png",
    angle: -6,
    title: "Comprehension before delegation",
    body: "Never let an agent ship architecture you cannot trace and debug at 2 a.m. Vibe code if you must for speed, then read every seam until ownership lifetimes and state edges belong to you.",
  },
  {
    fig: "Principle 4",
    sprite: "/images/shape-nodes/n14.png",
    angle: 13,
    title: "Ship unfinished truth cleanly",
    body: "Keep real builds alive and evolving in public—like migrating SATARK-MPLADS cleanly from Python and FastAPI into pure Rust—rather than polishing silent drafts forever.",
  },
];

const FIELD_BUILDS: ReadonlyArray<{
  tag: string;
  name: string;
  summary: string;
  photos: ReadonlyArray<{ src: string; alt: string; caption: string; fullWidth?: boolean }>;
}> = [
  {
    tag: "3.5B+ tokens · 45+ days · Python / FastAPI → Pure Rust",
    name: "SATARK-MPLADS",
    summary:
      "Auditing 53,197 public works across 788 MPs taught me quickly where clever prompts fail against messy real-world government data. I discovered the fifteen forensic rules in FastAPI and Python—and recently moved the entire backend cleanly into pure Rust (SIH-RUST/backend with Axum 0.8 and rusqlite) so compile-time safety and sub-second execution match the weight of the ledger.",
    photos: [
      {
        src: "/images/imagination/satark-rust-code.png",
        alt: "SATARK-MPLADS pure Rust backend code in src/main.rs and src/detectors.rs using Axum 0.8 and rusqlite",
        caption:
          "Actual backend code migrated from FastAPI/Python into pure Rust (SIH-RUST/backend/src/main.rs & detectors.rs).",
        fullWidth: true,
      },
    ],
  },
  {
    tag: "Proof & Simplicity",
    name: "Allcited & ORBIT",
    summary:
      "Allcited forced verification first: every claim had to show receipts or stay quiet. ORBIT pushed the opposite lesson—multi-agent coordination gets magically lighter the moment you strip unnecessary middleware away.",
    photos: [
      {
        src: "/images/allcited.jpg",
        alt: "Allcited verification-first research interface showing source citations beside every answer",
        caption: "Allcited — receipts and source grounding rendered beside every answer.",
        fullWidth: true,
      },
    ],
  },
  {
    tag: "Mode 1 + Mode 2",
    name: "This Website as Live Experiment",
    summary:
      "Two parallel interfaces instead of another disposable portfolio template: an engineered dark studio workbench paired with a warm 19th-century naturalist folio running live WebGL shaders, museum paintings, and a 3D butterfly swarm.",
    photos: [
      {
        src: "/images/imagination/live-site-experiment.jpg",
        alt: "Live Mode 2 interface of this website showing the white reading column over Botticelli's studio canvas and left/right docks",
        caption:
          "This live site — dual Mode 1 + Mode 2 architecture with custom docks, reading sheet, and shaders.",
        fullWidth: true,
      },
    ],
  },
];

export function ImaginationEngineeringView() {
  const [ratio, setRatio] = useState<number>(78);

  const stageNote = useMemo(() => {
    if (ratio < 35) {
      return {
        label: "Boilerplate-Heavy Build (Low Imagination Leverage)",
        detail:
          "Most energy drains into wiring config files, syntax memorization, and chasing safe defaults. Code compiles cleanly, yet nothing about the interface feels memorable or distinctly yours.",
      };
    }
    if (ratio < 70) {
      return {
        label: "Co-Conspirator Loop (Opus / Fable + Human Verification)",
        detail:
          "Models draft modules fast while you guard system boundaries, test edge cases, and prune bloated abstractions—like discovering forensic patterns in FastAPI before committing to Rust.",
      };
    }
    return {
      label: "Rocket Ship Territory (Taste, Architecture & Comprehension)",
      detail:
        "AI compresses execution to minutes, freeing your brain to choose sharper problems, rewrite backends into pure Rust with confidence, and invent tactile worlds humans genuinely want to explore.",
    };
  }, [ratio]);

  const jumpToProjects = () => {
    setStudioSpace("home");
    window.setTimeout(() => {
      document
        .getElementById("fun-projects")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  };

  return (
    <div
      className="shape-of-minds-folio relative min-h-screen w-full bg-[#F1E3C4] text-[#3D372B]"
      style={{
        fontFamily: SERIF_STACK,
        fontWeight: 400,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(248, 238, 214, 0.72) 0%, rgba(228, 209, 172, 0.48) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-[660px] px-6 pb-24 pt-12 sm:px-8 sm:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] font-normal">
          <button
            type="button"
            onClick={() => setStudioSpace("playground:shape-of-minds")}
            className="text-[#3D372B] underline-offset-4 hover:underline"
          >
            ← Shape of Minds
          </button>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setStudioSpace("playground:highlights")}
              className="text-[#3D372B] underline-offset-4 hover:underline"
            >
              Highlights
            </button>
            <button
              type="button"
              onClick={() => setStudioSpace("playground:data-md")}
              className="text-[#3D372B] underline-offset-4 hover:underline"
            >
              shape-of-minds-data.md
            </button>
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className="text-[#3D372B] underline-offset-4 hover:underline"
            >
              Back to Journal
            </button>
          </div>
        </div>

        <h1 className="mt-7 text-[30px] font-normal leading-tight tracking-[-0.005em] text-[#3D372B]">
          Imagination Engineering
        </h1>
        <p className="mt-3 max-w-[540px] text-[15px] font-normal leading-[1.6] text-[#3D372B]">
          Once AI makes typing syntax cheap, the bottleneck shifts completely to
          imagination, taste, and whether you actually understand the machine
          you are steering.
        </p>

        {/* 1. Core Thesis — Comprehension Before Conjuring */}
        <section className="mt-8 space-y-4 border-t border-[#3D372B]/[0.14] pt-7">
          <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
            1 · Core Thesis
          </div>
          <h2 className="text-[19px] font-normal leading-[1.3] text-[#3D372B]">
            Comprehension Before Conjuring
          </h2>
          <p className="text-[15px] font-normal leading-[1.68] text-[#3D372B]">
            Anyone can summon five hundred lines of clean-looking React or backend glue in ten seconds now. That changes what separates thoughtful builders from tourists: knowing what deserves to exist, spotting ugly broken UX before a user hits it, and tracing how every state seam and memory boundary behaves under pressure. Vibe code if you must—but comprehend what you conjure, or you ship magnificent machinery nobody uses, including its bewildered creator.
          </p>
          <figure className="pt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/imagination/analytical-engine.jpg"
              alt="Charles Babbage's Analytical Engine mechanical computing gearwork (Science Museum London)"
              className="w-full max-h-[340px] border border-[#3D372B]/15 object-cover object-center"
            />
            <figcaption className="mt-2 text-[12px] leading-snug text-[#3D372B]">
              Charles Babbage&apos;s Analytical Engine (1834–1871) — understanding every gear before writing the abstraction.
            </figcaption>
          </figure>
        </section>

        {/* 2. From Bicycle to Rocket Ship for the Mind */}
        <section className="mt-8 space-y-4 border-t border-[#3D372B]/[0.14] pt-7">
          <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
            2 · Co-Conspirators in Practice
          </div>
          <h2 className="text-[19px] font-normal leading-[1.3] text-[#3D372B]">
            From &ldquo;Bicycle&rdquo; to &ldquo;Rocket Ship&rdquo; for the Mind
          </h2>
          <p className="text-[15px] font-normal leading-[1.68] text-[#3D372B]">
            Steve Jobs once called the computer a bicycle for our minds. Working alongside frontier models like Opus and Fable turns that bicycle into a rocket ship: an idea sketched at midnight in Bhubaneswar—a justified Botticelli art wing, a GLSL aged-paper shader, or a 3D spinning butterfly swarm of 30 minds—ships before breakfast. Speed only multiplies your judgment, though; you still audit every failure mode yourself.
          </p>
          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/imagination/macintosh-1984.jpg"
                alt="Original 1984 Apple Macintosh 128K personal computer"
                className="aspect-[4/3] w-full border border-[#3D372B]/15 object-cover object-center"
              />
              <figcaption className="mt-1.5 text-[12px] leading-snug text-[#3D372B]">
                Macintosh 128K (1984) — Steve Jobs&apos;s &ldquo;bicycle for the mind&rdquo;.
              </figcaption>
            </figure>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/imagination/apollo-saturn.jpg"
                alt="Apollo 11 lunar surface EVA photograph AS11-40-5903"
                className="aspect-[4/3] w-full border border-[#3D372B]/15 object-cover object-center"
              />
              <figcaption className="mt-1.5 text-[12px] leading-snug text-[#3D372B]">
                Apollo 11 (1969) — velocity multiplied once human judgment stays on the loop.
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 3. Real Proof from My Own Builds (The Field Log) */}
        <section className="mt-8 space-y-5 border-t border-[#3D372B]/[0.14] pt-7">
          <div>
            <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
              3 · The Field Log
            </div>
            <h2 className="mt-1.5 text-[19px] font-normal leading-[1.3] text-[#3D372B]">
              Real Proof from My Own Builds
            </h2>
          </div>

          <div className="divide-y divide-[#3D372B]/[0.12]">
            {FIELD_BUILDS.map((b) => (
              <div key={b.name} className="space-y-3 py-5 first:pt-1 last:pb-1">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
                    {b.tag}
                  </div>
                  <div className="text-[16px] font-normal text-[#3D372B]">
                    {b.name}
                  </div>
                  <p className="text-[14.5px] font-normal leading-[1.65] text-[#3D372B]">
                    {b.summary}
                  </p>
                </div>
                <div className="space-y-4 pt-1">
                  {b.photos.map((ph) => (
                    <figure key={ph.src}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ph.src}
                        alt={ph.alt}
                        className="w-full border border-[#3D372B]/15 object-cover object-top"
                      />
                      <figcaption className="mt-1.5 text-[12px] leading-snug text-[#3D372B]">
                        {ph.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Four Principles of Imagination Engineering */}
        <section className="mt-8 border-t border-[#3D372B]/[0.14] pt-7">
          <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
            4 · Four Principles of Imagination Engineering
          </div>
          <figure className="mt-4 mb-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/imagination/codex-atlanticus.jpg"
              alt="Leonardo da Vinci Vitruvian Man proportion manuscript study in ink"
              className="w-full max-h-[300px] border border-[#3D372B]/15 object-cover object-[center_22%]"
            />
            <figcaption className="mt-1.5 text-[12px] leading-snug text-[#3D372B]">
              Leonardo da Vinci — visual proportion and rigorous mechanics sharing one folio page.
            </figcaption>
          </figure>
          <div className="mt-4">
            {IMAGINATION_PRINCIPLES.map((item) => (
              <div
                key={item.fig}
                className="flex items-start gap-[14px] border-t border-[#3D372B]/[0.12] py-5 first:border-t-0 first:pt-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.sprite}
                  alt=""
                  aria-hidden="true"
                  className="mt-1 h-[40px] w-[40px] shrink-0 object-contain"
                  style={{ transform: `rotate(${item.angle}deg)` }}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
                    {item.fig}
                  </div>
                  <h2 className="text-[19px] font-normal leading-[1.3] text-[#3D372B]">
                    {item.title}
                  </h2>
                  <p className="text-[15px] font-normal leading-[1.62] text-[#3D372B]">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Interactive Finale — Imagination vs. Execution */}
        <section
          aria-label="Interactive Idea-to-Execution Meter"
          className="mt-8 space-y-5 border-t border-[#3D372B]/[0.14] pt-7"
        >
          <figure className="mx-auto flex max-w-[380px] flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/imagination/apollo-guidance.jpg"
              alt="Margaret Hamilton at the MIT Instrumentation Laboratory during Apollo guidance engineering"
              className="h-auto w-full border border-[#3D372B]/15 object-contain"
            />
            <figcaption className="mt-2 text-center text-[12px] leading-snug text-[#3D372B]">
              Margaret Hamilton — defensive human engineering guiding real-time priority systems.
            </figcaption>
          </figure>
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/shape-nodes/n11.png"
              alt=""
              aria-hidden="true"
              className="mt-1 h-[44px] w-[44px] shrink-0 object-contain"
              style={{ transform: "rotate(-15deg)" }}
            />
            <div className="min-w-0 flex-1 space-y-3">
              <div className="text-[11px] font-normal tracking-[0.08em] text-[#3D372B]">
                5 · Interactive Finale · Idea-to-Execution Balance
              </div>
              <h2 className="text-[19px] font-normal leading-[1.3] text-[#3D372B]">
                Imagination vs. Execution
              </h2>

              <div className="space-y-2 border-y border-[#3D372B]/[0.14] py-4">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span>Imagination &amp; Systems Audit: {ratio}%</span>
                  <span>Raw Execution: {100 - ratio}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={95}
                  step={1}
                  value={ratio}
                  aria-label="Adjust Imagination vs. Execution balance"
                  onChange={(e) => setRatio(Number(e.target.value))}
                  className="h-2 w-full cursor-ew-resize accent-[#6f7f4e]"
                />
                <div className="pt-1 text-[14.5px] text-[#3D372B]">
                  {stageNote.label}
                </div>
                <p className="text-[13.5px] leading-[1.6] text-[#3D372B]">
                  {stageNote.detail}
                </p>
              </div>
            </div>
          </div>

          <footer className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] font-normal text-[#3D372B]">
            <button
              type="button"
              onClick={() => setStudioSpace("playground:highlights")}
              className="bg-transparent p-0 font-normal text-[#3D372B] underline underline-offset-4"
            >
              Read Highlights ↗
            </button>
            <button
              type="button"
              onClick={() => setStudioSpace("playground:data-md")}
              className="bg-transparent p-0 font-normal text-[#3D372B] underline underline-offset-4"
            >
              Browse shape-of-minds-data.md ↗
            </button>
            <button
              type="button"
              onClick={jumpToProjects}
              className="bg-transparent p-0 font-normal text-[#3D372B] underline underline-offset-4"
            >
              Explore Projects ↗
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
