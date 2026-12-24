"use client";

/**
 * Shared winter snowfall state store.
 *
 * Always starts ON whenever the site is opened so every visit opens to winter snowfall,
 * even if the user stopped it during a previous visit. Visitors can still stop/restart
 * it immediately for the current session from the navbar, mobile menu, or ⌘K.
 */
const LEGACY_STORAGE_KEY = "shuv_snow_enabled";
const EVENT_NAME = "shuv:snow-change";

let memoryState = true;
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
