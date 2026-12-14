// KidsKare site behavior: office switcher, remembered office, today's hours, contact form (draft).
{
  const store = {
    get() { try { return localStorage.getItem('kk-office'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('kk-office', v); } catch (e) {} },
  };

  // Office switcher in the header: go to the chosen office's homepage.
  document.querySelectorAll('[data-switch]').forEach(sel => {
    sel.addEventListener('change', () => { location.href = sel.value; });
  });

  // Visiting an office page remembers it as the preferred office. Never redirects.
  const here = document.body.dataset.office;
  if (here) store.set(here);

  // On pages listing offices, highlight the remembered one and point the hero kicker at it.
  const mine = store.get();
  if (mine && !here) {
    const card = document.querySelector(`.office[data-office="${mine}"]`);
    if (card) {
      card.classList.add('mine');
      const link = card.querySelector('h3 a');
      const banner = document.querySelector('[data-mine-banner]');
      if (banner && link) {
        banner.textContent = 'Your office: ';
        const a = document.createElement('a');
        a.href = link.getAttribute('href');
        a.textContent = link.textContent;
        banner.appendChild(a);
      }
    }
  }

  // Bold today's row in the hours table (Monday = 0).
  const today = (new Date().getDay() + 6) % 7;
  document.querySelectorAll('[data-hours] tr').forEach(tr => {
    if (Number(tr.dataset.day) === today) tr.classList.add('today');
  });

  // Contact form is not connected in the draft.
  const form = document.querySelector('[data-contact]');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelector('[data-ok]').hidden = false;
  });
}

// 3D jaw scan animation (lab and technology). Pure canvas: a hidden-line wireframe model of both arches.
{
  const U = 14, quads = [], gum = [];
  const tooth = (i, upper) => {
    const n = 14, half = (n - 1) / 2, back = Math.abs(i - half) / half;      // 0 front, 1 molars
    const a = (i - half) / half * 1.32;
    const cx = 0.92 * Math.sin(a), cz = -(1.12 * Math.cos(a)) + 0.45;        // front of the mouth faces the viewer
    const ca = Math.cos(a), sa = Math.sin(a);
    const molar = back > 0.55, tw = molar ? 0.092 : 0.07 + 0.012 * (back < 0.2), td = 0.04 + 0.07 * back, ch = 0.3 - 0.1 * back;
    const prof = [[0, molar ? 0.78 : 0.9, molar ? 0.8 : 0.22], [0.12, 1, molar ? 1 : 0.6], [0.4, 1.04, 1], [0.75, 0.9, 0.95], [1, 0.72, 0.8], [1.45, 0.5, 0.55], [1.9, 0.26, 0.3], [2.25, 0.06, 0.08]];
    const rings = prof.map(([t, sw, sd], r) => Array.from({ length: U }, (_, u) => {
      const th = u / U * Math.PI * 2, sq = c => Math.sign(c) * Math.pow(Math.abs(c), 0.7);
      const lx = tw * sw * sq(Math.cos(th)), lz = td * sd * sq(Math.sin(th));
      const cusp = molar && r === 0 ? 0.035 * Math.max(0, Math.cos(th * 2)) : 0;
      const y = 0.03 + t * ch - cusp;
      return [cx + lx * ca - lz * sa, upper ? y : -y, cz + lx * sa + lz * ca];
    }));
    for (let r = 0; r < rings.length - 1; r++) for (let u = 0; u < U; u++)
      quads.push({ p: [rings[r][u], rings[r][(u + 1) % U], rings[r + 1][(u + 1) % U], rings[r + 1][u]], up: upper, root: r >= 4 });
    quads.push({ p: rings[0], up: upper, cap: true });
  };
  for (const up of [true, false]) {
    for (let i = 0; i < 14; i++) tooth(i, up);
    for (const off of [-0.13, 0.13]) gum.push({ up, pts: Array.from({ length: 61 }, (_, k) => { const a = (k / 60 - 0.5) * 2.9, r = 1 + off; return [0.92 * Math.sin(a) * r, (up ? 1 : -1) * 0.3, -(1.12 * Math.cos(a) * r) + 0.45]; }) });
  }

  const draw = (cv, time) => {
    const g = cv.getContext('2d'), w = cv.width, hh = cv.height;
    g.fillStyle = '#04121d'; g.fillRect(0, 0, w, hh);
    g.strokeStyle = 'rgba(127,227,232,.07)'; g.lineWidth = 1;
    for (let x = 0; x < w; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hh); g.stroke(); }
    for (let y = 0; y < hh; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const yaw = 0.7 * Math.sin(time * 0.45), pitch = 0.2 + 0.1 * Math.sin(time * 0.3);
    const open = 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(time * 0.8));
    const scan = Math.sin(time * 1.1) * 1.15;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), co = Math.cos(open), so = Math.sin(open);
    const P = ([x, y, z], up) => {
      if (up) y += 0.02; else { const zz = z - 1.0, y2 = y * co + zz * so, z2 = -y * so + zz * co; y = y2 - 0.02; z = z2 + 1.0; }
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, f = 4 / (4 + z2);
      return [w / 2 + x1 * f * w * 0.33, hh * 0.47 - y1 * f * w * 0.33, z2];
    };
    const items = quads.map(q => { const pp = q.p.map(v => P(v, q.up)); return { q, pp, z: pp.reduce((s, v) => s + v[2], 0) / pp.length, sx: q.p.reduce((s, v) => s + v[0], 0) / q.p.length }; });
    for (const G of gum) { const pp = G.pts.map(v => P(v, G.up)); items.push({ gum: true, pp, z: pp[30][2] + 0.4 }); }
    items.sort((a, b) => b.z - a.z);
    for (const it of items) {
      g.beginPath(); it.pp.forEach(([X, Y], k) => k ? g.lineTo(X, Y) : g.moveTo(X, Y));
      if (it.gum) { g.strokeStyle = 'rgba(255,107,157,.55)'; g.lineWidth = 1.5; g.stroke(); continue; }
      g.closePath();
      const d = Math.max(0.2, Math.min(1, 0.75 - it.z * 0.45)), lit = Math.abs(it.sx - scan) < 0.06;
      g.fillStyle = it.q.root ? 'rgba(6,26,42,.55)' : lit ? 'rgba(127,227,232,.45)' : `rgba(10,${40 + 50 * d},${62 + 60 * d},.94)`;
      g.fill();
      g.strokeStyle = lit ? 'rgba(255,255,255,.95)' : it.q.root ? `rgba(95,180,238,${d * 0.28})` : `rgba(127,227,232,${d * 0.8})`;
      g.lineWidth = lit ? 1.4 : 0.8; g.stroke();
    }
    const [sxp] = P([scan, 0, -0.6], true);
    const gr = g.createLinearGradient(sxp - 30, 0, sxp + 30, 0); gr.addColorStop(0, 'rgba(127,227,232,0)'); gr.addColorStop(0.5, 'rgba(127,227,232,.16)'); gr.addColorStop(1, 'rgba(127,227,232,0)');
    g.fillStyle = gr; g.fillRect(sxp - 30, 0, 60, hh);
  };
  window.__jawDraw = draw;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-jaw]').forEach(cv => {
    if (still) { draw(cv, 1.2); return; }
    let on = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(cv);
    const tick = t => { if (on) draw(cv, t / 1000); requestAnimationFrame(tick); };
    draw(cv, 1.2); requestAnimationFrame(tick);
  });
}
