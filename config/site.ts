/**
 * Brand + identity. AUREUM is a placeholder brand — rename freely here and it
 * propagates across the whole app. Replace the `owner`/`repoUrl`/`siteUrl`
 * placeholders with your own before deploying.
 */
export const site = {
  name: "The Book Of",
  eyebrow: "Lives & Fortunes",
  tagline: "every fortune has a story",
  description:
    "A living book of the people who built the world — interactive net-worth timelines and the moments, deals and lives behind each great fortune.",

  owner: "nishantkumar1292",
  repoUrl: "https://github.com/nishantkumar1292/networth_track",
  siteUrl: "https://thebookof.com",

  dataDisclosure:
    "Net-worth figures are approximate public estimates compiled from Bloomberg, Forbes and public reporting. Provided for illustration and education — not financial advice.",

  nav: [
    { label: "Index", href: "/" },
    { label: "Add a name", href: "/add" },
  ],
} as const;

export type Site = typeof site;
