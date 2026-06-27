import { PersonSchema, type Person } from "@/data/schema";
import musk from "./elon-musk.json";
import bezos from "./jeff-bezos.json";
import page from "./larry-page.json";
import brin from "./sergey-brin.json";
import dell from "./michael-dell.json";

import muskProfile from "./profiles/elon-musk.json";
import bezosProfile from "./profiles/jeff-bezos.json";
import pageProfile from "./profiles/larry-page.json";
import brinProfile from "./profiles/sergey-brin.json";
import dellProfile from "./profiles/michael-dell.json";

/** Editorial profiles (bio, story, media) merged onto each seed person by slug. */
const profiles: Record<string, unknown> = {
  "elon-musk": muskProfile,
  "jeff-bezos": bezosProfile,
  "larry-page": pageProfile,
  "sergey-brin": brinProfile,
  "michael-dell": dellProfile,
};

/**
 * Curated seed roster. Each file is validated against PersonSchema at import,
 * so a malformed dataset fails the build loudly rather than rendering garbage.
 * These files are the app's "philosophy" and are CODEOWNERS-protected.
 */
const raw = [musk, bezos, page, brin, dell] as Array<Record<string, unknown>>;

export const seedPeople: Person[] = raw
  .map((p) => PersonSchema.parse({ ...p, profile: profiles[p.slug as string] ?? p.profile }))
  .sort((a, b) => b.currentNetWorthUsd - a.currentNetWorthUsd);

export function getPersonBySlug(slug: string): Person | undefined {
  return seedPeople.find((p) => p.slug === slug);
}

/** Case-insensitive search across name, org and title. */
export function searchPeople(query: string, pool: Person[] = seedPeople): Person[] {
  const q = query.trim().toLowerCase();
  if (!q) return pool;
  return pool.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.org.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q),
  );
}
