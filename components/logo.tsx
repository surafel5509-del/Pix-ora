import { cn } from "@/lib/utils";

/** Pixora mark: an aperture-inspired "P" lens with a sparkle. */
export function LogoMark({ className, size = 30 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <rect width="40" height="40" rx="12" fill="#181818" />
      <path
        d="M13 30V10h8.2c4.2 0 7.3 2.9 7.3 6.9 0 4.1-3.1 7-7.3 7H18v6.1H13Zm5-10.4h2.9c1.7 0 2.9-1 2.9-2.6 0-1.6-1.2-2.6-2.9-2.6H18v5.2Z"
        fill="#fff"
      />
      <circle cx="29.5" cy="11.5" r="4.5" fill="#FFC928" />
      <path d="M29.5 8.7v5.6M26.7 11.5h5.6" stroke="#181818" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <LogoMark size={compact ? 28 : 32} />
      {!compact && (
        <span className="text-[19px] font-extrabold tracking-[-0.02em] text-ink">
          PIX<span className="relative">
            ORA
            <span className="absolute -top-0.5 -right-1.5 w-1.5 h-1.5 rounded-full bg-brand" />
          </span>
        </span>
      )}
    </span>
  );
}
