"use client";

import { useEffect, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { playGlassTick } from "@/lib/sound";

/**
 * Instant, lag-free theme toggle synced to html[data-theme="light"].
 */
export function ThemeToggle({
  glassBacked = false,
  id = "themeToggle",
}: {
  glassBacked?: boolean;
  id?: string;
}) {
  const [light, setLight] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const sync = () => {
      setLight(document.documentElement.dataset.theme === "light");
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  function applyTheme(next: "dark" | "light") {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "dark" ? "#0a0a0b" : "#fafaf9");
  }

  function onToggle() {
    playGlassTick();
    const next = light ? "dark" : "light";
    applyTheme(next);
    setLight(next === "light");
  }

  return (
    <button
      type="button"
      id={id}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      onClick={onToggle}
      className={`grid size-9 place-items-center rounded-full text-soft transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:size-8 ${
        glassBacked
          ? "border border-transparent bg-transparent"
          : "border border-line hover:border-muted"
      }`}
    >
      <m.span
        key={light ? "moon" : "sun"}
        className="block"
        initial={reduced ? false : { rotate: -120, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        {light ? (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        )}
      </m.span>
    </button>
  );
}
