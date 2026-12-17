import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Syncs the ADMIN_EMAILS grants into profiles.role (service-side only).
 * Called once per signed-in session from the client; no-ops otherwise.
 * Users can never self-promote: this is the only role write path.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json({ ok: false, reason: "not_admin" });
  }

  try {
    const admin = createAdminClient();
    await admin
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", user.id)
      .neq("role", "admin");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "sync failed" },
      { status: 500 }
    );
  }
}
