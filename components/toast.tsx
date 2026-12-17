"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Toast = { id: number; message: string; kind: "success" | "error" | "info" };
const ToastContext = createContext<{ toast: (m: string, k?: Toast["kind"]) => void }>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, kind: Toast["kind"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed z-[100] bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lift border animate-[fadeUp_.2s_ease-out]",
              t.kind === "success" && "bg-white border-line text-ink",
              t.kind === "error" && "bg-white border-line text-ink",
              t.kind === "info" && "bg-ink border-ink text-white"
            )}
          >
            {t.kind === "success" && <CheckCircle2 size={17} className="text-brand-hover shrink-0" />}
            {t.kind === "error" && <XCircle size={17} className="text-red-500 shrink-0" />}
            {t.kind === "info" && <Info size={17} className="text-brand shrink-0" />}
            <span className="truncate">{t.message}</span>
          </div>
        ))}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </ToastContext.Provider>
  );
}
