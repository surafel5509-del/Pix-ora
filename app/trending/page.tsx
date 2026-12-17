import type { Metadata } from "next";
import { Flame } from "lucide-react";
import { FilterBar } from "@/components/filter-bar";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { buildGridQuery, seedSearch } from "@/lib/page-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trending",
  description: "The most popular images and videos on Pixora right now.",
};

export default async function TrendingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = buildGridQuery(sp, { type: "all", sort: "popular" });
  if (!query.sort) query.sort = "popular";
  const seed = await seedSearch(query);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="w-11 h-11 rounded-2xl bg-brand-soft grid place-items-center">
          <Flame size={20} />
        </span>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Trending</h1>
          <p className="text-sm text-muted">What the world is discovering right now.</p>
        </div>
      </div>

      <div className="mb-6 overflow-x-auto thin-scroll -mx-1 px-1">
        <FilterBar kind="all" />
      </div>

      <InfiniteMediaGrid initialQuery={query} seed={seed} seedKey={JSON.stringify(query)} />
    </div>
  );
}
