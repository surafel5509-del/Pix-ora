"use client";

import { useState } from "react";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    tagline: "Everything you need to start discovering.",
    features: [
      "Image & video search",
      "Standard filters",
      "Personal collections",
      "Standard downloads where permitted",
      "30-day search history",
    ],
    cta: "Current plan",
    accent: false,
  },
  {
    id: "pro",
    name: "Pixora Pro",
    price: "$8",
    period: "/ month",
    tagline: "For creators who live in visuals.",
    features: [
      "Everything in Free",
      "Advanced search filters",
      "Up to 100 collections",
      "365-day search history",
      "Enhanced organization tools",
      "Priority support",
    ],
    cta: "Upgrade to Pro",
    accent: true,
  },
  {
    id: "business",
    name: "Pixora Business",
    price: "$24",
    period: "/ month",
    tagline: "Shared inspiration for teams.",
    features: [
      "Everything in Pro",
      "Team collections",
      "Shared organization features",
      "Business support",
      "Centralized billing",
    ],
    cta: "Contact sales",
    accent: false,
  },
];

export function PricingPlans() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const choose = async (planId: string) => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/pricing")}`);
      return;
    }
    if (planId === "free" || profile?.plan === planId) return;
    setBusy(planId);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start checkout");
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast(data.message || "Checkout unavailable", "info");
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Checkout failed", "error");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-5 md:grid-cols-3 items-stretch">
      {PLANS.map((plan) => {
        const isCurrent = (profile?.plan || "free") === plan.id;
        return (
          <div
            key={plan.id}
            className={cn(
              "relative rounded-3xl border p-6 flex flex-col bg-white transition-all",
              plan.accent ? "border-brand shadow-lift md:-translate-y-2" : "border-line hover:shadow-soft"
            )}
          >
            {plan.accent && (
              <span className="absolute -top-3 left-6 text-[11px] font-extrabold uppercase tracking-wider bg-brand text-ink px-3 py-1 rounded-full">
                Most popular
              </span>
            )}
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-lg">{plan.name}</h3>
              {plan.accent && <Sparkles size={16} className="text-brand-hover" />}
            </div>
            <p className="text-[13.5px] text-muted mt-1">{plan.tagline}</p>
            <p className="mt-5">
              <span className="text-4xl font-extrabold tracking-tight">{plan.price}</span>
              <span className="text-sm text-muted ml-1">{plan.period}</span>
            </p>

            <ul className="mt-6 space-y-2.5 flex-1">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[14px]">
                  <span className={cn("w-4.5 w-5 h-5 rounded-full grid place-items-center shrink-0 mt-0.5", plan.accent ? "bg-brand" : "bg-brand-soft")}>
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => choose(plan.id)}
              disabled={busy === plan.id || isCurrent}
              className={cn(
                "mt-7 h-12 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:cursor-default",
                isCurrent
                  ? "bg-surface border border-line text-muted"
                  : plan.accent
                  ? "bg-ink text-white hover:bg-black disabled:opacity-60"
                  : "bg-brand text-ink hover:bg-brand-hover disabled:opacity-60"
              )}
            >
              {busy === plan.id && <Loader2 size={15} className="animate-spin" />}
              {isCurrent ? "Current plan" : plan.cta}
            </button>
          </div>
        );
      })}
    </div>
  );
}
