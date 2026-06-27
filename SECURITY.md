# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems. Instead, use GitHub's
**[Private vulnerability reporting](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)**
(Security → Advisories → "Report a vulnerability" on this repo), or email the maintainer.

We aim to acknowledge reports within a few days.

## Scope notes

- **Secrets** (Stripe keys, `DATABASE_URL`, `ADMIN_TOKEN`) belong only in the deployment
  environment, never in the repo. `.env*` is git-ignored.
- **Webhook authenticity** is enforced via Stripe signature verification
  (`STRIPE_WEBHOOK_SECRET`) in `app/api/stripe/webhook/route.ts`.
- The `/admin` queue ships with a **scaffold-grade shared-token gate**. Before exposing it
  publicly, replace it with real authentication (Auth.js, Clerk, etc.). This is called out in
  the code and docs.
- All submitted data is **untrusted** and held as `pending` until a maintainer approves it; it
  is never auto-published.
