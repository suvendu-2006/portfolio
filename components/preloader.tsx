"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HELLO_WORD, NAMASTE_WORD, type PenWord } from "@/data/intro-strokes";

/* useLayoutEffect that doesn't warn during SSR */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const PAD = 24;
const MAX_W = Math.max(HELLO_WORD.w, NAMASTE_WORD.w);
const MAX_BASE = Math.max(HELLO_WORD.baseline, NAMASTE_WORD.baseline);
const MAX_BELOW = Math.max(HELLO_WORD.h - HELLO_WORD.baseline, NAMASTE_WORD.h - NAMASTE_WORD.baseline);

const VB_W = +(MAX_W + PAD * 2).toFixed(1);
const VB_H = +(MAX_BASE + MAX_BELOW + PAD * 2).toFixed(1);
const CENTER = { x: VB_W / 2, y: VB_H / 2 };

const T = {
  dotIn: 240, // white pen dot breathes in at center
  rise: 500, // C1 velocity-matched glide into first stroke start
  speed: 455, // lush Apple-pace continuous velocity (smooth 60/120Hz arc density on big screens)
  hopMin: 190, // shortest pen-lift hop duration (e.g. up to "t" crossbar)
  hopMax: 280, // longest pen-lift hop duration
  hopSpeed: 820, // pen-lift hop velocity
  hold1: 320, // pause after "hello" completes
  clear1: 300, // smooth fade to pure black before page 2
  swap: 120, // pure black beat before "namaste"
  hold2: 380, // pause after "namaste" completes
  dotOut: 260, // dot fades out smoothly before stage dissolve
  fade: 780, // silky stage crossfade into hero on large screens
  failsafe: 20000, // safety cutoff with ample headroom
};

const SPECTRUM_STOPS = [
  [0, "#ff5e7e"],
  [0.22, "#ff9f43"],
  [0.44, "#ffd166"],
  [0.65, "#5fbdaa"],
  [0.84, "#38bdf8"],
  [1, "#818cf8"],
] as const;

const SCROLL_KEYS = new Set([
  " ",
  "Spacebar",
  "Space",
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
]);

const SCROLL_CODES = new Set([
  "Space",
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
]);

const isScrollKeyEvent = (e: KeyboardEvent) => SCROLL_KEYS.has(e.key) || SCROLL_CODES.has(e.code);

interface Pt {
  x: number;
  y: number;
}

type CubicSeg = readonly [Pt, Pt, Pt, Pt];

interface MotionSample {
  time: number; // normalized [0..1] curvature-weighted time
  segIdx: number;
  segT: number; // parameter [0..1] inside segIdx
  x: number; // global canvas coords
  y: number;
}

interface CompiledMotion {
  segs: CubicSeg[];
  samples: MotionSample[];
  durMs: number;
  startX: number;
  startY: number;
  startTx: number;
  startTy: number;
  startSpeed: number;
  endX: number;
  endY: number;
}

interface CompiledWord {
  ox: number;
  oy: number;
  w: number;
  strokeW: number;
  motions: CompiledMotion[];
}

const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
const easeInOutCubic = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const easeInOutSine = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2;

function evalCubic(seg: CubicSeg, t: number): Pt {
  const m = 1 - t;
  const b0 = m * m * m;
  const b1 = 3 * m * m * t;
  const b2 = 3 * m * t * t;
  const b3 = t * t * t;
  return {
    x: b0 * seg[0].x + b1 * seg[1].x + b2 * seg[2].x + b3 * seg[3].x,
    y: b0 * seg[0].y + b1 * seg[1].y + b2 * seg[2].y + b3 * seg[3].y,
  };
}

/** Exact De Casteljau split of cubic Bezier [P0, P1, P2, P3] up to parameter t in [0..1]. */
function splitCubicHead(seg: CubicSeg, t: number): CubicSeg {
  const lerpPt = (a: Pt, b: Pt): Pt => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });
  const q0 = lerpPt(seg[0], seg[1]);
  const q1 = lerpPt(seg[1], seg[2]);
  const q2 = lerpPt(seg[2], seg[3]);
  const r0 = lerpPt(q0, q1);
  const r1 = lerpPt(q1, q2);
  const s = lerpPt(r0, r1);
  return [seg[0], q0, r0, s];
}

function parseSvgCubics(d: string): CubicSeg[] {
  const tokens = d.match(/[MC]|-?\d*\.?\d+/g);
  if (!tokens || tokens.length < 3) return [];
  let cx = Number(tokens[1]);
  let cy = Number(tokens[2]);
  const segs: CubicSeg[] = [];
  let i = 3;
  while (i + 5 < tokens.length) {
    if (tokens[i] === "C") i++;
    const p1 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
    const p2 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
    const p3 = { x: Number(tokens[i++]), y: Number(tokens[i++]) };
    segs.push([{ x: cx, y: cy }, p1, p2, p3]);
    cx = p3.x;
    cy = p3.y;
  }
  return segs;
}

function compileWord(word: PenWord): CompiledWord {
  const ox = +((VB_W - word.w) / 2).toFixed(2);
  const oy = +(PAD + MAX_BASE - word.baseline).toFixed(2);

  const motions: CompiledMotion[] = word.paths.map((d) => {
    const segs = parseSvgCubics(d);
    const raw: Array<{ x: number; y: number; segIdx: number; segT: number; ds: number }> = [];
    let totalLen = 0;

    for (let si = 0; si < segs.length; si++) {
      const seg = segs[si];
      const steps = 48;
      for (let s = si === 0 ? 0 : 1; s <= steps; s++) {
        const segT = s / steps;
        const local = evalCubic(seg, segT);
        const gx = local.x + ox;
        const gy = local.y + oy;
        const prev = raw[raw.length - 1];
        const ds = prev ? Math.hypot(gx - prev.x, gy - prev.y) : 0;
        totalLen += ds;
        raw.push({ x: gx, y: gy, segIdx: si, segT, ds });
      }
    }

    // Arc-length invariant curvature/cusp detection + triangle filter so frame velocity
    // changes smoothly across ~3 frames (~1.0 unit max delta-v) instead of 1-frame slams.
    const M = raw.length;
    const arc = new Float64Array(M);
    for (let i = 1; i < M; i++) arc[i] = arc[i - 1] + raw[i].ds;

    const rawWeights = new Float64Array(M);
    const ARC_R = 14;
    let loIdx = 0;
    let hiIdx = 0;
    for (let i = 0; i < M; i++) {
      while (loIdx < i && arc[i] - arc[loIdx + 1] >= ARC_R) loIdx++;
      while (hiIdx < M - 1 && arc[hiIdx] - arc[i] < ARC_R) hiIdx++;
      const a = raw[loIdx];
      const b = raw[i];
      const c = raw[hiIdx];
      const d1x = b.x - a.x;
      const d1y = b.y - a.y;
      const d2x = c.x - b.x;
      const d2y = c.y - b.y;
      const l1 = Math.hypot(d1x, d1y);
      const l2 = Math.hypot(d2x, d2y);
      let slow = 1;
      if (l1 > 1 && l2 > 1) {
        const dot = Math.max(-1, Math.min(1, (d1x * d2x + d1y * d2y) / (l1 * l2)));
        const sharp = Math.max(0, -dot - 0.25) / 0.75;
        slow = 1 + 1.2 * Math.pow(sharp, 1.4);
      }
      const remArc = totalLen - arc[i];
      if (remArc < 45) slow += 1.6 * Math.pow((45 - remArc) / 45, 2);
      rawWeights[i] = slow;
    }

    const SMOOTH_R = 22;
    const weights = new Float64Array(M);
    let wL = 0;
    let wR = 0;
    for (let i = 0; i < M; i++) {
      while (wL < i && arc[i] - arc[wL] > SMOOTH_R) wL++;
      while (wR + 1 < M && arc[wR + 1] - arc[i] <= SMOOTH_R) wR++;
      let num = 0;
      let den = 0;
      for (let j = wL; j <= wR; j++) {
        const k = (1 - Math.abs(arc[j] - arc[i]) / SMOOTH_R) * Math.max(0.05, raw[j].ds);
        num += rawWeights[j] * k;
        den += k;
      }
      weights[i] = den > 0 ? num / den : rawWeights[i];
    }

    const cumT = new Float64Array(M);
    for (let i = 1; i < M; i++) {
      cumT[i] = cumT[i - 1] + raw[i].ds * weights[i];
    }
    const maxT = Math.max(1e-6, cumT[M - 1]);
    const samples: MotionSample[] = raw.map((r, i) => ({
      time: cumT[i] / maxT,
      segIdx: r.segIdx,
      segT: r.segT,
      x: r.x,
      y: r.y,
    }));

    const effectiveLen = totalLen * 0.78 + maxT * 0.22;
    const durMs = Math.max(250, (effectiveLen / T.speed) * 1000);
    const startSpeed = maxT / (durMs * Math.max(0.5, weights[0] || 1));

    const startPt = samples[0] ?? { x: CENTER.x, y: CENTER.y };
    const aheadPt = samples[Math.min(8, M - 1)] ?? startPt;
    const txRaw = aheadPt.x - startPt.x;
    const tyRaw = aheadPt.y - startPt.y;
    const tMag = Math.hypot(txRaw, tyRaw) || 1;

    return {
      segs,
      samples,
      durMs,
      startX: startPt.x,
      startY: startPt.y,
      startTx: txRaw / tMag,
      startTy: tyRaw / tMag,
      startSpeed,
      endX: samples[M - 1]?.x ?? CENTER.x,
      endY: samples[M - 1]?.y ?? CENTER.y,
    };
  });

  return { ox, oy, w: word.w, strokeW: word.strokeW, motions };
}

function queryMotion(motion: CompiledMotion, p: number): MotionSample {
  const { samples } = motion;
  if (p <= 0) return samples[0];
  if (p >= 1) return samples[samples.length - 1];
  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].time <= p) lo = mid;
    else hi = mid;
  }
  const a = samples[lo];
  const b = samples[hi];
  const f = (p - a.time) / Math.max(1e-6, b.time - a.time);
  // Segment seam continuity: segIdx=k-1 at t=1 is geometrically identical to segIdx=k at t=0,
  // so advancing continuously along b.segIdx from 0 -> b.segT eliminates seam freeze/jumps.
  const segIdx = b.segIdx;
  const segT = a.segIdx === b.segIdx ? a.segT + (b.segT - a.segT) * f : b.segT * f;
  return {
    time: p,
    segIdx,
    segT,
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
  };
}

/**
 * Apple-style pure-black HiDPI Retina Canvas pen-stroke preloader ("hello" -> "namaste").
 * Renders exact De Casteljau cubic Béziers + white pen dot into the same hardware-composited
 * frame buffer so ink and dot never drift or flicker, with zero ambient glow behind text.
 */
export function Preloader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishedRef = useRef(false);

  useIsoLayoutEffect(() => {
    const html = document.documentElement;

    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);

    const snapTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    };

    const pin = () => {
      if (html.dataset.intro !== "done") snapTop();
    };
    const stopPinning = () => window.removeEventListener("scroll", pin);
    window.addEventListener("scroll", pin, { passive: true });

    let cancelled = false;
    let activeRaf = 0;
    let fadeTimer = 0;
    let failsafeTimer = 0;
    let postSkipCleanupTimer = 0;

    const onScrollKeyGuard = (e: KeyboardEvent) => {
      if (isScrollKeyEvent(e)) {
        e.preventDefault();
        e.stopPropagation();
        snapTop();
      }
    };

    const removeScrollGuardListeners = () => {
      window.removeEventListener("keydown", onScrollKeyGuard, true);
      window.removeEventListener("keypress", onScrollKeyGuard, true);
      window.removeEventListener("keyup", onScrollKeyGuard, true);
      window.removeEventListener("scroll", snapTop);
    };

    const cleanupSkip = () => {
      window.removeEventListener("pointerdown", skip, true);
      window.removeEventListener("touchstart", skip, true);
      window.removeEventListener("keydown", onKeySkip, true);
      window.removeEventListener("wheel", skip, true);
    };

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      cancelled = true;
      if (activeRaf) cancelAnimationFrame(activeRaf);
      window.clearTimeout(failsafeTimer);
      cleanupSkip();
      stopPinning();
      html.dataset.intro = "done";
      setLeaving(true);
      fadeTimer = window.setTimeout(() => setGone(true), T.fade);
    };

    const skip = () => finish();

    const onKeySkip = (e: KeyboardEvent) => {
      if (isScrollKeyEvent(e)) {
        e.preventDefault();
        e.stopPropagation();
        snapTop();
        window.addEventListener("keydown", onScrollKeyGuard, { capture: true, passive: false });
        window.addEventListener("keypress", onScrollKeyGuard, { capture: true, passive: false });
        window.addEventListener("keyup", onScrollKeyGuard, { capture: true, passive: false });
        window.addEventListener("scroll", snapTop, { passive: true });
        finish();
        snapTop();
        postSkipCleanupTimer = window.setTimeout(() => {
          snapTop();
          removeScrollGuardListeners();
        }, 450);
        return;
      }
      finish();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      finishedRef.current = true;
      html.dataset.intro = "done";
      stopPinning();
      setGone(true);
      return;
    }

    html.dataset.intro = "pending";
    failsafeTimer = window.setTimeout(finish, T.failsafe);

    window.addEventListener("pointerdown", skip, { capture: true, passive: true });
    window.addEventListener("touchstart", skip, { capture: true, passive: true });
    window.addEventListener("keydown", onKeySkip, { capture: true, passive: false });
    window.addEventListener("wheel", skip, { capture: true, passive: true });

    const canvas = canvasRef.current;
    if (!canvas) {
      finish();
      return;
    }
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) {
      finish();
      return;
    }

    let scale = 1;
    let cachedHaloGrad: CanvasGradient | null = null;
    let cachedHaloCoreR = 0;

    let doneCanvas: HTMLCanvasElement | null = null;
    let doneWordRef: CompiledWord | null = null;
    let doneCount = -1;
    let doneScale = 0;

    const syncCanvasSize = () => {
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      const maxByH = (window.innerHeight * 0.32 * VB_W) / VB_H;
      const cssW = Math.round(Math.min(window.innerWidth * 0.84, maxByH, 1020));
      const cssH = (cssW * VB_H) / VB_W;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      scale = (cssW * dpr) / VB_W;
      doneWordRef = null;
    };
    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    const clearCanvas = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const drawDot = (x: number, y: number, alpha: number, coreR: number, dotScale = 1) => {
      if (alpha <= 0.01 || dotScale <= 0.05) return;
      const haloR = coreR * 1.55;
      if (!cachedHaloGrad || cachedHaloCoreR !== coreR) {
        const g = ctx.createRadialGradient(0, 0, coreR * 0.7, 0, 0, haloR);
        g.addColorStop(0, "rgba(255,255,255,0.28)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        cachedHaloGrad = g;
        cachedHaloCoreR = coreR;
      }
      const dotS = scale * dotScale;
      ctx.save();
      ctx.setTransform(dotS, 0, 0, dotS, x * scale, y * scale);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cachedHaloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const makeGradient = (w: number) => {
      const g = ctx.createLinearGradient(0, 0, w, 14);
      for (const [stop, color] of SPECTRUM_STOPS) g.addColorStop(stop, color);
      return g;
    };

    const supportsPath2D = typeof Path2D !== "undefined";
    let cachedWordRef: CompiledWord | null = null;
    let cachedActiveIdx = -1;
    let cachedSegIdx = -1;
    let cachedDonePaths: Path2D[] = [];
    let cachedPrefixPath: Path2D | null = null;

    const ensureDoneBitmap = (word: CompiledWord, grad: CanvasGradient, activeIdx: number) => {
      if (activeIdx <= 0) return null;
      if (doneCanvas && doneWordRef === word && doneCount === activeIdx && doneScale === scale) {
        return doneCanvas;
      }
      if (!doneCanvas) doneCanvas = document.createElement("canvas");
      if (doneCanvas.width !== canvas.width || doneCanvas.height !== canvas.height) {
        doneCanvas.width = canvas.width;
        doneCanvas.height = canvas.height;
      }
      const dctx = doneCanvas.getContext("2d");
      if (!dctx) return null;
      dctx.setTransform(1, 0, 0, 1, 0, 0);
      dctx.clearRect(0, 0, doneCanvas.width, doneCanvas.height);
      dctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
      dctx.strokeStyle = grad;
      dctx.lineWidth = word.strokeW;
      dctx.lineCap = "round";
      dctx.lineJoin = "round";
      for (let mi = 0; mi < activeIdx && mi < word.motions.length; mi++) {
        if (supportsPath2D && cachedDonePaths[mi]) {
          dctx.stroke(cachedDonePaths[mi]);
        } else {
          const segs = word.motions[mi].segs;
          if (!segs.length) continue;
          dctx.beginPath();
          dctx.moveTo(segs[0][0].x, segs[0][0].y);
          for (let si = 0; si < segs.length; si++) {
            const s = segs[si];
            dctx.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
          }
          dctx.stroke();
        }
      }
      doneWordRef = word;
      doneCount = activeIdx;
      doneScale = scale;
      return doneCanvas;
    };

    /** Stroke completed motions via offscreen bitmap + active De Casteljau head via Path2D prefix. */
    const drawWord = (
      word: CompiledWord,
      grad: CanvasGradient,
      activeIdx: number,
      sample: MotionSample | null,
      wordAlpha = 1
    ) => {
      clearCanvas();
      if (wordAlpha <= 0.01) return;

      if (supportsPath2D && cachedWordRef !== word) {
        cachedWordRef = word;
        cachedActiveIdx = -1;
        cachedSegIdx = -1;
        cachedPrefixPath = null;
        cachedDonePaths = word.motions.map((m) => {
          const p = new Path2D();
          if (m.segs.length) {
            p.moveTo(m.segs[0][0].x, m.segs[0][0].y);
            for (let si = 0; si < m.segs.length; si++) {
              const s = m.segs[si];
              p.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
            }
          }
          return p;
        });
      }

      if (activeIdx > 0) {
        const baked = ensureDoneBitmap(word, grad, activeIdx);
        if (baked) {
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = wordAlpha;
          ctx.drawImage(baked, 0, 0);
          ctx.restore();
        }
      }

      if (!sample || activeIdx >= word.motions.length) return;

      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
      ctx.globalAlpha = wordAlpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = word.strokeW;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const segs = word.motions[activeIdx].segs;
      if (segs.length) {
        if (supportsPath2D) {
          if (cachedActiveIdx !== activeIdx || cachedSegIdx !== sample.segIdx || !cachedPrefixPath) {
            cachedActiveIdx = activeIdx;
            cachedSegIdx = sample.segIdx;
            const prefix = new Path2D();
            prefix.moveTo(segs[0][0].x, segs[0][0].y);
            for (let si = 0; si < sample.segIdx && si < segs.length; si++) {
              const s = segs[si];
              prefix.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
            }
            cachedPrefixPath = prefix;
          }
          const framePath = new Path2D(cachedPrefixPath);
          if (sample.segIdx < segs.length && sample.segT > 0) {
            const head = splitCubicHead(segs[sample.segIdx], sample.segT);
            framePath.bezierCurveTo(head[1].x, head[1].y, head[2].x, head[2].y, head[3].x, head[3].y);
          }
          ctx.stroke(framePath);
        } else {
          ctx.beginPath();
          ctx.moveTo(segs[0][0].x, segs[0][0].y);
          for (let si = 0; si < sample.segIdx && si < segs.length; si++) {
            const s = segs[si];
            ctx.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
          }
          if (sample.segIdx < segs.length && sample.segT > 0) {
            const head = splitCubicHead(segs[sample.segIdx], sample.segT);
            ctx.bezierCurveTo(head[1].x, head[1].y, head[2].x, head[2].y, head[3].x, head[3].y);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const run = async () => {
      try {
        const hello = compileWord(HELLO_WORD);
        const namaste = compileWord(NAMASTE_WORD);
        const helloGrad = makeGradient(hello.w);
        const namasteGrad = makeGradient(namaste.w);

        type Segment = {
          dur: number;
          render: (elapsed: number, p: number) => void;
        };

        const timeline: Segment[] = [];
        const addWordTimeline = (
          word: CompiledWord,
          grad: CanvasGradient,
          holdMs: number,
          exitMode: "clear" | "dotOut"
        ) => {
          const dotR = word.strokeW * 0.5 + 0.15;
          const first = word.motions[0];
          // C1 Hermite glide with bounded control arc so dot stays comfortably centered
          // above bottom baseline while matching first stroke entry tangent smoothly.
          const vLen = Math.min(48, (first.startSpeed * T.rise) / 3);
          const c1 = {
            x: CENTER.x + (first.startX - CENTER.x) * 0.35,
            y: Math.min(CENTER.y, first.startY) + 4,
          };
          const c2 = {
            x: first.startX - first.startTx * vLen,
            y: first.startY - first.startTy * vLen,
          };

          timeline.push({
            dur: T.dotIn,
            render: (_e, p) => {
              const k = easeOutCubic(p);
              clearCanvas();
              drawDot(CENTER.x, CENTER.y, k, dotR, 0.72 + 0.28 * k);
            },
          });

          timeline.push({
            dur: T.rise,
            render: (_e, p) => {
              const k = easeInOutCubic(p);
              const m = 1 - k;
              const x =
                m * m * m * CENTER.x +
                3 * m * m * k * c1.x +
                3 * m * k * k * c2.x +
                k * k * k * first.startX;
              const y =
                m * m * m * CENTER.y +
                3 * m * m * k * c1.y +
                3 * m * k * k * c2.y +
                k * k * k * first.startY;
              clearCanvas();
              drawDot(x, y, 1, dotR);
            },
          });

          timeline.push({
            dur: first.durMs,
            render: (_e, p) => {
              const s = queryMotion(first, easeInOutSine(p));
              const tipLocal = evalCubic(first.segs[s.segIdx], s.segT);
              drawWord(word, grad, 0, s, 1);
              drawDot(tipLocal.x + word.ox, tipLocal.y + word.oy, 1, dotR);
            },
          });

          let lastX = first.endX;
          let lastY = first.endY;
          for (let i = 1; i < word.motions.length; i++) {
            const m = word.motions[i];
            const prevX = lastX;
            const prevY = lastY;
            const hopDist = Math.hypot(m.startX - prevX, m.startY - prevY);
            const hopDur = Math.min(T.hopMax, Math.max(T.hopMin, (hopDist / T.hopSpeed) * 1000));

            timeline.push({
              dur: hopDur,
              render: (_e, p) => {
                const k = easeInOutSine(p);
                const arcY = Math.sin(Math.PI * p) * -12;
                const alpha = 1 - 0.3 * Math.sin(Math.PI * p);
                drawWord(word, grad, i, null, 1);
                drawDot(prevX + (m.startX - prevX) * k, prevY + (m.startY - prevY) * k + arcY, alpha, dotR);
              },
            });

            timeline.push({
              dur: m.durMs,
              render: (_e, p) => {
                const s = queryMotion(m, easeInOutSine(p));
                const tipLocal = evalCubic(m.segs[s.segIdx], s.segT);
                drawWord(word, grad, i, s, 1);
                drawDot(tipLocal.x + word.ox, tipLocal.y + word.oy, 1, dotR);
              },
            });

            lastX = m.endX;
            lastY = m.endY;
          }

          const endX = lastX;
          const endY = lastY;

          timeline.push({
            dur: holdMs,
            render: (_e, p) => {
              const k = easeInOutSine(p);
              drawWord(word, grad, word.motions.length, null, 1);
              drawDot(endX, endY, 1, dotR, 1 - 0.1 * k);
            },
          });

          if (exitMode === "clear") {
            timeline.push({
              dur: T.clear1,
              render: (_e, p) => {
                const k = easeInOutSine(p);
                drawWord(word, grad, word.motions.length, null, 1 - k);
                drawDot(endX, endY, Math.max(0, 1 - k * 1.35), dotR, 0.9 - 0.25 * k);
              },
            });
            timeline.push({
              dur: T.swap,
              render: () => clearCanvas(),
            });
          } else {
            timeline.push({
              dur: T.dotOut,
              render: (_e, p) => {
                const k = easeOutCubic(p);
                drawWord(word, grad, word.motions.length, null, 1);
                drawDot(endX, endY, 1 - k, dotR, 0.9 - 0.45 * k);
              },
            });
          }
        };

        addWordTimeline(hello, helloGrad, T.hold1, "clear");
        addWordTimeline(namaste, namasteGrad, T.hold2, "dotOut");

        const starts: number[] = [];
        let totalDur = 0;
        for (const seg of timeline) {
          starts.push(totalDur);
          totalDur += seg.dur;
        }

        clearCanvas();
        // Pre-warm both words' offscreen bitmaps + Path2D caches across two idle frames before tick 0
        // so switching from "hello" to "namaste" allocates zero paths mid-stroke.
        drawWord(namaste, namasteGrad, 0, namaste.motions[0].samples[0], 0.02);
        drawWord(hello, helloGrad, 0, hello.motions[0].samples[0], 0.02);
        clearCanvas();
        await new Promise<void>((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r()))
        );
        if (cancelled) return;

        let segIdx = 0;
        let prevNow = 0;
        let wallStart = 0;

        const tick = (now: number) => {
          if (cancelled) return;
          if (wallStart === 0) {
            wallStart = now;
            prevNow = now;
          } else {
            const rawDt = now - prevNow;
            prevNow = now;
            // Shift clock only on huge pauses (>80ms e.g. tab switch) so normal frame timing stays locked to wall phase
            if (rawDt > 80) wallStart += rawDt - 16.667;
          }
          const timelineElapsed = Math.min(totalDur, Math.max(0, now - wallStart));

          while (segIdx + 1 < timeline.length && timelineElapsed >= starts[segIdx + 1]) {
            segIdx++;
          }
          const seg = timeline[segIdx];
          const localElapsed = Math.max(0, timelineElapsed - starts[segIdx]);
          const p = seg.dur > 0 ? Math.min(1, localElapsed / seg.dur) : 1;
          seg.render(localElapsed, p);

          if (timelineElapsed < totalDur) {
            activeRaf = requestAnimationFrame(tick);
          } else {
            activeRaf = 0;
            finish();
          }
        };

        activeRaf = requestAnimationFrame(tick);
      } catch {
        finish();
      }
    };

    run();

    return () => {
      cancelled = true;
      if (activeRaf) cancelAnimationFrame(activeRaf);
      window.removeEventListener("resize", syncCanvasSize);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(postSkipCleanupTimer);
      cleanupSkip();
      removeScrollGuardListeners();
      stopPinning();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      style={{ transitionDuration: `${T.fade}ms`, willChange: "opacity" }}
      className={`fixed inset-0 z-[120] grid place-items-center bg-black transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <canvas
        ref={canvasRef}
        style={{ transitionDuration: `${T.fade}ms`, willChange: "transform" }}
        className={`block transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] ${
          leaving ? "scale-[1.02]" : "scale-100"
        }`}
      />
    </div>
  );
}
