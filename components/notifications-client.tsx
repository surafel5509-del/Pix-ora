"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, CheckCheck, Trash2, UserPlus, FolderHeart, Sparkles, CreditCard } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";
import { EmptyState } from "./states";
import { timeAgo, cn } from "@/lib/utils";

interface Notif {
  id: number;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  read: boolean;
  created_at: string;
}

const ICONS: Record<string, React.ElementType> = {
  system: Sparkles,
  follow: UserPlus,
  collection: FolderHeart,
  account: Bell,
  subscription: CreditCard,
};

export function NotificationsClient() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<Notif[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await createClient()
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(80);
    setItems((data as Notif[]) ?? []);
    setLoaded(true);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const markRead = async (id: number) => {
    const { error } = await createClient().from("notifications").update({ read: true }).eq("id", id).eq("user_id", user!.id);
    if (!error) setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAll = async () => {
    const { error } = await createClient()
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user!.id)
      .eq("read", false);
    if (error) return toast("Could not update notifications", "error");
    setItems((l) => l.map((n) => ({ ...n, read: true })));
    toast("All marked as read", "success");
  };

  const remove = async (id: number) => {
    const { error } = await createClient().from("notifications").delete().eq("id", id).eq("user_id", user!.id);
    if (error) return toast("Could not delete notification", "error");
    setItems((l) => l.filter((n) => n.id !== id));
  };

  const visible = filter === "unread" ? items.filter((n) => !n.read) : items;
  const unread = items.filter((n) => !n.read).length;

  return (
    <div>
      <div className="flex items-center gap-2 mb-5">
        <div className="flex bg-surface rounded-full p-1">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "h-9 px-4 rounded-full text-[13.5px] font-semibold capitalize",
                filter === f ? "bg-white shadow-soft" : "text-muted"
              )}
            >
              {f}
              {f === "unread" && unread > 0 && (
                <span className="ml-1.5 text-[11px] bg-brand text-ink px-1.5 py-0.5 rounded-full">{unread}</span>
              )}
            </button>
          ))}
        </div>
        <button
          onClick={markAll}
          disabled={unread === 0}
          className="ml-auto h-9 px-4 rounded-full border border-line text-[13.5px] font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 hover:border-brand-hover"
        >
          <CheckCheck size={15} /> Mark all read
        </button>
      </div>

      {!loaded ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Bell size={24} />}
          title={filter === "unread" ? "You're all caught up" : "No notifications"}
          description={filter === "unread" ? "No unread notifications right now." : "Account activity will show up here."}
        />
      ) : (
        <ul className="space-y-2.5">
          {visible.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            const content = (
              <div className={cn("flex gap-3.5 p-4 rounded-2xl border transition-colors", n.read ? "bg-white border-line" : "bg-brand-soft/60 border-brand/40")}>
                <span
                  className={cn(
                    "w-10 h-10 rounded-xl grid place-items-center shrink-0",
                    n.read ? "bg-surface" : "bg-brand text-ink"
                  )}
                >
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold">{n.title}</p>
                    <span className="text-[11.5px] text-muted shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  {n.body && <p className="text-[13.5px] text-muted mt-0.5 leading-relaxed">{n.body}</p>}
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-brand-hover mt-1.5 shrink-0" />}
              </div>
            );

            return (
              <li key={n.id} className="group relative">
                {n.href ? (
                  <Link href={n.href} onClick={() => markRead(n.id)} className="block">
                    {content}
                  </Link>
                ) : (
                  <div onClick={() => markRead(n.id)}>{content}</div>
                )}
                <button
                  onClick={() => remove(n.id)}
                  aria-label="Delete notification"
                  className="absolute top-3 right-3 w-8 h-8 grid place-items-center rounded-full bg-white border border-line opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
