export type MediaType = "image" | "video";

export interface Creator {
  name: string;
  url?: string;
}

export interface Resolution {
  label: string;
  url: string;
  width?: number;
  height?: number;
  quality?: string;
}

export interface MediaItem {
  /** Composite id: `provider:rawId` */
  id: string;
  provider: string;
  provider_name: string;
  media_type: MediaType;
  title: string;
  description?: string;
  thumbnail: string;
  /** Larger preview image / video poster */
  preview_url: string;
  /** Full-resolution image or the video file */
  original_url: string;
  /** Direct downloadable file, when the license/API permits */
  download_url?: string;
  creator: Creator;
  width?: number;
  height?: number;
  duration?: number;
  fps?: number;
  resolutions?: Resolution[];
  license: string;
  license_url?: string;
  source_page: string;
  download_permission: boolean;
  tags?: string[];
  color?: string;
}

export interface MediaSearchResult {
  items: MediaItem[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
  /** Which providers answered */
  providers: string[];
  /** Providers that failed or are not configured */
  degraded?: { provider: string; reason: string }[];
}

export interface SearchParams {
  q?: string;
  type?: MediaType | "all";
  page?: number;
  per_page?: number;
  orientation?: "landscape" | "portrait" | "square";
  color?: string;
  min_width?: number;
  min_height?: number;
  min_duration?: number;
  max_duration?: number;
  min_height_px?: number; // video resolution filter (min vertical pixels)
  sort?: "relevance" | "popular" | "newest";
}

export interface ProviderStatus {
  id: string;
  name: string;
  media: MediaType[];
  configured: boolean;
  keyless: boolean;
  docs: string;
  note?: string;
}
