import Stripe from "stripe";

/**
 * Lazily-constructed Stripe client. Returns null when STRIPE_SECRET_KEY is
 * absent so importing this module never throws at build/boot time.
 */
let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Stripe is not configured: set STRIPE_SECRET_KEY to enable payments.");
  }
  client = new Stripe(key);
  return client;
}
