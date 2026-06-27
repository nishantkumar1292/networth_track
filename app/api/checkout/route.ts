import { SubmissionInputSchema } from "@/data/schema";
import { pricing } from "@/lib/pricing";
import { flags } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createDraft, createResearchDraft, attachStripeSession } from "@/lib/submissions";
import { site } from "@/config/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Creates a draft submission + a Stripe Checkout session. The draft is only
 * promoted to the moderation queue once Stripe confirms payment via webhook.
 */
export async function POST(req: Request) {
  if (!flags.submissions) {
    return Response.json(
      {
        error: "not_configured",
        message: "Paid submissions aren't enabled on this deployment yet (needs Stripe + a database).",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad_json" }, { status: 400 });
  }

  const raw = (body ?? {}) as Record<string, unknown>;

  // --- AI research mode: the visitor picked a candidate; the agent does the work after payment ---
  if (raw.mode === "research") {
    const cand = (raw.candidate ?? {}) as Record<string, unknown>;
    const name = typeof cand.name === "string" ? cand.name.trim() : "";
    if (name.length < 2) {
      return Response.json({ error: "invalid", message: "Pick a person to add first." }, { status: 422 });
    }
    const email = typeof raw.email === "string" ? raw.email : undefined;
    const amountCents = pricing.addCents;
    try {
      const draft = await createResearchDraft({ name, candidate: cand, amountCents, currency: pricing.currency, submitterEmail: email });
      const stripe = getStripe();
      const origin = new URL(req.url).origin;
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: pricing.currency,
              unit_amount: amountCents,
              product_data: {
                name: `${site.name} ${name} · AI-researched profile`,
                description: "Our research agent reads the web and builds the dashboard after payment.",
              },
            },
          },
        ],
        metadata: { submissionId: draft.id, type: "research" },
        success_url: `${origin}/add?status=success&id=${draft.id}`,
        cancel_url: `${origin}/add?status=cancelled`,
      });
      await attachStripeSession(draft.id, session.id);
      return Response.json({ url: session.url });
    } catch (err) {
      const message = err instanceof Error ? err.message : "checkout_failed";
      return Response.json({ error: "checkout_failed", message }, { status: 500 });
    }
  }

  const inputCandidate = "input" in raw ? raw.input : raw;
  const parsed = SubmissionInputSchema.safeParse(inputCandidate);
  if (!parsed.success) {
    return Response.json({ error: "invalid", issues: parsed.error.flatten() }, { status: 422 });
  }

  const type = raw.type === "edit" ? "edit" : "add";
  const targetSlug = typeof raw.targetSlug === "string" ? raw.targetSlug : undefined;
  const amountCents = type === "edit" ? pricing.editCents : pricing.addCents;

  try {
    const draft = await createDraft({ type, targetSlug, input: parsed.data, amountCents, currency: pricing.currency });
    const stripe = getStripe();
    const origin = new URL(req.url).origin;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: pricing.currency,
            unit_amount: amountCents,
            product_data: {
              name: `${type === "edit" ? "Edit" : "Add"} "${parsed.data.name}" · ${site.name}`,
              description: "Your submission enters the moderation queue after payment.",
            },
          },
        },
      ],
      metadata: { submissionId: draft.id, type },
      success_url: `${origin}/add?status=success`,
      cancel_url: `${origin}/add?status=cancelled`,
    });

    await attachStripeSession(draft.id, session.id);
    return Response.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "checkout_failed";
    return Response.json({ error: "checkout_failed", message }, { status: 500 });
  }
}
