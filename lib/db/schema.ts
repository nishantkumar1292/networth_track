import { pgTable, text, integer, jsonb, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * One row per visitor-submitted person (or edit). Lifecycle:
 *   awaiting_payment -> (Stripe webhook) -> pending -> (maintainer) -> approved | rejected
 * Only `approved` rows are ever surfaced publicly.
 */
export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: text("type").notNull().default("add"), // "add" | "edit"
  targetSlug: text("target_slug"), // set when editing an existing person
  slug: text("slug"), // canonical slug once an agent-researched person is published
  status: text("status").notNull().default("awaiting_payment"),
  name: text("name").notNull(),
  data: jsonb("data").notNull(), // the validated SubmissionInput payload
  submitterEmail: text("submitter_email"),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("usd"),
  stripeSessionId: text("stripe_session_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
  reviewedAt: timestamp("reviewed_at"),
});

export type SubmissionRow = typeof submissions.$inferSelect;
export type NewSubmission = typeof submissions.$inferInsert;
