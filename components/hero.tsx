"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { LetterMatrix } from "@/components/letter-matrix";
import type { WeatherResponse } from "@/app/api/weather/route";

const at = (d: string) => ({ "--d": d }) as CSSProperties;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dayVideoRef = useRef<HTMLVideoElement>(null);
  const themeLightRef = useRef(false);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);

  // Fetch live Odisha weather (Open-Meteo, 15m cached) AFTER intro finishes so LCP stays instant
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetch("/api/weather", { cache: "default" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: WeatherResponse | null) => {
          if (!cancelled && data?.available) setWeather(data);
        })
        .catch(() => {});
    };
    const html = document.documentElement;
    if (html.dataset.intro !== "pending") {
      load();
      return () => {
        cancelled = true;
      };
    }
    const mo = new MutationObserver(() => {
      if (html.dataset.intro !== "pending") {
        mo.disconnect();
        load();
      }
    });
    mo.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
    return () => {
      cancelled = true;
      mo.disconnect();
    };
  }, []);

  // Auto-plays seamlessly across all modern browsers (including Safari, iOS, Chrome, Brave)
  // without any native play/pause buttons, media bars, or initial freeze.
  // Dark theme plays aurora.mp4; light theme crossfades to sky-day.mp4.
  useEffect(() => {
    // Skip attaching or playing Hero videos entirely when launching in Studio Mode
    if (document.documentElement.dataset.studioMode === "studio") return;

    const aurora = videoRef.current;
    const day = dayVideoRef.current;
    if (!aurora && !day) return;

    const prep = (v: HTMLVideoElement | null) => {
      if (!v) return;
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("webkit-playsinline", "");
      v.removeAttribute("controls");
    };
    prep(aurora);
    prep(day);

    const activeVideo = () => (themeLightRef.current ? day : aurora);
    const inactiveVideo = () => (themeLightRef.current ? aurora : day);
    const isAuroraScene = () =>
      (document.documentElement.dataset.studioScene ?? "aurora") === "aurora";

    const isHeroOnScreen = () => {
      const target = aurora || day;
      if (!target) return false;
      const r = target.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    const playEl = (v: HTMLVideoElement | null) => {
      if (!v) return;
      if (!v.getAttribute("src") && v.dataset.src) {
        v.src = v.dataset.src;
        v.load();
      }
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      if (v.paused) {
        const p = v.play();
        if (p && typeof p.catch === "function") {
          p.then(() => {
            v.setAttribute("data-playing", "true");
          }).catch(() => {
            // Keep video at opacity-0 if Low Power Mode blocks autoplay so native
            // controls stay invisible while the high-res poster displays.
            v.removeAttribute("data-playing");
          });
        }
      }
    };

    const syncThemePlayback = () => {
      themeLightRef.current = document.documentElement.dataset.theme === "light";
      const act = activeVideo();
      const inact = inactiveVideo();
      if (inact && !inact.paused) inact.pause();
      if (
        document.documentElement.dataset.studioMode !== "studio" &&
        document.visibilityState === "visible" &&
        document.documentElement.dataset.intro !== "pending" &&
        isAuroraScene() &&
        isHeroOnScreen()
      ) {
        playEl(act);
      } else if (act && !act.paused && !isAuroraScene()) {
        act.pause();
      }
    };

    const bindListeners = (v: HTMLVideoElement | null) => {
      if (!v) return () => {};
      const onPlaying = () => v.setAttribute("data-playing", "true");
      const onMediaReady = () => {
        if (v === activeVideo() && document.documentElement.dataset.intro !== "pending") {
          playEl(v);
        }
      };
      const onError = () => {
        const src = v.getAttribute("src") || v.dataset.src;
        if (src && !v.dataset.errorRecovering) {
          v.dataset.errorRecovering = "1";
          v.src = src;
          v.load();
          if (v === activeVideo()) playEl(v);
          setTimeout(() => delete v.dataset.errorRecovering, 2000);
        }
      };
      const onEnded = () => {
        v.currentTime = 0;
        if (v === activeVideo()) playEl(v);
      };

      v.addEventListener("playing", onPlaying);
      v.addEventListener("canplay", onMediaReady);
      v.addEventListener("loadeddata", onMediaReady);
      v.addEventListener("loadedmetadata", onMediaReady);
      v.addEventListener("error", onError);
      v.addEventListener("ended", onEnded);

      return () => {
        v.removeEventListener("playing", onPlaying);
        v.removeEventListener("canplay", onMediaReady);
        v.removeEventListener("loadeddata", onMediaReady);
        v.removeEventListener("loadedmetadata", onMediaReady);
        v.removeEventListener("error", onError);
        v.removeEventListener("ended", onEnded);
      };
    };

    const unbindAurora = bindListeners(aurora);
    const unbindDay = bindListeners(day);

    // Sync initial theme & attempt playback immediately
    syncThemePlayback();

    // Watch both data-theme (light <-> dark) and data-intro (pending -> done)
    const htmlObs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === "data-theme") {
          syncThemePlayback();
        } else if (
          m.attributeName === "data-intro" &&
          document.documentElement.dataset.intro === "done"
        ) {
          syncThemePlayback();
        } else if (m.attributeName === "data-studio-scene") {
          syncThemePlayback();
        }
      }
    });
    htmlObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-intro", "data-studio-scene"],
    });

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        if (isHeroOnScreen()) playEl(activeVideo());
      } else {
        if (aurora && !aurora.paused) aurora.pause();
        if (day && !day.paused) day.pause();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onVisibility);

    const onFirstUserAction = () => {
      const act = activeVideo();
      if (act && act.paused && isHeroOnScreen()) {
        playEl(act);
      }
    };
    window.addEventListener("pointerdown", onFirstUserAction, { once: true, passive: true });
    window.addEventListener("touchstart", onFirstUserAction, { once: true, passive: true });
    window.addEventListener("keydown", onFirstUserAction, { once: true, passive: true });

    let io: IntersectionObserver | null = null;
    const observeTarget = aurora || day;
    if (observeTarget && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (document.visibilityState === "visible") playEl(activeVideo());
          } else {
            if (aurora && !aurora.paused) aurora.pause();
            if (day && !day.paused) day.pause();
          }
        },
        { threshold: 0 }
      );
      io.observe(observeTarget);
    }

    let lastTime = -1;
    let stuck = 0;
    const watchdog = window.setInterval(() => {
      const act = activeVideo();
      if (!act) return;
      if (document.visibilityState !== "visible") return;
      if (act.paused) return;
      if (!isHeroOnScreen()) return;
      if (document.documentElement.dataset.intro === "pending") return;

      if (Math.abs(act.currentTime - lastTime) < 0.01) {
        stuck += 1;
        if (stuck >= 2) {
          stuck = 0;
          act.currentTime = 0.001;
          playEl(act);
        }
      } else {
        stuck = 0;
      }
      lastTime = act.currentTime;
    }, 2500);

    return () => {
      htmlObs.disconnect();
      if (io) io.disconnect();
      window.clearInterval(watchdog);
      unbindAurora();
      unbindDay();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onVisibility);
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
        {/* real aurora footage (dark) + daylight sky (light) + live Odisha weather tint + comets */}
        <div
          className="sky"
          data-weather={weather?.mood ?? "clear"}
          data-solar={weather?.solar ?? "day"}
          style={
            {
              "--cloud-opacity": weather?.cloudCover != null ? String(Math.min(1, weather.cloudCover / 100)) : "0",
            } as CSSProperties
          }
          aria-hidden="true"
        >
          {/* Dark sky: aurora poster + video */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/aurora-poster.jpg"
            alt=""
            className="sky__poster pointer-events-none select-none"
          />
          <video
            ref={videoRef}
            className="sky__video pointer-events-none select-none opacity-0 transition-opacity duration-700 data-[playing=true]:opacity-100"
            muted
            loop
            playsInline
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
            preload="none"
            tabIndex={-1}
            aria-hidden="true"
            data-src="/videos/aurora.mp4"
          />
          {/* Light sky: serene daylight clouds */}
          <div className="sky__day">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/sky-day-poster.jpg"
              alt=""
              className="sky__poster pointer-events-none select-none"
            />
            <video
              ref={dayVideoRef}
              className="sky__video pointer-events-none select-none opacity-0 transition-opacity duration-700 data-[playing=true]:opacity-100"
              muted
              loop
              playsInline
              controls={false}
              disablePictureInPicture
              disableRemotePlayback
              preload="none"
              tabIndex={-1}
              aria-hidden="true"
              data-src="/videos/sky-day.mp4"
            />
          </div>
          <div className="sky__veil" />
          <div className="sky__solar" />
          {weather?.mood === "mist" && <div className="sky__mist" />}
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
          className="hero-slide absolute right-2 top-[15%] z-10 sm:right-5 sm:top-[34%]"
          style={at("0.9s")}
        >
          <a
            href="#contact"
            className="ribbon-shine rotate-180 rounded-sm bg-accent px-2.5 py-4 text-[10px] font-medium uppercase tracking-[0.22em] text-bg [writing-mode:vertical-rl] transition-transform duration-300 hover:scale-[1.04]"
          >
            Open to work
          </a>
        </div>

        {/* inset hairline frame, Aki-style — sits cleanly below floating Liquid Glass header */}
        <div
          aria-hidden="true"
          className="hero-frame pointer-events-none absolute inset-x-2 bottom-2 top-[62px] border border-line/70 sm:inset-x-3 sm:bottom-3 sm:top-[68px]"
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
          <p
            className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted"
            title={
              weather?.available
                ? `Live Odisha sky — ${weather.tempC}°C · ${weather.label}${weather.humidity != null ? ` · ${weather.humidity}% humidity` : ""}`
                : undefined
            }
          >
            <span>20.29° N · 85.82° E</span>
            {weather?.available && typeof weather.tempC === "number" && (
              <span className="text-soft/90 normal-case tracking-[0.06em]">
                · {weather.tempC}°C {weather.label}
              </span>
            )}
            <span className="blink-cursor !ml-0" aria-hidden="true" />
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
