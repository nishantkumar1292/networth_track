"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, ArrowRight, Loader2, CheckCircle2, Info, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Img } from "./Img";

type Candidate = { title: string; key: string; description: string; thumbnail: string | null };
type Tracked = { name: string; slug: string; title: string };

export function AddFlow({
  enabled,
  priceLabel,
  status,
  submissionId,
}: {
  enabled: boolean;
  priceLabel: string;
  status: string | null;
  submissionId: string | null;
}) {
  if (status === "success" && submissionId) return <ResearchPanel id={submissionId} />;
  return <SearchPanel enabled={enabled} priceLabel={priceLabel} cancelled={status === "cancelled"} />;
}

function SearchPanel({ enabled, priceLabel, cancelled }: { enabled: boolean; priceLabel: string; cancelled: boolean }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Candidate[]>([]);
  const [tracked, setTracked] = useState<Tracked[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = q.trim();
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      if (query.length < 2) {
        setResults([]);
        setTracked([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search-people?q=${encodeURIComponent(query)}`, { signal: ctrl.signal });
        const json = await res.json();
        setResults(json.results ?? []);
        setTracked(json.tracked ?? []);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [q]);

  async function pay() {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode: "research", candidate: selected }),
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
        <span className="eyebrow">Add a name</span>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-champagne sm:text-4xl">
          Who should we write the book of?
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
          Search for anyone, pick them from the list, and pay <span className="num text-gold">{priceLabel}</span>. Our
          research agent then reads the web and builds their entire net-worth dashboard for you — no forms to fill in.
        </p>
      </header>

      {cancelled && (
        <Banner tone="muted" icon={<Info size={16} />}>Checkout was cancelled. Nothing was charged.</Banner>
      )}
      {!enabled && (
        <Banner tone="muted" icon={<Lock size={16} />}>
          Paid additions activate once the maintainer connects Stripe, a database, and an AI key. You can still search
          and preview the flow below.
        </Banner>
      )}

      {selected ? (
        <div className="gilded glass-strong rounded-2xl p-5 sm:p-6">
          <button
            onClick={() => setSelected(null)}
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-champagne"
          >
            <X size={15} /> Pick someone else
          </button>
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/[0.04]">
              {selected.thumbnail ? (
                <Img src={selected.thumbnail} alt={selected.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-2xl text-gold/70">
                  {selected.title[0]}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="font-display text-xl font-bold text-champagne">{selected.title}</div>
              <p className="mt-1 line-clamp-3 text-[13px] leading-relaxed text-muted">{selected.description}</p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-gold/20 bg-gold/[0.05] px-4 py-3 text-[13px] text-gold-glow">
            <Sparkles size={16} className="shrink-0" />
            Our agent will research {selected.title.split(" ")[0]}&apos;s fortune, build the timeline, and write the
            story — usually under a minute.
          </div>

          {error && <p className="mt-3 text-sm text-crimson">{error}</p>}

          <div className="mt-5 flex items-center justify-end">
            {enabled ? (
              <button
                onClick={pay}
                disabled={submitting}
                className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-full border border-gold/50 bg-gold/15 px-5 py-2.5 text-sm font-semibold text-gold transition-all hover:bg-gold/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {submitting ? "Redirecting…" : `Build it · pay ${priceLabel}`}
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm text-faint">
                <Lock size={15} /> Additions not yet enabled
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="gilded glass rounded-2xl p-5 sm:p-6">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a person…  e.g. Jensen Huang, Bernard Arnault"
              className="h-12 w-full rounded-lg border border-[var(--line)] bg-white/[0.03] pl-10 pr-3 text-base text-champagne outline-none transition-colors placeholder:text-faint focus:border-gold/50 focus:bg-white/[0.05]"
            />
            {loading && <Loader2 size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 animate-spin text-faint" />}
          </label>

          <div className="mt-4 space-y-2">
            {tracked.map((t) => (
              <Link
                key={t.slug}
                href={`/p/${t.slug}`}
                className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white/[0.02] px-4 py-3 transition-colors hover:border-gold/30"
              >
                <div className="min-w-0">
                  <div className="truncate font-medium text-champagne">{t.name}</div>
                  <div className="truncate text-xs text-muted">{t.title}</div>
                </div>
                <span className="shrink-0 rounded-full border border-gold/30 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-gold/80">
                  Already tracked
                </span>
              </Link>
            ))}

            {results.map((c) => (
              <button
                key={c.key || c.title}
                onClick={() => {
                  setSelected({ ...c, title: c.title });
                  setError(null);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-[var(--line)] bg-white/[0.015] px-3 py-2.5 text-left transition-colors hover:border-gold/35 hover:bg-white/[0.04]"
              >
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white/[0.05]">
                  {c.thumbnail ? (
                    <Img src={c.thumbnail} alt={c.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gold/60">{c.title[0]}</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-champagne">{c.title}</div>
                  <div className="truncate text-xs text-muted">{c.description || "—"}</div>
                </div>
                <ArrowRight size={15} className="shrink-0 text-faint" />
              </button>
            ))}

            {q.trim().length < 2 && (
              <p className="px-1 py-8 text-center text-sm text-faint">Start typing to search the world&apos;s people.</p>
            )}
            {q.trim().length >= 2 && !loading && results.length === 0 && tracked.length === 0 && (
              <p className="px-1 py-8 text-center text-sm text-faint">No matches — try a different spelling.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const STEPS = ["Searching the web", "Reading the best sources", "Charting the net-worth timeline", "Writing the story & gathering media"];

function ResearchPanel({ id }: { id: string }) {
  const [state, setState] = useState<"working" | "failed" | "disabled">("working");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let alive = true;
    const ids: Array<ReturnType<typeof setInterval>> = [];
    const stop = () => ids.forEach(clearInterval);

    ids.push(setInterval(() => setSeconds((s) => s + 1), 1000));

    const check = async () => {
      try {
        const res = await fetch(`/api/submissions/status?id=${id}`);
        const json = await res.json();
        if (!alive) return;
        if (json.name) setName(json.name);
        if (json.status === "published" && json.slug) {
          window.location.href = `/p/${json.slug}`;
        } else if (json.status === "research_failed") {
          setState("failed");
          setMessage("The agent hit an error compiling this profile. Your payment is recorded — try again or contact the maintainer.");
          stop();
        } else if (json.status === "pending") {
          setState("disabled");
          setMessage("AI research isn't enabled on this deployment yet, so your submission went to the moderation queue.");
          stop();
        }
      } catch {
        /* keep polling */
      }
    };

    ids.push(setInterval(check, 3000));

    fetch("/api/research/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    })
      .then((r) => r.json().then((j) => ({ status: r.status, j })))
      .then(({ status, j }) => {
        if (!alive) return;
        if (status === 503 && j.error === "research_disabled") {
          setState("disabled");
          setMessage(j.message || "AI research isn't enabled on this deployment yet.");
          stop();
        } else if (j.status === "published" && j.slug) {
          window.location.href = `/p/${j.slug}`;
        }
      })
      .catch(() => {});

    check();
    return () => {
      alive = false;
      stop();
    };
  }, [id]);

  if (state !== "working") {
    return (
      <div className="gilded glass-strong rounded-2xl p-8 text-center">
        <Info className="mx-auto text-gold/70" />
        <h1 className="mt-4 font-display text-2xl font-bold text-champagne">
          {state === "failed" ? "Something went wrong" : "Saved for review"}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>
        <Link href="/add" className="mt-6 inline-flex items-center gap-1.5 text-sm text-gold hover:text-gold-glow">
          Back to search
        </Link>
      </div>
    );
  }

  const activeStep = Math.min(STEPS.length - 1, Math.floor(seconds / 8));

  return (
    <div className="gilded glass-strong rounded-2xl p-8 text-center">
      <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-gold/15 animate-pulse-glow" />
        <Sparkles className="relative text-gold-glow" size={28} />
      </div>
      <span className="eyebrow">Building the book of</span>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-champagne text-glow">{name || "…"}</h1>
      <p className="mt-2 text-sm text-muted">
        Payment received. Our research agent is on it — this usually takes under a minute.
      </p>

      <div className="mx-auto mt-7 max-w-sm space-y-2.5 text-left">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            {i < activeStep ? (
              <CheckCircle2 size={17} className="shrink-0 text-gold" />
            ) : i === activeStep ? (
              <Loader2 size={17} className="shrink-0 animate-spin text-gold-glow" />
            ) : (
              <span className="h-[17px] w-[17px] shrink-0 rounded-full border border-[var(--line)]" />
            )}
            <span className={cn("text-sm", i <= activeStep ? "text-champagne" : "text-faint")}>{s}</span>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-7 h-1 max-w-sm overflow-hidden rounded-full bg-white/[0.05]">
        <div className="shimmer h-full w-full" />
      </div>
      <div className="num mt-3 text-xs text-faint">{seconds}s elapsed</div>
    </div>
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
