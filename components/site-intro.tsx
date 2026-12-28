"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, SplitText } from "@/lib/gsap";
import {
  dispatchIntroDone,
  dispatchIntroStart,
  INTRO_DROP,
  INTRO_DROP_SOFT,
} from "@/lib/intro";

const NAV_DROP_PX = 64;
const NAV_DURATION = 2.5;
const STEP_GAP = 0.48;

function runNavOnly(shell: HTMLElement) {
  gsap.set(shell, { y: -NAV_DROP_PX, autoAlpha: 0 });
  document.documentElement.setAttribute("data-intro", "running");

  const tl = gsap.timeline({
    onStart: () => dispatchIntroStart(),
    onComplete: () => {
      gsap.set(shell, { clearProps: "transform" });
      dispatchIntroDone();
    },
  });

  tl.to(shell, {
    y: 0,
    autoAlpha: 1,
    duration: NAV_DURATION,
    ease: INTRO_DROP_SOFT,
  });
  return tl;
}

/**
 * First-visit settle. useLayoutEffect + gsap.set before paint prevents CTA flash.
 * Home: navbar drops slowly → pause → hero text in strict order.
 */
export default function SiteIntro() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.removeAttribute("data-intro");
      return;
    }

    const shell = document.querySelector<HTMLElement>("[data-intro-nav-shell]");
    if (!shell) return;

    const isHome = pathname === "/";

    if (!isHome) {
      const tl = runNavOnly(shell);
      return () => {
        tl.kill();
        gsap.set(shell, { clearProps: "all" });
        dispatchIntroDone();
      };
    }

    const root = document.querySelector<HTMLElement>("[data-hero-gateway]");
    if (!root) {
      const tl = runNavOnly(shell);
      return () => {
        tl.kill();
        gsap.set(shell, { clearProps: "all" });
        dispatchIntroDone();
      };
    }

    const badge = root.querySelector<HTMLElement>("[data-hero-badge]");
    const brand = root.querySelector<HTMLElement>("[data-hero-brand]");
    const line = root.querySelector<HTMLElement>("[data-hero-line]");
    const lede = root.querySelector<HTMLElement>("[data-hero-lede]");
    const cta = root.querySelector<HTMLElement>("[data-hero-cta]");
    const trust = root.querySelector<HTMLElement>("[data-hero-trust]");
    const monument = root.querySelector<HTMLElement>("[data-monument]");
    const wordmark = root.querySelector<HTMLElement>("[data-wm-wrap]");
    const grid = root.querySelector<HTMLElement>("[data-hero-grid]");
    if (!brand || !line || !lede || !cta || !monument || !wordmark || !grid) return;

    const ctaBits = gsap.utils.toArray<HTMLElement>(cta.children);
    const trustBits = trust ? gsap.utils.toArray<HTMLElement>(trust.children) : [];

    const brandSplit = new SplitText(brand, {
      type: "chars",
      mask: "chars",
      charsClass: "hero-char",
    });
    const lineSplit = new SplitText(line, {
      type: "lines,words",
      mask: "lines",
      linesClass: "hero-line-mask",
      wordsClass: "hero-word",
    });
    const lineBits = lineSplit.words.length ? lineSplit.words : lineSplit.chars;

    gsap.set(shell, { y: -NAV_DROP_PX, autoAlpha: 0 });
    gsap.set([grid, lede, monument, wordmark], { autoAlpha: 0 });
    if (badge) gsap.set(badge, { autoAlpha: 0, y: -28 });
    gsap.set(lede, { y: -24 });
    gsap.set(ctaBits, { autoAlpha: 0, y: -22 });
    gsap.set(trustBits, { autoAlpha: 0, y: -14 });
    gsap.set(monument, { y: -20, scale: 0.98, "--tk-lit": 0 });
    gsap.set(grid, { scale: 1.02 });
    gsap.set(brandSplit.chars, { yPercent: -118, autoAlpha: 0 });
    gsap.set(lineBits, { yPercent: -112, autoAlpha: 0 });

    shell.style.visibility = "visible";
    document.documentElement.setAttribute("data-intro", "running");

    const tl = gsap.timeline({
      defaults: { ease: INTRO_DROP },
      onStart: () => dispatchIntroStart(),
      onComplete: () => {
        gsap.set(shell, { clearProps: "transform" });
        dispatchIntroDone();
      },
    });

    tl.to(grid, { autoAlpha: 1, scale: 1, duration: 2.6, ease: INTRO_DROP_SOFT }, 0);

    tl.to(
      shell,
      {
        y: 0,
        autoAlpha: 1,
        duration: NAV_DURATION,
        ease: INTRO_DROP_SOFT,
      },
      0.15,
    );

    tl.addLabel("navDone", "+=0.72");

    if (badge) {
      tl.to(badge, { autoAlpha: 1, y: 0, duration: 1.4, ease: INTRO_DROP }, "navDone");
      tl.to({}, { duration: STEP_GAP });
    }

    tl.to(brandSplit.chars, {
      yPercent: 0,
      autoAlpha: 1,
      duration: 1.6,
      stagger: { each: 0.05, from: "start" },
      ease: INTRO_DROP,
    });
    tl.to({}, { duration: STEP_GAP });

    tl.to(lineBits, {
      yPercent: 0,
      autoAlpha: 1,
      duration: 1.5,
      stagger: { each: 0.042, from: "start" },
      ease: INTRO_DROP,
    });
    tl.to({}, { duration: STEP_GAP });

    tl.to(lede, { autoAlpha: 1, y: 0, duration: 1.4, ease: INTRO_DROP_SOFT });
    tl.to({}, { duration: STEP_GAP });

    tl.to(ctaBits, {
      autoAlpha: 1,
      y: 0,
      duration: 1.3,
      stagger: 0.22,
      ease: INTRO_DROP,
    });
    tl.to({}, { duration: STEP_GAP });

    if (trustBits.length) {
      tl.to(trustBits, {
        autoAlpha: 1,
        y: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: INTRO_DROP_SOFT,
      });
    }

    tl.to(wordmark, { autoAlpha: 1, duration: 2.2, ease: INTRO_DROP_SOFT }, "navDone+=2");
    tl.to(
      monument,
      { autoAlpha: 1, y: 0, scale: 1, duration: 1.85, ease: INTRO_DROP },
      "navDone+=2.2",
    );
    tl.to(monument, { "--tk-lit": 1, duration: 2.8, ease: "power1.inOut" }, "navDone+=2.7");

    return () => {
      tl.kill();
      brandSplit.revert();
      lineSplit.revert();
      gsap.set(shell, { clearProps: "all" });
      dispatchIntroDone();
    };
  }, [pathname]);

  return null;
}