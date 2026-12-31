"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState, type ReactNode } from "react";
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
class StudioSafeBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(err: unknown) {
    console.error("Studio render error:", err);
  }

  handleResetAndReload = () => {
    try {
      window.localStorage.removeItem("shuv_studio_v1");
      window.localStorage.removeItem("shuv_studio_space_v1");
      window.localStorage.removeItem("shuv_shape_paper_settings_v2");
      window.localStorage.removeItem("shuv_shape_minds_edits_v1");
      window.localStorage.removeItem("shuv_study_active_topic_v1");
      window.sessionStorage.clear();
    } catch {
      /* ignore */
    }
    window.location.href = "/?mode=studio";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] opacity-55">
            Recovered from saved state
          </p>
          <h2 className="mt-2 font-journal text-2xl">
            Studio Mode hit an error loading saved data.
          </h2>
          <p className="mt-2 max-w-sm text-sm opacity-70">
            Tap below to reset saved Studio preferences and reload cleanly.
          </p>
          <button
            type="button"
            onClick={this.handleResetAndReload}
            className="mt-5 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-bg"
          >
            Reset Studio &amp; Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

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
        <StudioSafeBoundary>
          {spaceId === "home" ? (
            <PersonalStudioColumn />
          ) : (
            <StudioSpaceView spaceId={spaceId} />
          )}
        </StudioSafeBoundary>
      </main>
    );
  }

  return <>{classicChildren}</>;
}
