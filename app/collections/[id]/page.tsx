import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Images, Lock, Globe } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { MediaCard } from "@/components/media-card";
import { EmptyState } from "@/components/states";
import { CollectionActions } from "@/components/collection-actions";
import type { MediaItem } from "@/lib/media/types";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

function rowToMedia(r: Record<string, unknown>): MediaItem {
  return {
    id: String(r.media_id),
    provider: String(r.provider),
    provider_name: String(r.provider),
    media_type: r.media_type === "video" ? "video" : "image",
    title: String(r.title || "Untitled"),
    thumbnail: String(r.thumbnail || ""),
    preview_url: String(r.preview_url || r.thumbnail || ""),
    original_url: String(r.original_url || ""),
    creator: { name: String(r.creator_name || "Unknown") },
    license: "See source",
    source_page: String(r.source_page || "#"),
    download_permission: true,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("collections").select("name, description").eq("id", id).maybeSingle();
  if (!data) return { title: "Collection" };
  return { title: data.name, description: data.description || `Collection on Pixora` };
}

export default async function CollectionDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: collection } = await supabase
    .from("collections")
    .select("*, profiles(username, full_name, avatar_url)")
    .eq("id", id)
    .maybeSingle();

  if (!collection) notFound();

  const isOwner = !!user && collection.owner_id === user.id;
  if (!collection.is_public && !isOwner) notFound();

  const { data: items } = await supabase
    .from("collection_items")
    .select("*")
    .eq("collection_id", id)
    .order("created_at", { ascending: false });

  const owner = collection.profiles as { username: string; full_name: string | null } | null;

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <Link
        href="/collections"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink mb-5"
      >
        <ArrowLeft size={16} /> Back to your library
      </Link>

      {/* header */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 md:px-10 py-8 mb-8">
        <div className="absolute -top-16 -right-8 w-56 h-56 rounded-full bg-brand-soft blur-2xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-muted bg-white border border-line rounded-full px-2.5 py-1">
              {collection.is_public ? <Globe size={12} /> : <Lock size={12} />}
              {collection.is_public ? "Public collection" : "Private collection"}
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight mt-2.5">{collection.name}</h1>
            {collection.description && (
              <p className="text-muted mt-2 max-w-2xl">{collection.description}</p>
            )}
            <p className="text-[13px] text-muted mt-3">
              {(collection.item_count as number) ?? (items?.length ?? 0)} items ·{" "}
              {owner && (
                <>
                  by{" "}
                  <Link href={`/profile/${owner.username}`} className="font-semibold text-ink hover:text-brand-hover">
                    {owner.full_name || `@${owner.username}`}
                  </Link>{" "}
                  ·{" "}
                </>
              )}
              created {timeAgo(collection.created_at)}
            </p>
          </div>

          {isOwner && <CollectionActions collection={collection} />}
        </div>
      </div>

      {/* items */}
      {items && items.length > 0 ? (
        <div className="masonry">
          {items.map((row) => (
            <MediaCard key={row.id} item={rowToMedia(row)} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Images size={24} />}
          title="This collection is empty"
          description={
            isOwner
              ? "Browse visuals and use the folder button on any card to add it here."
              : "Nothing has been added yet."
          }
          action={
            <Link href="/explore" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center">
              Explore visuals
            </Link>
          }
        />
      )}
    </div>
  );
}
