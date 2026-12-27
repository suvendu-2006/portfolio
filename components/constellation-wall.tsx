"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m } from "framer-motion";
import { HairLine } from "@/components/hairline";
import { Reveal } from "@/components/reveal";
import {
  computeConstellationEdges,
  findOpenStarSlot,
  MAX_STARS,
  NAME_MAX_LEN,
  NOTE_MAX_LEN,
  type PublicStar,
  type StarTint,
} from "@/lib/constellation";

const OBSERVATORY_PHOTO = "/images/observatory-sky.jpg?v=real";

/** Jewel-inspired starlight palette shining above the real moonlit winter snowfield. */
const TINT_META: Record<
  StarTint,
  { label: string; core: string; corona: string; flare: string }
> = {
  pearl: {
    label: "Ivory",
    core: "#fffdf8",
    corona: "rgba(255, 250, 240, 0.56)",
    flare: "rgba(255, 252, 245, 0.88)",
  },
  cyan: {
    label: "Glacier",
    core: "#e0f4ff",
    corona: "rgba(125, 211, 252, 0.62)",
    flare: "rgba(186, 230, 253, 0.9)",
  },
  gold: {
    label: "Champagne",
    core: "#fff3d1",
    corona: "rgba(245, 198, 108, 0.66)",
    flare: "rgba(253, 224, 148, 0.92)",
  },
};

function formatMonthYear(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

function formatSkyCoords(x: number, y: number): { ra: string; dec: string } {
  const totalMinutes = Math.round(x * 24 * 60);
  const hh = String(Math.floor(totalMinutes / 60) % 24).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  const decVal = (0.5 - y) * 64 + 20.29;
  const sign = decVal >= 0 ? "+" : "−";
  return { ra: `${hh}h ${mm}m`, dec: `${sign}${Math.abs(decVal).toFixed(1)}°` };
}

/** Realistic optical star flare used for the aimed star & visitor stars. */
function StarFlare({
  palette,
  size = 18,
  active = false,
}: {
  palette: { core: string; corona: string; flare: string };
  size?: number;
  active?: boolean;
}) {
  return (
    <span
      className="pointer-events-none relative block"
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-300"
        style={{
          width: active ? `${size * 2.2}px` : `${size * 1.45}px`,
          height: active ? `${size * 2.2}px` : `${size * 1.45}px`,
          background: `radial-gradient(circle, ${palette.corona} 0%, transparent 70%)`,
        }}
      />
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"
        style={{
          width: active ? `${size * 2.6}px` : `${size * 1.5}px`,
          height: "1px",
          background: `linear-gradient(90deg, transparent, ${palette.flare}, transparent)`,
        }}
      />
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2"
        style={{
          width: "1px",
          height: active ? `${size * 2.6}px` : `${size * 1.5}px`,
          background: `linear-gradient(180deg, transparent, ${palette.flare}, transparent)`,
        }}
      />
      <span
        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: active ? "5.5px" : "3.5px",
          height: active ? "5.5px" : "3.5px",
          backgroundColor: palette.core,
          boxShadow: `0 0 ${active ? 16 : 9}px ${palette.flare}`,
        }}
      />
    </span>
  );
}

/** Precision watch-bezel degree sight ring framing the aimed star. */
function OpticalSightRing({
  palette,
}: {
  palette: { core: string; corona: string; flare: string };
}) {
  return (
    <span className="pointer-events-none relative flex size-[86px] items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full text-white/35"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.48" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.3" strokeDasharray="2 4" />
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="2"
            x2="50"
            y2="11"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeOpacity="0.72"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        {[45, 135, 225, 315].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="5"
            x2="50"
            y2="9"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeOpacity="0.45"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
      </svg>
      <StarFlare palette={palette} size={22} active />
    </span>
  );
}

/**
 * Dedicated `05 · Constellation` Exhibition Section + Full-Screen Observatory Window.
 *
 * Uses a real moonlit alpine night photograph featuring untouched snowdrifts and
 * snow-laden spruce/pine trees beneath a vast starry Milky Way sky.
 */
export function ConstellationWall() {
  const mainSkyRef = useRef<HTMLDivElement>(null);
  const fullSkyRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);

  const [stars, setStars] = useState<PublicStar[]>([]);
  const [configured, setConfigured] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [myStarId, setMyStarId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<boolean>(false);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [fullHoveredId, setFullHoveredId] = useState<string | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [draft, setDraft] = useState<{ x: number; y: number }>({ x: 0.48, y: 0.36 });
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [tint, setTint] = useState<StarTint>("gold");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/stars", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setConfigured(Boolean(data?.configured));
        setStars(Array.isArray(data?.stars) ? data.stars : []);
        setMyStarId(typeof data?.myStarId === "string" ? data.myStarId : null);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const edges = useMemo(() => computeConstellationEdges(stars), [stars]);
  const myStar = useMemo(
    () => (myStarId ? stars.find((s) => s.id === myStarId) ?? null : null),
    [stars, myStarId]
  );
  const hoveredStar = useMemo(
    () => (hoveredId ? stars.find((s) => s.id === hoveredId) ?? null : null),
    [stars, hoveredId]
  );
  const fullHoveredStar = useMemo(
    () => (fullHoveredId ? stars.find((s) => s.id === fullHoveredId) ?? null : null),
    [stars, fullHoveredId]
  );

  const openObservatoryAt = (x?: number, y?: number) => {
    const targetX = x ?? (myStar ? myStar.x : 0.34 + Math.random() * 0.32);
    const targetY = y ?? (myStar ? myStar.y : 0.24 + Math.random() * 0.28);
    const slot = findOpenStarSlot(targetX, targetY, stars, myStar?.id);
    if (myStar) {
      setName(myStar.name);
      setNote(myStar.note);
      setTint(myStar.tint);
    }
    setDraft(slot);
    setHoveredId(null);
    setFullHoveredId(null);
    setError(null);
    setOpen(true);
    window.setTimeout(() => nameRef.current?.focus(), 220);
  };

  useEffect(() => {
    const onOpenEvent = () => openObservatoryAt();
    window.addEventListener("shuv:open-star-modal", onOpenEvent);
    return () => window.removeEventListener("shuv:open-star-modal", onOpenEvent);
  });

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setError(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const moveDraftFromPointer = (clientX: number, clientY: number) => {
    const rect = fullSkyRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawX = (clientX - rect.left) / rect.width;
    // Keep planted stars gracefully inside the open starry sky above the evergreens & dock
    const rawY = Math.min(0.6, Math.max(0.14, (clientY - rect.top) / rect.height));
    setDraft(findOpenStarSlot(rawX, rawY, stars, myStar?.id));
  };

  const handleMainSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const rect = mainSkyRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    openObservatoryAt(
      (e.clientX - rect.left) / rect.width,
      Math.min(0.58, Math.max(0.16, (e.clientY - rect.top) / rect.height))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    if (!cleanName) {
      setError("Enter a name to chart your star.");
      nameRef.current?.focus();
      return;
    }
    if (!configured) {
      setNotice("Preview saved locally — live persistence activates on production.");
      setOpen(false);
      window.setTimeout(() => setNotice(null), 3200);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/stars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          x: draft.x,
          y: draft.y,
          name: cleanName,
          note,
          tint,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setError(typeof data?.error === "string" ? data.error : "Could not place star.");
        return;
      }
      setStars(Array.isArray(data.stars) ? data.stars : []);
      setMyStarId(typeof data.myStarId === "string" ? data.myStarId : null);
      setOpen(false);
      setNotice(data.updated ? "Star repositioned." : "Your star has been charted.");
      window.setTimeout(() => setNotice(null), 3200);
    } catch {
      setError("Connection interrupted — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const liveCoords = formatSkyCoords(draft.x, draft.y);
  const draftPalette = TINT_META[tint];

  return (
    <section
      id="constellation"
      aria-label="Visitor Constellation"
      className="scroll-mt-20 py-20 sm:py-28"
    >
      <HairLine />
      <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
        <Reveal className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.26em] text-accent">
              05 · Constellation
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-[42px] sm:leading-[1.08]">
              Chart a star{" "}
              <span className="font-serif font-normal italic text-soft">
                in the night sky
              </span>
            </h2>
          </div>
          <span className="hidden pb-1 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted sm:inline-block">
            {loading ? "—" : `${String(stars.length).padStart(2, "0")} / ${MAX_STARS} charted`}
          </span>
        </Reveal>

        {notice && (
          <p className="mb-4 font-mono text-xs text-accent" role="status">
            {notice}
          </p>
        )}

        {/* Museum-Framed Real Night Snowfield Observatory Stage */}
        <div
          ref={mainSkyRef}
          onClick={handleMainSkyClick}
          className="group relative h-[280px] w-full cursor-pointer overflow-hidden rounded-[20px] border border-white/14 bg-[#03050a] shadow-[0_38px_96px_-36px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.14)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.004] motion-reduce:transition-none motion-reduce:hover:scale-100 sm:h-[380px] sm:rounded-[22px] md:h-[440px]"
        >
          {/* Real winter landscape photograph: snowy ground, evergreens & starry sky */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OBSERVATORY_PHOTO}
            alt="Real snowy winter landscape with evergreen trees under a starry night sky"
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute inset-0 size-full object-cover object-[36%_bottom] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:object-bottom"
          />

          {/* Subtle legibility veil keeping real snow & pines crisp while framing typography */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(3,6,13,0.42) 0%, rgba(3,6,13,0.18) 42%, rgba(3,6,13,0.06) 72%, rgba(3,6,13,0.58) 100%)",
            }}
          />

          {/* Hairline constellation arcs connecting real visitor stars */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            {edges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1 * 100}
                y1={edge.y1 * 100}
                x2={edge.x2 * 100}
                y2={edge.y2 * 100}
                stroke="rgba(255, 248, 232, 0.28)"
                strokeWidth="0.18"
              />
            ))}
          </svg>

          {/* Real visitor stars rendered as delicate optical flares */}
          {stars.map((star, i) => {
            const palette = TINT_META[star.tint] ?? TINT_META.pearl;
            const isActive = hoveredId === star.id || Boolean(star.isMine);
            return (
              <button
                key={star.id}
                type="button"
                onMouseEnter={() => setHoveredId(star.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === star.id ? null : cur))}
                onFocus={() => setHoveredId(star.id)}
                onBlur={() => setHoveredId((cur) => (cur === star.id ? null : cur))}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredId(star.id);
                }}
                aria-label={`${star.name}${star.note ? ` — ${star.note}` : ""}`}
                style={{
                  left: `${star.x * 100}%`,
                  top: `${star.y * 100}%`,
                  animationDelay: `${(i % 7) * 0.6}s`,
                }}
                className="constellation-star-dot absolute -translate-x-1/2 -translate-y-1/2 p-2 focus-visible:outline-none"
              >
                <StarFlare palette={palette} size={star.isMine ? 16 : 12} active={isActive} />
              </button>
            );
          })}

          {/* Single clean "Leave a star" trigger on the main page */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pb-8 text-center sm:px-6 sm:pb-12">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openObservatoryAt();
              }}
              className={`pointer-events-auto inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#faf8f4] px-6 py-3 text-[13px] font-semibold tracking-[0.01em] text-[#090b10] shadow-[0_14px_40px_-8px_rgba(255,248,232,0.38),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-300 hover:scale-[1.03] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050811] active:scale-[0.98] ${
                stars.length > 0 ? "mt-auto mb-3 sm:mb-4" : ""
              }`}
            >
              <svg viewBox="0 0 24 24" className="size-3.5 text-[#090b10]" fill="currentColor" aria-hidden="true">
                <path d="M12 1.5l1.9 7.1L21 10.5l-7.1 1.9L12 19.5l-1.9-7.1L3 10.5l7.1-1.9L12 1.5z" />
              </svg>
              <span>{myStar ? "Reposition your star" : "Leave a star"}</span>
              <span className="text-[#090b10]/55" aria-hidden="true">→</span>
            </button>
          </div>

          {/* Quiet bottom astronomical signature */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/70 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:px-6 sm:py-4 sm:tracking-[0.22em]">
            <span>20.29° N · 85.82° E</span>
            <span className="hidden sm:inline">One star per visitor · Max {MAX_STARS}</span>
            <span>{loading ? "—" : `${stars.length} / ${MAX_STARS}`}</span>
          </div>

          {/* Engraved hover tooltip */}
          {hoveredStar && !open && (
            <div
              style={{
                left: `${Math.min(82, Math.max(18, hoveredStar.x * 100))}%`,
                top: hoveredStar.y > 0.56 ? `${hoveredStar.y * 100 - 10}%` : `${hoveredStar.y * 100 + 10}%`,
                transform: hoveredStar.y > 0.56 ? "translate(-50%, -100%)" : "translate(-50%, 0)",
              }}
              className="pointer-events-none absolute z-20 max-w-[230px] rounded-xl border border-white/15 bg-[#080c14]/88 px-4 py-2.5 text-left shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: (TINT_META[hoveredStar.tint] ?? TINT_META.pearl).core }}
                />
                <span className="font-serif text-sm italic text-[#fdfbf7]">{hoveredStar.name}</span>
              </div>
              {hoveredStar.note && (
                <p className="mt-1 text-[11.5px] leading-snug text-white/65">{hoveredStar.note}</p>
              )}
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/38">
                {formatMonthYear(hoveredStar.createdAt)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Luxury Observatory Window (100vw × 100svh, real winter photograph) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="observatory-title"
                className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col overflow-hidden bg-[#020408] text-[#f8f6f2]"
              >
                <div
                  ref={fullSkyRef}
                  onPointerDown={(e) => {
                    if ((e.target as HTMLElement).closest("button, form, input, header")) return;
                    draggingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    moveDraftFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!draggingRef.current) return;
                    moveDraftFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => {
                    draggingRef.current = false;
                  }}
                  onPointerCancel={() => {
                    draggingRef.current = false;
                  }}
                  className="relative flex-1 touch-none cursor-crosshair select-none overflow-hidden"
                >
                  {/* Full-bleed real snow-covered pine valley night photograph */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={OBSERVATORY_PHOTO}
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    fetchPriority="high"
                    className="pointer-events-none absolute inset-0 size-full object-cover object-[36%_bottom] sm:object-bottom"
                  />

                  {/* Whisper vignette keeping the real snow ground bright enough to read while anchoring dock */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to bottom, rgba(2,4,9,0.42) 0%, rgba(2,4,9,0.08) 38%, rgba(2,4,9,0.02) 72%, rgba(2,4,9,0.58) 100%)",
                    }}
                  />

                  {/* Constellation arcs connecting existing real visitor stars */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    {edges.map((edge) => (
                      <line
                        key={edge.key}
                        x1={edge.x1 * 100}
                        y1={edge.y1 * 100}
                        x2={edge.x2 * 100}
                        y2={edge.y2 * 100}
                        stroke="rgba(255, 248, 232, 0.28)"
                        strokeWidth="0.16"
                      />
                    ))}
                  </svg>

                  {/* Existing visitor stars */}
                  {stars.map((s) => {
                    if (s.id === myStar?.id) return null;
                    const p = TINT_META[s.tint] ?? TINT_META.pearl;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onMouseEnter={() => setFullHoveredId(s.id)}
                        onMouseLeave={() => setFullHoveredId((cur) => (cur === s.id ? null : cur))}
                        onFocus={() => setFullHoveredId(s.id)}
                        onBlur={() => setFullHoveredId((cur) => (cur === s.id ? null : cur))}
                        aria-label={`${s.name}${s.note ? ` — ${s.note}` : ""}`}
                        style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 p-2 focus-visible:outline-none"
                      >
                        <StarFlare palette={p} size={13} active={fullHoveredId === s.id} />
                      </button>
                    );
                  })}

                  {fullHoveredStar && (
                    <div
                      style={{
                        left: `${Math.min(82, Math.max(18, fullHoveredStar.x * 100))}%`,
                        top: `${Math.max(14, fullHoveredStar.y * 100 - 4)}%`,
                        transform: "translate(-50%, -100%)",
                      }}
                      className="pointer-events-none absolute z-20 max-w-[230px] rounded-xl border border-white/15 bg-[#080c14]/88 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl"
                    >
                      <p className="font-serif text-sm italic text-[#fdfbf7]">{fullHoveredStar.name}</p>
                      {fullHoveredStar.note && <p className="mt-0.5 text-xs text-white/65">{fullHoveredStar.note}</p>}
                    </div>
                  )}

                  {/* Precision watch-bezel sight ring + realistic diffraction star flare */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: `${draft.x * 100}%`,
                      top: `${draft.y * 100}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <OpticalSightRing palette={draftPalette} />
                  </div>

                  {/* Astronomical engraved callout floating beside aimed star (desktop) */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: draft.x > 0.68 ? `${draft.x * 100 - 3.6}%` : `${draft.x * 100 + 3.6}%`,
                      top: `${draft.y * 100}%`,
                      transform: draft.x > 0.68 ? "translate(-100%, -50%)" : "translate(0, -50%)",
                    }}
                    className="pointer-events-none absolute hidden items-center gap-3 sm:flex"
                  >
                    {draft.x <= 0.68 && (
                      <span className="block h-px w-8 bg-gradient-to-r from-white/50 to-white/18" />
                    )}
                    <div className={draft.x > 0.68 ? "text-right" : "text-left"}>
                      <p className="font-serif text-[21px] font-normal italic leading-none text-[#fdfbf7] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
                        {name.trim() || "Untitled star"}
                      </p>
                      <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/60 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
                        {note.trim() || `RA ${liveCoords.ra} · DEC ${liveCoords.dec}`}
                      </p>
                    </div>
                    {draft.x > 0.68 && (
                      <span className="block h-px w-8 bg-gradient-to-l from-white/50 to-white/18" />
                    )}
                  </div>

                  {/* Compact mobile engraved callout safely clamped inside viewport */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: `${Math.min(72, Math.max(28, draft.x * 100))}%`,
                      top: draft.y < 0.24 ? `${draft.y * 100 + 8.5}%` : `${draft.y * 100 - 8.5}%`,
                      transform: draft.y < 0.24 ? "translate(-50%, 0)" : "translate(-50%, -100%)",
                    }}
                    className="pointer-events-none absolute max-w-[200px] text-center sm:hidden"
                  >
                    <p className="truncate font-serif text-[18px] font-normal italic leading-none text-[#fdfbf7] drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]">
                      {name.trim() || "Untitled star"}
                    </p>
                    <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.18em] text-white/65 drop-shadow-[0_1px_8px_rgba(0,0,0,0.95)]">
                      {note.trim() || `${liveCoords.ra} · ${liveCoords.dec}`}
                    </p>
                  </div>

                  {/* Floating Minimal Top Bar */}
                  <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:px-9 sm:py-7">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <span
                        className="size-1.5 rounded-full"
                        style={{
                          backgroundColor: draftPalette.core,
                          boxShadow: `0 0 10px ${draftPalette.flare}`,
                        }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-white/70 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-[10px] sm:tracking-[0.28em]">
                          Zenith Observatory
                        </p>
                        <h3 id="observatory-title" className="sr-only">
                          {myStar ? "Reposition your star" : "Leave a star"}
                        </h3>
                      </div>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-3 sm:gap-4">
                      <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-white/55 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:inline">
                        {liveCoords.ra} · {liveCoords.dec}
                      </span>
                      <button
                        type="button"
                        aria-label="Close observatory"
                        onClick={() => {
                          setOpen(false);
                          setError(null);
                        }}
                        className="grid size-11 place-items-center rounded-full border border-white/18 bg-[#070b13]/50 text-white/85 backdrop-blur-xl transition-all hover:border-white/40 hover:bg-[#070b13]/75 hover:text-white active:scale-95 sm:size-10"
                      >
                        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  </header>

                  {/* Sculptural Smoked-Glass Bottom Composer Bar (mobile card + desktop pill) */}
                  <m.form
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 14 }}
                    transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                    onSubmit={handleSubmit}
                    onClick={(e) => e.stopPropagation()}
                    className="fixed inset-x-3 bottom-[max(2.15rem,calc(env(safe-area-inset-bottom)+1.5rem))] z-30 mx-auto max-w-[820px] rounded-[22px] border border-white/18 bg-[#060a12]/72 px-4 py-3 shadow-[0_30px_90px_-14px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-2xl sm:inset-x-4 sm:bottom-8 sm:rounded-full sm:px-6 sm:py-3"
                  >
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-5">
                      <input
                        ref={nameRef}
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={NAME_MAX_LEN}
                        placeholder="Your name"
                        aria-label="Your name"
                        required
                        className="w-full border-b border-white/15 bg-transparent py-1.5 font-serif text-[16px] italic text-[#fdfbf7] placeholder:text-white/40 transition-colors focus:border-white/60 focus:outline-none sm:w-[150px] sm:shrink-0 sm:border-b-0 sm:border-r sm:border-white/14 sm:pr-4 sm:text-[15px]"
                      />

                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        maxLength={NOTE_MAX_LEN}
                        placeholder="A quiet note (optional)"
                        aria-label="Short note (optional)"
                        className="w-full flex-1 border-b border-white/15 bg-transparent py-1.5 text-[16px] text-white/95 placeholder:text-white/38 transition-colors focus:border-white/55 focus:outline-none sm:border-b-0 sm:text-[13px]"
                      />

                      <div className="flex items-center justify-between gap-3 pt-0.5 sm:justify-end sm:gap-4 sm:pt-0">
                        <div className="flex items-center gap-1.5 sm:gap-2.5" role="group" aria-label="Star hue">
                          {(["pearl", "cyan", "gold"] as StarTint[]).map((t) => {
                            const meta = TINT_META[t];
                            const selected = tint === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTint(t)}
                                aria-pressed={selected}
                                aria-label={`Star hue ${meta.label}`}
                                title={meta.label}
                                className={`grid size-9 place-items-center rounded-full transition-all sm:size-7 ${
                                  selected
                                    ? "ring-1 ring-white/70 ring-offset-2 ring-offset-[#060a12]"
                                    : "opacity-65 hover:opacity-100"
                                }`}
                              >
                                <span
                                  className="size-3.5 rounded-full sm:size-3"
                                  style={{
                                    backgroundColor: meta.core,
                                    boxShadow: `0 0 12px ${meta.corona}`,
                                  }}
                                />
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#faf8f4] px-5 text-[12.5px] font-semibold tracking-[0.01em] text-[#07090d] shadow-[0_6px_22px_-4px_rgba(255,248,232,0.44)] transition-all hover:scale-[1.03] hover:bg-white active:scale-[0.97] disabled:opacity-50 sm:h-9 sm:text-[12px]"
                        >
                          <span>{submitting ? "Charting…" : myStar ? "Update" : "Place star"}</span>
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="hidden"
                    />
                  </m.form>

                  <div className="pointer-events-none fixed inset-x-0 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 flex justify-center px-4 text-center sm:bottom-2.5">
                    {error ? (
                      <span className="font-mono text-[10px] text-rose-300" role="alert">
                        {error}
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/60 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-[9.5px] sm:tracking-[0.2em]">
                        {!configured
                          ? "Tap or drag sky to aim · preview mode locally"
                          : "Tap or drag sky to aim · 1 star per visitor"}
                      </span>
                    )}
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
