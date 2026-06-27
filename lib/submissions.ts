import { desc, eq } from "drizzle-orm";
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
  await getDb()
    .update(submissions)
    .set({ status: "pending", paidAt: new Date() })
    .where(eq(submissions.id, id));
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
