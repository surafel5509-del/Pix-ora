import Link from "next/link";
import { SearchBar } from "./search-bar";
import type { MediaItem } from "@/lib/media/types";
import { TRENDING_KEYWORDS } from "@/lib/utils";

/**
 * Homepage hero: headline, search with type selector, trending chips
 * and a live photography collage fed by real provider results.
 */
export function Hero({ collage }: { collage: MediaItem[] }) {
  return (
    <section className="relative overflow-hidden bg-surface border-b border-line">
      {/* soft accent */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-brand-soft blur-2xl opacity-70 pointer-events-none" />
      <div className="absolute -bottom-32 -left-20 w-64 h-64 rounded-full bg-brand-soft blur-2xl opacity-50 pointer-events-none" />

      <div className="relative mx-auto max-w-[1680px] px-4 lg:px-6 pt-14 md:pt-20 pb-8">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-ink bg-brand-soft border border-brand/50 rounded-full px-3.5 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-hover animate-pulse" />
            Discover. Inspire. Create.
          </span>

          <h1 className="mt-5 text-[38px] leading-[1.05] sm:text-6xl md:text-7xl font-extrabold tracking-[-0.03em]">
            Discover Something{" "}
            <span className="relative inline-block">
              Beautiful.
              <span className="absolute left-0 right-0 -bottom-1 h-3 bg-brand/70 -z-10 rounded" />
            </span>
          </h1>

          <p className="mt-5 text-[16px] md:text-lg text-muted leading-relaxed max-w-xl mx-auto">
            Explore millions of inspiring images and videos. Find the perfect visual for
            every idea.
          </p>

          <div className="mt-8 max-w-2xl mx-auto">
            <SearchBar size="lg" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[13px] text-muted mr-1">Trending:</span>
            {TRENDING_KEYWORDS.slice(0, 6).map((k) => (
              <Link
                key={k}
                href={`/search?q=${encodeURIComponent(k)}&type=all`}
                className="text-[13px] px-3 py-1.5 rounded-full bg-white border border-line text-ink/80 hover:border-brand-hover hover:bg-brand-soft transition-colors"
              >
                {k}
              </Link>
            ))}
          </div>
        </div>

        {/* photography collage — real provider results */}
        {collage.length > 0 && (
          <div className="mt-12 md:mt-16 relative">
            <div className="masonry max-h-[420px] md:max-h-[520px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
              {collage.slice(0, 14).map((item) => (
                <Link
                  key={item.id}
                  href={`/${item.media_type === "video" ? "video" : "image"}/${encodeURIComponent(item.id)}`}
                  className="block rounded-xl overflow-hidden border border-white shadow-soft bg-white group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
