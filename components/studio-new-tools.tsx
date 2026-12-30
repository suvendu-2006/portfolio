"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";

/* ============================================================================
   TOOL 03 — LLM TOKEN & COST LAB (Simple, calm, pure white)
   ============================================================================ */

const MODEL_PRICES = [
  { name: "GPT-4o mini", input: 0.15, output: 0.6, tag: "Cheapest" },
  { name: "Gemini 2.5 Flash", input: 0.3, output: 2.5, tag: "Fast · 1M" },
  { name: "Gemini 2.5 Pro", input: 1.25, output: 10.0, tag: "Long docs" },
  { name: "GPT-4o", input: 2.5, output: 10.0, tag: "Balanced" },
  { name: "Claude Sonnet 4", input: 3.0, output: 15.0, tag: "Best writing/code" },
  { name: "Claude Opus 4", input: 15.0, output: 75.0, tag: "Deepest" },
] as const;

const TOKEN_PRESETS = [
  {
    label: "Short prompt",
    text: "Explain shifting baseline syndrome in 3 simple sentences using a real example.",
  },
  {
    label: "Longer draft",
    text: "You are a helpful editor. Read my rough note below, cut unnecessary fluff, keep my voice intact, and return a cleaner version with short paragraphs and clear verbs.",
  },
] as const;

const CHUNK_TINTS = [
  "bg-sky-100 text-sky-900",
  "bg-amber-100 text-amber-900",
  "bg-emerald-100 text-emerald-900",
  "bg-violet-100 text-violet-900",
  "bg-rose-100 text-rose-900",
];

function tokenizeApprox(input: string): string[] {
  if (!input) return [];
  const raw = input.match(/\n|[ \t]+|[A-Za-z]+|\d+|[^\sA-Za-z\d]/g) || [];
  const tokens: string[] = [];
  for (const part of raw) {
    if (part === "\n") {
      tokens.push("\n");
    } else if (/^[ \t]+$/.test(part)) {
      if (tokens.length > 0 && tokens[tokens.length - 1] !== "\n") {
        tokens[tokens.length - 1] += part;
      } else {
        tokens.push(part);
      }
    } else if (/^[A-Za-z]+$/.test(part) && part.length > 6) {
      for (let i = 0; i < part.length; i += 4) tokens.push(part.slice(i, i + 4));
    } else if (/^\d+$/.test(part) && part.length > 3) {
      for (let i = 0; i < part.length; i += 3) tokens.push(part.slice(i, i + 3));
    } else {
      tokens.push(part);
    }
  }
  return tokens;
}

function money(v: number): string {
  if (v < 0.0001) return "<$0.0001";
  if (v < 0.01) return `$${v.toFixed(4)}`;
  return `$${v.toFixed(2)}`;
}

export function LlmTokenCostLabTool() {
  const [text, setText] = useState<string>(TOKEN_PRESETS[0].text);
  const [replyTokens, setReplyTokens] = useState(300);
  const [showChunks, setShowChunks] = useState(false);

  const tokens = useMemo(() => tokenizeApprox(text), [text]);
  const words = useMemo(() => (text.trim() ? text.trim().split(/\s+/).length : 0), [text]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 text-neutral-900">
      <header className="space-y-1.5 border-b border-neutral-200 pb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
          Tool 03
        </p>
        <h1 className="font-serif text-[2rem] font-normal tracking-tight">
          LLM Token & Cost Lab
        </h1>
        <p className="text-[15px] text-neutral-500">
          Paste any text to see roughly how many AI tokens it uses and what it costs.
        </p>
      </header>

      {/* Simple input */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {TOKEN_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setText(p.text)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1 font-mono text-[11px] text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900"
            >
              {p.label}
            </button>
          ))}
          {text && (
            <button
              type="button"
              onClick={() => setText("")}
              className="ml-auto font-mono text-[11px] text-neutral-400 hover:text-neutral-900"
            >
              Clear
            </button>
          )}
        </div>

        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your prompt or text here..."
          aria-label="Prompt text"
          className="w-full rounded-2xl border border-neutral-200 bg-white p-4 text-base leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none sm:text-[15px]"
        />
      </div>

      {/* 3 big simple numbers */}
      <div className="grid grid-cols-3 gap-4 border-y border-neutral-200 py-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
            Tokens
          </p>
          <p className="mt-1 font-serif text-[2rem] leading-none tabular-nums">
            {tokens.length.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
            Words
          </p>
          <p className="mt-1 font-serif text-[2rem] leading-none tabular-nums">
            {words.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-neutral-400">
            Characters
          </p>
          <p className="mt-1 font-serif text-[2rem] leading-none tabular-nums">
            {text.length.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Optional color chunks toggle */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setShowChunks((v) => !v)}
          className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-600 underline underline-offset-4 hover:text-neutral-900"
        >
          {showChunks ? "Hide token pieces" : "Show how AI splits the words"}
        </button>
        {showChunks && (
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 font-mono text-[13px] leading-[1.95]">
            {tokens.length === 0 ? (
              <span className="text-neutral-400">Type something above first.</span>
            ) : (
              tokens.slice(0, 400).map((tok, i) =>
                tok === "\n" ? (
                  <br key={i} />
                ) : (
                  <span
                    key={i}
                    className={`mr-1 inline rounded px-1 py-0.5 ${CHUNK_TINTS[i % CHUNK_TINTS.length]}`}
                  >
                    {tok}
                  </span>
                )
              )
            )}
          </div>
        )}
      </div>

      {/* Simple cost table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-[1.35rem] font-normal">
            Estimated cost per reply
          </h2>
          <label className="flex items-center gap-3 font-mono text-[11px] text-neutral-500">
            <span>Reply length: {replyTokens} tokens</span>
            <input
              type="range"
              min={100}
              max={2000}
              step={100}
              value={replyTokens}
              onChange={(e) => setReplyTokens(Number(e.target.value))}
              className="w-28 accent-neutral-900"
            />
          </label>
        </div>

        <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
          {MODEL_PRICES.map((m) => {
            const perCall = (tokens.length / 1_000_000) * m.input + (replyTokens / 1_000_000) * m.output;
            const per1k = perCall * 1000;
            return (
              <div key={m.name} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[14.5px] font-medium text-neutral-900">{m.name}</p>
                  <p className="text-[12px] text-neutral-400">{m.tag}</p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <p className="text-[13.5px] font-semibold text-neutral-900">
                    {money(perCall)}
                  </p>
                  <p className="text-[10.5px] text-neutral-400">
                    ~${per1k.toFixed(2)} / 1,000 calls
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[12px] text-neutral-400">
          Approximate numbers for quick planning — exact token counts vary slightly by model.
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   TOOL 04 — COLOR & CONTRAST STUDIO (Simple, calm, pure white)
   ============================================================================ */

const SAMPLES = [
  { label: "Nastagio", src: "/images/studio/thumbs/nastagio-ii.jpg" },
  { label: "Monet Sunrise", src: "/images/studio/thumbs/monet-sunrise.jpg" },
  { label: "Great Wave", src: "/images/studio/thumbs/great-wave.jpg" },
  { label: "Starry Night", src: "/images/studio/thumbs/starry-night.jpg" },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const n = parseInt(full, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [0, 0, 0];
}

function rgbToHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratioOf(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function extractPalette(img: HTMLImageElement): string[] {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, 64, 64);
  const data = ctx.getImageData(0, 0, 64, 64).data;
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const key = `${data[i] >> 5}-${data[i + 1] >> 5}-${data[i + 2] >> 5}`;
    const b = buckets.get(key);
    if (b) {
      b.r += data[i];
      b.g += data[i + 1];
      b.b += data[i + 2];
      b.n += 1;
    } else {
      buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], n: 1 });
    }
  }
  const picked: Array<[number, number, number]> = [];
  for (const b of Array.from(buckets.values()).sort((a, z) => z.n - a.n)) {
    const rgb: [number, number, number] = [b.r / b.n, b.g / b.n, b.b / b.n];
    if (!picked.some((p) => Math.hypot(p[0] - rgb[0], p[1] - rgb[1], p[2] - rgb[2]) < 46)) {
      picked.push(rgb);
    }
    if (picked.length >= 6) break;
  }
  return picked.map(([r, g, b]) => rgbToHex(r, g, b)).sort((a, b) => luminance(a) - luminance(b));
}

export function ColorContrastStudioTool() {
  const [swatches, setSwatches] = useState<string[]>([
    "#18181B",
    "#3B4252",
    "#7C5A3C",
    "#B88B4A",
    "#D9D3C7",
    "#FAF8F4",
  ]);
  const [fg, setFg] = useState("#18181B");
  const [bg, setBg] = useState("#FAF8F4");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadSample = (src: string) => {
    const img = new Image();
    img.onload = () => {
      const next = extractPalette(img);
      if (next.length >= 2) {
        setSwatches(next);
        setFg(next[0]);
        setBg(next[next.length - 1]);
      }
    };
    img.src = src;
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") loadSample(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const ratio = ratioOf(fg, bg);
  const verdict =
    ratio >= 7 ? "Very easy to read (AAA)" : ratio >= 4.5 ? "Easy to read (AA)" : ratio >= 3 ? "Headings only" : "Hard to read";

  const copyCss = async () => {
    const css = `:root {\n${swatches.map((h, i) => `  --color-${i + 1}: ${h};`).join("\n")}\n}`;
    try {
      await navigator.clipboard.writeText(css);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 text-neutral-900">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
            Tool 04
          </p>
          <h1 className="font-serif text-[2rem] font-normal tracking-tight">
            Color & Contrast Studio
          </h1>
          <p className="text-[15px] text-neutral-500">
            Pick an image to grab its colors and check if text is easy to read.
          </p>
        </div>

        <div>
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-full bg-neutral-900 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-85"
          >
            Upload photo
          </button>
        </div>
      </header>

      {/* Painting samples */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-neutral-400">
          Try a painting
        </span>
        {SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => loadSample(s.src)}
            className="rounded-full border border-neutral-200 bg-white px-3 py-1 font-mono text-[11px] text-neutral-600 transition-colors hover:border-neutral-900 hover:text-neutral-900"
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Live readability card */}
      <div
        className="rounded-2xl border border-neutral-200 p-7 transition-colors sm:p-10"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-5" style={{ borderBottom: `1px solid ${fg}22` }}>
          <span className="text-[13.5px] font-medium">
            {verdict} · {ratio.toFixed(1)}:1
          </span>
          <button
            type="button"
            onClick={() => {
              const old = fg;
              setFg(bg);
              setBg(old);
            }}
            className="rounded-full px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em]"
            style={{ border: `1px solid ${fg}40` }}
          >
            Swap colors
          </button>
        </div>
        <h2 className="mt-6 font-serif text-[2rem] leading-tight">
          Sample heading
        </h2>
        <p className="mt-2.5 max-w-lg text-[15px] leading-relaxed" style={{ opacity: 0.9 }}>
          If this sentence feels effortless to read at a glance, your text and background colors work well together.
        </p>
      </div>

      {/* Swatches */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-neutral-400">
            Palette colors
          </p>
          <button
            type="button"
            onClick={() => void copyCss()}
            className="font-mono text-[11px] text-neutral-600 underline underline-offset-4 hover:text-neutral-900"
          >
            {copied ? "Copied CSS ✓" : "Copy CSS"}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {swatches.map((hex) => (
            <div key={hex} className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              <div className="h-14 w-full" style={{ backgroundColor: hex }} />
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <span className="font-mono text-[11px] text-neutral-800">{hex}</span>
                <div className="flex gap-1 font-mono text-[9.5px]">
                  <button
                    type="button"
                    onClick={() => setFg(hex)}
                    className={`rounded px-1.5 py-0.5 ${
                      fg === hex ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    }`}
                  >
                    Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setBg(hex)}
                    className={`rounded px-1.5 py-0.5 ${
                      bg === hex ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    }`}
                  >
                    BG
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom pickers */}
      <div className="flex flex-wrap gap-6 border-t border-neutral-200 pt-5 text-[13px] text-neutral-600">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="color"
            value={fg}
            onChange={(e) => setFg(e.target.value.toUpperCase())}
            className="size-8 cursor-pointer rounded border border-neutral-200 bg-white"
          />
          <span>Custom text color</span>
        </label>
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="color"
            value={bg}
            onChange={(e) => setBg(e.target.value.toUpperCase())}
            className="size-8 cursor-pointer rounded border border-neutral-200 bg-white"
          />
          <span>Custom background</span>
        </label>
      </div>
    </div>
  );
}

/* ============================================================================
   TOOL 05 — MARKDOWN & THREAD FORMATTER (Simple, calm, pure white)
   ============================================================================ */

const SAMPLE_DRAFT = `Most people think writing is for sharing finished thoughts...
Actually, writing is how you find out what you think!!

My simple rule:
1. Write fast -- ignore perfection.
2. Cut the first boring sentence.
3. Read it out loud once before posting.`;

function tidyText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\s+--\s+/g, " — ")
    .replace(/--/g, "—")
    .replace(/\.{3,}/g, "…")
    .replace(/!{2,}/g, "!")
    .replace(/\?{2,}/g, "?")
    .replace(/(^|[\s(\[{])"(?=\S)/gm, "$1\u201C")
    .replace(/"/g, "\u201D")
    .replace(/(^|[\s(\[{])'(?=\S)/gm, "$1\u2018")
    .replace(/'/g, "\u2019")
    .trim();
}

function splitThread(text: string): string[] {
  if (!text) return [];
  const limit = 270;
  const out: string[] = [];
  let buf = "";

  for (const para of text.split(/\n{2,}/)) {
    const next = buf ? `${buf}\n\n${para}` : para;
    if (next.length <= limit) {
      buf = next;
      continue;
    }
    if (buf) {
      out.push(buf);
      buf = "";
    }
    if (para.length <= limit) {
      buf = para;
    } else {
      let piece = "";
      for (const word of para.split(/\s+/)) {
        const cand = piece ? `${piece} ${word}` : word;
        if (cand.length > limit) {
          if (piece) out.push(piece);
          piece = word.slice(0, limit);
        } else {
          piece = cand;
        }
      }
      if (piece) buf = piece;
    }
  }
  if (buf) out.push(buf);
  if (out.length <= 1) return out;
  return out.map((c, i) => `${c}\n\n(${i + 1}/${out.length})`);
}

export function MarkdownThreadFormatterTool() {
  const [raw, setRaw] = useState(SAMPLE_DRAFT);
  const [mode, setMode] = useState<"clean" | "thread">("clean");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const cleaned = useMemo(() => tidyText(raw), [raw]);
  const posts = useMemo(() => splitThread(cleaned), [cleaned]);
  const words = cleaned ? cleaned.split(/\s+/).length : 0;

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      /* ignore */
    }
  };

  const download = () => {
    const blob = new Blob([cleaned + "\n"], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clean-draft.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 text-neutral-900">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
            Tool 05
          </p>
          <h1 className="font-serif text-[2rem] font-normal tracking-tight">
            Markdown & Thread Formatter
          </h1>
          <p className="text-[15px] text-neutral-500">
            Paste rough notes to tidy the writing or split it into ready-to-post X threads.
          </p>
        </div>

        <button
          type="button"
          onClick={download}
          className="rounded-full bg-neutral-900 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-85"
        >
          Download .md
        </button>
      </header>

      <textarea
        rows={6}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="Paste rough notes or text here..."
        aria-label="Raw text input"
        className="w-full rounded-2xl border border-neutral-200 bg-white p-4 text-base leading-relaxed text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none sm:text-[15px]"
      />

      {/* Simple switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-neutral-200 p-0.5">
          <button
            type="button"
            onClick={() => setMode("clean")}
            className={`rounded-full px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] ${
              mode === "clean" ? "bg-neutral-900 font-medium text-white" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            Clean text
          </button>
          <button
            type="button"
            onClick={() => setMode("thread")}
            className={`rounded-full px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] ${
              mode === "thread" ? "bg-neutral-900 font-medium text-white" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            X thread ({posts.length})
          </button>
        </div>
        <span className="font-mono text-[11px] text-neutral-400">
          {words} words · ~{Math.max(1, Math.round(words / 220))} min read
        </span>
      </div>

      {mode === "clean" ? (
        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="whitespace-pre-wrap text-[15.5px] leading-[1.8] text-neutral-900">
            {cleaned || <span className="text-neutral-400">Your cleaned draft appears here.</span>}
          </div>
          {cleaned && (
            <div className="border-t border-neutral-100 pt-3 text-right">
              <button
                type="button"
                onClick={() => void copy(cleaned, "clean")}
                className="font-mono text-[11px] text-neutral-600 underline underline-offset-4 hover:text-neutral-900"
              >
                {copiedKey === "clean" ? "Copied ✓" : "Copy clean text"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post, i) => (
            <div key={i} className="rounded-2xl border border-neutral-200 bg-white p-5">
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-900">
                {post}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5 font-mono text-[10.5px]">
                <span className="text-neutral-400">
                  Post {i + 1} · {post.length}/280
                </span>
                <button
                  type="button"
                  onClick={() => void copy(post, `p-${i}`)}
                  className="text-neutral-700 underline underline-offset-4 hover:text-neutral-900"
                >
                  {copiedKey === `p-${i}` ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
