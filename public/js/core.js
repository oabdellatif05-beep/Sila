// Shared behaviour for every page: language, smooth scroll, header, title block, reveals, kinetic titles,
// counters, loader, menu. Exposes window.SILA for the page scripts (console, home, roles, pilot, hero).
(function () {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (gsap && ST) { gsap.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }

  /* ---------- language ---------- */
  const EN = {};
  $$('[data-k]').forEach((el) => { if (!(el.dataset.k in EN)) EN[el.dataset.k] = el.innerHTML; });
  const langFns = new Set();
  const S = window.SILA = {
    $, $$, gsap, ST, reduced,
    lang: 'en',
    L: (x) => (Array.isArray(x) ? x[S.lang === 'ar' ? 1 : 0] : x),
    esc: (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
    onLang: (fn) => { langFns.add(fn); },
    lenis: null,
  };
  function setLang(l) {
    S.lang = l;
    const dict = l === 'ar' ? (typeof AR !== 'undefined' ? AR : {}) : EN; // AR is a top-level const in i18n-ar.js, not a window property
    $$('[data-k]').forEach((el) => { const v = dict[el.dataset.k]; if (v != null) el.innerHTML = v; });
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    const lab = $('#langlabel'); if (lab) lab.textContent = l === 'ar' ? 'English' : 'عربي';
    try { localStorage.setItem('sila-lang', l); } catch (e) { /* storage unavailable */ }
    splitTitles(true);
    langFns.forEach((fn) => fn(l));
    lastSheet = ''; updateSheet();
    if (ST) requestAnimationFrame(() => ST.refresh());
  }
  const langBtn = $('#lang');
  if (langBtn) langBtn.addEventListener('click', () => setLang(S.lang === 'ar' ? 'en' : 'ar'));

  /* ---------- kinetic titles: words rise from behind a mask ---------- */
  function splitTitles(force) {
    if (reduced) return;
    $$('.t-l.rv, .t-hero.rv').forEach((el) => {
      if (el.dataset.split && !force) return;
      if (force && el.dataset.split && el.querySelector('.wd')) return;
      el.dataset.split = '1';
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((w) => {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
              const o = document.createElement('span'); o.className = 'wd';
              const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i++);
              o.appendChild(s); frag.appendChild(o);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && !n.classList.contains('wd')) walk(n);
        });
      };
      walk(el);
    });
    root.classList.add('has-split');
  }

  /* ---------- smooth scroll ---------- */
  if (!reduced && window.Lenis && gsap) {
    S.lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
    if (ST) S.lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => S.lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- header, title block, dark sections ---------- */
  const head = $('.head');
  const tbNo = $('[data-tb="no"]');
  const tbTitle = $('[data-tb="title"]');
  let lastSheet = '';
  let sheets = $$('[data-sheet]');
  const darks = $$('[data-dark]');
  function updateSheet() {
    const mid = innerHeight * 0.5;
    let cur = null;
    for (const s of sheets) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; }
    const key = cur ? cur.dataset.sheet + S.lang : '';
    if (cur && key !== lastSheet) {
      lastSheet = key;
      if (tbNo) tbNo.textContent = cur.dataset.sheet;
      if (tbTitle) tbTitle.textContent = S.lang === 'ar' ? (cur.dataset.titleAr || cur.dataset.title) : cur.dataset.title;
    }
    // header + title block switch to Root colours while a dark section sits under the header
    const probe = (head ? head.getBoundingClientRect().bottom : 60) + 4;
    const tbY = innerHeight - 30;
    let onDarkHead = false; let onDarkTb = false;
    for (const d of darks) { const r = d.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) onDarkHead = true; if (r.top <= tbY && r.bottom > tbY) onDarkTb = true; }
    const foot = $('.foot'); if (foot) { const r = foot.getBoundingClientRect(); if (r.top <= probe) onDarkHead = true; if (r.top <= tbY) onDarkTb = true; }
    document.body.classList.toggle('on-dark', onDarkHead);
    document.body.classList.toggle('tb-dark', onDarkTb);
    if (head) head.classList.toggle('is-solid', scrollY > 30);
  }
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; updateSheet(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  S.refreshSheets = () => { sheets = $$('[data-sheet]'); updateSheet(); };

  /* ---------- menu ---------- */
  const menu = $('#menu'); const nav = $('#nav');
  if (menu && nav) {
    menu.addEventListener('click', () => { const o = nav.classList.toggle('is-open'); menu.setAttribute('aria-expanded', String(o)); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  const watchReveals = () => $$('.rv:not(.is-in)').forEach((el) => io.observe(el));
  S.watchReveals = watchReveals;
  function sweep() {
    const limit = innerHeight * 0.96;
    $$('.rv:not(.is-in)').forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < limit && r.bottom > 0) { el.classList.add('is-in'); io.unobserve(el); } });
  }
  addEventListener('scroll', sweep, { passive: true });
  setInterval(sweep, 1500);

  S.whenVisible = (el, fn, margin = '0px 0px -12% 0px') => {
    let fired = false;
    const run = () => { if (!fired) { fired = true; o.disconnect(); fn(); } };
    const o = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) run(); }, { rootMargin: margin, threshold: 0.15 });
    o.observe(el);
  };

  /* ---------- counters ---------- */
  $$('[data-count]').forEach((el) => {
    const to = parseFloat(el.dataset.count); const dec = +el.dataset.dec || 0;
    const fmt = (v) => v.toLocaleString('en', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduced || !gsap) { el.textContent = fmt(to); return; }
    S.whenVisible(el, () => { const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.v); } }); });
  });

  /* ---------- year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- loader: once per session ---------- */
  const loader = $('.loader');
  S.ready = new Promise((resolve) => {
    let seen = false; try { seen = sessionStorage.getItem('sila-seen') === '1'; } catch (e) { /* */ }
    if (!loader || seen || reduced) { root.classList.add('no-loader'); resolve(); return; }
    try { sessionStorage.setItem('sila-seen', '1'); } catch (e) { /* */ }
    if (S.lenis) S.lenis.stop();
    const n = $('[data-ld="n"]', loader); const target = 2400 + Math.floor(Math.random() * 600); const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1300); n.textContent = String(Math.floor(target * (1 - Math.pow(1 - p, 3)))).padStart(4, '0'); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => { loader.classList.add('is-done'); if (S.lenis) S.lenis.start(); resolve(); setTimeout(() => loader.remove(), 700); }, 1550);
  });

  /* ---------- start ---------- */
  let saved = 'en'; try { saved = localStorage.getItem('sila-lang') || 'en'; } catch (e) { /* */ }
  S.start = () => {
    setLang(saved);
    watchReveals();
    updateSheet();
  };
  // page scripts register their onLang handlers first; start after the document's scripts have run
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', S.start);
  else setTimeout(S.start, 0);
})();
