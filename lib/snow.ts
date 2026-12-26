"use client";

/**
 * Compatibility re-export of the full-year season store (lib/season.ts).
 */
import {
  getSeasonState,
  isWinterSeason,
  setSeasonEnabled,
  subscribeSeason,
  toggleSeason,
} from "@/lib/season";

export { isWinterSeason };

export function isSnowEnabled(): boolean {
  return getSeasonState().enabled;
}

export function setSnowEnabled(next: boolean): void {
  setSeasonEnabled(next);
}

export function toggleSnow(): boolean {
  return toggleSeason().enabled;
}

export function subscribeSnow(cb: (enabled: boolean) => void): () => void {
  return subscribeSeason((st) => cb(st.enabled));
}
