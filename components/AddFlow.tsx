"use client";

import { useMemo, useState } from "react";
import { Search, Plus, X, ArrowLeft, Loader2, CheckCircle2, Info, Lock } from "lucide-react";
import type { Category, Impact } from "@/data/schema";
import { abbrevUsd, cn } from "@/lib/utils";

type LitePerson = {
  slug: string;
  name: string;
  title: string;
  org: string;
  currentNetWorthUsd: number;
  accent: string;
};

type SeriesRow = { t: string; v: string };
type EventRow = { date: string; title: string; blurb: string; impact: Impact; category: Category };

const CATEGORIES: Category[] = [
  "founding", "ipo", "exit", "acquisition", "market", "product", "personal", "legal", "philanthropy", "compensation",
];

const inputCls =
  "w-full rounded-lg border border-[var(--line)] bg-white/[0.03] px-3 py-2 text-sm text-champagne placeholder:text-faint outline-none transition-colors focus:border-gold/50 focus:bg-white/[0.05]";

function parseHumanUsd(input: string): number {
  const s = input.trim().toLowerCase().replace(/[$,\s]/g, "");
  const m = s.match(/^([0-9]*\.?[0-9]+)([kmbt])?$/);
  if (!m) return NaN;
  const mult: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
  return parseFloat(m[1]) * (m[2] ? mult[m[2]] : 1);
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 48) || "event";
}

export function AddFlow({
  people,
  enabled,
  priceLabel,
  status,
}: {
  people: LitePerson[];
  enabled: boolean;
  priceLabel: string;
  status: string | null;
}) {
  const [step, setStep] = useState<"search" | "form">("search");
  const [query, setQuery] = useState("");

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [org, setOrg] = useState("");
  const [country, setCountry] = useState("");
  const [netWorth, setNetWorth] = useState("");
  const [asOf, setAsOf] = useState("");
  const [email, setEmail] = useState("");
  const [series, setSeries] = useState<SeriesRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return people.filter((p) => p.name.toLowerCase().includes(q) || p.org.toLowerCase().includes(q)).slice(0, 5);
  }, [query, people]);

  const exact = matches.some((m) => m.name.toLowerCase() === query.trim().toLowerCase());
  const netWorthValue = parseHumanUsd(netWorth);
  const canSubmit = name.trim().length >= 2 && Number.isFinite(netWorthValue) && netWorthValue > 0;

  function startAdd(prefill: string) {
    setName(prefill);
    setStep("form");
    setError(null);
  }

  async function submit() {
    if (!canSubmit) {
      setError("Add at least a name and a current net worth (e.g. 5B).");
      return;
    }
    setSubmitting(true);
    setError(null);
    const input = {
      name: name.trim(),
      title: title.trim(),
      org: org.trim(),
      country: country.trim(),
      currentNetWorthUsd: netWorthValue,
      asOf: asOf.trim(),
      series: series.filter((r) => r.t && r.v).map((r) => ({ t: r.t.trim(), v: parseHumanUsd(r.v) })).filter((r) => Number.isFinite(r.v)),
      events: events
        .filter((e) => e.title && e.date)
        .map((e) => ({ id: slugify(e.title), date: e.date.trim(), title: e.title.trim(), blurb: e.blurb.trim(), impact: e.impact, category: e.category })),
      submitterEmail: email.trim() || undefined,
    };
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "add", input }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.message || "Could not start checkout. Please try again.");
        setSubmitting(false);
        return;
      }
      if (json.url) {
        window.location.href = json.url;
        return;
      }
      setError("No checkout URL was returned.");
    } catch {
      setError("Network error — please try again.");
    }
    setSubmitting(false);
  }

  return (
    <div>
      <header className="mb-7">
        <span className="eyebrow">Crowd-sourced roster</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-champagne sm:text-4xl">
          Add a name to the index
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
          Search to make sure they&apos;re not already tracked, then submit their fortune for{" "}
          <span className="num text-gold">{priceLabel}</span>. Paid submissions enter a moderation queue and go live once approved.
        </p>
      </header>

      {status === "success" && (
        <Banner tone="good" icon={<CheckCircle2 size={16} />}>
          Payment received — your submission is in the moderation queue. Thank you for enriching the index.
        </Banner>
      )}
      {status === "cancelled" && (
        <Banner tone="muted" icon={<Info size={16} />}>Checkout was cancelled. Nothing was charged.</Banner>
      )}
      {!enabled && (
        <Banner tone="muted" icon={<Lock size={16} />}>
          Live submissions activate once the maintainer connects Stripe + a database. You can still preview the entire flow below.
        </Banner>
      )}

      {step === "search" ? (
        <div className="gilded glass rounded-2xl p-5 sm:p-6">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a person or company…"
              className={cn(inputCls, "h-12 pl-10 text-base")}
            />
          </label>

          <div className="mt-4 space-y-2">
            {matches.map((m) => (
              <div key={m.slug} className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white/[0.02] px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate font-medium text-champagne">{m.name}</div>
                  <div className="truncate text-xs text-muted">{m.title}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="num text-sm" style={{ color: m.accent }}>{abbrevUsd(m.currentNetWorthUsd, 0)}</span>
                  <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] uppercase tracking-wider text-faint">Tracked</span>
                </div>
              </div>
            ))}

            {query.trim().length >= 2 && !exact && (
              <button
                onClick={() => startAdd(query.trim())}
                className="flex w-full items-center justify-between rounded-xl border border-gold/35 bg-gold/[0.07] px-4 py-3 text-left transition-colors hover:bg-gold/[0.12]"
              >
                <span className="flex items-center gap-2.5 text-gold">
                  <Plus size={16} />
                  Add <span className="font-semibold text-gold-glow">&ldquo;{query.trim()}&rdquo;</span>
                </span>
                <span className="num text-sm text-gold/80">{priceLabel}</span>
              </button>
            )}

            {query.trim().length < 2 && (
              <p className="px-1 py-6 text-center text-sm text-faint">Start typing to search the index.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <button onClick={() => setStep("search")} className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-champagne">
            <ArrowLeft size={15} /> Back to search
          </button>

          <div className="gilded glass rounded-2xl p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jensen Huang" className={inputCls} />
              </Field>
              <Field label="Current net worth" required hint="e.g. 5B, 250M, 1.2T">
                <input value={netWorth} onChange={(e) => setNetWorth(e.target.value)} placeholder="120B" className={inputCls} />
              </Field>
              <Field label="Title / role">
                <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Co-founder & CEO of NVIDIA" className={inputCls} />
              </Field>
              <Field label="Company / org">
                <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="NVIDIA" className={inputCls} />
              </Field>
              <Field label="Country">
                <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United States" className={inputCls} />
              </Field>
              <Field label="Figures as of" hint="e.g. 2026-06">
                <input value={asOf} onChange={(e) => setAsOf(e.target.value)} placeholder="2026-06" className={inputCls} />
              </Field>
            </div>

            {/* Timeline points */}
            <DynamicSection
              title="Timeline points"
              hint="Year + net worth at that time"
              onAdd={() => setSeries((s) => [...s, { t: "", v: "" }])}
              addLabel="Add point"
            >
              {series.map((row, i) => (
                <div key={i} className="flex gap-2">
                  <input value={row.t} onChange={(e) => setSeries((s) => s.map((r, j) => (j === i ? { ...r, t: e.target.value } : r)))} placeholder="2015" className={cn(inputCls, "w-28")} />
                  <input value={row.v} onChange={(e) => setSeries((s) => s.map((r, j) => (j === i ? { ...r, v: e.target.value } : r)))} placeholder="20B" className={inputCls} />
                  <RemoveBtn onClick={() => setSeries((s) => s.filter((_, j) => j !== i))} />
                </div>
              ))}
            </DynamicSection>

            {/* Defining moments */}
            <DynamicSection
              title="Defining moments"
              hint="The events that moved the needle"
              onAdd={() => setEvents((e) => [...e, { date: "", title: "", blurb: "", impact: "up", category: "market" }])}
              addLabel="Add moment"
            >
              {events.map((row, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-[var(--line)] bg-white/[0.02] p-3">
                  <div className="flex gap-2">
                    <input value={row.date} onChange={(e) => setEvents((s) => s.map((r, j) => (j === i ? { ...r, date: e.target.value } : r)))} placeholder="2023-05" className={cn(inputCls, "w-32")} />
                    <input value={row.title} onChange={(e) => setEvents((s) => s.map((r, j) => (j === i ? { ...r, title: e.target.value } : r)))} placeholder="AI boom" className={inputCls} />
                    <RemoveBtn onClick={() => setEvents((s) => s.filter((_, j) => j !== i))} />
                  </div>
                  <input value={row.blurb} onChange={(e) => setEvents((s) => s.map((r, j) => (j === i ? { ...r, blurb: e.target.value } : r)))} placeholder="One sentence on what happened…" className={inputCls} />
                  <div className="flex gap-2">
                    <select value={row.impact} onChange={(e) => setEvents((s) => s.map((r, j) => (j === i ? { ...r, impact: e.target.value as Impact } : r)))} className={cn(inputCls, "w-32")}>
                      <option value="up">▲ Boost</option>
                      <option value="down">▼ Setback</option>
                      <option value="flat">● Milestone</option>
                    </select>
                    <select value={row.category} onChange={(e) => setEvents((s) => s.map((r, j) => (j === i ? { ...r, category: e.target.value as Category } : r)))} className={inputCls}>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </DynamicSection>

            <Field label="Your email" hint="Optional — for a notification when it's reviewed">
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
            </Field>
          </div>

          {error && <p className="text-sm text-crimson">{error}</p>}

          <div className="gilded glass-strong flex flex-col items-center justify-between gap-3 rounded-2xl p-4 sm:flex-row">
            <div className="text-sm text-muted">
              You&apos;ll be charged <span className="num font-semibold text-gold">{priceLabel}</span> to submit{" "}
              <span className="text-champagne">{name.trim() || "this person"}</span> for review.
            </div>
            {enabled ? (
              <button
                onClick={submit}
                disabled={submitting || !canSubmit}
                className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/15 px-5 py-2.5 text-sm font-semibold text-gold transition-all hover:bg-gold/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                {submitting ? "Redirecting…" : `Pay ${priceLabel} & submit`}
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm text-faint">
                <Lock size={15} /> Submissions not yet enabled
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
        {label}
        {required && <span className="text-gold">*</span>}
        {hint && <span className="text-faint">· {hint}</span>}
      </span>
      {children}
    </label>
  );
}

function DynamicSection({ title, hint, onAdd, addLabel, children }: { title: string; hint: string; onAdd: () => void; addLabel: string; children: React.ReactNode }) {
  return (
    <div className="mt-5 border-t border-[var(--line)] pt-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-champagne">{title}</div>
          <div className="text-xs text-faint">{hint}</div>
        </div>
        <button onClick={onAdd} className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] px-2.5 py-1 text-xs text-muted transition-colors hover:border-gold/40 hover:text-gold">
          <Plus size={13} /> {addLabel}
        </button>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="shrink-0 rounded-lg border border-[var(--line)] px-2 text-faint transition-colors hover:border-crimson/40 hover:text-crimson" aria-label="Remove">
      <X size={15} />
    </button>
  );
}

function Banner({ tone, icon, children }: { tone: "good" | "muted"; icon: React.ReactNode; children: React.ReactNode }) {
  const styles = tone === "good" ? "border-gold/35 bg-gold/[0.08] text-gold-glow" : "border-[var(--line)] bg-white/[0.03] text-muted";
  return (
    <div className={cn("mb-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm", styles)}>
      <span className="shrink-0">{icon}</span>
      {children}
    </div>
  );
}
