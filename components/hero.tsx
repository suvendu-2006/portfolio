"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { LetterMatrix } from "@/components/letter-matrix";

const at = (d: string) => ({ "--d": d }) as CSSProperties;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // auto-plays seamlessly across all browsers (including Safari & iOS)
  // without any native play/pause buttons, media bars, or overlays
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.removeAttribute("controls");

    const playVideo = () => {
      v.muted = true;
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    };

    // If intro preloader is pending, wait until curtain lifts to avoid occluded block
    if (document.documentElement.dataset.intro === "pending") {
      const observer = new MutationObserver(() => {
        if (document.documentElement.dataset.intro === "done") {
          observer.disconnect();
          playVideo();
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-intro"],
      });
      setTimeout(playVideo, 1200);
    } else {
      playVideo();
    }

    // resume only when the hero is actually on screen — otherwise this
    // fights the scroll-pause below (a pause/play war = stutter)
    const onScreen = () => {
      const r = v.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && v.paused && onScreen()) {
        playVideo();
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    const onPause = () => {
      if (document.visibilityState === "visible" && v.paused && onScreen()) {
        playVideo();
      }
    };
    v.addEventListener("pause", onPause);

    // On first user touch/click/scroll (fires at most once), start playback smoothly
    const onFirstTouch = () => {
      if (v.paused) playVideo();
    };
    window.addEventListener("pointerdown", onFirstTouch, { once: true, passive: true });
    window.addEventListener("touchstart", onFirstTouch, { once: true, passive: true });
    window.addEventListener("scroll", onFirstTouch, { once: true, passive: true });

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      v.removeEventListener("pause", onPause);
      window.removeEventListener("pointerdown", onFirstTouch);
      window.removeEventListener("touchstart", onFirstTouch);
      window.removeEventListener("scroll", onFirstTouch);
    };
  }, []);

  // smoothness + never-stuck: the video pauses the instant the hero
  // scrolls away (freeing the GPU so the rest of the page stays buttery)
  // and resumes when it returns; a watchdog un-freezes a stalled frame
  // whatever the cause (browser throttle, decoder hiccup, memory pressure)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const kick = () => {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (document.visibilityState === "visible") kick();
        } else if (!v.paused) {
          v.pause();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(v);

    let lastTime = -1;
    let stuck = 0;
    const watchdog = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const r = v.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) return; // off-screen — IO owns it
      if (v.readyState < 2) return; // still buffering — give it room
      if (v.paused || v.ended) {
        // intentionally paused (scroll-away / reduced state) — never force-play
        stuck = 0;
        lastTime = v.currentTime;
        return;
      }
      if (Math.abs(v.currentTime - lastTime) < 0.01) {
        stuck += 1;
        if (stuck >= 2) {
          stuck = 0;
          v.currentTime = 0.001;
          kick();
        }
      } else {
        stuck = 0;
      }
      lastTime = v.currentTime;
    }, 2500);

    const onEnded = () => {
      v.currentTime = 0;
      kick();
    };
    v.addEventListener("ended", onEnded);

    return () => {
      io.disconnect();
      v.removeEventListener("ended", onEnded);
      window.clearInterval(watchdog);
    };
  }, []);

  return (
    <section
      className="relative flex min-h-svh flex-col overflow-hidden"
      aria-label="Introduction"
    >
      <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden">
        {/* real aurora footage + falling comets — the hero sky */}
        <div className="sky" aria-hidden="true">
          <video
            ref={videoRef}
            className="sky__video pointer-events-none select-none"
            muted
            loop
            playsInline
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
            src="/videos/aurora.mp4"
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
