# Deployment

The canonical AUREUM deployment is operated **only by the maintainer**. This page covers (a)
how the maintainer deploys, and (b) why public, AGPL-licensed code still doesn't let anyone
spin up the "real" AUREUM.

## Why one deployment stays canonical

Open code ≠ open deployment. The control comes from **infrastructure and review**, not from
hiding the source:

1. **Secrets aren't in the repo.** Stripe keys, the database URL, and the admin token live
   only in the maintainer's hosting environment (`.env*` is git-ignored; `.env.example` ships
   names with no values). A clone has the code but no payment account, no data store, no
   domain.
2. **`main` is protected.** Every change needs a PR + a code-owner (maintainer) review + green
   CI, with no admin bypass. Nobody can quietly alter the philosophy of the live app.
3. **AGPL-3.0.** Anyone who deploys a modified copy must publish their modifications — forks
   can't go closed-source.

A fork can absolutely run *its own* instance with *its own* keys. It just isn't *this* one.

## Deploying to Vercel (maintainer)

1. Import the GitHub repo into Vercel (framework auto-detected as Next.js).
2. Add environment variables (Project → Settings → Environment Variables) from
   [`.env.example`](.env.example). The app deploys and runs even with **none** set — add them
   when you're ready to switch on paid submissions:
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `DATABASE_URL` (Neon or Vercel Postgres)
   - `ADMIN_TOKEN`
   - optional pricing overrides (`ADD_PERSON_PRICE_CENTS`, …)
3. Provision the database schema:
   ```bash
   npm run db:generate   # writes SQL migrations from lib/db/schema.ts
   npm run db:migrate     # applies them to DATABASE_URL
   ```
4. Add a Stripe webhook → `https://YOUR_DOMAIN/api/stripe/webhook`, subscribe to
   `checkout.session.completed`, and paste the signing secret into `STRIPE_WEBHOOK_SECRET`.
5. Point your domain at the Vercel project.

## Locking down `main`

After pushing the repo to GitHub, apply branch protection once:

```bash
# requires the gh CLI, authenticated as the repo owner
bash scripts/apply-branch-protection.sh <owner> <repo>
```

This requires PRs, a code-owner approving review, and the CI `verify` check before any merge,
and disables force-pushes and bypass. Review it in **Settings → Branches** afterward.

## Self-hosting (anyone, under AGPL)

```bash
git clone <your-fork>
npm install
npm run build && npm start     # or `npm run dev`
```

Bring your own Stripe/Postgres/admin secrets. If you modify the source and serve it over a
network, AGPL-3.0 requires you to offer your modified source to your users.
