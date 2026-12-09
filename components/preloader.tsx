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
  dotIn: 220, // white pen dot fades in smoothly at stage center
  rise: 380, // dot glides smoothly onto the first letter start
  speed: 620, // fluid cursive velocity (pen units / sec, modulated gently by curvature)
  hopMin: 180, // shortest pen-lift hop duration (e.g. up to "t" crossbar)
  hopMax: 290, // longest pen-lift hop duration
  hopSpeed: 880, // pen-lift hop velocity
  hold1: 300, // pause after "hello" completes
  clear1: 240, // smooth fade to pure black before page 2
  swap: 130, // pure black beat before "namaste"
  hold2: 400, // pause after "namaste" completes
  dotOut: 190, // dot fades out cleanly before stage dissolve
  fade: 520, // stage crossfade into hero
  failsafe: 18000, // safety cutoff with ample headroom so throttled devices never truncate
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
      const steps = 16;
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

    // Apply natural human pen curvature velocity modulation (Two-Thirds Power Law)
    const M = raw.length;
    const rawWeights = new Float64Array(M);
    for (let i = 0; i < M; i++) {
      const a = raw[Math.max(0, i - 3)];
      const b = raw[i];
      const c = raw[Math.min(M - 1, i + 3)];
      const d1x = b.x - a.x;
      const d1y = b.y - a.y;
      const d2x = c.x - b.x;
      const d2y = c.y - b.y;
      const l1 = Math.hypot(d1x, d1y);
      const l2 = Math.hypot(d2x, d2y);
      let slow = 1;
      if (l1 > 0.2 && l2 > 0.2) {
        const dot = Math.max(-1, Math.min(1, (d1x * d2x + d1y * d2y) / (l1 * l2)));
        const turn = (1 - dot) * 0.5;
        slow = 1 + 2.4 * Math.pow(turn, 1.35);
      }
      const p = i / Math.max(1, M - 1);
      if (p < 0.05) slow *= 1.3 - 0.3 * (p / 0.05);
      if (p > 0.9) slow *= 1 + 0.8 * Math.pow((p - 0.9) / 0.1, 2);
      rawWeights[i] = slow;
    }

    let weights = rawWeights;
    for (let pass = 0; pass < 4; pass++) {
      const next = new Float64Array(M);
      next[0] = weights[0];
      next[M - 1] = weights[M - 1];
      for (let i = 1; i < M - 1; i++) {
        next[i] = 0.25 * weights[i - 1] + 0.5 * weights[i] + 0.25 * weights[i + 1];
      }
      weights = next;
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

    const effectiveLen = totalLen * 0.68 + maxT * 0.32;
    const durMs = Math.max(250, (effectiveLen / T.speed) * 1000);

    return {
      segs,
      samples,
      durMs,
      startX: samples[0]?.x ?? CENTER.x,
      startY: samples[0]?.y ?? CENTER.y,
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
  const segT =
    a.segIdx === b.segIdx
      ? a.segT + (b.segT - a.segT) * f
      : f < 0.5
        ? a.segT + (1 - a.segT) * (f * 2)
        : b.segT * ((f - 0.5) * 2);
  const segIdx = a.segIdx === b.segIdx ? a.segIdx : f < 0.5 ? a.segIdx : b.segIdx;
  const ptLocal = evalCubic(motion.segs[segIdx], segT);
  // Keep x,y exact relative to compiled word offset computed at query site
  void ptLocal;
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
    const waitTimers = new Set<number>();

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
      waitTimers.forEach((id) => window.clearTimeout(id));
      waitTimers.clear();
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
        }, 200);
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
    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cssW = Math.min(window.innerWidth * 0.86, 780);
      const cssH = (cssW * VB_H) / VB_W;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      scale = (cssW * dpr) / VB_W;
    };
    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    const clearCanvas = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const drawDot = (x: number, y: number, alpha: number, coreR: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.arc(x, y, coreR * 1.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const makeGradient = (w: number) => {
      const g = ctx.createLinearGradient(0, 0, w, 14);
      for (const [stop, color] of SPECTRUM_STOPS) g.addColorStop(stop, color);
      return g;
    };

    /** Stroke completed motions (0..activeIdx-1) plus partial De Casteljau head on activeIdx. */
    const drawWord = (
      word: CompiledWord,
      grad: CanvasGradient,
      activeIdx: number,
      sample: MotionSample | null,
      wordAlpha = 1
    ) => {
      clearCanvas();
      if (wordAlpha <= 0.01) return;
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, word.ox * scale, word.oy * scale);
      ctx.globalAlpha = wordAlpha;
      ctx.strokeStyle = grad;
      ctx.lineWidth = word.strokeW;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Draw already-finished motions in full
      for (let mi = 0; mi < activeIdx && mi < word.motions.length; mi++) {
        const segs = word.motions[mi].segs;
        if (!segs.length) continue;
        ctx.beginPath();
        ctx.moveTo(segs[0][0].x, segs[0][0].y);
        for (let si = 0; si < segs.length; si++) {
          const s = segs[si];
          ctx.bezierCurveTo(s[1].x, s[1].y, s[2].x, s[2].y, s[3].x, s[3].y);
        }
        ctx.stroke();
      }

      // Draw current partial motion up to exact De Casteljau split (sub-pixel smooth!)
      if (sample && activeIdx < word.motions.length) {
        const segs = word.motions[activeIdx].segs;
        if (segs.length) {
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

    const rafLoop = (
      durMs: number,
      onFrame: (p: number, elapsed: number) => void
    ): Promise<boolean> =>
      new Promise((resolve) => {
        if (cancelled) return resolve(false);
        const dur = Math.max(1, durMs);
        let prevNow = 0;
        let elapsed = 0;
        const tick = (now: number) => {
          if (cancelled) return resolve(false);
          if (prevNow === 0) {
            prevNow = now;
            onFrame(0, 0);
            activeRaf = requestAnimationFrame(tick);
            return;
          }
          const dt = Math.min(24, Math.max(0, now - prevNow));
          prevNow = now;
          elapsed = Math.min(dur, elapsed + dt);
          const p = elapsed / dur;
          onFrame(p, elapsed);
          if (p < 1) {
            activeRaf = requestAnimationFrame(tick);
          } else {
            activeRaf = 0;
            resolve(true);
          }
        };
        activeRaf = requestAnimationFrame(tick);
      });

    const wait = (ms: number): Promise<boolean> =>
      new Promise((resolve) => {
        if (cancelled) return resolve(false);
        const id = window.setTimeout(() => {
          waitTimers.delete(id);
          resolve(!cancelled);
        }, ms);
        waitTimers.add(id);
      });

    const playWord = async (word: CompiledWord) => {
      const grad = makeGradient(word.w);
      const dotR = word.strokeW * 0.5 + 0.15;
      const first = word.motions[0];
      const topArchY = Math.min(CENTER.y, first.startY) - 22;
      const c1 = { x: CENTER.x + (first.startX - CENTER.x) * 0.36, y: topArchY };
      const c2 = {
        x: first.startX + (CENTER.x - first.startX) * 0.2,
        y: Math.min(CENTER.y, first.startY) - 9,
      };

      // 1. White pen dot fades in at center
      if (
        !(await rafLoop(T.dotIn, (p) => {
          clearCanvas();
          drawDot(CENTER.x, CENTER.y, easeOutCubic(p), dotR);
        }))
      ) {
        return null;
      }

      // 2. Unified glide + first continuous cursive stroke
      const ok0 = await rafLoop(T.rise + first.durMs, (_p, elapsed) => {
        if (elapsed < T.rise) {
          const k = easeInOutCubic(Math.min(1, elapsed / T.rise));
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
        } else {
          const wp = Math.min(1, (elapsed - T.rise) / first.durMs);
          const s = queryMotion(first, wp);
          const tipLocal = evalCubic(first.segs[s.segIdx], s.segT);
          const tipX = tipLocal.x + word.ox;
          const tipY = tipLocal.y + word.oy;
          drawWord(word, grad, 0, s, 1);
          drawDot(tipX, tipY, 1, dotR);
        }
      });
      if (!ok0) return null;

      let lastX = first.endX;
      let lastY = first.endY;

      // 3. Subsequent lifted strokes (e.g. crossing "t" last in Namaste)
      for (let i = 1; i < word.motions.length; i++) {
        const m = word.motions[i];
        const hopDist = Math.hypot(m.startX - lastX, m.startY - lastY);
        const hopDur = Math.min(T.hopMax, Math.max(T.hopMin, (hopDist / T.hopSpeed) * 1000));

        const hopOk = await rafLoop(hopDur, (p) => {
          const k = easeInOutSine(p);
          const arcY = Math.sin(Math.PI * p) * -12;
          const alpha = 1 - 0.3 * Math.sin(Math.PI * p);
          drawWord(word, grad, i, null, 1);
          drawDot(
            lastX + (m.startX - lastX) * k,
            lastY + (m.startY - lastY) * k + arcY,
            alpha,
            dotR
          );
        });
        if (!hopOk) return null;

        const okSt = await rafLoop(m.durMs, (p) => {
          const s = queryMotion(m, easeInOutSine(p));
          const tipLocal = evalCubic(m.segs[s.segIdx], s.segT);
          drawWord(word, grad, i, s, 1);
          drawDot(tipLocal.x + word.ox, tipLocal.y + word.oy, 1, dotR);
        });
        if (!okSt) return null;

        lastX = m.endX;
        lastY = m.endY;
      }

      return { grad, dotR, endX: lastX, endY: lastY };
    };

    const run = async () => {
      try {
        const hello = compileWord(HELLO_WORD);
        const namaste = compileWord(NAMASTE_WORD);

        clearCanvas();
        // Settle 2 paint frames so Next.js mount never steals animation frame #1
        await new Promise<void>((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r()))
        );
        if (cancelled) return;

        const helloRes = await playWord(hello);
        if (!helloRes) return;
        if (!(await wait(T.hold1))) return;

        const clearOk = await rafLoop(T.clear1, (p) => {
          const k = easeInOutSine(p);
          drawWord(hello, helloRes.grad, hello.motions.length, null, 1 - k);
          drawDot(helloRes.endX, helloRes.endY, Math.max(0, 1 - k * 1.35), helloRes.dotR);
        });
        if (!clearOk || cancelled) return;
        clearCanvas();
        if (!(await wait(T.swap))) return;

        const namRes = await playWord(namaste);
        if (!namRes) return;
        if (!(await wait(T.hold2))) return;

        await rafLoop(T.dotOut, (p) => {
          drawWord(namaste, namRes.grad, namaste.motions.length, null, 1);
          drawDot(namRes.endX, namRes.endY, 1 - easeOutCubic(p), namRes.dotR);
        });
        finish();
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
      waitTimers.forEach((id) => window.clearTimeout(id));
      waitTimers.clear();
      cleanupSkip();
      removeScrollGuardListeners();
      stopPinning();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      style={{ transitionDuration: `${T.fade}ms` }}
      className={`fixed inset-0 z-[120] grid place-items-center bg-black transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)] ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}
