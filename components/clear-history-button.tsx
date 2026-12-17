"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";

/** Clears the signed-in user's rows in a personal history table. */
export function ClearHistoryButton({ table, label = "Clear" }: { table: "downloads" | "search_history"; label?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const clear = async () => {
    if (!confirm(`Clear your ${table === "downloads" ? "download" : "search"} history?`)) return;
    setBusy(true);
    try {
      const { error } = await createClient().from(table).delete().neq("id", -1);
      if (error) throw error;
      toast("History cleared", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not clear history", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={clear}
      disabled={busy}
      className="h-9 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 hover:border-red-200 hover:text-red-600"
    >
      <Trash2 size={14} /> {busy ? "Clearing…" : label}
    </button>
  );
}
