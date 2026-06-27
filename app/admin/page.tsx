import type { Metadata } from "next";
import { flags } from "@/lib/env";
import { listByStatus } from "@/lib/submissions";
import type { SubmissionRow } from "@/lib/db/schema";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdminQueue } from "@/components/AdminQueue";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Moderation" };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const sp = await searchParams;
  const token = process.env.ADMIN_TOKEN ?? "";
  const authed = token.length > 0 && sp.key === token;

  let rows: SubmissionRow[] = [];
  if (flags.submissions && authed) {
    try {
      rows = await listByStatus("pending");
    } catch {
      rows = [];
    }
  }

  const clientRows = rows.map((r) => ({
    id: r.id,
    name: r.name,
    type: r.type,
    amountCents: r.amountCents,
    currency: r.currency,
    submitterEmail: r.submitterEmail,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
    data: (r.data ?? {}) as Record<string, unknown>,
  }));

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <span className="eyebrow">Maintainer</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-champagne">Moderation queue</h1>
        <p className="mt-2 text-sm text-muted">Approve or reject paid submissions before they appear in the public index.</p>

        <div className="mt-6">
          {!flags.submissions ? (
            <Notice>Submissions aren&apos;t enabled on this deployment yet — needs both Stripe and a database configured.</Notice>
          ) : !authed ? (
            <Notice>
              Restricted. Append <code className="num text-gold">?key=YOUR_ADMIN_TOKEN</code> to this URL to view the queue.
              <span className="mt-1 block text-xs text-faint">Scaffold gate — replace with real authentication (Auth.js, Clerk, …) before exposing publicly.</span>
            </Notice>
          ) : (
            <AdminQueue initial={clientRows} token={token} />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-white/[0.02] px-4 py-4 text-sm text-muted">{children}</div>
  );
}
