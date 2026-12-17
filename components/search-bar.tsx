"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Clock, TrendingUp, Image as ImageIcon, Clapperboard, Layers } from "lucide-react";
import { cn, TRENDING_KEYWORDS } from "@/lib/utils";
import { useAuth } from "./app-providers";
import { createClient } from "@/lib/supabase/client";

type TypeOpt = "all" | "image" | "video";

const TYPES: { id: TypeOpt; label: string; icon: React.ElementType }[] = [
  { id: "all", label: "All", icon: Layers },
  { id: "image", label: "Images", icon: ImageIcon },
  { id: "video", label: "Videos", icon: Clapperboard },
];

const RECENT_KEY = "pixora:recent-searches";

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

export function pushRecent(q: string) {
  try {
    const list = [q, ...readRecent().filter((x) => x !== q)].slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function SearchBar({
  size = "lg",
  initialQuery = "",
  initialType = "all",
  autoFocus = false,
  showTypeSelector = true,
}: {
  size?: "lg" | "md";
  initialQuery?: string;
  initialType?: TypeOpt;
  autoFocus?: boolean;
  showTypeSelector?: boolean;
}) {
  const router = useRouter();
  const { user } = useAuth();
  const [q, setQ] = useState(initialQuery);
  const [type, setType] = useState<TypeOpt>(initialType);
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRecent(readRecent());
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const go = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    pushRecent(trimmed);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}&type=${type}`);
  };

  const suggestions = useMemo(() => {
    const source = [...recent.map((r) => ({ text: r, kind: "recent" as const })),
      ...TRENDING_KEYWORDS.map((t) => ({ text: t, kind: "trending" as const }))];
    if (!q.trim()) return source.slice(0, 8);
    const lower = q.toLowerCase();
    return source.filter((s) => s.text.toLowerCase().includes(lower)).slice(0, 7);
  }, [q, recent]);

  return (
    <div ref={boxRef} className="relative w-full">
      <div
        className={cn(
          "flex items-center gap-2 bg-white border border-line rounded-full shadow-soft transition-all",
          size === "lg" ? "h-14 md:h-16 px-2 md:px-2.5" : "h-12 px-2",
          open ? "border-brand-hover shadow-lift" : ""
        )}
      >
        <Search size={size === "lg" ? 20 : 18} className="ml-3 text-muted shrink-0" />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(q);
          }}
          className="flex-1 flex items-center min-w-0"
        >
          <label htmlFor="pixora-search" className="sr-only">Search Pixora</label>
          <input
            id="pixora-search"
            value={q}
            autoFocus={autoFocus}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search for anything visual…"
            className={cn(
              "w-full bg-transparent outline-none placeholder:text-muted min-w-0",
              size === "lg" ? "text-base md:text-lg" : "text-sm"
            )}
          />
        </form>

        {showTypeSelector && (
          <div className="hidden sm:flex items-center bg-surface rounded-full p-1 gap-0.5 shrink-0">
            {TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => setType(t.id)}
                aria-pressed={type === t.id}
                className={cn(
                  "flex items-center gap-1.5 h-9 px-3 rounded-full text-[13px] font-semibold transition-colors",
                  type === t.id ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink"
                )}
              >
                <t.icon size={14} />
                <span className="hidden md:inline">{t.label}</span>
              </button>
            ))}
          </div>
        )}

        <button
          onClick={() => go(q)}
          className={cn(
            "shrink-0 rounded-full font-semibold text-sm transition-colors",
            size === "lg" ? "h-11 md:h-12 px-5" : "h-10 px-4",
            "bg-brand text-ink hover:bg-brand-hover"
          )}
        >
          Explore
        </button>
      </div>

      {/* suggestions */}
      {open && suggestions.length > 0 && (
        <div className="absolute z-40 mt-2 w-full bg-white rounded-2xl border border-line shadow-lift overflow-hidden py-2 max-h-80 overflow-y-auto thin-scroll">
          <p className="px-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">
            {q.trim() ? "Suggestions" : "Recent & trending"}
          </p>
          {suggestions.map((s) => (
            <button
              key={s.text + s.kind}
              onClick={() => go(s.text)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left hover:bg-surface"
            >
              {s.kind === "recent" ? (
                <Clock size={15} className="text-muted" />
              ) : (
                <TrendingUp size={15} className="text-brand-hover" />
              )}
              <span className="truncate">{s.text}</span>
              <span className="ml-auto text-[11px] text-muted capitalize">{s.kind}</span>
            </button>
          ))}
          {user && !q.trim() && (
            <button
              onClick={() => {
                setOpen(false);
                router.push("/history");
              }}
              className="w-full text-left px-4 pt-2 mt-1 border-t border-line text-[13px] text-muted hover:text-ink"
            >
              View full search history →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
