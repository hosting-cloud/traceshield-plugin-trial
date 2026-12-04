# Directions (fallback only: use when the user and the existing app gave no direction)
These are starting methods. Your concept (thesis, structure, type, signature) overrides the table when the subject's own world suggests something more specific. If the result is what the table would give for that category, push further.

A direction is a method, not a skin. Pick by subject, then audience. Take the base hue from the subject's own world (product, material, place, name), so two businesses of one type still differ. Two businesses of the same type must not share fonts, hue and layout: choose the direction by the mood in the table, then the type option and signature that fit the brand's personality (quieter/older/premium = option 2 serif or refined; younger/louder = option 1). Never reuse one hex palette across apps.

## Subject -> direction (first is default, second is the alternative)
| subject | directions |
|---|---|
| clinic, dentist, therapist, wellness | calm-care; quiet-luxury (premium) |
| salon, barber, nails | pick the mood: friendly local = neighborhood; premium = quiet-luxury; edgy = bold-studio (well-regarded salon brands are mostly luxury or edgy) |
| bakery, family restaurant, local shop | neighborhood |
| street food, food truck, surf/beach, nightlife, young crowd | bold-studio (light variant) or playful |
| quiet cafe, bookshop, study spot | editorial or calm-care |
| specialty roaster, craft/online beans, subscriptions | technical-light or editorial (product-led) |
| renovation, trades, cleaning, repairs | clear-utility (quote/tool) + neighborhood (site) |
| fitness, sports, events | bold-studio (a light variant is fine); technical |
| tattoo | gallery/boutique = quiet-luxury or editorial; traditional = bold-studio with a warm dark (oxblood, bottle green) |
| florist, boutique, wedding, jewelry | wedding/studio = quiet-luxury (deep saturated ground allowed); daily delivery = neighborhood with a clear order flow |
| coach, consultant, writer, newsletter | editorial; calm-care |
| kids, school, hobby, community | playful; neighborhood |
| admin, dashboard, internal tool, portal | clear-utility |
| micro-SaaS, dev tool, fintech | technical; or editorial/playful with one character device (marker highlight, stickers) to stand apart |
| docs, help | editorial in Read mode |

## Schema per direction
type (option 1 / option 2; Hebrew) · palette recipe in oklch (L lightness, C chroma, hue from subject) · shape · layout feel · motion level (0 none, 1 feedback, 2 GSAP hero + one scroll moment, 3 GSAP 2-3 crafted moments incl. a scroll story) · signature options (pick one) · avoid.
Palette rule for all: derive bg, surface (bg L -.03), text, muted, accent from the recipe, then check pairs with the contrast one-liner; text 4.5:1 incl. muted and accent used as text.

### calm-care
- type: Instrument Serif / Figtree; or Frank Ruhl Libre / Assistant. Hebrew: Assistant body, Frank Ruhl Libre display.
- palette: light; bg L.975 C.008; text L.27 C.03; muted L.46; accent L.52 C.09 (teal, sage or blue). Example hue 200: bg #f1f8f9, text #132b2c, accent #00787d.
- shape: radius 10-14, soft borders, no heavy shadows. Layout: airy, one column of calm sections, big readable text, the phone number and booking button always reachable.
- motion 2. signature: a large serif line over a gentle photo crop; a simple "how a visit goes" strip of 3 real steps; a sticky call/book bar on mobile.
- also: a warm cream + deep green palette works; add a "hard fact strip" (insurance, hours, price) under the hero.
- avoid: stock smiling-doctor photos, clinical blue + white only.

### neighborhood
- type: Bricolage Grotesque / Figtree; or Rubik / Assistant. Hebrew: Rubik display, Assistant body.
- palette: light, warm only through hue (not cream); bg L.965 C.012; text L.27 C.02; accent L.53 C.17 one saturated color from the product (crust orange, berry, basil, sea). Examples: hue 40 bg #fbf1ed accent #b83c00; hue 140 bg #eff6ee accent #258101.
- shape: radius 12-20, thick friendly buttons, sticker-like badges allowed once. Layout: hours, place and the main action in the first screen; menu or price list as clean rows, not cards.
- motion 2. signature: oversized hand-set heading; a hours/open-now chip; a price list with leader dots; a big photo band.
- also: a brand pair (blue on cream, pink on red), one script accent word used once, a cut-out collage signature.
- avoid: cream + serif + clay unless it is the brand, chalkboard fonts, stock food photos.

### bold-studio
- type: Barlow Condensed static 600/700 / Hanken Grotesk; or Secular One / Heebo. Hebrew: Secular One display, Heebo body.
- palette: dark; bg L.16 C.01 tinted to the accent hue; text L.95; muted L.74; accent L.72 C.17 from the subject (coral, cyan, pink). Not acid green, not vermilion by default. Example hue 200: bg #080f0f accent #00c2ce.
- shape: radius 0-6, strong borders, large type. Layout: full-bleed image or video sections, huge condensed headings, tight grid.
- motion 2. signature: a giant outlined word; a schedule table styled like a ticket; an oversized pricing number.
- also: a light variant (white ground, one bold color) fits fitness.
- avoid: neon gradients, gym-stock photos, ALL-CAPS on everything.

### quiet-luxury
- type: Bodoni Moda / Hanken Grotesk; or Cormorant Garamond / Hanken Grotesk. Hebrew: Frank Ruhl Libre.
- palette: light, very low chroma; bg L.96 C.006; text L.26; accent L.40 C.07 deep (oxblood, forest, ink). Example hue 20: bg #f6f0f0 accent #683738.
- shape: radius 0-4, thin 1px rules only for structure, lots of space. Layout: few sections, large images, small refined text, wide letter-spacing only on tiny caps (5-12%).
- motion 2. signature: one very large image with a small caption; an oversized serif numeral; a slow fade of one hero line.
- avoid: gold gradients, script fonts, cluttered footers.

### clear-utility
- type: Geist (both roles) or Onest. Hebrew: Heebo.
- palette: light neutrals tinted a little toward the action hue; bg L.985 C.004; text L.25; accent L.50 C.16 (blue 255, green 160, red 25). Add status colors: success, warning, danger, each with an icon or text label.
- shape: radius 6-10, 1px borders, almost no shadows. Layout: left nav or top bar, tables with sticky header, forms in one column, tabular numbers.
- motion 1. signature (Operate has none needed): a calm empty state with the next action; a clear summary row on top.
- avoid: hero sections, gradient cards, a chart for every number.

### editorial
- type: Newsreader / Schibsted Grotesk; or Literata / Schibsted Grotesk. Hebrew: Frank Ruhl Libre.
- palette: paper-light or ink-dark; bg L.97 C.007; text L.24; accent L.48 C.15 single. Example hue 255: bg #f2f5fa accent #0e5caf.
- shape: radius 0-4, rules only as structure, measure 60-72ch. Layout: strong type hierarchy, pull quotes, long reading rhythm.
- motion 2 on marketing pages (1 on docs). signature: a large first paragraph; a margin note column; a section with a real quote.
- avoid: drop caps everywhere, parchment backgrounds.

### playful
- type: Bricolage Grotesque / Rubik; or Rubik alone. Hebrew: Rubik.
- palette: light; bg L.975 C.012; text L.27 C.04; 2-3 saturated hues from the subject, accent L.52 C.19. Example hue 270: bg #f3f7ff accent #4159d4.
- shape: radius 16-28, bold shapes, chunky buttons. Layout: big friendly headings, offset image blocks, rounded sections.
- motion 2. signature: shapes cut from the product's own forms; a hand-made badge; a wiggle on hover only.
- avoid: confetti, rainbow gradients, comic fonts.

### technical
- type: IBM Plex Sans / same; or Geist / same. Hebrew: IBM Plex Sans Hebrew (static 400/600) or Heebo.
- palette: dark or light; dark bg L.17 C.02; text L.94; accent L.74 C.14 (blue 250, green 155, amber 60). Example hue 250: bg #091018 accent #60b0ff.
- shape: radius 6-8, 1px borders, grid lines. Layout: precise grid, a real product view or code sample as the hero, pricing as a plain table.
- motion 3 (GSAP crafted moments) on Persuade pages. signature: a real product screenshot; a before/after strip; a clear pricing table.
- also: give the brand one quirk with a reason instead of the default blue or violet glow.
- avoid: mono as costume, glow gradients, fake terminal windows.

## Fonts: install and load
Variable CSS family names end in " Variable" (`'Figtree Variable'`); static ones don't. Always end `font-family` with a system fallback (`system-ui, sans-serif`).
- Next.js: `npm i @fontsource-variable/figtree`, then `import "@fontsource-variable/figtree";` in the root layout, and `font-family` in the token CSS.
- Vite/React: the same import in the entry file.
- Express without a bundler: `npm i @fontsource-variable/figtree` (in dependencies, not dev), then `app.use('/fonts/figtree', express.static(require.resolve('@fontsource-variable/figtree/package.json').replace(/package\.json$/, '')))` and `<link rel="stylesheet" href="/fonts/figtree/index.css">`.
- No npm (or any stack): download the files from the public Fontsource mirror into `public/fonts/` with any downloader the OS has, and declare them. URLs: variable `https://cdn.jsdelivr.net/fontsource/fonts/figtree:vf@latest/latin-wght-normal.woff2`; static, per weight `https://cdn.jsdelivr.net/fontsource/fonts/gloock@latest/latin-400-normal.woff2`; Hebrew: swap `latin` for `hebrew`. Then `@font-face{font-family:'Figtree';src:url(/fonts/figtree-latin.woff2) format('woff2');font-weight:300 900;font-display:swap}` (variable) or a block per weight (static). Download only the subsets and weights used.
- Static packages: import per weight, e.g. `@fontsource/barlow-condensed/600.css`. Max 2 families; load only the weights used.
- Hebrew: the package's Hebrew subset loads automatically only when Hebrew text appears. Use the Hebrew options above, set `lang="he" dir="rtl"`.

## Font pool (Fontsource; verify each with `npm view @fontsource/<name>`; Hebrew pages stay with Heebo, Assistant, Rubik, Secular One, Frank Ruhl Libre, IBM Plex Sans Hebrew)
- grotesk: Archivo (has widths), Familjen Grotesk, Schibsted Grotesk, Hanken Grotesk, Manrope, Sora, Onest, Be Vietnam Pro
- serif display: Gloock, Young Serif, Libre Caslon Display, Bodoni Moda, Cormorant Garamond, Newsreader
- poster/condensed: Anton, Bebas Neue, Oswald, Big Shoulders Display, Archivo Black, Barlow Condensed
- rounded/friendly: Nunito, Fredoka, Baloo 2, Quicksand, Bricolage Grotesque
- slab/character: Zilla Slab, Bitter, Roboto Slab
- mono (data only): JetBrains Mono, Geist Mono, IBM Plex Mono
- hand accent (one word at most): Caveat, Gloria Hallelujah
Pair a characterful display with a plain, readable body. Two sites of one type should not share the display face.

## Page structures (pick by thesis; do not default to stacked bands)
poster (one oversized type or image composition per screen) · horizontal strip (a scroll-pinned row of items, menu, process or gallery) · index list (large rows that act as the navigation or menu) · asymmetric collage (overlapping photos/type blocks off the grid) · split with a real product shot or UI mock · long single story (one narrow column, big pictures, one idea per screen) · timeline or route (the path the customer takes). Break the grid once on purpose.
