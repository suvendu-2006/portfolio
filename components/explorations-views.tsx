"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  BACKDROP_FRAG_SRC,
  BACKDROP_VERT_SRC,
  shaderToInt,
} from "@/components/scene-backdrop";
import { CURATED_MUSEUM_PAINTINGS, type CuratedArtwork } from "@/data/curated-paintings";
import { phelpsQuotes } from "@/data/content";
import {
  STUDIO_SHADERS,
  STUDIO_TYPEFACES,
  getStudioSettings,
  subscribeStudio,
  type StudioShaderId,
  type StudioTypefaceId,
  updateStudioSettings,
} from "@/lib/scene-studio";
import { STUDIO_SCENES } from "@/lib/studio-scenes";

/* ============================================================================
   1. SHADER & PAPER LAB — Real WebGL2 optical shader engine (reuses Studio GLSL)
   ============================================================================ */

interface LabUniforms {
  src: string;
  shader: StudioShaderId;
  intensity: number;
  scale: number;
  speed: number;
  blur: number;
  darken: number;
  grayscale: number;
  vignette: number;
  framing: number;
}

function WebGLShaderPreviewCanvas({
  uniforms,
  canvasRef,
}: {
  uniforms: LabUniforms;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}) {
  const [fallbackMode, setFallbackMode] = useState(false);
  const uniformsRef = useRef(uniforms);
  const scheduleDrawRef = useRef<(() => void) | null>(null);
  uniformsRef.current = uniforms;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      setFallbackMode(true);
      return;
    }

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, BACKDROP_VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, BACKDROP_FRAG_SRC);
    if (!vs || !fs) {
      setFallbackMode(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setFallbackMode(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFallbackMode(true);
      return;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([18, 20, 24, 255]),
    );

    const loc = {
      uTex: gl.getUniformLocation(prog, "uTex"),
      uViewport: gl.getUniformLocation(prog, "uViewport"),
      uTexSize: gl.getUniformLocation(prog, "uTexSize"),
      uFraming: gl.getUniformLocation(prog, "uFraming"),
      uBlur: gl.getUniformLocation(prog, "uBlur"),
      uDarken: gl.getUniformLocation(prog, "uDarken"),
      uGrayscale: gl.getUniformLocation(prog, "uGrayscale"),
      uVignette: gl.getUniformLocation(prog, "uVignette"),
      uShader: gl.getUniformLocation(prog, "uShader"),
      uIntensity: gl.getUniformLocation(prog, "uIntensity"),
      uScale: gl.getUniformLocation(prog, "uScale"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uIsLight: gl.getUniformLocation(prog, "uIsLight"),
    };

    let texW = 1600;
    let texH = 1000;
    let activeSrc = "";
    let disposed = false;
    let imgToken = 0;
    let raf = 0;
    let lastTs = performance.now();
    let simTime = 0;

    const resize = () => {
      const maxDpr = window.innerWidth < 1024 ? 1.25 : 1.5;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const draw = (ts: number) => {
      raf = 0;
      if (disposed || document.hidden) return;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      const u = uniformsRef.current;

      if (u.src !== activeSrc) {
        activeSrc = u.src;
        loadImage(activeSrc);
      }

      resize();
      if (u.shader === "water" && u.speed > 0) {
        simTime += dt * (0.25 + (u.speed / 100) * 1.4);
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(loc.uTex, 0);
      gl.uniform2f(loc.uViewport, canvas.width, canvas.height);
      gl.uniform2f(loc.uTexSize, texW, texH);
      gl.uniform1f(loc.uFraming, u.framing / 100);
      gl.uniform1f(loc.uBlur, u.blur);
      gl.uniform1f(loc.uDarken, u.darken / 100);
      gl.uniform1f(loc.uGrayscale, u.grayscale / 100);
      gl.uniform1f(loc.uVignette, u.vignette / 100);
      gl.uniform1i(loc.uShader, shaderToInt(u.shader));
      gl.uniform1f(loc.uIntensity, u.intensity / 100);
      gl.uniform1f(loc.uScale, u.scale / 100);
      gl.uniform1f(loc.uTime, simTime);
      gl.uniform1f(
        loc.uIsLight,
        document.documentElement.dataset.theme === "light" ? 1 : 0,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (u.shader === "water" && u.speed > 0 && !document.hidden) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    const scheduleDraw = () => {
      if (disposed || document.hidden) return;
      if (!raf) {
        lastTs = performance.now();
        raf = window.requestAnimationFrame(draw);
      }
    };
    scheduleDrawRef.current = scheduleDraw;

    const loadImage = (url: string) => {
      const token = ++imgToken;
      const img = new Image();
      if (!url.startsWith("data:") && !url.startsWith("blob:")) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => {
        if (disposed || token !== imgToken) return;
        texW = Math.max(1, img.naturalWidth || 1600);
        texH = Math.max(1, img.naturalHeight || 1000);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        scheduleDraw();
      };
      img.src = url;
    };

    const onVisibility = () => {
      if (document.hidden && raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      } else if (!document.hidden) {
        scheduleDraw();
      }
    };

    const ro = new ResizeObserver(scheduleDraw);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    scheduleDraw();

    return () => {
      disposed = true;
      scheduleDrawRef.current = null;
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      if (raf) window.cancelAnimationFrame(raf);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [canvasRef]);

  // Trigger an on-demand WebGL frame whenever any uniform changes
  useEffect(() => {
    scheduleDrawRef.current?.();
  }, [
    uniforms.src,
    uniforms.shader,
    uniforms.intensity,
    uniforms.scale,
    uniforms.speed,
    uniforms.blur,
    uniforms.darken,
    uniforms.grayscale,
    uniforms.vignette,
    uniforms.framing,
  ]);

  if (fallbackMode) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={uniforms.src}
        alt="Shader preview fallback"
        className="size-full object-cover"
        style={{
          filter: `blur(${uniforms.blur}px) grayscale(${uniforms.grayscale}%) brightness(${(1 - uniforms.darken / 100).toFixed(2)})`,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="block size-full"
      aria-label="Live WebGL2 shader preview"
    />
  );
}

export function ShaderPaperLabView() {
  const [sceneId, setSceneId] = useState(STUDIO_SCENES[0].id);
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [shader, setShader] = useState<StudioShaderId>("fluted");
  const [intensity, setIntensity] = useState(68);
  const [scale, setScale] = useState(48);
  const [speed, setSpeed] = useState(65);
  const [blur, setBlur] = useState(0);
  const [darken, setDarken] = useState(6);
  const [grayscale, setGrayscale] = useState(0);
  const [vignette, setVignette] = useState(18);
  const [framing, setFraming] = useState(50);
  const [applied, setApplied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const scene =
    STUDIO_SCENES.find((s) => s.id === sceneId) ?? STUDIO_SCENES[0];
  const activeSrc = customUrl ?? scene.thumb;

  useEffect(() => {
    return () => {
      if (customUrl?.startsWith("blob:")) URL.revokeObjectURL(customUrl);
    };
  }, [customUrl]);

  const handleUpload = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (customUrl?.startsWith("blob:")) URL.revokeObjectURL(customUrl);
    setCustomUrl(URL.createObjectURL(file));
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `shader-${scene.id}-${shader}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      /* ignore tainted canvas */
    }
  };

  const applyToStudio = () => {
    updateStudioSettings({
      mode: "studio",
      scene: scene.id,
      shader,
      shaderIntensity: intensity,
      shaderScale: scale,
      shaderSpeed: speed,
      blur,
      darken,
      grayscale,
      vignette,
      framing,
    });
    setApplied(true);
    window.setTimeout(() => setApplied(false), 1800);
  };

  const resetAll = () => {
    setShader("clean");
    setIntensity(60);
    setScale(50);
    setSpeed(65);
    setBlur(0);
    setDarken(0);
    setGrayscale(0);
    setVignette(10);
    setFraming(50);
  };

  return (
    <div className="space-y-6">
      {/* Live WebGL2 Preview Stage */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-current/15 bg-black/25 shadow-sm">
        <WebGLShaderPreviewCanvas
          canvasRef={canvasRef}
          uniforms={{
            src: activeSrc,
            shader,
            intensity,
            scale,
            speed,
            blur,
            darken,
            grayscale,
            vignette,
            framing,
          }}
        />
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-end gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <label className="cursor-pointer rounded-full border border-white/25 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/95 backdrop-blur-md transition-colors hover:bg-black/80">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleUpload(e.target.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadSnapshot}
              className="rounded-full border border-white/25 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/95 backdrop-blur-md transition-colors hover:bg-black/80"
            >
              Export PNG
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full border border-white/25 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/95 backdrop-blur-md transition-colors hover:bg-black/80"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={applyToStudio}
              className="rounded-full border border-white/40 bg-white/95 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-black shadow transition-opacity hover:opacity-90"
            >
              {applied ? "Applied ✓" : "Apply to Studio"}
            </button>
          </div>
        </div>
      </div>

      {/* Painting Swatch Selector */}
      <div className="space-y-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] opacity-55">
          Surface Painting
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {STUDIO_SCENES.map((s) => {
            const active = !customUrl && s.id === scene.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setCustomUrl(null);
                  setSceneId(s.id);
                }}
                className={`group overflow-hidden rounded-xl border text-left transition-all ${
                  active
                    ? "border-current/70 ring-1 ring-current/40"
                    : "border-current/15 opacity-75 hover:opacity-100"
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-black/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.thumb}
                    alt={s.label}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="truncate px-2 py-1 text-[10.5px] font-medium">
                  {s.label}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shader Mode Pills */}
      <div className="space-y-2">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] opacity-55">
          Optical Filter (Real-Time GLSL)
        </p>
        <div className="flex flex-wrap gap-2">
          {STUDIO_SHADERS.map((mode) => {
            const active = shader === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setShader(mode.id)}
                className={`rounded-xl border px-3.5 py-2 text-left transition-colors ${
                  active
                    ? "border-current/55 bg-current/[0.12] font-semibold"
                    : "border-current/15 bg-current/[0.02] opacity-75 hover:opacity-100"
                }`}
              >
                <span className="block text-[12.5px] leading-tight">
                  {mode.label}
                </span>
                <span className="block text-[10.5px] opacity-60">
                  {mode.caption}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grading Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-current/[0.12] bg-current/[0.025] p-4 sm:grid-cols-2 sm:p-5">
        {(
          [
            ["Intensity", intensity, setIntensity, 0, 100, "%"],
            ["Texture Scale", scale, setScale, 0, 100, "%"],
            ["Ripple Speed", speed, setSpeed, 0, 100, "%"],
            ["Vertical Framing", framing, setFraming, 0, 100, "%"],
            ["Blur", blur, setBlur, 0, 20, "px"],
            ["Darken", darken, setDarken, 0, 80, "%"],
            ["Grayscale", grayscale, setGrayscale, 0, 100, "%"],
            ["Vignette", vignette, setVignette, 0, 80, "%"],
          ] as const
        ).map(([label, val, setter, min, max, unit]) => (
          <label key={label} className="block space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em]">
              <span className="opacity-70">{label}</span>
              <span className="opacity-90">
                {val}
                {unit}
              </span>
            </div>
            <input
              type="range"
              min={min}
              max={max}
              value={val}
              onChange={(e) => setter(Number(e.target.value))}
              className="w-full accent-current"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   2. AGENT BUILDERS — My real AI coding skills, plugins & MCP toolkit
   ============================================================================ */

type AgentToolCategory = "All" | "Skills" | "Engineering" | "MCP & Research" | "Deploy & Design";

interface AgentToolItem {
  id: string;
  name: string;
  category: Exclude<AgentToolCategory, "All">;
  tag: string;
  tagline: string;
  howIUseIt: string;
  commands: ReadonlyArray<string>;
}

const AGENT_TOOLKIT: ReadonlyArray<AgentToolItem> = [
  {
    id: "poteto",
    name: "Poteto (pstack)",
    category: "Skills",
    tag: "Core Workflow",
    tagline: "High-rigor engineering mode, architectural interrogation, and first-principles checklists.",
    howIUseIt:
      "My go-to when a task needs real thinking before touching code — attacking weak premises, mapping blast radius before editing, and enforcing root-cause fixes instead of patches.",
    commands: ["poteto-mode", "architect", "blast-radius", "interrogate", "bro", "figure-it-out", "no-comments"],
  },
  {
    id: "ponytail",
    name: "Ponytail",
    category: "Skills",
    tag: "Minimalism",
    tagline: "Lazy senior dev mode — the smallest change that fully solves the problem, zero bloat.",
    howIUseIt:
      "Stops over-engineering and unnecessary abstractions cold. I use it for code reviews, whole-repo audits, and tracking intentional shortcuts as a debt ledger.",
    commands: ["ponytail", "ponytail-review", "ponytail-audit", "ponytail-debt", "ponytail-gain"],
  },
  {
    id: "superpowers",
    name: "Superpowers",
    category: "Skills",
    tag: "Discipline",
    tagline: "Structured skill discovery and workflow routing so the right playbook activates before coding.",
    howIUseIt:
      "Ensures planning, debugging, and verification habits load up front instead of guessing or jumping straight into edits.",
    commands: ["using-superpowers"],
  },
  {
    id: "agent-skills",
    name: "Agent Skills",
    category: "Engineering",
    tag: "Playbooks",
    tagline: "Production playbooks for UI craft, API contracts, debugging, performance, and shipping.",
    howIUseIt:
      "Guides frontend accessibility, systematic root-cause debugging, incremental vertical slices, and Core Web Vitals measurement.",
    commands: [
      "frontend-ui-engineering",
      "api-and-interface-design",
      "debugging-and-error-recovery",
      "performance-optimization",
      "code-review-and-quality",
      "shipping-and-launch",
    ],
  },
  {
    id: "modern-web",
    name: "Modern Web Guidance",
    category: "Engineering",
    tag: "Web Standards",
    tagline: "Up-to-date browser APIs, layout primitives, CSS, and performance guidance.",
    howIUseIt:
      "Keeps web builds clean and current without reaching for bloated polyfills or outdated React patterns.",
    commands: ["modern-web-guidance", "react-best-practices"],
  },
  {
    id: "dak",
    name: "Data Agent Kit (DAK)",
    category: "Engineering",
    tag: "Data & ML",
    tagline: "Data engineering playbooks for BigQuery, dbt, Dataform, Spark, and Dataflow pipelines.",
    howIUseIt:
      "Helpful when designing schema mappings, automated cleaning steps, or reproducible ML/data notebooks.",
    commands: ["data-autocleaning", "dbt-bigquery", "dataform-bigquery", "gcp-data-pipelines"],
  },
  {
    id: "firecrawl",
    name: "Firecrawl MCP",
    category: "MCP & Research",
    tag: "Web Research",
    tagline: "Live search, clean page scraping, crawling, and deep cited research for agents.",
    howIUseIt:
      "Lets agents read real docs, papers, and live web pages cleanly instead of guessing stale library APIs.",
    commands: ["firecrawl_search", "firecrawl_scrape", "firecrawl-deep-research"],
  },
  {
    id: "chrome-devtools",
    name: "Chrome DevTools MCP",
    category: "MCP & Research",
    tag: "Debugging",
    tagline: "Real-browser inspection for DOM, network, accessibility, console logs, and memory leaks.",
    howIUseIt:
      "Pairs with UI builds to verify rendered layouts, LCP bottlenecks, cookies, and runtime errors directly.",
    commands: ["chrome-devtools", "a11y-debugging", "cookie-debugging", "memory-leak-debugging"],
  },
  {
    id: "workspace-mcps",
    name: "Notion · Obsidian · GDrive",
    category: "MCP & Research",
    tag: "Knowledge",
    tagline: "Connected memory across notes, canvases, specs, and Drive files.",
    howIUseIt:
      "Turns scattered notes into structured specs, markdown canvases, and searchable project wikis.",
    commands: ["notion-spec-to-implementation", "obsidian-markdown", "json-canvas", "gdrive"],
  },
  {
    id: "vercel-plugin",
    name: "Vercel Plugin",
    category: "Deploy & Design",
    tag: "Platform",
    tagline: "AI SDK, Functions, Sandboxes, Queues, CDN caching, Firewall, and CI/CD guidance.",
    howIUseIt:
      "Powers deployment checks, environment management, caching diagnostics, and agent architecture on Vercel.",
    commands: ["ai-sdk", "build-agents", "vercel-sandbox", "cdn-caching", "deployments-cicd"],
  },
  {
    id: "figma-mcp",
    name: "Figma MCP",
    category: "Deploy & Design",
    tag: "Design",
    tagline: "Design context extraction, Code Connect, motion translation, shaders, and diagrams.",
    howIUseIt:
      "Bridges visual exploration and real frontend code — turning frames and motion specs into production components.",
    commands: ["get_design_context", "figma-shaders", "figma-implement-motion", "figma-code-connect"],
  },
];

const AGENT_CATEGORIES: ReadonlyArray<AgentToolCategory> = [
  "All",
  "Skills",
  "Engineering",
  "MCP & Research",
  "Deploy & Design",
];

export function AgentBuildersView() {
  const [category, setCategory] = useState<AgentToolCategory>("All");
  const [query, setQuery] = useState("");
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const visibleTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENT_TOOLKIT.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.commands.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const copyCommand = (cmd: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    setCopiedCmd(cmd);
    window.setTimeout(() => setCopiedCmd((cur) => (cur === cmd ? null : cur)), 1400);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Workflow Loop Strip — Quiet Hairline Editorial Grid */}
      <div className="grid grid-cols-1 gap-6 border-b border-current/[0.12] pb-7 sm:grid-cols-3 sm:gap-8">
        {[
          { step: "01", title: "Superpowers", note: "Pick the right skill & workflow first." },
          { step: "02", title: "Poteto (pstack)", note: "Attack premises, design, fix root causes." },
          { step: "03", title: "Ponytail", note: "Ship the smallest clean solution, zero bloat." },
        ].map((item) => (
          <div key={item.step} className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-40">
              Step {item.step}
            </p>
            <p className="font-serif text-[1.2em] font-normal tracking-tight">
              {item.title}
            </p>
            <p className="text-[13px] leading-relaxed opacity-65">{item.note}</p>
          </div>
        ))}
      </div>

      {/* Filters (Underline Tabs) + Minimal Bottom-Border Search */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/[0.1]">
        <div className="flex flex-wrap gap-5" role="group" aria-label="Filter toolkit">
          {AGENT_CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`-mb-px border-b pb-2.5 font-mono text-[11px] uppercase tracking-[0.13em] transition-all ${
                  active
                    ? "border-current font-semibold opacity-100"
                    : "border-transparent opacity-50 hover:opacity-85"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills or tools…"
          aria-label="Search agent builder tools"
          className="mb-2 w-full border-b border-current/20 bg-transparent px-0.5 py-1 text-[13px] placeholder:opacity-40 focus:border-current/60 focus:outline-none sm:w-52"
        />
      </div>

      {/* Toolkit Grid — Open Editorial Cards */}
      {visibleTools.length === 0 ? (
        <p className="py-14 text-center font-serif text-[1.05em] italic opacity-55">
          No matching skills or tools for &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-10 gap-y-9 md:grid-cols-2">
          {visibleTools.map((tool) => (
            <article
              key={tool.id}
              className="flex flex-col justify-between gap-4 border-t border-current/[0.12] pt-5"
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-serif text-[1.3em] font-normal tracking-tight">
                    {tool.name}
                  </h2>
                  <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] opacity-45">
                    {tool.tag}
                  </span>
                </div>
                <p className="text-[14px] leading-[1.62] opacity-85">
                  {tool.tagline}
                </p>
                <p className="text-[13px] leading-[1.65] opacity-60">
                  {tool.howIUseIt}
                </p>
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1.5 pt-1">
                {tool.commands.map((cmd) => {
                  const isCopied = copiedCmd === cmd;
                  return (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => copyCommand(cmd)}
                      title={`Copy "${cmd}"`}
                      className={`border-b pb-0.5 font-mono text-[11px] transition-colors ${
                        isCopied
                          ? "border-emerald-500 text-emerald-600"
                          : "border-current/20 opacity-65 hover:border-current hover:opacity-100"
                      }`}
                    >
                      {isCopied ? "Copied ✓" : cmd}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. DESKTOP WALLPAPERS — Curated pack with device mockup preview & download
   ============================================================================ */

export function DesktopWallpapersView() {
  const [crop, setCrop] = useState<"desktop" | "phone">("desktop");
  const [group, setGroup] = useState<string>("All");
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const featuredIds = useMemo(
    () => new Set(STUDIO_SCENES.map((s) => s.id)),
    [],
  );

  const groups = useMemo(() => {
    const names = Array.from(
      new Set(CURATED_MUSEUM_PAINTINGS.map((a) => a.source_group)),
    );
    return ["All", "Studio Classics", ...names];
  }, []);

  const wallpapers = useMemo<ReadonlyArray<CuratedArtwork>>(() => {
    if (group === "Studio Classics") {
      return CURATED_MUSEUM_PAINTINGS.filter((a) =>
        featuredIds.has(a.id as (typeof STUDIO_SCENES)[number]["id"]),
      );
    }
    if (group === "All") return CURATED_MUSEUM_PAINTINGS;
    return CURATED_MUSEUM_PAINTINGS.filter((a) => a.source_group === group);
  }, [group, featuredIds]);

  const activePreview =
    previewIdx !== null ? wallpapers[previewIdx] ?? null : null;

  const goPrev = useCallback(() => {
    setPreviewIdx((i) =>
      i === null ? null : (i - 1 + wallpapers.length) % wallpapers.length,
    );
  }, [wallpapers.length]);

  const goNext = useCallback(() => {
    setPreviewIdx((i) =>
      i === null ? null : (i + 1) % wallpapers.length,
    );
  }, [wallpapers.length]);

  useEffect(() => {
    if (previewIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewIdx(null);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewIdx, goPrev, goNext]);

  const downloadArtwork = async (art: CuratedArtwork) => {
    try {
      const res = await fetch(art.full);
      const blob = await res.blob();
      const obj = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = obj;
      a.download = `${art.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(obj);
    } catch {
      window.open(art.full, "_blank", "noopener,noreferrer");
    }
  };

  const applyWallpaper = (art: CuratedArtwork) => {
    if (!featuredIds.has(art.id as (typeof STUDIO_SCENES)[number]["id"])) return;
    updateStudioSettings({
      mode: "studio",
      scene: art.id as (typeof STUDIO_SCENES)[number]["id"],
    });
    setAppliedId(art.id);
    window.setTimeout(() => setAppliedId(null), 1800);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Collection Underline Tabs + Crop Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/[0.1]">
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          {groups.map((g) => {
            const active = group === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGroup(g);
                  setPreviewIdx(null);
                }}
                className={`-mb-px border-b pb-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-all ${
                  active
                    ? "border-current font-semibold opacity-100"
                    : "border-transparent opacity-50 hover:opacity-85"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        <div className="mb-2 flex items-center gap-4 font-mono text-[10.5px] uppercase tracking-[0.12em]">
          <span className="hidden opacity-40 sm:inline">
            {wallpapers.length} plates
          </span>
          {(["desktop", "phone"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setCrop(mode)}
              className={`border-b pb-0.5 transition-all ${
                crop === mode
                  ? "border-current font-semibold opacity-100"
                  : "border-transparent opacity-45 hover:opacity-85"
              }`}
            >
              {mode === "desktop" ? "16:9" : "9:19"}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid gap-x-5 gap-y-8 ${
          crop === "desktop"
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
        }`}
      >
        {wallpapers.map((art, index) => {
          const canApply = featuredIds.has(
            art.id as (typeof STUDIO_SCENES)[number]["id"],
          );
          return (
            <figure key={art.id} className="group space-y-2.5">
              <button
                type="button"
                onClick={() => setPreviewIdx(index)}
                aria-label={`Preview ${art.title} as ${crop} wallpaper`}
                className={`block w-full cursor-zoom-in overflow-hidden rounded-lg bg-black/10 ${
                  crop === "desktop" ? "aspect-[16/9]" : "aspect-[9/16]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${art.thumb}?v=hd`}
                  alt={`${art.title} by ${art.artist}`}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </button>

              <figcaption className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-[14.5px] leading-snug">
                    {art.title}
                  </p>
                  <p className="truncate text-[12px] opacity-55">
                    {art.artist} · {art.year}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5 pt-0.5 font-mono text-[10px] uppercase tracking-[0.1em]">
                  <button
                    type="button"
                    onClick={() => downloadArtwork(art)}
                    className="border-b border-current/25 pb-0.5 opacity-60 transition-all hover:border-current hover:opacity-100"
                  >
                    Save
                  </button>
                  {canApply && (
                    <button
                      type="button"
                      onClick={() => applyWallpaper(art)}
                      className="border-b border-current/25 pb-0.5 opacity-60 transition-all hover:border-current hover:opacity-100"
                    >
                      {appliedId === art.id ? "Applied ✓" : "Use"}
                    </button>
                  )}
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Device Frame Crop Preview Lightbox */}
      {activePreview &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activePreview.title} wallpaper preview`}
            onClick={() => setPreviewIdx(null)}
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#09090b]/95 px-6 py-8 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setPreviewIdx(null)}
              aria-label="Close wallpaper preview"
              className="fixed right-4 top-4 grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-lg text-white hover:bg-white/20"
            >
              ×
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous wallpaper"
              className="fixed left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/70 hover:bg-white/10 hover:text-white"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next wallpaper"
              className="fixed right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-2xl text-white/70 hover:bg-white/10 hover:text-white"
            >
              ›
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-4"
            >
              {crop === "desktop" ? (
                <div className="relative aspect-[16/10] w-[min(86vw,920px)] overflow-hidden rounded-xl border border-white/20 shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePreview.full}
                    alt={activePreview.title}
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-x-0 top-0 flex h-6 items-center justify-between bg-black/35 px-3 text-[10px] text-white/90 backdrop-blur-md">
                    <span className="font-semibold">Finder · File · Edit</span>
                    <span className="font-mono">Wed 2:45 PM</span>
                  </div>
                </div>
              ) : (
                <div className="relative aspect-[9/19.5] h-[min(74vh,640px)] overflow-hidden rounded-[36px] border-[6px] border-white/25 shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activePreview.full}
                    alt={activePreview.title}
                    className="size-full object-cover"
                  />
                  <div className="absolute inset-x-0 top-10 text-center text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                    <p className="text-[11px] font-medium opacity-90">
                      Wednesday, Dec 30
                    </p>
                    <p className="text-[48px] font-semibold leading-none tracking-tight">
                      14:45
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 text-white">
                <span className="text-[13.5px]">
                  <strong>{activePreview.title}</strong> · {activePreview.artist}
                </span>
                <button
                  type="button"
                  onClick={() => downloadArtwork(activePreview)}
                  className="rounded-full border border-white/25 bg-white/15 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] hover:bg-white/25"
                >
                  Download Full-Res
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/* ============================================================================
   4. QUOTES — Calm editorial wall with filter, spotlight shuffle & copy
   ============================================================================ */

type QuoteTag = "All" | "Mindset" | "Building" | "Craft";

interface QuoteEntry {
  text: string;
  author: string;
  tag: Exclude<QuoteTag, "All">;
  note?: string;
}

const COLLECTED_QUOTES: ReadonlyArray<QuoteEntry> = [
  ...phelpsQuotes.map((text) => ({
    text,
    author: "Michael Phelps",
    tag: "Mindset" as const,
    note: "From footer dust quotes",
  })),
  {
    text: "Live in the future, then build what’s missing.",
    author: "Paul Graham",
    tag: "Building",
    note: "How to Get Startup Ideas",
  },
  {
    text: "Simplicity is prerequisite for reliability.",
    author: "Edsger W. Dijkstra",
    tag: "Craft",
  },
  {
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    tag: "Building",
  },
  {
    text: "What I cannot create, I do not understand.",
    author: "Richard Feynman",
    tag: "Mindset",
  },
  {
    text: "Good taste is the ability to recognize what matters before everyone else argues about it.",
    author: "Margin note",
    tag: "Craft",
  },
  {
    text: "Write to discover what you think — publishing is just sharing the artifact.",
    author: "Margin note",
    tag: "Craft",
  },
  {
    text: "Comprehension before invocation.",
    author: "Personal rule",
    tag: "Mindset",
  },
];

export function QuotesWallView() {
  const [tag, setTag] = useState<QuoteTag>("All");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const visible = useMemo(
    () =>
      tag === "All"
        ? COLLECTED_QUOTES
        : COLLECTED_QUOTES.filter((q) => q.tag === tag),
    [tag],
  );

  const copyQuote = (q: QuoteEntry, idx: number) => {
    const formatted = `"${q.text}" — ${q.author}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1400);
  };

  const shuffle = () => {
    if (visible.length <= 1) return;
    setSpotlightIdx((prev) => (prev + 1 + Math.floor(Math.random() * (visible.length - 1))) % visible.length);
  };

  const spotlight = visible[spotlightIdx % visible.length] ?? visible[0];

  return (
    <div className="mx-auto w-full max-w-[740px] space-y-12 pb-16">
      {/* Spotlight Quote — Editorial Left-Rule Pull Quote */}
      {spotlight && (
        <figure className="space-y-4 border-l-2 border-current/35 pl-6 sm:pl-8">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-45">
              Spotlight · {spotlight.tag}
            </span>
            <button
              type="button"
              onClick={shuffle}
              className="border-b border-current/25 pb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] opacity-60 transition-opacity hover:opacity-100"
            >
              Shuffle ↻
            </button>
          </div>
          <blockquote className="font-serif text-[clamp(1.35rem,2.6vw,1.9rem)] font-normal leading-[1.48] tracking-tight opacity-95">
            &ldquo;{spotlight.text}&rdquo;
          </blockquote>
          <figcaption className="text-[13px] opacity-55">
            — {spotlight.author}
          </figcaption>
        </figure>
      )}

      {/* Quiet Underline Filter Bar */}
      <div className="flex flex-wrap gap-6 border-b border-current/[0.1]">
        {(["All", "Mindset", "Building", "Craft"] as const).map((t) => {
          const active = tag === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTag(t);
                setSpotlightIdx(0);
              }}
              className={`-mb-px border-b pb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all ${
                active
                  ? "border-current font-semibold opacity-100"
                  : "border-transparent opacity-45 hover:opacity-85"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Editorial Quote Ledger */}
      <div className="divide-y divide-current/[0.08]">
        {visible.map((q, idx) => (
          <blockquote key={idx} className="group space-y-2 py-7 first:pt-0">
            <p className="font-serif text-[1.18em] leading-[1.68] opacity-90">
              &ldquo;{q.text}&rdquo;
            </p>
            <footer className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] opacity-50">
              <span className="flex flex-wrap items-center gap-2">
                <span>— {q.author}</span>
                {q.note && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="italic">{q.note}</span>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => copyQuote(q, idx)}
                className="font-mono text-[10px] uppercase tracking-[0.12em] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                {copiedIdx === idx ? "Copied ✓" : "Copy"}
              </button>
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   5. TYPEFACE SPECIMEN — Left font index / Right live ancient & modern sheet
   ============================================================================ */

type PassageId = "classical" | "essay" | "pangram" | "custom";

const SPECIMEN_PASSAGES: Record<Exclude<PassageId, "custom">, { label: string; heading: string; text: string; citation: string }> = {
  classical: {
    label: "Classical",
    heading: "On Craft & Permanence",
    text: "In the quiet hour before dawn, when ink still waits inside the well and parchment keeps its linen warmth, every letter becomes an act of architecture. Great type does not clamor for attention across the room; it carries centuries of memory inside a single serif, guiding the eye without friction from thought to thought until language itself feels carved in stillness.",
    citation: "Specimen Folio I · Roman & Monastic Study",
  },
  essay: {
    label: "Essay",
    heading: "Comprehension Before Invocation",
    text: "Born of Bhubaneswar’s sunshine — I keep returning to tools built with patience and clarity. Whether sketching an optical shader, training a small model, or choosing a typeface for an evening journal, the measure of craft is how effortless it feels to the person sitting across the glass. Good proportions forgive haste; honest writing outlives every passing trend.",
    citation: "Specimen Folio II · Studio Journal Notes",
  },
  pangram: {
    label: "Pangram",
    heading: "Complete Alphabet Study",
    text: "Sphinx of black quartz, judge my vow. The quick brown fox jumps over the lazy dog while vexed wizards quickly pack five dozen liquor jugs. In 1499, Aldus Manutius printed timeless pages across Venice — numbering each folio from 0123456789 with calm balance, crisp numerals, and enduring rhythm.",
    citation: "Specimen Folio III · Full Latin Character Set",
  },
};

export function TypefaceSpecimenView() {
  const [appliedId, setAppliedId] = useState<StudioTypefaceId>(
    () => getStudioSettings().typeface,
  );
  const [previewId, setPreviewId] = useState<StudioTypefaceId>(
    () => getStudioSettings().typeface,
  );
  const [filter, setFilter] = useState<"all" | "ancient" | "editorial">("all");
  const [passageId, setPassageId] = useState<PassageId>("classical");
  const [customText, setCustomText] = useState(
    "Type your own paragraph here to study spacing, rhythm, and contrast across ancient and modern letterforms.",
  );
  const [sizePx, setSizePx] = useState(22);
  const [leading, setLeading] = useState(1.7);
  const [tracking, setTracking] = useState(0);
  const [italic, setItalic] = useState(false);
  const [caps, setCaps] = useState(false);

  useEffect(() => {
    setAppliedId(getStudioSettings().typeface);
    return subscribeStudio((s) => setAppliedId(s.typeface));
  }, []);

  const selected = useMemo(
    () =>
      STUDIO_TYPEFACES.find((tf) => tf.id === previewId) ?? STUDIO_TYPEFACES[0],
    [previewId],
  );

  const ancientFonts = useMemo(
    () => STUDIO_TYPEFACES.filter((tf) => tf.category === "ancient"),
    [],
  );
  const editorialFonts = useMemo(
    () => STUDIO_TYPEFACES.filter((tf) => tf.category === "editorial"),
    [],
  );

  const isApplied = appliedId === selected.id;
  const activePassage =
    passageId === "custom" ? null : SPECIMEN_PASSAGES[passageId];
  const paragraphText = activePassage ? activePassage.text : customText;
  const firstChar = paragraphText.trim().charAt(0);
  const restText = paragraphText.trim().slice(1);
  const showDropCap = passageId !== "custom" && !caps && firstChar.length > 0;

  const renderFontRow = (tf: (typeof STUDIO_TYPEFACES)[number]) => {
    const active = previewId === tf.id;
    const inUse = appliedId === tf.id;
    return (
      <button
        key={tf.id}
        type="button"
        onClick={() => setPreviewId(tf.id)}
        className={`group flex w-full items-baseline justify-between gap-3 border-l-2 py-2.5 pl-3.5 pr-2 text-left transition-all ${
          active
            ? "border-current bg-current/[0.045] opacity-100"
            : "border-transparent opacity-60 hover:border-current/25 hover:opacity-100"
        }`}
      >
        <span
          className="truncate text-[16px] leading-tight"
          style={{ fontFamily: tf.family }}
        >
          {tf.label}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] opacity-55">
          {inUse && (
            <span
              className="inline-block size-1.5 rounded-full bg-current"
              title="Applied to Journal"
            />
          )}
          <span>{tf.tag ?? tf.era ?? ""}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-10 pb-16 lg:flex-row lg:items-start lg:gap-14">
      {/* LEFT COLUMN — Curated Font Index (Ancient & Editorial) */}
      <aside
        aria-label="Font catalog"
        className="w-full shrink-0 space-y-6 lg:sticky lg:top-8 lg:max-h-[calc(100vh-4rem)] lg:w-[318px] lg:overflow-y-auto lg:pr-2"
      >
        <div className="flex gap-5 border-b border-current/[0.12]">
          {(
            [
              { id: "all", label: `All (${STUDIO_TYPEFACES.length})` },
              { id: "ancient", label: `Ancient (${ancientFonts.length})` },
              { id: "editorial", label: `Modern (${editorialFonts.length})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`-mb-px border-b pb-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-all ${
                  active
                    ? "border-current font-semibold opacity-100"
                    : "border-transparent opacity-45 hover:opacity-85"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(filter === "all" || filter === "ancient") && (
          <div className="space-y-1">
            <p className="mb-2 pl-3.5 font-mono text-[9.5px] uppercase tracking-[0.2em] opacity-40">
              Ancient &amp; Classical
            </p>
            {ancientFonts.map(renderFontRow)}
          </div>
        )}

        {(filter === "all" || filter === "editorial") && (
          <div className="space-y-1">
            <p className="mb-2 pl-3.5 font-mono text-[9.5px] uppercase tracking-[0.2em] opacity-40">
              Editorial &amp; Modern
            </p>
            {editorialFonts.map(renderFontRow)}
          </div>
        )}
      </aside>

      {/* RIGHT COLUMN — Open Type Foundry Specimen & Live Paragraph */}
      <section
        aria-label={`${selected.label} specimen`}
        className="min-w-0 flex-1 space-y-10"
      >
        {/* Specimen Masthead */}
        <div className="space-y-4 border-b border-current/[0.12] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] opacity-50">
              {selected.category === "ancient" ? "Ancient Foundry" : "Editorial Foundry"}
              {selected.era ? ` · ${selected.era}` : ""}
              {selected.origin ? ` · ${selected.origin}` : ""}
            </p>

            <button
              type="button"
              onClick={() => updateStudioSettings({ typeface: selected.id })}
              className={`border-b pb-0.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all ${
                isApplied
                  ? "border-current font-semibold opacity-100"
                  : "border-current/35 opacity-75 hover:border-current hover:opacity-100"
              }`}
            >
              {isApplied ? "Active in Journal ✓" : "Apply to Journal →"}
            </button>
          </div>

          <h2
            className="text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[1.04] tracking-tight transition-all"
            style={{
              fontFamily: selected.family,
              fontStyle: italic ? "italic" : "normal",
              textTransform: caps ? "uppercase" : "none",
            }}
          >
            {selected.label}
          </h2>

          {selected.note && (
            <p className="max-w-2xl text-[14.5px] leading-relaxed opacity-65">
              {selected.note}
            </p>
          )}
        </div>

        {/* Passage Selector + Minimal Typographic Sliders */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="flex flex-wrap gap-5 border-b border-current/[0.1]">
            {(
              [
                { id: "classical", label: "Classical" },
                { id: "essay", label: "Essay" },
                { id: "pangram", label: "Pangram" },
                { id: "custom", label: "Custom" },
              ] as const
            ).map((p) => {
              const active = passageId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPassageId(p.id)}
                  className={`-mb-px border-b pb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-all ${
                    active
                      ? "border-current font-semibold opacity-100"
                      : "border-transparent opacity-45 hover:opacity-85"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-1 font-mono text-[10px] uppercase tracking-[0.12em] opacity-65">
            <label className="flex items-center gap-2">
              <span>{sizePx}px</span>
              <input
                type="range"
                min={16}
                max={42}
                value={sizePx}
                onChange={(e) => setSizePx(Number(e.target.value))}
                className="w-20 accent-current"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Lead {leading.toFixed(1)}</span>
              <input
                type="range"
                min={1.2}
                max={2.2}
                step={0.1}
                value={leading}
                onChange={(e) => setLeading(Number(e.target.value))}
                className="w-16 accent-current"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Track {tracking.toFixed(2)}</span>
              <input
                type="range"
                min={-0.04}
                max={0.14}
                step={0.01}
                value={tracking}
                onChange={(e) => setTracking(Number(e.target.value))}
                className="w-16 accent-current"
              />
            </label>
            <button
              type="button"
              onClick={() => setItalic((v) => !v)}
              className={`border-b pb-0.5 italic transition-opacity ${
                italic ? "border-current font-semibold opacity-100" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              I
            </button>
            <button
              type="button"
              onClick={() => setCaps((v) => !v)}
              className={`border-b pb-0.5 transition-opacity ${
                caps ? "border-current font-semibold opacity-100" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              TT
            </button>
          </div>
        </div>

        {/* Live Editorial Paragraph Reading Stage */}
        <div className="space-y-5">
          {activePassage && (
            <h3
              className="text-[1.45em] font-normal tracking-tight opacity-75"
              style={{
                fontFamily: selected.family,
                fontStyle: italic ? "italic" : "normal",
                textTransform: caps ? "uppercase" : "none",
              }}
            >
              {activePassage.heading}
            </h3>
          )}

          {passageId === "custom" ? (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={5}
              aria-label="Custom specimen paragraph"
              className="w-full resize-y border-b border-current/20 bg-transparent py-2 focus:border-current/55 focus:outline-none"
              style={{
                fontFamily: selected.family,
                fontSize: `${sizePx}px`,
                lineHeight: leading,
                letterSpacing: `${tracking}em`,
                fontStyle: italic ? "italic" : "normal",
                textTransform: caps ? "uppercase" : "none",
              }}
            />
          ) : (
            <p
              className="max-w-[66ch] transition-all"
              style={{
                fontFamily: selected.family,
                fontSize: `${sizePx}px`,
                lineHeight: leading,
                letterSpacing: `${tracking}em`,
                fontStyle: italic ? "italic" : "normal",
                textTransform: caps ? "uppercase" : "none",
              }}
            >
              {showDropCap ? (
                <>
                  <span
                    className="float-left mr-3 mt-1 leading-[0.82] opacity-95"
                    style={{ fontSize: `${Math.round(sizePx * 3.1)}px` }}
                  >
                    {firstChar}
                  </span>
                  {restText}
                </>
              ) : (
                paragraphText
              )}
            </p>
          )}

          {activePassage && (
            <p className="clear-both pt-2 font-mono text-[10px] uppercase tracking-[0.18em] opacity-40">
              {activePassage.citation}
            </p>
          )}
        </div>

        {/* Character & Glyph Specimen Strip */}
        <div
          className="space-y-3 border-t border-current/[0.12] pt-8"
          style={{
            fontFamily: selected.family,
            fontStyle: italic ? "italic" : "normal",
          }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-40">
            Character Set
          </p>
          <p className="break-words text-[clamp(1.25rem,2.3vw,1.7rem)] leading-[1.45] tracking-[0.06em] opacity-90">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
          </p>
          <p className="break-words text-[clamp(1.2rem,2.1vw,1.6rem)] leading-[1.45] tracking-[0.04em] opacity-80">
            abcdefghijklmnopqrstuvwxyz
          </p>
          <p className="break-words text-[clamp(1.1rem,1.9vw,1.45rem)] leading-[1.45] tracking-[0.08em] opacity-65">
            0123456789 &amp; § ¶ † ‡ · « » — “ ” ‘ ’
          </p>
        </div>

        {/* Minimal Type Scale Ladder */}
        <div className="divide-y divide-current/[0.08] border-t border-current/[0.12]">
          {[
            { px: 40, label: "Display", line: "Forma sequitur spiritum." },
            { px: 26, label: "Heading", line: "Letters carved to outlast the season." },
            { px: 18, label: "Body", line: "Clear measure and generous leading let long paragraphs breathe." },
            { px: 13, label: "Marginalia", line: "Folio XII · Bhubaneswar Studio Archive · Anno MMXXVI" },
          ].map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="w-28 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] opacity-40">
                {row.label} · {row.px}px
              </span>
              <span
                className="min-w-0 flex-1 leading-tight opacity-90"
                style={{
                  fontFamily: selected.family,
                  fontSize: `${row.px}px`,
                  fontStyle: italic ? "italic" : "normal",
                  textTransform: caps ? "uppercase" : "none",
                }}
              >
                {row.line}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
