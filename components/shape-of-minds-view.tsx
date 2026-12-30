"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  DEFAULT_PAPER_SETTINGS,
  getTraitColor,
  PaperTextureSettings,
  SHAPE_DIMENSIONS,
  SHAPE_MINDS,
  ShapeDimensionId,
  ShapeMind,
} from "@/data/shape-of-minds";
import {
  loadSavedPaperSettings,
  savePaperSettings,
} from "@/lib/shape-of-minds-store";
import {
  consumeFocusedMindId,
  openPersonMarkdownDoc,
} from "./shape-of-minds-docs";

const SERIF_STACK =
  '"Hoefler Text", Georgia, "Iowan Old Style", "Times New Roman", serif';
const INK = "#3D372B";

const COLLAGE_SPRITES = Array.from(
  { length: 16 },
  (_, idx) => `/images/shape-nodes/n${String(idx + 1).padStart(2, "0")}.png`,
);

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16) / 255,
      parseInt(clean.slice(2, 4), 16) / 255,
      parseInt(clean.slice(4, 6), 16) / 255,
    ];
  }
  return [239 / 255, 230 / 255, 208 / 255];
}

function drawFallbackPaper2D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: PaperTextureSettings,
) {
  const [br, bg, bb] = hexToRgbNorm(s.baseColor);
  const [fr, fg, fb] = hexToRgbNorm(s.foldColor);
  const bHex = `rgb(${Math.round(br * 255)}, ${Math.round(bg * 255)}, ${Math.round(bb * 255)})`;
  const fHex = `rgb(${Math.round(fr * 255)}, ${Math.round(fg * 255)}, ${Math.round(fb * 255)})`;

  const grad = ctx.createRadialGradient(
    w * 0.45,
    h * 0.42,
    Math.min(w, h) * 0.08,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.78,
  );
  grad.addColorStop(0, bHex);
  grad.addColorStop(1, fHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic paper creases + fibers
  let state = Math.max(1, Math.floor(s.seed * 9973));
  const rand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  if (s.folds > 0 && s.foldCount > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(61, 55, 43, ${0.035 * s.folds * s.contrast})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < s.foldCount; i++) {
      const x1 = rand() * w;
      const y1 = rand() * h;
      const ang = rand() * Math.PI * 2;
      const len = Math.max(w, h) * 1.4;
      ctx.beginPath();
      ctx.moveTo(x1 - Math.cos(ang) * len, y1 - Math.sin(ang) * len);
      ctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (s.fiber > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(61, 55, 43, ${0.055 * s.fiber})`;
    ctx.lineWidth = Math.max(0.5, s.fiberSize * 2.5);
    const count = Math.floor(260 * s.roughness + 120);
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 4 + rand() * 14 * Math.max(0.3, s.fiberSize * 3);
      const a = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Living procedural aged-paper WebGL2/WebGL1 shader backing the Shape of Minds canvas.
 * Falls back cleanly to a 2D textured substrate on browsers without WebGL.
 */
function PaperTextureBackground({
  settings,
  prefer2D = false,
}: {
  settings: PaperTextureSettings;
  prefer2D?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let disposed = false;

    const dpr = Math.min(window.devicePixelRatio || 1, prefer2D ? 1.5 : 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(2, Math.round((rect.width || window.innerWidth) * dpr));
    const height = Math.max(2, Math.round((rect.height || window.innerHeight) * dpr));
    canvas.width = width;
    canvas.height = height;

    const draw2D = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const r = canvas.getBoundingClientRect();
      const nw = Math.max(2, Math.round((r.width || window.innerWidth) * dpr));
      const nh = Math.max(2, Math.round((r.height || window.innerHeight) * dpr));
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
      }
      drawFallbackPaper2D(ctx, canvas.width, canvas.height, settings);
    };

    // On mobile viewports, skip allocating an extra WebGL context to avoid
    // iOS Safari / Android Chrome GPU context exhaustion crashes.
    if (prefer2D) {
      draw2D();
      const onResize = () => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw2D);
      };
      window.addEventListener("resize", onResize);
      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize);
      };
    }

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        preserveDrawingBuffer: false,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      draw2D();
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) draw2D();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost, false);

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision mediump float;
      varying vec2 v_uv;
      uniform vec2 u_res;
      uniform vec3 u_base;
      uniform vec3 u_fold;
      uniform float u_contrast;
      uniform float u_roughness;
      uniform float u_fiber;
      uniform float u_fiberSize;
      uniform float u_crumples;
      uniform float u_crumpleSize;
      uniform float u_folds;
      uniform float u_fade;
      uniform float u_drops;
      uniform float u_foldCount;
      uniform float u_scale;
      uniform float u_seed;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21) + u_seed * 0.173);
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p *= 2.03;
          amp *= 0.5;
        }
        return v;
      }

      void main() {
        float aspect = u_res.x / max(1.0, u_res.y);
        vec2 uv = (v_uv - 0.5) * vec2(aspect, 1.0);
        float invScale = 1.0 / max(0.18, u_scale);
        vec2 sp = uv * invScale;

        // Soft warm radial studio illumination
        float radial = smoothstep(0.05, 0.95, length(uv * vec2(0.88, 1.05)));
        vec3 col = mix(u_base * 1.028, mix(u_base, u_fold, 0.58), radial);

        // Linear paper folds
        float foldShade = 0.0;
        for (int i = 0; i < 12; i++) {
          if (float(i) >= u_foldCount) break;
          float fi = float(i) + u_seed * 1.7;
          float ang = hash(vec2(fi, 3.1)) * 6.28318;
          vec2 dir = vec2(cos(ang), sin(ang));
          float off = (hash(vec2(fi, 9.4)) - 0.5) * 0.95;
          float d = dot(uv, dir) - off;
          float crease = exp(-abs(d) * 14.0) * sign(d) * 0.072;
          float halfPlane = smoothstep(-0.2, 0.2, d) - 0.5;
          foldShade += (crease + halfPlane * 0.055) * u_folds;
        }

        // Organic crumples
        float crumpleScale = mix(14.0, 3.5, clamp(u_crumpleSize, 0.0, 1.0));
        float crA = fbm(sp * crumpleScale + vec2(u_seed * 0.7, 1.3));
        float crB = fbm(sp * crumpleScale + vec2(0.018, 0.014) + vec2(u_seed * 0.7, 1.3));
        float ridge = (crA - crB) * 7.2 * u_crumples;

        // Tactile roughness tooth
        float tooth = (fbm(sp * 38.0) - 0.5) * 0.13 * u_roughness;

        // Directional pulp fibers
        float fFreq = mix(95.0, 24.0, clamp(u_fiberSize, 0.0, 1.0));
        float f1 = noise(vec2(sp.x * fFreq * 0.35 + sp.y * fFreq * 1.1, sp.y * fFreq * 0.28));
        float f2 = noise(vec2(sp.x * fFreq * 1.1 - sp.y * fFreq * 0.32, sp.x * fFreq * 0.25));
        float fiberMask = (smoothstep(0.66, 0.95, f1) + smoothstep(0.68, 0.96, f2)) * 0.062 * u_fiber;

        // Subtle moisture / age drops
        float dropGrid = noise(sp * 6.5 + vec2(4.2, u_seed * 0.9));
        float dropShade = smoothstep(0.68, 0.86, dropGrid) * 0.078 * u_drops;

        // Blend base and fold color across surface depth
        float depthMix = clamp(0.5 + (foldShade + ridge) * 3.4 * u_contrast, 0.0, 1.0);
        col = mix(col, u_fold, depthMix * (0.28 + 0.52 * u_folds + 0.28 * u_crumples));
        col += (tooth + ridge * 0.48 - fiberMask - dropShade) * u_contrast;

        // Edge & overall fade wash
        float fadeAmt = mix(0.35, 1.0, smoothstep(0.35, 1.05, length(uv))) * u_fade;
        col = mix(col, vec3(0.968, 0.952, 0.918), clamp(fadeAmt * 0.72, 0.0, 0.92));

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `;

    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let ro: ResizeObserver | null = null;

    try {
      const compile = (type: number, src: string) => {
        if (!gl) return null;
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
        return sh;
      };

      vs = compile(gl.VERTEX_SHADER, vsSrc);
      fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        draw2D();
        return;
      }

      prog = gl.createProgram();
      if (!prog) {
        draw2D();
        return;
      }
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        draw2D();
        return;
      }

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const renderFrame = () => {
        if (disposed || !gl || !prog || gl.isContextLost()) return;
        const r = canvas.getBoundingClientRect();
        const nw = Math.max(2, Math.round((r.width || window.innerWidth) * dpr));
        const nh = Math.max(2, Math.round((r.height || window.innerHeight) * dpr));
        if (canvas.width !== nw || canvas.height !== nh) {
          canvas.width = nw;
          canvas.height = nh;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(prog);

        const posLoc = gl.getAttribLocation(prog, "a_pos");
        if (posLoc >= 0) {
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        }

        const [br, bg, bb] = hexToRgbNorm(settings.baseColor);
        const [fr, fg, fb] = hexToRgbNorm(settings.foldColor);

        gl.uniform2f(gl.getUniformLocation(prog, "u_res"), canvas.width, canvas.height);
        gl.uniform3f(gl.getUniformLocation(prog, "u_base"), br, bg, bb);
        gl.uniform3f(gl.getUniformLocation(prog, "u_fold"), fr, fg, fb);
        gl.uniform1f(gl.getUniformLocation(prog, "u_contrast"), settings.contrast);
        gl.uniform1f(gl.getUniformLocation(prog, "u_roughness"), settings.roughness);
        gl.uniform1f(gl.getUniformLocation(prog, "u_fiber"), settings.fiber);
        gl.uniform1f(gl.getUniformLocation(prog, "u_fiberSize"), settings.fiberSize);
        gl.uniform1f(gl.getUniformLocation(prog, "u_crumples"), settings.crumples);
        gl.uniform1f(gl.getUniformLocation(prog, "u_crumpleSize"), settings.crumpleSize);
        gl.uniform1f(gl.getUniformLocation(prog, "u_folds"), settings.folds);
        gl.uniform1f(gl.getUniformLocation(prog, "u_fade"), settings.fade);
        gl.uniform1f(gl.getUniformLocation(prog, "u_drops"), settings.drops);
        gl.uniform1f(gl.getUniformLocation(prog, "u_foldCount"), settings.foldCount);
        gl.uniform1f(gl.getUniformLocation(prog, "u_scale"), settings.scale);
        gl.uniform1f(gl.getUniformLocation(prog, "u_seed"), settings.seed);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };

      renderFrame();
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(renderFrame);
        });
        ro.observe(canvas);
      }
    } catch {
      draw2D();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      ro?.disconnect();
      if (gl && !gl.isContextLost()) {
        try {
          if (buf) gl.deleteBuffer(buf);
          if (prog) gl.deleteProgram(prog);
          if (vs) gl.deleteShader(vs);
          if (fs) gl.deleteShader(fs);
        } catch {
          /* ignore */
        }
      }
    };
  }, [settings, prefer2D]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

/**
 * Tactile filled pill slider matching Screenshot 1 (Paper texture drawer).
 * Strictly single-serif ink, weight 400, bare hairline look.
 */
function PaperSlider({
  label,
  value,
  min,
  max,
  step,
  decimals = 2,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  onChange: (next: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    const clamped = Math.max(min, Math.min(max, Number(snapped.toFixed(4))));
    onChange(clamped);
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) updateFromClientX(e.clientX);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
          e.preventDefault();
          onChange(Math.min(max, Number((value + step).toFixed(4))));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
          e.preventDefault();
          onChange(Math.max(min, Number((value - step).toFixed(4))));
        }
      }}
      className="relative flex h-7 cursor-ew-resize select-none items-center justify-between overflow-hidden rounded-[6px] bg-[#3D372B]/[0.06] px-2.5 text-[12.5px] text-[#3D372B] outline-none focus-visible:ring-1 focus-visible:ring-[#3D372B]/40"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-[#3D372B]/[0.14] transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
      <span className="relative z-10">{label}</span>
      <span className="relative z-10 tabular-nums">
        {decimals === 0 ? Math.round(value) : value.toFixed(decimals)}
      </span>
    </div>
  );
}

/**
 * Mind portrait frame with the 4x4 specimen mosaic placeholder (design §9).
 */
function MindPortraitFrame({ mind }: { mind: ShapeMind }) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);

  const isLoaded = loadedSrc === mind.portrait && erroredSrc !== mind.portrait;

  return (
    <div className="relative mx-auto aspect-[5/6] w-full max-w-[200px] overflow-hidden border border-[#3D372B]/15 bg-[#EFE6D0]">
      {/* 4x4 Vintage Butterfly Plate Mosaic Placeholder (hidden once portrait loads) */}
      <div
        aria-hidden="true"
        className={`grid h-full w-full grid-cols-4 grid-rows-4 gap-1 p-2 transition-opacity duration-200 ${
          isLoaded ? "opacity-0" : "opacity-100"
        }`}
      >
        {COLLAGE_SPRITES.map((src, i) => (
          <div key={src} className="flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              className="h-9 w-9 object-contain opacity-65"
              style={{
                transform: `rotate(${((i * 37) % 44) - 22}deg)`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Authentic Portrait — crisp instant opaque display once loaded */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={mind.id}
        src={mind.portrait}
        alt={mind.name}
        onLoad={() => setLoadedSrc(mind.portrait)}
        onError={() => setErroredSrc(mind.portrait)}
        className={`absolute inset-0 h-full w-full object-cover object-[center_20%] ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

interface SimNode {
  mind: ShapeMind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  elevated: boolean;
  phase: number;
  flapSpeed: number;
}

interface EdgePair {
  a: number;
  b: number;
  weight: number;
  branch?: boolean;
}

function projectNode3D(
  x: number,
  y: number,
  z: number,
  spinAngle: number,
  originX: number,
  originY: number,
  zoom: number,
  compact = false,
) {
  const cosA = Math.cos(spinAngle);
  const sinA = Math.sin(spinAngle);
  const rx = x * cosA - z * sinA;
  const rz = x * sinA + z * cosA;
  const persp = 960 / Math.max(260, 960 - rz);
  if (compact) {
    // Re-proportion the tall desktop swarm into a balanced horizontal cloud
    // that floats cleanly inside the mobile canvas with generous margins.
    return {
      px: originX + rx * 1.06 * zoom * persp,
      py: originY + (y + 22) * 0.56 * zoom * persp,
      rz,
      persp,
    };
  }
  return {
    px: originX + rx * zoom * persp,
    py: originY + y * zoom * persp,
    rz,
    persp,
  };
}

type RightDrawerTab = "none" | "profile" | "paper";

export function ShapeOfMindsView() {
  const [dimension, setDimension] = useState<ShapeDimensionId>("thinking");
  const [selectedId, setSelectedId] = useState<string>("alan-turing");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeTrait, setActiveTrait] = useState<string | null>(null);
  const [playing, setPlaying] = useState<boolean>(true);
  const [rightDrawer, setRightDrawer] = useState<RightDrawerTab>("profile");
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  const [paper, setPaper] = useState<PaperTextureSettings>(
    DEFAULT_PAPER_SETTINGS,
  );
  const paperHydratedRef = useRef(false);
  const [copiedPaper, setCopiedPaper] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Hydrate saved paper shader settings, viewport flag, and focused mind from highlights/data.md
  useEffect(() => {
    setPaper(loadSavedPaperSettings());
    paperHydratedRef.current = true;
    const focused = consumeFocusedMindId();
    if (focused && SHAPE_MINDS.some((m) => m.id === focused)) {
      setSelectedId(focused);
    }
    const syncViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    syncViewport();
    if (window.innerWidth < 768) {
      setRightDrawer("none");
    }
    const onFocusMind = (e: Event) => {
      const nextId = (e as CustomEvent<string>).detail;
      if (nextId && SHAPE_MINDS.some((m) => m.id === nextId)) {
        setSelectedId(nextId);
        if (window.innerWidth >= 768) setRightDrawer("profile");
      }
    };
    window.addEventListener("resize", syncViewport);
    window.addEventListener("shuv-shape-focus-mind", onFocusMind);
    return () => {
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("shuv-shape-focus-mind", onFocusMind);
    };
  }, []);

  useEffect(() => {
    if (paperHydratedRef.current) {
      savePaperSettings(paper);
    }
  }, [paper]);

  const minds = SHAPE_MINDS;

  // Refs synced inside RAF loop cleanly
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<SimNode[]>([]);
  const spinRef = useRef<number>(0);
  const spritesRef = useRef<Record<string, HTMLImageElement>>({});
  const stateRef = useRef({
    dimension,
    selectedId,
    hoveredId,
    activeTrait,
    playing,
    zoom,
    pan,
    edges: [] as EdgePair[],
  });

  // Compute trait tallies & richer multi-branch filament edges for current dimension
  const traitCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of minds) {
      for (const t of m.dimensions[dimension].traits) {
        map.set(t, (map.get(t) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .map(([trait, count]) => ({
        trait,
        count,
        color: getTraitColor(trait),
      }))
      .sort((a, b) => b.count - a.count || a.trait.localeCompare(b.trait))
      .slice(0, 12);
  }, [dimension, minds]);

  const edges = useMemo<EdgePair[]>(() => {
    const res: EdgePair[] = [];
    const degree = new Array<number>(minds.length).fill(0);
    for (let i = 0; i < minds.length; i++) {
      const aTraits = new Set(minds[i].dimensions[dimension].traits);
      for (let j = i + 1; j < minds.length; j++) {
        const bTraits = minds[j].dimensions[dimension].traits;
        let overlap = 0;
        for (const t of bTraits) {
          if (aTraits.has(t)) overlap++;
        }
        if (overlap > 0) {
          res.push({ a: i, b: j, weight: overlap });
          degree[i]++;
          degree[j]++;
        }
      }
    }
    // Bridge isolated/low-degree outlier minds back down into shared cluster anchors
    // so tall elevated butterflies trail visible golden branches down into the swarm
    const sortedHubs = degree
      .map((d, idx) => ({ d, idx }))
      .sort((u, v) => v.d - u.d)
      .slice(0, 4)
      .map((x) => x.idx);

    for (let i = 0; i < minds.length; i++) {
      if (degree[i] < 2) {
        const hubA = sortedHubs[i % sortedHubs.length];
        const hubB = sortedHubs[(i + 1) % sortedHubs.length];
        if (hubA !== i) res.push({ a: i, b: hubA, weight: 1, branch: true });
        if (hubB !== i && hubB !== hubA) res.push({ a: i, b: hubB, weight: 1, branch: true });
      }
    }
    return res;
  }, [dimension, minds]);

  const maxTraitCount = Math.max(1, traitCounts[0]?.count ?? 1);

  useEffect(() => {
    stateRef.current = {
      dimension,
      selectedId,
      hoveredId,
      activeTrait,
      playing,
      zoom,
      pan,
      edges,
    };
  }, [
    dimension,
    selectedId,
    hoveredId,
    activeTrait,
    playing,
    zoom,
    pan,
    edges,
  ]);

  // Preload all 16 specimen PNG sprites once
  useEffect(() => {
    COLLAGE_SPRITES.forEach((src) => {
      if (spritesRef.current[src]) return;
      const img = new Image();
      img.src = src;
      spritesRef.current[src] = img;
    });
  }, []);

  // Recompute tall 3D clustered target layout whenever dimension shifts:
  // rare/featured minds rise & separate cleanly above the cluster like Marie Curie / Socrates in ref!
  const computeTargets = useCallback((dim: ShapeDimensionId) => {
    const dimMeta = SHAPE_DIMENSIONS.find((d) => d.id === dim);
    const countMap = new Map<string, number>();
    for (const m of minds) {
      for (const t of m.dimensions[dim].traits) {
        countMap.set(t, (countMap.get(t) ?? 0) + 1);
      }
    }
    const orderedTraits = Array.from(countMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([t]) => t);
    const traitIndex = new Map(orderedTraits.map((t, idx) => [t, idx]));

    // Score each mind's rarity/distinctiveness in this dimension to elevate top outliers upward
    const scores = minds.map((m, idx) => {
      const ts = m.dimensions[dim].traits;
      const sumFreq = ts.reduce((acc, t) => acc + (countMap.get(t) ?? 1), 0);
      const isFeatured = m.id === dimMeta?.featuredMindId;
      return {
        idx,
        isFeatured,
        rarity: (isFeatured ? -100 : 0) + sumFreq / Math.max(1, ts.length),
      };
    });
    const elevatedSet = new Set(
      [...scores]
        .sort((a, b) => a.rarity - b.rarity)
        .slice(0, 4)
        .map((s) => s.idx),
    );

    let elevatedRank = 0;
    return minds.map((mind, i) => {
      const traits = mind.dimensions[dim].traits;
      const isElevated = elevatedSet.has(i);
      const golden = i * 2.3999632;

      if (isElevated) {
        const er = elevatedRank++;
        const arcAng = -0.85 + er * 0.62;
        return {
          tx: Math.sin(arcAng) * 145 + (er === 0 ? -15 : 22),
          ty: -275 + er * 38,
          tz: Math.cos(arcAng + 0.7) * 110,
          elevated: true,
        };
      }

      let ax = 0;
      let ay = 0;
      traits.forEach((t, k) => {
        const ti = traitIndex.get(t) ?? 0;
        const ang = (ti * 2.39996 + k * 0.55) % (Math.PI * 2);
        const rad = ti === 0 ? 96 : 145 + (ti % 5) * 48;
        ax += Math.cos(ang) * rad;
        ay += Math.sin(ang) * rad * 0.92;
      });
      const div = Math.max(1, traits.length);
      const spreadR = 95 + ((i * 43) % 135);
      return {
        tx: ax / div + Math.cos(golden) * spreadR,
        ty: ay / div + Math.sin(golden) * spreadR * 1.15 + 65,
        tz: Math.sin(golden * 1.7 + i * 0.6) * 145,
        elevated: false,
      };
    });
  }, [minds]);

  // Initialize 3D simulation nodes & update cluster targets + edited data smoothly
  useEffect(() => {
    const targets = computeTargets(dimension);
    if (simRef.current.length !== minds.length) {
      simRef.current = minds.map((mind, idx) => ({
        mind,
        x: targets[idx].tx + ((idx % 5) - 2) * 16,
        y: targets[idx].ty + ((idx % 3) - 1) * 14,
        z: targets[idx].tz,
        vx: 0,
        vy: 0,
        vz: 0,
        tx: targets[idx].tx,
        ty: targets[idx].ty,
        tz: targets[idx].tz,
        elevated: targets[idx].elevated,
        phase: idx * 0.85,
        flapSpeed: 1.55 + (idx % 5) * 0.24,
      }));
    } else {
      simRef.current.forEach((node, idx) => {
        node.mind = minds[idx];
        node.tx = targets[idx].tx;
        node.ty = targets[idx].ty;
        node.tz = targets[idx].tz;
        node.elevated = targets[idx].elevated;
      });
    }
  }, [dimension, minds, computeTargets]);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveTrait(null);
    spinRef.current = 0;
    const targets = computeTargets(stateRef.current.dimension);
    simRef.current.forEach((node, idx) => {
      node.tx = targets[idx].tx;
      node.ty = targets[idx].ty;
      node.tz = targets[idx].tz;
      node.elevated = targets[idx].elevated;
      node.vx += (idx % 2 === 0 ? 1 : -1) * 3.4;
      node.vy += (((idx * 3) % 5) - 2) * 1.4;
      node.vz += (idx % 3 === 0 ? 1 : -1) * 2.2;
    });
  }, [computeTargets]);

  // Interactive 3D spinning force + wing-flutter animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let simTime = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const s = stateRef.current;
      const nodes = simRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || window.innerWidth;
      const ch = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        raf = requestAnimationFrame(tick);
        return;
      }

      if (s.playing) {
        simTime += dt;
        // Continuous graceful 3D Y-axis swarm spin
        spinRef.current += dt * 0.16;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const swirlX = Math.sin(simTime * 0.45 + n.phase) * 16;
          const swirlY = Math.cos(simTime * 0.38 + n.phase * 1.3) * 12;
          const swirlZ = Math.sin(simTime * 0.33 + n.phase * 0.9) * 14;
          n.vx += (n.tx + swirlX - n.x) * 0.036;
          n.vy += (n.ty + swirlY - n.y) * 0.036;
          n.vz += (n.tz + swirlZ - n.z) * 0.036;

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dz = n.z - m.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            const minSep = 114;
            if (distSq > 0.1 && distSq < minSep * minSep) {
              const dist = Math.sqrt(distSq);
              const push = ((minSep - dist) / minSep) * 0.58;
              const ux = (dx / dist) * push;
              const uy = (dy / dist) * push;
              const uz = (dz / dist) * push;
              n.vx += ux;
              n.vy += uy;
              n.vz += uz;
              m.vx -= ux;
              m.vy -= uy;
              m.vz -= uz;
            }
          }
          n.vx *= 0.84;
          n.vy *= 0.84;
          n.vz *= 0.84;
          n.x += n.vx;
          n.y += n.vy;
          n.z += n.vz;
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      const isDesktop = cw >= 768;
      const rightReserve =
        isDesktop && rightDrawer !== "none" ? 360 : isDesktop ? 56 : 0;
      const originX = (cw - rightReserve) * (isDesktop ? 0.55 : 0.5) + s.pan.x;
      const originY = ch * 0.5 + s.pan.y;
      const effZoom =
        s.zoom *
        (isDesktop
          ? Math.max(0.68, Math.min(1.12, ch / 820))
          : Math.max(0.38, Math.min(0.56, Math.min(cw / 690, ch / 340))));

      const proj = nodes.map((n) =>
        projectNode3D(n.x, n.y, n.z, spinRef.current, originX, originY, effZoom, !isDesktop),
      );

      const focusId = s.hoveredId ?? (s.activeTrait ? null : s.selectedId);
      const connectedIndices = new Set<number>();
      let focusIdx = -1;
      if (focusId) {
        focusIdx = nodes.findIndex((n) => n.mind.id === focusId);
        if (focusIdx >= 0) {
          connectedIndices.add(focusIdx);
          for (const e of s.edges) {
            if (e.a === focusIdx) connectedIndices.add(e.b);
            if (e.b === focusIdx) connectedIndices.add(e.a);
          }
        }
      }

      // 1. Draw warm gold branching filaments (#C9B46A) across the full tall constellation
      for (const e of s.edges) {
        const pa = proj[e.a];
        const pb = proj[e.b];
        const na = nodes[e.a];
        const nb = nodes[e.b];
        if (!pa || !pb || !na || !nb) continue;

        let alpha = e.branch ? 0.34 : 0.25 + Math.min(0.18, e.weight * 0.06);
        if (s.activeTrait) {
          const ha = na.mind.dimensions[s.dimension].traits.includes(s.activeTrait);
          const hb = nb.mind.dimensions[s.dimension].traits.includes(s.activeTrait);
          alpha = ha && hb ? 0.66 : 0.06;
        } else if (s.hoveredId && focusIdx >= 0) {
          alpha = e.a === focusIdx || e.b === focusIdx ? 0.72 : 0.06;
        }

        const mx = (pa.px + pb.px) * 0.5 + (pa.py - pb.py) * 0.075;
        const my = (pa.py + pb.py) * 0.5 + (pb.px - pa.px) * 0.075;

        ctx.beginPath();
        ctx.moveTo(pa.px, pa.py);
        ctx.quadraticCurveTo(mx, my, pb.px, pb.py);
        ctx.strokeStyle = `rgba(186, 160, 74, ${alpha})`;
        ctx.lineWidth = alpha > 0.5 ? 1.25 : 0.85;
        ctx.stroke();
      }

      // 2. Depth-sort specimens back-to-front so 3D spin overlaps naturally
      const drawOrder = nodes.map((_, i) => i).sort((ia, ib) => {
        if (ia === focusIdx) return 1;
        if (ib === focusIdx) return -1;
        return proj[ia].rz - proj[ib].rz;
      });

      for (const i of drawOrder) {
        const n = nodes[i];
        const p = proj[i];

        let nodeAlpha = 0.78 + Math.max(0, (p.persp - 0.8) * 0.65);
        nodeAlpha = Math.min(1, Math.max(0.6, nodeAlpha));
        if (s.activeTrait) {
          const hasT = n.mind.dimensions[s.dimension].traits.includes(s.activeTrait);
          nodeAlpha = hasT ? 1 : 0.2;
        } else if (s.hoveredId && focusIdx >= 0) {
          nodeAlpha = connectedIndices.has(i) ? 1 : 0.25;
        }

        const isHovered = s.hoveredId === n.mind.id;
        const isSelected = s.selectedId === n.mind.id;
        const elevatedBump = n.elevated ? 1.14 : 1.0;
        const scaleBump = (
          isHovered
            ? 1.25
            : isSelected
              ? isDesktop ? 1.14 : 1.28
              : 1.0
        ) * elevatedBump;
        const spriteSize =
          (isDesktop ? 46 : 36) *
          n.mind.sizeScale *
          (isDesktop ? Math.max(0.75, effZoom * p.persp) : Math.max(0.62, p.persp * 0.85)) *
          scaleBump;

        const flutter = s.playing
          ? 0.8 + 0.2 * Math.sin(simTime * n.flapSpeed * 3.1 + n.phase)
          : 1.0;
        const tilt =
          (n.mind.restAngle * Math.PI) / 180 +
          (s.playing ? Math.sin(simTime * 0.9 + n.phase) * 0.1 : 0);

        const img = spritesRef.current[n.mind.sprite];
        ctx.save();
        ctx.globalAlpha = nodeAlpha;
        ctx.translate(p.px, p.py);
        ctx.rotate(tilt);

        if (img && img.complete && img.naturalWidth > 0) {
          const aspect = img.naturalHeight / img.naturalWidth;
          const drawW = spriteSize * flutter;
          const drawH = spriteSize * aspect;
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, spriteSize * 0.24, 0, Math.PI * 2);
          ctx.fillStyle = n.mind.wingTone;
          ctx.fill();
        }
        ctx.restore();

        // Serif specimen caption:
        // - Desktop: full constellation typography beside butterflies.
        // - Mobile: single calm halo pill for ONLY the active/selected mind so wings & names never collide.
        const showLabel = isDesktop ? true : isHovered || isSelected;
        if (showLabel) {
          if (isDesktop) {
            const labelAlpha =
              isHovered || isSelected || n.elevated
                ? 1
                : Math.max(0.22, nodeAlpha * 0.92);
            ctx.save();
            ctx.globalAlpha = labelAlpha;
            ctx.font = `400 ${
              isHovered || isSelected ? 15.5 : n.elevated ? 14.5 : 13
            }px ${SERIF_STACK}`;
            ctx.fillStyle = INK;
            ctx.textBaseline = "middle";
            const tw = ctx.measureText(n.mind.name).width;
            const labelX = p.px + spriteSize * 0.44 + 5;
            ctx.fillText(n.mind.name, labelX, p.py + 1);
            if (isHovered || isSelected) {
              ctx.beginPath();
              ctx.moveTo(labelX, p.py + 10);
              ctx.lineTo(labelX + tw, p.py + 10);
              ctx.strokeStyle = "rgba(61, 55, 43, 0.48)";
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
            ctx.restore();
          } else {
            ctx.save();
            ctx.font = `400 12px ${SERIF_STACK}`;
            ctx.textBaseline = "middle";
            const tw = ctx.measureText(n.mind.name).width;
            const padX = 9;
            const pillW = tw + padX * 2;
            const pillH = 22;
            const cx = Math.max(pillW / 2 + 8, Math.min(cw - pillW / 2 - 8, p.px));
            const rawCy = p.py + spriteSize * 0.46 + 15;
            const cy = rawCy + pillH / 2 > ch - 8 ? p.py - spriteSize * 0.46 - 15 : rawCy;
            const rx = cx - pillW / 2;
            const ry = cy - pillH / 2;
            const rad = pillH / 2;
            ctx.beginPath();
            ctx.moveTo(rx + rad, ry);
            ctx.arcTo(rx + pillW, ry, rx + pillW, ry + pillH, rad);
            ctx.arcTo(rx + pillW, ry + pillH, rx, ry + pillH, rad);
            ctx.arcTo(rx, ry + pillH, rx, ry, rad);
            ctx.arcTo(rx, ry, rx + pillW, ry, rad);
            ctx.closePath();
            ctx.fillStyle = "rgba(246, 239, 221, 0.94)";
            ctx.fill();
            ctx.strokeStyle = "rgba(61, 55, 43, 0.2)";
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.fillStyle = INK;
            ctx.fillText(n.mind.name, rx + padX, cy + 0.5);
            ctx.restore();
          }
        }
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rightDrawer]);

  // Pointer hit-testing + pan drag on the swarm canvas
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    basePanX: number;
    basePanY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    basePanX: 0,
    basePanY: 0,
  });

  const findMindAt = useCallback((clientX: number, clientY: number): ShapeMind | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const cw = rect.width;
    const ch = rect.height;
    const isDesktop = cw >= 768;
    const rightReserve =
      isDesktop && rightDrawer !== "none" ? 360 : isDesktop ? 56 : 0;
    const originX = (cw - rightReserve) * (isDesktop ? 0.55 : 0.5) + stateRef.current.pan.x;
    const originY = ch * 0.5 + stateRef.current.pan.y;
    const effZoom =
      stateRef.current.zoom *
      (isDesktop
        ? Math.max(0.68, Math.min(1.12, ch / 820))
        : Math.max(0.38, Math.min(0.56, Math.min(cw / 690, ch / 340))));

    let best: ShapeMind | null = null;
    let bestDist = isDesktop ? 44 : 34;
    for (const n of simRef.current) {
      const p = projectNode3D(
        n.x,
        n.y,
        n.z,
        spinRef.current,
        originX,
        originY,
        effZoom,
        !isDesktop,
      );
      const dx = isDesktop ? Math.max(0, Math.abs(x - (p.px + 28)) - 28) : x - p.px;
      const dy = y - p.py;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        best = n.mind;
      }
    }
    return best;
  }, [rightDrawer]);

  const activeMindId = hoveredId ?? selectedId;
  const activeMindIdx = Math.max(
    0,
    minds.findIndex((m) => m.id === activeMindId),
  );
  const activeMind = minds[activeMindIdx] ?? minds[0];
  const stepMind = (delta: -1 | 1) => {
    const nextIdx = (activeMindIdx + delta + minds.length) % minds.length;
    setHoveredId(null);
    setSelectedId(minds[nextIdx].id);
  };
  const dimMeta = useMemo(
    () => SHAPE_DIMENSIONS.find((d) => d.id === dimension) ?? SHAPE_DIMENSIONS[0],
    [dimension],
  );
  const mindEntry = activeMind.dimensions[dimension];

  const handleCopySettings = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(paper, null, 2));
      setCopiedPaper(true);
      window.setTimeout(() => setCopiedPaper(false), 1800);
    } catch {
      /* noop */
    }
  };

  return (
    <div
      className="shape-of-minds-root relative min-h-screen w-full overflow-x-clip bg-[#EFE6D0] text-[#3D372B] md:overflow-hidden md:select-none"
      style={{ fontFamily: SERIF_STACK, fontWeight: 400 }}
    >
      {/* Living WebGL (desktop) / Crisp 2D Canvas (mobile) Paper Texture */}
      <PaperTextureBackground settings={paper} prefer2D={isMobile} />

      {/* Top-Left Editorial Header & Dimensions Selector */}
      <section
        aria-label="Shape of Minds overview"
        className="pointer-events-none relative z-20 px-4 pb-2 pt-4 md:max-w-[440px] md:bg-transparent md:pb-0 md:pl-8 md:pr-4 md:pt-7"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-[1.5rem] font-normal leading-tight tracking-[-0.02em] text-[#3D372B] sm:text-[2.2rem]">
            Shape of Minds
          </h1>
          <span className="shrink-0 font-mono text-[10.5px] tracking-[0.12em] text-[#3D372B]/50 md:hidden">
            {String(activeMindIdx + 1).padStart(2, "0")} / {minds.length}
          </span>
        </div>
        <p className="mt-1 max-w-[330px] text-[12.5px] font-normal leading-[1.45] text-[#3D372B]/72 md:mt-2.5 md:text-[14px] md:text-[#3D372B]">
          Mapping the commonality across pioneering minds of AI, engineering,
          and ancient thought.
        </p>

        {/* Mobile: calm underlined serif Dimensions tabs (matches aged-paper museum feel) */}
        <div
          role="tablist"
          aria-label="Dimensions"
          className="pointer-events-auto -mx-4 mt-2.5 flex gap-4 overflow-x-auto border-b border-[#3D372B]/[0.12] px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
        >
          {SHAPE_DIMENSIONS.map((dim) => {
            const active = dim.id === dimension;
            return (
              <button
                key={dim.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setDimension(dim.id);
                  setSelectedId(dim.featuredMindId);
                  setActiveTrait(null);
                }}
                className={`shrink-0 border-b-[1.5px] pb-2 text-[13px] font-normal transition-colors ${
                  active
                    ? "border-[#3D372B] text-[#3D372B]"
                    : "border-transparent text-[#3D372B]/50 active:text-[#3D372B]"
                }`}
              >
                {dim.label}
              </button>
            );
          })}
        </div>

        {/* Desktop: original inline underlined serif Dimensions row with tooltips */}
        <div className="pointer-events-auto mt-3.5 hidden text-[13.5px] font-normal leading-[1.68] text-[#3D372B] md:block">
          <span className="mr-1.5">Dimensions:</span>
          <span className="inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            {SHAPE_DIMENSIONS.map((dim, idx) => {
              const active = dim.id === dimension;
              return (
                <span
                  key={dim.id}
                  data-tip={dim.description}
                  className={`shape-tip-trigger relative inline-block ${
                    idx === 0 || idx === 6 || idx === 12 ? "shape-tip-start" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDimension(dim.id);
                      setSelectedId(dim.featuredMindId);
                      setActiveTrait(null);
                    }}
                    className={`cursor-pointer bg-transparent p-0 font-normal text-[#3D372B] outline-none transition-all ${
                      active
                        ? "underline decoration-[#3D372B] decoration-[1px] underline-offset-[4px]"
                        : "hover:underline hover:decoration-[#3D372B]/35 hover:decoration-[1px] hover:underline-offset-[4px]"
                    }`}
                  >
                    {dim.label}
                  </button>
                </span>
              );
            })}
          </span>
        </div>
      </section>

      {/* Interactive Swarm Canvas (clean unobstructed stage on mobile, full viewport on desktop) */}
      <div className="relative z-10 h-[34dvh] min-h-[250px] max-h-[300px] w-full overflow-hidden md:static md:h-auto md:min-h-0 md:max-h-none md:overflow-visible">
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            dragRef.current = {
              active: true,
              moved: false,
              startX: e.clientX,
              startY: e.clientY,
              basePanX: pan.x,
              basePanY: pan.y,
            };
          }}
          onPointerMove={(e) => {
            if (dragRef.current.active) {
              const dx = e.clientX - dragRef.current.startX;
              const dy = e.clientY - dragRef.current.startY;
              if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;
              if (dragRef.current.moved) {
                setPan({
                  x: dragRef.current.basePanX + dx,
                  y: dragRef.current.basePanY + dy,
                });
                return;
              }
            }
            const hit = findMindAt(e.clientX, e.clientY);
            setHoveredId(hit?.id ?? null);
            if (canvasRef.current) {
              canvasRef.current.style.cursor = hit
                ? "pointer"
                : dragRef.current.active
                  ? "grabbing"
                  : "grab";
            }
          }}
          onPointerUp={(e) => {
            const wasMoved = dragRef.current.moved;
            dragRef.current.active = false;
            if (!wasMoved) {
              const hit = findMindAt(e.clientX, e.clientY);
              if (hit) {
                setSelectedId(hit.id);
                if (!isMobile) setRightDrawer("profile");
              }
            }
          }}
          onPointerLeave={() => {
            dragRef.current.active = false;
            setHoveredId(null);
          }}
          className="h-full w-full touch-none md:fixed md:inset-0 md:z-10"
        />
      </div>

      {/* Mobile Calm Utility Bar (below the canvas — zero overlap with butterfly wings!) */}
      <div className="relative z-20 flex items-center justify-between gap-2 border-y border-[#3D372B]/[0.12] px-4 py-1.5 text-[#3D372B] md:hidden">
        <span className="truncate text-[11.5px] italic text-[#3D372B]/65">
          {activeTrait
            ? `Filtering: ${activeTrait}`
            : "Tap any butterfly · drag to pan"}
        </span>
        <div className="flex shrink-0 items-center gap-0.5">
          {activeTrait && (
            <button
              type="button"
              onClick={() => setActiveTrait(null)}
              className="mr-1 rounded-full px-2 py-0.5 text-[11px] underline underline-offset-2 opacity-75"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            aria-label={playing ? "Pause swarm motion" : "Play swarm motion"}
            onClick={() => setPlaying((p) => !p)}
            className="grid size-8 place-items-center rounded-full text-[#3D372B]/80 active:bg-[#3D372B]/10"
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                <rect x="6.5" y="5" width="3.5" height="14" rx="0.8" />
                <rect x="14" y="5" width="3.5" height="14" rx="0.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                <path d="M7.5 5.2v13.6L18.5 12z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label="Reset view"
            onClick={resetView}
            className="grid size-8 place-items-center rounded-full text-[#3D372B]/80 active:bg-[#3D372B]/10"
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Customize paper texture"
            aria-pressed={rightDrawer === "paper"}
            onClick={() =>
              setRightDrawer((prev) => (prev === "paper" ? "none" : "paper"))
            }
            className={`grid size-8 place-items-center rounded-full transition-colors ${
              rightDrawer === "paper"
                ? "bg-[#3D372B] text-[#F6EFDD]"
                : "text-[#3D372B]/80 active:bg-[#3D372B]/10"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              <circle cx="9" cy="7" r="1.8" fill="currentColor" />
              <circle cx="15" cy="12" r="1.8" fill="currentColor" />
              <circle cx="11" cy="17" r="1.8" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Content Flow: Open Editorial Mind Profile + Prev/Next Stepper + Shared Traits */}
      <div className="relative z-20 space-y-5 px-4 pb-[max(6.2rem,calc(env(safe-area-inset-bottom)+5.2rem))] pt-4 md:hidden">
        {/* Selected Mind Profile — Open Editorial Layout on Parchment */}
        <article className="space-y-3.5">
          {/* Quiet Prev / Next Mind Stepper for effortless one-thumb browsing */}
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#3D372B]/70">
            <button
              type="button"
              onClick={() => stepMind(-1)}
              aria-label="Previous mind"
              className="inline-flex items-center gap-1 rounded-md py-1 pr-2 active:bg-[#3D372B]/[0.06]"
            >
              <span aria-hidden="true">‹</span>
              <span>Prev</span>
            </button>
            <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#3D372B]/55">
              {dimMeta.label}
            </span>
            <button
              type="button"
              onClick={() => stepMind(1)}
              aria-label="Next mind"
              className="inline-flex items-center gap-1 rounded-md py-1 pl-2 active:bg-[#3D372B]/[0.06]"
            >
              <span>Next</span>
              <span aria-hidden="true">›</span>
            </button>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-[84px] shrink-0">
              <MindPortraitFrame mind={activeMind} />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5 pt-0.5">
              <h2 className="text-[1.32rem] font-normal leading-tight tracking-[-0.015em] text-[#3D372B]">
                {activeMind.name}
              </h2>
              <p className="text-[12.5px] leading-snug text-[#3D372B]/75">
                {activeMind.dates}
              </p>
              <p className="text-[12.5px] leading-snug text-[#3D372B]/70">
                {activeMind.role}
              </p>
            </div>
          </div>

          <p className="text-[14px] leading-[1.64] text-[#3D372B]/95">
            {mindEntry.note}
          </p>

          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 pt-0.5">
            {mindEntry.traits.map((trait) => {
              const color = getTraitColor(trait);
              const matching = activeTrait === trait;
              return (
                <button
                  key={trait}
                  type="button"
                  onClick={() =>
                    setActiveTrait((prev) => (prev === trait ? null : trait))
                  }
                  className={`inline-flex items-center gap-1.5 text-[12.5px] ${
                    matching
                      ? "underline decoration-[#3D372B] underline-offset-4"
                      : "text-[#3D372B]/85"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span>{trait}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#3D372B]/[0.12] pt-3 text-[12px] text-[#3D372B]/80">
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {mindEntry.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#3D372B]/30 underline-offset-4"
                >
                  {src.label}
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openPersonMarkdownDoc(activeMind.id)}
              className="underline decoration-[#3D372B]/45 underline-offset-4"
            >
              {activeMind.id}.md ↗
            </button>
          </div>
        </article>

        {/* Shared Traits Index — tucked calmly beneath the profile */}
        <section
          aria-label="Traits shared across minds"
          className="border-t border-[#3D372B]/[0.12] pt-4"
        >
          <p className="mb-2 text-[12px] text-[#3D372B]/65">
            Traits shared across minds in {dimMeta.label}
          </p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {traitCounts.map((item) => {
              const active = activeTrait === item.trait;
              return (
                <button
                  key={item.trait}
                  type="button"
                  onClick={() =>
                    setActiveTrait((prev) => (prev === item.trait ? null : item.trait))
                  }
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] transition-colors ${
                    active
                      ? "border-[#3D372B] bg-[#3D372B] text-[#F6EFDD]"
                      : "border-[#3D372B]/18 bg-[#F6EFDD]/75 text-[#3D372B]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.trait}</span>
                  <span className="tabular-nums opacity-60">{item.count}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Desktop Bottom-Left Trait Frequency Legend */}
      <aside
        aria-label="Traits shared across minds"
        className="pointer-events-none fixed bottom-5 left-[76px] z-20 hidden max-w-[320px] md:block"
      >
        <div className="pointer-events-auto space-y-1.5">
          <p className="text-[13.5px] font-normal text-[#3D372B]">
            Traits and how many minds share each
          </p>
          <ul className="space-y-1">
            {traitCounts.map((item) => {
              const active = activeTrait === item.trait;
              const barPct = Math.max(8, (item.count / maxTraitCount) * 100);
              return (
                <li key={item.trait}>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTrait((prev) =>
                        prev === item.trait ? null : item.trait,
                      )
                    }
                    className={`flex w-full items-center gap-2.5 text-left text-[12.5px] font-normal text-[#3D372B] transition-opacity ${
                      activeTrait && !active ? "opacity-45 hover:opacity-85" : "opacity-100"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span
                      className={`w-[138px] truncate ${
                        active ? "underline decoration-[#3D372B] underline-offset-2" : ""
                      }`}
                    >
                      {item.trait}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-[2.5px] w-14 overflow-hidden rounded-full bg-[#3D372B]/[0.1]"
                    >
                      <span
                        className="block h-full rounded-full"
                        style={{
                          width: `${barPct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </span>
                    <span className="w-5 text-right text-[11.5px] tabular-nums">
                      {item.count}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Desktop Bottom-Right Canvas Zoom + / - */}
      <div
        className={`fixed bottom-6 z-20 hidden flex-col gap-1 transition-all duration-200 md:flex ${
          rightDrawer === "none" ? "right-16" : "right-[392px]"
        }`}
      >
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(1.85, Number((z + 0.15).toFixed(2))))}
          className="grid size-7 place-items-center text-[17px] font-normal text-[#3D372B] opacity-75 transition-opacity hover:opacity-100"
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
          className="grid size-7 place-items-center text-[17px] font-normal text-[#3D372B] opacity-75 transition-opacity hover:opacity-100"
        >
          −
        </button>
      </div>

      {/* Right-Docked 320px Drawer on Desktop / Portaled Bottom Sheet on Mobile (escapes parent transform!) */}
      {(() => {
        if (rightDrawer === "none" || (isMobile && rightDrawer !== "paper")) return null;
        const drawerNode = (
          <>
            {isMobile && rightDrawer === "paper" && (
              <div
                aria-hidden="true"
                onClick={() => setRightDrawer("none")}
                className="fixed inset-0 z-[64] bg-black/30 md:hidden"
              />
            )}
            <aside
              aria-label={
                rightDrawer === "paper"
                  ? "Paper texture customization"
                  : `${activeMind.name} profile`
              }
              style={{ fontFamily: SERIF_STACK, fontWeight: 400 }}
              className={
                isMobile
                  ? "fixed inset-x-2.5 bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4.35rem))] z-[65] flex max-h-[68dvh] flex-col overflow-y-auto rounded-2xl border border-[#3D372B]/[0.18] bg-[#F5ECDA] px-5 py-5 text-[#3D372B] shadow-2xl"
                  : "fixed bottom-0 right-[52px] top-0 z-30 flex w-[320px] flex-col overflow-y-auto border-l border-[#3D372B]/[0.14] bg-[#F1E3C4]/95 px-5 py-6 text-[#3D372B] backdrop-blur-md"
              }
            >
          {rightDrawer === "profile" ? (
            <div className="space-y-4">
              <div className="flex justify-end md:hidden">
                <button
                  type="button"
                  onClick={() => setRightDrawer("none")}
                  aria-label="Close inspector"
                  className="px-1 text-[16px] text-[#3D372B]"
                >
                  ×
                </button>
              </div>

              <MindPortraitFrame mind={activeMind} />

              <div className="space-y-1 pt-1">
                <h2 className="text-[19px] font-normal leading-tight tracking-[-0.01em] text-[#3D372B]">
                  {activeMind.name}
                </h2>
                <p className="text-[13px] font-normal text-[#3D372B]">
                  {activeMind.dates}, {activeMind.role}
                </p>
              </div>

              <p className="text-[13.5px] font-normal leading-[1.58] text-[#3D372B]">
                {mindEntry.note}
              </p>

              <div className="space-y-2 pt-1">
                <div className="text-[13.5px] font-normal text-[#3D372B]">
                  {dimMeta.label}
                </div>
                <ul className="space-y-1.5">
                  {mindEntry.traits.map((trait) => {
                    const color = getTraitColor(trait);
                    const matching = activeTrait === trait;
                    return (
                      <li key={trait}>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveTrait((prev) =>
                              prev === trait ? null : trait,
                            )
                          }
                          className="flex items-center gap-2.5 text-left text-[13px] font-normal text-[#3D372B]"
                        >
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span
                            className={
                              matching
                                ? "underline decoration-[#3D372B] underline-offset-2"
                                : "hover:underline hover:decoration-[#3D372B]/35 hover:underline-offset-2"
                            }
                          >
                            {trait}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="text-[13.5px] font-normal text-[#3D372B]">
                  Sources
                </div>
                <ul className="space-y-1">
                  {mindEntry.sources.map((src) => (
                    <li key={src.url}>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[13px] font-normal text-[#3D372B] underline-offset-2 hover:underline"
                      >
                        {src.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Direct Dossier (.md) Link */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#3D372B]/[0.14] pt-3 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => openPersonMarkdownDoc(activeMind.id)}
                  className="underline decoration-[#3D372B]/35 underline-offset-4 hover:decoration-[#3D372B]"
                >
                  {activeMind.id}.md ↗
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-between gap-3 md:gap-4">
              <div className="space-y-2.5 md:space-y-3">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-1 h-1 w-9 rounded-full bg-[#3D372B]/20 md:hidden"
                />
                <div className="flex items-center justify-between pb-1">
                  <h2 className="text-[16px] font-normal text-[#3D372B]">
                    Paper texture
                  </h2>
                  <div className="flex items-center gap-3 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setPaper(DEFAULT_PAPER_SETTINGS)}
                      className="underline decoration-[#3D372B] underline-offset-2"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightDrawer("none")}
                      aria-label="Close paper controls"
                      className="text-[17px] leading-none text-[#3D372B]"
                    >
                      ×
                    </button>
                  </div>
                </div>

                {/* Color Pickers */}
                <div className="space-y-2 text-[13px]">
                  <label className="flex items-center justify-between gap-2">
                    <span>Base colour</span>
                    <span className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Base colour picker"
                        value={paper.baseColor}
                        onChange={(e) =>
                          setPaper((p) => ({ ...p, baseColor: e.target.value.toUpperCase() }))
                        }
                        className="h-6 w-7 cursor-pointer rounded border border-[#3D372B]/20 bg-transparent p-0"
                      />
                      <input
                        type="text"
                        aria-label="Base colour hex"
                        value={paper.baseColor}
                        onChange={(e) =>
                          setPaper((p) => ({ ...p, baseColor: e.target.value }))
                        }
                        className="w-[104px] rounded border border-[#3D372B]/15 bg-[#3D372B]/[0.04] px-2 py-1 font-mono text-[12px] uppercase text-[#3D372B] sm:w-[86px] sm:py-0.5"
                      />
                    </span>
                  </label>

                  <label className="flex items-center justify-between gap-2">
                    <span>Fold colour</span>
                    <span className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Fold colour picker"
                        value={paper.foldColor}
                        onChange={(e) =>
                          setPaper((p) => ({ ...p, foldColor: e.target.value.toUpperCase() }))
                        }
                        className="h-6 w-7 cursor-pointer rounded border border-[#3D372B]/20 bg-transparent p-0"
                      />
                      <input
                        type="text"
                        aria-label="Fold colour hex"
                        value={paper.foldColor}
                        onChange={(e) =>
                          setPaper((p) => ({ ...p, foldColor: e.target.value }))
                        }
                        className="w-[104px] rounded border border-[#3D372B]/15 bg-[#3D372B]/[0.04] px-2 py-1 font-mono text-[12px] uppercase text-[#3D372B] sm:w-[86px] sm:py-0.5"
                      />
                    </span>
                  </label>
                </div>

                {/* 12 Tactile Sliders matching Screenshot 1 */}
                <div className="space-y-1.5 pt-1">
                  <PaperSlider
                    label="Contrast"
                    value={paper.contrast}
                    min={0.4}
                    max={2}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, contrast: v }))}
                  />
                  <PaperSlider
                    label="Roughness"
                    value={paper.roughness}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, roughness: v }))}
                  />
                  <PaperSlider
                    label="Fiber"
                    value={paper.fiber}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, fiber: v }))}
                  />
                  <PaperSlider
                    label="Fiber size"
                    value={paper.fiberSize}
                    min={0.05}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, fiberSize: v }))}
                  />
                  <PaperSlider
                    label="Crumples"
                    value={paper.crumples}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, crumples: v }))}
                  />
                  <PaperSlider
                    label="Crumple size"
                    value={paper.crumpleSize}
                    min={0.05}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, crumpleSize: v }))}
                  />
                  <PaperSlider
                    label="Folds"
                    value={paper.folds}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, folds: v }))}
                  />
                  <PaperSlider
                    label="Fade"
                    value={paper.fade}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, fade: v }))}
                  />
                  <PaperSlider
                    label="Drops"
                    value={paper.drops}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, drops: v }))}
                  />
                  <PaperSlider
                    label="Fold count"
                    value={paper.foldCount}
                    min={0}
                    max={12}
                    step={1}
                    decimals={0}
                    onChange={(v) => setPaper((p) => ({ ...p, foldCount: v }))}
                  />
                  <PaperSlider
                    label="Scale"
                    value={paper.scale}
                    min={0.2}
                    max={1.5}
                    step={0.01}
                    onChange={(v) => setPaper((p) => ({ ...p, scale: v }))}
                  />
                  <PaperSlider
                    label="Seed"
                    value={paper.seed}
                    min={1}
                    max={24}
                    step={1}
                    decimals={0}
                    onChange={(v) => setPaper((p) => ({ ...p, seed: v }))}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopySettings}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#3D372B]/15 bg-[#F6EFDD]/75 py-2 text-[13px] font-normal text-[#3D372B] transition-colors hover:bg-[#F6EFDD]"
              >
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                <span>{copiedPaper ? "Copied settings" : "Copy settings"}</span>
              </button>
            </div>
          )}
            </aside>
          </>
        );
        if (isMobile && typeof document !== "undefined") {
          return createPortal(drawerNode, document.body);
        }
        return drawerNode;
      })()}

      {/* Desktop Right-Most 52px Vertical Frosted Edge Control Rail */}
      <aside
        aria-label="Shape of Minds controls"
        className="fixed bottom-0 right-0 top-0 z-40 hidden w-[52px] flex-col items-center gap-4 border-l border-[#3D372B]/[0.14] bg-[#F1E3C4]/95 py-4 text-[#3D372B] backdrop-blur-md md:flex"
      >
        <span className="shape-tip-trigger shape-tip-left" data-tip={playing ? "Pause swarm drift" : "Play swarm drift"}>
          <button
            type="button"
            aria-label={playing ? "Pause swarm motion" : "Play swarm motion"}
            onClick={() => setPlaying((p) => !p)}
            className="grid size-8 place-items-center rounded-md text-[#3D372B] opacity-75 transition-opacity hover:bg-[#3D372B]/[0.06] hover:opacity-100"
          >
            {playing ? (
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <rect x="6.5" y="5" width="3.5" height="14" rx="0.8" />
                <rect x="14" y="5" width="3.5" height="14" rx="0.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d="M7.5 5.2v13.6L18.5 12z" />
              </svg>
            )}
          </button>
        </span>

        <span className="shape-tip-trigger shape-tip-left" data-tip="Reset swarm layout">
          <button
            type="button"
            aria-label="Reset view"
            onClick={resetView}
            className="grid size-8 place-items-center rounded-md text-[#3D372B] opacity-75 transition-opacity hover:bg-[#3D372B]/[0.06] hover:opacity-100"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3v5h5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </span>

        <span className="shape-tip-trigger shape-tip-left" data-tip="Paper texture">
          <button
            type="button"
            aria-label="Customize paper texture"
            aria-pressed={rightDrawer === "paper"}
            onClick={() =>
              setRightDrawer((prev) => (prev === "paper" ? "none" : "paper"))
            }
            className={`grid size-8 place-items-center rounded-md text-[#3D372B] transition-all ${
              rightDrawer === "paper"
                ? "bg-[#3D372B]/[0.1] opacity-100"
                : "opacity-75 hover:bg-[#3D372B]/[0.06] hover:opacity-100"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              <circle cx="9" cy="7" r="1.8" fill="#EFE6D0" />
              <circle cx="15" cy="12" r="1.8" fill="#EFE6D0" />
              <circle cx="11" cy="17" r="1.8" fill="#EFE6D0" />
            </svg>
          </button>
        </span>

        <span className="shape-tip-trigger shape-tip-left" data-tip="Mind profile & sources">
          <button
            type="button"
            aria-label="Toggle mind profile panel"
            aria-pressed={rightDrawer === "profile"}
            onClick={() =>
              setRightDrawer((prev) => (prev === "profile" ? "none" : "profile"))
            }
            className={`grid size-8 place-items-center rounded-md text-[#3D372B] transition-all ${
              rightDrawer === "profile"
                ? "bg-[#3D372B]/[0.1] opacity-100"
                : "opacity-75 hover:bg-[#3D372B]/[0.06] hover:opacity-100"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <circle cx="9" cy="9.5" r="1.3" />
              <path d="M20 15.5l-4.5-4.5L7 19" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </span>
      </aside>
    </div>
  );
}
