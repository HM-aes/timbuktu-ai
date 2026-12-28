"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type DashboardShot = {
  src: string;
  alt: string;
  width: number;
  height: number;
  title: string;
  subtitle?: string;
};

/**
 * The product screens in one rounded "viewport" window on the deep brown ink
 * stage, with a tab per screen beneath it. Sized (in CSS) so window and tabs
 * fit the viewport: the whole dashboard is visible without scrolling.
 *
 * GSAP does the camera work:
 * - Entrance, once, when the section reaches 78% of the viewport: the window
 *   opens out of a rounded aperture (clip-path inset) while it brightens and
 *   settles from 0.9 scale; the screen settles from 1.18; tabs stagger in.
 * - The cut: the incoming screen opens as an iris (clip-path circle) from
 *   blur and 1.14 scale; the outgoing one sinks back and darkens.
 * - While a screen holds, a slow push-in (`--kb`, 1 → 1.03, inside a 2.5% inset so no edge is ever cropped).
 *
 * Autoplay is driven by the active tab's progress line (`.dash-progress`, 5s
 * CSS): when it ends the next screen comes up, so pausing it pauses the
 * cycle — on hover, on focus, below 35% visibility, and before the entrance
 * has played. Under prefers-reduced-motion no GSAP runs and nothing advances.
 * The body is a fixed 16:9 box, so nothing reflows under ScrollTrigger, and
 * nothing listens to the wheel, so Lenis scroll passes straight through.
 */
export default function DashboardCarousel({ shots, className }: { shots: DashboardShot[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const hold = useRef<gsap.core.Tween | null>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Entrance. */
  useIso(() => {
    if (reduced || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" }, onComplete: () => setEntered(true) });
      tl.fromTo(
        win.current,
        { clipPath: "inset(18% 26% 18% 26% round 48px)", scale: 0.9, filter: "brightness(0.35)" },
        { clipPath: "inset(0% 0% 0% 0% round 26px)", scale: 1, filter: "brightness(1)", duration: 1.8, clearProps: "clipPath,filter" },
      )
        .fromTo(body.current, { scale: 1.18 }, { scale: 1, duration: 2.2 }, 0)
        .fromTo(".dash-tab", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07 }, 0.6);
      ScrollTrigger.create({ trigger: root.current, start: "top 78%", once: true, onEnter: () => tl.play() });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  /* The cut between screens, and the push-in while one holds. */
  useIso(() => {
    const imgs = gsap.utils.toArray<HTMLElement>(".dash-img", body.current);
    const from = prev.current;
    prev.current = index;
    if (reduced || !imgs.length) return;
    const inc = imgs[index];
    const out = imgs[from];
    hold.current?.kill();

    const ctx = gsap.context(() => {
      gsap.set(imgs, { zIndex: 0 });
      gsap.set(inc, { zIndex: 2, autoAlpha: 1 });
      if (caption.current) gsap.fromTo(caption.current, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out" });

      if (from === index) {
        gsap.set(imgs.filter((el) => el !== inc), { autoAlpha: 0 });
      } else {
        gsap.set(out, { zIndex: 1, autoAlpha: 1 });
        gsap.fromTo(
          inc,
          { clipPath: "circle(0% at 50% 55%)", scale: 1.14, filter: "blur(10px)" },
          { clipPath: "circle(80% at 50% 55%)", scale: 1, filter: "blur(0px)", duration: 1.4, ease: "expo.out", clearProps: "clipPath,filter" },
        );
        gsap.to(out, {
          scale: 0.94,
          filter: "brightness(0.4)",
          duration: 1.2,
          ease: "power2.out",
          onComplete: () => gsap.set(out, { autoAlpha: 0, scale: 1, clearProps: "filter" }),
        });
      }
      hold.current = gsap.fromTo(inc, { "--kb": 1 }, { "--kb": 1.03, duration: 6.4, ease: "none" });
    }, body);
    return () => ctx.kill();
  }, [index, reduced]);

  const playing = onScreen && !held && !reduced && entered;
  const next = () => setIndex((i) => (i + 1) % shots.length);
  const cur = shots[index];

  return (
    <div className={cn("stage-object stage-object--ink dash-stage relative", className)}>
      <div
        ref={root}
        className="dash"
        data-playing={playing || undefined}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false);
        }}
      >
        <figure ref={win} className="dash-window">
          <figcaption className="dash-bar">
            <span className="dash-mask">
              <span ref={caption} key={index} className="dash-caption">
                <span className="dash-name">{cur.title}</span>
                <span className="dash-route">{cur.subtitle}</span>
              </span>
            </span>
          </figcaption>
          <div ref={body} className="dash-body">
            {shots.map((s, i) => (
              <div key={s.src} className="dash-img" data-active={i === index || undefined} aria-hidden={i !== index || undefined}>
                <Image
                  src={s.src}
                  alt={i === index ? s.alt : ""}
                  width={s.width}
                  height={s.height}
                  unoptimized
                  loading={i === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 1024px) 54rem, 92vw"
                />
              </div>
            ))}
          </div>
        </figure>

        <div className="dash-tabs" role="tablist" aria-label="Product screens">
          {shots.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              className="dash-tab"
              onClick={() => setIndex(i)}
            >
              <span className="dash-tab-title">{s.title}</span>
              {s.subtitle && <span className="dash-tab-sub">{s.subtitle.split(" · ")[0]}</span>}
              <span className="dash-track" aria-hidden>
                {i === index && <span key={index} className="dash-progress" onAnimationEnd={next} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
