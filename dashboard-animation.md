# Dashboard animation: plan for the "cinematic portal" on the Products section

Written 2026-11-27. Status: built and browser-tested (doorway opening, full-viewport frame).

## 1. Goal

Turn the homepage Products section into one pinned, scroll-driven sequence: a rounded card under the "02 / Products" header opens into a full frame, the four products pass through it one at a time, and the frame closes back to a card as the page moves on. It has to feel smoother than what is there today and sell the dashboards, without changing copy or anything outside this section.

## 2. What is there today

- **Stack:** Next.js 15 (static export), React 19, GSAP 3.15 with ScrollTrigger and `@gsap/react`, Lenis 1.3.
- **Lenis:** one instance in `components/lenis-provider.tsx`. `autoRaf: false`, driven by `gsap.ticker`, `scroll` calls `ScrollTrigger.update`, `lagSmoothing(0)`, cleaned up on unmount. No CSS `scroll-behavior: smooth`. This stays untouched.
- **Products section:** `components/products/product-teasers.tsx` renders `ProductsStage` (yesterday's work), then the four-cell teaser grid.
- **`ProductsStage`:** one pin, `scrub: 1`, `end: "+=180%"`. The headline splits into 42 characters with SplitText and breaks at a seam; the card opens from a horizontal slit. It is pinned on phones too.
- **Inside the card:** `DashboardCarousel`, a tabbed window with five screenshots, 5s autoplay, and its own cut between screens that animates `clip-path: circle()` and `filter: blur()`.
- **Above it:** the Architecture section is pinned for 320% of the viewport (2,880px at 1440×900).
- **Images** in `public/previews/`:

| File | Size | Ratio |
| --- | --- | --- |
| `nis2-dashboard.png` | 1007 × 471 | 2.14 : 1 |
| `nis2-gap-analysis.png` | 1436 × 660 | 2.18 : 1 |
| `lex-legal-dashboard.png` | 1568 × 1276 | 1.23 : 1 |
| `docsense-dashboard.png` | 1568 × 1414 | 1.11 : 1 |
| `tankslim-dashboard.png` | 1568 × 984 | 1.59 : 1 |

## 3. The reference repo (adrianhajdin/award-winning-website)

I read `About.jsx`, `AnimatedTitle.jsx`, `Hero.jsx`, `Features.jsx`, `Story.jsx`, `Button.jsx` and `index.css`.

**Licence.** I found no licence file in the repo. Its README says the project is for educational purposes, is not intended for commercial use, and credits the design to Zentry. So we take techniques only: no code, fonts or assets copied. The prompt already asks for original code.

**How the About card works.** One timeline, pinned at `center center`, `end: "+=800"`, `scrub: 0.5`. It animates `width`, `height` and `borderRadius` of a box holding an `object-cover` image, so the box grows and the image is revealed rather than stretched. Those are layout properties. Animating `clip-path: inset(... round ...)` on a full-size frame gives the same look without layout work, which is what the prompt specifies.

**Worth borrowing as ideas**

| Idea in the repo | How it would look here | Verdict |
| --- | --- | --- |
| Expanding rounded card (About) | The doorway itself | Core of this plan |
| Pointer tilt on cards (`BentoTilt`, Story image) | The active dashboard window turns 2–3° toward the pointer on hover-capable desktops, written with `gsap.quickTo` on an inner wrapper (the repo sets React state on every mouse move, which re-renders) | Optional second pass, after the scroll is smooth |
| Cursor-follow glow on the "coming soon" pill | Same on TankSlim's status pill | Optional, small |
| Rolling label on button hover (`Button`) | CTA buttons | Out of scope ("no redesign elsewhere") |

**Not a fit**

- 3D word-flip titles (`AnimatedTitle`): reads as gaming; DESIGN.md asks for calm, medium-weight headings.
- Skewed polygon clip on the hero and the gooey SVG filter in Story: off-system shapes, and the filter breaks the transform / opacity / clip-path rule.
- Six autoplaying videos, `w-screen` (causes a horizontal scrollbar where scrollbars take space), unscoped global selectors.

## 4. Assessment of the prompt

**Sound, and kept as written**

- One pinned stage, one scoped master timeline with labels.
- Clip-path changes only during expand and exit; the journey is transform and opacity only.
- `scrub: true`. This is the main smoothness fix. Lenis already smooths the scroll position; today's `scrub: 1` adds a second, one-second smoothing layer on top, so the animation trails the pin. With `scrub: true` there is one source of smoothing.
- `gsap.matchMedia` fallback, `autoAlpha` for hidden scenes, preload then `ScrollTrigger.refresh()`.

**Where I would change it**

1. **It replaces the opening you said you like.** The seam break needs the headline at the centre of the viewport; the doorway needs the card there. Only one can be the opening move. Open decision A.
2. **`inset(22% 25% 22% 25%)` collides with the header.** A centred card that size leaves 22% above it. At 1440×900 that is 198px minus the 72px site header, which cannot hold the eyebrow, a two-line headline and the lede. Plan: the header keeps its current left-aligned layout at the top of the stage, the card rests below it, and the start inset is measured from the header's bottom edge on every refresh (sides stay at 25% on desktop).
3. **The card would be empty until 0.15.** The prompt fades the inner background in during "enter". On the dark theme an empty dark card on a dark page barely reads. Plan: the resting card already shows the NIS2 window, small, as a poster. "Enter" then becomes the background settling from 1.15 to 1 and a dim overlay lifting, not a fade from nothing.
4. **"Full width" stops at the page column.** The stage sits inside `.frame` (max 1280px), so on a 1920px screen the "full" frame would leave 320px of page on each side. Open decision B.
5. **Exit back to the small card leaves a dead band.** Closing to the 50%-wide start card puts empty stage above the teaser grid. Plan: close to a larger resting card, about `inset(6% 4% 6% 4% round 28px)`, with TankSlim still inside it.
6. **500% is long, directly after a 320% pin.** At 1440×900 this section goes from 1,620px to 4,500px of pinned scroll. Each product gets 675px, of which about 450px is hold. Plan: build at `+=500%` as specified, keep it as one constant, and report whether 400% reads better.
7. **The tabbed carousel goes away.** The four scenes replace `DashboardCarousel` in this section, so tabs and autoplay disappear and scroll becomes the navigation. Plan: add a small index rail (01–04 with names) that shows where you are and jumps to a product on click via `lenis.scrollTo`, the same idiom as the Architecture layer list. No scroll snapping: ScrollTrigger's snap and Lenis fight over the scroll position.
8. **Images are not all landscape or large enough.** Lex Legal and DocSense are close to square, so inside a 16:9 window with `object-fit: contain` they are pillarboxed. `nis2-dashboard.png` is 1007px wide and will be soft on a retina screen at any generous size. Plan: cap the window width near 52rem, use the gap-analysis shot for NIS2 unless a larger dashboard capture exists, and list the files worth recapturing. I cannot produce those captures.
9. **The teaser grid below repeats name, promise and link.** Left alone (out of scope), but on phones the stacked products and the grid will sit back to back.
10. **"Reload mid-section" cannot be tested as written.** `LenisProvider` scrolls to the top on every load without a hash, and the layout sets `scrollRestoration = "manual"`. I can only confirm a reload starts clean at the top. Changing that is outside this task.

**Decisions (answered 2026-11-27: A = doorway, B = full viewport)**

- **A. Opening move.** Recommended: the prompt's doorway, with the header leaving by block (eyebrow, each sentence, lede) instead of by character. Fewer moving nodes, and a product is on screen from the first frame. Alternative: keep the seam break and slit, compressed into 0–0.20, then run the same journey and exit.
- **B. How far the frame opens.** Recommended: the full viewport. The stage moves out of `.frame` to sit directly in the section, with an inner `.frame` wrapper so the header and rails still line up. Alternative: stay inside the 1280px column.

## 5. Build plan

### Structure

```
section#products
├─ .frame > SectionDivider
├─ .portal                      pinned stage, 100svh, overflow: clip
│  ├─ .portal__head (.frame .gutter)   eyebrow, h2 (two sentence spans), lede
│  ├─ .portal__edge             hairline layer, same clip, 1px larger
│  └─ .portal__frame            the cinematic card face, clip-path
│     ├─ .portal__bg            ink ground + dot grid (existing .stage-object--ink)
│     ├─ .portal__scene × 4     window (reusing .dash-window / .dash-bar / .dash-body)
│     │                         + name, promise, status pill, link
│     └─ .portal__rail          01–04 index, buttons
└─ .frame > teaser grid, footer row   (unchanged)
```

- The clip is driven by registered custom properties (`--clip-t/r/b/l`, `--clip-r`) on the stage, the pattern the Architecture stage already uses. One tween moves them; `.portal__frame` and `.portal__edge` both read them, so the hairline follows the clip. Today the card's inset box-shadow is cut off by its own clip-path.
- CSS defaults are the finished, stacked state. GSAP sets the pinned state inside the `matchMedia` branch, so no script, reduced motion and phones all get a complete section.
- Product data comes from `lib/products.ts` (`name`, `promise`, `status`, `productHref`). No new copy. TankSlim keeps "Coming soon" and "Get notified".

### Timeline (master duration 1, `ease: "none"` on the trigger, easing inside tweens)

| Label | Range | What happens |
| --- | --- | --- |
| `expand` | 0.00–0.20 | Clip goes from the measured resting card (`round 24px`) to `inset(0% 0% 0% 0% round 0px)`, `power1.inOut`. Header blocks lift 32–48px and fade between 0.02 and 0.14, staggered, so they are gone before the edge reaches them. The poster window scales up toward its scene size. |
| `enter` | 0.15–0.25 | Background scales 1.15 → 1 and its dim overlay lifts. NIS2's caption rises in; the rail fades in. |
| `journey` | 0.25–0.85 | Four slots of 0.15: NIS2 Analyzer, Lex Legal, DocSense, TankSlim. Each handover is 0.05 wide: the outgoing scene scales to 0.92 and fades (`power2.in`) while the next rises 14% of the stage height and settles (`power3.out`), its caption a beat behind with less travel. Background drifts up 6% and scales to 1.05 across the whole range. |
| `exit` | 0.85–1.00 | TankSlim holds, then the clip closes to the larger resting card between 0.88 and 0.98 with TankSlim still inside. The rail fades. The pin releases at 1. |

Implementation notes:

- ScrollTrigger: `start: "top top"`, `end: "+=500%"`, `scrub: true`, `pin: true`, `anticipatePin: 1`, `invalidateOnRefresh: true`, and `refreshPriority: 0` (kept from yesterday: the Architecture pin mounts later, and without it this trigger's start is computed about 2,900px early).
- Both clip strings use the four-value form with `round`, and tweens are `fromTo` with explicit values, so scrubbing back and forth always lands on the same state.
- Scenes 2–4 start at `autoAlpha: 0`, which also takes their links out of the tab order.
- `will-change` only while the stage is active, and only on the frame and the two scenes in a handover.
- All four images load eagerly; after `img.decode()` resolves for each, call `ScrollTrigger.refresh()` once.

### Modes (`gsap.matchMedia`)

| Condition | Behaviour |
| --- | --- |
| ≥ 768px wide, ≥ 560px tall, motion allowed | Full pinned sequence. Sides of the resting card are 25% at ≥ 1024px and 8% between 768 and 1023px. |
| < 768px, or shorter than 560px | No pin, no clip. Header, then the four products stacked, each fading up once as it enters. |
| `prefers-reduced-motion: reduce` | Same stacked layout, no animation. |

This replaces yesterday's pinned phone version, as the prompt asks.

### Files

| File | Change |
| --- | --- |
| `components/products/products-stage.tsx` | Rewritten as the portal stage; same export, new props (products and shots). All numbers in one config object. |
| `components/products/product-teasers.tsx` | Passes product data; stage moves out of `.frame`. |
| `app/globals.css` | The `.pstage` block is replaced by `.portal` rules. |
| `components/cinematic-card.tsx` | Used as the frame shell through its `embedded` mode. Not edited. |
| `lib/gsap.ts` | SplitText registration removed if nothing uses it any more. |
| `components/products/dashboard-carousel.tsx` | No longer rendered on the homepage. Left in place; its window CSS is reused. |
| `components/lenis-provider.tsx` | Untouched. |

## 6. Test plan

1. Forward, backward and fast scrolling: sample transforms, opacity and clip values at fixed progress points before and after a jerky sequence; they must match exactly.
2. At each label, check which scene is visible and that only its link can take focus.
3. Resize inside the section, including across 768px in both directions. Reload (see point 10 in section 4).
4. Widths 375, 768, 1024 and 1440px, plus a short window. Both themes: the dark frame passes under the translucent site header, which needs checking on the light theme.
5. `scrollWidth` equals the viewport width throughout; console clean from first load; one trigger and one pin spacer after route changes.
6. Screenshots of the four phases at desktop width, and of the stacked layout at 375px.
7. Frame rate against a production build. Yesterday's 4× throttle numbers came from the dev server and were inconclusive. `next build` shares `.next` with the running dev server, so this needs the dev server stopped for a few minutes.

Known limit: the in-editor browser captures about 969 × 664px, so 1440px screenshots show the top-left of the page.

## 7. As built (deviations from the plan above)

- **Clip driver:** a numeric `{t,r,b,l,rad}` proxy written as `clip-path` strings on update, not CSS custom properties. Tweening the clip-path string itself fails because the browser collapses `inset(0px 0px 0px 0px)` to `inset(0px)`, so start and end no longer line up. Fully open, the clip is dropped to `none` so the journey runs unclipped.
- **Hairline ring:** fades out over the first ~1.2% of the timeline and back in at the end, so the second clipped layer is not painted during the whole expand.
- **Stacked threshold:** `min-height: 600px` (not 560px). Short landscape windows (e.g. 1366×560) fall into the stacked mode.
- **Wide layout (≥1024px and aspect ≥ 3/2):** caption beside the window; each scene sets `--shot-ratio` / `--shot-wide` from its screenshot so Lex/DocSense are not forced into 16:9.
- **Closing card:** sides align with the page column (`.portal__head-frame`); the last scene is scaled and translated to fit inside the end box.
- **Header exit:** bottom-up stagger (blocks nearest the card leave first).
- **Handover:** incoming scene rises ~50% of stage height as an opaque layer over the outgoing one; captions clear before the window sinks.
- **CinematicCard embedded:** no own `clip-path` / `will-change`; face gets `will-change: transform` only while `data-clipping` is set.
- **`lib/gsap.ts`:** SplitText registration removed (nothing uses it).
- **`dashboard-carousel.tsx`:** still present, unused on the homepage.

Verified at 1440 / 1024 / 768 / 375, short window, reduced motion, light and dark themes; forward/back/fast scroll deterministic; resize across 768 both ways; route `/` → `/approach` → `/` leaves one portal trigger and one pin spacer. Reload always returns to top (Lenis). Perf numbers are from the dev server only — a production check needs the dev server stopped.

## 8. Not included unless asked

- Pointer tilt and the cursor-follow pill glow (section 3).
- Removing or changing the teaser grid.
- Deleting `dashboard-carousel.tsx` or the standalone mode of `cinematic-card.tsx`.
- Updating DESIGN.md. It will be out of date after the build: it describes the tabbed carousel as this section's signature motion and limits page-level motion to four moments.
- New or larger screenshots.
- Shortening the pin from `+=500%` to `+=400%` if the hold feels long.
