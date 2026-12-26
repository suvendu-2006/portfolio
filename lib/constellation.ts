export type StarTint = "pearl" | "cyan" | "gold";

export interface PublicStar {
  id: string;
  x: number; // normalized [0.04..0.96]
  y: number; // normalized [0.14..0.86]
  name: string;
  note: string;
  tint: StarTint;
  createdAt: number;
  isMine?: boolean;
}

export interface StoredStar extends Omit<PublicStar, "isMine"> {
  ownerHash: string;
}

export const MAX_STARS = 36;
export const MIN_STAR_DIST = 0.085;
export const NAME_MAX_LEN = 18;
export const NOTE_MAX_LEN = 60;

export const ALLOWED_TINTS: readonly StarTint[] = ["pearl", "cyan", "gold"];

const URL_PATTERN = /(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|org|io|dev|xyz|co|in|app|gg|ly|me)\b)/i;
const PROFANITY_PATTERN =
  /\b(fuck|shit|bitch|asshole|cunt|dick|pussy|bastard|nigger|faggot|slut|whore|porn|viagra|casino|crypto\s*scam)\b/i;

export function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function clampStarCoords(x: number, y: number): { x: number; y: number } {
  const safeX = Number.isFinite(x) ? Math.max(0.05, Math.min(0.95, x)) : 0.5;
  const safeY = Number.isFinite(y) ? Math.max(0.14, Math.min(0.64, y)) : 0.4;
  return {
    x: Math.round(safeX * 1000) / 1000,
    y: Math.round(safeY * 1000) / 1000,
  };
}

export interface ValidationResult {
  ok: true;
  data: { name: string; note: string; tint: StarTint; x: number; y: number };
}

export interface ValidationError {
  ok: false;
  error: string;
}

export function validateStarInput(raw: unknown): ValidationResult | ValidationError {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request." };
  }
  const obj = raw as Record<string, unknown>;

  // Honeypot field — bots fill it, humans never see it
  if (typeof obj.website === "string" && obj.website.trim().length > 0) {
    return { ok: false, error: "Rejected." };
  }

  const name = cleanText(obj.name, NAME_MAX_LEN);
  const note = cleanText(obj.note, NOTE_MAX_LEN);

  if (name.length < 1) {
    return { ok: false, error: "Please enter a name (1–18 chars)." };
  }
  if (URL_PATTERN.test(name) || URL_PATTERN.test(note)) {
    return { ok: false, error: "Links aren't allowed inside stars." };
  }
  if (PROFANITY_PATTERN.test(name) || PROFANITY_PATTERN.test(note)) {
    return { ok: false, error: "Please keep the sky respectful." };
  }

  const tintRaw = typeof obj.tint === "string" ? obj.tint : "pearl";
  const tint: StarTint = (ALLOWED_TINTS as readonly string[]).includes(tintRaw)
    ? (tintRaw as StarTint)
    : "pearl";

  const coords = clampStarCoords(Number(obj.x), Number(obj.y));

  return {
    ok: true,
    data: { name, note, tint, x: coords.x, y: coords.y },
  };
}

/**
 * Ensures stars never stack into messy overlapping blobs.
 * If (targetX, targetY) is closer than MIN_STAR_DIST to any existing star,
 * spirals outward to the nearest open slot inside the sky bounds.
 */
export function findOpenStarSlot(
  targetX: number,
  targetY: number,
  existing: ReadonlyArray<{ id: string; x: number; y: number }>,
  excludeId?: string,
  minDist = MIN_STAR_DIST
): { x: number; y: number } {
  const others = excludeId ? existing.filter((s) => s.id !== excludeId) : existing;
  const isClear = (cx: number, cy: number) => {
    for (const s of others) {
      const dx = (cx - s.x) * 1.45; // account for wide footer aspect ratio
      const dy = cy - s.y;
      if (dx * dx + dy * dy < minDist * minDist) return false;
    }
    return true;
  };

  const base = clampStarCoords(targetX, targetY);
  if (isClear(base.x, base.y)) return base;

  const stepR = minDist * 0.65;
  for (let ring = 1; ring <= 14; ring++) {
    const r = ring * stepR;
    const samples = 12 + ring * 4;
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      const cand = clampStarCoords(base.x + (Math.cos(a) * r) / 1.45, base.y + Math.sin(a) * r);
      if (isClear(cand.x, cand.y)) return cand;
    }
  }
  return base;
}

/** Computes sparse nearest-neighbor hairline arcs so stars read as a composed constellation. */
export function computeConstellationEdges(
  stars: ReadonlyArray<{ id: string; x: number; y: number }>
): Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> {
  if (stars.length < 2) return [];
  const maxDist = 0.34;
  const seen = new Set<string>();
  const edges: Array<{ key: string; x1: number; y1: number; x2: number; y2: number }> = [];

  for (let i = 0; i < stars.length; i++) {
    const a = stars[i];
    let bestJ = -1;
    let bestD = Infinity;
    for (let j = 0; j < stars.length; j++) {
      if (i === j) continue;
      const b = stars[j];
      const dx = (a.x - b.x) * 1.45;
      const dy = a.y - b.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < bestD && d <= maxDist) {
        bestD = d;
        bestJ = j;
      }
    }
    if (bestJ !== -1) {
      const b = stars[bestJ];
      const key = a.id < b.id ? `${a.id}:${b.id}` : `${b.id}:${a.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push({ key, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
      }
    }
  }
  return edges;
}
