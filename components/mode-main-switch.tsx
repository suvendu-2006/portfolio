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

const PersonalStudioColumn = dynamic(
  () => import("@/components/personal-studio-column").then((m) => m.PersonalStudioColumn),
  { ssr: false }
);

const StudioSpaceView = dynamic(
  () => import("@/components/studio-space-views").then((m) => m.StudioSpaceView),
  { ssr: false }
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
    const { settings } = hydrateStudioSettings();
    setMode(settings.mode);
    setSpaceId(getStudioSpace());
    const unsubStudio = subscribeStudio((s) => setMode(s.mode));
    const unsubSpace = subscribeStudioSpace((nextSpace) => setSpaceId(nextSpace));
    return () => {
      unsubStudio();
      unsubSpace();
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
