"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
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

function RailHubIcon({ id }: { id: string }) {
  switch (id) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4.5v-5.5a2.5 2.5 0 00-5 0V21H5a1 1 0 01-1-1v-9.5z" strokeLinejoin="round" />
        </svg>
      );
    case "study":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3 5.3-2.3z" strokeLinejoin="round" />
        </svg>
      );
    case "writing":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M20 4c-5.5.4-9.8 3-12.6 7.4L5 19l7.6-2.4C17 13.8 19.6 9.5 20 4z" strokeLinejoin="round" />
          <path d="M5 19l6.5-6.5" strokeLinecap="round" />
        </svg>
      );
    case "public-thinking":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M7 16.5H6a3.5 3.5 0 01-.4-7A5 5 0 0115.2 8a4 4 0 013.8 4 3.5 3.5 0 01-3 3.5H9l-3 2.5 1-1.5z" strokeLinejoin="round" />
        </svg>
      );
    case "art":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <circle cx="9" cy="9.5" r="1.4" />
          <path d="M20 15.5l-4.5-4.5L7 19" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "playground":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M12 6v12M12 9C9 4.5 4 5.5 4 9.5c0 2.5 2.5 4 5 4-2 .5-4 2-3.5 4.2.5 2 3.5 2.3 6.5-1.2M12 9c3-4.5 8-3.5 8 .5 0 2.5-2.5 4-5 4 2 .5 4 2 3.5 4.2-.5 2-3.5 2.3-6.5-1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "explorations":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 6.5l6-2 6 2 6-2v13l-6 2-6-2-6 2v-13z" strokeLinejoin="round" />
          <path d="M9 4.5v13M15 6.5v13" />
        </svg>
      );
    case "tools":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.7-3.7a5 5 0 01-6.6 6.6l-6.9 6.9a1.8 1.8 0 01-2.6-2.6l6.9-6.9a5 5 0 016.6-6.6l-4.1 3.3z" strokeLinejoin="round" />
        </svg>
      );
    case "podcasts":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <rect x="9" y="3.5" width="6" height="10" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3M9 21h6" strokeLinecap="round" />
        </svg>
      );
    case "pg-essays":
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M5 4.5h9a2 2 0 012 2V20l-6-3-5 3V4.5z" strokeLinejoin="round" />
          <path d="M16 6.5h3v13l-3-1.5" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
          <circle cx="6.5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="17.5" cy="12" r="1.6" />
        </svg>
      );
  }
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
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="group relative h-[32px] w-full overflow-hidden rounded-[9px] border border-line/70 bg-panel/55 transition-colors hover:border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-ink/15 transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
      <div className="pointer-events-none relative z-[1] flex h-full items-center justify-between px-2.5 text-[11px]">
        <span className="font-medium text-soft transition-colors group-hover:text-ink">
          {label}
        </span>
        <span className="font-mono text-[10.5px] tabular-nums text-ink/85">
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

  // Track Mode 2 panel open attribute on <html> for CSS centering math
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.studioPanel =
      settings.mode === "studio" && panelOpen ? "open" : "closed";
    try {
      window.sessionStorage.setItem("shuv_studio_panel", panelOpen ? "open" : "closed");
    } catch {
      /* ignore */
    }
  }, [settings.mode, panelOpen]);

  // Track actual visible chapter on the Left Vertical Tick Ruler
  useEffect(() => {
    if (settings.mode !== "studio") return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (activeSpace !== "home") {
        setScrollTickIdx(0);
        return;
      }
      const line = window.innerHeight * 0.36;
      let curIdx = 0;
      for (let i = 0; i < PERSONAL_HEADINGS.length; i++) {
        const el = document.getElementById(PERSONAL_HEADINGS[i].id);
        if (el && el.getBoundingClientRect().top <= line) {
          curIdx = i;
        }
      }
      setScrollTickIdx(curIdx);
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
  }, [settings.mode, pathname, activeSpace]);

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
          setPanelOpen(window.innerWidth >= 1120);
        } else {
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
  }, [settings.mode]);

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
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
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
  };

  const handleSeasonPick = (id: "auto" | SeasonId) => {
    if (id === "auto") resetSeason();
    else previewSeason(id);
  };

  const selectSpace = (id: string) => {
    setStudioSpace(id);
    setOpenFlyout(null);
    setChaptersOpen(false);
    setRulerOpen(false);
    setHoveredTickIdx(null);
    if (pathname !== "/") {
      router.push("/");
    }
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
        className="fixed inset-y-0 left-0 z-[62] hidden w-[48px] flex-col items-center border-r border-white/15 bg-black/45 py-2.5 text-white/75 backdrop-blur-2xl md:flex"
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
          className="grid size-8 shrink-0 place-items-center rounded-lg border border-white/25 bg-white/10 font-serif text-sm font-semibold text-white transition-colors hover:border-white/50 hover:bg-white/20"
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
                  className={`group relative grid size-8 place-items-center rounded-[9px] transition-colors ${
                    isCurrent || isFlyoutOpen
                      ? "bg-white/20 text-white shadow-sm"
                      : "text-white/65 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <RailHubIcon id={hub.id} />

                  {/* Submenu 5x5px bottom-right triangle cue */}
                  {isFlyout && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 right-1 h-0 w-0 border-b-[5px] border-l-[5px] border-b-white/65 border-l-transparent"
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
                  <div className="my-1 h-px w-6 bg-white/15" aria-hidden="true" />
                )}
              </div>
            );
          })}

          {/* Dedicated Music Visualizer Subpage */}
          <Link
            href="/music"
            aria-label="Music page"
            className={`group relative grid size-8 place-items-center rounded-[9px] transition-colors ${
              pathname === "/music"
                ? "bg-white/20 text-white shadow-sm"
                : "text-white/65 hover:bg-white/15 hover:text-white"
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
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

        {/* Pinned Bottom: Social Links + Copy Contact + Theme + Mode Exit */}
        <div className="mt-auto flex flex-col items-center gap-1 pt-2">
          {socials.slice(0, 3).map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
              title={s.label}
              aria-label={s.label}
              className="grid size-7 place-items-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white"
            >
              {s.label.toLowerCase().includes("github") ? (
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.5 2.87 8.32 6.84 9.67.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.86.09-.66.35-1.12.64-1.38-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.4 9.4 0 0112 6.8c.85 0 1.71.12 2.5.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.26 10.26 0 0022 12.26C22 6.58 17.52 2 12 2z" />
                </svg>
              ) : s.label.toLowerCase().includes("linkedin") ? (
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.97 1.97 0 105.25 7.44 1.97 1.97 0 005.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.21 16.25 8.21c-1.89 0-2.74 1.05-3.22 1.79V8.5H9.67c.04.96 0 11 0 11h3.36v-6.14c0-.33.02-.65.12-.89.26-.65.86-1.33 1.86-1.33 1.31 0 1.84 1 1.84 2.47v5.89h3.59v-6.48Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 4l16 16M20 4L4 20" strokeLinecap="round" />
                </svg>
              )}
            </a>
          ))}

          {/* Copy Contact Link */}
          <button
            type="button"
            onClick={handleCopyContact}
            aria-label={contactCopied ? "Copied X link!" : "Copy X contact link"}
            title={contactCopied ? "Copied contact link!" : "Copy X contact link"}
            className="grid size-7 place-items-center rounded-lg text-white/65 transition-colors hover:bg-white/10 hover:text-white"
          >
            {contactCopied ? (
              <svg viewBox="0 0 24 24" className="size-3.5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>

          <div className="my-1 h-px w-5 bg-white/15" aria-hidden="true" />

          {/* Reading Column White / Dark Toggle */}
          <button
            type="button"
            onClick={toggleColumnPolarity}
            aria-label={isColDark ? "Switch reading column to white" : "Switch reading column to dark"}
            title={isColDark ? "White reading column" : "Dark reading column"}
            className="grid size-8 place-items-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white"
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
            className="grid size-8 place-items-center rounded-lg border border-white/20 bg-white/10 text-white/85 transition-colors hover:bg-white/25 hover:text-white"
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
                      <span className="text-[11px] opacity-40">↗</span>
                    </button>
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
                            {hub.subItems.map((sub) => (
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
                            ))}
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
      <div className="studio-chrome fixed inset-x-2.5 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-[60] flex items-center justify-between gap-1 rounded-2xl border border-line/85 bg-bg/95 px-2 py-1.5 shadow-xl backdrop-blur-2xl md:hidden">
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
          <button
            type="button"
            onClick={toggleColumnPolarity}
            aria-label={isColDark ? "Switch reading column to white" : "Switch reading column to dark"}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-line/80 bg-panel/70 text-ink"
          >
            {isColDark ? "☀" : "☾"}
          </button>
          {activeSpace !== "art" && (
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

      {/* PANE 2 (Far-Right): Thin Control Icon Strip (hidden in full-page Art gallery) */}
      {activeSpace !== "art" && (
      <aside
        aria-label="Studio toolbar strip"
        className="studio-chrome fixed inset-y-0 right-0 z-[61] hidden w-[44px] flex-col items-center border-l border-line/70 bg-bg/70 py-3 backdrop-blur-2xl md:flex"
      >
        <button
          type="button"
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
        </button>

        <div className="mt-4 flex flex-col items-center gap-2">
          <button
            type="button"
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
          </button>

          <button
            type="button"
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
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Add your photos"
            aria-label="Add your photos"
            className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:text-accent"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mt-auto flex flex-col items-center gap-1.5">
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
        {panelOpen && activeSpace !== "art" && (
          <>
            <div
              className="fixed inset-0 z-[58] bg-black/30 backdrop-blur-[1px] min-[1120px]:hidden"
              onClick={() => setPanelOpen(false)}
              aria-hidden="true"
            />
            <m.aside
              role="dialog"
              aria-label="Wallpaper and Reading Column Studio"
              initial={reduced ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? undefined : { opacity: 0, x: 18 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverDrawer(true);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget === e.target) setDragOverDrawer(false);
              }}
              onDrop={handleDrop}
              className={`studio-chrome scroll-contain fixed inset-x-3 bottom-[max(4rem,env(safe-area-inset-bottom))] z-[60] flex max-h-[min(74dvh,560px)] flex-col overflow-hidden rounded-2xl border bg-bg/90 shadow-2xl backdrop-blur-2xl md:inset-y-0 md:left-auto md:right-[44px] md:bottom-0 md:max-h-none md:w-[272px] md:rounded-none md:border-y-0 md:border-r-0 ${
                dragOverDrawer
                  ? "border-accent ring-2 ring-accent/40"
                  : "border-line/70"
              }`}
            >
              {/* Top 2-Tab Pill Switcher: Wallpaper | Reading column */}
              <div className="flex shrink-0 items-center gap-1.5 px-3 pt-3 pb-2.5">
                <div
                  role="tablist"
                  aria-label="Studio mode tabs"
                  className="grid flex-1 grid-cols-2 rounded-full border border-line/70 bg-panel/60 p-0.5"
                >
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
                        className={`relative z-[1] rounded-full py-1.5 text-[11px] font-semibold transition-colors ${
                          active ? "text-ink" : "text-muted hover:text-soft"
                        }`}
                      >
                        {active && (
                          <m.span
                            layoutId="studio-panel-tab"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 -z-[1] rounded-full bg-bg shadow-sm"
                          />
                        )}
                        {label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close Studio panel"
                  className="hidden size-7 shrink-0 place-items-center rounded-full border border-line/70 bg-panel/60 text-xs text-soft transition-colors hover:text-ink md:inline-grid min-[1120px]:hidden"
                >
                  ×
                </button>
              </div>

            {/* Scrollable Body */}
            <div className="scroll-contain flex-1 space-y-3.5 overflow-y-auto px-3 pb-3">
              {tab === "wallpaper" ? (
                <>
                  {/* Compact 6 Classic Preset Pills */}
                  <div className="grid grid-cols-3 gap-1" aria-label="Quick presets">
                    {STUDIO_PRESETS.map((preset) => {
                      const activePreset =
                        settings.scene === preset.patch.scene &&
                        settings.shader === (preset.patch.shader ?? settings.shader);
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyStudioPreset(preset)}
                          aria-pressed={activePreset}
                          className={`truncate rounded-full border px-1.5 py-1 text-center font-mono text-[9px] font-medium transition-colors ${
                            activePreset
                              ? "border-accent/65 bg-accent/15 text-accent"
                              : "border-line/70 bg-panel/50 text-soft hover:border-accent/45 hover:text-ink"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Your Photos Upload Section */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
                        Your photos {customPhotos.length > 0 ? `· ${customPhotos.length}` : ""}
                      </span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        className="rounded-full border border-accent/45 bg-accent/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-accent transition-colors hover:bg-accent hover:text-bg disabled:opacity-50"
                      >
                        {uploadingPhoto ? "Adding…" : "+ Add photos"}
                      </button>
                    </div>

                    {customPhotos.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line/85 bg-panel/45 px-2.5 py-2 text-[11px] font-medium text-soft transition-colors hover:border-accent/55 hover:text-ink"
                      >
                        <span>+ Drop or add your own photo</span>
                      </button>
                    ) : (
                      <div className="grid grid-cols-3 gap-1.5">
                        {customPhotos.map((photo) => {
                          const sceneId = `custom:${photo.id}` as const;
                          const active = settings.scene === sceneId;
                          return (
                            <div key={photo.id} className="group relative">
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
                                  className="size-full object-cover"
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
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingPhoto}
                          aria-label="Add more custom photos"
                          className="grid aspect-[4/3] place-items-center rounded-md border border-dashed border-line/85 bg-panel/45 text-soft transition-colors hover:border-accent/55 hover:text-accent"
                        >
                          +
                        </button>
                      </div>
                    )}

                    {uploadNotice && (
                      <p className="text-[10.5px] text-amber-400" role="alert">
                        {uploadNotice}
                      </p>
                    )}
                  </div>

                  {/* 3-Column Visual Wallpaper Grid (Matches Reference Screenshot Mosaic) */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {STUDIO_SCENES.map((sc) => {
                      const active = settings.scene === sc.id;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => updateStudioSettings({ scene: sc.id })}
                          aria-pressed={active}
                          aria-label={`${sc.label} — ${sc.caption}`}
                          title={`${sc.label} — ${sc.caption}${sc.collection ? ` (${sc.collection})` : ""}`}
                          className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-md border transition-all ${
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
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-1 pb-0.5 pt-3 text-left text-[9px] font-medium leading-tight text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 line-clamp-1"
                          >
                            {sc.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Artwork Title + Subtitle + Museum Archive Metadata */}
                  {activeCustomPhoto ? (
                    <div className="pt-0.5">
                      <p className="font-serif text-[13.5px] font-medium leading-snug text-ink">
                        {activeCustomPhoto.name}
                      </p>
                      <p className="text-[11px] text-muted">
                        Your uploaded photo · {activeCustomPhoto.width}×{activeCustomPhoto.height}
                      </p>
                    </div>
                  ) : activeSceneMeta ? (
                    <div className="space-y-0.5 pt-0.5">
                      <p className="font-serif text-[13.5px] font-medium leading-snug text-ink">
                        {activeSceneMeta.label}
                      </p>
                      <p className="text-[11px] text-muted">{activeSceneMeta.caption}</p>
                      {activeSceneMeta.collection && (
                        <p className="text-[10px] text-muted/85">{activeSceneMeta.collection}</p>
                      )}
                    </div>
                  ) : null}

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
                      <p className="text-[11.5px] font-medium text-soft">
                        Background shader
                      </p>
                      {settings.shader !== "clean" && (
                        <button
                          type="button"
                          onClick={() => updateStudioSettings({ shader: "clean" })}
                          className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-accent hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {STUDIO_SHADERS.filter((sh) => sh.id !== "clean").map((sh) => {
                        const active = settings.shader === sh.id;
                        return (
                          <button
                            key={sh.id}
                            type="button"
                            onClick={() =>
                              updateStudioSettings({
                                shader: active ? "clean" : sh.id,
                              })
                            }
                            aria-pressed={active}
                            className={`rounded-lg border p-1 text-left transition-all ${
                              active
                                ? "border-accent bg-accent/15 ring-1 ring-accent/35"
                                : "border-line/70 bg-panel/45 hover:border-line"
                            }`}
                          >
                            <ShaderCardPreview thumbUrl={previewThumbUrl} shader={sh.id} />
                            <p
                              className={`mt-1 px-0.5 text-[10.5px] font-medium ${
                                active ? "text-accent" : "text-ink"
                              }`}
                            >
                              {sh.label}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Tailored per-shader customization controls */}
                    {settings.shader !== "clean" && (
                      <div className="space-y-1.5 rounded-xl border border-line/70 bg-panel/45 p-2">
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
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* READING COLUMN TAB — Full Typography, Shape, Colour & Typeface Inspector */
                <div className="space-y-4">
                  {/* Show reading column toggle switch */}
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
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                        settings.showColumn
                          ? "border-sky-400/60 bg-sky-400/80"
                          : "border-line bg-panel/80"
                      }`}
                    >
                      <span
                        className={`inline-block size-4.5 rounded-full bg-white shadow-sm transition-transform ${
                          settings.showColumn ? "translate-x-[22px]" : "translate-x-[3px]"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Presets: Light (White default) | Dark */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Presets
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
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
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-line/75 bg-panel/55 text-soft hover:text-ink"
                        }`}
                      >
                        <span className="size-4 shrink-0 rounded border border-black/15 bg-white" aria-hidden="true" />
                        <span>Light</span>
                      </button>
                      <button
                        type="button"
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
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-line/75 bg-panel/55 text-soft hover:text-ink"
                        }`}
                      >
                        <span className="size-4 shrink-0 rounded border border-white/20 bg-[#12141a]" aria-hidden="true" />
                        <span>Dark</span>
                      </button>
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
                      <button
                        type="button"
                        aria-pressed={settings.columnBold}
                        onClick={() =>
                          updateStudioSettings({ columnBold: !settings.columnBold })
                        }
                        className={`rounded-xl border py-1.5 text-[12px] font-bold transition-colors ${
                          settings.columnBold
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-line/75 bg-panel/55 text-ink hover:border-line"
                        }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        aria-pressed={settings.columnItalic}
                        onClick={() =>
                          updateStudioSettings({ columnItalic: !settings.columnItalic })
                        }
                        className={`rounded-xl border py-1.5 font-serif text-[13px] italic transition-colors ${
                          settings.columnItalic
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-line/75 bg-panel/55 text-ink hover:border-line"
                        }`}
                      >
                        I
                      </button>
                      <button
                        type="button"
                        aria-pressed={settings.columnCaps}
                        onClick={() =>
                          updateStudioSettings({ columnCaps: !settings.columnCaps })
                        }
                        className={`rounded-xl border py-1.5 text-[12px] font-medium transition-colors ${
                          settings.columnCaps
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-line/75 bg-panel/55 text-ink hover:border-line"
                        }`}
                      >
                        Aa
                      </button>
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

                  {/* Typeface Selector (includes website fonts + editorial classics) */}
                  <div className="space-y-1">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
                      Typeface
                    </p>
                    <div className="space-y-0.5 pt-0.5">
                      {STUDIO_TYPEFACES.map((tf) => {
                        const active = settings.typeface === tf.id;
                        return (
                          <button
                            key={tf.id}
                            type="button"
                            onClick={() => updateStudioSettings({ typeface: tf.id })}
                            aria-pressed={active}
                            style={{ fontFamily: tf.family }}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] transition-colors ${
                              active
                                ? "bg-panel/80 font-semibold text-ink"
                                : "text-soft hover:bg-panel/45 hover:text-ink"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span className="truncate">{tf.label}</span>
                              {tf.tag && (
                                <span className="shrink-0 rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted">
                                  {tf.tag}
                                </span>
                              )}
                            </span>
                            {active && (
                              <span className="shrink-0 font-mono text-[11px] text-accent" aria-hidden="true">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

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
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleSeasonPick(opt.id)}
                            aria-pressed={active}
                            className={`rounded-lg border py-1 text-[10.5px] font-semibold transition-colors ${
                              active
                                ? "border-accent bg-accent/15 text-accent"
                                : "border-line/75 bg-panel/50 text-soft hover:text-ink"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => updateStudioSettings({ mode: "classic" })}
                      className="w-full rounded-lg border border-line/80 bg-panel/60 py-1.5 text-[11px] font-semibold text-soft transition-colors hover:border-accent/55 hover:text-ink"
                    >
                      Switch to Mode 1 · Classic Site
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions: Copy settings + Reset */}
            <div className="shrink-0 border-t border-line/70 px-3 py-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[34px] rounded-lg border border-line/85 bg-panel/70 px-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-accent/55 hover:text-accent"
                >
                  {copied ? "Copied!" : "Copy settings"}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[34px] rounded-lg border border-line/85 bg-panel/70 px-2.5 text-[11px] font-semibold text-soft transition-colors hover:border-muted hover:text-ink"
                >
                  Reset
                </button>
              </div>
            </div>
          </m.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
