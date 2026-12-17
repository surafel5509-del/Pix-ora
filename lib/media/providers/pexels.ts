import type { MediaItem, MediaType, ProviderStatus, SearchParams } from "../types";

export const PEXELS_KEY = process.env.PEXELS_API_KEY || "";

export const pexelsStatus: ProviderStatus = {
  id: "pexels",
  name: "Pexels",
  media: ["image", "video"],
  configured: !!PEXELS_KEY,
  keyless: false,
  docs: "https://www.pexels.com/api/",
  note: "Set PEXELS_API_KEY to enable millions of curated photos and videos.",
};

const API = "https://api.pexels.com";

function headers() {
  return { Authorization: PEXELS_KEY };
}

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  avg_color?: string;
  alt?: string;
  src: Record<string, string>;
}

interface PexelsVideoFile {
  id: number;
  quality: string;
  file_type: string;
  width: number;
  height: number;
  link: string;
}

interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  url: string;
  image: string;
  video_files: PexelsVideoFile[];
  user: { id: number; name: string; url: string };
}

function photoToItem(p: PexelsPhoto): MediaItem {
  return {
    id: `pexels:${p.id}`,
    provider: "pexels",
    provider_name: "Pexels",
    media_type: "image",
    title: p.alt || "Untitled photo",
    description: p.alt || undefined,
    thumbnail: p.src.medium || p.src.small,
    preview_url: p.src.large2x || p.src.large,
    original_url: p.src.original,
    download_url: p.src.original,
    creator: { name: p.photographer, url: p.photographer_url },
    width: p.width,
    height: p.height,
    license: "Pexels License — free to use, no attribution required",
    license_url: "https://www.pexels.com/license/",
    source_page: p.url,
    download_permission: true,
    color: p.avg_color,
  };
}

function videoToItem(v: PexelsVideo): MediaItem {
  const sorted = [...v.video_files].sort((a, b) => b.height - a.height);
  const best = sorted[0];
  const res = sorted
    .filter((f) => f.link)
    .map((f) => ({
      label: f.height >= 2160 ? "4K" : f.height >= 1080 ? "1080p" : f.height >= 720 ? "720p" : `${f.height}p`,
      url: f.link,
      width: f.width,
      height: f.height,
      quality: f.quality,
    }));
  return {
    id: `pexels:${v.id}`,
    provider: "pexels",
    provider_name: "Pexels",
    media_type: "video",
    title: `Video by ${v.user.name}`,
    thumbnail: v.image,
    preview_url: v.image,
    original_url: best?.link || v.url,
    download_url: best?.link,
    resolutions: res,
    creator: { name: v.user.name, url: v.user.url },
    width: v.width,
    height: v.height,
    duration: v.duration,
    license: "Pexels License — free to use, no attribution required",
    license_url: "https://www.pexels.com/license/",
    source_page: v.url,
    download_permission: true,
  };
}

export async function pexelsSearchImages(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const search = new URLSearchParams({
    page: String(params.page || 1),
    per_page: String(Math.min(params.per_page || 24, 80)),
  });
  if (params.q) search.set("query", params.q);
  if (params.orientation) search.set("orientation", params.orientation);
  if (params.color) search.set("color", params.color);

  const res = await fetch(`${API}/v1/search?${search}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`Pexels images ${res.status}`);
  const data = await res.json();
  const items: MediaItem[] = (data.photos || []).map(photoToItem);
  return { items, total: data.total_results || items.length, has_more: (params.page || 1) * items.length < (data.total_results || 0) };
}

export async function pexelsCuratedImages(page = 1, perPage = 24): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const res = await fetch(`${API}/v1/curated?per_page=${perPage}&page=${page}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`Pexels curated ${res.status}`);
  const data = await res.json();
  const items: MediaItem[] = (data.photos || []).map(photoToItem);
  return { items, total: data.total_results || items.length, has_more: page * items.length < (data.total_results || 0) };
}

export async function pexelsSearchVideos(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const search = new URLSearchParams({
    page: String(params.page || 1),
    per_page: String(Math.min(params.per_page || 15, 80)),
  });
  if (params.q) search.set("query", params.q);
  if (params.orientation && params.orientation !== "square") search.set("orientation", params.orientation);

  const res = await fetch(`${API}/videos/search?${search}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`Pexels videos ${res.status}`);
  const data = await res.json();
  const items: MediaItem[] = (data.videos || []).map(videoToItem);
  return { items, total: data.total_results || items.length, has_more: (params.page || 1) * items.length < (data.total_results || 0) };
}

export async function pexelsDetail(id: string, type: MediaType): Promise<MediaItem | null> {
  if (type === "image") {
    const res = await fetch(`${API}/v1/photos/${id}`, { headers: headers(), cache: "no-store" });
    if (!res.ok) return null;
    return photoToItem(await res.json());
  }
  const res = await fetch(`${API}/videos/videos/${id}`, { headers: headers(), cache: "no-store" });
  if (!res.ok) return null;
  return videoToItem(await res.json());
}
