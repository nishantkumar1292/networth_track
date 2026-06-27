<div align="center">

# AUREUM · networth_track

**A black-and-gold observatory for the world's largest fortunes.**

Trace how the richest people's net worth compounded over decades — then hover any
inflection point to see the deal, the crash, or the moment that bent the curve.

`Next.js 16` · `TypeScript` · `Tailwind v4` · `Framer Motion` · `d3` · `Stripe (scaffolded)`

</div>

---

## What it does

- 📈 **Animated net-worth timelines** for the current Bloomberg top 5 — Elon Musk, Larry
  Page, Sergey Brin, Jeff Bezos, Michael Dell — rendered as a glowing gold line you can
  scrub, on a **log or linear** scale.
- ✨ **Hoverable "defining moments"** — IPOs, acquisitions, crashes, divorces, pay packages —
  each with its dollar impact, synced between the chart and a timeline rail.
- 💛 **Pay-to-add** — anyone can search for someone not yet tracked and submit them for a
  configurable fee (**$1 by default**). Paid submissions enter a moderation queue and go
  live only after the maintainer approves them.
- 🖤 **Futuristic black-&-gold UI** — glassmorphism, a living particle field, count-up
  figures, and reduced-motion support throughout.

> **Data disclaimer.** Net-worth figures are **approximate public estimates** compiled from
> Bloomberg, Forbes and public reporting. This project is for illustration and education —
> **not financial advice.**

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

The app runs **fully without any secrets.** The pay-to-add flow stays visible but inert
until you connect Stripe + a database (see [Configuration](#configuration)).

```bash
npm run typecheck    # tsc --noEmit
npm run lint
npm run build        # must pass with zero env vars — that's the deployability guarantee
```

## How it's organised

```
app/                 # routes: / (experience), /add, /admin, /api/*
components/          # Chart, StatBlock, PersonSwitcher, HighlightsRail, AddFlow, …
data/                # Zod schema + curated seed datasets (the project's "philosophy")
lib/                 # pricing, stripe, db (Drizzle), submissions, helpers
config/site.ts       # brand + identity (rename AUREUM here)
```

The chart is hand-built on `d3-scale`/`d3-shape` + Framer Motion — no charting library —
so the glow, draw-on animation and event markers are fully under our control.

## Configuration

Copy `.env.example` → `.env.local`. Everything is optional:

| Variable | Purpose | Default |
| --- | --- | --- |
| `ADD_PERSON_PRICE_CENTS` | Price to add a person | `100` ($1) |
| `EDIT_PERSON_PRICE_CENTS` | Price to edit a person | `100` ($1) |
| `PRICE_CURRENCY` | ISO currency | `usd` |
| `STRIPE_SECRET_KEY` | Enables checkout | — |
| `STRIPE_WEBHOOK_SECRET` | Verifies webhooks | — |
| `DATABASE_URL` | Postgres (Neon/Vercel) | — |
| `ADMIN_TOKEN` | Unlocks `/admin?key=…` | — |

**Changing the price** is a one-liner: set `ADD_PERSON_PRICE_CENTS` (e.g. `200` for $2). Add
**and** edit are billed via the same config in [`lib/pricing.ts`](lib/pricing.ts).

## Open source, single deployment

This repo is **open source under [AGPL-3.0](LICENSE)** and **welcomes pull requests** — but
the canonical deployment is operated solely by the maintainer. See **[GOVERNANCE.md](GOVERNANCE.md)**
for how decisions are made and **[DEPLOYMENT.md](DEPLOYMENT.md)** for why a fork can't simply
become the "real" AUREUM. In short:

- `main` is protected: every change needs a PR + maintainer (code-owner) review + green CI.
- The live site's Stripe account, database, domain and secrets live only in the maintainer's
  infrastructure — they are never in this repo.
- AGPL-3.0 means anyone who runs a modified copy must publish their source.

## Contributing

PRs are welcome — start with **[CONTRIBUTING.md](CONTRIBUTING.md)**. Good first contributions:
fixing a data point (with a source), adding a person dataset, accessibility, or chart polish.

## License

[GNU AGPL-3.0](LICENSE) © the AUREUM maintainers.

## TODOs

- [ ] I am deeply fascinated by the book of Leon. I wanted that book to exist for all great people, and this is my effort to build that book. call the website, thebookof.com (.com Is not available, so I think some of the other domains that I'm thinking of are:
- thebookof.agency
- thebookof.builders
- thebookof.best)
