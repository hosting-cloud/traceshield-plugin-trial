# Motion

## Motion kit (use this first on Persuade pages)
Copy `assets/motion.js` and `assets/motion.css` next to the page, add the head script, then call `initMotion(gsap, ScrollTrigger)` (bundler or import map) or `initMotion()` (gsap loaded as globals from `/vendor/`). Head script: `<script>document.documentElement.classList.add('js');setTimeout(function(){var d=document.documentElement;if(!d.classList.contains('m-ready'))d.classList.remove('js')},3000)</script>`, plus `<link rel="stylesheet" href="/assets/motion.css">`.
Set pieces (2-3 per page, different on each page): 
- `sequence` (container; children `data-m-step`, optional `data-m-pop` for toasts/popups that appear when their step starts, `data-m-bar` progress line; `data-gap` seconds per step, `data-hold` pause). Plays on a loop while on screen and sets `data-s="idle|active|done"` on each step: style those states yourself (active = accent border, done = check, idle = dim; popups pop in). Build the demo as a faithful mini UI of the product or object with real names/prices/times from the prompt.
- `journey` (section; chapters in a `data-m-chapters` wrapper, each `data-m-chapter`). Desktop only: pins while chapters cross-fade; sets `data-step="1..n"` and `--p` (0..1) on the section, so a dial, rail, drawing or illustration can change with `[data-step="2"] .x{...}` or `rotate: calc(var(--p) * 270deg)`. Without JS or on phones the chapters are a normal stacked list.
- `words` (a statement paragraph): words fill from dim to full as you scroll. Not for Hebrew/Arabic headlines longer than a sentence.
- `path` (wrapper around an inline `<svg>` with a `<path>`, optional `<g data-m-follower>` inside the svg): the line draws and the marker travels along it on scroll. Route, timeline, journey of a parcel, a customer's day.
Also: `lenis`: `import Lenis from 'lenis'` and pass it as the 4th argument `initMotion(gsap, ScrollTrigger, document, Lenis)` for smooth scroll on long sites (pointer devices, motion allowed only).
Attributes: `data-m="hero"` (first-screen container: h1 mask reveal, then `data-m-rise` items, `data-m-media` clip wipe), `reveal` (below the fold; `data-m-stagger` for children), `draw` (svg/path drawn by scroll), `strip` (desktop pinned horizontal strip; first child or `data-m-track` holds items), `count` (plain number text), `marquee` (last resort; `margin-inline-end` on items, not `gap`), `magnetic` (button), `parallax-img` (img in a sized wrapper). Everything is reduced-motion gated, below-fold content never starts hidden, no pins under 768 px, RTL aware. The recipes below are the manual versions.

Feedback is CSS. On marketing pages, GSAP carries the crafted moments (below). Operate and Read stay quiet.

## Always
- Feedback 150-200 ms on hover, press, focus, open/close. Animate only `transform` and `opacity` (plus `clip-path` for image reveals). Never width/height/top/left/margin.
- Easing: `cubic-bezier(.2,.7,.2,1)` for entrances, `ease-out` for feedback.
- Content must be visible without JS and without motion. Never set hero text to `opacity:0` in plain CSS; hide only inside the animation's own keyframes (`backwards` fill) or inside `@media (prefers-reduced-motion: no-preference)`.
- Avoid a flash before reveals: a tiny inline script in `<head>` sets `document.documentElement.className='js'`; CSS `@media (prefers-reduced-motion:no-preference){.js .reveal{opacity:0}}` hides only then, and GSAP `gsap.to` reveals it. Keep GSAP loaded with `defer`, and add a 3 s `setTimeout` that removes the class as a fallback.
- `@media (prefers-reduced-motion: reduce)`: no animations or transitions except instant state changes; keep a visible focus ring.
- "No animations": remove every transition and animation.

## Persuade pages
- Load sequence <= 600 ms total: heading, subline, button staggered 80-120 ms, 12-20 px rise.
- Scroll moment (optional, one per page): an image reveal, a counter, or a sticky booking bar. Use CSS scroll-driven animation only as enhancement:
  @supports (animation-timeline: view()) { .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 40%; } }
  (Chrome/Edge 115+, Safari 26+; Firefox ignores it, so the default state must already be visible.)
- Counters: animate a registered `@property --n` integer, or a few lines of JS; do not add a library.

## Operate and Read
Feedback only (<= 200 ms). No entrances, no scroll effects, no loops.

## Banned
Fade-up on every section, parallax text, scroll-jacking, ScrollSmoother, scroll snapping, infinite decorative loops (one slow marquee allowed, paused for reduced motion), the same entrance on every block, animating on mount in lists and tables.

## GSAP: the default for marketing pages with motion level 2-3
Use GSAP on Persuade pages (landing, business site, portfolio) unless the user turned motion off or the page is Operate/Read. It is what makes a page feel crafted, so use it with intent, not as decoration. Pick 2-3 distinct moments, each different from the others:
- Hero timeline: headline split by words, then subline, button and image entering in one sequence (0.8-1.2 s total, different ease per element).
- A scroll story: a pinned or scrubbed section that changes as you scroll (steps of a process, a before/after, a product detail), 1 per page.
- Below-the-fold content must stay visible without scrolling to it (full-page screenshots, link previews, print and fast scrolls show it as is). Scroll reveals move content with `y`, a `clip-path` wipe or a count-up, and never start at `opacity:0` or `autoAlpha:0`; only the hero (first screen) may fade in on load.
- Staggered reveals with variety: images clip-path wipe, cards rise with a stagger, numbers count up. Never the same fade-up on every block.
- Small craft: a magnetic or follow hover on the main button, an image that drifts slightly on scroll (3-6%), a marquee of real logos or reviews the user gave.
Every moment must serve the content. Cut it if it hides text, delays the button, or shifts layout.
- Install: `node ${CLAUDE_SKILL_DIR}/scripts/add-motion.mjs <static dir>` downloads the files (no npm); for a bundled app `npm i gsap` (all plugins free, no token). React: `@gsap/react` with `useGSAP`. Do not install the gsap-skills package into the user's project; this file is enough.
- Size (gzip): core 28 KB, + ScrollTrigger 46 KB, + SplitText 49 KB; cap 55 KB, about 120 KB of JS for the whole page. Import only what you use; load it only on that page.
- Wrap everything in `gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", ...)`; reduced-motion users get the final state, no animation. No GSAP calls during SSR. Use a lighter version on narrow screens: no pins on phones under 768px, fewer staggers.
- Pitfalls: ScrollTrigger only on top-level tweens or timelines, never on a child inside a timeline; `scrub` or `toggleActions`, not both; no `markers`; call `ScrollTrigger.refresh()` after fonts load; set start states with `gsap.from` / `autoAlpha` inside the media block only, so content shows if JS fails; keep the main button outside any group that starts hidden. Split text by words, never characters, and not at all for Hebrew/Arabic; in RTL flip horizontal motion.
- Never ScrollSmoother or scroll snapping. Smooth scroll only through the kit's Lenis option.
- Hero timeline:
  import { gsap } from "gsap";
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero h1", { y: 24, autoAlpha: 0, duration: 0.8 })
      .from(".hero p", { y: 16, autoAlpha: 0, duration: 0.6 }, "-=0.4")
      .from(".hero .cta", { y: 12, autoAlpha: 0, duration: 0.5 }, "-=0.3")
      .from(".hero .media", { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "power2.inOut" }, 0.1);
  });
- Pinned scroll story (desktop only):
  import { ScrollTrigger } from "gsap/ScrollTrigger"; gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".story", start: "top top", end: "+=150%", pin: true, scrub: 0.6 } });
    tl.from(".story .step-2", { autoAlpha: 0, y: 40 }).from(".story .step-3", { autoAlpha: 0, y: 40 });
  });
- Count-up once when visible:
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    const o = { v: 0 };
    gsap.to(o, { v: 14, snap: { v: 1 }, duration: 1, ease: "power1.out",
      scrollTrigger: { trigger: "#stat", start: "top 80%", once: true },
      onUpdate: () => (stat.textContent = o.v) });
  });

## Effect recipes (pick the signature moment from here; all inside the matchMedia block above, below-fold never starts at opacity 0)
- Marquee/ticker (the most overused signature; choose it only if no other recipe fits, and never together with a ruled-list-and-green-band page): duplicate the row, `gsap.to(".track", { xPercent: -50, repeat: -1, ease: "none", duration: 30 })`; real content only (customers, items, places, prices); RTL: flip the sign.
- Mask headline reveal: wrap each line in `overflow:hidden`, then `gsap.from(".line > span", { yPercent: 110, duration: 1, stagger: 0.08, ease: "expo.out" })` (words or lines, never characters).
- Image reveal: `gsap.from(".img", { clipPath: "inset(0 100% 0 0)", duration: 1.1, ease: "power3.inOut", scrollTrigger: { trigger: ".img", start: "top 85%", once: true } })` plus an inner `scale 1.15 -> 1`.
- Horizontal strip (desktop only): pin a wrapper, `gsap.to(".strip", { x: () => -(strip.scrollWidth - innerWidth), ease: "none", scrollTrigger: { trigger: ".wrap", pin: true, scrub: 0.5, end: () => "+=" + strip.scrollWidth, invalidateOnRefresh: true } })`; under 768px stack the items.
- Kinetic headline: on scroll, `gsap.to(".big", { xPercent: -15, scrollTrigger: { trigger: ".big", scrub: 0.6 } })` for one oversized line; keep it readable at rest.
- Magnetic button / hover follow: `quickTo` on mousemove within the element (x, y at 0.25 strength), reset on leave; pointer devices only.
- Draw-on line or route: SVG `stroke-dasharray` set from `getTotalLength()`, scrub the `strokeDashoffset` to 0 along the page.
- Hover swap on list rows: the row's image or detail slides in with `clip-path`; pointer devices only.
Choose one that fits the thesis; do not stack more than two.
