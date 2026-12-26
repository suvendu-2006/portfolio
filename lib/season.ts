"use client";

/**
 * Full-year automatic atmospheric season store.
 *
 * Calendar (visitor's local date, repeats automatically every year):
 * - Winter  (Dec 1 – Feb 15): Crystalline snowfall (ON by default)
 * - Spring  (Feb 16 – Apr 30): Drifting blossom petals & pollen motes (ON by default)
 * - Clear   (May 1 – Jun 14 & Sep 16 – Oct 14): Clear calm sky (OFF by default, 0 overhead)
 * - Monsoon (Jun 15 – Sep 15): Fine diagonal Odisha rain threads & mist (ON by default)
 * - Autumn  (Oct 15 – Nov 30): Warm drifting champagne-gold embers & sparks (ON by default)
 *
 * On every fresh page open, the current calendar season starts automatically.
 * Visitors can pause/resume or preview any season for the current session via
 * the navbar pill, mobile menu, or ⌘K Command Palette.
 */
export type SeasonId = "winter" | "spring" | "monsoon" | "autumn" | "clear";
export type ActiveSeason = Exclude<SeasonId, "clear">;

export interface SeasonState {
  /** Calendar season for today (auto-computed). */
  calendar: SeasonId;
  /** Currently selected season (calendar or manual ⌘K preview). */
  season: SeasonId;
  /** Whether atmospheric motion is currently enabled. */
  enabled: boolean;
  /** True when user manually picked a preview season different from today. */
  isPreview: boolean;
}

const LEGACY_STORAGE_KEY = "shuv_snow_enabled";
const EVENT_NAME = "shuv:season-change";

export const SEASON_LABELS: Record<SeasonId, string> = {
  winter: "Winter snow",
  spring: "Spring petals",
  monsoon: "Monsoon rain",
  autumn: "Autumn embers",
  clear: "Clear sky",
};

/** Returns the automatic calendar season for the given local date. */
export function getCalendarSeason(date: Date = new Date()): SeasonId {
  const m = date.getMonth(); // 0 = Jan, ..., 11 = Dec
  const d = date.getDate();  // 1..31
  if (m === 11 || m === 0 || (m === 1 && d <= 15)) return "winter";
  if ((m === 1 && d >= 16) || m === 2 || m === 3) return "spring";
  if ((m === 5 && d >= 15) || m === 6 || m === 7 || (m === 8 && d <= 15)) return "monsoon";
  if ((m === 9 && d >= 15) || m === 10) return "autumn";
  return "clear";
}

export function isWinterSeason(date: Date = new Date()): boolean {
  return getCalendarSeason(date) === "winter";
}

let memoryState: SeasonState | null = null;
let clearedLegacy = false;
const listeners = new Set<(state: SeasonState) => void>();

function clearLegacyStorage(): void {
  if (clearedLegacy || typeof window === "undefined") return;
  clearedLegacy = true;
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    /* ignore storage restrictions */
  }
}

function emit(next: SeasonState): void {
  memoryState = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  }
  listeners.forEach((cb) => cb(next));
}

export function getSeasonState(): SeasonState {
  clearLegacyStorage();
  if (!memoryState) {
    const calendar = typeof window === "undefined" ? "clear" : getCalendarSeason();
    memoryState = {
      calendar,
      season: calendar,
      enabled: calendar !== "clear",
      isPreview: false,
    };
  }
  return memoryState;
}

export function setSeasonEnabled(nextEnabled: boolean): SeasonState {
  const cur = getSeasonState();
  const nextSeason = nextEnabled && cur.season === "clear" ? "winter" : cur.season;
  const next: SeasonState = {
    ...cur,
    season: nextSeason,
    enabled: nextEnabled,
  };
  emit(next);
  return next;
}

export function toggleSeason(): SeasonState {
  const cur = getSeasonState();
  return setSeasonEnabled(!cur.enabled);
}

export function previewSeason(target: SeasonId): SeasonState {
  const cur = getSeasonState();
  if (target === "clear") {
    const next: SeasonState = {
      ...cur,
      season: "clear",
      enabled: false,
      isPreview: cur.calendar !== "clear",
    };
    emit(next);
    return next;
  }
  const next: SeasonState = {
    ...cur,
    season: target,
    enabled: true,
    isPreview: target !== cur.calendar,
  };
  emit(next);
  return next;
}

export function resetSeason(): SeasonState {
  const calendar = typeof window === "undefined" ? "clear" : getCalendarSeason();
  const next: SeasonState = {
    calendar,
    season: calendar,
    enabled: calendar !== "clear",
    isPreview: false,
  };
  emit(next);
  return next;
}

export function subscribeSeason(cb: (state: SeasonState) => void): () => void {
  listeners.add(cb);
  const onEvent = (e: Event) => {
    const ce = e as CustomEvent<SeasonState>;
    if (ce.detail) cb(ce.detail);
  };
  if (typeof window !== "undefined") {
    window.addEventListener(EVENT_NAME, onEvent);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener(EVENT_NAME, onEvent);
    }
  };
}
