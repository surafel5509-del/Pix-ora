import type { MediaItem, MediaType, ProviderStatus, SearchParams } from "../types";

/** Wikimedia Commons — keyless images & videos via the MediaWiki API. */

export const commonsStatus: ProviderStatus = {
  id: "commons",
  name: "Wikimedia Commons",
  media: ["image", "video"],
  configured: true,
  keyless: true,
  docs: "https://www.mediawiki.org/wiki/API:Main_page",
  note: "Keyless freely-licensed images and videos from Wikimedia Commons.",
};

const API = "https://commons.wikimedia.org/w/api.php";

interface ExtMeta {
  ImageDescription?: { value: string };
  ObjectName?: { value: string };
  Artist?: { value: string };
  LicenseShortName?: { value: string };
  LicenseUrl?: { value: string };
  Credit?: { value: string };
  Categories?: { value: string };
}

interface WikiPage {
  pageid: number;
  title: string;
  ns: number;
  imageinfo?: {
    url: string;
    descriptionurl: string;
    width?: number;
    height?: number;
    mime?: string;
    thumburl?: string;
    thumbwidth?: number;
    thumbheight?: number;
    extmetadata?: ExtMeta;
  }[];
  videoinfo?: {
    url: string;
    mime?: string;
    width?: number;
    height?: number;
    duration?: number;
    derivatives?: { src: string; type: string; width?: number; height?: number; transcodekey?: string }[];
  }[];
}

function stripHtml(html?: string) {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function pageToItem(page: WikiPage, type: MediaType): MediaItem | null {
  const info = page.imageinfo?.[0];
  const vinfo = page.videoinfo?.[0];
  if (!info && !vinfo) return null;
  const meta = info?.extmetadata || {};
  const rawTitle = (meta.ObjectName?.value || page.title.replace(/^File:/, "")).trim();
  const title = stripHtml(rawTitle) || page.title.replace(/^File:/, "").replace(/\.\w+$/, "");
  const description = stripHtml(meta.ImageDescription?.value || "").slice(0, 500);
  const creator = stripHtml(meta.Artist?.value) || "Wikimedia Commons";
  const license = stripHtml(meta.LicenseShortName?.value) || "See license";
  const licenseUrl = meta.LicenseUrl?.value;
  const pageUrl = info?.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`;
  const thumb = info?.thumburl || info?.url || vinfo?.url;
  const isVideo = type === "video" || (vinfo && (vinfo.mime || "").startsWith("video/"));

  if (isVideo) {
    const derivatives = (vinfo?.derivatives || [])
      .filter((d) => d.src && (d.type || "").startsWith("video/"))
      .map((d) => ({
        label: d.height ? (d.height >= 2160 ? "4K" : d.height >= 1080 ? "1080p" : d.height >= 720 ? "720p" : `${d.height}p`) : "source",
        url: d.src,
        width: d.width,
        height: d.height,
        quality: d.transcodekey,
      }));
    const original = { label: "Original", url: vinfo?.url || "", width: vinfo?.width, height: vinfo?.height };
    const resolutions = [...derivatives, original].filter((r) => r.url);
    return {
      id: `commons:${page.pageid}`,
      provider: "commons",
      provider_name: "Wikimedia Commons",
      media_type: "video",
      title,
      description: description || undefined,
      thumbnail: thumb || "",
      preview_url: thumb || "",
      original_url: resolutions[0]?.url || vinfo?.url || "",
      download_url: vinfo?.url,
      resolutions,
      creator: { name: creator },
      width: vinfo?.width,
      height: vinfo?.height,
      duration: vinfo?.duration,
      license: `${license} — via Wikimedia Commons`,
      license_url: licenseUrl || "https://commons.wikimedia.org/wiki/Commons:Licensing",
      source_page: pageUrl,
      download_permission: true,
      tags: (meta.Categories?.value || "").split(",").map((c) => c.trim()).filter(Boolean).slice(0, 8),
    };
  }

  return {
    id: `commons:${page.pageid}`,
    provider: "commons",
    provider_name: "Wikimedia Commons",
    media_type: "image",
    title,
    description: description || undefined,
    thumbnail: thumb || info!.url,
    preview_url: info!.url,
    original_url: info!.url,
    download_url: info!.url,
    creator: { name: creator },
    width: info?.width,
    height: info?.height,
    license: `${license} — via Wikimedia Commons`,
    license_url: licenseUrl || "https://commons.wikimedia.org/wiki/Commons:Licensing",
    source_page: pageUrl,
    download_permission: true,
    tags: (meta.Categories?.value || "").split(",").map((c) => c.trim()).filter(Boolean).slice(0, 8),
  };
}

async function wikiQuery(params: Record<string, string>): Promise<{ pages: WikiPage[]; total?: number }> {
  const search = new URLSearchParams({ format: "json", formatversion: "2", origin: "*", ...params });
  const res = await fetch(`${API}?${search}`, {
    headers: { "User-Agent": "Pixora/1.0 (visual discovery platform)" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Commons ${res.status}`);
  const data = await res.json();
  const pages: WikiPage[] = data.query?.pages || [];
  return { pages, total: data.query?.searchinfo?.totalhits };
}

export async function commonsSearch(params: SearchParams): Promise<{ items: MediaItem[]; total: number; has_more: boolean }> {
  const type: MediaType = params.type === "video" ? "video" : "image";
  const filetype = type === "video" ? "filetype:video" : "filetype:bitmap";
  const q = params.q ? `${params.q} ${filetype}` : filetype;
  const perPage = Math.min(params.per_page || 24, 50);

  const query: Record<string, string> = {
    action: "query",
    generator: "search",
    gsrsearch: q,
    gsrnamespace: "6",
    gsrlimit: String(perPage),
    prop: type === "video" ? "imageinfo|videoinfo" : "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "900",
  };
  if (type === "video") {
    query.viprop = "url|derivatives|mime|size|duration";
    query.viurlwidth = "900";
  }

  const { pages, total } = await wikiQuery(query);
  const items = pages.map((p) => pageToItem(p, type)).filter((x): x is MediaItem => !!x);
  const offset = (params.page || 1) * perPage;
  return {
    items,
    total: total ?? items.length,
    has_more: !!total ? offset < total : items.length === perPage,
  };
}

export async function commonsDetail(id: string, type: MediaType): Promise<MediaItem | null> {
  const isPageId = /^\d+$/.test(id);
  const query: Record<string, string> = {
    action: "query",
    ...(isPageId ? { pageids: id } : { titles: id.startsWith("File:") ? id : `File:${id}` }),
    prop: type === "video" ? "imageinfo|videoinfo" : "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1400",
  };
  if (type === "video") {
    query.viprop = "url|derivatives|mime|size|duration";
    query.viurlwidth = "1400";
  }
  const { pages } = await wikiQuery(query);
  if (!pages.length) return null;
  return pageToItem(pages[0], type);
}
