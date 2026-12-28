"use client";

import type { RefObject } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { INTRO_DONE } from "@/lib/intro";
import { useScrollScene } from "@/lib/use-scroll-scene";

export type ScrollSplitMode = "part" | "peel" | "fold";

/**
 * useScrollSplit
 * --------------
 * Scrubbed scroll choreography for the hero copy, in the same language as the
 * Intel AI watermark parting. Any `[data-scroll-split="part|peel|fold"]`
 * inside `scope` gets its brand letters, headline words, lede and CTAs split
 * and driven by scroll position. Lenis owns the scroll; ScrollTrigger only
 * listens (see LenisProvider). Waits for the first-visit intro to finish so
 * the two never fight over the same letters, and does nothing under
 * prefers-reduced-motion (useScrollScene).
 */
export function useScrollSplit(scope: RefObject<HTMLElement | null>) {
  useScrollScene(scope, (root) => {
    const ctx = gsap.context(() => {});
    const build = () =>
      ctx.add(() => {
        root.querySelectorAll<HTMLElement>("[data-scroll-split]").forEach((copy) => {
          const mode = copy.dataset.scrollSplit as ScrollSplitMode;
          choreograph(root, copy, mode);
        });
      });

    const intro = document.documentElement.getAttribute("data-intro");
    if (intro === "pending" || intro === "running") {
      window.addEventListener(INTRO_DONE, build, { once: true });
    } else {
      build();
    }

    return () => {
      window.removeEventListener(INTRO_DONE, build);
      ctx.revert();
    };
  });
}

/** Reuse the intro's split when it exists (and unclip its masks); otherwise split fresh. */
function units(el: HTMLElement | null, existing: string, type: "chars" | "words"): HTMLElement[] {
  if (!el) return [];
  const found = gsap.utils.toArray<HTMLElement>(existing, el);
  if (found.length) {
    gsap.set(el.querySelectorAll(".hero-char-mask, .hero-line-mask-mask"), { overflow: "visible" });
    return found;
  }
  const split = new SplitText(el, { type, aria: "auto" });
  return (type === "chars" ? split.chars : split.words) as HTMLElement[];
}

function choreograph(trigger: HTMLElement, copy: HTMLElement, mode: ScrollSplitMode) {
  const badge = copy.querySelector<HTMLElement>("[data-hero-badge]");
  const brand = copy.querySelector<HTMLElement>("[data-hero-brand]");
  const line = copy.querySelector<HTMLElement>("[data-hero-line]");
  const lede = copy.querySelector<HTMLElement>("[data-hero-lede]");
  const cta = copy.querySelector<HTMLElement>("[data-hero-cta]");
  const trust = copy.querySelector<HTMLElement>("[data-hero-trust]");

  const chars = units(brand, ".hero-char", "chars");
  const words = units(line, ".hero-word", "words");
  const tail = [cta, trust].filter(Boolean) as HTMLElement[];
  const cMid = (chars.length - 1) / 2;
  const wMid = (words.length - 1) / 2;
  const em = brand ? parseFloat(getComputedStyle(brand).fontSize) || 96 : 96;

  const tl = gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: {
      trigger,
      start: "top top",
      end: "bottom top",
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  if (mode === "part") {
    // Letters part from the centre like the watermark; words drift apart in step.
    tl.to(badge, { autoAlpha: 0, letterSpacing: "0.32em", duration: 0.5 }, 0)
      .to(
        chars,
        {
          x: (i) => ((i - cMid) / Math.max(cMid, 1)) * em * 0.85,
          yPercent: (i) => -14 - Math.abs(i - cMid) * 4,
          rotate: (i) => (i - cMid) * 3,
          stagger: { each: 0.01, from: "edges" },
        },
        0,
      )
      .to(
        words,
        {
          x: (i) => ((i - wMid) / Math.max(wMid, 1)) * em * 1.1,
          autoAlpha: 0.12,
          stagger: { each: 0.015, from: "edges" },
        },
        0.08,
      )
      .to(lede, { autoAlpha: 0, y: -36, filter: "blur(6px)", duration: 0.6 }, 0.12)
      .to(tail, { autoAlpha: 0, y: -28, stagger: 0.08, duration: 0.5 }, 0.18);
  }

  if (mode === "peel") {
    // Read off the page: the copy lifts away top-down, letter by letter, word by word.
    tl.to(badge, { autoAlpha: 0, y: -24, filter: "blur(6px)", duration: 0.35 }, 0)
      .to(
        chars,
        { y: -em * 0.55, autoAlpha: 0, filter: "blur(10px)", duration: 0.4, stagger: 0.035 },
        0.04,
      )
      .to(
        words,
        { y: -em * 0.3, autoAlpha: 0, filter: "blur(8px)", duration: 0.35, stagger: 0.028 },
        0.22,
      )
      .to(lede, { y: -40, autoAlpha: 0, filter: "blur(8px)", duration: 0.4 }, 0.42)
      .to(tail, { y: -32, autoAlpha: 0, filter: "blur(6px)", duration: 0.35, stagger: 0.07 }, 0.5);
  }

  if (mode === "fold") {
    // Split-flap close: each letter folds back on its top edge, from the centre out.
    gsap.set([...chars, ...words], { transformPerspective: 900 });
    tl.to(badge, { autoAlpha: 0, rotationX: 70, transformOrigin: "50% 0%", duration: 0.4 }, 0)
      .to(
        chars,
        {
          rotationX: -92,
          yPercent: -10,
          autoAlpha: 0.15,
          transformOrigin: "50% 0%",
          duration: 0.55,
          stagger: { each: 0.03, from: "center" },
        },
        0.04,
      )
      .to(
        words,
        {
          rotationX: 88,
          autoAlpha: 0,
          transformOrigin: "50% 100%",
          duration: 0.45,
          stagger: 0.03,
        },
        0.2,
      )
      .fromTo(
        lede,
        { clipPath: "inset(0% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 100% 0%)", y: -20, duration: 0.5 },
        0.36,
      )
      .to(tail, { autoAlpha: 0, rotationX: 60, transformOrigin: "50% 0%", stagger: 0.07, duration: 0.4 }, 0.46);
  }

  return tl;
}
