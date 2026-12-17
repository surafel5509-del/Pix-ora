"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, UserPlus, Check, X } from "lucide-react";
import { AuthShell, Field, inputClass } from "@/components/auth-shell";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/toast";
import { cn } from "@/lib/utils";

function strength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score; // 0..4
}

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const score = strength(form.password);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const err: Record<string, string> = {};
    if (form.fullName.trim().length < 2) err.fullName = "Please enter your full name.";
    if (!/^[a-z0-9_]{3,24}$/.test(form.username.toLowerCase()))
      err.username = "3–24 characters: lowercase letters, numbers or underscores.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) err.email = "Enter a valid email address.";
    if (form.password.length < 8) err.password = "Password must be at least 8 characters.";
    if (form.password !== form.confirm) err.confirm = "Passwords do not match.";
    if (!terms) err.terms = "Please accept the Terms and Privacy Policy.";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: dupe } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", form.username.toLowerCase())
        .maybeSingle();
      if (dupe) throw new Error("That username is already taken.");

      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.fullName.trim(),
            username: form.username.toLowerCase(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;

      if (data.user && !data.session) {
        toast("Check your inbox to verify your email", "success");
        router.push("/login?verify=1");
      } else {
        toast("Welcome to Pixora!", "success");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (e) {
      setErrors({ form: e instanceof Error ? e.message : "Could not create your account" });
    } finally {
      setBusy(false);
    }
  };

  const checks = [
    { ok: form.password.length >= 8, label: "8+ characters" },
    { ok: /[A-Z]/.test(form.password), label: "Uppercase letter" },
    { ok: /[0-9]/.test(form.password), label: "Number" },
    { ok: /[^A-Za-z0-9]/.test(form.password), label: "Symbol" },
  ];

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save visuals, build collections and sync your inspiration everywhere."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-ink hover:text-brand-hover">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {errors.form && (
          <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {errors.form}
          </div>
        )}

        <Field label="Full name" htmlFor="fullName" error={errors.fullName}>
          <input
            id="fullName"
            value={form.fullName}
            onChange={set("fullName")}
            placeholder="Ada Lovelace"
            autoComplete="name"
            className={inputClass}
          />
        </Field>

        <Field
          label="Username"
          htmlFor="username"
          error={errors.username}
          hint="Public handle — used for your profile URL."
        >
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-[15px]">@</span>
            <input
              id="username"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") }))}
              placeholder="ada_lovelace"
              autoComplete="username"
              className={inputClass + " pl-9"}
            />
          </div>
        </Field>

        <Field label="Email" htmlFor="email" error={errors.email}>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={set("email")}
            placeholder="you@example.com"
            autoComplete="email"
            className={inputClass}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password}>
          <div className="relative">
            <input
              id="password"
              type={show ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder="Create a strong password"
              autoComplete="new-password"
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

          {form.password && (
            <div className="mt-2.5">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors",
                      i < score ? (score <= 1 ? "bg-red-400" : score === 2 ? "bg-amber-400" : "bg-brand-hover") : "bg-line"
                    )}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                <span className="text-[12px] font-medium text-muted">{STRENGTH_LABELS[score]}</span>
                {checks.map((c) => (
                  <span key={c.label} className={cn("text-[12px] flex items-center gap-1", c.ok ? "text-green-600" : "text-muted")}>
                    {c.ok ? <Check size={12} /> : <X size={12} />} {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Field>

        <Field label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <input
            id="confirm"
            type={show ? "text" : "password"}
            value={form.confirm}
            onChange={set("confirm")}
            placeholder="Repeat your password"
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>

        <div>
          <label className="flex items-start gap-2.5 cursor-pointer text-[13.5px]">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="accent-yellow-500 w-4 h-4 rounded mt-0.5"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold underline hover:text-brand-hover">Terms of Service</Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold underline hover:text-brand-hover">Privacy Policy</Link>.
            </span>
          </label>
          {errors.terms && (
            <p role="alert" className="text-[12.5px] text-red-600 mt-1.5 font-medium">{errors.terms}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full h-12 rounded-xl bg-brand text-ink font-semibold text-[15px] hover:bg-brand-hover disabled:opacity-60 inline-flex items-center justify-center gap-2"
        >
          {busy ? (
            <span className="w-4 h-4 rounded-full border-2 border-ink/30 border-t-ink animate-spin" />
          ) : (
            <UserPlus size={17} />
          )}
          {busy ? "Creating account…" : "Create free account"}
        </button>
      </form>
    </AuthShell>
  );
}
