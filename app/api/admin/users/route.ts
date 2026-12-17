import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminEmail } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated", status: 401 as const };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin" && !isAdminEmail(user.email)) {
    return { error: "Forbidden", status: 403 as const };
  }
  return { user, admin: createAdminClient() };
}

/** GET /api/admin/users — list all users with profile data. */
export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const { data: profiles } = await auth.admin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    const { data: users } = await auth.admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const emailById = new Map(users?.users.map((u) => [u.id, u.email ?? ""]) ?? []);

    return NextResponse.json({
      users: (profiles ?? []).map((p) => ({
        ...p,
        email: emailById.get(p.id) || "",
        last_sign_in: users?.users.find((u) => u.id === p.id)?.last_sign_in_at ?? null,
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}

/** PATCH /api/admin/users — update a user's role / plan. */
export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const patch: Record<string, unknown> = {};
    if (body.role && ["user", "moderator", "admin"].includes(body.role)) patch.role = body.role;
    if (body.plan && ["free", "pro", "business"].includes(body.plan)) patch.plan = body.plan;
    if (!id || Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const { data, error } = await auth.admin
      .from("profiles")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;

    // sync subscription plan when plan changed
    if (patch.plan) {
      await auth.admin
        .from("subscriptions")
        .upsert({ user_id: id, plan: patch.plan, status: "active" }, { onConflict: "user_id" });
    }

    return NextResponse.json({ user: data });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Update failed" }, { status: 500 });
  }
}
