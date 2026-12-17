import type { Metadata } from "next";
import { FilterBar } from "@/components/filter-bar";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { buildGridQuery, seedSearch } from "@/lib/page-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Images",
  description: "Search millions of high-quality images by keyword, orientation, color and more.",
};

export default async function ImagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = buildGridQuery(sp, { type: "image" });
  const seed = await seedSearch(query);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Images</h1>
        <p className="text-sm text-muted mt-1">
          High-quality photography and illustrations, ready to inspire.
        </p>
      </div>

      <div className="mb-6 overflow-x-auto thin-scroll -mx-1 px-1">
        <FilterBar kind="image" />
      </div>

      <InfiniteMediaGrid initialQuery={query} seed={seed} seedKey={JSON.stringify(query)} />
    </div>
  );
}
