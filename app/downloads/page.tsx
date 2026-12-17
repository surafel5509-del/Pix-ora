import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, ExternalLink, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/states";
import { timeAgo, formatDuration } from "@/lib/utils";
import { ClearHistoryButton } from "@/components/clear-history-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Download history" };

export default async function DownloadsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/downloads");

  const { data: downloads } = await supabase
    .from("downloads")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-6 py-8">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Download history</h1>
          <p className="text-sm text-muted mt-1">
            Files you&apos;ve downloaded through Pixora. Downloads respect each source&apos;s license.
          </p>
        </div>
        {downloads && downloads.length > 0 && (
          <ClearHistoryButton table="downloads" label="Clear all" />
        )}
      </div>

      {!downloads || downloads.length === 0 ? (
        <EmptyState
          icon={<Download size={24} />}
          title="No downloads yet"
          description="When you download an image or video, it will be listed here with its resolution and source."
          action={
            <Link href="/explore" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center">
              Explore visuals
            </Link>
          }
        />
      ) : (
        <ul className="rounded-2xl border border-line bg-white divide-y divide-line overflow-hidden">
          {downloads.map((d) => (
            <li key={d.id} className="flex items-center gap-4 px-4 sm:px-5 py-4">
              <span className="w-10 h-10 rounded-xl bg-brand-soft grid place-items-center shrink-0">
                <Download size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{d.title || d.media_id}</p>
                <p className="text-xs text-muted truncate">
                  {d.provider} · {d.media_type} · {d.resolution || "original"} · {timeAgo(d.created_at)}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <a
                  href={`/api/download?src=${encodeURIComponent(d.file_url)}&name=${encodeURIComponent(d.title || d.media_id)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 rounded-full bg-brand text-ink text-[13px] font-semibold inline-flex items-center gap-1.5 hover:bg-brand-hover"
                >
                  Again <ExternalLink size={13} />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
