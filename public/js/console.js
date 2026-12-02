// Demo console: the full question list on the demo page, the three-question teaser on the home page.
// Content lives in demo-data.js as [English, Arabic] pairs.
(function () {
  const S = window.SILA; const { $, L, esc } = S;
  const PILL = { in: ['In place', 'جاهز'], missing: ['Missing', 'ناقص'], pending: ['Pending', 'قيد الانتظار'], super: ['Superseded', 'ملغى'] };
  const FN = { verify: ['Verify', 'تحقّق'], watch: ['Watch', 'راقب'], ask: ['Ask', 'اسأل'], build: ['Build', 'ابنِ'] };
  const ORDER = ['verify', 'watch', 'ask', 'build'];
  const find = (id) => DEMO.find((d) => d.id === id);
  S.find = find; S.PILL = PILL; S.FN = FN;

  S.pill = (st, label) => `<span class="pill p-${st}">${esc(L(label || PILL[st]))}</span>`;

  function answerHTML(d) {
    let h = `<p class="ans">${esc(L(d.a || ''))}</p>`;
    if (d.rows) h += '<div class="rows">' + d.rows.map((r) => `<div class="row"><span>${S.pill(r[0], r[3])}</span><span>${esc(L(r[1]))}</span><span class="src mono" dir="ltr" style="text-align:start">${esc(r[2])}</span></div>`).join('') + '</div>';
    if (d.table) {
      h += '<div class="tbl"><table><tr>' + d.table.cols.map((c) => `<th>${esc(L(c))}</th>`).join('') + '</tr>' +
        d.table.rows.map((r) => '<tr>' + r.map((c) => `<td>${Array.isArray(c) ? esc(L(c)) : '<span dir="ltr">' + esc(c) + '</span>'}</td>`).join('') + '</tr>').join('') +
        (d.table.more ? `<tr><td colspan="${d.table.cols.length}" class="soft">… ${esc(L(d.table.more))}</td></tr>` : '') + '</table></div>';
      h += `<span class="file"><b>XLSX</b>${esc(L(d.file))}</span>`;
    }
    if (d.flags) h = d.flags.map((f) => `<div class="flag"><h4 style="color:var(--${f[0]})">${esc(L(f[1]))}</h4><p>${esc(L(f[2]))}</p><span class="src mono" dir="ltr" style="text-align:start">${esc(f[3])}</span></div>`).join('');
    if (d.trace) h += `<button type="button" class="tracebtn" data-trace aria-expanded="false">${L(['Show the trace', 'اعرض مسار الجواب'])}</button><div class="trace" hidden><div class="vchain">` +
      d.trace.map((t) => `<div class="step"><span class="node"></span><div><h3>${esc(L(t[0]))}</h3><p>${esc(L(t[1]))}</p></div></div>`).join('') + '</div></div>';
    return h;
  }
  S.answerHTML = answerHTML;

  const panel = $('#panel');
  let current = null; let timer = null;
  function show(id, instant) {
    if (!panel) return;
    current = id; const d = find(id); clearTimeout(timer);
    document.querySelectorAll('.qbtn').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    const sel = $('#qsel'); if (sel) sel.value = id;
    const top = `<p class="role">${esc(L(FN[d.fn]))} · ${esc(L(d.role))} · ${esc(L(d.proj))}</p><p class="bubble">${esc(L(d.q))}</p>`;
    if (instant || S.reduced) { panel.innerHTML = top + answerHTML(d); return; }
    panel.innerHTML = top + '<div class="typing" aria-hidden="true"><i></i><i></i><i></i></div>';
    timer = setTimeout(() => { panel.innerHTML = top + answerHTML(d); }, 620);
  }
  if (panel) panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-trace]'); if (!b) return;
    const t = b.nextElementSibling; t.hidden = !t.hidden;
    b.setAttribute('aria-expanded', String(!t.hidden));
    b.textContent = t.hidden ? L(['Show the trace', 'اعرض مسار الجواب']) : L(['Hide the trace', 'أخفِ مسار الجواب']);
  });

  /* full list (demo page) */
  const qlist = $('#qlist');
  function renderList() {
    let h = '<select class="qsel" id="qsel" aria-label="Question">';
    ORDER.forEach((fn) => DEMO.filter((d) => d.fn === fn).forEach((d) => { h += `<option value="${d.id}">${esc(L(FN[fn]))}: ${esc(L(d.q))}</option>`; }));
    h += '</select>';
    ORDER.forEach((fn) => {
      h += `<h4><span>${L(FN[fn])}</span><span>${FN[fn][1]}</span></h4>`;
      DEMO.filter((d) => d.fn === fn).forEach((d) => { h += `<button type="button" class="qbtn" data-id="${d.id}"><span>${esc(L(d.q))}</span><small>${esc(L(d.role))} · ${esc(L(d.proj))}</small></button>`; });
    });
    qlist.innerHTML = h;
  }
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); return find(id) ? id : null; };
  if (qlist) {
    qlist.addEventListener('click', (e) => { const b = e.target.closest('.qbtn'); if (b) show(b.dataset.id); });
    qlist.addEventListener('change', (e) => { if (e.target.id === 'qsel') show(e.target.value); });
    current = fromHash() || 'notice';
    addEventListener('hashchange', () => { const id = fromHash(); if (id) show(id, true); });
    S.onLang(() => { renderList(); show(current, true); });
  }

  /* teaser (home) */
  const tq = $('#tq');
  if (tq && typeof TEASER !== 'undefined') {
    current = TEASER[0];
    const renderTeaser = () => {
      tq.innerHTML = TEASER.map((id) => { const d = find(id); return `<button type="button" class="qbtn" data-id="${id}"><span>${esc(L(d.q))}</span><small>${esc(L(FN[d.fn]))} · ${esc(L(d.role))}</small></button>`; }).join('');
    };
    tq.addEventListener('click', (e) => { const b = e.target.closest('.qbtn'); if (b) show(b.dataset.id); });
    S.onLang(() => { renderTeaser(); show(current, true); });
  }
})();
