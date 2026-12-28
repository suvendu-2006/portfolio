"use client";

import { useState } from "react";
import { MaskReveal } from "@/components/mask-reveal";
import { InkFill } from "@/components/ink-fill";
import { Reveal } from "@/components/reveal";
import { Scramble } from "@/components/scramble";
import { DrawLine } from "@/components/draw-line";
import { HairLine } from "@/components/hairline";
import { ConnectWithMe } from "@/components/connect-modal";

type FormState = "idle" | "sending" | "sent" | "error";

export function Contact() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [mailtoUrl, setMailtoUrl] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const senderEmail = String(data.get("email") || "").trim();
    const msgText = String(data.get("message") || "").trim();

    if (!name || !senderEmail || !msgText) return;

    setState("sending");
    setMessage("");
    setMailtoUrl(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: senderEmail,
          message: msgText,
        }),
      });

      const json = await res.json().catch(() => ({}));

      if (res.ok && json.ok && json.deliveredViaApi) {
        setState("sent");
        setMessage("Message sent directly — I'll get back to you soon!");
        form.reset();
      } else {
        setState("error");
        setMessage(
          json.message || "Couldn't send directly. You can send via mail app below:"
        );
        if (json.mailto) {
          setMailtoUrl(json.mailto);
        }
      }
    } catch {
      setState("error");
      setMessage("Network error. Please try again later.");
    }
  }

  return (
    <section id="contact" aria-label="Contact" className="mood-slate scroll-mt-20 py-24 sm:py-32">
      <HairLine />
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Reveal>
            <p className="editorial-kicker mb-3.5">
              <Scramble text="04 · Contact" />
            </p>
            <h2 className="editorial-heading text-balance">
              <MaskReveal delay={0.08}>
                <InkFill>
                  Let&rsquo;s build{" "}
                  <span className="relative inline-block font-serif font-medium italic text-accent">
                    something
                    <DrawLine className="bottom-[-6px] h-[2px] bg-accent/70" delay={0.55} />
                  </span>
                </InkFill>
              </MaskReveal>
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-soft sm:text-lg">
              Internships, collaborations, or just a question about one of the projects — all of it lands in the same place.
            </p>

            <ConnectWithMe />
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={onSubmit} className="editorial-surface flex flex-col gap-5 rounded-[22px] p-6 sm:p-8">
              <div>
                <label htmlFor="contact-name" className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  required
                  autoComplete="name"
                  className="editorial-input w-full rounded-xl px-4 py-3.5 text-base text-ink placeholder:text-muted sm:text-sm"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className="editorial-input w-full rounded-xl px-4 py-3.5 text-base text-ink placeholder:text-muted sm:text-sm"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.22em] text-muted">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  className="editorial-input w-full resize-y rounded-xl px-4 py-3.5 text-base text-ink placeholder:text-muted sm:text-sm"
                  placeholder="What's on your mind?"
                />
              </div>
              <button
                type="submit"
                disabled={state === "sending"}
                className="btn-sheen min-h-[48px] rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-bg transition-all hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg active:scale-[0.99] disabled:opacity-60"
              >
                {state === "sending" ? "Sending…" : "Send message"}
              </button>

              {message && (
                <p
                  aria-live="polite"
                  className={`text-sm ${
                    state === "sent" ? "text-accent font-medium" : "text-muted"
                  }`}
                >
                  {message}
                </p>
              )}

              {state === "error" && mailtoUrl && (
                <a
                  href={mailtoUrl}
                  className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-center text-sm font-bold text-bg shadow-md transition-all hover:brightness-110 active:scale-95"
                >
                  <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Open Mail App to Send
                </a>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
