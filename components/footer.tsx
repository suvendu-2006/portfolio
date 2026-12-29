"use client";

import { useEffect, useRef } from "react";
import { site, socials } from "@/data/content";
import { LocalTime } from "@/components/local-time";
import { FooterWordmark } from "@/components/footer-wordmark";
import { HairLine } from "@/components/hairline";
import { QuoteDust } from "@/components/quote-dust";

export function Footer() {
  // scroll progress for the back-to-top ring — updated directly on DOM via rAF
  // so scrolling never triggers React re-renders of Footer / QuoteDust / FooterWordmark.
  const ring = 2 * Math.PI * 21;
  const circleRef = useRef<SVGCircleElement>(null);
  const topBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastPct = -1;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = String(ring * (1 - progress));
      }
      const pct = Math.round(progress * 100);
      if (pct !== lastPct && topBtnRef.current) {
        lastPct = pct;
        topBtnRef.current.setAttribute("aria-label", `Back to top — ${pct}% scrolled`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ring]);

  return (
    <footer className="relative z-10 overflow-hidden">
      <HairLine />
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <div className="mt-12 flex justify-center sm:mt-16">
          <div className="w-full max-w-2xl">
            <QuoteDust author="Michael Phelps" />
          </div>
        </div>

        <FooterWordmark text={site.name.split(" ")[0].toUpperCase()} />

        <div className="mt-8 flex flex-col items-center gap-4 border-t border-line py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-xs text-muted sm:flex-row sm:justify-between">
          <p>
            Copyright <span suppressHydrationWarning>{new Date().getFullYear()}</span> {site.name}.
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-2 py-2 transition-colors hover:text-ink"
                >
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-sm px-2 py-2 font-medium text-accent transition-colors hover:underline"
              >
                <span>Resume</span>
                <span className="text-[10px]">↗</span>
              </a>
            </li>
          </ul>
          <div className="flex items-center gap-2">
            <LocalTime />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("shuv:open-terminal"))}
              aria-label="Open terminal"
              title="Open terminal"
              className="inline-block px-2 py-2 font-mono text-muted transition-colors hover:text-accent"
            >
              ~
            </button>
            <button
              ref={topBtnRef}
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top — 0% scrolled"
              className="relative grid size-12 place-items-center rounded-full border border-line text-soft transition-colors hover:border-accent/60 hover:text-accent"
            >
              <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
                <circle cx="24" cy="24" r="21" fill="none" stroke="rgb(var(--line))" strokeWidth="1.5" />
                <circle
                  ref={circleRef}
                  cx="24"
                  cy="24"
                  r="21"
                  fill="none"
                  stroke="rgb(var(--accent))"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={ring}
                  strokeDashoffset={ring}
                />
              </svg>
              <svg viewBox="0 0 24 24" className="relative size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
