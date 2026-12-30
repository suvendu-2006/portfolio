"use client";

import { m, useReducedMotion } from "framer-motion";

/**
 * Single reveal language: fade + 16px rise, once, when 20% visible.
 * Respects prefers-reduced-motion (renders instantly).
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      className={className}
      initial={reduced ? false : { opacity: 0.01, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "120px 0px 120px 0px" }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: Math.min(delay, 0.12) }
      }
    >
      {children}
    </m.div>
  );
}
