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

    const onPlaying = () => {
      v.setAttribute("data-playing", "true");
    };
    v.addEventListener("playing", onPlaying);

    const playVideo = () => {
      if (!v) return;
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      if (v.paused) {
        const p = v.play();
        if (p && typeof p.catch === "function") {
          p.then(() => {
            v.setAttribute("data-playing", "true");
          }).catch(() => {
            // If autoplay is restricted by Safari Low Power Mode,
            // video stays at opacity-0 so WebKit's native overlay play/pause
            // button is 100% invisible while the high-res poster displays!
            v.removeAttribute("data-playing");
          });
        }
      }
    };

    const isHeroOnScreen = () => {
      const r = v.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    // 1. Kick off playback listeners
    const onMediaReady = () => {
      if (document.documentElement.dataset.intro !== "pending") {
        playVideo();
      }
    };
    v.addEventListener("canplay", onMediaReady);
    v.addEventListener("loadeddata", onMediaReady);
    v.addEventListener("loadedmetadata", onMediaReady);

    // 2. Preloader synchronization:
    // If the intro curtain is currently pending, wait until it lifts (data-intro="done")
    // before attempting playback, preventing Safari occluded autoplay blocks!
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

    // Attempt playback IMMEDIATELY (muted) — if it succeeds the video is
    // already mid-frame when the curtain lifts; waiting for the intro was
    // costing the first-second autoplay on some setups.
    playVideo();

    if (document.documentElement.dataset.intro === "pending") {
      introObserver = new MutationObserver(checkIntro);
      introObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-intro"],
      });
      setTimeout(playVideo, 1200);
    } else {
      playVideo();
    }

    // Error recovery — a stale/errored media element (e.g. after a dev
    // server swap) never recovers on its own; reload the source and retry.
    const onError = () => {
      const src = v.getAttribute("src");
      if (src && !v.dataset.errorRecovering) {
        v.dataset.errorRecovering = "1";
        v.src = src;
        v.load();
        playVideo();
        setTimeout(() => delete v.dataset.errorRecovering, 2000);
      }
    };
    v.addEventListener("error", onError);

    // 3. Document visibility & Window focus
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        if (isHeroOnScreen()) playVideo();
      } else {
        if (!v.paused) v.pause();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);

    // 4. One-time user interaction fallback for strict Low-Power Mode environments
    const onFirstUserAction = () => {
      if (v.paused && isHeroOnScreen()) {
        playVideo();
      }
    };
    window.addEventListener("pointerdown", onFirstUserAction, { once: true, passive: true });
    window.addEventListener("touchstart", onFirstUserAction, { once: true, passive: true });
    window.addEventListener("keydown", onFirstUserAction, { once: true, passive: true });

    // 5. IntersectionObserver: pause video when scrolled off-screen to free GPU; resume when back
    let io: IntersectionObserver | null = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (document.visibilityState === "visible") playVideo();
          } else {
            if (!v.paused) v.pause();
          }
        },
        { threshold: 0 }
      );
      io.observe(v);
    }

    // 6. Watchdog: every 2.5s, un-freeze stalled frames if playing but not advancing
    let lastTime = -1;
    let stuck = 0;
    const watchdog = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (v.paused) return; // Never fight an intentional pause
      if (!isHeroOnScreen()) return;
      if (document.documentElement.dataset.intro === "pending") return;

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
    }, 2500);

    const onEnded = () => {
      v.currentTime = 0;
      playVideo();
    };
    v.addEventListener("ended", onEnded);

    return () => {
      if (introObserver) introObserver.disconnect();
      if (io) io.disconnect();
      window.clearInterval(watchdog);
      v.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("canplay", onMediaReady);
      v.removeEventListener("loadeddata", onMediaReady);
      v.removeEventListener("loadedmetadata", onMediaReady);
      v.removeEventListener("ended", onEnded);
      window.removeEventListener("pointerdown", onFirstUserAction);
      window.removeEventListener("touchstart", onFirstUserAction);
      window.removeEventListener("keydown", onFirstUserAction);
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
          {/* Static high-res aurora poster: instant visual without native browser play button */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/aurora-poster.jpg"
            alt=""
            className="sky__poster pointer-events-none select-none"
          />
          <video
            ref={videoRef}
            className="sky__video pointer-events-none select-none opacity-0 transition-opacity duration-700 data-[playing=true]:opacity-100"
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
