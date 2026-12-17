"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./toast";
import { createClient } from "@/lib/supabase/client";

export function BillingActions({ plan, status }: { plan: string; status: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const cancel = async () => {
    if (!confirm("Cancel your subscription at the end of the current period?")) return;
    setBusy(true);
    try {
      const { error } = await createClient()
        .from("subscriptions")
        .update({ cancel_at_period_end: true })
        .eq("user_id", (await createClient().auth.getUser()).data.user!.id);
      if (error) throw error;
      toast("Subscription will cancel at period end", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update subscription", "error");
    } finally {
      setBusy(false);
    }
  };

  const reactivate = async () => {
    setBusy(true);
    try {
      const { error } = await createClient()
        .from("subscriptions")
        .update({ cancel_at_period_end: false })
        .eq("user_id", (await createClient().auth.getUser()).data.user!.id);
      if (error) throw error;
      toast("Subscription reactivated", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update subscription", "error");
    } finally {
      setBusy(false);
    }
  };

  if (plan === "free") return null;

  return (
    <button
      onClick={status === "active" ? cancel : reactivate}
      disabled={busy}
      className="h-11 px-6 rounded-full border border-line text-sm font-semibold hover:border-red-200 hover:text-red-600 disabled:opacity-50"
    >
      {busy ? "Working…" : status === "active" ? "Cancel subscription" : "Reactivate"}
    </button>
  );
}
