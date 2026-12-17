import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PLANS: Record<string, number> = { pro: 8, business: 24 };

/**
 * Starts a subscription checkout.
 * If no payment provider is configured, responds honestly instead of
 * faking a successful payment.
 */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in to upgrade." }, { status: 401 });
  }

  let plan = "";
  try {
    const body = await req.json();
    plan = String(body.plan || "");
  } catch {
    /* ignore */
  }

  if (!(plan in PLANS)) {
    return NextResponse.json({ error: "Unknown plan." }, { status: 400 });
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;

  // No provider connected → record intent honestly and tell the truth.
  if (!stripeKey) {
    const admin = createAdminClient();
    await admin.from("payment_records").insert({
      user_id: user.id,
      amount: PLANS[plan],
      currency: "usd",
      status: "pending",
      provider: "unconfigured",
      description: `Pixora ${plan} plan — awaiting payment provider`,
    });
    return NextResponse.json(
      {
        error:
          "Payments are not configured yet. Connect a payment provider (Stripe) to enable upgrades — no payment has been taken.",
        configured: false,
      },
      { status: 503 }
    );
  }

  // Stripe integration point: create a Checkout Session server-side here,
  // verify the webhook, then update the subscription. Never trust client claims.
  return NextResponse.json(
    { error: "Stripe checkout session creation is not wired up yet." },
    { status: 501 }
  );
}
