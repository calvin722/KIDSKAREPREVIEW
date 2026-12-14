// KidsKare site behavior: office switcher, remembered office, today's hours, contact form (draft).
{
  const store = {
    get() { try { return localStorage.getItem('kk-office'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('kk-office', v); } catch (e) {} },
  };

  // Phone menu: the Menu button opens and closes the page links.
  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-menu]').forEach(btn => {
    const head = btn.closest('header');
    btn.addEventListener('click', () => { btn.setAttribute('aria-expanded', String(head.classList.toggle('open'))); });
  });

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

// 3D tooth scan animation (lab and technology). Pure canvas: a smooth-shaded tooth turning under a soft scan ring.
{
  const quads = [], N = 48, ROWS = 40;
  const sq = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  // One smooth surface: a rounded crown on top that flows into two short, rounded roots.
  const pt = (v, th) => {
    const ph = v * Math.PI, s = Math.sin(ph), sy = Math.cos(ph), sx = s * sq(Math.cos(th), 0.85), sz = s * sq(Math.sin(th), 0.85);
    if (sy >= 0) {
      const wide = 1 + 0.1 * sy, x = 0.66 * wide * sx, z = 0.52 * wide * sz;
      return [x, 0.2 + 0.52 * sq(sy, 0.8) - 0.1 * Math.exp(-(x * x + z * z) / 0.06), z];
    }
    const gq = Math.exp(-Math.pow((Math.abs(sx) - 0.55) / 0.36, 2)), y = sy * (0.3 + 0.68 * gq), dp = Math.min(1, -y);
    return [0.66 * sx * (1 - 0.1 * dp), 0.2 + y, 0.52 * sz * (1 - 0.3 * dp)];
  };
  {
    const g = Array.from({ length: ROWS + 1 }, (_, r) => Array.from({ length: N }, (_, u) => pt(r / ROWS, u / N * Math.PI * 2)));
    for (let r = 0; r < ROWS; r++) for (let u = 0; u < N; u++) quads.push({ p: [g[r][u], g[r][(u + 1) % N], g[r + 1][(u + 1) % N], g[r + 1][u]] });
  }

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const star = (g, x, y, r, a) => {
    g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath();
    for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.22 : r, an = k * Math.PI / 4; g.lineTo(x + rr * Math.cos(an), y + rr * Math.sin(an)); }
    g.closePath(); g.fill();
  };
  const FLIP = (() => { const p = quads[N * 6].p, a = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], b = [p[3][0] - p[1][0], p[3][1] - p[1][1], p[3][2] - p[1][2]]; return a[2] * b[0] - a[0] * b[2] > 0 ? 1 : -1; })();
  const draw = (cv, time) => {
    const g = cv.getContext('2d'), w = cv.width, hh = cv.height, S = hh * 0.34, CX = w / 2, CY = hh * 0.5;
    const bg = g.createRadialGradient(CX, hh * 0.42, 10, CX, hh * 0.5, w * 0.75);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#e4f4fc'); bg.addColorStop(1, '#bfe2f5');
    g.fillStyle = bg; g.fillRect(0, 0, w, hh);
    g.fillStyle = 'rgba(21,112,184,.13)';
    for (let x = 18; x < w; x += 30) for (let y = 18; y < hh; y += 30) g.fillRect(x, y, 2, 2);
    const yaw = 0.8 * Math.sin(time * 0.6), pitch = 0.16 + 0.05 * Math.sin(time * 0.6);
    const scanY = 0.0 + 0.78 * Math.sin(time * 1.2);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const R = ([x, y, z]) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; return [x1, y * cp - z1 * sp, y * sp + z1 * cp]; };
    const P = ([x, y, z]) => { const f = 5 / (5 + z); return [CX + x * f * S, CY - (y + 0.12) * f * S]; };
    // soft shadow under the tooth
    const sh = g.createRadialGradient(CX, hh * 0.9, 2, CX, hh * 0.9, w * 0.22);
    sh.addColorStop(0, 'rgba(15,76,129,.22)'); sh.addColorStop(1, 'rgba(15,76,129,0)');
    g.save(); g.translate(0, hh * 0.9); g.scale(1, 0.22); g.translate(0, -hh * 0.9); g.fillStyle = sh; g.fillRect(0, 0, w, hh * 2); g.restore();
    const ring = front => {
      g.beginPath();
      for (let k = 0; k <= 48; k++) {
        const a = (front ? Math.PI : 0) + k / 48 * Math.PI, v = R([0.95 * Math.cos(a + yaw), scanY, 0.95 * Math.sin(a + yaw)]), [X, Y] = P(v);
        k ? g.lineTo(X, Y) : g.moveTo(X, Y);
      }
      g.strokeStyle = 'rgba(0,174,199,.12)'; g.lineWidth = 18; g.stroke(); g.strokeStyle = 'rgba(0,174,199,.22)'; g.lineWidth = 8; g.stroke();
      g.strokeStyle = 'rgba(0,174,199,.9)'; g.lineWidth = 2.2; g.stroke();
    };
    const L = [-0.42, 0.66, -0.62], items = [];
    for (const q of quads) {
      const v = q.p.map(R);
      const a = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]], b = [v[3][0] - v[1][0], v[3][1] - v[1][1], v[3][2] - v[1][2]];
      let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const len = Math.hypot(...n) || 1, m = [0, 1, 2].map(i => (v[0][i] + v[1][i] + v[2][i] + v[3][i]) / 4);
      n = n.map(x => FLIP * x / len);
      if (n[2] > 0.25) continue;                                            // faces pointing away from the viewer
      const my = (q.p[0][1] + q.p[1][1] + q.p[2][1] + q.p[3][1]) / 4;
      items.push({ pp: v.map(P), z: m[2], n, my });
    }
    items.sort((a, b) => b.z - a.z);
    ring(false);
    for (const it of items) {
      const d = Math.max(0, it.n[0] * L[0] + it.n[1] * L[1] + it.n[2] * L[2]);
      let col = mix([150, 201, 232], [255, 255, 255], Math.min(1, 0.42 + 0.72 * d));
      const spec = Math.pow(d, 14); if (spec > 0.02) col = mix(col, [255, 255, 255], Math.min(1, spec));
      g.fillStyle = g.strokeStyle = `rgb(${col})`; g.lineWidth = 1.2;
      g.beginPath(); it.pp.forEach(([X, Y], k) => k ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.closePath(); g.fill(); g.stroke();
    }
    ring(true);
    [[0.27, 0.2, 0], [0.74, 0.3, 2.1], [0.7, 0.72, 4.2], [0.22, 0.66, 1.2]].forEach(([fx, fy, ph]) => {
      const a = Math.max(0, Math.sin(time * 1.8 + ph)); if (a > 0.05) star(g, fx * w, fy * hh, 5 + 11 * a, 0.95 * a);
    });
  };
  window.__jawDraw = draw;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-jaw]').forEach(cv => {
    if (still) { draw(cv, 0.5); return; }
    let on = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(cv);
    const tick = t => { if (on) draw(cv, t / 1000); requestAnimationFrame(tick); };
    draw(cv, 0.5); requestAnimationFrame(tick);
  });
}
