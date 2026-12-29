"use client";

import type { ComponentType } from "react";
import { ArrowUpRight, Github, Pyramid } from "lucide-react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

type Tool = {
  id: string;
  name: string;
  tagline: string;
  meta: string[];
  href: string;
  accent: string;
  Icon: ComponentType<{ className?: string }>;
};

const TOOLS: Tool[] = [
  {
    id: "pydantic",
    name: "Pydantic AI",
    tagline: "Agentic Validation & Type-Safe Workflows",
    meta: ["v2.12.0", "4 Active Agents", "Latency: 14ms"],
    href: "https://ai.pydantic.dev",
    accent: "var(--accent-violet)",
    Icon: Pyramid,
  },
  {
    id: "gh-hack",
    name: "GitHub AI hack tools",
    tagline: "Security Scanners & LLM Exploit Tooling",
    meta: ["Sync: 12m ago", "7 Active Repos", "3 Alerts"],
    href: "https://github.com/HM-aes?tab=repositories",
    accent: "var(--accent-cyan)",
    Icon: Github,
  },
];

function ToolCard({ tool }: { tool: Tool }) {
  const { Icon } = tool;
  return (
    <HoverBorderGradient
      as="a"
      href={tool.href}
      target="_blank"
      rel="noopener noreferrer"
      highlightColor={tool.accent}
      duration={1.6}
      containerClassName="!w-full !rounded-2xl"
      className="flex !w-full flex-col gap-3 !rounded-[inherit] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex w-full items-start gap-3">
        <span
          className="shrink-0"
          style={{ color: tool.accent, filter: `drop-shadow(0 0 8px ${tool.accent})`, lineHeight: 0 }}
        >
          <Icon className="size-8" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
            {tool.name}
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-[var(--text-secondary)]">
            {tool.tagline}
          </p>
        </div>
        <ArrowUpRight className="size-4 shrink-0 text-[var(--text-muted)]" />
      </div>
      <div className="h-px w-full bg-[var(--border-subtle)]" />
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-[var(--text-muted)]">
        {tool.meta.map((m, i) => (
          <span key={m} className="inline-flex items-center gap-2">
            {i > 0 && <span className="text-[var(--border-active)]">|</span>}
            {m}
          </span>
        ))}
      </div>
    </HoverBorderGradient>
  );
}

export default function AgentSidebar() {
  return (
    <section aria-labelledby="tools-heading">
      <h2
        id="tools-heading"
        className="pb-3 font-mono text-[11px] font-medium tracking-[0.2em] text-[var(--text-secondary)] uppercase"
      >
        Security &amp; Agents
      </h2>
      <div className="flex flex-col gap-4">
        {TOOLS.map((tool) => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </div>
    </section>
  );
}
