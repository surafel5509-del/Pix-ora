import Link from "next/link";
import { Logo } from "./logo";

/** Branded split layout used by login / signup / password pages. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* form side */}
      <div className="flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex mb-8">
            <Logo />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="text-sm text-muted mt-2">{subtitle}</p>

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 text-sm text-muted text-center">{footer}</div>}

          <p className="mt-8 text-[12px] text-muted/80 leading-relaxed text-center">
            By continuing you agree to Pixora&apos;s{" "}
            <Link href="/terms" className="underline hover:text-ink">Terms</Link> and{" "}
            <Link href="/privacy" className="underline hover:text-ink">Privacy Policy</Link>.
          </p>
        </div>
      </div>

      {/* brand side */}
      <div className="hidden lg:flex relative items-center justify-center bg-ink overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-16 w-72 h-72 rounded-full bg-brand-soft/20 blur-3xl" />
        <div className="relative text-center px-12 max-w-lg">
          <span className="inline-block text-[12px] font-bold uppercase tracking-[0.18em] text-brand">
            Discover. Inspire. Create.
          </span>
          <p className="mt-5 text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
            Your library of beautiful visuals — organized, synced, always with you.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              ["10M+", "Visuals"],
              ["4", "Live sources"],
              ["100%", "Licensed"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-white/10 border border-white/10 py-4">
                <p className="text-brand font-extrabold text-lg">{n}</p>
                <p className="text-white/60 text-[12px] mt-0.5">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  error?: string | null;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[13.5px] font-semibold mb-1.5">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[12.5px] text-muted mt-1.5">{hint}</p>}
      {error && (
        <p role="alert" className="text-[12.5px] text-red-600 mt-1.5 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full h-12 px-4 rounded-xl border border-line bg-white text-[15px] outline-none focus:border-brand-hover transition-colors placeholder:text-muted/70";
