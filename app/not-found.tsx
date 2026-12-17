import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-brand-hover">404</p>
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3">
        This page drifted away.
      </h1>
      <p className="text-muted mt-4 leading-relaxed">
        The page you are looking for does not exist or has been moved. Let&apos;s get you
        back to discovering something beautiful.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 justify-center">
        <Link
          href="/"
          className="h-11 px-6 inline-flex items-center rounded-full bg-ink text-white text-sm font-semibold hover:bg-black"
        >
          Go home
        </Link>
        <Link
          href="/explore"
          className="h-11 px-6 inline-flex items-center gap-2 rounded-full border border-line text-sm font-semibold hover:border-brand-hover hover:bg-brand-soft"
        >
          <Compass size={16} /> Explore visuals
        </Link>
      </div>
    </div>
  );
}
