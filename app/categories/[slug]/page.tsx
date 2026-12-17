import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FilterBar } from "@/components/filter-bar";
import { InfiniteMediaGrid } from "@/components/infinite-grid";
import { buildGridQuery, seedSearch } from "@/lib/page-params";
import { createClient } from "@/lib/supabase/server";
import { TrendingUp } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function getCategory(slug: string) {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("slug, name, description, query, icon")
      .eq("slug", slug)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategory(slug);
  if (!cat) return { title: "Category not found" };
  return {
    title: cat.name,
    description: cat.description || `Browse the best ${cat.name} images and videos on Pixora.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getCategory(slug);
  if (!cat) notFound();

  const query = buildGridQuery(sp, { type: "all" });
  query.q = (sp.q as string) || cat.query;
  const seed = await seedSearch(query);
  const kind = query.type === "image" || query.type === "video" ? query.type : "all";

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="relative overflow-hidden rounded-3xl bg-surface border border-line px-6 md:px-10 py-8 mb-7">
        <div className="absolute -top-14 -right-10 w-56 h-56 rounded-full bg-brand-soft blur-2xl" />
        <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">Category</p>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1.5">{cat.name}</h1>
        {cat.description && <p className="text-muted mt-2 max-w-xl">{cat.description}</p>}
        <div className="flex flex-wrap gap-2 mt-4">
          <Link
            href={`/search?q=${encodeURIComponent(cat.query)}&type=all`}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-3.5 py-1.5 rounded-full bg-white border border-line hover:border-brand-hover"
          >
            <TrendingUp size={14} /> “{cat.query}”
          </Link>
        </div>
      </div>

      <div className="mb-6 overflow-x-auto thin-scroll -mx-1 px-1">
        <FilterBar kind={kind} />
      </div>

      <InfiniteMediaGrid initialQuery={query} seed={seed} seedKey={JSON.stringify(query)} />
    </div>
  );
}
