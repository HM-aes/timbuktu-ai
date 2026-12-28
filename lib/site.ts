// ─────────────────────────────────────────────────────────────────────────────
// Intel AI — site-wide config
// ─────────────────────────────────────────────────────────────────────────────

/** Brand name displayed across the site. */
export const SITE_NAME = "Intel AI";

/**
 * Booking URL for every "Book a call" button. Set NEXT_PUBLIC_BOOKING_URL to a
 * Cal.com / Calendly link at build time; until then every button lands on the
 * contact page, where the email is, instead of on a dead anchor.
 */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL || "/contact#book";

/** The engineer behind Intel AI. */
export const FOUNDER = {
  name: "Hassan Mohamed",
  role: "AI Security Engineer · RAG, Guardrails & OSINT",
  location: "Porto · Remote (EU)",
  /** Optional profile links; an empty string hides the link cleanly. */
  linkedin: process.env.NEXT_PUBLIC_FOUNDER_LINKEDIN || "",
  github: process.env.NEXT_PUBLIC_FOUNDER_GITHUB || "",
} as const;

/** Public contact email (used for copy-email actions + footer). */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@timbuktu-ai.nl";

/** KVK registration number (used only on legacy compliance pages). */
export const KVK_NUMBER = "00000000";

/** Primary domain display label. */
export const SITE_DOMAIN = "intel-ai";

export const HOME_URL = "/";
export const PRODUCTS_INDEX = "/products";
export const APPROACH_URL = "/approach";
export const ABOUT_URL = "/#founder";
export const CONTACT_URL = "/contact";
export const WRITING_URL = "/writing";
export const NIS2_GAP_CHECK_URL = "/contact?topic=nis2";

/** Dedicated product pages. */
export const PRODUCT_ROUTES = {
  "nis2-analyzer": "/products/nis2-analyzer",
  "lex-legal": "/products/lex-legal",
  docsense: "/products/docsense",
  tankslim: "/products/tankslim",
} as const;

export const NIS2_APP_URL = PRODUCT_ROUTES["nis2-analyzer"];
export const LEX_DEMO_URL = PRODUCT_ROUTES["lex-legal"];
export const DOCSENSE_URL = PRODUCT_ROUTES.docsense;
export const NOTIFY_URL = PRODUCT_ROUTES.tankslim;

export const mailto = (subject: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;

/** Primary header navigation (logo links home; Products is a separate dropdown). */
export const MAIN_NAV = [
  { label: "How it works", href: APPROACH_URL },
  { label: "About", href: ABOUT_URL },
  { label: "Contact", href: CONTACT_URL },
] as const;

/** Hero trust line — linked when a product page exists. */
export const HERO_TRUST = [
  { label: "NIS2 Analyzer", href: PRODUCT_ROUTES["nis2-analyzer"] },
  { label: "DocSense", href: PRODUCT_ROUTES.docsense },
  { label: "Lex Legal", href: PRODUCT_ROUTES["lex-legal"] },
  { label: "Professor Shield", href: null },
] as const;

/** Footer column — site sections. */
export const FOOTER_NAV = [
  { label: "Home", href: HOME_URL },
  { label: "Products", href: PRODUCTS_INDEX },
  { label: "Approach", href: APPROACH_URL },
  { label: "Writing", href: WRITING_URL },
  { label: "Contact", href: CONTACT_URL },
] as const;
