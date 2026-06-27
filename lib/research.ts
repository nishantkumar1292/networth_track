import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { PersonSchema, ProfileSchema, type Person } from "@/data/schema";

/**
 * The AI research agent. Given a person (typically chosen from Wikipedia search),
 * it uses Claude (claude-opus-4-8) with the server-side web_search tool to compile
 * a full net-worth dataset + media-rich profile, validated into a Person.
 *
 * Env-gated on ANTHROPIC_API_KEY — never called unless the key is configured.
 * This is the productized version of the curated seed datasets: the visitor pays
 * for the agent to do the research, not to fill in a form.
 */

const CATEGORIES = [
  "founding", "ipo", "exit", "acquisition", "market", "product", "personal", "legal", "philanthropy", "compensation",
] as const;

const ResearchOutputSchema = z.object({
  name: z.string(),
  title: z.string().optional().default(""),
  org: z.string().optional().default(""),
  country: z.string().optional().default(""),
  currentNetWorthUsd: z.number(),
  asOf: z.string().optional().default(""),
  sources: z.array(z.string()).optional().default([]),
  series: z.array(z.object({ t: z.string(), v: z.number() })).optional().default([]),
  events: z
    .array(
      z.object({
        id: z.string().optional(),
        date: z.string(),
        title: z.string(),
        blurb: z.string().optional().default(""),
        impact: z.enum(["up", "down", "flat"]).optional().default("flat"),
        category: z.string().optional().default("market"),
        deltaUsd: z.number().optional(),
      }),
    )
    .optional()
    .default([]),
  profile: ProfileSchema.optional(),
});

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "person";
}

function extractJson(text: string): unknown {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Research agent did not return JSON.");
  return JSON.parse(raw.slice(start, end + 1));
}

export function isResearchEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export async function researchPerson(seed: { name: string; description?: string }): Promise<Person> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not configured.");
  const client = new Anthropic();

  const prompt = `You are a meticulous financial research agent. Research **${seed.name}**${
    seed.description ? ` (${seed.description})` : ""
  } and compile a net-worth dashboard dataset.

Use web search to establish: their current net worth (prefer Bloomberg Billionaires Index / Forbes, 2026), a year-by-year net-worth history, the pivotal events that moved their wealth, a short biography, quick facts, narrative life-story sections, and a portrait image.

Return ONE JSON object and NOTHING else — no prose, no markdown fences — with exactly this shape:
{
  "name": "...", "title": "<role>", "org": "<companies>", "country": "...",
  "currentNetWorthUsd": <whole USD number>, "asOf": "2026-06",
  "sources": ["url", ...],
  "series": [{"t":"YEAR","v":<USD number>}, ...],                 // 8-20 points, earliest to 2026
  "events": [{"id":"kebab","date":"YYYY"|"YYYY-MM","title":"<=6 words","blurb":"one sentence","impact":"up"|"down"|"flat","category":"<one of the allowed>","deltaUsd":<signed number, optional>}, ...],  // 6-10
  "profile": {
    "bio": "2-3 original sentences",
    "facts": [{"label":"Born","value":"..."}, ...],
    "sections": [{"heading":"Early life","body":"2-4 original sentences"}, ...],
    "image": {"url":"https://upload.wikimedia.org/...","credit":"Wikimedia Commons","source":"<wikipedia url>"},
    "gallery": [{"url":"https://upload.wikimedia.org/...","caption":"...","credit":"Wikimedia Commons"}],
    "videos": [{"youtubeId":"...","title":"..."}],
    "sources": ["url", ...]
  }
}

Rules:
- Write ALL prose (bio, blurbs, section bodies) in your OWN words. Do not copy sentences from sources.
- "category" must be one of: ${CATEGORIES.join(", ")}.
- All money values are whole US dollars as numbers (1.5 billion = 1500000000).
- For the portrait, fetch https://en.wikipedia.org/api/rest_v1/page/summary/<Title> and use originalimage.source (an upload.wikimedia.org URL). Only include media you actually found; otherwise use empty arrays.
- Output the JSON object only.`;

  const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
  let final: Anthropic.Message | null = null;

  // Server-tool loops can pause after several searches; continue until done.
  for (let i = 0; i < 4; i++) {
    const stream = client.messages.stream({
      model: "claude-opus-4-8",
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      tools: [{ type: "web_search_20260209", name: "web_search" }],
      messages,
    });
    final = await stream.finalMessage();
    if (final.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: final.content });
  }
  if (!final) throw new Error("Research agent returned no response.");

  const text = final.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  const parsed = ResearchOutputSchema.parse(extractJson(text));
  const slug = slugify(parsed.name);
  const valid = new Set<string>(CATEGORIES);

  const series =
    parsed.series.length >= 2
      ? parsed.series
      : [
          { t: (parsed.asOf || "2026").slice(0, 4), v: parsed.currentNetWorthUsd },
          { t: "2026", v: parsed.currentNetWorthUsd },
        ];

  const events = parsed.events.map((e, idx) => ({
    id: e.id || slugify(e.title) || `event-${idx}`,
    date: e.date,
    title: e.title,
    blurb: e.blurb || "",
    impact: e.impact,
    category: valid.has(e.category) ? e.category : "market",
    ...(typeof e.deltaUsd === "number" ? { deltaUsd: e.deltaUsd } : {}),
  }));

  return PersonSchema.parse({
    id: slug,
    slug,
    name: parsed.name,
    title: parsed.title || "—",
    org: parsed.org || "—",
    country: parsed.country || "—",
    accent: "#d4af37",
    currentNetWorthUsd: parsed.currentNetWorthUsd,
    asOf: parsed.asOf || "2026",
    sources: parsed.sources,
    series,
    events,
    profile: parsed.profile,
    meta: { isSeed: false, status: "published", submittedBy: "agent", createdAt: new Date().toISOString().slice(0, 10) },
  });
}
