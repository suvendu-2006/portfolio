"use client";

import {
  DEFAULT_PAPER_SETTINGS,
  PaperTextureSettings,
  SHAPE_DIMENSIONS,
  SHAPE_MINDS,
  ShapeDimensionEntry,
  ShapeDimensionId,
  ShapeMind,
} from "@/data/shape-of-minds";

const MINDS_STORAGE_KEY = "shuv_shape_minds_edits_v1";
const PAPER_STORAGE_KEY = "shuv_shape_paper_settings_v2";
const SYNC_EVENT = "shuv-shape-minds-updated";

export interface MindEditOverride {
  role?: string;
  dates?: string;
  dimensions?: Partial<Record<ShapeDimensionId, ShapeDimensionEntry>>;
}

export type ShapeMindsEditsMap = Record<string, MindEditOverride>;

export function loadShapeMindsEdits(): ShapeMindsEditsMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MINDS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as ShapeMindsEditsMap)
      : {};
  } catch {
    return {};
  }
}

export function saveShapeMindEdit(mindId: string, patch: MindEditOverride) {
  if (typeof window === "undefined") return;
  const current = loadShapeMindsEdits();
  const prev = current[mindId] ?? {};
  const next: ShapeMindsEditsMap = {
    ...current,
    [mindId]: {
      ...prev,
      ...patch,
      dimensions: {
        ...(prev.dimensions ?? {}),
        ...(patch.dimensions ?? {}),
      },
    },
  };
  try {
    window.localStorage.setItem(MINDS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    /* noop */
  }
}

export function resetShapeMindEdits(mindId?: string) {
  if (typeof window === "undefined") return;
  try {
    if (!mindId) {
      window.localStorage.removeItem(MINDS_STORAGE_KEY);
    } else {
      const current = loadShapeMindsEdits();
      delete current[mindId];
      window.localStorage.setItem(MINDS_STORAGE_KEY, JSON.stringify(current));
    }
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    /* noop */
  }
}

export function mergeMindsWithEdits(
  base: ReadonlyArray<ShapeMind>,
  edits: ShapeMindsEditsMap,
): ShapeMind[] {
  return base.map((mind) => {
    const patch = edits[mind.id];
    if (!patch) return mind;
    return {
      ...mind,
      role: patch.role ?? mind.role,
      dates: patch.dates ?? mind.dates,
      dimensions: {
        ...mind.dimensions,
        ...(patch.dimensions ?? {}),
      } as Record<ShapeDimensionId, ShapeDimensionEntry>,
    };
  });
}

export function loadSavedPaperSettings(): PaperTextureSettings {
  if (typeof window === "undefined") return DEFAULT_PAPER_SETTINGS;
  try {
    const raw = window.localStorage.getItem(PAPER_STORAGE_KEY);
    if (!raw) return DEFAULT_PAPER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PaperTextureSettings>;
    return { ...DEFAULT_PAPER_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_PAPER_SETTINGS;
  }
}

export function savePaperSettings(next: PaperTextureSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PAPER_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    /* noop */
  }
}

export function subscribeShapeMindsSync(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(SYNC_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(SYNC_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/** Generate clean per-person Markdown dossier mirroring the original `.md` layout. */
export function buildPersonMarkdown(mind: ShapeMind): string {
  const lines: string[] = [
    `# ${mind.name}`,
    ``,
    `${mind.dates} · ${mind.role}`,
    ``,
    `- Category: ${
      mind.category === "ancient"
        ? "Ancient Thinker & Strategy"
        : mind.category === "ai-pioneer"
          ? "AI Pioneer / Researcher"
          : "Tech Builder / Systems Architect"
    }`,
    `- Portrait: \`${mind.portrait}\``,
    `- Specimen: \`${mind.sprite}\``,
    ``,
  ];

  for (const dim of SHAPE_DIMENSIONS) {
    const entry = mind.dimensions[dim.id];
    lines.push(`## ${dim.label}`);
    lines.push(`_${dim.description}_`);
    lines.push(``);
    lines.push(`**Traits:** ${entry.traits.join(" · ")}`);
    lines.push(``);
    lines.push(entry.note);
    lines.push(``);
    if (entry.sources.length > 0) {
      lines.push(
        `**Sources:** ${entry.sources.map((s) => `[${s.label}](${s.url})`).join(", ")}`,
      );
      lines.push(``);
    }
  }

  return lines.join("\n").trimEnd() + "\n";
}

/** Generate complete `shape-of-minds-data.md` across all 30 collected personalities. */
export function buildFullDatasetMarkdown(
  minds: ReadonlyArray<ShapeMind> = SHAPE_MINDS,
): string {
  const lines: string[] = [
    `# Shape of Minds — full data (${minds.length} minds · ${SHAPE_DIMENSIONS.length} dimensions)`,
    ``,
    `Compiled research dataset for Shuv's Shape of Minds swarm across Ancient Thinkers, Pioneers & Fathers of AI, and Iconic Tech Builders.`,
    ``,
    `## Table of Contents`,
    ``,
    ...minds.map(
      (m, i) =>
        `${i + 1}. **${m.name}** (${m.dates}, ${m.role}) — [\`${m.id}.md\`](#${m.id})`,
    ),
    ``,
    `---`,
    ``,
  ];

  for (const mind of minds) {
    lines.push(buildPersonMarkdown(mind).trimEnd());
    lines.push(``, `---`, ``);
  }

  return lines.join("\n").trimEnd() + "\n";
}
