import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Film } from "lucide-react";
import { getMediaItem, searchMedia } from "@/lib/media";
import { SaveButton, DownloadButton, itemHref } from "@/components/media-card";
import { ShareButton, ReportButton } from "@/components/share-report";
import { CreatorCard } from "@/components/creator-card";
import { SectionHeader } from "@/components/section-header";
import { EmptyState } from "@/components/states";
import { VideoPlayer } from "@/components/video-player";
import type { MediaItem } from "@/lib/media/types";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

async function getItem(id: string): Promise<MediaItem | null> {
  return getMediaItem(decodeURIComponent(id), "video");
}

async function getRelated(item: MediaItem): Promise<MediaItem[]> {
  const terms = [...(item.tags || []), ...item.title.split(/\s+/)]
    .filter((t) => t.length > 2)
    .slice(0, 4)
    .join(" ");
  try {
    const res = await searchMedia({ q: terms || item.title, type: "video", per_page: 14 });
    return res.items.filter((x) => x.id !== item.id).slice(0, 12);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) return { title: "Video not found" };
  return {
    title: item.title,
    description: item.description || `${item.title} — free video by ${item.creator.name} on ${item.provider_name}.`,
    openGraph: { title: item.title, images: [{ url: item.preview_url || item.thumbnail }] },
  };
}

export default async function VideoDetailPage({ params }: Props) {
  const { id } = await params;
  const item = await getItem(id);

  if (!item || item.media_type !== "video") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon={<Film size={24} />}
          title="Video not found"
          description="This video may have been removed by its source, or the link is invalid."
          action={
            <Link href="/videos" className="h-11 px-6 inline-flex items-center rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover">
              Browse videos
            </Link>
          }
        />
      </div>
    );
  }

  const related = await getRelated(item);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-6">
      <Link
        href="/videos"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink mb-4"
      >
        <ArrowLeft size={16} /> Back to videos
      </Link>

      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-6 items-start">
        <div>
          <VideoPlayer item={item} />

          <div className="mt-5 rounded-2xl border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {item.provider_name} · Video
                </span>
                <h1 className="text-xl font-extrabold tracking-tight mt-1 break-words">{item.title}</h1>
              </div>
              <SaveButton item={item} className="!w-10 !h-10 shrink-0" />
            </div>

            {item.description && <p className="text-sm text-muted mt-3 leading-relaxed">{item.description}</p>}

            <div className="flex flex-wrap gap-2 mt-5">
              <DownloadButton item={item} variant="block" />
              <ShareButton item={item} />
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <CreatorCard item={item} />
          <div className="px-1">
            <ReportButton item={item} />
          </div>
        </aside>
      </div>

      <section className="mt-12">
        <SectionHeader title="Related videos" href={`/search?q=${encodeURIComponent(item.title)}&type=video`} />
        {related.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((x) => (
              <Link key={x.id} href={itemHref(x)} className="group">
                <div className="relative rounded-2xl overflow-hidden border border-line bg-surface aspect-video">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={x.thumbnail || x.preview_url}
                    alt={x.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="text-sm font-semibold mt-2 truncate">{x.title}</p>
                <p className="text-xs text-muted truncate">{x.creator.name}</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">No related videos available right now.</p>
        )}
      </section>
    </div>
  );
}
