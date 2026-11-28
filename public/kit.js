/* kit.js — shared toolkit for 《猫坐进了所有格子》
 * Canvas2D, 1920x1080. Picture area is 2.39:1 letterbox: PW x PH at y = LB.
 * Every frame is a pure function of film time t (no Math.random, no Date).
 */
(function () {
  const V = (window.V = {});
  V.W = 1920; V.H = 1080;
  V.PH = Math.round(1920 / 2.39); // 803
  V.LB = Math.round((1080 - V.PH) / 2); // 138
  V.PW = 1920;
  V.BPM = 120; V.BEAT = 0.5; V.BAR = 2;
  V.scenes = {};

  // ---------- math ----------
  V.clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  V.lerp = (a, b, t) => a + (b - a) * t;
  V.smooth = (a, b, x) => { const t = V.clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  V.prog = (t, t0, d) => V.clamp((t - t0) / d);
  V.fract = (x) => x - Math.floor(x);
  V.E = {
    out2: (t) => 1 - (1 - t) * (1 - t), out3: (t) => 1 - Math.pow(1 - t, 3), in2: (t) => t * t,
    io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outBounce: (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; },
  };
  V.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  V.hash2 = (x, y) => V.hash(x * 57.13 + y * 113.7);
  V.rng = function (seed) { let s = (seed * 9301 + 49297) % 233280 || 1; let a = s >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  V.noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return V.lerp(V.hash(i), V.hash(i + 1), u); };
  V.noise2 = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = V.hash2(ix, iy), b = V.hash2(ix + 1, iy), c = V.hash2(ix, iy + 1), d = V.hash2(ix + 1, iy + 1);
    return V.lerp(V.lerp(a, b, ux), V.lerp(c, d, ux), uy);
  };
  V.fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * V.noise2(x * f, y * f); f *= 2; a *= 0.5; } return s; };

  // ---------- canvases & caching ----------
  V.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cache = {};
  V.gfx = (key, w, h, fn) => { if (!cache[key]) { const c = V.canvas(w, h); fn(c.getContext('2d'), c); cache[key] = c; } return cache[key]; };

  // paper / fibre texture (greyscale noise, multiply it)
  V.paper = (key, w, h, o = {}) => V.gfx('paper:' + key, w, h, (g) => {
    const img = g.createImageData(w, h), d = img.data, r = V.rng(o.seed || 7);
    const base = o.base || [240, 232, 214], amt = o.amt == null ? 18 : o.amt, fib = o.fibre == null ? 1 : o.fibre;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = (V.fbm(x / 90, y / 90, 4) - 0.5) * amt * 1.6 + (r() - 0.5) * amt * 0.6 + (V.noise2(x / 3, y / 40) - 0.5) * amt * 0.5 * fib;
      const i = (y * w + x) * 4; d[i] = base[0] + n; d[i + 1] = base[1] + n; d[i + 2] = base[2] + n * 1.1; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  V.grain = (ctx, t, amt = 0.06, w = V.W, h = V.H) => {
    const g = V.gfx('grain' + (Math.floor(t * 12) % 6), 480, 270, (c) => {
      const img = c.createImageData(480, 270), d = img.data, r = V.rng(1 + (Math.floor(t * 12) % 6) * 13);
      for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      c.putImageData(img, 0, 0);
    });
    ctx.save(); ctx.globalAlpha = amt; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(g, 0, 0, w, h); ctx.restore();
  };
  V.vignette = (ctx, amt = 0.45, w = V.PW, h = V.PH) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${amt})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  };

  // ---------- text ----------
  V.FONT = {
    sans: '"Noto Sans CJK SC", "Inter", sans-serif',
    serif: '"Noto Serif CJK SC", "Crimson Text", serif',
    mono: '"Noto Sans Mono CJK SC", "DejaVu Sans Mono", monospace',
    jp: '"Noto Serif CJK JP", serif',
    pixel: '"Unifont", monospace',
  };
  V.text = (ctx, s, x, y, size, o = {}) => {
    ctx.save();
    ctx.font = `${o.italic ? 'italic ' : ''}${o.weight || 400} ${size}px ${o.font || V.FONT.sans}`;
    ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.track) ctx.letterSpacing = o.track + 'px';
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    if (o.shadow) { ctx.shadowColor = o.shadow.c; ctx.shadowBlur = o.shadow.b || 0; ctx.shadowOffsetX = o.shadow.x || 0; ctx.shadowOffsetY = o.shadow.y || 0; }
    if (o.stroke) { ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke; ctx.lineWidth = o.strokeW || 6; ctx.strokeText(s, x, y); }
    ctx.fillStyle = o.color || '#000'; ctx.fillText(s, x, y);
    ctx.restore();
  };
  V.vtext = (ctx, s, x, y, size, o = {}) => { [...s].forEach((ch, i) => V.text(ctx, ch, x, y + i * size * (o.lead || 1.08), size, { ...o, align: 'center', baseline: 'top' })); };

  // ---------- path helpers ----------
  V.rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  V.poly = (ctx, pts, close = true) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); };
  V.wobblyLine = (ctx, x1, y1, x2, y2, o = {}) => {
    const n = o.n || 16, amp = o.amp || 1.5, seed = o.seed || 1;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const k = i / n, nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      const off = (V.noise1(k * (o.freq || 6) + seed * 9.1) - 0.5) * 2 * amp;
      const x = V.lerp(x1, x2, k) + (nx / L) * off, y = V.lerp(y1, y2, k) + (ny / L) * off;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
  };
  // tapered brush stroke along polyline pts [[x,y]...], widths w0..w1..w2
  V.brushStroke = (ctx, pts, w, o = {}) => {
    const n = pts.length; if (n < 2) return;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const k = i / (n - 1), tin = o.taper ? o.taper[0] : 0.15, tout = o.taper ? o.taper[1] : 0.25;
      let ww = w * Math.min(1, tin ? k / tin : 1, tout ? (1 - k) / tout : 1);
      ww = Math.max(ww, w * (o.min || 0.08));
      if (o.press) ww *= 0.8 + 0.4 * V.noise1(k * 5 + (o.seed || 0));
      L.push([p[0] - dy * ww / 2, p[1] + dx * ww / 2]); R.push([p[0] + dy * ww / 2, p[1] - dx * ww / 2]);
    }
    ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fill();
  };
  V.bez = (p0, p1, p2, p3, n = 24) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };

  // ---------- letterbox ----------
  // lb: 0 = full frame, 1 = 2.39 letterbox
  V.bars = (ctx, lb = 1, color = '#000') => {
    if (lb <= 0) return; const h = V.LB * lb; ctx.fillStyle = color; ctx.fillRect(0, 0, V.W, h); ctx.fillRect(0, V.H - h, V.W, h);
  };
})();
(function () {
  // woodgrain / baren texture (grey, multiply at low alpha)
  V.woodgrain = (key, w, h, o = {}) => V.gfx('wood:' + key, w, h, (g) => {
    const img = g.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const warp = V.fbm(x / 400, y / 60, 3) * 30;
      const v = 0.5 + 0.5 * Math.sin((y + warp) / (o.period || 7)) * (0.5 + 0.5 * V.noise2(x / 300, y / 20));
      const sp = V.hash2(x, y) > 0.985 ? -60 : 0; // goma-zuri specks
      const n = 230 + v * 25 + sp + (V.noise2(x / 40, y / 40) - 0.5) * 30;
      const i = (y * w + x) * 4; d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  // fill a path with flat colour + woodgrain, offset for misregistration
  V.block = (ctx, path, color, o = {}) => {
    ctx.save(); ctx.translate(o.dx || 0, o.dy || 0);
    ctx.fillStyle = color; ctx.fill(path);
    if (o.grain !== false) { ctx.clip(path); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = o.grainA || 0.5; ctx.drawImage(V.woodgrain('g', 960, 402), 0, 0, V.PW, V.PH); }
    ctx.restore();
  };
  V.rectPath = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
})();

(function () {
  // floating dust motes in a light beam (deterministic in t)
  V.motes = (ctx, t, x, y, w, h, n = 60, seed = 1, color = '255,245,220', size = 2.2) => {
    ctx.save();
    for (let i = 0; i < n; i++) {
      const sx = V.hash(i * 3.7 + seed), sy = V.hash(i * 9.1 + seed), sp = 0.3 + V.hash(i * 1.3 + seed) * 0.7;
      const px = x + V.fract(sx + Math.sin(t * 0.3 * sp + i) * 0.02 + t * 0.006 * sp) * w, py = y + V.fract(sy - t * 0.02 * sp) * h;
      const a = (0.25 + 0.75 * Math.abs(Math.sin(t * sp * 1.7 + i))) * 0.55;
      ctx.fillStyle = `rgba(${color},${a})`; ctx.beginPath(); ctx.arc(px, py, size * (0.5 + V.hash(i + seed * 5)), 0, 7); ctx.fill();
    }
    ctx.restore();
  };
})();

// ambient: soft moving shapes laid over a scene — leaf dapple / cloud shadows (multiply) or cloud wisps (screen)
V.blob = (key, w, h, draw) => V.gfx('blob_' + key, w, h, draw);
V.dapple = (ctx, u, x, y, w, h, o = {}) => {
  const n = o.n || 14, r = V.rng(o.seed || 7), sz = o.size || 160, a = o.alpha || 0.16, sp = o.speed || 1;
  const leaf = V.blob('leaf' + sz, sz * 2, sz * 2, (g) => { const gr = g.createRadialGradient(sz, sz, 0, sz, sz, sz); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, sz * 2, sz * 2); });
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.globalCompositeOperation = o.mode || 'multiply';
  for (let i = 0; i < n; i++) { const bx = x + r() * w + Math.sin(u * 0.6 * sp + i * 1.7) * sz * 0.25 + (o.drift || 0) * u, by = y + r() * h + Math.cos(u * 0.5 * sp + i) * sz * 0.18, s = 0.4 + r() * 0.9;
    const span = w + sz * 4, wx = x - sz * 2 + (((bx - x + sz * 2) % span) + span) % span; ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(u * 0.9 * sp + i * 2.3)); ctx.drawImage(leaf, wx - sz * s * 1.3, by - sz * s, sz * 2 * s * 1.3, sz * 2 * s); }
  ctx.restore();
};
V.wisps = (ctx, u, x, y, w, h, o = {}) => { // drifting white cloud wisps (satellite)
  const r = V.rng(o.seed || 3), n = o.n || 6;
  const cl = V.blob('cloud', 400, 200, (g) => { const q = V.rng(11); for (let k = 0; k < 14; k++) { const cx = 60 + q() * 280, cy = 70 + q() * 60, rr = 30 + q() * 50, gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 400, 200); } });
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < n; i++) { const s = 1 + r() * 1.5, cx = ((r() * w + u * (o.speed || 40) * (0.7 + r() * 0.6)) % (w + 600)) + x - 300, cy = y + r() * h;
    if (o.shadow) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.28; ctx.filter = 'brightness(0) blur(8px)'; ctx.drawImage(cl, cx + 70, cy + 90, 400 * s, 200 * s); ctx.filter = 'none'; }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = o.alpha || 0.8; ctx.drawImage(cl, cx, cy, 400 * s, 200 * s); }
  ctx.restore();
};
