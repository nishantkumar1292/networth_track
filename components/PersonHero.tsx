import type { Person } from "@/data/schema";
import { StatBlock } from "./StatBlock";
import { Img } from "./Img";

export function PersonHero({ person, rank }: { person: Person; rank: number }) {
  const image = person.profile?.image;
  const facts = person.profile?.facts ?? [];
  const initials = person.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <section>
      <div className="grid items-center gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <figure className="gilded relative overflow-hidden rounded-3xl bg-white/[0.02]">
          {image?.url ? (
            <Img src={image.url} alt={image.alt ?? person.name} className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div
              className="flex aspect-[4/5] w-full items-center justify-center font-display text-6xl font-bold"
              style={{ color: person.accent }}
            >
              {initials}
            </div>
          )}
          {image?.credit && (
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 text-[10px] text-champagne/70">
              {image.credit}
            </figcaption>
          )}
        </figure>

        <div>
          <StatBlock person={person} rank={rank} />
        </div>
      </div>

      {person.profile?.bio && (
        <p className="mt-9 max-w-3xl text-[17px] leading-relaxed text-champagne/90">{person.profile.bio}</p>
      )}

      {facts.length > 0 && (
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="rounded-xl border border-[var(--line)] bg-white/[0.02] px-3.5 py-2.5">
              <dt className="eyebrow">{f.label}</dt>
              <dd className="mt-1 text-sm leading-snug text-champagne">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
