"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import {
  getStudioSettings,
  hydrateStudioSettings,
  subscribeStudio,
  updateStudioSettings,
  type StudioModeId,
} from "@/lib/scene-studio";

const SceneBackdrop = dynamic(
  () => import("@/components/scene-backdrop").then((m) => m.SceneBackdrop),
  { ssr: false }
);

const SceneStudio = dynamic(
  () => import("@/components/scene-studio").then((m) => m.SceneStudio),
  { ssr: false }
);

/**
 * Lightweight Classic-mode Studio launcher.
 * Keeps all Studio WebGL2 shaders, curated museum archives, and 2k+ LOC inspector
 * out of the initial Classic bundle until Studio Mode is actually activated.
 */
export function StudioShell() {
  const [mode, setMode] = useState<StudioModeId>(() => getStudioSettings().mode);

  useEffect(() => {
    const { settings } = hydrateStudioSettings();
    setMode(settings.mode);
    return subscribeStudio((next) => setMode(next.mode));
  }, []);

  useEffect(() => {
    if (mode !== "classic") return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (typing) return;
      if (
        e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        try {
          if (window.innerWidth >= 1120) {
            window.sessionStorage.setItem("shuv_studio_panel", "open");
          }
        } catch {
          /* ignore */
        }
        updateStudioSettings({ mode: "studio" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  if (mode === "studio") {
    return (
      <>
        <SceneBackdrop />
        <SceneStudio />
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        try {
          window.sessionStorage.setItem("shuv_studio_panel", "open");
        } catch {
          /* ignore */
        }
        updateStudioSettings({ mode: "studio" });
      }}
      aria-label="Switch to Studio Mode (Mode 2, Shift+S)"
      title="Studio Mode (Shift+S)"
      className="group fixed right-4 top-[74px] z-[60] grid size-10 place-items-center rounded-full border border-line/85 bg-panel/80 text-soft shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all hover:scale-105 hover:border-accent/60 hover:text-accent active:scale-95 sm:right-5 xl:left-5 xl:right-auto xl:top-1/2 xl:-translate-y-1/2"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <path d="M9 4v16M15 4v16" />
      </svg>
    </button>
  );
}
