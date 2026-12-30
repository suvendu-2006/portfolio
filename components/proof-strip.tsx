"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { proofStrip } from "@/data/content";
import { Reveal } from "@/components/reveal";
import { LocalTime } from "@/components/local-time";

const TICKER_ITEMS = [
  "53,197 public works analyzed",
  "788 MPs covered",
  "15 automated forensic checks",
  "Document AI with clickable receipts",
  "Multi-agent research workflows",
  "Built in Odisha, India",
] as const;

/** Counts from 0 to the target once the number scrolls into view. */
function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const target = Number(value.replace(/,/g, ""));
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (!inView || Number.isNaN(target)) return;
    let raf = 0;
    let timer = 0;
    const duration = 1400;
    const start = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(eased * target).toLocaleString("en-IN"));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    timer = window.setTimeout(start, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [inView, reduced, target, delay, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

export function ProofStrip() {
  return (
    <section aria-label="Key numbers" className="relative z-10 border-y border-line bg-bg">
      {/* Main 4-Cell Editorial Telemetry Rail */}
      <div className="mx-auto grid max-w-content grid-cols-1 divide-y divide-line sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {proofStrip.map((stat, i) => (
          <Reveal
            key={stat.label}
            delay={i * 0.06}
            className={`px-6 py-8 sm:px-8 sm:py-10 ${
              i === 1 ? "sm:border-l sm:border-line lg:border-l-0" : ""
            } ${i === 2 ? "sm:border-t sm:border-line lg:border-t-0" : ""}`}
          >
            <div className="flex flex-col justify-between gap-2.5">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-muted">
                <span className="mr-2 text-accent">{String(i + 1).padStart(2, "0")}</span>
                {stat.label}
              </p>
              <p className="font-display text-4xl font-extrabold leading-none tracking-[-0.03em] text-ink sm:text-[46px]">
                <CountUp value={stat.value} delay={i * 120} />
              </p>
            </div>
          </Reveal>
        ))}

        {/* Live Telemetry Anchor Cell */}
        <Reveal
          delay={0.2}
          className="px-6 py-8 sm:border-l sm:border-t sm:border-line sm:px-8 sm:py-10 lg:border-l-0 lg:border-t-0"
        >
          <div className="flex h-full flex-col justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="relative flex size-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-65 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-accent">
                Open to work
              </span>
            </div>
            <div className="font-mono text-xs text-soft">
              <LocalTime />
              <p className="mt-1 text-[10.5px] uppercase tracking-[0.18em] text-muted">
                Shipping live AI/ML systems
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Whisper-Quiet GPU Marquee Ticker */}
      <div className="proof-marquee relative overflow-hidden border-t border-line/80 bg-panel/45 py-3">
        <div className="proof-marquee-track">
          {[0, 1].map((dup) => (
            <ul
              key={dup}
              aria-hidden={dup === 1 ? "true" : undefined}
              className="flex shrink-0 items-center gap-8 pr-8 font-mono text-[10px] uppercase tracking-[0.22em] text-muted"
            >
              {TICKER_ITEMS.map((item) => (
                <li key={`${dup}-${item}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-accent/70" aria-hidden="true">
                    ✦
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
