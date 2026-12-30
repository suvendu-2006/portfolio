"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  NETFLIX_SERIES_BY_ID,
  type NetflixEpisode,
  type NetflixSeriesData,
} from "@/data/netflix-series";
import { setStudioSpace } from "@/lib/scene-studio";

type SortMode = "suggestions" | "chronological" | "reverse" | "rating";
type LayoutView = "list" | "grid";

const ALL_SERIES_LIST: NetflixSeriesData[] = Object.values(NETFLIX_SERIES_BY_ID);

const NETFLIX_FONT_STYLE: React.CSSProperties = {
  fontFamily:
    'var(--font-plus-jakarta), var(--font-dm-sans), "Helvetica Neue", Helvetica, Arial, sans-serif',
};

function NetflixWordmark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1024 276.742"
      aria-label="Netflix"
      className="h-[20px] w-auto shrink-0 sm:h-[24px]"
    >
      <path
        d="M140.803 258.904c-15.404 2.705-31.079 3.516-47.294 5.676l-49.458-144.856v151.073c-15.404 1.621-29.457 3.783-44.051 5.945v-276.742h41.08l56.212 157.021v-157.021h43.511v258.904zm85.131-157.558c16.757 0 42.431-.811 57.835-.811v43.24c-19.189 0-41.619 0-57.835.811v64.322c25.405-1.621 50.809-3.785 76.482-4.596v41.617l-119.724 9.461v-255.39h119.724v43.241h-76.482v58.105zm237.284-58.104h-44.862v198.908c-14.594 0-29.188 0-43.239.539v-199.447h-44.862v-43.242h132.965l-.002 43.242zm70.266 55.132h59.187v43.24h-59.187v98.104h-42.433v-239.718h120.808v43.241h-78.375v55.133zm148.641 103.507c24.594.539 49.456 2.434 73.51 3.783v42.701c-38.646-2.434-77.293-4.863-116.75-5.676v-242.689h43.24v201.881zm109.994 49.457c13.783.812 28.377 1.623 42.43 3.242v-254.58h-42.43v251.338zm231.881-251.338l-54.863 131.615 54.863 145.127c-16.217-2.162-32.432-5.135-48.648-7.838l-31.078-79.994-31.617 73.51c-15.678-2.705-30.812-3.516-46.484-5.678l55.672-126.75-50.269-129.992h46.482l28.377 72.699 30.27-72.699h47.295z"
        fill="#E50914"
      />
    </svg>
  );
}

function NetflixNMark({ className = "h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 32"
      aria-hidden="true"
      className={`w-auto drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] ${className}`}
    >
      <path d="M0 0h5.4v32H0z" fill="#B1060F" />
      <path d="M12.6 0H18v32h-5.4z" fill="#B1060F" />
      <path d="M0 0h5.4L18 32h-5.4z" fill="#E50914" />
    </svg>
  );
}

export function NetflixSeriesView({ spaceId }: { spaceId: string }) {
  const series: NetflixSeriesData =
    NETFLIX_SERIES_BY_ID[spaceId] ?? NETFLIX_SERIES_BY_ID["more:dark"];

  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortMode>("suggestions");
  const [layoutView, setLayoutView] = useState<LayoutView>("list");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [seriesMenuOpen, setSeriesMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"season" | "sort" | null>(null);
  const [inMyList, setInMyList] = useState(false);
  const [liked, setLiked] = useState(false);
  const [activeEpisode, setActiveEpisode] = useState<NetflixEpisode | null>(null);

  useEffect(() => {
    setSeasonFilter("all");
    setSortBy("suggestions");
    setSearchQuery("");
    setActiveEpisode(null);
    setSeriesMenuOpen(false);
    setOpenDropdown(null);
    setInMyList(false);
    setLiked(false);
  }, [spaceId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveEpisode(null);
        setSeriesMenuOpen(false);
        setBellOpen(false);
        setOpenDropdown(null);
      }
    };
    const onDocClick = () => setOpenDropdown(null);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("click", onDocClick);
    };
  }, []);

  const seasonsList = useMemo(
    () => Array.from({ length: series.totalSeasons }, (_, idx) => idx + 1),
    [series.totalSeasons]
  );

  const visibleEpisodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = series.episodes.filter((ep) => {
      if (seasonFilter !== "all" && ep.season !== Number(seasonFilter)) {
        return false;
      }
      if (!q) return true;
      const code = `s${ep.season} e${ep.episode}`;
      const compactCode = `s${String(ep.season).padStart(2, "0")}e${String(ep.episode).padStart(2, "0")}`;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        code.includes(q) ||
        compactCode.includes(q)
      );
    });

    const sorted = [...filtered];
    if (sortBy === "suggestions") {
      sorted.sort((a, b) => {
        if (b.suggestionScore !== a.suggestionScore) {
          return b.suggestionScore - a.suggestionScore;
        }
        if (b.rating !== a.rating) return b.rating - a.rating;
        return a.season !== b.season ? a.season - b.season : a.episode - b.episode;
      });
    } else if (sortBy === "rating") {
      sorted.sort((a, b) =>
        b.rating !== a.rating
          ? b.rating - a.rating
          : a.season !== b.season
            ? a.season - b.season
            : a.episode - b.episode
      );
    } else if (sortBy === "reverse") {
      sorted.sort((a, b) =>
        b.season !== a.season ? b.season - a.season : b.episode - a.episode
      );
    } else {
      sorted.sort((a, b) =>
        a.season !== b.season ? a.season - b.season : a.episode - b.episode
      );
    }
    return sorted;
  }, [series.episodes, seasonFilter, sortBy, searchQuery]);

  const activeIndex = activeEpisode
    ? visibleEpisodes.findIndex((e) => e.id === activeEpisode.id)
    : -1;

  const featuredEpisode = visibleEpisodes[0] ?? series.episodes[0];
  const siblingSeries = ALL_SERIES_LIST.filter((s) => s.id !== series.id);

  return (
    <div
      style={NETFLIX_FONT_STYLE}
      className="min-h-screen w-full bg-[#141414] pb-20 text-white selection:bg-[#E50914] selection:text-white"
    >
      {/* Top Sticky Netflix PC Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-gradient-to-b from-[#0b0b0b]/95 via-[#141414]/90 to-[#141414]/85 px-4 py-3.5 backdrop-blur-md sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: Official Netflix SVG Logo + Primary Categories */}
          <div className="flex items-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setSeasonFilter("all");
                setSortBy("suggestions");
                setSearchQuery("");
              }}
              className="flex items-center transition-opacity hover:opacity-85"
              aria-label="Reset Netflix view"
            >
              <NetflixWordmark />
            </button>

            <nav
              aria-label="Netflix navigation"
              className="hidden items-center gap-5 text-[14px] font-medium md:flex"
            >
              <button
                type="button"
                onClick={() => setStudioSpace("home")}
                className="text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
              >
                Home
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSeriesMenuOpen((prev) => !prev);
                    setBellOpen(false);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-white transition-colors hover:text-[#e5e5e5]"
                >
                  <span>TV Shows</span>
                  <span className="text-[10px]">▾</span>
                </button>
                {seriesMenuOpen ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-full z-40 mt-3 w-48 rounded-md border border-white/15 bg-[#141414]/95 py-1.5 shadow-2xl backdrop-blur-md"
                  >
                    {ALL_SERIES_LIST.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSeriesMenuOpen(false);
                          setStudioSpace(s.id);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-[13px] transition-colors hover:bg-white/10 ${
                          s.id === series.id
                            ? "font-semibold text-white"
                            : "text-[#b3b3b3]"
                        }`}
                      >
                        <span>{s.title}</span>
                        <span className="text-[11px] text-white/45">
                          {s.totalSeasons} Seasons
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setStudioSpace("more:movie-nights")}
                className="text-[#e5e5e5] transition-colors hover:text-[#b3b3b3]"
              >
                Movies
              </button>

              <span className="text-[#b3b3b3]">{series.title}</span>
            </nav>
          </div>

          {/* Right: Search Input + Bell + Profile */}
          <div className="flex flex-1 items-center justify-end gap-3.5 sm:flex-initial">
            <div className="relative flex w-full max-w-[235px] items-center sm:w-[245px]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 size-4 text-white/75"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Titles, descriptions..."
                aria-label="Search episodes by title or description"
                className="h-8 w-full rounded-[2px] border border-white/40 bg-black/75 pl-8 pr-7 text-[13px] text-white outline-none placeholder:text-[#9a9a9a] focus:border-white"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 text-xs text-white/65 hover:text-white"
                >
                  ✕
                </button>
              ) : null}
            </div>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBellOpen((prev) => !prev);
                  setSeriesMenuOpen(false);
                }}
                aria-label="Top episode suggestion"
                className="grid size-8 place-items-center text-white transition-opacity hover:opacity-80"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-5"
                  aria-hidden="true"
                >
                  <path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6v-5a7 7 0 0 0-5.5-6.83V3a1.5 1.5 0 0 0-3 0v1.17A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z" />
                </svg>
              </button>
              {bellOpen && featuredEpisode ? (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-full z-40 mt-2.5 w-72 rounded border border-white/15 bg-[#181818] p-3.5 text-left shadow-2xl"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#E50914]">
                    Suggested Next
                  </p>
                  <p className="mt-1 text-[13.5px] font-semibold text-white">
                    {featuredEpisode.title} · S{featuredEpisode.season} E{featuredEpisode.episode}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-snug text-[#b3b3b3]">
                    {featuredEpisode.summary}
                  </p>
                </div>
              ) : null}
            </div>

            <div
              title="Shuv"
              className="hidden size-8 shrink-0 items-center justify-center rounded-[4px] bg-gradient-to-br from-[#2b7de9] to-[#11428a] sm:flex"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-white" aria-hidden="true">
                <circle cx="8.5" cy="9.5" r="1.4" />
                <circle cx="15.5" cy="9.5" r="1.4" />
                <path
                  d="M7.5 14.2c1.6 1.5 4.2 2.1 7.2 1.1"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Mobile Quick Nav Row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setStudioSpace("home")}
            className="rounded border border-white/15 px-2.5 py-1 text-[12px] text-[#d2d2d2]"
          >
            ← Home
          </button>
          {ALL_SERIES_LIST.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStudioSpace(s.id)}
              className={`rounded px-2.5 py-1 text-[12px] font-semibold ${
                s.id === series.id
                  ? "bg-[#E50914] text-white"
                  : "border border-white/15 bg-white/5 text-[#d2d2d2]"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>
      </header>

      {/* =====================================================================
          LATEST NETFLIX PC CINEMATIC HERO BANNER
         ===================================================================== */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        {/* Hero Backdrop Image */}
        <div className="relative min-h-[360px] w-full sm:min-h-[430px] lg:min-h-[480px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={series.heroImage}
            alt={series.title}
            className="absolute inset-0 size-full object-cover object-center opacity-70"
          />
          {/* Authentic Netflix Dual Vignettes */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-[#141414]/25" />

          {/* Hero Foreground Typography & Primary Action Bar */}
          <div className="relative z-10 flex min-h-[360px] flex-col justify-end px-4 pb-8 pt-10 sm:min-h-[430px] sm:px-8 sm:pb-10 lg:min-h-[480px] lg:px-12">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.35fr_0.85fr]">
              {/* Left Column: N SERIES + Show Display Title + Play / My List / Rate */}
              <div className="max-w-2xl space-y-4">
                <div className="flex items-center gap-2">
                  <NetflixNMark className="h-5" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.34em] text-[#dcdcdc]">
                    Series
                  </span>
                </div>

                {series.slug === "dark" ? (
                  <h1 className="text-[44px] font-extrabold uppercase leading-[0.95] tracking-[0.32em] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)] sm:text-[58px]">
                    DARK
                  </h1>
                ) : (
                  <h1 className="text-[36px] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-[#f8d7da] drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)] sm:text-[52px]">
                    SEX <span className="text-white">EDUCATION</span>
                  </h1>
                )}

                {/* Metadata Badges */}
                <div className="flex flex-wrap items-center gap-2.5 text-[14px] font-medium">
                  <span className="font-bold text-[#46d369]">
                    {series.matchPct}% Match
                  </span>
                  <span className="text-[#d2d2d2]">{series.years}</span>
                  <span className="border border-white/40 px-1.5 py-[1px] text-[11px] font-semibold text-white/90">
                    {series.maturity}
                  </span>
                  <span className="text-[#d2d2d2]">
                    {series.totalSeasons} Seasons
                  </span>
                  {series.audioSpecs.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-[2px] border border-white/35 px-1.5 py-[1px] text-[10px] font-semibold tracking-wide text-white/85"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

                {/* Primary Netflix Action Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (featuredEpisode) setActiveEpisode(featuredEpisode);
                    }}
                    className="inline-flex h-10 items-center gap-2.5 rounded-[4px] bg-white px-6 text-[15px] font-bold text-black transition-colors hover:bg-white/85 active:scale-[0.98]"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
                      <path d="M5 3.87v16.26a1 1 0 0 0 1.52.85l13.2-8.13a1 1 0 0 0 0-1.7L6.52 3.02A1 1 0 0 0 5 3.87Z" />
                    </svg>
                    <span>Play</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInMyList((v) => !v)}
                    aria-label={inMyList ? "Remove from My List" : "Add to My List"}
                    title={inMyList ? "In My List" : "Add to My List"}
                    className={`grid size-10 place-items-center rounded-full border-2 transition-colors ${
                      inMyList
                        ? "border-white bg-white/15 text-white"
                        : "border-white/55 bg-[#2a2a2a]/60 text-white hover:border-white"
                    }`}
                  >
                    {inMyList ? "✓" : "+"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setLiked((v) => !v)}
                    aria-label="Rate series"
                    title="I like this"
                    className={`grid size-10 place-items-center rounded-full border-2 transition-colors ${
                      liked
                        ? "border-white bg-white/15 text-white"
                        : "border-white/55 bg-[#2a2a2a]/60 text-white hover:border-white"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-[18px] w-[18px]"
                      aria-hidden="true"
                    >
                      <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3m7-2V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14Z" />
                    </svg>
                  </button>

                  {/* Quick Switch To Other Series */}
                  {siblingSeries.map((other) => (
                    <button
                      key={other.id}
                      type="button"
                      onClick={() => setStudioSpace(other.id)}
                      className="inline-flex h-10 items-center rounded-[4px] border border-white/25 bg-black/55 px-4 text-[13px] font-semibold text-white/90 backdrop-blur-sm transition-colors hover:border-white/60 hover:bg-white/15"
                    >
                      Switch to {other.title}
                    </button>
                  ))}
                </div>

                <p className="max-w-xl pt-1 text-[15px] leading-[1.55] text-[#f3f3f3]">
                  {series.logline}
                </p>
              </div>

              {/* Right Column: Netflix Two-Column Metadata */}
              <div className="space-y-2.5 text-[13.5px] leading-relaxed lg:justify-self-end lg:pb-1">
                <p>
                  <span className="text-[#808080]">Cast: </span>
                  <span className="text-[#e5e5e5]">{series.cast.join(", ")}</span>
                </p>
                <p>
                  <span className="text-[#808080]">Genres: </span>
                  <span className="text-[#e5e5e5]">{series.genres.join(", ")}</span>
                </p>
                <p>
                  <span className="text-[#808080]">This show is: </span>
                  <span className="text-[#e5e5e5]">{series.moods.join(", ")}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          EPISODES SECTION — Preferences + Sort For You + List/Grid Layout
         ===================================================================== */}
      <section className="px-4 pt-7 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 border-b border-white/[0.1] pb-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-[22px] font-bold tracking-tight text-white">
              Episodes
            </h2>
            <span className="text-[13.5px] font-medium text-[#999999]">
              {visibleEpisodes.length} episode{visibleEpisodes.length === 1 ? "" : "s"}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-3 sm:gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Select Your Preferences (All Seasons Default) */}
            <div className="flex items-center gap-2 text-[13px] text-[#a3a3a3]">
              <span className="whitespace-nowrap">Select your preferences</span>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Select your preferences"
                  aria-haspopup="listbox"
                  aria-expanded={openDropdown === "season"}
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === "season" ? null : "season"))
                  }
                  className="inline-flex h-9 min-w-[128px] items-center justify-between gap-3 rounded-[4px] border border-white/30 bg-[#242424] px-3.5 text-[13.5px] font-semibold text-white transition-colors hover:border-white/70 focus-visible:outline-none"
                >
                  <span>
                    {seasonFilter === "all" ? "All Seasons" : `Season ${seasonFilter}`}
                  </span>
                  <span aria-hidden="true" className="text-[10px] text-white/85">
                    ▾
                  </span>
                </button>
                {openDropdown === "season" ? (
                  <ul
                    role="listbox"
                    aria-label="Seasons"
                    className="absolute right-0 top-full z-40 mt-1.5 w-44 rounded border border-white/20 bg-[#242424] py-1 shadow-2xl"
                  >
                    <li>
                      <button
                        type="button"
                        role="option"
                        aria-selected={seasonFilter === "all"}
                        onClick={() => {
                          setSeasonFilter("all");
                          setOpenDropdown(null);
                        }}
                        className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] hover:bg-white/10 ${
                          seasonFilter === "all" ? "font-semibold text-white" : "text-[#cccccc]"
                        }`}
                      >
                        <span>All Seasons</span>
                        {seasonFilter === "all" ? <span className="text-[11px]">✓</span> : null}
                      </button>
                    </li>
                    {seasonsList.map((s) => {
                      const val = String(s);
                      const active = seasonFilter === val;
                      return (
                        <li key={s}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setSeasonFilter(val);
                              setOpenDropdown(null);
                            }}
                            className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] hover:bg-white/10 ${
                              active ? "font-semibold text-white" : "text-[#cccccc]"
                            }`}
                          >
                            <span>Season {s}</span>
                            {active ? <span className="text-[11px]">✓</span> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>

            {/* Sort By (Suggestions For You Default) */}
            <div className="flex items-center gap-2 text-[13px] text-[#a3a3a3]">
              <span className="whitespace-nowrap">Sort by</span>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Sort by"
                  aria-haspopup="listbox"
                  aria-expanded={openDropdown === "sort"}
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === "sort" ? null : "sort"))
                  }
                  className="inline-flex h-9 min-w-[184px] items-center justify-between gap-3 rounded-[4px] border border-white/30 bg-[#242424] px-3.5 text-[13.5px] font-semibold text-white transition-colors hover:border-white/70 focus-visible:outline-none"
                >
                  <span>
                    {sortBy === "suggestions"
                      ? "Suggestions For You"
                      : sortBy === "chronological"
                        ? "Chronological (S1 → Final)"
                        : sortBy === "reverse"
                          ? "Newest First"
                          : "Highest Rated"}
                  </span>
                  <span aria-hidden="true" className="text-[10px] text-white/85">
                    ▾
                  </span>
                </button>
                {openDropdown === "sort" ? (
                  <ul
                    role="listbox"
                    aria-label="Sort order"
                    className="absolute right-0 top-full z-40 mt-1.5 w-56 rounded border border-white/20 bg-[#242424] py-1 shadow-2xl"
                  >
                    {(
                      [
                        { value: "suggestions", label: "Suggestions For You" },
                        { value: "chronological", label: "Chronological (S1 → Final)" },
                        { value: "reverse", label: "Newest First" },
                        { value: "rating", label: "Highest Rated" },
                      ] as const
                    ).map((opt) => {
                      const active = sortBy === opt.value;
                      return (
                        <li key={opt.value}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setSortBy(opt.value);
                              setOpenDropdown(null);
                            }}
                            className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-[13px] hover:bg-white/10 ${
                              active ? "font-semibold text-white" : "text-[#cccccc]"
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active ? <span className="text-[11px]">✓</span> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            </div>

            {/* List / Grid View Switch */}
            <div className="inline-flex rounded-[4px] border border-white/20 bg-[#242424] p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => setLayoutView("list")}
                className={`rounded-[3px] px-2.5 py-1 font-medium transition-colors ${
                  layoutView === "list"
                    ? "bg-white text-black"
                    : "text-[#b3b3b3] hover:text-white"
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => setLayoutView("grid")}
                className={`rounded-[3px] px-2.5 py-1 font-medium transition-colors ${
                  layoutView === "grid"
                    ? "bg-white text-black"
                    : "text-[#b3b3b3] hover:text-white"
                }`}
              >
                Grid
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {visibleEpisodes.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-lg border border-white/10 bg-[#181818] py-16 text-center">
            <p className="text-base font-medium text-white">
              No episodes match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSeasonFilter("all");
              }}
              className="mt-4 rounded bg-[#E50914] px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              Show all episodes
            </button>
          </div>
        ) : layoutView === "list" ? (
          /* Latest Netflix PC Desktop Vertical Episode List (Index + Thumbnail + Title + Runtime + Synopsis) */
          <div className="divide-y divide-[#2b2b2b]">
            {visibleEpisodes.map((ep, idx) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => setActiveEpisode(ep)}
                className="group flex w-full flex-col gap-4 rounded-[4px] px-2 py-5 text-left transition-colors hover:bg-[#242424]/75 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
              >
                {/* Episode Order Index */}
                <span className="hidden w-7 shrink-0 text-center text-[22px] font-medium tabular-nums text-[#d2d2d2] sm:block">
                  {idx + 1}
                </span>

                {/* 16:9 Episode Thumbnail with Hover Play Circle */}
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-[4px] bg-[#1f1f1f] sm:w-[168px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ep.image}
                    alt={`${ep.title} (S${ep.season} E${ep.episode})`}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 grid place-items-center bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <span className="grid size-10 place-items-center rounded-full border border-white bg-black/65 pl-0.5 text-white shadow-lg">
                      ▶
                    </span>
                  </div>
                </div>

                {/* Title, Season/Ep Tag, Runtime, and Multi-Line Synopsis */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3 className="text-[15.5px] font-bold text-white">
                        {ep.title}
                      </h3>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#dcdcdc]">
                        S{ep.season} E{ep.episode}
                      </span>
                    </div>
                    <span className="text-[14px] font-medium text-[#d2d2d2]">
                      {ep.runtime}m
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[13.5px] leading-[1.45] text-[#b3b3b3]">
                    {ep.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Compact Widescreen Grid Mode */
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {visibleEpisodes.map((ep) => (
              <button
                key={ep.id}
                type="button"
                onClick={() => setActiveEpisode(ep)}
                className="group relative aspect-video w-full overflow-hidden rounded-[6px] bg-[#1d1d1d] text-left transition-all duration-200 hover:z-20 hover:scale-[1.03] hover:shadow-[0_14px_34px_rgba(0,0,0,0.85)] hover:ring-1 hover:ring-white/45"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ep.image}
                  alt={`${ep.title} (S${ep.season} E${ep.episode})`}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span className="pointer-events-none absolute left-2 top-2">
                  <NetflixNMark />
                </span>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/95 via-black/45 to-transparent px-2.5 pb-2 pt-9">
                  <span className="line-clamp-2 text-[12.5px] font-semibold leading-tight text-white">
                    {ep.title}
                  </span>
                  <span className="shrink-0 text-[11px] font-medium tracking-wide text-white/80">
                    S{ep.season} E{ep.episode}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          ABOUT [SHOW NAME] FOOTER SECTION
         ===================================================================== */}
      <footer className="mt-10 border-t border-white/[0.08] px-4 pt-8 sm:px-8 lg:px-12">
        <h3 className="text-[20px] font-bold text-white">
          About <span className="font-normal text-[#e5e5e5]">{series.title}</span>
        </h3>
        <div className="mt-4 space-y-2 text-[13.5px] leading-relaxed">
          <p>
            <span className="text-[#808080]">Creators: </span>
            <span className="text-[#e5e5e5]">{series.creators.join(", ")}</span>
          </p>
          <p>
            <span className="text-[#808080]">Cast: </span>
            <span className="text-[#e5e5e5]">{series.cast.join(", ")}</span>
          </p>
          <p>
            <span className="text-[#808080]">Genres: </span>
            <span className="text-[#e5e5e5]">{series.genres.join(", ")}</span>
          </p>
          <p>
            <span className="text-[#808080]">Maturity rating: </span>
            <span className="mr-2 border border-white/40 px-1.5 py-[1px] text-[11px] font-semibold text-white">
              {series.maturity}
            </span>
            <span className="text-[#e5e5e5]">{series.moods.join(", ")}</span>
          </p>
        </div>
      </footer>

      {/* Netflix PC Episode Detail Modal */}
      {activeEpisode &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${series.title}: ${activeEpisode.title}`}
            onClick={() => setActiveEpisode(null)}
            className="fixed inset-0 z-[220] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            style={NETFLIX_FONT_STYLE}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-lg border border-white/10 bg-[#181818] text-white shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
            >
              <div className="relative aspect-video w-full bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeEpisode.image}
                  alt={activeEpisode.title}
                  className="size-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-black/25 to-transparent" />

                <button
                  type="button"
                  onClick={() => setActiveEpisode(null)}
                  aria-label="Close episode modal"
                  className="absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-full bg-[#181818]/90 text-lg text-white transition hover:bg-white/20"
                >
                  ✕
                </button>

                <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-white/80">
                      <NetflixNMark />
                      <span>
                        {series.title} · Season {activeEpisode.season} Episode{" "}
                        {activeEpisode.episode}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
                      {activeEpisode.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#bcbcbc]">
                  <span className="font-semibold text-[#46d369]">
                    {Math.min(99, Math.max(82, activeEpisode.suggestionScore))}% Match
                  </span>
                  <span>{activeEpisode.airdate.slice(0, 4)}</span>
                  <span className="rounded-[2px] border border-white/30 px-1.5 py-[1px] text-[10.5px] text-white">
                    {series.maturity}
                  </span>
                  <span>{activeEpisode.runtime} min</span>
                  <span className="text-white/90">★ {activeEpisode.rating.toFixed(1)}</span>
                </div>

                <p className="text-[14.5px] leading-relaxed text-[#e5e5e5]">
                  {activeEpisode.summary}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeIndex <= 0}
                      onClick={() => {
                        if (activeIndex > 0) {
                          setActiveEpisode(visibleEpisodes[activeIndex - 1]);
                        }
                      }}
                      className="rounded border border-white/25 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      ← Prev Episode
                    </button>
                    <button
                      type="button"
                      disabled={activeIndex < 0 || activeIndex >= visibleEpisodes.length - 1}
                      onClick={() => {
                        if (activeIndex >= 0 && activeIndex < visibleEpisodes.length - 1) {
                          setActiveEpisode(visibleEpisodes[activeIndex + 1]);
                        }
                      }}
                      className="rounded border border-white/25 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      Next Episode →
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveEpisode(null)}
                    className="rounded bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-white/85"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
