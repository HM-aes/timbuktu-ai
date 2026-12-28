"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { ArrowRight, Clock3 } from "lucide-react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { ChapterLabel } from "@/components/layout/chapter";
import CinematicCard from "@/components/cinematic-card";

/**
 * ProductsStage — the "cinematic portal".
 * ---------------------------------------
 * One pinned stage and one master timeline (duration 1 = scroll progress).
 * A rounded card under the section header opens into a full frame, the four
 * products pass through it, and the frame closes back to a card as the pin
 * releases. The plan and its reasoning are in dashboard-animation.md.
 *
 *   expand   0.00 – 0.20  doorway opens; header chars/words split and fade; the
 *                         first dashboard comes forward from the poster
 *   enter    0.15 – 0.25  paper ground settles; first caption and rail arrive
 *   journey  0.25 – 0.85  four slots of 0.15; each scene rises, holds, then
 *                         scales to 0.92 and fades as the next arrives
 *   exit     0.85 – 1.00  doorway closes back to the original resting card
 *
 * Only clip-path, transform and opacity are animated, and clip-path only
 * during expand and exit. Lenis is owned by LenisProvider; the scrub is
 * `true` so Lenis is the single source of smoothing.
 *
 * Without the pinned mode (phones, short windows, reduced motion, no script)
 * the CSS defaults apply: header, then the four products stacked.
 */

export type PortalScene = {
  slug: string;
  name: string;
  promise: string;
  status: string;
  soon: boolean;
  href: string;
  shot: { src: string; width: number; height: number; alt: string; view: string; note: string };
};

const PORTAL = {
  id: "products-portal",
  media: {
    pinned: "(min-width: 768px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
    stacked:
      "(max-width: 767px) and (prefers-reduced-motion: no-preference), (max-height: 599px) and (prefers-reduced-motion: no-preference)",
  },
  scroll: { start: "top top", end: "+=500%" },
  at: { expand: 0, enter: 0.15, journey: 0.25, exit: 0.85 },
  /** Share of the timeline each product owns during the journey. */
  slot: 0.15,
  /** Resting card before the expand: side inset as a share of the stage width. */
  rest: { side: 0.25, sideNarrow: 0.08, radius: 24, minHeight: 200, pad: 20 },
  scene: { rise: 0.5, sink: 0.92 },
  background: { from: 1.08, drift: -4, grow: 1.03 },
  /** Share of the timeline over which the resting card's hairline ring fades. */
  ring: 0.012,
  /** Poster → full: the dashboard approaches from a recessed poster. */
  approach: { recess: 0.82, lift: 0.05 },
} as const;

type Box = { t: number; r: number; b: number; l: number; rad: number };

const inset = (b: Box, grow = 0) =>
  `inset(${(b.t - grow).toFixed(1)}px ${(b.r - grow).toFixed(1)}px ${(b.b - grow).toFixed(1)}px ${(b.l - grow).toFixed(1)}px round ${b.rad + grow}px)`;

/** Layout box of `el` inside `root`, ignoring transforms. */
function boxIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** The screenshot's shape as CSS numbers: natural, and limited for the wide layout. */
const shotShape = ({ width, height }: PortalScene["shot"]) => {
  const ratio = width / height;
  return {
    "--shot-ratio": ratio.toFixed(4),
    "--shot-wide": Math.min(2.2, Math.max(4 / 3, ratio)).toFixed(4),
  } as CSSProperties;
};

const slotStart = (i: number) => PORTAL.at.journey + PORTAL.slot * i;

export default function ProductsStage({ scenes }: { scenes: PortalScene[] }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const q = gsap.utils.selector(stage);
      const frame = q<HTMLElement>(".portal__frame")[0];
      const edge = q<HTMLElement>(".portal__edge")[0];
      const headGrid = q<HTMLElement>(".portal__head-grid")[0];
      const headBlocks = q<HTMLElement>("[data-head]");
      const bg = q<HTMLElement>(".portal__bg")[0];
      const glow = q<HTMLElement>(".portal__glow")[0];
      const sceneEls = q<HTMLElement>(".portal__scene");
      const stacks = q<HTMLElement>(".portal__stack");
      const windows = q<HTMLElement>(".portal__window");
      const captions = q<HTMLElement>(".portal__caption");
      const rail = q<HTMLElement>(".portal__rail")[0];
      const railItems = q<HTMLElement>(".portal__rail-item");
      const fills = q<HTMLElement>(".portal__rail-fill");
      if (!frame || !edge || !headGrid || !bg || !glow || !rail || sceneEls.length < 2) return;

      const last = sceneEls.length - 1;
      const { clamp } = gsap.utils;

      const buildPinned = () => {
        stage.setAttribute("data-mode", "pinned");

        const stageSize = () => ({ W: stage.offsetWidth, H: stage.offsetHeight });

        // The card rests under the header block, so its top edge is measured.
        const restBox = (): Box => {
          const { W, H } = stageSize();
          const side = W * (W >= 1024 ? PORTAL.rest.side : PORTAL.rest.sideNarrow);
          const b = clamp(24, 56, H * 0.06);
          const head = boxIn(headGrid, stage);
          const t = Math.min(head.y + head.h + clamp(20, 44, H * 0.04), H - b - PORTAL.rest.minHeight);
          return { t, r: side, b, l: side, rad: PORTAL.rest.radius };
        };
        // The first product's window, fitted inside the resting card: the poster.
        const poster = () => {
          const box = restBox();
          const { W, H } = stageSize();
          const win = boxIn(windows[0], stage);
          const cw = W - box.l - box.r;
          const ch = H - box.t - box.b;
          const pad = PORTAL.rest.pad;
          return {
            x: box.l + cw / 2 - (win.x + win.w / 2),
            y: box.t + ch / 2 - (win.y + win.h / 2),
            scale: Math.min(1, (cw - pad * 2) / win.w, (ch - pad * 2) / win.h),
          };
        };

        // The last product, fitted back into the same resting card the doorway opened from.
        const parting = () => {
          const box = restBox();
          const { W, H } = stageSize();
          const stack = boxIn(stacks[last], stage);
          const cw = W - box.l - box.r;
          const ch = H - box.t - box.b;
          const pad = PORTAL.rest.pad;
          const scale = Math.min(1, (cw - pad * 2) / stack.w, (ch - pad * 2) / stack.h);
          // The scene scales about the stage centre; this lands the stack on the card's centre.
          const centre = H / 2 + (stack.y + stack.h / 2 - H / 2) * scale;
          return { y: box.t + ch / 2 - centre, scale };
        };

        // The clip is tweened as five plain numbers and written out as one string.
        // Tweening the clip-path string itself fails: the browser hands back the
        // shortest form ("inset(0px)"), so the start and end no longer line up.
        const clip: Box = restBox();
        // Fully open, the clip is dropped altogether, so the journey runs unclipped.
        // The hairline ring (edge) is a second clipped layer, so it only exists
        // while the card rests: it fades out as the doorway starts to move.
        let clipped = "";
        let ringed = "";
        let at = 0;
        const applyClip = () => {
          const open = clip.t + clip.r + clip.b + clip.l < 0.2;
          const next = open ? "none" : inset(clip);
          if (next !== clipped) {
            clipped = next;
            frame.style.clipPath = next;
          }
          const ring = at <= PORTAL.ring + 0.002 || at >= 1 - PORTAL.ring - 0.002 ? inset(clip, 1) : ringed;
          if (ring !== ringed) {
            ringed = ring;
            edge.style.clipPath = ring;
          }
        };
        const OPEN: Box = { t: 0, r: 0, b: 0, l: 0, rad: 0 };
        const boxVars = (box: () => Box) => ({
          t: () => box().t,
          r: () => box().r,
          b: () => box().b,
          l: () => box().l,
          rad: () => box().rad,
        });

        const live: boolean[] = sceneEls.map(() => false);
        let current = -1;
        let clipping: boolean | null = null;

        const sync = (p: number) => {
          at = p;
          const index = clamp(0, last, Math.floor((p - PORTAL.at.journey) / PORTAL.slot));
          if (index !== current) {
            current = index;
            railItems.forEach((item, i) =>
              i === index ? item.setAttribute("aria-current", "true") : item.removeAttribute("aria-current"),
            );
          }
          sceneEls.forEach((scene, i) => {
            const on =
              (i === 0 || p > slotStart(i) - 0.04) && (i === last || p < slotStart(i) + PORTAL.slot + 0.02);
            if (on !== live[i]) {
              live[i] = on;
              scene.toggleAttribute("data-live", on);
            }
          });
          const moving = p < PORTAL.at.enter + 0.07 || p > PORTAL.at.exit;
          if (moving !== clipping) {
            clipping = moving;
            stage.toggleAttribute("data-clipping", moving);
          }
          applyClip();
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate: applyClip,
          scrollTrigger: {
            id: PORTAL.id,
            trigger: stage,
            start: PORTAL.scroll.start,
            end: PORTAL.scroll.end,
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // Any refreshPriority makes ScrollTrigger sort by page position on
            // every refresh. The architecture scene above creates its pin after
            // this one (it mounts via state), and positions must follow page order.
            refreshPriority: 0,
            onToggle: (self) => stage.toggleAttribute("data-active", self.isActive),
            onUpdate: (self) => sync(self.progress),
            onRefresh: (self) => sync(self.progress),
          },
        });

        // Fix the master length to 1 so progress == timeline position.
        tl.to({}, { duration: 1 }, 0);
        tl.addLabel("expand", PORTAL.at.expand)
          .addLabel("enter", PORTAL.at.enter)
          .addLabel("journey", PORTAL.at.journey)
          .addLabel("exit", PORTAL.at.exit);

        // ── expand ── doorway opens; the header breaks into pieces and the
        // first dashboard comes forward from a recessed poster.
        // Eyebrow keeps its ChapterLabel intact; headline splits to chars, lede to words.
        const eyebrow = headBlocks.filter((el) => el.classList.contains("portal__eyebrow"));
        const splitTargets = headBlocks.filter((el) => !el.classList.contains("portal__eyebrow"));
        const splits = splitTargets.map((el) => {
          const isLede = el.classList.contains("portal__lede") || el.tagName === "P";
          return new SplitText(el, {
            type: isLede ? "words" : "chars,words",
            charsClass: "portal__char",
            wordsClass: "portal__word",
          });
        });
        const pieces = splits.flatMap((split, i) => {
          const el = splitTargets[i];
          const useWords = el.classList.contains("portal__lede") || el.tagName === "P";
          return useWords ? split.words : split.chars.length ? split.chars : split.words;
        });

        tl.fromTo(clip, boxVars(restBox), { ...OPEN, ease: "power1.inOut", duration: 0.2 }, "expand");
        tl.fromTo(edge, { autoAlpha: 1 }, { autoAlpha: 0, duration: PORTAL.ring }, "expand");
        if (eyebrow.length) {
          tl.fromTo(
            eyebrow,
            { y: 0, autoAlpha: 1 },
            { y: -28, autoAlpha: 0, ease: "power2.in", duration: 0.08 },
            "expand+=0.008",
          );
        }
        // Break from the middle outward as the doorway claims the space.
        tl.fromTo(
          pieces,
          { y: 0, x: 0, autoAlpha: 1, rotate: 0 },
          {
            y: (i: number, targets: HTMLElement[]) => {
              const mid = (targets.length - 1) / 2;
              return -28 - Math.abs(i - mid) * 4 - (i % 5) * 8;
            },
            x: (i: number, targets: HTMLElement[]) => {
              const mid = (targets.length - 1) / 2;
              return (i - mid) * 3.2;
            },
            rotate: (i: number, targets: HTMLElement[]) => {
              const mid = (targets.length - 1) / 2;
              return (i - mid) * 0.55;
            },
            autoAlpha: 0,
            ease: "power2.in",
            duration: 0.1,
            stagger: { each: 0.0022, from: "center" },
          },
          "expand+=0.008",
        );
        // Dashboard approaches: recessed inside the resting card, then fills the room.
        tl.fromTo(
          windows[0],
          {
            x: () => poster().x,
            y: () => poster().y + stage.offsetHeight * PORTAL.approach.lift,
            scale: () => poster().scale * PORTAL.approach.recess,
          },
          { x: 0, y: 0, scale: 1, ease: "power3.out", duration: 0.22 },
          "expand+=0.015",
        );

        // ── enter ── the room behind the doorway settles and lights.
        tl.fromTo(
          bg,
          { scale: PORTAL.background.from },
          { scale: 1, ease: "power2.out", duration: 0.1 },
          "enter",
        );
        tl.fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 0.1 }, "enter");
        tl.fromTo(
          captions[0],
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: "power3.out", duration: 0.07 },
          "enter+=0.03",
        );
        tl.fromTo(
          rail,
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: "power2.out", duration: 0.06 },
          "enter+=0.04",
        );

        // ── journey ── one product per slot; the background drifts for depth.
        tl.fromTo(
          bg,
          { yPercent: 0, scale: 1 },
          {
            yPercent: PORTAL.background.drift,
            scale: PORTAL.background.grow,
            duration: PORTAL.at.exit - PORTAL.at.journey,
            immediateRender: false,
          },
          "journey",
        );
        sceneEls.forEach((scene, i) => {
          tl.fromTo(fills[i], { scaleX: 0 }, { scaleX: 1, duration: PORTAL.slot }, slotStart(i));
          if (i === last) return;
          const handover = slotStart(i + 1);
          // Outgoing: its caption clears first, then the window sinks back and fades.
          tl.fromTo(
            captions[i],
            { y: 0, autoAlpha: 1 },
            { y: -12, autoAlpha: 0, ease: "power1.in", duration: 0.015, immediateRender: false },
            handover - 0.035,
          );
          tl.fromTo(
            scene,
            { scale: 1, autoAlpha: 1 },
            { scale: PORTAL.scene.sink, autoAlpha: 0, ease: "power1.in", duration: 0.035, immediateRender: false },
            handover - 0.025,
          );
          // Incoming: an opaque window rises over the outgoing one and settles,
          // so the two never ghost through each other; its caption follows.
          tl.fromTo(
            sceneEls[i + 1],
            { y: () => stage.offsetHeight * PORTAL.scene.rise },
            { y: 0, ease: "power2.out", duration: 0.06 },
            handover - 0.03,
          );
          tl.fromTo(sceneEls[i + 1], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.012 }, handover - 0.03);
          tl.fromTo(
            captions[i + 1],
            { y: 28, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, ease: "power3.out", duration: 0.03 },
            handover,
          );
        });

        // ── exit ── the doorway closes on the last product.
        const close = { ease: "power1.inOut", duration: 0.1, immediateRender: false };
        tl.fromTo(rail, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.03, immediateRender: false }, "exit+=0.01");
        tl.fromTo(clip, { ...OPEN }, { ...boxVars(restBox), ...close }, "exit+=0.03");
        tl.fromTo(
          edge,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: PORTAL.ring, immediateRender: false },
          1 - PORTAL.ring,
        );
        tl.fromTo(
          sceneEls[last],
          { y: 0, scale: 1 },
          { y: () => parting().y, scale: () => parting().scale, ...close },
          "exit+=0.03",
        );

        sync(0);

        return () => {
          splits.forEach((split) => split.revert());
          frame.style.clipPath = "";
          edge.style.clipPath = "";
          stage.removeAttribute("data-mode");
          stage.removeAttribute("data-active");
          stage.removeAttribute("data-clipping");
          sceneEls.forEach((scene) => scene.removeAttribute("data-live"));
          railItems.forEach((item) => item.removeAttribute("aria-current"));
        };
      };

      // Stacked, motion allowed: each product fades up once. Opacity, not
      // visibility, so the links stay reachable before they are revealed.
      const buildStacked = () => {
        sceneEls.forEach((scene) => {
          gsap.from(scene, {
            opacity: 0,
            y: 24,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: scene, start: "top 88%", once: true },
          });
        });
      };

      const mm = gsap.matchMedia();
      mm.add(PORTAL.media, (ctx) => {
        if (ctx.conditions?.pinned) return buildPinned();
        if (ctx.conditions?.stacked) return buildStacked();
      });

      // Decode every screen up front so no scene stalls on its first frame,
      // then re-measure once.
      let alive = true;
      const images = Array.from(stage.querySelectorAll("img"));
      Promise.all(
        images.map((img) =>
          (img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
              })
          ).then(() => img.decode().catch(() => undefined)),
        ),
      ).then(() => {
        if (alive) ScrollTrigger.refresh();
      });

      return () => {
        alive = false;
        mm.revert();
      };
    },
    { scope: stageRef },
  );

  /** Rail: jump to the middle of a product's hold. */
  const goTo = (i: number) => {
    const st = ScrollTrigger.getById(PORTAL.id);
    if (!st) return;
    const y = st.start + (slotStart(i) + PORTAL.slot / 2) * (st.end - st.start);
    if (window.__lenis) window.__lenis.scrollTo(y);
    else window.scrollTo({ top: y });
  };

  return (
    <div ref={stageRef} className="portal">
      <div className="portal__head">
        <div className="frame portal__head-frame">
          <div className="gutter portal__head-grid">
            <div className="portal__eyebrow" data-head>
              <ChapterLabel number="02" label="Products" />
            </div>
            <h2 className="display portal__headline text-foreground">
              <span className="block" data-head>
                Three dashboards.
              </span>{" "}
              <span className="accent block" data-head>
                One application.
              </span>
            </h2>
            <p className="lede portal__lede" data-head>
              NIS2 Analyzer, Lex Legal and DocSense are RAG dashboards. TankSlim is the application. Each closes a
              specific security, compliance or operational gap.
            </p>
          </div>
        </div>
      </div>

      {/* Hairline that follows the clip; the card's own border is cut by clip-path. */}
      <div className="portal__edge" aria-hidden />

      <div className="portal__frame">
        <CinematicCard embedded>
          <div className="portal__inner">
            <div className="portal__bg" aria-hidden />
            <div className="portal__glow" aria-hidden />

            <ol className="portal__scenes">
              {scenes.map((scene) => (
                <li key={scene.slug} className="portal__scene" style={shotShape(scene.shot)}>
                  <div className="portal__stack">
                    <figure className="dash-window portal__window">
                      <figcaption className="dash-bar">
                        <span className="dash-caption">
                          <span className="dash-name">{scene.shot.view}</span>
                          <span className="dash-route">{scene.shot.note}</span>
                        </span>
                      </figcaption>
                      <div className="dash-body">
                        <div className="dash-img" data-active>
                          <Image
                            src={scene.shot.src}
                            alt={scene.shot.alt}
                            width={scene.shot.width}
                            height={scene.shot.height}
                            unoptimized
                            loading="eager"
                            decoding="async"
                            sizes="(min-width: 1024px) 56rem, 92vw"
                          />
                        </div>
                      </div>
                    </figure>

                    <div className="portal__caption">
                      <div className="portal__title">
                        <h3 className="portal__name">{scene.name}</h3>
                        <span className="pill shrink-0">
                          {scene.soon ? (
                            <Clock3 size={12} aria-hidden className="text-muted-foreground" />
                          ) : (
                            <span className="dot" data-tone="verify" aria-hidden />
                          )}
                          {scene.status}
                        </span>
                      </div>
                      <div className="portal__pitch">
                        <p className="portal__promise">{scene.promise}</p>
                        <Link href={scene.href} className="portal__link">
                          {scene.soon ? "Get notified" : `Explore ${scene.name}`}
                          <ArrowRight size={16} aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <nav className="portal__rail" aria-label="Jump to a product">
              {scenes.map((scene, i) => (
                <button key={scene.slug} type="button" className="portal__rail-item" onClick={() => goTo(i)}>
                  <span className="portal__rail-num" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="portal__rail-name">{scene.name}</span>
                  <span className="portal__rail-track" aria-hidden>
                    <span className="portal__rail-fill" />
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </CinematicCard>
      </div>
    </div>
  );
}
