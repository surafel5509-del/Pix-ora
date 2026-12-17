export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-6 py-12">
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-brand-hover">Legal</p>
      <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-3">{title}</h1>
      <p className="text-[13px] text-muted mt-2">Last updated: {updated}</p>
      <p className="text-[15.5px] text-muted leading-relaxed mt-5">{intro}</p>

      <div className="mt-9 space-y-8">
        {sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-bold text-lg">{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="text-[14.5px] text-muted leading-relaxed mt-2.5">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
