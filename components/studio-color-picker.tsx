"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function hsvToHex(h: number, s: number, v: number): string {
  const f = (n: number, k = (n + h / 60) % 6) =>
    v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(5))}${toHex(f(3))}${toHex(f(1))}`.toUpperCase();
}

function hexToHsv(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [0, 0, 1];
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

export function StudioColorPicker({
  label,
  value,
  fallbackHex,
  onChange,
}: {
  label: string;
  value: string;
  fallbackHex: string;
  onChange: (hex: string) => void;
}) {
  const displayHex = value || fallbackHex;
  const [hsv, setHsv] = useState<[number, number, number]>(() => hexToHsv(displayHex));
  const [hexDraft, setHexDraft] = useState(displayHex);
  const svRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nextHex = value || fallbackHex;
    setHexDraft(nextHex);
    setHsv(hexToHsv(nextHex));
  }, [value, fallbackHex]);

  const updateSv = useCallback(
    (clientX: number, clientY: number) => {
      const box = svRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0 || box.height <= 0) return;
      const s = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
      const v = Math.max(0, Math.min(1, 1 - (clientY - box.top) / box.height));
      setHsv((prev) => {
        const next: [number, number, number] = [prev[0], s, v];
        const hex = hsvToHex(next[0], next[1], next[2]);
        setHexDraft(hex);
        onChange(hex);
        return next;
      });
    },
    [onChange]
  );

  const updateHue = useCallback(
    (clientX: number) => {
      const box = hueRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0) return;
      const h = Math.max(0, Math.min(359, ((clientX - box.left) / box.width) * 360));
      setHsv((prev) => {
        const next: [number, number, number] = [h, prev[1], prev[2]];
        const hex = hsvToHex(next[0], next[1], next[2]);
        setHexDraft(hex);
        onChange(hex);
        return next;
      });
    },
    [onChange]
  );

  const hueColor = hsvToHex(hsv[0], 1, 1);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted">
          {label}
        </p>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-accent hover:underline"
          >
            Auto
          </button>
        )}
      </div>

      {/* 2D Saturation / Value Pad */}
      <div
        ref={svRef}
        role="slider"
        aria-label={`${label} saturation and brightness`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv[2] * 100)}
        aria-valuetext={displayHex}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateSv(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateSv(e.clientX, e.clientY);
        }}
        className="relative h-28 w-full cursor-crosshair rounded-xl border border-line/70 touch-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
          style={{
            backgroundColor: hueColor,
            backgroundImage:
              "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
          style={{
            left: `${hsv[1] * 100}%`,
            top: `${(1 - hsv[2]) * 100}%`,
          }}
        />
      </div>

      {/* Rainbow Hue Bar */}
      <div
        ref={hueRef}
        role="slider"
        aria-label={`${label} hue`}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv[0])}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateHue(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateHue(e.clientX);
        }}
        className="relative h-2.5 w-full cursor-ew-resize rounded-full border border-line/60 touch-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
          style={{ left: `${(hsv[0] / 360) * 100}%`, backgroundColor: hueColor }}
        />
      </div>

      {/* Live Swatch + Hex Input */}
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-7 shrink-0 rounded-lg border border-line/80 shadow-inner"
          style={{ backgroundColor: displayHex }}
        />
        <input
          type="text"
          value={hexDraft}
          aria-label={`${label} hex value`}
          maxLength={7}
          onChange={(e) => {
            const v = e.target.value.toUpperCase();
            setHexDraft(v);
            if (/^#[0-9A-F]{6}$/.test(v)) {
              setHsv(hexToHsv(v));
              onChange(v);
            }
          }}
          className="h-7 min-w-0 flex-1 rounded-lg border border-line/75 bg-panel/75 px-2.5 font-mono text-[11px] uppercase tracking-wider text-ink focus:border-accent focus:outline-none"
        />
      </div>
    </div>
  );
}
