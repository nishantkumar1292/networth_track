import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind-aware className combiner. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Compact USD: 1_500_000_000 -> "$1.5B". */
export function abbrevUsd(n: number, digits = 1): string {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${sign}$${trim(abs / 1e12, digits)}T`;
  if (abs >= 1e9) return `${sign}$${trim(abs / 1e9, digits)}B`;
  if (abs >= 1e6) return `${sign}$${trim(abs / 1e6, digits)}M`;
  if (abs >= 1e3) return `${sign}$${trim(abs / 1e3, digits)}K`;
  return `${sign}$${Math.round(abs)}`;
}

/** Signed compact USD for deltas: "+$140B" / "−$44B". */
export function signedUsd(n: number, digits = 1): string {
  if (n === 0) return "$0";
  const body = abbrevUsd(Math.abs(n), digits).replace("$", "");
  return `${n > 0 ? "+" : "−"}$${body}`;
}

function trim(v: number, digits: number): string {
  const s = v.toFixed(digits);
  return s.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
}

/** "2002-10" | "2002" -> "Oct 2002" | "2002". */
export function formatEventDate(d: string): string {
  const [y, m] = d.split("-");
  if (!m) return y;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const idx = Number(m) - 1;
  return `${months[idx] ?? ""} ${y}`.trim();
}

/** Year fraction for x-positioning: "2002-10" -> 2002.75. */
export function toYearValue(t: string): number {
  const [y, m] = t.split("-");
  const year = Number(y);
  return m ? year + (Number(m) - 1) / 12 : year;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
