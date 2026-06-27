"use client";

import { useState } from "react";
import type { Person } from "@/data/schema";
import { NetWorthChart } from "./NetWorthChart";
import { HighlightsRail } from "./HighlightsRail";

/** Client island: the chart + the moments rail sharing one hover state. */
export function ProfileChart({ person }: { person: Person }) {
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  return (
    <div className="space-y-9">
      <div className="gilded glass rounded-3xl p-3 sm:p-5">
        <NetWorthChart person={person} hoveredEventId={hoveredEventId} onHoverEvent={setHoveredEventId} height={420} />
      </div>
      <HighlightsRail person={person} hoveredEventId={hoveredEventId} onHoverEvent={setHoveredEventId} />
    </div>
  );
}
