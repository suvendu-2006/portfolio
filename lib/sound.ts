"use client";

/**
 * Zero-dependency Web Audio spatial micro-sound synthesizer.
 * Strictly opt-in (off by default) — AudioContext is created ONLY after
 * explicit user activation so browsers never log autoplay warnings.
 */

const STORAGE_KEY = "shuv_sound_enabled";

let ctx: AudioContext | null = null;
let enabled = false;
let initialized = false;
let lastTickAt = 0;

const listeners = new Set<(on: boolean) => void>();

function readInitial(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function ensureInit() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  enabled = readInitial();
  if (enabled) {
    // Wait until the first user gesture before creating AudioContext.
    const arm = () => {
      if (enabled) getCtx();
    };
    window.addEventListener("pointerdown", arm, { once: true, passive: true });
    window.addEventListener("keydown", arm, { once: true, passive: true });
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

export function isSoundEnabled(): boolean {
  ensureInit();
  return enabled;
}

export function setSoundEnabled(next: boolean, playFeedback = true): void {
  ensureInit();
  enabled = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {}
  }
  listeners.forEach((cb) => cb(next));
  if (next) {
    getCtx();
    if (playFeedback) playGlassTick(true);
  }
}

export function toggleSound(): boolean {
  const next = !isSoundEnabled();
  setSoundEnabled(next, true);
  return next;
}

export function subscribeSound(cb: (on: boolean) => void): () => void {
  ensureInit();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function tone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = "sine",
  delaySec = 0,
  filterHz?: number
) {
  const ac = getCtx();
  if (!ac || ac.state !== "running") return;

  const now = ac.currentTime + delaySec;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.006, durationSec * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  if (filterHz) {
    const filter = ac.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterHz, now);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(ac.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.015);
}

/** Delicate glass droplet tick for nav pills, theme toggles, and popover snaps. */
export function playGlassTick(force = false): void {
  ensureInit();
  if (!enabled && !force) return;
  const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (!force && nowMs - lastTickAt < 60) return;
  lastTickAt = nowMs;
  tone(980, 620, 0.028, 0.036, "sine", 0, 2600);
  tone(1960, 1480, 0.016, 0.012, "triangle", 0.002, 3400);
}

/** Crisp tactile click when opening or closing the Command Palette / Terminal. */
export function playPaletteToggle(opening: boolean): void {
  ensureInit();
  if (!enabled) return;
  if (opening) {
    tone(420, 760, 0.042, 0.032, "triangle", 0, 2200);
  } else {
    tone(640, 340, 0.038, 0.028, "triangle", 0, 1800);
  }
}

/** Subtle crystalline whisper when opening a project case study modal. */
export function playLensHover(): void {
  ensureInit();
  if (!enabled) return;
  tone(784, 1046, 0.055, 0.026, "sine", 0, 2800);
}

/** Quiet confirmation pop for Copy Link, Shuffle, or PNG Download. */
export function playConfirm(): void {
  ensureInit();
  if (!enabled) return;
  tone(660, 880, 0.055, 0.032, "sine", 0, 3000);
  tone(990, 990, 0.065, 0.02, "sine", 0.035, 3200);
}

/** Warm soft major-5th harmonic chime on Connect completion. */
export function playConnectChime(): void {
  ensureInit();
  if (!enabled) return;
  tone(523.25, 523.25, 0.28, 0.035, "sine", 0, 2200);
  tone(783.99, 783.99, 0.34, 0.028, "sine", 0.07, 2600);
  tone(1046.5, 1046.5, 0.26, 0.015, "triangle", 0.14, 3000);
}
