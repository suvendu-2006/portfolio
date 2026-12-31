"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface StudioMailModalProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
}

export function StudioMailModal({ open, onClose, isDark }: StudioMailModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => emailRef.current?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  const handleClose = () => {
    onClose();
    if (status === "sent") {
      window.setTimeout(() => {
        setName("");
        setEmail("");
        setMessage("");
        setWebsite("");
        setStatus("idle");
        setFeedback("");
      }, 150);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }
    if (!trimmedMessage) {
      setStatus("error");
      setFeedback("Please write a short message first.");
      return;
    }

    setStatus("sending");
    setFeedback("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          message: trimmedMessage,
          website,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setStatus("error");
        setFeedback(json.message || "Could not send message. Please try again.");
        return;
      }
      setStatus("sent");
      setFeedback("Message sent — thank you for reaching out.");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again in a moment.");
    }
  };

  if (!open || typeof document === "undefined") return null;

  const panelCls = isDark
    ? "border-white/[0.14] bg-[#12141a] text-[#f4f4f5]"
    : "border-[#3D372B]/[0.16] bg-[#FAF8F4] text-[#1c1a17]";
  const inputCls = isDark
    ? "border-white/[0.14] bg-white/[0.04] text-[#f4f4f5] placeholder:text-white/35 focus:border-[#7AD3C1]/70"
    : "border-black/[0.14] bg-white text-[#1c1a17] placeholder:text-black/35 focus:border-[#1c1a17]/60";
  const labelCls = isDark ? "text-white/60" : "text-black/55";
  const mutedCls = isDark ? "text-white/55" : "text-black/55";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Send a message"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />
      <div
        className={`relative z-10 w-full max-w-[440px] rounded-2xl border p-5 shadow-2xl sm:p-6 ${panelCls}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-journal text-[1.5rem] leading-tight tracking-[-0.01em]">
              Send a message
            </h2>
            <p className={`mt-1 text-[13px] ${mutedCls}`}>
              Lands straight in my inbox — no email client needed.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close message dialog"
            className={`grid size-8 shrink-0 place-items-center rounded-full text-lg transition-colors ${
              isDark
                ? "text-white/55 hover:bg-white/10 hover:text-white"
                : "text-black/50 hover:bg-black/[0.06] hover:text-black"
            }`}
          >
            ×
          </button>
        </div>

        {status === "sent" ? (
          <div className="mt-6 space-y-4 py-4 text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-full bg-emerald-500/15 text-emerald-500">
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="font-journal text-[17px]">{feedback}</p>
            <button
              type="button"
              onClick={handleClose}
              className={`rounded-full px-5 py-2 text-[13px] font-medium transition-opacity hover:opacity-90 ${
                isDark ? "bg-white text-[#12141a]" : "bg-[#1c1a17] text-white"
              }`}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3.5" noValidate>
            {/* Honeypot field for spam bots */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <label className="block space-y-1">
              <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${labelCls}`}>
                Name (optional)
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                maxLength={80}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-[16px] outline-none transition-colors sm:text-[14px] ${inputCls}`}
              />
            </label>

            <label className="block space-y-1">
              <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${labelCls}`}>
                Email
              </span>
              <input
                ref={emailRef}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                maxLength={160}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-[16px] outline-none transition-colors sm:text-[14px] ${inputCls}`}
              />
            </label>

            <label className="block space-y-1">
              <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${labelCls}`}>
                Message
              </span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Say hello, share an idea, or ask a question…"
                maxLength={4000}
                className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-[16px] leading-relaxed outline-none transition-colors sm:text-[14px] ${inputCls}`}
              />
            </label>

            {status === "error" && feedback && (
              <p role="alert" className="text-[12.5px] text-rose-500">
                {feedback}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className={`rounded-full px-4 py-2 text-[13px] transition-colors ${
                  isDark
                    ? "text-white/60 hover:bg-white/10 hover:text-white"
                    : "text-black/55 hover:bg-black/[0.06] hover:text-black"
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={status === "sending"}
                className={`rounded-full px-5 py-2 text-[13px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 ${
                  isDark ? "bg-white text-[#12141a]" : "bg-[#1c1a17] text-white"
                }`}
              >
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
