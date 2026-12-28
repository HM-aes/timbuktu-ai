import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Section from "@/components/layout/section";
import ScrollReveal from "@/components/scroll-reveal";
import { APPROACH_URL } from "@/lib/site";

/**
 * The homepage's short take on why the work is done this way. The full
 * philosophy — principles, OWASP review, stack, process — lives on /approach.
 */
export default function PhilosophyTeaser() {
  return (
    <Section id="philosophy">
      <div className="bg-dots">
        <div className="gutter section-block mx-auto flex max-w-[52rem] flex-col items-center text-center">
          <ScrollReveal
            as="p"
            text="Making AI capable is the easy half. Making it something you can put in front of an auditor is the half you design in from the start."
            className="statement text-foreground"
          />
          <p className="lede mt-6 max-w-[34rem] text-pretty">
            The boundaries are drawn before the first line of code, while they still shape how data moves.
          </p>
          <Link href={APPROACH_URL} className="nav-link mt-7 inline-flex items-center gap-1.5 text-[15px]">
            Read our approach
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </Section>
  );
}
