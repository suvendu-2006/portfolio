"use client";

import { useEffect, useState } from "react";
import {
  getSeasonState,
  SEASON_LABELS,
  subscribeSeason,
  toggleSeason,
  type SeasonState,
} from "@/lib/season";

function SeasonGlyph({
  season,
  active,
  className,
}: {
  season: SeasonState["season"];
  active: boolean;
  className?: string;
}) {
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
      {season === "spring" ? (
        <path d="M12 20.5c5.2-2.3 7-8.8 2.8-13-1.4 1.8-2.3 2.7-2.8 3.2-.5-.5-1.4-1.4-2.8-3.2-4.2 4.2-2.4 10.7 2.8 13z" />
      ) : season === "monsoon" ? (
        <>
          <path d="M12 3.5C9 7.8 6.5 11 6.5 14a5.5 5.5 0 0 0 11 0c0-3-2.5-6.2-5.5-10.5z" />
          <path d="M9.8 14.8a2.6 2.6 0 0 0 2.4 2" />
        </>
      ) : season === "autumn" ? (
        <>
          <path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3z" />
          <path d="M18.5 16.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6.6-1.9z" />
        </>
      ) : (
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
      )}
      {!active && <path d="M4 20L20 4" strokeWidth="1.7" className="opacity-90" />}
    </svg>
  );
}

/**
 * Adaptive seasonal atmosphere toggle matching ThemeToggle sizing & Apple Liquid Glass backing.
 */
export function SeasonToggle({
  glassBacked = false,
  showLabel = false,
  id = "snowToggle",
}: {
  glassBacked?: boolean;
  showLabel?: boolean;
  id?: string;
}) {
  const [state, setState] = useState<SeasonState>({
    calendar: "clear",
    season: "winter",
    enabled: false,
    isPreview: false,
  });

  useEffect(() => {
    setState(getSeasonState());
    return subscribeSeason(setState);
  }, []);

  const label = SEASON_LABELS[state.season === "clear" ? "winter" : state.season];
  const on = state.enabled;

  if (showLabel) {
    return (
      <button
        type="button"
        onClick={() => toggleSeason()}
        aria-pressed={on}
        aria-label={on ? `Stop ${label.toLowerCase()}` : `Start ${label.toLowerCase()}`}
        className="flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-semibold text-soft transition-colors hover:bg-panel hover:text-ink active:scale-[0.98]"
      >
        <span className="flex items-center gap-2.5">
          <SeasonGlyph season={state.season} active={on} className={`size-4 ${on ? "text-ink" : "text-muted"}`} />
          <span>{label}</span>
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
      aria-label={on ? `Stop ${label.toLowerCase()}` : `Start ${label.toLowerCase()}`}
      title={on ? `${label} on (click to stop)` : `${label} off (click to start)`}
      onClick={() => toggleSeason()}
      className={`grid size-9 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:size-8 ${
        on ? "text-ink hover:opacity-80" : "text-ink/50 hover:text-ink"
      } ${
        glassBacked
          ? "border border-transparent bg-transparent"
          : "border border-line hover:border-muted"
      }`}
    >
      <SeasonGlyph season={state.season} active={on} className="size-4" />
    </button>
  );
}

/** Compatibility alias for existing imports. */
export const SnowToggle = SeasonToggle;
