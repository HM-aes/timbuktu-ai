"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { INTRO_DONE, INTRO_START } from "@/lib/intro";

const HEADER_OFFSET = 72;

/**
 * Lenis owns smooth scroll; GSAP's ticker drives raf so ScrollTrigger and
 * Lenis stay in the same frame (see https://lenis.dev / darkroom guidance).
 * During the first-visit intro we briefly stop Lenis so the settle can play.
 */
export default function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    const lenis = new Lenis({
      autoRaf: false,
      anchors: { offset: -HEADER_OFFSET },
      // Expo-out feel — close to Lenis showcase / agency sites
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });
    window.__lenis = lenis;

    const unsubscribe = lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onIntroStart = () => lenis.stop();
    const onIntroDone = () => lenis.start();
    window.addEventListener(INTRO_START, onIntroStart);
    window.addEventListener(INTRO_DONE, onIntroDone);

    return () => {
      window.removeEventListener(INTRO_START, onIntroStart);
      window.removeEventListener(INTRO_DONE, onIntroDone);
      gsap.ticker.remove(onTick);
      if (typeof unsubscribe === "function") unsubscribe();
      lenis.destroy();
      delete window.__lenis;
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return <>{children}</>;
}

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}
