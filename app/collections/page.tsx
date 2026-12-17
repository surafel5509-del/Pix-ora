import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CollectionsClient } from "@/components/collections-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections",
  description: "Organize your saved images and videos into beautiful collections.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/collections");

  const sp = await searchParams;

  return (
    <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Your library</h1>
        <p className="text-sm text-muted mt-1">
          Saved visuals and collections — synced to your account.
        </p>
      </div>
      <CollectionsClient initialTab={sp.tab} />
    </div>
  );
}
