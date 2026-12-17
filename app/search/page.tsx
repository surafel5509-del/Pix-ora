import type { Metadata } from "next";
import { SearchBar } from "@/components/search-bar";
import { FilterBar } from "@/components/filter-bar";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { SearchHistoryLogger } from "@/components/search-history-logger";
import { buildGridQuery, seedSearch } from "@/lib/page-params";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search images and videos across all connected Pixora media providers.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = buildGridQuery(sp, { type: "all" });
  const seed = await seedSearch(query);
  const kind = query.type === "image" || query.type === "video" ? query.type : "all";

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <SearchBar
        size="md"
        initialQuery={query.q || ""}
        initialType={kind}
        showTypeSelector
      />

      <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {query.q ? (
            <>
              <span className="font-semibold text-ink">{seed.total.toLocaleString()}</span>{" "}
              results for <span className="font-semibold text-ink">“{query.q}”</span>
            </>
          ) : (
            <>Showing fresh results from all providers</>
          )}
        </p>
      </div>

      <div className="mb-6 overflow-x-auto thin-scroll -mx-1 px-1">
        <FilterBar kind={kind} />
      </div>

      <SearchHistoryLogger query={query.q || ""} type={query.type || "all"} count={seed.total} />

      <InfiniteMediaGrid
        initialQuery={query}
        seed={seed}
        seedKey={JSON.stringify(query)}
        showDegraded
      />
    </div>
  );
}
