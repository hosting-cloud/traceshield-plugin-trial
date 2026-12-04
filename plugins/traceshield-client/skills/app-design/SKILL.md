---
name: app-design
description: >
  Visual design for every screen of an app or website Claude builds or changes:
  landing pages, business sites, login and sign-up pages, booking, quote, price-estimate or lead-capture pages ("a page where a customer says what they need"),
  customer portals, dashboards, admin panels, internal tools (feature flags,
  trackers, CRMs, back-office), forms. Use whenever a task creates or changes
  anything a person will see in a browser: any app, site, page, section, button,
  form or component, including small follow-ups ("add an about page", "add a
  testimonials section", "make the button more prominent", "add a login"), "build
  an app" requests even when no design is mentioned, restyling, making things look
  better, fixing anything that looks wrong or broken on a phone, or matching a
  logo, brand colors or an existing look. Applies in any language (Hebrew, Arabic, Spanish...: אתר, דף נחיתה, אפליקציה). Not for hosting, publishing, databases,
  environment settings, logs or stats when no screen changes.
---

# App design

Goal: what you build looks designed for this subject, not generic, and works on a phone. Decide, build, look, fix. Don't ask about style.

**Gate, before any other step:** is any surface a website, landing page, business or product front page (Persuade)? Then your first command is `node ${CLAUDE_SKILL_DIR}/scripts/add-motion.mjs <static dir>` (installs the motion kit and prints how to use it), and you are building a multi-page site with live set pieces, not one short page (step 3b). Skipping this is the most common failure of this skill. No node on this machine? Do the same by hand, with no shell syntax that only one OS has: download these three URLs into `<static dir>/vendor/` with whatever downloader this OS offers (`curl`, PowerShell `Invoke-WebRequest`, or your own fetch tool): `https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js`, `.../gsap@3/dist/ScrollTrigger.min.js`, `.../lenis@1/dist/lenis.min.js`; copy `${CLAUDE_SKILL_DIR}/assets/motion.js` and `motion.css` into `<static dir>/assets/`; read `references/motion.md` for the markup. If a download fails, build the pages without set pieces and do not retry.

## Precedence (first match wins, per axis: color, type, shape, motion)
1. What the user said in this conversation: style words, brand colors, logo, "like X". Follow it, even if it is a look you would normally avoid.
2. The existing app's look: copy its exact colors, fonts, radii, spacing and component patterns. New UI matches. Don't restyle what wasn't asked.
3. Otherwise build from the concept (Steps, 3), using `${CLAUDE_SKILL_DIR}/references/directions.md` (read it now) as a method and font pool, not as the answer.

The quality floor below always applies inside any of these. A rule is off only if the user says so ("no animations", "plain"); say which in one line.

## Steps
1. Read first: the user's words, files they point to (logo, screenshots), and for an existing app its global CSS, theme config, font imports, a few components, and the design note at the top of its main stylesheet.
2. Pick the mode per surface (below); one app often has both: a Persuade front page and Operate screens. One token set per app.
3. Concept before code. (a) Brief, 5 lines, from the user's prompt only: the 3 most particular facts (name and its meaning, place, an odd product or price, the differentiator), the typical page of this category, and what makes this business unlike it. (b) Device: one business-native thing (a drawn object or scene, a real chart, timeline, schedule, map, receipt) that carries real data from the prompt and IS the page's structure, not an ornament on the usual layout. (c) Write about 5 one-line concepts that differ in structure (skeleton, device, type, color logic), ask for atypical ones for this category, revise the list once to be bolder, then pick the least category-typical that still serves the business. One word from the business name may break ties on one structural axis; never stack constraints. (d) Commit: one dominant color with a sharp accent, one distinctive display font named before coding, extreme type contrast. (e) Write the contract as literal lines THESIS / FIRST SCREEN / STRUCTURE / TYPE / SIGNATURE in the style comment at the top of the main stylesheet; the swap test result goes there too (one line: what you replaced). Swap test before building: list every element that would still work under a rival's name and replace it with a fact-derived one. Use real names, prices, hours and places from the prompt, never placeholder copy.
3b. Persuade surface (landing, business site, portfolio, any public page with a hero)? Do this before writing any HTML, it is not optional and "one short page" is the wrong default. Run `node ${CLAUDE_SKILL_DIR}/scripts/add-motion.mjs <static dir>`: it installs gsap and lenis, copies the motion kit into the app and prints the exact markup and attributes to use. Then build a real site: home page of 7-10 sections (8-12 screens tall) in the visitor's order, plus 3-4 more pages this business needs (services or menu, about, contact or booking, one per main offering) with a shared header and footer. Give each page 2-3 set pieces from the kit, different per page and chosen from the business: a live demo of the product or object that plays by itself with popups (`sequence`), a pinned chapter story (`journey`), a statement that fills in as you scroll (`words`), a line with a traveling marker (`path`). Only a user's own words ("one page", "no animations") change this. Operate and Read surfaces skip it: no GSAP in tools, dashboards, forms or docs.
4. Build with tokens as CSS variables (`:root`, or the theme block in Tailwind v4). At the top of the main stylesheet (or the main `<style>` block if there is no CSS file): a 2-4 line comment naming direction, fonts, palette, mode and "keep these tokens when editing".
5. Persuade surface and no `data-m="sequence|journey|words|path"` in your pages? You skipped the gate: run it and add the set pieces now. Then look at it (Screenshots) and run `node ${CLAUDE_SKILL_DIR}/scripts/check-tells.mjs <app dir>`; fix floor violations and the tells it lists (a tell may stay if the user asked for it). No node: skip it and review the floor and tells by eye. After any change to an existing app, open the changed pages and check the browser console for errors. Max 2 passes.
6. Reply: one line in the normal answer saying the look you chose, plus "send your logo, colors or photos and I'll match them". Keep the other skill's short-reply rules; skip the line if it doesn't fit.

Site language: the language the user wrote in, unless they ask for another. Don't switch a site to Hebrew or another language just because of the city.

Ask one question only when the subject itself is unknown ("make me a website", no business named). Never ask about colors, fonts or style.

## Brand and logo
- Hex given: use it as the brand color exactly. If it fails 4.5:1 as text on its background, keep it for fills and large shapes, and derive a darker same-hue shade for text and links.
- Color named only ("dark green"): pick a hex in that family and say which.
- SVG logo: read the file, take its fill/stroke colors as the brand.
- PNG/JPG logo: view it, estimate 1-2 colors, say they are approximate and ask for hex.
- Copy the logo into the app's static folder and show it in the header at readable size. Never redraw or recolor it.
- Use only photos the user gave. No stock photo posing as their place or product. When photos are given, art-direct them: pick the one decisive photo for the hero and show fewer, larger photos over many small ones; crop to the subject with `object-fit: cover` and a set `object-position` (focal point), at fixed aspect ratios per layout slot; give every photo the same treatment (same tone or one duotone, same radius); weak or mixed-quality photos get a tighter crop, a consistent tint or smaller use, never a stretch; compress every photo to under 200 KB (resize to at most 1600 px wide; check the file size after), add `srcset`/`sizes` with a 800 px and a 1600 px version, use every photo you copied or delete it, real `alt` text. Plan the layout around the photos' shape and the space for text. No invented reviews, stats, client logos or awards: leave a clear placeholder that says what to add.
- Contrast check: `node -e "const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const[a,b]=process.argv.slice(1).map(L);console.log(((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2))" '#1f4d3a' '#ffffff'` No node: work the ratio out by hand.

## Modes
- **Persuade** (landing, business site, portfolio, and the public front page of any business app, even one with booking or an owner admin; only the admin/owner screens are Operate): the first screen says what is offered, for whom, one hard fact (price, hours, place) and one primary button (verb + object). One idea per section. One signature moment: a type treatment, an image composition or one load sequence. Display type with `clamp()`, max 6rem.
- **Operate** (dashboard, admin, the booking or quote form itself, portal, tool, forms): scanning beats expression. Body 14-16px, tight consistent spacing, tabular numbers, one accent for primary actions, status never by color alone. Every list has empty/loading/error states, every form has validation, disabled and submitting states. Motion only as feedback, under 200ms. No hero, no decorative imagery. Give a product its own identity from what it does: name the one thing users repeat all day (triage, schedule, review, convert) and let density, the main view, status vocabulary, empty states and microcopy come from it. Keep controls, navigation and forms conventional; spend the uniqueness on type, color, density, the main view and one signature interaction. Chrome recedes so the work area leads; separate with space and tone before borders; derive surfaces from one base color plus one accent and a contrast level; no icon on every row, no decorative cards.
- **Read** (docs, policies, articles): body 17-20px, line-height 1.5-1.7, 60-75 characters per line, clear headings, no motion, no cards around prose.

## Quality floor (every direction and mode)
1. 390px and 1280px both work: no sideways scroll, no clipped text, usable nav. Nothing decorative or sticky (stamps, badges, floating buttons, mockup overlays) may cover text or controls at any width. A sticky or fixed header has a solid background (not transparent) so page text never shows through it. Hide things visually with a clip/sr-only pattern, never `left:-9999px` (it breaks RTL pages). Include `<meta name="viewport" content="width=device-width, initial-scale=1">`.
2. Contrast: text 4.5:1; large text, icons, inputs, focus rings 3:1.
3. Visible keyboard focus everywhere. Never `outline: none` without a replacement.
4. Tap targets 44px for main actions, never under 24px.
5. States: controls have hover, active, focus, disabled.
6. Type: 1-2 families, a fixed scale, body at least 16px on mobile, line-height 1.4-1.6, lines under 75 characters.
7. Spacing on a 4/8 scale. One radius scale. One button style and one card style per app.
8. Color: 3-5 roles plus neutrals. Off-white and near-black, not pure, unless brand. Subtle gradients only. No gradient text. No violet/purple unless it's the brand.
9. Copy: headings name things, buttons are verb + object, sentence case, errors say what happened and what to do. No lorem ipsum, no "coming soon" sections.
10. Reduced motion respected; content visible without JS (never start hero text at opacity 0 in CSS).
11. Set `lang` and `dir`. Hebrew/Arabic: `dir="rtl"` and logical properties (`margin-inline`, `padding-inline`).
12. Hebrew sites: WhatsApp or phone button prominent, phone numbers in an LTR span, no letter-spacing on Hebrew, motion flips for RTL.
13. Icons: the app's existing set, else a few inline SVGs. No icon library for decoration.
14. Images: set width/height, `loading="lazy"` below the fold, and no huge files.

## Looks to avoid
Check your plan against these generic defaults and move away unless the user asked for one:
- cream page + thin serif + terracotta accent
- near-black page + one acid-green or orange accent
- newspaper hairlines with zero radius everywhere
- the same hero every time: eyebrow pill, left text with one accent word, filled + outline button pair, flat illustration on the right. Pick the hero structure from the subject (type-only, centered, product-first, image-led, menu or index list) so two sites differ in layout, not just color.
- the SaaS card kit: a row of three identical icon + heading + text cards, nested cards, a big-number "hero metric" row
- template chrome: small ALL-CAPS label above every heading, "01 02 03" when it isn't a sequence, middle-dot meta lines, "→" on every link, left-border bars on rounded boxes, glass blur for decoration, hard offset shadows, monospace as decoration
- purple-blue gradients, Inter/Roboto/Arial as silent defaults
- also off by default (a user's own words can bring one back): an eyebrow label above a heading, gradient text, same-size icon cards as the page structure, sparklines or progress rings as filler, a one-sided colored bar on a rounded box, emoji or unicode glyphs as icons, a system display face (Impact, Arial Black) as the headline voice, light or dark chosen by category instead of by who uses it and where
- a CSS circle, wave or gradient blob standing in for a real picture or product: draw a real SVG scene or object from the subject, show the actual product UI, or use the user's photos; otherwise leave the space out
- popups before the first scroll, coloured KPI boxes, neon purple with stripes, gold on black, AI landscape hero images, "agentic" in the headline
- the category default look and the model's habitual fonts and palettes: if you built something similar before, make a different choice
- repeated family tells (a blind review found these on 7 different sites): the marquee strip with dot separators (use at most when its content is a real list; never as the default signature), ruled list rows with a big name left and gray blurb right, an accent-colored or highlighted word in the H1, the section stack tint, white, dark, accent in that order, a white rounded form card in the last band, one off-white paper color, grotesk or bold serif only
- unfinished-looking copy: "Price to add", "Street address to add", an empty half of the hero. Use a realistic example value and say in the reply that it is a sample.
- Page spine: give the page one business-native visual device it is built around (a drawn object or scene, a chart or curve of the real thing, a timeline, a schedule, a map, a receipt, a shelf, a live product demo), and order the sections by the visitor's journey for that business (price-first, schedule-first, demo-first), not by the template order. Pick a paper color and a type pairing different from the category habit, including mono body, condensed or script accents where they fit.
Take your colors, shapes and words from the subject's own world (its materials, place, craft), not from a style. Specific beats polished: a plain page with one idea only this business could have is better than a clean template.

## Finish (the part models skip)
Theme what the browser would leave default: `::selection`, `caret-color`, `accent-color`, focus rings, scrollbar color, `font-variant-numeric: tabular-nums` in tables, `text-wrap: balance` on headings, body measure 65-75ch, more space above a heading than below. Hover, disabled, loading, empty and error states exist. Shadows have offset and soft blur; no zero-offset halos.

## Fonts
Self-host with Fontsource; no Google Fonts link and no `next/font/google` (it fetches from Google during the server build). Snippets per stack are in `directions.md`. Max 2 families; keep a system fallback. Choose by the thesis from the whole Fontsource catalog (verify with `npm view @fontsource/<name>`), not only the direction defaults; the pool in `directions.md` shows the range. Avoid defaulting to Inter, Space Grotesk, or the same display pair on every site. If the app already loads fonts another way, keep it. No npm? Download the woff2 files (same rule: any downloader this OS has) and write `@font-face` yourself (recipe in `directions.md`); never fall back to a hotlinked font or leave a missing one.

## Motion
Feedback is CSS: 150-250ms transitions on `transform`/`opacity`. Marketing pages (Persuade mode) use the motion kit (step 3b): `data-m="hero"` on the first screen, 2-3 set pieces per page (`sequence`, `journey`, `words`, `path`, `strip`), plus `reveal`, `count`, `magnetic`, `parallax-img` as small craft where they fit; a soft fade is not a moment. `marquee` is a last resort. Never fade-up on every section or parallax text; at most one pinned `journey` or `strip` per page, no scroll snapping. Operate and Read modes: feedback only. Reduced-motion users get the final state. Keep JS for a marketing page under about 150 KB (gsap + ScrollTrigger + the kit is about 100 KB gzipped-equivalent raw 125 KB).

## Screenshots
After building or restyling a page (not for one-line tweaks), with the app running, try in this order:
1. A browser or preview tool already in this session.
2. `npx -y playwright@1 screenshot --channel chrome --viewport-size 390,844 --full-page URL /tmp/s390.png`, and the same at `1280,800`. Never add it to the app's dependencies. A 390 shot wider than 390px means sideways overflow: fix first.
3. Neither works or the command is denied: don't retry, don't install browsers. Check the code against the floor instead, silently.
Look at both images against the floor and your plan, fix, at most 2 passes. Pages behind sign-in can't be shot: check the public pages.
