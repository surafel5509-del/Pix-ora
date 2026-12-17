import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Role-based gate for the entire /admin tree. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, username")
    .eq("id", user.id)
    .single();

  const admin = profile?.role === "admin" || isAdminEmail(user.email);

  if (!admin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-red-500">403</p>
        <h1 className="text-3xl font-extrabold mt-3">Admins only</h1>
        <p className="text-muted mt-3 text-sm leading-relaxed">
          Your account does not have administrator privileges. If you believe this is a
          mistake, contact the platform owner.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
