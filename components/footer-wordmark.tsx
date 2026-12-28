"use client";

import { useRef, useState } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Giant edge-to-edge outlined wordmark with a smooth cursor-lit spotlight reveal. */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(false);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["28%", "0%"]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = textRef.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--wx", `${e.clientX - r.left}px`);
    el.style.setProperty("--wy", `${e.clientY - r.top}px`);
    if (!lit) setLit(true);
  };

  const handleLeave = () => {
    setLit(false);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative mt-10 flex w-full justify-center overflow-hidden pt-4 sm:mt-14 sm:pt-6"
    >
      <m.p
        ref={textRef}
        aria-hidden="true"
        style={reduced ? undefined : { y }}
        className="wordmark-interactive w-full text-center text-[clamp(56px,17vw,224px)]"
      >
        {text}
      </m.p>

      {/* Soft ambient accent glow underneath the lit region */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-10 bottom-0 h-16 rounded-full bg-accent/15 blur-3xl transition-opacity duration-500 ${
          lit ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
