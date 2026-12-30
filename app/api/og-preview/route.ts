import dns from "node:dns/promises";
import net from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

function isPrivateIpAddress(ip: string): boolean {
  const clean = ip.replace(/^\[|\]$/g, "").toLowerCase();
  if (clean.startsWith("::ffff:")) {
    return isPrivateIpAddress(clean.slice(7));
  }
  const version = net.isIP(clean);
  if (version === 4) {
    const [a, b] = clean.split(".").map(Number);
    return (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  if (version === 6) {
    return (
      clean === "::1" ||
      clean === "::" ||
      clean === "0:0:0:0:0:0:0:1" ||
      clean.startsWith("fe80:") ||
      clean.startsWith("fc") ||
      clean.startsWith("fd") ||
      clean.startsWith("ff")
    );
  }
  return false;
}

function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1" ||
    /^\d+$/.test(host) ||
    /^0x[0-9a-f]+$/i.test(host)
  ) {
    return true;
  }
  return isPrivateIpAddress(host);
}

async function assertSafePublicUrl(target: URL): Promise<void> {
  if (target.protocol !== "http:" && target.protocol !== "https:") {
    throw new Error("Only http/https URLs supported.");
  }
  if (target.username || target.password) {
    throw new Error("Credentials in URLs are not allowed.");
  }
  if (isPrivateOrLocalHost(target.hostname)) {
    throw new Error("Private or local URLs are blocked.");
  }
  if (!net.isIP(target.hostname.replace(/^\[|\]$/g, ""))) {
    const records = await dns.lookup(target.hostname, { all: true }).catch(() => null);
    if (!records || records.length === 0) {
      throw new Error("Hostname could not be resolved.");
    }
    if (records.some((r) => isPrivateIpAddress(r.address))) {
      throw new Error("Private or local URLs are blocked.");
    }
  }
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

function extractMeta(html: string, keys: string[]): string {
  for (const key of keys) {
    const reA = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
      "i"
    );
    const reB = new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
      "i"
    );
    const m = html.match(reA) || html.match(reB);
    if (m?.[1]) return decodeHtml(m[1]);
  }
  return "";
}

function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return m?.[1] ? decodeHtml(m[1]) : "";
}

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE }
    );
  }

  const raw = req.nextUrl.searchParams.get("url")?.trim() ?? "";
  if (!raw) {
    return NextResponse.json({ ok: false, error: "Enter a URL first." }, { status: 400, headers: NO_STORE });
  }

  let parsed: URL;
  try {
    parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid URL." }, { status: 400 });
  }

  try {
    await assertSafePublicUrl(parsed);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "URL is blocked." },
      { status: 400 }
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);

  try {
    let currentUrl = parsed;
    let res: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      res = await fetch(currentUrl.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; XCardPreviewBot/1.0)",
          Accept: "text/html,application/xhtml+xml",
        },
        redirect: "manual",
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) break;
        const nextUrl = new URL(loc, currentUrl);
        await assertSafePublicUrl(nextUrl);
        currentUrl = nextUrl;
        continue;
      }
      break;
    }
    clearTimeout(timer);

    if (!res || !res.ok) {
      return NextResponse.json(
        { ok: false, error: `Site returned HTTP ${res?.status ?? 502}.` },
        { status: 502 }
      );
    }
    parsed = currentUrl;

    const html = (await res.text()).slice(0, 220_000);
    const title =
      extractMeta(html, ["og:title", "twitter:title"]) ||
      extractTitle(html) ||
      parsed.hostname;
    const description = extractMeta(html, [
      "og:description",
      "twitter:description",
      "description",
    ]);
    let image = extractMeta(html, ["og:image", "twitter:image", "twitter:image:src"]);
    if (image && !image.startsWith("http")) {
      try {
        image = new URL(image, parsed.origin).toString();
      } catch {
        image = "";
      }
    }

    return NextResponse.json({
      ok: true,
      url: parsed.toString(),
      domain: parsed.hostname.replace(/^www\./, ""),
      title,
      description,
      image,
    });
  } catch {
    clearTimeout(timer);
    return NextResponse.json(
      { ok: false, error: "Could not fetch Open Graph tags from this URL." },
      { status: 502 }
    );
  }
}
