import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { SectionDivider } from "@/components/layout/chapter";
import ProductsStage, { type PortalScene } from "@/components/products/products-stage";
import { PRODUCTS, productHref, type ProductSlug } from "@/lib/products";
import { PRODUCTS_INDEX } from "@/lib/site";

/**
 * One screen per product for the portal. NIS2 is the live interface; the other
 * three are captures of the illustrative previews.
 * TODO: replace lex-legal-, docsense- and tankslim-dashboard.png in
 * /public/previews with real 16:9 screenshots at 1800px wide or more (keep
 * width/height in step). nis2-dashboard.png is only 1007px wide, so the
 * gap-analysis screen stands in for NIS2 until there is a larger capture.
 */
const SHOTS: Record<ProductSlug, PortalScene["shot"]> = {
  "nis2-analyzer": {
    src: "/previews/nis2-gap-analysis.png",
    width: 1436,
    height: 660,
    view: "Gap analysis",
    note: "Live interface",
    alt: "NIS2 Analyzer gap analysis: totals, a treemap by category, severity filters and the table of gaps.",
  },
  "lex-legal": {
    src: "/previews/lex-legal-dashboard.png",
    width: 1568,
    height: 1276,
    view: "Per-file access",
    note: "Illustrative data",
    alt: "Lex Legal document access view: files on a matter, who can open each one, and the audit log of grants and revokes.",
  },
  docsense: {
    src: "/previews/docsense-dashboard.png",
    width: 1568,
    height: 1414,
    view: "Sourced answers",
    note: "Illustrative data",
    alt: "DocSense question view: an answer with the source passages it was drawn from.",
  },
  tankslim: {
    src: "/previews/tankslim-dashboard.png",
    width: 1568,
    height: 984,
    view: "In development",
    note: "Illustrative data",
    alt: "TankSlim interface preview, in development, with illustrative cost figures.",
  },
};

const SCENES: PortalScene[] = PRODUCTS.map((p) => ({
  slug: p.slug,
  name: p.name,
  promise: p.promise,
  status: p.status,
  soon: p.status === "Coming soon",
  href: productHref(p.slug),
  shot: SHOTS[p.slug],
}));

/**
 * Homepage products. The header and the dashboards share one pinned stage,
 * the "cinematic portal" (see ProductsStage and dashboard-animation.md), then
 * one compact entry per product. Depth lives on /products/[slug].
 *
 * The stage sits outside `.frame` so the open frame can fill the viewport;
 * it carries its own inner `.frame` for the header and rails.
 */
export default function ProductTeasers() {
  return (
    <section id="products" className="section section--chapter relative">
      <div className="frame">
        <SectionDivider />
      </div>

      {/* 1 + 2 — Header and the four products, in one pinned stage. */}
      <ProductsStage scenes={SCENES} />

      <div className="frame">
        {/* 3 — Content: one compact entry per product (unchanged). */}
        <ul className="teaser-grid">
          {PRODUCTS.map((p) => {
            const soon = p.status === "Coming soon";
            return (
              <li key={p.slug} className="teaser">
                <Link href={productHref(p.slug)} className="teaser-link group/teaser">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
                    <span className="cell-title whitespace-nowrap text-foreground">{p.name}</span>
                    <span className="pill shrink-0">
                      {soon ? (
                        <Clock3 size={12} aria-hidden className="text-muted-foreground" />
                      ) : (
                        <span className="dot" data-tone="verify" aria-hidden />
                      )}
                      {p.status}
                    </span>
                  </span>
                  <span className="cell-body mt-3 block max-w-[30ch] text-pretty">{p.promise}</span>
                  <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-foreground transition-colors group-hover/teaser:text-signal">
                    {soon ? "Get notified" : `Explore ${p.name}`}
                    <ArrowRight
                      size={16}
                      aria-hidden
                      className="transition-transform duration-300 group-hover/teaser:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="gutter flex flex-col gap-3 border-t border-[var(--line)] py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="label">NIS2 Analyzer shows the live interface · other screens use illustrative data</p>
          <Link href={PRODUCTS_INDEX} className="nav-link inline-flex items-center gap-1.5 text-[15px]">
            See all products
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
