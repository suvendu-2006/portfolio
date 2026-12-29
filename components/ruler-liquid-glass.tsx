"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { subscribeStudio } from "@/lib/scene-studio";
import { subscribeCustomPhotos } from "@/lib/custom-photos";

export interface RulerLiquidGlassProps {
  containerRef: RefObject<HTMLDivElement | null>;
  scrollRef: RefObject<HTMLElement | null>;
  open: boolean;
  hoveredIdx: number | null;
  activeIdx: number;
  onWebGLStateChange?: (active: boolean) => void;
  onRowDarkChange?: (darkByIdx: boolean[]) => void;
}

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Real Apple Pure Water Glass container & gliding 3D water-droplet shader:
// - Samples live wallpaper & scrolled reading column pixels behind the left drawer
// - Renders colorless pure water glass with curved outer bevel refraction & 135-deg white Fresnel highlights
// - Renders the gliding 3D droplet lens cleanly behind crisp native browser DOM chapter labels
const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uSceneTex;
uniform vec2 uRes;              // Container CSS size (w, h)
uniform float uOpenAlpha;       // 0..1 outer container materialize
uniform vec4 uActivePill;       // cx, cy, halfW, halfH in container CSS px
uniform float uActiveRadius;    // active lens corner radius
uniform float uActiveAlpha;     // 0..1 visibility of gliding lens
uniform float uInteract;        // 0..1 velocity / pointer interaction stretch
uniform vec2 uPointer;          // pointer in container CSS px
uniform float uPointerInside;   // 0..1
uniform float uTilt;            // -0.5..0.5 subtle specular light shift

in vec2 vUv;
out vec4 fragColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 boxNormal(vec2 p, vec2 b, float r) {
  const float eps = 0.75;
  float dx = sdRoundedBox(p + vec2(eps, 0.0), b, r) - sdRoundedBox(p - vec2(eps, 0.0), b, r);
  float dy = sdRoundedBox(p + vec2(0.0, eps), b, r) - sdRoundedBox(p - vec2(0.0, eps), b, r);
  vec2 g = vec2(dx, dy);
  float l = length(g);
  return l > 1e-5 ? g / l : vec2(0.0, -1.0);
}

vec2 pxToUv(vec2 px) {
  return clamp(vec2(px.x / max(1.0, uRes.x), 1.0 - px.y / max(1.0, uRes.y)), vec2(0.004), vec2(0.996));
}

vec3 sampleBlurred(vec2 uv, vec2 spreadPx) {
  vec2 texel = spreadPx / max(vec2(1.0), uRes);
  vec3 acc = texture(uSceneTex, uv).rgb * 0.32;
  acc += texture(uSceneTex, clamp(uv + texel, 0.004, 0.996)).rgb * 0.17;
  acc += texture(uSceneTex, clamp(uv - texel, 0.004, 0.996)).rgb * 0.17;
  acc += texture(uSceneTex, clamp(uv + vec2(-texel.x, texel.y), 0.004, 0.996)).rgb * 0.17;
  acc += texture(uSceneTex, clamp(uv + vec2(texel.x, -texel.y), 0.004, 0.996)).rgb * 0.17;
  return acc;
}

void main() {
  if (uOpenAlpha < 0.01) {
    fragColor = vec4(0.0);
    return;
  }

  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec2 outerCenter = uRes * 0.5;
  vec2 outerHalf = max(vec2(4.0), uRes * 0.5 - vec2(1.5));
  float outerSdf = sdRoundedBox(px - outerCenter, outerHalf, 16.0);

  if (outerSdf > 3.5) {
    fragColor = vec4(0.0);
    return;
  }

  vec2 rel = px - outerCenter;
  vec2 n = boxNormal(rel, outerHalf, 16.0);
  float mask = clamp(1.0 - smoothstep(-0.8, 0.9, outerSdf), 0.0, 1.0) * uOpenAlpha;

  // Pure colorless water glass outer bevel refraction from underlying canvas
  float edgeFactor = 1.0 - smoothstep(0.0, 10.5, -outerSdf);
  float rimCurve = pow(clamp(edgeFactor, 0.0, 1.0), 1.35);
  vec2 refractPx = px + n * (rimCurve * 11.0);
  vec2 sceneUv = pxToUv(refractPx);
  vec3 blurBg = sampleBlurred(sceneUv, vec2(6.5, 6.5));
  vec3 rimClear = sampleBlurred(sceneUv, vec2(1.8, 1.8));

  float localLuma = dot(blurBg, vec3(0.2126, 0.7152, 0.0722));
  float darkBgBoost = smoothstep(0.55, 0.06, localLuma);

  // Specular 135-deg pure white Fresnel highlight arc on crystal-clear water glass
  float angle = radians(135.0) + uTilt * 0.65;
  vec2 axis = vec2(cos(angle), sin(angle));
  float gradT = clamp(dot(rel / max(vec2(1.0), outerHalf), axis) * 0.5 + 0.5, 0.0, 1.0);
  float topLeftArc = smoothstep(0.0, 0.44, gradT) * smoothstep(1.0, 0.46, gradT);
  float botRightArc = smoothstep(0.0, 0.40, 1.0 - gradT) * smoothstep(0.86, 0.36, 1.0 - gradT) * 0.60;
  float rimLine = smoothstep(1.85, 0.0, abs(outerSdf + 0.5));
  float innerBevelCrease = smoothstep(6.2, 2.0, -outerSdf) * smoothstep(0.0, 2.0, -outerSdf);
  float innerSpec = smoothstep(4.2, 0.0, abs(outerSdf + 1.8)) * 0.28;
  float specRim = rimLine * (topLeftArc * 0.96 + botRightArc * 0.64) + innerSpec * topLeftArc;

  float domeSheen = smoothstep(0.32, -0.96, clamp(rel.y / max(1.0, outerHalf.y), -1.0, 1.0)) * 0.16;
  float ptrDist = length(px - uPointer);
  float ptrGlow = uPointerInside * exp(-ptrDist * ptrDist * 0.00028) * 0.18;

  // Pure crystal-transparent water glass (zero white milky sheet; background shines cleanly through)
  float clearFloor = mix(0.03, 0.14, darkBgBoost);
  vec3 waterBody = mix(blurBg, vec3(0.98, 0.99, 1.0), clearFloor + domeSheen * 0.18);
  waterBody = mix(waterBody, mix(rimClear, vec3(0.985, 0.992, 1.0), 0.36), rimCurve * 0.62);
  waterBody = mix(waterBody, vec3(0.52, 0.56, 0.64), innerBevelCrease * 0.22);
  waterBody += vec3(1.0) * ptrGlow * 0.55;
  waterBody = mix(waterBody, vec3(1.0), clamp(specRim, 0.0, 0.97));

  vec3 outRgb = waterBody;
  float outA = clamp(mix(0.05, 0.20, darkBgBoost) + domeSheen * 0.18 + innerBevelCrease * 0.10 + rimCurve * 0.30 + specRim * 0.65, 0.0, 0.94) * mask;

  // Gliding Raised 3D Pure Water-Droplet Lens
  if (uActiveAlpha > 0.01) {
    float activeSdf = sdRoundedBox(px - uActivePill.xy, uActivePill.zw, uActiveRadius);

    // Subtle elevation shadow cast onto water drawer beneath raised droplet pill
    if (activeSdf > 0.0 && activeSdf < 6.5) {
      float drop = exp(-activeSdf * activeSdf * 0.16) * 0.14 * uActiveAlpha;
      outRgb = mix(outRgb, vec3(0.12, 0.16, 0.24), drop);
      outA = max(outA, drop * 0.40 * mask);
    }

    if (activeSdf <= 1.2) {
      vec2 aRel = px - uActivePill.xy;
      vec2 aN = boxNormal(aRel, uActivePill.zw, uActiveRadius);
      float activeMask = clamp(1.0 - smoothstep(-0.7, 0.85, activeSdf), 0.0, 1.0) * uActiveAlpha * mask;

      float aBevelW = mix(6.5, 9.2, uInteract);
      float aEdgeFactor = 1.0 - smoothstep(0.0, aBevelW, -activeSdf);
      float aRimCurve = pow(clamp(aEdgeFactor, 0.0, 1.0), 1.25);

      float zoomAmt = mix(0.038, 0.062, uInteract) * (1.0 - aRimCurve * 0.72);
      vec2 aRefractPx = px - aRel * zoomAmt + aN * (aRimCurve * mix(8.0, 11.5, uInteract));
      vec2 aSceneUv = pxToUv(aRefractPx);
      vec3 aClear = sampleBlurred(aSceneUv, vec2(1.8, 1.5));

      float aGradT = clamp(dot(aRel / max(vec2(1.0), uActivePill.zw), axis) * 0.5 + 0.5, 0.0, 1.0);
      float aPrimaryArc = smoothstep(0.0, 0.44, aGradT) * smoothstep(1.0, 0.46, aGradT);
      float aOppArc = smoothstep(0.0, 0.38, 1.0 - aGradT) * smoothstep(0.84, 0.36, 1.0 - aGradT) * 0.64;
      float aFineRim = smoothstep(1.85, 0.0, abs(activeSdf + 0.45));
      float aInnerBevel = smoothstep(5.4, 1.6, -activeSdf) * smoothstep(0.0, 1.8, -activeSdf);
      float aInnerSpec = smoothstep(3.4, 0.0, abs(activeSdf + 1.4)) * 0.28;
      float aDome = smoothstep(0.25, -0.95, clamp(aRel.y / max(1.0, uActivePill.w), -1.0, 1.0));
      float aPtrSheen = uPointerInside * exp(-ptrDist * ptrDist * 0.0012) * 0.22;

      float aLocalLuma = dot(aClear, vec3(0.2126, 0.7152, 0.0722));
      float aDarkBg = smoothstep(0.55, 0.06, aLocalLuma);

      // Luminous transparent convex water droplet (crisp black text always high-contrast inside hovered pill)
      vec3 lensBody = mix(aClear, vec3(0.985, 0.992, 1.0), mix(0.22, 0.78, aDarkBg) + aDome * 0.14);
      lensBody = mix(lensBody, mix(aClear, vec3(0.99, 0.995, 1.0), 0.58), aRimCurve * 0.66);
      lensBody = mix(lensBody, vec3(0.46, 0.50, 0.58), aInnerBevel * 0.24);
      lensBody += vec3(1.0) * aPtrSheen;
      float aSpec = aFineRim * (aPrimaryArc * 0.98 + aOppArc * 0.70) + aInnerSpec * aPrimaryArc;
      lensBody = mix(lensBody, vec3(1.0), clamp(aSpec, 0.0, 0.98));

      float lensAlpha = clamp(mix(0.26, 0.78, aDarkBg) + aInnerBevel * 0.14 + aRimCurve * 0.24 + aSpec * 0.58, 0.0, 0.95);

      outRgb = mix(outRgb, lensBody, activeMask);
      outA = mix(outA, lensAlpha, activeMask);
    }
  }

  fragColor = vec4(outRgb, outA);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function captureDrawerBackdrop(
  targetCanvas: HTMLCanvasElement,
  rect: DOMRect
): void {
  const w = targetCanvas.width;
  const h = targetCanvas.height;
  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return;

  ctx.fillStyle = "#161820";
  ctx.fillRect(0, 0, w, h);

  const img = document.querySelector<HTMLImageElement>(
    '[aria-hidden="true"] img[alt=""], img.object-cover[src*="/images/studio/"], img.object-cover[src*="blob.vercel-storage.com/studio/"]'
  );
  const allImgs = Array.from(document.querySelectorAll<HTMLImageElement>("img"));
  const bgImg =
    img ||
    allImgs.find(
      (el) =>
        el.complete &&
        el.naturalWidth > 200 &&
        el.getBoundingClientRect().width > window.innerWidth * 0.7 &&
        el.getBoundingClientRect().height > window.innerHeight * 0.7
    );

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    const src = bgImg.currentSrc || bgImg.src || "";
    const sameOrigin =
      src.startsWith("/") ||
      src.startsWith("data:") ||
      src.startsWith("blob:") ||
      src.startsWith(window.location.origin) ||
      bgImg.crossOrigin === "anonymous";
    const srcW = bgImg.naturalWidth;
    const srcH = bgImg.naturalHeight;
    const dstW = window.innerWidth;
    const dstH = window.innerHeight;
    const srcRatio = srcW / Math.max(1, srcH);
    const dstRatio = dstW / Math.max(1, dstH);

    let visW = srcW;
    let visH = srcH;
    let ox = 0;
    let oy = 0;
    if (srcRatio > dstRatio) {
      visW = srcH * dstRatio;
      ox = (srcW - visW) * 0.5;
    } else {
      visH = srcW / dstRatio;
      const posStr = bgImg.style.objectPosition || "50% 50%";
      const yPctMatch = posStr.match(/([\d.]+)%\s*$/);
      const alignY = yPctMatch ? Number(yPctMatch[1]) / 100 : 0.5;
      oy = (srcH - visH) * Math.max(0, Math.min(1, alignY));
    }

    const sx = ox + (rect.left / Math.max(1, dstW)) * visW;
    const sy = oy + (rect.top / Math.max(1, dstH)) * visH;
    const sw = (rect.width / Math.max(1, dstW)) * visW;
    const sh = (rect.height / Math.max(1, dstH)) * visH;

    if (sameOrigin) {
      try {
        ctx.drawImage(bgImg, sx, sy, sw, sh, 0, 0, w, h);
      } catch {
        /* keep solid backdrop */
      }
    }
  } else {
    const canvases = Array.from(document.querySelectorAll<HTMLCanvasElement>("canvas"));
    const bgCanvas = canvases.find((c) => {
      const r = c.getBoundingClientRect();
      return r.width > window.innerWidth * 0.8 && r.height > window.innerHeight * 0.8;
    });
    if (bgCanvas) {
      try {
        const sx = (rect.left / Math.max(1, window.innerWidth)) * bgCanvas.width;
        const sy = (rect.top / Math.max(1, window.innerHeight)) * bgCanvas.height;
        const sw = (rect.width / Math.max(1, window.innerWidth)) * bgCanvas.width;
        const sh = (rect.height / Math.max(1, window.innerHeight)) * bgCanvas.height;
        ctx.drawImage(bgCanvas, sx, sy, sw, sh, 0, 0, w, h);
      } catch {
        /* ignore */
      }
    }
  }

  const mainEl = document.getElementById("main");
  if (mainEl) {
    const mr = mainEl.getBoundingClientRect();
    const ox1 = Math.max(rect.left, mr.left);
    const oy1 = Math.max(rect.top, mr.top);
    const ox2 = Math.min(rect.right, mr.right);
    const oy2 = Math.min(rect.bottom, mr.bottom);
    if (ox2 > ox1 && oy2 > oy1) {
      const x1 = ((ox1 - rect.left) / Math.max(1, rect.width)) * w;
      const y1 = ((oy1 - rect.top) / Math.max(1, rect.height)) * h;
      const rw = ((ox2 - ox1) / Math.max(1, rect.width)) * w;
      const rh = ((oy2 - oy1) / Math.max(1, rect.height)) * h;
      ctx.fillStyle = "rgba(248, 249, 252, 0.92)";
      ctx.fillRect(x1, y1, rw, rh);
    }
  }
}

export function RulerLiquidGlass({
  containerRef,
  scrollRef,
  open,
  hoveredIdx,
  activeIdx,
  onWebGLStateChange,
  onRowDarkChange,
}: RulerLiquidGlassProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [disabledByPref, setDisabledByPref] = useState(false);
  const onRowDarkChangeRef = useRef(onRowDarkChange);
  onRowDarkChangeRef.current = onRowDarkChange;
  const lastDarkMaskRef = useRef<boolean[]>([]);

  const stateRef = useRef({ open, hoveredIdx, activeIdx });
  stateRef.current = { open, hoveredIdx, activeIdx };

  const pointerRef = useRef({ x: 140, y: 120, inside: 0, tilt: 0 });
  const dirtySceneRef = useRef(true);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const sync = () => setDisabledByPref(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (open) {
      dirtySceneRef.current = true;
    }
    wakeLoopRef.current?.();
  }, [open, hoveredIdx, activeIdx]);

  useEffect(() => {
    const markDirty = () => {
      dirtySceneRef.current = true;
      wakeLoopRef.current?.();
    };
    const u1 = subscribeStudio(markDirty);
    const u2 = subscribeCustomPhotos(markDirty);
    window.addEventListener("shuv:studio-media-ready", markDirty);
    return () => {
      u1();
      u2();
      window.removeEventListener("shuv:studio-media-ready", markDirty);
    };
  }, []);

  useEffect(() => {
    if (disabledByPref) {
      onWebGLStateChange?.(false);
      return;
    }

    const canvas = canvasRef.current;
    const containerEl = containerRef.current;
    const scrollEl = scrollRef.current;
    if (!canvas || !containerEl || !scrollEl) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      onWebGLStateChange?.(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      onWebGLStateChange?.(false);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      onWebGLStateChange?.(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      onWebGLStateChange?.(false);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      uSceneTex: gl.getUniformLocation(prog, "uSceneTex"),
      uRes: gl.getUniformLocation(prog, "uRes"),
      uOpenAlpha: gl.getUniformLocation(prog, "uOpenAlpha"),
      uActivePill: gl.getUniformLocation(prog, "uActivePill"),
      uActiveRadius: gl.getUniformLocation(prog, "uActiveRadius"),
      uActiveAlpha: gl.getUniformLocation(prog, "uActiveAlpha"),
      uInteract: gl.getUniformLocation(prog, "uInteract"),
      uPointer: gl.getUniformLocation(prog, "uPointer"),
      uPointerInside: gl.getUniformLocation(prog, "uPointerInside"),
      uTilt: gl.getUniformLocation(prog, "uTilt"),
    };

    const sceneTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sceneTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([20, 22, 28, 255])
    );

    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = 144;
    sampleCanvas.height = 420;

    let cssW = 282;
    let cssH = 720;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const syncSize = () => {
      const r = containerEl.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      cssW = r.width;
      cssH = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        gl.viewport(0, 0, pw, ph);
      }
      dirtySceneRef.current = true;
    };
    syncSize();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    onWebGLStateChange?.(true);

    const spring = {
      openAlpha: 0,
      cx: 150,
      cy: 120,
      hw: 122,
      hh: 14,
      vy: 0,
      vhh: 0,
      alpha: 0,
      interact: 0,
      ptrInside: 0,
      tilt: 0,
      init: false,
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointerMove = (e: PointerEvent) => {
      const r = containerEl.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      pointerRef.current.x = px;
      pointerRef.current.y = py;
      pointerRef.current.inside = px >= 0 && px <= r.width && py >= 0 && py <= r.height ? 1 : 0;
      pointerRef.current.tilt = Math.max(-0.5, Math.min(0.5, (py / Math.max(1, r.height) - 0.5) * 0.9));
      wakeLoopRef.current?.();
    };
    const onPointerLeave = () => {
      pointerRef.current.inside = 0;
      pointerRef.current.tilt = 0;
      wakeLoopRef.current?.();
    };
    const onDrawerScroll = () => {
      dirtySceneRef.current = true;
      wakeLoopRef.current?.();
    };
    const onPageScroll = () => {
      if (!stateRef.current.open) return;
      dirtySceneRef.current = true;
      wakeLoopRef.current?.();
    };

    containerEl.addEventListener("pointermove", onPointerMove, { passive: true });
    containerEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    scrollEl.addEventListener("scroll", onDrawerScroll, { passive: true });
    window.addEventListener("scroll", onPageScroll, { passive: true });

    let raf = 0;
    let prev = performance.now();
    let sceneUploaded = false;
    let disposed = false;

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;

      const dt = Math.min(0.04, Math.max(0.004, (now - prev) / 1000));
      prev = now;

      const { open: isOpen, hoveredIdx: hovIdx } = stateRef.current;

      if (dirtySceneRef.current && (isOpen || spring.openAlpha > 0.01 || !sceneUploaded)) {
        const rect = containerEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          captureDrawerBackdrop(sampleCanvas, rect);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, sceneTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sampleCanvas);
          sceneUploaded = true;

          // Sample per-row background luminance behind each label so ink stays readable over pure transparent glass
          const sampleCtx = sampleCanvas.getContext("2d");
          const cb = onRowDarkChangeRef.current;
          if (sampleCtx && cb && isOpen) {
            try {
              const sw = sampleCanvas.width;
              const sh = sampleCanvas.height;
              const data = sampleCtx.getImageData(0, 0, sw, sh).data;
              const btns = scrollEl.querySelectorAll<HTMLElement>("[data-ruler-idx]");
              const nextMask: boolean[] = [];
              const x0 = Math.floor(sw * 0.2);
              const x1 = Math.ceil(sw * 0.72);
              btns.forEach((btn) => {
                const idx = Number(btn.dataset.rulerIdx);
                const br = btn.getBoundingClientRect();
                const cy = br.top - rect.top + br.height * 0.5;
                if (cy < -12 || cy > rect.height + 12) {
                  nextMask[idx] = lastDarkMaskRef.current[idx] ?? true;
                  return;
                }
                const sy = Math.max(0, Math.min(sh - 1, Math.round((cy / Math.max(1, rect.height)) * sh)));
                let sumLuma = 0;
                let count = 0;
                for (let x = x0; x < x1; x += 4) {
                  const p = (sy * sw + x) * 4;
                  sumLuma += (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
                  count++;
                }
                nextMask[idx] = count > 0 ? sumLuma / count < 0.68 : true;
              });
              const prev = lastDarkMaskRef.current;
              const changed =
                prev.length !== nextMask.length ||
                nextMask.some((v, i) => v !== prev[i]);
              if (changed) {
                lastDarkMaskRef.current = nextMask;
                cb(nextMask);
              }
            } catch {
              /* ignore CORS canvas readback */
            }
          }
        }
        dirtySceneRef.current = false;
      }

      const targetOpen = isOpen ? 1 : 0;
      spring.openAlpha += (targetOpen - spring.openAlpha) * (1 - Math.exp(-(isOpen ? 16 : 14) * dt));
      if (!isOpen && spring.openAlpha < 0.01) spring.openAlpha = 0;

      const targetBtn =
        isOpen && hovIdx !== null
          ? scrollEl.querySelector<HTMLElement>(`[data-ruler-idx="${hovIdx}"]`)
          : null;

      let targetCy = spring.cy;
      let targetHh = spring.hh;
      const targetVisible = Boolean(targetBtn);

      if (targetBtn) {
        const bRect = targetBtn.getBoundingClientRect();
        const cRect = containerEl.getBoundingClientRect();
        const padLeft = 28;
        const padRight = 8;
        const availW = Math.max(60, cRect.width - padLeft - padRight);
        const baseCx = padLeft + availW * 0.5;
        targetCy = bRect.top - cRect.top + bRect.height * 0.5;
        const baseHw = availW * 0.5;
        targetHh = Math.max(12, bRect.height * 0.5);

        if (!spring.init || reducedMotion) {
          spring.cx = baseCx;
          spring.cy = targetCy;
          spring.hw = baseHw;
          spring.hh = targetHh;
          spring.vy = 0;
          spring.vhh = 0;
          spring.init = true;
        } else {
          const subSteps = 4;
          const subDt = dt / subSteps;
          const k = 220;
          const c = 27;
          for (let s = 0; s < subSteps; s++) {
            spring.vy += ((targetCy - spring.cy) * k - spring.vy * c) * subDt;
            spring.cy += spring.vy * subDt;

            spring.vhh += ((targetHh - spring.hh) * k - spring.vhh * c) * subDt;
            spring.hh += spring.vhh * subDt;
          }
          spring.cx = baseCx;
          spring.hw = baseHw;
        }
        spring.alpha += (1 - spring.alpha) * (1 - Math.exp(-15 * dt));
      } else {
        spring.alpha += (0 - spring.alpha) * (1 - Math.exp(-14 * dt));
        if (spring.alpha < 0.01) {
          spring.alpha = 0;
          spring.init = false;
        }
      }

      const speedNorm = Math.min(1, Math.abs(spring.vy) / 900);
      const targetInteract = targetVisible ? Math.max(0.32, speedNorm) : 0;
      spring.interact += (targetInteract - spring.interact) * (1 - Math.exp(-14 * dt));
      spring.ptrInside += (pointerRef.current.inside - spring.ptrInside) * (1 - Math.exp(-14 * dt));
      spring.tilt += (pointerRef.current.tilt - spring.tilt) * (1 - Math.exp(-10 * dt));

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1i(loc.uSceneTex, 0);
      gl.uniform2f(loc.uRes, cssW, cssH);
      gl.uniform1f(loc.uOpenAlpha, spring.openAlpha);
      gl.uniform4f(loc.uActivePill, spring.cx, spring.cy, spring.hw, spring.hh);
      gl.uniform1f(loc.uActiveRadius, Math.min(12, spring.hh));
      gl.uniform1f(loc.uActiveAlpha, spring.alpha);
      gl.uniform1f(loc.uInteract, spring.interact);
      gl.uniform2f(loc.uPointer, pointerRef.current.x, pointerRef.current.y);
      gl.uniform1f(loc.uPointerInside, spring.ptrInside);
      gl.uniform1f(loc.uTilt, spring.tilt);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const moving =
        Math.abs(targetOpen - spring.openAlpha) > 0.008 ||
        Math.abs(spring.vy) > 0.3 ||
        Math.abs(spring.cy - targetCy) > 0.08 ||
        Math.abs(spring.alpha - (targetVisible ? 1 : 0)) > 0.008 ||
        Math.abs(spring.interact - targetInteract) > 0.01 ||
        Math.abs(spring.ptrInside - pointerRef.current.inside) > 0.01;

      if (moving) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (!raf) {
        prev = performance.now() - 8;
        raf = requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wakeLoop;
    wakeLoop();

    const ro = new ResizeObserver(() => {
      if (disposed) return;
      syncSize();
      wakeLoop();
    });
    ro.observe(containerEl);

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      scrollEl.removeEventListener("scroll", onDrawerScroll);
      window.removeEventListener("scroll", onPageScroll);
      ro.disconnect();
      gl.deleteTexture(sceneTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStateChange?.(false);
    };
  }, [containerRef, scrollRef, disabledByPref, onWebGLStateChange]);

  if (disabledByPref) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] rounded-2xl"
    />
  );
}
