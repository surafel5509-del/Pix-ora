import Link from "next/link";
import { ExternalLink, BadgeCheck } from "lucide-react";
import type { MediaItem } from "@/lib/media/types";

/** Attribution + license block shared by image & video detail pages. */
export function CreatorCard({ item }: { item: MediaItem }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Creator</p>
      <div className="flex items-center gap-3 mt-2.5">
        <span className="w-10 h-10 rounded-full bg-brand-soft border border-line grid place-items-center font-bold text-sm">
          {item.creator.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{item.creator.name}</p>
          <p className="text-xs text-muted truncate">{item.provider_name}</p>
        </div>
        <BadgeCheck size={17} className="text-brand-hover shrink-0 ml-auto" aria-label="Verified source" />
      </div>

      <dl className="mt-4 space-y-2.5 text-sm border-t border-line pt-3.5">
        {item.width && item.height && (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Dimensions</dt>
            <dd className="font-medium">{item.width} × {item.height}</dd>
          </div>
        )}
        {item.duration ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Duration</dt>
            <dd className="font-medium">{Math.floor(item.duration / 60)}m {Math.round(item.duration % 60)}s</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Source</dt>
          <dd className="font-medium">{item.provider_name}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">License</dt>
          <dd className="font-medium text-right">
            <a
              href={item.license_url || item.source_page}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brand-hover"
            >
              {item.license}
            </a>
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Download</dt>
          <dd className="font-medium">
            {item.download_permission ? "Permitted by source" : "View only"}
          </dd>
        </div>
      </dl>

      <a
        href={item.source_page}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 h-10 w-full inline-flex items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold hover:border-brand-hover hover:bg-brand-soft transition-colors"
      >
        Open original source <ExternalLink size={14} />
      </a>
    </div>
  );
}
