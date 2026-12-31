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
  | "system"
  | "cinzel"
  | "cinzel-decorative"
  | "uncial-antiqua"
  | "unifraktur"
  | "im-fell-english"
  | "forum"
  | "cardo"
  | "texturina"
  | "almendra"
  | "cormorant-unicase";

export const STUDIO_TYPEFACES: ReadonlyArray<{
  id: StudioTypefaceId;
  label: string;
  tag?: string;
  family: string;
  category: "ancient" | "editorial";
  era?: string;
  origin?: string;
  note?: string;
}> = [
  // Ancient & Classical Foundry Collection
  {
    id: "cinzel",
    label: "Cinzel",
    tag: "Roman",
    family: "var(--font-cinzel), Georgia, serif",
    category: "ancient",
    era: "c. 1st c. CE",
    origin: "Imperial Roman Epigraphy",
    note: "Modeled after carved inscriptions along Trajan’s Column — dignified monumental proportions built for stone and title pages.",
  },
  {
    id: "cinzel-decorative",
    label: "Cinzel Decorative",
    tag: "Imperial",
    family: "var(--font-cinzel-dec), Georgia, serif",
    category: "ancient",
    era: "Classical Revival",
    origin: "Trajanic Display Capitals",
    note: "Ornate sweeping terminals over classical Roman geometry — ideal for illuminated chapter openings and seals.",
  },
  {
    id: "uncial-antiqua",
    label: "Uncial Antiqua",
    tag: "Uncial",
    family: "var(--font-uncial), Georgia, serif",
    category: "ancient",
    era: "c. 4th–8th c.",
    origin: "Monastic Parchment Manuscripts",
    note: "Inspired by the rounded majuscule book hand used by late-antique Latin and Greek scribes on vellum codices.",
  },
  {
    id: "unifraktur",
    label: "UnifrakturMaguntia",
    tag: "Blackletter",
    family: "var(--font-fraktur), Georgia, serif",
    category: "ancient",
    era: "c. 1455",
    origin: "Mainz & Early German Print",
    note: "Authentic Gothic Fraktur letterforms descended from Gutenberg’s movable type and medieval Northern scriptoria.",
  },
  {
    id: "im-fell-english",
    label: "IM Fell English",
    tag: "1672 Press",
    family: "var(--font-im-fell), Georgia, serif",
    category: "ancient",
    era: "1672 CE",
    origin: "Oxford University Press",
    note: "Digitized directly from the historic Fell Types donated by Bishop John Fell — complete with warm letterpress ink irregularity.",
  },
  {
    id: "forum",
    label: "Forum",
    tag: "Antiqua",
    family: "var(--font-forum), Georgia, serif",
    category: "ancient",
    era: "Antique Classical",
    origin: "Roman Architecture & Forums",
    note: "Calm Roman serif proportions with airy counters and chiseled hairlines that remain surprisingly serene in long prose.",
  },
  {
    id: "cardo",
    label: "Cardo",
    tag: "Aldine",
    family: "var(--font-cardo), Georgia, serif",
    category: "ancient",
    era: "c. 1499",
    origin: "Venetian Renaissance",
    note: "A scholarly classicist’s serif rooted in Aldus Manutius’s printing house — built for annotated editions, Latin, and ancient philosophy.",
  },
  {
    id: "texturina",
    label: "Texturina",
    tag: "Textura",
    family: "var(--font-texturina), Georgia, serif",
    category: "ancient",
    era: "High Medieval",
    origin: "Calligraphic Textura Quadrata",
    note: "Blends angular Gothic rhythm with modern optical balance so even blackletter-inspired paragraphs read effortlessly.",
  },
  {
    id: "almendra",
    label: "Almendra",
    tag: "Chancery",
    family: "var(--font-almendra), Georgia, serif",
    category: "ancient",
    era: "c. 15th c.",
    origin: "Late Gothic Chancery Hand",
    note: "Poetic diagonal strokes and tapered curves bridging medieval illuminated manuscripts and Renaissance humanism.",
  },
  {
    id: "cormorant-unicase",
    label: "Cormorant Unicase",
    tag: "Unicase",
    family: "var(--font-unicase), Georgia, serif",
    category: "ancient",
    era: "Byzantine Echo",
    origin: "Classical Mixed-Case Inscription",
    note: "Pairs minuscule silhouettes at capital height for dramatic, museum-plaque rhythm and timeless editorial authority.",
  },

  // Editorial & Modern Studio Collection
  {
    id: "eb-garamond",
    label: "EB Garamond",
    tag: "Journal",
    family: "var(--font-journal), Georgia, serif",
    category: "editorial",
    era: "16th c. Revival",
    origin: "Claude Garamont, Paris",
    note: "Graceful Old-Style humanist book serif tuned for sustained evening reading and marginalia.",
  },
  {
    id: "spectral",
    label: "Spectral",
    tag: "Default",
    family: "var(--font-spectral), Georgia, serif",
    category: "editorial",
    era: "Contemporary",
    origin: "Production Type, Paris",
    note: "Designed specifically for crisp, screen-native longform essays without losing literary warmth.",
  },
  {
    id: "cormorant",
    label: "Cormorant Garamond",
    tag: "Display",
    family: "var(--font-cormorant), Georgia, serif",
    category: "editorial",
    era: "Contemporary",
    origin: "Christian Thalmann",
    note: "High-contrast lyrical Garamond revival with sweeping italics suited to art catalogs and essays.",
  },
  {
    id: "playfair",
    label: "Playfair Display",
    tag: "Site Serif",
    family: "var(--font-serif), Georgia, serif",
    category: "editorial",
    era: "18th c. Transitional",
    origin: "Enlightenment Broadsheets",
    note: "Sharp ball terminals and generous x-height echoing Baskerville and Scotch Roman title pages.",
  },
  {
    id: "bricolage",
    label: "Bricolage Grotesque",
    tag: "Site Display",
    family: "var(--font-display), system-ui, sans-serif",
    category: "editorial",
    era: "Neo-Grotesque",
    origin: "French & British Foundry Roots",
    note: "Expressive contemporary display grotesque with subtle ink traps and unmistakable warmth.",
  },
  {
    id: "inter",
    label: "Inter",
    tag: "Site Body",
    family: "var(--font-body), system-ui, sans-serif",
    category: "editorial",
    era: "Modern UI",
    origin: "Rasmus Andersson",
    note: "Neutral high-legibility sans engineered for crisp interfaces, tables, and dense reading.",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    tag: "Geometric",
    family: "var(--font-space), system-ui, sans-serif",
    category: "editorial",
    era: "Modern",
    origin: "Florian Karsten",
    note: "Proportional grotesque with idiosyncratic terminals that anchor technical notebooks and labs.",
  },
  {
    id: "lato",
    label: "Lato",
    tag: "Humanist",
    family: "var(--font-lato), system-ui, sans-serif",
    category: "editorial",
    era: "Modern",
    origin: "Łukasz Dziedzic",
    note: "Quiet semi-rounded sans that feels warm at headline sizes and invisible in long paragraphs.",
  },
  {
    id: "caveat",
    label: "Caveat",
    tag: "Signature",
    family: "var(--font-hand), cursive",
    category: "editorial",
    era: "Handwritten",
    origin: "Brush & Margin Script",
    note: "Natural variable handwriting used for signatures, annotations, and personal postcards.",
  },
  {
    id: "georgia",
    label: "Georgia",
    tag: "Classic Web",
    family: "Georgia, 'Times New Roman', serif",
    category: "editorial",
    era: "1993",
    origin: "Matthew Carter",
    note: "Sturdy screen-era transitional serif built to hold authority across every display density.",
  },
  {
    id: "courier",
    label: "Courier",
    tag: "Monospace",
    family: "'Courier New', Courier, monospace",
    category: "editorial",
    era: "1955",
    origin: "IBM Typewriter",
    note: "Fixed-width slab monospace for raw drafts, screenplays, field logs, and archival notes.",
  },
  {
    id: "system",
    label: "System default",
    tag: "Native",
    family: "system-ui, -apple-system, sans-serif",
    category: "editorial",
    era: "OS Native",
    origin: "Platform UI Stack",
    note: "Renders in your operating system’s native sans-serif for instant load and pure familiarity.",
  },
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
let historyBound = false;
let isRestoringHistory = false;
const listeners = new Set<(s: StudioSettings) => void>();

function buildStudioUrl(mode: StudioModeId, space: string): string {
  if (typeof window === "undefined") return "/";
  const url = new URL(window.location.href);
  if (mode === "classic") {
    url.searchParams.delete("mode");
    url.searchParams.delete("space");
    url.searchParams.delete("scene");
    url.searchParams.delete("studyTopic");
    url.searchParams.delete("essay");
    return url.pathname + url.search + url.hash;
  }
  url.hash = "";
  url.searchParams.set("mode", "studio");
  if (space === "home") {
    url.searchParams.delete("space");
  } else {
    url.searchParams.set("space", space);
  }
  if (space !== "study") url.searchParams.delete("studyTopic");
  if (space !== "writing") url.searchParams.delete("essay");
  return url.pathname + url.search + url.hash;
}

function handleStudioPopState(ev: PopStateEvent): void {
  if (typeof window === "undefined") return;
  isRestoringHistory = true;
  try {
    const sp = new URLSearchParams(window.location.search);
    const st = ev.state as {
      __shuvStudio?: boolean;
      mode?: StudioModeId;
      space?: string;
    } | null;

    const nextMode: StudioModeId =
      st?.__shuvStudio && st.mode
        ? st.mode
        : sp.get("mode") === "studio" ||
            Boolean(sp.get("space")) ||
            Boolean(sp.get("scene"))
          ? "studio"
          : "classic";

    const nextSpace =
      (st?.__shuvStudio && st.space) || sp.get("space")?.trim() || "home";

    if (nextMode !== memorySettings.mode) {
      const nextSettings = sanitizeStudioSettings({
        ...memorySettings,
        mode: nextMode,
      });
      emit(nextSettings);
    }

    if (nextSpace !== memorySpace) {
      memorySpace = nextSpace;
      if (typeof document !== "undefined") {
        document.documentElement.dataset.studioSpace = nextSpace;
      }
      try {
        if (nextSpace === "home") {
          window.localStorage.removeItem(SPACE_STORAGE_KEY);
        } else {
          window.localStorage.setItem(SPACE_STORAGE_KEY, nextSpace);
        }
      } catch {
        /* ignore */
      }
      spaceListeners.forEach((cb) => cb(memorySpace));
    }

    window.dispatchEvent(new CustomEvent("shuv-studio-popstate"));
  } finally {
    isRestoringHistory = false;
  }
}

function ensureHistoryListener(): void {
  if (historyBound || typeof window === "undefined") return;
  historyBound = true;
  window.addEventListener("popstate", handleStudioPopState);
}

function mergeHistoryState(
  extra: Record<string, unknown>
): Record<string, unknown> {
  const existing =
    typeof window !== "undefined" &&
    window.history.state &&
    typeof window.history.state === "object"
      ? (window.history.state as Record<string, unknown>)
      : {};
  return {
    ...existing,
    __NA: true,
    ...extra,
  };
}

function stampInitialHistoryEntry(): void {
  if (typeof window === "undefined") return;
  const run = () => {
    try {
      const nextState = mergeHistoryState({
        __shuvStudio: true,
        mode: memorySettings.mode,
        space: memorySpace,
      });
      const nextUrl =
        window.location.pathname === "/" && !loadedFromShareUrl
          ? buildStudioUrl(memorySettings.mode, memorySpace)
          : window.location.pathname + window.location.search + window.location.hash;
      window.history.replaceState(nextState, "", nextUrl);
    } catch {
      /* ignore */
    }
  };
  const st = window.history.state as { __NA?: boolean } | null;
  if (st?.__NA) {
    run();
  } else {
    // Wait for Next.js App Router useEffect to stamp __NA & __PRIVATE_NEXTJS_INTERNALS_TREE first
    window.setTimeout(run, 0);
  }
}

function syncModeHistoryIfChanged(
  prevMode: StudioModeId,
  nextMode: StudioModeId
): void {
  if (
    typeof window === "undefined" ||
    isRestoringHistory ||
    nextMode === prevMode ||
    window.location.pathname !== "/"
  ) {
    return;
  }
  try {
    const nextUrl = buildStudioUrl(nextMode, memorySpace);
    const currentRel =
      window.location.pathname + window.location.search + window.location.hash;
    const nextState = mergeHistoryState({
      __shuvStudio: true,
      mode: nextMode,
      space: memorySpace,
    });
    if (nextUrl === currentRel) {
      window.history.replaceState(nextState, "", nextUrl);
    } else {
      window.history.pushState(nextState, "", nextUrl);
    }
  } catch {
    /* ignore */
  }
}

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

const SPACE_STORAGE_KEY = "shuv_studio_space_v1";

export function hydrateStudioSettings(): { settings: StudioSettings; fromShare: boolean } {
  if (hydrated || typeof window === "undefined") {
    return { settings: memorySettings, fromShare: loadedFromShareUrl };
  }
  hydrated = true;
  ensureHistoryListener();

  const sp = new URLSearchParams(window.location.search);
  const urlMode = sp.get("mode");
  const urlSpace = sp.get("space")?.trim();
  // Always honor explicit ?space= from the URL; default to "home" when absent so
  // stale localStorage from an older visit can never trap normal Chrome on a white/broken space.
  const initialSpace = urlSpace || "home";
  memorySpace = initialSpace;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.studioSpace = initialSpace;
  }
  if (!urlSpace) {
    try {
      window.localStorage.removeItem(SPACE_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  if (urlMode !== "classic") {
    try {
      const param = sp.get("scene");
      const fromUrl = decodeStudioParam(param);
      if (fromUrl) {
        loadedFromShareUrl = true;
        memorySettings = { ...fromUrl, showColumn: true };
        applyStudioCssVars(memorySettings);
        stampInitialHistoryEntry();
        return { settings: memorySettings, fromShare: true };
      }
    } catch {
      /* ignore */
    }
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      let parsedRaw: unknown = null;
      try {
        parsedRaw = JSON.parse(saved);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      if (parsedRaw) {
        const parsed = sanitizeStudioSettings(parsedRaw);
        const samePolarity =
          Boolean(parsed.columnBg && parsed.columnTextColor) &&
          isHexDark(parsed.columnBg) === isHexDark(parsed.columnTextColor);
        const base: StudioSettings = {
          ...parsed,
          // Always open fresh page loads on Botticelli's Nastagio degli Onesti, II
          // with the reading column visible (never trapped on showColumn:false or white-on-white).
          scene: DEFAULT_STUDIO_SETTINGS.scene,
          showColumn: true,
          columnBg: samePolarity ? "" : parsed.columnBg,
          columnTextColor: samePolarity ? "" : parsed.columnTextColor,
        };
        const next =
          urlMode === "classic"
            ? { ...base, mode: "classic" as const }
            : urlSpace || urlMode === "studio"
              ? { ...base, mode: "studio" as const }
              : base;
        memorySettings = next;
        if (
          parsed.scene !== DEFAULT_STUDIO_SETTINGS.scene ||
          !parsed.showColumn ||
          samePolarity ||
          (urlMode === "classic" && parsed.mode !== "classic")
        ) {
          try {
            if (isDefaultStudioSettings(next)) {
              window.localStorage.removeItem(STORAGE_KEY);
            } else {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            }
          } catch {
            /* ignore */
          }
        }
        applyStudioCssVars(next);
        stampInitialHistoryEntry();
        return { settings: next, fromShare: false };
      }
    }
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  if (urlMode === "classic") {
    memorySettings = { ...memorySettings, mode: "classic" };
  } else if (urlSpace || urlMode === "studio") {
    memorySettings = { ...memorySettings, mode: "studio" };
  }
  applyStudioCssVars(memorySettings);
  stampInitialHistoryEntry();
  return { settings: memorySettings, fromShare: false };
}

export function getStudioSettings(): StudioSettings {
  return memorySettings;
}

export function isLoadedFromShare(): boolean {
  return loadedFromShareUrl;
}

export function updateStudioSettings(patch: Partial<StudioSettings>): StudioSettings {
  ensureHistoryListener();
  const prevMode = memorySettings.mode;
  loadedFromShareUrl = false;
  const next = sanitizeStudioSettings({ ...memorySettings, ...patch });
  emit(next);
  if (patch.mode !== undefined) {
    syncModeHistoryIfChanged(prevMode, next.mode);
  }
  return next;
}

export function applyStudioPreset(preset: StudioPreset): StudioSettings {
  ensureHistoryListener();
  const prevMode = memorySettings.mode;
  loadedFromShareUrl = false;
  const next = sanitizeStudioSettings({
    ...DEFAULT_STUDIO_SETTINGS,
    ...preset.patch,
    mode: "studio",
  });
  emit(next);
  syncModeHistoryIfChanged(prevMode, next.mode);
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

export function setStudioSpace(
  spaceId: string,
  options?: { replace?: boolean; skipHistory?: boolean }
): void {
  ensureHistoryListener();
  const clean = spaceId.trim() || "home";
  const changed = clean !== memorySpace;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.studioSpace = clean;
  }
  if (typeof window !== "undefined") {
    try {
      if (clean === "home") {
        window.localStorage.removeItem(SPACE_STORAGE_KEY);
      } else {
        window.localStorage.setItem(SPACE_STORAGE_KEY, clean);
      }
      if (!isRestoringHistory && !options?.skipHistory) {
        const nextUrl = buildStudioUrl(memorySettings.mode, clean);
        const currentRel =
          window.location.pathname + window.location.search + window.location.hash;
        const nextState = mergeHistoryState({
          __shuvStudio: true,
          mode: memorySettings.mode,
          space: clean,
        });
        if (options?.replace || !changed) {
          if (nextUrl !== currentRel) {
            window.history.replaceState(nextState, "", nextUrl);
          }
        } else {
          window.history.pushState(nextState, "", nextUrl);
        }
      }
    } catch {
      /* ignore */
    }
  }
  if (!changed) return;
  memorySpace = clean;
  spaceListeners.forEach((cb) => cb(memorySpace));
  if (typeof window !== "undefined" && !isRestoringHistory) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

export function pushStudioQueryParam(
  key: "studyTopic" | "essay",
  value: string | null,
  options?: { replace?: boolean }
): void {
  if (typeof window === "undefined" || isRestoringHistory) return;
  ensureHistoryListener();
  try {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", memorySettings.mode);
    if (memorySpace !== "home") {
      url.searchParams.set("space", memorySpace);
    } else {
      url.searchParams.delete("space");
    }
    if (value) {
      url.searchParams.set(key, value);
    } else {
      url.searchParams.delete(key);
    }
    const nextRel = url.pathname + url.search + url.hash;
    const currentRel =
      window.location.pathname + window.location.search + window.location.hash;
    if (nextRel === currentRel) return;
    const nextState = mergeHistoryState({
      __shuvStudio: true,
      mode: memorySettings.mode,
      space: memorySpace,
      [key]: value ?? undefined,
    });
    if (options?.replace) {
      window.history.replaceState(nextState, "", nextRel);
    } else {
      window.history.pushState(nextState, "", nextRel);
    }
  } catch {
    /* ignore */
  }
}

export function subscribeStudioSpace(cb: (space: string) => void): () => void {
  spaceListeners.add(cb);
  return () => spaceListeners.delete(cb);
}
