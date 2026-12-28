import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/projects";
import NavSegments from "@/components/command-center/nav-segments";

export const metadata: Metadata = {
  title: "My Projects — Intel AI",
  description:
    "The systems I've built and shipped: NIS2 Analyzer, Lex Legal, DocSense and TankSlim — secure AI in production, hosted or air-gapped.",
};

const INTEL_VARS = {
  "--intel-bg": "#070709",
  "--intel-surface": "#101216",
  "--intel-border": "#23262c",
  "--intel-border-strong": "#353a43",
  "--intel-text": "#edeef1",
  "--intel-muted": "#888e99",
  "--intel-accent": "#f5a524",
} as React.CSSProperties;

export default function ProjectsPage() {
  return (
    <div
      className="relative min-h-svh w-full bg-[var(--intel-bg)] text-[var(--intel-text)]"
      style={INTEL_VARS}
    >
      {/* Ambient lime wash behind the page */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(245, 165, 36, 0.07) 0%, rgba(245, 165, 36, 0.02) 42%, rgba(7, 7, 9, 0) 76%)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-7 sm:px-8 sm:py-10">
        {/* Top bar: back to command center + wordmark */}
        <header className="flex items-center gap-4">
          <NavSegments />
        </header>

        {/* Page title */}
        <div className="mt-12 max-w-2xl sm:mt-16">
          <p className="font-mono text-[11px] tracking-[0.24em] text-[var(--intel-accent)] uppercase">
            Projects
          </p>
          <h1 className="mt-3 text-3xl font-light tracking-[0.02em] text-[var(--intel-text)] sm:text-[2.6rem]">
            My Projects
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[var(--intel-muted)] sm:text-base">
            Secure AI systems I&apos;ve built and shipped — each closing a
            specific security or compliance gap, hosted or fully air-gapped on
            your own infrastructure.
          </p>
        </div>

        {/* Project grid */}
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:mt-12 sm:grid-cols-2">
          {PROJECTS.map((project) => (
            <li key={project.id}>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full min-h-[172px] flex-col border border-[var(--intel-border-strong)] bg-[var(--intel-surface)]/80 p-5 transition-colors duration-200 hover:border-[var(--intel-accent)]/60 hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-medium text-[var(--intel-text)] transition-colors group-hover:text-[var(--intel-accent)]">
                      {project.name}
                    </h2>
                    {project.badge ? (
                      <span className="font-mono text-[9.5px] tracking-[0.12em] text-[var(--intel-accent)] uppercase">
                        {project.badge}
                      </span>
                    ) : null}
                  </div>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-[var(--intel-muted)] opacity-40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--intel-accent)] group-hover:opacity-100 motion-reduce:transition-none"
                    aria-hidden
                  />
                </div>

                <p className="mt-2 text-sm leading-snug text-[var(--intel-muted)]">
                  {project.tagline}
                </p>

                <p className="mt-4 text-[13px] leading-relaxed text-[var(--intel-text)]/80">
                  {project.summary}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-5 font-mono text-[10px] tracking-[0.14em] uppercase">
                  <span
                    className="size-1.5 rounded-full"
                    style={{
                      background:
                        project.status === "Coming soon"
                          ? "var(--intel-muted)"
                          : "var(--intel-accent)",
                    }}
                    aria-hidden
                  />
                  <span className="text-[var(--intel-muted)]">
                    {project.status}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
