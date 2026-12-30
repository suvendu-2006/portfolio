import { NextResponse } from "next/server";
import { loadUploadedImageFromRedis } from "@/lib/public-thinking-store";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: { id: string } | Promise<{ id: string }> },
) {
  const { id } = await Promise.resolve(context.params);
  const img = await loadUploadedImageFromRedis(id);
  if (!img) {
    return new NextResponse("Not found", { status: 404 });
  }
  return new NextResponse(new Uint8Array(img.bytes), {
    status: 200,
    headers: {
      "Content-Type": img.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
