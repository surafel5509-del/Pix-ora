"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/lib/media/types";
import { MediaCard } from "./media-card";
import { LoadingGrid, NoResults, ErrorState, ProviderOffline } from "./states";
import { useToast } from "./toast";

export interface GridQuery {
  q?: string;
  type?: "all" | "image" | "video";
  page?: number;
  orientation?: string;
  color?: string;
  min_width?: number;
  min_height?: number;
  min_duration?: number;
  max_duration?: number;
  min_height_px?: number;
  sort?: string;
  category?: string;
}

interface Seed {
  items: MediaItem[];
  hasMore: boolean;
  degraded?: { provider: string; reason: string }[];
}

export function InfiniteMediaGrid({
  initialQuery,
  seed,
  seedKey,
  showDegraded = true,
}: {
  initialQuery: GridQuery;
  seed?: Seed;
  seedKey?: string;
  showDegraded?: boolean;
}) {
  const { toast } = useToast();
  const key = JSON.stringify(initialQuery);
  const usedSeedRef = useRef(false);

  const [items, setItems] = useState<MediaItem[]>(seed?.items ?? []);
  const [page, setPage] = useState(seed ? 1 : 0);
  const [hasMore, setHasMore] = useState(seed?.hasMore ?? true);
  const [status, setStatus] = useState<"loading" | "ok" | "error" | "offline" | "empty">(
    seed ? (seed.items.length ? "ok" : "empty") : "loading"
  );
  const [error, setError] = useState<string | undefined>();
  const [degraded, setDegraded] = useState<{ provider: string; reason: string }[]>(seed?.degraded ?? []);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const load = useCallback(
    async (pageNum: number) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      if (pageNum <= 1) setStatus((s) => (s === "ok" ? s : "loading"));
      try {
        const params = new URLSearchParams();
        Object.entries(initialQuery).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
        });
        params.set("page", String(pageNum));
        const res = await fetch(`/api/search?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Search failed");
        const incoming: MediaItem[] = data.items ?? [];
        setItems((prev) => {
          const base = pageNum === 1 ? [] : prev;
          const seen = new Set(base.map((p) => p.id));
          return [...base, ...incoming.filter((i) => !seen.has(i.id))];
        });
        setHasMore(!!data.has_more && incoming.length > 0);
        setDegraded(data.degraded ?? []);
        setPage(pageNum);
        setStatus(incoming.length ? "ok" : pageNum === 1 ? "empty" : "ok");
        if (pageNum === 1 && incoming.length === 0) setHasMore(false);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Search failed";
        if (pageNum <= 1) {
          setError(msg);
          setStatus(/provider|unreachable|configured/i.test(msg) ? "offline" : "error");
        } else {
          toast(msg, "error");
        }
      } finally {
        loadingRef.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  useEffect(() => {
    if (seed && seedKey && key === seedKey && !usedSeedRef.current) {
      usedSeedRef.current = true;
      setItems(seed.items);
      setHasMore(seed.hasMore);
      setDegraded(seed.degraded ?? []);
      setStatus(seed.items.length ? "ok" : "empty");
      setPage(1);
      return;
    }
    usedSeedRef.current = true;
    setItems([]);
    setHasMore(true);
    setStatus("loading");
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || status !== "ok") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) load(page + 1);
      },
      { rootMargin: "900px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, status, page, load]);

  if (status === "loading") return <LoadingGrid />;
  if (status === "offline") return <ProviderOffline description={error} />;
  if (status === "error")
    return <ErrorState title="Search failed" description={error} onRetry={() => load(1)} />;
  if (status === "empty")
    return <NoResults query={initialQuery.q} />;

  return (
    <div>
      {showDegraded && degraded.length > 0 && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-brand-soft border border-brand/40 px-4 py-2.5 text-[13px]">
          <span className="font-semibold shrink-0">Partial results:</span>
          <span className="text-muted">
            {degraded.map((d) => `${d.provider} (${d.reason})`).join(", ")} — other providers answered.
          </span>
        </div>
      )}
      <div className="masonry">
        {items.map((item, i) => (
          <MediaCard key={item.id + "-" + i} item={item} priority={i < 6} />
        ))}
      </div>
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-10">
          <div className="flex items-center gap-2.5 text-sm text-muted">
            <span className="w-4 h-4 rounded-full border-2 border-line border-t-brand animate-spin" />
            Loading more…
          </div>
        </div>
      )}
    </div>
  );
}
