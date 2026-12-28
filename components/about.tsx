import { about, site } from "@/data/content";
import { Reveal } from "@/components/reveal";
import { Scramble } from "@/components/scramble";
import { DrawLine } from "@/components/draw-line";
import { HairLine } from "@/components/hairline";

export function About() {
  return (
    <section id="about" aria-label="About" className="mood-slate scroll-mt-20 py-24 sm:py-32">
      <HairLine />
      <div className="mx-auto mt-14 max-w-content px-5 sm:mt-20 sm:px-8">
        <Reveal>
          <p className="editorial-kicker mb-4">
            <Scramble text="03 · About" />
          </p>
          <h2 className="sr-only">About me</h2>
        </Reveal>

        {/* Full-Width Magazine Pull-Quote */}
        <Reveal delay={0.06}>
          <blockquote className="border-b border-line pb-10 sm:pb-14">
            <p className="max-w-5xl text-balance font-serif text-[clamp(1.85rem,4.4vw,3.5rem)] font-medium leading-[1.14] tracking-[-0.02em] text-ink">
              &ldquo;Between{" "}
              <span className="font-mono text-[0.82em] font-medium italic text-accent">printf</span>{" "}
              and Python, I got hooked on building systems that{" "}
              <span className="relative inline-block italic text-accent">
                reason over real data
                <DrawLine className="bottom-[-6px] h-[2px] bg-accent/70" delay={0.45} />
              </span>
              .&rdquo;
            </p>
          </blockquote>
        </Reveal>

        {/* Asymmetric Magazine Spread: Bio + Actions (Left) / 2x2 Fact Cards (Right) */}
        <div className="mt-10 grid gap-10 sm:mt-14 lg:grid-cols-12 lg:items-start lg:gap-14">
          <Reveal delay={0.1} className="space-y-5 lg:col-span-6">
            {about.body.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="text-base leading-relaxed text-soft sm:text-[17px] sm:leading-[1.72]"
              >
                {paragraph}
              </p>
            ))}

            <div className="pt-3">
              <p
                className="relative inline-block -rotate-2 font-hand text-[clamp(32px,2.8vw,42px)] font-semibold leading-none text-ink"
                aria-hidden="true"
              >
                — {site.short}
                <DrawLine className="bottom-[-9px] h-[3px] bg-accent/55" delay={0.35} />
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-6">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[46px] items-center gap-2 rounded-full border border-accent bg-accent px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-bg transition-all hover:bg-accent/90 active:scale-95"
              >
                <span>See Resume</span>
                <svg
                  className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17L17 7M17 7H7M17 7V17" />
                </svg>
              </a>
              <a
                href="/Suvendu_Kumar_Sahoo_Resume.pdf"
                download="Suvendu_Kumar_Sahoo_Resume.pdf"
                className="inline-flex min-h-[46px] items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-ink"
              >
                <svg
                  className="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span>Download PDF (244 KB)</span>
              </a>
            </div>
          </Reveal>

          {/* 2×2 Editorial Fact Cards */}
          <dl className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {about.facts.map(([term, def], i) => {
              const isStatus = term.toLowerCase() === "status";
              return (
                <Reveal key={term} delay={0.08 + i * 0.05}>
                  <div className="editorial-surface flex h-full min-h-[132px] flex-col justify-between rounded-[20px] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted">
                        {term}
                      </dt>
                      {isStatus ? (
                        <span className="relative flex size-2 shrink-0" aria-hidden="true">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-65 motion-reduce:hidden" />
                          <span className="relative inline-flex size-2 rounded-full bg-accent" />
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-accent/65" aria-hidden="true">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      )}
                    </div>
                    <dd className="mt-5 font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-ink sm:text-lg">
                      {def}
                    </dd>
                  </div>
                </Reveal>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
