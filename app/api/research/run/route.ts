import { flags } from "@/lib/env";
import { isResearchEnabled, researchPerson } from "@/lib/research";
import { getById, setStatus, publishPerson } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300; // research + web search can take a while

/**
 * Idempotent research trigger. Called once after a successful checkout: runs the
 * AI agent on the paid submission, publishes the generated Person, and returns
 * the slug to redirect to. Safe to call repeatedly while polling.
 */
export async function POST(req: Request) {
  if (!flags.db) return Response.json({ error: "not_configured" }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : null;
  if (!id) return Response.json({ error: "invalid" }, { status: 422 });

  const row = await getById(id);
  if (!row) return Response.json({ error: "not_found" }, { status: 404 });
  if (row.status === "published") return Response.json({ ok: true, status: "published", slug: row.slug });
  if (row.status === "researching") return Response.json({ ok: true, status: "researching" });
  if (row.status !== "paid") return Response.json({ error: "not_paid", status: row.status }, { status: 402 });

  if (!isResearchEnabled()) {
    await setStatus(id, "pending"); // fall back to the manual moderation queue
    return Response.json(
      { error: "research_disabled", message: "AI research isn't enabled on this deployment yet." },
      { status: 503 },
    );
  }

  await setStatus(id, "researching");
  try {
    const cand = (row.data ?? {}) as Record<string, unknown>;
    const name = typeof cand.name === "string" ? cand.name : row.name;
    const description = typeof cand.description === "string" ? cand.description : undefined;
    const person = await researchPerson({ name, description });
    await publishPerson(id, person.slug, person);
    return Response.json({ ok: true, status: "published", slug: person.slug });
  } catch (err) {
    await setStatus(id, "research_failed");
    const message = err instanceof Error ? err.message : "research_failed";
    return Response.json({ error: "research_failed", message }, { status: 500 });
  }
}
