import type { SkillId } from "@/lib/skills";

/**
 * Nia AI dashboard redesign data layer (PRD §4–5).
 * Static/mock content — no backend, no LLM calls. Feeds are cached samples.
 */

export type AccentToken =
  | "amber"
  | "cyan"
  | "violet"
  | "emerald"
  | "rose";

export const ACCENT_VAR: Record<AccentToken, string> = {
  amber: "var(--accent-amber)",
  cyan: "var(--accent-cyan)",
  violet: "var(--accent-violet)",
  emerald: "var(--accent-emerald)",
  rose: "var(--accent-rose)",
};

/* ── Intel radar nodes ─────────────────────────────────────────────── */
export type Region = "AMER" | "EMEA" | "APAC";

export type RadarNode = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  region: Region;
  accent: AccentToken;
  hub?: boolean;
  feeds: SkillId[];
  /** Label anchor + nudge to avoid collisions in the European cluster. */
  anchor?: "start" | "end";
  dx?: number;
  dy?: number;
};

export const RADAR_NODES: RadarNode[] = [
  { id: "sfo", label: "SAN FRANCISCO", lat: 37.77, lng: -122.42, region: "AMER", accent: "emerald", feeds: ["github", "ai-llm"] },
  { id: "nyc", label: "NEW YORK", lat: 40.71, lng: -74.0, region: "AMER", accent: "violet", feeds: ["hacker-news", "ai-llm"], anchor: "end", dx: -10 },
  { id: "wdc", label: "WASHINGTON", lat: 38.9, lng: -77.04, region: "AMER", accent: "rose", feeds: ["cyber-pulse", "owasp"], anchor: "end", dx: -10, dy: 16 },
  { id: "sao", label: "SÃO PAULO", lat: -23.55, lng: -46.63, region: "AMER", accent: "emerald", feeds: ["drones"] },
  { id: "lon", label: "LONDON", lat: 51.5, lng: -0.12, region: "EMEA", accent: "amber", hub: true, feeds: ["github", "cyber-pulse", "ai-llm"], anchor: "end", dx: -12, dy: -4 },
  { id: "fra", label: "FRANKFURT", lat: 50.11, lng: 8.68, region: "EMEA", accent: "cyan", feeds: ["owasp", "cyber-pulse"], anchor: "start", dx: 10, dy: 16 },
  { id: "mos", label: "MOSCOW", lat: 55.75, lng: 37.62, region: "EMEA", accent: "rose", feeds: ["cyber-pulse"], anchor: "start", dx: 10, dy: -6 },
  { id: "dxb", label: "DUBAI", lat: 25.2, lng: 55.27, region: "EMEA", accent: "amber", feeds: ["drones", "cyber-pulse"] },
  { id: "sin", label: "SINGAPORE", lat: 1.35, lng: 103.82, region: "APAC", accent: "cyan", feeds: ["github", "owasp"] },
  { id: "tyo", label: "TOKYO", lat: 35.68, lng: 139.69, region: "APAC", accent: "cyan", feeds: ["ai-llm", "drones"] },
  { id: "syd", label: "SYDNEY", lat: -33.87, lng: 151.21, region: "APAC", accent: "cyan", feeds: ["hacker-news"] },
];

/** Hub-and-spoke arcs (London hub) plus a couple of cross links. */
export const RADAR_ARCS: { from: string; to: string; accent: AccentToken }[] = [
  { from: "lon", to: "nyc", accent: "violet" },
  { from: "lon", to: "sfo", accent: "emerald" },
  { from: "lon", to: "fra", accent: "cyan" },
  { from: "lon", to: "mos", accent: "rose" },
  { from: "lon", to: "dxb", accent: "amber" },
  { from: "lon", to: "sin", accent: "cyan" },
  { from: "lon", to: "tyo", accent: "cyan" },
  { from: "nyc", to: "sao", accent: "emerald" },
  { from: "sin", to: "syd", accent: "cyan" },
];

/* 800×400 viewBox equirectangular projection — matches the dotted-map backdrop
 * (same formula as AttackMap) so nodes land on the continents. */
export const RADAR_VIEWBOX = { w: 800, h: 400 };
export function projectNode(lat: number, lng: number) {
  return {
    x: (lng + 180) * (RADAR_VIEWBOX.w / 360),
    y: (90 - lat) * (RADAR_VIEWBOX.h / 180),
  };
}

/* ── Cached feed samples (opened in the Skill drawer) ──────────────── */
export type FeedItem = { title: string; meta: string; tag?: string };

export const CACHED_FEED: Record<SkillId, FeedItem[]> = {
  github: [
    { title: "pydantic/pydantic-ai", meta: "+1.2k stars this week", tag: "Agents" },
    { title: "BerriAI/litellm", meta: "+640 stars · gateway", tag: "LLM" },
    { title: "danielmiessler/fabric", meta: "+410 stars · prompts", tag: "Tooling" },
    { title: "stanfordnlp/dspy", meta: "+320 stars · programs", tag: "RAG" },
  ],
  "hacker-news": [
    { title: "Show HN: Local-first RAG over your notes", meta: "412 points · 196 comments" },
    { title: "The cost of running agents in production", meta: "287 points · 143 comments" },
    { title: "A field guide to prompt injection", meta: "201 points · 88 comments" },
  ],
  "cyber-pulse": [
    { title: "CVE-2024-3400 — actively exploited", meta: "CISA KEV · CVSS 10.0", tag: "Critical" },
    { title: "Edge VPN auth bypass added to KEV", meta: "Patch available", tag: "KEV" },
    { title: "New loader family hits CI pipelines", meta: "NVD · supply chain" },
  ],
  "ai-llm": [
    { title: "Claude model family — new release notes", meta: "Anthropic · changelog" },
    { title: "Gemini structured output update", meta: "Google · release" },
    { title: "Pydantic AI 0.x — capability loading", meta: "Docs · agents" },
  ],
  owasp: [
    { title: "OWASP LLM Top 10 — 2025 draft", meta: "GitHub · diff", tag: "LLM" },
    { title: "Web Top 10 — A01 expanded", meta: "GitHub · issue" },
  ],
  drones: [
    { title: "Open-source flight controller v4", meta: "GitHub topic · release" },
    { title: "BVLOS regulation roundup", meta: "RSS · policy" },
  ],
};

/** Mono counters shown on skill cards that expose one. */
export const SKILL_COUNTS: Partial<Record<SkillId, number>> = {
  github: 24,
  "hacker-news": 18,
  "cyber-pulse": 7,
};
