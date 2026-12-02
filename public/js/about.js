// About page: the chain field behind the mission. Square nodes on vertical threads, the last of each filled,
// drifting slowly upward. Only on Root, so it uses Thread.
(function () {
  const S = window.SILA;
  const c = document.querySelector('.chainfield'); if (!c) return;
  const g = c.getContext('2d');
  let w = 0; let h = 0; let cols = []; let t0 = performance.now();
  function size() {
    const r = c.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
    w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // on wide screens the chain stays in the outer 38%, clear of the headline; on phones it runs faint across
    const wideScreen = w > 900; const x0 = wideScreen ? w * 0.62 : 0; const span = w - x0;
    const n = Math.max(3, Math.floor(span / 120));
    cols = Array.from({ length: n }, (_, i) => ({ x: x0 + (i + 0.5) * (span / n), speed: 8 + (i * 37 % 17), off: (i * 53) % 100, pitch: 90 + (i * 29 % 50), a: wideScreen ? 1 : 0.45 }));
  }
  function draw(now) {
    const t = (now - t0) / 1000;
    g.clearRect(0, 0, w, h);
    const rtl = document.documentElement.dir === 'rtl';
    cols.forEach((col, i) => {
      const x = rtl ? w - col.x : col.x;
      const fade = col.a;
      g.strokeStyle = `rgba(70,194,180,${0.16 * fade})`; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
      const y0 = ((S.reduced ? 0 : -t * col.speed) + col.off) % col.pitch;
      for (let y = y0 - col.pitch; y < h + col.pitch; y += col.pitch) {
        const k = Math.floor((y - y0) / col.pitch + 1000);
        const filled = (k + i) % 4 === 0;
        g.beginPath(); g.roundRect(x - 11, y - 11, 22, 22, 4);
        if (filled) { g.fillStyle = `rgba(70,194,180,${0.55 * fade})`; g.fill(); }
        else { g.fillStyle = '#0e2b2b'; g.fill(); g.strokeStyle = `rgba(70,194,180,${0.32 * fade})`; g.stroke(); }
      }
    });
    if (!S.reduced) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); requestAnimationFrame(draw);
})();
