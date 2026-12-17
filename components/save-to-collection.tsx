"use client";

import { useEffect, useState } from "react";
import { FolderPlus, Plus, Check } from "lucide-react";
import type { MediaItem } from "@/lib/media/types";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { createClient } from "@/lib/supabase/client";

/** Save an item into one of the user's collections. */
export function SaveToCollection({ item }: { item: MediaItem }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [collections, setCollections] = useState<{ id: string; name: string }[]>([]);
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    const supabase = createClient();
    supabase
      .from("collections")
      .select("id, name")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        setCollections(data ?? []);
        const items = await supabase
          .from("collection_items")
          .select("collection_id")
          .eq("media_id", item.id);
        const set: Record<string, boolean> = {};
        (items.data ?? []).forEach((r) => (set[r.collection_id] = true));
        setAdded(set);
      });
  }, [open, user, item.id]);

  if (!user) return null;

  const add = async (collectionId: string, name: string) => {
    const supabase = createClient();
    try {
      if (added[collectionId]) {
        const { error } = await supabase
          .from("collection_items")
          .delete()
          .eq("collection_id", collectionId)
          .eq("media_id", item.id);
        if (error) throw error;
        setAdded((a) => ({ ...a, [collectionId]: false }));
        toast(`Removed from ${name}`);
      } else {
        const { error } = await supabase.from("collection_items").insert({
          collection_id: collectionId,
          media_id: item.id,
          provider: item.provider,
          media_type: item.media_type,
          title: item.title,
          thumbnail: item.thumbnail,
          preview_url: item.preview_url,
          original_url: item.original_url,
          source_page: item.source_page,
          creator_name: item.creator.name,
          added_by: user.id,
        });
        if (error) throw error;
        setAdded((a) => ({ ...a, [collectionId]: true }));
        // keep cover + count fresh
        toast(`Saved to ${name}`, "success");
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update collection", "error");
    }
  };

  const createAndAdd = async () => {
    const name = newName.trim();
    if (!name) return;
    setCreating(true);
    const supabase = createClient();
    try {
      const { data, error } = await supabase
        .from("collections")
        .insert({ owner_id: user.id, name, is_public: false })
        .select("id, name")
        .single();
      if (error) throw error;
      setCollections((c) => [data, ...c]);
      setNewName("");
      await add(data.id, data.name);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not create collection", "error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label="Save to collection"
        className="w-9 h-9 grid place-items-center rounded-full bg-white/90 border border-white/60 backdrop-blur transition-all hover:bg-brand hover:border-brand"
      >
        <FolderPlus size={16} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setOpen(false); }} />
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 bottom-11 z-50 w-60 bg-white rounded-xl border border-line shadow-lift overflow-hidden"
          >
            <p className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-muted">
              Save to collection
            </p>
            <div className="max-h-48 overflow-y-auto thin-scroll py-1">
              {collections.length === 0 && (
                <p className="px-4 py-2 text-[13px] text-muted">No collections yet — create one below.</p>
              )}
              {collections.map((c) => (
                <button
                  key={c.id}
                  onClick={() => add(c.id, c.name)}
                  className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-sm hover:bg-surface text-left"
                >
                  <span className="truncate">{c.name}</span>
                  {added[c.id] && <Check size={15} className="text-brand-hover shrink-0" />}
                </button>
              ))}
            </div>
            <div className="border-t border-line p-2 flex gap-1.5">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createAndAdd()}
                placeholder="New collection…"
                className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-surface border border-line text-sm outline-none focus:border-brand-hover"
              />
              <button
                onClick={createAndAdd}
                disabled={creating || !newName.trim()}
                className="h-9 w-9 grid place-items-center rounded-lg bg-brand text-ink hover:bg-brand-hover disabled:opacity-50 shrink-0"
                aria-label="Create collection"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
