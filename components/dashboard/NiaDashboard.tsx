"use client";

import { useState } from "react";
import { Github, Globe, Linkedin } from "lucide-react";
import HeaderBar, { type DashboardView } from "@/components/dashboard/HeaderBar";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import BriefsTelemetryCard from "@/components/dashboard/BriefsTelemetryCard";
import SkillsBentoGrid from "@/components/dashboard/SkillsBentoGrid";
import IntelRadarMap from "@/components/dashboard/IntelRadarMap";
import CommandBar from "@/components/dashboard/CommandBar";
import SkillFeedDrawer from "@/components/dashboard/SkillFeedDrawer";
import ProjectsView from "@/components/dashboard/ProjectsView";
import AiTechSection from "@/components/dashboard/AiTechSection";
import type { SkillId } from "@/lib/skills";

const SOCIALS: { label: string; href: string; Icon: typeof Github }[] = [
  { label: "GitHub", href: "https://github.com/HM-aes?tab=repositories", Icon: Github },
  { label: "LinkedIn", href: "#", Icon: Linkedin },
  { label: "Website", href: "#", Icon: Globe },
];

/**
 * Nia AI command center — redesigned shell (PRD §4).
 * 3 / 6 / 3 responsive bento over a max-w-[1440px] canvas, fixed to the
 * viewport on desktop with zero horizontal overflow. The finished section
 * components (HeaderBar, AgentSidebar, BriefsTelemetryCard, SkillsBentoGrid,
 * IntelRadarMap, CommandBar, SkillFeedDrawer, ProjectsView) are composed here.
 */
export default function NiaDashboard() {
  const [view, setView] = useState<DashboardView>("nia");
  const [activeSkill, setActiveSkill] = useState<SkillId | null>(null);
  const [cachedOnly, setCachedOnly] = useState(true);
  const [noLlm, setNoLlm] = useState(true);

  return (
    <div
      className="min-h-svh w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      {/* warm ambient wash */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 48% at 50% 46%, rgba(245,158,11,0.05) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-[1440px] flex-col px-4 sm:px-6 lg:h-svh lg:overflow-hidden lg:px-8">
        <HeaderBar view={view} onViewChange={setView} />

        <div className="grid flex-1 grid-cols-1 items-stretch gap-5 pb-6 lg:min-h-0 lg:grid-cols-12 lg:pb-4">
          {/* LEFT · col-span-3 */}
          <div className="flex flex-col gap-5 lg:col-span-3 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
            <AgentSidebar />
            <BriefsTelemetryCard />
            <div className="mt-auto pt-2">
              <nav aria-label="Social links" className="flex items-center gap-5">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    title={label}
                    {...(href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)]"
                  >
                    <Icon className="size-[18px]" />
                  </a>
                ))}
              </nav>
              <p className="mt-2.5 font-mono text-[10px] tracking-[0.1em] text-[var(--text-muted)]/70">
                Nia AI · All Rights Reserved
              </p>
            </div>
          </div>

          {/* CENTER · col-span-6 */}
          <div className="flex flex-col gap-4 lg:col-span-6 lg:min-h-0">
            <div className="min-h-[340px] flex-1 lg:min-h-0">
              {view === "nia" ? <IntelRadarMap /> : <ProjectsView />}
            </div>
            <CommandBar onOpenSkill={setActiveSkill} onSelectView={setView} />
          </div>

          {/* RIGHT · col-span-3 */}
          <div className="lg:col-span-3 lg:min-h-0 lg:overflow-y-auto lg:pl-1">
            <SkillsBentoGrid
              onOpenSkill={setActiveSkill}
              cachedOnly={cachedOnly}
              onCachedOnlyChange={setCachedOnly}
              noLlm={noLlm}
              onNoLlmChange={setNoLlm}
            />
          </div>
        </div>
      </div>

      {/* Second section — revealed on scroll */}
      <AiTechSection />

      <SkillFeedDrawer
        skillId={activeSkill}
        onOpenChange={(open) => {
          if (!open) setActiveSkill(null);
        }}
      />
    </div>
  );
}
