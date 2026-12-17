"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Globe, Lock, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";

interface Collection {
  id: string;
  name: string;
  description: string | null;
  is_public: boolean;
}

/** Rename / edit visibility / delete — owner-only controls. */
export function CollectionActions({ collection }: { collection: Collection }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(collection.name);
  const [description, setDescription] = useState(collection.description || "");
  const [isPublic, setIsPublic] = useState(collection.is_public);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const { error } = await createClient()
        .from("collections")
        .update({ name: name.trim(), description: description.trim() || null, is_public: isPublic })
        .eq("id", collection.id);
      if (error) throw error;
      setEditing(false);
      toast("Collection updated", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this collection? Saved items stay in your library.")) return;
    setBusy(true);
    try {
      const { error } = await createClient().from("collections").delete().eq("id", collection.id);
      if (error) throw error;
      toast("Collection deleted");
      router.push("/collections");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <div className="w-full sm:w-96 rounded-2xl border border-line bg-white p-4 space-y-3">
        <div>
          <label htmlFor="col-name" className="text-[12.5px] font-semibold">Name</label>
          <input
            id="col-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full h-10 px-3 rounded-lg border border-line text-sm outline-none focus:border-brand-hover"
          />
        </div>
        <div>
          <label htmlFor="col-desc" className="text-[12.5px] font-semibold">Description</label>
          <textarea
            id="col-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="mt-1 w-full px-3 py-2 rounded-lg border border-line text-sm outline-none focus:border-brand-hover resize-none"
          />
        </div>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-yellow-500" />
          Public — anyone can view this collection
        </label>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setEditing(false)} className="h-9 px-4 rounded-lg border border-line text-sm font-semibold">
            Cancel
          </button>
          <button
            onClick={save}
            disabled={busy}
            className="h-9 px-4 rounded-lg bg-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Check size={14} /> Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={async () => {
          const next = !collection.is_public;
          try {
            const { error } = await createClient()
              .from("collections")
              .update({ is_public: next })
              .eq("id", collection.id);
            if (error) throw error;
            toast(next ? "Collection is now public" : "Collection is now private", "success");
            router.refresh();
          } catch (err) {
            toast(err instanceof Error ? err.message : "Update failed", "error");
          }
        }}
        className="h-10 px-4 rounded-full border border-line bg-white text-sm font-semibold inline-flex items-center gap-1.5 hover:border-brand-hover"
      >
        {collection.is_public ? <Globe size={15} /> : <Lock size={15} />}
        {collection.is_public ? "Public" : "Private"}
      </button>
      <button
        onClick={() => setEditing(true)}
        className="h-10 w-10 grid place-items-center rounded-full border border-line bg-white hover:border-brand-hover"
        aria-label="Edit collection"
      >
        <Pencil size={15} />
      </button>
      <button
        onClick={remove}
        disabled={busy}
        className="h-10 w-10 grid place-items-center rounded-full border border-line bg-white hover:text-red-600 hover:border-red-200 disabled:opacity-50"
        aria-label="Delete collection"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
