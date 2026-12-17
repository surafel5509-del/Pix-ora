"use client";

import { useEffect, useState } from "react";
import { Settings, Save, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";

interface Setting {
  key: string;
  value: unknown;
  description: string | null;
}

export function AdminSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    setLoaded(false);
    const { data, error } = await createClient()
      .from("platform_settings")
      .select("*")
      .order("key");
    if (error) toast(error.message, "error");
    const rows = (data as Setting[]) ?? [];
    setSettings(rows);
    const d: Record<string, string> = {};
    rows.forEach((r) => (d[r.key] = JSON.stringify(r.value, null, 2)));
    setDrafts(d);
    setLoaded(true);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async (key: string) => {
    setBusy(key);
    try {
      const parsed = JSON.parse(drafts[key]);
      const { error } = await createClient()
        .from("platform_settings")
        .update({ value: parsed })
        .eq("key", key);
      if (error) throw error;
      setSettings((l) => l.map((s) => (s.key === key ? { ...s, value: parsed } : s)));
      toast(`${key} saved`, "success");
    } catch (e) {
      toast(e instanceof Error ? `Invalid JSON or save failed: ${e.message}` : "Save failed", "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-line">
        <div>
          <h2 className="font-bold flex items-center gap-2"><Settings size={16} /> Platform configuration</h2>
          <p className="text-[13px] text-muted">Global key/value settings (JSON values).</p>
        </div>
        <button onClick={load} className="h-9 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5">
          <RefreshCw size={14} className={!loaded ? "animate-spin" : ""} /> Reload
        </button>
      </div>

      <div className="divide-y divide-line">
        {!loaded ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-20 rounded-xl" />
            ))}
          </div>
        ) : (
          settings.map((s) => (
            <div key={s.key} className="px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold font-mono">{s.key}</p>
                  {s.description && <p className="text-[13px] text-muted">{s.description}</p>}
                </div>
                <button
                  onClick={() => save(s.key)}
                  disabled={busy === s.key}
                  className="h-9 px-4 rounded-full bg-ink text-white text-[13px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  <Save size={14} /> {busy === s.key ? "Saving…" : "Save"}
                </button>
              </div>
              <textarea
                value={drafts[s.key] ?? ""}
                onChange={(e) => setDrafts((d) => ({ ...d, [s.key]: e.target.value }))}
                rows={2}
                spellCheck={false}
                className="mt-2.5 w-full px-3.5 py-2.5 rounded-lg border border-line font-mono text-[13px] outline-none focus:border-brand-hover resize-y"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
