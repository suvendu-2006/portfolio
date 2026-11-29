"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { LetterMatrix } from "@/components/letter-matrix";

const at = (d: string) => ({ "--d": d }) as CSSProperties;

export function Hero() {
  // the whole hero sinks and fades as you scroll away — cinematic exit
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const vh = window.innerHeight;
        if (y <= vh && heroRef.current) {
          const p = y / vh;
          heroRef.current.style.transform = `translate3d(0, ${y * 0.35}px, 0)`;
          heroRef.current.style.opacity = String(1 - p * 0.9);
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // render the aurora video onto a canvas — completely eliminates all native
  // browser media overlays, play/pause controls, and extension buttons
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const v = document.createElement("video");
    v.src = "/videos/aurora.mp4";
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.preload = "auto";

    let animId = 0;
    let isRunning = true;

    const render = () => {
      if (!isRunning) return;
      if (v.readyState >= 2 && !v.paused && !v.ended) {
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
      }
      animId = requestAnimationFrame(render);
    };

    const kick = () => {
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    v.addEventListener("canplay", kick);

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        kick();
      } else {
        v.pause();
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    const onUserInteract = () => {
      if (v.paused) kick();
    };
    window.addEventListener("pointerdown", onUserInteract, { once: true, passive: true });
    window.addEventListener("scroll", onUserInteract, { once: true, passive: true });

    kick();
    animId = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pointerdown", onUserInteract);
      window.removeEventListener("scroll", onUserInteract);
      v.pause();
      v.src = "";
      v.load();
    };
  }, []);

  return (
    <section
      className="relative flex min-h-svh flex-col overflow-hidden"
      aria-label="Introduction"
    >
      <div ref={heroRef} className="relative flex min-h-svh flex-1 flex-col overflow-hidden">
        {/* real aurora footage painted on canvas + falling comets — the hero sky */}
        <div className="sky" aria-hidden="true">
          <canvas
            ref={canvasRef}
            className="sky__video pointer-events-none select-none"
            width={1280}
            height={720}
          />
          <div className="sky__veil" />
          <div className="comets">
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>

        <div className="hero-in absolute inset-0" style={at("0.05s")}>
          <LetterMatrix rows={4} cols={7} words={{ 1: "SUVENDU" }} />
        </div>

        {/* role side labels — previous position: vertically centered, floating */}
        <p
          aria-hidden="true"
          className="hero-track absolute left-16 top-1/2 hidden -translate-y-1/2 text-sm text-muted sm:block sm:left-24 sm:text-base lg:left-28"
          style={at("0.65s")}
        >
          Machine
        </p>
        <p
          aria-hidden="true"
          className="hero-track absolute right-16 top-1/2 hidden -translate-y-1/2 text-sm text-muted sm:block sm:right-24 sm:text-base lg:right-28"
          style={at("0.65s")}
        >
          Learning
        </p>

        {/* vertical ribbon — pulled in from the edge so it's fully visible */}
        <div
          className="hero-slide absolute right-3 top-[34%] z-10 sm:right-5"
          style={at("0.9s")}
        >
          <a
            href="#contact"
            className="rotate-180 rounded-sm bg-accent px-2.5 py-4 text-[10px] font-medium uppercase tracking-[0.22em] text-bg [writing-mode:vertical-rl] transition-transform duration-300 hover:scale-[1.04]"
          >
            Open to work
          </a>
        </div>

        {/* inset hairline frame, Aki-style */}
        <div
          aria-hidden="true"
          className="hero-frame pointer-events-none absolute inset-2 border border-line/70 sm:inset-3"
          style={at("0.2s")}
        />

        {/* corner details, Aki-style */}
        <div
          className="hero-in absolute bottom-6 left-5 text-[13px] leading-relaxed sm:bottom-10 sm:left-8 lg:left-11 lg:bottom-12 lg:text-base"
          style={at("0.45s")}
        >
          <p className="text-muted">Specialized in</p>
          <p className="text-ink">
            <span className="text-accent">※</span> AI &amp; ML
          </p>
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            20.29° N · 85.82° E
            <span className="blink-cursor" aria-hidden="true" />
          </p>
        </div>
        <div
          className="hero-in absolute bottom-6 right-5 text-right text-[13px] leading-relaxed sm:bottom-10 sm:right-8 lg:right-11 lg:bottom-12 lg:text-base"
          style={at("0.55s")}
        >
          <p className="text-muted">Curious at heart</p>
          <p className="text-ink">Love for</p>
          <p className="text-ink">
            <span className="text-accent">※</span> AI &amp; Code
          </p>
          <p className="text-ink">&amp; Cricket</p>
        </div>
      </div>
    </section>
  );
}
