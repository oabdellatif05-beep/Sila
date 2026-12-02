// Roles page: a morning brief per role, from BRIEFS in demo-data.js. Briefs are illustrative.
(function () {
  const S = window.SILA; const { $, L, esc } = S;
  const tabs = $('#btabs'); const brief = $('#brief');
  if (!tabs || !brief) return;
  const GROUPS = { daily: ['Daily users', 'المستخدمون يوميًا'], decide: ['Decision makers', 'صنّاع القرار'] };
  let cur = (BRIEFS.find((b) => b.id === location.hash.slice(1)) || BRIEFS[0]).id;

  function renderTabs() {
    let h = '';
    Object.keys(GROUPS).forEach((g) => {
      h += `<h4>${esc(L(GROUPS[g]))}</h4>`;
      BRIEFS.filter((b) => b.g === g).forEach((b) => {
        h += `<button type="button" class="btab${b.id === cur ? ' is-on' : ''}" role="tab" aria-selected="${b.id === cur}" data-id="${b.id}">${esc(L(b.role))}<small dir="ltr">${b.items.length}</small></button>`;
      });
    });
    tabs.innerHTML = h;
  }
  function renderBrief() {
    const b = BRIEFS.find((x) => x.id === cur);
    const when = L(['Morning brief · 07:30 · since yesterday 17:00', 'الموجز الصباحي · 07:30 · منذ أمس 17:00']);
    brief.innerHTML = `<div class="brief-hd"><div><span class="mono">${esc(when)}</span><h2 class="t-m">${esc(L(b.role))}</h2></div><span class="mono acc" dir="ltr">${b.items.length} ${esc(L(['items', 'بنود']))}</span></div>` +
      '<ul class="brief-items">' + b.items.map((it) => `<li><span>${S.pill(it[0], it[3])}</span><span>${esc(L(it[1]))}</span><span class="src mono" dir="ltr" style="text-align:start">${esc(it[2])}</span></li>`).join('') + '</ul>' +
      `<a class="link" href="demo.html#${b.q}">${esc(L(['Run a question from this desk', 'شغّل سؤالًا من هذا المكتب']))} <span class="arr">→</span></a>`;
  }
  tabs.addEventListener('click', (e) => {
    const t = e.target.closest('.btab'); if (!t) return;
    cur = t.dataset.id; renderTabs(); renderBrief();
    history.replaceState(null, '', '#' + cur);
  });
  S.onLang(() => { renderTabs(); renderBrief(); });
})();
