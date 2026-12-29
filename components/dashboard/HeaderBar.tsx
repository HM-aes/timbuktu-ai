"use client";

import { motion } from "motion/react";

export type DashboardView = "nia" | "projects";

const TABS: { id: DashboardView; label: string }[] = [
  { id: "nia", label: "Nia AI" },
  { id: "projects", label: "My Projects" },
];

export default function HeaderBar({
  view,
  onViewChange,
}: {
  view: DashboardView;
  onViewChange: (v: DashboardView) => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 py-4">
      {/* Brand */}
      <div className="min-w-0 leading-tight">
        <p className="text-[1.3rem] font-bold tracking-tight text-[var(--text-primary)]">
          Nia AI
        </p>
        <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
          AI Architect &amp; Security Command · v2.5.0
        </p>
      </div>

      {/* layoutId segmented toggle */}
      <nav
        aria-label="Dashboard view"
        className="order-last w-full sm:order-none sm:w-auto"
      >
        <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          {TABS.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onViewChange(tab.id)}
                className="relative rounded-full px-5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
              >
                {active && (
                  <motion.span
                    layoutId="view-pill"
                    className="absolute inset-0 rounded-full bg-[var(--bg-surface-elevated)] ring-1 ring-[var(--border-active)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span
                  className={`relative z-10 ${
                    active
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* System status pill */}
      <div className="flex shrink-0 items-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-emerald)]/30 bg-[var(--accent-emerald)]/[0.08] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--accent-emerald)] uppercase">
          <span className="size-1.5 rounded-full bg-[var(--accent-emerald)] shadow-[0_0_8px_var(--accent-emerald)]" />
          System Online · Fetchers Connected
        </span>
      </div>
    </header>
  );
}
