"use client";

import type { ComponentType } from "react";
import { motion } from "motion/react";
import { Brain, Github, Radio, Shield } from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import { Switch } from "@/components/ui/switch";
import { SKILLS, type SkillId } from "@/lib/skills";
import { ACCENT_VAR, type AccentToken } from "@/lib/dashboard";

/* Y Combinator mark for Hacker News, and a quadcopter for Drones. */
function YMark({ className }: { className?: string }) {
  return (
    <span
      className={className}
      style={{
        display: "grid",
        placeItems: "center",
        width: 28,
        height: 28,
        borderRadius: 6,
        background: "#ff6600",
        color: "#fff",
        fontWeight: 700,
        fontSize: 18,
        lineHeight: 1,
        fontFamily: "var(--font-inter), system-ui, sans-serif",
      }}
    >
      Y
    </span>
  );
}

function DroneMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="5" cy="5" r="2.2" />
      <circle cx="19" cy="5" r="2.2" />
      <circle cx="5" cy="19" r="2.2" />
      <circle cx="19" cy="19" r="2.2" />
      <path d="M6.6 6.6 L10 10 M17.4 6.6 L14 10 M6.6 17.4 L10 14 M17.4 17.4 L14 14" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" />
    </svg>
  );
}

type Meta = {
  Icon: ComponentType<{ className?: string }>;
  accent: AccentToken;
  /** Reference copy overrides the terse registry description. */
  description: string;
  pill: string;
  pillDot?: boolean;
};

const META: Record<SkillId, Meta> = {
  github: {
    Icon: Github,
    accent: "emerald",
    description: "New and fast-growing AI agents, agentic workflows, CVE monitors",
    pill: "LIVE",
    pillDot: true,
  },
  "hacker-news": {
    Icon: YMark,
    accent: "amber",
    description: "Top AI and security stories, trending tech with sentiment",
    pill: "5.39 SCORE",
  },
  "cyber-pulse": {
    Icon: Radio,
    accent: "rose",
    description: "Actively exploited CVEs, LLM prompt injection alerts & zero-days",
    pill: "CRITICAL",
  },
  "ai-llm": {
    Icon: Brain,
    accent: "violet",
    description: "Anthropic, Gemini, Pydantic AI, RAG frameworks & evaluations",
    pill: "v2.4",
  },
  owasp: {
    Icon: Shield,
    accent: "amber",
    description: "Web Top 10 & LLM Top 10 vulnerability tracking & benchmarks",
    pill: "ALERT 0",
  },
  drones: {
    Icon: DroneMark,
    accent: "cyan",
    description: "Autonomous drone development news, edge AI payloads & ROS",
    pill: "ACTIVE",
  },
};

/* OWASP alert badge reads red in the reference. */
const PILL_TONE: Partial<Record<SkillId, AccentToken>> = { owasp: "rose" };

export default function SkillsBentoGrid({
  onOpenSkill,
  cachedOnly,
  onCachedOnlyChange,
  noLlm,
  onNoLlmChange,
}: {
  onOpenSkill: (id: SkillId) => void;
  cachedOnly: boolean;
  onCachedOnlyChange: (v: boolean) => void;
  noLlm: boolean;
  onNoLlmChange: (v: boolean) => void;
}) {
  return (
    <section aria-labelledby="skills-heading" className="flex h-full flex-col">
      <div className="flex items-center justify-between pb-3">
        <h2
          id="skills-heading"
          className="font-mono text-[11px] font-medium tracking-[0.2em] text-[var(--text-secondary)] uppercase"
        >
          Skills &amp; Intelligence
        </h2>
        <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
          6 Channels
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {SKILLS.map((skill, i) => {
          const meta = META[skill.id];
          const accent = ACCENT_VAR[meta.accent];
          const pillColor = ACCENT_VAR[PILL_TONE[skill.id] ?? meta.accent];
          const { Icon } = meta;
          return (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i, duration: 0.3, ease: "easeOut" }}
            >
              <SpotlightCard spotlightColor={accent} theme="dark" className="h-full !rounded-2xl !p-0">
                <button
                  type="button"
                  onClick={() => onOpenSkill(skill.id)}
                  className="flex h-full w-full flex-col items-start gap-2.5 rounded-2xl p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                >
                  <span
                    className="shrink-0"
                    style={{ color: accent, filter: `drop-shadow(0 0 8px ${accent})`, lineHeight: 0 }}
                  >
                    <Icon className="size-7" />
                  </span>
                  <span className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
                    {skill.name}
                  </span>
                  <span className="min-h-[3.2em] text-[11px] leading-snug text-[var(--text-muted)]">
                    {meta.description}
                  </span>
                  <span
                    className="mt-auto inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] uppercase"
                    style={{
                      color: pillColor,
                      borderColor: `color-mix(in oklch, ${pillColor} 45%, transparent)`,
                      backgroundColor: `color-mix(in oklch, ${pillColor} 12%, transparent)`,
                    }}
                  >
                    {meta.pillDot && (
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: pillColor }} />
                    )}
                    {meta.pill}
                  </span>
                </button>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Control switches */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          { label: "Cached Feeds Only", v: cachedOnly, set: onCachedOnlyChange },
          { label: "No LLM Calls", v: noLlm, set: onNoLlmChange },
        ].map((row) => (
          <label
            key={row.label}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 px-3 py-2.5"
          >
            <span className="text-[12px] text-[var(--text-secondary)]">{row.label}</span>
            <Switch checked={row.v} onCheckedChange={row.set} />
          </label>
        ))}
      </div>
    </section>
  );
}
