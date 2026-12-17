"use client";

import { useState } from "react";
import Link from "next/link";
import {
  User, Lock, Shield, Bell, Download, Link2, CreditCard, Trash2, Check, Eye, EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { inputClass } from "./auth-shell";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "profile", label: "Personal information", icon: User },
  { id: "security", label: "Account security", icon: Shield },
  { id: "password", label: "Password", icon: Lock },
  { id: "privacy", label: "Privacy", icon: Eye },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "downloads", label: "Download preferences", icon: Download },
  { id: "connected", label: "Connected accounts", icon: Link2 },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "danger", label: "Delete account", icon: Trash2 },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

interface Profile {
  id: string;
  full_name: string | null;
  bio: string | null;
  website: string | null;
  avatar_url: string | null;
  role: string;
  plan: string;
}

interface Prefs {
  profile_visible?: boolean;
  show_email?: boolean;
  notify_new_follower?: boolean;
  notify_system?: boolean;
  notify_collection?: boolean;
  download_quality?: string;
  [k: string]: unknown;
}

export function SettingsClient({
  email,
  username,
  profile,
  settings,
}: {
  email: string;
  username: string;
  profile: Profile;
  settings: Prefs;
}) {
  const { signOut } = useAuth();
  const { toast } = useToast();
  const [section, setSection] = useState<SectionId>("profile");
  const [form, setForm] = useState({
    full_name: profile.full_name || "",
    bio: profile.bio || "",
    website: profile.website || "",
    avatar_url: profile.avatar_url || "",
  });
  const [prefs, setPrefs] = useState<Prefs>({
    profile_visible: true,
    show_email: false,
    notify_new_follower: true,
    notify_system: true,
    notify_collection: true,
    download_quality: "original",
    ...settings,
  });
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async () => {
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
      toast("Profile saved", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const savePrefs = async (patch: Prefs) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      const { error } = await createClient().from("user_settings").upsert(
        { user_id: profile.id, settings: next },
        { onConflict: "user_id" }
      );
      if (error) throw error;
      toast("Preference saved", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not save preference", "error");
    }
  };

  const changePassword = async () => {
    if (pw.next.length < 8) return toast("New password must be 8+ characters", "error");
    if (pw.next !== pw.confirm) return toast("Passwords do not match", "error");
    setBusy(true);
    try {
      const { error } = await createClient().auth.updateUser({ password: pw.next });
      if (error) throw error;
      setPw({ current: "", next: "", confirm: "" });
      toast("Password updated", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not update password", "error");
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    const typed = prompt(
      "This permanently deletes your account and all personal data (collections, saved items, history). Type your username to confirm:"
    );
    if (!typed) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm_username: typed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Deletion failed");
      toast("Your account has been deleted", "success");
      await signOut();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not delete account", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grid md:grid-cols-[240px_1fr] gap-6 items-start">
      {/* section nav */}
      <nav aria-label="Settings sections" className="flex md:flex-col gap-1 overflow-x-auto thin-scroll md:sticky md:top-24 -mx-1 px-1">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={cn(
              "flex items-center gap-2.5 h-10 px-3.5 rounded-xl text-[13.5px] font-medium whitespace-nowrap transition-colors text-left",
              section === s.id ? "bg-brand-soft text-ink" : "text-muted hover:bg-surface hover:text-ink"
            )}
          >
            <s.icon size={15.5} /> {s.label}
          </button>
        ))}
      </nav>

      <div className="rounded-2xl border border-line bg-white p-5 sm:p-7 min-h-[420px]">
        {/* ---------- profile ---------- */}
        {section === "profile" && (
          <div>
            <h2 className="font-bold text-lg">Personal information</h2>
            <p className="text-sm text-muted mt-1">Visible on your public profile.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="s-name" className="text-[13px] font-semibold">Full name</label>
                <input id="s-name" value={form.full_name} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))} className={inputClass + " mt-1.5 h-11"} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="s-bio" className="text-[13px] font-semibold">Bio</label>
                <textarea id="s-bio" value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} rows={3} maxLength={500} className="mt-1.5 w-full px-4 py-3 rounded-xl border border-line outline-none focus:border-brand-hover resize-none text-[15px]" />
              </div>
              <div>
                <label htmlFor="s-web" className="text-[13px] font-semibold">Website</label>
                <input id="s-web" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} placeholder="https://" className={inputClass + " mt-1.5 h-11"} />
              </div>
              <div>
                <label htmlFor="s-avatar" className="text-[13px] font-semibold">Avatar URL</label>
                <input id="s-avatar" value={form.avatar_url} onChange={(e) => setForm((f) => ({ ...f, avatar_url: e.target.value }))} placeholder="https://" className={inputClass + " mt-1.5 h-11"} />
              </div>
              <div>
                <label className="text-[13px] font-semibold">Email</label>
                <input value={email} disabled className={inputClass + " mt-1.5 h-11 bg-surface text-muted"} />
              </div>
              <div>
                <label className="text-[13px] font-semibold">Username</label>
                <input value={`@${username}`} disabled className={inputClass + " mt-1.5 h-11 bg-surface text-muted"} readOnly />
                <p className="text-[12px] text-muted mt-1.5">
                  Your profile lives at <Link href={`/profile/${username}`} className="underline hover:text-ink">/profile/{username}</Link>
                </p>
              </div>
            </div>
            <button onClick={saveProfile} disabled={busy} className="mt-5 h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold disabled:opacity-50">
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        )}

        {/* ---------- security ---------- */}
        {section === "security" && (
          <div>
            <h2 className="font-bold text-lg">Account security</h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-line p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Email address</p>
                  <p className="text-[13px] text-muted">{email}</p>
                </div>
                <span className="text-[11.5px] font-bold bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full">Verified</span>
              </div>
              <div className="rounded-xl border border-line p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Two-factor authentication</p>
                  <p className="text-[13px] text-muted">Add an extra layer of security at sign-in.</p>
                </div>
                <button
                  onClick={() => toast("Two-factor authentication will be available with your identity provider's MFA settings.", "info")}
                  className="h-9 px-4 rounded-full border border-line text-[13px] font-semibold"
                >
                  Configure
                </button>
              </div>
              <div className="rounded-xl border border-line p-4">
                <p className="text-sm font-semibold">Active sessions</p>
                <p className="text-[13px] text-muted mt-0.5">You are signed in on this device. Signing out ends this session.</p>
                <button onClick={signOut} className="mt-3 h-9 px-4 rounded-full bg-ink text-white text-[13px] font-semibold">
                  Sign out everywhere
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------- password ---------- */}
        {section === "password" && (
          <div>
            <h2 className="font-bold text-lg">Change password</h2>
            <div className="mt-5 max-w-md space-y-4">
              <div>
                <label htmlFor="s-pw" className="text-[13px] font-semibold">New password</label>
                <div className="relative mt-1.5">
                  <input id="s-pw" type={showPw ? "text" : "password"} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" className={inputClass + " pr-12"} />
                  <button type="button" onClick={() => setShowPw((v) => !v)} aria-label="Toggle password visibility" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="s-pw2" className="text-[13px] font-semibold">Confirm new password</label>
                <input id="s-pw2" type={showPw ? "text" : "password"} value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} className={inputClass + " mt-1.5"} />
              </div>
              <button onClick={changePassword} disabled={busy} className="h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold disabled:opacity-50">
                {busy ? "Updating…" : "Update password"}
              </button>
            </div>
          </div>
        )}

        {/* ---------- privacy ---------- */}
        {section === "privacy" && (
          <div>
            <h2 className="font-bold text-lg">Privacy</h2>
            <p className="text-sm text-muted mt-1">Control what others can see.</p>
            <div className="mt-5 space-y-3">
              <Toggle
                label="Public profile"
                hint="Allow anyone to view your profile page."
                checked={prefs.profile_visible !== false}
                onChange={(v) => savePrefs({ profile_visible: v })}
              />
              <Toggle
                label="Show email on profile"
                hint="Your email stays private by default."
                checked={!!prefs.show_email}
                onChange={(v) => savePrefs({ show_email: v })}
              />
            </div>
          </div>
        )}

        {/* ---------- notifications ---------- */}
        {section === "notifications" && (
          <div>
            <h2 className="font-bold text-lg">Notifications</h2>
            <div className="mt-5 space-y-3">
              <Toggle label="New followers" hint="When someone follows your profile." checked={prefs.notify_new_follower !== false} onChange={(v) => savePrefs({ notify_new_follower: v })} />
              <Toggle label="System announcements" hint="Product news and platform updates." checked={prefs.notify_system !== false} onChange={(v) => savePrefs({ notify_system: v })} />
              <Toggle label="Collection activity" hint="Updates about your public collections." checked={prefs.notify_collection !== false} onChange={(v) => savePrefs({ notify_collection: v })} />
            </div>
          </div>
        )}

        {/* ---------- downloads ---------- */}
        {section === "downloads" && (
          <div>
            <h2 className="font-bold text-lg">Download preferences</h2>
            <p className="text-sm text-muted mt-1">Default quality when multiple resolutions exist.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { id: "original", label: "Original / highest" },
                { id: "1080", label: "1080p" },
                { id: "720", label: "720p" },
              ].map((q) => (
                <button
                  key={q.id}
                  onClick={() => savePrefs({ download_quality: q.id })}
                  className={cn(
                    "h-10 px-5 rounded-full text-sm font-semibold border transition-colors",
                    (prefs.download_quality || "original") === q.id ? "bg-brand border-brand text-ink" : "border-line hover:border-muted/40"
                  )}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ---------- connected ---------- */}
        {section === "connected" && (
          <div>
            <h2 className="font-bold text-lg">Connected accounts</h2>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-line p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Google</p>
                  <p className="text-[13px] text-muted">Sign in with Google (OAuth).</p>
                </div>
                <button
                  onClick={() => toast("Google sign-in becomes available once OAuth credentials are configured in Supabase.", "info")}
                  className="h-9 px-4 rounded-full border border-line text-[13px] font-semibold"
                >
                  Connect
                </button>
              </div>
              <div className="rounded-xl border border-line p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Email & password</p>
                  <p className="text-[13px] text-muted">{email}</p>
                </div>
                <span className="text-[11.5px] font-bold bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full">Connected</span>
              </div>
            </div>
          </div>
        )}

        {/* ---------- subscription ---------- */}
        {section === "subscription" && (
          <div>
            <h2 className="font-bold text-lg">Subscription</h2>
            <div className="mt-5 rounded-xl border border-line p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">
                  Current plan:{" "}
                  <span className="bg-brand-soft border border-brand/50 px-2 py-0.5 rounded-full text-[12.5px] uppercase font-bold">
                    {profile.plan}
                  </span>
                </p>
                <p className="text-[13px] text-muted mt-1">Manage billing, invoices and plan changes.</p>
              </div>
              <Link href="/billing" className="h-10 px-5 rounded-full bg-ink text-white text-sm font-semibold inline-flex items-center">
                Open billing
              </Link>
            </div>
          </div>
        )}

        {/* ---------- danger ---------- */}
        {section === "danger" && (
          <div>
            <h2 className="font-bold text-lg text-red-600">Delete account</h2>
            <p className="text-sm text-muted mt-1 max-w-lg leading-relaxed">
              This permanently removes your account and all personal data: profile, collections,
              saved items, downloads and search history. This action cannot be undone.
              External media remains hosted by its original sources.
            </p>
            <button
              onClick={deleteAccount}
              disabled={deleting}
              className="mt-5 h-11 px-6 rounded-full bg-red-600 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 hover:bg-red-700"
            >
              <Trash2 size={16} /> {deleting ? "Deleting…" : "Delete my account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="rounded-xl border border-line p-4 flex items-center justify-between gap-4 cursor-pointer">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-[13px] text-muted">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "w-11 h-6.5 h-6 rounded-full relative transition-colors shrink-0",
          checked ? "bg-brand-hover" : "bg-line"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all",
            checked ? "left-[22px]" : "left-0.5"
          )}
        />
      </button>
      <Check size={0} className="hidden" />
    </label>
  );
}
