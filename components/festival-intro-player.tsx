"use client";

import { useEffect, useState } from "react";
import type { ActiveFestival } from "@/data/festivals";
import {
  LunarNewYearIntro,
  type CinemaStage,
} from "./festival-intros/lunar-new-year-intro";

/**
 * Shared 4-second cinema intro player:
 *  - 0.0 -> 1.0s  enter  (hero object appears)
 *  - 1.0 -> 2.5s  action (performs its single signature action; greeting fades in ~2s)
 *  - 2.5 -> 3.0s  hold   (brief serene stillness)
 *  - 3.0 -> 4.0s  reveal (same hero object opens onto the live website)
 *
 * Includes Skip button, Escape key, tap-to-skip, and reduced-motion still frame.
 */
export function FestivalIntroPlayer({
  festival,
  onComplete,
}: {
  festival: ActiveFestival;
  onComplete: () => void;
}) {
  const [stage, setStage] = useState<CinemaStage>("enter");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setReducedMotion(true);
      setStage("hold");
      const done = window.setTimeout(onComplete, 2000);
      return () => window.clearTimeout(done);
    }

    const tAction = window.setTimeout(() => setStage("action"), 750);
    const tHold = window.setTimeout(() => setStage("hold"), 2450);
    const tReveal = window.setTimeout(() => setStage("reveal"), 3000);
    const tDone = window.setTimeout(onComplete, 4150);

    return () => {
      window.clearTimeout(tAction);
      window.clearTimeout(tHold);
      window.clearTimeout(tReveal);
      window.clearTimeout(tDone);
    };
  }, [onComplete]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onComplete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-label={`${festival.title} intro`}
      className={`fixed inset-0 z-[115] ${
        stage === "reveal" ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {festival.spec.id === "lunar-new-year" && (
        <LunarNewYearIntro
          stage={reducedMotion ? "hold" : stage}
          year={festival.year}
          eyebrow={festival.eyebrow}
          title={festival.title}
        />
      )}

      {/* Always-available quiet Skip control */}
      {stage !== "reveal" && (
        <button
          type="button"
          onClick={onComplete}
          aria-label="Skip festival intro"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-[120] rounded-full border border-[#F4D58D]/30 bg-black/35 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#F8E4B0] backdrop-blur-md transition-colors hover:border-[#F4D58D]/65 hover:bg-black/55"
        >
          Skip
        </button>
      )}
    </div>
  );
}
