"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { AuthShell, Field, inputClass } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/toast";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const next = sp.get("next") || "/dashboard";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      // Support both email and username login
      let email = identifier.trim();
      if (!email.includes("@")) {
        const { data: rpcEmail, error: rpcErr } = await supabase.rpc("lookup_username_email", {
          p_username: email.toLowerCase(),
        });
        if (rpcErr || !rpcEmail) {
          throw new Error("No account found with that username. Try your email instead.");
        }
        email = rpcEmail as string;
      }
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
      toast("Welcome back!", "success");
      router.push(next);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Email or username" htmlFor="email" error={error}>
        <input
          id="email"
          type="email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="you@example.com or username"
          autoComplete="username"
          className={inputClass}
        />
      </Field>

      <Field label="Password" htmlFor="password">
        <div className="relative">
          <input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={inputClass + " pr-12"}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </Field>

      <div className="flex items-center justify-between text-[13.5px]">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="accent-yellow-500 w-4 h-4 rounded"
          />
          Remember me
        </label>
        <Link href="/forgot-password" className="font-semibold hover:text-brand-hover">
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full h-12 rounded-xl bg-ink text-white font-semibold text-[15px] hover:bg-black disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        {busy ? (
          <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
        ) : (
          <LogIn size={17} />
        )}
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your visual discovery journey."
      footer={
        <>
          New to Pixora?{" "}
          <Link href="/signup" className="font-semibold text-ink hover:text-brand-hover">
            Create an account
          </Link>
        </>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
