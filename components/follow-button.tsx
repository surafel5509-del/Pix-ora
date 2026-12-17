"use client";

import { useEffect, useState } from "react";
import { UserPlus, UserCheck, UserMinus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./app-providers";
import { useToast } from "./toast";

export function FollowButton({ targetId, targetUsername }: { targetId: string; targetUsername: string }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [state, setState] = useState<"idle" | "following" | "loading">("idle");

  useEffect(() => {
    if (!user) return;
    createClient()
      .from("follows")
      .select("following_id")
      .eq("follower_id", user.id)
      .eq("following_id", targetId)
      .maybeSingle()
      .then(({ data }) => setState(data ? "following" : "idle"));
  }, [user, targetId]);

  const toggle = async () => {
    if (!user) {
      toast("Log in to follow creators", "info");
      window.location.href = `/login?next=/profile/${targetUsername}`;
      return;
    }
    setState("loading");
    const supabase = createClient();
    try {
      if (state === "following") {
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", user.id)
          .eq("following_id", targetId);
        if (error) throw error;
        setState("idle");
        toast(`Unfollowed @${targetUsername}`);
      } else {
        const { error } = await supabase
          .from("follows")
          .insert({ follower_id: user.id, following_id: targetId });
        if (error) throw error;
        setState("following");
        toast(`Following @${targetUsername}`, "success");
      }
    } catch (e) {
      setState("idle");
      toast(e instanceof Error ? e.message : "Action failed", "error");
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={state === "loading"}
      className={`h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-60 ${
        state === "following"
          ? "border border-line bg-white hover:border-red-200 hover:text-red-600"
          : "bg-ink text-white hover:bg-black"
      }`}
    >
      {state === "following" ? <UserCheck size={16} /> : <UserMinus size={16} className="hidden" />}
      {state === "following" ? "Following" : <UserPlus size={16} className="-ml-0.5" />}
      {state === "loading" && "…"}
    </button>
  );
}
