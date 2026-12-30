"use client";

import { useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** The giant outlined wordmark rises into place as the footer scrolls in. */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 90%"] });
  const y = useTransform(scrollYProgress, [0, 1], ["22%", "0%"]);

  return (
    <div ref={ref} className="mt-10 flex w-full justify-center py-2 sm:mt-14">
      <m.p
        aria-hidden="true"
        style={reduced ? undefined : { y }}
        className="wordmark w-fit text-center text-[clamp(52px,13.5vw,176px)]"
      >
        {text}
      </m.p>
    </div>
  );
}
