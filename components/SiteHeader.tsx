import Link from "next/link";
import { Plus } from "lucide-react";
import { site } from "@/config/site";
import { pricing, formatPrice } from "@/lib/pricing";

/** Server component: reads server-side pricing to label the Add CTA. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[rgba(5,5,6,0.62)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <Mark />
          <span className="leading-none">
            <span className="block font-display text-lg font-bold tracking-[0.18em] text-champagne">
              {site.name}
            </span>
            <span className="eyebrow">{site.eyebrow}</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-3">
          <Link
            href="/"
            className="hidden rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:text-champagne sm:block"
          >
            Index
          </Link>
          <Link
            href="/add"
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-sm font-medium text-gold transition-all hover:bg-gold/20 hover:shadow-[0_0_24px_-6px_rgba(212,175,55,0.6)]"
          >
            <Plus size={15} strokeWidth={2.4} />
            Add a name
            <span className="num text-xs text-gold/70">· {formatPrice(pricing.addCents)}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden className="transition-transform group-hover:scale-105">
      <defs>
        <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.5" stopColor="#d4af37" />
          <stop offset="1" stopColor="#8a6d1e" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="8" fill="#0a0a0e" stroke="url(#hdr)" strokeOpacity="0.45" />
      <path d="M7 22 L13 13 L19 17 L25 8" fill="none" stroke="url(#hdr)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="25" cy="8" r="2.4" fill="#ffe08a" />
    </svg>
  );
}
