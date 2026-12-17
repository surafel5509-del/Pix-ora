"use client";

import { useEffect, useState } from "react";
import { Search, ShieldCheck, Shield, User as UserIcon, RefreshCw } from "lucide-react";
import { useToast } from "./toast";
import { timeAgo, cn } from "@/lib/utils";

interface AdminUser {
  id: string;
  username: string;
  full_name: string | null;
  email: string;
  role: string;
  plan: string;
  created_at: string;
  last_sign_in: string | null;
}

export function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    setLoaded(false);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load users");
      setUsers(data.users);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to load users", "error");
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = async (id: string, patch: { role?: string; plan?: string }) => {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setUsers((l) => l.map((u) => (u.id === id ? { ...u, ...data.user } : u)));
      toast("User updated", "success");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setBusy(null);
    }
  };

  const filtered = users.filter(
    (u) =>
      !q ||
      u.username.toLowerCase().includes(q.toLowerCase()) ||
      (u.full_name || "").toLowerCase().includes(q.toLowerCase()) ||
      u.email.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="rounded-2xl border border-line bg-white overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-line">
        <div className="relative flex-1 min-w-56">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search users by name, username or email…"
            className="w-full h-10 pl-10 pr-4 rounded-full bg-surface border border-line text-sm outline-none focus:border-brand-hover"
          />
        </div>
        <button onClick={load} className="h-10 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5 hover:border-brand-hover">
          <RefreshCw size={14} className={cn(!loaded && "animate-spin")} /> Refresh
        </button>
        <span className="text-[13px] text-muted">{filtered.length} users</span>
      </div>

      <div className="overflow-x-auto thin-scroll">
        <table className="w-full text-sm min-w-[820px]">
          <thead>
            <tr className="text-left text-[12px] uppercase tracking-wider text-muted border-b border-line">
              <th className="px-5 py-3 font-bold">User</th>
              <th className="px-4 py-3 font-bold">Email</th>
              <th className="px-4 py-3 font-bold">Role</th>
              <th className="px-4 py-3 font-bold">Plan</th>
              <th className="px-4 py-3 font-bold">Joined</th>
              <th className="px-4 py-3 font-bold">Last seen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {!loaded
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-4">
                      <div className="skeleton h-6 rounded" />
                    </td>
                  </tr>
                ))
              : filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-surface/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-brand-soft grid place-items-center text-[12px] font-bold shrink-0">
                          {(u.full_name || u.username).charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{u.full_name || u.username}</p>
                          <p className="text-[12.5px] text-muted truncate">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted truncate max-w-44">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        disabled={busy === u.id}
                        onChange={(e) => update(u.id, { role: e.target.value })}
                        className={cn(
                          "h-8 px-2.5 rounded-lg border text-[13px] font-semibold outline-none cursor-pointer",
                          u.role === "admin" ? "bg-brand-soft border-brand/50" : "bg-white border-line"
                        )}
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.plan}
                        disabled={busy === u.id}
                        onChange={(e) => update(u.id, { plan: e.target.value })}
                        className="h-8 px-2.5 rounded-lg border border-line bg-white text-[13px] font-semibold outline-none cursor-pointer"
                      >
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                        <option value="business">Business</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-muted text-[13px] whitespace-nowrap">{timeAgo(u.created_at)}</td>
                    <td className="px-4 py-3.5 text-muted text-[13px] whitespace-nowrap">
                      {u.last_sign_in ? timeAgo(u.last_sign_in) : "—"}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-4 px-5 py-3.5 border-t border-line text-[12.5px] text-muted">
        <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} /> Admin — full control</span>
        <span className="inline-flex items-center gap-1.5"><Shield size={13} /> Moderator — content review</span>
        <span className="inline-flex items-center gap-1.5"><UserIcon size={13} /> User — standard access</span>
      </div>
    </div>
  );
}
