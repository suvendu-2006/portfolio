"use client";

import { useEffect, useRef, useState } from "react";

interface ReceiptLensProps {
  src: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  zoom?: number;
  diameter?: number;
  children: React.ReactNode;
}

/**
 * Spatial Liquid Glass magnifying loupe for case-study screenshots.
 * Uses GPU-composited transform/background positioning (zero extra WebGL context),
 * exact object-cover coordinate math, curved Fresnel specular rim, and subtle
 * chromatic dispersion edge halo. Supports desktop hover and mobile press-drag.
 */
export function ReceiptLens({
  src,
  alt,
  naturalWidth,
  naturalHeight,
  zoom = 2.4,
  diameter = 168,
  children,
}: ReceiptLensProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const imgLayerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [usedOnce, setUsedOnce] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const stateRef = useRef({
    visible: false,
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
    pointerYOffset: 0,
    raf: 0,
    rect: { left: 0, top: 0, width: 1, height: 1 },
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    const st = stateRef.current;
    return () => {
      if (st.raf) cancelAnimationFrame(st.raf);
    };
  }, []);

  const updateLensFrame = () => {
    const st = stateRef.current;
    const lens = lensRef.current;
    const imgLayer = imgLayerRef.current;
    if (!lens || !imgLayer) {
      st.raf = 0;
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ease = reduced ? 1 : 0.36;

    st.curX += (st.targetX - st.curX) * ease;
    st.curY += (st.targetY - st.curY) * ease;

    const r = st.rect;
    const half = diameter / 2;

    // Position loupe circle (shifted above finger on touch drag)
    const lx = st.curX - half;
    const ly = st.curY + st.pointerYOffset - half;
    lens.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0)`;

    // Exact object-cover projection math so zoomed pixels match cursor 1:1
    const containerAR = r.width / Math.max(1, r.height);
    const imgAR = naturalWidth / Math.max(1, naturalHeight);
    let drawW: number;
    let drawH: number;
    let offsetX = 0;
    let offsetY = 0;

    if (imgAR > containerAR) {
      drawH = r.height;
      drawW = r.height * imgAR;
      offsetX = (drawW - r.width) * 0.5;
    } else {
      drawW = r.width;
      drawH = r.width / imgAR;
      offsetY = (drawH - r.height) * 0.5;
    }

    const bgW = drawW * zoom;
    const bgH = drawH * zoom;
    const bgX = half - (st.curX + offsetX) * zoom;
    const bgY = half - (st.curY + offsetY) * zoom;

    imgLayer.style.backgroundSize = `${bgW.toFixed(2)}px ${bgH.toFixed(2)}px`;
    imgLayer.style.backgroundPosition = `${bgX.toFixed(2)}px ${bgY.toFixed(2)}px`;

    if (Math.abs(st.targetX - st.curX) > 0.25 || Math.abs(st.targetY - st.curY) > 0.25) {
      st.raf = requestAnimationFrame(updateLensFrame);
    } else {
      st.raf = 0;
    }
  };

  const schedule = () => {
    const st = stateRef.current;
    if (!st.raf) st.raf = requestAnimationFrame(updateLensFrame);
  };

  const isIgnoredTarget = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return false;
    return Boolean(target.closest("[data-lens-ignore]"));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    if (isIgnoredTarget(e.target)) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const st = stateRef.current;
    st.rect = rect;
    st.pointerYOffset = 0;
    st.targetX = e.clientX - rect.left;
    st.targetY = e.clientY - rect.top;
    if (!st.visible) {
      st.curX = st.targetX;
      st.curY = st.targetY;
      st.visible = true;
      setActive(true);
      setUsedOnce(true);
    }
    schedule();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (e.pointerType === "touch" && !st.visible) return;
    if (isIgnoredTarget(e.target)) {
      if (st.visible) {
        st.visible = false;
        setActive(false);
      }
      return;
    }
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    st.rect = rect;
    st.pointerYOffset = e.pointerType === "touch" ? -64 : 0;
    st.targetX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    st.targetY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    if (!st.visible) {
      st.curX = st.targetX;
      st.curY = st.targetY;
      st.visible = true;
      setActive(true);
      setUsedOnce(true);
    }
    schedule();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch") return;
    if (isIgnoredTarget(e.target)) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const st = stateRef.current;
    st.rect = rect;
    st.pointerYOffset = -64;
    st.targetX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    st.targetY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    st.curX = st.targetX;
    st.curY = st.targetY;
    st.visible = true;
    setActive(true);
    setUsedOnce(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    schedule();
  };

  const hide = () => {
    stateRef.current.visible = false;
    setActive(false);
  };

  return (
    <div
      ref={wrapRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={hide}
      onPointerDown={handlePointerDown}
      onPointerUp={hide}
      onPointerCancel={hide}
      className={`group relative aspect-[16/9] w-full overflow-hidden border-b border-line sm:aspect-[21/9] ${
        active ? "cursor-none" : "cursor-zoom-in"
      }`}
    >
      {children}

      {/* Quiet hint pill — fades after first inspect */}
      <div
        aria-hidden="true"
        data-lens-ignore
        className={`pointer-events-none absolute bottom-3 left-3 z-[6] inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/90 backdrop-blur-md transition-opacity duration-300 ${
          active || usedOnce ? "opacity-0" : "opacity-90"
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-3 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>{isTouch ? "Hold to inspect" : "Hover to inspect"}</span>
      </div>

      {/* Circular Spatial Liquid Glass Magnifying Loupe */}
      <div
        ref={lensRef}
        aria-hidden="true"
        style={{ width: diameter, height: diameter }}
        className={`pointer-events-none absolute left-0 top-0 z-[5] rounded-full transition-opacity duration-200 will-change-transform ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Magnified high-res raster layer */}
        <div
          ref={imgLayerRef}
          className="absolute inset-0 rounded-full bg-no-repeat"
          style={{
            backgroundImage: `url("${src}")`,
            backgroundColor: "#0c0b0a",
          }}
        />
        {/* Chromatic prism bevel dispersion + Fresnel rim + convex sheen */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow: [
              "0 18px 42px -10px rgba(0,0,0,0.68)",
              "0 0 0 1px rgba(255,255,255,0.58)",
              "inset 0 1.5px 2px rgba(255,255,255,0.85)",
              "inset 2px 0 8px rgba(56,189,248,0.42)",
              "inset -2px 0 8px rgba(251,113,133,0.32)",
              "inset 0 -3px 12px rgba(255,255,255,0.22)",
            ].join(", "),
            background:
              "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.03) 38%, rgba(255,255,255,0) 68%)",
          }}
        />
        {/* Tiny center reticle dot */}
        <span className="sr-only">{alt}</span>
      </div>
    </div>
  );
}
