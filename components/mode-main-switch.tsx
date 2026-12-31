"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactNode } from "react";
import {
  getStudioSpace,
  hydrateStudioSettings,
  subscribeStudio,
  subscribeStudioSpace,
  type StudioModeId,
} from "@/lib/scene-studio";

const StudioColumnFallback = () => (
  <div className="min-h-[60vh] px-6 py-12 text-center font-mono text-[11px] uppercase tracking-[0.16em] opacity-50">
    Loading…
  </div>
);

const PersonalStudioColumn = dynamic(
  () => import("@/components/personal-studio-column").then((m) => m.PersonalStudioColumn),
  { ssr: false, loading: StudioColumnFallback }
);

const StudioSpaceView = dynamic(
  () => import("@/components/studio-space-views").then((m) => m.StudioSpaceView),
  { ssr: false, loading: StudioColumnFallback }
);

/**
 * Switches cleanly between:
 * - Mode 1 (`classic`): Original full technical portfolio (`classicChildren`)
 * - Mode 2 (`studio`): Dedicated Personal Life Editorial Reading Column or Left-Rail Hub Workspace
 */
export function ModeMainSwitch({ classicChildren }: { classicChildren: ReactNode }) {
  const [mode, setMode] = useState<StudioModeId>("classic");
  const [spaceId, setSpaceId] = useState<string>("home");

  useEffect(() => {
    const syncAll = () => {
      const { settings } = hydrateStudioSettings();
      setMode(settings.mode);
      setSpaceId(getStudioSpace());
    };
    syncAll();
    const unsubStudio = subscribeStudio((s) => setMode(s.mode));
    const unsubSpace = subscribeStudioSpace((nextSpace) => setSpaceId(nextSpace));
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        document.documentElement.dataset.intro = "done";
        syncAll();
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      unsubStudio();
      unsubSpace();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  if (mode === "studio") {
    return (
      <main id="main" className="relative z-10">
        {spaceId === "home" ? (
          <PersonalStudioColumn />
        ) : (
          <StudioSpaceView spaceId={spaceId} />
        )}
      </main>
    );
  }

  return <>{classicChildren}</>;
}
