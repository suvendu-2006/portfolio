"use client";

import { useEffect, useRef, useState } from "react";
import {
  getActiveFestival,
  type ActiveFestival,
  type FestivalId,
} from "@/data/festivals";

const SESSION_KEY_PREFIX = "shuv_fest_seen_v1";

type ModeKey = "classic" | "studio";

function getCurrentMode(): ModeKey {
  if (typeof document === "undefined") return "classic";
  return document.documentElement.dataset.studioMode === "studio" ? "studio" : "classic";
}

function hasSeen(year: number, id: FestivalId, mode: ModeKey): boolean {
  try {
    return Boolean(window.sessionStorage.getItem(`${SESSION_KEY_PREFIX}:${year}:${id}:${mode}`));
  } catch {
    return false;
  }
}

function markSeen(year: number, id: FestivalId, mode: ModeKey): void {
  try {
    window.sessionStorage.setItem(`${SESSION_KEY_PREFIX}:${year}:${id}:${mode}`, "1");
  } catch {
    /* ignore */
  }
}

function waitForIntro(): Promise<void> {
  return new Promise((resolve) => {
    const root = document.documentElement;
    if (root.dataset.intro !== "pending") {
      resolve();
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      mo.disconnect();
      window.clearTimeout(timer);
      window.setTimeout(resolve, 650);
    };
    const mo = new MutationObserver(() => {
      if (root.dataset.intro === "done" || root.dataset.intro !== "pending") {
        done();
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
    const timer = window.setTimeout(done, 5200);
  });
}

/* ============================================================================
   10 BESPOKE, MUSEUM-GRADE CANVAS 2D FESTIVAL ANIMATIONS
   Every renderer returns a cleanup function and respects mobile density.
   ============================================================================ */

function startFireworks(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  interface P { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; size: number; color: string; twinkle: number; g: number; drag: number; }
  interface R { x: number; y: number; vx: number; vy: number; ty: number; color: string; trail: Array<{ x: number; y: number }>; }
  const particles: P[] = [];
  const rockets: R[] = [];
  const launches = [
    { at: 80, xf: 0.22, yf: 0.27, c: palette[0] },
    { at: 520, xf: 0.78, yf: 0.24, c: palette[2] },
    { at: 1200, xf: 0.5, yf: 0.19, c: palette[4] },
    { at: 2050, xf: 0.32, yf: 0.28, c: palette[3] },
    { at: 2650, xf: 0.68, yf: 0.29, c: palette[1] },
  ];
  const launched = new Set<number>();
  const spawn = (bx: number, by: number, col: string) => {
    const cnt = isMobile ? 36 : 56;
    for (let i = 0; i < cnt; i++) {
      const a = (Math.PI * 2 * i) / cnt + (Math.random() - 0.5) * 0.14;
      const spd = (isMobile ? 70 : 102) * (i % 3 === 0 ? 0.58 : 1) * (0.74 + Math.random() * 0.5);
      particles.push({
        x: bx, y: by, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0, maxLife: 1.85 + Math.random() * 1.15,
        size: (isLight ? 1.6 : 1.35) + Math.random() * 1.5,
        color: Math.random() < 0.25 ? palette[Math.floor(Math.random() * palette.length)] : col,
        twinkle: Math.random() * Math.PI * 2, g: 34 + Math.random() * 14, drag: 0.972,
      });
    }
  };
  return (elapsed: number, dt: number) => {
    const cw = w(), ch = h();
    launches.forEach((lt, i) => {
      if (!launched.has(i) && elapsed >= lt.at) {
        launched.add(i);
        const tx = cw * (lt.xf + (Math.random() - 0.5) * 0.06);
        const ty = ch * (lt.yf + (Math.random() - 0.5) * 0.04);
        rockets.push({ x: tx, y: ch * 0.92, vx: (Math.random() - 0.5) * 14, vy: -Math.max(430, (ch * 0.92 - ty) * 1.48), ty, color: lt.c, trail: [] });
      }
    });
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx * dt; r.y += r.vy * dt; r.vy *= 0.985;
      if (r.trail.length > 1) {
        ctx.strokeStyle = isLight ? "rgba(176,118,22,0.72)" : "rgba(244,213,141,0.72)";
        ctx.lineWidth = isLight ? 1.9 : 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let j = 1; j < r.trail.length; j++) ctx.lineTo(r.trail[j].x, r.trail[j].y);
        ctx.stroke();
      }
      if (r.y <= r.ty || r.vy > -60) { spawn(r.x, r.y, r.color); rockets.splice(i, 1); }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const pr = p.life / p.maxLife;
      const alpha = Math.pow(1 - pr, 1.5) * (0.78 + 0.22 * Math.sin(p.twinkle + elapsed * 0.015)) * (isLight ? 0.92 : 0.98);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - pr * 0.35), 0, Math.PI * 2);
      ctx.fill();
      if (p.size > 1.5 && pr < 0.55) {
        ctx.globalAlpha = alpha * (isLight ? 0.16 : 0.24);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  };
}

/** Falling botanical rose petals / mimosa blossoms / eucalyptus leaves */
function startBotanicalDrift(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  kind: "petal" | "mimosa" | "leaf",
  isMobile: boolean,
) {
  const count = isMobile ? 28 : 48;
  const items = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: -0.08 - Math.random() * 0.95,
    speedY: (kind === "mimosa" ? 0.055 : 0.068) + Math.random() * 0.055,
    swayAmp: 0.025 + Math.random() * 0.04,
    swayFreq: 0.9 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
    size: (kind === "mimosa" ? 4.5 : kind === "leaf" ? 9 : 8) + Math.random() * (kind === "mimosa" ? 4 : 7),
    rot: Math.random() * Math.PI * 2,
    rotSpd: (Math.random() - 0.5) * 1.6,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: 0.62 + Math.random() * 0.3,
  }));

  return (elapsed: number, dt: number) => {
    const cw = w(), ch = h();
    const fadeOut = elapsed > 5600 ? Math.max(0, 1 - (elapsed - 5600) / 1400) : 1;
    const t = elapsed / 1000;
    for (const it of items) {
      it.y += it.speedY * dt;
      it.rot += it.rotSpd * dt;
      const x = (it.x + Math.sin(t * it.swayFreq + it.phase) * it.swayAmp) * cw;
      const y = it.y * ch;
      if (y < -40 || y > ch + 40) continue;
      const flip = 0.55 + 0.45 * Math.cos(t * 2.1 + it.phase);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(it.rot);
      ctx.scale(1, flip);
      ctx.globalAlpha = it.alpha * fadeOut;
      ctx.fillStyle = it.color;
      if (kind === "mimosa") {
        // Soft fluffy golden mimosa cluster
        ctx.beginPath();
        ctx.arc(0, 0, it.size * 0.62, 0, Math.PI * 2);
        ctx.arc(it.size * 0.42, it.size * 0.2, it.size * 0.42, 0, Math.PI * 2);
        ctx.arc(-it.size * 0.38, it.size * 0.16, it.size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === "leaf") {
        ctx.beginPath();
        ctx.moveTo(0, -it.size);
        ctx.quadraticCurveTo(it.size * 0.72, 0, 0, it.size);
        ctx.quadraticCurveTo(-it.size * 0.72, 0, 0, -it.size);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(0, -it.size * 0.75); ctx.lineTo(0, it.size * 0.75); ctx.stroke();
      } else {
        // Curved botanical rose petal
        ctx.beginPath();
        ctx.moveTo(0, -it.size * 0.75);
        ctx.bezierCurveTo(it.size * 0.95, -it.size * 0.6, it.size * 0.7, it.size * 0.85, 0, it.size * 0.95);
        ctx.bezierCurveTo(-it.size * 0.7, it.size * 0.85, -it.size * 0.95, -it.size * 0.6, 0, -it.size * 0.75);
        ctx.fill();
      }
      ctx.restore();
    }
  };
}

/** Pi Day: Golden geometric compass arcs & orbiting mathematical points */
function startPiOrbits(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const digits = "3.14159265358979323846";
  const ringCount = isMobile ? 4 : 6;
  const glyphs = Array.from({ length: isMobile ? 16 : 26 }, (_, i) => ({
    angle: (i / (isMobile ? 16 : 26)) * Math.PI * 2,
    ring: (i % ringCount) + 1,
    char: i % 5 === 0 ? "π" : digits[i % digits.length],
    color: palette[i % palette.length],
    spd: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.04),
  }));

  return (elapsed: number) => {
    const cw = w(), ch = h();
    const t = elapsed / 1000;
    const cx = cw * 0.5, cy = ch * 0.44;
    const maxR = Math.min(cw, ch) * (isMobile ? 0.44 : 0.36);
    const intro = Math.min(1, t / 1.4);
    const ease = 1 - Math.pow(1 - intro, 3);
    const fade = elapsed > 5400 ? Math.max(0, 1 - (elapsed - 5400) / 1400) : 1;

    ctx.save();
    for (let r = 1; r <= ringCount; r++) {
      const rad = (maxR * r) / ringCount * (0.85 + 0.15 * ease);
      ctx.strokeStyle = palette[(r - 1) % palette.length];
      ctx.globalAlpha = (isLight ? 0.28 : 0.26) * ease * fade;
      ctx.lineWidth = r === 3 ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ease);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const g of glyphs) {
      const rad = (maxR * g.ring) / ringCount;
      const a = g.angle + t * g.spd;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      ctx.globalAlpha = (isLight ? 0.78 : 0.85) * ease * fade;
      ctx.fillStyle = g.color;
      ctx.font = `${g.char === "π" ? "italic 22px" : "13px"} Georgia, serif`;
      ctx.fillText(g.char, x, y);
    }
    ctx.restore();
  };
}

/** World Art Day: Painterly translucent watercolor pigment blooms */
function startWatercolorBlooms(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const blooms = Array.from({ length: isMobile ? 7 : 10 }, (_, i) => ({
    at: i * 320,
    x: 0.14 + ((i * 0.27) % 0.72),
    y: 0.18 + ((i * 0.37) % 0.62),
    maxR: (isMobile ? 85 : 140) + (i % 3) * 38,
    color: palette[i % palette.length],
  }));

  return (elapsed: number) => {
    const cw = w(), ch = h();
    const fadeOut = elapsed > 5400 ? Math.max(0, 1 - (elapsed - 5400) / 1600) : 1;
    for (const b of blooms) {
      if (elapsed < b.at) continue;
      const p = Math.min(1, (elapsed - b.at) / 2600);
      const ease = 1 - Math.pow(1 - p, 3);
      const r = Math.max(4, b.maxR * ease);
      const bx = b.x * cw, by = b.y * ch;
      const grad = ctx.createRadialGradient(bx, by, r * 0.08, bx, by, r);
      grad.addColorStop(0, b.color);
      grad.addColorStop(0.65, b.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = (isLight ? 0.22 : 0.24) * (1 - p * 0.38) * fadeOut;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
}

/** World Music Day: Concentric silk harmonic rings + drifting musical notes */
function startSoundwaves(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const notes = Array.from({ length: isMobile ? 14 : 22 }, (_, i) => ({
    at: i * 190,
    x: 0.12 + Math.random() * 0.76,
    y: 0.78 + Math.random() * 0.16,
    vy: 52 + Math.random() * 44,
    phase: Math.random() * Math.PI * 2,
    glyph: i % 3 === 0 ? "♫" : "♪",
    size: 16 + Math.random() * 12,
    color: palette[i % palette.length],
  }));

  return (elapsed: number) => {
    const cw = w(), ch = h();
    const cx = cw * 0.5, cy = ch * 0.45;
    const maxR = Math.max(cw, ch) * 0.58;
    const fadeOut = elapsed > 5400 ? Math.max(0, 1 - (elapsed - 5400) / 1600) : 1;

    ctx.save();
    for (let k = 0; k < 5; k++) {
      const waveElapsed = (elapsed - k * 750) % 3750;
      if (elapsed < k * 750) continue;
      const p = waveElapsed / 3750;
      ctx.strokeStyle = palette[k % palette.length];
      ctx.globalAlpha = Math.sin(p * Math.PI) * (isLight ? 0.34 : 0.36) * fadeOut;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + p * maxR, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const n of notes) {
      if (elapsed < n.at) continue;
      const age = (elapsed - n.at) / 1000;
      const life = age / 4.2;
      if (life > 1) continue;
      const nx = n.x * cw + Math.sin(age * 1.8 + n.phase) * 20;
      const ny = n.y * ch - age * n.vy;
      ctx.globalAlpha = Math.sin(life * Math.PI) * (isLight ? 0.85 : 0.9) * fadeOut;
      ctx.fillStyle = n.color;
      ctx.font = `${n.size}px Georgia, serif`;
      ctx.fillText(n.glyph, nx, ny);
    }
    ctx.restore();
  };
}

/** Peace Day: Ascending warm glowing sky lanterns */
function startLanterns(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const lanterns = Array.from({ length: isMobile ? 12 : 20 }, (_, i) => ({
    x: 0.08 + ((i * 0.19) % 0.84),
    y: 0.92 + Math.random() * 0.48,
    vy: 0.09 + Math.random() * 0.055,
    sway: 0.015 + Math.random() * 0.02,
    phase: Math.random() * Math.PI * 2,
    size: (isMobile ? 13 : 16) + Math.random() * 10,
    color: palette[i % palette.length],
  }));

  return (elapsed: number, dt: number) => {
    const cw = w(), ch = h();
    const t = elapsed / 1000;
    const fadeOut = elapsed > 5900 ? Math.max(0, 1 - (elapsed - 5900) / 1500) : 1;
    for (const l of lanterns) {
      l.y -= l.vy * dt;
      const lx = (l.x + Math.sin(t * 0.8 + l.phase) * l.sway) * cw;
      const ly = l.y * ch;
      if (ly < -50 || ly > ch + 60) continue;
      const flicker = 0.86 + 0.14 * Math.sin(t * 5.2 + l.phase);
      const grad = ctx.createRadialGradient(lx, ly, l.size * 0.1, lx, ly, l.size * 2.2);
      grad.addColorStop(0, l.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = (isLight ? 0.34 : 0.48) * flicker * fadeOut;
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(lx, ly, l.size * 2.2, 0, Math.PI * 2); ctx.fill();

      ctx.globalAlpha = 0.9 * flicker * fadeOut;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.roundRect(lx - l.size * 0.45, ly - l.size * 0.62, l.size * 0.9, l.size * 1.15, 5);
      ctx.fill();
      ctx.fillStyle = isLight ? "#7A480E" : "#FFF6D6";
      ctx.beginPath();
      ctx.arc(lx, ly + l.size * 0.2, l.size * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
}

/** Halloween: Atmospheric twilight fireflies & drifting warm copper embers */
function startEmbers(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const count = isMobile ? 34 : 58;
  const sparks = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: 0.72 + Math.random() * 0.42,
    vy: 0.08 + Math.random() * 0.11,
    sway: 0.025 + Math.random() * 0.035,
    phase: Math.random() * Math.PI * 2,
    size: 1.8 + Math.random() * 3.2,
    color: palette[Math.floor(Math.random() * palette.length)],
  }));

  return (elapsed: number, dt: number) => {
    const cw = w(), ch = h();
    const t = elapsed / 1000;
    const fadeOut = elapsed > 5400 ? Math.max(0, 1 - (elapsed - 5400) / 1600) : 1;
    for (const s of sparks) {
      s.y -= s.vy * dt;
      if (s.y < -0.05) { s.y = 1.05; s.x = Math.random(); }
      const x = (s.x + Math.sin(t * 1.9 + s.phase) * s.sway) * cw;
      const y = s.y * ch;
      const pulse = 0.55 + 0.45 * Math.sin(t * 4.1 + s.phase);
      const grad = ctx.createRadialGradient(x, y, 0.2, x, y, s.size * 3.2);
      grad.addColorStop(0, s.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = pulse * (isLight ? 0.5 : 0.7) * fadeOut;
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, s.size * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = pulse * 0.92 * fadeOut;
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(x, y, s.size * 0.65, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  };
}

/** Christmas: Crystalline snow flurries + warm gold/berry bokeh starlight */
function startChristmas(
  ctx: CanvasRenderingContext2D,
  w: () => number,
  h: () => number,
  palette: ReadonlyArray<string>,
  isLight: boolean,
  isMobile: boolean,
) {
  const flakes = Array.from({ length: isMobile ? 38 : 68 }, (_, i) => ({
    x: Math.random(),
    y: -0.05 - Math.random() * 1.05,
    vy: 0.06 + Math.random() * 0.065,
    sway: 0.015 + Math.random() * 0.025,
    phase: Math.random() * Math.PI * 2,
    size: i % 5 === 0 ? 4 + Math.random() * 3.5 : 1.6 + Math.random() * 2.4,
    isStar: i % 5 === 0,
    color: i % 5 === 0 ? palette[i % palette.length] : isLight ? "#962D35" : "#FFFFFF",
  }));

  return (elapsed: number, dt: number) => {
    const cw = w(), ch = h();
    const t = elapsed / 1000;
    const fadeOut = elapsed > 5600 ? Math.max(0, 1 - (elapsed - 5600) / 1600) : 1;
    for (const f of flakes) {
      f.y += f.vy * dt;
      const x = (f.x + Math.sin(t * 1.1 + f.phase) * f.sway) * cw;
      const y = f.y * ch;
      if (y < -30 || y > ch + 30) continue;
      ctx.save();
      ctx.fillStyle = f.color;
      if (f.isStar) {
        const tw = 0.55 + 0.45 * Math.sin(t * 3.5 + f.phase);
        ctx.globalAlpha = tw * 0.9 * fadeOut;
        ctx.translate(x, y);
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const r = p % 2 === 0 ? f.size : f.size * 0.3;
          const a = (Math.PI * p) / 4;
          if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.globalAlpha = (isLight ? 0.42 : 0.72) * fadeOut;
        ctx.beginPath();
        ctx.arc(x, y, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };
}

/**
 * Automatic fixed-date international festival celebration engine.
 * - Updates year dynamically forever (Dec 31 & Jan 1, plus 9 global fixed-date festivals).
 * - Tracks playback separately for Mode 1 (classic) and Mode 2 (studio).
 * - Preview any festival anytime with ?festival=<id> (e.g. ?festival=christmas).
 */
export function NewYearCelebration() {
  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">("idle");
  const [runId, setRunId] = useState(0);
  const [festival, setFestival] = useState<ActiveFestival | null>(null);
  const [isLight, setIsLight] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exitTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);
  const activeModeRef = useRef<ModeKey | null>(null);
  const isPlayingRef = useRef(false);

  const clearTimers = () => {
    if (exitTimerRef.current) { window.clearTimeout(exitTimerRef.current); exitTimerRef.current = null; }
    if (doneTimerRef.current) { window.clearTimeout(doneTimerRef.current); doneTimerRef.current = null; }
  };

  const dismiss = () => {
    clearTimers();
    isPlayingRef.current = false;
    setPhase((p) => (p === "idle" || p === "done" ? p : "exiting"));
    doneTimerRef.current = window.setTimeout(() => setPhase("idle"), 620);
  };

  useEffect(() => {
    const active = getActiveFestival();
    if (!active) {
      setPhase("done");
      return;
    }
    setFestival(active);

    let cancelled = false;
    let lastCheckedMode: ModeKey | null = null;

    const syncTheme = () => {
      const root = document.documentElement;
      const studioLight =
        root.dataset.studioMode === "studio" && root.dataset.studioColDark !== "true";
      setIsLight(root.dataset.theme === "light" || studioLight);
    };

    const maybeTrigger = (force = false) => {
      if (cancelled) return;
      const mode = getCurrentMode();
      if (mode === lastCheckedMode && !force) return;
      lastCheckedMode = mode;

      if (!force && !active.preview && hasSeen(active.year, active.spec.id, mode)) {
        return;
      }

      void waitForIntro().then(() => {
        if (cancelled) return;
        const settledMode = getCurrentMode();
        if (!force && !active.preview && hasSeen(active.year, active.spec.id, settledMode)) {
          return;
        }
        syncTheme();
        clearTimers();
        activeModeRef.current = settledMode;
        isPlayingRef.current = true;
        if (!active.preview) {
          markSeen(active.year, active.spec.id, settledMode);
        }
        setRunId((n) => n + 1);
        setPhase("playing");

        exitTimerRef.current = window.setTimeout(() => {
          if (cancelled) return;
          isPlayingRef.current = false;
          setPhase("exiting");
          doneTimerRef.current = window.setTimeout(() => {
            if (!cancelled) setPhase("idle");
          }, 720);
        }, active.spec.durationMs);
      });
    };

    maybeTrigger(active.preview);

    const onStudioChange = () => {
      syncTheme();
      maybeTrigger(false);
    };
    const mo = new MutationObserver(() => {
      const mode = getCurrentMode();
      if (mode !== activeModeRef.current || !isPlayingRef.current) {
        syncTheme();
        maybeTrigger(false);
      }
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-studio-mode", "data-theme", "data-studio-col-dark"],
    });
    window.addEventListener("shuv:studio-change", onStudioChange);

    return () => {
      cancelled = true;
      mo.disconnect();
      window.removeEventListener("shuv:studio-change", onStudioChange);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!festival || (phase !== "playing" && phase !== "exiting")) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth || 1280;
    let h = window.innerHeight || 800;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, window.innerWidth || 1280);
      h = Math.max(1, window.innerHeight || 800);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const palette = isLight ? festival.spec.paletteLight : festival.spec.paletteDark;
    const isMobile = w < 768;
    const getW = () => w;
    const getH = () => h;

    let step: (elapsed: number, dt: number) => void;
    switch (festival.spec.id) {
      case "valentines":
        step = startBotanicalDrift(ctx, getW, getH, palette, "petal", isMobile);
        break;
      case "womens-day":
        step = startBotanicalDrift(ctx, getW, getH, palette, "mimosa", isMobile);
        break;
      case "earth-day":
        step = startBotanicalDrift(ctx, getW, getH, palette, "leaf", isMobile);
        break;
      case "pi-day":
        step = startPiOrbits(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "world-art-day":
        step = startWatercolorBlooms(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "music-day":
        step = startSoundwaves(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "peace-day":
        step = startLanterns(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "halloween":
        step = startEmbers(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "christmas":
        step = startChristmas(ctx, getW, getH, palette, isLight, isMobile);
        break;
      case "new-year":
      default:
        step = startFireworks(ctx, getW, getH, palette, isLight, isMobile);
        break;
    }

    const start = performance.now();
    let last = start;
    let raf = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      const elapsed = now - start;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, w, h);
      step(elapsed, dt);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [festival, phase, runId, isLight]);

  if (!festival || phase === "idle" || phase === "done") return null;

  const accent = isLight ? festival.spec.accentLight : festival.spec.accentDark;

  return (
    <div
      key={runId}
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-[75] overflow-hidden transition-opacity duration-700 ease-out ${
        phase === "exiting" ? "opacity-0" : "opacity-100"
      }`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />

      {/* Quiet editorial greeting plaque — non-blocking, dismissible */}
      <div className="pointer-events-none absolute inset-x-0 top-[max(1.25rem,env(safe-area-inset-top))] flex justify-center px-4 sm:top-7">
        <div
          className={`pointer-events-auto flex items-center gap-3.5 rounded-full border px-4 py-2 shadow-xl backdrop-blur-xl sm:px-5 sm:py-2.5 ${
            isLight
              ? "border-[#3D372B]/[0.18] bg-[#FAF6ED]/95 text-[#2A251D]"
              : "border-white/[0.16] bg-[#111318]/90 text-[#FAF5E9]"
          }`}
        >
          <span
            aria-hidden="true"
            className="text-[14px] leading-none"
            style={{ color: accent }}
          >
            {festival.spec.symbol}
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] opacity-65">
              {festival.eyebrow}
            </span>
            <span className="font-journal text-[15px] font-medium tracking-[-0.01em] sm:text-[16px]">
              {festival.title}
            </span>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label={`Dismiss ${festival.title} greeting`}
            className="ml-1 grid size-6 place-items-center rounded-full text-[15px] opacity-50 transition-opacity hover:opacity-100"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
