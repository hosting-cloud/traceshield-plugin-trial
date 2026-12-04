// usage: node add-motion.mjs <static dir, e.g. public>  -> installs gsap + lenis, copies the kit, prints the markup you need
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const kit = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const pub = resolve(process.argv[2] || 'public');
let app = pub;
while (!existsSync(join(app, 'package.json')) && dirname(app) !== app) app = dirname(app);
if (!existsSync(join(app, 'package.json'))) { app = dirname(pub); execSync('npm init -y', { cwd: app, stdio: 'ignore' }); }
execSync('npm i gsap lenis', { cwd: app, stdio: 'ignore' });
mkdirSync(join(pub, 'vendor'), { recursive: true });
mkdirSync(join(pub, 'assets'), { recursive: true });
const nm = (p) => join(app, 'node_modules', p);
cpSync(nm('gsap/dist/gsap.min.js'), join(pub, 'vendor/gsap.min.js'));
cpSync(nm('gsap/dist/ScrollTrigger.min.js'), join(pub, 'vendor/ScrollTrigger.min.js'));
cpSync(nm('lenis/dist/lenis.min.js'), join(pub, 'vendor/lenis.min.js'));
cpSync(join(kit, 'motion.js'), join(pub, 'assets/motion.js'));
cpSync(join(kit, 'motion.css'), join(pub, 'assets/motion.css'));
writeFileSync(join(pub, 'assets/js.js'), "document.documentElement.classList.add('js');setTimeout(function(){var d=document.documentElement;if(!d.classList.contains('m-ready'))d.classList.remove('js')},3000);\n");
writeFileSync(join(pub, 'assets/motion-boot.js'), "import { initMotion } from '/assets/motion.js';\ninitMotion();\n");

console.log(`Motion kit installed in ${pub} (vendor/, assets/). Do this on EVERY page of the site:

<head>: <script src="/assets/js.js"></script>   (external file: apps with a Content-Security-Policy block inline scripts)
        <link rel="stylesheet" href="/assets/motion.css">
end of <body>: <script src="/vendor/gsap.min.js" defer></script><script src="/vendor/ScrollTrigger.min.js" defer></script><script src="/vendor/lenis.min.js" defer></script><script type="module" src="/assets/motion-boot.js"></script>
(drop the lenis line on one-screen pages)

Attributes (all gated for reduced motion, content is visible without JS):
 data-m="hero"      first-screen container: h1 mask reveal, then data-m-rise items, data-m-media clip wipe. Each h1 line in <span class="line">.
 data-m="reveal"    below-fold block rises in (data-m-stagger = children one by one). Use as small craft, not on every block.
 data-m="count"     element whose text holds a number: counts up once.
 data-m="magnetic"  main button follows the pointer.
 data-m="parallax-img"  <img> inside a sized wrapper drifts 6%.
SET PIECES: 2-3 per page, a different set on each page. Plan them from the business (what would this business SHOW if the visitor could watch it work?):
 data-m="sequence"  LIVE DEMO of the product or object (a window, receipt, schedule, phone, order ticket) that plays by itself in a loop while on screen.
     <div class="demo" data-m="sequence" data-gap="1.1" data-hold="2.4"><div data-m-bar class="bar"></div>
       <div data-m-step class="row">Row text</div> ... <div data-m-pop data-m-step class="toast">Popup that appears at its step</div></div>
     Each step gets data-s="idle|active|done": style [data-s="active"] (accent), [data-s="done"] (check/strike), idle is dimmed automatically. Use real names, prices, times from the prompt.
 data-m="journey"   PINNED CHAPTER STORY (desktop): <section data-m="journey"><div data-m-chapters><div data-m-chapter>step 1</div><div data-m-chapter>step 2</div>...</div> + a visual (dial, rail, drawing) driven by the section's [data-step="2"] and --p (0..1), e.g. rotate: calc(var(--p) * 270deg). At most one per page.
 data-m="words"     a statement paragraph that fills in word by word as you scroll.
 data-m="path"      <div data-m="path"><svg viewBox=...><path d="..." stroke=.../><g data-m-follower>marker</g></svg></div> : line draws and marker travels on scroll (route, timeline, a day in the life).
 data-m="strip"     pinned horizontal strip of cards (desktop); first child or data-m-track holds the items. At most one per page.
 data-m="draw"      svg paths drawn by scroll. data-m="marquee" last resort.
Site shape: home page 7-10 sections (8-12 screens), plus 3-4 more pages (services/menu, about, contact/booking, one per main offering) with one shared header/footer, each with its own first screen. Never ship a single short page unless the user asked for one.
Then run check-tells.mjs; it flags short sites and missing set pieces.`);
