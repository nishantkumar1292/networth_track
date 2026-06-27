import Link from "next/link";
import { Code2 } from "lucide-react";
import { site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-[var(--line)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <p className="max-w-3xl text-xs leading-relaxed text-faint">{site.dataDisclosure}</p>
        <div className="mt-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">
            © {site.name} · Open source under{" "}
            <span className="text-gold/80">AGPL-3.0</span> · contributions welcome via pull request
          </p>
          <Link
            href={site.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-gold"
          >
            <Code2 size={14} /> Source
          </Link>
        </div>
      </div>
    </footer>
  );
}
