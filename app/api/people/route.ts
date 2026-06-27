import { seedPeople } from "@/data/people";
import { flags } from "@/lib/env";
import { listByStatus } from "@/lib/submissions";

export const dynamic = "force-dynamic";

/** Published roster = curated seed people + maintainer-approved submissions. */
export async function GET() {
  const approved: unknown[] = [];
  if (flags.submissions) {
    try {
      const rows = await listByStatus("approved");
      for (const r of rows) approved.push(r.data);
    } catch {
      // DB unavailable — degrade gracefully to the curated seed set.
    }
  }
  return Response.json({ people: [...seedPeople, ...approved], seedCount: seedPeople.length });
}
