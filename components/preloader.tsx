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
  dotIn: 280, // white pen dot breathes in softly at center
  rise: 540, // silky Hermite glide into first stroke start
  speed: 410, // unhurried Apple-pace velocity for silky 60/120Hz curves
  hopMin: 210, // shortest pen-lift hop duration (e.g. up to "t" crossbar)
  hopMax: 300, // longest pen-lift hop duration
  hopSpeed: 760, // gentle pen-lift hop velocity
  hold1: 360, // calm pause after "hello" completes
  clear1: 340, // smooth dissolve to pure black before page 2
  swap: 140, // quiet black beat before "namaste"
  hold2: 420, // calm pause after "namaste" completes
  dotOut: 280, // dot gently dissolves before stage crossfade
  fade: 820, // buttery stage crossfade into hero
  failsafe: 4500, // safety cutoff so mobile Chrome can never stall on a blank screen
};

const INTRO_SEEN_KEY = "shuv_intro_seen_v1";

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
const easeInOutSine = (p: number) => -(Math.cos(Math.PI * p) - 1) / 2;
/** Blended sine + linear curve: graceful acceleration & deceleration with gentle mid-flow. */
const easeFlow = (p: number) => p + (easeInOutSine(p) - p) * 0.62;
/** Soft entry curve into first stroke — avoids a dead mechanical stop at the join. */
const easeGlideJoin = (p: number) => p - 0.16 * Math.sin(Math.PI * 2 * p) / (Math.PI * 2);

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
      const steps = 64;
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

    // Gentle arc-length curvature weighting + wide triangle filter so speed glides
    // organically around tight loops without abrupt 1-frame velocity drops.
    const M = raw.length;
    const arc = new Float64Array(M);
    for (let i = 1; i < M; i++) arc[i] = arc[i - 1] + raw[i].ds;

    const rawWeights = new Float64Array(M);
    const ARC_R = 16;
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
        const sharp = Math.max(0, -dot - 0.35) / 0.65;
        slow = 1 + 0.52 * Math.pow(sharp, 1.35);
      }
      const remArc = totalLen - arc[i];
      if (remArc < 32) slow += 0.68 * Math.pow((32 - remArc) / 32, 2);
      rawWeights[i] = slow;
    }

    const SMOOTH_R = 28;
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
      history.replaceState(
        history.state,
        "",
        window.location.pathname + window.location.search
      );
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
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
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
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1";
    } catch {
      /* ignore */
    }
    // Skip replaying the full curtain on repeat opens/redirects in the same mobile browser session
    if (reduced || alreadySeen) {
      finishedRef.current = true;
      html.dataset.intro = "done";
      stopPinning();
      setGone(true);
      return;
    }

    html.dataset.intro = "pending";
    failsafeTimer = window.setTimeout(finish, T.failsafe);

    // Recover instantly if mobile Chrome restores from bfcache or resumes a backgrounded tab
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) finish();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible" && html.dataset.intro === "pending") {
        // Give initial paint a moment on fresh open, otherwise clear immediately
        if (performance.now() > 2500) finish();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibility);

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

    // Dedicated incremental ink layer per word: each completed cubic segment is baked ONCE,
    // so every animation frame is strictly O(1) — one GPU blit + one De Casteljau cubic head!
    // Zero per-frame Path2D allocations and zero GC pauses on 60/120Hz displays.
    interface WordBake {
      canvas: HTMLCanvasElement;
      ctx: CanvasRenderingContext2D;
      grad: CanvasGradient;
      motionIdx: number;
      segIdx: number;
      scale: number;
    }
    const wordBakes = new WeakMap<CompiledWord, WordBake>();

    const syncCanvasSize = () => {
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
      const maxByH = (window.innerHeight * 0.32 * VB_W) / VB_H;
      const cssW = Math.round(Math.min(window.innerWidth * 0.84, maxByH, 1020));
      const cssH = Math.round((cssW * VB_H) / VB_W);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      scale = (cssW * dpr) / VB_W;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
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

    const makeGradient = (targetCtx: CanvasRenderingContext2D, w: number) => {
      const g = targetCtx.createLinearGradient(0, 0, w, 14);
      for (const [stop, color] of SPECTRUM_STOPS) g.addColorStop(stop, color);
      return g;
    };

    const strokeCompletedMotion = (
      bctx: CanvasRenderingContext2D,
      word: CompiledWord,
      mi: number,
      grad: CanvasGradient
    ) => {
      const segs = word.motions[mi]?.segs;
      if (!segs || !segs.length) return;
      bctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
      bctx.strokeStyle = grad;
      bctx.lineWidth = word.strokeW;
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.beginPath();
      bctx.moveTo(segs[0][0].x, segs[0][0].y);
      for (let si = 0; si < segs.length; si++) {
        const s = segs[si];
        bctx.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
      }
      bctx.stroke();
    };

    const strokeMotionSegmentRange = (
      bctx: CanvasRenderingContext2D,
      word: CompiledWord,
      mi: number,
      fromSegInclusive: number,
      toSegExclusive: number,
      grad: CanvasGradient
    ) => {
      const segs = word.motions[mi]?.segs;
      if (!segs || !segs.length) return;
      const start = Math.max(0, fromSegInclusive);
      const end = Math.min(toSegExclusive, segs.length);
      if (start >= end) return;
      bctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
      bctx.strokeStyle = grad;
      bctx.lineWidth = word.strokeW;
      bctx.lineCap = "round";
      bctx.lineJoin = "round";
      bctx.beginPath();
      bctx.moveTo(segs[start][0].x, segs[start][0].y);
      for (let si = start; si < end; si++) {
        const s = segs[si];
        bctx.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
      }
      bctx.stroke();
    };

    const getBake = (word: CompiledWord, activeIdx: number, activeSegIdx: number): WordBake | null => {
      let bake = wordBakes.get(word);
      if (!bake) {
        const c = document.createElement("canvas");
        c.width = canvas.width;
        c.height = canvas.height;
        const bctx = c.getContext("2d");
        if (!bctx) return null;
        bake = {
          canvas: c,
          ctx: bctx,
          grad: makeGradient(bctx, word.w),
          motionIdx: -1,
          segIdx: -1,
          scale: -1,
        };
        wordBakes.set(word, bake);
      }

      const needsReset =
        bake.scale !== scale ||
        bake.canvas.width !== canvas.width ||
        bake.canvas.height !== canvas.height ||
        activeIdx < bake.motionIdx ||
        (activeIdx === bake.motionIdx && activeSegIdx < bake.segIdx);

      if (needsReset) {
        if (bake.canvas.width !== canvas.width || bake.canvas.height !== canvas.height) {
          bake.canvas.width = canvas.width;
          bake.canvas.height = canvas.height;
        }
        bake.ctx.setTransform(1, 0, 0, 1, 0, 0);
        bake.ctx.clearRect(0, 0, bake.canvas.width, bake.canvas.height);
        bake.grad = makeGradient(bake.ctx, word.w);
        bake.motionIdx = 0;
        bake.segIdx = 0;
        bake.scale = scale;
        // Bake all prior completed motions in one shot (only on reset/resize)
        for (let mi = 0; mi < activeIdx && mi < word.motions.length; mi++) {
          strokeCompletedMotion(bake.ctx, word, mi, bake.grad);
        }
        bake.motionIdx = activeIdx;
        if (activeIdx < word.motions.length && activeSegIdx > 0) {
          strokeMotionSegmentRange(bake.ctx, word, activeIdx, 0, activeSegIdx, bake.grad);
          bake.segIdx = activeSegIdx;
        }
        return bake;
      }

      // Fast incremental advance: bake only newly completed segments/motions (zero double-stroking)
      if (activeIdx > bake.motionIdx || activeSegIdx > bake.segIdx) {
        while (bake.motionIdx < activeIdx && bake.motionIdx < word.motions.length) {
          strokeMotionSegmentRange(
            bake.ctx,
            word,
            bake.motionIdx,
            bake.segIdx,
            word.motions[bake.motionIdx].segs.length,
            bake.grad
          );
          bake.motionIdx++;
          bake.segIdx = 0;
        }
        if (activeIdx < word.motions.length && activeSegIdx > bake.segIdx) {
          strokeMotionSegmentRange(bake.ctx, word, activeIdx, bake.segIdx, activeSegIdx, bake.grad);
          bake.segIdx = activeSegIdx;
        }
      }
      return bake;
    };

    /**
     * O(1) frame draw: blit baked ink layer + stroke ONLY the active De Casteljau cubic segment.
     * Returns the exact head endpoint in global canvas coordinates so the dot never lags or wobbles.
     */
    const drawWord = (
      word: CompiledWord,
      grad: CanvasGradient,
      activeIdx: number,
      sample: MotionSample | null,
      wordAlpha = 1
    ): Pt | null => {
      clearCanvas();
      if (wordAlpha <= 0.01) return null;

      const safeSegIdx = sample ? sample.segIdx : 0;
      const bake = getBake(word, activeIdx, safeSegIdx);
      if (bake && (activeIdx > 0 || safeSegIdx > 0)) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = wordAlpha;
        ctx.drawImage(bake.canvas, 0, 0);
        ctx.restore();
      }

      if (!sample || activeIdx >= word.motions.length) return null;
      const segs = word.motions[activeIdx].segs;
      if (!segs.length || sample.segIdx >= segs.length) return null;

      const head = splitCubicHead(segs[sample.segIdx], sample.segT);
      if (sample.segT > 0) {
        ctx.save();
        ctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
        ctx.globalAlpha = wordAlpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = word.strokeW;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(head[0].x, head[0].y);
        ctx.bezierCurveTo(head[1].x, head[1].y, head[2].x, head[2].y, head[3].x, head[3].y);
        ctx.stroke();
        ctx.restore();
      }
      return { x: head[3].x + word.ox, y: head[3].y + word.oy };
    };

    const run = async () => {
      try {
        const hello = compileWord(HELLO_WORD);
        const namaste = compileWord(NAMASTE_WORD);
        const helloGrad = makeGradient(ctx, hello.w);
        const namasteGrad = makeGradient(ctx, namaste.w);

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
          const vLen = Math.min(54, (first.startSpeed * T.rise) / 3);
          const c1 = {
            x: CENTER.x + (first.startX - CENTER.x) * 0.36,
            y: Math.min(CENTER.y, first.startY) + 2,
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
              drawDot(CENTER.x, CENTER.y, k, dotR, 0.7 + 0.3 * k);
            },
          });

          timeline.push({
            dur: T.rise,
            render: (_e, p) => {
              const k = easeGlideJoin(p);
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
              const s = queryMotion(first, easeFlow(p));
              const tip = drawWord(word, grad, 0, s, 1);
              drawDot(tip ? tip.x : s.x, tip ? tip.y : s.y, 1, dotR);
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
            const midX = (prevX + m.startX) * 0.5;
            const midY = (prevY + m.startY) * 0.5 - Math.min(20, Math.max(10, hopDist * 0.14));

            timeline.push({
              dur: hopDur,
              render: (_e, p) => {
                const k = easeInOutSine(p);
                const u = 1 - k;
                // Smooth quadratic Bezier lift instead of sharp linear+sine kick
                const hx = u * u * prevX + 2 * u * k * midX + k * k * m.startX;
                const hy = u * u * prevY + 2 * u * k * midY + k * k * m.startY;
                const alpha = 1 - 0.24 * Math.sin(Math.PI * p);
                drawWord(word, grad, i, null, 1);
                drawDot(hx, hy, alpha, dotR);
              },
            });

            timeline.push({
              dur: m.durMs,
              render: (_e, p) => {
                const s = queryMotion(m, easeFlow(p));
                const tip = drawWord(word, grad, i, s, 1);
                drawDot(tip ? tip.x : s.x, tip ? tip.y : s.y, 1, dotR);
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
              drawDot(endX, endY, 1, dotR, 1 - 0.08 * k);
            },
          });

          if (exitMode === "clear") {
            timeline.push({
              dur: T.clear1,
              render: (_e, p) => {
                const k = easeInOutSine(p);
                drawWord(word, grad, word.motions.length, null, 1 - k);
                drawDot(endX, endY, Math.max(0, 1 - k * 1.25), dotR, 0.92 - 0.22 * k);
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
                drawDot(endX, endY, 1 - k, dotR, 0.92 - 0.42 * k);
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
        // Pre-allocate BOTH words' independent bake canvases before frame 0
        getBake(hello, 0, 0);
        getBake(namaste, 0, 0);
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
            prevNow = now;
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
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibility);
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
        style={{
          transitionDuration: `${T.fade}ms`,
          willChange: "transform",
          width: `min(84vw, calc(32vh * ${VB_W} / ${VB_H}), 1020px)`,
          aspectRatio: `${VB_W} / ${VB_H}`,
        }}
        className={`block transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] ${
          leaving ? "scale-[1.02]" : "scale-100"
        }`}
      />
    </div>
  );
}
