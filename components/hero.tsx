"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { LetterMatrix } from "@/components/letter-matrix";

const at = (d: string) => ({ "--d": d }) as CSSProperties;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-plays seamlessly across all modern browsers (including Safari, iOS, Chrome, Brave)
  // without any native play/pause buttons, media bars, or initial freeze
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    // Enforce HTML attributes and DOM properties for seamless cross-browser autoplay
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    v.removeAttribute("controls");

    const playVideo = () => {
      if (!v) return;
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      if (v.paused) {
        const p = v.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      }
    };

    const isHeroOnScreen = () => {
      const r = v.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    // 1. Kick off playback immediately and on media load milestones
    playVideo();
    v.addEventListener("canplay", playVideo);
    v.addEventListener("loadeddata", playVideo);
    v.addEventListener("loadedmetadata", playVideo);

    // 2. Preloader synchronization:
    // If the intro curtain is currently pending (covering the screen),
    // WebKit/Safari occludes the video and can pause playback.
    // Listen for the intro curtain lifting (data-intro="done") to play immediately!
    let introObserver: MutationObserver | null = null;
    const checkIntro = () => {
      if (document.documentElement.dataset.intro === "done") {
        playVideo();
        if (introObserver) {
          introObserver.disconnect();
          introObserver = null;
        }
      }
    };

    if (document.documentElement.dataset.intro === "pending") {
      introObserver = new MutationObserver(checkIntro);
      introObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-intro"],
      });
      // Safety fallbacks in case preloader finishes without mutation event
      setTimeout(playVideo, 1000);
      setTimeout(playVideo, 1800);
    } else {
      playVideo();
    }

    // 3. Document visibility & Window focus
    const onVisibility = () => {
      if (document.visibilityState === "visible" && isHeroOnScreen()) {
        playVideo();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);

    // 4. Auto-resume if unexpectedly paused while on screen and intro finished
    const onPause = () => {
      if (
        document.visibilityState === "visible" &&
        document.documentElement.dataset.intro !== "pending" &&
        isHeroOnScreen()
      ) {
        playVideo();
      }
    };
    v.addEventListener("pause", onPause);

    // 5. User interaction fallback (covers pointer down, move, scroll, keydown, touch)
    const onUserInteraction = () => {
      if (v.paused && isHeroOnScreen()) {
        playVideo();
      }
    };
    window.addEventListener("pointerdown", onUserInteraction, { passive: true });
    window.addEventListener("pointermove", onUserInteraction, { once: true, passive: true });
    window.addEventListener("touchstart", onUserInteraction, { passive: true });
    window.addEventListener("scroll", onUserInteraction, { passive: true });
    window.addEventListener("wheel", onUserInteraction, { passive: true });

    // 6. IntersectionObserver for viewport scroll-away pause / scroll-back resume
    let io: IntersectionObserver | null = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (document.visibilityState === "visible") playVideo();
          } else {
            // Only pause if actually scrolled away from the top of the page
            if (window.scrollY > 100 && !v.paused) {
              v.pause();
            }
          }
        },
        { threshold: 0 }
      );
      io.observe(v);
    }

    // 7. Watchdog: every 1.5s, un-freeze stalled frames or resume if paused while visible
    let lastTime = -1;
    let stuck = 0;
    const watchdog = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (!isHeroOnScreen()) return;
      if (document.documentElement.dataset.intro === "pending") return;

      if (v.paused) {
        playVideo();
        return;
      }

      // Freeze detection: if playing but time isn't advancing
      if (Math.abs(v.currentTime - lastTime) < 0.01) {
        stuck += 1;
        if (stuck >= 2) {
          stuck = 0;
          v.currentTime = 0.001;
          playVideo();
        }
      } else {
        stuck = 0;
      }
      lastTime = v.currentTime;
    }, 1500);

    const onEnded = () => {
      v.currentTime = 0;
      playVideo();
    };
    v.addEventListener("ended", onEnded);

    return () => {
      if (introObserver) introObserver.disconnect();
      if (io) io.disconnect();
      window.clearInterval(watchdog);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
      v.removeEventListener("canplay", playVideo);
      v.removeEventListener("loadeddata", playVideo);
      v.removeEventListener("loadedmetadata", playVideo);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ended", onEnded);
      window.removeEventListener("pointerdown", onUserInteraction);
      window.removeEventListener("pointermove", onUserInteraction);
      window.removeEventListener("touchstart", onUserInteraction);
      window.removeEventListener("scroll", onUserInteraction);
      window.removeEventListener("wheel", onUserInteraction);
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
            autoPlay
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
