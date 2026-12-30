"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { setStudioSpace } from "@/lib/scene-studio";

/* -------------------------------------------------------------------------- */
/* Types & Constants                                                          */
/* -------------------------------------------------------------------------- */

type ToolId =
  | "free-select"
  | "select"
  | "eraser"
  | "fill"
  | "picker"
  | "magnifier"
  | "pencil"
  | "brush"
  | "airbrush"
  | "text"
  | "line"
  | "curve"
  | "rect"
  | "polygon"
  | "ellipse"
  | "rounded-rect";

type FillMode = "outline" | "both" | "fill";
type BrushShape = "circle" | "square" | "slash" | "backslash";
type DesktopTheme = "teal" | "bliss" | "studio";
type MenuId = "file" | "edit" | "view" | "image" | "colors" | "help" | null;
type DialogId = "attributes" | "about" | "shortcuts" | "edit-color" | null;
type ResizeEdge = "e" | "s" | "se";

interface Point {
  x: number;
  y: number;
}

interface FloatingSelection {
  x: number;
  y: number;
  width: number;
  height: number;
  imageData: ImageData;
  /** Original pixel offset where it was lifted so dragging leaves bg once. */
  moved: boolean;
}

interface CurveState {
  phase: 1 | 2;
  start: Point;
  end: Point;
  c1: Point;
  c2: Point;
  width: number;
  color: string;
}

interface TextBoxState {
  x: number;
  y: number;
  value: string;
  color: string;
  bgColor: string;
  opaque: boolean;
  font: string;
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

interface ActiveToolInfo {
  id: ToolId;
  label: string;
  help: string;
}

const DEFAULT_WIDTH = 800;
const DEFAULT_HEIGHT = 520;
const MIN_CANVAS_SIZE = 32;
const MAX_CANVAS_SIZE = 2400;
const MAX_HISTORY = 35;
const ZOOM_LEVELS = [1, 2, 4, 6, 8] as const;

const CLASSIC_PALETTE: string[] = [
  // Row 1 (dark / saturated)
  "#000000",
  "#808080",
  "#800000",
  "#808000",
  "#008000",
  "#008080",
  "#000080",
  "#800080",
  "#808040",
  "#004040",
  "#0080ff",
  "#004080",
  "#4000ff",
  "#804000",
  // Row 2 (light / bright)
  "#ffffff",
  "#c0c0c0",
  "#ff0000",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0000ff",
  "#ff00ff",
  "#ffff80",
  "#00ff80",
  "#80ffff",
  "#8080ff",
  "#ff0080",
  "#ff8040",
];

const TOOLS: ActiveToolInfo[] = [
  { id: "free-select", label: "Free-Form Select", help: "Selects a free-form part of the picture to move, copy, or edit." },
  { id: "select", label: "Select", help: "Selects a rectangular part of the picture to move, copy, or edit." },
  { id: "eraser", label: "Eraser/Color Eraser", help: "Erases a portion of the picture, using the selected background color." },
  { id: "fill", label: "Fill With Color", help: "Fills an area with the current drawing color." },
  { id: "picker", label: "Pick Color", help: "Picks up a color from the picture for drawing." },
  { id: "magnifier", label: "Magnifier", help: "Changes the magnification. Left-click to zoom in, right-click to zoom out." },
  { id: "pencil", label: "Pencil", help: "Draws a free-form line one pixel wide." },
  { id: "brush", label: "Brush", help: "Draws using a brush with the selected shape and size." },
  { id: "airbrush", label: "Airbrush", help: "Draws using an airbrush of the selected size." },
  { id: "text", label: "Text", help: "Inserts text into the picture." },
  { id: "line", label: "Line", help: "Draws a straight line with the selected line width. Hold Shift to snap." },
  { id: "curve", label: "Curve", help: "Draws a curved line: drag endpoints, then click/drag to bend twice." },
  { id: "rect", label: "Rectangle", help: "Draws a rectangle with the selected fill style. Hold Shift for square." },
  { id: "polygon", label: "Polygon", help: "Draws a polygon. Click vertices; double-click or click start to close." },
  { id: "ellipse", label: "Ellipse", help: "Draws an ellipse with the selected fill style. Hold Shift for circle." },
  { id: "rounded-rect", label: "Rounded Rectangle", help: "Draws a rounded rectangle with the selected fill style." },
];

const BRUSH_PRESETS: Array<{ shape: BrushShape; size: number }> = [
  { shape: "circle", size: 7 },
  { shape: "circle", size: 5 },
  { shape: "circle", size: 2 },
  { shape: "square", size: 8 },
  { shape: "square", size: 5 },
  { shape: "square", size: 2 },
  { shape: "slash", size: 8 },
  { shape: "slash", size: 5 },
  { shape: "slash", size: 2 },
  { shape: "backslash", size: 8 },
  { shape: "backslash", size: 5 },
  { shape: "backslash", size: 2 },
];

const TEXT_FONTS = [
  "Arial",
  "Comic Sans MS",
  "Courier New",
  "Georgia",
  "Times New Roman",
  "Verdana",
];

const WIN_FONT =
  '"MS Sans Serif", "Microsoft Sans Serif", Tahoma, "Segoe UI", Arial, sans-serif';

/* -------------------------------------------------------------------------- */
/* Win98 3D Bevel Styles                                                      */
/* -------------------------------------------------------------------------- */

const bevelOut: React.CSSProperties = {
  backgroundColor: "#c0c0c0",
  boxShadow:
    "inset 1px 1px 0 #dfdfdf, inset -1px -1px 0 #404040, inset 2px 2px 0 #ffffff, inset -2px -2px 0 #808080",
};

const bevelBtn: React.CSSProperties = {
  backgroundColor: "#c0c0c0",
  boxShadow:
    "inset 1px 1px 0 #ffffff, inset -1px -1px 0 #404040, inset -2px -2px 0 #808080",
};

const bevelBtnPressed: React.CSSProperties = {
  backgroundColor: "#d8d8d8",
  backgroundImage:
    "linear-gradient(45deg, #ffffff 25%, transparent 25%), linear-gradient(-45deg, #ffffff 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ffffff 75%), linear-gradient(-45deg, transparent 75%, #ffffff 75%)",
  backgroundSize: "2px 2px",
  backgroundPosition: "0 0, 0 1px, 1px -1px, -1px 0px",
  boxShadow:
    "inset 1px 1px 0 #404040, inset -1px -1px 0 #ffffff, inset 2px 2px 0 #808080",
};

const bevelIn: React.CSSProperties = {
  boxShadow:
    "inset 1px 1px 0 #808080, inset -1px -1px 0 #ffffff, inset 2px 2px 0 #404040, inset -2px -2px 0 #dfdfdf",
};

const bevelStatus: React.CSSProperties = {
  boxShadow: "inset 1px 1px 0 #808080, inset -1px -1px 0 #ffffff",
};

/* -------------------------------------------------------------------------- */
/* Color & Pixel Math Helpers                                                 */
/* -------------------------------------------------------------------------- */

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padStart(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0"))
      .join("")
  );
}

function rgbToUint32(r: number, g: number, b: number, a = 255): number {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

function bresenhamLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  plot: (x: number, y: number) => void
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    plot(ix0, iy0);
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = err * 2;
    if (e2 > -dy) {
      err -= dy;
      ix0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

function snapAngle(start: Point, end: Point): Point {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (adx > ady * 2) return { x: end.x, y: start.y };
  if (ady > adx * 2) return { x: start.x, y: end.y };
  const d = Math.max(adx, ady);
  return {
    x: start.x + (dx >= 0 ? d : -d),
    y: start.y + (dy >= 0 ? d : -d),
  };
}

function snapSquare(start: Point, end: Point): Point {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const d = Math.max(Math.abs(dx), Math.abs(dy));
  return {
    x: start.x + (dx >= 0 ? d : -d),
    y: start.y + (dy >= 0 ? d : -d),
  };
}

function stampBrush(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shape: BrushShape,
  size: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const ix = Math.round(x);
  const iy = Math.round(y);
  const r = Math.floor(size / 2);

  if (shape === "square") {
    ctx.fillRect(ix - r, iy - r, size, size);
  } else if (shape === "circle") {
    if (size <= 2) {
      ctx.fillRect(ix, iy, size, size);
    } else {
      ctx.beginPath();
      ctx.arc(ix + 0.5, iy + 0.5, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape === "slash") {
    bresenhamLine(ix - r, iy + r, ix + r, iy - r, (px, py) => {
      ctx.fillRect(px, py, 1, 1);
      ctx.fillRect(px + 1, py, 1, 1);
    });
  } else {
    bresenhamLine(ix - r, iy - r, ix + r, iy + r, (px, py) => {
      ctx.fillRect(px, py, 1, 1);
      ctx.fillRect(px + 1, py, 1, 1);
    });
  }
}

function floodFillCanvas(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string
) {
  const { width, height } = ctx.canvas;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return;

  const imageData = ctx.getImageData(0, 0, width, height);
  const buf32 = new Uint32Array(imageData.data.buffer);
  const target = buf32[sy * width + sx];
  const [fr, fg, fb] = hexToRgb(fillHex);
  const replacement = rgbToUint32(fr, fg, fb, 255);
  if (target === replacement) return;

  // Scanline stack fill — fast & overflow-safe
  const stack: number[] = [sx, sy];
  while (stack.length > 0) {
    const y = stack.pop()!;
    let x = stack.pop()!;
    let row = y * width;

    while (x >= 0 && buf32[row + x] === target) x--;
    x++;

    let spanAbove = false;
    let spanBelow = false;

    while (x < width && buf32[row + x] === target) {
      buf32[row + x] = replacement;
      if (y > 0) {
        const upMatches = buf32[row - width + x] === target;
        if (!spanAbove && upMatches) {
          stack.push(x, y - 1);
          spanAbove = true;
        } else if (spanAbove && !upMatches) {
          spanAbove = false;
        }
      }
      if (y < height - 1) {
        const downMatches = buf32[row + width + x] === target;
        if (!spanBelow && downMatches) {
          stack.push(x, y + 1);
          spanBelow = true;
        } else if (spanBelow && !downMatches) {
          spanBelow = false;
        }
      }
      x++;
    }
  }
  ctx.putImageData(imageData, 0, 0);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  const rx = Math.min(radius, Math.abs(w) / 2);
  const ry = Math.min(radius, Math.abs(h) / 2);
  const r = Math.min(rx, ry);
  const x0 = w >= 0 ? x : x + w;
  const y0 = h >= 0 ? y : y + h;
  const aw = Math.abs(w);
  const ah = Math.abs(h);

  ctx.beginPath();
  ctx.moveTo(x0 + r, y0);
  ctx.lineTo(x0 + aw - r, y0);
  ctx.quadraticCurveTo(x0 + aw, y0, x0 + aw, y0 + r);
  ctx.lineTo(x0 + aw, y0 + ah - r);
  ctx.quadraticCurveTo(x0 + aw, y0 + ah, x0 + aw - r, y0 + ah);
  ctx.lineTo(x0 + r, y0 + ah);
  ctx.quadraticCurveTo(x0, y0 + ah, x0, y0 + ah - r);
  ctx.lineTo(x0, y0 + r);
  ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
  ctx.closePath();
}

function drawShapeOnContext(
  ctx: CanvasRenderingContext2D,
  tool: ToolId,
  start: Point,
  end: Point,
  fg: string,
  bg: string,
  lineWidth: number,
  fillMode: FillMode
) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = fg;
  ctx.fillStyle = fillMode === "fill" ? fg : bg;

  if (tool === "line") {
    bresenhamLine(start.x, start.y, end.x, end.y, (px, py) => {
      const off = Math.floor(lineWidth / 2);
      ctx.fillStyle = fg;
      ctx.fillRect(px - off, py - off, lineWidth, lineWidth);
    });
    ctx.restore();
    return;
  }

  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const w = Math.abs(end.x - start.x);
  const h = Math.abs(end.y - start.y);

  if (tool === "rect") {
    if (fillMode === "both" || fillMode === "fill") {
      ctx.fillRect(x, y, w, h);
    }
    if (fillMode === "outline" || fillMode === "both") {
      ctx.strokeRect(
        Math.round(x) + (lineWidth % 2 === 1 ? 0.5 : 0),
        Math.round(y) + (lineWidth % 2 === 1 ? 0.5 : 0),
        Math.round(w),
        Math.round(h)
      );
    }
  } else if (tool === "rounded-rect") {
    const rad = Math.max(4, Math.min(18, Math.min(w, h) * 0.2));
    drawRoundedRectPath(ctx, x, y, w, h, rad);
    if (fillMode === "both" || fillMode === "fill") ctx.fill();
    if (fillMode === "outline" || fillMode === "both") ctx.stroke();
  } else if (tool === "ellipse") {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, Math.max(0.5, w / 2), Math.max(0.5, h / 2), 0, 0, Math.PI * 2);
    if (fillMode === "both" || fillMode === "fill") ctx.fill();
    if (fillMode === "outline" || fillMode === "both") ctx.stroke();
  }

  ctx.restore();
}

function drawPolygonOnContext(
  ctx: CanvasRenderingContext2D,
  pts: Point[],
  fg: string,
  bg: string,
  lineWidth: number,
  fillMode: FillMode,
  close: boolean
) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = fg;
  ctx.fillStyle = fillMode === "fill" ? fg : bg;

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  if (close) {
    ctx.closePath();
    if (fillMode === "both" || fillMode === "fill") ctx.fill();
  }
  if (!close || fillMode === "outline" || fillMode === "both") {
    ctx.stroke();
  }
  ctx.restore();
}

function drawStarterDoodle(ctx: CanvasRenderingContext2D) {
  const { width, height } = ctx.canvas;
  // Classic sky gradient vibe (hand-drawn retro MS Paint landscape!)
  ctx.fillStyle = "#80ffff";
  ctx.fillRect(0, 0, width, height);

  // Sun
  ctx.fillStyle = "#ffff00";
  ctx.strokeStyle = "#ff8040";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(width * 0.8, height * 0.2, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rays
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.8 + Math.cos(a) * 52, height * 0.2 + Math.sin(a) * 52);
    ctx.lineTo(width * 0.8 + Math.cos(a) * 70, height * 0.2 + Math.sin(a) * 70);
    ctx.stroke();
  }

  // Fluffy clouds (stroke outer silhouettes cleanly first, then fill solid white inside)
  const cloud = (cx: number, cy: number, s: number) => {
    const puffs = [
      { x: cx, y: cy, r: 24 * s },
      { x: cx + 24 * s, y: cy - 10 * s, r: 28 * s },
      { x: cx + 52 * s, y: cy, r: 22 * s },
    ];
    ctx.strokeStyle = "#0080ff";
    ctx.lineWidth = 4;
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    for (const p of puffs) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(cx - 2, cy - 4 * s, 56 * s, 24 * s);
  };
  cloud(width * 0.16, height * 0.22, 1);
  cloud(width * 0.45, height * 0.16, 0.82);

  // Rolling hills
  ctx.fillStyle = "#008000";
  ctx.strokeStyle = "#004040";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.68);
  ctx.quadraticCurveTo(width * 0.28, height * 0.46, width * 0.58, height * 0.68);
  ctx.lineTo(width, height * 0.62);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#00ff00";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.78);
  ctx.quadraticCurveTo(width * 0.55, height * 0.54, width, height * 0.72);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Retro house
  const hx = Math.round(width * 0.28);
  const hy = Math.round(height * 0.5);
  ctx.fillStyle = "#ffff80";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;
  ctx.fillRect(hx, hy, 128, 92);
  ctx.strokeRect(hx, hy, 128, 92);

  // Roof
  ctx.fillStyle = "#800000";
  ctx.beginPath();
  ctx.moveTo(hx - 14, hy);
  ctx.lineTo(hx + 64, hy - 54);
  ctx.lineTo(hx + 142, hy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Door
  ctx.fillStyle = "#804000";
  ctx.fillRect(hx + 48, hy + 42, 32, 50);
  ctx.strokeRect(hx + 48, hy + 42, 32, 50);
  ctx.fillStyle = "#ffff00";
  ctx.beginPath();
  ctx.arc(hx + 72, hy + 68, 3, 0, Math.PI * 2);
  ctx.fill();

  // Windows
  const drawWin = (wx: number, wy: number) => {
    ctx.fillStyle = "#80ffff";
    ctx.fillRect(wx, wy, 26, 26);
    ctx.strokeRect(wx, wy, 26, 26);
    ctx.beginPath();
    ctx.moveTo(wx + 13, wy);
    ctx.lineTo(wx + 13, wy + 26);
    ctx.moveTo(wx, wy + 13);
    ctx.lineTo(wx + 26, wy + 13);
    ctx.stroke();
  };
  drawWin(hx + 12, hy + 18);
  drawWin(hx + 90, hy + 18);

  // Tree
  const tx = Math.round(width * 0.62);
  const ty = Math.round(height * 0.52);
  ctx.fillStyle = "#804000";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 2;
  ctx.fillRect(tx, ty + 32, 22, 74);
  ctx.strokeRect(tx, ty + 32, 22, 74);
  const leaves = [
    { x: tx + 11, y: ty + 14, r: 34 },
    { x: tx - 14, y: ty + 24, r: 24 },
    { x: tx + 36, y: ty + 24, r: 24 },
  ];
  ctx.strokeStyle = "#004040";
  ctx.lineWidth = 4;
  for (const lf of leaves) {
    ctx.beginPath();
    ctx.arc(lf.x, lf.y, lf.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#008000";
  for (const lf of leaves) {
    ctx.beginPath();
    ctx.arc(lf.x, lf.y, lf.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Little caption
  ctx.font = 'bold 18px "Comic Sans MS", Arial, sans-serif';
  ctx.fillStyle = "#000080";
  ctx.fillText("welcome to ms paint '98!", 28, height - 24);
}

function makeTransparentMaskData(
  imageData: ImageData,
  bgHex: string,
  opaque: boolean
): ImageData {
  if (opaque) return imageData;
  const copy = new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
  const [br, bg, bb] = hexToRgb(bgHex);
  const d = copy.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] === br && d[i + 1] === bg && d[i + 2] === bb) {
      d[i + 3] = 0;
    }
  }
  return copy;
}

/* -------------------------------------------------------------------------- */
/* Crisp Classic 16x16 Inline SVG Tool Icons                                  */
/* -------------------------------------------------------------------------- */

function ToolIcon({ id }: { id: ToolId }) {
  switch (id) {
    case "free-select":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <path
            d="M8 2L9.5 5.2L13 5.7L10.5 8.1L11.1 11.6L8 10L4.9 11.6L5.5 8.1L3 5.7L6.5 5.2L8 2Z"
            stroke="#000"
            strokeWidth="1"
            strokeDasharray="2 1"
          />
        </svg>
      );
    case "select":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <rect
            x="2.5"
            y="3"
            width="11"
            height="10"
            stroke="#000"
            strokeWidth="1"
            strokeDasharray="2 1.5"
          />
        </svg>
      );
    case "eraser":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <polygon points="2,10 8,4 14,7 8,13" fill="#ff8080" stroke="#000" strokeWidth="0.9" />
          <polygon points="2,10 8,13 8,14 2,11" fill="#808000" stroke="#000" strokeWidth="0.8" />
          <polygon points="8,13 14,7 14,8.5 8,14" fill="#c0c0c0" stroke="#000" strokeWidth="0.8" />
        </svg>
      );
    case "fill":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <polygon points="4,8 8,3 12,7 8,12" fill="#c0c0c0" stroke="#000" strokeWidth="1" />
          <path d="M5 4L9 2" stroke="#000" strokeWidth="1" fill="none" />
          <path d="M12 8C13.5 10 14 11.5 12.8 13C11.6 14 11 12.2 12 8Z" fill="#0080ff" stroke="#000" strokeWidth="0.6" />
        </svg>
      );
    case "picker":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <path d="M11 2L14 5L12 7L9 4L11 2Z" fill="#000" />
          <path d="M9.5 4.5L11.5 6.5L6 12L4 12.5L4.5 10.5L9.5 4.5Z" fill="#fff" stroke="#000" strokeWidth="0.9" />
          <line x1="3" y1="13" x2="4.5" y2="11.5" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
    case "magnifier":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <circle cx="6.5" cy="6.5" r="4" fill="#fff" stroke="#000" strokeWidth="1.2" />
          <line x1="9.5" y1="9.5" x2="13.5" y2="13.5" stroke="#000" strokeWidth="2" />
          <line x1="5" y1="5" x2="7" y2="5" stroke="#0080ff" strokeWidth="1" />
        </svg>
      );
    case "pencil":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <polygon points="11,2 14,5 6,13 2.5,13.5 3,10" fill="#ffff00" stroke="#000" strokeWidth="0.9" />
          <polygon points="11,2 14,5 12.5,6.5 9.5,3.5" fill="#ff8080" stroke="#000" strokeWidth="0.7" />
          <polygon points="2.5,13.5 4.5,12.5 3.5,11.5" fill="#000" />
        </svg>
      );
    case "brush":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <rect x="7" y="1.5" width="2" height="6" fill="#000" />
          <rect x="4" y="7" width="8" height="2" fill="#804000" stroke="#000" strokeWidth="0.6" />
          <path d="M4.5 9H11.5L12 13.5H4L4.5 9Z" fill="#ffff80" stroke="#000" strokeWidth="0.8" />
          <line x1="6.5" y1="9.5" x2="6.5" y2="13" stroke="#808000" strokeWidth="0.7" />
          <line x1="9.5" y1="9.5" x2="9.5" y2="13" stroke="#808000" strokeWidth="0.7" />
        </svg>
      );
    case "airbrush":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <rect x="7" y="6" width="6" height="8" rx="1" fill="#0080ff" stroke="#000" strokeWidth="0.9" />
          <rect x="8.5" y="4" width="3" height="2" fill="#c0c0c0" stroke="#000" strokeWidth="0.7" />
          <circle cx="4" cy="4" r="0.8" fill="#000" />
          <circle cx="6" cy="3" r="0.7" fill="#000" />
          <circle cx="3" cy="6.5" r="0.7" fill="#000" />
          <circle cx="5.5" cy="5.5" r="0.8" fill="#000" />
          <circle cx="2" cy="4.8" r="0.6" fill="#000" />
        </svg>
      );
    case "text":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <text x="3.5" y="13" fontFamily="Times New Roman, serif" fontSize="13" fontWeight="bold" fill="#000">
            A
          </text>
        </svg>
      );
    case "line":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4">
          <line x1="2.5" y1="13.5" x2="13.5" y2="2.5" stroke="#000" strokeWidth="1.5" />
        </svg>
      );
    case "curve":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <path d="M2.5 12C5 2 11 14 13.5 4" stroke="#000" strokeWidth="1.4" />
        </svg>
      );
    case "rect":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <rect x="2" y="4" width="12" height="8" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
    case "polygon":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <polygon points="3,4 12,3 14,9 9,13 5,10 2,12" stroke="#000" strokeWidth="1.1" />
        </svg>
      );
    case "ellipse":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <ellipse cx="8" cy="8" rx="6" ry="4" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
    case "rounded-rect":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none">
          <rect x="2" y="4" width="12" height="8" rx="2.5" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
  }
}

function TitlePaintIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0">
      <path
        d="M8 1.5C4.2 1.5 1.5 4.4 1.5 8C1.5 11.6 4.4 14 7.5 14C8.8 14 9.5 13.2 9.5 12.2C9.5 11.5 9.1 10.9 9.1 10.4C9.1 9.6 9.8 9.2 10.8 9.2H12.2C13.7 9.2 14.5 8.1 14.5 6.8C14.5 3.6 11.6 1.5 8 1.5Z"
        fill="#ffffc0"
        stroke="#000"
        strokeWidth="0.9"
      />
      <circle cx="5" cy="6.2" r="1.1" fill="#ff0000" />
      <circle cx="7.8" cy="4.2" r="1.1" fill="#0080ff" />
      <circle cx="11" cy="5.5" r="1.1" fill="#00aa00" />
      <circle cx="5.2" cy="9.8" r="1.1" fill="#ffcc00" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Component                                                             */
/* -------------------------------------------------------------------------- */

export function MsPaintView() {
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initializedRef = useRef(false);

  const [docName, setDocName] = useState("untitled");
  const [isDirty, setIsDirty] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [desktopTheme, setDesktopTheme] = useState<DesktopTheme>("teal");

  const [canvasSize, setCanvasSize] = useState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  const [zoom, setZoom] = useState<number>(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showToolBox, setShowToolBox] = useState(true);
  const [showColorBox, setShowColorBox] = useState(true);
  const [showStatusBar, setShowStatusBar] = useState(true);

  const [tool, setTool] = useState<ToolId>("pencil");
  const prevToolRef = useRef<ToolId>("pencil");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [palette, setPalette] = useState<string[]>(() => [...CLASSIC_PALETTE]);
  const [editingColorIdx, setEditingColorIdx] = useState<number>(0);

  // Tool options
  const [eraserSize, setEraserSize] = useState(8);
  const [brushPresetIdx, setBrushPresetIdx] = useState(1);
  const [airbrushRadius, setAirbrushRadius] = useState(12);
  const [lineWidth, setLineWidth] = useState(1);
  const [fillMode, setFillMode] = useState<FillMode>("outline");
  const [drawOpaque, setDrawOpaque] = useState(true);

  // Menus & Dialogs
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const [activeDialog, setActiveDialog] = useState<DialogId>(null);
  const [attrWidth, setAttrWidth] = useState(String(DEFAULT_WIDTH));
  const [attrHeight, setAttrHeight] = useState(String(DEFAULT_HEIGHT));
  const [customHex, setCustomHex] = useState("#000000");

  // Status & Text & Selection
  const [cursorPos, setCursorPos] = useState<Point | null>(null);
  const [dragDims, setDragDims] = useState<{ w: number; h: number } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [textBox, setTextBox] = useState<TextBoxState | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);

  // Mutable interaction refs (no re-render per mousemove stroke)
  const historyRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const clipboardImageRef = useRef<ImageData | null>(null);

  const isDrawingRef = useRef(false);
  const drawButtonRef = useRef<0 | 2>(0);
  const startPtRef = useRef<Point>({ x: 0, y: 0 });
  const lastPtRef = useRef<Point>({ x: 0, y: 0 });
  const freePathRef = useRef<Point[]>([]);
  const polygonPtsRef = useRef<Point[]>([]);
  const curveRef = useRef<CurveState | null>(null);
  const airbrushTimerRef = useRef<number | null>(null);
  const airbrushPosRef = useRef<Point>({ x: 0, y: 0 });
  const airbrushColorRef = useRef("#000000");
  const floatingRef = useRef<FloatingSelection | null>(null);
  const draggingSelectionRef = useRef<{ offsetX: number; offsetY: number } | null>(null);
  const resizingRef = useRef<{ edge: ResizeEdge; w: number; h: number; startClientX: number; startClientY: number } | null>(null);
  const [resizePreview, setResizePreview] = useState<{ w: number; h: number } | null>(null);
  const antsPhaseRef = useRef(0);
  const noticeTimerRef = useRef<number | null>(null);
  const menuBarRef = useRef<HTMLDivElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);

  const showNotice = useCallback((msg: string) => {
    setStatusNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setStatusNotice(null), 2600);
  }, []);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  }, []);

  const pushSnapshot = useCallback(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    try {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current.push(snap);
      if (historyRef.current.length > MAX_HISTORY) {
        historyRef.current.shift();
      }
      redoRef.current = [];
      syncHistoryFlags();
    } catch {
      // Ignore rare security/memory error
    }
  }, [syncHistoryFlags]);

  const clearOverlay = useCallback(() => {
    const ov = overlayCanvasRef.current;
    if (!ov) return;
    const ctx = ov.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, ov.width, ov.height);
  }, []);

  const renderFloatingSelection = useCallback(() => {
    const ov = overlayCanvasRef.current;
    const main = mainCanvasRef.current;
    if (!ov || !main) return;
    const octx = ov.getContext("2d");
    if (!octx) return;
    octx.clearRect(0, 0, ov.width, ov.height);

    const sel = floatingRef.current;
    if (!sel) return;

    // Draw image data to a temp canvas so transparency works cleanly
    const tmp = document.createElement("canvas");
    tmp.width = sel.width;
    tmp.height = sel.height;
    const tctx = tmp.getContext("2d");
    if (!tctx) return;
    const rendered = makeTransparentMaskData(sel.imageData, bgColor, drawOpaque);
    tctx.putImageData(rendered, 0, 0);
    octx.drawImage(tmp, sel.x, sel.y);

    // Classic marching ants border
    octx.save();
    octx.lineWidth = 1;
    octx.strokeStyle = "#ffffff";
    octx.strokeRect(sel.x + 0.5, sel.y + 0.5, sel.width - 1, sel.height - 1);
    octx.strokeStyle = "#000000";
    octx.setLineDash([4, 4]);
    octx.lineDashOffset = -antsPhaseRef.current;
    octx.strokeRect(sel.x + 0.5, sel.y + 0.5, sel.width - 1, sel.height - 1);
    octx.restore();
  }, [bgColor, drawOpaque]);

  const commitFloatingSelection = useCallback(() => {
    const sel = floatingRef.current;
    const main = mainCanvasRef.current;
    if (!sel || !main) return;
    const ctx = main.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const tmp = document.createElement("canvas");
    tmp.width = sel.width;
    tmp.height = sel.height;
    const tctx = tmp.getContext("2d");
    if (tctx) {
      tctx.putImageData(
        makeTransparentMaskData(sel.imageData, bgColor, drawOpaque),
        0,
        0
      );
      ctx.drawImage(tmp, sel.x, sel.y);
    }
    floatingRef.current = null;
    setHasSelection(false);
    setDragDims(null);
    clearOverlay();
    pushSnapshot();
    setIsDirty(true);
  }, [bgColor, clearOverlay, drawOpaque, pushSnapshot]);

  const commitTextBox = useCallback(() => {
    if (!textBox) return;
    const main = mainCanvasRef.current;
    if (main && textBox.value.trim().length > 0) {
      const ctx = main.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        const lines = textBox.value.split("\n");
        const lineH = Math.round(textBox.size * 1.25);
        const fontStr = `${textBox.italic ? "italic " : ""}${textBox.bold ? "bold " : ""}${textBox.size}px "${textBox.font}", sans-serif`;
        ctx.save();
        ctx.font = fontStr;
        ctx.textBaseline = "top";
        const maxW = lines.reduce(
          (m, l) => Math.max(m, Math.ceil(ctx.measureText(l).width)),
          10
        );
        if (textBox.opaque) {
          ctx.fillStyle = textBox.bgColor;
          ctx.fillRect(textBox.x, textBox.y, maxW + 6, lines.length * lineH + 4);
        }
        ctx.fillStyle = textBox.color;
        lines.forEach((line, idx) => {
          const ly = textBox.y + 2 + idx * lineH;
          ctx.fillText(line, textBox.x + 2, ly);
          if (textBox.underline && line.length > 0) {
            const lw = ctx.measureText(line).width;
            ctx.fillRect(textBox.x + 2, ly + textBox.size + 1, lw, Math.max(1, Math.floor(textBox.size / 14)));
          }
        });
        ctx.restore();
        pushSnapshot();
        setIsDirty(true);
      }
    }
    setTextBox(null);
  }, [pushSnapshot, textBox]);

  const commitPolygon = useCallback(() => {
    const pts = polygonPtsRef.current;
    if (pts.length >= 2) {
      const main = mainCanvasRef.current;
      const ctx = main?.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        drawPolygonOnContext(
          ctx,
          pts,
          drawButtonRef.current === 2 ? bgColor : fgColor,
          drawButtonRef.current === 2 ? fgColor : bgColor,
          lineWidth,
          fillMode,
          true
        );
        pushSnapshot();
        setIsDirty(true);
      }
    }
    polygonPtsRef.current = [];
    clearOverlay();
  }, [bgColor, clearOverlay, fgColor, fillMode, lineWidth, pushSnapshot]);

  const stopAirbrush = useCallback(() => {
    if (airbrushTimerRef.current !== null) {
      window.clearInterval(airbrushTimerRef.current);
      airbrushTimerRef.current = null;
    }
  }, []);

  const sprayOnce = useCallback(() => {
    const main = mainCanvasRef.current;
    const ctx = main?.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const { x, y } = airbrushPosRef.current;
    ctx.fillStyle = airbrushColorRef.current;
    const density = Math.max(10, Math.round(airbrushRadius * 1.4));
    for (let i = 0; i < density; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * airbrushRadius;
      ctx.fillRect(Math.round(x + Math.cos(ang) * rad), Math.round(y + Math.sin(ang) * rad), 1, 1);
    }
  }, [airbrushRadius]);

  /* Initial canvas paint */
  useEffect(() => {
    if (initializedRef.current) return;
    const main = mainCanvasRef.current;
    if (!main) return;
    const ctx = main.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, main.width, main.height);
    pushSnapshot();
    initializedRef.current = true;
  }, [pushSnapshot]);

  /* Marching ants loop for active selection */
  useEffect(() => {
    if (!hasSelection) return;
    const id = window.setInterval(() => {
      antsPhaseRef.current = (antsPhaseRef.current + 1) % 8;
      renderFloatingSelection();
    }, 120);
    return () => window.clearInterval(id);
  }, [hasSelection, renderFloatingSelection]);

  /* Close dropdown menus on outside click */
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [openMenu]);

  /* Focus text area when created */
  useEffect(() => {
    if (textBox && textAreaRef.current) {
      textAreaRef.current.focus();
    }
  }, [textBox?.x, textBox?.y]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Re-render floating selection if opaque mode or bg changes */
  useEffect(() => {
    if (floatingRef.current) renderFloatingSelection();
  }, [bgColor, drawOpaque, renderFloatingSelection]);

  /* Cleanup timers */
  useEffect(() => {
    return () => {
      stopAirbrush();
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, [stopAirbrush]);

  /* ------------------------------------------------------------------------ */
  /* Canvas Operations (Undo/Redo, Resize, Transform, File IO)                */
  /* ------------------------------------------------------------------------ */

  const applyImageData = useCallback(
    (img: ImageData) => {
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      if (!main || !ov) return;
      if (main.width !== img.width || main.height !== img.height) {
        main.width = img.width;
        main.height = img.height;
        ov.width = img.width;
        ov.height = img.height;
        setCanvasSize({ width: img.width, height: img.height });
      }
      const ctx = main.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.putImageData(img, 0, 0);
      clearOverlay();
      floatingRef.current = null;
      setHasSelection(false);
    },
    [clearOverlay]
  );

  const handleUndo = useCallback(() => {
    if (curveRef.current) {
      curveRef.current = null;
      clearOverlay();
      return;
    }
    if (polygonPtsRef.current.length > 0) {
      polygonPtsRef.current = [];
      clearOverlay();
      return;
    }
    if (floatingRef.current) {
      commitFloatingSelection();
    }
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop()!;
    redoRef.current.push(current);
    const prev = historyRef.current[historyRef.current.length - 1];
    applyImageData(prev);
    syncHistoryFlags();
  }, [applyImageData, clearOverlay, commitFloatingSelection, syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    if (redoRef.current.length === 0) return;
    const next = redoRef.current.pop()!;
    historyRef.current.push(next);
    applyImageData(next);
    syncHistoryFlags();
  }, [applyImageData, syncHistoryFlags]);

  const resizeCanvas = useCallback(
    (newW: number, newH: number) => {
      const w = Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, Math.round(newW)));
      const h = Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, Math.round(newH)));
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      if (!main || !ov) return;
      if (floatingRef.current) commitFloatingSelection();

      const oldCtx = main.getContext("2d", { willReadFrequently: true });
      if (!oldCtx) return;
      const saved = oldCtx.getImageData(0, 0, main.width, main.height);

      main.width = w;
      main.height = h;
      ov.width = w;
      ov.height = h;

      const ctx = main.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.putImageData(saved, 0, 0);

      setCanvasSize({ width: w, height: h });
      pushSnapshot();
      setIsDirty(true);
      showNotice(`Canvas resized to ${w}×${h}`);
    },
    [bgColor, commitFloatingSelection, pushSnapshot, showNotice]
  );

  const handleNew = useCallback(() => {
    setOpenMenu(null);
    if (textBox) setTextBox(null);
    floatingRef.current = null;
    polygonPtsRef.current = [];
    curveRef.current = null;
    setHasSelection(false);
    clearOverlay();
    const main = mainCanvasRef.current;
    const ctx = main?.getContext("2d", { willReadFrequently: true });
    if (!main || !ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, main.width, main.height);
    setDocName("untitled");
    setIsDirty(false);
    pushSnapshot();
    showNotice("New blank canvas");
  }, [clearOverlay, pushSnapshot, showNotice, textBox]);

  const handleLoadStarter = useCallback(() => {
    setOpenMenu(null);
    if (textBox) setTextBox(null);
    floatingRef.current = null;
    polygonPtsRef.current = [];
    curveRef.current = null;
    setHasSelection(false);
    clearOverlay();
    const main = mainCanvasRef.current;
    const ctx = main?.getContext("2d", { willReadFrequently: true });
    if (!main || !ctx) return;
    drawStarterDoodle(ctx);
    setDocName("sunny_hill");
    setIsDirty(true);
    pushSnapshot();
    showNotice("Loaded starter sketch!");
  }, [clearOverlay, pushSnapshot, showNotice, textBox]);

  const handleClearImage = useCallback(() => {
    setOpenMenu(null);
    if (floatingRef.current) {
      floatingRef.current = null;
      setHasSelection(false);
      clearOverlay();
    }
    const main = mainCanvasRef.current;
    const ctx = main?.getContext("2d", { willReadFrequently: true });
    if (!main || !ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, main.width, main.height);
    pushSnapshot();
    setIsDirty(true);
  }, [bgColor, clearOverlay, pushSnapshot]);

  const handleSave = useCallback(
    (format: "png" | "jpeg") => {
      setOpenMenu(null);
      if (floatingRef.current) commitFloatingSelection();
      if (textBox) commitTextBox();
      const main = mainCanvasRef.current;
      if (!main) return;
      const mime = format === "jpeg" ? "image/jpeg" : "image/png";
      const dataUrl = main.toDataURL(mime, 0.94);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${docName}.${format === "jpeg" ? "jpg" : "png"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setIsDirty(false);
      showNotice(`Saved ${docName}.${format === "jpeg" ? "jpg" : "png"}`);
    },
    [commitFloatingSelection, commitTextBox, docName, showNotice, textBox]
  );

  const handleCopyToClipboard = useCallback(async () => {
    setOpenMenu(null);
    const main = mainCanvasRef.current;
    if (!main) return;
    if (floatingRef.current) {
      clipboardImageRef.current = floatingRef.current.imageData;
    } else {
      const ctx = main.getContext("2d", { willReadFrequently: true });
      if (ctx) clipboardImageRef.current = ctx.getImageData(0, 0, main.width, main.height);
    }
    try {
      const src = document.createElement("canvas");
      const img = clipboardImageRef.current!;
      src.width = img.width;
      src.height = img.height;
      src.getContext("2d")?.putImageData(img, 0, 0);
      await new Promise<void>((resolve, reject) => {
        src.toBlob(async (blob) => {
          if (!blob) return reject(new Error("no blob"));
          try {
            await navigator.clipboard.write([
              new ClipboardItem({ "image/png": blob }),
            ]);
            resolve();
          } catch (err) {
            reject(err);
          }
        }, "image/png");
      });
      showNotice("Copied to clipboard");
    } catch {
      showNotice("Copied to internal Paint clipboard");
    }
  }, [showNotice]);

  const handleCut = useCallback(async () => {
    await handleCopyToClipboard();
    if (floatingRef.current) {
      floatingRef.current = null;
      setHasSelection(false);
      setDragDims(null);
      clearOverlay();
      pushSnapshot();
      setIsDirty(true);
    } else {
      handleClearImage();
    }
  }, [clearOverlay, handleClearImage, handleCopyToClipboard, pushSnapshot]);

  const handlePasteInternal = useCallback(() => {
    setOpenMenu(null);
    if (!clipboardImageRef.current) {
      showNotice("Clipboard is empty");
      return;
    }
    if (floatingRef.current) commitFloatingSelection();
    const img = clipboardImageRef.current;
    floatingRef.current = {
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
      imageData: new ImageData(new Uint8ClampedArray(img.data), img.width, img.height),
      moved: true,
    };
    setTool("select");
    setHasSelection(true);
    setDragDims({ w: img.width, h: img.height });
    renderFloatingSelection();
    showNotice("Pasted selection — drag to move");
  }, [commitFloatingSelection, renderFloatingSelection, showNotice]);

  const handleSelectAll = useCallback(() => {
    setOpenMenu(null);
    const main = mainCanvasRef.current;
    const ctx = main?.getContext("2d", { willReadFrequently: true });
    if (!main || !ctx) return;
    if (floatingRef.current) commitFloatingSelection();
    const data = ctx.getImageData(0, 0, main.width, main.height);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, main.width, main.height);
    floatingRef.current = {
      x: 0,
      y: 0,
      width: main.width,
      height: main.height,
      imageData: data,
      moved: true,
    };
    setTool("select");
    setHasSelection(true);
    setDragDims({ w: main.width, h: main.height });
    renderFloatingSelection();
  }, [bgColor, commitFloatingSelection, renderFloatingSelection]);

  const handleOpenFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const main = mainCanvasRef.current;
        const ov = overlayCanvasRef.current;
        if (main && ov) {
          const w = Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, img.width));
          const h = Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, img.height));
          main.width = w;
          main.height = h;
          ov.width = w;
          ov.height = h;
          const ctx = main.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            setCanvasSize({ width: w, height: h });
            setDocName(file.name.replace(/\.[^.]+$/, "") || "image");
            setIsDirty(true);
            pushSnapshot();
            showNotice(`Opened ${file.name}`);
          }
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    },
    [pushSnapshot, showNotice]
  );

  const transformImage = useCallback(
    (mode: "flip-h" | "flip-v" | "rot-cw" | "rot-ccw" | "invert" | "grayscale") => {
      setOpenMenu(null);
      if (floatingRef.current) commitFloatingSelection();
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      if (!main || !ov) return;
      const ctx = main.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      if (mode === "invert" || mode === "grayscale") {
        const data = ctx.getImageData(0, 0, main.width, main.height);
        const d = data.data;
        for (let i = 0; i < d.length; i += 4) {
          if (mode === "invert") {
            d[i] = 255 - d[i];
            d[i + 1] = 255 - d[i + 1];
            d[i + 2] = 255 - d[i + 2];
          } else {
            const g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
            d[i] = g;
            d[i + 1] = g;
            d[i + 2] = g;
          }
        }
        ctx.putImageData(data, 0, 0);
      } else {
        const tmp = document.createElement("canvas");
        tmp.width = main.width;
        tmp.height = main.height;
        tmp.getContext("2d")?.drawImage(main, 0, 0);

        if (mode === "flip-h" || mode === "flip-v") {
          ctx.save();
          ctx.clearRect(0, 0, main.width, main.height);
          ctx.translate(mode === "flip-h" ? main.width : 0, mode === "flip-v" ? main.height : 0);
          ctx.scale(mode === "flip-h" ? -1 : 1, mode === "flip-v" ? -1 : 1);
          ctx.drawImage(tmp, 0, 0);
          ctx.restore();
        } else {
          const nw = main.height;
          const nh = main.width;
          main.width = nw;
          main.height = nh;
          ov.width = nw;
          ov.height = nh;
          const nctx = main.getContext("2d", { willReadFrequently: true });
          if (nctx) {
            nctx.save();
            if (mode === "rot-cw") {
              nctx.translate(nw, 0);
              nctx.rotate(Math.PI / 2);
            } else {
              nctx.translate(0, nh);
              nctx.rotate(-Math.PI / 2);
            }
            nctx.drawImage(tmp, 0, 0);
            nctx.restore();
            setCanvasSize({ width: nw, height: nh });
          }
        }
      }
      pushSnapshot();
      setIsDirty(true);
    },
    [commitFloatingSelection, pushSnapshot]
  );

  /* Global paste from OS clipboard */
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (textBox || activeDialog) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (!blob) continue;
          e.preventDefault();
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            const tmp = document.createElement("canvas");
            tmp.width = img.width;
            tmp.height = img.height;
            const tctx = tmp.getContext("2d", { willReadFrequently: true });
            if (tctx) {
              tctx.drawImage(img, 0, 0);
              const data = tctx.getImageData(0, 0, img.width, img.height);
              clipboardImageRef.current = data;
              if (floatingRef.current) commitFloatingSelection();
              floatingRef.current = {
                x: 0,
                y: 0,
                width: img.width,
                height: img.height,
                imageData: data,
                moved: true,
              };
              setTool("select");
              setHasSelection(true);
              setDragDims({ w: img.width, h: img.height });
              renderFloatingSelection();
              showNotice("Pasted image — drag to position");
            }
            URL.revokeObjectURL(url);
          };
          img.src = url;
          break;
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [activeDialog, commitFloatingSelection, renderFloatingSelection, showNotice, textBox]);

  /* Global Keyboard Shortcuts */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeDialog) {
        if (e.key === "Escape") setActiveDialog(null);
        return;
      }
      if (textBox) {
        if (e.key === "Escape") {
          setTextBox(null);
        } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          commitTextBox();
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (mod && k === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((mod && k === "y") || (mod && k === "z" && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      } else if (mod && k === "s") {
        e.preventDefault();
        handleSave("png");
      } else if (mod && k === "a") {
        e.preventDefault();
        handleSelectAll();
      } else if (mod && k === "c") {
        e.preventDefault();
        void handleCopyToClipboard();
      } else if (mod && k === "x") {
        e.preventDefault();
        void handleCut();
      } else if (mod && k === "v" && clipboardImageRef.current) {
        // Let OS paste fire for images; fallback handled manually via menu
      } else if (k === "delete" || k === "backspace") {
        if (floatingRef.current) {
          e.preventDefault();
          floatingRef.current = null;
          setHasSelection(false);
          setDragDims(null);
          clearOverlay();
          pushSnapshot();
          setIsDirty(true);
        }
      } else if (k === "escape") {
        if (openMenu) setOpenMenu(null);
        else if (curveRef.current) {
          curveRef.current = null;
          clearOverlay();
        } else if (polygonPtsRef.current.length > 0) {
          polygonPtsRef.current = [];
          clearOverlay();
        } else if (floatingRef.current) {
          commitFloatingSelection();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeDialog,
    clearOverlay,
    commitFloatingSelection,
    commitTextBox,
    handleCopyToClipboard,
    handleCut,
    handleRedo,
    handleSave,
    handleSelectAll,
    handleUndo,
    openMenu,
    pushSnapshot,
    textBox,
  ]);

  /* ------------------------------------------------------------------------ */
  /* Tool Switching                                                           */
  /* ------------------------------------------------------------------------ */

  const selectTool = useCallback(
    (next: ToolId) => {
      if (floatingRef.current && next !== "select" && next !== "free-select") {
        commitFloatingSelection();
      }
      if (textBox && next !== "text") {
        commitTextBox();
      }
      if (polygonPtsRef.current.length > 0 && next !== "polygon") {
        commitPolygon();
      }
      if (curveRef.current && next !== "curve") {
        curveRef.current = null;
        clearOverlay();
      }
      if (tool !== "picker" && tool !== "magnifier") {
        prevToolRef.current = tool;
      }
      setTool(next);
      setOpenMenu(null);
    },
    [clearOverlay, commitFloatingSelection, commitPolygon, commitTextBox, textBox, tool]
  );

  /* ------------------------------------------------------------------------ */
  /* Pointer Coordinates & Canvas Interaction                                 */
  /* ------------------------------------------------------------------------ */

  const getCanvasPoint = useCallback((e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * e.currentTarget.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * e.currentTarget.height);
    return {
      x: Math.max(0, Math.min(e.currentTarget.width - 1, x)),
      y: Math.max(0, Math.min(e.currentTarget.height - 1, y)),
    };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      setOpenMenu(null);
      if (e.button === 1) return;
      const isRight = e.button === 2;
      drawButtonRef.current = isRight ? 2 : 0;
      const pt = getCanvasPoint(e);
      const activeColor = isRight ? bgColor : fgColor;
      const altColor = isRight ? fgColor : bgColor;
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      const ctx = main?.getContext("2d", { willReadFrequently: true });
      const octx = ov?.getContext("2d");
      if (!main || !ov || !ctx || !octx) return;

      e.currentTarget.setPointerCapture(e.pointerId);

      // Commit open text box when clicking elsewhere
      if (textBox) {
        commitTextBox();
        if (tool !== "text") return;
      }

      // Magnifier
      if (tool === "magnifier") {
        setZoom((z) => {
          const idx = ZOOM_LEVELS.indexOf(z as (typeof ZOOM_LEVELS)[number]);
          if (isRight) return ZOOM_LEVELS[Math.max(0, idx - 1)];
          return ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, idx + 1)];
        });
        return;
      }

      // Eyedropper
      if (tool === "picker") {
        const px = ctx.getImageData(pt.x, pt.y, 1, 1).data;
        const sampled = rgbToHex(px[0], px[1], px[2]);
        if (isRight) setBgColor(sampled);
        else setFgColor(sampled);
        setTool(prevToolRef.current);
        showNotice(`Picked ${sampled}`);
        return;
      }

      // Fill bucket
      if (tool === "fill") {
        floodFillCanvas(ctx, pt.x, pt.y, activeColor);
        pushSnapshot();
        setIsDirty(true);
        return;
      }

      // Text placement
      if (tool === "text") {
        setTextBox({
          x: pt.x,
          y: pt.y,
          value: "",
          color: fgColor,
          bgColor,
          opaque: false,
          font: "Arial",
          size: 18,
          bold: false,
          italic: false,
          underline: false,
        });
        return;
      }

      // Polygon vertex tool
      if (tool === "polygon") {
        const pts = polygonPtsRef.current;
        if (pts.length >= 2) {
          const first = pts[0];
          if (Math.hypot(pt.x - first.x, pt.y - first.y) <= 6) {
            commitPolygon();
            return;
          }
        }
        pts.push(pt);
        isDrawingRef.current = true;
        startPtRef.current = pt;
        lastPtRef.current = pt;
        octx.clearRect(0, 0, ov.width, ov.height);
        drawPolygonOnContext(octx, pts, activeColor, altColor, lineWidth, fillMode, false);
        return;
      }

      // Curve 3-step tool
      if (tool === "curve" && curveRef.current) {
        const c = curveRef.current;
        if (c.phase === 1) c.c1 = pt;
        else c.c2 = pt;
        isDrawingRef.current = true;
        octx.clearRect(0, 0, ov.width, ov.height);
        octx.save();
        octx.strokeStyle = c.color;
        octx.lineWidth = c.width;
        octx.lineCap = "round";
        octx.beginPath();
        octx.moveTo(c.start.x, c.start.y);
        octx.bezierCurveTo(c.c1.x, c.c1.y, c.c2.x, c.c2.y, c.end.x, c.end.y);
        octx.stroke();
        octx.restore();
        return;
      }

      // Selection tools: drag existing floating selection or start a new one
      if (tool === "select" || tool === "free-select") {
        const sel = floatingRef.current;
        if (
          sel &&
          pt.x >= sel.x &&
          pt.x <= sel.x + sel.width &&
          pt.y >= sel.y &&
          pt.y <= sel.y + sel.height
        ) {
          draggingSelectionRef.current = {
            offsetX: pt.x - sel.x,
            offsetY: pt.y - sel.y,
          };
          isDrawingRef.current = true;
          return;
        }
        if (sel) commitFloatingSelection();
        isDrawingRef.current = true;
        startPtRef.current = pt;
        lastPtRef.current = pt;
        freePathRef.current = [pt];
        setDragDims({ w: 1, h: 1 });
        return;
      }

      isDrawingRef.current = true;
      startPtRef.current = pt;
      lastPtRef.current = pt;

      if (tool === "pencil") {
        ctx.fillStyle = activeColor;
        ctx.fillRect(pt.x, pt.y, 1, 1);
      } else if (tool === "brush") {
        const preset = BRUSH_PRESETS[brushPresetIdx] ?? BRUSH_PRESETS[1];
        stampBrush(ctx, pt.x, pt.y, preset.shape, preset.size, activeColor);
      } else if (tool === "eraser") {
        const half = Math.floor(eraserSize / 2);
        ctx.fillStyle = isRight ? fgColor : bgColor;
        ctx.fillRect(pt.x - half, pt.y - half, eraserSize, eraserSize);
      } else if (tool === "airbrush") {
        airbrushPosRef.current = pt;
        airbrushColorRef.current = activeColor;
        sprayOnce();
        stopAirbrush();
        airbrushTimerRef.current = window.setInterval(sprayOnce, 35);
      }
    },
    [
      bgColor,
      brushPresetIdx,
      commitFloatingSelection,
      commitPolygon,
      commitTextBox,
      eraserSize,
      fgColor,
      fillMode,
      getCanvasPoint,
      lineWidth,
      pushSnapshot,
      showNotice,
      sprayOnce,
      stopAirbrush,
      textBox,
      tool,
    ]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const pt = getCanvasPoint(e);
      setCursorPos(pt);

      if (!isDrawingRef.current) return;

      const isRight = drawButtonRef.current === 2;
      const activeColor = isRight ? bgColor : fgColor;
      const altColor = isRight ? fgColor : bgColor;
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      const ctx = main?.getContext("2d", { willReadFrequently: true });
      const octx = ov?.getContext("2d");
      if (!main || !ov || !ctx || !octx) return;

      // Dragging selection
      if (draggingSelectionRef.current && floatingRef.current) {
        const sel = floatingRef.current;
        sel.x = pt.x - draggingSelectionRef.current.offsetX;
        sel.y = pt.y - draggingSelectionRef.current.offsetY;
        sel.moved = true;
        renderFloatingSelection();
        return;
      }

      if (tool === "pencil") {
        ctx.fillStyle = activeColor;
        bresenhamLine(lastPtRef.current.x, lastPtRef.current.y, pt.x, pt.y, (px, py) => {
          ctx.fillRect(px, py, 1, 1);
        });
        lastPtRef.current = pt;
      } else if (tool === "brush") {
        const preset = BRUSH_PRESETS[brushPresetIdx] ?? BRUSH_PRESETS[1];
        bresenhamLine(lastPtRef.current.x, lastPtRef.current.y, pt.x, pt.y, (px, py) => {
          stampBrush(ctx, px, py, preset.shape, preset.size, activeColor);
        });
        lastPtRef.current = pt;
      } else if (tool === "eraser") {
        const half = Math.floor(eraserSize / 2);
        ctx.fillStyle = isRight ? fgColor : bgColor;
        bresenhamLine(lastPtRef.current.x, lastPtRef.current.y, pt.x, pt.y, (px, py) => {
          ctx.fillRect(px - half, py - half, eraserSize, eraserSize);
        });
        lastPtRef.current = pt;
      } else if (tool === "airbrush") {
        airbrushPosRef.current = pt;
      } else if (tool === "select") {
        const x = Math.min(startPtRef.current.x, pt.x);
        const y = Math.min(startPtRef.current.y, pt.y);
        const w = Math.abs(pt.x - startPtRef.current.x);
        const h = Math.abs(pt.y - startPtRef.current.y);
        setDragDims({ w: Math.max(1, w), h: Math.max(1, h) });
        octx.clearRect(0, 0, ov.width, ov.height);
        octx.save();
        octx.strokeStyle = "#ffffff";
        octx.strokeRect(x + 0.5, y + 0.5, w, h);
        octx.strokeStyle = "#000000";
        octx.setLineDash([4, 4]);
        octx.strokeRect(x + 0.5, y + 0.5, w, h);
        octx.restore();
      } else if (tool === "free-select") {
        freePathRef.current.push(pt);
        octx.clearRect(0, 0, ov.width, ov.height);
        octx.save();
        octx.strokeStyle = "#000000";
        octx.setLineDash([3, 3]);
        octx.beginPath();
        octx.moveTo(freePathRef.current[0].x, freePathRef.current[0].y);
        for (let i = 1; i < freePathRef.current.length; i++) {
          octx.lineTo(freePathRef.current[i].x, freePathRef.current[i].y);
        }
        octx.stroke();
        octx.restore();
      } else if (tool === "curve" && curveRef.current) {
        const c = curveRef.current;
        if (c.phase === 1) c.c1 = pt;
        else c.c2 = pt;
        octx.clearRect(0, 0, ov.width, ov.height);
        octx.save();
        octx.strokeStyle = c.color;
        octx.lineWidth = c.width;
        octx.lineCap = "round";
        octx.beginPath();
        octx.moveTo(c.start.x, c.start.y);
        octx.bezierCurveTo(c.c1.x, c.c1.y, c.c2.x, c.c2.y, c.end.x, c.end.y);
        octx.stroke();
        octx.restore();
      } else if (tool === "polygon") {
        octx.clearRect(0, 0, ov.width, ov.height);
        drawPolygonOnContext(
          octx,
          [...polygonPtsRef.current, pt],
          activeColor,
          altColor,
          lineWidth,
          fillMode,
          false
        );
      } else if (
        tool === "line" ||
        tool === "curve" ||
        tool === "rect" ||
        tool === "ellipse" ||
        tool === "rounded-rect"
      ) {
        const snapped =
          e.shiftKey
            ? tool === "line" || tool === "curve"
              ? snapAngle(startPtRef.current, pt)
              : snapSquare(startPtRef.current, pt)
            : pt;
        const w = Math.abs(snapped.x - startPtRef.current.x);
        const h = Math.abs(snapped.y - startPtRef.current.y);
        setDragDims({ w, h });
        octx.clearRect(0, 0, ov.width, ov.height);
        drawShapeOnContext(
          octx,
          tool === "curve" ? "line" : tool,
          startPtRef.current,
          snapped,
          activeColor,
          altColor,
          lineWidth,
          fillMode
        );
      }
      lastPtRef.current = pt;
    },
    [
      bgColor,
      brushPresetIdx,
      eraserSize,
      fgColor,
      fillMode,
      getCanvasPoint,
      lineWidth,
      renderFloatingSelection,
      tool,
    ]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      isDrawingRef.current = false;
      stopAirbrush();

      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }

      if (draggingSelectionRef.current) {
        draggingSelectionRef.current = null;
        return;
      }

      const pt = getCanvasPoint(e);
      const isRight = drawButtonRef.current === 2;
      const activeColor = isRight ? bgColor : fgColor;
      const altColor = isRight ? fgColor : bgColor;
      const main = mainCanvasRef.current;
      const ov = overlayCanvasRef.current;
      const ctx = main?.getContext("2d", { willReadFrequently: true });
      const octx = ov?.getContext("2d");
      if (!main || !ov || !ctx || !octx) return;

      if (tool === "pencil" || tool === "brush" || tool === "eraser" || tool === "airbrush") {
        pushSnapshot();
        setIsDirty(true);
        return;
      }

      if (tool === "select") {
        const x = Math.min(startPtRef.current.x, pt.x);
        const y = Math.min(startPtRef.current.y, pt.y);
        const w = Math.abs(pt.x - startPtRef.current.x);
        const h = Math.abs(pt.y - startPtRef.current.y);
        if (w < 2 || h < 2) {
          clearOverlay();
          setDragDims(null);
          return;
        }
        const img = ctx.getImageData(x, y, w, h);
        ctx.fillStyle = bgColor;
        ctx.fillRect(x, y, w, h);
        floatingRef.current = { x, y, width: w, height: h, imageData: img, moved: false };
        setHasSelection(true);
        setDragDims({ w, h });
        renderFloatingSelection();
        return;
      }

      if (tool === "free-select") {
        const path = freePathRef.current;
        freePathRef.current = [];
        if (path.length < 4) {
          clearOverlay();
          setDragDims(null);
          return;
        }
        let minX = main.width,
          minY = main.height,
          maxX = 0,
          maxY = 0;
        for (const p of path) {
          if (p.x < minX) minX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.x > maxX) maxX = p.x;
          if (p.y > maxY) maxY = p.y;
        }
        const w = maxX - minX + 1;
        const h = maxY - minY + 1;
        if (w < 2 || h < 2) {
          clearOverlay();
          return;
        }
        // Extract masked region using temp canvas
        const tmp = document.createElement("canvas");
        tmp.width = w;
        tmp.height = h;
        const tctx = tmp.getContext("2d", { willReadFrequently: true });
        if (tctx) {
          tctx.save();
          tctx.beginPath();
          tctx.moveTo(path[0].x - minX, path[0].y - minY);
          for (let i = 1; i < path.length; i++) {
            tctx.lineTo(path[i].x - minX, path[i].y - minY);
          }
          tctx.closePath();
          tctx.clip();
          tctx.drawImage(main, minX, minY, w, h, 0, 0, w, h);
          tctx.restore();
          const img = tctx.getImageData(0, 0, w, h);

          // Erase lifted region from main canvas
          ctx.save();
          ctx.fillStyle = bgColor;
          ctx.beginPath();
          ctx.moveTo(path[0].x, path[0].y);
          for (let i = 1; i < path.length; i++) {
            ctx.lineTo(path[i].x, path[i].y);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          floatingRef.current = { x: minX, y: minY, width: w, height: h, imageData: img, moved: false };
          setHasSelection(true);
          setDragDims({ w, h });
          renderFloatingSelection();
        }
        return;
      }

      if (tool === "polygon") {
        // Polygon stays open until double-click or clicking near start
        return;
      }

      if (tool === "curve") {
        if (!curveRef.current) {
          const snapped = e.shiftKey ? snapAngle(startPtRef.current, pt) : pt;
          if (Math.hypot(snapped.x - startPtRef.current.x, snapped.y - startPtRef.current.y) < 2) {
            clearOverlay();
            return;
          }
          curveRef.current = {
            phase: 1,
            start: startPtRef.current,
            end: snapped,
            c1: {
              x: (startPtRef.current.x + snapped.x) / 2,
              y: (startPtRef.current.y + snapped.y) / 2,
            },
            c2: {
              x: (startPtRef.current.x + snapped.x) / 2,
              y: (startPtRef.current.y + snapped.y) / 2,
            },
            width: lineWidth,
            color: activeColor,
          };
          showNotice("Curve: click/drag bend point 1 of 2");
        } else if (curveRef.current.phase === 1) {
          curveRef.current.phase = 2;
          showNotice("Curve: click/drag bend point 2 of 2");
        } else {
          const c = curveRef.current;
          ctx.save();
          ctx.strokeStyle = c.color;
          ctx.lineWidth = c.width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(c.start.x, c.start.y);
          ctx.bezierCurveTo(c.c1.x, c.c1.y, c.c2.x, c.c2.y, c.end.x, c.end.y);
          ctx.stroke();
          ctx.restore();
          curveRef.current = null;
          clearOverlay();
          setDragDims(null);
          pushSnapshot();
          setIsDirty(true);
        }
        return;
      }

      if (
        tool === "line" ||
        tool === "rect" ||
        tool === "ellipse" ||
        tool === "rounded-rect"
      ) {
        const snapped =
          e.shiftKey
            ? tool === "line"
              ? snapAngle(startPtRef.current, pt)
              : snapSquare(startPtRef.current, pt)
            : pt;
        drawShapeOnContext(
          ctx,
          tool,
          startPtRef.current,
          snapped,
          activeColor,
          altColor,
          lineWidth,
          fillMode
        );
        clearOverlay();
        setDragDims(null);
        pushSnapshot();
        setIsDirty(true);
      }
    },
    [
      bgColor,
      clearOverlay,
      fgColor,
      fillMode,
      getCanvasPoint,
      lineWidth,
      pushSnapshot,
      renderFloatingSelection,
      showNotice,
      stopAirbrush,
      tool,
    ]
  );

  const handleDoubleClick = useCallback(() => {
    if (tool === "polygon" && polygonPtsRef.current.length >= 2) {
      commitPolygon();
    } else if (tool === "curve" && curveRef.current) {
      const c = curveRef.current;
      const ctx = mainCanvasRef.current?.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.save();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = c.width;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.start.x, c.start.y);
        ctx.bezierCurveTo(c.c1.x, c.c1.y, c.c2.x, c.c2.y, c.end.x, c.end.y);
        ctx.stroke();
        ctx.restore();
        curveRef.current = null;
        clearOverlay();
        pushSnapshot();
        setIsDirty(true);
      }
    }
  }, [clearOverlay, commitPolygon, pushSnapshot, tool]);

  /* ------------------------------------------------------------------------ */
  /* Canvas Edge Resize Handles                                               */
  /* ------------------------------------------------------------------------ */

  const startCanvasResize = useCallback(
    (edge: ResizeEdge, e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      resizingRef.current = {
        edge,
        w: canvasSize.width,
        h: canvasSize.height,
        startClientX: e.clientX,
        startClientY: e.clientY,
      };
      setResizePreview({ w: canvasSize.width, h: canvasSize.height });

      const onMove = (ev: PointerEvent) => {
        const r = resizingRef.current;
        if (!r) return;
        const dx = Math.round((ev.clientX - r.startClientX) / zoom);
        const dy = Math.round((ev.clientY - r.startClientY) / zoom);
        const nw =
          r.edge === "e" || r.edge === "se"
            ? Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, r.w + dx))
            : r.w;
        const nh =
          r.edge === "s" || r.edge === "se"
            ? Math.max(MIN_CANVAS_SIZE, Math.min(MAX_CANVAS_SIZE, r.h + dy))
            : r.h;
        setResizePreview({ w: nw, h: nh });
      };

      const onUp = (ev: PointerEvent) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        const r = resizingRef.current;
        resizingRef.current = null;
        setResizePreview(null);
        if (!r) return;
        const dx = Math.round((ev.clientX - r.startClientX) / zoom);
        const dy = Math.round((ev.clientY - r.startClientY) / zoom);
        const nw = r.edge === "e" || r.edge === "se" ? r.w + dx : r.w;
        const nh = r.edge === "s" || r.edge === "se" ? r.h + dy : r.h;
        if (nw !== r.w || nh !== r.h) {
          resizeCanvas(nw, nh);
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    },
    [canvasSize.height, canvasSize.width, resizeCanvas, zoom]
  );

  /* ------------------------------------------------------------------------ */
  /* Derived Styling                                                          */
  /* ------------------------------------------------------------------------ */

  const activeToolInfo = useMemo(
    () => TOOLS.find((t) => t.id === tool) ?? TOOLS[6],
    [tool]
  );

  const canvasCursor = useMemo(() => {
    switch (tool) {
      case "fill":
      case "picker":
      case "magnifier":
      case "airbrush":
        return "crosshair";
      case "text":
        return "text";
      case "eraser":
        return "cell";
      default:
        return "crosshair";
    }
  }, [tool]);

  const desktopStyle: React.CSSProperties = useMemo(() => {
    if (desktopTheme === "bliss") {
      return {
        background:
          "radial-gradient(ellipse 90% 45% at 50% 98%, #4da027 0%, #6ac233 38%, transparent 55%), radial-gradient(ellipse 75% 32% at 15% 96%, #3f8a1e 0%, transparent 58%), linear-gradient(180deg, #245edb 0%, #5a9bf0 48%, #a7cdf7 72%, #59a82b 73%)",
      };
    }
    if (desktopTheme === "studio") {
      return { backgroundColor: "transparent" };
    }
    return { backgroundColor: "#008080" };
  }, [desktopTheme]);

  const displayW = canvasSize.width * zoom;
  const displayH = canvasSize.height * zoom;

  /* ------------------------------------------------------------------------ */
  /* Menu Definitions                                                         */
  /* ------------------------------------------------------------------------ */

  const menus: Record<
    Exclude<MenuId, null>,
    Array<
      | { sep: true }
      | {
          sep?: false;
          label: string;
          shortcut?: string;
          checked?: boolean;
          disabled?: boolean;
          action: () => void;
        }
    >
  > = {
    file: [
      { label: "New", shortcut: "Ctrl+N", action: handleNew },
      { label: "Open Image...", action: () => { setOpenMenu(null); fileInputRef.current?.click(); } },
      { label: "Load Starter Sketch", action: handleLoadStarter },
      { sep: true },
      { label: "Save PNG", shortcut: "Ctrl+S", action: () => handleSave("png") },
      { label: "Save JPEG", action: () => handleSave("jpeg") },
      { sep: true },
      { label: "Back to Journal", action: () => { setOpenMenu(null); setStudioSpace("home"); } },
    ],
    edit: [
      { label: "Undo", shortcut: "Ctrl+Z", disabled: !canUndo, action: () => { setOpenMenu(null); handleUndo(); } },
      { label: "Redo", shortcut: "Ctrl+Y", disabled: !canRedo, action: () => { setOpenMenu(null); handleRedo(); } },
      { sep: true },
      { label: "Cut", shortcut: "Ctrl+X", action: () => void handleCut() },
      { label: "Copy", shortcut: "Ctrl+C", action: () => void handleCopyToClipboard() },
      { label: "Paste", shortcut: "Ctrl+V", action: handlePasteInternal },
      { label: "Select All", shortcut: "Ctrl+A", action: handleSelectAll },
      { sep: true },
      { label: "Clear Image", action: handleClearImage },
    ],
    view: [
      { label: "Tool Box", checked: showToolBox, action: () => { setShowToolBox((v) => !v); setOpenMenu(null); } },
      { label: "Color Box", checked: showColorBox, action: () => { setShowColorBox((v) => !v); setOpenMenu(null); } },
      { label: "Status Bar", checked: showStatusBar, action: () => { setShowStatusBar((v) => !v); setOpenMenu(null); } },
      { sep: true },
      ...ZOOM_LEVELS.map((lvl) => ({
        label: `Zoom ${lvl * 100}%`,
        checked: zoom === lvl,
        action: () => { setZoom(lvl); setOpenMenu(null); },
      })),
      { sep: true },
      { label: "Show Grid (at 400%+)", checked: showGrid, action: () => { setShowGrid((v) => !v); setOpenMenu(null); } },
    ],
    image: [
      { label: "Flip Horizontal", action: () => transformImage("flip-h") },
      { label: "Flip Vertical", action: () => transformImage("flip-v") },
      { label: "Rotate 90° CW", action: () => transformImage("rot-cw") },
      { label: "Rotate 90° CCW", action: () => transformImage("rot-ccw") },
      { sep: true },
      { label: "Invert Colors", action: () => transformImage("invert") },
      { label: "Grayscale", action: () => transformImage("grayscale") },
      { sep: true },
      {
        label: "Attributes / Resize...",
        shortcut: "Ctrl+E",
        action: () => {
          setAttrWidth(String(canvasSize.width));
          setAttrHeight(String(canvasSize.height));
          setActiveDialog("attributes");
          setOpenMenu(null);
        },
      },
      { label: "Draw Opaque", checked: drawOpaque, action: () => { setDrawOpaque((v) => !v); setOpenMenu(null); } },
    ],
    colors: [
      {
        label: "Edit Colors...",
        action: () => {
          const idx = palette.findIndex((c) => c.toLowerCase() === fgColor.toLowerCase());
          setEditingColorIdx(idx >= 0 ? idx : 0);
          setCustomHex(fgColor);
          setActiveDialog("edit-color");
          setOpenMenu(null);
        },
      },
      {
        label: "Swap Foreground / Background",
        action: () => {
          setFgColor(bgColor);
          setBgColor(fgColor);
          setOpenMenu(null);
        },
      },
      { sep: true },
      {
        label: "Reset Classic Palette",
        action: () => {
          setPalette([...CLASSIC_PALETTE]);
          setOpenMenu(null);
          showNotice("Palette reset to Windows 98 defaults");
        },
      },
    ],
    help: [
      { label: "Keyboard Shortcuts", action: () => { setActiveDialog("shortcuts"); setOpenMenu(null); } },
      { sep: true },
      { label: "About Paint", action: () => { setActiveDialog("about"); setOpenMenu(null); } },
    ],
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <div
      className={`relative flex min-h-screen w-full flex-col transition-colors md:px-[48px] ${
        maximized ? "fixed inset-0 z-[90] md:px-0" : ""
      }`}
      style={{
        ...desktopStyle,
        fontFamily: WIN_FONT,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleOpenFile}
        className="hidden"
        aria-label="Open image file"
      />

      {/* Minimal Portfolio Top Bar (hidden when window is maximized) */}
      {!maximized && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12px] sm:px-5 ${
            desktopTheme === "studio"
              ? "text-current opacity-85"
              : "text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setStudioSpace("home")}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                desktopTheme === "studio"
                  ? "border-current/20 bg-current/[0.06] hover:bg-current/[0.12]"
                  : "border-white/30 bg-black/20 backdrop-blur-sm hover:bg-black/35"
              }`}
            >
              <span aria-hidden="true">←</span>
              <span>Back to Journal</span>
            </button>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] opacity-80 sm:inline">
              Explorations / Microsoft Paint
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "teal", label: "Teal '98" },
                { id: "bliss", label: "Bliss" },
                { id: "studio", label: "Studio" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDesktopTheme(opt.id)}
                className={`rounded px-2 py-0.5 font-mono text-[10.5px] transition-colors ${
                  desktopTheme === opt.id
                    ? desktopTheme === "studio"
                      ? "bg-current/15 font-semibold"
                      : "bg-white/90 font-semibold text-[#004040]"
                    : desktopTheme === "studio"
                      ? "opacity-65 hover:bg-current/10 hover:opacity-100"
                      : "bg-black/20 text-white/85 hover:bg-black/35"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Windows 98 MS Paint Window */}
      <div
        className={`flex min-h-0 flex-1 flex-col ${
          maximized
            ? "p-0"
            : "px-2 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.75rem))] sm:px-5 md:pb-6"
        }`}
      >
        <div
          className="mx-auto flex w-full flex-1 flex-col overflow-hidden text-[#000000]"
          style={{
            ...bevelOut,
            maxWidth: maximized ? "100%" : "1180px",
            minHeight: maximized ? "100dvh" : "min(calc(100dvh - 150px), 680px)",
            padding: "3px",
            boxShadow: maximized
              ? bevelOut.boxShadow
              : `${bevelOut.boxShadow}, 0 18px 46px rgba(0,0,0,0.42)`,
          }}
        >
          {/* 1. Classic Blue Gradient Title Bar */}
          <div
            onDoubleClick={() => setMaximized((m) => !m)}
            className="flex h-[22px] shrink-0 select-none items-center justify-between px-1.5 text-[11px] font-bold text-white"
            style={{
              background: "linear-gradient(90deg, #000080 0%, #1084d0 100%)",
            }}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <TitlePaintIcon />
              <span className="truncate">
                {docName}
                {isDirty ? "*" : ""} - Paint
              </span>
            </div>
            <div className="flex items-center gap-[2px]">
              <button
                type="button"
                aria-label="Minimize to Journal"
                onClick={() => setStudioSpace("home")}
                className="grid h-[15px] w-[16px] place-items-center text-[10px] leading-none text-black active:translate-y-[1px]"
                style={bevelBtn}
                title="Minimize"
              >
                <span className="mt-1.5 block h-[2px] w-[7px] bg-black" />
              </button>
              <button
                type="button"
                aria-label={maximized ? "Restore Window" : "Maximize Window"}
                onClick={() => setMaximized((m) => !m)}
                className="grid h-[15px] w-[16px] place-items-center text-[10px] leading-none text-black active:translate-y-[1px]"
                style={bevelBtn}
                title={maximized ? "Restore" : "Maximize"}
              >
                {maximized ? (
                  <span className="relative block h-[9px] w-[9px]">
                    <span className="absolute right-0 top-0 h-[6px] w-[6px] border border-t-2 border-black" />
                    <span className="absolute bottom-0 left-0 h-[6px] w-[6px] border border-t-2 border-black bg-[#c0c0c0]" />
                  </span>
                ) : (
                  <span className="block h-[8px] w-[9px] border border-t-2 border-black" />
                )}
              </button>
              <button
                type="button"
                aria-label="Close Paint"
                onClick={() => setStudioSpace("home")}
                className="ml-[2px] grid h-[15px] w-[16px] place-items-center text-[11px] font-bold leading-none text-black active:translate-y-[1px]"
                style={bevelBtn}
                title="Close"
              >
                ×
              </button>
            </div>
          </div>

          {/* 2. Classic Menu Bar */}
          <div
            ref={menuBarRef}
            className="relative flex h-[22px] shrink-0 select-none items-center gap-0.5 bg-[#c0c0c0] px-1 text-[11.5px]"
            style={{ borderBottom: "1px solid #808080" }}
          >
            {(
              [
                ["file", "File"],
                ["edit", "Edit"],
                ["view", "View"],
                ["image", "Image"],
                ["colors", "Colors"],
                ["help", "Help"],
              ] as const
            ).map(([id, label]) => {
              const active = openMenu === id;
              return (
                <div key={id} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === id ? null : id))}
                    onMouseEnter={() => {
                      if (openMenu) setOpenMenu(id);
                    }}
                    className={`px-2 py-[1px] leading-[16px] ${
                      active ? "bg-[#000080] text-white" : "text-black hover:bg-[#000080] hover:text-white"
                    }`}
                  >
                    <span className="underline">{label[0]}</span>
                    {label.slice(1)}
                  </button>
                  {active && (
                    <div
                      className="absolute left-0 top-full z-[120] min-w-[188px] py-1 text-[11.5px]"
                      style={bevelOut}
                    >
                      {menus[id].map((entry, idx) =>
                        entry.sep ? (
                          <div
                            key={idx}
                            className="my-1 h-[2px] border-b border-white border-t border-t-[#808080]"
                          />
                        ) : (
                          <button
                            key={entry.label}
                            type="button"
                            disabled={entry.disabled}
                            onClick={entry.action}
                            className={`flex w-full items-center justify-between gap-4 px-2 py-[3px] text-left ${
                              entry.disabled
                                ? "cursor-default text-[#808080]"
                                : "text-black hover:bg-[#000080] hover:text-white"
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <span className="inline-block w-3 text-center text-[10px]">
                                {entry.checked ? "✓" : ""}
                              </span>
                              <span>{entry.label}</span>
                            </span>
                            {entry.shortcut && (
                              <span className="text-[10.5px] opacity-75">
                                {entry.shortcut}
                              </span>
                            )}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Quick inline convenience buttons on the right of menu bar */}
            <div className="ml-auto hidden items-center gap-1 pr-1 sm:flex">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                className="h-[17px] px-1.5 text-[10.5px] disabled:opacity-40"
                style={bevelBtn}
              >
                ↶ Undo
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                className="h-[17px] px-1.5 text-[10.5px] disabled:opacity-40"
                style={bevelBtn}
              >
                ↷ Redo
              </button>
              <button
                type="button"
                onClick={handleLoadStarter}
                title="Load a nostalgic starter doodle"
                className="h-[17px] px-1.5 text-[10.5px]"
                style={bevelBtn}
              >
                Sample
              </button>
              <button
                type="button"
                onClick={() => handleSave("png")}
                title="Download as PNG (Ctrl+S)"
                className="h-[17px] px-1.5 text-[10.5px] font-semibold"
                style={bevelBtn}
              >
                Save PNG
              </button>
            </div>
          </div>

          {/* 3. Main Content: Left Tool Box + Canvas Workspace */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* Left Tool Box (Classic 2x8 grid + dynamic option well) */}
            {showToolBox && (
              <div className="flex w-[58px] shrink-0 select-none flex-col items-center gap-2 bg-[#c0c0c0] p-1 pt-1.5">
                <div className="grid grid-cols-2 gap-[1px]">
                  {TOOLS.map((t) => {
                    const active = tool === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTool(t.id)}
                        title={t.label}
                        aria-label={t.label}
                        aria-pressed={active}
                        className="grid h-[25px] w-[25px] place-items-center"
                        style={active ? bevelBtnPressed : bevelBtn}
                      >
                        <ToolIcon id={t.id} />
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Tool Options Well */}
                <div
                  className="flex min-h-[68px] w-[48px] flex-col items-center justify-center gap-1 p-1"
                  style={bevelIn}
                >
                  {tool === "eraser" && (
                    <div className="flex flex-col items-center gap-[5px]">
                      {[4, 6, 8, 10].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setEraserSize(sz)}
                          aria-label={`Eraser ${sz}px`}
                          className={`grid h-[14px] w-[30px] place-items-center ${
                            eraserSize === sz ? "bg-[#000080]" : ""
                          }`}
                        >
                          <span
                            style={{
                              width: sz,
                              height: sz,
                              backgroundColor: eraserSize === sz ? "#fff" : "#000",
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {tool === "brush" && (
                    <div className="grid grid-cols-3 gap-[2px]">
                      {BRUSH_PRESETS.map((bp, idx) => {
                        const sel = brushPresetIdx === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setBrushPresetIdx(idx)}
                            aria-label={`Brush ${bp.shape} ${bp.size}`}
                            className={`grid h-[13px] w-[12px] place-items-center ${
                              sel ? "bg-[#000080]" : ""
                            }`}
                          >
                            <span
                              className="block"
                              style={{
                                width: bp.shape === "circle" || bp.shape === "square" ? Math.max(2, bp.size) : 8,
                                height: bp.shape === "circle" || bp.shape === "square" ? Math.max(2, bp.size) : 2,
                                borderRadius: bp.shape === "circle" ? "999px" : 0,
                                transform:
                                  bp.shape === "slash"
                                    ? "rotate(-45deg)"
                                    : bp.shape === "backslash"
                                      ? "rotate(45deg)"
                                      : undefined,
                                backgroundColor: sel ? "#fff" : "#000",
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {tool === "airbrush" && (
                    <div className="flex flex-col items-center gap-1.5">
                      {[
                        { r: 7, label: "S" },
                        { r: 12, label: "M" },
                        { r: 20, label: "L" },
                      ].map((opt) => (
                        <button
                          key={opt.r}
                          type="button"
                          onClick={() => setAirbrushRadius(opt.r)}
                          className={`w-[34px] py-[1px] text-center text-[10px] ${
                            airbrushRadius === opt.r
                              ? "bg-[#000080] text-white"
                              : "hover:bg-[#dfdfdf]"
                          }`}
                        >
                          {opt.label} ({opt.r})
                        </button>
                      ))}
                    </div>
                  )}

                  {tool === "magnifier" && (
                    <div className="flex flex-col items-center gap-[2px]">
                      {ZOOM_LEVELS.map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setZoom(lvl)}
                          className={`w-[36px] text-center text-[10px] leading-[12px] ${
                            zoom === lvl
                              ? "bg-[#000080] text-white"
                              : "hover:bg-[#dfdfdf]"
                          }`}
                        >
                          {lvl}x
                        </button>
                      ))}
                    </div>
                  )}

                  {(tool === "line" || tool === "curve") && (
                    <div className="flex flex-col items-center gap-[4px]">
                      {[1, 2, 3, 4, 5].map((lw) => (
                        <button
                          key={lw}
                          type="button"
                          onClick={() => setLineWidth(lw)}
                          aria-label={`Line width ${lw}px`}
                          className={`grid h-[10px] w-[36px] place-items-center ${
                            lineWidth === lw ? "bg-[#000080]" : ""
                          }`}
                        >
                          <span
                            style={{
                              width: 28,
                              height: lw,
                              backgroundColor: lineWidth === lw ? "#fff" : "#000",
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {(tool === "rect" ||
                    tool === "polygon" ||
                    tool === "ellipse" ||
                    tool === "rounded-rect") && (
                    <div className="flex w-full flex-col items-center gap-[4px]">
                      {(["outline", "both", "fill"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setFillMode(m)}
                          title={
                            m === "outline"
                              ? "Outline only"
                              : m === "both"
                                ? "Outline & Fill"
                                : "Solid Fill"
                          }
                          className={`grid h-[16px] w-[36px] place-items-center ${
                            fillMode === m ? "bg-[#000080]" : ""
                          }`}
                        >
                          <span
                            className="block h-[9px] w-[24px]"
                            style={{
                              border:
                                m === "fill"
                                  ? "none"
                                  : `1.5px solid ${fillMode === m ? "#fff" : "#000"}`,
                              backgroundColor:
                                m === "outline"
                                  ? "transparent"
                                  : m === "both"
                                    ? "#808080"
                                    : fillMode === m
                                      ? "#fff"
                                      : "#808080",
                            }}
                          />
                        </button>
                      ))}
                      <div className="mt-0.5 flex items-center gap-[2px]">
                        {[1, 2, 3, 4].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setLineWidth(w)}
                            title={`Border ${w}px`}
                            className={`h-[11px] w-[8px] text-[8px] leading-none ${
                              lineWidth === w ? "bg-[#000080] text-white" : "text-black"
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(tool === "select" || tool === "free-select" || tool === "text") && (
                    <div className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDrawOpaque(true)}
                        title="Draw opaque background"
                        className={`flex w-[38px] flex-col items-center py-[2px] text-[9px] ${
                          drawOpaque ? "bg-[#000080] text-white" : ""
                        }`}
                      >
                        <span className="mb-0.5 block h-3 w-6 border border-current bg-white" />
                        <span>Opaque</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrawOpaque(false)}
                        title="Draw transparent background"
                        className={`flex w-[38px] flex-col items-center py-[2px] text-[9px] ${
                          !drawOpaque ? "bg-[#000080] text-white" : ""
                        }`}
                      >
                        <span className="mb-0.5 block h-3 w-6 border border-dashed border-current" />
                        <span>Transp</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Recessed Scrollable Dark Gray Canvas Workspace */}
            <div
              className="relative flex-1 overflow-auto p-1.5"
              style={{
                backgroundColor: "#808080",
                ...bevelIn,
              }}
            >
              {/* Floating Text Toolbar when placing text */}
              {textBox && (
                <div
                  className="sticky left-0 top-0 z-[50] mb-2 flex w-fit flex-wrap items-center gap-1.5 px-2 py-1 text-[11px]"
                  style={bevelOut}
                >
                  <select
                    value={textBox.font}
                    onChange={(e) => setTextBox({ ...textBox, font: e.target.value })}
                    className="h-5 bg-white px-1 text-[11px]"
                    style={bevelIn}
                  >
                    {TEXT_FONTS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={8}
                    max={96}
                    value={textBox.size}
                    onChange={(e) =>
                      setTextBox({
                        ...textBox,
                        size: Math.max(8, Math.min(96, Number(e.target.value) || 14)),
                      })
                    }
                    className="h-5 w-12 bg-white px-1 text-[11px]"
                    style={bevelIn}
                  />
                  <button
                    type="button"
                    onClick={() => setTextBox({ ...textBox, bold: !textBox.bold })}
                    className="h-5 w-6 font-bold"
                    style={textBox.bold ? bevelBtnPressed : bevelBtn}
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextBox({ ...textBox, italic: !textBox.italic })}
                    className="h-5 w-6 italic"
                    style={textBox.italic ? bevelBtnPressed : bevelBtn}
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextBox({ ...textBox, underline: !textBox.underline })}
                    className="h-5 w-6 underline"
                    style={textBox.underline ? bevelBtnPressed : bevelBtn}
                  >
                    U
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextBox({ ...textBox, opaque: !textBox.opaque })}
                    className="h-5 px-1.5 text-[10px]"
                    style={textBox.opaque ? bevelBtnPressed : bevelBtn}
                    title="Opaque background"
                  >
                    Bg
                  </button>
                  <button
                    type="button"
                    onClick={commitTextBox}
                    className="h-5 px-2 text-[10.5px] font-semibold"
                    style={bevelBtn}
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={() => setTextBox(null)}
                    className="h-5 px-1.5 text-[10.5px]"
                    style={bevelBtn}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Canvas Stage + Resize Handles */}
              <div
                className="relative inline-block bg-white"
                style={{
                  width: displayW,
                  height: displayH,
                  boxShadow: "1px 1px 0 #404040",
                }}
              >
                <canvas
                  ref={mainCanvasRef}
                  width={DEFAULT_WIDTH}
                  height={DEFAULT_HEIGHT}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={() => setCursorPos(null)}
                  onDoubleClick={handleDoubleClick}
                  onContextMenu={(e) => e.preventDefault()}
                  className="block touch-none select-none"
                  style={{
                    width: displayW,
                    height: displayH,
                    cursor: canvasCursor,
                    imageRendering: zoom >= 2 ? "pixelated" : "auto",
                  }}
                />
                <canvas
                  ref={overlayCanvasRef}
                  width={DEFAULT_WIDTH}
                  height={DEFAULT_HEIGHT}
                  className="pointer-events-none absolute left-0 top-0"
                  style={{
                    width: displayW,
                    height: displayH,
                    imageRendering: zoom >= 2 ? "pixelated" : "auto",
                  }}
                />

                {/* Optional Pixel Grid Overlay when zoomed 4x+ */}
                {showGrid && zoom >= 4 && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(0,0,0,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.18) 1px, transparent 1px)",
                      backgroundSize: `${zoom}px ${zoom}px`,
                    }}
                  />
                )}

                {/* Inline Editable Text Box */}
                {textBox && (
                  <textarea
                    ref={textAreaRef}
                    value={textBox.value}
                    onChange={(e) => setTextBox({ ...textBox, value: e.target.value })}
                    placeholder="Type here..."
                    rows={2}
                    className="absolute z-20 min-w-[120px] resize border border-dashed border-[#000080] bg-transparent p-0.5 leading-tight outline-none"
                    style={{
                      left: textBox.x * zoom,
                      top: textBox.y * zoom,
                      color: textBox.color,
                      backgroundColor: textBox.opaque ? textBox.bgColor : "transparent",
                      fontFamily: `"${textBox.font}", sans-serif`,
                      fontSize: textBox.size * zoom,
                      fontWeight: textBox.bold ? "bold" : "normal",
                      fontStyle: textBox.italic ? "italic" : "normal",
                      textDecoration: textBox.underline ? "underline" : "none",
                    }}
                  />
                )}

                {/* Dotted Resize Preview Outline */}
                {resizePreview && (
                  <div
                    className="pointer-events-none absolute left-0 top-0 border border-dashed border-white mix-blend-difference"
                    style={{
                      width: resizePreview.w * zoom,
                      height: resizePreview.h * zoom,
                    }}
                  />
                )}

                {/* Classic Win98 Canvas Resize Handles */}
                <div
                  onPointerDown={(e) => startCanvasResize("e", e)}
                  title="Drag to resize canvas width"
                  className="absolute -right-[5px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 cursor-ew-resize bg-[#000080]"
                />
                <div
                  onPointerDown={(e) => startCanvasResize("s", e)}
                  title="Drag to resize canvas height"
                  className="absolute -bottom-[5px] left-1/2 h-[5px] w-[5px] -translate-x-1/2 cursor-ns-resize bg-[#000080]"
                />
                <div
                  onPointerDown={(e) => startCanvasResize("se", e)}
                  title="Drag to resize canvas"
                  className="absolute -bottom-[5px] -right-[5px] h-[5px] w-[5px] cursor-nwse-resize bg-[#000080]"
                />
              </div>
            </div>
          </div>

          {/* 4. Bottom Classic 28-Color Palette Box */}
          {showColorBox && (
            <div className="flex shrink-0 select-none items-center gap-2 bg-[#c0c0c0] px-1.5 py-1.5">
              {/* Active Foreground / Background Swatches */}
              <div
                onClick={() => {
                  setFgColor(bgColor);
                  setBgColor(fgColor);
                }}
                title="Active colors (Left-click swatch = FG, Right-click = BG). Click here to swap."
                className="relative h-[32px] w-[32px] shrink-0 cursor-pointer"
                style={bevelIn}
              >
                <span
                  className="absolute bottom-[4px] right-[4px] h-[14px] w-[14px] border border-[#808080]"
                  style={{ backgroundColor: bgColor }}
                />
                <span
                  className="absolute left-[4px] top-[4px] h-[14px] w-[14px] border border-white shadow-[0_0_0_1px_#404040]"
                  style={{ backgroundColor: fgColor }}
                />
              </div>

              {/* 2x14 Color Swatches */}
              <div className="grid grid-cols-14 gap-[1px] overflow-x-auto" style={{ gridTemplateColumns: "repeat(14, minmax(15px, 16px))" }}>
                {palette.map((hex, idx) => (
                  <button
                    key={`${hex}-${idx}`}
                    type="button"
                    aria-label={`Color ${hex}`}
                    title={`${hex} (Left: FG · Right: BG · Double-click: Edit)`}
                    onClick={() => setFgColor(hex)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setBgColor(hex);
                    }}
                    onDoubleClick={() => {
                      setEditingColorIdx(idx);
                      setCustomHex(hex);
                      setActiveDialog("edit-color");
                    }}
                    className="h-[15px] w-[15px]"
                    style={{
                      backgroundColor: hex,
                      boxShadow: "inset 1px 1px 0 #404040, inset -1px -1px 0 #ffffff",
                    }}
                  />
                ))}
              </div>

              <span className="ml-auto hidden pr-1 font-mono text-[10px] text-[#404040] md:inline">
                FG {fgColor.toUpperCase()} · BG {bgColor.toUpperCase()}
              </span>
            </div>
          )}

          {/* 5. Classic Status Bar */}
          {showStatusBar && (
            <div className="flex h-[22px] shrink-0 select-none items-center gap-1 bg-[#c0c0c0] px-1 pt-[2px] text-[11px] text-black">
              <div
                className="min-w-0 flex-1 truncate px-1.5 leading-[17px]"
                style={bevelStatus}
              >
                {statusNotice ?? activeToolInfo.help}
              </div>
              <div
                className="hidden w-[92px] shrink-0 px-1.5 leading-[17px] sm:block"
                style={bevelStatus}
              >
                {cursorPos ? `${cursorPos.x},${cursorPos.y}` : ""}
              </div>
              <div
                className="hidden w-[84px] shrink-0 px-1.5 leading-[17px] sm:block"
                style={bevelStatus}
              >
                {dragDims ? `${dragDims.w}×${dragDims.h}` : ""}
              </div>
              <div
                className="w-[106px] shrink-0 px-1.5 text-right leading-[17px]"
                style={bevelStatus}
              >
                {canvasSize.width}×{canvasSize.height} · {zoom * 100}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* -------------------------------------------------------------------- */}
      {/* Classic Win98 Modal Dialogs                                          */}
      {/* -------------------------------------------------------------------- */}
      {activeDialog && (
        <div
          className="fixed inset-0 z-[150] grid place-items-center bg-black/25 p-4"
          onClick={() => setActiveDialog(null)}
        >
          <div
            className="w-full max-w-[330px] p-[3px] text-[11.5px] text-black"
            style={{ ...bevelOut, boxShadow: `${bevelOut.boxShadow}, 0 14px 36px rgba(0,0,0,0.45)` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex h-[20px] items-center justify-between px-1.5 text-[11px] font-bold text-white"
              style={{ background: "linear-gradient(90deg, #000080, #1084d0)" }}
            >
              <span>
                {activeDialog === "attributes"
                  ? "Attributes"
                  : activeDialog === "edit-color"
                    ? "Edit Color"
                    : activeDialog === "shortcuts"
                      ? "Keyboard Shortcuts"
                      : "About Paint"}
              </span>
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                className="grid h-[14px] w-[14px] place-items-center text-[10px] leading-none text-black"
                style={bevelBtn}
              >
                ×
              </button>
            </div>

            <div className="space-y-3 p-3.5">
              {activeDialog === "attributes" && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="block">Width (px):</span>
                      <input
                        type="number"
                        min={MIN_CANVAS_SIZE}
                        max={MAX_CANVAS_SIZE}
                        value={attrWidth}
                        onChange={(e) => setAttrWidth(e.target.value)}
                        className="w-full bg-white px-1.5 py-1"
                        style={bevelIn}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="block">Height (px):</span>
                      <input
                        type="number"
                        min={MIN_CANVAS_SIZE}
                        max={MAX_CANVAS_SIZE}
                        value={attrHeight}
                        onChange={(e) => setAttrHeight(e.target.value)}
                        className="w-full bg-white px-1.5 py-1"
                        style={bevelIn}
                      />
                    </label>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      [640, 480],
                      [800, 520],
                      [1024, 640],
                      [1280, 720],
                    ].map(([w, h]) => (
                      <button
                        key={`${w}x${h}`}
                        type="button"
                        onClick={() => {
                          setAttrWidth(String(w));
                          setAttrHeight(String(h));
                        }}
                        className="px-2 py-0.5 text-[10.5px]"
                        style={bevelBtn}
                      >
                        {w}×{h}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        resizeCanvas(
                          Number(attrWidth) || DEFAULT_WIDTH,
                          Number(attrHeight) || DEFAULT_HEIGHT
                        );
                        setActiveDialog(null);
                      }}
                      className="min-w-[68px] px-3 py-1 font-semibold"
                      style={bevelBtn}
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDialog(null)}
                      className="min-w-[68px] px-3 py-1"
                      style={bevelBtn}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}

              {activeDialog === "edit-color" && (
                <>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={customHex}
                      onChange={(e) => setCustomHex(e.target.value)}
                      className="h-12 w-14 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <label className="flex-1 space-y-1">
                      <span className="block">Hex color (Slot #{editingColorIdx + 1}):</span>
                      <input
                        type="text"
                        value={customHex}
                        onChange={(e) => setCustomHex(e.target.value)}
                        className="w-full bg-white px-1.5 py-1 font-mono"
                        style={bevelIn}
                      />
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const normalized = /^#[0-9a-fA-F]{6}$/.test(customHex.trim())
                          ? customHex.trim().toLowerCase()
                          : fgColor;
                        setPalette((prev) =>
                          prev.map((c, i) => (i === editingColorIdx ? normalized : c))
                        );
                        setFgColor(normalized);
                        setActiveDialog(null);
                      }}
                      className="min-w-[68px] px-3 py-1 font-semibold"
                      style={bevelBtn}
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveDialog(null)}
                      className="min-w-[68px] px-3 py-1"
                      style={bevelBtn}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}

              {activeDialog === "shortcuts" && (
                <>
                  <div className="space-y-1 bg-white p-2.5 text-[11px]" style={bevelIn}>
                    <p><strong>Ctrl/Cmd + Z</strong> — Undo</p>
                    <p><strong>Ctrl/Cmd + Y</strong> — Redo</p>
                    <p><strong>Ctrl/Cmd + S</strong> — Save PNG</p>
                    <p><strong>Ctrl/Cmd + A</strong> — Select All</p>
                    <p><strong>Ctrl/Cmd + C / X / V</strong> — Copy / Cut / Paste</p>
                    <p><strong>Shift + Drag</strong> — Snap 45° line / square / circle</p>
                    <p><strong>Right-Click</strong> — Draw / pick / erase with BG color</p>
                    <p><strong>Delete</strong> — Delete active selection</p>
                    <p><strong>Esc</strong> — Cancel polygon / curve / text</p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveDialog(null)}
                      className="min-w-[68px] px-3 py-1 font-semibold"
                      style={bevelBtn}
                    >
                      OK
                    </button>
                  </div>
                </>
              )}

              {activeDialog === "about" && (
                <>
                  <div className="flex items-start gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center bg-white" style={bevelIn}>
                      <TitlePaintIcon />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold">Microsoft Paint &apos;98 — Web Edition</p>
                      <p className="text-[11px] leading-snug text-[#333]">
                        A faithful browser recreation for the Explorations shelf: 16 classic tools, scanline flood fill, cubic curves, free-form lasso, 28-color palette, and PNG export.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveDialog(null)}
                      className="min-w-[68px] px-3 py-1 font-semibold"
                      style={bevelBtn}
                    >
                      OK
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
