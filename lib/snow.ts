"use client";

/**
 * Shared winter snowfall state store.
 *
 * Automatically activates every year from December 1 through February 15 (inclusive)
 * of the following year (in the visitor's local calendar date). Outside that window,
 * snowfall defaults OFF with zero CPU/texture overhead (still previewable via ⌘K).
 *
 * During winter, snowfall always starts ON on every fresh page open; visitors can
 * stop/restart it for the current session from the navbar, mobile menu, or ⌘K.
 */
const LEGACY_STORAGE_KEY = "shuv_snow_enabled";
const EVENT_NAME = "shuv:snow-change";

/** Returns true from December 1 through February 15 (inclusive) every year. */
export function isWinterSeason(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0 = Jan, 1 = Feb, ..., 11 = Dec
  const day = date.getDate();    // 1..31
  return month === 11 || month === 0 || (month === 1 && day <= 15);
}

let memoryState: boolean | null = null;
let clearedLegacy = false;
const listeners = new Set<(enabled: boolean) => void>();

function clearLegacyStorage(): void {
  if (clearedLegacy || typeof window === "undefined") return;
  clearedLegacy = true;
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    /* ignore storage restrictions */
  }
}

export function isSnowEnabled(): boolean {
  clearLegacyStorage();
  if (memoryState === null) {
    memoryState = typeof window === "undefined" ? false : isWinterSeason();
  }
  return memoryState;
}

export function setSnowEnabled(next: boolean): void {
  clearLegacyStorage();
  memoryState = next;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  }
  listeners.forEach((cb) => cb(next));
}

export function toggleSnow(): boolean {
  const next = !isSnowEnabled();
  setSnowEnabled(next);
  return next;
}

export function subscribeSnow(cb: (enabled: boolean) => void): () => void {
  listeners.add(cb);
  const onEvent = (e: Event) => {
    const ce = e as CustomEvent<boolean>;
    if (typeof ce.detail === "boolean") cb(ce.detail);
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
