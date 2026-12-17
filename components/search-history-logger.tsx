"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./app-providers";

/** Records an executed search into the user's search history (RLS-protected). */
export function SearchHistoryLogger({ query, type, count }: { query: string; type: string; count?: number }) {
  const { user } = useAuth();
  const lastRef = useRef("");

  useEffect(() => {
    if (!user || !query) return;
    const key = `${user.id}:${query}:${type}`;
    if (lastRef.current === key) return;
    lastRef.current = key;
    const t = setTimeout(() => {
      void (async () => {
        try {
          await createClient()
            .from("search_history")
            .insert({
              user_id: user.id,
              query,
              media_type: type,
              results_count: count ?? null,
            });
        } catch {
          /* history logging is best-effort */
        }
      })();
    }, 600);
    return () => clearTimeout(t);
  }, [user, query, type, count]);

  return null;
}
