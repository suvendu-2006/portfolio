"use client";

import { useEffect, useMemo, useState } from "react";
import { isSnowEnabled, subscribeSnow } from "@/lib/snow";

/**
 * 100% GPU-Compositor-Thread Luxury Winter Snowfall.
 *
 * Why this never stops or stutters when scrolling:
 * - Zero `requestAnimationFrame` loop and zero per-frame JS drawing.
 * - Pre-bakes 4 seamless toroidal high-DPI (2x) crystal/powder/bokeh sprite sheets
 *   once on mount (per theme) and animates strictly `translate3d` / `rotate` via CSS
 *   `@keyframes` on the browser's dedicated compositor thread.
 * - Staggered prime-ish durations (30s, 24s, 19s, 13.5s) and diagonal opposing drifts
 *   ensure organic non-repeating motion with zero visible seams.
 * - Plus 16 individually tumbling 6-point faceted crystals for delicate sparkle.
 */

interface SpriteSet {
  powder: HTMLCanvasElement;
  star: HTMLCanvasElement;
  hex: HTMLCanvasElement;
  spark: HTMLCanvasElement;
  bokeh: HTMLCanvasElement;
}

interface ThemeTiles {
  p0: string;
  p1: string;
  p2: string;
  p3: string;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return [c, c.getContext("2d")];
}

function bakePowder(coreRgb: string, haloRgb: string): HTMLCanvasElement {
  const size = 24;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  const r = size * 0.5;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, `rgba(${coreRgb}, 1)`);
  g.addColorStop(0.22, `rgba(${coreRgb}, 0.85)`);
  g.addColorStop(0.48, `rgba(${haloRgb}, 0.24)`);
  g.addColorStop(1, `rgba(${haloRgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function bakeBokeh(innerRgb: string, rimRgb: string): HTMLCanvasElement {
  const size = 96;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  const r = size * 0.5;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, `rgba(${innerRgb}, 0.48)`);
  g.addColorStop(0.38, `rgba(${innerRgb}, 0.30)`);
  g.addColorStop(0.68, `rgba(${rimRgb}, 0.26)`);
  g.addColorStop(0.84, `rgba(${rimRgb}, 0.08)`);
  g.addColorStop(1, `rgba(${rimRgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function bakeCrystal(
  strokeRgb: string,
  coreRgb: string,
  glowRgb: string,
  variant: "star" | "hex" | "spark"
): HTMLCanvasElement {
  const size = 64;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  const mid = size * 0.5;

  const glow = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid * 0.92);
  glow.addColorStop(0, `rgba(${glowRgb}, 0.45)`);
  glow.addColorStop(0.4, `rgba(${glowRgb}, 0.14)`);
  glow.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(mid, mid);
  ctx.strokeStyle = `rgba(${strokeRgb}, 0.94)`;
  ctx.fillStyle = `rgba(${coreRgb}, 0.97)`;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (variant === "star") {
    const armLen = mid * 0.72;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -armLen);
      ctx.stroke();

      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-armLen * 0.22, -armLen * 0.58);
      ctx.lineTo(0, -armLen * 0.76);
      ctx.lineTo(armLen * 0.22, -armLen * 0.58);
      ctx.stroke();

      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-armLen * 0.18, -armLen * 0.3);
      ctx.lineTo(0, -armLen * 0.46);
      ctx.lineTo(armLen * 0.18, -armLen * 0.3);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === "hex") {
    const outerR = mid * 0.62;
    const innerR = mid * 0.3;
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
      ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.cos(a) * outerR, Math.sin(a) * outerR, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const arm = mid * 0.74;
    const pinch = mid * 0.11;
    ctx.beginPath();
    ctx.moveTo(0, -arm);
    ctx.quadraticCurveTo(pinch * 0.6, -pinch * 0.6, arm, 0);
    ctx.quadraticCurveTo(pinch * 0.6, pinch * 0.6, 0, arm);
    ctx.quadraticCurveTo(-pinch * 0.6, pinch * 0.6, -arm, 0);
    ctx.quadraticCurveTo(-pinch * 0.6, -pinch * 0.6, 0, -arm);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  return c;
}

/** Deterministic PRNG so crystal placement is tastefully balanced on every load. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws a sprite seamlessly wrapped across all 4 edges (toroidal tiling, zero seams). */
function stampSeamless(
  ctx: CanvasRenderingContext2D,
  tilePx: number,
  sprite: HTMLCanvasElement,
  cx: number,
  cy: number,
  sizePx: number,
  rot: number,
  alpha: number
) {
  const half = sizePx * 0.5;
  ctx.globalAlpha = alpha;
  for (let ox = -tilePx; ox <= tilePx; ox += tilePx) {
    for (let oy = -tilePx; oy <= tilePx; oy += tilePx) {
      const px = cx + ox;
      const py = cy + oy;
      if (px + half < 0 || px - half > tilePx || py + half < 0 || py - half > tilePx) continue;
      if (rot !== 0) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.drawImage(sprite, -half, -half, sizePx, sizePx);
        ctx.restore();
      } else {
        ctx.drawImage(sprite, px - half, py - half, sizePx, sizePx);
      }
    }
  }
}

function buildPlaneUrl(
  cssSize: number,
  seed: number,
  scale: number,
  draw: (ctx: CanvasRenderingContext2D, tilePx: number, scale: number, rand: () => number) => void
): string {
  const tilePx = Math.round(cssSize * scale);
  const [c, ctx] = makeCanvas(tilePx);
  if (!ctx) return "";
  draw(ctx, tilePx, scale, mulberry32(seed));
  ctx.globalAlpha = 1;
  return c.toDataURL("image/png");
}

function buildThemeTiles(isLight: boolean): ThemeTiles {
  // 1.5x max scale keeps faceted crystals razor-sharp on Retina while cutting texture RAM/bandwidth ~44%
  const scale = typeof window !== "undefined" ? Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)) : 1;
  const s: SpriteSet = isLight
    ? {
        powder: bakePowder("105, 146, 192", "148, 184, 224"),
        star: bakeCrystal("72, 112, 160", "255, 255, 255", "118, 162, 212", "star"),
        hex: bakeCrystal("84, 126, 174", "255, 255, 255", "132, 172, 218", "hex"),
        spark: bakeCrystal("92, 138, 190", "245, 250, 255", "138, 180, 226", "spark"),
        bokeh: bakeBokeh("128, 168, 214", "88, 130, 182"),
      }
    : {
        powder: bakePowder("252, 253, 255", "190, 224, 252"),
        star: bakeCrystal("244, 249, 255", "255, 255, 255", "196, 228, 255", "star"),
        hex: bakeCrystal("224, 240, 255", "252, 254, 255", "184, 222, 252", "hex"),
        spark: bakeCrystal("255, 255, 255", "255, 255, 255", "210, 235, 255", "spark"),
        bokeh: bakeBokeh("244, 249, 255", "200, 228, 255"),
      };

  // Plane 0: Fine atmospheric frost dust & distant diamond glints (480px)
  const p0 = buildPlaneUrl(480, 101, scale, (ctx, tilePx, sc, rand) => {
    for (let i = 0; i < 64; i++) {
      const isSpark = rand() > 0.8;
      const sprite = isSpark ? s.spark : s.powder;
      const sz = (isSpark ? 4.5 + rand() * 3.0 : 2.8 + rand() * 2.5) * sc;
      const alpha = isSpark ? 0.25 + rand() * 0.24 : 0.18 + rand() * 0.22;
      stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, isSpark ? rand() * Math.PI : 0, alpha);
    }
  });

  // Plane 1: Mid-ground faceted 6-point crystals & hex prisms (560px)
  const p1 = buildPlaneUrl(560, 207, scale, (ctx, tilePx, sc, rand) => {
    for (let i = 0; i < 34; i++) {
      const r = rand();
      const sprite = r < 0.5 ? s.star : r < 0.8 ? s.hex : s.spark;
      const sz = (sprite === s.spark ? 6.5 + rand() * 4.5 : 8.5 + rand() * 7.0) * sc;
      const alpha = sprite === s.spark ? 0.34 + rand() * 0.26 : 0.38 + rand() * 0.28;
      stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, rand() * Math.PI * 2, alpha);
    }
  });

  // Plane 2: Counter-drifting delicate powder & micro stars (520px)
  const p2 = buildPlaneUrl(520, 319, scale, (ctx, tilePx, sc, rand) => {
    for (let i = 0; i < 38; i++) {
      const r = rand();
      const sprite = r < 0.55 ? s.powder : r < 0.82 ? s.spark : s.star;
      const sz = (sprite === s.star ? 7.0 + rand() * 4.5 : sprite === s.spark ? 5.2 + rand() * 3.2 : 3.4 + rand() * 2.6) * sc;
      const alpha = sprite === s.star ? 0.32 + rand() * 0.22 : 0.24 + rand() * 0.22;
      stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, rand() * Math.PI * 2, alpha);
    }
  });

  // Plane 3: Gossamer f/1.4 foreground bokeh + rare crisp hero crystals (640px)
  const p3 = buildPlaneUrl(640, 421, scale, (ctx, tilePx, sc, rand) => {
    for (let i = 0; i < 14; i++) {
      const sz = (22 + rand() * 20) * sc;
      const alpha = 0.06 + rand() * 0.05;
      stampSeamless(ctx, tilePx, s.bokeh, rand() * tilePx, rand() * tilePx, sz, 0, alpha);
    }
    for (let i = 0; i < 10; i++) {
      const sprite = rand() > 0.4 ? s.star : s.hex;
      const sz = (11 + rand() * 6) * sc;
      const alpha = 0.42 + rand() * 0.24;
      stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, rand() * Math.PI * 2, alpha);
    }
  });

  return { p0, p1, p2, p3 };
}

interface TumbleSpec {
  left: string;
  size: number;
  dur: string;
  delay: string;
  opacity: number;
}

const TUMBLE_CRYSTALS: readonly TumbleSpec[] = [
  { left: "4%", size: 11, dur: "19s", delay: "-3s", opacity: 0.56 },
  { left: "11%", size: 8, dur: "24s", delay: "-11s", opacity: 0.42 },
  { left: "19%", size: 13, dur: "16s", delay: "-6s", opacity: 0.52 },
  { left: "28%", size: 9, dur: "22s", delay: "-15s", opacity: 0.36 },
  { left: "37%", size: 10, dur: "26s", delay: "-2s", opacity: 0.34 },
  { left: "46%", size: 12, dur: "18s", delay: "-9s", opacity: 0.38 },
  { left: "56%", size: 8, dur: "23s", delay: "-17s", opacity: 0.36 },
  { left: "65%", size: 13, dur: "17s", delay: "-4s", opacity: 0.48 },
  { left: "73%", size: 9, dur: "25s", delay: "-12s", opacity: 0.42 },
  { left: "81%", size: 12, dur: "15s", delay: "-8s", opacity: 0.58 },
  { left: "88%", size: 10, dur: "21s", delay: "-14s", opacity: 0.5 },
  { left: "94%", size: 14, dur: "20s", delay: "-5s", opacity: 0.54 },
  { left: "15%", size: 7, dur: "27s", delay: "-19s", opacity: 0.38 },
  { left: "77%", size: 8, dur: "22s", delay: "-1s", opacity: 0.44 },
];

export function Snowfall() {
  const [enabled, setEnabled] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [tiles, setTiles] = useState<{ dark?: ThemeTiles; light?: ThemeTiles }>({});

  useEffect(() => {
    setEnabled(isSnowEnabled());
    setIsLight(document.documentElement.dataset.theme === "light");
    setIntroDone(document.documentElement.dataset.intro !== "pending");

    const unsub = subscribeSnow(setEnabled);
    const mo = new MutationObserver(() => {
      setIsLight(document.documentElement.dataset.theme === "light");
      setIntroDone(document.documentElement.dataset.intro !== "pending");
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-intro"],
    });

    return () => {
      unsub();
      mo.disconnect();
    };
  }, []);

  // Lazy-bake ONLY the active theme's tile sheets when snowfall is actually enabled
  // so outside Dec 1 – Feb 15 there is zero CPU/memory overhead unless manually previewed.
  useEffect(() => {
    if (!enabled) return;
    const key = isLight ? "light" : "dark";
    if (tiles[key]) return;
    let cancelled = false;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const build = () => {
      if (cancelled) return;
      const built = buildThemeTiles(isLight);
      setTiles((prev) => (prev[key] ? prev : { ...prev, [key]: built }));
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(build, { timeout: 300 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(build, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [enabled, isLight, tiles]);

  const activeTiles = useMemo(() => {
    return isLight ? tiles.light ?? null : tiles.dark ?? null;
  }, [tiles, isLight]);

  const active = enabled && introDone;
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (active) {
      setRunning(true);
      return;
    }
    const t = window.setTimeout(() => setRunning(false), 700);
    return () => window.clearTimeout(t);
  }, [active]);

  if (!activeTiles) return null;

  return (
    <div
      aria-hidden="true"
      data-active={active ? "true" : "false"}
      data-running={running ? "true" : "false"}
      className="snow-root pointer-events-none fixed inset-0 z-[28] overflow-hidden"
    >
      <div className="snow-plane snow-plane--0" style={{ backgroundImage: `url("${activeTiles.p0}")` }} />
      <div className="snow-plane snow-plane--1" style={{ backgroundImage: `url("${activeTiles.p1}")` }} />
      <div className="snow-plane snow-plane--2" style={{ backgroundImage: `url("${activeTiles.p2}")` }} />
      <div className="snow-plane snow-plane--3" style={{ backgroundImage: `url("${activeTiles.p3}")` }} />
      {TUMBLE_CRYSTALS.map((c, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          className={`snow-flake-spin ${isLight ? "text-[#4a73a3]" : "text-[#eef6ff]"}`}
          style={{
            left: c.left,
            width: `${c.size}px`,
            height: `${c.size}px`,
            opacity: isLight ? Math.min(0.82, c.opacity * 1.25) : c.opacity,
            animationDuration: c.dur,
            animationDelay: c.delay,
          }}
          fill="none"
          stroke="currentColor"
          strokeWidth={isLight ? "1.55" : "1.35"}
          strokeLinecap="round"
        >
          <path d="M12 2.5v19M3.77 7.25l16.46 9.5M20.23 7.25l-16.46 9.5" />
          <path d="M9.7 4.7L12 7l2.3-2.3M9.7 19.3L12 17l2.3 2.3" />
        </svg>
      ))}
    </div>
  );
}
