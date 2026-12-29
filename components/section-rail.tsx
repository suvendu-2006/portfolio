"use client";

import { useEffect, useState } from "react";
import { getStudioSettings, hydrateStudioSettings, subscribeStudio, type StudioModeId } from "@/lib/scene-studio";

const SECTIONS = [
  { id: "projects", index: "01", label: "Projects" },
  { id: "skills", index: "02", label: "Skills" },
  { id: "about", index: "03", label: "About" },
  { id: "contact", index: "04", label: "Contact" },
  { id: "constellation", index: "05", label: "Constellation" },
] as const;

/** Minimal right-edge section progress dial (Mode 1 Classic desktop xl+). */
export function SectionRail() {
  const [active, setActive] = useState<string>("projects");
  const [studioMode, setStudioMode] = useState<StudioModeId>("classic");

  useEffect(() => {
    const { settings } = hydrateStudioSettings();
    setStudioMode(settings.mode);
    return subscribeStudio((s) => setStudioMode(s.mode));
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const probe = window.innerHeight * 0.45;
      let current: string = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probe) {
          current = s.id;
        }
      }
      // If user scrolled to the very bottom footer, keep the last section lit
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        current = SECTIONS[SECTIONS.length - 1].id;
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (studioMode === "studio") return null;

  return (
    <nav
      aria-label="Section progress"
      className="pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex 2xl:right-6"
    >
      {SECTIONS.map((s) => {
        const isCurrent = active === s.id;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-label={`Jump to ${s.label}`}
            aria-current={isCurrent ? "location" : undefined}
            className="group pointer-events-auto flex items-center gap-2.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <span
              className={`rounded-full border border-line/90 bg-bg/90 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.2em] shadow-sm backdrop-blur-md transition-all duration-200 ${
                isCurrent
                  ? "translate-x-1.5 border-accent/45 text-accent opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  : "translate-x-1.5 text-muted opacity-0 group-hover:translate-x-0 group-hover:text-ink group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              }`}
            >
              {s.index} · {s.label}
            </span>
            <span
              aria-hidden="true"
              className={`block h-[2px] rounded-full transition-all duration-300 ${
                isCurrent
                  ? "w-5 bg-accent shadow-[0_0_8px_rgb(var(--accent)/0.65)]"
                  : "w-2.5 bg-soft/40 group-hover:w-4 group-hover:bg-ink/80"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
