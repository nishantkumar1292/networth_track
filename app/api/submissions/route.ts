import { flags } from "@/lib/env";
import { listByStatus, review } from "@/lib/submissions";

export const dynamic = "force-dynamic";

/** Simple bearer-token gate for maintainer-only endpoints. */
function authed(req: Request): boolean {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return false;
  const header =
    req.headers.get("x-admin-token") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  return header === token;
}

export async function GET(req: Request) {
  if (!flags.submissions) return Response.json({ error: "not_configured" }, { status: 503 });
  if (!authed(req)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const status = new URL(req.url).searchParams.get("status") ?? "pending";
  const submissions = await listByStatus(status);
  return Response.json({ submissions });
}

export async function POST(req: Request) {
  if (!flags.submissions) return Response.json({ error: "not_configured" }, { status: 503 });
  if (!authed(req)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" ? body.id : null;
  const decision = body.decision === "approved" || body.decision === "rejected" ? body.decision : null;
  if (!id || !decision) return Response.json({ error: "invalid" }, { status: 422 });
  await review(id, decision);
  return Response.json({ ok: true });
}
