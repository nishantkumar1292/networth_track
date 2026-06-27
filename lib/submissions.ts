import { and, desc, eq } from "drizzle-orm";
import { getDb } from "./db/client";
import { submissions, type SubmissionRow } from "./db/schema";
import type { SubmissionInput } from "@/data/schema";

type DraftArgs = {
  type: "add" | "edit";
  targetSlug?: string;
  input: SubmissionInput;
  amountCents: number;
  currency: string;
};

export async function createDraft(args: DraftArgs): Promise<SubmissionRow> {
  const [row] = await getDb()
    .insert(submissions)
    .values({
      type: args.type,
      targetSlug: args.targetSlug,
      status: "awaiting_payment",
      name: args.input.name,
      data: args.input,
      submitterEmail: args.input.submitterEmail,
      amountCents: args.amountCents,
      currency: args.currency,
    })
    .returning();
  return row;
}

export async function attachStripeSession(id: string, sessionId: string): Promise<void> {
  await getDb().update(submissions).set({ stripeSessionId: sessionId }).where(eq(submissions.id, id));
}

export async function markPaid(id: string): Promise<void> {
  // Agent submissions go to "paid" (awaiting research); manual ones to "pending" (awaiting moderation).
  const row = await getById(id);
  const status = row?.type === "research" ? "paid" : "pending";
  await getDb().update(submissions).set({ status, paidAt: new Date() }).where(eq(submissions.id, id));
}

/** Lighter draft for the AI-research flow — stores just the chosen candidate. */
export async function createResearchDraft(args: {
  name: string;
  candidate: Record<string, unknown>;
  amountCents: number;
  currency: string;
  submitterEmail?: string;
}): Promise<SubmissionRow> {
  const [row] = await getDb()
    .insert(submissions)
    .values({
      type: "research",
      status: "awaiting_payment",
      name: args.name,
      data: args.candidate,
      submitterEmail: args.submitterEmail,
      amountCents: args.amountCents,
      currency: args.currency,
    })
    .returning();
  return row;
}

export async function getById(id: string): Promise<SubmissionRow | undefined> {
  const [row] = await getDb().select().from(submissions).where(eq(submissions.id, id));
  return row;
}

export async function setStatus(id: string, status: string): Promise<void> {
  await getDb().update(submissions).set({ status }).where(eq(submissions.id, id));
}

/** Store the agent-generated Person and publish it under `slug`. */
export async function publishPerson(id: string, slug: string, person: unknown): Promise<void> {
  await getDb()
    .update(submissions)
    .set({ status: "published", slug, data: person, reviewedAt: new Date() })
    .where(eq(submissions.id, id));
}

export async function getPublishedBySlug(slug: string): Promise<SubmissionRow | undefined> {
  const [row] = await getDb()
    .select()
    .from(submissions)
    .where(and(eq(submissions.status, "published"), eq(submissions.slug, slug)));
  return row;
}

export async function listPublished(): Promise<SubmissionRow[]> {
  return getDb().select().from(submissions).where(eq(submissions.status, "published")).orderBy(desc(submissions.createdAt));
}

export async function listByStatus(status: string): Promise<SubmissionRow[]> {
  return getDb().select().from(submissions).where(eq(submissions.status, status)).orderBy(desc(submissions.createdAt));
}

export async function review(id: string, decision: "approved" | "rejected"): Promise<void> {
  await getDb()
    .update(submissions)
    .set({ status: decision, reviewedAt: new Date() })
    .where(eq(submissions.id, id));
}
