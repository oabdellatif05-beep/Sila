// Home page: the approval-records diagram (question chips light the records each daily question needs)
// and the 28-day notice clock, scrubbed by scroll on desktop and played once on phones.
(function () {
  const S = window.SILA; const { $, $$, gsap, ST, reduced } = S;

  /* ---------- one graph: which records each daily question needs ---------- */
  const MAP = {
    governs: { nodes: ['ifc', 'sd', 'rfi', 'ei'], links: ['rfi', 'ei', 'sd'] },
    proceed: { nodes: ['ifc', 'sd', 'ms'], links: ['sd', 'ms'] },
    changed: { nodes: ['ifc', 'rfi', 'ei', 'cvi'], links: ['rfi', 'ei', 'cvi'] },
  };
  const spine = $('.spine-ui');
  if (spine) {
    const chips = $$('.chip', spine);
    let auto = null; let q = 'governs';
    const set = (key) => {
      q = key;
      chips.forEach((c) => { const on = c.dataset.q === key; c.classList.toggle('is-on', on); c.setAttribute('aria-selected', String(on)); });
      $$('.sp-node', spine).forEach((n) => n.classList.toggle('is-on', MAP[key].nodes.includes(n.dataset.node)));
      $$('.sp-links path', spine).forEach((p) => p.classList.toggle('is-on', MAP[key].links.includes(p.dataset.link)));
      $$('[data-cap]', spine).forEach((c) => { c.hidden = c.dataset.cap !== key; });
    };
    chips.forEach((c) => c.addEventListener('click', () => { clearInterval(auto); auto = null; set(c.dataset.q); }));
    set('governs');
    if (!reduced) S.whenVisible(spine, () => {
      const keys = Object.keys(MAP);
      auto = setInterval(() => set(keys[(keys.indexOf(q) + 1) % keys.length]), 4200);
    });
  }

  /* ---------- the 28-day clock ---------- */
  const clock = $('#clock');
  if (clock) {
    const dayEl = $('[data-day]', clock);
    const fill = $('.rail-fill', clock);
    const ticks = $('.rail-ticks', clock);
    ticks.innerHTML = '<i></i>'.repeat(29);
    const items = $$('.lane li', clock);
    const render = (day) => {
      dayEl.textContent = String(day).padStart(2, '0');
      fill.style.setProperty('--p', (day / 28).toFixed(4));
      items.forEach((li) => li.classList.toggle('is-on', day >= +li.dataset.at));
    };
    if (reduced || !gsap || !ST) { render(28); }
    else {
      render(0);
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        const st = ST.create({
          trigger: clock, start: 'top top', end: '+=160%', pin: true, scrub: 0.4, anticipatePin: 1,
          onUpdate: (s) => render(Math.min(28, Math.floor(s.progress * 31))),
        });
        return () => st.kill();
      });
      mm.add('(max-width: 900px)', () => {
        let played = false;
        S.whenVisible($('.clock-viz', clock), () => {
          if (played) return; played = true;
          const o = { d: 0 }; gsap.to(o, { d: 28, duration: 4.2, ease: 'power1.inOut', onUpdate: () => render(Math.floor(o.d)) });
        }, '0px 0px -25% 0px');
      });
    }
  }
})();
