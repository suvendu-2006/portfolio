"use client";

import { useEffect, useRef } from "react";

/**
 * Aki-style letter matrix: a grid of ghost letters with the name
 * in serif at the center. Letters scramble in on mount, ghost
 * letters reshuffle ambiently and flicker on hover.
 * Built imperatively after mount (no SSR randomness → no hydration mismatch).
 */
export function LetterMatrix({
  rows = 4,
  cols = 7,
  words,
}: {
  rows?: number;
  cols?: number;
  /** row index → word rendered in serif */
  words: Record<number, string>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // sync the scramble-in with the intro preloader: while the curtain is up
    // the word waits for data-intro="done"; on repeat visits it settles right away
    let introDelay = 250;
    if (document.documentElement.dataset.intro === "pending") introDelay = 0;
    else if (document.documentElement.dataset.intro === "done") introDelay = 120;

    const cleanupFns: Array<() => void> = [];

    const randomLetter = (exclude = "") => {
      let ch;
      do {
        ch = LETTERS[Math.floor(Math.random() * LETTERS.length)];
      } while (exclude.includes(ch));
      return ch;
    };

    const addTimeout = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      cleanupFns.push(() => window.clearTimeout(id));
      return id;
    };

    /** Decelerating RAF scramble: spins briskly early, eases slowly onto finalChar with blur/lift settle. */
    const smoothScramble = (
      span: HTMLSpanElement,
      finalChar: string,
      durationMs = 460,
      isWord = false
    ) => {
      if (isWord) span.classList.add("lm-scrambling");
      let rafId = 0;
      let stopped = false;
      const t0 = performance.now();
      let lastSwap = 0;
      const tick = (now: number) => {
        if (stopped) return;
        const p = Math.min(1, (now - t0) / durationMs);
        // Ease interval smoothly from 42ms -> 130ms as the letter settles
        const stepMs = 42 + 88 * p * p;
        if (p < 1) {
          if (now - lastSwap >= stepMs) {
            span.textContent = randomLetter(span.textContent || "");
            lastSwap = now;
          }
          rafId = requestAnimationFrame(tick);
        } else {
          if (finalChar) span.textContent = finalChar;
          if (isWord) span.classList.remove("lm-scrambling");
        }
      };
      rafId = requestAnimationFrame(tick);
      const cancel = () => {
        stopped = true;
        cancelAnimationFrame(rafId);
      };
      cleanupFns.push(cancel);
      return cancel;
    };

    /** Soft breathing crossfade for ambient background ghost reshuffles. */
    const softSwapGhost = (span: HTMLSpanElement) => {
      span.classList.add("lm-ghost-fade");
      addTimeout(() => {
        span.textContent = randomLetter(span.textContent || "");
        span.classList.remove("lm-ghost-fade");
      }, 220);
    };

    const ghosts: HTMLSpanElement[] = [];
    const words_: HTMLSpanElement[] = [];
    const BANNED_WORDS = ["SEX", "FUCK", "SHIT", "ASS", "BITCH", "DICK", "COCK", "PISS", "CUNT", "SLUT"];

    for (let r = 0; r < rows; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "lm-row";
      const word = words[r] || null;
      const wordStart = word ? Math.floor((cols - word.length) / 2) : -1;
      const used = new Set<string>(word ? word.split("") : []);
      const rowGhosts: HTMLSpanElement[] = [];

      for (let c = 0; c < cols; c++) {
        const span = document.createElement("span");
        span.className = "lm-letter";

        if (word && c >= wordStart && c < wordStart + word.length) {
          const ch = word[c - wordStart];
          span.dataset.target = ch;
          span.textContent = reduced ? ch : randomLetter();
          span.classList.add("lm-word");
          if (!reduced) span.classList.add("lm-scrambling");
          words_.push(span);
        } else {
          const ch = randomLetter(used.size < LETTERS.length ? Array.from(used).join("") : "");
          used.add(ch);
          span.textContent = ch;
          ghosts.push(span);
          rowGhosts.push(span);
          span.addEventListener("pointerenter", () =>
            smoothScramble(span, span.textContent || "", 280, false)
          );
        }
        rowEl.appendChild(span);
      }

      // Sanitize row so random generation never forms offensive words
      let rowText = Array.from(rowEl.children).map((el) => el.textContent || "").join("");
      let attempts = 0;
      while (BANNED_WORDS.some((w) => rowText.includes(w)) && attempts < 10) {
        attempts++;
        rowGhosts.forEach((g) => {
          g.textContent = randomLetter();
        });
        rowText = Array.from(rowEl.children).map((el) => el.textContent || "").join("");
      }

      container.appendChild(rowEl);
    }

    let introObserver: MutationObserver | null = null;
    if (!reduced) {
      const startScramble = (baseDelay: number) => {
        words_.forEach((span, i) => {
          addTimeout(() => {
            smoothScramble(span, span.dataset.target || "", 480, true);
          }, baseDelay + i * 85);
        });
      };

      if (document.documentElement.dataset.intro === "pending") {
        introObserver = new MutationObserver(() => {
          if (document.documentElement.dataset.intro === "done") {
            introObserver?.disconnect();
            introObserver = null;
            startScramble(100);
          }
        });
        introObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-intro"],
        });
      } else {
        startScramble(introDelay);
      }
      // ambient gentle reshuffle (skipped when tab hidden or hero scrolled offscreen)
      const ambient = window.setInterval(() => {
        if (document.hidden || ghosts.length === 0) return;
        const cRect = container.getBoundingClientRect();
        if (cRect.bottom <= 0 || cRect.top >= window.innerHeight) return;
        const span = ghosts[Math.floor(Math.random() * ghosts.length)];
        if (span) softSwapGhost(span);
      }, 2100);
      cleanupFns.push(() => window.clearInterval(ambient));
    }

    // mouse parallax — rows drift at opposite depths, lerped.
    // The loop stops itself when the values settle or the hero scrolls
    // off-screen — it never burns frames for nothing.
    let removeParallax: (() => void) | null = null;
    if (!reduced && window.matchMedia("(pointer: fine)").matches) {
      const rowEls = Array.from(container.children) as HTMLElement[];
      const depthFor = (i: number) =>
        (i - (rows - 1) / 2) / ((rows - 1) / 2 || 1); // -1 … 1 by row
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const apply = () => {
        rowEls.forEach((row, i) => {
          const d = depthFor(i);
          row.style.transform = `translate3d(${(cx * 14 * d).toFixed(2)}px, ${(cy * 8 * Math.abs(d)).toFixed(2)}px, 0)`;
        });
      };
      const loop = () => {
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        apply();
        if (Math.abs(tx - cx) < 0.001 && Math.abs(ty - cy) < 0.001) {
          cx = tx;
          cy = ty;
          raf = 0; // settled — stop the loop until the pointer moves again
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      const wake = () => {
        if (!raf) raf = requestAnimationFrame(loop);
      };
      const onMove = (e: PointerEvent) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
        // skip all work while the hero is off-screen
        if (container.getBoundingClientRect().bottom > 0) wake();
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      removeParallax = () => {
        window.removeEventListener("pointermove", onMove);
        cancelAnimationFrame(raf);
      };
    }

    // cursor ripple — letters near the pointer tint toward the accent color,
    // leaving a soft phosphor trail (the existing 0.4s color transition does
    // the smoothing). Color-only: the letters never move. The loop wakes on
    // pointer movement and stops itself when the influence settles.
    let removeRipple: (() => void) | null = null;
    if (!reduced && window.matchMedia("(pointer: fine)").matches) {
      const letters = [...ghosts, ...words_];
      const RADIUS = 140;
      let mx = -99999, my = -99999, raf = 0, active = false;

      const triplet = (name: string, fb: [number, number, number]): [number, number, number] => {
        const v = getComputedStyle(document.documentElement)
          .getPropertyValue(name)
          .trim()
          .split(/\s+/)
          .map(Number);
        return v.length === 3 && v.every(Number.isFinite) ? [v[0], v[1], v[2]] : fb;
      };
      let palette = {
        a: triplet("--accent", [95, 189, 170]),
        ghost: triplet("--muted", [122, 122, 130]),
        ink: triplet("--ink", [244, 244, 245]),
      };
      const themeObs = new MutationObserver(() => {
        palette = {
          a: triplet("--accent", [95, 189, 170]),
          ghost: triplet("--muted", [122, 122, 130]),
          ink: triplet("--ink", [244, 244, 245]),
        };
      });
      themeObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });

      let cachedCenters: Array<{ x: number; y: number }> | null = null;
      const invalidateCenters = () => {
        cachedCenters = null;
      };
      window.addEventListener("resize", invalidateCenters);
      window.addEventListener("scroll", invalidateCenters, { passive: true });

      const paint = () => {
        const { a, ghost, ink } = palette;
        if (!cachedCenters) {
          cachedCenters = letters.map((s) => {
            const r = s.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          });
        }
        letters.forEach((s, i) => {
          const c = cachedCenters![i];
          const d = Math.hypot(c.x - mx, c.y - my);
          const inf = Math.max(0, 1 - d / RADIUS);
          const eased = inf * inf * (3 - 2 * inf); // smoothstep falloff
          if (eased > 0.02) {
            // serif word letters start from ink, ghost letters from muted
            const base = s.classList.contains("lm-word") ? ink : ghost;
            const mix = (k: number) => Math.round(base[k] + (a[k] - base[k]) * eased);
            s.style.color = `rgb(${mix(0)} ${mix(1)} ${mix(2)})`;
          } else if (s.style.color) {
            s.style.color = ""; // fall back to the stylesheet color
          }
        });
      };

      const loop = () => {
        paint();
        // keep painting while any letter still carries influence
        const stillClose = letters.some((s) => s.style.color !== "");
        if (!stillClose) {
          active = false;
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(loop);
      };
      const wake = () => {
        if (!raf) raf = requestAnimationFrame(loop);
      };
      const onMove = (e: PointerEvent) => {
        mx = e.clientX;
        my = e.clientY;
        // skip all work while the hero is off-screen
        if (container.getBoundingClientRect().bottom > 0) {
          active = true;
          wake();
        }
      };
      const onLeave = () => {
        mx = -99999;
        my = -99999;
        if (active) wake();
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      removeRipple = () => {
        themeObs.disconnect();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", invalidateCenters);
        window.removeEventListener("scroll", invalidateCenters);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        cancelAnimationFrame(raf);
        letters.forEach((s) => (s.style.color = ""));
      };
    }

    return () => {
      introObserver?.disconnect();
      cleanupFns.forEach((fn) => fn());
      removeParallax?.();
      removeRipple?.();
      container.innerHTML = "";
    };
  }, [rows, cols, words]);

  return <div ref={ref} className="lm" aria-hidden="true" />;
}
