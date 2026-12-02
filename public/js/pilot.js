// Pilot request form. No backend yet: it prepares a copy-able request and says nothing was sent.
(function () {
  const S = window.SILA; const { $, L } = S;
  const form = $('#form'); if (!form) return;
  const done = $('#done');
  const mailOK = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = { name: $('#f-name').value.trim(), co: $('#f-co').value.trim(), mail: $('#f-mail').value.trim(), q: $('#f-q').value.trim() };
    const bad = { name: !v.name, co: !v.co, mail: !mailOK(v.mail), q: !v.q };
    Object.keys(bad).forEach((k) => $('#fd-' + k).classList.toggle('bad', bad[k]));
    const first = Object.keys(bad).find((k) => bad[k]); if (first) { $('#f-' + first).focus(); return; }
    const sys = [...document.querySelectorAll('#f-sys input:checked')].map((i) => i.value).join(', ') || '-';
    const role = $('#f-role'); const roleText = role.options[role.selectedIndex].textContent;
    $('#summary').textContent = `Sila pilot request\nName: ${v.name}\nCompany: ${v.co}\nEmail: ${v.mail}\nRole: ${roleText}\nRecords live in: ${sys}\nQuestion: ${v.q}`;
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('#again').addEventListener('click', () => { done.hidden = true; form.hidden = false; });
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#summary').textContent); $('#copy').textContent = L(['Copied', 'تم النسخ']); }
    catch (err) { $('#copy').textContent = L(['Select the text to copy', 'حدّد النص لنسخه']); }
  });
})();
