"use client";

import { useState } from "react";
import { Pencil, Check, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "./toast";
import { inputClass } from "./auth-shell";

interface ProfileRow {
  id: string;
  full_name: string | null;
  bio: string | null;
  website: string | null;
  avatar_url: string | null;
}

export function EditProfile({ profile }: { profile: ProfileRow }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: profile.full_name || "",
    bio: profile.bio || "",
    website: profile.website || "",
    avatar_url: profile.avatar_url || "",
  });
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (form.website && !/^https?:\/\//.test(form.website)) {
      toast("Website must start with http:// or https://", "error");
      return;
    }
    setBusy(true);
    try {
      const { error } = await createClient()
        .from("profiles")
        .update({
          full_name: form.full_name.trim() || null,
          bio: form.bio.trim() || null,
          website: form.website.trim() || null,
          avatar_url: form.avatar_url.trim() || null,
        })
        .eq("id", profile.id);
      if (error) throw error;
      toast("Profile updated", "success");
      setOpen(false);
      window.location.reload();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update profile", "error");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="h-11 px-6 rounded-full border border-line bg-white text-sm font-semibold inline-flex items-center gap-2 hover:border-brand-hover"
      >
        <Pencil size={15} /> Edit profile
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] bg-black/40 grid place-items-center px-4" onClick={() => setOpen(false)}>
      <div
        className="bg-white rounded-2xl shadow-lift w-full max-w-md p-6 max-h-[90vh] overflow-y-auto thin-scroll"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">Edit profile</h3>
          <button onClick={() => setOpen(false)} aria-label="Close" className="text-muted hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label htmlFor="ep-name" className="text-[13px] font-semibold">Full name</label>
            <input
              id="ep-name"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className={inputClass + " mt-1.5 h-11"}
              maxLength={80}
            />
          </div>
          <div>
            <label htmlFor="ep-bio" className="text-[13px] font-semibold">Bio</label>
            <textarea
              id="ep-bio"
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              rows={3}
              maxLength={500}
              placeholder="Tell the world what inspires you…"
              className="mt-1.5 w-full px-4 py-3 rounded-xl border border-line text-[15px] outline-none focus:border-brand-hover resize-none"
            />
            <p className="text-[12px] text-muted mt-1">{form.bio.length}/500</p>
          </div>
          <div>
            <label htmlFor="ep-web" className="text-[13px] font-semibold">Website</label>
            <input
              id="ep-web"
              value={form.website}
              onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
              placeholder="https://yoursite.com"
              className={inputClass + " mt-1.5 h-11"}
            />
          </div>
          <div>
            <label htmlFor="ep-avatar" className="text-[13px] font-semibold">Avatar image URL</label>
            <input
              id="ep-avatar"
              value={form.avatar_url}
              onChange={(e) => setForm((f) => ({ ...f, avatar_url: e.target.value }))}
              placeholder="https://…/avatar.jpg"
              className={inputClass + " mt-1.5 h-11"}
            />
            <p className="text-[12px] text-muted mt-1.5">
              Pixora never stores media uploads — use an image URL you already have (e.g. your Gravatar).
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setOpen(false)} className="h-10 px-5 rounded-full border border-line text-sm font-semibold">
            Cancel
          </button>
          <button
            onClick={save}
            disabled={busy}
            className="h-10 px-5 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Check size={15} /> {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
