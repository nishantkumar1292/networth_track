import { PersonSchema, type Person } from "@/data/schema";
import musk from "./elon-musk.json";
import bezos from "./jeff-bezos.json";
import page from "./larry-page.json";
import brin from "./sergey-brin.json";
import dell from "./michael-dell.json";

/**
 * Curated seed roster. Each file is validated against PersonSchema at import,
 * so a malformed dataset fails the build loudly rather than rendering garbage.
 * These files are the app's "philosophy" and are CODEOWNERS-protected.
 */
const raw: unknown[] = [musk, bezos, page, brin, dell];

export const seedPeople: Person[] = raw
  .map((p) => PersonSchema.parse(p))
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
