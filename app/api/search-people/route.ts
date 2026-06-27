import { seedPeople } from "@/data/people";

export const dynamic = "force-dynamic";

type WikiPage = { title?: string; key?: string; excerpt?: string; thumbnail?: { url?: string } | null };

/**
 * People search for the "add a name" flow. Proxies Wikipedia search (free, no
 * key) so the search/select UX works live even before Stripe/DB are configured.
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return Response.json({ results: [], tracked: [] });

  // Surface already-tracked seed people so visitors don't pay to re-add them.
  const ql = q.toLowerCase();
  const tracked = seedPeople
    .filter((p) => p.name.toLowerCase().includes(ql) || p.org.toLowerCase().includes(ql))
    .map((p) => ({ name: p.name, slug: p.slug, title: p.title }));

  try {
    const r = await fetch(
      `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=6`,
      { headers: { "user-agent": "networth_track/1.0 (thebookof.com)" }, cache: "no-store" },
    );
    if (!r.ok) return Response.json({ results: [], tracked });
    const j = (await r.json()) as { pages?: WikiPage[] };
    const results = (j.pages ?? []).map((p) => ({
      title: p.title ?? "",
      key: p.key ?? "",
      description: (p.excerpt ?? "").replace(/<[^>]+>/g, "").trim(),
      thumbnail: p.thumbnail?.url ? (p.thumbnail.url.startsWith("//") ? `https:${p.thumbnail.url}` : p.thumbnail.url) : null,
    }));
    return Response.json({ results, tracked });
  } catch {
    return Response.json({ results: [], tracked });
  }
}
