"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  applyStudioPreset,
  buildStudioShareUrl,
  DEFAULT_STUDIO_SETTINGS,
  getCustomPhotoIdFromScene,
  getStudioSettings,
  getStudioSpace,
  hydrateStudioSettings,
  isHexDark,
  resetStudioSettings,
  setStudioSpace,
  STUDIO_PRESETS,
  STUDIO_SHADERS,
  STUDIO_TYPEFACES,
  subscribeStudio,
  subscribeStudioSpace,
  updateStudioSettings,
  type StudioSettings,
  type StudioShaderId,
} from "@/lib/scene-studio";
import { STUDIO_SCENES } from "@/lib/studio-scenes";
import { StudioColorPicker } from "@/components/studio-color-picker";
import { StudioSocialRail } from "@/components/studio-social-rail";
import { RulerLiquidGlass } from "@/components/ruler-liquid-glass";
import {
  addCustomPhotoFiles,
  getCustomPhotos,
  hydrateCustomPhotos,
  isImageFile,
  removeCustomPhoto,
  subscribeCustomPhotos,
  type CustomPhoto,
} from "@/lib/custom-photos";
import {
  getSeasonState,
  previewSeason,
  resetSeason,
  subscribeSeason,
  type SeasonId,
  type SeasonState,
} from "@/lib/season";
import { socials } from "@/data/content";
import { PERSONAL_HEADINGS } from "@/data/personal-life";
import { LEFT_RAIL_HUBS, type SpaceSubItem } from "@/data/studio-spaces";
import { SiteStarButton } from "@/components/site-star-button";

type StudioTab = "wallpaper" | "column";

const SEASON_OPTIONS: ReadonlyArray<{ id: "auto" | SeasonId; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "winter", label: "Winter" },
  { id: "spring", label: "Spring" },
  { id: "monsoon", label: "Monsoon" },
  { id: "autumn", label: "Autumn" },
  { id: "clear", label: "Clear" },
];

const TOTAL_RULER_TICKS = PERSONAL_HEADINGS.length;

const RAIL_ICON_SRC: Record<string, string> = {
  study: "/images/rail-icons/study.svg",
  writing: "/images/rail-icons/writing.svg",
  "public-thinking": "/images/rail-icons/public-thinking.svg",
  art: "/images/rail-icons/art.svg",
  playground: "/images/rail-icons/playground.png",
  explorations: "/images/rail-icons/explorations.svg",
  tools: "/images/rail-icons/tools.svg",
  podcasts: "/images/rail-icons/podcasts.svg",
  "pg-essays": "/images/rail-icons/pg-essays.svg",
  music: "/images/rail-icons/music.svg",
};

function RailHubIcon({ id }: { id: string }) {
  const iconSrc = RAIL_ICON_SRC[id];
  if (iconSrc) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={iconSrc}
        alt=""
        width={22}
        height={22}
        draggable={false}
        decoding="async"
        aria-hidden="true"
        className="size-[24px] select-none object-contain transition-transform duration-150 group-hover:scale-110"
      />
    );
  }

  if (id === "home") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4.5v-5.5a2.5 2.5 0 00-5 0V21H5a1 1 0 01-1-1v-9.5z" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <circle cx="6.5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="17.5" cy="12" r="1.6" />
    </svg>
  );
}

/** High-contrast, isolated Typeface picker with a butter-smooth GPU sliding hover capsule. */
function StudioTypefaceList({
  selectedId,
  reduced,
  onSelect,
}: {
  selectedId: string;
  reduced: boolean | null;
  onSelect: (id: (typeof STUDIO_TYPEFACES)[number]["id"]) => void;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [pillRect, setPillRect] = useState<{ top: number; height: number }>({
    top: 0,
    height: 32,
  });
  const listRef = useRef<HTMLDivElement>(null);

  const restoreSelectedFont = useCallback(() => {
    setHoverIdx(null);
    if (typeof document === "undefined") return;
    const selected =
      STUDIO_TYPEFACES.find((t) => t.id === selectedId) ?? STUDIO_TYPEFACES[0];
    document.documentElement.style.setProperty("--studio-reading-font", selected.family);
  }, [selectedId]);

  useEffect(() => {
    return () => {
      if (typeof document === "undefined") return;
      const selected =
        STUDIO_TYPEFACES.find((t) => t.id === getStudioSettings().typeface) ??
        STUDIO_TYPEFACES[0];
      document.documentElement.style.setProperty("--studio-reading-font", selected.family);
    };
  }, []);

  const previewAt = (idx: number, el: HTMLButtonElement) => {
    const tf = STUDIO_TYPEFACES[idx];
    if (!tf) return;
    setHoverIdx(idx);
    setPillRect({ top: el.offsetTop, height: el.offsetHeight });
    if (typeof document !== "undefined") {
      document.documentElement.style.setProperty("--studio-reading-font", tf.family);
    }
  };

  const hoveredTf = hoverIdx !== null ? STUDIO_TYPEFACES[hoverIdx] : null;
  const isPreviewing = Boolean(hoveredTf && hoveredTf.id !== selectedId);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
          Typeface
        </p>
        <span
          className={`font-mono text-[8.5px] uppercase tracking-[0.14em] text-ink transition-opacity duration-150 ${
            isPreviewing ? "opacity-100" : "opacity-0"
          }`}
        >
          Previewing
        </span>
      </div>

      <div
        ref={listRef}
        className="relative space-y-0.5 pt-0.5"
        onMouseLeave={restoreSelectedFont}
      >
        {/* Single GPU-composited sliding hover capsule — zero jitter, zero full-panel re-renders */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 rounded-lg bg-ink/[0.07] will-change-transform"
          style={{
            height: `${pillRect.height}px`,
            transform: `translate3d(0, ${pillRect.top}px, 0)`,
            opacity: hoverIdx !== null && STUDIO_TYPEFACES[hoverIdx]?.id !== selectedId ? 1 : 0,
            transition: reduced
              ? "opacity 100ms ease"
              : "transform 135ms cubic-bezier(0.22, 1, 0.36, 1), height 135ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms ease",
          }}
        />

        {STUDIO_TYPEFACES.map((tf, idx) => {
          const active = selectedId === tf.id;
          const hovering = hoverIdx === idx && !active;
          return (
            <button
              key={tf.id}
              type="button"
              onMouseEnter={(e) => previewAt(idx, e.currentTarget)}
              onFocus={(e) => previewAt(idx, e.currentTarget)}
              onBlur={restoreSelectedFont}
              onClick={() => {
                setHoverIdx(null);
                onSelect(tf.id);
              }}
              aria-pressed={active}
              style={{ fontFamily: tf.family }}
              className={`relative z-[1] flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13.5px] transition-colors duration-150 ${
                active
                  ? "bg-ink/[0.10] font-semibold text-ink ring-1 ring-ink/15"
                  : hovering
                    ? "text-ink"
                    : "text-soft hover:text-ink"
              }`}
            >
              <span
                className="flex min-w-0 items-center gap-2 transition-transform duration-150 ease-out"
                style={{ transform: hovering ? "translate3d(3px, 0, 0)" : "translate3d(0, 0, 0)" }}
              >
                <span className="truncate">{tf.label}</span>
                {tf.tag && (
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] transition-colors duration-150 ${
                      active || hovering
                        ? "bg-ink/[0.12] text-ink"
                        : "bg-ink/[0.06] text-muted"
                    }`}
                  >
                    {tf.tag}
                  </span>
                )}
              </span>
              {active && (
                <span
                  className="shrink-0 font-mono text-[11px] text-ink"
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Tactile filled-bar slider matching the reference Wallpaper Inspector. */
function StudioBarSlider({
  label,
  value,
  min,
  max,
  unit,
  defaultValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  defaultValue: number;
  onChange: (n: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div
      className={`group relative h-[32px] w-full overflow-hidden rounded-[9px] border transition-colors duration-150 ${
        dragging
          ? "border-ink bg-bg"
          : "border-line bg-bg/95 hover:border-muted"
      }`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 transition-[background-color,width] duration-75 ${
          dragging ? "bg-ink/20" : "bg-panel"
        }`}
        style={{ width: `${pct}%` }}
      />
      <div className="pointer-events-none relative z-[1] flex h-full items-center justify-between px-2.5 text-[11px]">
        <span
          className={`font-medium transition-colors ${
            dragging ? "text-ink" : "text-ink/90 group-hover:text-ink"
          }`}
        >
          {label}
        </span>
        <span
          className={`origin-right font-mono text-[10.5px] font-medium tabular-nums transition-transform duration-150 ${
            dragging ? "scale-105 text-ink" : "text-ink/90"
          }`}
        >
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(defaultValue)}
        className="studio-range-native absolute inset-0 z-[2] size-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

/** Live shader preview card rendering the active wallpaper with each shader. */
function ShaderCardPreview({
  thumbUrl,
  shader,
}: {
  thumbUrl: string;
  shader: StudioShaderId;
}) {
  if (shader === "paper") {
    return (
      <span
        className="relative grid h-14 w-full place-items-center overflow-hidden rounded-lg p-2"
        style={{
          backgroundColor: "#d5dce3",
          backgroundImage:
            "radial-gradient(rgba(15,23,42,0.16) 0.7px, transparent 0.7px)",
          backgroundSize: "4px 4px",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbUrl}
          alt=""
          className="h-full w-4/5 object-cover shadow-[0_3px_10px_rgba(0,0,0,0.28)]"
        />
      </span>
    );
  }

  return (
    <span className="relative block h-14 w-full overflow-hidden rounded-lg bg-[#0d1118]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumbUrl}
        alt=""
        className={`size-full object-cover ${
          shader === "halftone" ? "contrast-150 saturate-125" : ""
        }`}
      />
      {shader === "fluted" && (
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.34) 0px, rgba(0,0,0,0.45) 4px, rgba(255,255,255,0.22) 7px)",
            backdropFilter: "blur(1.5px)",
          }}
        />
      )}
      {shader === "halftone" && (
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgba(16,16,18,0.82) 1.35px, rgba(244,240,232,0.22) 1.35px)",
            backgroundSize: "4px 4px",
          }}
        />
      )}
      {shader === "water" && (
        <span
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(168deg, rgba(186,230,253,0.24) 0px, transparent 5px, rgba(56,189,248,0.16) 10px, transparent 15px)",
          }}
        />
      )}
    </span>
  );
}

/**
 * Dual-Mode Scene & Studio Shell:
 * - Mode 1 (`classic`): Renders one minimal frosted "Studio Mode" trigger pill so the
 *   normal website remains 100% pure like before.
 * - Mode 2 (`studio`): Renders the exact 3-pane visual composition from the reference
 *   layout — Left Vertical Icon Rail + Scroll Tick Ruler, Centered Frosted Glass
 *   Reading Column (handled smoothly via CSS in globals.css), and Docked Right
 *   Wallpaper / Reading Column Inspector + Far-Right Vertical Strip.
 */
export function SceneStudio() {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [settings, setSettings] = useState<StudioSettings>(() => getStudioSettings());
  const [activeSpace, setActiveSpace] = useState<string>(() => getStudioSpace());
  const [panelOpen, setPanelOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    if (window.innerWidth < 1120) return false;
    try {
      const saved = window.sessionStorage.getItem("shuv_studio_panel");
      if (saved === "open") return true;
    } catch {
      /* ignore */
    }
    return false;
  });
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [mobileMenuTab, setMobileMenuTab] = useState<"chapters" | "spaces">("chapters");
  const [expandedMobileHub, setExpandedMobileHub] = useState<string | null>(null);
  const [openFlyout, setOpenFlyout] = useState<{ id: string; top: number } | null>(null);
  const [contactCopied, setContactCopied] = useState(false);
  const [tab, setTab] = useState<StudioTab>("wallpaper");
  const [customPhotos, setCustomPhotos] = useState<CustomPhoto[]>(() => getCustomPhotos());
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [dragOverDrawer, setDragOverDrawer] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [seasonState, setSeasonState] = useState<SeasonState>(() => getSeasonState());
  const [copied, setCopied] = useState(false);
  const [resetPulse, setResetPulse] = useState(0);
  const [scrollTickIdx, setScrollTickIdx] = useState(0);
  const [rulerOpen, setRulerOpen] = useState(false);
  const [hoveredTickIdx, setHoveredTickIdx] = useState<number | null>(null);
  const [webglRulerGlass, setWebglRulerGlass] = useState(false);
  const [rulerRowDark, setRulerRowDark] = useState<boolean[]>([]);
  const rulerTimerRef = useRef<number | null>(null);
  const rulerBoxRef = useRef<HTMLDivElement>(null);
  const rulerScrollRef = useRef<HTMLElement>(null);

  const openRuler = (idx?: number) => {
    if (rulerTimerRef.current !== null) {
      window.clearTimeout(rulerTimerRef.current);
      rulerTimerRef.current = null;
    }
    setRulerOpen(true);
    if (typeof idx === "number") setHoveredTickIdx(idx);
  };

  const closeRulerSoon = () => {
    if (rulerTimerRef.current !== null) {
      window.clearTimeout(rulerTimerRef.current);
    }
    rulerTimerRef.current = window.setTimeout(() => {
      rulerTimerRef.current = null;
      setRulerOpen(false);
      setHoveredTickIdx(null);
    }, 90);
  };

  useEffect(() => {
    return () => {
      if (rulerTimerRef.current !== null) {
        window.clearTimeout(rulerTimerRef.current);
      }
    };
  }, []);

  const isColDark = Boolean(settings.columnBg && isHexDark(settings.columnBg));
  const isHomeSpace = pathname === "/" && activeSpace === "home";
  const isCleanPaperSpace = pathname === "/" && activeSpace !== "home";
  const isShapeSpace =
    pathname === "/" &&
    (activeSpace === "playground" || activeSpace.startsWith("playground:"));
  const isNetflixSeriesSpace =
    pathname === "/" &&
    (activeSpace === "more:dark" || activeSpace === "more:sex-education");
  const isPublicThinkingSpace =
    pathname === "/" && activeSpace === "public-thinking";
  // Right customization toolbar & drawer belong strictly to the Home reading column.
  const hideRightChrome = !isHomeSpace;
  const isLightRail = isPublicThinkingSpace || (!isColDark && !isNetflixSeriesSpace);
  const railSurface = isNetflixSeriesSpace
    ? "border-white/[0.08] bg-[#181818] text-white/75"
    : isShapeSpace
      ? "border-[#3D372B]/[0.14] bg-[#F1E3C4]/95 text-[#3D372B] backdrop-blur-md"
      : isPublicThinkingSpace
        ? "border-black/[0.08] bg-white text-neutral-800"
      : isCleanPaperSpace
        ? isLightRail
          ? "border-black/[0.08] bg-white text-neutral-800"
          : "border-white/[0.1] bg-[#0e1016] text-white/85"
        : isLightRail
          ? "border-[#ddd8ce] bg-[#FAF8F4]/95 text-neutral-800 backdrop-blur-2xl"
          : "border-white/15 bg-[#0f1117]/90 text-white/85 backdrop-blur-2xl";
  const rightStripSurface = isLightRail
    ? "border-[#ddd8ce] bg-[#FAF8F4]/95 text-neutral-800 backdrop-blur-2xl"
    : "border-line bg-[#0f1117]/90 text-white/85 backdrop-blur-2xl";

  const toggleColumnPolarity = () => {
    if (isColDark) {
      updateStudioSettings({
        columnBg: "",
        columnTextColor: "",
        columnOpacity: 78,
        columnBlur: 14,
      });
    } else {
      updateStudioSettings({
        columnBg: "#0E1016",
        columnTextColor: "#FAFAFD",
        columnOpacity: 76,
        columnBlur: 14,
      });
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);

  // Hydrate persisted or shared `?scene=` settings + IndexedDB photos + active space on mount
  useEffect(() => {
    const res = hydrateStudioSettings();
    setSettings(res.settings);
    setActiveSpace(getStudioSpace());
    setSeasonState(getSeasonState());
    void hydrateCustomPhotos().then((rows) => setCustomPhotos(rows));

    const unsubStudio = subscribeStudio((next) => setSettings(next));
    const unsubSpace = subscribeStudioSpace((next) => setActiveSpace(next));
    const unsubPhotos = subscribeCustomPhotos((rows) => setCustomPhotos(rows));
    const unsubSeason = subscribeSeason((next) => setSeasonState(next));
    return () => {
      unsubStudio();
      unsubSpace();
      unsubPhotos();
      unsubSeason();
    };
  }, []);

  // Track Mode 2 panel open attribute on <html> for CSS centering math (Home only)
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.studioPanel =
      settings.mode === "studio" && isHomeSpace && panelOpen ? "open" : "closed";
    try {
      window.sessionStorage.setItem("shuv_studio_panel", panelOpen ? "open" : "closed");
    } catch {
      /* ignore */
    }
  }, [settings.mode, isHomeSpace, panelOpen]);

  // Track actual visible chapter on the Left Vertical Tick Ruler
  useEffect(() => {
    if (settings.mode !== "studio") return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (activeSpace !== "home") {
        setScrollTickIdx((prev) => (prev === 0 ? prev : 0));
        return;
      }
      // Left vertical tick ruler is hidden on mobile (<768px); skip forced layout
      // reads & SceneStudio re-renders during mobile touch scrolling unless drawer is open.
      if (window.innerWidth < 768 && !chaptersOpen) return;
      const line = window.innerHeight * 0.36;
      let curIdx = 0;
      for (let i = 0; i < PERSONAL_HEADINGS.length; i++) {
        const el = document.getElementById(PERSONAL_HEADINGS[i].id);
        if (el && el.getBoundingClientRect().top <= line) {
          curIdx = i;
        }
      }
      setScrollTickIdx((prev) => (prev === curIdx ? prev : curIdx));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [settings.mode, pathname, activeSpace, chaptersOpen]);

  // Gently keep active tick centered in resting ruler scroll without moving page scroll
  useEffect(() => {
    if (rulerOpen || settings.mode !== "studio" || activeSpace !== "home") return;
    const container = rulerScrollRef.current;
    if (!container) return;
    const activeBtn = container.querySelector<HTMLElement>("[data-active-tick='true']");
    if (!activeBtn) return;
    const targetTop = activeBtn.offsetTop - container.clientHeight / 2 + activeBtn.offsetHeight / 2;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  }, [scrollTickIdx, rulerOpen, settings.mode, activeSpace]);

  // Dismiss left-rail flyouts on click outside
  useEffect(() => {
    if (!openFlyout) return;
    const onDown = (e: MouseEvent) => {
      if (flyoutRef.current && !flyoutRef.current.contains(e.target as Node)) {
        const dock = (e.target as HTMLElement)?.closest("[data-rail-trigger]");
        if (!dock) setOpenFlyout(null);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [openFlyout]);

  // Keyboard shortcut Shift+S: enters Studio Mode from Classic, or toggles Right Panel in Studio
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (typing) return;

      if (
        e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        e.key.toLowerCase() === "s"
      ) {
        e.preventDefault();
        if (settings.mode === "classic") {
          updateStudioSettings({ mode: "studio" });
          setPanelOpen(isHomeSpace && window.innerWidth >= 1120);
        } else if (isHomeSpace) {
          setPanelOpen((v) => !v);
        }
      }
      if (e.key === "Escape") {
        setChaptersOpen(false);
        setOpenFlyout(null);
        setRulerOpen(false);
        setHoveredTickIdx(null);
        if (window.innerWidth < 1120) setPanelOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settings.mode, isHomeSpace]);

  const activeCustomId = getCustomPhotoIdFromScene(settings.scene);
  const activeCustomPhoto = activeCustomId
    ? customPhotos.find((p) => p.id === activeCustomId)
    : undefined;
  const activeSceneMeta = activeCustomId
    ? undefined
    : STUDIO_SCENES.find((sc) => sc.id === settings.scene);

  const previewThumbUrl =
    activeCustomPhoto?.thumbDataUrl ||
    activeSceneMeta?.thumb ||
    "/images/studio/thumbs/nastagio-ii.jpg";

  const processUploadFiles = async (files: FileList | File[]) => {
    const all = Array.from(files);
    if (all.length === 0) return;
    const valid = all.filter(isImageFile);
    if (valid.length === 0) {
      setUploadNotice("Choose JPG, PNG, WebP, or AVIF image files.");
      return;
    }
    setUploadNotice(null);
    setUploadingPhoto(true);
    try {
      const added = await addCustomPhotoFiles(valid);
      if (added.length > 0) {
        setTab("wallpaper");
        updateStudioSettings({ mode: "studio", scene: `custom:${added[0].id}` });
      }
    } catch {
      setUploadNotice("Could not process image. Try a smaller file.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      void processUploadFiles(files);
    }
    e.target.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverDrawer(false);
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      void processUploadFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveCustomPhoto = async (photoId: string) => {
    await removeCustomPhoto(photoId);
    if (settings.scene === `custom:${photoId}`) {
      updateStudioSettings({ scene: DEFAULT_STUDIO_SETTINGS.scene });
    }
  };

  const handleCopyLink = async () => {
    const url = buildStudioShareUrl(settings);
    if (!url) return;
    try {
      const u = new URL(url);
      window.history.replaceState(window.history.state, "", u.pathname + u.search + u.hash);
    } catch {
      /* ignore */
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleReset = () => {
    resetStudioSettings();
    resetSeason();
    setCopied(false);
    setResetPulse((p) => p + 1);
  };

  const handleSeasonPick = (id: "auto" | SeasonId) => {
    if (id === "auto") resetSeason();
    else previewSeason(id);
  };

  const selectSpace = (id: string) => {
    setOpenFlyout(null);
    setChaptersOpen(false);
    setRulerOpen(false);
    setHoveredTickIdx(null);
    if (id === "home" && typeof window !== "undefined" && window.innerWidth >= 1120) {
      setPanelOpen(true);
    }
    if (pathname !== "/") {
      const nextUrl =
        id === "home"
          ? "/?mode=studio"
          : `/?mode=studio&space=${encodeURIComponent(id)}`;
      setStudioSpace(id, { skipHistory: true });
      router.push(nextUrl);
      return;
    }
    setStudioSpace(id);
  };

  const handleCopyContact = async () => {
    const contactVal = socials.find((s) => s.label === "X")?.href ?? window.location.href;
    try {
      await navigator.clipboard.writeText(contactVal);
      setContactCopied(true);
      window.setTimeout(() => setContactCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  // =========================================================================
  // MODE 1 — Classic (Untouched Original Website + Subtle Studio Switch Pill)
  // =========================================================================
  if (settings.mode === "classic") {
    return (
      <button
        type="button"
        onClick={() => {
          updateStudioSettings({ mode: "studio" });
          setPanelOpen(true);
        }}
        aria-label="Switch to Studio Mode (Mode 2, Shift+S)"
        title="Studio Mode (Shift+S)"
        className="group fixed right-4 top-[74px] z-[60] grid size-10 place-items-center rounded-full border border-line/85 bg-panel/80 text-soft shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all hover:scale-105 hover:border-accent/60 hover:text-accent active:scale-95 sm:right-5 xl:left-5 xl:right-auto xl:top-1/2 xl:-translate-y-1/2"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M9 4v16M15 4v16" />
        </svg>
      </button>
    );
  }

  // =========================================================================
  // MODE 2 — Exact 3-Pane Split Studio Layout (Reference Screenshot)
  // =========================================================================
  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload custom background photos"
      />

      {/* PANE 1 (Far-Left): Minimal Vertical App & Space Dock (Desktop/Tablet md+) */}
      <aside
        aria-label="Studio navigation dock"
        className={`fixed inset-y-0 left-0 z-[62] hidden w-[48px] flex-col items-center border-r py-2.5 transition-colors md:flex ${railSurface}`}
      >
        {/* Top Monogram */}
        <button
          type="button"
          onClick={() => {
            selectSpace("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          aria-label="Home top"
          title="Suvendu"
          className={`grid size-8 shrink-0 place-items-center rounded-lg border font-serif text-sm font-semibold transition-colors ${
            isLightRail
              ? "border-black/15 bg-black/[0.04] text-neutral-900 hover:border-black/30 hover:bg-black/[0.08]"
              : "border-white/25 bg-white/10 text-white hover:border-white/50 hover:bg-white/20"
          }`}
        >
          S
        </button>

        {/* Left-Rail Hubs & Expandable Flyout Triggers */}
        <nav aria-label="Space navigation" className="mt-2.5 flex flex-1 flex-col items-center gap-1">
          {LEFT_RAIL_HUBS.map((hub) => {
            const isFlyout = hub.kind === "flyout";
            const isFlyoutOpen = openFlyout?.id === hub.id;
            const isCurrent =
              pathname === "/" &&
              (activeSpace === hub.id ||
                (isFlyout && activeSpace.startsWith(`${hub.id === "everything-else" ? "more" : hub.id}:`)));

            return (
              <div key={hub.id} className="flex flex-col items-center">
                <button
                  type="button"
                  data-rail-trigger="true"
                  aria-label={hub.label}
                  aria-haspopup={isFlyout ? "menu" : undefined}
                  aria-expanded={isFlyout ? isFlyoutOpen : undefined}
                  onClick={(e) => {
                    if (isFlyout) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setOpenFlyout((prev) =>
                        prev?.id === hub.id
                          ? null
                          : {
                              id: hub.id,
                              top: Math.max(12, Math.min(rect.top, window.innerHeight - (hub.scrollableFlyout ? 380 : 280))),
                            }
                      );
                    } else {
                      selectSpace(hub.id);
                    }
                  }}
                  className={`group relative grid size-[34px] place-items-center rounded-[10px] transition-colors ${
                    isCurrent
                      ? isLightRail
                        ? "bg-[#18181b] text-white shadow-sm"
                        : "bg-white/20 text-white shadow-sm"
                      : isFlyoutOpen
                        ? isLightRail
                          ? "bg-black/[0.08] text-black"
                          : "bg-white/[0.12] text-white"
                        : isLightRail
                          ? "text-[#2b2926] hover:bg-black/[0.06] hover:text-black"
                          : "text-white/75 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <RailHubIcon id={hub.id} />

                  {/* Submenu 5x5px bottom-right triangle cue */}
                  {isFlyout && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute bottom-1 right-1 h-0 w-0 border-b-[5px] border-l-[5px] border-l-transparent ${
                        isCurrent
                          ? "border-b-white/90"
                          : isLightRail
                            ? "border-b-black/55"
                            : "border-b-white/65"
                      }`}
                    />
                  )}

                  {/* Frosted dark hover tooltip (.toolbar-tip) */}
                  {!isFlyoutOpen && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-[calc(100%+12px)] z-[70] hidden -translate-x-1 whitespace-nowrap rounded-lg border border-white/15 bg-[#1c1c1e]/95 px-2.5 py-1 font-journal text-[12px] font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-150 group-hover:block group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-1.5 top-1/2 -translate-y-1/2 border-y-[4px] border-r-[6px] border-y-transparent border-r-[#1c1c1e]/95"
                      />
                      {hub.label}
                    </span>
                  )}
                </button>

                {hub.dividerAfter && (
                  <div
                    className={`my-1 h-px w-6 ${isLightRail ? "bg-black/10" : "bg-white/15"}`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}

          {/* Dedicated Music Visualizer Subpage */}
          <Link
            href="/music"
            aria-label="Music page"
            className={`group relative grid size-[34px] place-items-center rounded-[10px] transition-colors ${
              pathname === "/music"
                ? isLightRail
                  ? "bg-[#18181b] text-white shadow-sm"
                  : "bg-white/20 text-white shadow-sm"
                : isLightRail
                  ? "text-neutral-600 hover:bg-black/[0.05] hover:text-neutral-950"
                  : "text-white/65 hover:bg-white/15 hover:text-white"
            }`}
          >
            <RailHubIcon id="music" />
            <span
              role="tooltip"
              className="pointer-events-none absolute left-[calc(100%+12px)] z-[70] hidden -translate-x-1 whitespace-nowrap rounded-lg border border-white/15 bg-[#1c1c1e]/95 px-2.5 py-1 font-journal text-[12px] font-medium text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-150 group-hover:block group-hover:translate-x-0 group-hover:opacity-100"
            >
              <span
                aria-hidden="true"
                className="absolute -left-1.5 top-1/2 -translate-y-1/2 border-y-[4px] border-r-[6px] border-y-transparent border-r-[#1c1c1e]/95"
              />
              Music
            </span>
          </Link>
        </nav>

        {/* Pinned Bottom: Bespoke Social Icons + Rich Hover Popups + Theme + Mode Exit */}
        <div className="mt-auto flex flex-col items-center gap-1 pt-2">
          <StudioSocialRail
            isLightRail={isLightRail}
            isDarkChrome={isColDark || isNetflixSeriesSpace}
            contactCopied={contactCopied}
            onCopyContact={handleCopyContact}
          />

          <div className={`my-1 h-px w-5 ${isLightRail ? "bg-black/10" : "bg-white/15"}`} aria-hidden="true" />

          {/* Star button shown in left rail on non-Home spaces (where the right strip is hidden) */}
          {hideRightChrome && (
            <div className="mb-1">
              <SiteStarButton variant="rail" tooltipSide="right" />
            </div>
          )}

          {/* Reading Column White / Dark Toggle */}
          <button
            type="button"
            onClick={toggleColumnPolarity}
            aria-label={isColDark ? "Switch reading column to white" : "Switch reading column to dark"}
            title={isColDark ? "White reading column" : "Dark reading column"}
            className={`grid size-8 place-items-center rounded-lg transition-colors ${
              isLightRail
                ? "text-neutral-700 hover:bg-black/[0.06] hover:text-neutral-950"
                : "text-white/75 hover:bg-white/15 hover:text-white"
            }`}
          >
            {isColDark ? (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          {/* Back to Mode 1 (Normal Website) */}
          <button
            type="button"
            onClick={() => updateStudioSettings({ mode: "classic" })}
            aria-label="Switch back to Mode 1 (Normal site)"
            title="Mode 1 · Normal site"
            className={`grid size-8 place-items-center rounded-lg border transition-colors ${
              isLightRail
                ? "border-black/15 bg-black/[0.04] text-neutral-800 hover:bg-black/[0.09] hover:text-black"
                : "border-white/20 bg-white/10 text-white/85 hover:bg-white/25 hover:text-white"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="14" rx="2" />
              <path d="M8 21h8M12 18v3" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </aside>

      {/* Floating Left-Rail Flyout Sub-Menu Card (md+) */}
      <AnimatePresence>
        {openFlyout && (() => {
          const hub = LEFT_RAIL_HUBS.find((h) => h.id === openFlyout.id);
          if (!hub || !hub.subItems) return null;
          let lastGroup: string | undefined;
          return (
            <m.div
              ref={flyoutRef}
              role="menu"
              aria-label={`${hub.label} subsections`}
              initial={reduced ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? undefined : { opacity: 0, x: -6 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              style={{ top: `${openFlyout.top}px` }}
              className={`studio-chrome fixed left-[56px] z-[75] hidden min-w-[205px] max-w-[250px] flex-col rounded-xl border border-line/85 bg-bg/95 p-1.5 shadow-2xl backdrop-blur-2xl md:flex ${
                hub.scrollableFlyout ? "max-h-[360px] overflow-y-auto" : ""
              }`}
            >
              <div className="px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted">
                {hub.label}
              </div>
              {hub.subItems.map((sub: SpaceSubItem) => {
                const showGroup = sub.group && sub.group !== lastGroup;
                lastGroup = sub.group;
                const isSelected = activeSpace === sub.id;
                return (
                  <div key={sub.id}>
                    {showGroup && (
                      <div className="mt-1.5 border-t border-line/50 px-2.5 pt-1.5 pb-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/80">
                        {sub.group}
                      </div>
                    )}
                    {sub.externalUrl ? (
                      <a
                        href={sub.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        role="menuitem"
                        onClick={() => setOpenFlyout(null)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left font-journal text-[13.5px] leading-snug text-ink/85 transition-colors hover:bg-panel/80 hover:text-ink"
                      >
                        <span className="truncate">{sub.label}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => selectSpace(sub.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left font-journal text-[13.5px] leading-snug transition-colors ${
                          isSelected
                            ? "bg-accent/15 font-semibold text-accent"
                            : "text-ink/85 hover:bg-panel/80 hover:text-ink"
                        }`}
                      >
                        <span className="truncate">{sub.label}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </m.div>
          );
        })()}
      </AnimatePresence>

      {/* Left Vertical Tick Ruler (Home Journal only; hidden in full-page Art and sub-spaces) */}
      {activeSpace === "home" && pathname === "/" && (
      <div
        ref={rulerBoxRef}
        onMouseLeave={closeRulerSoon}
        className={`fixed bottom-4 left-[56px] top-4 hidden w-[282px] md:block ${
          rulerOpen ? "pointer-events-auto z-[70]" : "pointer-events-none z-[5]"
        }`}
      >
        {/* Pure crystal-transparent frosted blur layer beneath the WebGL2 3D optical bevel shader */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-2xl transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            webglRulerGlass
              ? "bg-transparent backdrop-blur-[12px] backdrop-saturate-[1.35]"
              : "border border-white/60 bg-white/30 shadow-2xl backdrop-blur-xl"
          } ${
            rulerOpen ? "translate-x-0 scale-100 opacity-100" : "-translate-x-2 scale-[0.985] opacity-0"
          }`}
        />

        {/* Real Mode 1 WebGL2 Apple Liquid Glass container + gliding 3D water-droplet lens */}
        <RulerLiquidGlass
          containerRef={rulerBoxRef}
          scrollRef={rulerScrollRef}
          open={rulerOpen}
          hoveredIdx={hoveredTickIdx}
          activeIdx={scrollTickIdx}
          onWebGLStateChange={setWebglRulerGlass}
          onRowDarkChange={setRulerRowDark}
        />

        <nav
          ref={rulerScrollRef}
          aria-label="Personal chapters"
          className="nav-strip scroll-contain relative z-10 flex h-full flex-col gap-1.5 overflow-y-auto overflow-x-hidden px-2.5 py-2.5"
        >
          {PERSONAL_HEADINGS.map((item, idx) => {
            const isActive = activeSpace === "home" && idx === scrollTickIdx;
            const isHovered = rulerOpen && hoveredTickIdx === idx;
            const isDarkRow = rulerRowDark[idx] ?? true;
            return (
              <button
                key={item.id}
                type="button"
                data-ruler-idx={idx}
                data-active-tick={isActive ? "true" : undefined}
                onMouseEnter={() => openRuler(idx)}
                onFocus={() => openRuler(idx)}
                onBlur={closeRulerSoon}
                onClick={() => {
                  if (activeSpace !== "home") {
                    selectSpace("home");
                    window.setTimeout(() => {
                      document
                        .getElementById(item.id)
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 90);
                  } else {
                    const targetEl = document.getElementById(item.id);
                    if (targetEl) {
                      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                    } else {
                      setScrollTickIdx(idx);
                    }
                  }
                }}
                className={`group relative flex w-full shrink-0 items-center gap-2.5 px-1 py-1.5 text-left focus-visible:outline-none ${
                  rulerOpen ? "pointer-events-auto" : "pointer-events-none"
                }`}
              >
                {/* Invisible 44px hover/click strip over the resting white tick line */}
                <span
                  aria-hidden="true"
                  className="pointer-events-auto absolute -inset-y-0.5 -left-1 w-[44px]"
                />

                {/* CSS fallback pill only when WebGL2 Liquid Glass is disabled */}
                {!webglRulerGlass && isHovered && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-5 right-0 rounded-xl border border-black/15 bg-white/90 shadow-md"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="relative z-10 flex w-5 shrink-0 items-center"
                >
                  <span
                    className={`block rounded-full transition-[width,background-color,box-shadow] duration-200 ease-out ${
                      rulerOpen
                        ? isHovered
                          ? "h-[1.5px] w-4 bg-black"
                          : isDarkRow
                            ? isActive
                              ? "h-[1.5px] w-5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.65)]"
                              : "h-[1px] w-3 bg-white/70"
                            : isActive
                              ? "h-[1.5px] w-5 bg-slate-900"
                              : "h-[1px] w-3 bg-slate-800/55"
                        : isActive
                          ? "h-[1.5px] w-5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                          : "h-[1px] w-3 bg-white/50"
                    }`}
                  />
                </span>
                <span
                  data-ruler-label="true"
                  data-active-label={isActive ? "true" : undefined}
                  className={`relative z-10 min-w-0 flex-1 origin-left truncate whitespace-nowrap px-2 py-0.5 font-journal text-[13.5px] leading-snug tracking-[0.005em] subpixel-antialiased transition-[opacity,transform,color] duration-[200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    rulerOpen
                      ? isHovered
                        ? "pointer-events-auto -translate-y-[1.5px] scale-[1.025] opacity-100"
                        : "pointer-events-auto translate-x-0 translate-y-0 scale-100 opacity-100"
                      : "pointer-events-none -translate-x-1.5 opacity-0"
                  } ${
                    isHovered
                      ? "font-semibold text-black"
                      : isDarkRow
                        ? isActive
                          ? "font-semibold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.65)]"
                          : "font-medium text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.65)]"
                        : isActive
                          ? "font-semibold text-black"
                          : "font-medium text-[#0f141e]"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
      )}

      {/* Mobile Chapter & Left-Rail Spaces Drawer (< md) */}
      <AnimatePresence>
        {chaptersOpen && pathname !== "/music" && (
          <>
            <div
              className="fixed inset-0 z-[58] bg-black/35 backdrop-blur-[1px] md:hidden"
              onClick={() => setChaptersOpen(false)}
              aria-hidden="true"
            />
            <m.nav
              aria-label="Jump to chapter or space"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: 14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="studio-chrome scroll-contain fixed inset-x-3 bottom-[max(4.7rem,calc(env(safe-area-inset-bottom)+4.1rem))] z-[60] flex max-h-[min(70dvh,520px)] flex-col overflow-hidden rounded-2xl border border-line/80 bg-bg/95 shadow-2xl backdrop-blur-2xl md:hidden"
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line/60 px-3 py-2">
                <div className="grid grid-cols-2 rounded-full border border-line/70 bg-panel/60 p-0.5">
                  <button
                    type="button"
                    onClick={() => setMobileMenuTab("chapters")}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      mobileMenuTab === "chapters"
                        ? "bg-bg font-semibold text-ink shadow-sm"
                        : "text-muted"
                    }`}
                  >
                    Chapters · {PERSONAL_HEADINGS.length}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileMenuTab("spaces")}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      mobileMenuTab === "spaces"
                        ? "bg-bg font-semibold text-ink shadow-sm"
                        : "text-muted"
                    }`}
                  >
                    Spaces · {LEFT_RAIL_HUBS.length}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setChaptersOpen(false)}
                  className="rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-soft hover:text-ink"
                >
                  Close
                </button>
              </div>
              <div className="scroll-contain flex-1 space-y-0.5 overflow-y-auto p-2">
                {mobileMenuTab === "chapters" ? (
                  PERSONAL_HEADINGS.map((item, idx) => {
                    const isActive = activeSpace === "home" && idx === scrollTickIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (activeSpace !== "home") {
                            selectSpace("home");
                            window.setTimeout(() => {
                              document
                                .getElementById(item.id)
                                ?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }, 90);
                          } else {
                            setChaptersOpen(false);
                            const targetEl = document.getElementById(item.id);
                            if (targetEl) {
                              targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                            } else {
                              setScrollTickIdx(idx);
                            }
                          }
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left font-journal text-[14px] leading-snug transition-colors ${
                          isActive
                            ? "bg-accent/15 font-semibold text-accent"
                            : "text-ink/85 hover:bg-panel/70"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            isActive ? "bg-accent" : "bg-current opacity-30"
                          }`}
                        />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      </button>
                    );
                  })
                ) : (
                  LEFT_RAIL_HUBS.map((hub) => {
                    const isExpanded = expandedMobileHub === hub.id;
                    const isCurrent = activeSpace === hub.id;
                    return (
                      <div key={hub.id} className="rounded-xl">
                        <button
                          type="button"
                          onClick={() => {
                            if (hub.kind === "flyout") {
                              setExpandedMobileHub(isExpanded ? null : hub.id);
                            } else {
                              selectSpace(hub.id);
                            }
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left font-journal text-[14px] transition-colors ${
                            isCurrent
                              ? "bg-accent/15 font-semibold text-accent"
                              : "text-ink/90 hover:bg-panel/70"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <RailHubIcon id={hub.id} />
                            <span>{hub.label}</span>
                          </span>
                          {hub.subItems && (
                            <span className="font-mono text-[10px] opacity-60">
                              {isExpanded ? "−" : `+ ${hub.subItems.length}`}
                            </span>
                          )}
                        </button>
                        {hub.subItems && isExpanded && (
                          <div className="mb-1 ml-6 space-y-0.5 border-l border-line/60 pl-2.5">
                            {hub.subItems.map((sub) =>
                              sub.externalUrl ? (
                                <a
                                  key={sub.id}
                                  href={sub.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => setChaptersOpen(false)}
                                  className="block w-full rounded-lg px-2 py-1 text-left font-journal text-[13px] text-soft transition-colors hover:bg-panel/70 hover:text-ink"
                                >
                                  {sub.label}
                                </a>
                              ) : (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => selectSpace(sub.id)}
                                  className={`block w-full rounded-lg px-2 py-1 text-left font-journal text-[13px] transition-colors ${
                                    activeSpace === sub.id
                                      ? "bg-accent/15 font-semibold text-accent"
                                      : "text-soft hover:bg-panel/70 hover:text-ink"
                                  }`}
                                >
                                  {sub.label}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </m.nav>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Compact Bottom Bar (< md) */}
      <div className="studio-chrome fixed inset-x-2.5 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-[60] flex items-center justify-between gap-1 rounded-2xl border border-line/85 bg-bg/[0.97] px-2 py-1.5 shadow-xl md:hidden">
        <button
          type="button"
          onClick={() => updateStudioSettings({ mode: "classic" })}
          aria-label="Back to Normal Site"
          className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-line/80 bg-panel/70 px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink"
        >
          <span aria-hidden="true">←</span>
          <span>Normal</span>
        </button>
        <div className="flex items-center gap-1">
          {pathname !== "/music" && (
            <button
              type="button"
              onClick={() => {
                setPanelOpen(false);
                if (activeSpace !== "home") {
                  setMobileMenuTab("spaces");
                }
                setChaptersOpen((v) => !v);
              }}
              aria-expanded={chaptersOpen}
              aria-label={activeSpace === "art" ? "Open spaces menu" : "Jump to chapters"}
              className={`inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                chaptersOpen
                  ? "border-accent/60 bg-accent/15 text-accent"
                  : "border-line/80 bg-panel/70 text-soft"
              }`}
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M2.5 4.5h11M2.5 8h8.5M2.5 11.5h11" strokeLinecap="round" />
              </svg>
              <span>{activeSpace === "art" ? "Spaces" : "Index"}</span>
            </button>
          )}
          <Link
            href={pathname === "/music" ? "/" : "/music"}
            onClick={() => {
              setChaptersOpen(false);
              setPanelOpen(false);
            }}
            className="grid h-10 shrink-0 place-items-center rounded-xl border border-line/80 bg-panel/70 px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-soft"
          >
            {pathname === "/music" ? "Home" : "Music"}
          </Link>
          <SiteStarButton variant="mobile" />
          <button
            type="button"
            onClick={toggleColumnPolarity}
            aria-label={isColDark ? "Switch reading column to white" : "Switch reading column to dark"}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-line/80 bg-panel/70 text-ink"
          >
            {isColDark ? "☀" : "☾"}
          </button>
          {!hideRightChrome && (
            <button
              type="button"
              onClick={() => {
                setChaptersOpen(false);
                setPanelOpen((v) => !v);
              }}
              className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-accent px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-bg"
            >
              {panelOpen ? "Done" : "Studio"}
            </button>
          )}
        </div>
      </div>

      {/* PANE 2 (Far-Right): Thin Control Icon Strip (Home reading column only) */}
      {!hideRightChrome && (
      <aside
        aria-label="Studio toolbar strip"
        className={`studio-chrome fixed inset-y-0 right-0 z-[61] hidden w-[44px] flex-col items-center border-l py-3 transition-colors md:flex ${rightStripSurface}`}
      >
        <m.button
          type="button"
          whileTap={reduced ? undefined : { scale: 0.9 }}
          onClick={() => setPanelOpen((v) => !v)}
          aria-label={panelOpen ? "Collapse Studio panel" : "Expand Studio panel"}
          title={panelOpen ? "Collapse panel (Shift+S)" : "Open panel (Shift+S)"}
          className={`grid size-8 place-items-center rounded-lg border transition-colors ${
            panelOpen
              ? "border-accent/55 bg-accent/15 text-accent"
              : "border-line/80 bg-panel/70 text-soft hover:border-accent/50 hover:text-ink"
          }`}
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M18.4 2.6a2.1 2.1 0 013 3L9.5 17.5l-4 1 1-4L18.4 2.6z" strokeLinejoin="round" />
            <path d="M4 20h16" strokeLinecap="round" />
          </svg>
        </m.button>

        <div className="mt-4 flex flex-col items-center gap-2">
          <m.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.9 }}
            onClick={() => {
              setPanelOpen(true);
              setTab("wallpaper");
            }}
            title="Wallpaper & Shaders"
            aria-label="Wallpaper tab"
            className={`grid size-8 place-items-center rounded-lg transition-colors ${
              panelOpen && tab === "wallpaper"
                ? "bg-panel text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9.5" r="1.5" />
              <path d="M21 15l-5-5L5 20" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </m.button>

          <m.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.9 }}
            onClick={() => {
              setPanelOpen(true);
              setTab("column");
            }}
            title="Reading column & Mode"
            aria-label="Reading column tab"
            className={`grid size-8 place-items-center rounded-lg transition-colors ${
              panelOpen && tab === "column"
                ? "bg-panel text-ink shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
            </svg>
          </m.button>

          <m.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.9 }}
            onClick={() => fileInputRef.current?.click()}
            title="Add your photos"
            aria-label="Add your photos"
            className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:text-accent"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
          </m.button>
        </div>

        <div className="mt-auto flex flex-col items-center gap-2">
          <SiteStarButton variant="rail" />
          <button
            type="button"
            onClick={() => updateStudioSettings({ mode: "classic" })}
            title="Exit to Mode 1 (Normal site)"
            aria-label="Exit to Mode 1"
            className="grid size-8 place-items-center rounded-lg border border-line/80 bg-panel/60 text-soft transition-colors hover:border-accent/55 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </aside>
      )}

      {/* PANE 3 (Right-Docked on Desktop >=1120px, Overlay Drawer on Mobile/Tablet <1120px) */}
      <AnimatePresence>
        {panelOpen && !hideRightChrome && (
          <>
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[58] bg-black/30 backdrop-blur-[1px] min-[1120px]:hidden"
              onClick={() => setPanelOpen(false)}
              aria-hidden="true"
            />
            <m.aside
              role="dialog"
              aria-label="Wallpaper and Reading Column Studio"
              initial={reduced ? { opacity: 0 } : { opacity: 0, x: 22 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: 18 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverDrawer(true);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget === e.target) setDragOverDrawer(false);
              }}
              onDrop={handleDrop}
              style={{
                backgroundColor: isColDark
                  ? "rgba(15, 17, 23, 0.96)"
                  : "rgba(250, 248, 244, 0.97)",
              }}
              className={`studio-chrome scroll-contain fixed inset-x-3 bottom-[max(4rem,env(safe-area-inset-bottom))] z-[60] flex max-h-[min(74dvh,560px)] flex-col overflow-hidden rounded-2xl border shadow-[0_24px_60px_-20px_rgba(0,0,0,0.22)] backdrop-blur-2xl md:inset-y-0 md:left-auto md:right-[44px] md:bottom-0 md:max-h-none md:w-[272px] md:rounded-none md:border-y-0 md:border-r-0 ${
                dragOverDrawer
                  ? "border-ink ring-2 ring-ink/35"
                  : "border-line"
              }`}
            >
              {/* Top 2-Tab Pill Switcher — real GPU translateX capsule (works inside domAnimation strict) */}
              <div className="flex shrink-0 items-center gap-1.5 px-3 pt-3 pb-2.5">
                <div
                  role="tablist"
                  aria-label="Studio mode tabs"
                  className="relative grid flex-1 grid-cols-2 rounded-full border border-line bg-panel p-0.5"
                >
                  <m.span
                    aria-hidden="true"
                    animate={{ x: tab === "wallpaper" ? "0%" : "100%" }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 430, damping: 34, mass: 0.72 }
                    }
                    className={`pointer-events-none absolute bottom-0.5 left-0.5 top-0.5 w-[calc(50%-2px)] rounded-full shadow-sm will-change-transform ${
                      isColDark ? "bg-[#262a36]" : "bg-white ring-1 ring-black/[0.06]"
                    }`}
                  />
                  {(
                    [
                      ["wallpaper", "Wallpaper"],
                      ["column", "Reading column"],
                    ] as const
                  ).map(([id, label]) => {
                    const active = tab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setTab(id)}
                        className={`relative z-[1] rounded-full py-1.5 text-[11px] font-semibold transition-colors duration-200 ${
                          active ? "text-ink" : "text-soft hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close Studio panel"
                  className="hidden size-7 shrink-0 place-items-center rounded-full border border-line bg-panel text-xs text-ink transition-colors hover:bg-bg md:inline-grid min-[1120px]:hidden"
                >
                  ×
                </button>
              </div>

            {/* Scrollable Body — directional slide between Wallpaper & Reading column */}
            <div className="scroll-contain flex-1 overflow-x-hidden overflow-y-auto px-3 pb-3">
              <AnimatePresence mode="wait" initial={false}>
                {tab === "wallpaper" ? (
                  <m.div
                    key="inspector-tab-wallpaper"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, x: -10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-3.5"
                  >
                  {/* Compact 6 Classic Preset Pills */}
                  <div className="grid grid-cols-3 gap-1.5" aria-label="Quick presets">
                    {STUDIO_PRESETS.map((preset) => {
                      const activePreset =
                        settings.scene === preset.patch.scene &&
                        settings.shader === (preset.patch.shader ?? settings.shader);
                      return (
                        <m.button
                          key={preset.id}
                          type="button"
                          whileTap={reduced ? undefined : { scale: 0.93 }}
                          onClick={() => applyStudioPreset(preset)}
                          aria-pressed={activePreset}
                          className={`truncate rounded-full border px-1.5 py-1 text-center font-mono text-[9.5px] font-semibold transition-colors ${
                            activePreset
                              ? isColDark
                                ? "border-white bg-white text-[#111318]"
                                : "border-[#18181b] bg-[#18181b] text-white shadow-xs"
                              : isColDark
                                ? "border-line bg-panel text-soft hover:border-white/50 hover:text-white"
                                : "border-line bg-white text-ink hover:border-[#18181b]"
                          }`}
                        >
                          {preset.label}
                        </m.button>
                      );
                    })}
                  </div>

                  {/* Your Photos Upload Section */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                        Your photos {customPhotos.length > 0 ? `· ${customPhotos.length}` : ""}
                      </span>
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.94 }}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-semibold transition-colors disabled:opacity-50 ${
                          isColDark
                            ? "border-white/30 bg-white/15 text-white hover:bg-white hover:text-[#111318]"
                            : "border-[#18181b] bg-[#18181b] text-white hover:bg-black"
                        }`}
                      >
                        {uploadingPhoto ? "Adding…" : "+ Add photos"}
                      </m.button>
                    </div>

                    {customPhotos.length === 0 ? (
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.985 }}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        className={`flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed px-2.5 py-2 text-[11px] font-medium transition-colors ${
                          isColDark
                            ? "border-line bg-panel/60 text-soft hover:border-white/50 hover:text-white"
                            : "border-line bg-white text-ink hover:border-[#18181b]"
                        }`}
                      >
                        <span>+ Drop or add your own photo</span>
                      </m.button>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5">
                        <AnimatePresence initial={false}>
                          {customPhotos.map((photo) => {
                            const sceneId = `custom:${photo.id}` as const;
                            const active = settings.scene === sceneId;
                            return (
                              <m.div
                                key={photo.id}
                                initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.86 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.82 }}
                                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                                className="group relative"
                              >
                                <button
                                  type="button"
                                  onClick={() => updateStudioSettings({ scene: sceneId })}
                                  aria-pressed={active}
                                  title={photo.name}
                                  className={`block aspect-[4/3] w-full overflow-hidden rounded-md border transition-all ${
                                    active
                                      ? "border-accent ring-2 ring-accent/40"
                                      : "border-line/70 hover:border-accent/50"
                                  }`}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={photo.thumbDataUrl}
                                    alt={photo.name}
                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void handleRemoveCustomPhoto(photo.id);
                                  }}
                                  aria-label={`Remove ${photo.name}`}
                                  className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-black/75 text-[10px] text-white opacity-0 transition-opacity hover:bg-red-500 group-hover:opacity-100 focus-visible:opacity-100"
                                >
                                  ×
                                </button>
                              </m.div>
                            );
                          })}
                        </AnimatePresence>
                        <m.button
                          type="button"
                          whileTap={reduced ? undefined : { scale: 0.92 }}
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingPhoto}
                          aria-label="Add more custom photos"
                          className="grid aspect-[4/3] place-items-center rounded-md border border-dashed border-line/85 bg-panel/45 text-soft transition-colors hover:border-accent/55 hover:text-accent"
                        >
                          +
                        </m.button>
                      </div>
                    )}

                    <AnimatePresence initial={false}>
                      {uploadNotice && (
                        <m.p
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="text-[10.5px] text-amber-400"
                          role="alert"
                        >
                          {uploadNotice}
                        </m.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 3-Column Visual Wallpaper Grid */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {STUDIO_SCENES.map((sc) => {
                      const active = settings.scene === sc.id;
                      return (
                        <m.button
                          key={sc.id}
                          type="button"
                          whileTap={reduced ? undefined : { scale: 0.95 }}
                          onClick={() => updateStudioSettings({ scene: sc.id })}
                          aria-pressed={active}
                          aria-label={`${sc.label} — ${sc.caption}`}
                          title={`${sc.label} — ${sc.caption}${sc.collection ? ` (${sc.collection})` : ""}`}
                          className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-md border transition-[border-color,box-shadow] duration-200 ${
                            active
                              ? "border-accent ring-2 ring-accent/40"
                              : "border-line/70 hover:border-accent/45"
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={sc.thumb}
                            alt={sc.label}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-1 pb-0.5 pt-3 text-left text-[9px] font-medium leading-tight text-white opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 line-clamp-1"
                          >
                            {sc.label}
                          </span>
                        </m.button>
                      );
                    })}
                  </div>

                  {/* Active Artwork Title + Subtitle (rotating placard cross-fade) */}
                  <AnimatePresence mode="wait" initial={false}>
                    {activeCustomPhoto ? (
                      <m.div
                        key={`placard-custom-${activeCustomPhoto.id}`}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="pt-0.5"
                      >
                        <p className="font-serif text-[13.5px] font-medium leading-snug text-ink">
                          {activeCustomPhoto.name}
                        </p>
                        <p className="text-[11px] text-muted">
                          Your uploaded photo · {activeCustomPhoto.width}×{activeCustomPhoto.height}
                        </p>
                      </m.div>
                    ) : activeSceneMeta ? (
                      <m.div
                        key={`placard-scene-${activeSceneMeta.id}`}
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-0.5 pt-0.5"
                      >
                        <p className="font-serif text-[13.5px] font-medium leading-snug text-ink">
                          {activeSceneMeta.label}
                        </p>
                        <p className="text-[11px] text-muted">{activeSceneMeta.caption}</p>
                        {activeSceneMeta.collection && (
                          <p className="text-[10px] text-muted/85">{activeSceneMeta.collection}</p>
                        )}
                      </m.div>
                    ) : null}
                  </AnimatePresence>

                  {/* 4 Filled-Bar Grading Sliders */}
                  <div className="space-y-1.5">
                    <StudioBarSlider
                      label="Vertical framing"
                      value={settings.framing}
                      min={0}
                      max={100}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.framing}
                      onChange={(framing) => updateStudioSettings({ framing })}
                    />
                    <StudioBarSlider
                      label="Blur"
                      value={settings.blur}
                      min={0}
                      max={24}
                      unit="px"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.blur}
                      onChange={(blur) => updateStudioSettings({ blur })}
                    />
                    <StudioBarSlider
                      label="Darken"
                      value={settings.darken}
                      min={0}
                      max={80}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.darken}
                      onChange={(darken) => updateStudioSettings({ darken })}
                    />
                    <StudioBarSlider
                      label="Grayscale"
                      value={settings.grayscale}
                      min={0}
                      max={100}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.grayscale}
                      onChange={(grayscale) => updateStudioSettings({ grayscale })}
                    />
                  </div>

                  {/* Background Shader Visual 2-Column Picker */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11.5px] font-semibold text-ink">
                        Background shader
                      </p>
                      <AnimatePresence initial={false}>
                        {settings.shader !== "clean" && (
                          <m.button
                            type="button"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.16 }}
                            onClick={() => updateStudioSettings({ shader: "clean" })}
                            className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink hover:underline"
                          >
                            Clear
                          </m.button>
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {STUDIO_SHADERS.filter((sh) => sh.id !== "clean").map((sh) => {
                        const active = settings.shader === sh.id;
                        return (
                          <m.button
                            key={sh.id}
                            type="button"
                            whileTap={reduced ? undefined : { scale: 0.95 }}
                            onClick={() =>
                              updateStudioSettings({
                                shader: active ? "clean" : sh.id,
                              })
                            }
                            aria-pressed={active}
                            className={`group rounded-lg border p-1 text-left transition-all duration-200 ${
                              active
                                ? isColDark
                                  ? "border-white bg-white/10 ring-1 ring-white/35"
                                  : "border-[#18181b] bg-white ring-1 ring-[#18181b]/25 shadow-xs"
                                : isColDark
                                  ? "border-line bg-panel/60 hover:border-white/40"
                                  : "border-line bg-white hover:border-[#18181b]/50"
                            }`}
                          >
                            <div className="overflow-hidden rounded-lg transition-transform duration-300 ease-out group-hover:scale-[1.02]">
                              <ShaderCardPreview thumbUrl={previewThumbUrl} shader={sh.id} />
                            </div>
                            <p
                              className={`mt-1 px-0.5 text-[10.5px] font-semibold transition-colors ${
                                active ? "text-ink" : "text-soft"
                              }`}
                            >
                              {sh.label}
                            </p>
                          </m.button>
                        );
                      })}
                    </div>

                    {/* Tailored per-shader customization controls — smooth unfold/collapse */}
                    <AnimatePresence initial={false}>
                      {settings.shader !== "clean" && (
                        <m.div
                          key={`shader-tray-${settings.shader}`}
                          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scaleY: 0.96 }}
                          animate={{ opacity: 1, y: 0, scaleY: 1 }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scaleY: 0.96 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="origin-top space-y-1.5 rounded-xl border border-line/70 bg-panel/45 p-2"
                        >
                          <p className="px-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-accent">
                            {STUDIO_SHADERS.find((s) => s.id === settings.shader)?.label} settings
                          </p>
                          <StudioBarSlider
                            label={
                              settings.shader === "water"
                                ? "Ripple depth"
                                : settings.shader === "fluted"
                                  ? "Refraction"
                                  : settings.shader === "paper"
                                    ? "Grain depth"
                                    : "Dot contrast"
                            }
                            value={settings.shaderIntensity}
                            min={5}
                            max={100}
                            unit="%"
                            defaultValue={DEFAULT_STUDIO_SETTINGS.shaderIntensity}
                            onChange={(shaderIntensity) =>
                              updateStudioSettings({ shaderIntensity })
                            }
                          />
                          <StudioBarSlider
                            label={
                              settings.shader === "water"
                                ? "Wave size"
                                : settings.shader === "fluted"
                                  ? "Rib width"
                                  : settings.shader === "paper"
                                    ? "Fiber scale"
                                    : "Dot pitch"
                            }
                            value={settings.shaderScale}
                            min={0}
                            max={100}
                            unit="%"
                            defaultValue={DEFAULT_STUDIO_SETTINGS.shaderScale}
                            onChange={(shaderScale) => updateStudioSettings({ shaderScale })}
                          />
                          {settings.shader === "water" && (
                            <StudioBarSlider
                              label="Flow speed"
                              value={settings.shaderSpeed}
                              min={0}
                              max={100}
                              unit="%"
                              defaultValue={DEFAULT_STUDIO_SETTINGS.shaderSpeed}
                              onChange={(shaderSpeed) => updateStudioSettings({ shaderSpeed })}
                            />
                          )}
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                  </m.div>
                ) : (
                  /* READING COLUMN TAB — Full Typography, Shape, Colour & Typeface Inspector */
                  <m.div
                    key="inspector-tab-column"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, x: 10 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                  {/* Show reading column toggle switch (fixed h-[18px] w-[18px] spring thumb) */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-ink">
                      Show reading column
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.showColumn}
                      aria-label="Show reading column"
                      onClick={() =>
                        updateStudioSettings({ showColumn: !settings.showColumn })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                        settings.showColumn
                          ? "border-ink bg-ink"
                          : "border-line bg-panel/80"
                      }`}
                    >
                      <m.span
                        animate={{ x: settings.showColumn ? 21 : 3 }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 520, damping: 32 }
                        }
                        className="inline-block h-[18px] w-[18px] rounded-full bg-bg shadow-sm"
                      />
                    </button>
                  </div>

                  {/* Presets: Light (White default) | Dark */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Presets
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.95 }}
                        onClick={() =>
                          updateStudioSettings({
                            columnBg: "",
                            columnTextColor: "",
                            columnOpacity: 78,
                            columnBlur: 14,
                          })
                        }
                        aria-pressed={!settings.columnBg}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11.5px] font-semibold transition-colors ${
                          !settings.columnBg
                            ? "border-ink bg-ink text-bg shadow-xs"
                            : "border-line bg-bg text-ink hover:border-muted"
                        }`}
                      >
                        <span className="size-4 shrink-0 rounded border border-black/20 bg-white" aria-hidden="true" />
                        <span>Light</span>
                      </m.button>
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.95 }}
                        onClick={() =>
                          updateStudioSettings({
                            columnBg: "#0E1016",
                            columnTextColor: "#FAFAFD",
                            columnOpacity: 76,
                            columnBlur: 14,
                          })
                        }
                        aria-pressed={settings.columnBg === "#0E1016"}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11.5px] font-semibold transition-colors ${
                          settings.columnBg === "#0E1016"
                            ? "border-ink bg-ink text-bg shadow-xs"
                            : "border-line bg-bg text-ink hover:border-muted"
                        }`}
                      >
                        <span className="size-4 shrink-0 rounded border border-white/20 bg-[#12141a]" aria-hidden="true" />
                        <span>Dark</span>
                      </m.button>
                    </div>
                  </div>

                  {/* Shape: Width, Opacity, Blur, Edge blur */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Shape
                    </p>
                    <StudioBarSlider
                      label="Width"
                      value={settings.columnWidthPx}
                      min={440}
                      max={860}
                      unit="px"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.columnWidthPx}
                      onChange={(columnWidthPx) => updateStudioSettings({ columnWidthPx })}
                    />
                    <StudioBarSlider
                      label="Opacity"
                      value={settings.columnOpacity}
                      min={0}
                      max={100}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.columnOpacity}
                      onChange={(columnOpacity) => updateStudioSettings({ columnOpacity })}
                    />
                    <StudioBarSlider
                      label="Blur"
                      value={settings.columnBlur}
                      min={0}
                      max={32}
                      unit="px"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.columnBlur}
                      onChange={(columnBlur) => updateStudioSettings({ columnBlur })}
                    />
                    <StudioBarSlider
                      label="Edge blur"
                      value={settings.columnEdgeBlur}
                      min={0}
                      max={48}
                      unit="px"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.columnEdgeBlur}
                      onChange={(columnEdgeBlur) => updateStudioSettings({ columnEdgeBlur })}
                    />
                  </div>

                  {/* Colour (Sheet background) */}
                  <StudioColorPicker
                    label="Colour"
                    value={settings.columnBg}
                    fallbackHex="#FFFFFF"
                    onChange={(columnBg) => updateStudioSettings({ columnBg })}
                  />

                  {/* Text styles: B / I / Aa */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Text styles
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.92 }}
                        aria-pressed={settings.columnBold}
                        onClick={() =>
                          updateStudioSettings({ columnBold: !settings.columnBold })
                        }
                        className={`rounded-xl border py-1.5 text-[12px] font-bold transition-colors ${
                          settings.columnBold
                            ? "border-ink bg-ink text-bg"
                            : "border-line bg-bg text-ink hover:border-muted"
                        }`}
                      >
                        B
                      </m.button>
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.92 }}
                        aria-pressed={settings.columnItalic}
                        onClick={() =>
                          updateStudioSettings({ columnItalic: !settings.columnItalic })
                        }
                        className={`rounded-xl border py-1.5 font-serif text-[13px] italic transition-colors ${
                          settings.columnItalic
                            ? "border-ink bg-ink text-bg"
                            : "border-line bg-bg text-ink hover:border-muted"
                        }`}
                      >
                        I
                      </m.button>
                      <m.button
                        type="button"
                        whileTap={reduced ? undefined : { scale: 0.92 }}
                        aria-pressed={settings.columnCaps}
                        onClick={() =>
                          updateStudioSettings({ columnCaps: !settings.columnCaps })
                        }
                        className={`rounded-xl border py-1.5 text-[12px] font-medium transition-colors ${
                          settings.columnCaps
                            ? "border-ink bg-ink text-bg"
                            : "border-line bg-bg text-ink hover:border-muted"
                        }`}
                      >
                        Aa
                      </m.button>
                    </div>
                  </div>

                  {/* Text color */}
                  <StudioColorPicker
                    label="Text color"
                    value={settings.columnTextColor}
                    fallbackHex="#16161A"
                    onChange={(columnTextColor) => updateStudioSettings({ columnTextColor })}
                  />

                  {/* Body Typography */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Body
                    </p>
                    <StudioBarSlider
                      label="Size"
                      value={settings.bodySize}
                      min={13}
                      max={24}
                      unit="px"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.bodySize}
                      onChange={(bodySize) => updateStudioSettings({ bodySize })}
                    />
                    <StudioBarSlider
                      label="Weight"
                      value={settings.bodyWeight}
                      min={300}
                      max={700}
                      unit=""
                      defaultValue={DEFAULT_STUDIO_SETTINGS.bodyWeight}
                      onChange={(bodyWeight) => updateStudioSettings({ bodyWeight })}
                    />
                    <StudioBarSlider
                      label="Line height"
                      value={settings.bodyLineHeight}
                      min={120}
                      max={240}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.bodyLineHeight}
                      onChange={(bodyLineHeight) => updateStudioSettings({ bodyLineHeight })}
                    />
                    <StudioBarSlider
                      label="Letter spacing"
                      value={settings.bodyTracking}
                      min={-30}
                      max={120}
                      unit="‰"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.bodyTracking}
                      onChange={(bodyTracking) => updateStudioSettings({ bodyTracking })}
                    />
                  </div>

                  {/* Headers Typography */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Headers
                    </p>
                    <StudioBarSlider
                      label="Size"
                      value={settings.headerScale}
                      min={80}
                      max={200}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.headerScale}
                      onChange={(headerScale) => updateStudioSettings({ headerScale })}
                    />
                    <StudioBarSlider
                      label="Weight"
                      value={settings.headerWeight}
                      min={400}
                      max={800}
                      unit=""
                      defaultValue={DEFAULT_STUDIO_SETTINGS.headerWeight}
                      onChange={(headerWeight) => updateStudioSettings({ headerWeight })}
                    />
                    <StudioBarSlider
                      label="Distress"
                      value={settings.headerDistress}
                      min={0}
                      max={100}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.headerDistress}
                      onChange={(headerDistress) => updateStudioSettings({ headerDistress })}
                    />
                  </div>

                  {/* Isolated high-contrast Typeface Selector with butter-smooth sliding pill */}
                  <StudioTypefaceList
                    selectedId={settings.typeface}
                    reduced={reduced}
                    onSelect={(typeface) => updateStudioSettings({ typeface })}
                  />

                  {/* Site Mode + Vignette + Season */}
                  <div className="space-y-2 border-t border-line/60 pt-3">
                    <StudioBarSlider
                      label="Vignette"
                      value={settings.vignette}
                      min={0}
                      max={80}
                      unit="%"
                      defaultValue={DEFAULT_STUDIO_SETTINGS.vignette}
                      onChange={(vignette) => updateStudioSettings({ vignette })}
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {SEASON_OPTIONS.map((opt) => {
                        const active =
                          opt.id === "auto"
                            ? !seasonState.isPreview
                            : seasonState.isPreview && seasonState.season === opt.id;
                        return (
                          <m.button
                            key={opt.id}
                            type="button"
                            whileTap={reduced ? undefined : { scale: 0.94 }}
                            onClick={() => handleSeasonPick(opt.id)}
                            aria-pressed={active}
                            className={`rounded-lg border py-1 text-[10.5px] font-semibold transition-colors ${
                              active
                                ? "border-ink bg-ink text-bg"
                                : "border-line bg-bg text-ink hover:border-muted"
                            }`}
                          >
                            {opt.label}
                          </m.button>
                        );
                      })}
                    </div>
                    <m.button
                      type="button"
                      whileTap={reduced ? undefined : { scale: 0.97 }}
                      onClick={() => updateStudioSettings({ mode: "classic" })}
                      className="w-full rounded-lg border border-line bg-bg py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-ink"
                    >
                      Switch to Mode 1 · Classic Site
                    </m.button>
                  </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer Actions: Copy settings morph + Reset detent spin */}
            <div className="shrink-0 border-t border-line px-3 py-2.5">
              <div className="grid grid-cols-2 gap-2">
                <m.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.95 }}
                  onClick={handleCopyLink}
                  className={`min-h-[34px] overflow-hidden rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                    copied
                      ? "border-emerald-700 bg-emerald-700 text-white"
                      : isColDark
                        ? "border-white bg-white text-[#111318] hover:bg-white/90"
                        : "border-[#18181b] bg-[#18181b] text-white hover:bg-black"
                  }`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <m.span
                      key={copied ? "copied" : "copy"}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-block"
                    >
                      {copied ? "Copied!" : "Copy settings"}
                    </m.span>
                  </AnimatePresence>
                </m.button>
                <m.button
                  type="button"
                  whileTap={reduced ? undefined : { scale: 0.95 }}
                  onClick={handleReset}
                  className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                    isColDark
                      ? "border-line bg-panel text-white hover:border-white/50"
                      : "border-line bg-white text-ink hover:border-[#18181b]"
                  }`}
                >
                  <m.span
                    key={resetPulse}
                    aria-hidden="true"
                    initial={reduced || resetPulse === 0 ? false : { rotate: -360 }}
                    animate={{ rotate: 0 }}
                    transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block text-[12px]"
                  >
                    ↺
                  </m.span>
                  <span>Reset</span>
                </m.button>
              </div>
            </div>
          </m.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
