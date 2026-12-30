import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { saveUploadedImage } from "@/lib/public-thinking-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      { ok: false, error: "Pro Admin authentication required." },
      { status: 401, headers: NO_STORE },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    dataUrl?: unknown;
  } | null;

  if (!body || typeof body.dataUrl !== "string") {
    return NextResponse.json(
      { ok: false, error: "Invalid image upload payload." },
      { status: 400, headers: NO_STORE },
    );
  }

  try {
    const url = await saveUploadedImage(body.dataUrl);
    return NextResponse.json({ ok: true, url }, { headers: NO_STORE });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save image.",
      },
      { status: 400, headers: NO_STORE },
    );
  }
}
