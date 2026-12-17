"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Kind = "image" | "video" | "all";

const ORIENTATIONS = [
  { value: "", label: "Any orientation" },
  { value: "landscape", label: "Landscape" },
  { value: "portrait", label: "Portrait" },
  { value: "square", label: "Square" },
];

const SORTS = [
  { value: "", label: "Relevance" },
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
];

const COLORS = [
  { value: "", label: "Any color" },
  { value: "red", label: "Red", hex: "#ef4444" },
  { value: "orange", label: "Orange", hex: "#f97316" },
  { value: "yellow", label: "Yellow", hex: "#eab308" },
  { value: "green", label: "Green", hex: "#22c55e" },
  { value: "blue", label: "Blue", hex: "#3b82f6" },
  { value: "purple", label: "Purple", hex: "#a855f7" },
  { value: "pink", label: "Pink", hex: "#ec4899" },
  { value: "black", label: "Black", hex: "#111111" },
  { value: "white", label: "White", hex: "#ffffff" },
];

const DURATIONS = [
  { label: "Any duration", min: "", max: "" },
  { label: "Short (< 1 min)", min: "", max: "60" },
  { label: "1–5 minutes", min: "60", max: "300" },
  { label: "5+ minutes", min: "300", max: "" },
];

const RESOLUTIONS = [
  { label: "Any resolution", px: "" },
  { label: "HD (720p+)", px: "720" },
  { label: "Full HD (1080p+)", px: "1080" },
  { label: "4K (2160p+)", px: "2160" },
];

function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: string; label: string; hex?: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "h-10 px-3.5 rounded-full border text-[13.5px] font-medium flex items-center gap-2 transition-colors",
          value ? "border-brand bg-brand-soft" : "border-line bg-white hover:border-muted/40"
        )}
      >
        {current.hex && (
          <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ background: current.hex }} />
        )}
        {current.label}
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div role="listbox" className="absolute z-40 mt-1.5 min-w-44 bg-white rounded-xl border border-line shadow-lift py-1.5">
            {options.map((o) => (
              <button
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2 text-sm hover:bg-surface text-left"
              >
                <span className="flex items-center gap-2">
                  {o.hex && <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ background: o.hex }} />}
                  {o.label}
                </span>
                {o.value === value && <Check size={14} className="text-brand-hover" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Advanced search filters. All state lives in the URL so results are
 * shareable and the server can seed them.
 */
export function FilterBar({ kind = "all" }: { kind?: Kind }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const setParam = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    // reset pagination on filter change
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const active: { label: string; clear: Record<string, string> }[] = [];
  const orientation = sp.get("orientation");
  const sort = sp.get("sort");
  const color = sp.get("color");
  const minDuration = sp.get("min_duration");
  const maxDuration = sp.get("max_duration");
  const minHeightPx = sp.get("min_height_px");
  const type = sp.get("type");

  if (orientation) active.push({ label: `Orientation: ${orientation}`, clear: { orientation: "" } });
  if (sort) active.push({ label: `Sort: ${sort}`, clear: { sort: "" } });
  if (color) active.push({ label: `Color: ${color}`, clear: { color: "" } });
  if (minDuration || maxDuration) {
    const d = DURATIONS.find((d) => d.min === (minDuration || "") && d.max === (maxDuration || ""));
    active.push({ label: `Duration: ${d?.label ?? "custom"}`, clear: { min_duration: "", max_duration: "" } });
  }
  if (minHeightPx) active.push({ label: `≥ ${minHeightPx}p`, clear: { min_height_px: "" } });
  if (type && kind === "all") active.push({ label: `Type: ${type}`, clear: { type: "" } });

  const durationIndex = DURATIONS.findIndex(
    (d) => d.min === (minDuration || "") && d.max === (maxDuration || "")
  );
  const durationValue = String(durationIndex < 0 ? 0 : durationIndex);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="hidden sm:flex items-center gap-1.5 text-[13px] font-semibold text-muted mr-1">
        <SlidersHorizontal size={15} /> Filters
      </span>

      <Select
        label="Orientation"
        options={ORIENTATIONS}
        value={orientation || ""}
        onChange={(v) => setParam({ orientation: v })}
      />
      <Select
        label="Sort"
        options={SORTS}
        value={sort || ""}
        onChange={(v) => setParam({ sort: v })}
      />

      {(kind === "image" || kind === "all") && (
        <Select
          label="Color"
          options={COLORS}
          value={color || ""}
          onChange={(v) => setParam({ color: v })}
        />
      )}

      {kind === "video" && (
        <>
          <Select
            label="Duration"
            options={DURATIONS.map((d, i) => ({ value: String(i), label: d.label }))}
            value={durationValue}
            onChange={(v) => {
              const d = DURATIONS[Number(v)];
              setParam({ min_duration: d?.min ?? "", max_duration: d?.max ?? "" });
            }}
          />
          <Select
            label="Resolution"
            options={RESOLUTIONS.map((r) => ({ value: r.px, label: r.label }))}
            value={minHeightPx || ""}
            onChange={(v) => setParam({ min_height_px: v })}
          />
        </>
      )}

      {active.length > 0 && (
        <>
          <span className="w-px h-6 bg-line mx-1" />
          {active.map((a) => (
            <button
              key={a.label}
              onClick={() => setParam(a.clear)}
              className="h-8 pl-3 pr-2 rounded-full bg-brand-soft border border-brand/50 text-[12.5px] font-medium flex items-center gap-1.5"
            >
              {a.label}
              <X size={13} />
            </button>
          ))}
          <button
            onClick={() => {
              const next = new URLSearchParams();
              const q = sp.get("q");
              const t = sp.get("type");
              if (q) next.set("q", q);
              if (t) next.set("type", t);
              router.replace(`${pathname}?${next.toString()}`, { scroll: false });
            }}
            className="text-[13px] font-semibold text-muted hover:text-ink underline underline-offset-2"
          >
            Clear all
          </button>
        </>
      )}
    </div>
  );
}
