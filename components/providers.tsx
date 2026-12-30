"use client";

import { LazyMotion, domAnimation, MotionConfig, m } from "framer-motion";
import { SpotifyPlayerProvider } from "@/components/spotify-premium-dock";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <SpotifyPlayerProvider>
          <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            {children}
          </m.div>
        </SpotifyPlayerProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
