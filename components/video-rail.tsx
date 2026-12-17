import Link from "next/link";
import { Play } from "lucide-react";
import type { MediaItem } from "@/lib/media/types";
import { formatDuration } from "@/lib/utils";
import { SaveButton, DownloadButton } from "./media-card";
import { EmptyState } from "./states";
import { Clapperboard } from "lucide-react";

export function VideoRail({ items }: { items: MediaItem[] }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={<Clapperboard size={24} />}
        title="No videos in this feed"
        description="Connect a video provider (Pexels or Pixabay) or try again shortly."
        action={
          <Link href="/videos" className="h-11 px-6 inline-flex items-center rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover">
            Browse videos
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article key={item.id} className="group">
          <Link
            href={`/video/${encodeURIComponent(item.id)}`}
            className="relative block rounded-2xl overflow-hidden border border-line bg-surface aspect-video"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.thumbnail || item.preview_url}
              alt={item.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="w-12 h-12 rounded-full bg-white/90 grid place-items-center shadow-lift scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all">
                <Play size={20} className="text-ink ml-0.5" fill="currentColor" />
              </span>
            </span>
            <span className="absolute bottom-2 right-2 bg-black/70 backdrop-blur text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">
              {formatDuration(item.duration)}
            </span>
            <span className="absolute top-2.5 right-2.5 flex gap-2">
              <SaveButton item={item} />
              <DownloadButton item={item} />
            </span>
          </Link>
          <div className="mt-2.5 px-1">
            <p className="text-sm font-semibold truncate">{item.title}</p>
            <p className="text-xs text-muted truncate">
              {item.creator.name} · {item.provider_name}
              {item.height ? ` · ${item.height >= 1080 ? "1080p+" : item.height + "p"}` : ""}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}
