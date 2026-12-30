"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { phelpsQuotes, projects, site, skills, githubUser } from "@/data/content";
import { VisitorPill } from "@/components/visitor-pill";

type Kind = "cmd" | "out" | "ok" | "err";
interface Line {
  kind: Kind;
  text: string;
  href?: string;
}

const PROMPT = "visitor@shuv:~$";

const out = (text: string): Line => ({ kind: "out", text });
const ok = (text: string, href?: string): Line => ({ kind: "ok", text, href });
const err = (text: string): Line => ({ kind: "err", text });

/**
 * The secret layer — press ` / ~ anywhere (or type "shuv") and a mini
 * terminal drops in. Everything answers from real site data; `book`
 * hands over to the scheduler, `theme` flips the real toggle.
 * Rendered as plain DOM (no framer) so it can never snag.
 */
export function Terminal() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const buffer = useRef("");

  const close = () => {
    setOpen(false);
    setValue("");
  };

  const run = async (raw: string): Promise<Line[]> => {
    const [cmd] = raw.trim().toLowerCase().split(/\s+/);
    switch (cmd) {
      case "help":
        return [
          out("available commands:"),
          out("  whoami      who is shuv"),
          out("  projects    the three systems"),
          out("  skills      what i actually use"),
          out("  resume      view suvendu's resume (PDF)"),
          out("  visitor     live unique visitor count"),
          out("  spotify     what's playing right now"),
          out("  github      contributions this year"),
          out("  quote       a line worth remembering"),
          out("  book        open the scheduler"),
          out("  theme       flip dark / light"),
          out("  contact     where to reach me"),
          out("  clear       wipe the screen"),
          out("  exit        close the terminal"),
        ];
      case "visitor":
      case "visitors": {
        try {
          const res = await fetch("/api/visitor");
          const d = await res.json();
          const num = typeof d.count === "number" ? d.count.toLocaleString("en-US") : "1";
          const resLines: Line[] = [ok(`you are unique visitor #${num}`, "/#contact")];
          if (d.browsers && typeof d.browsers === "object" && Object.keys(d.browsers).length > 0) {
            const list = Object.entries(d.browsers)
              .map(([b, c]) => `${b}: ${c}`)
              .join(" · ");
            resLines.push(out(`browsers: ${list}`));
          }
          return resLines;
        } catch {
          return [ok("you are visitor #1", "/#contact")];
        }
      }
      case "resume":
        window.open("/resume.pdf", "_blank", "noopener,noreferrer");
        return [ok("opened resume in a new tab.", "/resume.pdf")];
      case "whoami":
        return [
          ok(`${site.name} — ${site.role}.`),
          out(`${site.branch} · ${site.college} · ${site.location}`),
          out("currently building: fraud analytics, document AI, multi-agent systems."),
        ];
      case "projects":
        return projects.flatMap((p) => [
          ok(`${p.name} · ${p.status}`, p.repo),
          out(`   ${p.tagline}`),
        ]);
      case "skills":
        return [
          out(
            skills
              .map((s) => `${s.name.toLowerCase()}${s.level ? ` (${s.level.toLowerCase()})` : ""}`)
              .join(" · ")
          ),
        ];
      case "spotify": {
        try {
          const res = await fetch(`/api/spotify?fresh=1&_t=${Date.now()}`, { cache: "no-store" });
          const d = await res.json();
          if (!d.title) return [out("spotify is quiet right now — try again later.")];
          return [ok(`${d.playing ? "now playing" : "last played"} — "${d.title}" · ${d.artist}`, d.url)];
        } catch {
          return [err("spotify is quiet right now — try again later.")];
        }
      }
      case "github": {
        try {
          const res = await fetch("/api/github");
          const d = await res.json();
          const total =
            d.total?.[String(new Date().getFullYear())] ??
            d.total?.["lastYear"] ??
            0;
          return [
            ok(`${total} contributions in ${new Date().getFullYear()}.`, `https://github.com/${githubUser}`),
          ];
        } catch {
          return [err("github is not responding — try again later.")];
        }
      }
      case "book":
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent("shuv:open-booking"));
          close();
        }, 350);
        return [ok("opening the scheduler…")];
      case "theme": {
        const btn = document.getElementById("themeToggle");
        if (btn) {
          const r = btn.getBoundingClientRect();
          btn.dispatchEvent(
            new MouseEvent("click", {
              bubbles: true,
              clientX: r.x + r.width / 2,
              clientY: r.y + r.height / 2,
            })
          );
        }
        return [ok("flipped.")];
      }
      case "contact":
        return [out("the form at the bottom of the page — or run book.")];
      case "quote": {
        const q = phelpsQuotes[Math.floor(Math.random() * phelpsQuotes.length)];
        return [out(`"${q}"`), ok("— michael phelps")];
      }
      case "clear":
        return [];
      case "exit":
        close();
        return [];
      case "sudo":
        return [err("nice try — you're already the guest of honor here.")];
      default:
        return [err(`command not found: ${cmd} — try help`)];
    }
  };

  const submit = async () => {
    const raw = value;
    if (!raw.trim()) return;
    setValue("");
    setLines((l) => [...l, { kind: "cmd", text: raw }]);
    setHistory((h) => [raw, ...h].slice(0, 30));
    setHistIdx(null);
    if (raw.trim().toLowerCase() === "clear") {
      setLines([]);
      return;
    }
    const result = await run(raw);
    setLines((l) => [...l, ...result]);
  };

  // global trigger keys + one-time whisper hint
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing =
        t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "`" || e.key === "~") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (/^[a-z]$/i.test(e.key)) {
        buffer.current = (buffer.current + e.key.toLowerCase()).slice(-4);
        if (buffer.current === "shuv") {
          buffer.current = "";
          setOpen((o) => !o);
        }
      }
    };
    const onOpen = () => {
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("shuv:open-terminal", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("shuv:open-terminal", onOpen);
    };
  }, []);

  // the whisper lives strictly on the homepage hero: hidden on other routes
  // and immediately hidden once you scroll past the hero section
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [heroZone, setHeroZone] = useState(true);
  const [warmedUp, setWarmedUp] = useState(false);

  useEffect(() => {
    if (!isHome) {
      setHeroZone(false);
      return;
    }

    const computeHeroZone = () => {
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
      if (hero) {
        const rect = hero.getBoundingClientRect();
        // Visible only while still inside the homepage hero near the top
        setHeroZone(y < 300 && rect.bottom > window.innerHeight * 0.45);
      } else {
        setHeroZone(y < 300);
      }
    };

    computeHeroZone();
    window.addEventListener("scroll", computeHeroZone, { passive: true });
    window.addEventListener("resize", computeHeroZone, { passive: true });
    window.addEventListener("hashchange", computeHeroZone, { passive: true });

    const hero = document.querySelector<HTMLElement>('section[aria-label="Introduction"]');
    const io =
      hero && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(() => computeHeroZone(), {
            threshold: [0, 0.25, 0.5, 0.75, 1],
          })
        : null;
    if (io && hero) io.observe(hero);

    return () => {
      window.removeEventListener("scroll", computeHeroZone);
      window.removeEventListener("resize", computeHeroZone);
      window.removeEventListener("hashchange", computeHeroZone);
      io?.disconnect();
    };
  }, [isHome]);

  useEffect(() => {
    const t = window.setTimeout(() => setWarmedUp(true), 2500);
    return () => window.clearTimeout(t);
  }, []);

  const hintVisible = isHome && warmedUp && heroZone && !open;

  // focus + keep the output pinned to the bottom
  useEffect(() => {
    if (open) {
      setLines([
        out(`last login: ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })} on shuv-ml.vercel.app`),
        out("type help to see what i can do."),
        out(""),
      ]);
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  return (
    <>
      {/* the whisper — homepage hero only, disappears once you cross past the homepage */}
      {isHome ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
          }}
          aria-label="Open terminal"
          aria-hidden={!hintVisible}
          tabIndex={hintVisible ? 0 : -1}
          className={`terminal-hint fixed bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 z-[105] hidden items-center gap-2 rounded-full border border-line bg-panel/90 px-4 py-2 font-mono text-[11px] text-muted shadow-lg backdrop-blur transition-all duration-300 hover:border-accent/50 hover:text-accent sm:flex ${
            hintVisible
              ? "translate-y-0 opacity-100 visible"
              : "pointer-events-none -translate-y-2 opacity-0 invisible"
          }`}
        >
          <span className="text-accent">~</span> psst — press ~ for secrets
        </button>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Terminal"
          className="fixed left-1/2 top-20 z-[125] w-[min(680px,92vw)] -translate-x-1/2 overflow-hidden rounded-xl border border-line bg-[#0b0b0d]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md"
        >
          {/* title bar */}
          <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-[#ff5f57]/70" />
            <span className="size-2.5 rounded-full bg-[#febc2e]/70" />
            <span className="size-2.5 rounded-full bg-[#28c840]/70" />
            <span className="ml-2 font-mono text-[11px] text-muted">
              shuv@portfolio — zsh
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Close terminal"
              className="ml-auto rounded-md px-2 py-0.5 font-mono text-[11px] text-muted transition-colors hover:text-ink"
            >
              esc
            </button>
          </div>

          {/* Secret visitor pill banner */}
          <div className="flex items-center justify-center border-b border-line/50 bg-[#0e0e12]/80 px-4 py-3">
            <VisitorPill
              onClick={() => {
                close();
                window.setTimeout(() => {
                  const target = document.getElementById("contact");
                  if (target) {
                    const headerOffset = 64;
                    const pos = target.getBoundingClientRect().top + window.scrollY - headerOffset;
                    window.scrollTo({ top: pos, behavior: "smooth" });
                  }
                }, 100);
              }}
            />
          </div>

          {/* output + input */}
          <div
            ref={bodyRef}
            className="scroll-contain max-h-[46vh] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-6"
          >
            {lines.map((line, i) => (
              <div key={i}>
                {line.kind === "cmd" ? (
                  <span>
                    <span className="text-accent">{PROMPT} </span>
                    <span className="text-ink">{line.text}</span>
                  </span>
                ) : line.href ? (
                  <a
                    href={line.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
                  >
                    {line.text}
                  </a>
                ) : (
                  <span
                    className={
                      line.kind === "err"
                        ? "text-[#ff8a7a]"
                        : line.kind === "ok"
                          ? "text-ink"
                          : "text-soft"
                    }
                  >
                    {line.text}
                  </span>
                )}
              </div>
            ))}

            <div className="flex items-center gap-2">
              <span className="shrink-0 text-accent">{PROMPT}</span>
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    submit();
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    const next = histIdx === null ? 0 : Math.min(histIdx + 1, history.length - 1);
                    if (history[next] !== undefined) {
                      setHistIdx(next);
                      setValue(history[next]);
                    }
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (histIdx === null) return;
                    const next = histIdx - 1;
                    if (next < 0) {
                      setHistIdx(null);
                      setValue("");
                    } else {
                      setHistIdx(next);
                      setValue(history[next]);
                    }
                  }
                }}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                aria-label="Terminal command"
                className="w-full bg-transparent font-mono text-[13px] text-ink caret-accent outline-none placeholder:text-muted"
                placeholder="type a command — help"
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
