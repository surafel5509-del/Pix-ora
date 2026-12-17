import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Clock, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/states";
import { ClearHistoryButton } from "@/components/clear-history-button";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Search history" };

export default async function HistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/history");

  const { data: history } = await supabase
    .from("search_history")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  // de-duplicate consecutive repeats for display
  const seen = new Set<string>();
  const rows = (history ?? []).filter((h) => {
    const k = `${h.query}:${h.media_type}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-6 py-8">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Search history</h1>
          <p className="text-sm text-muted mt-1">Jump back into your previous searches.</p>
        </div>
        {rows.length > 0 && <ClearHistoryButton table="search_history" />}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Search size={24} />}
          title="No searches yet"
          description="Searches you run while signed in will appear here."
          action={
            <Link href="/search" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center">
              Start searching
            </Link>
          }
        />
      ) : (
        <ul className="rounded-2xl border border-line bg-white divide-y divide-line overflow-hidden">
          {rows.map((h) => (
            <li key={h.id}>
              <Link
                href={`/search?q=${encodeURIComponent(h.query)}&type=${h.media_type}`}
                className="flex items-center gap-3.5 px-4 sm:px-5 py-3.5 hover:bg-surface"
              >
                <span className="w-9 h-9 rounded-xl bg-surface grid place-items-center shrink-0">
                  <Clock size={15} className="text-muted" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{h.query}</p>
                  <p className="text-xs text-muted capitalize">
                    {h.media_type} search
                    {h.results_count != null ? ` · ${h.results_count.toLocaleString()} results` : ""} · {timeAgo(h.created_at)}
                  </p>
                </div>
                <Search size={14} className="text-muted shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
