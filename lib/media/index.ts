import type {
  MediaItem,
  MediaType,
  MediaSearchResult,
  ProviderStatus,
  SearchParams,
} from "./types";
import { cacheWrap } from "./cache";
import { PEXELS_KEY, pexelsStatus, pexelsSearchImages, pexelsSearchVideos, pexelsCuratedImages, pexelsDetail } from "./providers/pexels";
import { PIXABAY_KEY, pixabayStatus, pixabaySearchImages, pixabaySearchVideos } from "./providers/pixabay";
import { openverseStatus, openverseSearch, openverseDetail } from "./providers/openverse";
import { commonsStatus, commonsSearch, commonsDetail } from "./providers/commons";

export * from "./types";

const DETAIL_CACHE = new Map<string, MediaItem>();
const DETAIL_CACHE_MAX = 500;

function remember(item: MediaItem) {
  if (DETAIL_CACHE.size >= DETAIL_CACHE_MAX) {
    const first = DETAIL_CACHE.keys().next().value;
    if (first) DETAIL_CACHE.delete(first);
  }
  DETAIL_CACHE.set(item.id, item);
}

export function providerStatuses(): ProviderStatus[] {
  return [pexelsStatus, pixabayStatus, openverseStatus, commonsStatus];
}

interface ProviderOutcome {
  provider: string;
  items: MediaItem[];
  total: number;
  has_more: boolean;
  error?: string;
}

async function runProvider(
  name: string,
  fn: () => Promise<{ items: MediaItem[]; total: number; has_more: boolean }>
): Promise<ProviderOutcome> {
  try {
    const r = await fn();
    r.items.forEach(remember);
    return { provider: name, items: r.items, total: r.total, has_more: r.has_more };
  } catch (e) {
    return { provider: name, items: [], total: 0, has_more: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Round-robin interleave so every provider appears throughout the grid. */
function interleave(outcomes: ProviderOutcome[]): MediaItem[] {
  const queues = outcomes.map((o) => o.items).filter((q) => q.length);
  const result: MediaItem[] = [];
  let i = 0;
  while (queues.some((q) => q.length)) {
    const q = queues[i % queues.length];
    if (q.length) result.push(q.shift()!);
    i++;
  }
  return result;
}

function postFilter(items: MediaItem[], params: SearchParams): MediaItem[] {
  return items.filter((it) => {
    if (params.type === "video" || params.type === "all") {
      if (params.min_duration != null && (it.duration ?? 0) < params.min_duration) return false;
      if (params.max_duration != null && (it.duration ?? Infinity) > params.max_duration) return false;
      if (params.min_height_px != null && (it.height ?? 0) < params.min_height_px && it.media_type === "video") return false;
    }
    if (params.orientation && it.width && it.height) {
      const ratio = it.width / it.height;
      if (params.orientation === "landscape" && ratio < 1.15) return false;
      if (params.orientation === "portrait" && ratio > 0.87) return false;
      if (params.orientation === "square" && (ratio < 0.87 || ratio > 1.15)) return false;
    }
    return true;
  });
}

async function searchImages(params: SearchParams): Promise<ProviderOutcome[]> {
  const jobs: Promise<ProviderOutcome>[] = [];
  if (PEXELS_KEY) {
    jobs.push(
      runProvider("pexels", () =>
        params.q ? pexelsSearchImages(params) : pexelsCuratedImages(params.page || 1, params.per_page || 24)
      )
    );
  } else {
    jobs.push(Promise.resolve({ provider: "pexels", items: [], total: 0, has_more: false, error: "not_configured" }));
  }
  if (PIXABAY_KEY) {
    jobs.push(runProvider("pixabay", () => pixabaySearchImages(params)));
  } else {
    jobs.push(Promise.resolve({ provider: "pixabay", items: [], total: 0, has_more: false, error: "not_configured" }));
  }
  jobs.push(runProvider("openverse", () => openverseSearch(params)));
  jobs.push(runProvider("commons", () => commonsSearch({ ...params, type: "image" })));
  return Promise.all(jobs);
}

async function searchVideos(params: SearchParams): Promise<ProviderOutcome[]> {
  const jobs: Promise<ProviderOutcome>[] = [];
  if (PEXELS_KEY) {
    jobs.push(runProvider("pexels", () => pexelsSearchVideos(params)));
  } else {
    jobs.push(Promise.resolve({ provider: "pexels", items: [], total: 0, has_more: false, error: "not_configured" }));
  }
  if (PIXABAY_KEY) {
    jobs.push(runProvider("pixabay", () => pixabaySearchVideos(params)));
  } else {
    jobs.push(Promise.resolve({ provider: "pixabay", items: [], total: 0, has_more: false, error: "not_configured" }));
  }
  jobs.push(runProvider("commons", () => commonsSearch({ ...params, type: "video" })));
  return Promise.all(jobs);
}

/**
 * Unified multi-provider search. Results come only from live media APIs —
 * never from generated placeholders.
 */
export async function searchMedia(params: SearchParams): Promise<MediaSearchResult> {
  const type = params.type || "all";
  const page = Math.max(1, params.page || 1);
  const per_page = Math.min(Math.max(1, params.per_page || 24), 60);
  const normalized: SearchParams = { ...params, page, per_page };

  const cacheKey = `search:${JSON.stringify(normalized)}`;
  const ttl = page === 1 && !params.q ? 10 * 60_000 : 4 * 60_000;

  return cacheWrap(cacheKey, ttl, async () => {
    let outcomes: ProviderOutcome[] = [];
    if (type === "image") outcomes = await searchImages(normalized);
    else if (type === "video") outcomes = await searchVideos(normalized);
    else {
      const [imgs, vids] = await Promise.all([
        searchImages({ ...normalized, per_page: Math.ceil(per_page / 2) }),
        searchVideos({ ...normalized, per_page: Math.ceil(per_page / 2) }),
      ]);
      // interleave image/video outcomes
      outcomes = imgs.map((img, i) => {
        const vid = vids[i];
        return {
          provider: img.provider,
          items: [img.items, vid?.items || []].flat(),
          total: img.total + (vid?.total || 0),
          has_more: img.has_more || !!vid?.has_more,
          error: img.error && vid?.error ? `${img.error}; ${vid.error}` : img.error || vid?.error,
        };
      });
    }

    const degraded = outcomes
      .filter((o) => o.error && o.error !== "not_configured")
      // Known daily quota on keyless Openverse is not user-actionable — skip the noise.
      .filter((o) => !/rate limit/i.test(o.error!))
      .map((o) => ({ provider: o.provider, reason: o.error! }));
    const notConfigured = outcomes.filter((o) => o.error === "not_configured").map((o) => o.provider);
    const active = outcomes.filter((o) => !o.error);
    const configured = active.length > 0;

    if (!configured) {
      const status = providerStatuses();
      const anyKeylessOk = status.some((s) => s.keyless);
      throw new Error(
        degraded.length
          ? `All media providers failed: ${degraded.map((d) => d.reason).join(", ")}`
          : anyKeylessOk
          ? "Media providers are unreachable right now. Please try again shortly."
          : "No media provider is configured. Add PEXELS_API_KEY or PIXABAY_API_KEY."
      );
    }

    let items = interleave(outcomes);
    items = postFilter(items, normalized);

    const total = outcomes.reduce((sum, o) => sum + o.total, 0);
    const has_more = outcomes.some((o) => o.has_more);

    const result: MediaSearchResult = {
      items,
      total,
      page,
      per_page,
      has_more,
      providers: active.map((o) => o.provider),
    };
    if (degraded.length || notConfigured.length) {
      result.degraded = [
        ...degraded,
        ...notConfigured.map((p) => ({ provider: p, reason: "API key not configured" })),
      ];
    }
    return result;
  });
}

/** Fetch one item by composite id (`provider:rawId`). */
export async function getMediaItem(id: string, type: MediaType | "all" = "image"): Promise<MediaItem | null> {
  const cached = DETAIL_CACHE.get(id);
  if (cached && (type === "all" || cached.media_type === type)) return cached;

  const sep = id.indexOf(":");
  if (sep < 1) return null;
  const provider = id.slice(0, sep);
  const rawId = id.slice(sep + 1);
  const want: MediaType = type === "video" ? "video" : "image";

  let item: MediaItem | null = null;
  try {
    if (provider === "pexels") item = await pexelsDetail(rawId, want);
    else if (provider === "openverse") item = await openverseDetail(rawId);
    else if (provider === "commons") item = await commonsDetail(rawId, want);
    // pixabay has no lookup-by-id endpoint — served from search cache only
    else if (provider === "pixabay") item = DETAIL_CACHE.get(id) ?? null;
  } catch {
    item = null;
  }
  if (item) remember(item);
  return item;
}

/** Related media: same provider + similar tags/words. */
export async function relatedMedia(item: MediaItem, limit = 12): Promise<MediaItem[]> {
  const terms = [...(item.tags || []), ...item.title.split(/\s+/)]
    .filter((t) => t.length > 2)
    .slice(0, 4)
    .join(" ");
  try {
    const res = await searchMedia({
      q: terms || item.title,
      type: item.media_type,
      per_page: limit + 8,
    });
    return res.items.filter((x) => x.id !== item.id).slice(0, limit);
  } catch {
    return [];
  }
}
