/**
 * Brand + identity. AUREUM is a placeholder brand — rename freely here and it
 * propagates across the whole app. Replace the `owner`/`repoUrl`/`siteUrl`
 * placeholders with your own before deploying.
 */
export const site = {
  name: "AUREUM",
  eyebrow: "Net-Worth Index",
  tagline: "the architecture of wealth",
  description:
    "Trace how the world's largest fortunes compounded over time — and the pivotal moments that bent each curve. A black-and-gold, open-source wealth observatory.",

  // TODO(owner): replace these with your handles / URLs
  owner: "your-github-handle",
  repoUrl: "https://github.com/your-github-handle/networth_track",
  siteUrl: "https://aureum.example",

  dataDisclosure:
    "Net-worth figures are approximate public estimates compiled from Bloomberg, Forbes and public reporting. Provided for illustration and education — not financial advice.",

  nav: [
    { label: "Index", href: "/" },
    { label: "Add a name", href: "/add" },
  ],
} as const;

export type Site = typeof site;
