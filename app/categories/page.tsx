import type { Metadata } from "next";
import { CategoryCards } from "@/components/category-cards";
import { SectionHeader } from "@/components/section-header";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { seedSearch } from "@/lib/page-params";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse curated visual categories — nature, architecture, technology, fashion, travel and more.",
};

export default async function CategoriesPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("slug, name, description, query, icon, position")
    .order("position");

  const seed = await seedSearch({ type: "image", per_page: 16 } as never);

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Categories</h1>
        <p className="text-sm text-muted mt-1">
          Curated themes to spark your next idea.
        </p>
      </div>

      <CategoryCards categories={categories ?? []} />

      <div className="mt-12">
        <SectionHeader title="Fresh from every category" href="/explore" />
        <InfiniteMediaGrid
          initialQuery={{ type: "image" }}
          seed={{ items: seed.items, hasMore: seed.hasMore, degraded: seed.degraded }}
          seedKey={JSON.stringify({ type: "image" })}
        />
      </div>
    </div>
  );
}
