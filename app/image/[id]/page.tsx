import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getMediaItem, searchMedia } from "@/lib/media";
import { SaveButton, DownloadButton, itemHref } from "@/components/media-card";
import { ShareButton, ReportButton } from "@/components/share-report";
import { CreatorCard } from "@/components/creator-card";
import { SectionHeader } from "@/components/section-header";
import { EmptyState } from "@/components/states";
import type { MediaItem } from "@/lib/media/types";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

async function getItem(id: string): Promise<MediaItem | null> {
  const decoded = decodeURIComponent(id);
  const item = await getMediaItem(decoded, "image");
  if (item && item.media_type !== "image") return item;
  return item;
}

async function getRelated(item: MediaItem): Promise<MediaItem[]> {
  const terms = [...(item.tags || []), ...item.title.split(/\s+/)]
    .filter((t) => t.length > 2)
    .slice(0, 4)
    .join(" ");
  try {
    const res = await searchMedia({ q: terms || item.title, type: "image", per_page: 14 });
    return res.items.filter((x) => x.id !== item.id).slice(0, 12);
  } catch {
    return [];
  }
}

async function getMoreFromCreator(item: MediaItem): Promise<MediaItem[]> {
  if (!item.creator.name || item.creator.name === "Unknown") return [];
  try {
    const res = await searchMedia({ q: item.creator.name, type: "image", per_page: 8 });
    return res.items.filter((x) => x.id !== item.id && x.creator.name === item.creator.name).slice(0, 6);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) return { title: "Image not found" };
  return {
    title: item.title,
    description: item.description || `${item.title} — free ${item.media_type} by ${item.creator.name} on ${item.provider_name}.`,
    openGraph: { title: item.title, images: [{ url: item.preview_url }] },
  };
}

export default async function ImageDetailPage({ params }: Props) {
  const { id } = await params;
  const item = await getItem(id);

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title="Image not found"
          description="This image may have been removed by its source, or the link is invalid."
          action={
            <Link href="/images" className="h-11 px-6 inline-flex items-center rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover">
              Browse images
            </Link>
          }
        />
      </div>
    );
  }

  const [related, fromCreator] = await Promise.all([getRelated(item), getMoreFromCreator(item)]);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-6">
      <Link
        href="/images"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink mb-4"
      >
        <ArrowLeft size={16} /> Back to images
      </Link>

      <div className="grid lg:grid-cols-[1.7fr_1fr] gap-6 items-start">
        {/* preview */}
        <div className="rounded-3xl border border-line bg-surface overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.preview_url || item.thumbnail}
            alt={item.title}
            className="w-full max-h-[78vh] object-contain bg-[repeating-conic-gradient(#f5f5f5_0_25%,#fff_0_50%)] bg-[length:22px_22px]"
            decoding="async"
          />
        </div>

        {/* sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {item.provider_name} · Image
                </span>
                <h1 className="text-xl font-extrabold tracking-tight mt-1 break-words">{item.title}</h1>
              </div>
              <SaveButton item={item} className="!w-10 !h-10 shrink-0" />
            </div>

            {item.description && item.description !== item.title && (
              <p className="text-sm text-muted leading-relaxed mt-3">{item.description}</p>
            )}

            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3.5">
                {item.tags.slice(0, 10).map((t) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}&type=image`}
                    className="text-[12px] px-2.5 py-1 rounded-full bg-surface border border-line hover:border-brand-hover"
                  >
                    {t}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-5">
              <DownloadButton item={item} variant="block" />
              <ShareButton item={item} />
            </div>
          </div>

          <CreatorCard item={item} />

          <div className="px-1">
            <ReportButton item={item} />
          </div>
        </aside>
      </div>

      {fromCreator.length > 0 && (
        <section className="mt-12">
          <SectionHeader title={`More from ${item.creator.name}`} />
          <div className="masonry">
            {fromCreator.map((x) => (
              <RelatedCard key={x.id} item={x} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <SectionHeader title="Related images" href={`/search?q=${encodeURIComponent(item.title)}&type=image`} />
        {related.length ? (
          <div className="masonry">
            {related.map((x) => (
              <RelatedCard key={x.id} item={x} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">No related images available right now.</p>
        )}
      </section>
    </div>
  );
}

function RelatedCard({ item }: { item: MediaItem }) {
  return (
    <Link
      href={itemHref(item)}
      className="block rounded-2xl overflow-hidden border border-line bg-surface group"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.thumbnail}
        alt={item.title}
        loading="lazy"
        decoding="async"
        className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <div className="px-3 py-2.5">
        <p className="text-[13px] font-semibold truncate">{item.title}</p>
        <p className="text-[11.5px] text-muted truncate">{item.creator.name}</p>
      </div>
    </Link>
  );
}
