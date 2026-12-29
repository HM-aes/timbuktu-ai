"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Github, Globe, Linkedin, X } from "lucide-react";
import { SKILLS, type SkillId } from "@/lib/skills";
import { cn } from "@/lib/utils";
import AttackMap from "@/components/command-center/attack-map";
import NavSegments from "@/components/command-center/nav-segments";
import TechText from "@/components/TechText";

/** Left-column builds. Real tools link out; the rest are reserved slots. */
const BUILDS: { name: string; tagline: string; href: string; logo?: string }[] = [
  { name: "Pydantic AI", tagline: "Typed agents & structured output", href: "#", logo: "/logos/pydantic-ai.svg" },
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
 * NIA AI Command Center — exact PRD structure with the atmospheric
 * nocturnal command-center aesthetic from Hassan's reference screenshots.
 *
 * Strict PRD compliance:
 * - Zero invented counts, repos, CVEs, stories, or jobs.
 * - No disabled Customize button, no fake voice/chat box, no demo status toggles.
 * - Centre canvas showcases "My Projects" as a card grid, linking to /projects.
 * - Right-column 2-column Skills quick-access tiles + Briefs status below.
 * - Left-column Projects linking to the live Nia AI product pages.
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
          fontFamily: "var(--font-inter), system-ui, sans-serif",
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

      {/* Top HUD Bar — centre segmented toggle, large live clock (wordmark sits above the map) */}
      <header className="relative z-20 flex shrink-0 items-center justify-end gap-4 px-5 pt-4 pb-3 sm:px-7 sm:pt-5">
        {/* Centre: primary navigation — Nia AI | My Projects (absolutely centred) */}
        <NavSegments className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 sm:inline-flex" />

        {/* Right: date tag (top-left of clock) + large nocturnal digital clock with amber seconds */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[var(--intel-border)] bg-[var(--intel-surface)]/60 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] text-[var(--intel-text)] uppercase">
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
          <ul className="flex flex-col gap-4">
            {BUILDS.map((build) => (
              <li key={build.name}>
                <a
                  href={build.href}
                  {...(build.href.startsWith("http")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--intel-border)] bg-[var(--intel-surface)]/40 px-3.5 py-3 transition-all duration-200 hover:-translate-y-px hover:border-[var(--intel-accent)]/55 hover:bg-[var(--intel-surface)] hover:shadow-[0_10px_26px_-16px_rgba(245,165,36,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  {build.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={build.logo}
                      alt={build.name}
                      className="h-5 w-auto shrink-0 opacity-90 transition-opacity group-hover:opacity-100"
                    />
                  ) : (
                    <span className="min-w-0 flex-1 text-[13.5px] font-medium text-[var(--intel-text)] transition-colors group-hover:text-[var(--intel-accent)]">
                      {build.name}
                    </span>
                  )}
                  <ArrowUpRight
                    className="size-3.5 shrink-0 text-[var(--intel-muted)] opacity-40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--intel-accent)] group-hover:opacity-100 motion-reduce:transition-none"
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

        {/* CENTRE COLUMN: brand wordmark + live threat map + social links */}
        <main className="contents lg:order-2 lg:flex lg:min-h-0 lg:min-w-0 lg:flex-col lg:px-4 lg:pt-3 lg:pb-6">
          {/* Brand wordmark — interactive TechText, centred between the toggle and the map */}
          <div className="order-first flex shrink-0 justify-center pt-1 pb-4 lg:pt-0 lg:pb-5">
            <Link
              href="/"
              aria-label="Nia AI home"
              className="block rounded text-[var(--intel-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--intel-accent)]"
            >
              <div className="h-12 w-52 sm:h-16 sm:w-72">
                <TechText
                  text="Nia AI"
                  accentColor="#f5a524"
                  fontWeight={600}
                  letterSpacing={-0.02}
                  draggable={false}
                  clickKick={false}
                  style={{}}
                />
              </div>
            </Link>
          </div>

          <section
            aria-label={activeSkill ? `${activeSkill.name} results` : "Live threat map"}
            className="pointer-events-none order-1 relative flex min-h-[420px] flex-1 flex-col overflow-hidden rounded-2xl lg:min-h-0 lg:bg-transparent"
          >
            {/* Dark stage surface + dotted world-map backdrop with live arcs */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0"
              style={{ backgroundColor: "#08080a" }}
            />
            {/* shadcn-style dot grid, faded toward the edges */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(237, 238, 241, 0.06) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
                WebkitMaskImage:
                  "radial-gradient(ellipse 85% 82% at 50% 48%, #000 35%, transparent 90%)",
                maskImage:
                  "radial-gradient(ellipse 85% 82% at 50% 48%, #000 35%, transparent 90%)",
              }}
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
                {label === "GitHub" ? (
                  <span className="flex size-[26px] items-center justify-center rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-105">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-[18px]"
                      fill="#181717"
                      aria-hidden
                    >
                      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.509 11.509 0 0 1 3.003-.404c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.014 2.898-.014 3.293 0 .322.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                  </span>
                ) : (
                  <Icon
                    className="size-[22px] shrink-0 text-[var(--intel-muted)] transition-colors duration-200 group-hover:text-[var(--social-color)]"
                    style={{ ["--social-color" as string]: color }}
                    aria-hidden
                  />
                )}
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
