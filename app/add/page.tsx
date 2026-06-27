import type { Metadata } from "next";
import { seedPeople } from "@/data/people";
import { flags } from "@/lib/env";
import { pricing, formatPrice } from "@/lib/pricing";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AddFlow } from "@/components/AddFlow";

export const metadata: Metadata = { title: "Add a name" };

export default async function AddPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const lite = seedPeople.map((p) => ({
    slug: p.slug,
    name: p.name,
    title: p.title,
    org: p.org,
    currentNetWorthUsd: p.currentNetWorthUsd,
    accent: p.accent,
  }));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <AddFlow people={lite} enabled={flags.submissions} priceLabel={formatPrice(pricing.addCents)} status={sp.status ?? null} />
      </main>
      <SiteFooter />
    </>
  );
}
