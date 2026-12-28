import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Section from "@/components/layout/section";
import { PRINCIPLES } from "@/lib/approach";
import { APPROACH_URL } from "@/lib/site";

/**
 * "Our approach" on a product page: the three principles every product is
 * built on, named against this product, with the full write-up on /approach.
 */
export default function ProductApproach({ productName }: { productName: string }) {
  return (
    <Section className="tone-base">
      <div className="gutter section-block pb-10 pt-0 md:pb-12">
        <h2 className="title max-w-[24ch] text-foreground">Our approach</h2>
        <p className="cell-body mt-6 max-w-[42rem] text-[15px] leading-relaxed sm:text-base">
          {productName} is built the way every Intel AI system is: the boundaries are decided at
          architecture time, not audited in afterward.
        </p>
      </div>
      <ul className="cells cells-3 cells-md">
        {PRINCIPLES.map((p) => (
          <li key={p.title} className="cell">
            <h3 className="cell-title text-foreground">{p.title}</h3>
            <p className="cell-body mt-2">{p.body}</p>
          </li>
        ))}
      </ul>
      <div className="gutter border-t border-[var(--line)] pb-[var(--space-section-y)] pt-6 md:pb-[var(--space-section-y-md)]">
        <Link href={APPROACH_URL} className="nav-link inline-flex items-center gap-1.5 text-[15px]">
          Read the full approach
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </Section>
  );
}
