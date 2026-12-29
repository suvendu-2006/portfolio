"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useScroll } from "framer-motion";
import { NavLiquidGlass } from "@/components/nav-liquid-glass";
import { ThemeToggle } from "@/components/theme-toggle";
import { SeasonToggle } from "@/components/snow-toggle";
import { SpotifyBrand } from "@/components/spotify-now";
import { getSeasonState, subscribeSeason, type SeasonState } from "@/lib/season";
import { getStudioSettings, hydrateStudioSettings, subscribeStudio, type StudioModeId } from "@/lib/scene-studio";

const links = [
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const [active, setActive] = useState("");
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [hoveredPillKind, setHoveredPillKind] = useState<string | null>(null);
  const [webglGlass, setWebglGlass] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [showSnowControl, setShowSnowControl] = useState(false);
  const [studioMode, setStudioMode] = useState<StudioModeId>("classic");

  useEffect(() => {
    const { settings } = hydrateStudioSettings();
    setStudioMode(settings.mode);
    return subscribeStudio((s) => setStudioMode(s.mode));
  }, []);
  const headerRef = useRef<HTMLElement>(null);
  const headerInnerRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillBox, setPillBox] = useState({ left: 4, top: 2, width: 76, height: 28, visible: false });

  const mobileMenuOpenRef = useRef(mobileMenuOpen);
  mobileMenuOpenRef.current = mobileMenuOpen;

  // Consolidated rAF-throttled scroll tracker:
  // smart hide/show + scrolled state + active section (only measured when nav/drawer is visible)
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;

    const measure = () => {
      raf = 0;
      const y = window.scrollY;

      if (mobileMenuOpenRef.current) {
        setHidden(false);
      } else if (y > lastY + 6 && y > 140) {
        setHidden(true);
      } else if (y < lastY - 6 || y < 140) {
        setHidden(false);
      }
      lastY = y;

      const nextScrolled = y > 20;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      if (window.innerWidth >= 768 || mobileMenuOpenRef.current) {
        const line = window.innerHeight * 0.4;
        let current = "";
        for (const { href } of links) {
          const el = document.getElementById(href.slice(1));
          if (el && el.getBoundingClientRect().top <= line) current = href.slice(1);
        }
        setActive((prev) => (prev === current ? prev : current));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) setHidden(false);
  }, [mobileMenuOpen]);

  // Close mobile menu on resize to tablet/desktop (>= 768px)
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Sync dark/light theme for Apple ScrollEdgeEffectStyle.soft
  useEffect(() => {
    const sync = () => {
      setIsLight(document.documentElement.dataset.theme === "light");
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mo.disconnect();
    };
  }, []);

  // Show the seasonal atmosphere pill whenever today is in an active season
  // (Winter / Spring / Monsoon / Autumn) or when a visitor previews one via ⌘K.
  useEffect(() => {
    const syncSeason = (st: SeasonState) => {
      setShowSnowControl(st.calendar !== "clear" || st.enabled || st.isPreview);
    };
    syncSeason(getSeasonState());
    return subscribeSeason(syncSeason);
  }, []);

  useEffect(() => {
    // Re-measure WebGL Liquid Glass pill layout when the seasonal snow pill mounts/unmounts
    window.dispatchEvent(new CustomEvent("shuv:nav-layout-dirty"));
  }, [showSnowControl]);

  const focusedNavKey = hoveredHref ?? (active ? `#${active}` : "");

  // Measure live anchor geometry for horizontal Apple Liquid Glass capsule glide
  useEffect(() => {
    const syncPill = () => {
      const strip = stripRef.current;
      const anchor = focusedNavKey ? linkRefs.current[focusedNavKey] : null;
      if (!strip || !anchor) {
        setPillBox((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const sb = strip.getBoundingClientRect();
      const ab = anchor.getBoundingClientRect();
      if (ab.width <= 0 || ab.height <= 0) return;
      setPillBox({
        left: ab.left - (sb.left + strip.clientLeft),
        top: ab.top - (sb.top + strip.clientTop),
        width: ab.width,
        height: ab.height,
        visible: true,
      });
    };

    syncPill();
    document.fonts?.ready?.then(syncPill).catch(() => {});
    window.addEventListener("resize", syncPill);
    return () => window.removeEventListener("resize", syncPill);
  }, [focusedNavKey]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    const targetId = href.replace("#", "");
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      const headerOffset = 64;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      window.history.pushState(null, "", href);
    }
  };

  if (pathname === "/music" || studioMode === "studio") return null;

  return (
    <>
      <header
        ref={headerRef}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hidden ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        {/* ScrollEdgeEffectStyle.soft — absent at Hero top so sky/aurora extends unobstructed; soft fade on scroll */}
        <div
          aria-hidden="true"
          data-scrolled={scrolled ? "true" : "false"}
          className="lg-scroll-edge-soft pointer-events-none absolute inset-x-0 top-0 h-20"
        />
        <m.div
          aria-hidden="true"
          className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-accent"
          style={{ scaleX: scrollYProgress }}
        />
        <div
          ref={headerInnerRef}
          className="relative mx-auto flex h-16 max-w-content items-center justify-between gap-2 px-3.5 sm:px-5"
        >
          {/* Shared Single-Pass GlassEffectContainer Optical Layer */}
          <NavLiquidGlass
            headerRef={headerRef}
            containerRef={headerInnerRef}
            stripRef={stripRef}
            pillBox={pillBox}
            focusedKey={focusedNavKey}
            hovered={hoveredHref !== null}
            hoveredPillKind={hoveredPillKind}
            isLight={isLight}
            headerHidden={hidden}
            onWebGLStateChange={setWebglGlass}
          />

          {/* Leading Spotify Brand — kept clean outside Liquid Glass */}
          <div className="relative z-20 min-w-0 shrink">
            <SpotifyBrand />
          </div>

          {/* Center & Trailing Navigation Groups (visible cleanly from md 768px+) */}
          <nav aria-label="Primary" className="hidden md:flex shrink-0 items-center gap-1.5 lg:gap-2 xl:gap-3">
            {/* Segmented Apple Liquid Glass Strip for Projects · Skills · About · Contact */}
            <div
              ref={stripRef}
              data-glass-pill="strip"
              onMouseLeave={() => {
                if (!webglGlass) setHoveredHref(null);
              }}
              className={`lg-glass-pill relative z-20 flex items-center gap-0.5 rounded-full px-1 py-0.5 ${
                webglGlass
                  ? "lg-glass-pill-live border border-transparent"
                  : "border border-line/70 bg-panel/75 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.35)] backdrop-blur-md"
              }`}
            >
              {/* Solid accessible fallback pill if WebGL2 unavailable or Reduce Transparency is enabled */}
              {!webglGlass && pillBox.visible && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-10 rounded-full border border-line bg-ink/10 transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
                  style={{
                    width: `${pillBox.width}px`,
                    height: `${pillBox.height}px`,
                    transform: `translate3d(${pillBox.left}px, ${pillBox.top}px, 0)`,
                  }}
                />
              )}

              {links.map((link, i) => {
                const isActive = active === link.href.slice(1);
                return (
                  <a
                    key={link.href}
                    ref={(el) => {
                      linkRefs.current[link.href] = el;
                    }}
                    data-nav-href={link.href}
                    href={link.href}
                    onMouseEnter={() => {
                      if (!webglGlass) setHoveredHref(link.href);
                    }}
                    onClick={(e) => handleNavClick(e, link.href)}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative z-30 shrink-0 rounded-full px-2 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 lg:px-3 lg:text-[13px] ${
                      webglGlass ? "text-transparent" : isActive ? "text-ink" : "text-soft hover:text-ink"
                    }`}
                  >
                    <span
                      data-nav-num="true"
                      className={`mr-1.5 hidden text-[10px] lg:inline ${
                        webglGlass ? "text-transparent" : isActive ? "text-accent" : "text-muted"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span data-nav-text="true">{link.label}</span>
                  </a>
                );
              })}
            </div>

            {/* Trailing Utility & CTA Group */}
            <div className="relative z-20 flex items-center gap-1.5">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="See Resume (opens PDF in a new tab)"
                data-glass-pill="resume"
                onMouseEnter={() => setHoveredPillKind("resume")}
                onMouseLeave={() => setHoveredPillKind((k) => (k === "resume" ? null : k))}
                className={`lg-glass-pill group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium text-ink transition-transform active:scale-95 ${
                  webglGlass
                    ? "lg-glass-pill-live border border-transparent"
                    : "border border-line bg-panel/70 hover:border-accent backdrop-blur-md"
                }`}
              >
                <span>See Resume</span>
                <svg
                  className="size-3 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 17L17 7M17 7H7M17 7V17" />
                </svg>
              </a>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("shuv:open-palette"))}
                aria-label="Open command palette"
                title="Command palette (⌘K)"
                data-glass-pill="cmdk"
                onMouseEnter={() => setHoveredPillKind("cmdk")}
                onMouseLeave={() => setHoveredPillKind((k) => (k === "cmdk" ? null : k))}
                className={`lg-glass-pill hidden shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] text-ink/80 transition-colors hover:text-ink xl:flex ${
                  webglGlass
                    ? "lg-glass-pill-live border border-transparent"
                    : "border border-line bg-panel/70 hover:border-accent/50 backdrop-blur-md"
                }`}
              >
                ⌘K
              </button>
              {showSnowControl && (
                <div
                  data-glass-pill="snow"
                  onMouseEnter={() => setHoveredPillKind("snow")}
                  onMouseLeave={() => setHoveredPillKind((k) => (k === "snow" ? null : k))}
                  className={`rounded-full ${webglGlass ? "lg-glass-pill-live" : ""}`}
                >
                  <SeasonToggle glassBacked={webglGlass} />
                </div>
              )}
              <div
                data-glass-pill="theme"
                onMouseEnter={() => setHoveredPillKind("theme")}
                onMouseLeave={() => setHoveredPillKind((k) => (k === "theme" ? null : k))}
                className={`rounded-full ${webglGlass ? "lg-glass-pill-live" : ""}`}
              >
                <ThemeToggle glassBacked={webglGlass} />
              </div>
            </div>
          </nav>

          {/* Mobile Action Buttons (< 768px) */}
          <div className="relative z-20 flex shrink-0 items-center gap-1.5 md:hidden">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="See Resume"
              data-glass-pill="resume"
              className={`lg-glass-pill flex h-9 shrink-0 whitespace-nowrap items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-ink transition-colors active:scale-95 ${
                webglGlass
                  ? "lg-glass-pill-live border border-transparent"
                  : "border border-line bg-panel/80 hover:border-accent/40 backdrop-blur-md"
              }`}
            >
              <span>Resume</span>
              <span className="text-[10px] text-ink/75">↗</span>
            </a>
            <div data-glass-pill="theme" className={`rounded-full ${webglGlass ? "lg-glass-pill-live" : ""}`}>
              <ThemeToggle glassBacked={webglGlass} id="themeToggleMobile" />
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              data-glass-pill="menu"
              className={`lg-glass-pill flex size-9 items-center justify-center rounded-full text-ink transition-colors active:scale-95 ${
                webglGlass
                  ? "lg-glass-pill-live border border-transparent"
                  : "border border-line bg-panel/80 hover:border-accent/40 backdrop-blur-md"
              }`}
            >
              {mobileMenuOpen ? (
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Slide-down Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <m.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="relative z-50 border-b border-line bg-bg/95 backdrop-blur-2xl md:hidden shadow-lg"
            >
              <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 px-4 py-3">
                {links.map((link, i) => {
                  const isActive = active === link.href.slice(1);
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={`flex items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-semibold transition-colors active:scale-[0.98] ${
                        isActive ? "bg-accent/10 text-accent" : "text-soft hover:bg-panel hover:text-ink active:bg-panel"
                      }`}
                    >
                      <span>{link.label}</span>
                      <span className="text-xs font-mono text-muted">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </a>
                  );
                })}
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 flex items-center justify-between rounded-lg border border-accent/25 bg-accent/10 px-3.5 py-3 text-[15px] font-semibold text-accent transition-colors active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2">
                    <span>See Resume</span>
                    <span className="text-xs">↗</span>
                  </span>
                  <span className="text-xs font-mono text-accent/70">PDF</span>
                </a>
                {showSnowControl && (
                  <div className="mt-1 border-t border-line/60 pt-1">
                    <SeasonToggle showLabel />
                  </div>
                )}
              </nav>
            </m.div>
          )}
        </AnimatePresence>
      </header>

      {/* Dimmed backdrop when mobile menu is open — tapping anywhere closes it */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-16 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}
