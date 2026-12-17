import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe, Link as LinkIcon, CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/states";
import { MediaCard } from "@/components/media-card";
import { FollowButton } from "@/components/follow-button";
import { EditProfile } from "@/components/edit-profile";
import type { MediaItem } from "@/lib/media/types";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ username: string }>;
}

async function getProfile(username: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) return { title: "Profile not found" };
  return {
    title: `${profile.full_name || profile.username} (@${profile.username})`,
    description: profile.bio || `@${profile.username} on Pixora — discover their saved visuals and collections.`,
  };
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

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isOwn = !!user && user.id === profile.id;

  const [collectionsRes, followersRes, followingRes, savedRes] = await Promise.all([
    supabase
      .from("collections")
      .select("id, name, description, item_count, cover_thumbnail, is_public")
      .eq("owner_id", profile.id)
      .eq("is_public", true)
      .order("item_count", { ascending: false })
      .limit(12),
    supabase.from("follows").select("follower_id", { count: "exact", head: true }).eq("following_id", profile.id),
    supabase.from("follows").select("following_id", { count: "exact", head: true }).eq("follower_id", profile.id),
    isOwn
      ? supabase.from("favorites").select("*").eq("user_id", profile.id).order("created_at", { ascending: false }).limit(24)
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
  ]);

  const collections = collectionsRes.data ?? [];
  const saved = (savedRes.data ?? []) as Record<string, unknown>[];

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      {/* header card */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-6 md:px-10 py-9 mb-8">
        <div className="absolute -top-20 -right-10 w-64 h-64 rounded-full bg-brand-soft blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-brand border-2 border-white shadow-soft grid place-items-center text-3xl font-extrabold shrink-0 overflow-hidden">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              (profile.full_name || profile.username).charAt(0).toUpperCase()
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight truncate">
                {profile.full_name || profile.username}
              </h1>
              {profile.plan !== "free" && (
                <span className="text-[11px] font-bold uppercase tracking-wide bg-brand text-ink px-2.5 py-1 rounded-full">
                  Pixora {profile.plan}
                </span>
              )}
              {profile.role === "admin" && (
                <span className="text-[11px] font-bold uppercase tracking-wide bg-ink text-white px-2.5 py-1 rounded-full">
                  Admin
                </span>
              )}
            </div>
            <p className="text-muted text-sm mt-1">@{profile.username}</p>
            {profile.bio && <p className="text-sm mt-2.5 max-w-2xl leading-relaxed">{profile.bio}</p>}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px] text-muted mt-3">
              <span>
                <strong className="text-ink">{followersRes.count ?? 0}</strong> followers
              </span>
              <span>
                <strong className="text-ink">{followingRes.count ?? 0}</strong> following
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={14} /> Joined {new Date(profile.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              </span>
              {profile.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-brand-hover font-medium"
                >
                  <LinkIcon size={14} /> {profile.website.replace(/^https?:\/\//, "").slice(0, 40)}
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-2.5 shrink-0">
            {isOwn ? (
              <EditProfile profile={profile} />
            ) : user ? (
              <FollowButton targetId={profile.id} targetUsername={profile.username} />
            ) : (
              <Link
                href={`/login?next=/profile/${profile.username}`}
                className="h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center hover:bg-black"
              >
                Follow
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* public collections */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-extrabold">Collections</h2>
          <span className="text-[13px] text-muted inline-flex items-center gap-1.5">
            <Globe size={14} /> Public
          </span>
        </div>
        {collections.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {collections.map((c) => (
              <Link
                key={c.id}
                href={`/collections/${c.id}`}
                className="group rounded-2xl border border-line bg-white overflow-hidden hover:shadow-soft transition-all"
              >
                <div className="h-32 bg-gradient-to-br from-brand-soft to-brand/20 overflow-hidden">
                  {c.cover_thumbnail && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.cover_thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                  )}
                </div>
                <div className="p-4">
                  <p className="font-bold text-sm truncate">{c.name}</p>
                  <p className="text-[12.5px] text-muted">{c.item_count} items</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">No public collections yet.</p>
        )}
      </section>

      {/* own saved media */}
      {isOwn && (
        <section>
          <h2 className="text-lg md:text-xl font-extrabold mb-4">Saved visuals</h2>
          {saved.length ? (
            <div className="masonry">
              {saved.map((f) => (
                <MediaCard key={String(f.media_id)} item={rowToMedia(f)} />
              ))}
            </div>
          ) : (
            <EmptyState title="Nothing saved yet" description="Save visuals with the heart button to build your library." />
          )}
        </section>
      )}
    </div>
  );
}
