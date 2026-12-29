"use client";

/**
 * Reactive Scene & Shader Studio state engine.
 * Features the 6 classic museum wallpaper presets, optical shaders,
 * grading sliders, reading width, and shareable ?scene= links.
 */

export type BuiltinSceneId =
  | "nastagio-ii"
  | "starry-night"
  | "birth-of-venus"
  | "school-of-athens"
  | "grande-jatte"
  | "night-watch";

export type StudioSceneId = BuiltinSceneId | `custom:${string}`;

export function isCustomSceneId(id: string): id is `custom:${string}` {
  return id.startsWith("custom:") && id.length > 7;
}

export function getCustomPhotoIdFromScene(id: string): string | null {
  return isCustomSceneId(id) ? id.slice(7) : null;
}

export type StudioModeId = "classic" | "studio";
export type StudioLangId = "en" | "es" | "fr" | "it" | "ja";
export type StudioShaderId = "clean" | "fluted" | "paper" | "halftone" | "water";
export type ReadingWidthId = "compact" | "standard" | "wide";

export type StudioTypefaceId =
  | "eb-garamond"
  | "bricolage"
  | "inter"
  | "playfair"
  | "caveat"
  | "georgia"
  | "courier"
  | "lato"
  | "space-grotesk"
  | "cormorant"
  | "spectral"
  | "system";

export const STUDIO_TYPEFACES: ReadonlyArray<{
  id: StudioTypefaceId;
  label: string;
  tag?: string;
  family: string;
}> = [
  { id: "eb-garamond", label: "EB Garamond", tag: "Journal", family: "var(--font-journal), Georgia, serif" },
  { id: "bricolage", label: "Bricolage Grotesque", tag: "Site Display", family: "var(--font-display), system-ui, sans-serif" },
  { id: "inter", label: "Inter", tag: "Site Body", family: "var(--font-body), system-ui, sans-serif" },
  { id: "playfair", label: "Playfair Display", tag: "Site Serif", family: "var(--font-serif), Georgia, serif" },
  { id: "caveat", label: "Caveat", tag: "Signature", family: "var(--font-hand), cursive" },
  { id: "georgia", label: "Georgia", family: "Georgia, 'Times New Roman', serif" },
  { id: "courier", label: "Courier", family: "'Courier New', Courier, monospace" },
  { id: "lato", label: "Lato", family: "var(--font-lato), system-ui, sans-serif" },
  { id: "space-grotesk", label: "Space Grotesk", family: "var(--font-space), system-ui, sans-serif" },
  { id: "cormorant", label: "Cormorant Garamond", family: "var(--font-cormorant), Georgia, serif" },
  { id: "spectral", label: "Spectral", tag: "Default", family: "var(--font-spectral), Georgia, serif" },
  { id: "system", label: "System default", family: "system-ui, -apple-system, sans-serif" },
];

export interface StudioSettings {
  mode: StudioModeId;
  scene: StudioSceneId;
  framing: number; // 0..100 (%)
  blur: number; // 0..24 (px)
  darken: number; // 0..80 (%)
  grayscale: number; // 0..100 (%)
  vignette: number; // 0..80 (%)
  shader: StudioShaderId;
  shaderIntensity: number; // 0..100 (%)
  shaderScale: number; // 0..100 (%)
  shaderSpeed: number; // 0..100 (%)
  readingWidth: ReadingWidthId;
  surfaceFrost: number; // 0..100 (%)
  showColumn: boolean;
  columnWidthPx: number; // 440..860 (px)
  columnOpacity: number; // 0..100 (%)
  columnBlur: number; // 0..32 (px)
  columnEdgeBlur: number; // 0..48 (px)
  columnBg: string; // "" = auto theme, or #RRGGBB
  columnTextColor: string; // "" = auto theme, or #RRGGBB
  columnBold: boolean;
  columnItalic: boolean;
  columnCaps: boolean;
  bodySize: number; // 13..24 (px)
  bodyWeight: number; // 300..700
  bodyLineHeight: number; // 120..240 (/100 => 1.20..2.40)
  bodyTracking: number; // -30..120 (/1000 => -0.030em..0.120em)
  headerScale: number; // 80..200 (/100 => 0.8x..2.0x)
  headerWeight: number; // 400..800
  headerDistress: number; // 0..100 (%)
  typeface: StudioTypefaceId;
  lang: StudioLangId;
}

export const DEFAULT_STUDIO_SETTINGS: Readonly<StudioSettings> = {
  mode: "classic",
  scene: "nastagio-ii",
  framing: 50,
  blur: 0,
  darken: 0,
  grayscale: 0,
  vignette: 10,
  shader: "clean",
  shaderIntensity: 62,
  shaderScale: 50,
  shaderSpeed: 65,
  readingWidth: "standard",
  surfaceFrost: 55,
  showColumn: true,
  columnWidthPx: 610,
  columnOpacity: 78,
  columnBlur: 14,
  columnEdgeBlur: 0,
  columnBg: "",
  columnTextColor: "",
  columnBold: false,
  columnItalic: false,
  columnCaps: false,
  bodySize: 17,
  bodyWeight: 400,
  bodyLineHeight: 176,
  bodyTracking: 0,
  headerScale: 124,
  headerWeight: 600,
  headerDistress: 0,
  typeface: "spectral",
  lang: "en",
};

const WALLPAPER_CLASSIC_IDS: ReadonlyArray<BuiltinSceneId> = [
  "nastagio-ii",
  "starry-night",
  "birth-of-venus",
  "school-of-athens",
  "grande-jatte",
  "night-watch",
];

export const STUDIO_SHADERS: ReadonlyArray<{
  id: StudioShaderId;
  label: string;
  caption: string;
}> = [
  { id: "clean", label: "Clean", caption: "Original optics" },
  { id: "fluted", label: "Fluted glass", caption: "Vertical ribbed lens" },
  { id: "paper", label: "Paper", caption: "Cotton fiber grain" },
  { id: "halftone", label: "Half Dome", caption: "Print dot matrix" },
  { id: "water", label: "Water", caption: "Live ripple drift" },
];

export const WIDTH_MAP: Record<ReadingWidthId, string> = {
  compact: "35rem",
  standard: "40rem",
  wide: "46rem",
};

export interface StudioPreset {
  id: string;
  label: string;
  patch: Partial<StudioSettings>;
}

export const STUDIO_PRESETS: ReadonlyArray<StudioPreset> = [
  { id: "default", label: "Nastagio", patch: { ...DEFAULT_STUDIO_SETTINGS } },
  {
    id: "starry",
    label: "Starry",
    patch: {
      scene: "starry-night",
      framing: 50,
      blur: 0,
      darken: 10,
      grayscale: 0,
      vignette: 18,
      shader: "clean",
      surfaceFrost: 55,
    },
  },
  {
    id: "venus-paper",
    label: "Venus",
    patch: {
      scene: "birth-of-venus",
      framing: 50,
      blur: 0,
      darken: 8,
      grayscale: 0,
      vignette: 14,
      shader: "paper",
      shaderIntensity: 68,
      shaderScale: 50,
      surfaceFrost: 55,
    },
  },
  {
    id: "athens-fluted",
    label: "Athens",
    patch: {
      scene: "school-of-athens",
      framing: 50,
      blur: 0,
      darken: 14,
      grayscale: 0,
      vignette: 20,
      shader: "fluted",
      shaderIntensity: 70,
      shaderScale: 48,
      surfaceFrost: 55,
    },
  },
  {
    id: "seurat-dome",
    label: "Seurat",
    patch: {
      scene: "grande-jatte",
      framing: 50,
      blur: 0,
      darken: 10,
      grayscale: 0,
      vignette: 16,
      shader: "halftone",
      shaderIntensity: 78,
      shaderScale: 46,
      surfaceFrost: 55,
    },
  },
  {
    id: "rembrandt",
    label: "Watch",
    patch: {
      scene: "night-watch",
      framing: 46,
      blur: 0,
      darken: 16,
      grayscale: 0,
      vignette: 28,
      shader: "clean",
      surfaceFrost: 58,
    },
  },
];

const STORAGE_KEY = "shuv_studio_v1";
const EVENT_NAME = "shuv:studio-change";

const MODE_IDS = new Set<StudioModeId>(["classic", "studio"]);
const SCENE_IDS = new Set<BuiltinSceneId>(WALLPAPER_CLASSIC_IDS);
const SHADER_IDS = new Set<StudioShaderId>(["clean", "fluted", "paper", "halftone", "water"]);
const WIDTH_IDS = new Set<ReadingWidthId>(["compact", "standard", "wide"]);
const TYPEFACE_IDS = new Set<StudioTypefaceId>(STUDIO_TYPEFACES.map((t) => t.id));
const LANG_IDS = new Set<StudioLangId>(["en", "es", "fr", "it", "ja"]);

function sanitizeHex(val: unknown): string {
  if (typeof val !== "string") return "";
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : "";
}

function clamp(n: unknown, min: number, max: number, fallback: number): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function sanitizeStudioSettings(raw: unknown): StudioSettings {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawMode = typeof obj.mode === "string" ? obj.mode : "";
  const mode: StudioModeId = MODE_IDS.has(rawMode as StudioModeId)
    ? (rawMode as StudioModeId)
    : DEFAULT_STUDIO_SETTINGS.mode;
  const rawScene = typeof obj.scene === "string" ? obj.scene : "";
  const scene: StudioSceneId =
    SCENE_IDS.has(rawScene as BuiltinSceneId) || isCustomSceneId(rawScene)
      ? (rawScene as StudioSceneId)
      : DEFAULT_STUDIO_SETTINGS.scene;
  const shader =
    typeof obj.shader === "string" && SHADER_IDS.has(obj.shader as StudioShaderId)
      ? (obj.shader as StudioShaderId)
      : DEFAULT_STUDIO_SETTINGS.shader;
  const readingWidth =
    typeof obj.readingWidth === "string" && WIDTH_IDS.has(obj.readingWidth as ReadingWidthId)
      ? (obj.readingWidth as ReadingWidthId)
      : DEFAULT_STUDIO_SETTINGS.readingWidth;
  const typeface =
    typeof obj.typeface === "string" && TYPEFACE_IDS.has(obj.typeface as StudioTypefaceId)
      ? (obj.typeface as StudioTypefaceId)
      : DEFAULT_STUDIO_SETTINGS.typeface;
  const lang =
    typeof obj.lang === "string" && LANG_IDS.has(obj.lang as StudioLangId)
      ? (obj.lang as StudioLangId)
      : DEFAULT_STUDIO_SETTINGS.lang;

  return {
    mode,
    scene,
    framing: clamp(obj.framing, 0, 100, DEFAULT_STUDIO_SETTINGS.framing),
    blur: clamp(obj.blur, 0, 24, DEFAULT_STUDIO_SETTINGS.blur),
    darken: clamp(obj.darken, 0, 80, DEFAULT_STUDIO_SETTINGS.darken),
    grayscale: clamp(obj.grayscale, 0, 100, DEFAULT_STUDIO_SETTINGS.grayscale),
    vignette: clamp(obj.vignette, 0, 80, DEFAULT_STUDIO_SETTINGS.vignette),
    shader,
    shaderIntensity: clamp(obj.shaderIntensity, 0, 100, DEFAULT_STUDIO_SETTINGS.shaderIntensity),
    shaderScale: clamp(obj.shaderScale, 0, 100, DEFAULT_STUDIO_SETTINGS.shaderScale),
    shaderSpeed: clamp(obj.shaderSpeed, 0, 100, DEFAULT_STUDIO_SETTINGS.shaderSpeed),
    readingWidth,
    surfaceFrost: clamp(obj.surfaceFrost, 0, 100, DEFAULT_STUDIO_SETTINGS.surfaceFrost),
    showColumn: typeof obj.showColumn === "boolean" ? obj.showColumn : DEFAULT_STUDIO_SETTINGS.showColumn,
    columnWidthPx: clamp(obj.columnWidthPx, 440, 860, DEFAULT_STUDIO_SETTINGS.columnWidthPx),
    columnOpacity: clamp(obj.columnOpacity, 0, 100, DEFAULT_STUDIO_SETTINGS.columnOpacity),
    columnBlur: clamp(obj.columnBlur, 0, 32, DEFAULT_STUDIO_SETTINGS.columnBlur),
    columnEdgeBlur: clamp(obj.columnEdgeBlur, 0, 48, DEFAULT_STUDIO_SETTINGS.columnEdgeBlur),
    columnBg: sanitizeHex(obj.columnBg),
    columnTextColor: sanitizeHex(obj.columnTextColor),
    columnBold: typeof obj.columnBold === "boolean" ? obj.columnBold : DEFAULT_STUDIO_SETTINGS.columnBold,
    columnItalic: typeof obj.columnItalic === "boolean" ? obj.columnItalic : DEFAULT_STUDIO_SETTINGS.columnItalic,
    columnCaps: typeof obj.columnCaps === "boolean" ? obj.columnCaps : DEFAULT_STUDIO_SETTINGS.columnCaps,
    bodySize: clamp(obj.bodySize, 13, 24, DEFAULT_STUDIO_SETTINGS.bodySize),
    bodyWeight: clamp(obj.bodyWeight, 300, 700, DEFAULT_STUDIO_SETTINGS.bodyWeight),
    bodyLineHeight: clamp(obj.bodyLineHeight, 120, 240, DEFAULT_STUDIO_SETTINGS.bodyLineHeight),
    bodyTracking: clamp(obj.bodyTracking, -30, 120, DEFAULT_STUDIO_SETTINGS.bodyTracking),
    headerScale: clamp(obj.headerScale, 80, 200, DEFAULT_STUDIO_SETTINGS.headerScale),
    headerWeight: clamp(obj.headerWeight, 400, 800, DEFAULT_STUDIO_SETTINGS.headerWeight),
    headerDistress: clamp(obj.headerDistress, 0, 100, DEFAULT_STUDIO_SETTINGS.headerDistress),
    typeface,
    lang,
  };
}

export function isDefaultStudioSettings(s: StudioSettings): boolean {
  return (Object.keys(DEFAULT_STUDIO_SETTINGS) as Array<keyof StudioSettings>).every(
    (k) => s[k] === DEFAULT_STUDIO_SETTINGS[k]
  );
}

/** True whenever Studio Mode (Mode 2) is active. */
export function isFullPageBackdropActive(s: StudioSettings): boolean {
  return s.mode === "studio";
}

function diffSettings(s: StudioSettings): Partial<StudioSettings> {
  const out: Partial<StudioSettings> = {};
  (Object.keys(DEFAULT_STUDIO_SETTINGS) as Array<keyof StudioSettings>).forEach((k) => {
    if (s[k] !== DEFAULT_STUDIO_SETTINGS[k]) {
      (out as Record<string, unknown>)[k] = s[k];
    }
  });
  return out;
}

export function encodeStudioParam(s: StudioSettings): string {
  const diff = diffSettings(s);
  if (Object.keys(diff).length === 0) return "";
  try {
    const json = JSON.stringify(diff);
    return btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  } catch {
    return "";
  }
}

export function decodeStudioParam(param: string | null): StudioSettings | null {
  if (!param || param.length > 512) return null;
  try {
    const padded = param.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(padded)));
    const parsed = JSON.parse(json) as Record<string, unknown>;
    return sanitizeStudioSettings({ mode: "studio", ...parsed });
  } catch {
    return null;
  }
}

export function buildStudioShareUrl(s: StudioSettings): string {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  const encoded = encodeStudioParam(s);
  if (encoded) url.searchParams.set("scene", encoded);
  else url.searchParams.delete("scene");
  return url.toString();
}

function hexToRgbTriplet(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function isHexDark(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function applyStudioCssVars(s: StudioSettings): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.studioMode = s.mode;
  root.dataset.studioScene = s.scene;
  root.dataset.studioShader = s.shader;
  root.dataset.studioWidth = s.readingWidth;
  root.dataset.studioColumn = s.showColumn ? "show" : "hide";
  root.dataset.studioColDark = s.columnBg && isHexDark(s.columnBg) ? "true" : "false";
  root.dataset.studioSpace = root.dataset.studioSpace || memorySpace || "home";
  root.dataset.studioActive = isFullPageBackdropActive(s) ? "true" : "false";

  root.style.setProperty("--studio-framing", `${s.framing}%`);
  root.style.setProperty("--studio-blur", `${s.blur}px`);
  root.style.setProperty(
    "--studio-scale",
    s.blur > 0 ? (1 + Math.min(0.14, s.blur * 0.006)).toFixed(3) : "1"
  );
  root.style.setProperty("--studio-darken-alpha", (s.darken / 100).toFixed(3));
  root.style.setProperty("--studio-grayscale", `${s.grayscale}%`);
  root.style.setProperty("--studio-vignette-alpha", (s.vignette / 100).toFixed(3));
  root.style.setProperty("--studio-shader-strength", (s.shaderIntensity / 100).toFixed(3));
  root.style.setProperty("--studio-shader-scale", (s.shaderScale / 100).toFixed(3));
  root.style.setProperty("--studio-shader-speed", (s.shaderSpeed / 100).toFixed(3));
  root.style.setProperty("--studio-max-w", `${s.columnWidthPx}px`);
  root.style.setProperty("--studio-col-w", `${s.columnWidthPx}px`);
  root.style.setProperty("--studio-sheet-alpha", (s.columnOpacity / 100).toFixed(2));
  root.style.setProperty("--studio-sheet-blur", `${s.columnBlur}px`);
  root.style.setProperty("--studio-sheet-edge", `${s.columnEdgeBlur}px`);

  if (s.columnBg) {
    root.style.setProperty("--studio-custom-bg", hexToRgbTriplet(s.columnBg));
  } else {
    root.style.removeProperty("--studio-custom-bg");
  }
  if (s.columnTextColor) {
    root.style.setProperty("--studio-custom-ink", hexToRgbTriplet(s.columnTextColor));
  } else {
    root.style.removeProperty("--studio-custom-ink");
  }

  const tf = STUDIO_TYPEFACES.find((t) => t.id === s.typeface) ?? STUDIO_TYPEFACES[0];
  root.style.setProperty("--studio-reading-font", tf.family);
  root.style.setProperty("--studio-body-size", `${s.bodySize}px`);
  root.style.setProperty("--studio-body-weight", String(s.columnBold ? Math.min(700, s.bodyWeight + 200) : s.bodyWeight));
  root.style.setProperty("--studio-body-style", s.columnItalic ? "italic" : "normal");
  root.style.setProperty("--studio-body-caps", s.columnCaps ? "all-small-caps" : "normal");
  root.style.setProperty("--studio-body-lh", (s.bodyLineHeight / 100).toFixed(2));
  root.style.setProperty("--studio-body-ls", `${(s.bodyTracking / 1000).toFixed(3)}em`);
  root.style.setProperty("--studio-head-size", `${Math.round(s.bodySize * (s.headerScale / 100))}px`);
  root.style.setProperty("--studio-head-weight", String(s.headerWeight));
  root.style.setProperty("--studio-head-distress", `${(s.headerDistress / 100) * 1.4}px`);
}

let memorySettings: StudioSettings = { ...DEFAULT_STUDIO_SETTINGS };
let hydrated = false;
let loadedFromShareUrl = false;
const listeners = new Set<(s: StudioSettings) => void>();

function emit(next: StudioSettings): void {
  memorySettings = next;
  applyStudioCssVars(next);
  if (typeof window !== "undefined") {
    try {
      if (isDefaultStudioSettings(next)) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
    } catch {
      /* ignore storage restrictions */
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  }
  listeners.forEach((cb) => cb(next));
}

export function hydrateStudioSettings(): { settings: StudioSettings; fromShare: boolean } {
  if (hydrated || typeof window === "undefined") {
    return { settings: memorySettings, fromShare: loadedFromShareUrl };
  }
  hydrated = true;

  try {
    const param = new URLSearchParams(window.location.search).get("scene");
    const fromUrl = decodeStudioParam(param);
    if (fromUrl) {
      loadedFromShareUrl = true;
      memorySettings = fromUrl;
      applyStudioCssVars(fromUrl);
      return { settings: fromUrl, fromShare: true };
    }
  } catch {
    /* ignore */
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = sanitizeStudioSettings(JSON.parse(saved));
      memorySettings = parsed;
      applyStudioCssVars(parsed);
      return { settings: parsed, fromShare: false };
    }
  } catch {
    /* ignore */
  }

  applyStudioCssVars(memorySettings);
  return { settings: memorySettings, fromShare: false };
}

export function getStudioSettings(): StudioSettings {
  return memorySettings;
}

export function isLoadedFromShare(): boolean {
  return loadedFromShareUrl;
}

export function updateStudioSettings(patch: Partial<StudioSettings>): StudioSettings {
  loadedFromShareUrl = false;
  const next = sanitizeStudioSettings({ ...memorySettings, ...patch });
  emit(next);
  return next;
}

export function applyStudioPreset(preset: StudioPreset): StudioSettings {
  loadedFromShareUrl = false;
  const next = sanitizeStudioSettings({
    ...DEFAULT_STUDIO_SETTINGS,
    ...preset.patch,
    mode: "studio",
  });
  emit(next);
  return next;
}

export function resetStudioSettings(): StudioSettings {
  loadedFromShareUrl = false;
  // Preserve current mode when hitting Reset inside Studio Mode so the user stays in Studio
  const keepMode: StudioModeId = memorySettings.mode === "studio" ? "studio" : "classic";
  const next: StudioSettings = { ...DEFAULT_STUDIO_SETTINGS, mode: keepMode };
  emit(next);
  if (typeof window !== "undefined") {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has("scene")) {
        url.searchParams.delete("scene");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch {
      /* ignore */
    }
  }
  return next;
}

export function subscribeStudio(cb: (s: StudioSettings) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

let memorySpace = "home";
const spaceListeners = new Set<(space: string) => void>();

export function getStudioSpace(): string {
  return memorySpace;
}

export function setStudioSpace(spaceId: string): void {
  const clean = spaceId.trim() || "home";
  if (typeof document !== "undefined") {
    document.documentElement.dataset.studioSpace = clean;
  }
  if (clean === memorySpace) return;
  memorySpace = clean;
  spaceListeners.forEach((cb) => cb(memorySpace));
  if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function subscribeStudioSpace(cb: (space: string) => void): () => void {
  spaceListeners.add(cb);
  return () => spaceListeners.delete(cb);
}
