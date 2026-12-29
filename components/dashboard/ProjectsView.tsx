"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { ArrowUpRight } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";
import { ACCENT_VAR, type AccentToken } from "@/lib/dashboard";
import { PROJECTS } from "@/lib/projects";

const PROJECT_ACCENT: AccentToken[] = ["emerald", "violet", "cyan", "amber"];

export default function ProjectsView() {
  const reduced = useReducedMotionSafe();
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Lenis smooth scroll scoped to this secondary view only (PRD §3 — never the
  // fixed main dashboard). Skipped entirely when the user prefers reduced motion.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || reduced) return;
    const lenis = new Lenis({
      wrapper,
      content: wrapper,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <section
      aria-label="My projects"
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/40"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--text-secondary)] uppercase">
          My Projects
        </span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
          {PROJECTS.length} live products
        </span>
      </div>

      <div ref={wrapperRef} className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {PROJECTS.map((project, i) => {
            const accent = ACCENT_VAR[PROJECT_ACCENT[i % PROJECT_ACCENT.length]];
            return (
              <SpotlightCard
                key={project.id}
                spotlightColor={accent}
                theme="dark"
                className="!rounded-xl !p-0"
              >
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full flex-col gap-2 rounded-xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="size-1.5 rounded-full"
                        style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                      />
                      <span className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
                        {project.name}
                      </span>
                    </span>
                    {project.badge ? (
                      <span className="shrink-0 rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[var(--accent-amber)] uppercase">
                        {project.badge}
                      </span>
                    ) : (
                      <ArrowUpRight className="size-3.5 shrink-0 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <p className="text-[12.5px] leading-snug text-[var(--text-secondary)]">
                    {project.tagline}
                  </p>
                  <p className="mt-auto flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-[var(--text-muted)] uppercase">
                    <span
                      className="size-1 rounded-full"
                      style={{
                        backgroundColor:
                          project.status === "Available now"
                            ? "var(--accent-emerald)"
                            : "var(--text-muted)",
                      }}
                    />
                    {project.status}
                  </p>
                </a>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
