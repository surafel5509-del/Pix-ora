import type { MediaItem, MediaType, ProviderStatus, SearchParams } from "../types";

export const PIXABAY_KEY = process.env.PIXABAY_API_KEY || "";

export const pixabayStatus: ProviderStatus = {
  id: "pixabay",
  name: "Pixabay",
  media: ["image", "video"],
  configured: !!PIXABAY_KEY,
  keyless: false,
  docs: "https://pixabay.com/api/docs/",
  note: "Set PIXABAY_API_KEY to enable Pixabay's library of images and videos.",
};

const API = "https://pixabay.com/api";

interface PixabayHit {
  id: number;
  pageURL: string;
  type: string;
  tags: string;
  previewURL: string;
  webformatURL?: string;
  largeImageURL?: string;
  fullHDURL?: string;
  imageWidth?: number;
  imageHeight?: number;
  duration?: number;
  videos?: Record<string, { url: string; width: number; height: number; size?: number }>;
  user_id: number;
  user: string;
  userImageURL?: string;
}

function hitToImage(h: PixabayHit): MediaItem {
  const original = h.largeImageURL || h.webformatURL || h.previewURL;
  return {
    id: `pixabay:${h.id}`,
    provider: "pixabay",
    provider_name: "Pixabay",
    media_type: "image",
    title: h.tags ? h.tags.split(",")[0].trim() : "Untitled image",
    description: h.tags,
    thumbnail: h.webformatURL || h.previewURL,
    preview_url: h.largeImageURL || h.webformatURL || h.previewURL,
    original_url: original,
    download_url: original,
    creator: { name: h.user, url: `https://pixabay.com/users/${h.user}-${h.user_id}/` },
    width: h.imageWidth,
    height: h.imageHeight,
    license: "Pixabay Content License — free for commercial use, no attribution required",
    license_url: "https://pixabay.com/service/terms/",
    source_page: h.pageURL,
    download_permission: true,
    tags: h.tags.split(",").map((t) => t.trim()),
  };
}

function hitToVideo(h: PixabayHit): MediaItem {
  const v = h.videos || {};
  const pick = (o?: { url: string; width: number; height: number }) => o;
  const large = pick(v.large);
  const medium = pick(v.medium);
  const small = pick(v.small);
  const resolutions = [large, medium, small]
    .filter((x): x is NonNullable<typeof x> => !!x && !!x.url)
    .map((x) => ({
      label: x.height >= 2160 ? "4K" : x.height >= 1080 ? "1080p" : x.height >= 720 ? "720p" : `${x.height}p`,
      url: x.url,
      width: x.width,
      height: x.height,
    }));
  const best = resolutions[0];
  return {
    id: `pixabay:${h.id}`,
    provider: "pixabay",
    provider_name: "Pixabay",
    media_type: "video",
    title: h.tags ? h.tags.split(",")[0].trim() : "Untitled video",
    description: h.tags,
    thumbnail: h.previewURL,
    preview_url: h.previewURL,
    original_url: best?.url || h.pageURL,
    download_url: best?.url,
    resolutions,
    creator: { name: h.user, url: `https://pixabay.com/users/${h.user}-${h.user_id}/` },
    duration: h.duration,
    license: "Pixabay Content License — free for commercial use, no attribution required",
    license_url: "https://pixabay.com/service/terms/",
    source_page: h.pageURL,
    download_permission: true,
    tags: h.tags.split(",").map((t) => t.trim()),
  };
}

export async function pixabaySearchImages(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const search = new URLSearchParams({ key: PIXABAY_KEY, image_type: "photo", safesearch: "true" });
  if (params.q) search.set("q", params.q);
  search.set("page", String(params.page || 1));
  search.set("per_page", String(Math.min(params.per_page || 20, 200)));
  if (params.orientation === "landscape") search.set("orientation", "horizontal");
  if (params.orientation === "portrait") search.set("orientation", "vertical");
  if (params.min_width) search.set("min_width", String(params.min_width));
  if (params.min_height) search.set("min_height", String(params.min_height));
  if (params.sort === "popular") search.set("order", "popular");
  if (params.sort === "newest") search.set("order", "latest");

  const res = await fetch(`${API}/?${search}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Pixabay images ${res.status}`);
  const data = await res.json();
  const items = (data.hits || []).map(hitToImage);
  return { items, total: data.totalHits || 0, has_more: (params.page || 1) * 20 < (data.totalHits || 0) };
}

export async function pixabaySearchVideos(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const search = new URLSearchParams({ key: PIXABAY_KEY, safesearch: "true" });
  if (params.q) search.set("q", params.q);
  search.set("page", String(params.page || 1));
  search.set("per_page", String(Math.min(params.per_page || 15, 200)));
  if (params.orientation === "landscape") search.set("orientation", "horizontal");
  if (params.orientation === "portrait") search.set("orientation", "vertical");
  if (params.sort === "popular") search.set("order", "popular");
  if (params.sort === "newest") search.set("order", "latest");

  const res = await fetch(`${API}/videos/?${search}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Pixabay videos ${res.status}`);
  const data = await res.json();
  const items = (data.hits || []).map(hitToVideo);
  return { items, total: data.totalHits || 0, has_more: (params.page || 1) * 15 < (data.totalHits || 0) };
}
