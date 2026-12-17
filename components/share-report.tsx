"use client";

import { useState } from "react";
import { Share2, Flag, Link2, Check } from "lucide-react";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { createClient } from "@/lib/supabase/client";
import type { MediaItem } from "@/lib/media/types";

export function ShareButton({ item }: { item: MediaItem }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/${item.media_type === "video" ? "video" : "image"}/${encodeURIComponent(item.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("Link copied to clipboard", "success");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user dismissed share sheet */
    }
  };

  return (
    <button
      onClick={share}
      className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-line bg-white text-sm font-semibold hover:border-muted/40 transition-colors"
    >
      {copied ? <Check size={16} className="text-brand-hover" /> : <Share2 size={16} />}
      {copied ? "Copied" : "Share"}
    </button>
  );
}

const REASONS = ["Inappropriate content", "Copyright concern", "Misleading title", "Broken media", "Other"];

export function ReportButton({ item }: { item: MediaItem }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async () => {
    if (!user) {
      toast("Log in to report media", "info");
      window.location.href = `/login?next=${window.location.pathname}`;
      return;
    }
    setSending(true);
    try {
      const { error } = await createClient().from("reports").insert({
        reporter_id: user.id,
        media_id: item.id,
        provider: item.provider,
        reason,
        details: details || null,
      });
      if (error) throw error;
      toast("Report submitted — thank you", "success");
      setOpen(false);
      setDetails("");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not submit report", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 text-[13px] font-medium text-muted hover:text-ink"
      >
        <Flag size={14} /> Report
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] bg-black/40 grid place-items-center px-4" onClick={() => setOpen(false)}>
          <div
            className="bg-white rounded-2xl border border-line shadow-lift w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Report media"
          >
            <h3 className="font-bold text-lg">Report this media</h3>
            <p className="text-sm text-muted mt-1">
              Reports are reviewed by the Pixora team. The media itself stays hosted by its source.
            </p>

            <div className="mt-4 space-y-1.5">
              {REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer ${
                    reason === r ? "border-brand bg-brand-soft" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="accent-yellow-500"
                  />
                  {r}
                </label>
              ))}
            </div>

            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Additional details (optional)"
              rows={3}
              className="mt-3 w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-brand-hover resize-none"
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setOpen(false)}
                className="h-10 px-5 rounded-full text-sm font-semibold border border-line hover:bg-surface"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={sending}
                className="h-10 px-5 rounded-full text-sm font-semibold bg-ink text-white hover:bg-black disabled:opacity-50"
              >
                {sending ? "Submitting…" : "Submit report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
