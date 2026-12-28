"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Github, Globe, Linkedin, X } from "lucide-react";
import { PROJECTS_INDEX_URL } from "@/lib/projects";
import { SKILLS, type SkillId } from "@/lib/skills";
import { cn } from "@/lib/utils";
import AttackMap from "@/components/command-center/attack-map";
import NavSegments from "@/components/command-center/nav-segments";

/** Left-column builds. Real tools link out; the rest are reserved slots. */
const BUILDS: { name: string; tagline: string; href: string }[] = [
  { name: "Pydantic AI", tagline: "Typed agents & structured output", href: "#" },
  { name: "GitHub AI hack tools", tagline: "Offensive-security tooling", href: "#" },
];
const BUILD_PLACEHOLDERS = 3;

/** Bottom-of-centre social links. Placeholder hrefs until the real ones land. */
const SOCIALS: { label: string; href: string; Icon: typeof Github; color: string }[] = [
  { label: "GitHub", href: "https://github.com/HM-aes?tab=repositories", Icon: Github, color: "#f5f5f5" },
  { label: "LinkedIn", href: "#", Icon: Linkedin, color: "#0a66c2" },
  { label: "Website", href: "#", Icon: Globe, color: "#f5a524" },
];

type ClockParts = {
  hm: string;
  sec: string;
  date: string;
};

function readClock(now: Date): ClockParts {
  const hm = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const sec = now.toLocaleTimeString("en-GB", {
    second: "2-digit",
  }).padStart(2, "0");
  const date = now
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .toUpperCase()
    .replace(",", " ·");
  return { hm, sec, date };
}

/**
 * INTEL AI Command Center — exact PRD structure with the atmospheric
 * nocturnal command-center aesthetic from Hassan's reference screenshots.
 *
 * Strict PRD compliance:
 * - Zero invented counts, repos, CVEs, stories, or jobs.
 * - No disabled Customize button, no fake voice/chat box, no demo status toggles.
 * - Centre canvas showcases "My Projects" as a card grid, linking to /projects.
 * - Right-column 2-column Skills quick-access tiles + Briefs status below.
 * - Left-column Projects linking to the live Intel AI product pages.
 */
export function IntelCommandCenter() {
  const [activeSkillId, setActiveSkillId] = useState<SkillId | null>(null);
  const [clock, setClock] = useState<ClockParts>({
    hm: "--:--",
    sec: "--",
    date: "---",
  });
  const skillButtonRefs = useRef<Partial<Record<SkillId, HTMLButtonElement | null>>>({});

  const activeSkill = activeSkillId
    ? SKILLS.find((skill) => skill.id === activeSkillId) ?? null
    : null;

  useEffect(() => {
    setClock(readClock(new Date()));
    const interval = setInterval(() => {
      setClock(readClock(new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!activeSkillId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        const prevId = activeSkillId;
        setActiveSkillId(null);
        requestAnimationFrame(() => {
          skillButtonRefs.current[prevId]?.focus();
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSkillId]);

  function openSkill(id: SkillId) {
    setActiveSkillId(id);
  }

  function closeResults() {
    const prevId = activeSkillId;
    setActiveSkillId(null);
    if (prevId) {
      requestAnimationFrame(() => {
        skillButtonRefs.current[prevId]?.focus();
      });
    }
  }

  return (
    <div
      className="relative flex min-h-svh w-full flex-col overflow-x-clip bg-[var(--intel-bg)] text-[var(--intel-text)] lg:h-svh lg:overflow-hidden"
      style={
        {
          "--intel-bg": "#070709",
          "--intel-surface": "#101216",
          "--intel-border": "#23262c",
          "--intel-border-strong": "#353a43",
          "--intel-text": "#edeef1",
          "--intel-muted": "#888e99",
          "--intel-accent": "#f5a524",
          "--intel-accent-bright": "#fbbf24",
          "--intel-critical": "#f0503c",
        } as React.CSSProperties
      }
    >
      {/* Subtle warm atmospheric ambient wash behind the entire HUD */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 48% at 50% 50%, rgba(245, 165, 36, 0.06) 0%, rgba(245, 165, 36, 0.02) 45%, rgba(7, 7, 9, 0) 78%)",
        }}
      />

      {/* Top HUD Bar — INTEL AI wordmark (once), centre segmented toggle, large live clock */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-4 px-5 pt-4 pb-3 sm:px-7 sm:pt-5">
        {/* Left: Wordmark (shown once per PRD) */}
        <div className="min-w-0">
          <h1 className="text-lg font-medium tracking-[0.22em] sm:text-[1.25rem]">
            <Link
              href="/"
              aria-label="Intel AI home"
              className="rounded text-[var(--intel-text)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)]"
            >
              INTEL AI
            </Link>
          </h1>
          <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-[var(--intel-muted)] uppercase">
            Data unavailable
          </p>
        </div>

        {/* Centre: primary navigation — Intel AI | My Projects */}
        <NavSegments className="hidden sm:inline-flex" />

        {/* Right: date tag (top-left of clock) + large nocturnal digital clock with amber seconds */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--intel-accent)]/30 bg-[var(--intel-accent)]/[0.08] px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-[var(--intel-accent-bright)] uppercase shadow-[0_0_18px_-6px_rgba(245,165,36,0.4)]">
            <span className="size-1 rounded-full bg-[var(--intel-accent)]" aria-hidden />
            {clock.date}
          </span>
          <time
            aria-label="Current local time"
            className="inline-flex items-baseline font-mono tabular-nums leading-none"
          >
            <span className="text-xl font-light tracking-[0.06em] text-[var(--intel-text)] sm:text-[1.65rem]">
              {clock.hm}
            </span>
            <span className="ml-0.5 text-xs font-normal tracking-[0.06em] text-[var(--intel-accent)] sm:text-sm">
              :{clock.sec}
            </span>
          </time>
        </div>
      </header>

      {/* Main 3-column floating layout — the centre is a grid stage; its layer is pointer-transparent so cards stay clickable */}
      <div className="pointer-events-none relative z-10 flex flex-1 flex-col lg:grid lg:min-h-0 lg:grid-cols-[230px_minmax(0,1fr)_290px] xl:grid-cols-[260px_minmax(0,1fr)_330px]">
        {/* LEFT COLUMN: Builds — tools, experiments, and reserved slots */}
        <aside
          aria-label="Builds"
          className="pointer-events-auto order-4 flex flex-col px-5 py-5 lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:px-7 lg:py-6"
        >
          <ul className="flex flex-col gap-2">
            {BUILDS.map((build) => (
              <li key={build.name}>
                <a
                  href={build.href}
                  {...(build.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex min-h-[52px] items-start justify-between gap-3 rounded-xl border border-[var(--intel-border)] bg-[var(--intel-surface)]/40 px-3.5 py-3 transition-all duration-200 hover:-translate-y-px hover:border-[var(--intel-accent)]/55 hover:bg-[var(--intel-surface)] hover:shadow-[0_10px_26px_-16px_rgba(245,165,36,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span className="min-w-0 flex-1">
                    <span className="text-[13.5px] font-medium text-[var(--intel-text)] transition-colors group-hover:text-[var(--intel-accent)]">
                      {build.name}
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-[var(--intel-muted)]">
                      {build.tagline}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="mt-0.5 size-3.5 shrink-0 text-[var(--intel-muted)] opacity-40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--intel-accent)] group-hover:opacity-100 motion-reduce:transition-none"
                    aria-hidden
                  />
                </a>
              </li>
            ))}
            {Array.from({ length: BUILD_PLACEHOLDERS }).map((_, i) => (
              <li key={`reserved-${i}`}>
                <div className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--intel-border)] px-3.5 py-3">
                  <span className="text-[13.5px] font-medium text-[var(--intel-muted)]/45">
                    Coming soon
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.14em] text-[var(--intel-muted)]/40 uppercase">
                    Reserved
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {/* Subtle status telemetry note — no fake numbers */}
          <div className="mt-auto hidden pt-8 lg:block">
            <div className="border-t border-[var(--intel-border)] pt-4">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--intel-muted)] uppercase">
                Status
              </p>
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-[var(--intel-muted)]">
                Feeds offline until Phase 2 server fetchers are connected.
              </p>
            </div>
          </div>
        </aside>

        {/* CENTRE COLUMN: Floating telemetry line + Projects / Brief / Floating Skill Card + 3 Counters */}
        <main className="contents lg:order-2 lg:flex lg:min-h-0 lg:min-w-0 lg:flex-col lg:justify-between lg:px-4 lg:pt-2 lg:pb-6">
          <section
            aria-label={activeSkill ? `${activeSkill.name} results` : "Live threat map"}
            className="pointer-events-none order-1 relative flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl lg:min-h-0 lg:bg-transparent"
          >
            {/* Dark stage surface + dotted world-map backdrop with live arcs */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0"
              style={{ backgroundColor: "#0b0c0e" }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
              style={{
                WebkitMaskImage:
                  "radial-gradient(ellipse 80% 78% at 50% 46%, #000 28%, transparent 86%)",
                maskImage:
                  "radial-gradient(ellipse 80% 78% at 50% 46%, #000 28%, transparent 86%)",
              }}
            >
              <AttackMap />
            </div>

            {/* Faint ambient telemetry line at top of centre */}
            <div className="pointer-events-none relative z-10 mt-2 hidden items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-[var(--intel-muted)] uppercase lg:flex">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[var(--intel-accent)]" aria-hidden />
                Global Threat Map
              </span>
              <span className="text-[var(--intel-border-strong)]">·</span>
              <span>Feeds Offline</span>
              <span className="text-[var(--intel-border-strong)]">·</span>
              <span>Next Run 05:00 UTC</span>
            </div>

            {/* Today's Brief readout floating cleanly over the threat map */}
            {!activeSkill ? (
              <div className="pointer-events-auto relative z-10 m-auto max-w-md px-6 py-8 text-center">
                <p className="font-mono text-[10.5px] tracking-[0.22em] text-[var(--intel-accent)] uppercase">
                  Today&apos;s brief
                </p>
                <h2 className="mt-2.5 text-2xl font-light tracking-[0.04em] text-[var(--intel-text)] sm:text-[2.1rem]">
                  No brief yet
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--intel-muted)] sm:text-[13px]">
                  Waiting for the daily 05:00 UTC run to write{" "}
                  <span className="font-mono text-[11px] text-[var(--intel-text)]">
                    daily-report.json
                  </span>
                  . Open any skill on the right, or head to{" "}
                  <Link
                    href={PROJECTS_INDEX_URL}
                    className="font-medium text-[var(--intel-accent)] underline-offset-4 hover:underline"
                  >
                    My Projects
                  </Link>
                  .
                </p>
              </div>
            ) : null}

            {/* Floating Skill Results Card — mirrors the crisp bordered floating card in Screenshot #2 */}
            {activeSkill ? (
              <div
                role="region"
                aria-label={`${activeSkill.name} results`}
                className="pointer-events-auto fixed inset-0 z-50 flex flex-col bg-[var(--intel-bg)] lg:absolute lg:inset-auto lg:top-16 lg:right-6 lg:left-6 lg:z-30 lg:mx-auto lg:max-h-[calc(100%-6rem)] lg:max-w-xl lg:overflow-hidden lg:rounded-2xl lg:border lg:border-[var(--intel-accent)]/70 lg:bg-[var(--intel-surface)]/95 lg:shadow-[0_0_40px_rgba(245,165,36,0.12)]"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[var(--intel-border)] px-5 py-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-[var(--intel-accent)]"
                      />
                      <h2 className="font-mono text-xs font-medium tracking-[0.14em] text-[var(--intel-text)] uppercase">
                        {activeSkill.name}
                      </h2>
                    </div>
                    <p className="mt-1 truncate font-mono text-[10.5px] text-[var(--intel-muted)]">
                      {activeSkill.sourceLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeResults}
                    aria-label={`Close ${activeSkill.name} results`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 px-2 font-mono text-[11px] text-[var(--intel-muted)] transition-colors hover:text-[var(--intel-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)]"
                  >
                    <span>Close</span>
                    <X className="size-4" aria-hidden />
                  </button>
                </div>

                <div className="flex flex-1 flex-col items-start justify-center px-6 py-8">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--intel-accent)] uppercase">
                    Unavailable right now
                  </p>
                  <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[var(--intel-muted)] sm:text-[13px]">
                    Cached server fetchers for{" "}
                    <span className="text-[var(--intel-text)]">
                      {activeSkill.name}
                    </span>{" "}
                    are scheduled for Phase 2. No invented repos, CVEs, or
                    stories are displayed.
                  </p>
                  <p className="mt-4 font-mono text-[10.5px] text-[var(--intel-muted)]/80">
                    Esc to close · skills remain active on the right
                  </p>
                </div>
              </div>
            ) : null}
          </section>

          {/* Social links along the bottom of centre */}
          <nav
            aria-label="Social links"
            className="pointer-events-auto order-3 mt-4 mb-3 flex shrink-0 items-center justify-center gap-9 lg:mt-5 lg:mb-2"
          >
            {SOCIALS.map(({ label, href, Icon, color }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                {...(href.startsWith("http")
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                title={label}
                className="group inline-flex items-center justify-center rounded-md p-1 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Icon
                  className="size-[22px] shrink-0 text-[var(--intel-muted)] transition-colors duration-200 group-hover:text-[var(--social-color)]"
                  style={{ ["--social-color" as string]: color }}
                  aria-hidden
                />
              </a>
            ))}
          </nav>
        </main>

        {/* RIGHT COLUMN: 2-column SKILLS QUICK ACCESS grid + BRIEFS (matches Screenshot #2!) */}
        <aside className="pointer-events-auto contents lg:pointer-events-auto lg:order-3 lg:flex lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:px-7 lg:py-6">
          <section
            aria-labelledby="skills-heading"
            className="pointer-events-auto order-2 px-5 pt-5 pb-3 lg:order-none lg:px-0 lg:pt-0 lg:pb-0"
          >
            <div className="flex items-baseline justify-between gap-2 pb-3">
              <h2
                id="skills-heading"
                className="font-mono text-[10px] font-medium tracking-[0.18em] text-[var(--intel-muted)] uppercase"
              >
                Skills
              </h2>
              <span className="font-mono text-[10px] tracking-[0.12em] text-[var(--intel-muted)]/60 uppercase">
                Quick Access
              </span>
            </div>

            {/* 2-column tactile command tiles matching reference screenshot */}
            <ul className="grid grid-cols-2 gap-2">
              {SKILLS.map((skill) => {
                const active = activeSkillId === skill.id;
                return (
                  <li key={skill.id} className="min-w-0">
                    <button
                      ref={(el) => {
                        skillButtonRefs.current[skill.id] = el;
                      }}
                      type="button"
                      aria-pressed={active}
                      title={skill.description}
                      onClick={() => openSkill(skill.id)}
                      className={cn(
                        "group flex min-h-[72px] w-full flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none",
                        active
                          ? "border-[var(--intel-accent)] bg-[var(--intel-accent)]/[0.08]"
                          : "border-[var(--intel-border-strong)] bg-[var(--intel-surface)]/80 hover:border-[var(--intel-muted)]/60 hover:bg-white/[0.04]",
                      )}
                    >
                      <span className="flex w-full items-start justify-between gap-1.5">
                        <span
                          className={cn(
                            "text-[12.5px] font-medium leading-tight",
                            active
                              ? "text-[var(--intel-accent)]"
                              : "text-[var(--intel-text)]",
                          )}
                        >
                          {skill.name}
                        </span>
                        <ChevronRight
                          className={cn(
                            "mt-0.5 size-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none",
                            active
                              ? "text-[var(--intel-accent)]"
                              : "text-[var(--intel-muted)] group-hover:text-[var(--intel-text)]",
                          )}
                          aria-hidden
                        />
                      </span>
                      <span className="mt-1.5 line-clamp-2 text-[10.5px] leading-snug text-[var(--intel-muted)]">
                        {skill.description}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="mt-3 flex items-center justify-between font-mono text-[10px] text-[var(--intel-muted)]/75">
              <span>Cached feeds only</span>
              <span>No LLM calls</span>
            </p>
          </section>

          {/* BRIEFS section directly below Skills (§4.4) */}
          <section
            aria-labelledby="briefs-heading"
            className="pointer-events-auto order-5 mt-2 px-5 pt-4 pb-6 lg:order-none lg:mt-6 lg:px-0 lg:pt-5 lg:pb-0"
          >
            <div className="border-t border-[var(--intel-border)] pt-4">
              <h2
                id="briefs-heading"
                className="font-mono text-[10px] font-medium tracking-[0.18em] text-[var(--intel-muted)] uppercase"
              >
                Briefs
              </h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--intel-muted)]">Latest brief</dt>
                  <dd className="font-mono text-[11px] text-[var(--intel-text)]">
                    None yet
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--intel-muted)]">Next run</dt>
                  <dd className="font-mono text-[11px] tabular-nums text-[var(--intel-accent)]">
                    05:00 UTC
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--intel-muted)]">Schedule</dt>
                  <dd className="font-mono text-[11px] text-[var(--intel-muted)]">
                    Daily cron
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
