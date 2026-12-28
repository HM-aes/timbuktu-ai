import {
  Activity,
  FileSearch,
  Fuel,
  Radar,
  Scale,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { PortfolioIcon } from "@/lib/products";

export const PORTFOLIO_ICONS: Record<PortfolioIcon, LucideIcon> = {
  "shield-check": ShieldCheck,
  "file-search": FileSearch,
  scale: Scale,
  radar: Radar,
  fuel: Fuel,
  activity: Activity,
};
