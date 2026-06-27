export function SectionHeading({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-champagne">{title}</h2>
      </div>
      {note && <span className="num hidden shrink-0 text-xs text-faint sm:block">{note}</span>}
    </header>
  );
}
