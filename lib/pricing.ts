/**
 * Configurable pricing for the pay-to-add / pay-to-edit flow.
 * Defaults to $1.00. Override per environment — e.g. in Vercel project settings:
 *   ADD_PERSON_PRICE_CENTS=200
 *   EDIT_PERSON_PRICE_CENTS=100
 *   PRICE_CURRENCY=usd
 *
 * NOTE: this reads server-only env vars and must only be imported from server
 * components, route handlers, or server actions — never from a "use client"
 * module. Pass the formatted price down to client components as a prop.
 */
const DEFAULT_ADD_CENTS = 100;
const DEFAULT_EDIT_CENTS = 100;

function intEnv(raw: string | undefined, fallback: number): number {
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const pricing = {
  currency: (process.env.PRICE_CURRENCY || "usd").toLowerCase(),
  addCents: intEnv(process.env.ADD_PERSON_PRICE_CENTS, DEFAULT_ADD_CENTS),
  editCents: intEnv(process.env.EDIT_PERSON_PRICE_CENTS, DEFAULT_EDIT_CENTS),
};

const SYMBOLS: Record<string, string> = { usd: "$", eur: "€", gbp: "£", inr: "₹", cad: "$", aud: "$" };

/** 100 -> "$1", 150 -> "$1.50". */
export function formatPrice(cents: number, currency: string = pricing.currency): string {
  const symbol = SYMBOLS[currency] ?? "";
  const amount = cents / 100;
  const body = amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2);
  return symbol ? `${symbol}${body}` : `${body} ${currency.toUpperCase()}`;
}
