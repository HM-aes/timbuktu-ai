"use client";

const W = 100;
const H = 32;

/** A smooth sine wave sampled across the width, as an SVG path. */
function wave(phase: number, amp: number, mid: number, line = false) {
  const pts: string[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * W;
    const y = mid - Math.sin((i / steps) * Math.PI * 4 + phase) * amp;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  if (line) return pts.join(" ");
  return `${pts.join(" ")} L${W} ${H} L0 ${H} Z`;
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
        {label}
      </dt>
      <dd className="text-right text-[12px] text-[var(--text-secondary)]">{children}</dd>
    </div>
  );
}

export default function BriefsTelemetryCard() {
  return (
    <section
      aria-labelledby="briefs-heading"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-4"
    >
      <h2
        id="briefs-heading"
        className="pb-4 font-mono text-[11px] font-medium tracking-[0.2em] text-[var(--text-primary)] uppercase"
      >
        Briefs &amp; System Status
      </h2>

      {/* Latest brief */}
      <div className="pb-3">
        <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
          Latest brief
        </p>
        <div className="mt-1 flex items-start justify-between gap-3">
          <p className="text-[12.5px] leading-snug text-[var(--text-primary)]">
            LLM Prompt Injection Mitigation Report
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-[var(--accent-amber)]">
            <span className="size-1.5 rounded-full bg-[var(--accent-amber)]" />
            Critical
          </span>
        </div>
      </div>

      <dl className="space-y-2.5">
        <Row label="Next run">
          <span className="font-mono tabular-nums text-[var(--text-primary)]">05:00 UTC</span>
        </Row>
        <Row label="Schedule">Daily cron (12h cycle)</Row>
        <Row label="Cached feeds">
          <span className="text-[var(--text-primary)]">18 feeds active</span>
        </Row>
        <Row label="Status">
          <span className="text-[var(--accent-emerald)]">Online</span>
          <span className="text-[var(--text-muted)]"> · 15 offline until Phase 2</span>
        </Row>
      </dl>

      {/* Dual-wave telemetry sparkline */}
      <div className="relative mt-4 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/60 px-2 py-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-9 w-full" preserveAspectRatio="none" aria-hidden>
          <path d={wave(0, 7, 18)} fill="var(--accent-amber)" opacity={0.1} />
          <path d={wave(1.6, 6, 16)} fill="var(--accent-emerald)" opacity={0.1} />
          <path d={wave(0, 7, 18, true)} fill="none" stroke="var(--accent-amber)" strokeWidth={1.3} />
          <path d={wave(1.6, 6, 16, true)} fill="none" stroke="var(--accent-emerald)" strokeWidth={1.3} />
        </svg>
        <span className="pointer-events-none absolute right-2 bottom-1.5 font-mono text-[10px] tracking-[0.12em] text-[var(--accent-emerald)]">
          SYNC: 100%
        </span>
      </div>
    </section>
  );
}
