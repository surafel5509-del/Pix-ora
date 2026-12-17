import { NextRequest, NextResponse } from "next/server";
import { getMediaItem } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const decoded = decodeURIComponent(id);
  const type = _req.nextUrl.searchParams.get("type");
  const item = await getMediaItem(decoded, type === "video" ? "video" : "image");
  if (!item) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
  return NextResponse.json(item, { headers: { "Cache-Control": "public, s-maxage=3600" } });
}
