# Governance

AUREUM is **open source** (AGPL-3.0) and **open to contributions**, but it is **not a
design-by-committee project**. It has a single maintainer who owns the product direction and
the one canonical deployment. This document explains how that works so expectations are clear.

## Roles

- **Maintainer** (`@your-github-handle`) — final authority on what merges, the product's
  philosophy, the curated dataset, the pricing model, and the production deployment.
- **Contributors** — anyone who opens a pull request. Hugely welcome; see
  [CONTRIBUTING.md](CONTRIBUTING.md).

## How changes are made

1. All changes land via pull request to `main`.
2. `main` is protected: a PR requires **passing CI** and **an approving review from a code
   owner** (the maintainer) before it can merge. Direct pushes and force-pushes are disabled,
   with **no admin bypass**.
3. Certain paths define *what the app is* and carry extra weight. Per
   [`.github/CODEOWNERS`](.github/CODEOWNERS), changes to these always require the maintainer:
   - `data/` — the curated people and events ("the philosophy")
   - `lib/pricing.ts` and `config/` — the pricing model and brand/identity
   - `.github/`, `LICENSE`, `GOVERNANCE.md` — the rules themselves

## Scope: what the project *is*

AUREUM visualises **how large fortunes grew over time and the moments that shaped them**, in a
restrained black-and-gold aesthetic, backed by traceable public estimates. PRs that align with
that — accuracy, accessibility, performance, faithful polish, new well-sourced datasets — are
welcome.

Changes that alter the **core concept**, **pricing model**, **curation standards**, or
**visual identity** should start as an **issue for discussion** before code. They may be
declined to keep the project coherent; that's a feature of single-maintainer stewardship, not
a slight.

## Forks

You are free to fork and run your own instance under AGPL-3.0 (you must publish your source).
A fork is its own project — it does not inherit this repo's name, deployment, data
corrections pipeline, or payment account. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Changing this document

Governance changes are themselves code-owned and merge only with maintainer approval.
