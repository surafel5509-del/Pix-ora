import { NextRequest, NextResponse } from "next/server";
import { searchMedia, type SearchParams } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ORIENTATIONS = new Set(["landscape", "portrait", "square"]);
const SORTS = new Set(["relevance", "popular", "newest"]);

function int(v: string | null): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const type = (sp.get("type") || "all") as SearchParams["type"];
  const orientation = sp.get("orientation") || undefined;
  const sort = sp.get("sort") || undefined;

  const params: SearchParams = {
    q: sp.get("q") || undefined,
    type: type === "image" || type === "video" ? type : "all",
    page: int(sp.get("page")) || 1,
    per_page: Math.min(int(sp.get("per_page")) || 24, 60),
    orientation: orientation && ORIENTATIONS.has(orientation) ? (orientation as SearchParams["orientation"]) : undefined,
    color: sp.get("color") || undefined,
    min_width: int(sp.get("min_width")),
    min_height: int(sp.get("min_height")),
    min_duration: int(sp.get("min_duration")),
    max_duration: int(sp.get("max_duration")),
    min_height_px: int(sp.get("min_height_px")),
    sort: sort && SORTS.has(sort) ? (sort as SearchParams["sort"]) : undefined,
  };

  try {
    const result = await searchMedia(params);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": params.page === 1 && !params.q ? "public, s-maxage=600, stale-while-revalidate=1200" : "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Search failed";
    const noProviders = message.includes("No media provider");
    return NextResponse.json(
      { error: message, items: [], total: 0, has_more: false, providers: [], no_providers: noProviders },
      { status: noProviders ? 503 : 502 }
    );
  }
}
