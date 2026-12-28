import { cn } from "@/lib/utils";
import type { PortfolioStatus } from "@/lib/products";

const DOT: Record<PortfolioStatus, string> = {
  live: "bg-[oklch(0.72_0.16_152)]",
  beta: "bg-[var(--signal)]",
  "coming-soon": "bg-muted-foreground/45",
};

const LABEL: Record<PortfolioStatus, string> = {
  live: "Live",
  beta: "Beta",
  "coming-soon": "Coming soon",
};

export function statusLabel(status: PortfolioStatus): string {
  return LABEL[status];
}

export function StatusDot({
  status,
  className,
}: {
  status: PortfolioStatus;
  className?: string;
}) {
  return (
    <span
      className={cn("size-2 shrink-0 rounded-full", DOT[status], className)}
      title={LABEL[status]}
      aria-hidden
    />
  );
}
