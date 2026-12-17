import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Deletes the authenticated user's account and all personal data.
 * Requires the user's session; the username must be typed to confirm.
 */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let confirmUsername = "";
  try {
    const body = await req.json();
    confirmUsername = String(body.confirm_username || "").toLowerCase().trim();
  } catch {
    /* no body */
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();

  if (!profile || profile.username !== confirmUsername) {
    return NextResponse.json(
      { error: "Confirmation does not match your username" },
      { status: 400 }
    );
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Deletion failed" },
      { status: 500 }
    );
  }
}
