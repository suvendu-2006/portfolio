"use client";

import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
  twinkle: number;
  gravity: number;
  drag: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
  exploded: boolean;
}

const SESSION_KEY = "shuv_nye_celebration_seen_v1";
const PALETTE = [
  "#F4D58D", // champagne gold
  "#FFF4D6", // warm ivory
  "#E9B872", // antique amber
  "#E6A992", // muted rose gold
  "#7AD3C1", // site mint accent
];

function getNewYearWindow(): { active: boolean; isEve: boolean; year: number } {
  if (typeof window === "undefined") {
    return { active: false, isEve: false, year: 2027 };
  }
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  const preview = new URLSearchParams(window.location.search).get("newyear") === "1";

  if (month === 11 && day === 31) {
    return { active: true, isEve: true, year: now.getFullYear() + 1 };
  }
  if (month === 0 && day === 1) {
    return { active: true, isEve: false, year: now.getFullYear() };
  }
  if (preview) {
    return { active: true, isEve: month === 11, year: month === 11 ? now.getFullYear() + 1 : now.getFullYear() };
  }
  return { active: false, isEve: false, year: now.getFullYear() };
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
      // Let the preloader fade settle so the first bloom is crisp and unobstructed.
      window.setTimeout(resolve, 650);
    };
    const mo = new MutationObserver(() => {
      if (root.dataset.intro === "done" || root.dataset.intro !== "pending") {
        done();
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
    const timer = window.setTimeout(done, 12_000);
  });
}

/**
 * Quiet, editorial New Year's Eve / New Year's Day celebration.
 * Automatically activates on Dec 31 & Jan 1 (or with ?newyear=1),
 * plays once per session after the intro settles, and unmounts cleanly.
 */
export function NewYearCelebration() {
  const [phase, setPhase] = useState<"idle" | "playing" | "exiting" | "done">("idle");
  const [meta, setMeta] = useState<{ isEve: boolean; year: number }>({
    isEve: true,
    year: 2027,
  });
  const [isLight, setIsLight] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exitTimerRef = useRef<number | null>(null);
  const doneTimerRef = useRef<number | null>(null);

  const dismiss = () => {
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    setPhase((p) => (p === "done" ? p : "exiting"));
    if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current);
    doneTimerRef.current = window.setTimeout(() => setPhase("done"), 620);
  };

  useEffect(() => {
    const win = getNewYearWindow();
    if (!win.active) {
      setPhase("done");
      return;
    }

    const preview = new URLSearchParams(window.location.search).get("newyear") === "1";
    if (!preview) {
      try {
        if (window.sessionStorage.getItem(`${SESSION_KEY}:${win.year}`)) {
          setPhase("done");
          return;
        }
      } catch {
        /* ignore */
      }
    }

    setMeta({ isEve: win.isEve, year: win.year });
    const syncTheme = () => {
      const root = document.documentElement;
      const studioLight =
        root.dataset.studioMode === "studio" && root.dataset.studioColDark !== "true";
      setIsLight(root.dataset.theme === "light" || studioLight);
    };
    syncTheme();

    let cancelled = false;
    void waitForIntro().then(() => {
      if (cancelled) return;
      syncTheme();
      setPhase("playing");
      if (!preview) {
        try {
          window.sessionStorage.setItem(`${SESSION_KEY}:${win.year}`, "1");
        } catch {
          /* ignore */
        }
      }
      exitTimerRef.current = window.setTimeout(() => {
        if (cancelled) return;
        setPhase("exiting");
        doneTimerRef.current = window.setTimeout(() => {
          if (!cancelled) setPhase("done");
        }, 720);
      }, 6800);
    });

    return () => {
      cancelled = true;
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "playing" && phase !== "exiting") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth || 1280;
    let h = window.innerHeight || 800;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, window.innerWidth || 1280);
      h = Math.max(1, window.innerHeight || 800);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = w < 768;
    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const spawnBloom = (bx: number, by: number, baseColor: string, count: number) => {
      // Inner soft shimmer + outer graceful willow spokes
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const ring = i % 3 === 0 ? 0.58 : 1;
        const speed = (isMobile ? 65 : 95) * ring * (0.72 + Math.random() * 0.52);
        const color =
          Math.random() < 0.25
            ? PALETTE[Math.floor(Math.random() * PALETTE.length)]
            : baseColor;
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.8 + Math.random() * 1.15,
          size: 1.3 + Math.random() * 1.5,
          color,
          alpha: 0.92,
          twinkle: Math.random() * Math.PI * 2,
          gravity: 34 + Math.random() * 14,
          drag: 0.972,
        });
      }
      // Delicate champagne dust ring
      const dustCount = isMobile ? 12 : 20;
      for (let i = 0; i < dustCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 18 + Math.random() * 40;
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 8,
          life: 0,
          maxLife: 2.2 + Math.random() * 1.2,
          size: 0.9 + Math.random() * 0.9,
          color: "#FFF6DE",
          alpha: 0.65,
          twinkle: Math.random() * Math.PI * 2,
          gravity: 16,
          drag: 0.985,
        });
      }
    };

    const launchTimes = [
      { at: 120, xFrac: 0.24, yFrac: 0.28, color: PALETTE[0] },
      { at: 580, xFrac: 0.74, yFrac: 0.24, color: PALETTE[4] },
      { at: 1280, xFrac: 0.5, yFrac: 0.19, color: PALETTE[1] },
      { at: 2150, xFrac: 0.34, yFrac: 0.27, color: PALETTE[3] },
      { at: 2750, xFrac: 0.68, yFrac: 0.29, color: PALETTE[2] },
    ];
    const launched = new Set<number>();

    const start = performance.now();
    let last = start;
    let raf = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      const elapsed = now - start;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000));
      last = now;

      launchTimes.forEach((lt, idx) => {
        if (!launched.has(idx) && elapsed >= lt.at) {
          launched.add(idx);
          const tx = w * (lt.xFrac + (Math.random() - 0.5) * 0.06);
          const ty = h * (lt.yFrac + (Math.random() - 0.5) * 0.04);
          rockets.push({
            x: tx + (Math.random() - 0.5) * 40,
            y: h * 0.92,
            vx: (tx - (tx + (Math.random() - 0.5) * 16)) * 0.8,
            vy: -Math.max(420, (h * 0.92 - ty) * 1.48),
            targetY: ty,
            color: lt.color,
            trail: [],
            exploded: false,
          });
        }
      });

      ctx.clearRect(0, 0, w, h);

      // Draw gentle rising golden trails
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy *= 0.985;

        if (r.trail.length > 1) {
          ctx.save();
          ctx.strokeStyle = isLight ? "rgba(182, 132, 48, 0.55)" : "rgba(244, 213, 141, 0.65)";
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.stroke();
          ctx.restore();
        }

        if (r.y <= r.targetY || r.vy > -60) {
          spawnBloom(r.x, r.y, r.color, isMobile ? 34 : 52);
          rockets.splice(i, 1);
        }
      }

      // Draw blooming sparks with subtle shimmer & warm depth
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const fade = Math.pow(1 - progress, 1.55);
        const shimmer = 0.78 + 0.22 * Math.sin(p.twinkle + elapsed * 0.015);
        const alpha = p.alpha * fade * shimmer * (isLight ? 0.88 : 0.96);

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = isLight && p.color === "#FFF4D6" ? "#C5933A" : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();

        if (!isLight && p.size > 1.5 && progress < 0.55) {
          ctx.globalAlpha = alpha * 0.24;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (rockets.length > 0 || particles.length > 0 || launched.size < launchTimes.length) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [phase, isLight]);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-[75] overflow-hidden transition-opacity duration-700 ease-out ${
        phase === "exiting" ? "opacity-0" : "opacity-100"
      }`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />

      {/* Quiet editorial greeting plaque — non-blocking, dismissible */}
      <div className="pointer-events-none absolute inset-x-0 top-[max(1.25rem,env(safe-area-inset-top))] flex justify-center px-4 sm:top-7">
        <div
          className={`pointer-events-auto flex items-center gap-3.5 rounded-full border px-4 py-2 shadow-xl backdrop-blur-xl transition-transform duration-500 ease-out sm:px-5 sm:py-2.5 ${
            isLight
              ? "border-[#3D372B]/[0.16] bg-[#FAF6ED]/90 text-[#2A251D]"
              : "border-[#F4D58D]/25 bg-[#111318]/85 text-[#FAF5E9]"
          }`}
        >
          <span
            aria-hidden="true"
            className="text-[13px] leading-none text-[#D8A84E]"
          >
            ✦
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-mono text-[9.5px] uppercase tracking-[0.2em] opacity-65">
              {meta.isEve ? `${meta.year - 1} → ${meta.year}` : `${meta.year}`}
            </span>
            <span className="font-journal text-[15px] font-medium tracking-[-0.01em] sm:text-[16px]">
              {meta.isEve ? "Happy New Year’s Eve" : "Happy New Year"}
            </span>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss New Year greeting"
            className="ml-1 grid size-6 place-items-center rounded-full text-[15px] opacity-50 transition-opacity hover:opacity-100"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
