// Home hero: read → link → trace.
// 1. Records lie scattered in five sources (Unifier, shared server, Outlook, P6, OneDrive).
// 2. As you scroll they fly into one record: the IFC baseline in the middle, what changes it on one side,
//    what implements it on the other, mail and programme around them, and the links draw between them.
// 3. A site question arrives and one path lights up through the records to the answer and its source.
// Records, counts and numbers are illustrative.

import * as THREE from '../vendor/three-0.170.0/three.module.min.js';

const S = window.SILA;
const { $, $$, L, gsap, ST, reduced } = S;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (t, a, b) => clamp01((t - a) / (b - a));
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + (b - a) * rnd();

const INK = 0x0e2b2b; const TEAL = 0x356b69; const LINE = 0x6a9895; const PAPER = 0xf7f7f2; const BG = 0xeceeea;

const TYPES = {
  ifc: { w: 1.7, h: 1.15, n: 12, drawing: true, src: 'server' },
  sd: { w: 1.45, h: 1.0, n: 14, drawing: true, src: 'unifier' },
  rfi: { w: 0.74, h: 1.02, n: 10, src: 'unifier' },
  ei: { w: 0.74, h: 1.02, n: 6, src: 'unifier' },
  cvi: { w: 0.74, h: 1.02, n: 4, src: 'onedrive' },
  mail: { w: 0.95, h: 0.58, n: 12, src: 'outlook' },
  p6: { w: 2.1, h: 0.3, n: 7, src: 'p6' },
};
const SOURCES = {
  unifier: { c: [-1.2, 3.1, -3.5], label: ['Oracle Unifier', 'Oracle Unifier'], sub: ['1,284 records', '1,284 سجلًا'] },
  server: { c: [6.4, 3.5, -6], label: ['Shared server', 'الخادم المشترك'], sub: ['9,410 files', '9,410 ملفًا'] },
  outlook: { c: [-0.4, -3.3, -1.5], label: ['Outlook', 'Outlook'], sub: ['22,906 emails', '22,906 رسالة'] },
  p6: { c: [6.8, -3.0, -2], label: ['Primavera P6', 'Primavera P6'], sub: ['3,112 activities', '3,112 نشاطًا'] },
  onedrive: { c: [3, 0.3, -10], label: ['OneDrive', 'OneDrive'], sub: ['2,045 files', '2,045 ملفًا'] },
};

export function initHero() {
  const hero = $('#hero'); if (!hero) return;
  const words = $$('.hero-title .w', hero);
  const stages = $$('.stages li', hero);
  const callLayer = $('.callouts', hero);

  const setUi = (t) => {
    const fills = [1, span(t, 0.28, 0.6), span(t, 0.66, 0.92)];
    words.forEach((w) => w.style.setProperty('--fill', `${fills[+w.dataset.g] * 100}%`));
    const st = t < 0.3 ? 0 : t < 0.65 ? 1 : 2;
    stages.forEach((li, i) => { li.classList.toggle('is-on', i === st); li.style.setProperty('--p', `${fills[i] * 100}%`); });
  };

  const showStatic = () => {
    hero.classList.add('is-static');
    $('.hero-fallback', hero).innerHTML = FALLBACK;
    setUi(1);
  };
  if (reduced) { showStatic(); return; }

  /* ---------- renderer ---------- */
  const canvas = $('.hero-canvas', hero);
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (err) { showStatic(); return; }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); showStatic(); });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 16, 40);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const world = new THREE.Group(); scene.add(world);

  /* ---------- materials ---------- */
  const mFill = new THREE.MeshBasicMaterial({ color: PAPER, side: THREE.DoubleSide, transparent: true, opacity: 0.94, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, fog: true });
  const mEdge = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.6, fog: true });
  const mText = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.2, fog: true });
  const mEdgeHi = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 1 });
  const mFillHi = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const mBaseFill = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const mBaseLine = new THREE.LineBasicMaterial({ color: 0xb5d0cb, transparent: true, opacity: 0.55 });
  const mBaseEdge = new THREE.LineBasicMaterial({ color: INK });

  /* ---------- sheet geometry, shared per type ---------- */
  function textLines(w, h, drawing) {
    const p = [];
    const push = (x1, y1, x2, y2) => p.push(x1, y1, 0, x2, y2, 0);
    const mx = w * 0.08; const my = h * 0.1;
    if (drawing) {
      push(-w / 2 + mx, -h / 2 + my, w / 2 - mx, -h / 2 + my); push(w / 2 - mx, -h / 2 + my, w / 2 - mx, h / 2 - my);
      push(w / 2 - mx, h / 2 - my, -w / 2 + mx, h / 2 - my); push(-w / 2 + mx, h / 2 - my, -w / 2 + mx, -h / 2 + my);
      const tbx = w / 2 - mx - w * 0.26; push(tbx, -h / 2 + my, tbx, -h / 2 + my + h * 0.2); push(tbx, -h / 2 + my + h * 0.2, w / 2 - mx, -h / 2 + my + h * 0.2);
      for (let i = 0; i < 5; i++) { const x = -w / 2 + mx + w * 0.06 + rr(0, w * 0.45); const y = -h / 2 + my + h * 0.25 + rr(0, h * 0.5); push(x, y, x + rr(w * 0.1, w * 0.3), y); push(x, y, x, y + rr(h * 0.05, h * 0.25)); }
    } else {
      const n = Math.floor(h / 0.07);
      for (let i = 1; i < n - 1; i++) { const y = h / 2 - my - i * 0.07; if (y < -h / 2 + my) break; const len = i === 1 ? 0.45 : rr(0.55, 0.95); push(-w / 2 + mx, y, -w / 2 + mx + (w - mx * 2) * len, y); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }
  const GEO = {};
  Object.entries(TYPES).forEach(([k, t]) => {
    const plane = new THREE.PlaneGeometry(t.w, t.h);
    GEO[k] = { plane, edge: new THREE.EdgesGeometry(plane), text: textLines(t.w, t.h, t.drawing) };
  });

  /* ---------- records ---------- */
  const recs = [];
  function makeSheet(type, hi) {
    const g = new THREE.Group();
    const fill = new THREE.Mesh(GEO[type].plane, hi ? mFillHi : mFill);
    const edge = new THREE.LineSegments(GEO[type].edge, hi ? mEdgeHi : mEdge);
    const text = new THREE.LineSegments(GEO[type].text, mText);
    g.add(fill, edge, text); world.add(g); return g;
  }
  Object.entries(TYPES).forEach(([type, t]) => {
    for (let i = 0; i < t.n; i++) recs.push({ type, i, src: (type === 'sd' && i % 4 === 3) ? 'onedrive' : (type === 'ifc' && i % 3 === 2 ? 'onedrive' : t.src) });
  });
  // the baseline IFC sheet
  const base = new THREE.Group();
  { const w = 2.9; const h = 2.0;
    const pl = new THREE.PlaneGeometry(w, h);
    base.add(new THREE.Mesh(pl, mBaseFill), new THREE.LineSegments(new THREE.EdgesGeometry(pl), mBaseEdge), new THREE.LineSegments(textLines(w, h, true), mBaseLine));
    world.add(base); }

  // named records on the traced path
  const PATH_IDS = { rfi: 0, sd: 5, ei: 0 };
  recs.forEach((r) => { r.hi = (r.type in PATH_IDS && r.i === PATH_IDS[r.type]); r.obj = makeSheet(r.type, r.hi); });

  /* ---------- state A: scattered piles per source ---------- */
  recs.forEach((r) => {
    const c = SOURCES[r.src].c;
    r.a = new THREE.Vector3(c[0] + rr(-1.9, 1.9), c[1] + rr(-1.3, 1.3), c[2] + rr(-1.6, 1.6));
    r.qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-1.2, 1.2), rr(-1.3, 1.3), rr(-0.8, 0.8)));
    r.ph = rr(0, Math.PI * 2); r.dl = rnd();
  });
  const baseA = new THREE.Vector3(3.4, 0.2, -7.5); const baseQA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9, 0.4, 0.2));

  /* ---------- state B: one record ---------- */
  const ring = (list, r, a0, a1, zj, yScale = 0.78) => list.forEach((rec, k) => {
    const a = list.length === 1 ? (a0 + a1) / 2 : lerp(a0, a1, k / (list.length - 1));
    rec.b = new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * yScale, rr(-zj, zj));
    rec.qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-0.08, 0.08), -Math.cos(a) * 0.32, rr(-0.04, 0.04)));
  });
  const by = (t) => recs.filter((r) => r.type === t);
  const changers = [...by('rfi'), ...by('ei'), ...by('cvi')];
  // interleave so the named records sit at readable angles
  ring(changers, 3.9, Math.PI * 0.62, Math.PI * 1.38, 0.9);
  ring(by('sd'), 4.1, -Math.PI * 0.4, Math.PI * 0.4, 0.9);
  ring(by('ifc'), 6.6, Math.PI * 0.2, Math.PI * 0.8, 1.6, 0.62);
  ring(by('mail'), 6.4, Math.PI * 1.08, Math.PI * 1.42, 1.4, 0.72);
  ring(by('p6'), 6.6, Math.PI * 1.6, Math.PI * 1.92, 1.4, 0.72);
  const baseB = new THREE.Vector3(0, 0, 0.6); const baseQB = new THREE.Quaternion();

  /* ---------- links ---------- */
  const links = [];
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  changers.forEach((r) => links.push([r, null]));
  by('sd').forEach((r) => { links.push([r, null]); links.push([r, pick(changers)]); });
  by('ifc').forEach((r) => links.push([r, null]));
  by('mail').forEach((r) => links.push([r, pick(changers)]));
  by('p6').forEach((r) => links.push([r, pick(by('sd'))]));
  for (let i = links.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [links[i], links[j]] = [links[j], links[i]]; }
  const linkPos = new Float32Array(links.length * 6);
  const linkGeo = new THREE.BufferGeometry(); linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  const mLink = new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.7 });
  const linkLines = new THREE.LineSegments(linkGeo, mLink); world.add(linkLines);

  // pulses travelling along the links
  const NP = 46;
  const pulsePos = new Float32Array(NP * 3);
  const pulseGeo = new THREE.BufferGeometry(); pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
  const mPulse = new THREE.PointsMaterial({ color: TEAL, size: 0.075, transparent: true, opacity: 0, sizeAttenuation: true });
  const pulses = new THREE.Points(pulseGeo, mPulse); world.add(pulses);
  const pulseMeta = Array.from({ length: NP }, () => ({ l: Math.floor(rnd() * links.length), ph: rnd(), sp: rr(0.18, 0.4) }));

  /* ---------- the traced path ---------- */
  const rfi0 = recs.find((r) => r.type === 'rfi' && r.hi);
  const sd0 = recs.find((r) => r.type === 'sd' && r.hi);
  const ei0 = recs.find((r) => r.type === 'ei' && r.hi);
  const qPoint = new THREE.Vector3(-6.6, 1.6, 1.6);
  const pathPts = [qPoint, rfi0.b.clone().add(new THREE.Vector3(0, 0, 0.05)), baseB.clone().add(new THREE.Vector3(0, 0.2, 0.05)), sd0.b.clone().add(new THREE.Vector3(0, 0, 0.05))];
  const curve = new THREE.CatmullRomCurve3(pathPts, false, 'centripetal', 0.4);
  const tubeGeo = new THREE.TubeGeometry(curve, 220, 0.03, 6, false);
  const mTube = new THREE.MeshBasicMaterial({ color: TEAL });
  const tube = new THREE.Mesh(tubeGeo, mTube); world.add(tube);
  const tubeCount = tubeGeo.index.count; tubeGeo.setDrawRange(0, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), mTube); world.add(head); head.visible = false;

  /* ---------- callouts (HTML, projected) ---------- */
  const callouts = [];
  function addCallout(get, html, cls, from, to) {
    const el = document.createElement('div'); el.className = 'callout ' + (cls || '');
    el.innerHTML = '<i></i><span class="ld"></span><span class="tx"></span>';
    callLayer.appendChild(el);
    const c = { el, tx: el.querySelector('.tx'), get, html, from, to }; callouts.push(c); return c;
  }
  const tmp = new THREE.Vector3();
  Object.values(SOURCES).forEach((s) => addCallout(() => tmp.set(s.c[0], s.c[1] + 1.7, s.c[2]), () => `${L(s.label)}<small>${L(s.sub)}</small>`, 'c-src', -1, 0.27));
  addCallout(() => tmp.copy(baseB).add(new THREE.Vector3(0.9, 0.85, 0)), () => `IFC A-L14-301 · rev 4<small>${L(['Baseline', 'المرجع الأساس'])}</small>`, '', 0.5, 0.67);
  addCallout(() => tmp.copy(ei0.b).add(new THREE.Vector3(0.2, 0.45, 0)), () => `EI-0217<small>${L(['Changes it · scope added', 'تغيّره · نطاق مضاف'])}</small>`, '', 0.52, 0.67);
  addCallout(() => tmp.copy(sd0.b).add(new THREE.Vector3(0.4, 0.45, 0)), () => `SD-L14-MEP-009 · rev 2<small>${L(['Implements it · code B', 'تنفّذه · الرمز B'])}</small>`, '', 0.54, 0.67);
  addCallout(() => tmp.copy(qPoint), () => `${L(['Which level governs the sleeve at C4, Level 14?', 'أي منسوب يحكم الفتحة عند المحور C4 في الطابق 14؟'])}<small>${L(['Site engineer · 07:12', 'مهندس الموقع · 07:12'])}</small>`, 'callout--q', 0.7, 1.01);
  addCallout(() => tmp.copy(rfi0.b).add(new THREE.Vector3(0, 0.5, 0)), () => `${L(['+520 governs', 'المنسوب 520+ هو الحاكم'])}<small>RFI-0412 · rev 1 · p.2</small>`, 'callout--a', 0.84, 1.01);
  addCallout(() => tmp.copy(baseB).add(new THREE.Vector3(0.9, 0.85, 0)), () => `${L(['+450 superseded', 'المنسوب 450+ ملغى'])}<small>A-L14-301 · rev 2</small>`, '', 0.88, 1.01);
  const renderCalloutText = () => callouts.forEach((c) => { c.tx.innerHTML = c.html(); });
  S.onLang(renderCalloutText); renderCalloutText();

  /* ---------- layout + camera ---------- */
  let W = 0; let H = 0; let wide = true;
  function resize() {
    const r = hero.getBoundingClientRect(); W = r.width; H = r.height;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    wide = W / H > 1.15;
  }
  resize(); addEventListener('resize', resize);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth - 0.5); mouse.ty = (e.clientY / innerHeight - 0.5); }, { passive: true });

  /* ---------- scroll ---------- */
  let T = 0; let intro = 0;
  const mm = gsap.matchMedia();
  mm.add({ d: '(min-width: 901px)', m: '(max-width: 900px)' }, (ctx) => {
    const st = ST.create({ trigger: hero, start: 'top top', end: ctx.conditions.d ? '+=300%' : '+=220%', pin: true, scrub: 0.7, anticipatePin: 1, refreshPriority: 10, onUpdate: (s) => { T = s.progress; } });
    ST.sort(); ST.refresh();
    return () => st.kill();
  });
  S.ready.then(() => { gsap.to({ v: 0 }, { v: 1, duration: 2.2, ease: 'power3.out', onUpdate() { intro = this.targets()[0].v; } }); });

  /* ---------- frame ---------- */
  let visible = true;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(hero);
  const clock = new THREE.Clock();
  const qTmp = new THREE.Quaternion(); const vTmp = new THREE.Vector3(); const v2 = new THREE.Vector3();
  const anchor = (r) => r.obj.position;

  function frame() {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const time = clock.getElapsedTime();
    const t = T;
    setUi(t);
    mouse.x += (mouse.tx - mouse.x) * 0.04; mouse.y += (mouse.ty - mouse.y) * 0.04;

    // world placement: right of the copy on wide screens, above it on narrow ones
    world.position.set(0, 0, 0);
    world.scale.setScalar(wide ? 0.74 : 0.56);

    // records
    const m = span(t, 0.24, 0.6);
    recs.forEach((r) => {
      const mi = ease(clamp01((m - r.dl * 0.35) / 0.65));
      const drift = (1 - mi);
      vTmp.copy(r.a).lerp(r.b, mi);
      vTmp.y += Math.sin(time * 0.6 + r.ph) * 0.12 * drift;
      vTmp.x += Math.cos(time * 0.4 + r.ph) * 0.08 * drift;
      r.obj.position.copy(vTmp);
      qTmp.copy(r.qa).slerp(r.qb, mi); r.obj.quaternion.copy(qTmp);
      const ii = ease(clamp01(intro * 1.6 - r.dl * 0.6));
      r.obj.scale.setScalar(Math.max(0.001, ii));
    });
    const mb = ease(span(t, 0.3, 0.58));
    base.position.copy(baseA).lerp(baseB, mb); base.quaternion.copy(baseQA).slerp(baseQB, mb);
    base.scale.setScalar(Math.max(0.001, lerp(0.75, 1, mb) * ease(clamp01(intro * 1.4))));

    // links
    const k = span(t, 0.46, 0.66);
    links.forEach(([a, b], i) => {
      const pa = anchor(a); const pb = b ? anchor(b) : base.position;
      linkPos.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
    });
    linkGeo.attributes.position.needsUpdate = true;
    linkGeo.setDrawRange(0, Math.floor(k * links.length) * 2);

    // trace: dim everything else, draw the path
    const p = span(t, 0.68, 0.86);
    const dim = span(t, 0.66, 0.74);
    mLink.opacity = lerp(0.7, 0.22, dim);
    mEdge.opacity = lerp(0.6, 0.24, dim);
    mText.opacity = lerp(0.2, 0.08, dim);
    mFill.opacity = lerp(0.94, 0.7, dim);
    tubeGeo.setDrawRange(0, Math.floor(ease(p) * tubeCount / 6) * 6);
    head.visible = p > 0.001 && p < 0.999;
    if (head.visible) { curve.getPointAt(ease(p), v2); head.position.copy(v2); head.rotation.set(time, time * 1.3, 0); }

    // pulses
    const pk = span(t, 0.52, 0.7) * (1 - dim * 0.6);
    mPulse.opacity = pk;
    pulseMeta.forEach((pm, i) => {
      const [a, b] = links[pm.l]; const pa = anchor(a); const pb = b ? anchor(b) : base.position;
      const f = (time * pm.sp + pm.ph) % 1;
      pulsePos[i * 3] = lerp(pa.x, pb.x, f); pulsePos[i * 3 + 1] = lerp(pa.y, pb.y, f); pulsePos[i * 3 + 2] = lerp(pa.z, pb.z, f);
    });
    pulseGeo.attributes.position.needsUpdate = true;

    // camera: a slow orbit that settles as the record forms, then leans toward the path
    const orbit = lerp(-0.42, 0.1, ease(span(t, 0, 0.62))) + mouse.x * 0.12;
    const dist = lerp(21, 16.5, ease(span(t, 0.1, 0.6))) - ease(p) * 1.6;
    const lift = lerp(3.2, 0.9, ease(span(t, 0, 0.6))) - mouse.y * 0.8;
    // aim left of the record on wide screens (it sits right of the copy), below it on narrow ones (it sits above)
    const rtl = document.documentElement.dir === 'rtl';
    const cx = wide ? (rtl ? 3.6 : -3.6) : lerp(1.7, 0, ease(m)); const cy = wide ? -0.2 : -2.3;
    camera.position.set(cx + Math.sin(orbit) * dist, cy + lift, Math.cos(orbit) * dist);
    camera.lookAt(cx + lerp(0, -0.4, ease(p)), cy + lerp(0, 0.3, ease(p)), 0);
    renderer.render(scene, camera);

    // callouts
    callouts.forEach((c) => {
      const on = t >= c.from && t < c.to && intro > 0.6;
      c.el.classList.toggle('is-on', on);
      if (!on) return;
      vTmp.copy(c.get()); world.localToWorld(vTmp); vTmp.project(camera);
      if (vTmp.z > 1) { c.el.classList.remove('is-on'); return; }
      const x = (vTmp.x * 0.5 + 0.5) * W; const y = (-vTmp.y * 0.5 + 0.5) * H;
      c.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  }
  setUi(0);
  frame();
}

// shown when there is no motion or no WebGL: the finished record, drawn flat
const FALLBACK = `<svg viewBox="0 0 900 620" xmlns="http://www.w3.org/2000/svg">
<g fill="none" stroke="#6a9895" stroke-width="1" opacity=".7">
<path d="M450 310 L190 150 M450 310 L170 300 M450 310 L190 460 M450 310 L720 150 M450 310 L740 300 M450 310 L720 460 M450 310 L450 60 M450 310 L300 80 M450 310 L600 80 M190 150 L120 560 M720 460 L800 570"/></g>
<path d="M60 70 C 140 90, 170 140, 190 150 S 420 300, 450 310 S 700 160, 720 150" fill="none" stroke="#356b69" stroke-width="3"/>
<g fill="#f7f7f2" stroke="#0e2b2b" stroke-opacity=".6">
<rect x="160" y="126" width="60" height="48"/><rect x="140" y="276" width="60" height="48"/><rect x="160" y="436" width="60" height="48"/>
<rect x="680" y="122" width="80" height="56"/><rect x="700" y="272" width="80" height="56"/><rect x="680" y="432" width="80" height="56"/>
<rect x="410" y="30" width="80" height="56"/><rect x="260" y="52" width="80" height="56"/><rect x="560" y="52" width="80" height="56"/>
<rect x="90" y="540" width="60" height="36"/><rect x="760" y="556" width="90" height="20"/></g>
<rect x="160" y="126" width="60" height="48" fill="#fff" stroke="#356b69" stroke-width="2"/><rect x="680" y="122" width="80" height="56" fill="#fff" stroke="#356b69" stroke-width="2"/>
<rect x="370" y="250" width="160" height="112" fill="#0e2b2b"/><rect x="40" y="60" width="20" height="20" fill="#356b69"/>
</svg>`;

S.ready.then(() => {}); // keep the loader promise referenced
initHero();
