import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreditCard, Receipt, ExternalLink, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SectionHeader } from "@/components/section-header";
import { EmptyState } from "@/components/states";
import { timeAgo } from "@/lib/utils";
import { BillingActions } from "@/components/billing-actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/billing");

  const [{ data: profile }, { data: subscription }, { data: payments }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("subscriptions").select("*").eq("user_id", user.id).maybeSingle(),
    supabase
      .from("payment_records")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const plan = profile?.plan || "free";
  const stripeConfigured = !!process.env.STRIPE_SECRET_KEY;

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-6 py-8">
      <div className="mb-7">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Billing</h1>
        <p className="text-sm text-muted mt-1">Your plan, invoices and payment history.</p>
      </div>

      {/* current plan */}
      <div className="rounded-3xl border border-line bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-muted">Current plan</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-3xl font-extrabold capitalize">{plan}</span>
              <span className="text-[11px] font-bold uppercase bg-brand text-ink px-2.5 py-1 rounded-full">
                {subscription?.status || "active"}
              </span>
            </div>
            <p className="text-sm text-muted mt-2">
              {plan === "free"
                ? "Free forever — upgrade any time."
                : subscription?.current_period_end
                ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString()}`
                : "Managed plan"}
            </p>
            {subscription?.provider && (
              <p className="text-[13px] text-muted mt-1 inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-green-600" />
                Provider: {subscription.provider}
                {stripeConfigured ? "" : " (not connected)"}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/pricing"
              className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center gap-2 hover:bg-brand-hover"
            >
              <CreditCard size={16} /> {plan === "free" ? "Upgrade plan" : "Change plan"}
            </Link>
            <BillingActions plan={plan} status={subscription?.status || "active"} />
          </div>
        </div>

        {!stripeConfigured && (
          <div className="mt-5 rounded-xl bg-brand-soft border border-brand/40 px-4 py-3 text-[13.5px]">
            <strong>Payments not yet connected.</strong> Upgrade checkout activates after a
            payment provider (Stripe) is configured with verified payment confirmation —
            Pixora never marks a payment as successful without provider verification.
          </div>
        )}
      </div>

      {/* payment history */}
      <section className="mt-10">
        <SectionHeader title="Payment history" />
        {!payments || payments.length === 0 ? (
          <EmptyState
            icon={<Receipt size={24} />}
            title="No payments yet"
            description="Invoices and payment records will appear here after your first successful payment."
            action={
              <Link href="/pricing" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center">
                View plans
              </Link>
            }
          />
        ) : (
          <div className="rounded-2xl border border-line bg-white overflow-hidden divide-y divide-line">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center gap-4 px-5 py-4">
                <span className="w-10 h-10 rounded-xl bg-surface grid place-items-center shrink-0">
                  <Receipt size={16} className="text-muted" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{p.description || `Pixora ${p.plan ?? ""} plan`}</p>
                  <p className="text-xs text-muted">
                    {timeAgo(p.created_at)} · {p.provider}
                    {p.provider_ref ? ` · ${p.provider_ref}` : ""}
                  </p>
                </div>
                <span
                  className={`text-[11.5px] font-bold px-2.5 py-1 rounded-full capitalize ${
                    p.status === "succeeded"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : p.status === "pending"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-red-50 text-red-600 border border-red-200"
                  }`}
                >
                  {p.status}
                </span>
                <span className="text-sm font-bold tabular-nums">
                  ${Number(p.amount).toFixed(2)} {p.currency.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="text-[13px] text-muted mt-8 inline-flex items-center gap-1.5">
        <ExternalLink size={13} />
        Commercial licensing for media is handled separately by each source and is not part
        of any Pixora subscription.
      </p>
    </div>
  );
}
