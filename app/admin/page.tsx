import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Users, Search, Download, CreditCard, Activity, Layers, Flag, Settings, Database, ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";
import { providerStatuses } from "@/lib/media";
import { cn } from "@/lib/utils";
import { AdminUsers } from "@/components/admin-users";
import { AdminContent } from "@/components/admin-content";
import { AdminReports } from "@/components/admin-reports";
import { AdminSettings } from "@/components/admin-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin" };

const TABS = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "users", label: "Users", icon: Users },
  { id: "content", label: "Content", icon: Layers },
  { id: "reports", label: "Reports", icon: Flag },
  { id: "platform", label: "Platform", icon: Settings },
  { id: "sources", label: "Media sources", icon: Database },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin" && !isAdminEmail(user.email)) {
    redirect("/dashboard");
  }

  const sp = await searchParams;
  const tab = TABS.some((t) => t.id === sp.tab) ? sp.tab! : "overview";

  const admin = createAdminClient();

  // metrics (service-role reads)
  const [profilesCount, favCount, collCount, dlCount, searchCount, subRows, reportRows, recentSearches] =
    await Promise.all([
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin.from("favorites").select("id", { count: "exact", head: true }),
      admin.from("collections").select("id", { count: "exact", head: true }),
      admin.from("downloads").select("id", { count: "exact", head: true }),
      admin.from("search_history").select("id", { count: "exact", head: true }),
      admin.from("subscriptions").select("plan, status"),
      admin.from("reports").select("status").limit(500),
      admin
        .from("search_history")
        .select("query, media_type, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  const planCounts = { free: 0, pro: 0, business: 0 };
  (subRows.data ?? []).forEach((s) => {
    const p = s.plan as keyof typeof planCounts;
    if (p in planCounts) planCounts[p]++;
  });
  const openReports = (reportRows.data ?? []).filter((r) => r.status === "open").length;

  const queryCounts = new Map<string, number>();
  const typeCounts = { image: 0, video: 0, all: 0 };
  (recentSearches.data ?? []).forEach((s) => {
    queryCounts.set(s.query, (queryCounts.get(s.query) || 0) + 1);
    const t = s.media_type as keyof typeof typeCounts;
    if (t in typeCounts) typeCounts[t]++;
  });
  const topQueries = [...queryCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const stats = [
    { label: "Total users", value: profilesCount.count ?? 0, icon: Users },
    { label: "Total searches", value: searchCount.count ?? 0, icon: Search },
    { label: "Downloads", value: dlCount.count ?? 0, icon: Download },
    { label: "Saved visuals", value: favCount.count ?? 0, icon: Layers },
    { label: "Collections", value: collCount.count ?? 0, icon: Layers },
    { label: "Pro subscriptions", value: planCounts.pro, icon: CreditCard },
    { label: "Open reports", value: openReports, icon: Flag },
    { label: "Business plans", value: planCounts.business, icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-brand-hover inline-flex items-center gap-1.5">
            <ShieldCheck size={13} /> Administrator
          </p>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1.5">
            Pixora control room
          </h1>
          <p className="text-sm text-muted mt-1">Platform metrics, moderation and configuration.</p>
        </div>
        <Link href="/" className="h-10 px-5 rounded-full border border-line text-sm font-semibold inline-flex items-center hover:border-brand-hover">
          View site
        </Link>
      </div>

      {/* tabs */}
      <nav aria-label="Admin sections" className="flex gap-1.5 overflow-x-auto thin-scroll pb-1 mb-7 -mx-1 px-1">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            className={cn(
              "h-10 px-4 rounded-full text-[13.5px] font-semibold flex items-center gap-2 whitespace-nowrap transition-colors",
              tab === t.id ? "bg-ink text-white" : "bg-surface text-muted hover:text-ink"
            )}
          >
            <t.icon size={15} /> {t.label}
            {t.id === "reports" && openReports > 0 && (
              <span className="text-[11px] bg-brand text-ink px-1.5 py-0.5 rounded-full">{openReports}</span>
            )}
          </Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-white p-5">
                <span className="w-9 h-9 rounded-xl bg-brand-soft grid place-items-center">
                  <s.icon size={16} />
                </span>
                <p className="text-2xl font-extrabold mt-3 tabular-nums">
                  {s.value.toLocaleString()}
                </p>
                <p className="text-[13px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="font-bold flex items-center gap-2">
                <Search size={16} /> Search activity
              </h2>
              <div className="mt-4 flex gap-4 text-sm">
                {(
                  [
                    ["Image searches", typeCounts.image],
                    ["Video searches", typeCounts.video],
                    ["Mixed searches", typeCounts.all],
                  ] as const
                ).map(([label, n]) => (
                  <div key={label} className="flex-1 rounded-xl bg-surface p-3.5 text-center">
                    <p className="text-xl font-extrabold">{n}</p>
                    <p className="text-[12px] text-muted mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
              <h3 className="text-[13px] font-bold uppercase tracking-wider text-muted mt-6 mb-2.5">
                Top recent queries
              </h3>
              {topQueries.length ? (
                <ul className="space-y-1.5">
                  {topQueries.map(([q, n]) => (
                    <li key={q} className="flex items-center justify-between text-sm bg-surface rounded-lg px-3.5 py-2">
                      <span className="truncate">{q}</span>
                      <span className="font-bold tabular-nums ml-3">{n}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No searches recorded yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="font-bold flex items-center gap-2">
                <CreditCard size={16} /> Subscriptions
              </h2>
              <div className="mt-4 space-y-2.5">
                {(
                  [
                    ["Free", planCounts.free, "bg-surface"],
                    ["Pro", planCounts.pro, "bg-brand-soft"],
                    ["Business", planCounts.business, "bg-ink text-white"],
                  ] as const
                ).map(([label, n, cls]) => (
                  <div key={label} className={cn("flex items-center justify-between rounded-xl px-4 py-3", cls)}>
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="text-lg font-extrabold tabular-nums">{n}</span>
                  </div>
                ))}
              </div>
              <p className="text-[13px] text-muted mt-4 leading-relaxed">
                Payment provider status:{" "}
                <strong>{process.env.STRIPE_SECRET_KEY ? "connected" : "not configured"}</strong> —
                upgrades remain honest until a provider verifies payment.
              </p>
              <Link href="/billing" className="text-sm font-semibold underline mt-2 inline-block hover:text-brand-hover">
                Open billing →
              </Link>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && <AdminUsers />}
      {tab === "content" && <AdminContent />}
      {tab === "reports" && <AdminReports />}
      {tab === "platform" && <AdminSettings />}

      {tab === "sources" && (
        <div className="grid gap-4 md:grid-cols-2">
          {providerStatuses().map((p) => (
            <div key={p.id} className="rounded-2xl border border-line bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">{p.name}</h2>
                <span
                  className={cn(
                    "text-[11.5px] font-bold px-2.5 py-1 rounded-full border",
                    p.configured ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"
                  )}
                >
                  {p.configured ? "Connected" : "Key required"}
                </span>
              </div>
              <p className="text-[13.5px] text-muted mt-2 leading-relaxed">{p.note}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {p.media.map((m) => (
                  <span key={m} className="text-[11.5px] font-semibold bg-surface border border-line px-2 py-0.5 rounded-full capitalize">
                    {m}
                  </span>
                ))}
                {p.keyless && (
                  <span className="text-[11.5px] font-semibold bg-brand-soft border border-brand/40 px-2 py-0.5 rounded-full">
                    No API key needed
                  </span>
                )}
              </div>
              <a href={p.docs} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline mt-3 inline-block hover:text-brand-hover">
                Documentation →
              </a>
              <p className="text-[12.5px] text-muted mt-3">
                Configure via <code className="bg-surface px-1.5 py-0.5 rounded">{p.id === "pexels" ? "PEXELS_API_KEY" : p.id === "pixabay" ? "PIXABAY_API_KEY" : "no key required"}</code> environment variable.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
