import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { flags } from "@/lib/env";
import { markPaid } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stripe webhook. On `checkout.session.completed` it promotes the paid draft
 * to `pending` so it appears in the maintainer's moderation queue.
 * Configure STRIPE_WEBHOOK_SECRET and point Stripe at /api/stripe/webhook.
 */
export async function POST(req: Request) {
  if (!flags.submissions) return new Response("not configured", { status: 503 });

  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return new Response("missing signature or webhook secret", { status: 400 });

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, sig, secret);
  } catch (err) {
    const m = err instanceof Error ? err.message : "invalid signature";
    return new Response(`Webhook signature verification failed: ${m}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const id = session.metadata?.submissionId;
    if (id) {
      try {
        await markPaid(id);
      } catch {
        // Non-fatal: can be reconciled from the Stripe dashboard / session id.
      }
    }
  }

  return Response.json({ received: true });
}
