"use client";

import Link from "next/link";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { AuthShell, Field, inputClass } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    try {
      const { error: err } = await createClient().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
      });
      if (err) throw err;
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the reset email");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={sent ? "Check your inbox" : "Reset your password"}
      subtitle={
        sent
          ? "We sent a password reset link to your email address."
          : "Enter your account email and we'll send you a secure reset link."
      }
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-ink hover:text-brand-hover">Sign in</Link>
        </>
      }
    >
      {sent ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-center">
          <span className="w-12 h-12 rounded-full bg-brand-soft grid place-items-center mx-auto">
            <MailCheck size={22} />
          </span>
          <p className="text-sm text-muted mt-4 leading-relaxed">
            If an account exists for <span className="font-semibold text-ink">{email}</span>, a reset
            link is on its way. The link expires shortly for your security.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-11 items-center px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-black"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email" htmlFor="email" error={error}>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className={inputClass}
            />
          </Field>
          <button
            type="submit"
            disabled={busy}
            className="w-full h-12 rounded-xl bg-ink text-white font-semibold text-[15px] hover:bg-black disabled:opacity-60"
          >
            {busy ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
