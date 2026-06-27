import { getPersonBySlug } from "@/data/people";
import { PersonSchema, type Person } from "@/data/schema";
import { flags } from "./env";
import { getPublishedBySlug } from "./submissions";

/**
 * Resolve a person by slug: curated seed first, then (if a DB is configured)
 * an agent-published submission. Server-only — used by the /p/[slug] page.
 */
export async function resolvePerson(slug: string): Promise<Person | undefined> {
  const seed = getPersonBySlug(slug);
  if (seed) return seed;
  if (!flags.db) return undefined;
  try {
    const row = await getPublishedBySlug(slug);
    if (!row?.data) return undefined;
    return PersonSchema.parse(row.data);
  } catch {
    return undefined;
  }
}
