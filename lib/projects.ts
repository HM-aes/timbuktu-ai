/**
 * Projects shown in the command center (left column + centre grid) and on the
 * dedicated /projects page. `href` opens the live Intel AI product page.
 */
export type ProjectItem = {
  id: string;
  name: string;
  tagline: string;
  /** One-line promise, reused from the product copy, for the fuller cards. */
  summary: string;
  status: "Available now" | "Coming soon";
  href: string;
  badge?: "Soon";
};

/** Internal index of all projects. */
export const PROJECTS_INDEX_URL = "/projects";

export const PROJECTS: ProjectItem[] = [
  {
    id: "nis2-analyzer",
    name: "NIS2 Analyzer",
    tagline: "Find your NIS2 gaps, with evidence",
    summary: "Know exactly where you stand on NIS2.",
    status: "Available now",
    href: "https://timbuktu-ai.vercel.app/products/nis2-analyzer",
  },
  {
    id: "lex-legal",
    name: "Lex Legal",
    tagline: "File-level access control for law firms",
    summary: "The right people see the right files. Nothing more.",
    status: "Available now",
    href: "https://timbuktu-ai.vercel.app/products/lex-legal",
  },
  {
    id: "docsense",
    name: "DocSense",
    tagline: "Ask your documents, get sourced answers",
    summary: "Ask your documents a question. Get a sourced answer.",
    status: "Available now",
    href: "https://timbuktu-ai.vercel.app/products/docsense",
  },
  {
    id: "tankslim",
    name: "TankSlim",
    tagline: "Is crossing the border for fuel worth it?",
    summary: "A costly routine expense, about to get an obvious answer.",
    status: "Coming soon",
    href: "https://timbuktu-ai.vercel.app/products/tankslim",
    badge: "Soon",
  },
];
