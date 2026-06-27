import { SectionHeading } from "./SectionHeading";

export function StorySections({ sections }: { sections: { heading: string; body: string }[] }) {
  if (!sections.length) return null;
  return (
    <section>
      <SectionHeading eyebrow="The story" title="How the fortune was built" />
      <div className="grid gap-5 md:grid-cols-2">
        {sections.map((s, i) => (
          <article
            key={i}
            className="gilded glass relative overflow-hidden rounded-2xl p-5 sm:p-6"
          >
            <span className="num absolute right-4 top-4 text-xs text-faint">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="font-display text-lg font-semibold text-gold-glow">{s.heading}</h3>
            <p className="mt-2.5 text-[14.5px] leading-relaxed text-champagne/85">{s.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
