import { flags } from "@/lib/env";
import { getById } from "@/lib/submissions";

export const dynamic = "force-dynamic";

/** Lightweight status poll for the research panel. */
export async function GET(req: Request) {
  if (!flags.db) return Response.json({ status: "not_configured" });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json({ status: "invalid" }, { status: 422 });
  const row = await getById(id);
  if (!row) return Response.json({ status: "not_found" }, { status: 404 });
  return Response.json({ status: row.status, slug: row.slug ?? null, name: row.name });
}
