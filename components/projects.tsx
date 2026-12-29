"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { projects, type Project } from "@/data/content";
import { MaskReveal } from "@/components/mask-reveal";
import { InkFill } from "@/components/ink-fill";
import { Reveal } from "@/components/reveal";
import { Scramble } from "@/components/scramble";
import { DrawLine } from "@/components/draw-line";
import { FadeImage } from "@/components/fade-image";
import { ReceiptLens } from "@/components/receipt-lens";

const statusStyle: Record<Project["status"], string> = {
  live: "border-accent/45 bg-accent/10 text-accent",
  beta: "border-line bg-panel/60 text-soft",
  wip: "border-line bg-panel/40 text-muted",
};

function getCompactLabel(project: Project): string {
  return project.status;
}

export function Projects() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const figRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Transform-only scroll parallax inside each card frame (skipped if unchanged)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const lastValues = new Map<number, string>();
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const rects = figRefs.current.map((el) => (el ? el.getBoundingClientRect() : null));
      figRefs.current.forEach((el, i) => {
        const r = rects[i];
        if (!el || !r || r.bottom < 0 || r.top > vh) return;
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
        const val = `${(p * -4).toFixed(2)}%`;
        if (lastValues.get(i) === val) return;
        lastValues.set(i, val);
        el.style.transform = `translate3d(0, ${val}, 0) scale(1.15)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="projects" aria-label="Projects" className="mood-studio scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <p className="editorial-kicker">
            <Scramble text="01 · Projects" />
          </p>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted">
            ({String(projects.length).padStart(2, "0")} works)
          </p>
        </div>

        <h2 className="editorial-heading mb-4 text-balance">
          <MaskReveal delay={0.08}>
            <InkFill>
              Things I&rsquo;ve{" "}
              <span className="relative inline-block font-serif font-medium italic text-accent">
                shipped
                <DrawLine className="bottom-[-6px] h-[2px] bg-accent/70" delay={0.5} />
              </span>
            </InkFill>
          </MaskReveal>
        </h2>

        <p className="mb-12 max-w-xl text-base leading-relaxed text-soft sm:mb-16 sm:text-lg">
          Three systems, each solving a problem I personally cared about. Open a case study for the problem, the build, and the result.
        </p>

        {/* Compact 3-Column Projects Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.08}>
              <article
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                }}
                className="spotlight editorial-surface group isolate flex h-full w-full flex-col overflow-hidden rounded-[20px] hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-haspopup="dialog"
                  aria-label={`Open the ${project.name} case study`}
                  className="card-shine relative block aspect-[4/3] w-full overflow-hidden rounded-t-[19px] border-b border-line/70 bg-[#0c0b0a] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <span
                    aria-hidden="true"
                    className="ghost-index absolute left-4 top-3 z-[2] text-5xl sm:text-6xl"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    ref={(el) => {
                      figRefs.current[i] = el;
                    }}
                    className="absolute inset-0 will-change-transform"
                    style={{ transform: "scale(1.15)" }}
                  >
                    <FadeImage
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                      className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      priority={i === 0}
                    />
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-ink">
                      <button
                        type="button"
                        onClick={() => setOpenIndex(i)}
                        className="text-left transition-colors hover:text-accent focus-visible:outline-none focus-visible:underline focus-visible:decoration-accent focus-visible:underline-offset-4"
                      >
                        {project.name}
                      </button>
                    </h3>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] ${statusStyle[project.status]}`}
                    >
                      {getCompactLabel(project)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-soft">
                    {project.tagline}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(i)}
                      aria-haspopup="dialog"
                      className="flex items-center gap-1 text-sm font-semibold text-accent focus-visible:outline-none focus-visible:underline"
                    >
                      <span>Case study</span>
                      <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                        →
                      </span>
                    </button>
                    {project.live ? (
                      <a
                        href={project.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent transition-colors hover:bg-accent hover:text-bg"
                        title={`Visit ${project.name}`}
                      >
                        Visit ↗
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <ProjectModal
        index={openIndex}
        onSelect={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
    </section>
  );
}

function ProjectModal({
  index,
  onSelect,
  onClose,
}: {
  index: number | null;
  onSelect: (next: number) => void;
  onClose: () => void;
}) {
  const reduced = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const project = index !== null ? projects[index] : null;
  const total = projects.length;
  const prevIndex = index !== null ? (index - 1 + total) % total : 0;
  const nextIndex = index !== null ? (index + 1) % total : 0;
  const nextProject = projects[nextIndex];

  useEffect(() => {
    if (index === null) return;
    scrollRef.current?.scrollTo({ top: 0 });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onSelect((index + 1) % total);
      if (e.key === "ArrowLeft") onSelect((index - 1 + total) % total);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, total, onClose, onSelect]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {project && index !== null ? (
        <m.div
          ref={scrollRef}
          className="scroll-contain fixed inset-0 z-[95] flex h-[100dvh] flex-col overflow-y-auto bg-black/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
        >
          {/* Sticky Top Reader Bar */}
          <header
            onClick={(e) => e.stopPropagation()}
            className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/10 bg-[#090b10]/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl sm:px-8 sm:py-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.22em] text-white/55">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <span className="truncate font-display text-sm font-bold text-white sm:text-base">
                {project.name}
              </span>
              <span
                className={`hidden shrink-0 rounded-full border px-2.5 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.16em] sm:inline-block ${statusStyle[project.status]}`}
              >
                {project.status}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onSelect(prevIndex)}
                aria-label="Previous project"
                className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                onClick={() => onSelect(nextIndex)}
                aria-label="Next project"
                className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white active:scale-95"
              >
                <span aria-hidden="true">→</span>
              </button>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="ml-1 grid size-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-white/45 hover:bg-white/20 active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </header>

          {/* Centered Full-Screen Editorial Sheet */}
          <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-10">
            <AnimatePresence mode="wait">
              <m.div
                key={project.id}
                role="dialog"
                aria-modal="true"
                aria-label={`${project.name} case study`}
                className="overflow-hidden rounded-[22px] border border-line bg-bg shadow-[0_40px_110px_-30px_rgba(0,0,0,0.85)] sm:rounded-[26px]"
                initial={reduced ? false : { opacity: 0, y: 20, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, y: -12, scale: 0.99 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Hero Project Frame with Interactive ReceiptLens Magnifier */}
                <ReceiptLens
                  src={project.image.src}
                  alt={project.image.alt}
                  naturalWidth={project.image.width}
                  naturalHeight={project.image.height}
                >
                  <m.div
                    className="absolute inset-0"
                    initial={reduced ? false : { scale: 1.06 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 1024px"
                      className="object-cover"
                    />
                  </m.div>
                </ReceiptLens>

                {/* Editorial 2-Column Reading Body */}
                <div className="p-6 sm:p-10 lg:p-12">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-7">
                    <div className="max-w-2xl">
                      <p className="editorial-kicker mb-2.5">
                        Case Study {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="font-display text-3xl font-extrabold leading-[1.04] tracking-[-0.035em] text-ink sm:text-5xl">
                        {project.name}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-soft sm:text-lg">
                        {project.tagline}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${statusStyle[project.status]}`}
                    >
                      {project.status}
                    </span>
                  </div>

                  <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
                    {/* Story Column */}
                    <dl className="space-y-8 text-[15px] leading-relaxed lg:col-span-7">
                      {[
                        ["The problem", project.problem],
                        ["What I built", project.built],
                        ["The result", project.result],
                      ].map(([term, def], i) => (
                        <m.div
                          key={term}
                          initial={reduced ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-accent">
                            {term}
                          </dt>
                          <dd className="mt-2 text-soft">{def}</dd>
                        </m.div>
                      ))}
                    </dl>

                    {/* Tech & Links Sidebar */}
                    <aside className="lg:col-span-5">
                      <div className="editorial-surface rounded-[20px] p-5 sm:p-6">
                        <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-accent">
                          Architecture &amp; Stack
                        </p>

                        {project.stack ? (
                          <div className="mt-4 space-y-4">
                            {(
                              [
                                ["Frontend", project.stack.frontend],
                                ["Backend", project.stack.backend],
                                ["ML stack", project.stack.ml],
                              ] as const
                            ).map(([label, items]) => (
                              <div key={label}>
                                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                                  {label}
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {items.map((item) => (
                                    <span
                                      key={item}
                                      className="rounded-lg border border-line/90 bg-bg/60 px-2.5 py-1 text-xs text-soft"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {(project.tech ?? []).map((item) => (
                              <span
                                key={item}
                                className="rounded-lg border border-line/90 bg-bg/60 px-2.5 py-1 text-xs text-soft"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-6 flex flex-col gap-2.5 border-t border-line pt-5">
                          {project.live ? (
                            <a
                              href={project.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-bg transition-all hover:-translate-y-0.5 hover:brightness-105"
                            >
                              <span>Visit live site</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          ) : null}
                          {project.repo ? (
                            <a
                              href={project.repo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-line bg-bg/60 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent"
                            >
                              <span>View repository</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </aside>
                  </div>

                  {/* Next Project Footer Handoff */}
                  <div className="mt-10 border-t border-line pt-6">
                    <button
                      type="button"
                      onClick={() => onSelect(nextIndex)}
                      className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line/80 bg-panel/45 px-5 py-4 text-left transition-all hover:border-accent/50 hover:bg-panel/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                          Next case study · {String(nextIndex + 1).padStart(2, "0")}
                        </p>
                        <p className="mt-1 truncate font-display text-lg font-bold text-ink transition-colors group-hover:text-accent sm:text-xl">
                          {nextProject.name}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xl text-muted transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-accent"
                      >
                        →
                      </span>
                    </button>
                  </div>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
