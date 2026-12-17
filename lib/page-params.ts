import type { GridQuery } from "@/components/infinite-grid";

type SP = Record<string, string | string[] | undefined>;

export function str(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.length ? s : undefined;
}

export function num(v: string | string[] | undefined): number | undefined {
  const s = str(v);
  if (s == null) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

const ORIENTATIONS = new Set(["landscape", "portrait", "square"]);
const SORTS = new Set(["relevance", "popular", "newest"]);

export function buildGridQuery(sp: SP, defaults: Partial<GridQuery> = {}): GridQuery {
  const orientation = str(sp.orientation);
  const sort = str(sp.sort);
  const type = str(sp.type);
  return {
    q: str(sp.q) ?? defaults.q,
    type: (type === "image" || type === "video" ? type : (defaults.type as "all" | "image" | "video") ?? "all"),
    orientation: orientation && ORIENTATIONS.has(orientation) ? orientation : undefined,
    color: str(sp.color),
    min_width: num(sp.min_width),
    min_height: num(sp.min_height),
    min_duration: num(sp.min_duration),
    max_duration: num(sp.max_duration),
    min_height_px: num(sp.min_height_px),
    sort: sort && SORTS.has(sort) ? sort : (defaults.sort as string) ?? undefined,
    category: str(sp.category) ?? (defaults as { category?: string }).category,
  };
}

export async function seedSearch(query: GridQuery) {
  try {
    const { searchMedia } = await import("@/lib/media");
    const result = await searchMedia({
      q: query.q,
      type: query.type,
      per_page: 24,
      page: 1,
      orientation: query.orientation as never,
      sort: query.sort as never,
      color: query.color,
      min_duration: query.min_duration,
      max_duration: query.max_duration,
      min_height_px: query.min_height_px,
    });
    return { items: result.items, hasMore: result.has_more, degraded: result.degraded, total: result.total };
  } catch {
    return { items: [], hasMore: true, degraded: undefined, total: 0 };
  }
}
