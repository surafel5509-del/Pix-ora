import type { Metadata } from "next";
import Link from "next/link";
import { Search, Layers, Download, ShieldCheck, Heart, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description: "Pixora is a premium visual discovery platform — search, save and download inspiring images and videos from authorized sources.",
};

const VALUES = [
  { icon: Search, title: "Discovery first", text: "One intelligent search across every connected media source, with filters that actually work." },
  { icon: ShieldCheck, title: "Authorized only", text: "Every visual comes from legitimate media APIs. We never scrape, host or accept uploads." },
  { icon: Heart, title: "Made for creators", text: "Collections, saved libraries and download history keep your inspiration organized." },
  { icon: Globe, title: "International", text: "A fast, accessible, mobile-first experience for creators everywhere." },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-6 py-12">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand-hover">About Pixora</p>
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-3">
        Discover. Inspire. Create.
      </h1>
      <p className="text-lg text-muted mt-5 leading-relaxed">
        Pixora is a premium destination for discovering beautiful images and videos. We
        combine the joy of visual discovery with a serious, respectful approach to
        licensing and attribution.
      </p>

      <div className="relative rounded-3xl overflow-hidden bg-ink text-white px-6 md:px-12 py-12 mt-10 text-center">
        <div className="absolute -top-16 -right-10 w-64 h-64 rounded-full bg-brand/30 blur-3xl" />
        <p className="relative text-xl md:text-3xl font-extrabold leading-snug max-w-2xl mx-auto">
          Pixora is not an upload platform. It is a window into millions of visuals created
          by photographers and videographers around the world.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mt-12">
        {VALUES.map((v) => (
          <div key={v.title} className="rounded-2xl border border-line bg-white p-6">
            <span className="w-11 h-11 rounded-xl bg-brand-soft grid place-items-center">
              <v.icon size={19} />
            </span>
            <h2 className="font-bold mt-4">{v.title}</h2>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">{v.text}</p>
          </div>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-extrabold">How Pixora works</h2>
        <ol className="mt-4 space-y-4">
          {[
            "Pixora connects to authorized media APIs (Pexels, Pixabay, Openverse, Wikimedia Commons) — server-side, with keys kept private.",
            "Results are normalized into one consistent format so images and videos from different providers feel identical to browse.",
            "You search, filter, save and organize — everything syncs to your account through a row-level-security protected database.",
            "Downloads are proxied only from approved provider hosts and logged to your history, respecting each source's license.",
          ].map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="w-7 h-7 rounded-full bg-brand text-ink font-bold text-sm grid place-items-center shrink-0">
                {i + 1}
              </span>
              <p className="text-sm text-muted leading-relaxed pt-0.5">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-14 flex flex-wrap gap-3">
        <Link href="/explore" className="h-11 px-6 rounded-full bg-brand text-ink text-sm font-semibold inline-flex items-center gap-2">
          <Layers size={16} /> Start exploring
        </Link>
        <Link href="/contact" className="h-11 px-6 rounded-full border border-line text-sm font-semibold inline-flex items-center">
          <Download size={16} className="mr-2" /> Get in touch
        </Link>
      </div>
    </div>
  );
}
