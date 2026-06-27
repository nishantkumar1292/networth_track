"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Sparkles } from "lucide-react";
import type { Person } from "@/data/schema";
import { abbrevUsd } from "@/lib/utils";

function useCountUp(target: number, duration = 1600) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const t = reduce ? 1 : Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setVal(target * eased);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function formatMultiple(m: number): string {
  if (m >= 100) return `${Math.round(m).toLocaleString("en-US")}×`;
  return `${m.toFixed(1)}×`;
}

export function StatBlock({ person, rank }: { person: Person; rank: number }) {
  const val = useCountUp(person.currentNetWorthUsd);
  const first = person.series[0];
  const multiple = person.currentNetWorthUsd / first.v;
  const initials = person.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-center">
      <div className="flex items-center gap-3.5">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-bold"
          style={{
            color: person.accent,
            background: "rgba(255,255,255,0.03)",
            boxShadow: `inset 0 0 0 1px ${person.accent}55, 0 0 26px -8px ${person.accent}`,
          }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <div className="eyebrow flex items-center gap-2">
            <span style={{ color: person.accent }}>#{rank} richest</span>
            <span className="text-faint">·</span>
            <span>{person.country}</span>
          </div>
          <h2 className="truncate font-display text-2xl font-bold tracking-tight text-champagne sm:text-3xl">
            {person.name}
          </h2>
          <p className="truncate text-sm text-muted">{person.title}</p>
        </div>
      </div>

      <div className="mt-7">
        <div className="num text-gold-gradient text-glow text-5xl font-bold sm:text-6xl">
          {abbrevUsd(val, 1)}
        </div>
        <div className="eyebrow mt-2">Net worth · as of {person.asOf}</div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-gold/[0.06] px-2.5 py-1.5 text-xs text-gold-glow">
          <TrendingUp size={13} />
          <span className="num font-semibold">{formatMultiple(multiple)}</span>
          <span className="text-muted">since {first.t}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line)] bg-white/[0.02] px-2.5 py-1.5 text-xs text-muted">
          <Sparkles size={13} className="text-gold/70" />
          <span className="num font-semibold text-champagne">{person.events.length}</span>
          defining moments
        </span>
      </div>

      <p className="mt-5 max-w-md text-[13px] leading-relaxed text-faint">{person.org}</p>
    </div>
  );
}
