"use client";

import { useState } from "react";

/**
 * Plain <img> that hides itself if the source fails to load — robust for
 * externally-sourced (Wikimedia / agent-found) URLs that may 404.
 */
export function Img({ src, alt, className }: { src: string; alt?: string; className?: string }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt ?? ""} loading="lazy" className={className} onError={() => setOk(false)} />
  );
}
