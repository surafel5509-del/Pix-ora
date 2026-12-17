import type { Metadata } from "next";
import Link from "next/link";
import { PricingPlans } from "@/components/pricing-plans";
import { SectionHeader } from "@/components/section-header";
import { Check, X } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple, transparent plans for every kind of visual explorer — free, Pro and Business.",
};

const COMPARISON: { feature: string; free: string | boolean; pro: string | boolean; business: string | boolean }[] = [
  { feature: "Image & video search", free: true, pro: true, business: true },
  { feature: "Standard filters", free: true, pro: true, business: true },
  { feature: "Advanced filters & sorting", free: false, pro: true, business: true },
  { feature: "Personal collections", free: "10", pro: "100", business: "Unlimited" },
  { feature: "Search history retention", free: "30 days", pro: "365 days", business: "365 days" },
  { feature: "Standard downloads", free: true, pro: true, business: true },
  { feature: "Team collections", free: false, pro: false, business: true },
  { feature: "Shared organization features", free: false, pro: false, business: true },
  { feature: "Priority support", free: false, pro: true, business: "Dedicated" },
];

function Cell({ v }: { v: string | boolean }) {
  if (v === true) return <Check size={17} className="text-green-600 mx-auto" />;
  if (v === false) return <X size={17} className="text-muted/50 mx-auto" />;
  return <span className="text-[13.5px] font-medium">{v}</span>;
}

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-10">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand-hover">Pricing</p>
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-3">
          Plans that grow with your inspiration.
        </h1>
        <p className="text-muted mt-4 leading-relaxed">
          Start free, upgrade when you need more organization and advanced search. Cancel
          anytime — your saved visuals always remain yours.
        </p>
      </div>

      <div className="mt-10">
        <PricingPlans />
      </div>

      <p className="text-center text-[13px] text-muted mt-6">
        Payment processing is configurable — checkout activates once a payment provider
        (e.g. Stripe) is connected. No charge is ever simulated.
      </p>

      {/* comparison */}
      <section className="mt-16 max-w-5xl mx-auto">
        <SectionHeader title="Compare plans" />
        <div className="overflow-x-auto thin-scroll rounded-2xl border border-line bg-white">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-line">
                <th className="text-left font-bold px-5 py-4">Feature</th>
                <th className="font-bold px-4 py-4 text-center">Free</th>
                <th className="font-bold px-4 py-4 text-center bg-brand-soft/50">Pro</th>
                <th className="font-bold px-4 py-4 text-center">Business</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, i) => (
                <tr key={row.feature} className={i % 2 ? "bg-surface/60" : ""}>
                  <td className="px-5 py-3.5 text-left">{row.feature}</td>
                  <td className="px-4 py-3.5 text-center"><Cell v={row.free} /></td>
                  <td className="px-4 py-3.5 text-center bg-brand-soft/30"><Cell v={row.pro} /></td>
                  <td className="px-4 py-3.5 text-center"><Cell v={row.business} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14 text-center">
        <h2 className="text-xl font-extrabold">Questions about billing?</h2>
        <p className="text-muted text-sm mt-2">
          Read the billing FAQ or reach out — we usually answer within one business day.
        </p>
        <div className="mt-5 flex gap-3 justify-center">
          <Link href="/billing" className="h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center">
            Open billing
          </Link>
          <Link href="/contact" className="h-11 px-6 rounded-full border border-line text-sm font-semibold inline-flex items-center hover:border-brand-hover">
            Contact us
          </Link>
        </div>
      </section>
    </div>
  );
}
