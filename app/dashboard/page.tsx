import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Heart, FolderHeart, Download, Search, Settings, Layers,
  ArrowRight, Sparkles, Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SectionHeader } from "@/components/section-header";
import { EmptyState } from "@/components/states";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const [profileRes, favCount, collCount, dlCount, recentDownloads, recentSearches] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("favorites").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("collections").select("id", { count: "exact", head: true }).eq("owner_id", user.id),
      supabase.from("downloads").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("downloads").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
      supabase.from("search_history").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
    ]);

  const profile = profileRes.data;
  const stats = [
    { label: "Saved visuals", value: favCount.count ?? 0, href: "/collections?tab=saved", icon: Heart },
    { label: "Collections", value: collCount.count ?? 0, href: "/collections", icon: FolderHeart },
    { label: "Downloads", value: dlCount.count ?? 0, href: "/downloads", icon: Download },
    { label: "Searches", value: recentSearches.data?.length ?? 0, href: "/history", icon: Search },
  ];

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      {/* welcome */}
      <div className="relative overflow-hidden rounded-3xl bg-ink text-white px-6 md:px-10 py-8 mb-8">
        <div className="absolute -top-16 right-0 w-64 h-64 rounded-full bg-brand/25 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-brand text-[12px] font-bold uppercase tracking-[0.16em]">
              {profile?.plan === "free" ? "Free plan" : `Pixora ${profile?.plan?.toUpperCase()}`}
            </p>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight mt-1.5">
              Welcome back, {(profile?.full_name || profile?.username || "creator").split(" ")[0]}.
            </h1>
            <p className="text-white/65 mt-2 text-sm">
              Your inspiration library, downloads and searches — all in one place.
            </p>
          </div>
          <Link
            href="/explore"
            className="h-11 px-6 inline-flex items-center gap-2 rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover"
          >
            <Sparkles size={16} /> Discover something new
          </Link>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-2xl border border-line bg-white p-5 hover:shadow-soft hover:border-brand/60 transition-all group"
          >
            <span className="w-9 h-9 rounded-xl bg-brand-soft grid place-items-center">
              <s.icon size={17} />
            </span>
            <p className="text-2xl font-extrabold mt-3">{s.value}</p>
            <p className="text-[13px] text-muted flex items-center gap-1">
              {s.label} <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* recent downloads */}
        <section>
          <SectionHeader title="Recent downloads" href="/downloads" />
          {recentDownloads.data && recentDownloads.data.length > 0 ? (
            <ul className="rounded-2xl border border-line bg-white divide-y divide-line overflow-hidden">
              {recentDownloads.data.map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-4 py-3.5">
                  <span className="w-9 h-9 rounded-lg bg-surface grid place-items-center shrink-0">
                    <Download size={15} className="text-muted" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{d.title || d.media_id}</p>
                    <p className="text-xs text-muted">
                      {d.resolution || d.provider} · {timeAgo(d.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Download size={22} />}
              title="No downloads yet"
              description="Downloaded visuals will appear here."
              action={
                <Link href="/explore" className="h-10 px-5 inline-flex items-center rounded-full bg-brand text-ink text-sm font-semibold">
                  Explore visuals
                </Link>
              }
            />
          )}
        </section>

        {/* recent searches */}
        <section>
          <SectionHeader title="Recent searches" href="/history" />
          {recentSearches.data && recentSearches.data.length > 0 ? (
            <ul className="rounded-2xl border border-line bg-white divide-y divide-line overflow-hidden">
              {recentSearches.data.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/search?q=${encodeURIComponent(s.query)}&type=${s.media_type}`}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-surface"
                  >
                    <span className="w-9 h-9 rounded-lg bg-surface grid place-items-center shrink-0">
                      <Clock size={15} className="text-muted" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{s.query}</p>
                      <p className="text-xs text-muted capitalize">{s.media_type} · {timeAgo(s.created_at)}</p>
                    </div>
                    <ArrowRight size={14} className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Search size={22} />}
              title="No searches yet"
              description="Your search history will build up as you explore."
            />
          )}
        </section>
      </div>

      {/* quick access */}
      <section className="mt-10">
        <SectionHeader title="Quick access" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { href: "/collections", label: "My Collections", text: "Organize saves into themed boards", icon: Layers },
            { href: "/collections?tab=saved", label: "Saved Images & Videos", text: "Everything you've bookmarked", icon: Heart },
            { href: "/settings", label: "Settings", text: "Account, privacy and notifications", icon: Settings },
          ].map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 hover:shadow-soft transition-all"
            >
              <span className="w-11 h-11 rounded-xl bg-brand-soft grid place-items-center shrink-0">
                <q.icon size={19} />
              </span>
              <div>
                <p className="font-bold text-sm">{q.label}</p>
                <p className="text-[13px] text-muted">{q.text}</p>
              </div>
              <ArrowRight size={16} className="ml-auto text-muted" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
