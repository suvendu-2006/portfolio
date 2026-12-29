"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { githubUser } from "@/data/content";
import fallbackContributions from "@/data/github-contributions-fallback.json";
import { HairLine } from "@/components/hairline";
import { MaskReveal } from "@/components/mask-reveal";
import { InkFill } from "@/components/ink-fill";
import { DrawLine } from "@/components/draw-line";
import { CodingStatus } from "@/components/coding-status";

interface Day {
  date: string;
  count: number;
  level: number;
}

const LEVEL_BG = [
  "bg-line/65", // no contributions
  "bg-accent/25",
  "bg-accent/45",
  "bg-accent/70",
  "bg-accent",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GAP = 3;

function cellCountLabel(count: number) {
  if (count <= 0) return null;
  return count > 99 ? "99+" : String(count);
}

function cellTextClass(level: number, count: number) {
  const tone = level >= 3 ? "text-[#081814]" : "text-ink";
  const size =
    count > 99
      ? "text-[6.5px] tracking-[-0.06em]"
      : count >= 10
        ? "text-[7.5px] tracking-[-0.04em]"
        : "text-[8.5px]";
  return `${tone} ${size}`;
}

function formatDayDate(dateStr: string) {
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * Live GitHub contribution calendar — a full year of commits pulled from
 * the public GitHub API (cached server-side), stretched cleanly edge-to-edge
 * on desktop and smoothly scrollable on mobile so zero squares get clipped.
 */
export function GithubActivity() {
  const [data, setData] = useState<{ total: number; days: Day[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [tooltip, setTooltip] = useState<{
    day: Day;
    x: number;
    y: number;
    flipBelow: boolean;
  } | null>(null);
  const gridWrapperRef = useRef<HTMLDivElement>(null);
  const scrollWrapperRef = useRef<HTMLDivElement>(null);

  // Scroll to the latest week only when the container actually overflows horizontally (mobile/narrow screens)
  useEffect(() => {
    const el = scrollWrapperRef.current;
    if (data && el && el.scrollWidth > el.clientWidth + 2) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [data]);

  // Trigger cascade ONCE when scrolled into view so squares never flicker or disappear
  const panelRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [instant, setInstant] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInstant(true);
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!shown || !data) return;
    if (instant) {
      setCount(data.total);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 1100;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * data.total));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, data, instant]);

  const showTooltip = (day: Day, el: HTMLElement) => {
    const container = gridWrapperRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    const centerX = elRect.left - containerRect.left + elRect.width / 2;
    const topY = elRect.top - containerRect.top;
    const flipBelow = topY < 48;

    setTooltip({
      day,
      x: centerX,
      y: flipBelow ? topY + elRect.height + 8 : topY - 8,
      flipBelow,
    });
  };

  useEffect(() => {
    let alive = true;
    const year = new Date().getFullYear();
    fetch(`/api/github?y=${year}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("api"))))
      .then((d) => {
        if (!alive) return;
        const days: Day[] = Array.isArray(d.contributions) ? d.contributions : [];
        if (!days.length) throw new Error("empty");
        const totalCount = Number(
          d.total?.[String(year)] ??
            d.total?.["lastYear"] ??
            days.reduce((acc, cur) => acc + (cur.count || 0), 0)
        );
        setData({ total: totalCount, days });
      })
      .catch(() => {
        if (!alive) return;
        const fallbackDays: Day[] = Array.isArray(fallbackContributions.contributions)
          ? fallbackContributions.contributions
          : [];
        if (fallbackDays.length > 0) {
          const fallbackTotal = Number(
            (fallbackContributions.total as Record<string, number>)?.[String(year)] ??
              (fallbackContributions.total as Record<string, number>)?.["lastYear"] ??
              fallbackDays.reduce((acc, cur) => acc + (cur.count || 0), 0)
          );
          setData({ total: fallbackTotal, days: fallbackDays });
        } else {
          setFailed(true);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  const year = new Date().getFullYear();
  const todayStr = useMemo(
    () =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
    []
  );

  const days = useMemo(() => {
    const rawDays = data?.days ?? [];
    return [...rawDays].sort((a, b) => a.date.localeCompare(b.date));
  }, [data?.days]);

  // Group days into Sunday-start week columns
  const weeks: Array<Day | null>[] = useMemo(() => {
    if (!days.length) return [];
    const firstWeekday = new Date(days[0].date + "T12:00:00Z").getUTCDay();
    const padded: Array<Day | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...days,
    ];
    const result: Array<Day | null>[] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      // Pad the final week to 7 rows so the grid stays a clean full rectangle
      while (slice.length < 7) slice.push(null);
      result.push(slice);
    }
    return result;
  }, [days]);

  // Accurate month labels — skips a tiny trailing December prefix so Jan always appears cleanly
  const monthLabels: Array<string | null> = useMemo(() => {
    const labels: Array<string | null> = Array(weeks.length).fill(null);
    let lastMonth: number | null = null;
    let lastLabelCol = -99;

    weeks.forEach((week, col) => {
      // Pick the dominant month of the week column (the majority of its non-null days)
      const firstDay = week.find((d) => d !== null);
      if (!firstDay) return;
      const monthCounts = new Map<number, number>();
      for (const d of week) {
        if (!d) continue;
        const m = Number(d.date.slice(5, 7)) - 1;
        monthCounts.set(m, (monthCounts.get(m) ?? 0) + 1);
      }
      // If a new month starts in this column and it's not col 0 with <= 4 days of prior year
      const colMonth = Number(firstDay.date.slice(5, 7)) - 1;
      const daysInCol = Array.from(monthCounts.values()).reduce((a, b) => a + b, 0);
      const hasNewMonth = Array.from(monthCounts.keys()).some((m) => lastMonth !== null && m !== lastMonth);

      if (lastMonth === null) {
        if (col === 0 && monthCounts.size > 1 && daysInCol <= 7) {
          // Wait for col 1 (e.g. Jan) instead of stamping a tiny partial prior-Dec
          lastMonth = colMonth;
          return;
        }
        lastMonth = colMonth;
        labels[col] = MONTHS[colMonth];
        lastLabelCol = col;
      } else if (hasNewMonth) {
        const nextM = Array.from(monthCounts.keys()).find((m) => m !== lastMonth);
        if (nextM !== undefined) {
          lastMonth = nextM;
          if (col - lastLabelCol >= 2 && col < weeks.length - 1) {
            labels[col] = MONTHS[nextM];
            lastLabelCol = col;
          }
        }
      }
    });

    return labels;
  }, [weeks]);

  const columns = Math.max(weeks.length, 52);
  const gridTemplate = `repeat(${columns}, minmax(0, 1fr))`;

  return (
    <section id="github" aria-label="GitHub activity" className="mood-studio scroll-mt-20 py-20 sm:py-28">
      <HairLine />
      <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
        <p className="editorial-kicker mb-3">GitHub · Live</p>
        <h2 className="editorial-heading text-balance">
          <MaskReveal delay={0.08}>
            <InkFill>
              Consistent by{" "}
              <span className="relative inline-block font-serif font-medium italic text-accent">
                habit
                <DrawLine className="bottom-[-6px] h-[2px] bg-accent/70" delay={0.5} />
              </span>
              .
            </InkFill>
          </MaskReveal>
        </h2>
        <p className="mb-8 mt-3 max-w-xl text-base leading-relaxed text-soft sm:mb-10">
          A year of commits, pulled live from my GitHub. Every square is a day I shipped
          something.
        </p>

        <div ref={panelRef} className="editorial-surface rounded-[22px] p-5 sm:p-6">
          {failed ? (
            <p className="py-8 text-center text-sm text-muted">
              GitHub is not responding right now —{" "}
              <a
                href={`https://github.com/${githubUser}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent hover:underline"
              >
                view my profile directly
              </a>
              .
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="font-display text-lg font-bold text-ink sm:text-xl" aria-live="polite">
                  {data ? (
                    <>
                      {count.toLocaleString("en-IN")}{" "}
                      <span className="font-medium text-muted">
                        contributions in {year}
                      </span>
                    </>
                  ) : (
                    <span className="inline-block h-6 w-52 animate-pulse rounded-md bg-line/70" />
                  )}
                </p>
                <CodingStatus />
              </div>

              <div
                ref={scrollWrapperRef}
                className="scroll-contain mt-5 overflow-x-auto px-1 py-2 [scrollbar-width:thin] sm:-mx-1"
              >
                <div
                  ref={gridWrapperRef}
                  onMouseLeave={() => setTooltip(null)}
                  className="relative w-full min-w-[780px] select-none"
                >
                  {/* Month labels aligned directly to full-width grid columns */}
                  <div
                    className="mb-2 grid text-left font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-muted"
                    style={{ gridTemplateColumns: gridTemplate, columnGap: GAP }}
                  >
                    {monthLabels.map((label, i) => (
                      <span key={i} className="h-3.5 overflow-visible whitespace-nowrap">
                        {label ?? ""}
                      </span>
                    ))}
                  </div>

                  {/* Full-width edge-to-edge calendar grid (zero right gap, zero clipped edges) */}
                  <div
                    className="grid grid-rows-7"
                    style={{
                      gridTemplateColumns: gridTemplate,
                      gridAutoFlow: "column",
                      columnGap: GAP,
                      rowGap: GAP,
                    }}
                    role="img"
                    aria-label={`Contribution calendar for ${year}: ${data ? `${data.total} contributions` : "loading"}`}
                  >
                    {(days.length ? weeks : Array.from({ length: 52 }, () => Array(7).fill(null))).map(
                      (week, w) =>
                        week.map((day, d) => {
                          const key = `${year}-${w}-${d}`;
                          const delay = instant ? 0 : Math.min(w * 6 + d * 4, 340);
                          const cellAnim = shown
                            ? "animate-[cell-in_.32s_cubic-bezier(0.22,1,0.36,1)_both]"
                            : "opacity-0";

                          if (!day) {
                            return (
                              <span
                                key={key}
                                aria-hidden="true"
                                className="aspect-square w-full"
                              />
                            );
                          }

                          const isToday = day.date === todayStr;
                          const label = data ? cellCountLabel(day.count) : null;

                          return (
                            <span
                              key={key}
                              className={`aspect-square w-full ${cellAnim}`}
                              style={{ animationDelay: `${delay}ms` }}
                            >
                              <span
                                onMouseEnter={(e) => showTooltip(day, e.currentTarget)}
                                onTouchStart={(e) => showTooltip(day, e.currentTarget)}
                                className={`relative flex size-full cursor-pointer items-center justify-center rounded-[3px] transition-all duration-150 ${
                                  data ? LEVEL_BG[Math.min(day.level, 4)] : "bg-line/40"
                                } ${
                                  isToday
                                    ? "ring-1 ring-accent ring-offset-1 ring-offset-panel"
                                    : ""
                                } hover:z-20 hover:scale-125 hover:ring-2 hover:ring-accent`}
                              >
                                {label !== null && (
                                  <span
                                    aria-hidden="true"
                                    className={`font-body font-bold leading-none tabular-nums ${cellTextClass(day.level, day.count)}`}
                                  >
                                    {label}
                                  </span>
                                )}
                              </span>
                            </span>
                          );
                        })
                    )}
                  </div>

                  {/* Interactive floating commit tooltip */}
                  {tooltip && (
                    <div
                      className={`pointer-events-none absolute z-30 transition-transform duration-75 ease-out ${
                        tooltip.flipBelow ? "-translate-x-1/2 translate-y-0" : "-translate-x-1/2 -translate-y-full"
                      }`}
                      style={{
                        left: Math.max(
                          76,
                          Math.min((gridWrapperRef.current?.clientWidth ?? 800) - 76, tooltip.x)
                        ),
                        top: tooltip.y,
                      }}
                    >
                      <div className="whitespace-nowrap rounded-lg border border-line bg-panel/95 px-3 py-1.5 shadow-2xl backdrop-blur-md">
                        <p className="text-xs font-semibold leading-tight text-ink">
                          <span className={tooltip.day.count > 0 ? "font-bold text-accent" : "text-muted"}>
                            {tooltip.day.count === 0
                              ? "No commits"
                              : `${tooltip.day.count} ${tooltip.day.count === 1 ? "commit" : "commits"}`}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] leading-tight text-soft">
                          on {formatDayDate(tooltip.day.date)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted">
                <span className="flex items-center gap-1.5">
                  less
                  {LEVEL_BG.map((bg, i) => (
                    <span key={i} className={`size-2.5 rounded-[2px] ${bg}`} />
                  ))}
                  more
                </span>
                <a
                  href={`https://github.com/${githubUser}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-accent hover:underline"
                >
                  github.com/{githubUser} →
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
