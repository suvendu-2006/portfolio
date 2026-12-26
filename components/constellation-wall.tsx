"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "framer-motion";
import { HairLine } from "@/components/hairline";
import { Reveal } from "@/components/reveal";
import {
  computeConstellationEdges,
  findOpenStarSlot,
  MAX_STARS,
  NAME_MAX_LEN,
  NOTE_MAX_LEN,
  type PublicStar,
  type StarTint,
} from "@/lib/constellation";

/**
 * Jewel-inspired starlight palette (always rendered inside a deep midnight optical chamber
 * so both Dark and Light portfolio themes frame it like an observatory print / Leica dial).
 */
const TINT_META: Record<
  StarTint,
  { label: string; core: string; corona: string; flare: string }
> = {
  pearl: {
    label: "Ivory",
    core: "#fffdf8",
    corona: "rgba(255, 250, 240, 0.52)",
    flare: "rgba(255, 252, 245, 0.85)",
  },
  cyan: {
    label: "Glacier",
    core: "#e0f4ff",
    corona: "rgba(125, 211, 252, 0.58)",
    flare: "rgba(186, 230, 253, 0.88)",
  },
  gold: {
    label: "Champagne",
    core: "#fff3d1",
    corona: "rgba(245, 198, 108, 0.62)",
    flare: "rgba(253, 224, 148, 0.9)",
  },
};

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

/**
 * Bakes a museum-grade deep-space night sky canvas once per mount (zero per-frame JS):
 * - Diagonal silky Milky Way nebula band (deep indigo, emerald-teal & faint champagne dust)
 * - 420+ multi-magnitude stars with realistic spectral temperatures
 * - Delicate 4-point optical diffraction flares on the brightest guide stars
 */
function bakeStarfield(width: number, height: number, seed: number): string {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const rand = mulberry32(seed);

  // 1. Deep nocturnal velvet base
  const base = ctx.createRadialGradient(
    width * 0.52,
    height * 0.42,
    0,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  base.addColorStop(0, "#0c1624");
  base.addColorStop(0.45, "#060b13");
  base.addColorStop(1, "#020307");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // 2. Silky diagonal Milky Way nebula clouds
  const clouds = [
    { x: 0.24, y: 0.62, r: 0.48, color: "rgba(56, 118, 138, 0.14)" },
    { x: 0.48, y: 0.44, r: 0.56, color: "rgba(95, 168, 158, 0.11)" },
    { x: 0.72, y: 0.28, r: 0.46, color: "rgba(92, 116, 168, 0.12)" },
    { x: 0.56, y: 0.52, r: 0.34, color: "rgba(226, 198, 148, 0.065)" }, // subtle warm dust core
    { x: 0.36, y: 0.36, r: 0.38, color: "rgba(42, 72, 112, 0.13)" },
  ];
  for (const cl of clouds) {
    const gx = cl.x * width;
    const gy = cl.y * height;
    const gr = cl.r * Math.min(width, height);
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    g.addColorStop(0, cl.color);
    g.addColorStop(0.55, cl.color.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * 0.35})`));
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  // 3. Spectral star palette (realistic O/B blue, A white, F ivory, K champagne)
  const palette = [
    [255, 255, 255],
    [232, 242, 255],
    [206, 228, 255],
    [255, 248, 232],
    [252, 228, 188],
  ];

  // Cluster ~45% of micro stars gently along the diagonal Milky Way plane
  const count = Math.round((width * height) / 3600);
  for (let i = 0; i < count; i++) {
    let x: number;
    let y: number;
    if (i < count * 0.48) {
      const t = rand();
      const spread = (rand() - 0.5 + (rand() - 0.5)) * 0.32;
      x = Math.max(0.01, Math.min(0.99, t)) * width;
      y = Math.max(0.01, Math.min(0.99, 0.82 - t * 0.66 + spread)) * height;
    } else {
      x = rand() * width;
      y = rand() * height;
    }

    const mag = rand();
    const [r, g, b] = palette[Math.floor(rand() * palette.length)];
    const isBright = mag > 0.965;
    const isMed = mag > 0.84;

    if (isBright) {
      // Bright guide star with soft halo + delicate optical diffraction needles
      const rad = 1.6 + rand() * 0.9;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, rad * 10);
      halo.addColorStop(0, `rgba(${r},${g},${b},0.65)`);
      halo.addColorStop(0.22, `rgba(${r},${g},${b},0.22)`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(x - rad * 10, y - rad * 10, rad * 20, rad * 20);

      // Hairline 4-point diffraction spikes
      const spikeLen = 11 + rand() * 9;
      const drawSpike = (dx: number, dy: number) => {
        const sg = ctx.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
        sg.addColorStop(0, "rgba(0,0,0,0)");
        sg.addColorStop(0.5, `rgba(${r},${g},${b},0.55)`);
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.strokeStyle = sg;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      };
      drawSpike(spikeLen, 0);
      drawSpike(0, spikeLen);

      ctx.fillStyle = `rgba(255,255,255,0.98)`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    } else if (isMed) {
      const rad = 0.95 + rand() * 0.55;
      const alpha = 0.52 + rand() * 0.36;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, rad * 4.5);
      halo.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(x - rad * 4.5, y - rad * 4.5, rad * 9, rad * 9);
    } else {
      const rad = 0.45 + rand() * 0.55;
      const alpha = 0.16 + rand() * 0.34;
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3b. Subtle horizon mist separating the Milky Way sky from the snow-covered peaks
  const horizonGlow = ctx.createLinearGradient(0, height * 0.56, 0, height * 0.88);
  horizonGlow.addColorStop(0, "rgba(18, 34, 54, 0)");
  horizonGlow.addColorStop(0.55, "rgba(88, 128, 168, 0.16)");
  horizonGlow.addColorStop(0.85, "rgba(148, 184, 214, 0.12)");
  horizonGlow.addColorStop(1, "rgba(6, 10, 18, 0.6)");
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, height * 0.56, width, height * 0.44);

  // 4. Photorealistic moonlit snow-covered alpine ridges (sharp faceted ridges + directional moonlight shading, zero flat ribbons)
  const buildMountain = (
    anchors: ReadonlyArray<[number, number]>,
    jaggedAmp: number,
    phase: number
  ): Float32Array => {
    const samples = 360;
    const ys = new Float32Array(samples + 1);
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      let y = anchors[0][1];
      for (let p = 0; p < anchors.length - 1; p++) {
        const [x0, y0] = anchors[p];
        const [x1, y1] = anchors[p + 1];
        if (t >= x0 && t <= x1) {
          const u = (t - x0) / Math.max(1e-5, x1 - x0);
          // Linear-biased peak interpolation keeps real sharp alpine ridgelines
          const eased = u * 0.68 + ((1 - Math.cos(u * Math.PI)) * 0.5) * 0.32;
          y = y0 + (y1 - y0) * eased;
          break;
        }
      }
      // Natural fractal ridge roughness (triangular harmonic crags)
      const tri = (v: number) => 1 - 2 * Math.abs(((v / Math.PI) % 2) - 1);
      const crag =
        tri(t * 22 + phase) * jaggedAmp * 0.45 +
        tri(t * 53 + phase * 1.9) * jaggedAmp * 0.3 +
        Math.sin(t * 119 + phase * 2.7) * jaggedAmp * 0.16;
      ys[i] = Math.max(0.56, Math.min(0.98, y + crag));
    }
    return ys;
  };

  const paintAlpineRange = (
    ys: Float32Array,
    crestColor: string,
    shadowColor: string,
    baseColor: string,
    litSlopeAlpha: number,
    rimAlpha: number,
    snowLineFade: number
  ) => {
    const n = ys.length - 1;
    let minY = 1;
    for (let i = 0; i <= n; i++) if (ys[i] < minY) minY = ys[i];
    const topPx = minY * height;

    // 1) Base rock-and-snow silhouette with smooth vertical atmospheric gradient
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i <= n; i++) ctx.lineTo((i / n) * width, ys[i] * height);
    ctx.lineTo(width, height);
    ctx.closePath();
    const bodyGrad = ctx.createLinearGradient(0, topPx, 0, height);
    bodyGrad.addColorStop(0, crestColor);
    bodyGrad.addColorStop(Math.min(0.9, snowLineFade), shadowColor);
    bodyGrad.addColorStop(1, baseColor);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 2) Smooth continuous moonlit snow faces (zero vertical strip banding!)
    ctx.save();
    ctx.clip();
    for (let i = 1; i < n; ) {
      if (ys[i] - ys[i - 1] <= 0.0001) {
        i++;
        continue;
      }
      const start = i - 1;
      let peakSlope = 0;
      while (i < n && ys[i] - ys[i - 1] > 0.0001) {
        peakSlope = Math.max(peakSlope, ys[i] - ys[i - 1]);
        i++;
      }
      const end = i - 1;
      const sx = (start / n) * width;
      const ex = (end / n) * width;
      const sy = ys[start] * height;
      const ey = ys[end] * height;
      const strength = Math.min(1, peakSlope * 260);
      const faceGrad = ctx.createLinearGradient(sx, sy, ex, Math.max(ey, sy + height * 0.16));
      faceGrad.addColorStop(0, `rgba(226, 240, 255, ${litSlopeAlpha * strength})`);
      faceGrad.addColorStop(0.58, `rgba(170, 200, 232, ${litSlopeAlpha * 0.32 * strength})`);
      faceGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = faceGrad;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      for (let k = start + 1; k <= end; k++) {
        ctx.lineTo((k / n) * width, ys[k] * height);
      }
      ctx.lineTo(ex + width * 0.02, height);
      ctx.lineTo(sx - width * 0.015, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3) Razor-thin silver moonlight rim along the very crest (zero thick stripe!)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const px = (i / n) * width;
      const py = ys[i] * height;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = `rgba(228, 242, 255, ${rimAlpha})`;
    ctx.lineWidth = Math.max(0.9, width * 0.00085);
    ctx.stroke();
    ctx.restore();
  };

  // Far misty snow-dusted Himalayan range
  const farRidge = buildMountain(
    [
      [0, 0.79],
      [0.11, 0.69],
      [0.21, 0.75],
      [0.35, 0.66],
      [0.47, 0.74],
      [0.62, 0.64],
      [0.74, 0.73],
      [0.86, 0.67],
      [1, 0.74],
    ],
    0.007,
    1.4
  );
  paintAlpineRange(
    farRidge,
    "rgba(128, 158, 190, 0.56)",
    "rgba(24, 38, 56, 0.92)",
    "rgba(6, 10, 18, 1)",
    0.34,
    0.32,
    0.36
  );

  // Soft valley mist separating far and mid peaks
  const midMist = ctx.createLinearGradient(0, height * 0.68, 0, height * 0.88);
  midMist.addColorStop(0, "rgba(148, 184, 218, 0)");
  midMist.addColorStop(0.5, "rgba(148, 184, 218, 0.10)");
  midMist.addColorStop(1, "rgba(6, 10, 18, 0)");
  ctx.fillStyle = midMist;
  ctx.fillRect(0, height * 0.68, width, height * 0.2);

  // Mid sharp snow-covered alpine range
  const midRidge = buildMountain(
    [
      [0, 0.78],
      [0.09, 0.82],
      [0.22, 0.71],
      [0.34, 0.8],
      [0.48, 0.75],
      [0.61, 0.83],
      [0.76, 0.7],
      [0.89, 0.79],
      [1, 0.76],
    ],
    0.0055,
    3.7
  );
  paintAlpineRange(
    midRidge,
    "rgba(176, 202, 228, 0.68)",
    "rgba(18, 28, 42, 0.97)",
    "rgba(4, 7, 13, 1)",
    0.44,
    0.48,
    0.32
  );

  // Foreground rolling snowdrift ground
  const fgRidge = buildMountain(
    [
      [0, 0.84],
      [0.22, 0.825],
      [0.46, 0.865],
      [0.7, 0.855],
      [0.88, 0.83],
      [1, 0.82],
    ],
    0.0018,
    5.9
  );

  // Quiet dark evergreen conifer silhouettes hugging the distant edges
  const pineCount = Math.round(width / 44);
  for (let i = 0; i < pineCount; i++) {
    const pxFrac = (i + 0.25 + rand() * 0.5) / pineCount;
    if (pxFrac > 0.25 && pxFrac < 0.75 && rand() > 0.16) continue;
    const idx = Math.min(fgRidge.length - 1, Math.round(pxFrac * (fgRidge.length - 1)));
    const baseX = pxFrac * width;
    const baseY = fgRidge[idx] * height + height * 0.01;
    const treeH = height * (0.022 + rand() * 0.036);
    const treeW = treeH * 0.38;

    ctx.fillStyle = "rgba(4, 8, 14, 0.98)";
    for (let tier = 0; tier < 3; tier++) {
      const ty = baseY - treeH * (0.34 + tier * 0.29);
      const tw = treeW * (1 - tier * 0.25);
      const th = treeH * (0.5 - tier * 0.09);
      ctx.beginPath();
      ctx.moveTo(baseX, ty - th * 0.72);
      ctx.lineTo(baseX - tw, ty + th * 0.35);
      ctx.lineTo(baseX + tw, ty + th * 0.35);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Smooth luminous moonlit snow ground (fading softly into obsidian beneath the composer dock)
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let i = 0; i <= fgRidge.length - 1; i++) {
    ctx.lineTo((i / (fgRidge.length - 1)) * width, fgRidge[i] * height);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  const snowGroundGrad = ctx.createLinearGradient(0, height * 0.81, 0, height);
  snowGroundGrad.addColorStop(0, "rgba(214, 230, 246, 0.58)");
  snowGroundGrad.addColorStop(0.24, "rgba(116, 148, 180, 0.34)");
  snowGroundGrad.addColorStop(0.62, "rgba(10, 16, 26, 0.92)");
  snowGroundGrad.addColorStop(1, "rgba(3, 5, 10, 1)");
  ctx.fillStyle = snowGroundGrad;
  ctx.fill();

  // Whisper-crisp moonlit edge on the foreground snowdrift
  ctx.beginPath();
  for (let i = 0; i <= fgRidge.length - 1; i++) {
    const px = (i / (fgRidge.length - 1)) * width;
    const py = fgRidge[i] * height;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = "rgba(235, 245, 255, 0.55)";
  ctx.lineWidth = Math.max(1, width * 0.0009);
  ctx.stroke();

  // Faint sparkling moonlit crystals resting on the snowfield
  for (let i = 0; i < Math.round(width / 24); i++) {
    const sx = rand() * width;
    const idx = Math.min(fgRidge.length - 1, Math.round((sx / width) * (fgRidge.length - 1)));
    const sy = fgRidge[idx] * height + 3 + rand() * Math.max(4, height * 0.08);
    if (sy > height - 8) continue;
    ctx.fillStyle = `rgba(244, 250, 255, ${0.12 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.55 + rand() * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Subtle photographic edge vignette
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.74
  );
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2,3,6,0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  return c.toDataURL("image/jpeg", 0.9);
}

function formatMonthYear(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

function formatSkyCoords(x: number, y: number): { ra: string; dec: string } {
  const totalMinutes = Math.round(x * 24 * 60);
  const hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  const decVal = (0.5 - y) * 64 + 20.29;
  const sign = decVal >= 0 ? "+" : "−";
  return { ra: `${hh}h ${mm}m`, dec: `${sign}${Math.abs(decVal).toFixed(1)}°` };
}

/** Realistic optical star flare used for the aimed star & visitor stars. */
function StarFlare({
  palette,
  size = 18,
  active = false,
}: {
  palette: { core: string; corona: string; flare: string };
  size?: number;
  active?: boolean;
}) {
  return (
    <span
      className="pointer-events-none relative block"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      {/* Radial optical corona */}
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-300"
        style={{
          width: active ? `${size * 2.1}px` : `${size * 1.4}px`,
          height: active ? `${size * 2.1}px` : `${size * 1.4}px`,
          background: `radial-gradient(circle, ${palette.corona} 0%, transparent 70%)`,
        }}
      />
      {/* Delicate 4-point diffraction needles */}
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"
        style={{
          width: active ? `${size * 2.4}px` : `${size * 1.45}px`,
          height: "1px",
          background: `linear-gradient(90deg, transparent, ${palette.flare}, transparent)`,
        }}
      />
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"
        style={{
          width: "1px",
          height: active ? `${size * 2.4}px` : `${size * 1.45}px`,
          background: `linear-gradient(180deg, transparent, ${palette.flare}, transparent)`,
        }}
      />
      {/* Crisp pinpoint nucleus */}
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: active ? "5px" : "3.5px",
          height: active ? "5px" : "3.5px",
          backgroundColor: palette.core,
          boxShadow: `0 0 ${active ? 14 : 8}px ${palette.flare}`,
        }}
      />
    </span>
  );
}

/** Precision watch-bezel degree sight ring (replaces crude edge-to-edge wireframe lines). */
function OpticalSightRing({
  palette,
}: {
  palette: { core: string; corona: string; flare: string };
}) {
  return (
    <span className="pointer-events-none relative flex size-[84px] items-center justify-center">
      {/* Subtle rotating outer tick ring */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full text-white/30"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.45" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.28" strokeDasharray="2 4" />
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="2"
            x2="50"
            y2="11"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.7"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        {[45, 135, 225, 315].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="5"
            x2="50"
            y2="9"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeOpacity="0.4"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
      </svg>
      <StarFlare palette={palette} size={22} active />
    </span>
  );
}

/**
 * Dedicated `05 · Constellation` Exhibition Section + True Full-Screen Observatory Window.
 *
 * Always renders the sky chamber in deep nocturnal velvet (even in Light Mode) so it reads
 * like a framed observatory plate / Leica astrophotograph instead of sterile wireframe lines.
 */
export function ConstellationWall() {
  const mainSkyRef = useRef<HTMLDivElement>(null);
  const fullSkyRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);

  const [stars, setStars] = useState<PublicStar[]>([]);
  const [configured, setConfigured] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [myStarId, setMyStarId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<boolean>(false);
  const [skyCardUrl, setSkyCardUrl] = useState<string>("");
  const [skyFullUrl, setSkyFullUrl] = useState<string>("");

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [fullHoveredId, setFullHoveredId] = useState<string | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [draft, setDraft] = useState<{ x: number; y: number }>({ x: 0.46, y: 0.42 });
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [tint, setTint] = useState<StarTint>("gold");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Bake high-resolution procedural Milky Way starfield once on mount
  useEffect(() => {
    setMounted(true);
    setSkyCardUrl(bakeStarfield(1400, 560, 2026));
  }, []);

  // Lazy-bake full-screen 1920×1080 starfield only when Observatory opens
  useEffect(() => {
    if (!open || skyFullUrl) return;
    setSkyFullUrl(bakeStarfield(1920, 1080, 9027));
  }, [open, skyFullUrl]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stars", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setConfigured(Boolean(data?.configured));
        setStars(Array.isArray(data?.stars) ? data.stars : []);
        setMyStarId(typeof data?.myStarId === "string" ? data.myStarId : null);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const edges = useMemo(() => computeConstellationEdges(stars), [stars]);
  const myStar = useMemo(
    () => (myStarId ? stars.find((s) => s.id === myStarId) ?? null : null),
    [stars, myStarId]
  );
  const hoveredStar = useMemo(
    () => (hoveredId ? stars.find((s) => s.id === hoveredId) ?? null : null),
    [stars, hoveredId]
  );
  const fullHoveredStar = useMemo(
    () => (fullHoveredId ? stars.find((s) => s.id === fullHoveredId) ?? null : null),
    [stars, fullHoveredId]
  );

  const openObservatoryAt = (x?: number, y?: number) => {
    const targetX = x ?? (myStar ? myStar.x : 0.34 + Math.random() * 0.32);
    const targetY = y ?? (myStar ? myStar.y : 0.28 + Math.random() * 0.26);
    const slot = findOpenStarSlot(targetX, targetY, stars, myStar?.id);
    if (myStar) {
      setName(myStar.name);
      setNote(myStar.note);
      setTint(myStar.tint);
    }
    setDraft(slot);
    setHoveredId(null);
    setFullHoveredId(null);
    setError(null);
    setOpen(true);
    window.setTimeout(() => nameRef.current?.focus(), 220);
  };

  useEffect(() => {
    const onOpenEvent = () => openObservatoryAt();
    window.addEventListener("shuv:open-star-modal", onOpenEvent);
    return () => window.removeEventListener("shuv:open-star-modal", onOpenEvent);
  });

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setError(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const moveDraftFromPointer = (clientX: number, clientY: number) => {
    const rect = fullSkyRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawX = (clientX - rect.left) / rect.width;
    // Keep planted stars gracefully ABOVE the snow-covered mountain ridge (y <= 0.64)
    const rawY = Math.min(0.64, Math.max(0.14, (clientY - rect.top) / rect.height));
    setDraft(findOpenStarSlot(rawX, rawY, stars, myStar?.id));
  };

  const handleMainSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = mainSkyRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    openObservatoryAt(
      (e.clientX - rect.left) / rect.width,
      Math.min(0.62, Math.max(0.16, (e.clientY - rect.top) / rect.height))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Enter a name to chart your star.");
      nameRef.current?.focus();
      return;
    }
    if (!configured) {
      setNotice("Preview saved locally — live persistence activates on production.");
      setOpen(false);
      window.setTimeout(() => setNotice(null), 3200);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/stars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          x: draft.x,
          y: draft.y,
          name: cleanName,
          note,
          tint,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(typeof data?.error === "string" ? data.error : "Could not place star.");
        return;
      }
      setStars(Array.isArray(data.stars) ? data.stars : []);
      setMyStarId(typeof data.myStarId === "string" ? data.myStarId : null);
      setOpen(false);
      setNotice(data.updated ? "Star repositioned." : "Your star has been charted.");
      window.setTimeout(() => setNotice(null), 3200);
    } catch {
      setError("Connection interrupted — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const liveCoords = formatSkyCoords(draft.x, draft.y);
  const draftPalette = TINT_META[tint];

  return (
    <section
      id="constellation"
      aria-label="Visitor Constellation"
      className="scroll-mt-20 py-20 sm:py-28"
    >
      <HairLine />
      <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
        <Reveal className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.26em] text-accent">
              05 · Constellation
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[42px] sm:leading-[1.08]">
              Chart a star{" "}
              <span className="font-serif font-normal italic text-soft">
                above Odisha
              </span>
            </h2>
          </div>
          <span className="hidden pb-1 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted sm:inline-block">
            {loading ? "—" : `${String(stars.length).padStart(2, "0")} / ${MAX_STARS} charted`}
          </span>
        </Reveal>

        {notice && (
          <p className="mb-4 font-mono text-xs text-accent" role="status">
            {notice}
          </p>
        )}

        {/* Museum-Framed Nocturnal Observatory Stage */}
        <div
          ref={mainSkyRef}
          onClick={handleMainSkyClick}
          className="group relative h-[360px] w-full cursor-pointer overflow-hidden rounded-[22px] border border-white/12 bg-[#03050a] shadow-[0_38px_96px_-36px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.004] sm:h-[430px]"
        >
          {/* High-res baked deep-space Milky Way canvas */}
          {skyCardUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={skyCardUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full object-cover opacity-95 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          )}

          {/* Subtle warm champagne horizon luminescence */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(4,7,14,0.86) 0%, rgba(4,7,14,0.18) 46%, rgba(4,7,14,0.32) 100%)",
            }}
          />

          {/* Hairline constellation arcs connecting real visitor stars */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            {edges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1 * 100}
                y1={edge.y1 * 100}
                x2={edge.x2 * 100}
                y2={edge.y2 * 100}
                stroke="rgba(255, 248, 232, 0.24)"
                strokeWidth="0.18"
              />
            ))}
          </svg>

          {/* Real visitor stars rendered as delicate optical flares */}
          {stars.map((star, i) => {
            const palette = TINT_META[star.tint] ?? TINT_META.pearl;
            const isActive = hoveredId === star.id || Boolean(star.isMine);
            return (
              <button
                key={star.id}
                type="button"
                onMouseEnter={() => setHoveredId(star.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === star.id ? null : cur))}
                onFocus={() => setHoveredId(star.id)}
                onBlur={() => setHoveredId((cur) => (cur === star.id ? null : cur))}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredId(star.id);
                }}
                aria-label={`${star.name}${star.note ? ` — ${star.note}` : ""}`}
                style={{
                  left: `${star.x * 100}%`,
                  top: `${star.y * 100}%`,
                  animationDelay: `${(i % 7) * 0.6}s`,
                }}
                className="constellation-star-dot absolute -translate-x-1/2 -translate-y-1/2 p-2 focus-visible:outline-none"
              >
                <StarFlare palette={palette} size={star.isMine ? 16 : 12} active={isActive} />
              </button>
            );
          })}

          {/* Centered Luxury Exhibition Copy + Single Sculptural CTA (lifted cleanly above snow peaks) */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-16 text-center sm:pb-24">
            {stars.length === 0 && !loading && (
              <>
                <p className="font-serif text-[28px] font-normal italic leading-tight tracking-[-0.01em] text-[#fdfbf7] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-[40px]">
                  Every visitor leaves one light.
                </p>
                <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/60 sm:text-sm">
                  Step into the full-screen observatory to choose your coordinates, hue, and note.
                </p>
              </>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openObservatoryAt();
              }}
              className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-[#faf8f4] px-6 py-3 text-[12.5px] font-semibold tracking-[0.01em] text-[#090b10] shadow-[0_14px_40px_-8px_rgba(255,248,232,0.34),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-300 hover:scale-[1.03] hover:bg-white active:scale-[0.98] ${
                stars.length > 0 ? "mt-auto mb-8" : "mt-7"
              }`}
            >
              <svg viewBox="0 0 24 24" className="size-3.5 text-[#090b10]" fill="currentColor" aria-hidden="true">
                <path d="M12 1.5l1.9 7.1L21 10.5l-7.1 1.9L12 19.5l-1.9-7.1L3 10.5l7.1-1.9L12 1.5z" />
              </svg>
              <span>{myStar ? "Reposition your star" : "Enter observatory"}</span>
              <span className="text-[#090b10]/55" aria-hidden="true">→</span>
            </button>
          </div>

          {/* Quiet bottom astronomical signature */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-6 py-4 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/55">
            <span>20.29° N · 85.82° E</span>
            <span className="hidden sm:inline">One star per visitor · Max {MAX_STARS}</span>
            <span>{loading ? "—" : `${stars.length} / ${MAX_STARS}`}</span>
          </div>

          {/* Engraved hover tooltip */}
          {hoveredStar && !open && (
            <div
              style={{
                left: `${Math.min(82, Math.max(18, hoveredStar.x * 100))}%`,
                top: hoveredStar.y > 0.6 ? `${hoveredStar.y * 100 - 10}%` : `${hoveredStar.y * 100 + 10}%`,
                transform: hoveredStar.y > 0.6 ? "translate(-50%, -100%)" : "translate(-50%, 0)",
              }}
              className="pointer-events-none absolute z-20 max-w-[230px] rounded-xl border border-white/15 bg-[#080c14]/88 px-4 py-2.5 text-left shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: (TINT_META[hoveredStar.tint] ?? TINT_META.pearl).core }}
                />
                <span className="font-serif text-sm italic text-[#fdfbf7]">{hoveredStar.name}</span>
              </div>
              {hoveredStar.note && (
                <p className="mt-1 text-[11.5px] leading-snug text-white/65">{hoveredStar.note}</p>
              )}
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/38">
                {formatMonthYear(hoveredStar.createdAt)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Luxury Observatory Window (100vw × 100svh, always nocturnal velvet) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="observatory-title"
                className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#020408] text-[#f8f6f2]"
              >
                <div
                  ref={fullSkyRef}
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest("button, form, input, header")) return;
                    draggingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    moveDraftFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!draggingRef.current) return;
                    moveDraftFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    draggingRef.current = false;
                  }}
                  onPointerCancel={() => {
                    draggingRef.current = false;
                  }}
                  className="relative flex-1 cursor-crosshair select-none overflow-hidden"
                >
                  {/* Full-bleed baked deep-space Milky Way backdrop */}
                  {skyFullUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={skyFullUrl}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 size-full object-cover"
                    />
                  )}

                  {/* Constellation arcs connecting existing real stars */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    {edges.map((edge) => (
                      <line
                        key={edge.key}
                        x1={edge.x1 * 100}
                        y1={edge.y1 * 100}
                        x2={edge.x2 * 100}
                        y2={edge.y2 * 100}
                        stroke="rgba(255, 248, 232, 0.24)"
                        strokeWidth="0.16"
                      />
                    ))}
                  </svg>

                  {/* Existing visitor stars */}
                  {stars.map((s) => {
                    if (s.id === myStar?.id) return null;
                    const p = TINT_META[s.tint] ?? TINT_META.pearl;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onMouseEnter={() => setFullHoveredId(s.id)}
                        onMouseLeave={() => setFullHoveredId((cur) => (cur === s.id ? null : cur))}
                        onFocus={() => setFullHoveredId(s.id)}
                        onBlur={() => setFullHoveredId((cur) => (cur === s.id ? null : cur))}
                        aria-label={`${s.name}${s.note ? ` — ${s.note}` : ""}`}
                        style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 p-2 focus-visible:outline-none"
                      >
                        <StarFlare palette={p} size={13} active={fullHoveredId === s.id} />
                      </button>
                    );
                  })}

                  {fullHoveredStar && (
                    <div
                      style={{
                        left: `${Math.min(82, Math.max(18, fullHoveredStar.x * 100))}%`,
                        top: `${Math.max(14, fullHoveredStar.y * 100 - 4)}%`,
                        transform: "translate(-50%, -100%)",
                      }}
                      className="pointer-events-none absolute z-20 max-w-[230px] rounded-xl border border-white/15 bg-[#080c14]/88 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl"
                    >
                      <p className="font-serif text-sm italic text-[#fdfbf7]">{fullHoveredStar.name}</p>
                      {fullHoveredStar.note && <p className="mt-0.5 text-xs text-white/65">{fullHoveredStar.note}</p>}
                    </div>
                  )}

                  {/* Precision watch-bezel sight ring + realistic diffraction star flare */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: `${draft.x * 100}%`,
                      top: `${draft.y * 100}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <OpticalSightRing palette={draftPalette} />
                  </div>

                  {/* Astronomical plate engraved callout floating beside aimed star */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: draft.x > 0.68 ? `${draft.x * 100 - 3.6}%` : `${draft.x * 100 + 3.6}%`,
                      top: `${draft.y * 100}%`,
                      transform: draft.x > 0.68 ? "translate(-100%, -50%)" : "translate(0, -50%)",
                    }}
                    className="pointer-events-none absolute hidden items-center gap-3 sm:flex"
                  >
                    {draft.x <= 0.68 && (
                      <span className="block h-px w-8 bg-gradient-to-r from-white/40 to-white/15" />
                    )}
                    <div className={draft.x > 0.68 ? "text-right" : "text-left"}>
                      <p className="font-serif text-[20px] font-normal italic leading-none text-[#fdfbf7] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                        {name.trim() || "Untitled star"}
                      </p>
                      <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/50">
                        {note.trim() || `RA ${liveCoords.ra} · DEC ${liveCoords.dec}`}
                      </p>
                    </div>
                    {draft.x > 0.68 && (
                      <span className="block h-px w-8 bg-gradient-to-l from-white/40 to-white/15" />
                    )}
                  </div>

                  {/* Floating Minimal Top Bar */}
                  <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 sm:px-9 sm:py-7">
                    <div className="flex items-center gap-3">
                      <span
                        className="size-1.5 rounded-full"
                        style={{
                          backgroundColor: draftPalette.core,
                          boxShadow: `0 0 10px ${draftPalette.flare}`,
                        }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/55">
                          Zenith Observatory
                        </p>
                        <h3 id="observatory-title" className="sr-only">
                          {myStar ? "Reposition your star" : "Plant your star"}
                        </h3>
                      </div>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-4">
                      <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-white/45 sm:inline">
                        {liveCoords.ra} · {liveCoords.dec}
                      </span>
                      <button
                        type="button"
                        aria-label="Close observatory"
                        onClick={() => {
                          setOpen(false);
                          setError(null);
                        }}
                        className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-xl transition-all hover:border-white/35 hover:bg-white/[0.12] hover:text-white active:scale-95"
                      >
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  </header>

                  {/* Sculptural Smoked-Glass Bottom Composer Bar (zero chunky boxes) */}
                  <m.form
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    onSubmit={handleSubmit}
                    onClick={(e) => e.stopPropagation()}
                    className="fixed inset-x-4 bottom-5 z-30 mx-auto max-w-[820px] rounded-full border border-white/14 bg-[#070b13]/72 px-4 py-2.5 shadow-[0_32px_90px_-14px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl sm:bottom-7 sm:px-6 sm:py-3"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                      {/* Borderless hairline Name input */}
                      <input
                        ref={nameRef}
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={NAME_MAX_LEN}
                        placeholder="Your name"
                        aria-label="Your name"
                        required
                        className="w-full border-b border-white/15 bg-transparent py-1.5 font-serif text-[15px] italic text-[#fdfbf7] placeholder:text-white/35 transition-colors focus:border-white/55 focus:outline-none sm:w-[150px] sm:shrink-0 sm:border-b-0 sm:border-r sm:border-white/12 sm:pr-4"
                      />

                      {/* Borderless Note input */}
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={NOTE_MAX_LEN}
                        placeholder="A quiet note (optional)"
                        aria-label="Short note (optional)"
                        className="w-full flex-1 border-b border-white/15 bg-transparent py-1.5 text-[13px] text-white/90 placeholder:text-white/32 transition-colors focus:border-white/50 focus:outline-none sm:border-b-0"
                      />

                      {/* Jewel hue orbs + sculpted ivory primary CTA */}
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="flex items-center gap-2.5" role="group" aria-label="Star hue">
                          {(["pearl", "cyan", "gold"] as StarTint[]).map((t) => {
                            const meta = TINT_META[t];
                            const selected = tint === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTint(t)}
                                aria-pressed={selected}
                                aria-label={`Star hue ${meta.label}`}
                                title={meta.label}
                                className={`grid size-7 place-items-center rounded-full transition-all ${
                                  selected
                                    ? "ring-1 ring-white/65 ring-offset-2 ring-offset-[#070b13]"
                                    : "opacity-55 hover:opacity-100"
                                }`}
                              >
                                <span
                                  className="size-3 rounded-full"
                                  style={{
                                    backgroundColor: meta.core,
                                    boxShadow: `0 0 12px ${meta.corona}`,
                                  }}
                                />
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#faf8f4] px-5 text-[12px] font-semibold tracking-[0.01em] text-[#07090d] shadow-[0_6px_22px_-4px_rgba(255,248,232,0.4)] transition-all hover:scale-[1.03] hover:bg-white active:scale-[0.97] disabled:opacity-50"
                        >
                          <span>{submitting ? "Charting…" : myStar ? "Update" : "Place star"}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </div>

                    {/* Honeypot */}
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="hidden"
                    />
                  </m.form>

                  {/* Whisper-quiet single status line below dock */}
                  <div className="pointer-events-none fixed inset-x-0 bottom-1.5 z-20 flex justify-center px-4 text-center sm:bottom-2">
                    {error ? (
                      <span className="font-mono text-[10px] text-rose-300" role="alert">
                        {error}
                      </span>
                    ) : (
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/32">
                        {!configured
                          ? "Click or drag sky to aim · preview mode locally"
                          : "Click or drag sky to aim · 1 star per visitor"}
                      </span>
                    )}
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
