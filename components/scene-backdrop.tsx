"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  getCustomPhotoIdFromScene,
  getStudioSettings,
  getStudioSpace,
  hydrateStudioSettings,
  isFullPageBackdropActive,
  subscribeStudio,
  subscribeStudioSpace,
  type StudioSettings,
  type StudioShaderId,
} from "@/lib/scene-studio";
import { STUDIO_SCENES } from "@/lib/studio-scenes";
import {
  getCustomPhotos,
  hydrateCustomPhotos,
  subscribeCustomPhotos,
  type CustomPhoto,
} from "@/lib/custom-photos";

export const BACKDROP_VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const BACKDROP_FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uTex;
uniform vec2 uViewport;
uniform vec2 uTexSize;
uniform float uFraming;         // 0..1 vertical object-position
uniform float uBlur;            // 0..24 px
uniform float uDarken;          // 0..0.8
uniform float uGrayscale;       // 0..1
uniform float uVignette;        // 0..0.8
uniform int uShader;            // 0:clean, 1:fluted, 2:paper, 3:halftone, 4:water
uniform float uIntensity;       // 0..1
uniform float uScale;           // 0..1
uniform float uTime;            // seconds
uniform float uIsLight;         // 0 or 1

in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec2 coverUv(vec2 screenUv) {
  float srcRatio = uTexSize.x / max(1.0, uTexSize.y);
  float dstRatio = uViewport.x / max(1.0, uViewport.y);
  vec2 uv = screenUv;
  if (srcRatio > dstRatio) {
    float scaleX = dstRatio / srcRatio;
    uv.x = (uv.x - 0.5) * scaleX + 0.5;
  } else {
    float scaleY = srcRatio / dstRatio;
    uv.y = (uv.y - 0.5) * scaleY + (0.5 * scaleY + (1.0 - scaleY) * uFraming);
  }
  // Edge guard when blur or displacement stretches pixels
  float guard = 1.0 + clamp(uBlur / 160.0, 0.0, 0.12) + (uShader == 4 ? uIntensity * 0.035 : 0.0);
  uv = (uv - 0.5) / guard + 0.5;
  return clamp(uv, vec2(0.002), vec2(0.998));
}

vec3 sampleGraded(vec2 uv) {
  if (uBlur <= 0.25) {
    return texture(uTex, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
  }
  vec2 r = (uBlur * 1.15) / max(vec2(1.0), uViewport);
  vec3 acc = texture(uTex, clamp(uv, vec2(0.002), vec2(0.998))).rgb * 0.20;
  acc += texture(uTex, clamp(uv + vec2(r.x, 0.0), vec2(0.002), vec2(0.998))).rgb * 0.11;
  acc += texture(uTex, clamp(uv - vec2(r.x, 0.0), vec2(0.002), vec2(0.998))).rgb * 0.11;
  acc += texture(uTex, clamp(uv + vec2(0.0, r.y), vec2(0.002), vec2(0.998))).rgb * 0.11;
  acc += texture(uTex, clamp(uv - vec2(0.0, r.y), vec2(0.002), vec2(0.998))).rgb * 0.11;
  acc += texture(uTex, clamp(uv + vec2(r.x * 0.72, r.y * 0.72), vec2(0.002), vec2(0.998))).rgb * 0.09;
  acc += texture(uTex, clamp(uv + vec2(-r.x * 0.72, r.y * 0.72), vec2(0.002), vec2(0.998))).rgb * 0.09;
  acc += texture(uTex, clamp(uv + vec2(r.x * 0.72, -r.y * 0.72), vec2(0.002), vec2(0.998))).rgb * 0.09;
  acc += texture(uTex, clamp(uv + vec2(-r.x * 0.72, -r.y * 0.72), vec2(0.002), vec2(0.998))).rgb * 0.09;
  return acc;
}

vec3 applyGrading(vec3 col) {
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, vec3(luma), uGrayscale);
  return mix(col, vec3(0.0), uDarken);
}

vec2 waterDisplacePx(vec2 px, float waveScale, float t) {
  vec2 p = px * waveScale;
  float wx = sin(p.y * 1.1 + t * 2.1 + cos(p.x * 0.55 - t * 1.3))
           + 0.45 * sin(p.y * 2.3 - t * 2.8);
  float wy = cos(p.x * 0.95 - t * 1.85 + sin(p.y * 0.65 + t * 1.1))
           + 0.45 * cos(p.x * 2.1 + t * 2.5);
  return vec2(wx, wy);
}

void main() {
  vec2 px = vUv * uViewport;
  vec2 uv = coverUv(vUv);
  vec3 col = vec3(0.0);

  if (uShader == 1) {
    // FLUTED GLASS (matches reference): deep vertical cylindrical lens ribs with horizontal+vertical distortion,
    // crisp bright inner edge lines, dark seams, and dappled diagonal light sheen
    float ribPx = mix(12.0, 34.0, uScale);
    float ribId = floor(px.x / ribPx);
    float phase = fract(px.x / ribPx) * 2.0 - 1.0; // -1..1 per glass flute
    float lensCurve = phase * abs(phase);
    float refractX = lensCurve * mix(8.0, 36.0, uIntensity);
    float ribJitter = (hash21(vec2(ribId, 7.0)) - 0.5) * 14.0 * uIntensity;
    float refractY = (cos(phase * 3.14159) * 6.0 * uIntensity) + ribJitter * 0.35;
    vec2 rUv = coverUv(vUv + vec2(refractX, refractY) / max(vec2(1.0), uViewport));
    col = applyGrading(sampleGraded(rUv));

    // Crisp vertical glass specular catchlight + dark refractive trough between flutes
    float seamDark = smoothstep(0.76, 1.0, abs(phase)) * (0.28 + 0.36 * uIntensity);
    float brightEdge = smoothstep(0.68, 0.92, phase) * (1.0 - smoothstep(0.92, 1.0, phase)) * (0.26 + 0.32 * uIntensity);
    float softDome = (1.0 - phase * phase) * 0.08 * uIntensity;
    // Subtle diagonal dappled sunbeams across flutes
    float dapple = smoothstep(0.35, 0.85, sin((px.x * 0.008 + px.y * 0.006)) * 0.5 + 0.5) * 0.08 * uIntensity;
    col = col * (1.0 - seamDark) + vec3(brightEdge + softDome + dapple);
  } else if (uShader == 2) {
    // PAPER (matches reference): Museum archival speckled cotton-rag paper mat with organic deckled frame around artwork
    float fiberFine = valueNoise(px * mix(0.95, 0.35, uScale));
    float fiberCoarse = valueNoise(px * mix(0.18, 0.07, uScale) + vec2(11.3, 4.7));
    float speck = step(0.992, hash21(floor(px * 0.65)));
    float foldLight = smoothstep(-0.3, 0.7, (vUv.x * 0.85 - vUv.y * 0.55));
    vec3 matBase = vec3(0.84, 0.865, 0.895);
    vec3 matPaper = matBase
      + vec3((fiberFine - 0.5) * 0.075 + (fiberCoarse - 0.5) * 0.05)
      + vec3(foldLight * 0.045)
      - vec3(speck * 0.12);

    // Framed artwork centered on upper-middle canvas with organic torn deckle edges
    float padX = mix(0.10, 0.22, uIntensity * 0.75);
    float padTop = mix(0.08, 0.18, uIntensity * 0.75);
    float padBot = mix(0.10, 0.22, uIntensity * 0.75);
    float edgeNoiseX = (valueNoise(vec2(px.y * 0.16, 3.1)) - 0.5) * 0.008;
    float edgeNoiseY = (valueNoise(vec2(px.x * 0.16, 9.7)) - 0.5) * 0.008;
    float minX = padX + edgeNoiseX;
    float maxX = 1.0 - padX + edgeNoiseX;
    float minY = padTop + edgeNoiseY;
    float maxY = 1.0 - padBot + edgeNoiseY;

    bool insideArt = vUv.x >= minX && vUv.x <= maxX && vUv.y >= minY && vUv.y <= maxY;
    if (insideArt) {
      vec2 artUv = vec2((vUv.x - minX) / max(0.01, maxX - minX), (vUv.y - minY) / max(0.01, maxY - minY));
      vec2 gUv = coverUv(artUv);
      vec3 artCol = applyGrading(sampleGraded(gUv));
      // Subtle cotton canvas tooth over artwork
      artCol += vec3((fiberFine - 0.5) * 0.04);
      col = artCol;
    } else {
      // Soft contact shadow directly under framed artwork
      float dx = max(minX - vUv.x, max(0.0, vUv.x - maxX));
      float dy = max(minY - vUv.y, max(0.0, vUv.y - maxY));
      float dist = length(vec2(dx, dy));
      float shadow = exp(-dist * 110.0) * 0.24;
      col = matPaper * (1.0 - shadow);
    }
  } else if (uShader == 3) {
    // HALF DOME (matches reference): Crisp Riso / CMYK print halftone dot matrix over cream archival paper
    vec3 baseCol = applyGrading(sampleGraded(uv));
    float pitch = mix(4.0, 9.5, uScale);
    // 45-degree rotated halftone grid
    float angle = 0.785398;
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 rPx = rot * px;
    vec2 cell = fract(rPx / pitch) - 0.5;
    float dist = length(cell);

    float lum = dot(baseCol, vec3(0.2126, 0.7152, 0.0722));
    float inkRadius = mix(0.66, 0.06, smoothstep(0.04, 0.94, lum));
    float inkMask = 1.0 - smoothstep(inkRadius - 0.09, inkRadius + 0.09, dist);

    vec3 paperTone = vec3(0.95, 0.935, 0.895);
    // Keep vivid color pigments in midtones while shadows print deep charcoal ink
    vec3 inkCol = mix(vec3(0.07, 0.07, 0.08), baseCol * 0.92, smoothstep(0.12, 0.65, lum));
    vec3 halftone = mix(paperTone, inkCol, inkMask);
    col = mix(baseCol, halftone, mix(0.35, 1.0, uIntensity));
  } else if (uShader == 4) {
    // WATER: Smooth continuous wavy liquid ripples (clearly animated every frame)
    float waveScale = mix(0.048, 0.016, uScale);
    vec2 disp = waterDisplacePx(px, waveScale, uTime) * mix(4.0, 26.0, uIntensity);
    vec2 rUv = coverUv(vUv + disp / max(vec2(1.0), uViewport));
    vec2 ca = disp * 0.14 / max(vec2(1.0), uViewport);
    float rCh = sampleGraded(rUv + ca).r;
    float gCh = sampleGraded(rUv).g;
    float bCh = sampleGraded(rUv - ca).b;
    col = applyGrading(vec3(rCh, gCh, bCh));
    float crest = clamp((disp.x + disp.y) / max(1.0, mix(12.0, 40.0, uIntensity)), 0.0, 1.0);
    col += vec3(0.65, 0.88, 1.0) * pow(crest, 2.2) * uIntensity * 0.14;
  } else {
    col = applyGrading(sampleGraded(uv));
  }

  // Vignette (neutral black so wallpaper stays true in both reading column themes)
  vec3 vigCol = vec3(0.0);
  vec2 d = (vUv - 0.5) * vec2(1.15, 1.05);
  float vig = smoothstep(0.28, 0.85, length(d));
  col = mix(col, vigCol, vig * uVignette * 0.92);

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function shaderToInt(sh: StudioShaderId): number {
  switch (sh) {
    case "fluted":
      return 1;
    case "paper":
      return 2;
    case "halftone":
      return 3;
    case "water":
      return 4;
    default:
      return 0;
  }
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/**
 * High-performance GPU WebGL2 backdrop renderer for Mode 2 (`studio`).
 * - Executes Vertical framing, Blur, Darken, Grayscale, Vignette, and ALL shaders
 *   (`Fluted`, `Paper`, `Half Dome`, `Water`) in a single GPU pass with zero CPU SVG lag.
 * - Falls back cleanly to CSS `<img>` if WebGL2 is unavailable.
 */
export function SceneBackdrop() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<StudioSettings>(() => getStudioSettings());
  const [spaceId, setSpaceId] = useState<string>(() =>
    typeof window === "undefined" ? "home" : getStudioSpace()
  );
  const [customPhotos, setCustomPhotos] = useState<CustomPhoto[]>(() => getCustomPhotos());
  const [isLight, setIsLight] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;

  const glStateRef = useRef<{
    renderOnce: () => void;
    loadImage: (src: string) => void;
  } | null>(null);

  useEffect(() => {
    const { settings: initial } = hydrateStudioSettings();
    setSettings(initial);
    setSpaceId(getStudioSpace());
    void hydrateCustomPhotos().then((rows) => setCustomPhotos(rows));
    const unsubStudio = subscribeStudio((next) => setSettings(next));
    const unsubSpace = subscribeStudioSpace((nextSpace) => setSpaceId(nextSpace));
    const unsubPhotos = subscribeCustomPhotos((rows) => setCustomPhotos(rows));
    return () => {
      unsubStudio();
      unsubSpace();
      unsubPhotos();
    };
  }, []);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.dataset.theme === "light");
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const customPhotoId = getCustomPhotoIdFromScene(settings.scene);
  const customPhoto = customPhotoId
    ? customPhotos.find((p) => p.id === customPhotoId)
    : undefined;
  const meta = customPhotoId ? undefined : STUDIO_SCENES.find((s) => s.id === settings.scene);

  const rawSrc =
    customPhoto?.fullDataUrl ||
    meta?.full ||
    "https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/nastagio-ii.jpg";

  // Serve remote Vercel Blob artwork through Next.js same-origin optimizer (AVIF/WebP, exact
  // Retina width, q=85 desktop / q=82 mobile) so Studio Home drops from 2.7MB raw JPEG to ~200-350KB
  // with crisp museum quality and zero CORS taint.
  const isRemoteBlob =
    rawSrc.startsWith("https://t8dgxtkdndohast0.public.blob.vercel-storage.com/studio/");
  const targetWidth =
    typeof window !== "undefined" && window.innerWidth < 768 ? 1080 : 1920;
  const targetQuality = targetWidth <= 1080 ? 82 : 85;
  const activeSrc = isRemoteBlob
    ? `/_next/image?url=${encodeURIComponent(rawSrc)}&w=${targetWidth}&q=${targetQuality}`
    : rawSrc;

  const activeFullPage = isFullPageBackdropActive(settings);
  const shouldMount =
    settings.mode === "studio" &&
    activeFullPage &&
    pathname === "/" &&
    spaceId === "home";

  // Initialize WebGL2 pipeline once while mounted
  useEffect(() => {
    if (!shouldMount) {
      glStateRef.current = null;
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, BACKDROP_VERT_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, BACKDROP_FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglFailed(true);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      uTex: gl.getUniformLocation(prog, "uTex"),
      uViewport: gl.getUniformLocation(prog, "uViewport"),
      uTexSize: gl.getUniformLocation(prog, "uTexSize"),
      uFraming: gl.getUniformLocation(prog, "uFraming"),
      uBlur: gl.getUniformLocation(prog, "uBlur"),
      uDarken: gl.getUniformLocation(prog, "uDarken"),
      uGrayscale: gl.getUniformLocation(prog, "uGrayscale"),
      uVignette: gl.getUniformLocation(prog, "uVignette"),
      uShader: gl.getUniformLocation(prog, "uShader"),
      uIntensity: gl.getUniformLocation(prog, "uIntensity"),
      uScale: gl.getUniformLocation(prog, "uScale"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uIsLight: gl.getUniformLocation(prog, "uIsLight"),
    };

    let texW = 1920;
    let texH = 1080;
    let texReady = false;
    let cssW = window.innerWidth || 1280;
    let cssH = window.innerHeight || 800;
    let raf = 0;
    let startTs = performance.now();
    let disposed = false;

    const syncSize = () => {
      const maxDpr = window.innerWidth < 1024 ? 1.25 : 1.5;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      cssW = Math.max(1, window.innerWidth);
      cssH = Math.max(1, window.innerHeight);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (now: number) => {
      if (disposed || !texReady || document.hidden) return;
      syncSize();
      const s = settingsRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const speed = reduced ? 0 : 0.4 + (s.shaderSpeed / 100) * 2.4;
      const elapsed = ((now - startTs) / 1000) * speed;

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc.uTex, 0);
      gl.uniform2f(loc.uViewport, cssW, cssH);
      gl.uniform2f(loc.uTexSize, texW, texH);
      gl.uniform1f(loc.uFraming, s.framing / 100);
      gl.uniform1f(loc.uBlur, s.blur);
      gl.uniform1f(loc.uDarken, s.darken / 100);
      gl.uniform1f(loc.uGrayscale, s.grayscale / 100);
      gl.uniform1f(loc.uVignette, s.vignette / 100);
      gl.uniform1i(loc.uShader, shaderToInt(s.shader));
      gl.uniform1f(loc.uIntensity, s.shaderIntensity / 100);
      gl.uniform1f(loc.uScale, s.shaderScale / 100);
      gl.uniform1f(loc.uTime, elapsed);
      gl.uniform1f(loc.uIsLight, isLightRef.current ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      drawFrame(now);
      const s = settingsRef.current;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (s.shader === "water" && s.shaderSpeed > 0 && !reduced && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };

    const renderOnce = () => {
      if (disposed) return;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    let currentImgToken = 0;
    const fallbackThumb = meta?.thumb || "/images/studio/thumbs/nastagio-ii.jpg";
    const loadImage = (src: string, allowFallback = true) => {
      const token = ++currentImgToken;
      const img = new window.Image();
      if (src.startsWith("http://") || src.startsWith("https://")) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => {
        if (disposed || token !== currentImgToken || gl.isContextLost()) return;
        texW = Math.max(1, img.naturalWidth);
        texH = Math.max(1, img.naturalHeight);
        try {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          texReady = true;
          startTs = performance.now();
          renderOnce();
        } catch {
          setWebglFailed(true);
        }
        window.dispatchEvent(new Event("shuv:studio-media-ready"));
      };
      img.onerror = () => {
        if (disposed || token !== currentImgToken) return;
        if (allowFallback && fallbackThumb && src !== fallbackThumb) {
          loadImage(fallbackThumb, false);
        }
      };
      img.src = src;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (!disposed) setWebglFailed(true);
    };
    const onContextRestored = () => {
      if (!disposed) {
        setWebglFailed(false);
        loadImage(activeSrc);
      }
    };
    const onPageShow = (e: PageTransitionEvent) => {
      if (disposed) return;
      if (e.persisted || gl.isContextLost()) {
        if (gl.isContextLost()) setWebglFailed(true);
        else renderOnce();
      }
    };

    glStateRef.current = { renderOnce, loadImage };
    loadImage(activeSrc);

    const onResize = () => renderOnce();
    const onVis = () => {
      if (!document.hidden) {
        if (gl.isContextLost()) setWebglFailed(true);
        else renderOnce();
      }
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    canvas.addEventListener("webglcontextrestored", onContextRestored, false);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      disposed = true;
      glStateRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      if (!gl.isContextLost()) {
        try {
          gl.deleteTexture(tex);
          gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        } catch {
          /* ignore */
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldMount]);

  // Upload new texture only when activeSrc changes
  useEffect(() => {
    if (shouldMount && glStateRef.current) {
      glStateRef.current.loadImage(activeSrc);
    }
  }, [shouldMount, activeSrc]);

  // Redraw immediately on any slider, shader, or light/dark change
  useEffect(() => {
    if (shouldMount && glStateRef.current) {
      glStateRef.current.renderOnce();
    }
  }, [shouldMount, settings, isLight]);

  if (!shouldMount) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {!webglFailed ? (
        <canvas
          ref={canvasRef}
          className="studio-backdrop-canvas block size-full"
        />
      ) : (
        /* Graceful fallback if WebGL2 is unavailable or evicted by mobile Chrome */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeSrc}
          alt=""
          onError={(e) => {
            const target = e.currentTarget;
            const thumb = meta?.thumb || "/images/studio/thumbs/nastagio-ii.jpg";
            if (!target.src.endsWith(thumb)) target.src = thumb;
          }}
          crossOrigin={
            activeSrc.startsWith("http://") || activeSrc.startsWith("https://")
              ? "anonymous"
              : undefined
          }
          className="studio-graded-media size-full object-cover"
        />
      )}
      <div className="studio-scroll-scrim absolute inset-0" />
    </div>
  );
}
