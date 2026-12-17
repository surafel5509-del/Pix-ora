import type { MediaItem, ProviderStatus, SearchParams } from "../types";

/** Openverse — keyless, CC-licensed image search (aggregates Flickr, Wikimedia, museums…). */

export const openverseStatus: ProviderStatus = {
  id: "openverse",
  name: "Openverse",
  media: ["image"],
  configured: true,
  keyless: true,
  docs: "https://docs.openverse.org/",
  note: "Keyless creative-commons image search. Anonymous rate limits apply — set OPENVERSE_API_KEY to raise them.",
};

const API = "https://api.openverse.org/v1/images";

function openverseHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "User-Agent": "Pixora/1.0 (visual discovery platform)" };
  const key = process.env.OPENVERSE_API_KEY;
  if (key) headers.Authorization = `Bearer ${key}`;
  return headers;
}

interface OpenverseResult {
  id: string;
  title: string | null;
  creator: string | null;
  creator_url: string | null;
  license: string;
  license_version?: string;
  license_url: string | null;
  foreign_landing_url: string;
  url: string;
  thumbnail: string | null;
  width: number | null;
  height: number | null;
  source: string;
  category?: string | null;
  tags?: { name: string }[] | null;
}

function toItem(r: OpenverseResult): MediaItem {
  const title = r.title?.trim() || "Untitled";
  return {
    id: `openverse:${r.id}`,
    provider: "openverse",
    provider_name: r.source ? r.source.charAt(0).toUpperCase() + r.source.slice(1) : "Openverse",
    media_type: "image",
    title: title.length > 90 ? title.slice(0, 90) + "…" : title,
    thumbnail: r.thumbnail || r.url,
    preview_url: r.url,
    original_url: r.url,
    download_url: r.url,
    creator: { name: r.creator || "Unknown", url: r.creator_url || undefined },
    width: r.width || undefined,
    height: r.height || undefined,
    license: `${r.license.toUpperCase()}${r.license_version ? " " + r.license_version : ""} — Creative Commons`,
    license_url: r.license_url || "https://creativecommons.org/",
    source_page: r.foreign_landing_url,
    download_permission: true,
    tags: r.tags?.slice(0, 8).map((t) => t.name),
  };
}

export async function openverseSearch(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const search = new URLSearchParams({
    page: String(params.page || 1),
    page_size: String(Math.min(params.per_page || 20, 40)),
    mature: "false",
  });
  if (params.q) search.set("q", params.q);
  if (params.orientation === "landscape") search.set("aspect_ratio", "wide");
  if (params.orientation === "portrait") search.set("aspect_ratio", "tall");
  if (params.orientation === "square") search.set("aspect_ratio", "square");
  if (params.min_width) search.set("size", "large");
  if (params.sort === "popular") search.set("order_by", "views");
  if (params.sort === "newest") search.set("order_by", "created");

  const doFetch = () =>
    fetch(`${API}/?${search}`, {
      headers: openverseHeaders(),
      cache: "no-store",
    });

  let res = await doFetch();
  if (res.status === 400 && !params.q) {
    // provider may require a query — retry with a neutral one
    search.set("q", "featured");
    res = await doFetch();
  }
  if (res.status === 429) throw new Error("Openverse rate limit reached");
  if (!res.ok) throw new Error(`Openverse ${res.status}`);
  const data = await res.json();
  const items = (data.results || []).map(toItem);
  return {
    items,
    total: data.result_count || items.length,
    has_more: (params.page || 1) * (params.per_page || 20) < (data.result_count || 0),
  };
}

export async function openverseDetail(uuid: string): Promise<MediaItem | null> {
  const res = await fetch(`${API}/${uuid}/`, {
    headers: openverseHeaders(),
    cache: "no-store",
  });
  if (!res.ok) return null;
  return toItem(await res.json());
}
