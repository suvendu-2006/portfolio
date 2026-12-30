"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-start justify-center px-6 py-16 text-ink">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
        Something slipped
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
        This page hit an unexpected error.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-soft">
        No data was lost — try reloading this section or returning home.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-bg transition-transform hover:scale-[1.02]"
        >
          Try again
        </button>
        <a
          href="/"
          className="rounded-full border border-line bg-panel/70 px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent/60"
        >
          Go home
        </a>
      </div>
    </main>
  );
}
