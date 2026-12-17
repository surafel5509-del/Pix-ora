"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Check, X, Star, Globe, Lock, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";
import { timeAgo, cn } from "@/lib/utils";

interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  query: string;
  icon: string | null;
  position: number;
}

interface Collection {
  id: string;
  name: string;
  item_count: number;
  is_public: boolean;
  created_at: string;
  owner_id: string;
}

export function AdminContent() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"categories" | "collections">("categories");
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", query: "", description: "", icon: "sparkles" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const supabase = createClient();
    const [c, col] = await Promise.all([
      supabase.from("categories").select("*").order("position"),
      supabase
        .from("collections")
        .select("id, name, item_count, is_public, created_at, owner_id")
        .order("item_count", { ascending: false })
        .limit(100),
    ]);
    setCategories((c.data as Category[]) ?? []);
    setCollections((col.data as Collection[]) ?? []);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveCategory = async () => {
    if (!form.name.trim() || !form.query.trim()) return toast("Name and query are required", "error");
    setBusy(true);
    try {
      const supabase = createClient();
      if (editing) {
        const { error } = await supabase
          .from("categories")
          .update({
            name: form.name.trim(),
            query: form.query.trim(),
            description: form.description.trim() || null,
            icon: form.icon || null,
          })
          .eq("id", editing.id);
        if (error) throw error;
      } else {
        const slug = (form.slug || form.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const { error } = await supabase.from("categories").insert({
          slug,
          name: form.name.trim(),
          query: form.query.trim(),
          description: form.description.trim() || null,
          icon: form.icon || null,
          position: categories.length + 1,
        });
        if (error) throw error;
      }
      toast("Category saved", "success");
      setEditing(null);
      setCreating(false);
      setForm({ name: "", slug: "", query: "", description: "", icon: "sparkles" });
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (c: Category) => {
    if (!confirm(`Delete category “${c.name}”?`)) return;
    try {
      const { error } = await createClient().from("categories").delete().eq("id", c.id);
      if (error) throw error;
      setCategories((l) => l.filter((x) => x.id !== c.id));
      toast("Category deleted");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Delete failed", "error");
    }
  };

  const toggleCollection = async (c: Collection) => {
    try {
      const { error } = await createClient()
        .from("collections")
        .update({ is_public: !c.is_public })
        .eq("id", c.id);
      if (error) throw error;
      setCollections((l) => l.map((x) => (x.id === c.id ? { ...x, is_public: !x.is_public } : x)));
      toast(!c.is_public ? "Featured (public)" : "Unfeatured (private)", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {(["categories", "collections"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "h-10 px-5 rounded-full text-[13.5px] font-semibold capitalize",
              tab === t ? "bg-ink text-white" : "bg-surface text-muted hover:text-ink"
            )}
          >
            {t}
          </button>
        ))}
        <button onClick={load} className="ml-auto h-10 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {tab === "categories" && (
        <div className="rounded-2xl border border-line bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-line">
            <div>
              <h2 className="font-bold">Categories</h2>
              <p className="text-[13px] text-muted">Curated browse themes shown on the homepage.</p>
            </div>
            <button
              onClick={() => {
                setCreating(true);
                setEditing(null);
                setForm({ name: "", slug: "", query: "", description: "", icon: "sparkles" });
              }}
              className="h-9 px-4 rounded-full bg-brand text-ink text-[13.5px] font-semibold inline-flex items-center gap-1.5"
            >
              <Plus size={15} /> New category
            </button>
          </div>

          {(creating || editing) && (
            <div className="p-5 bg-brand-soft/40 border-b border-line grid sm:grid-cols-2 gap-3">
              <input placeholder="Name (e.g. Astronomy)" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="h-10 px-3.5 rounded-lg border border-line text-sm outline-none focus:border-brand-hover" />
              <input placeholder="Search query (e.g. space stars)" value={form.query} onChange={(e) => setForm((f) => ({ ...f, query: e.target.value }))} className="h-10 px-3.5 rounded-lg border border-line text-sm outline-none focus:border-brand-hover" />
              {!editing && (
                <input placeholder="slug (auto-generated if empty)" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="h-10 px-3.5 rounded-lg border border-line text-sm outline-none focus:border-brand-hover" />
              )}
              <input placeholder="Icon (lucide name, e.g. sparkles)" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className="h-10 px-3.5 rounded-lg border border-line text-sm outline-none focus:border-brand-hover" />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="sm:col-span-2 h-10 px-3.5 rounded-lg border border-line text-sm outline-none focus:border-brand-hover" />
              <div className="sm:col-span-2 flex gap-2 justify-end">
                <button onClick={() => { setCreating(false); setEditing(null); }} className="h-9 px-4 rounded-lg border border-line text-sm font-semibold">Cancel</button>
                <button onClick={saveCategory} disabled={busy} className="h-9 px-5 rounded-lg bg-ink text-white text-sm font-semibold disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
              </div>
            </div>
          )}

          <div className="divide-y divide-line">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="w-8 h-8 rounded-lg bg-brand-soft grid place-items-center text-[12px] font-bold shrink-0">
                  {c.position}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{c.name}</p>
                  <p className="text-[12.5px] text-muted truncate">/{c.slug} · “{c.query}”</p>
                </div>
                <button
                  onClick={() => {
                    setEditing(c);
                    setCreating(false);
                    setForm({ name: c.name, slug: c.slug, query: c.query, description: c.description || "", icon: c.icon || "" });
                  }}
                  className="w-9 h-9 grid place-items-center rounded-lg border border-line hover:border-brand-hover"
                  aria-label={`Edit ${c.name}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => deleteCategory(c)}
                  className="w-9 h-9 grid place-items-center rounded-lg border border-line hover:text-red-600 hover:border-red-200"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "collections" && (
        <div className="rounded-2xl border border-line bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-line">
            <h2 className="font-bold">Featured collections</h2>
            <p className="text-[13px] text-muted">Toggle public visibility to feature a collection on profiles and the homepage.</p>
          </div>
          <div className="divide-y divide-line">
            {collections.length === 0 && (
              <p className="px-5 py-6 text-sm text-muted">No collections exist yet.</p>
            )}
            {collections.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-5 py-3.5">
                <span className="w-9 h-9 rounded-lg bg-surface grid place-items-center shrink-0">
                  {c.is_public ? <Globe size={15} /> : <Lock size={15} className="text-muted" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{c.name}</p>
                  <p className="text-[12.5px] text-muted">
                    {c.item_count} items · {timeAgo(c.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => toggleCollection(c)}
                  className={cn(
                    "h-9 px-4 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 border",
                    c.is_public ? "bg-brand-soft border-brand/50" : "bg-white border-line"
                  )}
                >
                  {c.is_public ? <Check size={14} /> : <Star size={14} />}
                  {c.is_public ? "Featured" : "Feature"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
