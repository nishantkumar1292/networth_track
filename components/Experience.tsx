"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Person } from "@/data/schema";
import { PersonSwitcher } from "./PersonSwitcher";
import { StatBlock } from "./StatBlock";
import { NetWorthChart } from "./NetWorthChart";
import { HighlightsRail } from "./HighlightsRail";

export function Experience({ people }: { people: Person[] }) {
  const [slug, setSlug] = useState(people[0]?.slug ?? "");
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);

  const person = people.find((p) => p.slug === slug) ?? people[0];
  const rank = people.findIndex((p) => p.slug === person.slug) + 1;

  return (
    <div className="space-y-9">
      <PersonSwitcher
        people={people}
        selectedSlug={person.slug}
        onSelect={(s) => {
          setHoveredEventId(null);
          setSlug(s);
        }}
      />

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.45fr)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${person.slug}-stat`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <StatBlock person={person} rank={rank} />
            <Link
              href={`/p/${person.slug}`}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-medium text-gold transition-all hover:bg-gold/20 hover:shadow-[0_0_24px_-6px_rgba(212,175,55,0.6)]"
            >
              Open the book of {person.name.split(" ")[0]}
              <ArrowRight size={15} />
            </Link>
          </motion.div>
        </AnimatePresence>

        <div className="gilded glass rounded-3xl p-3 sm:p-5">
          <NetWorthChart person={person} hoveredEventId={hoveredEventId} onHoverEvent={setHoveredEventId} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${person.slug}-rail`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <HighlightsRail person={person} hoveredEventId={hoveredEventId} onHoverEvent={setHoveredEventId} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
