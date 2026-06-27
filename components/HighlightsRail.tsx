"use client";

import type { Person } from "@/data/schema";
import { categoryMeta, impactMeta } from "@/lib/events";
import { cn, formatEventDate, signedUsd, toYearValue } from "@/lib/utils";

export function HighlightsRail({
  person,
  hoveredEventId,
  onHoverEvent,
}: {
  person: Person;
  hoveredEventId: string | null;
  onHoverEvent: (id: string | null) => void;
}) {
  const events = [...person.events].sort((a, b) => toYearValue(a.date) - toYearValue(b.date));

  return (
    <section>
      <header className="mb-5 flex items-end justify-between">
        <div>
          <span className="eyebrow">Defining moments</span>
          <h3 className="mt-1 font-display text-xl font-bold text-champagne">
            What bent {person.name.split(" ")[0]}&apos;s curve
          </h3>
        </div>
        <span className="num hidden text-xs text-faint sm:block">{events.length} events · hover to trace</span>
      </header>

      <ol className="relative grid gap-3 sm:grid-cols-2">
        {events.map((e) => {
          const im = impactMeta[e.impact];
          const cm = categoryMeta[e.category];
          const Icon = cm.Icon;
          const active = e.id === hoveredEventId;
          return (
            <li
              key={e.id}
              onMouseEnter={() => onHoverEvent(e.id)}
              onMouseLeave={() => onHoverEvent(null)}
              className={cn(
                "lift group relative cursor-default rounded-2xl border p-4 transition-all",
                active ? "border-transparent bg-white/[0.05]" : "border-[var(--line)] bg-white/[0.015]",
              )}
              style={active ? { boxShadow: `inset 0 0 0 1px ${im.ring}, 0 16px 40px -24px ${im.color}` } : undefined}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider" style={{ color: im.color }}>
                  <Icon size={12.5} /> {cm.label}
                </span>
                <span className="num text-[11px] text-faint">{formatEventDate(e.date)}</span>
              </div>
              <div className="mt-2 font-display text-[15px] font-semibold leading-tight text-champagne">{e.title}</div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{e.blurb}</p>
              {typeof e.deltaUsd === "number" && (
                <div
                  className="num mt-2.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-semibold"
                  style={{ background: im.tint, color: im.color }}
                >
                  {signedUsd(e.deltaUsd)}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
