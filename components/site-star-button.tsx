"use client";

import { useEffect, useState } from "react";
import { m, useReducedMotion } from "framer-motion";

interface StarState {
  count: number;
  starred: boolean;
}

const LOCAL_KEY = "shuv_site_star_local_v1";

/** Shared module-level state so desktop right sidebar and mobile bar stay in sync. */
let sharedState: StarState = { count: 0, starred: false };
let hydratedOnce = false;
const listeners = new Set<(s: StarState) => void>();

function broadcast(next: StarState) {
  sharedState = next;
  listeners.forEach((cb) => cb(next));
}

export function SiteStarButton({
  variant = "rail",
  tooltipSide = "left",
}: {
  variant?: "rail" | "mobile";
  tooltipSide?: "left" | "right";
}) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<StarState>(sharedState);
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    listeners.add(setState);
    if (!hydratedOnce) {
      hydratedOnce = true;
      fetch("/api/site-star", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { ok?: boolean; count?: number; starred?: boolean } | null) => {
          if (data?.ok) {
            broadcast({
              count: Math.max(0, Number(data.count) || 0),
              starred: Boolean(data.starred),
            });
            try {
              window.localStorage.setItem(LOCAL_KEY, data.starred ? "1" : "0");
            } catch {
              /* ignore */
            }
          }
        })
        .catch(() => {});
    }
    return () => {
      listeners.delete(setState);
    };
  }, []);

  const handleToggle = async () => {
    if (busy) return;
    const prev = sharedState;
    const nextStarred = !prev.starred;
    const optimistic: StarState = {
      starred: nextStarred,
      count: Math.max(0, prev.count + (nextStarred ? 1 : -1)),
    };
    broadcast(optimistic);
    if (nextStarred) setBurst((n) => n + 1);
    setBusy(true);

    try {
      const res = await fetch("/api/site-star", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: nextStarred ? "star" : "unstar" }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        count?: number;
        starred?: boolean;
      };
      if (!res.ok || !data.ok) {
        broadcast(prev);
        return;
      }
      broadcast({
        count: Math.max(0, Number(data.count) || 0),
        starred: Boolean(data.starred),
      });
      try {
        window.localStorage.setItem(LOCAL_KEY, data.starred ? "1" : "0");
      } catch {
        /* ignore */
      }
    } catch {
      broadcast(prev);
    } finally {
      setBusy(false);
    }
  };

  const label = state.starred
    ? `Remove star (${state.count})`
    : state.count > 0
      ? `Give a star (${state.count})`
      : "Give a star";

  if (variant === "mobile") {
    return (
      <m.button
        type="button"
        whileTap={reduced ? undefined : { scale: 0.9 }}
        onClick={() => void handleToggle()}
        aria-pressed={state.starred}
        aria-label={label}
        title={label}
        className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border px-2.5 transition-colors ${
          state.starred
            ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
            : "border-line/80 bg-panel/70 text-ink"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill={state.starred ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path
            d="M12 3.2l2.68 5.43 6 .87-4.34 4.23 1.02 5.97L12 16.88l-5.36 2.82 1.02-5.97L3.32 9.5l6-.87L12 3.2z"
            strokeLinejoin="round"
          />
        </svg>
        {state.count > 0 && (
          <span className="font-mono text-[10.5px] font-semibold tabular-nums">
            {state.count}
          </span>
        )}
      </m.button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-0.5">
      <m.button
        type="button"
        key={burst}
        initial={!reduced && burst > 0 ? { scale: 0.78 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 20 }}
        whileTap={reduced ? undefined : { scale: 0.88 }}
        onClick={() => void handleToggle()}
        aria-pressed={state.starred}
        aria-label={label}
        className={`group relative grid size-8 place-items-center rounded-lg border transition-colors ${
          state.starred
            ? "border-amber-500/55 bg-amber-500/15 text-amber-500 shadow-sm"
            : "border-line/80 bg-panel/60 text-soft hover:border-amber-500/55 hover:text-amber-500"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4 transition-transform duration-200 group-hover:scale-110"
          fill={state.starred ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <path
            d="M12 3.2l2.68 5.43 6 .87-4.34 4.23 1.02 5.97L12 16.88l-5.36 2.82 1.02-5.97L3.32 9.5l6-.87L12 3.2z"
            strokeLinejoin="round"
          />
        </svg>

        {/* Tooltip anchored inward so it never clips off screen edges */}
        <span
          role="tooltip"
          className={`pointer-events-none absolute z-[70] hidden whitespace-nowrap rounded-lg border border-white/15 bg-[#1c1c1e]/95 px-2.5 py-1 font-journal text-[12px] font-medium text-white shadow-lg backdrop-blur-md group-hover:block ${
            tooltipSide === "right"
              ? "left-[calc(100%+10px)]"
              : "right-[calc(100%+10px)]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-1/2 -translate-y-1/2 border-y-[4px] border-y-transparent ${
              tooltipSide === "right"
                ? "-left-1.5 border-r-[6px] border-r-[#1c1c1e]/95"
                : "-right-1.5 border-l-[6px] border-l-[#1c1c1e]/95"
            }`}
          />
          {state.starred ? "Starred · Thank you!" : "Like this site? Give a star"}
        </span>
      </m.button>

      {state.count > 0 && (
        <span
          aria-hidden="true"
          className={`font-mono text-[9.5px] font-semibold tabular-nums leading-none ${
            state.starred ? "text-amber-500" : "text-muted"
          }`}
        >
          {state.count > 999 ? `${(state.count / 1000).toFixed(1)}k` : state.count}
        </span>
      )}
    </div>
  );
}
