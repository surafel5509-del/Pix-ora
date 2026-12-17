import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeader({
  title,
  href,
  actionLabel = "View all",
  subtitle,
}: {
  title: string;
  href?: string;
  actionLabel?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5">
      <div>
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold hover:text-brand-hover transition-colors"
        >
          {actionLabel} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
