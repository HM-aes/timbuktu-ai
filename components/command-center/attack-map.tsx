"use client";

import { useEffect, useMemo, useState } from "react";
import DottedMap from "dotted-map";

/**
 * AttackMap — a live cyber-attack world map for the command-center stage.
 * Dotted landmass backdrop, labelled major capitals, and "shooting beam"
 * tracers that travel source → target with an impact pulse, in the style of
 * a real-time threat map. Pure SMIL so it is SSR-safe and self-looping;
 * falls back to static arcs under prefers-reduced-motion.
 */

const WIDTH = 800;
const HEIGHT = 400;

type City = { name: string; lat: number; lng: number; label?: boolean };

const CITIES: Record<string, City> = {
  ny: { name: "New York", lat: 40.71, lng: -74.0, label: true },
  sf: { name: "San Francisco", lat: 37.77, lng: -122.42, label: true },
  sao: { name: "São Paulo", lat: -23.55, lng: -46.63, label: true },
  lon: { name: "London", lat: 51.51, lng: -0.13, label: true },
  ams: { name: "Amsterdam", lat: 52.37, lng: 4.9, label: true },
  fra: { name: "Frankfurt", lat: 50.11, lng: 8.68, label: true },
  mos: { name: "Moscow", lat: 55.75, lng: 37.62, label: true },
  dxb: { name: "Dubai", lat: 25.2, lng: 55.27, label: true },
  sin: { name: "Singapore", lat: 1.35, lng: 103.82, label: true },
  tok: { name: "Tokyo", lat: 35.68, lng: 139.69, label: true },
  bej: { name: "Beijing", lat: 39.9, lng: 116.4, label: true },
  syd: { name: "Sydney", lat: -33.87, lng: 151.21, label: true },
};

const DEFEND = "#f5a524"; // amber — defended / outbound traffic
const ATTACK = "#f0503c"; // red — incoming attack
const SCAN = "#22d3ee"; // cyan — recon / scan

type Beam = { from: keyof typeof CITIES; to: keyof typeof CITIES; color: string; dur: number; delay: number };

// Hand-authored so there is no render-time randomness (SSR-safe), but varied
// enough to read as constant, overlapping threat activity.
const BEAMS: Beam[] = [
  { from: "mos", to: "ams", color: ATTACK, dur: 1.6, delay: 0 },
  { from: "bej", to: "sf", color: ATTACK, dur: 2.1, delay: 0.4 },
  { from: "ams", to: "ny", color: DEFEND, dur: 1.4, delay: 0.9 },
  { from: "lon", to: "tok", color: DEFEND, dur: 2.0, delay: 1.3 },
  { from: "dxb", to: "fra", color: ATTACK, dur: 1.7, delay: 1.7 },
  { from: "sin", to: "syd", color: SCAN, dur: 1.5, delay: 2.1 },
  { from: "sao", to: "lon", color: DEFEND, dur: 1.9, delay: 2.5 },
  { from: "mos", to: "ny", color: ATTACK, dur: 2.2, delay: 0.7 },
  { from: "ams", to: "sin", color: DEFEND, dur: 2.0, delay: 3.0 },
  { from: "bej", to: "fra", color: SCAN, dur: 1.8, delay: 1.1 },
  { from: "sf", to: "ams", color: DEFEND, dur: 2.1, delay: 3.4 },
  { from: "dxb", to: "lon", color: ATTACK, dur: 1.6, delay: 2.8 },
];

function project(lat: number, lng: number) {
  return { x: (lng + 180) * (WIDTH / 360), y: (90 - lat) * (HEIGHT / 180) };
}

function arcPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const midX = (a.x + b.x) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const midY = Math.min(a.y, b.y) - Math.min(120, 30 + dist * 0.3);
  return `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
}

export default function AttackMap({ className }: { className?: string }) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const svgMap = useMemo(() => {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    return map.getSVG({
      radius: 0.22,
      color: "#8b93a62e",
      shape: "circle",
      backgroundColor: "transparent",
    });
  }, []);

  const cityEntries = Object.entries(CITIES) as [keyof typeof CITIES, City][];

  return (
    <div className={`relative aspect-[2/1] w-full font-sans ${className ?? ""}`}>
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
        className="pointer-events-none h-full w-full select-none [mask-image:linear-gradient(to_bottom,transparent,white_8%,white_92%,transparent)]"
        alt="world threat map"
        draggable={false}
      />

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="pointer-events-none absolute inset-0 h-full w-full select-none"
      >
        {/* Beams */}
        {BEAMS.map((beam, i) => {
          const a = project(CITIES[beam.from].lat, CITIES[beam.from].lng);
          const b = project(CITIES[beam.to].lat, CITIES[beam.to].lng);
          const d = arcPath(a, b);
          const id = `beam-${i}`;
          return (
            <g key={id}>
              {/* Faint baseline arc */}
              <path d={d} fill="none" stroke={beam.color} strokeOpacity={0.14} strokeWidth={0.7} />
              <path id={id} d={d} fill="none" stroke="none" />

              {reduced ? (
                // Static: just show the lit arc, no travelling tracer
                <path d={d} fill="none" stroke={beam.color} strokeOpacity={0.6} strokeWidth={1} />
              ) : (
                <>
                  {/* Comet: a bright head with a fading tail travelling the arc */}
                  {[0, 0.05, 0.1, 0.16].map((offset, t) => (
                    <circle
                      key={t}
                      r={t === 0 ? 2.1 : 2.1 - t * 0.4}
                      fill={beam.color}
                      opacity={t === 0 ? 1 : 0.55 - t * 0.12}
                    >
                      <animateMotion
                        dur={`${beam.dur}s`}
                        begin={`${beam.delay + offset}s`}
                        repeatCount="indefinite"
                        keyPoints="0;1"
                        keyTimes="0;1"
                        calcMode="linear"
                      >
                        <mpath href={`#${id}`} />
                      </animateMotion>
                      {/* fade the whole tracer out over its flight */}
                      <animate
                        attributeName="opacity"
                        values={`0;${t === 0 ? 1 : 0.5 - t * 0.1};0`}
                        keyTimes="0;0.15;1"
                        dur={`${beam.dur}s`}
                        begin={`${beam.delay + offset}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  ))}

                  {/* Impact pulse at the target, timed to the comet's arrival */}
                  <circle cx={b.x} cy={b.y} r={2} fill={beam.color} opacity={0}>
                    <animate
                      attributeName="r"
                      values="1;1;9"
                      keyTimes="0;0.82;1"
                      dur={`${beam.dur}s`}
                      begin={`${beam.delay}s`}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0;0;0.7;0"
                      keyTimes="0;0.82;0.9;1"
                      dur={`${beam.dur}s`}
                      begin={`${beam.delay}s`}
                      repeatCount="indefinite"
                    />
                  </circle>
                </>
              )}
            </g>
          );
        })}

        {/* City markers + labels */}
        {cityEntries.map(([key, city]) => {
          const p = project(city.lat, city.lng);
          const flip = p.x > WIDTH - 90; // labels near the right edge sit on the left
          return (
            <g key={key}>
              {!reduced && (
                <circle cx={p.x} cy={p.y} r={2} fill="#e6e8ec" opacity={0.25}>
                  <animate attributeName="r" values="2;6;2" dur="3s" begin={`${(p.x % 7) * 0.3}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.3;0;0.3" dur="3s" begin={`${(p.x % 7) * 0.3}s`} repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={p.x} cy={p.y} r={1.6} fill="#eef0f3" opacity={0.85} />
              {city.label && (
                <text
                  x={flip ? p.x - 6 : p.x + 6}
                  y={p.y + 2.5}
                  textAnchor={flip ? "end" : "start"}
                  fill="#aeb3bd"
                  fontSize="8.5"
                  fontFamily="var(--font-mono, ui-monospace), monospace"
                  letterSpacing="0.06em"
                  style={{ textTransform: "uppercase" }}
                >
                  {city.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
