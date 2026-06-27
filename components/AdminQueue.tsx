"use client";

import { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { abbrevUsd, formatEventDate } from "@/lib/utils";

type Row = {
  id: string;
  name: string;
  type: string;
  amountCents: number;
  currency: string;
  submitterEmail: string | null;
  createdAt: string;
  data: Record<string, unknown>;
};

export function AdminQueue({ initial, token }: { initial: Row[]; token: string }) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function act(id: string, decision: "approved" | "rejected") {
    setBusy(id);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ id, decision }),
      });
      if (res.ok) setRows((rs) => rs.filter((r) => r.id !== id));
    } finally {
      setBusy(null);
    }
  }

  if (rows.length === 0) {
    return <p className="rounded-xl border border-[var(--line)] bg-white/[0.02] px-4 py-8 text-center text-sm text-muted">No pending submissions right now.</p>;
  }

  return (
    <ul className="space-y-3">
      {rows.map((r) => {
        const worth = typeof r.data.currentNetWorthUsd === "number" ? r.data.currentNetWorthUsd : undefined;
        const title = typeof r.data.title === "string" ? r.data.title : "";
        return (
          <li key={r.id} className="gilded glass rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-semibold text-champagne">{r.name}</span>
                  <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-faint">{r.type}</span>
                </div>
                {title && <div className="text-xs text-muted">{title}</div>}
                <div className="num mt-1 text-sm text-gold">{worth !== undefined ? abbrevUsd(worth, 1) : "—"}</div>
                <div className="mt-1 text-[11px] text-faint">
                  {r.submitterEmail ? `${r.submitterEmail} · ` : ""}
                  paid {(r.amountCents / 100).toFixed(2)} {r.currency.toUpperCase()} · {formatEventDate(r.createdAt.slice(0, 7))}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => act(r.id, "approved")}
                  disabled={busy === r.id}
                  className="inline-flex items-center gap-1 rounded-lg border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold transition-colors hover:bg-gold/20 disabled:opacity-50"
                >
                  {busy === r.id ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} Approve
                </button>
                <button
                  onClick={() => act(r.id, "rejected")}
                  disabled={busy === r.id}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs text-muted transition-colors hover:border-crimson/40 hover:text-crimson disabled:opacity-50"
                >
                  <X size={13} /> Reject
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
