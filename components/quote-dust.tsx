"use client";

import { useEffect, useRef } from "react";
import { phelpsQuotes } from "@/data/content";

const HOLD_MS = 2000; // Hold crisp text for 2 seconds before switching
const TRANSITION_MS = 1800; // Total duration of overlapping dust transition

interface ParticleTarget {
  x: number;
  y: number;
  stagger: number; // 0..1 across line for progressive wave
}

interface OutgoingParticle {
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  seed: number;
  delay: number; // ms
}

interface IncomingParticle {
  tx: number;
  ty: number;
  origX: number;
  origY: number;
  delay: number; // ms
}

interface QuoteData {
  lines: string[];
  targets: ParticleTarget[];
}

/**
 * Rotating quotes rendered on a high-performance canvas:
 * - 2-second hold of crisp, elegant Playfair Display typography.
 * - Buttery-smooth overlapping particle transition: the outgoing quote
 *   dissolves into a gentle starry mist while the incoming quote simultaneously
 *   coalesces from ambient dust, seamlessly crossfading into crisp text.
 * - Zero abrupt cuts, zero empty gaps, fully resilient to tab switches and sleep.
 */
export function QuoteDust({ author }: { author: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const srRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const isLightMode = () => {
      const doc = document.documentElement;
      return (
        doc.dataset.theme === "light" ||
        doc.getAttribute("data-theme") === "light"
      );
    };

    let cachedInk = isLightMode() ? "rgb(24, 24, 27)" : "rgb(244, 244, 245)";
    let cachedFontFamily = `"Playfair Display", Georgia, serif`;

    const refreshThemeAndFontCache = () => {
      cachedInk = isLightMode() ? "rgb(24, 24, 27)" : "rgb(244, 244, 245)";
      const rawFamily =
        getComputedStyle(canvas).getPropertyValue("--font-serif") ||
        getComputedStyle(document.documentElement).getPropertyValue("--font-serif") ||
        "Georgia, serif";
      const first = rawFamily.split(",")[0].trim().replace(/^['"]|['"]$/g, "");
      cachedFontFamily = first
        ? `"${first}", "Playfair Display", Georgia, serif`
        : `"Playfair Display", Georgia, serif`;
    };

    let width = 320;
    let cssH = 120;
    let fontSize = 18;
    let lineHeight = 32;
    let dpr = 1;
    let quotesData: QuoteData[] = [];
    let curIdx = 0;
    let nextIdx = 1;

    let outgoingParticles: OutgoingParticle[] = [];
    let incomingParticles: IncomingParticle[] = [];

    let phase: "hold" | "transition" = "hold";
    let holdTimer = 0;
    let transStart = 0;

    let raf = 0;
    let disposed = false;
    let inView = false;

    const setFont = () => {
      ctx.font = `italic 400 ${fontSize}px ${cachedFontFamily}`;
    };

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInQuad = (t: number) => t * t;

    const wrapQuote = (text: string, maxWidth: number) => {
      const words = text.split(" ");
      const lines: string[] = [];
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines;
    };

    const drawCrisp = (quoteIdx: number, alpha: number) => {
      if (alpha <= 0 || !quotesData[quoteIdx]) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = cachedInk;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      setFont();
      const quote = quotesData[quoteIdx];
      const totalH = quote.lines.length * lineHeight;
      const startY = (cssH - totalH) / 2 + lineHeight / 2;
      quote.lines.forEach((line, i) => {
        ctx.fillText(line, width / 2, startY + i * lineHeight);
      });
      ctx.restore();
    };

    const clearHoldTimer = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = 0;
      }
    };

    const setup = () => {
      refreshThemeAndFontCache();
      const newWidth = canvas.clientWidth || (canvas.parentElement?.clientWidth ?? 320);
      width = Math.max(280, newWidth);
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
      const sampleStep = width < 640 ? 2.1 : 1.65;

      fontSize = Math.round(Math.max(16, Math.min(21, width * 0.036)));
      lineHeight = Math.round(fontSize * 1.72);
      setFont();

      const maxTextWidth = Math.max(260, width - 24);
      const wrappedQuotes = phelpsQuotes.map((q) => wrapQuote(`“${q}”`, maxTextWidth));
      const maxLines = Math.max(...wrappedQuotes.map((lines) => lines.length), 1);
      cssH = maxLines * lineHeight + 18;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setFont();

      // Pre-sample particle coordinates for all quotes
      quotesData = wrappedQuotes.map((lines) => {
        ctx.clearRect(0, 0, width, cssH);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        setFont();
        const totalH = lines.length * lineHeight;
        const startY = (cssH - totalH) / 2 + lineHeight / 2;
        lines.forEach((line, i) => {
          ctx.fillText(line, width / 2, startY + i * lineHeight);
        });

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const targets: ParticleTarget[] = [];
        const step = sampleStep * dpr;

        for (let y = 0; y < canvas.height; y += step) {
          for (let x = 0; x < canvas.width; x += step) {
            const pixelIdx = (Math.round(y) * canvas.width + Math.round(x)) * 4 + 3;
            if (imgData[pixelIdx] > 65) {
              const canvasX = x / dpr;
              const canvasY = y / dpr;
              targets.push({
                x: canvasX,
                y: canvasY,
                stagger: Math.max(0, Math.min(1, canvasX / width)),
              });
            }
          }
        }
        return { lines, targets };
      });

      ctx.clearRect(0, 0, width, cssH);
    };

    const scheduleHold = () => {
      clearHoldTimer();
      phase = "hold";
      ctx.clearRect(0, 0, width, cssH);
      drawCrisp(curIdx, 1);
      if (disposed || document.hidden || !inView) return;
      holdTimer = window.setTimeout(() => {
        holdTimer = 0;
        if (!disposed && !document.hidden && inView) {
          startTransition(performance.now());
        }
      }, HOLD_MS);
    };

    const startTransition = (now: number) => {
      clearHoldTimer();
      const outQuote = quotesData[curIdx];
      nextIdx = (curIdx + 1) % phelpsQuotes.length;
      const inQuote = quotesData[nextIdx];

      if (!outQuote || !inQuote) {
        curIdx = nextIdx;
        scheduleHold();
        return;
      }

      // Prepare outgoing dust particles
      outgoingParticles = outQuote.targets.map((tgt) => ({
        tx: tgt.x,
        ty: tgt.y,
        vx: (Math.random() - 0.5) * 1.8,
        vy: -0.35 + (Math.random() - 0.5) * 1.3,
        seed: Math.random() * 100,
        delay: tgt.stagger * 260 + Math.random() * 60,
      }));

      // Prepare incoming assembling particles
      incomingParticles = inQuote.targets.map((tgt) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 32 + Math.random() * 65;
        return {
          tx: tgt.x,
          ty: tgt.y,
          origX: tgt.x + Math.cos(angle) * dist,
          origY: tgt.y + Math.sin(angle) * dist,
          delay: tgt.stagger * 180 + Math.random() * 50,
        };
      });

      transStart = now;
      phase = "transition";
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed || document.hidden || !inView || phase !== "transition") return;

      ctx.clearRect(0, 0, width, cssH);
      ctx.fillStyle = cachedInk;

      const elapsed = now - transStart;

      // --- 1. OUTGOING QUOTE DISSOLVE ---
      const crispOutFade = Math.max(0, 1 - easeInQuad(Math.min(1, elapsed / 400)));
      if (crispOutFade > 0) {
        drawCrisp(curIdx, crispOutFade);
      }

      for (const p of outgoingParticles) {
        const localElapsed = elapsed - p.delay;
        if (localElapsed > 0) {
          const prog = Math.min(1, localElapsed / 1150);
          const sweep = Math.pow(prog, 1.3);
          const px = p.tx + p.vx * 70 * sweep + Math.sin(prog * 3.5 + p.seed) * 8;
          const py = p.ty + p.vy * 32 * sweep - 16 * Math.pow(prog, 1.5);
          const alpha = Math.max(0, Math.pow(1 - prog, 1.8));

          if (alpha > 0.01) {
            ctx.globalAlpha = alpha;
            ctx.fillRect(px, py, 1.5, 1.5);
          }
        } else {
          const preAlpha = Math.max(0, 1 - elapsed / 400);
          if (preAlpha > 0.01) {
            ctx.globalAlpha = preAlpha;
            ctx.fillRect(p.tx, p.ty, 1.5, 1.5);
          }
        }
      }

      // --- 2. INCOMING QUOTE ASSEMBLY ---
      const inElapsed = elapsed - 260;
      if (inElapsed > 0) {
        const inTotalProg = Math.min(1, inElapsed / 1400);
        const inEase = easeOutCubic(inTotalProg);

        for (const p of incomingParticles) {
          const localIn = Math.max(0, Math.min(1, (inElapsed - p.delay) / 950));
          const e = easeOutCubic(localIn);

          const curX = p.tx + (p.origX - p.tx) * (1 - e);
          const curY = p.ty + (p.origY - p.ty) * (1 - e);

          const pFadeIn = Math.min(1, e * 1.5);
          const pFadeOut = Math.max(0, 1 - Math.max(0, (inEase - 0.45) / 0.55));
          const pAlpha = pFadeIn * pFadeOut;

          if (pAlpha > 0.01) {
            ctx.globalAlpha = pAlpha;
            ctx.fillRect(curX, curY, 1.5, 1.5);
          }
        }

        const crispInAlpha = Math.max(0, Math.min(1, (inEase - 0.35) / 0.65));
        if (crispInAlpha > 0) {
          drawCrisp(nextIdx, Math.pow(crispInAlpha, 1.3));
        }
      }

      ctx.globalAlpha = 1;

      if (elapsed >= TRANSITION_MS) {
        curIdx = nextIdx;
        if (srRef.current) srRef.current.textContent = phelpsQuotes[curIdx];
        outgoingParticles = [];
        incomingParticles = [];
        scheduleHold();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    // Viewport intersection observer: zero CPU/GPU work when scrolled away
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView && !document.hidden) {
            if (phase === "hold" && !holdTimer) {
              scheduleHold();
            } else if (phase === "transition" && !raf) {
              raf = requestAnimationFrame(tick);
            }
          } else {
            clearHoldTimer();
            cancelAnimationFrame(raf);
            raf = 0;
          }
        },
        { rootMargin: "150px" }
      );
      observer.observe(canvas);
    } else {
      inView = true;
    }

    // Tab visibility recovery: pause cleanly when hidden, resume crisp quote when visible
    const onVisibilityChange = () => {
      if (document.hidden) {
        clearHoldTimer();
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      outgoingParticles = [];
      incomingParticles = [];
      cancelAnimationFrame(raf);
      raf = 0;
      scheduleHold();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onVisibilityChange);

    // Re-render immediately on theme change
    const themeObserver = new MutationObserver(() => {
      refreshThemeAndFontCache();
      ctx.clearRect(0, 0, width, cssH);
      drawCrisp(curIdx, 1);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let prevW = 0;
    const onResize = () => {
      if (disposed) return;
      const curW = canvas.clientWidth || (canvas.parentElement?.clientWidth ?? 320);
      if (Math.abs(curW - prevW) > 6) {
        prevW = curW;
        setup();
        drawCrisp(curIdx, 1);
      }
    };
    window.addEventListener("resize", onResize);

    const onCanvasClick = () => {
      if (phase === "hold") {
        startTransition(performance.now());
      }
    };
    canvas.addEventListener("click", onCanvasClick);

    // Initial setup
    setup();
    prevW = width;

    if (reduced) {
      drawCrisp(curIdx, 1);
      const interval = setInterval(() => {
        if (document.hidden || !inView) return;
        curIdx = (curIdx + 1) % phelpsQuotes.length;
        if (srRef.current) srRef.current.textContent = phelpsQuotes[curIdx];
        ctx.clearRect(0, 0, width, cssH);
        drawCrisp(curIdx, 1);
      }, HOLD_MS);

      return () => {
        disposed = true;
        clearInterval(interval);
        clearHoldTimer();
        observer?.disconnect();
        themeObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        window.removeEventListener("focus", onVisibilityChange);
        window.removeEventListener("resize", onResize);
        canvas.removeEventListener("click", onCanvasClick);
      };
    }

    // Start with the first quote rendered crisply
    scheduleHold();

    // When web fonts finish loading, update measurements cleanly
    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        setup();
        if (phase === "hold") {
          drawCrisp(curIdx, 1);
        }
      });
    }

    if (srRef.current) srRef.current.textContent = phelpsQuotes[0];

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearHoldTimer();
      observer?.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("click", onCanvasClick);
    };
  }, []);

  return (
    <figure className="mx-auto w-full max-w-2xl text-center select-none">
      <canvas
        ref={canvasRef}
        className="block w-full cursor-pointer"
        aria-hidden="true"
        title="Click to view next quote"
      />
      <span ref={srRef} className="sr-only" />
      <figcaption className="mt-3 text-[11px] font-medium uppercase tracking-[0.24em] text-muted">
        — {author}
      </figcaption>
    </figure>
  );
}
