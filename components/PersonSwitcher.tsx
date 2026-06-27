"use client";

import type { Person } from "@/data/schema";
import { abbrevUsd, cn } from "@/lib/utils";

export function PersonSwitcher({
  people,
  selectedSlug,
  onSelect,
}: {
  people: Person[];
  selectedSlug: string;
  onSelect: (slug: string) => void;
}) {
  const max = Math.max(...people.map((p) => p.currentNetWorthUsd));

  return (
    <div className="flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {people.map((p, i) => {
        const active = p.slug === selectedSlug;
        const initials = p.name
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")
          .toUpperCase();
        return (
          <button
            key={p.slug}
            onClick={() => onSelect(p.slug)}
            aria-pressed={active}
            className={cn(
              "lift group relative min-w-[168px] flex-1 snap-start rounded-2xl border p-4 text-left",
              active
                ? "border-transparent bg-white/[0.04]"
                : "border-[var(--line)] bg-white/[0.015] hover:bg-white/[0.03]",
            )}
            style={active ? { boxShadow: `inset 0 0 0 1px ${p.accent}66, 0 18px 48px -26px ${p.accent}` } : undefined}
          >
            <div className="flex items-center justify-between">
              <span className="num text-xs text-faint">#{i + 1}</span>
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg font-display text-[11px] font-bold"
                style={{ color: p.accent, background: "rgba(255,255,255,0.03)", boxShadow: `inset 0 0 0 1px ${p.accent}44` }}
              >
                {initials}
              </span>
            </div>
            <div className="mt-3 truncate font-display text-[15px] font-semibold text-champagne">{p.name}</div>
            <div className="num mt-0.5 text-sm font-semibold" style={{ color: active ? p.accent : "#bdb6a3" }}>
              {abbrevUsd(p.currentNetWorthUsd, 0)}
            </div>
            <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(p.currentNetWorthUsd / max) * 100}%`,
                  background: `linear-gradient(90deg, ${p.accent}, ${p.accent}55)`,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
