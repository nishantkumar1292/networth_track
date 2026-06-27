import {
  Flag,
  Landmark,
  LogOut,
  Handshake,
  Activity,
  Package,
  User,
  Scale,
  Heart,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Category, Impact } from "@/data/schema";

export const categoryMeta: Record<Category, { label: string; Icon: LucideIcon }> = {
  founding: { label: "Founding", Icon: Flag },
  ipo: { label: "IPO", Icon: Landmark },
  exit: { label: "Exit", Icon: LogOut },
  acquisition: { label: "Acquisition", Icon: Handshake },
  market: { label: "Market", Icon: Activity },
  product: { label: "Product", Icon: Package },
  personal: { label: "Personal", Icon: User },
  legal: { label: "Legal", Icon: Scale },
  philanthropy: { label: "Philanthropy", Icon: Heart },
  compensation: { label: "Compensation", Icon: Wallet },
};

export const impactMeta: Record<Impact, { label: string; color: string; tint: string; ring: string }> = {
  up: { label: "Tailwind", color: "#f5d061", tint: "rgba(245,208,97,0.14)", ring: "rgba(245,208,97,0.5)" },
  down: { label: "Setback", color: "#d2674f", tint: "rgba(210,103,79,0.16)", ring: "rgba(210,103,79,0.5)" },
  flat: { label: "Milestone", color: "#9a9486", tint: "rgba(154,148,134,0.14)", ring: "rgba(154,148,134,0.45)" },
};
