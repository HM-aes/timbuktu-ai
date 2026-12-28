/** Shared intro timing — first-visit settle (GSAP + Lenis). */

/** Soft landing — slow drop that eases into place. */
export const INTRO_DROP = "power2.out";
/** Even softer for long navbar / lede settles. */
export const INTRO_DROP_SOFT = "power1.out";

/** Custom events so Lenis can pause while the hero intro owns attention. */
export const INTRO_START = "intel:intro-start";
export const INTRO_DONE = "intel:intro-done";

export function dispatchIntroStart() {
  if (typeof window === "undefined") return;
  document.documentElement.setAttribute("data-intro", "running");
  window.dispatchEvent(new CustomEvent(INTRO_START));
}

export function dispatchIntroDone() {
  if (typeof window === "undefined") return;
  document.documentElement.setAttribute("data-intro", "done");
  window.dispatchEvent(new CustomEvent(INTRO_DONE));
}
