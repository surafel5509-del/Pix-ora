import Link from "next/link";
import { Logo } from "./logo";
import { providerStatuses } from "@/lib/media";

export function SiteFooter() {
  const providers = providerStatuses();
  return (
    <footer className="border-t border-line bg-surface mt-16">
      <div className="mx-auto max-w-[1680px] px-4 lg:px-6 py-12 pb-24 md:pb-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="text-sm text-muted mt-3 max-w-xs leading-relaxed">
              Discover. Inspire. Create. A premium destination for discovering beautiful
              images and videos from authorized sources.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {providers.map((p) => (
                <span
                  key={p.id}
                  title={p.configured ? `${p.name} connected` : `${p.name} — key required`}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                    p.configured ? "bg-white border-line text-muted" : "bg-white border-dashed border-line text-muted/60"
                  }`}
                >
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${
                      p.configured ? "bg-green-500" : "bg-amber-400"
                    }`}
                  />
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <FooterCol
            title="Discover"
            links={[
              ["Home", "/"],
              ["Explore", "/explore"],
              ["Images", "/images"],
              ["Videos", "/videos"],
              ["Trending", "/trending"],
              ["Categories", "/categories"],
            ]}
          />
          <FooterCol
            title="Product"
            links={[
              ["Collections", "/collections"],
              ["Pricing", "/pricing"],
              ["About", "/about"],
              ["Contact", "/contact"],
              ["Dashboard", "/dashboard"],
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
              ["Copyright", "/copyright"],
              ["Settings", "/settings"],
            ]}
          />
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row gap-3 items-center justify-between text-[13px] text-muted">
          <p>© {new Date().getFullYear()} Pixora. All rights reserved.</p>
          <p>
            Media provided by{" "}
            {providers
              .filter((p) => p.configured)
              .map((p, i, arr) => (
                <span key={p.id}>
                  <a href={p.docs} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                    {p.name}
                  </a>
                  {i < arr.length - 1 ? ", " : ""}
                </span>
              ))}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h4 className="text-[13px] font-bold uppercase tracking-wider text-ink mb-3">{title}</h4>
      <ul className="space-y-2">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="text-sm text-muted hover:text-ink transition-colors">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
