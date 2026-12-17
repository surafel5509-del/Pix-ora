import type { Metadata } from "next";
import { Mail, MessageSquare, Bug, Copyright } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Pixora team — support, partnerships and takedown requests.",
};

const CHANNELS = [
  { icon: Mail, title: "General support", text: "Questions about your account, collections or downloads.", email: "support@pixora.app" },
  { icon: Copyright, title: "Copyright / takedown", text: "Rights holders can request review of indexed media.", email: "legal@pixora.app" },
  { icon: Bug, title: "Bug reports", text: "Found something broken? Tell us what happened.", email: "bugs@pixora.app" },
  { icon: MessageSquare, title: "Partnerships", text: "Media providers and teams interested in working with Pixora.", email: "partners@pixora.app" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 lg:px-6 py-12">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand-hover">Contact</p>
      <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mt-3">We&apos;d love to hear from you.</h1>
      <p className="text-lg text-muted mt-4 leading-relaxed">
        Pick the channel that fits — we typically respond within one business day.
      </p>

      <div className="grid sm:grid-cols-2 gap-5 mt-10">
        {CHANNELS.map((c) => (
          <div key={c.title} className="rounded-2xl border border-line bg-white p-6 hover:shadow-soft transition-shadow">
            <span className="w-11 h-11 rounded-xl bg-brand-soft grid place-items-center">
              <c.icon size={19} />
            </span>
            <h2 className="font-bold mt-4">{c.title}</h2>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">{c.text}</p>
            <a
              href={`mailto:${c.email}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold mt-3 hover:text-brand-hover"
            >
              <Mail size={14} /> {c.email}
            </a>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-brand-soft border border-brand/40 p-6">
        <h2 className="font-bold">Media sources & attribution</h2>
        <p className="text-sm text-muted mt-2 leading-relaxed">
          Pixora indexes media through official APIs. Each result links back to its original
          source page and license. If you are a rights holder and would like a listing
          reviewed or removed from search results, write to{" "}
          <a href="mailto:legal@pixora.app" className="font-semibold text-ink underline">legal@pixora.app</a>{" "}
          with the source URL — we will act promptly.
        </p>
      </div>
    </div>
  );
}
