"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { NavBackdropCapturer } from "@/lib/nav-backdrop-capture";
import { subscribeStudio } from "@/lib/scene-studio";
import { subscribeCustomPhotos } from "@/lib/custom-photos";

export interface NavPillBox {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
}

export interface NavLiquidGlassProps {
  headerRef: RefObject<HTMLElement | null>;
  containerRef: RefObject<HTMLDivElement | null>;
  stripRef: RefObject<HTMLDivElement | null>;
  pillBox: NavPillBox;
  focusedKey: string;
  hovered: boolean;
  hoveredPillKind: string | null;
  isLight: boolean;
  headerHidden: boolean;
  onWebGLStateChange?: (active: boolean) => void;
}

const MAX_PILLS = 6;

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Single-pass Apple Liquid Glass container shader (GlassEffectContainer semantics):
// - Samples real live pixels from uSceneTex (Hero daylight sky / dark aurora / scrolled sections)
// - Renders resting .regular floating capsules across header groups with Dark/Light adaptive luminosity
// - Renders interactive .clear/.interactive sliding lens over nav links with optical refraction,
//   curved outer-bevel dispersion, directional Fresnel rim highlights, and cursor specular sheen.
const FRAG_SRC = `#version 300 es
precision highp float;

const int MAX_PILLS = 6;

uniform sampler2D uSceneTex;
uniform sampler2D uTextTex;
uniform vec2 uRes;                 // Container CSS size (w, h)
uniform vec4 uSceneMap;            // headerOffsetX, headerOffsetY, headerW, headerH (CSS px)
uniform vec4 uPills[MAX_PILLS];    // cx, cy, halfW, halfH in container CSS px
uniform vec4 uPillMeta[MAX_PILLS]; // x: cornerRadius, y: hoverInteract, z: tintStrength, w: activeFlag
uniform vec4 uActivePill;          // cx, cy, halfW, halfH in container CSS px
uniform float uActiveRadius;       // active lens corner radius
uniform float uActiveAlpha;        // 0..1 visibility (materialize)
uniform float uInteract;           // 0..1 active interaction / velocity stretch
uniform vec2 uPointer;             // pointer in container CSS px
uniform float uPointerInside;      // 0..1
uniform float uTilt;               // -0.5..0.5 subtle light shift
uniform float uIsLight;            // 1.0 = Light theme, 0.0 = Dark theme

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

vec2 pxToSceneUv(vec2 px) {
  vec2 uv = vec2(
    (uSceneMap.x + px.x) / max(1.0, uSceneMap.z),
    1.0 - (uSceneMap.y + px.y) / max(1.0, uSceneMap.w)
  );
  return clamp(uv, vec2(0.003), vec2(0.997));
}

// Fast 5-tap diagonal Kawase blur (384x48 uSceneTex is already bilinearly downsampled ~3.3x)
vec3 sampleBlurredScene(vec2 uv, vec2 spreadPx) {
  vec2 texel = (spreadPx * 0.85) / max(vec2(1.0), uSceneMap.zw);
  vec3 acc = texture(uSceneTex, uv).rgb * 0.36;
  acc += texture(uSceneTex, clamp(uv + texel, 0.003, 0.997)).rgb * 0.16;
  acc += texture(uSceneTex, clamp(uv - texel, 0.003, 0.997)).rgb * 0.16;
  acc += texture(uSceneTex, clamp(uv + vec2(-texel.x, texel.y), 0.003, 0.997)).rgb * 0.16;
  acc += texture(uSceneTex, clamp(uv + vec2(texel.x, -texel.y), 0.003, 0.997)).rgb * 0.16;
  return acc;
}

vec3 boostChroma(vec3 col, float amount) {
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  return clamp(mix(vec3(lum), col, amount), 0.0, 1.0);
}

void main() {
  vec2 textUv = vec2(vUv.x, 1.0 - vUv.y);
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);

  // Evaluate unified SDF over active glass container shapes
  float minSdf = 1e4;
  int hitIdx = 0;
  float minInteract = 0.0;
  float minTint = 0.0;

  for (int i = 0; i < MAX_PILLS; i++) {
    vec4 meta = uPillMeta[i];
    if (meta.w < 0.5) continue;
    vec4 pRect = uPills[i];
    float d = sdRoundedBox(px - pRect.xy, pRect.zw, meta.x);
    if (d < minSdf) {
      minSdf = d;
      hitIdx = i;
      minInteract = meta.y;
      minTint = meta.z;
    }
  }

  float activeSdf = 1e4;
  if (uActiveAlpha > 0.01) {
    activeSdf = sdRoundedBox(px - uActivePill.xy, uActivePill.zw, uActiveRadius);
  }

  // Soft Apple floating contact shadow outside all capsules
  float combinedOuterSdf = min(minSdf, activeSdf + (1.0 - uActiveAlpha) * 20.0);
  float outerDist = max(combinedOuterSdf, 0.0);
  float baseShadowOpacity = mix(0.28, 0.075, uIsLight);
  float contactShadow = exp(-outerDist * outerDist * 0.095) * baseShadowOpacity;

  vec4 restText = texture(uTextTex, textUv);

  if (combinedOuterSdf > 4.5) {
    if (restText.a > 0.005) {
      fragColor = restText;
    } else {
      fragColor = vec4(0.0, 0.0, 0.0, contactShadow * 0.35);
    }
    return;
  }

  // Composite resting glass surface first (if inside a resting capsule)
  vec3 outRgb = vec3(0.0);
  float outA = contactShadow * 0.45;

  if (minSdf <= 1.2) {
    vec4 pRect = uPills[hitIdx];
    vec4 pMeta = uPillMeta[hitIdx];
    vec2 rel = px - pRect.xy;
    vec2 n = boxNormal(rel, pRect.zw, pMeta.x);

    float mask = clamp(1.0 - smoothstep(-0.7, 0.85, minSdf), 0.0, 1.0);
    float bevelW = mix(6.4, 8.6, minInteract);
    float edgeFactor = 1.0 - smoothstep(0.0, bevelW, -minSdf);
    float rimCurve = pow(clamp(edgeFactor, 0.0, 1.0), 1.35);

    // Stronger perimeter bevel refraction from real underlying sky / aurora / scrolled sections
    vec2 refractPx = px + n * (rimCurve * mix(7.2, 10.5, minInteract));
    vec2 sceneUv = pxToSceneUv(refractPx);
    vec2 abShift = (n * rimCurve * mix(1.45, 2.2, minInteract)) / max(vec2(1.0), uSceneMap.zw);

    vec3 blurBase = sampleBlurredScene(sceneUv, vec2(4.2, 3.4));
    float rCh = texture(uSceneTex, clamp(sceneUv + abShift, 0.003, 0.997)).r;
    float bCh = texture(uSceneTex, clamp(sceneUv - abShift, 0.003, 0.997)).b;
    vec3 rimChroma = vec3(rCh, blurBase.g, bCh);
    vec3 sampledBg = mix(blurBase, rimChroma, rimCurve * 0.72);

    float localLuma = dot(sampledBg, vec3(0.2126, 0.7152, 0.0722));
    float topBounce = smoothstep(0.25, -0.95, clamp(rel.y / max(1.0, pRect.w), -1.0, 1.0));

    // Specular lighting along capsule contour (135 deg + pointer shift)
    float angle = radians(135.0) + uTilt * 0.75;
    vec2 axis = vec2(cos(angle), sin(angle));
    float gradT = clamp(dot(rel / max(vec2(1.0), pRect.zw), axis) * 0.5 + 0.5, 0.0, 1.0);
    float topLeftArc = smoothstep(0.0, 0.42, gradT) * smoothstep(1.0, 0.48, gradT);
    float botRightArc = smoothstep(0.0, 0.38, 1.0 - gradT) * smoothstep(0.84, 0.36, 1.0 - gradT) * 0.56;
    float rimLine = smoothstep(1.85, 0.0, abs(minSdf + 0.45));
    float innerGlowLine = smoothstep(3.6, 0.0, abs(minSdf + 1.5)) * 0.24;
    float specRim = rimLine * (topLeftArc * 0.94 + botRightArc * 0.56) + innerGlowLine * topLeftArc;

    // Pointer hover sheen
    float ptrDist = length(px - uPointer);
    float ptrGlow = uPointerInside * exp(-ptrDist * ptrDist * 0.0010) * (0.34 + 0.85 * minInteract);

    vec3 restingGlass;
    float restingAlpha;

    if (uIsLight > 0.5) {
      // APPLE HIG LIGHT LIQUID GLASS OVERLAY (composites ABOVE live CSS backdrop-filter pills):
      // Crystal-clear center so icons/text stay razor-sharp; bent sky/card color + crisp white Fresnel rim on the bevel.
      float darkCardBoost = smoothstep(0.55, 0.06, localLuma);
      float domeSheen = smoothstep(0.18, -0.95, clamp(rel.y / max(1.0, pRect.w), -1.0, 1.0)) * 0.14;
      float prismPhase = dot(n, normalize(vec2(0.8, -0.6))) * 0.5 + 0.5;
      vec3 prismCool = vec3(0.32, 0.74, 0.98);
      vec3 prismWarm = vec3(0.82, 0.62, 0.96);
      vec3 prismEdge = mix(prismWarm, prismCool, smoothstep(0.18, 0.82, prismPhase));

      vec3 rimHue = mix(boostChroma(rimChroma, 1.50), prismEdge, 0.42 + 0.18 * minInteract);
      rimHue = mix(rimHue, vec3(0.16, 0.76, 0.66), minTint * (0.14 + 0.22 * minInteract));

      restingGlass = vec3(1.0) * domeSheen;
      restingGlass = mix(restingGlass, rimHue, rimCurve * 0.62);
      restingGlass += vec3(1.0) * (ptrGlow * 0.22);
      restingGlass = mix(restingGlass, vec3(1.0), clamp(specRim * 0.94, 0.0, 0.96));
      restingAlpha = clamp(mix(0.05, 0.18, darkCardBoost) + domeSheen * 0.35 + rimCurve * 0.40 + specRim * 0.78, 0.0, 0.94);
    } else {
      // TRUE 3D APPLE DARK LIQUID GLASS OVERLAY (composites ABOVE live CSS backdrop-filter pills):
      // Crystal-clear interior so live blurred video & crisp white icons show through cleanly.
      // Thick convex bevel rim + directional Fresnel highlight + subtle chromatic prism edge dispersion
      // + concave inner depth shadow make every pill unmistakably read as curved glass even over pure black.
      float innerDepthShadow = smoothstep(5.5, 1.4, -minSdf) * smoothstep(0.0, 1.6, -minSdf);
      float domeSheen = smoothstep(0.15, -0.95, clamp(rel.y / max(1.0, pRect.w), -1.0, 1.0)) * 0.14;

      // Directional spectral prism dispersion strictly inside the curved glass edge (cyan ↔ pearl ↔ soft violet/rose)
      float prismPhase = dot(n, normalize(vec2(0.8, -0.6))) * 0.5 + 0.5;
      vec3 prismCool = vec3(0.46, 0.84, 1.0);   // icy sky-cyan refraction
      vec3 prismWarm = vec3(0.88, 0.62, 0.96);  // soft pearl-violet dispersion
      vec3 prismEdge = mix(prismWarm, prismCool, smoothstep(0.18, 0.82, prismPhase));

      vec3 realRefract = boostChroma(rimChroma, 1.18) * 0.85;
      vec3 bevelColor = mix(realRefract, prismEdge, 0.58 + 0.24 * minInteract);

      // Build glass overlay color & alpha: clear in center, rich curved optics on outer 8.5px bevel
      restingGlass = vec3(0.95, 0.98, 1.0) * domeSheen;
      restingGlass = mix(restingGlass, vec3(0.02, 0.03, 0.05), innerDepthShadow * 0.28);
      restingGlass = mix(restingGlass, bevelColor, rimCurve * 0.72);
      restingGlass += vec3(0.94, 0.98, 1.0) * (ptrGlow * 0.24);
      restingGlass = mix(restingGlass, vec3(1.0), clamp(specRim * 0.94, 0.0, 0.96));

      // Truly transparent center — zero solid fill blocking the live blurred content behind
      float brightCardClamp = smoothstep(0.38, 0.88, localLuma);
      float centerAlpha = mix(0.0, 0.22, brightCardClamp) + domeSheen * 0.28 + ptrGlow * 0.18;
      restingAlpha = clamp(
        centerAlpha + innerDepthShadow * 0.16 + rimCurve * 0.36 + specRim * 0.78,
        0.0,
        0.92
      );
    }

    outRgb = mix(outRgb, restingGlass, mask);
    outA = mix(outA, restingAlpha, mask);
  }

  // Paint resting nav text above resting strip BEFORE sliding active droplet lens refracts it
  if (restText.a > 0.005) {
    vec3 straightText = clamp(restText.rgb / max(restText.a, 0.005), 0.0, 1.0);
    outRgb = mix(outRgb, straightText, restText.a);
    outA = max(outA, restText.a);
  }

  // Subtle physical elevation drop-shadow cast by floating active lens onto strip beneath it
  if (uActiveAlpha > 0.01 && activeSdf > 0.0 && activeSdf < 7.0) {
    float dropGlow = exp(-activeSdf * activeSdf * 0.16) * (uIsLight > 0.5 ? 0.11 : 0.32) * uActiveAlpha;
    outRgb = mix(outRgb, vec3(0.02, 0.04, 0.08), dropGlow);
    outA = max(outA, dropGlow * 0.45);
  }

  // Overlay Interactive Active Lens (center segmented nav sliding pill)
  if (uActiveAlpha > 0.01 && activeSdf <= 1.2) {
    vec2 rel = px - uActivePill.xy;
    vec2 n = boxNormal(rel, uActivePill.zw, uActiveRadius);

    float activeMask = clamp(1.0 - smoothstep(-0.7, 0.85, activeSdf), 0.0, 1.0) * uActiveAlpha;
    float bevelW = mix(7.6, 10.2, uInteract);
    float edgeMask = 1.0 - smoothstep(0.0, bevelW, -activeSdf);
    float rimCurve = pow(clamp(edgeMask, 0.0, 1.0), 1.30);

    // Stronger optical lens magnification & curved bevel refraction on scene backdrop,
    // plus subtle clean optical magnification on foreground text (prevents mid-glide double-character tearing)
    float zoomAmt = mix(0.048, 0.072, uInteract) * (1.0 - rimCurve * 0.78);
    vec2 lensOffset = -rel * zoomAmt + n * (rimCurve * mix(9.2, 12.6, uInteract));
    vec2 textOffset = -rel * (zoomAmt * 0.42) + n * (rimCurve * mix(1.4, 2.0, uInteract));
    vec2 refractSceneUv = pxToSceneUv(px + lensOffset);
    vec2 refractTextUv = clamp(textUv + textOffset / max(vec2(1.0), uRes), vec2(0.002), vec2(0.998));

    // Chromatic prism dispersion strictly inside the curved outer bevel rim
    vec2 abScene = (n * rimCurve * mix(1.75, 2.6, uInteract)) / max(vec2(1.0), uSceneMap.zw);
    vec3 clearScene = sampleBlurredScene(refractSceneUv, vec2(1.8, 1.5));
    float sR = texture(uSceneTex, clamp(refractSceneUv + abScene, 0.003, 0.997)).r;
    float sB = texture(uSceneTex, clamp(refractSceneUv - abScene, 0.003, 0.997)).b;
    vec3 prismScene = vec3(sR, clearScene.g, sB);

    // Specular catchlight arc + opposing caustic bounce
    float angle = radians(135.0) + uTilt;
    vec2 axis = vec2(cos(angle), sin(angle));
    float gradT = clamp(dot(rel / max(vec2(1.0), uActivePill.zw), axis) * 0.5 + 0.5, 0.0, 1.0);
    float primaryArc = smoothstep(0.0, 0.42, gradT) * smoothstep(1.0, 0.48, gradT);
    float oppArc = smoothstep(0.0, 0.36, 1.0 - gradT) * smoothstep(0.84, 0.36, 1.0 - gradT) * 0.58;
    float fineRim = smoothstep(1.85, 0.0, abs(activeSdf + 0.45));
    float innerSpec = smoothstep(3.6, 0.0, abs(activeSdf + 1.5)) * 0.22;
    float topBounce = smoothstep(0.28, -0.95, clamp(rel.y / max(1.0, uActivePill.w), -1.0, 1.0));

    float ptrDist = length(px - uPointer);
    float ptrSheen = uPointerInside * exp(-ptrDist * ptrDist * 0.0010) * 0.28;

    float activeLocalLuma = dot(clearScene, vec3(0.2126, 0.7152, 0.0722));
    vec3 lensBody;
    float lensAlpha;
    if (uIsLight > 0.5) {
      // Crystal-clear elevated lens in Light Mode (water transparency + intense sky-blue/emerald rim + crisp white rim)
      vec3 vividRim = boostChroma(prismScene, 1.62);
      float darkCardBoost = smoothstep(0.55, 0.06, activeLocalLuma);
      float clearWhiteFloor = mix(0.12, 0.42, darkCardBoost);
      vec3 baseClear = mix(boostChroma(clearScene, 1.24), vec3(1.0), clearWhiteFloor + topBounce * 0.12);
      lensBody = mix(baseClear, mix(vividRim, vec3(0.96, 0.985, 1.0), darkCardBoost * 0.22), rimCurve * 0.68);
      lensBody += vec3(1.0) * ptrSheen;
      float spec = fineRim * (primaryArc * 0.98 + oppArc * 0.66) + innerSpec * primaryArc;
      lensBody = mix(lensBody, vec3(1.0), clamp(spec, 0.0, 0.96));
      lensAlpha = clamp(mix(0.18, 0.52, darkCardBoost) + rimCurve * 0.28 + spec * 0.62, 0.0, 0.94);
    } else {
      // Raised 3D Liquid Glass sliding droplet lens in Dark Mode:
      // Clear optical body + luminous top dome + crisp dual Fresnel rim + spectral prism bevel
      float brightCardClamp = smoothstep(0.32, 0.85, activeLocalLuma);
      float lensDome = smoothstep(0.20, -0.95, clamp(rel.y / max(1.0, uActivePill.w), -1.0, 1.0));
      float innerRim = smoothstep(4.8, 1.1, -activeSdf) * smoothstep(0.0, 1.5, -activeSdf);

      float prismPhase = dot(n, normalize(vec2(0.8, -0.6))) * 0.5 + 0.5;
      vec3 prismCool = vec3(0.50, 0.88, 1.0);
      vec3 prismWarm = vec3(0.92, 0.66, 0.98);
      vec3 prismBevel = mix(prismWarm, prismCool, smoothstep(0.18, 0.82, prismPhase));

      vec3 realTint = boostChroma(prismScene, 1.24) * mix(0.95, 0.58, brightCardClamp);
      vec3 baseGlass = mix(realTint, vec3(0.92, 0.95, 1.0), 0.12 + lensDome * 0.20);
      lensBody = mix(baseGlass, prismBevel, rimCurve * 0.66);
      lensBody = mix(lensBody, vec3(0.02, 0.03, 0.06), innerRim * 0.22);
      lensBody += vec3(0.94, 0.98, 1.0) * ptrSheen;
      float spec = fineRim * (primaryArc * 1.0 + oppArc * 0.74) + innerSpec * primaryArc * 1.15;
      lensBody = mix(lensBody, vec3(1.0), clamp(spec, 0.0, 0.97));
      lensAlpha = clamp(mix(0.10, 0.42, brightCardClamp) + lensDome * 0.10 + rimCurve * 0.32 + spec * 0.72, 0.0, 0.92);
    }

    // Refracted & magnified label composite inside the moving droplet
    vec4 lensText = texture(uTextTex, refractTextUv);
    if (lensText.a > 0.005) {
      vec3 straightLensText = clamp(lensText.rgb / max(lensText.a, 0.005), 0.0, 1.0);
      lensBody = mix(lensBody, straightLensText, lensText.a);
    }

    outRgb = mix(outRgb, lensBody, activeMask);
    outA = mix(outA, max(outA, lensAlpha), activeMask);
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

function paintStripLabels(
  ctx: CanvasRenderingContext2D,
  containerEl: HTMLElement,
  stripEl: HTMLElement,
  width: number,
  height: number,
  dpr: number,
  useDarkInk: boolean
) {
  const contRect = containerEl.getBoundingClientRect();
  const originLeft = contRect.left + containerEl.clientLeft;
  const originTop = contRect.top + containerEl.clientTop;
  const anchors = stripEl.querySelectorAll<HTMLAnchorElement>("a[data-nav-href]");

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const stripRect = stripEl.getBoundingClientRect();
  if (stripRect.width <= 0 || stripRect.height <= 0) {
    ctx.restore();
    return;
  }

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  anchors.forEach((a) => {
    const numSpan = a.querySelector<HTMLElement>("[data-nav-num]");
    const textSpan = a.querySelector<HTMLElement>("[data-nav-text]");

    if (numSpan) {
      const nr = numSpan.getBoundingClientRect();
      if (nr.width > 0 && nr.height > 0) {
        const ns = window.getComputedStyle(numSpan);
        ctx.font = `${ns.fontWeight} ${ns.fontSize} ${ns.fontFamily}`;
        ctx.fillStyle = useDarkInk ? "rgba(3, 105, 161, 0.95)" : "rgba(95, 189, 170, 0.90)";
        ctx.fillText(numSpan.textContent ?? "", nr.left - originLeft, nr.top - originTop + nr.height * 0.52);
      }
    }

    if (textSpan) {
      const tr = textSpan.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0) {
        const ts = window.getComputedStyle(textSpan);
        ctx.font = `${ts.fontWeight} ${ts.fontSize} ${ts.fontFamily}`;
        ctx.fillStyle = useDarkInk ? "rgba(15, 23, 42, 0.90)" : "rgba(248, 250, 252, 0.92)";
        ctx.fillText(textSpan.textContent ?? "", tr.left - originLeft, tr.top - originTop + tr.height * 0.52);
      }
    }
  });

  ctx.restore();
}

interface MeasuredPill {
  kind: string;
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  radius: number;
  tintStrength: number;
  active: number;
}

interface AnchorBox {
  key: string;
  cx: number;
  cy: number;
  hw: number;
  hh: number;
  left: number;
  right: number;
}

interface CachedLayout {
  contLeft: number;
  contTop: number;
  contWidth: number;
  sceneOffsetX: number;
  sceneOffsetY: number;
  headerW: number;
  headerH: number;
  stripLeft: number;
  stripTop: number;
  stripRight: number;
  stripBottom: number;
  pills: MeasuredPill[];
  anchors: AnchorBox[];
}

function measureContainerLayout(
  headerEl: HTMLElement,
  containerEl: HTMLElement,
  stripEl: HTMLElement
): CachedLayout {
  const hr = headerEl.getBoundingClientRect();
  const cr = containerEl.getBoundingClientRect();
  const sr = stripEl.getBoundingClientRect();

  const originLeft = cr.left + containerEl.clientLeft;
  const originTop = cr.top + containerEl.clientTop;

  const pills: MeasuredPill[] = [];
  containerEl.querySelectorAll<HTMLElement>("[data-glass-pill]").forEach((el) => {
    if (pills.length >= MAX_PILLS) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 4 || r.height <= 4) return;
    const kind = el.dataset.glassPill ?? "";
    const cs = window.getComputedStyle(el);
    const parsedR = parseFloat(cs.borderTopLeftRadius) || r.height * 0.5;
    const radius = Math.min(parsedR, r.width * 0.5, r.height * 0.5);

    pills.push({
      kind,
      cx: r.left - originLeft + r.width * 0.5,
      cy: r.top - originTop + r.height * 0.5,
      hw: r.width * 0.5,
      hh: r.height * 0.5,
      radius,
      tintStrength: kind === "resume" ? 1 : 0,
      active: 1,
    });
  });

  const anchors: AnchorBox[] = [];
  if (sr.width > 0 && sr.height > 0) {
    stripEl.querySelectorAll<HTMLAnchorElement>("a[data-nav-href]").forEach((a) => {
      const key = a.dataset.navHref ?? "";
      const r = a.getBoundingClientRect();
      if (!key || r.width <= 0 || r.height <= 0) return;
      const left = r.left - originLeft;
      const top = r.top - originTop;
      anchors.push({
        key,
        cx: left + r.width * 0.5,
        cy: top + r.height * 0.5,
        hw: r.width * 0.5,
        hh: r.height * 0.5,
        left,
        right: left + r.width,
      });
    });
  }

  return {
    contLeft: cr.left,
    contTop: Math.max(0, cr.top - hr.top),
    contWidth: Math.max(1, cr.width),
    sceneOffsetX: originLeft - hr.left,
    sceneOffsetY: originTop - hr.top,
    headerW: Math.max(1, hr.width),
    headerH: Math.max(1, hr.height),
    stripLeft: sr.left - originLeft,
    stripTop: sr.top - originTop,
    stripRight: sr.right - originLeft,
    stripBottom: sr.bottom - originTop,
    pills,
    anchors,
  };
}

export function NavLiquidGlass({
  headerRef,
  containerRef,
  stripRef,
  pillBox,
  focusedKey,
  hovered,
  hoveredPillKind,
  isLight,
  headerHidden,
  onWebGLStateChange,
}: NavLiquidGlassProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [disabledByPref, setDisabledByPref] = useState(false);

  const stateRef = useRef({
    pillBox,
    focusedKey,
    hovered,
    hoveredPillKind,
    isLight,
    headerHidden,
  });
  stateRef.current = { pillBox, focusedKey, hovered, hoveredPillKind, isLight, headerHidden };

  const pointerRef = useRef({ x: 0, y: 0, inside: 0, tilt: 0 });
  const instantHoverKeyRef = useRef<string | null>(null);
  const layoutRef = useRef<CachedLayout | null>(null);
  const dirtySceneRef = useRef(true);
  const lastSceneCaptureRef = useRef(0);
  const sceneSnapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHeroOnlyRef = useRef<boolean | null>(null);
  const prevHiddenRef = useRef(headerHidden);
  const dirtyLayoutRef = useRef(true);
  const dirtyTextRef = useRef(true);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    dirtySceneRef.current = true;
    lastSceneCaptureRef.current = 0;
    lastHeroOnlyRef.current = null;
    dirtyTextRef.current = true;
    wakeLoopRef.current?.();
  }, [isLight]);

  // Refresh WebGL2 Liquid Glass backdrop texture immediately when Scene Studio switches
  // scene, shader, framing, darken, or blur (plus short recapture after image decode)
  useEffect(() => {
    let t1: ReturnType<typeof setTimeout> | null = null;
    let t2: ReturnType<typeof setTimeout> | null = null;
    const trigger = () => {
      dirtySceneRef.current = true;
      lastSceneCaptureRef.current = 0;
      lastHeroOnlyRef.current = null;
      dirtyTextRef.current = true;
      wakeLoopRef.current?.();
    };
    const unsub = subscribeStudio(() => {
      trigger();
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      t1 = setTimeout(trigger, 140);
      t2 = setTimeout(trigger, 480);
    });
    const unsubPhotos = subscribeCustomPhotos(() => {
      trigger();
      if (t1) clearTimeout(t1);
      t1 = setTimeout(trigger, 120);
    });
    window.addEventListener("shuv:studio-media-ready", trigger);
    return () => {
      unsub();
      unsubPhotos();
      window.removeEventListener("shuv:studio-media-ready", trigger);
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    // Only re-capture backdrop when header transitions from hidden -> visible,
    // NOT on every link/pill hover (hovering never changes pixels behind the header).
    if (prevHiddenRef.current && !headerHidden) {
      dirtySceneRef.current = true;
      lastSceneCaptureRef.current = 0;
    }
    prevHiddenRef.current = headerHidden;
    wakeLoopRef.current?.();
  }, [pillBox, focusedKey, hovered, hoveredPillKind, headerHidden]);

  useEffect(() => {
    const mqTrans = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const mqCompact = window.matchMedia("(max-width: 767px)");
    const sync = () => setDisabledByPref(mqTrans.matches || mqCompact.matches);
    sync();
    mqTrans.addEventListener("change", sync);
    mqCompact.addEventListener("change", sync);
    return () => {
      mqTrans.removeEventListener("change", sync);
      mqCompact.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (disabledByPref || window.matchMedia("(max-width: 767px)").matches) return;
    const contEl = containerRef.current;
    if (!contEl) return;

    const resolveStripHover = (x: number, y: number) => {
      const layout = layoutRef.current;
      if (!layout || layout.anchors.length === 0) {
        instantHoverKeyRef.current = null;
        return;
      }
      const padY = 6;
      const padX = 4;
      if (
        x < layout.stripLeft - padX ||
        x > layout.stripRight + padX ||
        y < layout.stripTop - padY ||
        y > layout.stripBottom + padY
      ) {
        instantHoverKeyRef.current = null;
        return;
      }
      let bestKey = layout.anchors[0].key;
      let bestDist = Infinity;
      for (const anchor of layout.anchors) {
        if (x >= anchor.left && x <= anchor.right) {
          bestKey = anchor.key;
          break;
        }
        const d = Math.abs(x - anchor.cx);
        if (d < bestDist) {
          bestDist = d;
          bestKey = anchor.key;
        }
      }
      instantHoverKeyRef.current = bestKey;
    };

    const onMove = (e: PointerEvent) => {
      const layout = layoutRef.current;
      const left = layout ? layout.contLeft : contEl.getBoundingClientRect().left;
      const top = layout ? layout.contTop : contEl.getBoundingClientRect().top;
      const width = layout ? layout.contWidth : Math.max(1, contEl.clientWidth);
      const x = e.clientX - left;
      const y = e.clientY - top;
      const nx = (x - width * 0.5) / width;
      pointerRef.current.x = x;
      pointerRef.current.y = y;
      pointerRef.current.inside = 1;
      pointerRef.current.tilt = Math.max(-0.5, Math.min(0.5, nx)) * 0.72;
      resolveStripHover(x, y);
      wakeLoopRef.current?.();
    };
    const onLeave = () => {
      pointerRef.current.inside = 0;
      pointerRef.current.tilt = 0;
      instantHoverKeyRef.current = null;
      wakeLoopRef.current?.();
    };
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a[data-nav-href]") as HTMLAnchorElement | null;
      if (anchor?.dataset.navHref) {
        instantHoverKeyRef.current = anchor.dataset.navHref;
        wakeLoopRef.current?.();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as HTMLElement | null;
      if (!next?.closest?.("a[data-nav-href]")) {
        instantHoverKeyRef.current = null;
        wakeLoopRef.current?.();
      }
    };
    let cachedSkyEl: HTMLElement | null = null;
    const markScrollDirty = () => {
      if (stateRef.current.headerHidden) return;
      if (!cachedSkyEl || !cachedSkyEl.isConnected) {
        cachedSkyEl = document.querySelector<HTMLElement>(".sky");
      }
      const heroOnly = Boolean(cachedSkyEl && cachedSkyEl.getBoundingClientRect().bottom > 84);
      if (heroOnly && lastHeroOnlyRef.current === true) {
        return;
      }
      if (heroOnly !== lastHeroOnlyRef.current) {
        dirtySceneRef.current = true;
        wakeLoopRef.current?.();
      }
      if (sceneSnapTimerRef.current) clearTimeout(sceneSnapTimerRef.current);
      sceneSnapTimerRef.current = setTimeout(() => {
        sceneSnapTimerRef.current = null;
        if (!stateRef.current.headerHidden) {
          dirtySceneRef.current = true;
          wakeLoopRef.current?.();
        }
      }, 140);
    };
    const markLayoutOnlyDirty = () => {
      dirtyLayoutRef.current = true;
      dirtyTextRef.current = true;
      wakeLoopRef.current?.();
    };
    const markResizeDirty = () => {
      dirtySceneRef.current = true;
      lastSceneCaptureRef.current = 0;
      lastHeroOnlyRef.current = null;
      dirtyLayoutRef.current = true;
      dirtyTextRef.current = true;
      wakeLoopRef.current?.();
    };
    contEl.addEventListener("pointermove", onMove, { passive: true });
    contEl.addEventListener("pointerleave", onLeave);
    contEl.addEventListener("focusin", onFocusIn);
    contEl.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", markScrollDirty, { passive: true });
    window.addEventListener("resize", markResizeDirty);
    window.addEventListener("shuv:nav-layout-dirty", markLayoutOnlyDirty);
    window.addEventListener("load", markResizeDirty, { once: true });
    return () => {
      contEl.removeEventListener("pointermove", onMove);
      contEl.removeEventListener("pointerleave", onLeave);
      contEl.removeEventListener("focusin", onFocusIn);
      contEl.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", markScrollDirty);
      window.removeEventListener("resize", markResizeDirty);
      window.removeEventListener("shuv:nav-layout-dirty", markLayoutOnlyDirty);
      window.removeEventListener("load", markResizeDirty);
      if (sceneSnapTimerRef.current) {
        clearTimeout(sceneSnapTimerRef.current);
        sceneSnapTimerRef.current = null;
      }
    };
  }, [containerRef, disabledByPref]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const headerEl = headerRef.current;
    const containerEl = containerRef.current;
    const stripEl = stripRef.current;
    if (
      !canvas ||
      !headerEl ||
      !containerEl ||
      !stripEl ||
      disabledByPref ||
      window.matchMedia("(max-width: 767px)").matches
    ) {
      onWebGLStateChange?.(false);
      return;
    }

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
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
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStateChange?.(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStateChange?.(false);
      return;
    }

    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d");
    if (!textCtx) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStateChange?.(false);
      return;
    }

    const capturer = new NavBackdropCapturer();
    onWebGLStateChange?.(true);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      uSceneTex: gl.getUniformLocation(prog, "uSceneTex"),
      uTextTex: gl.getUniformLocation(prog, "uTextTex"),
      uRes: gl.getUniformLocation(prog, "uRes"),
      uSceneMap: gl.getUniformLocation(prog, "uSceneMap"),
      uPills: gl.getUniformLocation(prog, "uPills[0]"),
      uPillMeta: gl.getUniformLocation(prog, "uPillMeta[0]"),
      uActivePill: gl.getUniformLocation(prog, "uActivePill"),
      uActiveRadius: gl.getUniformLocation(prog, "uActiveRadius"),
      uActiveAlpha: gl.getUniformLocation(prog, "uActiveAlpha"),
      uInteract: gl.getUniformLocation(prog, "uInteract"),
      uPointer: gl.getUniformLocation(prog, "uPointer"),
      uPointerInside: gl.getUniformLocation(prog, "uPointerInside"),
      uTilt: gl.getUniformLocation(prog, "uTilt"),
      uIsLight: gl.getUniformLocation(prog, "uIsLight"),
    };

    const makeTex = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };

    const sceneTex = makeTex();
    const textTex = makeTex();

    const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
    const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
    let cssW = 320;
    let cssH = 56;
    let pw = 0;
    let ph = 0;

    const syncSize = () => {
      const nw = Math.max(240, Math.ceil(containerEl.clientWidth));
      const nh = Math.max(44, Math.ceil(containerEl.clientHeight));
      const npw = Math.round(nw * dpr);
      const nph = Math.round(nh * dpr);
      if (npw !== pw || nph !== ph) {
        pw = npw;
        ph = nph;
        cssW = nw;
        cssH = nh;
        canvas.width = pw;
        canvas.height = ph;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
        textCanvas.width = pw;
        textCanvas.height = ph;
        gl.viewport(0, 0, pw, ph);
        dirtySceneRef.current = true;
        dirtyLayoutRef.current = true;
        dirtyTextRef.current = true;
      }
    };

    syncSize();

    const pillFloat = new Float32Array(MAX_PILLS * 4);
    const metaFloat = new Float32Array(MAX_PILLS * 4);
    const hoverSmooth = new Float32Array(MAX_PILLS);

    const spring = {
      cx: 0,
      cy: 28,
      hw: 42,
      hh: 14,
      vx: 0,
      vhw: 0,
      vhh: 0,
      stretch: 0,
      interact: 0,
      tilt: 0,
      alpha: 0,
      ptrInside: 0,
      init: false,
    };

    let raf = 0;
    let framePeriodMs = 8.33;
    let prev = performance.now();
    let sceneTexUploaded = false;
    let lastTextLight: boolean | null = null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      raf = 0;
      const rawMs = now - prev;
      if (rawMs > 2 && rawMs < 40) {
        framePeriodMs = framePeriodMs * 0.8 + rawMs * 0.2;
      }
      const dt = Math.min(0.032, Math.max(0.001, rawMs / 1000));
      prev = now;

      const {
        pillBox: propBox,
        focusedKey: propFk,
        hovered: propHovered,
        hoveredPillKind: hovKind,
        isLight: lightMode,
        headerHidden: isHidden,
      } = stateRef.current;

      if (isHidden || document.visibilityState === "hidden") {
        return;
      }

      if (dirtyLayoutRef.current || !layoutRef.current) {
        syncSize();
        layoutRef.current = measureContainerLayout(headerEl, containerEl, stripEl);
        dirtyLayoutRef.current = false;
        dirtyTextRef.current = true;
      }
      const layout = layoutRef.current;

      if (dirtySceneRef.current || !sceneTexUploaded) {
        const skyEl = document.querySelector<HTMLElement>(".sky");
        lastHeroOnlyRef.current = Boolean(skyEl && skyEl.getBoundingClientRect().bottom > 84);
        capturer.capture(headerEl, lightMode, false);
        dirtySceneRef.current = false;
        lastSceneCaptureRef.current = now;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sceneTex);
        if (!sceneTexUploaded) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, capturer.canvas);
          sceneTexUploaded = true;
        } else {
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, capturer.canvas);
        }
      }

      const instantKey = instantHoverKeyRef.current;
      const effectiveKey = instantKey ?? propFk;
      const directAnchor = effectiveKey ? layout.anchors.find((a) => a.key === effectiveKey) : undefined;
      const targetVisible = Boolean(directAnchor || propBox.visible);

      const isHov = Boolean(instantKey !== null || propHovered);
      const isGliding = !reducedMotion && Math.abs(spring.vx) > 5;
      const targetInteract = isHov || isGliding ? 1 : 0;

      spring.interact += (targetInteract - spring.interact) * (1 - Math.exp(-16 * dt));
      spring.tilt += (pointerRef.current.tilt - spring.tilt) * (1 - Math.exp(-14 * dt));
      spring.ptrInside += (pointerRef.current.inside - spring.ptrInside) * (1 - Math.exp(-16 * dt));

      let baseCx = spring.cx;
      let baseCy = spring.cy;
      let baseHw = spring.hw;
      let baseHh = spring.hh;

      if (targetVisible) {
        const rawCx = directAnchor ? directAnchor.cx : layout.stripLeft + stripEl.clientLeft + propBox.left + propBox.width * 0.5;
        baseCx = rawCx;
        baseCy = directAnchor ? directAnchor.cy : layout.stripTop + stripEl.clientTop + propBox.top + propBox.height * 0.5;
        baseHw = directAnchor ? directAnchor.hw : propBox.width * 0.5;
        baseHh = directAnchor ? directAnchor.hh : propBox.height * 0.5;

        if (!spring.init || reducedMotion) {
          spring.cx = baseCx;
          spring.cy = baseCy;
          spring.hw = baseHw;
          spring.hh = baseHh;
          spring.vx = 0;
          spring.vhw = 0;
          spring.vhh = 0;
          spring.stretch = 0;
          spring.init = true;
        } else {
          // 4-substep silky Apple liquid spring (~340ms critically damped glide, strictly inside strip bounds)
          const subSteps = 4;
          const subDt = dt / subSteps;
          const k = 165;
          const c = 24.5;
          for (let s = 0; s < subSteps; s++) {
            spring.vx += ((baseCx - spring.cx) * k - spring.vx * c) * subDt;
            spring.cx += spring.vx * subDt;

            spring.vhw += ((baseHw - spring.hw) * k - spring.vhw * c) * subDt;
            spring.hw += spring.vhw * subDt;

            spring.vhh += ((baseHh - spring.hh) * k - spring.vhh * c) * subDt;
            spring.hh += spring.vhh * subDt;
          }
          // Strictly clamp sliding lens inside the outer strip inner bounds
          const minCx = layout.stripLeft + 3 + spring.hw;
          const maxCx = layout.stripRight - 3 - spring.hw;
          if (maxCx >= minCx) {
            spring.cx = Math.max(minCx, Math.min(maxCx, spring.cx));
          }
          spring.cy += (baseCy - spring.cy) * (1 - Math.exp(-22 * dt));
        }
        spring.alpha += (1.0 - spring.alpha) * (1 - Math.exp(-11 * dt));
      } else {
        spring.alpha += (0.0 - spring.alpha) * (1 - Math.exp(-11 * dt));
        if (spring.alpha < 0.01) {
          spring.alpha = 0;
          spring.init = false;
        }
      }

      spring.stretch = 0;

      pillFloat.fill(0);
      metaFloat.fill(0);
      let hoverStillMoving = false;
      for (let i = 0; i < MAX_PILLS; i++) {
        const m = layout.pills[i];
        if (!m) {
          hoverSmooth[i] += (0 - hoverSmooth[i]) * (1 - Math.exp(-14 * dt));
          continue;
        }
        const targetHover = hovKind === m.kind ? 1 : 0;
        hoverSmooth[i] += (targetHover - hoverSmooth[i]) * (1 - Math.exp(-16 * dt));
        if (Math.abs(targetHover - hoverSmooth[i]) > 0.005) hoverStillMoving = true;

        pillFloat[i * 4 + 0] = m.cx;
        pillFloat[i * 4 + 1] = m.cy;
        pillFloat[i * 4 + 2] = m.hw;
        pillFloat[i * 4 + 3] = m.hh;

        metaFloat[i * 4 + 0] = m.radius;
        metaFloat[i * 4 + 1] = hoverSmooth[i];
        metaFloat[i * 4 + 2] = m.tintStrength;
        metaFloat[i * 4 + 3] = m.active;
      }

      // Paint & upload strip text ONLY on mount, resize, or theme flip (zero per-hover CPU/GPU stalls)
      if (dirtyTextRef.current || lightMode !== lastTextLight) {
        paintStripLabels(textCtx, containerEl, stripEl, cssW, cssH, dpr, lightMode);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, textTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
        dirtyTextRef.current = false;
        lastTextLight = lightMode;
      }

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform1i(loc.uSceneTex, 0);
      gl.uniform1i(loc.uTextTex, 1);
      gl.uniform2f(loc.uRes, cssW, cssH);
      gl.uniform4f(loc.uSceneMap, layout.sceneOffsetX, layout.sceneOffsetY, layout.headerW, layout.headerH);
      gl.uniform4fv(loc.uPills, pillFloat);
      gl.uniform4fv(loc.uPillMeta, metaFloat);
      gl.uniform4f(
        loc.uActivePill,
        spring.cx,
        spring.cy,
        spring.hw + spring.stretch,
        Math.max(10, spring.hh - spring.stretch * 0.12)
      );
      gl.uniform1f(loc.uActiveRadius, Math.max(10, spring.hh - spring.stretch * 0.12));
      gl.uniform1f(loc.uActiveAlpha, spring.alpha);
      gl.uniform1f(loc.uInteract, spring.interact);
      gl.uniform2f(loc.uPointer, pointerRef.current.x, pointerRef.current.y);
      gl.uniform1f(loc.uPointerInside, spring.ptrInside);
      gl.uniform1f(loc.uTilt, spring.tilt);
      gl.uniform1f(loc.uIsLight, lightMode ? 1 : 0);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      const targetAlpha = targetVisible ? 1 : 0;
      const springMoving =
        Math.abs(spring.vx) > 0.25 ||
        Math.abs(spring.vhw) > 0.25 ||
        Math.abs(spring.cx - baseCx) > 0.08 ||
        Math.abs(spring.hw - baseHw) > 0.08 ||
        Math.abs(spring.stretch) > 0.03 ||
        Math.abs(spring.alpha - targetAlpha) > 0.008 ||
        Math.abs(spring.interact - targetInteract) > 0.008 ||
        Math.abs(spring.tilt - pointerRef.current.tilt) > 0.005 ||
        Math.abs(spring.ptrInside - pointerRef.current.inside) > 0.008 ||
        hoverStillMoving;

      if (
        springMoving ||
        dirtySceneRef.current ||
        dirtyLayoutRef.current ||
        dirtyTextRef.current
      ) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (!raf) {
        prev = performance.now() - framePeriodMs;
        raf = requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wakeLoop;
    wakeLoop();

    let disposed = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      disposed = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      onWebGLStateChange?.(false);
    };
    const onContextRestored = () => {
      disposed = false;
      sceneTexUploaded = false;
      dirtySceneRef.current = true;
      dirtyLayoutRef.current = true;
      dirtyTextRef.current = true;
      onWebGLStateChange?.(true);
      wakeLoop();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const ro = new ResizeObserver(() => {
      if (disposed) return;
      syncSize();
      dirtyLayoutRef.current = true;
      dirtyTextRef.current = true;
      wakeLoop();
    });
    ro.observe(containerEl);
    ro.observe(stripEl);
    document.fonts?.ready
      ?.then(() => {
        if (disposed) return;
        dirtyLayoutRef.current = true;
        dirtyTextRef.current = true;
        wakeLoop();
      })
      .catch(() => {});

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      ro.disconnect();
      gl.deleteTexture(sceneTex);
      gl.deleteTexture(textTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onWebGLStateChange?.(false);
    };
  }, [headerRef, containerRef, stripRef, disabledByPref, onWebGLStateChange]);

  if (disabledByPref) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-[25]"
    />
  );
}
