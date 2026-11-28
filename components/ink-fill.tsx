"use client";

import { useRef } from "react";
import { m, useReducedMotion, useScroll, useSpring, type MotionStyle } from "framer-motion";

/**
 * Ink fill — outlined text inks itself solid as it climbs the viewport.
 * scrollYProgress (element top: 95% → 35% of the viewport) drives the
 * --ink-fill custom property; the .ink-fill CSS turns it into a
 * background-clip:text fill. Reduced motion renders solid immediately.
 */
export function InkFill({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "start 0.35"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.5 });

  return (
    <m.span
      ref={ref}
      className={`ink-fill ${className}`}
      style={reduced ? undefined : ({ "--ink-fill": fill } as MotionStyle)}
    >
      {children}
    </m.span>
  );
}
