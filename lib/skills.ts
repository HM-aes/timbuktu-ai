/**
 * Right-column Skills registry per PRD §3.1.
 * A skill is a one-click action that opens cached results for one public source.
 * Clicking a skill never triggers an LLM call.
 */
export type SkillId =
  | "github"
  | "hacker-news"
  | "cyber-pulse"
  | "ai-llm"
  | "owasp"
  | "drones";

export type SkillDefinition = {
  id: SkillId;
  name: string;
  description: string;
  sourceLabel: string;
  hasCounter: boolean;
  optional?: boolean;
};

export const SKILLS: SkillDefinition[] = [
  {
    id: "github",
    name: "GitHub",
    description: "New and fast-growing AI, agent, RAG and security repos",
    sourceLabel: "GitHub Search API",
    hasCounter: true,
  },
  {
    id: "hacker-news",
    name: "Hacker News",
    description: "Top AI and security stories, with points and comments",
    sourceLabel: "HN Algolia API",
    hasCounter: true,
  },
  {
    id: "cyber-pulse",
    name: "Cyber pulse",
    description: "Actively exploited CVEs and cyber news",
    sourceLabel: "CISA KEV, NVD & security RSS",
    hasCounter: true,
  },
  {
    id: "ai-llm",
    name: "AI & LLM",
    description: "Anthropic, Gemini, Pydantic AI and RAG releases",
    sourceLabel: "Official blogs, RSS & releases",
    hasCounter: false,
  },
  {
    id: "owasp",
    name: "OWASP",
    description: "Web Top 10 and LLM Top 10 changes",
    sourceLabel: "OWASP GitHub repositories",
    hasCounter: false,
  },
  {
    id: "drones",
    name: "Drones",
    description: "Drone development news",
    sourceLabel: "RSS & GitHub topics",
    hasCounter: false,
    optional: true,
  },
];

export const COUNTER_SKILLS = SKILLS.filter((skill) => skill.hasCounter);
