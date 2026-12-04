#!/usr/bin/env node
// usage: node check-tells.mjs <app dir>   (prints one line per family tell, max 15; always exits 0)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const root = process.argv[2] || '.';
const SKIP = /^(node_modules|\.git|data|fonts|vendor|dist-cache)$/;
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n), s = statSync(p);
    if (s.isDirectory()) { if (!SKIP.test(n)) walk(p); continue; }
    if (/\.(html?|css|m?js)$/.test(n) && !/\.min\.|gsap|ScrollTrigger|^motion\.(js|css)$/i.test(n) && s.size < 400000) files.push(p);
  }
})(root);

const out = [];
const tell = (name, detail, where) => out.push(`${name}: ${detail}${where ? ' @' + where : ''}`);
const lineOf = (txt, i) => txt.slice(0, i).split('\n').length;
const blank = (s) => s.replace(/[^\n]/g, ' ');

const pages = [], css = [], js = [];
for (const f of files) {
  const txt = readFileSync(f, 'utf8'), rel = relative(root, f), ext = extname(f);
  if (ext === '.css') css.push({ rel, txt });
  else if (ext === '.js' || ext === '.mjs') js.push({ rel, txt });
  else {
    let html = txt;
    html = html.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (m, c, i) => { css.push({ rel, txt: '\n'.repeat(lineOf(txt, i) - 1) + c }); return blank(m); });
    html = html.replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, (m, c, i) => { if (c.trim()) js.push({ rel, txt: '\n'.repeat(lineOf(txt, i) - 1) + c }); return blank(m); });
    pages.push({ rel, txt, html: html.replace(/<!--[\s\S]*?-->/g, blank), tree: parse(html) });
  }
}

function parse(html) {
  const VOID = /^(br|img|hr|input|meta|link|source|path|circle|rect|line|polyline|use)$/i;
  const top = { tag: 'root', attrs: {}, kids: [], text: '', line: 1 };
  let cur = top;
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/g)) {
    const line = lineOf(html, m.index);
    if (m[4] !== undefined) { cur.kids.push({ text: m[4], line }); continue; }
    if (m[1]) { let n = cur; while (n && n.tag !== m[2].toLowerCase()) n = n.parent; if (n?.parent) cur = n.parent; continue; }
    const attrs = {};
    for (const a of m[3].matchAll(/([\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|(\S+)))?/g)) attrs[a[1]] = a[2] ?? a[3] ?? a[4] ?? '';
    const n = { tag: m[2].toLowerCase(), attrs, kids: [], parent: cur, line };
    cur.kids.push(n);
    if (!VOID.test(n.tag) && !m[3].endsWith('/')) cur = n;
  }
  return top;
}
const all = (n, f, acc = []) => { for (const k of n.kids || []) { if (k.tag && f(k)) acc.push(k); all(k, f, acc); } return acc; };
const textOf = (n) => (n.text ?? (n.kids || []).map(textOf).join('')).replace(/\s+/g, ' ').trim();
const cls = (n) => (n.attrs?.class || '').split(/\s+/).filter(Boolean);
const nodes = pages.flatMap((p) => all(p.tree, () => true).map((n) => ({ ...p, n })));

function rules(txt, acc = []) {
  const re = /([^{}]+)\{|\}|([^{};]+;?)/g; // flat scan with a brace stack
  const stack = [];
  let m;
  while ((m = re.exec(txt))) {
    if (m[1]) {
      const sel = m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim();
      const rule = { sel, med: stack.filter((s) => s.sel.startsWith('@')).map((s) => s.sel).join(' '), body: '', line: lineOf(txt, m.index + m[0].length - 1) };
      stack.push(rule); acc.push(rule);
    } else if (m[0] === '}') stack.pop();
    else if (stack.length) stack[stack.length - 1].body += m[2];
  }
  return acc.filter((r) => !r.sel.startsWith('@'));
}
const R = css.flatMap((c) => rules(c.txt.replace(/\/\*[\s\S]*?\*\//g, (x) => blank(x))).map((r) => ({ ...r, rel: c.rel })));
const decl = (r, prop) => r.body.match(new RegExp('(?:^|[;\\s])' + prop + '\\s*:\\s*([^;]+)', 'i'))?.[1].trim();
const vars = {};
R.filter((r) => /:root|^html$|^body$/.test(r.sel)).forEach((r) => { for (const m of r.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) vars[m[1]] = m[2].trim(); });
function rgb(v, d = 0) {
  v = (v || '').replace(/var\((--[\w-]+)[^)]*\)/, (_, k) => (d < 3 && vars[k]) || '');
  let m = v.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
  if (m) { let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  m = v.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);
  return m ? [+m[1], +m[2], +m[3]] : null;
}
const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const sat = (c) => (Math.max(...c) ? (Math.max(...c) - Math.min(...c)) / Math.max(...c) : 0);
const hue = (c) => { const [r, g, b] = c, M = Math.max(r, g, b), d = M - Math.min(r, g, b); return d ? Math.round(((M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360) : 0; };
const kind = (c) => (Math.min(...c) >= 250 ? 'white' : lum(c) > 0.7 ? 'tint' : lum(c) < 0.22 ? 'dark' : 'accent');
const bgOf = (rs) => { for (const r of rs) { const v = decl(r, 'background(?:-color)?'); const c = v && !/gradient|url/.test(v) && rgb(v); if (c) return c; } return null; };

// 1 marquee strips
const mq = R.find((r) => /marquee|ticker/i.test(r.sel)) || R.find((r) => /infinite/.test(r.body) && /translate/.test(r.body));
const mqHtml = nodes.find(({ n }) => /marquee|ticker/i.test(n.attrs.class || '') || n.attrs['data-m'] === 'marquee');
const mqJs = js.find((j) => /repeat:\s*-1/.test(j.txt) && /xPercent/.test(j.txt));
if (mqHtml) tell('marquee strip', 'class ' + (mqHtml.n.attrs.class || 'data-m=marquee'), mqHtml.rel + ':' + mqHtml.n.line);
else if (mq || mqJs) tell('marquee strip', mq ? mq.sel : 'gsap xPercent loop', mq ? mq.rel + ':' + mq.line : mqJs.rel);

// 2 ruled-list rows
const ruled = R.filter((r) => /(^|[\s>.])(li|row|item|entry|line)\b|li\s*\+\s*li|:last-child|:not\(:last/i.test(r.sel) && /border-(top|bottom)\s*:\s*[\d.]+px\s+(solid|dashed)/i.test(r.body) && !/button|nav|th|td|summary|details|input|select/i.test(r.sel));
if (ruled.length >= 2) tell('ruled-list rows', `${ruled.length} hairline row rules, e.g. ${ruled[0].sel}`, ruled[0].rel + ':' + ruled[0].line);

// 3 accent word in h1
for (const { n, rel } of nodes) {
  if (n.tag !== 'h1') continue;
  const hit = all(n, (k) => (/^(mark|em|i|b|strong)$/.test(k.tag) || (k.tag === "span" && (k.attrs.style || (k.attrs.class && !/^(line|w|word|char|dot)\b|m-|split|mask|inner|sr-only|visually-hidden|^sr$/i.test(k.attrs.class))))) && textOf(k).length > 1 && textOf(k).split(" ").length <= 4 && textOf(k) !== textOf(n));
  if (hit.length) { tell('accent word in h1', `<${hit[0].tag}${hit[0].attrs.class ? ' class=' + hit[0].attrs.class : ''}>${textOf(hit[0])}`, rel + ':' + hit[0].line); break; }
}

// 4 hero with two buttons
for (const { n, rel } of nodes) {
  if (!(/hero/i.test(n.attrs.class || '') || n.attrs['data-m'] === 'hero')) continue;
  const b = all(n, (k) => (k.tag === 'a' || k.tag === 'button') && /btn|button|cta|primary|secondary|ghost|outline/i.test(k.attrs.class || ''));
  if (b.length === 2 && cls(b[0]).join() !== cls(b[1]).join()) { tell('hero with 2 buttons', `${cls(b[0]).join('.')} + ${cls(b[1]).join('.')}`, rel + ':' + n.line); break; }
}

// 5 section background sequence tint, white, dark, accent
for (const p of pages) {
  const base = bgOf(R.filter((r) => /^(html|body|:root)$/.test(r.sel))) || [255, 255, 255];
  const secs = all(p.tree, (k) => /^(section|header|footer)$/.test(k.tag));
  const seq = secs.filter((s) => { for (let a = s.parent; a; a = a.parent) if (/^(section|header|footer)$/.test(a.tag)) return false; return true; }).map((s) => {
    const sel = R.filter((r) => r.sel.split(',').some((x) => cls(s).some((c) => new RegExp('\\.' + c + '(?![\\w-])[^\\s>+~]*$').test(x.trim())) || x.trim() === s.tag));
    return kind(rgb(s.attrs.style) || bgOf(sel.filter((r) => !/:hover/.test(r.sel))) || base);
  });
  let i = 0;
  for (const k of seq) if (k === ['tint', 'white', 'dark', 'accent'][i]) i++;
  if (i >= 3) { tell('section bg sequence', seq.join(' > '), p.rel); break; }
}

// 6 one off-white bg + one accent hue
{
  const b = bgOf(R.filter((r) => /^(html|body|:root)$/.test(r.sel)));
  const cols = [...R.map((r) => r.body).join(' ').matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\([^)]*\)/gi)].map((m) => rgb(m[0])).filter((c) => c && sat(c) > 0.4 && lum(c) > 0.1 && lum(c) < 0.9);
  const hues = [...new Set(cols.map((c) => Math.round(hue(c) / 30)))];
  const darkSecs = R.filter((r) => { const c = /background/.test(r.body) && bgOf([r]); return c && lum(c) < 0.22 && !/^(html|body|:root)$/.test(r.sel); }).length;
  if (b && Math.min(...b) < 250 && lum(b) > 0.88 && hues.length === 1 && cols.length >= 2 && darkSecs === 0) tell('paper bg + one accent hue', `bg rgb(${b}), accent hue ~${hue(cols[0])}`);
}

// 7 fonts
{
  const fam = new Set();
  for (const r of R) for (const m of r.body.matchAll(/font-family\s*:\s*([^;}]+)/gi)) m[1].split(',').map((s) => s.trim().replace(/["']/g, '')).filter((s) => s && !/^(var|serif|sans-serif|monospace|system-ui|ui-|-apple|blinkmacsystemfont|segoe|helvetica|arial|georgia|times|inherit|cursive)/i.test(s)).forEach((s) => fam.add(s));
  const pool = /grotesk|grotesque|inter\b|hanken|manrope|dm sans|archivo|schibsted|bricolage|sora|instrument|jakarta|outfit|fraunces|young serif|playfair|dm serif|bodoni|abril|cormorant|caslon|gelasio|newsreader|lora|dm mono/i;
  if (fam.size && [...fam].every((f) => pool.test(f))) tell('fonts only grotesk/serif pool', [...fam].join(', '));
}

// 8 placeholders
for (const s of [...pages.map((p) => ({ rel: p.rel, txt: p.html })), ...js]) {
  const m = s.txt.match(/(price|address|phone|name|photo|logo|text|copy|hours)\s+(to add|goes here)|add (it |them )?here|lorem ipsum|coming soon|\bTBD\b|\[(?:your|add)[^\]]*\]/i);
  if (m) { tell('placeholder copy', JSON.stringify(m[0]), s.rel + ':' + lineOf(s.txt, m.index)); break; }
}

// 9 eyebrow above headings
{
  const upper = new Set(R.filter((r) => /uppercase/.test(r.body) && /^\.[\w-]+$/.test(r.sel)).map((r) => r.sel.slice(1)));
  const hits = nodes.filter(({ n }) => {
    const sib = n.parent?.kids.filter((k) => k.tag), nx = sib?.[sib.indexOf(n) + 1];
    return n.tag && /^(p|span|div|small)$/.test(n.tag) && textOf(n).length < 40 && nx && /^h[1-3]$/.test(nx.tag) && (cls(n).some((c) => upper.has(c) || /eyebrow|kicker|overline/.test(c)));
  });
  const lab = R.find((r) => /uppercase/.test(r.body) && /h[1-3]\s+(small|span)\b/.test(r.sel));
  if (lab && !hits.length) tell('eyebrow label above headings', 'uppercase label inside heading ' + lab.sel, lab.rel + ':' + lab.line);
  else if (hits.length >= 2 || hits.some(({ n }) => /eyebrow|kicker|overline/.test(n.attrs.class))) tell('eyebrow label above headings', `${hits.length}x, e.g. "${textOf(hits[0].n)}"`, hits[0].rel + ':' + hits[0].n.line);
}

// 10 gradient text
{ const r = R.find((r) => /background-clip\s*:\s*text/.test(r.body)); if (r) tell('gradient text', r.sel, r.rel + ':' + r.line); }

// 11 emoji icons in markup
for (const p of pages) {
  const m = [...p.html.replace(/<[^>]*>/g, (t) => blank(t)).matchAll(/[\p{Extended_Pictographic}]/gu)];
  if (m.length >= 2) { tell('emoji as icons', `${m.length}x ${m[0][0]}`, p.rel + ':' + lineOf(p.html, m[0].index)); break; }
}

// 12 left-border bar cards
{ const r = R.find((x) => /border-(left|inline-start)\s*:\s*([3-9]|\d\d)px/.test(x.body) && /border-radius\s*:\s*(?!0)/.test(x.body)); if (r) tell('left-border bar card', r.sel, r.rel + ':' + r.line); }

// 13 three identical icon cards
for (const { n, rel } of nodes) {
  const k = n.kids.filter((c) => c.tag);
  if (k.length !== 3 || !k[0].attrs.class || new Set(k.map((c) => c.attrs.class)).size !== 1) continue;
  const card = (c) => all(c, (x) => x.tag === 'svg' || x.tag === 'img').length + (/\p{Extended_Pictographic}/u.test(textOf(c)) ? 1 : 0) > 0 && all(c, (x) => /^h[2-5]$/.test(x.tag)).length === 1 && all(c, (x) => x.tag === 'p').length === 1;
  if (k.every(card)) { tell('three identical icon cards', 'class ' + k[0].attrs.class, rel + ':' + n.line); break; }
}

// 14 opacity:0 start states without reduced-motion guard
{
  const r = R.find((x) => /(^|[;\s])opacity\s*:\s*0\s*(;|$)/.test(x.body) && /reveal|fade|anim|appear|scroll|in-?view|aos|rise|\[data-/i.test(x.sel) && !/hover|focus|active|disabled|checked|toggle|modal|menu|dropdown|tooltip|:not\(\.in|\.js/i.test(x.sel) && !/prefers-reduced-motion\s*:\s*no-preference/.test(x.med) && !/@keyframes/.test(x.med));
  const g = js.find((j) => /\.(from|fromTo)\([^;]{0,200}(autoAlpha|opacity)\s*:\s*0[^;]{0,300}scrollTrigger/s.test(j.txt) && !/prefers-reduced-motion/.test(j.txt));
  if (r) tell('opacity:0 start state, no reduced-motion guard', r.sel, r.rel + ':' + r.line);
  else if (g) tell('below-fold fade from opacity 0, no reduced-motion guard', 'gsap.from with scrollTrigger', g.rel);
}

// 15 hero without gsap
{
  const hero = nodes.find(({ n }) => /hero/i.test(n.attrs.class || '') || n.attrs['data-m'] === 'hero');
  const gs = [...pages.map((p) => p.txt), ...js.map((j) => j.txt)].some((t) => /gsap/i.test(t)) || files.some((f) => /gsap/i.test(f)) || /gsap/.test(safeRead(join(root, 'package.json')));
  if (hero && !gs) tell('hero without gsap', 'no gsap import or script found', hero.rel + ':' + hero.n.line);
}
// 16 small marketing site: few sections or pages, no set pieces
{
  const hero = nodes.find(({ n }) => /hero/i.test(n.attrs.class || '') || n.attrs['data-m'] === 'hero');
  if (hero) {
    const top = (p) => all(p.tree, (k) => k.tag === 'section').filter((s) => { for (let a = s.parent; a; a = a.parent) if (a.tag === 'section') return false; return true; }).length;
    const home = Math.max(0, ...pages.map(top));
    const sets = new Set([...pages.map((p) => p.txt), ...js.map((j) => j.txt)].join('\n').match(/data-m=["'](sequence|journey|words|path|strip)["']/g) || []).size;
    if (home < 6) tell('short home page', `${home} sections (aim 7-10)`);
    if (pages.length < 3) tell('few pages', `${pages.length} html page(s) (aim home + 3 more, shared header/footer)`);
    if (sets < 2) tell('set pieces', `${sets} of sequence/journey/words/path/strip (aim 2-3 per page)`);
  }
}
function safeRead(p) { try { return readFileSync(p, 'utf8'); } catch { return ''; } }

const lines = out.length > 15 ? [...out.slice(0, 14), `+${out.length - 14} more`] : out;
console.log(lines.length ? lines.join('\n') : 'no tells');
