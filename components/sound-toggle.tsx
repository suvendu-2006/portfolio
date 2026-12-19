"use client";

import { useEffect, useState } from "react";
import { isSoundEnabled, subscribeSound, toggleSound } from "@/lib/sound";

/**
 * Minimal opt-in Web Audio toggle matching ThemeToggle sizing & Liquid Glass pill backing.
 */
export function SoundToggle({
  glassBacked = false,
  showLabel = false,
  className = "",
}: {
  glassBacked?: boolean;
  showLabel?: boolean;
  className?: string;
}) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(isSoundEnabled());
    return subscribeSound(setOn);
  }, []);

  if (showLabel) {
    return (
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? "Mute interface sounds" : "Enable subtle interface sounds"}
        onClick={() => toggleSound()}
        className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink/5 ${className}`}
      >
        <span className="flex items-center gap-2.5">
          {on ? (
            <svg viewBox="0 0 24 24" className="size-4 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-4 text-muted" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
          <span>Interface sounds</span>
        </span>
        <span className={`font-mono text-[11px] uppercase tracking-wider ${on ? "text-accent" : "text-muted"}`}>
          {on ? "On" : "Off"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      id="soundToggle"
      aria-pressed={on}
      aria-label={on ? "Mute interface sounds" : "Enable subtle interface sounds"}
      title={on ? "Sounds on (click to mute)" : "Enable subtle UI sounds"}
      onClick={() => toggleSound()}
      className={`grid size-9 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:size-8 ${
        on ? "text-accent hover:text-ink" : "text-soft hover:text-ink"
      } ${
        glassBacked
          ? "border border-transparent bg-transparent"
          : "border border-line hover:border-muted"
      } ${className}`}
    >
      {on ? (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M18.6 5.4a9.2 9.2 0 0 1 0 13.2" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </svg>
      )}
    </button>
  );
}
