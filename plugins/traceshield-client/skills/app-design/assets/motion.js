export function initMotion(gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, root = document, Lenis = window.Lenis) {
  const html = document.documentElement;
  const q = (name) => [...root.querySelectorAll(`[data-m="${name}"]`)];
  const dir = (el) => (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
  const on = (el) => ({ trigger: el, start: 'top 88%', once: true });
  const CLEAR = 'transform,clipPath,opacity,visibility';

  try {
    if (!gsap) return;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    gsap.matchMedia().add(
      { ok: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 768px)', fine: '(hover: hover) and (pointer: fine)' },
      ({ conditions: { ok, wide, fine } }) => {
        if (!ok) return;
        const undo = [];
        const clip = (el) => { const o = el.style.overflow; el.style.overflow = 'hidden'; undo.push(() => (el.style.overflow = o)); };

        q('hero').forEach((hero) => {
          const h1 = hero.querySelector('h1');
          const media = hero.querySelector('[data-m-media]');
          let rise = [...hero.querySelectorAll('[data-m-rise]')];
          if (!rise.length) rise = [...hero.querySelectorAll('p,a,button')].filter((e) => !e.closest('h1,[data-m-media]') && !e.parentElement.closest('p,a,button'));
          const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
          if (h1) {
            const h0 = h1.innerHTML;
            undo.push(() => (h1.innerHTML = h0));
            const parts = maskParts(h1);
            tl.from(parts, { yPercent: 110, duration: 0.95, ease: 'power4.out', stagger: Math.min(0.1, 0.3 / Math.max(parts.length - 1, 1)), clearProps: CLEAR });
          }
          tl.from(rise, { y: 40, autoAlpha: 0, duration: 0.7, stagger: 0.1, clearProps: CLEAR }, 0.4);
          if (media) tl.fromTo(media, { clipPath: dir(media) < 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: CLEAR }, 0.1);
        });

        if (ScrollTrigger) {
          q('reveal').forEach((el) => {
            const kids = el.hasAttribute('data-m-stagger');
            const pic = el.matches('img,picture,video,svg,figure,[data-m-media]');
            const from = { y: 60, ...(pic ? { clipPath: dir(el) < 0 ? 'inset(0 0 0 40%)' : 'inset(0 40% 0 0)' } : { scale: 0.95 }) };
            const to = { y: 0, ...(pic ? { clipPath: 'inset(0 0% 0 0%)' } : { scale: 1 }), duration: 1, ease: 'power3.out', stagger: 0.1, clearProps: CLEAR, scrollTrigger: on(el) };
            gsap.fromTo(kids ? el.children : el, from, to);
          });

          q('draw').forEach((el) => {
            const paths = el.matches('path,line,polyline') ? [el] : [...el.querySelectorAll('path,line,polyline')];
            paths.forEach((p) => {
              const len = p.getTotalLength();
              gsap.set(p, { strokeDasharray: len });
              gsap.fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 35%', scrub: 0.6 } });
            });
          });

          q('count').forEach((el) => {
            const orig = el.textContent;
            const num = orig.match(/\d[\d,]*\.?\d*/)?.[0];
            if (!num) return;
            const [pre, post] = orig.split(num);
            const dec = (num.split('.')[1] || '').length;
            const o = { v: 0 };
            gsap.to(o, {
              v: parseFloat(num.replace(/,/g, '')), duration: 1.6, ease: 'power2.out', scrollTrigger: on(el),
              onUpdate: () => (el.textContent = pre + o.v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: num.includes(',') }) + post),
              onComplete: () => (el.textContent = orig),
            });
          });

          q('parallax-img').forEach((img) => {
            clip(img.parentElement);
            gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
          });

          q('words').forEach((el) => {
            const h0 = el.innerHTML;
            undo.push(() => (el.innerHTML = h0));
            const words = wordSpans(el);
            gsap.fromTo(words, { opacity: 0.18 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 35%', scrub: 0.5 } });
          });

          q('path').forEach((box) => {
            const p = box.querySelector('path');
            const f = box.querySelector('[data-m-follower]');
            if (!p) return;
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len });
            const at = (t) => { if (f) { const pt = p.getPointAtLength(len * t); gsap.set(f, { x: pt.x, y: pt.y }); } p.style.strokeDashoffset = len * (1 - t); };
            at(0);
            ScrollTrigger.create({ trigger: box, start: 'top 80%', end: 'bottom 30%', scrub: 0.6, onUpdate: (s) => at(s.progress) });
          });

          if (wide) q('journey').forEach((sec) => {
            const chapters = [...sec.querySelectorAll('[data-m-chapter]')];
            const n = chapters.length;
            if (n < 2) return;
            const set = (i) => { sec.dataset.step = i + 1; chapters.forEach((c, k) => { c.toggleAttribute('data-active', k === i); c.toggleAttribute('data-done', k < i); }); };
            sec.classList.add('m-journey-on');
            set(0);
            const st = ScrollTrigger.create({
              trigger: sec, pin: true, start: 'top top', end: () => '+=' + Math.round(n * 0.75 * innerHeight), invalidateOnRefresh: true,
              onUpdate: (s) => { sec.style.setProperty('--p', s.progress.toFixed(3)); set(Math.min(n - 1, Math.floor(s.progress * n))); },
            });
            undo.push(() => { st.kill(); sec.classList.remove('m-journey-on'); sec.removeAttribute('data-step'); sec.style.removeProperty('--p'); chapters.forEach((c) => { c.removeAttribute('data-active'); c.removeAttribute('data-done'); }); });
          });

          if (wide) q('strip').forEach((el) => {
            const track = el.querySelector('[data-m-track]') || el.firstElementChild;
            html.classList.add('m-strip');
            undo.push(() => html.classList.remove('m-strip'));
            const dist = () => Math.max(0, track.scrollWidth - el.clientWidth);
            gsap.to(track, { x: () => -dir(el) * dist(), ease: 'none', scrollTrigger: { trigger: el, pin: true, scrub: 0.5, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true } });
          });
        }

        q('sequence').forEach((box) => {
          const steps = [...box.querySelectorAll('[data-m-step]')];
          if (!steps.length) return;
          const gap = +box.dataset.gap || 1.1;
          const bar = box.querySelector('[data-m-bar]');
          const reset = () => steps.forEach((s) => (s.dataset.s = 'idle'));
          const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: +box.dataset.hold || 2.4 });
          box.classList.add('m-seq-on');
          reset();
          tl.call(reset, null, 0);
          steps.forEach((s, i) => {
            tl.call(() => (s.dataset.s = 'active'), null, i * gap);
            tl.call(() => (s.dataset.s = 'done'), null, i * gap + gap * 0.85);
          });
          if (bar) tl.fromTo(bar, { scaleX: 0, transformOrigin: dir(box) < 0 ? '100% 50%' : '0 50%' }, { scaleX: 1, duration: steps.length * gap, ease: 'none' }, 0);
          tl.call(() => {}, null, steps.length * gap);
          if (ScrollTrigger) ScrollTrigger.create({ trigger: box, start: 'top 88%', end: 'bottom 5%', onToggle: (s) => (s.isActive ? tl.play() : tl.pause()) });
          else tl.play();
          undo.push(() => { tl.kill(); box.classList.remove('m-seq-on'); steps.forEach((s) => s.removeAttribute('data-s')); });
        });

        if (ScrollTrigger && Lenis && fine) {
          const lenis = new Lenis({ lerp: 0.11, anchors: true });
          const tick = (t) => lenis.raf(t * 1000);
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);
          undo.push(() => { gsap.ticker.remove(tick); lenis.destroy(); });
        }

        q('marquee').forEach((row) => {
          const clones = [...row.children].map((c) => { const n = c.cloneNode(true); n.setAttribute('aria-hidden', 'true'); row.append(n); return n; });
          undo.push(() => clones.forEach((c) => c.remove()));
          clip(row.parentElement);
          gsap.to(row, { xPercent: -50 * dir(row), repeat: -1, ease: 'none', duration: +row.dataset.duration || 30 });
        });

        if (fine) q('magnetic').forEach((el) => {
          const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
          const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
          const move = (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.35); y((e.clientY - r.top - r.height / 2) * 0.35); };
          const leave = () => { x(0); y(0); };
          el.addEventListener('pointermove', move);
          el.addEventListener('pointerleave', leave);
          undo.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
        });

        return () => undo.reverse().forEach((f) => f());
      }
    );

    if (ScrollTrigger) {
      addEventListener('load', () => ScrollTrigger.refresh());
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }
  } finally {
    html.classList.add('m-ready');
  }
}

function maskParts(h1) {
  let lines = [...h1.querySelectorAll('.line')];
  if (!lines.length && /[֐-ۿ]/.test(h1.textContent)) lines = [h1];
  if (lines.length) {
    return lines.map((l) => {
      const i = document.createElement('span');
      i.className = 'm-in';
      i.append(...l.childNodes);
      l.append(i);
      l.classList.add('m-mask');
      return i;
    });
  }
  const words = [];
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 1) return c.tagName === 'BR' || walk(c);
    if (c.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach((t) => {
      if (!t || !t.trim()) return t && f.append(t);
      const w = document.createElement('span');
      const i = document.createElement('span');
      w.className = 'm-w';
      i.className = 'm-in';
      i.textContent = t;
      w.append(i);
      f.append(w);
      words.push(i);
    });
    c.replaceWith(f);
  });
  walk(h1);
  return words;
}

function wordSpans(el) {
  const words = [];
  const walk = (n) => [...n.childNodes].forEach((c) => {
    if (c.nodeType === 1) return c.tagName === 'BR' || walk(c);
    if (c.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    c.textContent.split(/(\s+)/).forEach((t) => {
      if (!t || !t.trim()) return t && f.append(t);
      const w = document.createElement('span');
      w.textContent = t;
      f.append(w);
      words.push(w);
    });
    c.replaceWith(f);
  });
  walk(el);
  return words;
}
