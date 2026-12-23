"use client";

import { useEffect, useState } from "react";
import { isSnowEnabled, subscribeSnow, toggleSnow } from "@/lib/snow";

function SnowflakeIcon({ active, className }: { active: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Delicate 6-point winter crystal */}
      <g
        className={
          active
            ? "animate-[spin_22s_linear_infinite] motion-reduce:animate-none"
            : ""
        }
        style={{ transformOrigin: "12px 12px" }}
      >
        <path d="M12 2.5v19M3.77 7.25l16.46 9.5M20.23 7.25l-16.46 9.5" />
        <path d="M9.7 4.7L12 7l2.3-2.3M9.7 19.3L12 17l2.3 2.3" />
        <path d="M4.6 10.6l3-.8-.8-3M19.4 13.4l-3 .8.8 3" />
        <path d="M19.4 10.6l-3-.8.8-3M4.6 13.4l3 .8-.8 3" />
      </g>
      {!active && (
        <path
          d="M4 20L20 4"
          strokeWidth="1.7"
          className="opacity-90"
        />
      )}
    </svg>
  );
}

/**
 * Refined winter snowfall toggle matching ThemeToggle sizing & Apple Liquid Glass pill backing.
 */
export function SnowToggle({
  glassBacked = false,
  showLabel = false,
  id = "snowToggle",
}: {
  glassBacked?: boolean;
  showLabel?: boolean;
  id?: string;
}) {
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(isSnowEnabled());
    return subscribeSnow(setOn);
  }, []);

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={() => toggleSnow()}
        aria-pressed={on}
        aria-label={on ? "Stop winter snowfall" : "Start winter snowfall"}
        className="flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-semibold text-soft transition-colors hover:bg-panel hover:text-ink active:scale-[0.98]"
      >
        <span className="flex items-center gap-2.5">
          <SnowflakeIcon active={on} className={`size-4 ${on ? "text-ink" : "text-muted"}`} />
          <span>Winter snow</span>
        </span>
        <span className={`font-mono text-[11px] uppercase tracking-[0.14em] ${on ? "text-accent" : "text-muted"}`}>
          {on ? "On" : "Off"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      id={id}
      aria-pressed={on}
      aria-label={on ? "Stop winter snowfall" : "Start winter snowfall"}
      title={on ? "Winter snow on (click to stop)" : "Winter snow off (click to start)"}
      onClick={() => toggleSnow()}
      className={`grid size-9 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:size-8 ${
        on ? "text-ink hover:opacity-80" : "text-ink/50 hover:text-ink"
      } ${
        glassBacked
          ? "border border-transparent bg-transparent"
          : "border border-line hover:border-muted"
      }`}
    >
      <SnowflakeIcon active={on} className="size-4" />
    </button>
  );
}
