"use client";

import { useMemo, useRef, useState } from "react";
import DottedMap from "dotted-map";
import { gsap, useGSAP } from "@/lib/gsap";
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
  const scopeRef = useRef<SVGSVGElement>(null);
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

  useGSAP(
    () => {
      if (reduced) return;
      // Traveling pulse along each arc (strokeDashoffset only — PRD §3 GSAP lane).
      const pulses = gsap.utils.toArray<SVGPathElement>("[data-arc-pulse]");
      pulses.forEach((path, i) => {
        const len = path.getTotalLength();
        path.style.strokeDasharray = `10 ${len}`;
        gsap.fromTo(
          path,
          { strokeDashoffset: len },
          {
            strokeDashoffset: -len * 0.04,
            duration: 2.6,
            ease: "power1.inOut",
            repeat: -1,
            delay: i * 0.3,
            repeatDelay: 0.6,
          },
        );
      });
      // Hub radar ring breathes.
      gsap.to("[data-hub-ring]", {
        scale: 2.4,
        opacity: 0,
        transformOrigin: "center",
        duration: 2.4,
        ease: "power1.out",
        repeat: -1,
      });
    },
    { scope: scopeRef, dependencies: [reduced] },
  );

  return (
    <section
      aria-label="Global intel radar"
      className="relative flex h-full min-h-0 flex-col"
    >
      {/* Centre wordmark */}
      <div className="flex shrink-0 items-center justify-center pt-1 pb-2 text-center">
        <p className="text-[1.75rem] font-bold tracking-tight text-[var(--text-primary)]">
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
            ref={scopeRef}
            viewBox={`0 0 ${VW} ${VH}`}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 h-full w-full"
            role="group"
            aria-label="Intel node map"
          >
          {/* Arcs */}
          {RADAR_ARCS.map((arc, i) => {
            const from = NODE_BY_ID.get(arc.from);
            const to = NODE_BY_ID.get(arc.to);
            if (!from || !to) return null;
            const d = arcPath(from, to);
            const color = ACCENT_VAR[arc.accent];
            return (
              <g key={`${arc.from}-${arc.to}-${i}`}>
                <path d={d} fill="none" stroke={color} strokeOpacity={0.16} strokeWidth={1} />
                <path
                  data-arc-pulse
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={1.6}
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 3px ${color})` }}
                />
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
                {node.hub && (
                  <circle data-hub-ring r={6} fill="none" stroke={color} strokeWidth={1.2} />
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
