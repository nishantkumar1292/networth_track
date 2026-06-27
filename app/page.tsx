import { seedPeople } from "@/data/people";
import { site } from "@/config/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Experience } from "@/components/Experience";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-12 sm:px-6">
        <section className="mb-12 max-w-3xl">
          <div className="animate-fade-up">
            <span className="eyebrow">The world&apos;s largest fortunes, charted</span>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight text-champagne sm:text-5xl">
              How the great fortunes were{" "}
              <span className="text-gold-gradient text-glow">built over time</span>
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
              Trace each net-worth curve across the decades — then hover any inflection point to see
              the deal, the crash, or the moment that bent it. {site.tagline}.
            </p>
          </div>
        </section>

        <Experience people={seedPeople} />
      </main>
      <SiteFooter />
    </>
  );
}
