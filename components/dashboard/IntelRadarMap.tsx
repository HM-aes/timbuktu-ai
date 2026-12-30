"use client";

import { useMemo, useState } from "react";
import DottedMap from "dotted-map";
import { useReducedMotionSafe } from "@/lib/use-reduced-motion";
import {
  ACCENT_VAR,
  RADAR_ARCS,
  RADAR_NODES,
  RADAR_VIEWBOX,
  projectNode,
  type RadarNode,
} from "@/lib/dashboard";
import { SKILLS } from "@/lib/skills";

const { w: VW, h: VH } = RADAR_VIEWBOX;
const NODE_BY_ID = new Map(RADAR_NODES.map((n) => [n.id, n]));

function skillName(id: string) {
  return SKILLS.find((s) => s.id === id)?.name ?? id;
}

/** Quadratic arc that bows upward between two projected points. */
function arcPath(from: RadarNode, to: RadarNode) {
  const a = projectNode(from.lat, from.lng);
  const b = projectNode(to.lat, to.lng);
  const midX = (a.x + b.x) / 2;
  const midY = Math.min(a.y, b.y) - Math.hypot(b.x - a.x, b.y - a.y) * 0.18 - 14;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

export default function IntelRadarMap() {
  const reduced = useReducedMotionSafe();
  const [selected, setSelected] = useState<string | null>(null);

  const activeNode = selected ? NODE_BY_ID.get(selected) ?? null : null;

  // Real dotted world landmass (same library/projection as AttackMap so the
  // node coordinates sit on the continents).
  const dottedMap = useMemo(() => {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    return map.getSVG({
      radius: 0.22,
      color: "#8b93a62e",
      shape: "circle",
      backgroundColor: "transparent",
    });
  }, []);

  return (
    <section
      aria-label="Global intel radar"
      className="relative flex h-full min-h-0 flex-col"
    >
      {/* Centre wordmark */}
      <div className="flex shrink-0 items-center justify-center pb-1 text-center">
        <p className="text-[1.5rem] font-bold tracking-tight text-[var(--text-primary)]">
          Nia AI
        </p>
      </div>

      {/* Map stage — centre an aspect-matched box so the dotted-map image and
          the node SVG (both 2:1) line up exactly with no distortion. */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {/* Cyan radar wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 45% 50% at 50% 50%, rgba(56,189,248,0.08) 0%, transparent 70%)",
          }}
        />

        <div className="relative aspect-[2/1] w-full">
          {/* Dotted world landmass */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(dottedMap)}`}
            alt="World map"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full select-none [mask-image:linear-gradient(to_bottom,transparent,white_8%,white_92%,transparent)]"
          />

          <svg
            viewBox={`0 0 ${VW} ${VH}`}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 h-full w-full"
            role="group"
            aria-label="Intel node map"
          >
          {/* Live attack beams — a bright comet head with a fading tail
              travels source → target, then an impact pulse fires. Pure SMIL
              so it is SSR-safe and self-looping; static arcs under reduced
              motion. */}
          {RADAR_ARCS.map((arc, i) => {
            const from = NODE_BY_ID.get(arc.from);
            const to = NODE_BY_ID.get(arc.to);
            if (!from || !to) return null;
            const d = arcPath(from, to);
            const b = projectNode(to.lat, to.lng);
            const color = ACCENT_VAR[arc.accent];
            const id = `beam-${i}`;
            const dur = 1.5 + (i % 5) * 0.22;
            const delay = (i * 0.43) % 3.4;
            return (
              <g key={`${arc.from}-${arc.to}-${i}`}>
                {/* faint baseline arc */}
                <path d={d} fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={0.8} />
                <path id={id} d={d} fill="none" stroke="none" />

                {reduced ? (
                  <path d={d} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={1.1} />
                ) : (
                  <>
                    {[0, 0.05, 0.1, 0.16].map((offset, t) => (
                      <circle
                        key={t}
                        r={t === 0 ? 2.2 : 2.2 - t * 0.4}
                        fill={color}
                        opacity={0}
                        style={t === 0 ? { filter: `drop-shadow(0 0 4px ${color})` } : undefined}
                      >
                        <animateMotion
                          dur={`${dur}s`}
                          begin={`${delay + offset}s`}
                          repeatCount="indefinite"
                          keyPoints="0;1"
                          keyTimes="0;1"
                          calcMode="linear"
                        >
                          <mpath href={`#${id}`} />
                        </animateMotion>
                        <animate
                          attributeName="opacity"
                          values={`0;${t === 0 ? 1 : 0.55 - t * 0.12};0`}
                          keyTimes="0;0.15;1"
                          dur={`${dur}s`}
                          begin={`${delay + offset}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}

                    {/* impact pulse at the target */}
                    <circle cx={b.x} cy={b.y} r={2} fill={color} opacity={0}>
                      <animate
                        attributeName="r"
                        values="1;1;9"
                        keyTimes="0;0.82;1"
                        dur={`${dur}s`}
                        begin={`${delay}s`}
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0;0;0.7;0"
                        keyTimes="0;0.82;0.9;1"
                        dur={`${dur}s`}
                        begin={`${delay}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  </>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {RADAR_NODES.map((node) => {
            const { x, y } = projectNode(node.lat, node.lng);
            const color = ACCENT_VAR[node.accent];
            const isActive = selected === node.id;
            const anchor = node.anchor ?? "middle";
            const dx = node.dx ?? 0;
            const dy = (node.dy ?? 0) || (node.hub ? -14 : -11);
            return (
              <g
                key={node.id}
                transform={`translate(${x} ${y})`}
                className="cursor-pointer outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${node.label}, ${node.region}`}
                aria-pressed={isActive}
                onMouseEnter={() => setSelected(node.id)}
                onFocus={() => setSelected(node.id)}
                onClick={() => setSelected((p) => (p === node.id ? null : node.id))}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected((p) => (p === node.id ? null : node.id));
                  }
                }}
              >
                {/* generous invisible hit target */}
                <circle r={14} fill="transparent" />
                {node.hub && !reduced && (
                  <circle r={5} fill="none" stroke={color} strokeWidth={1.1} opacity={0.7}>
                    <animate attributeName="r" values="5;16;5" dur="2.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0;0.7" dur="2.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  r={isActive ? 5 : node.hub ? 4 : 3}
                  fill={color}
                  style={{ filter: `drop-shadow(0 0 ${isActive ? 7 : 4}px ${color})` }}
                />
                <circle r={isActive ? 9 : 7} fill="none" stroke={color} strokeOpacity={isActive ? 0.6 : 0.25} strokeWidth={1} />
                <text
                  x={dx}
                  y={dy}
                  textAnchor={anchor}
                  className="font-mono"
                  style={{
                    fontSize: "9px",
                    letterSpacing: "0.12em",
                    fill: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {node.label}
                </text>
                <text
                  x={dx}
                  y={dy + 8}
                  textAnchor={anchor}
                  className="font-mono"
                  style={{
                    fontSize: "6.5px",
                    letterSpacing: "0.04em",
                    fill: "var(--text-muted)",
                  }}
                >
                  {node.lng.toFixed(2)}, {node.lat.toFixed(2)}
                </text>
              </g>
            );
          })}
          </svg>
        </div>
      </div>

      {/* Telemetry pill (PRD §5.3) — floats only while a node is engaged */}
      <div className="flex h-7 shrink-0 items-center justify-center">
        {activeNode && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-3 py-1 font-mono text-[10.5px] backdrop-blur">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
              <span
                className="size-1.5 rounded-full"
                style={{
                  backgroundColor: ACCENT_VAR[activeNode.accent],
                  boxShadow: `0 0 8px ${ACCENT_VAR[activeNode.accent]}`,
                }}
              />
              {activeNode.label}
            </span>
            <span className="text-[var(--text-muted)]">{activeNode.region}</span>
            <span className="tabular-nums text-[var(--text-muted)]">
              {activeNode.lat.toFixed(2)}°, {activeNode.lng.toFixed(2)}°
            </span>
            <span className="text-[var(--text-secondary)]">
              {activeNode.feeds.map(skillName).join(" · ")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
