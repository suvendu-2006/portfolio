"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getSeasonState,
  subscribeSeason,
  type ActiveSeason,
  type SeasonState,
} from "@/lib/season";

/**
 * 100% GPU-Compositor-Thread Full-Year Seasonal Atmosphere.
 *
 * - Winter  (Dec 1 – Feb 15): Faceted 6-point ice crystals, hex prisms, diamond glints, bokeh
 * - Spring  (Feb 16 – Apr 30): Sparse blush-ivory blossom petals & delicate pollen motes
 * - Monsoon (Jun 15 – Sep 15): Fine diagonal Odisha rain threads & whisper cool mist
 * - Autumn  (Oct 15 – Nov 30): Rare warm rising champagne-gold embers & diya sparks
 * - Clear   (May 1 – Jun 14 & Sep 16 – Oct 14): Unmounted (0 CPU / 0 VRAM)
 *
 * Lazy-bakes ONLY the currently active (season, theme) 4-plane toroidal sheet set
 * during idle time at 1.5x max Retina scale. Zero rAF JS loop, zero mask-image pass,
 * tight directional overscan, and strict CSS containment for Low Power Mode smoothness.
 */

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

async function canvasToBlobUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        resolve(blob ? URL.createObjectURL(blob) : "");
      }, "image/png");
    } else {
      resolve(canvas.toDataURL("image/png"));
    }
  });
}

async function buildPlaneUrl(
  cssSize: number,
  seed: number,
  scale: number,
  draw: (ctx: CanvasRenderingContext2D, tilePx: number, scale: number, rand: () => number) => void
): Promise<string> {
  const tilePx = Math.round(cssSize * scale);
  const [c, ctx] = makeCanvas(tilePx);
  if (!ctx) return "";
  draw(ctx, tilePx, scale, mulberry32(seed));
  ctx.globalAlpha = 1;
  return canvasToBlobUrl(c);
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

/** Delicate notched sakura / blossom petal (restrained editorial silhouette). */
function bakePetal(fillRgb: string, tipRgb: string, veinRgb: string): HTMLCanvasElement {
  const size = 64;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);

  const grad = ctx.createRadialGradient(-4, -8, 2, 0, 4, 24);
  grad.addColorStop(0, `rgba(${tipRgb}, 0.96)`);
  grad.addColorStop(0.6, `rgba(${fillRgb}, 0.85)`);
  grad.addColorStop(1, `rgba(${fillRgb}, 0.18)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 19);
  ctx.bezierCurveTo(16, 12, 18, -10, 6, -18);
  ctx.quadraticCurveTo(1, -12, 0, -10);
  ctx.quadraticCurveTo(-1, -12, -6, -18);
  ctx.bezierCurveTo(-18, -10, -16, 12, 0, 19);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = `rgba(${veinRgb}, 0.35)`;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.quadraticCurveTo(0, 2, 0, -8);
  ctx.stroke();

  ctx.restore();
  return c;
}

/** Ultra-fine tapered diagonal monsoon rain thread. */
function bakeRainThread(rgb: string): HTMLCanvasElement {
  const size = 96;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  ctx.save();
  ctx.translate(size * 0.5, size * 0.5);
  ctx.rotate((16 * Math.PI) / 180);
  const g = ctx.createLinearGradient(0, -40, 0, 40);
  g.addColorStop(0, `rgba(${rgb}, 0)`);
  g.addColorStop(0.45, `rgba(${rgb}, 0.55)`);
  g.addColorStop(0.92, `rgba(${rgb}, 0.92)`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.strokeStyle = g;
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(0, 40);
  ctx.stroke();
  ctx.restore();
  return c;
}

/** Warm glowing festive diya ember spark. */
function bakeEmber(coreRgb: string, glowRgb: string): HTMLCanvasElement {
  const size = 48;
  const [c, ctx] = makeCanvas(size);
  if (!ctx) return c;
  const r = size * 0.5;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, `rgba(${coreRgb}, 1)`);
  g.addColorStop(0.18, `rgba(${coreRgb}, 0.92)`);
  g.addColorStop(0.42, `rgba(${glowRgb}, 0.42)`);
  g.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

async function buildTilesForSeason(
  season: ActiveSeason,
  isLight: boolean,
  isCompact = false
): Promise<ThemeTiles> {
  const scale = isCompact
    ? 1
    : typeof window !== "undefined"
      ? Math.min(1.5, Math.max(1, window.devicePixelRatio || 1))
      : 1;

  if (season === "winter") {
    const s = isLight
      ? {
          powder: bakePowder("105, 146, 192", "148, 184, 224"),
          star: bakeCrystal("72, 112, 160", "255, 255, 255", "118, 162, 212", "star"),
          hex: bakeCrystal("84, 126, 174", "255, 255, 255", "132, 172, 218", "hex"),
          spark: bakeCrystal("92, 138, 190", "245, 250, 255", "138, 180, 226", "spark"),
        }
      : {
          powder: bakePowder("252, 253, 255", "190, 224, 252"),
          star: bakeCrystal("244, 249, 255", "255, 255, 255", "196, 228, 255", "star"),
          hex: bakeCrystal("224, 240, 255", "252, 254, 255", "184, 222, 252", "hex"),
          spark: bakeCrystal("255, 255, 255", "255, 255, 255", "210, 235, 255", "spark"),
        };

    const [p0, p1, p2, p3] = await Promise.all([
      buildPlaneUrl(480, 101, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 64; i++) {
          const isSpark = rand() > 0.8;
          const sprite = isSpark ? s.spark : s.powder;
          const sz = (isSpark ? 4.5 + rand() * 3.0 : 2.8 + rand() * 2.5) * sc;
          const alpha = isSpark ? 0.25 + rand() * 0.24 : 0.18 + rand() * 0.22;
          stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, isSpark ? rand() * Math.PI : 0, alpha);
        }
      }),
      buildPlaneUrl(560, 207, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 34; i++) {
          const r = rand();
          const sprite = r < 0.5 ? s.star : r < 0.8 ? s.hex : s.spark;
          const sz = (sprite === s.spark ? 6.5 + rand() * 4.5 : 8.5 + rand() * 7.0) * sc;
          const alpha = sprite === s.spark ? 0.34 + rand() * 0.26 : 0.38 + rand() * 0.28;
          stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, rand() * Math.PI * 2, alpha);
        }
      }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(520, 319, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 38; i++) {
              const r = rand();
              const sprite = r < 0.55 ? s.powder : r < 0.82 ? s.spark : s.star;
              const sz = (sprite === s.star ? 7.0 + rand() * 4.5 : sprite === s.spark ? 5.2 + rand() * 3.2 : 3.4 + rand() * 2.6) * sc;
              const alpha = sprite === s.star ? 0.32 + rand() * 0.22 : 0.24 + rand() * 0.22;
              stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, sz, rand() * Math.PI * 2, alpha);
            }
          }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(640, 421, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 10; i++) {
              const sprite = rand() > 0.4 ? s.star : s.hex;
              stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, (11 + rand() * 6) * sc, rand() * Math.PI * 2, 0.42 + rand() * 0.24);
            }
          }),
    ]);
    return { p0, p1, p2, p3 };
  }

  if (season === "spring") {
    const petalA = isLight
      ? bakePetal("222, 138, 166", "255, 240, 245", "186, 94, 126")
      : bakePetal("248, 206, 220", "255, 246, 250", "232, 152, 180");
    const petalB = isLight
      ? bakePetal("236, 172, 194", "255, 248, 250", "194, 114, 142")
      : bakePetal("255, 234, 240", "255, 255, 255", "240, 176, 198");
    const pollen = isLight
      ? bakePowder("214, 168, 92", "234, 198, 132")
      : bakePowder("255, 238, 196", "248, 208, 142");

    const [p0, p1, p2, p3] = await Promise.all([
      buildPlaneUrl(480, 511, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 42; i++) {
          stampSeamless(ctx, tilePx, pollen, rand() * tilePx, rand() * tilePx, (3.0 + rand() * 2.4) * sc, 0, 0.18 + rand() * 0.2);
        }
      }),
      buildPlaneUrl(560, 613, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 18; i++) {
          const sprite = rand() > 0.45 ? petalA : petalB;
          stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, (11 + rand() * 8) * sc, rand() * Math.PI * 2, 0.42 + rand() * 0.26);
        }
      }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(520, 719, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 20; i++) {
              const isPetal = rand() > 0.55;
              const sprite = isPetal ? petalB : pollen;
              stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, (isPetal ? 9 + rand() * 6 : 3.4 + rand() * 2.2) * sc, rand() * Math.PI * 2, isPetal ? 0.34 + rand() * 0.22 : 0.22 + rand() * 0.18);
            }
          }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(640, 823, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 8; i++) {
              stampSeamless(ctx, tilePx, petalA, rand() * tilePx, rand() * tilePx, (15 + rand() * 8) * sc, rand() * Math.PI * 2, 0.36 + rand() * 0.22);
            }
          }),
    ]);
    return { p0, p1, p2, p3 };
  }

  if (season === "monsoon") {
    const thread = isLight ? bakeRainThread("74, 112, 152") : bakeRainThread("198, 228, 248");
    const drop = isLight
      ? bakePowder("76, 116, 158", "124, 160, 198")
      : bakePowder("214, 238, 255", "146, 204, 236");

    const [p0, p1, p2, p3] = await Promise.all([
      buildPlaneUrl(480, 911, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 24; i++) {
          stampSeamless(ctx, tilePx, thread, rand() * tilePx, rand() * tilePx, (24 + rand() * 14) * sc, 0, 0.14 + rand() * 0.12);
        }
      }),
      buildPlaneUrl(560, 1013, scale, (ctx, tilePx, sc, rand) => {
        for (let i = 0; i < 28; i++) {
          stampSeamless(ctx, tilePx, thread, rand() * tilePx, rand() * tilePx, (34 + rand() * 20) * sc, 0, 0.18 + rand() * 0.18);
        }
      }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(520, 1117, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 24; i++) {
              stampSeamless(ctx, tilePx, drop, rand() * tilePx, rand() * tilePx, (2.6 + rand() * 2.0) * sc, 0, 0.14 + rand() * 0.16);
            }
          }),
      isCompact
        ? Promise.resolve("")
        : buildPlaneUrl(640, 1219, scale, (ctx, tilePx, sc, rand) => {
            for (let i = 0; i < 16; i++) {
              stampSeamless(ctx, tilePx, thread, rand() * tilePx, rand() * tilePx, (42 + rand() * 22) * sc, 0, 0.2 + rand() * 0.16);
            }
          }),
    ]);
    return { p0, p1, p2, p3 };
  }

  // Autumn / Festive warm golden embers & diya sparks (drifting gently upward!)
  const emberGold = isLight
    ? bakeEmber("196, 128, 36", "222, 162, 72")
    : bakeEmber("255, 224, 146", "245, 164, 58");
  const emberRose = isLight
    ? bakeEmber("182, 98, 52", "212, 134, 86")
    : bakeEmber("255, 198, 126", "232, 118, 56");
  const spark = isLight
    ? bakeCrystal("176, 118, 42", "255, 240, 206", "214, 158, 72", "spark")
    : bakeCrystal("255, 228, 158", "255, 250, 228", "246, 182, 72", "spark");

  const [p0, p1, p2, p3] = await Promise.all([
    buildPlaneUrl(480, 1301, scale, (ctx, tilePx, sc, rand) => {
      for (let i = 0; i < 42; i++) {
        stampSeamless(ctx, tilePx, rand() > 0.4 ? emberGold : emberRose, rand() * tilePx, rand() * tilePx, (5.5 + rand() * 4.5) * sc, 0, 0.24 + rand() * 0.28);
      }
    }),
    buildPlaneUrl(560, 1409, scale, (ctx, tilePx, sc, rand) => {
      for (let i = 0; i < 24; i++) {
        const isSpark = rand() > 0.55;
        const sprite = isSpark ? spark : emberGold;
        stampSeamless(ctx, tilePx, sprite, rand() * tilePx, rand() * tilePx, (isSpark ? 8 + rand() * 6 : 8 + rand() * 7) * sc, isSpark ? rand() * Math.PI : 0, 0.34 + rand() * 0.3);
      }
    }),
    isCompact
      ? Promise.resolve("")
      : buildPlaneUrl(520, 1511, scale, (ctx, tilePx, sc, rand) => {
          for (let i = 0; i < 26; i++) {
            stampSeamless(ctx, tilePx, rand() > 0.5 ? emberRose : emberGold, rand() * tilePx, rand() * tilePx, (6 + rand() * 5) * sc, 0, 0.24 + rand() * 0.26);
          }
        }),
    isCompact
      ? Promise.resolve("")
      : buildPlaneUrl(640, 1613, scale, (ctx, tilePx, sc, rand) => {
          for (let i = 0; i < 8; i++) {
            stampSeamless(ctx, tilePx, spark, rand() * tilePx, rand() * tilePx, (11 + rand() * 6) * sc, rand() * Math.PI, 0.42 + rand() * 0.24);
          }
        }),
  ]);
  return { p0, p1, p2, p3 };
}

interface TumbleSpec {
  left: string;
  size: number;
  dur: string;
  delay: string;
  opacity: number;
}

const TUMBLE_SPECS: readonly TumbleSpec[] = [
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

export function SeasonAtmosphere() {
  const [state, setState] = useState<SeasonState>({
    calendar: "clear",
    season: "clear",
    enabled: false,
    isPreview: false,
  });
  const [introDone, setIntroDone] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [cache, setCache] = useState<Record<string, ThemeTiles>>({});
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setState(getSeasonState());
    setIsLight(document.documentElement.dataset.theme === "light");
    setIntroDone(document.documentElement.dataset.intro !== "pending");
    const mqCompact = window.matchMedia("(max-width: 767px)");
    const syncCompact = () => setIsCompact(mqCompact.matches);
    syncCompact();
    mqCompact.addEventListener("change", syncCompact);

    const unsub = subscribeSeason(setState);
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
      mqCompact.removeEventListener("change", syncCompact);
    };
  }, []);

  const activeSeason: ActiveSeason | null = state.season === "clear" ? null : state.season;
  const cacheKey = activeSeason ? `${activeSeason}:${isLight ? "l" : "d"}:${isCompact ? "m" : "d"}` : "";

  useEffect(() => {
    if (!state.enabled || !activeSeason || !cacheKey || cache[cacheKey]) return;
    let cancelled = false;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const build = () => {
      if (cancelled) return;
      void buildTilesForSeason(activeSeason, isLight, isCompact).then((built) => {
        if (cancelled) {
          Object.values(built).forEach((u) => {
            if (u.startsWith("blob:")) URL.revokeObjectURL(u);
          });
          return;
        }
        setCache((prev) => {
          if (prev[cacheKey]) {
            Object.values(built).forEach((u) => {
              if (u.startsWith("blob:")) URL.revokeObjectURL(u);
            });
            return prev;
          }
          return { ...prev, [cacheKey]: built };
        });
      });
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(build, { timeout: 260 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(build, 70);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [state.enabled, activeSeason, cacheKey, isLight, isCompact, cache]);

  const cacheRef = useRef<Record<string, ThemeTiles>>({});
  cacheRef.current = cache;

  useEffect(() => {
    return () => {
      Object.values(cacheRef.current).forEach((tiles) => {
        Object.values(tiles).forEach((u) => {
          if (u.startsWith("blob:")) URL.revokeObjectURL(u);
        });
      });
    };
  }, []);

  const activeTiles = useMemo(() => {
    if (!cacheKey || !activeSeason) return null;
    if (cache[cacheKey]) return cache[cacheKey];
    const modeSuffix = isCompact ? "m" : "d";
    const altKey = `${activeSeason}:${isLight ? "d" : "l"}:${modeSuffix}`;
    return cache[altKey] ?? null;
  }, [cache, cacheKey, activeSeason, isLight, isCompact]);

  const active = Boolean(state.enabled && activeSeason && introDone);

  useEffect(() => {
    if (active) {
      setRunning(true);
      return;
    }
    const t = window.setTimeout(() => setRunning(false), 700);
    return () => window.clearTimeout(t);
  }, [active]);

  if (!activeTiles || !activeSeason) return null;

  return (
    <div
      aria-hidden="true"
      data-season={activeSeason}
      data-active={active ? "true" : "false"}
      data-running={running ? "true" : "false"}
      className="snow-root season-root pointer-events-none fixed inset-0 z-[28] overflow-hidden"
    >
      <div className="snow-plane snow-plane--0" style={{ backgroundImage: `url("${activeTiles.p0}")` }} />
      <div className="snow-plane snow-plane--1" style={{ backgroundImage: `url("${activeTiles.p1}")` }} />
      {!isCompact && activeTiles.p2 && (
        <div className="snow-plane snow-plane--2" style={{ backgroundImage: `url("${activeTiles.p2}")` }} />
      )}
      {!isCompact && activeTiles.p3 && (
        <div className="snow-plane snow-plane--3" style={{ backgroundImage: `url("${activeTiles.p3}")` }} />
      )}
      {activeSeason === "winter" &&
        (isCompact ? TUMBLE_SPECS.slice(0, 5) : TUMBLE_SPECS).map((c, idx) => (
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
      {activeSeason === "spring" &&
        (isCompact ? TUMBLE_SPECS.slice(0, 4) : TUMBLE_SPECS.slice(0, 10)).map((c, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className={`snow-flake-spin ${isLight ? "text-[#ce7c9a]" : "text-[#f8dce6]"}`}
            style={{
              left: c.left,
              width: `${Math.max(10, c.size + 1)}px`,
              height: `${Math.max(10, c.size + 1)}px`,
              opacity: isLight ? c.opacity * 0.95 : c.opacity * 0.88,
              animationDuration: c.dur,
              animationDelay: c.delay,
            }}
            fill="currentColor"
          >
            <path d="M12 21c5.5-2.5 7.5-9.5 3-14-1.5 2-2.5 3-3 3.6-.5-.6-1.5-1.6-3-3.6-4.5 4.5-2.5 11.5 3 14z" />
          </svg>
        ))}
    </div>
  );
}
