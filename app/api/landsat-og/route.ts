/* ============================================================
   /api/landsat-og — Dynamic 1200×630 PNG Share Card rendered
   server-side from real Earth Landsat tiles using sharp.
   ============================================================ */

import fs from "node:fs";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { NextRequest } from "next/server";
import { landsatCatalog } from "@/data/landsat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sanitizeName(raw: string | null): string {
  const cleaned = (raw ?? "SHUV")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);
  return cleaned || "SHUV";
}

function parseVariants(raw: string | null): Record<number, number> {
  if (!raw) return {};
  const out: Record<number, number> = {};
  raw.split("-").forEach((part, idx) => {
    const n = parseInt(part, 10);
    if (Number.isFinite(n) && n >= 0 && n < 100) out[idx] = n;
  });
  return out;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req: NextRequest) {
  try {
    const name = sanitizeName(req.nextUrl.searchParams.get("name"));
    const variants = parseVariants(req.nextUrl.searchParams.get("v"));

    const chars = name.split("");
    const counts: Record<string, number> = {};
    const tiles: { isSpace: boolean; filePath: string | null }[] = [];

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === " ") {
        tiles.push({ isSpace: true, filePath: null });
        continue;
      }
      const lower = ch.toLowerCase();
      const options = landsatCatalog[lower];
      if (!options || options.length === 0) continue;

      const occ = counts[lower] || 0;
      counts[lower] = occ + 1;
      const offset = variants[i] || 0;
      const picked = options[(occ + offset) % options.length];
      if (!picked.file.startsWith("/landsat/") || picked.file.includes("..")) continue;

      const absPath = path.join(process.cwd(), "public", picked.file);
      if (fs.existsSync(absPath)) {
        tiles.push({ isSpace: false, filePath: absPath });
      }
    }

    const validTiles = tiles.filter((t) => t.filePath !== null);
    const W = 1200;
    const H = 630;
    const padX = 64;
    const topY = 92;
    const tileAreaH = 382;
    const gap = tiles.length > 10 ? 8 : 12;

    const maxAreaW = W - padX * 2;
    const slotCount = Math.max(1, tiles.length);
    const rawTileW = Math.floor((maxAreaW - gap * (slotCount - 1)) / slotCount);
    const tileW = Math.max(36, Math.min(185, rawTileW));
    const totalW = tileW * tiles.length + gap * Math.max(0, tiles.length - 1);
    const startX = Math.floor((W - totalW) / 2);

    const composites: OverlayOptions[] = [];

    if (validTiles.length > 0) {
      let curX = startX;
      for (const tile of tiles) {
        if (!tile.isSpace && tile.filePath) {
          const roundedMask = Buffer.from(
            `<svg width="${tileW}" height="${tileAreaH}"><rect x="0" y="0" width="${tileW}" height="${tileAreaH}" rx="10" ry="10" fill="#fff"/></svg>`
          );
          const buf = await sharp(tile.filePath)
            .resize(tileW, tileAreaH, { fit: "cover", position: "center" })
            .composite([{ input: roundedMask, blend: "dest-in" }])
            .png()
            .toBuffer();

          composites.push({ input: buf, left: curX, top: topY });
        }
        curX += tileW + gap;
      }
    }

    const displayWord = escapeXml(name.toUpperCase().split("").join(" "));
    const overlaySvg = Buffer.from(
      `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <text x="${W / 2}" y="54" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="16" font-weight="600" letter-spacing="6" fill="#5fbdaa">LANDSAT EARTH COMPOSITE</text>
        <text x="${W / 2}" y="542" text-anchor="middle" font-family="system-ui, -apple-system, BlinkMacSystemFont, sans-serif" font-size="44" font-weight="800" letter-spacing="6" fill="#f4f4f5">${displayWord}</text>
        <text x="${W / 2}" y="590" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, monospace" font-size="15" letter-spacing="2" fill="#8b8b93">shuv-ml.vercel.app · 20.29° N · 85.82° E</text>
      </svg>`
    );

    composites.push({ input: overlaySvg, left: 0, top: 0 });

    const outPng = await sharp({
      create: {
        width: W,
        height: H,
        channels: 4,
        background: { r: 7, g: 7, b: 9, alpha: 1 },
      },
    })
      .composite(composites)
      .png({ compressionLevel: 8 })
      .toBuffer();

    return new Response(new Uint8Array(outPng), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable",
      },
    });
  } catch (err) {
    console.error("landsat-og error:", err);
    return new Response("Failed to generate OG image", { status: 500 });
  }
}
