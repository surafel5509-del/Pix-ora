import { NextResponse } from "next/server";
import { searchMedia } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Related items for a detail page. Body: { item } (the normalized media item). */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const item = body.item;
    if (!item?.title && !item?.tags) {
      return NextResponse.json({ items: [] });
    }
    const terms = [...(item.tags || []), ...(item.title || "").split(/\s+/)]
      .filter((t) => t && t.length > 2)
      .slice(0, 4)
      .join(" ");
    const result = await searchMedia({
      q: terms || item.title,
      type: item.media_type === "video" ? "video" : "image",
      per_page: 16,
    });
    return NextResponse.json({
      items: result.items.filter((x) => x.id !== item.id).slice(0, 12),
    });
  } catch {
    return NextResponse.json({ items: [] });
  }
}
