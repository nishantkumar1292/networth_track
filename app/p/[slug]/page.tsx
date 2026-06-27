import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { seedPeople } from "@/data/people";
import { resolvePerson } from "@/lib/people-resolve";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PersonHero } from "@/components/PersonHero";
import { ProfileChart } from "@/components/ProfileChart";
import { StorySections } from "@/components/StorySections";
import { MediaGallery } from "@/components/MediaGallery";
import { VideoWall } from "@/components/VideoWall";
import { SectionHeading } from "@/components/SectionHeading";

export function generateStaticParams() {
  return seedPeople.map((p) => ({ slug: p.slug }));
}

// Allow agent-published people (in the DB) to render on demand.
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const person = await resolvePerson(slug);
  if (!person) return {};
  return {
    title: `${person.name} — net worth & story`,
    description: person.profile?.bio ?? `${person.name}: a net-worth timeline and the moments behind the fortune.`,
    openGraph: person.profile?.image?.url ? { images: [person.profile.image.url] } : undefined,
  };
}

export default async function PersonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const person = await resolvePerson(slug);
  if (!person) notFound();
  const rank = seedPeople.filter((p) => p.currentNetWorthUsd > person.currentNetWorthUsd).length + 1;
  const profile = person.profile;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-champagne"
        >
          <ArrowLeft size={15} /> All fortunes
        </Link>

        <div className="mt-6 space-y-16">
          <PersonHero person={person} rank={rank} />

          <section>
            <SectionHeading eyebrow="Net worth over time" title="The trajectory" note="hover any point or moment" />
            <ProfileChart person={person} />
          </section>

          {profile?.sections?.length ? <StorySections sections={profile.sections} /> : null}
          {profile?.gallery?.length ? <MediaGallery images={profile.gallery} /> : null}
          {profile?.videos?.length ? <VideoWall videos={profile.videos} /> : null}

          {profile?.sources?.length ? (
            <section>
              <SectionHeading eyebrow="Sources" title="Where this comes from" />
              <ul className="flex flex-wrap gap-2">
                {profile.sources.map((s, i) => (
                  <li key={i} className="max-w-full">
                    <a
                      href={s}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--line)] bg-white/[0.02] px-3 py-1.5 text-xs text-muted transition-colors hover:border-gold/40 hover:text-gold"
                    >
                      <ExternalLink size={12} className="shrink-0" />
                      <span className="truncate">{prettyUrl(s)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="border-t border-[var(--line)] pt-6 text-xs leading-relaxed text-faint">
            Net-worth figures are approximate public estimates. Biographical details are compiled from public
            sources; imagery via Wikimedia Commons under its respective licenses; video embedded from YouTube. For
            illustration and education — not financial advice.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function prettyUrl(u: string): string {
  try {
    const url = new URL(u);
    const path = url.pathname !== "/" ? url.pathname : "";
    return url.hostname.replace(/^www\./, "") + path;
  } catch {
    return u;
  }
}
