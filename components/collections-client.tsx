"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FolderHeart, Heart, Plus, Trash2, Lock, Globe, Images } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { EmptyState } from "./states";
import { MediaCard } from "./media-card";
import type { MediaItem } from "@/lib/media/types";
import { timeAgo, cn } from "@/lib/utils";

interface CollectionRow {
  id: string;
  name: string;
  description: string | null;
  is_public: boolean;
  item_count: number;
  cover_thumbnail: string | null;
  created_at: string;
}

function favToMedia(f: Record<string, unknown>): MediaItem {
  return {
    id: String(f.media_id),
    provider: String(f.provider),
    provider_name: String(f.provider),
    media_type: f.media_type === "video" ? "video" : "image",
    title: String(f.title || "Untitled"),
    thumbnail: String(f.thumbnail || ""),
    preview_url: String(f.preview_url || f.thumbnail || ""),
    original_url: String(f.original_url || ""),
    creator: { name: String(f.creator_name || "Unknown") },
    license: "See source",
    source_page: String(f.source_page || "#"),
    download_permission: true,
  };
}

export function CollectionsClient({ initialTab }: { initialTab?: string }) {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<"saved" | "collections">(initialTab === "saved" ? "saved" : "collections");
  const [collections, setCollections] = useState<CollectionRow[]>([]);
  const [favorites, setFavorites] = useState<Record<string, unknown>[]>([]);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    if (!user) return;
    const supabase = createClient();
    const [c, f] = await Promise.all([
      supabase.from("collections").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
      supabase.from("favorites").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(60),
    ]);
    setCollections((c.data as CollectionRow[]) ?? []);
    setFavorites((f.data as Record<string, unknown>[]) ?? []);
    setLoaded(true);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (loading || !user) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-64 rounded-full" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const createCollection = async () => {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    try {
      const { data, error } = await createClient()
        .from("collections")
        .insert({ owner_id: user.id, name, is_public: false })
        .select("*")
        .single();
      if (error) throw error;
      setCollections((c) => [data as CollectionRow, ...c]);
      setNewName("");
      setCreating(false);
      toast(`Collection “${name}” created`, "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not create collection", "error");
    } finally {
      setBusy(false);
    }
  };

  const removeCollection = async (c: CollectionRow) => {
    if (!confirm(`Delete “${c.name}”? This cannot be undone.`)) return;
    try {
      const { error } = await createClient().from("collections").delete().eq("id", c.id);
      if (error) throw error;
      setCollections((list) => list.filter((x) => x.id !== c.id));
      toast("Collection deleted");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not delete collection", "error");
    }
  };

  return (
    <div>
      {/* tabs */}
      <div className="flex items-center gap-2 mb-6">
        {([
          { id: "collections", label: "Collections", icon: FolderHeart },
          { id: "saved", label: "Saved", icon: Heart },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "h-10 px-4 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors",
              tab === t.id ? "bg-ink text-white" : "bg-surface text-muted hover:text-ink"
            )}
          >
            <t.icon size={15} /> {t.label}
            {t.id === "collections" && <span className="text-[12px] opacity-70">({collections.length})</span>}
            {t.id === "saved" && <span className="text-[12px] opacity-70">({favorites.length})</span>}
          </button>
        ))}

        <button
          onClick={() => setCreating(true)}
          className="ml-auto h-10 px-4 rounded-full bg-brand text-ink text-sm font-semibold flex items-center gap-1.5 hover:bg-brand-hover"
        >
          <Plus size={16} /> New collection
        </button>
      </div>

      {creating && (
        <div className="mb-6 flex gap-2">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createCollection()}
            placeholder="Collection name — e.g. My Wallpapers"
            className="flex-1 h-11 px-4 rounded-xl border border-line text-sm outline-none focus:border-brand-hover"
          />
          <button
            onClick={createCollection}
            disabled={busy || !newName.trim()}
            className="h-11 px-5 rounded-xl bg-ink text-white text-sm font-semibold disabled:opacity-50"
          >
            Create
          </button>
          <button
            onClick={() => setCreating(false)}
            className="h-11 px-4 rounded-xl border border-line text-sm font-semibold"
          >
            Cancel
          </button>
        </div>
      )}

      {tab === "collections" ? (
        collections.length === 0 && loaded ? (
          <EmptyState
            icon={<FolderHeart size={24} />}
            title="No collections yet"
            description="Create your first collection to organize saved visuals — like My Wallpapers, Design Inspiration or Travel Ideas."
            action={
              <button
                onClick={() => setCreating(true)}
                className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover"
              >
                Create collection
              </button>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {collections.map((c) => (
              <div key={c.id} className="group relative rounded-2xl border border-line bg-white overflow-hidden hover:shadow-soft transition-all">
                <Link href={`/collections/${c.id}`} className="block">
                  <div className="h-36 bg-gradient-to-br from-brand-soft via-white to-brand/25 relative overflow-hidden">
                    {c.cover_thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.cover_thumbnail} alt="" className="w-full h-full object-cover" loading="lazy" />
                    )}
                    <span className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur text-[11px] font-semibold px-2 py-1 rounded-full">
                      {c.is_public ? <Globe size={11} /> : <Lock size={11} />}
                      {c.is_public ? "Public" : "Private"}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-bold truncate">{c.name}</p>
                    <p className="text-[13px] text-muted truncate">
                      {c.item_count} item{c.item_count === 1 ? "" : "s"} · {timeAgo(c.created_at)}
                    </p>
                    {c.description && <p className="text-[13px] text-muted truncate mt-1">{c.description}</p>}
                  </div>
                </Link>
                <button
                  onClick={() => removeCollection(c)}
                  aria-label={`Delete ${c.name}`}
                  className="absolute top-3 left-3 w-8 h-8 grid place-items-center rounded-full bg-white/90 border border-line opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )
      ) : favorites.length === 0 && loaded ? (
        <EmptyState
          icon={<Heart size={24} />}
          title="Nothing saved yet"
          description="Tap the heart on any image or video to save it here."
          action={
            <Link href="/explore" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center">
              Start exploring
            </Link>
          }
        />
      ) : (
        <div className="masonry">
          {favorites.map((f) => (
            <MediaCard key={String(f.media_id)} item={favToMedia(f)} />
          ))}
        </div>
      )}
    </div>
  );
}
