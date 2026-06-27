import type { Metadata } from "next";
import { flags } from "@/lib/env";
import { pricing, formatPrice } from "@/lib/pricing";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AddFlow } from "@/components/AddFlow";

export const metadata: Metadata = { title: "Add a name" };

export default async function AddPage({ searchParams }: { searchParams: Promise<{ status?: string; id?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <AddFlow
          enabled={flags.submissions}
          priceLabel={formatPrice(pricing.addCents)}
          status={sp.status ?? null}
          submissionId={sp.id ?? null}
        />
      </main>
      <SiteFooter />
    </>
  );
}
