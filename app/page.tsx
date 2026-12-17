import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Layers, Bookmark, Download, Sparkles } from "lucide-react";
import { Hero } from "@/components/hero";
import { MediaCard } from "@/components/media-card";
import { SectionHeader } from "@/components/section-header";
import { LoadingGrid, ProviderOffline } from "@/components/states";
import { searchMedia } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { CategoryCards } from "@/components/category-cards";
import { VideoRail } from "@/components/video-rail";
import type { MediaItem } from "@/lib/media/types";

export const dynamic = "force-dynamic";

async function getHomeData() {
  const [images, videos] = await Promise.allSettled([
    searchMedia({ type: "image", per_page: 30 }),
    searchMedia({ type: "video", per_page: 9 }),
  ]);
  return {
    images: images.status === "fulfilled" ? images.value.items : [],
    videos: videos.status === "fulfilled" ? videos.value.items : [],
    error:
      images.status === "rejected" && videos.status === "rejected"
        ? images.status === "rejected"
          ? (images.reason as Error).message
          : undefined
        : undefined,
  };
}

async function getCategories() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("slug, name, description, query, icon, position")
      .order("position");
    return data ?? [];
  } catch {
    return [];
  }
}

async function getFeaturedCollections() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("collections")
      .select("id, name, description, cover_thumbnail, item_count, is_public, owner_id, profiles(username, full_name)")
      .eq("is_public", true)
      .order("item_count", { ascending: false })
      .limit(6);
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [data, categories, collections] = await Promise.all([
    getHomeData(),
    getCategories(),
    getFeaturedCollections(),
  ]);

  const trendingImages = data.images.slice(0, 16);
  const restImages = data.images.slice(16);

  // Curated collections derived from real categories when no public collections exist yet
  const curated = categories.slice(0, 6).map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    href: `/categories/${c.slug}`,
  }));

  const creators = new Map<string, { name: string; url?: string; items: MediaItem[] }>();
  data.images.slice(0, 30).forEach((i) => {
    const key = i.creator.name + (i.creator.url || "");
    if (!creators.has(key)) creators.set(key, { name: i.creator.name, url: i.creator.url, items: [] });
    creators.get(key)!.items.push(i);
  });
  const topCreators = [...creators.values()].sort((a, b) => b.items.length - a.items.length).slice(0, 6);

  return (
    <>
      <Hero collage={trendingImages} />

      {/* ---- value props ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-10 grid gap-4 sm:grid-cols-3">
        {[
          { icon: Sparkles, title: "Real sources only", text: "Every result comes from authorized media APIs — never scraped or uploaded." },
          { icon: Layers, title: "Unified search", text: "One intelligent search across images and videos, with advanced filters." },
          { icon: Download, title: "Authorized downloads", text: "Download what the license permits, with clear attribution and history." },
        ].map((f) => (
          <div key={f.title} className="flex gap-3.5 items-start rounded-2xl border border-line bg-white p-5">
            <span className="w-10 h-10 rounded-xl bg-brand-soft grid place-items-center shrink-0">
              <f.icon size={18} />
            </span>
            <div>
              <h3 className="text-sm font-bold">{f.title}</h3>
              <p className="text-[13.5px] text-muted leading-relaxed mt-1">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ---- categories ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-6">
        <SectionHeader title="Popular categories" href="/categories" />
        <CategoryCards categories={categories} />
      </section>

      {/* ---- trending images ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
        <SectionHeader title="Trending images" href="/images" />
        {data.error ? (
          <ProviderOffline description={data.error} />
        ) : (
          <div className="masonry">
            {trendingImages.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        )}
        {restImages.length > 0 && (
          <div className="masonry mt-4">
            {restImages.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* ---- trending videos ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
        <SectionHeader title="Trending videos" href="/videos" />
        <Suspense fallback={<LoadingGrid count={6} />}>
          <VideoRail items={data.videos} />
        </Suspense>
      </section>

      {/* ---- featured collections ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
        <SectionHeader
          title="Featured collections"
          href={collections.length ? "/collections" : "/categories"}
          actionLabel={collections.length ? "View all" : "Browse categories"}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(collections.length
            ? collections.map((c) => ({
                href: `/collections/${c.id}`,
                name: c.name,
                description: c.description || `${c.item_count} items`,
                image: c.cover_thumbnail,
                meta: `@${(c.profiles as { username?: string } | null)?.username ?? "pixora"}`,
              }))
            : curated.map((c) => ({
                href: c.href,
                name: c.name,
                description: c.description || "Curated visuals",
                image: undefined,
                meta: "Curated",
              }))
          ).map((col) => (
            <Link
              key={col.href + col.name}
              href={col.href}
              className="group relative rounded-2xl overflow-hidden border border-line bg-surface aspect-[16/10] transition-shadow hover:shadow-lift"
            >
              {col.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={col.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-brand-soft via-white to-brand/25" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-0 p-4">
                <p className="text-white font-bold">{col.name}</p>
                <p className="text-white/75 text-[13px]">{col.description}</p>
                <p className="text-brand text-[12px] font-semibold mt-1">{col.meta}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---- popular creators ---- */}
      {topCreators.length > 0 && (
        <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
          <SectionHeader title="Popular creators" />
          <div className="flex gap-4 overflow-x-auto thin-scroll pb-2">
            {topCreators.map((c) => (
              <div key={c.name + (c.url || "")} className="shrink-0 w-40 rounded-2xl border border-line bg-white p-4 text-center hover:shadow-soft transition-shadow">
                <span className="w-12 h-12 rounded-full bg-brand-soft border border-line grid place-items-center mx-auto font-bold text-lg">
                  {c.name.charAt(0).toUpperCase()}
                </span>
                <p className="text-sm font-semibold mt-2.5 truncate">{c.name}</p>
                <p className="text-xs text-muted">{c.items.length} visuals</p>
                <a
                  href={c.url || c.items[0]?.source_page || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-ink mt-2 hover:text-brand-hover"
                >
                  View profile <ArrowRight size={13} />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---- CTA ---- */}
      <section className="mx-auto max-w-[1680px] px-4 lg:px-6 py-10">
        <div className="relative overflow-hidden rounded-3xl bg-ink text-white px-6 md:px-14 py-12 text-center">
          <div className="absolute -top-16 -right-10 w-64 h-64 rounded-full bg-brand/25 blur-2xl" />
          <Bookmark className="mx-auto text-brand" size={28} />
          <h2 className="mt-4 text-2xl md:text-4xl font-extrabold tracking-tight">
            Your inspiration, organized.
          </h2>
          <p className="text-white/70 mt-3 max-w-lg mx-auto">
            Save visuals, build collections, and keep your creative library synced across
            every device.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 justify-center">
            <Link href="/signup" className="h-11 px-6 inline-flex items-center rounded-full bg-brand text-ink font-semibold text-sm hover:bg-brand-hover">
              Create free account
            </Link>
            <Link href="/explore" className="h-11 px-6 inline-flex items-center rounded-full border border-white/25 text-sm font-semibold hover:bg-white/10">
              Start exploring
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
