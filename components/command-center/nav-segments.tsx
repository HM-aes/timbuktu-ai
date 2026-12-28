"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PROJECTS_INDEX_URL } from "@/lib/projects";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Intel AI", href: "/" },
  { label: "My Projects", href: PROJECTS_INDEX_URL },
];

/**
 * Primary navigation as a segmented control — Intel AI | My Projects —
 * styled like a theme switch. The segment for the current route is active.
 */
export default function NavSegments({ className }: { className?: string }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--intel-border-strong)] bg-[var(--intel-surface)]/90 p-0.5",
        className,
      )}
    >
      {ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[32px] min-w-[7rem] items-center justify-center rounded-full px-4 font-mono text-[11px] tracking-[0.06em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none",
              active
                ? "bg-[var(--intel-text)] font-medium text-[#0a0a0a]"
                : "text-[var(--intel-muted)] hover:text-[var(--intel-text)]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
