"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useScrollScene } from "@/lib/use-scroll-scene";

/**
 * Scroll-driven cinematic stage. The section pins while the dark card expands
 * out of a rounded inset to fill the viewport, holds, then eases back to a
 * rounded inset as the scroll releases. All timing lives in CINEMATIC_CONFIG.
 * Product content is passed through `children` and may attach its own tweens
 * at the "content" label (0.4), finishing before the settle at 0.8.
 *
 * Built on the same `useScrollScene` pinning the rest of the site uses, so it
 * shares one Lenis-driven ScrollTrigger and reverts cleanly on unmount.
 * Reduced motion shows the card at its settled inset with no pin.
 */
const CINEMATIC_CONFIG = {
  scroll: {
    start: "top top",
    end: "+=200%",
    scrub: 1,
  },
  // Timeline durations that sum to 1.
  phases: {
    expand: 0.4,
    hold: 0.4,
    settle: 0.2,
  },
  clipPath: {
    desktop: "inset(18% 12% round 48px)",
    mobile: "inset(8% 5% round 48px)",
    full: "inset(0% 0% round 0px)",
    rest: "inset(6% 4% round 32px)",
  },
  ease: {
    expand: "none",
    settle: "power2.out",
  },
  label: {
    content: "content",
    at: 0.4,
  },
  media: {
    desktop: "(min-width: 768px)",
    reduceMotion: "(prefers-reduced-motion: reduce)",
  },
} as const;

export type CinematicCardProps = {
  children?: ReactNode;
  /** Unique per instance when more than one card is on the page. */
  scrollTriggerId?: string;
  /**
   * Driven by a parent stage (see ProductsStage): no pin and no scene of its
   * own. The face is rendered at full frame and fills its parent, which owns
   * the clip-path / scale choreography.
   */
  embedded?: boolean;
};

export default function CinematicCard({
  children,
  scrollTriggerId = "cinematic-card",
  embedded = false,
}: CinematicCardProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Reduced motion never runs the scene, so settle the card here instead.
  useEffect(() => {
    const card = cardRef.current;
    if (!card || embedded) return;
    if (window.matchMedia(CINEMATIC_CONFIG.media.reduceMotion).matches) {
      gsap.set(card, { clipPath: CINEMATIC_CONFIG.clipPath.rest });
    }
  }, []);

  useScrollScene(sectionRef, (el) => {
    const card = cardRef.current;
    if (!card || embedded) return;

    const { clipPath, scroll, phases, ease, label, media } = CINEMATIC_CONFIG;
    const startClip = window.matchMedia(media.desktop).matches ? clipPath.desktop : clipPath.mobile;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: scroll.start,
        end: scroll.end,
        scrub: scroll.scrub,
        pin: true,
        id: scrollTriggerId,
      },
    });

    // Phase 1 — expand from the inset start to full-bleed.
    tl.fromTo(
      card,
      { clipPath: startClip },
      { clipPath: clipPath.full, duration: phases.expand, ease: ease.expand },
      0,
    );

    // Hold: product tweens attach at "content" and finish before 0.8.
    tl.addLabel(label.content, label.at);

    // Phase 3 — settle back to a rounded inset.
    tl.to(
      card,
      { clipPath: clipPath.rest, duration: phases.settle, ease: ease.settle },
      phases.expand + phases.hold,
    );
  });

  const Root = embedded ? "div" : "section";

  return (
    <Root ref={sectionRef as never} className={embedded ? "relative h-full" : "relative h-[100svh]"}>
      <div
        ref={cardRef}
        data-cinematic-face
        // Embedded: the parent stage clips this face, so it carries no clip of its own.
        style={embedded ? undefined : { clipPath: CINEMATIC_CONFIG.clipPath.desktop }}
        className={`flex h-full w-full items-center justify-center bg-zinc-950 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),inset_0_0_80px_rgba(255,255,255,0.08)] ${
          embedded ? "" : "will-change-[clip-path]"
        }`}
      >
        {children ?? <span className="text-zinc-400">Placeholder</span>}
      </div>
    </Root>
  );
}

export { CINEMATIC_CONFIG };