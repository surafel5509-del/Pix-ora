import { SearchX, ImageOff, Loader2, AlertTriangle, ServerOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center py-16 px-6", className)}>
      <div className="w-14 h-14 rounded-2xl bg-brand-soft grid place-items-center mb-4 text-ink">
        {icon ?? <SearchX size={24} />}
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      {description && <p className="text-sm text-muted mt-1.5 max-w-md leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingGrid({ count = 12, label = "Loading media…" }: { count?: number; label?: string }) {
  const heights = [220, 300, 260, 340, 240, 280, 320, 250, 290, 270, 310, 230];
  return (
    <div>
      <span className="sr-only" role="status">{label}</span>
      <div className="masonry">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="skeleton rounded-2xl"
            style={{ height: heights[i % heights.length] }}
          />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      icon={<AlertTriangle size={24} />}
      title={title}
      description={description}
      action={
        onRetry && (
          <button
            onClick={onRetry}
            className="h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold hover:bg-black"
          >
            Try again
          </button>
        )
      }
    />
  );
}

export function NoResults({ query, onClear }: { query?: string; onClear?: () => void }) {
  return (
    <EmptyState
      icon={<ImageOff size={24} />}
      title={query ? `No results for “${query}”` : "Nothing found"}
      description="Try different keywords, remove some filters, or explore a category instead."
      action={
        onClear ? (
          <button onClick={onClear} className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold hover:bg-brand-hover">
            Clear filters
          </button>
        ) : undefined
      }
    />
  );
}

export function ProviderOffline({ description }: { description?: string }) {
  return (
    <EmptyState
      icon={<ServerOff size={24} />}
      title="Media providers are unreachable"
      description={
        description ??
        "Live search could not reach any authorized media provider. This is usually temporary — please retry in a moment."
      }
    />
  );
}

export function InlineLoader({ className }: { className?: string }) {
  return <Loader2 className={cn("animate-spin", className)} size={16} />;
}
