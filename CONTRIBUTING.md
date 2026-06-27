# Contributing to AUREUM

Thanks for wanting to improve the project! Contributions arrive **exclusively through pull
requests** — nobody (including the maintainer, by policy) pushes directly to `main`.

## Ground rules

- **Fork → branch → PR.** Direct pushes to `main` are blocked by branch protection.
- **One focused change per PR.** Easier to review, easier to revert.
- **CI must be green.** Every PR runs `lint`, `typecheck`, and `build` (see
  [`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
- **The build must pass with no secrets.** Never make the app *require* an env var to boot —
  gate new integrations behind a flag like the Stripe/DB scaffolding in `lib/env.ts`.

## Local setup

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # before you push
npm run lint
npm run build
```

## Working with data

Seed datasets live in `data/people/*.json` and are validated against
[`data/schema.ts`](data/schema.ts) at import — a malformed file fails the build.

- **Fixing a figure?** Include a **source** (Bloomberg/Forbes/primary reporting) in the PR
  description. Figures are approximate public estimates; we value *traceable* over *precise*.
- **Adding a person?** Match the shape of an existing file, keep `blurb`s to one original
  sentence (don't copy source prose), and list your `sources`.
- Note: `data/` is **code-owned** (see [GOVERNANCE.md](GOVERNANCE.md)) — curation changes need
  maintainer sign-off.

## Code style

- TypeScript, function components, server components by default; add `"use client"` only when
  you need interactivity.
- Reuse the design system (`globals.css` tokens, `.glass`, `.gilded`, `cn()`, `lib/utils.ts`)
  instead of introducing new color/spacing systems.
- Keep accessibility in mind: honor `prefers-reduced-motion`, label interactive elements.

## What gets merged

The maintainer is the final reviewer (`CODEOWNERS`). Bug fixes, performance, accessibility,
data accuracy, and faithful visual polish are easy yeses. Changes to the **core concept,
pricing model, or curation policy** require a discussion first — open an issue. See
[GOVERNANCE.md](GOVERNANCE.md).
