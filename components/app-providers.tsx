"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { ToastProvider } from "./toast";

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  bio: string | null;
  website: string | null;
  avatar_url: string | null;
  role: "user" | "moderator" | "admin";
  plan: "free" | "pro" | "business";
  followers_count: number;
  following_count: number;
  created_at?: string;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  profile: null,
  loading: true,
  refresh: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  const load = async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user ?? null);
    if (data.user) {
      const { data: p } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();
      setProfile((p as Profile) ?? null);
      // Server-side admin grant for ADMIN_EMAILS (no-op for everyone else)
      if (!(p as Profile | null)?.role || (p as Profile).role !== "admin") {
        fetch("/api/auth/sync-role", { method: "POST" }).catch(() => {});
      }
    } else {
      setProfile(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      load();
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, refresh: load, signOut }}>
      <ToastProvider>{children}</ToastProvider>
    </AuthContext.Provider>
  );
}
