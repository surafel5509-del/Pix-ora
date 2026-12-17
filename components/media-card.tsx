"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Download, ArrowUpRight, Play } from "lucide-react";
import type { MediaItem } from "@/lib/media/types";
import { cn, formatDuration } from "@/lib/utils";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { createClient } from "@/lib/supabase/client";
import { SaveToCollection } from "./save-to-collection";

export function itemHref(item: MediaItem) {
  return `/${item.media_type === "video" ? "video" : "image"}/${encodeURIComponent(item.id)}`;
}

export function SaveButton({
  item,
  className,
  size = 16,
  initialSaved,
}: {
  item: MediaItem;
  className?: string;
  size?: number;
  initialSaved?: boolean;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [saved, setSaved] = useState(!!initialSaved);
  const [busy, setBusy] = useState(false);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast("Log in to save media to your library", "info");
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    if (busy) return;
    setBusy(true);
    const supabase = createClient();
    try {
      if (saved) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("media_id", item.id);
        if (error) throw error;
        setSaved(false);
        toast("Removed from saved");
      } else {
        const { error } = await supabase.from("favorites").upsert(
          {
            user_id: user.id,
            media_id: item.id,
            provider: item.provider,
            media_type: item.media_type,
            title: item.title,
            thumbnail: item.thumbnail,
            preview_url: item.preview_url,
            original_url: item.original_url,
            source_page: item.source_page,
            creator_name: item.creator.name,
          },
          { onConflict: "user_id,media_id", ignoreDuplicates: true }
        );
        if (error) throw error;
        setSaved(true);
        toast("Saved to your library", "success");
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update save state", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      aria-label={saved ? "Unsave" : "Save"}
      aria-pressed={saved}
      className={cn(
        "w-9 h-9 grid place-items-center rounded-full backdrop-blur transition-all border",
        saved
          ? "bg-brand border-brand text-ink"
          : "bg-white/90 border-white/60 text-ink hover:bg-brand hover:border-brand",
        className
      )}
    >
      <Heart size={size} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function DownloadButton({
  item,
  className,
  variant = "overlay",
}: {
  item: MediaItem;
  className?: string;
  variant?: "overlay" | "block";
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const options = item.media_type === "video"
    ? (item.resolutions?.length
        ? item.resolutions
        : [{ label: "Original", url: item.original_url }])
    : [
        { label: "Original", url: item.original_url },
        ...(item.preview_url !== item.original_url ? [{ label: "Large", url: item.preview_url }] : []),
        ...(item.thumbnail !== item.original_url ? [{ label: "Medium", url: item.thumbnail }] : []),
      ];

  const start = async (url: string, label: string) => {
    setOpen(false);
    if (!item.download_permission || !url) {
      toast("This source does not permit direct download", "error");
      return;
    }
    window.open(`/api/download?src=${encodeURIComponent(url)}&name=${encodeURIComponent(item.title)}`, "_blank");
    if (user) {
      try {
        await createClient().from("downloads").insert({
          user_id: user.id,
          media_id: item.id,
          provider: item.provider,
          media_type: item.media_type,
          title: item.title,
          file_url: url,
          resolution: label,
        });
      } catch {
        /* history logging is best-effort */
      }
    }
    toast(`Downloading ${label}…`, "success");
  };

  if (variant === "block") {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen((v) => !v)}
          disabled={!item.download_permission}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={16} /> Download{item.media_type === "video" ? "" : " image"}
        </button>
        {open && <OptionsMenu options={options} onPick={start} onClose={() => setOpen(false)} />}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label="Download"
        disabled={!item.download_permission}
        className={cn(
          "w-9 h-9 grid place-items-center rounded-full bg-white/90 border border-white/60 backdrop-blur transition-all hover:bg-brand hover:border-brand disabled:opacity-40",
          className
        )}
      >
        <Download size={16} />
      </button>
      {open && <OptionsMenu options={options} onPick={start} onClose={() => setOpen(false)} />}
    </div>
  );
}

function OptionsMenu({
  options,
  onPick,
  onClose,
}: {
  options: { label: string; url: string }[];
  onPick: (url: string, label: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); onClose(); }} />
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 bottom-11 z-50 w-44 bg-white rounded-xl border border-line shadow-lift py-1.5 overflow-hidden"
      >
        <p className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">Download</p>
        {options.map((o) => (
          <button
            key={o.label}
            onClick={() => onPick(o.url, o.label)}
            className="w-full text-left px-3.5 py-2 text-sm hover:bg-surface flex items-center justify-between"
          >
            {o.label}
            <ArrowUpRight size={13} className="text-muted" />
          </button>
        ))}
      </div>
    </>
  );
}

export function MediaCard({
  item,
  priority = false,
  showSave = true,
}: {
  item: MediaItem;
  priority?: boolean;
  showSave?: boolean;
}) {
  const ratio = item.width && item.height ? item.height / item.width : undefined;

  return (
    <article className="group relative">
      <Link
        href={itemHref(item)}
        className="block rounded-2xl overflow-hidden bg-surface border border-line relative"
        aria-label={item.title}
      >
        <div style={ratio ? { aspectRatio: `1 / ${ratio}` } : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.thumbnail}
            alt={item.title}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={(e) => {
              const el = e.currentTarget;
              if (el.src !== item.preview_url && item.preview_url) el.src = item.preview_url;
            }}
          />
        </div>

        {/* hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="absolute top-2.5 right-2.5 flex gap-2 translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
          {showSave && <SaveButton item={item} />}
          <DownloadButton item={item} />
        </div>

        <div className="absolute bottom-0 inset-x-0 p-3 translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
          <p className="text-white text-[13px] font-semibold drop-shadow truncate">{item.title}</p>
          <p className="text-white/80 text-[12px] truncate">{item.creator.name}</p>
        </div>

        {item.media_type === "video" && (
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <span className="flex items-center gap-1 bg-black/65 backdrop-blur text-white text-[11px] font-semibold px-2 py-1 rounded-full">
              <Play size={10} fill="currentColor" /> {formatDuration(item.duration)}
            </span>
            {item.height ? (
              <span className="bg-black/65 backdrop-blur text-white text-[11px] font-semibold px-2 py-1 rounded-full">
                {item.height >= 2160 ? "4K" : item.height >= 1080 ? "1080p" : item.height >= 720 ? "720p" : `${item.height}p`}
              </span>
            ) : null}
          </div>
        )}
        {item.media_type === "image" && (
          <span className="absolute top-2.5 left-2.5 bg-white/85 backdrop-blur text-ink text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            {item.provider_name}
          </span>
        )}
      </Link>

      {/* attribution strip */}
      <div className="flex items-center justify-between gap-2 px-1 pt-2">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-ink truncate">{item.title}</p>
          <p className="text-[11.5px] text-muted truncate">
            {item.creator.url ? (
              <a href={item.creator.url} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                {item.creator.name}
              </a>
            ) : (
              item.creator.name
            )}
            {" · "}
            <a href={item.source_page} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              {item.provider_name}
            </a>
          </p>
        </div>
        <div className="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity md:opacity-0">
          <SaveToCollection item={item} />
        </div>
      </div>
    </article>
  );
}
