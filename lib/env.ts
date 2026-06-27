/**
 * Central feature flags. The pay-to-add flow stays fully scaffolded but inert
 * until BOTH Stripe and a database are configured — so the app deploys and runs
 * with zero secrets, and "lights up" the moment the maintainer adds env vars.
 */
export const flags = {
  get stripe() {
    return Boolean(process.env.STRIPE_SECRET_KEY);
  },
  get db() {
    return Boolean(process.env.DATABASE_URL);
  },
  /** Submissions require both a payment processor and somewhere to store them. */
  get submissions() {
    return Boolean(process.env.STRIPE_SECRET_KEY) && Boolean(process.env.DATABASE_URL);
  },
  get adminConfigured() {
    return Boolean(process.env.ADMIN_TOKEN);
  },
};
