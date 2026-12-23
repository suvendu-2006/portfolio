"use client";

/**
 * Shared winter snowfall preference store.
 * Enabled by default so visitors get the seasonal winter ambience on arrival,
 * and can be stopped/restarted instantly from the navbar, mobile menu, or ⌘K.
 */
const STORAGE_KEY = "shuv_snow_enabled";
const EVENT_NAME = "shuv:snow-change";

let memoryState: boolean | null = null;
const listeners = new Set<(enabled: boolean) => void>();

function readInitial(): boolean {
  if (memoryState !== null) return memoryState;
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === "0" || raw === "false") {
      memoryState = false;
      return false;
    }
    if (raw === "1" || raw === "true") {
      memoryState = true;
      return true;
    }
  } catch {
    /* ignore storage restrictions */
  }
  memoryState = true;
  return true;
}

export function isSnowEnabled(): boolean {
  return readInitial();
}

export function setSnowEnabled(next: boolean): void {
  memoryState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* ignore storage restrictions */
    }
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
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      const next = e.newValue !== "0" && e.newValue !== "false";
      memoryState = next;
      cb(next);
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener(EVENT_NAME, onEvent);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener(EVENT_NAME, onEvent);
      window.removeEventListener("storage", onStorage);
    }
  };
}
