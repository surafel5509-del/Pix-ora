import type { Metadata } from "next";
import { FilterBar } from "@/components/filter-bar";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { buildGridQuery, seedSearch } from "@/lib/page-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore",
  description: "Explore a endless feed of inspiring images and videos curated from authorized media sources.",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = buildGridQuery(sp, { type: "all" });
  const seed = await seedSearch(query);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Explore</h1>
        <p className="text-sm text-muted mt-1">
          A living feed of visuals from every connected provider.
        </p>
      </div>

      <div className="mb-6 overflow-x-auto thin-scroll -mx-1 px-1">
        <FilterBar kind="all" />
      </div>

      <InfiniteMediaGrid
        initialQuery={query}
        seed={seed}
        seedKey={JSON.stringify(query)}
      />
    </div>
  );
}
