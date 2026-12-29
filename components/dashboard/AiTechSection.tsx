"use client";

import { motion } from "motion/react";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";
import { ACCENT_VAR, type AccentToken } from "@/lib/dashboard";

type Item = { name: string; detail: string; accent: AccentToken };

const ITEMS: Item[] = [
  { name: "AI Drone Vision", detail: "Onboard perception for autonomous UAVs", accent: "cyan" },
  { name: "Python OpenCV", detail: "Classical computer vision & image pipelines", accent: "emerald" },
  { name: "YOLO", detail: "Real-time object detection", accent: "amber" },
  { name: "CNN", detail: "Convolutional networks for vision", accent: "violet" },
  { name: "Geospatial", detail: "Mapping, coordinates & tiling", accent: "emerald" },
  { name: "MAVLink", detail: "Drone messaging & telemetry protocol", accent: "cyan" },
  { name: "pymavlink", detail: "MAVLink control in Python", accent: "amber" },
  { name: "adversarial-robustness-toolbox", detail: "ML security, attacks & defenses", accent: "rose" },
  { name: "RF-DETR", detail: "Transformer-based detection", accent: "violet" },
];

export default function AiTechSection() {
  const reduced = useReducedMotionSafe();

  return (
    <section
      aria-labelledby="ai-tech-heading"
      className="relative z-10 mx-auto max-w-[1440px] px-4 pb-24 pt-10 sm:px-6 lg:px-8"
    >
      <div className="border-t border-[var(--border-subtle)] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--accent-cyan)] uppercase">
              02 — Fields &amp; tools
            </p>
            <h2
              id="ai-tech-heading"
              className="mt-2 text-[2rem] font-bold tracking-tight text-[var(--text-primary)]"
            >
              AI Tech
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-relaxed text-[var(--text-secondary)]">
            The vision, robotics and ML stacks I build and experiment with —
            from drone perception to adversarial robustness.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item, i) => {
            const accent = ACCENT_VAR[item.accent];
            return (
              <motion.li
                key={item.name}
                initial={reduced ? false : { opacity: 0, y: 16 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: (i % 3) * 0.06, duration: 0.4, ease: "easeOut" }}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/60 p-4 transition-colors hover:border-[var(--border-active)]"
              >
                {/* accent glow on hover */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(120px 80px at 20% 0%, color-mix(in oklch, ${accent} 16%, transparent), transparent 70%)`,
                  }}
                />
                <div className="relative flex items-start gap-3">
                  <span
                    className="mt-1 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[13.5px] font-medium tracking-tight text-[var(--text-primary)] break-words">
                      {item.name}
                    </p>
                    <p className="mt-1 text-[12px] leading-snug text-[var(--text-muted)]">
                      {item.detail}
                    </p>
                  </div>
                  <span className="ml-auto font-mono text-[10px] tabular-nums text-[var(--text-muted)]/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
