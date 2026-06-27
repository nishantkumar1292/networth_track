"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { scaleLinear, scaleLog } from "d3-scale";
import { line, area, curveMonotoneX } from "d3-shape";
import { bisector } from "d3-array";
import type { Person } from "@/data/schema";
import { categoryMeta, impactMeta } from "@/lib/events";
import { abbrevUsd, signedUsd, formatEventDate, toYearValue, cn } from "@/lib/utils";

type Pt = { x: number; y: number };

const M = { top: 30, right: 74, bottom: 36, left: 16 };

export function NetWorthChart({
  person,
  hoveredEventId,
  onHoverEvent,
  height = 440,
}: {
  person: Person;
  hoveredEventId: string | null;
  onHoverEvent: (id: string | null) => void;
  height?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [scaleType, setScaleType] = useState<"log" | "linear">("log");
  const [focus, setFocus] = useState<number | null>(null);
  const [localEvent, setLocalEvent] = useState<string | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    if (width <= 0) return null;
    const w = width;
    const h = height;
    const plotL = M.left;
    const plotR = w - M.right;
    const plotT = M.top;
    const plotB = h - M.bottom;

    const points: Pt[] = person.series.map((d) => ({ x: toYearValue(d.t), y: d.v }));
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.min(...ys);
    const yMax = Math.max(...ys);

    const x = scaleLinear().domain([xMin, xMax]).range([plotL, plotR]);

    let y: (v: number) => number;
    let yTicks: number[];
    if (scaleType === "log") {
      const lo = Math.pow(10, Math.floor(Math.log10(yMin)));
      const hi = Math.pow(10, Math.ceil(Math.log10(yMax)));
      const s = scaleLog().domain([lo, hi]).range([plotB, plotT]);
      y = (v: number) => s(v);
      yTicks = [];
      for (let p = Math.log10(lo); p <= Math.log10(hi) + 1e-9; p++) yTicks.push(Math.pow(10, p));
    } else {
      const hi = yMax * 1.08;
      const s = scaleLinear().domain([0, hi]).range([plotB, plotT]).nice();
      y = (v: number) => s(v);
      yTicks = s.ticks(5);
    }

    const valueAt = (xv: number): number => {
      if (xv <= points[0].x) return points[0].y;
      if (xv >= points[points.length - 1].x) return points[points.length - 1].y;
      for (let i = 1; i < points.length; i++) {
        if (xv <= points[i].x) {
          const a = points[i - 1];
          const b = points[i];
          const t = (xv - a.x) / (b.x - a.x);
          return a.y + t * (b.y - a.y);
        }
      }
      return points[points.length - 1].y;
    };

    const lineGen = line<Pt>().x((d) => x(d.x)).y((d) => y(d.y)).curve(curveMonotoneX);
    const areaGen = area<Pt>().x((d) => x(d.x)).y0(plotB).y1((d) => y(d.y)).curve(curveMonotoneX);

    const xTicks = x.ticks(Math.min(7, Math.round((plotR - plotL) / 90))).map((t) => Math.round(t));

    const markers = person.events
      .map((e) => {
        const xvRaw = toYearValue(e.date);
        const xv = Math.max(xMin, Math.min(xMax, xvRaw));
        const yv = valueAt(xv);
        return { event: e, px: x(xv), py: y(yv), frac: (xv - xMin) / (xMax - xMin || 1) };
      })
      .sort((a, b) => a.px - b.px);

    return {
      w, h, plotL, plotR, plotT, plotB, x, y, points, xTicks, yTicks, markers,
      linePath: lineGen(points) ?? "",
      areaPath: areaGen(points) ?? "",
    };
  }, [person, width, height, scaleType]);

  const bisectX = useMemo(() => bisector<Pt, number>((d) => d.x).left, []);

  function handleMove(e: React.PointerEvent<SVGRectElement>) {
    if (!geo) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = geo.plotL + (e.clientX - rect.left);
    const xv = geo.x.invert(px);
    let i = bisectX(geo.points, xv);
    if (i <= 0) i = 0;
    else if (i >= geo.points.length) i = geo.points.length - 1;
    else i = xv - geo.points[i - 1].x < geo.points[i].x - xv ? i - 1 : i;
    setFocus(i);
  }

  const activeId = localEvent ?? hoveredEventId;
  const activeMarker = geo?.markers.find((m) => m.event.id === activeId) ?? null;
  const showScrub = focus !== null && !activeMarker && geo;
  const accent = person.accent || "#d4af37";

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <span className="eyebrow">Net worth · {person.series[0].t}–{person.series[person.series.length - 1].t}</span>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-[var(--line)] p-0.5">
          {(["log", "linear"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setScaleType(s)}
              className={cn(
                "rounded-full px-3 py-1 text-[11px] uppercase tracking-wider transition-colors",
                scaleType === s ? "bg-gold/15 text-gold" : "text-muted hover:text-champagne",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrapRef} className="relative w-full" style={{ height }}>
        {geo && (
          <svg width={geo.w} height={geo.h} className="block overflow-visible">
            <defs>
              <linearGradient id={`line-${person.slug}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff3cf" />
                <stop offset="0.5" stopColor={accent} />
                <stop offset="1" stopColor="#8a6d1e" />
              </linearGradient>
              <linearGradient id={`fill-${person.slug}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={accent} stopOpacity="0.34" />
                <stop offset="0.6" stopColor={accent} stopOpacity="0.06" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* horizontal grid + y labels */}
            {geo.yTicks.map((t) => {
              const yy = geo.y(t);
              if (yy < geo.plotT - 1 || yy > geo.plotB + 1) return null;
              return (
                <g key={`y${t}`}>
                  <line x1={geo.plotL} x2={geo.plotR} y1={yy} y2={yy} stroke="rgba(212,175,55,0.08)" strokeDasharray="2 5" />
                  <text x={geo.plotR + 10} y={yy + 3.5} className="num" fontSize="10.5" style={{ fill: "#86806f" }}>
                    {abbrevUsd(t, 0)}
                  </text>
                </g>
              );
            })}

            {/* x labels */}
            {geo.xTicks.map((t) => (
              <text key={`x${t}`} x={geo.x(t)} y={geo.plotB + 22} textAnchor="middle" className="num" fontSize="10.5" style={{ fill: "#86806f" }}>
                {t}
              </text>
            ))}

            {/* area + line */}
            <motion.path
              key={`area-${person.slug}-${scaleType}`}
              d={geo.areaPath}
              fill={`url(#fill-${person.slug})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.1, delay: 0.5 }}
            />
            <motion.path
              key={`line-${person.slug}-${scaleType}`}
              d={geo.linePath}
              fill="none"
              stroke={`url(#line-${person.slug})`}
              strokeWidth={2.4}
              strokeLinecap="round"
              filter="url(#glow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* scrub guide */}
            {showScrub && focus !== null && (
              <g pointerEvents="none">
                <line
                  x1={geo.x(geo.points[focus].x)}
                  x2={geo.x(geo.points[focus].x)}
                  y1={geo.plotT}
                  y2={geo.plotB}
                  stroke="rgba(245,208,97,0.35)"
                  strokeDasharray="3 4"
                />
                <circle cx={geo.x(geo.points[focus].x)} cy={geo.y(geo.points[focus].y)} r={5} fill="#0a0a0e" stroke={accent} strokeWidth={2} />
              </g>
            )}

            {/* event markers */}
            {geo.markers.map((m) => {
              const im = impactMeta[m.event.impact];
              const isActive = m.event.id === activeId;
              return (
                <motion.g
                  key={m.event.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55 + m.frac * 1.1, type: "spring", stiffness: 220, damping: 18 }}
                  style={{ cursor: "pointer", transformOrigin: `${m.px}px ${m.py}px` }}
                  onPointerEnter={() => {
                    setLocalEvent(m.event.id);
                    onHoverEvent(m.event.id);
                  }}
                  onPointerLeave={() => {
                    setLocalEvent(null);
                    onHoverEvent(null);
                  }}
                >
                  {isActive && <circle cx={m.px} cy={m.py} r={13} fill={im.tint} className="animate-pulse-glow" />}
                  <circle cx={m.px} cy={m.py} r={isActive ? 6.5 : 4.5} fill="#08080c" stroke={im.color} strokeWidth={2} />
                  <circle cx={m.px} cy={m.py} r={isActive ? 2.6 : 1.8} fill={im.color} />
                </motion.g>
              );
            })}

            {/* hover capture */}
            <rect
              x={geo.plotL}
              y={geo.plotT}
              width={Math.max(0, geo.plotR - geo.plotL)}
              height={Math.max(0, geo.plotB - geo.plotT)}
              fill="transparent"
              onPointerMove={handleMove}
              onPointerLeave={() => setFocus(null)}
            />
          </svg>
        )}

        {/* scrub readout */}
        {showScrub && focus !== null && geo && (
          <ScrubReadout
            x={geo.x(geo.points[focus].x)}
            chartW={geo.w}
            label={person.series[focus].t}
            value={geo.points[focus].y}
          />
        )}

        {/* event tooltip */}
        {activeMarker && geo && (
          <EventTooltip
            x={activeMarker.px}
            y={activeMarker.py}
            chartW={geo.w}
            event={activeMarker.event}
          />
        )}
      </div>
    </div>
  );
}

function ScrubReadout({ x, chartW, label, value }: { x: number; chartW: number; label: string; value: number }) {
  const left = Math.max(8, Math.min(chartW - 132, x - 66));
  return (
    <div className="pointer-events-none absolute top-1 z-20 animate-fade-up" style={{ left }}>
      <div className="glass-strong rounded-lg px-3 py-1.5 text-center">
        <div className="num text-sm font-semibold text-gold-glow">{abbrevUsd(value)}</div>
        <div className="num text-[10px] text-muted">{label}</div>
      </div>
    </div>
  );
}

function EventTooltip({
  x,
  y,
  chartW,
  event,
}: {
  x: number;
  y: number;
  chartW: number;
  event: Person["events"][number];
}) {
  const im = impactMeta[event.impact];
  const cm = categoryMeta[event.category];
  const Icon = cm.Icon;
  const width = 268;
  const left = Math.max(8, Math.min(chartW - width - 8, x - width / 2));
  const placeBelow = y < 150;
  return (
    <div
      className="pointer-events-none absolute z-30 animate-fade-up"
      style={{ left, top: placeBelow ? y + 18 : undefined, bottom: placeBelow ? undefined : `calc(100% - ${y - 16}px)`, width }}
    >
      <div className="gilded glass-strong overflow-hidden rounded-xl p-3.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider" style={{ color: im.color }}>
            <Icon size={12} /> {cm.label}
          </span>
          <span className="num text-[10px]" style={{ color: "#86806f" }}>{formatEventDate(event.date)}</span>
        </div>
        <div className="font-display text-[15px] font-semibold leading-tight text-champagne">{event.title}</div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{event.blurb}</p>
        {typeof event.deltaUsd === "number" && (
          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md px-2 py-1 num text-[12px] font-semibold" style={{ background: im.tint, color: im.color }}>
            {signedUsd(event.deltaUsd)}
            <span className="text-[10px] font-normal opacity-70">impact</span>
          </div>
        )}
      </div>
    </div>
  );
}
