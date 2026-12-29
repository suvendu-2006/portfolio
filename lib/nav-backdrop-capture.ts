"use client";

export interface BackdropSampleResult {
  /** Weighted average relative luminance across the full header strip (0 = obsidian, 1 = white). */
  meanLuma: number;
  /** Per-region luminance [leftGroup, centerGroup, rightGroup] matching 0..1 normalized viewport bands. */
  bandLuma: [number, number, number];
  /** True when the live sky video is actively animating behind the header (keep sampling each frame). */
  isDynamic: boolean;
}

const SAMPLE_W = 384;
const SAMPLE_H = 48;

interface CoverBox {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

function computeCoverCrop(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  regionTop: number,
  regionHeight: number,
  alignY = 0.5
): CoverBox {
  const srcRatio = srcW / Math.max(1, srcH);
  const dstRatio = dstW / Math.max(1, dstH);

  let visW = srcW;
  let visH = srcH;
  let offsetX = 0;
  let offsetY = 0;

  if (srcRatio > dstRatio) {
    visW = srcH * dstRatio;
    offsetX = (srcW - visW) * 0.5;
  } else {
    visH = srcW / dstRatio;
    offsetY = (srcH - visH) * Math.max(0, Math.min(1, alignY));
  }

  const normTop = Math.max(0, Math.min(1, regionTop / Math.max(1, dstH)));
  const normH = Math.max(0.01, Math.min(1 - normTop, regionHeight / Math.max(1, dstH)));

  return {
    sx: offsetX,
    sy: offsetY + normTop * visH,
    sw: visW,
    sh: normH * visH,
  };
}

function parseRgbString(css: string): [number, number, number, number] | null {
  const m = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
}

function drawSkyMediaToStrip(
  ctx: CanvasRenderingContext2D,
  skyEl: HTMLElement,
  isLight: boolean,
  headerRect: DOMRect
): boolean {
  const bandTop = 0;
  const bandBottom = headerRect.height;
  const skyRect = skyEl.getBoundingClientRect();
  if (skyRect.bottom <= bandTop || skyRect.top >= bandBottom || skyRect.width <= 0 || skyRect.height <= 0) {
    return false;
  }

  const scopeSelector = isLight ? ".sky__day" : ".sky";
  const video = isLight
    ? skyEl.querySelector<HTMLVideoElement>(".sky__day video.sky__video")
    : skyEl.querySelector<HTMLVideoElement>(":scope > video.sky__video");
  const poster = isLight
    ? skyEl.querySelector<HTMLImageElement>(".sky__day img.sky__poster")
    : skyEl.querySelector<HTMLImageElement>(`${scopeSelector} > img.sky__poster`);

  // Always prefer the static sky poster (same palette at 0ms GPU->CPU readback cost so
  // scrolling/hovering never stalls on a live video frame readback); fall back to video only while decoding.
  const usePoster = Boolean(poster && poster.complete && poster.naturalWidth > 0);
  const useVideo = !usePoster && Boolean(video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0);
  const source: CanvasImageSource | null = usePoster ? poster : useVideo ? video : null;

  if (!source) return false;

  const srcW = usePoster ? poster!.naturalWidth : video!.videoWidth;
  const srcH = usePoster ? poster!.naturalHeight : video!.videoHeight;

  const overlapTop = Math.max(bandTop, skyRect.top);
  const overlapBottom = Math.min(bandBottom, skyRect.bottom);
  const overlapH = Math.max(1, overlapBottom - overlapTop);

  const scaleX = SAMPLE_W / headerRect.width;
  const scaleY = SAMPLE_H / headerRect.height;

  const dx = (skyRect.left - headerRect.left) * scaleX;
  const dy = overlapTop * scaleY;
  const dw = skyRect.width * scaleX;
  const dh = overlapH * scaleY;

  const crop = computeCoverCrop(
    srcW,
    srcH,
    skyRect.width,
    skyRect.height,
    overlapTop - skyRect.top,
    overlapH
  );

  try {
    ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, dx, dy, dw, dh);
  } catch {
    return false;
  }

  // Softly reflect .sky__veil top tint so sampled color matches what the eye sees behind the glass
  const veilGrad = ctx.createLinearGradient(0, dy, 0, dy + dh);
  if (isLight) {
    veilGrad.addColorStop(0, "rgba(250, 250, 249, 0.12)");
    veilGrad.addColorStop(1, "rgba(250, 250, 249, 0.24)");
  } else {
    veilGrad.addColorStop(0, "rgba(10, 10, 11, 0.14)");
    veilGrad.addColorStop(1, "rgba(10, 10, 11, 0.26)");
  }
  ctx.fillStyle = veilGrad;
  ctx.fillRect(dx, dy, dw, dh);

  return false;
}

function drawStudioBackdropToStrip(
  ctx: CanvasRenderingContext2D,
  headerRect: DOMRect,
  isLight: boolean
): boolean {
  const vw = window.innerWidth || headerRect.width;
  const vh = window.innerHeight || 800;
  const scaleX = SAMPLE_W / headerRect.width;
  const scaleY = SAMPLE_H / headerRect.height;

  const rootStyle = window.getComputedStyle(document.documentElement);
  const framingRaw = parseFloat(rootStyle.getPropertyValue("--studio-framing") || "50");
  const alignY = Number.isFinite(framingRaw) ? framingRaw / 100 : 0.5;
  const darkenAlphaRaw = parseFloat(rootStyle.getPropertyValue("--studio-darken-alpha") || "0");
  const darkenAlpha = Number.isFinite(darkenAlphaRaw) ? Math.max(0, Math.min(0.85, darkenAlphaRaw)) : 0;

  const mediaImg = document.querySelector<HTMLImageElement>("img.studio-graded-media");
  let drewImage = false;
  if (mediaImg && mediaImg.complete && mediaImg.naturalWidth > 0) {
    const crop = computeCoverCrop(
      mediaImg.naturalWidth,
      mediaImg.naturalHeight,
      vw,
      vh,
      Math.max(0, headerRect.top),
      headerRect.height,
      alignY
    );
    const dx = -headerRect.left * scaleX;
    const dw = vw * scaleX;
    try {
      ctx.drawImage(mediaImg, crop.sx, crop.sy, crop.sw, crop.sh, dx, 0, dw, SAMPLE_H);
      drewImage = true;
    } catch {
      drewImage = false;
    }
  }

  if (!drewImage) {
    // Loading studio scene fallback before image decodes
    const grad = ctx.createLinearGradient(0, 0, SAMPLE_W, 0);
    if (isLight) {
      grad.addColorStop(0, "rgb(250, 250, 249)");
      grad.addColorStop(0.5, "rgb(236, 244, 242)");
      grad.addColorStop(1, "rgb(250, 250, 249)");
    } else {
      grad.addColorStop(0, "rgb(14, 16, 22)");
      grad.addColorStop(0.5, "rgb(24, 34, 42)");
      grad.addColorStop(1, "rgb(12, 14, 20)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);
  }

  if (darkenAlpha > 0.01) {
    ctx.fillStyle = isLight ? `rgba(15, 23, 42, ${darkenAlpha})` : `rgba(0, 0, 0, ${darkenAlpha})`;
    ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);
  }

  // Reflect .studio-scroll-scrim top optical backing accurately for Liquid Glass luma/contrast
  ctx.fillStyle = isLight ? "rgba(250, 250, 249, 0.56)" : "rgba(10, 10, 11, 0.38)";
  ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);

  return false;
}

function drawScrolledSectionsToStrip(
  ctx: CanvasRenderingContext2D,
  headerRect: DOMRect,
  isLight: boolean
) {
  // Always sample the settled viewport band (0..headerHeight) so sliding the header up/down
  // via smart-hide never bakes a shifted transform offset into uSceneTex.
  const bandTop = 0;
  const bandBottom = headerRect.height;
  const scaleX = SAMPLE_W / headerRect.width;
  const scaleY = SAMPLE_H / headerRect.height;

  const sections = document.querySelectorAll<HTMLElement>("main > section, footer");
  // Batch layout reads before drawing to avoid mid-scroll style/layout thrashing
  const visibleSections: Array<{ sec: HTMLElement; rect: DOMRect }> = [];
  sections.forEach((sec) => {
    const r = sec.getBoundingClientRect();
    if (r.bottom <= bandTop || r.top >= bandBottom) return;
    if (sec.querySelector(".sky")) return;
    visibleSections.push({ sec, rect: r });
  });

  if (visibleSections.length === 0) return;

  const sectionBgFallback = isLight ? "rgba(250, 250, 249, 0.96)" : "rgba(10, 10, 11, 0.96)";
  const panelFallback = isLight ? "rgba(232, 232, 236, 0.42)" : "rgba(26, 28, 34, 0.62)";
  const accentFallback = "rgba(95, 189, 170, 0.85)";

  visibleSections.forEach(({ sec, rect: r }) => {
    const topY = Math.max(r.top, bandTop) * scaleY;
    const botY = Math.min(r.bottom, bandBottom) * scaleY;
    if (botY <= topY) return;

    ctx.fillStyle = sectionBgFallback;
    ctx.fillRect(
      (r.left - headerRect.left) * scaleX,
      topY,
      r.width * scaleX,
      botY - topY
    );

    // Capture vivid sub-elements without per-element getComputedStyle forced recalculation
    const hotspots = sec.querySelectorAll<HTMLElement>(
      "article, [class*='bg-accent'], [class*='bg-panel'], img[src], canvas"
    );
    const items: Array<{ el: HTMLElement; er: DOMRect }> = [];
    hotspots.forEach((el) => {
      const er = el.getBoundingClientRect();
      if (
        er.bottom <= bandTop ||
        er.top >= bandBottom ||
        er.right <= headerRect.left ||
        er.left >= headerRect.right ||
        er.width < 4 ||
        er.height < 4
      ) {
        return;
      }
      items.push({ el, er });
    });

    items.forEach(({ el, er }) => {
      const hx = (Math.max(er.left, headerRect.left) - headerRect.left) * scaleX;
      const hy = Math.max(er.top, bandTop) * scaleY;
      const hw = Math.max(1, (Math.min(er.right, headerRect.right) - Math.max(er.left, headerRect.left)) * scaleX);
      const hh = Math.max(1, (Math.min(er.bottom, bandBottom) - Math.max(er.top, bandTop)) * scaleY);

      if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) {
        const src = el.currentSrc || el.src || "";
        const sameOrigin =
          src.startsWith("/") ||
          src.startsWith("data:") ||
          src.startsWith("blob:") ||
          src.startsWith(window.location.origin) ||
          el.crossOrigin === "anonymous";
        if (sameOrigin) {
          try {
            ctx.drawImage(el, hx, hy, hw, hh);
            return;
          } catch {
            // Cross-origin image fallback to style fill below
          }
        }
      }

      const cls = typeof el.className === "string" ? el.className : "";
      ctx.fillStyle = cls.includes("bg-accent") ? accentFallback : panelFallback;
      ctx.fillRect(hx, hy, hw, hh);
    });
  });
}

function measureBandLuminance(ctx: CanvasRenderingContext2D): {
  meanLuma: number;
  bandLuma: [number, number, number];
} {
  const data = ctx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;
  const bandTotals = [0, 0, 0];
  const bandCounts = [0, 0, 0];
  const third = SAMPLE_W / 3;
  const secondThird = third * 2;

  // Step by 4px horizontally and 4px vertically -> 96 * 12 = 1,152 pixels (<0.05ms)
  for (let y = 2; y < SAMPLE_H; y += 4) {
    for (let x = 2; x < SAMPLE_W; x += 4) {
      const idx = (y * SAMPLE_W + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const bandIdx = x < third ? 0 : x < secondThird ? 1 : 2;
      bandTotals[bandIdx] += luma;
      bandCounts[bandIdx] += 1;
    }
  }

  const l0 = bandCounts[0] ? bandTotals[0] / bandCounts[0] : 0.5;
  const l1 = bandCounts[1] ? bandTotals[1] / bandCounts[1] : 0.5;
  const l2 = bandCounts[2] ? bandTotals[2] / bandCounts[2] : 0.5;
  return {
    meanLuma: (l0 + l1 + l2) / 3,
    bandLuma: [l0, l1, l2],
  };
}

export class NavBackdropCapturer {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private cachedLuma: BackdropSampleResult = {
    meanLuma: 0.2,
    bandLuma: [0.2, 0.2, 0.2],
    isDynamic: true,
  };

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = SAMPLE_W;
    this.canvas.height = SAMPLE_H;
    this.ctx = this.canvas.getContext("2d");
  }

  capture(headerEl: HTMLElement, isLight: boolean, measureLuma = true): BackdropSampleResult {
    const ctx = this.ctx;
    if (!ctx) return this.cachedLuma;

    const headerRect = headerEl.getBoundingClientRect();
    if (headerRect.width <= 0 || headerRect.height <= 0) return this.cachedLuma;

    // Base canvas matches site --bg fallback
    ctx.fillStyle = isLight ? "rgb(250, 250, 249)" : "rgb(10, 10, 11)";
    ctx.fillRect(0, 0, SAMPLE_W, SAMPLE_H);

    let isDynamic = false;
    const studioActive = document.documentElement.dataset.studioActive === "true";
    const skyEl = document.querySelector<HTMLElement>(".sky");
    if (studioActive) {
      isDynamic = drawStudioBackdropToStrip(ctx, headerRect, isLight);
    } else if (skyEl) {
      isDynamic = drawSkyMediaToStrip(ctx, skyEl, isLight, headerRect);
    }

    drawScrolledSectionsToStrip(ctx, headerRect, isLight);

    if (measureLuma) {
      const { meanLuma, bandLuma } = measureBandLuminance(ctx);
      this.cachedLuma = { meanLuma, bandLuma, isDynamic };
    } else {
      this.cachedLuma = { ...this.cachedLuma, isDynamic };
    }
    return this.cachedLuma;
  }
}
