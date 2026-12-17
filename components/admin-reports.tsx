"use client";

import { useEffect, useState } from "react";
import { Flag, RefreshCw, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";
import { timeAgo, cn } from "@/lib/utils";

interface Report {
  id: number;
  media_id: string;
  provider: string | null;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
}

const STATUS_STYLE: Record<string, string> = {
  open: "bg-amber-50 text-amber-700 border-amber-200",
  reviewing: "bg-blue-50 text-blue-700 border-blue-200",
  resolved: "bg-green-50 text-green-700 border-green-200",
  dismissed: "bg-surface text-muted border-line",
};

export function AdminReports() {
  const { toast } = useToast();
  const [reports, setReports] = useState<Report[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    setLoaded(false);
    const { data, error } = await createClient()
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) toast(error.message, "error");
    setReports((data as Report[]) ?? []);
    setLoaded(true);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (id: number, status: string) => {
    try {
      const { error } = await createClient().from("reports").update({ status }).eq("id", id);
      if (error) throw error;
      setReports((l) => l.map((r) => (r.id === id ? { ...r, status } : r)));
      toast(`Marked ${status}`, "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-line">
        <div>
          <h2 className="font-bold flex items-center gap-2"><Flag size={16} /> Reports queue</h2>
          <p className="text-[13px] text-muted">User-submitted reports about indexed media.</p>
        </div>
        <button onClick={load} className="h-9 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5">
          <RefreshCw size={14} className={cn(!loaded && "animate-spin")} /> Refresh
        </button>
      </div>

      {!loaded ? (
        <div className="p-5 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <p className="px-5 py-10 text-sm text-muted text-center">
          No reports — everything is clean. 🎉
        </p>
      ) : (
        <div className="divide-y divide-line">
          {reports.map((r) => (
            <div key={r.id} className="px-5 py-4 flex flex-wrap items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={cn("text-[11.5px] font-bold px-2 py-0.5 rounded-full border capitalize", STATUS_STYLE[r.status] || STATUS_STYLE.open)}>
                    {r.status}
                  </span>
                  <span className="text-sm font-semibold">{r.reason}</span>
                  <span className="text-[12.5px] text-muted">· {r.provider} · {timeAgo(r.created_at)}</span>
                </div>
                {r.details && <p className="text-[13.5px] text-muted mt-1">{r.details}</p>}
                <p className="text-[12.5px] text-muted mt-1 font-mono truncate">{r.media_id}</p>
              </div>
              <div className="flex gap-1.5 shrink-0">
                {["reviewing", "resolved", "dismissed"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(r.id, s)}
                    disabled={r.status === s}
                    className="h-8 px-3 rounded-full border border-line text-[12.5px] font-semibold capitalize disabled:opacity-40 hover:border-brand-hover"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
