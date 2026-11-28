/* gstyle.js — the walking cat takes on a little of each world it walks through.
 * The cat is drawn solid into an off-screen buffer, then finished per world ("look"): pixels, phosphor, ink bleed,
 * comic outline, rim light, tesserae, heat, misregistered print… Across a world boundary the two looks cross-fade. */
(function () {
  const CW = 1100, CH = 760, OX = 550, OY = 650;
  const mk = () => { const c = V.canvas(CW, CH); return [c, c.getContext('2d', { willReadFrequently: true })]; };
  const [base, bg] = mk(), [work, wg] = mk(), [outA, oa] = mk(), [outB, ob] = mk(), [tiny, tg] = mk();
  const LOOK = {
    s00_thermal: { k: 'thermal' }, s_egypt: { k: 'rim', c: '#e8bf62', w: 0.018 }, s_roman: { k: 'mosaic', n: 11 }, s_type: { k: 'ink' }, s_medieval: { k: 'ink', gold: true },
    s02_glass: { k: 'glass' }, s_suzhou: { k: 'ink' }, s_vermeer: { k: 'rim', c: '#f4d6a0', w: 0.03, dir: -1 }, s01_ukiyoe: { k: 'ink' }, s03_mondrian: { k: 'plain' },
    s_warhol: { k: 'pop' }, s04_manga: { k: 'manga' }, s_jigsaw: { k: 'rim', c: '#ffe1ad', w: 0.022 }, s_crossword: { k: 'rim', c: '#ffffff', w: 0.016 }, s_ice: { k: 'rim', c: '#e4f2ff', w: 0.022, dir: -1 },
    s_tetris: { k: 'pixel', n: 9, pal: 'gb' }, s05_pixel: { k: 'pixel', n: 8, outline: true }, s_mine: { k: 'pixel', n: 6 }, s08_crt: { k: 'crt' }, s06_sheet: { k: 'plain' },
    s07_metro: { k: 'plain' }, s09_manual: { k: 'plain' }, s_zoom: { k: 'rim', c: '#cfe0ff', w: 0.016 }, s_captcha: { k: 'rim', c: '#fff3dc', w: 0.02, dir: -1 }, s10_xray: { k: 'plain' },
    s_tilt: { k: 'rim', c: '#ffe7c0', w: 0.02 }, s11_sat: { k: 'plain' }, s_film: { k: 'sepia' },
  };
  V.catLook = (id) => LOOK[id] || { k: 'plain' };
  const SHADOWLESS = new Set(['s00_thermal', 's_tetris', 's08_crt', 's_mine', 's11_sat', 's10_xray', 's02_glass', 's05_pixel', 's03_mondrian', 's_warhol', 's04_manga', 's06_sheet', 's07_metro']);
  V.catCastsShadow = (id) => !SHADOWLESS.has(id);

  // helpers on the work buffer
  const tint = (g, src, color, x = 0, y = 0, blur = 0) => { wg.setTransform(1, 0, 0, 1, 0, 0); wg.globalCompositeOperation = 'source-over'; wg.filter = 'none'; wg.clearRect(0, 0, CW, CH); wg.drawImage(src, x, y); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = color; wg.fillRect(0, 0, CW, CH); wg.globalCompositeOperation = 'source-over'; g.save(); if (blur) g.filter = `blur(${blur}px)`; g.drawImage(work, 0, 0); g.restore(); };
  const rim = (g, h, color, w, dir) => { // the lit edge: the shape minus itself shifted away from the light
    wg.setTransform(1, 0, 0, 1, 0, 0); wg.clearRect(0, 0, CW, CH); wg.globalCompositeOperation = 'source-over'; wg.drawImage(base, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = color; wg.fillRect(0, 0, CW, CH);
    wg.globalCompositeOperation = 'destination-out'; wg.drawImage(base, -dir * w * h, w * h * 0.7); wg.globalCompositeOperation = 'source-over';
    g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = 'blur(1.2px)'; g.globalAlpha = 0.85; g.drawImage(work, 0, 0); g.restore(); };
  let dots = null;
  const dotPat = (g) => { if (!dots) { const c = V.canvas(10, 10), x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(5, 5, 1.7, 0, 7); x.fill(); dots = g.createPattern(c, 'repeat'); } return dots; };

  function finish(g, look, h, t, flipDir) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, CW, CH);
    const k = look.k;
    if (k === 'plain') { g.drawImage(base, 0, 0); return; }
    if (k === 'rim') { g.drawImage(base, 0, 0); rim(g, h, look.c, look.w, (look.dir || 1) * flipDir); return; }
    if (k === 'ink') { // wet ink: a pale bleed halo, a soft dark body, a slightly darker core
      tint(g, base, 'rgba(30,24,20,.35)', 0, 0, Math.max(3, h * 0.025)); g.drawImage(base, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.25; g.filter = `blur(${h * 0.04}px)`; g.fillStyle = '#3b3128'; g.fillRect(0, 0, CW, CH); g.restore();
      if (look.gold) rim(g, h, '#d9a83a', 0.016, flipDir); return; }
    if (k === 'glass') { tint(g, base, 'rgba(255,180,80,.5)', 0, 0, h * 0.05); g.drawImage(base, 0, 0); rim(g, h, '#7fb8ff', 0.025, flipDir); rim(g, h, '#ff6a5a', 0.018, -flipDir); return; }
    if (k === 'thermal') { tint(g, base, 'rgba(255,40,110,.8)', 0, 0, h * 0.06); wg.clearRect(0, 0, CW, CH); wg.globalCompositeOperation = 'source-over'; wg.drawImage(base, 0, 0); wg.globalCompositeOperation = 'source-in'; const gr = wg.createLinearGradient(0, OY - h, 0, OY); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.45, '#ffb300'); gr.addColorStop(1, '#ff4a1a'); wg.fillStyle = gr; wg.fillRect(0, 0, CW, CH); wg.globalCompositeOperation = 'source-over'; g.save(); g.filter = 'blur(2px)'; g.drawImage(work, 0, 0); g.restore(); return; }
    if (k === 'pop') { tint(g, base, '#00b4f0', -0.03 * h, 0.012 * h); g.save(); g.globalCompositeOperation = 'multiply'; tint(g, base, '#ff2aa0', 0.03 * h, -0.012 * h); g.restore(); g.drawImage(base, 0, 0); return; }
    if (k === 'manga') { const o = Math.max(3, h * 0.018); for (let a = 0; a < 8; a++) tint(g, base, '#000', Math.cos(a * Math.PI / 4) * o * 2, Math.sin(a * Math.PI / 4) * o * 2); for (let a = 0; a < 8; a++) tint(g, base, '#fff', Math.cos(a * Math.PI / 4) * o, Math.sin(a * Math.PI / 4) * o); g.drawImage(base, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = dotPat(g); g.fillRect(0, OY - h * 0.45, CW, CH); g.restore(); return; }
    if (k === 'sepia') { g.drawImage(base, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(90,60,30,.35)'; g.fillRect(0, 0, CW, CH); g.globalAlpha = 0.12 + 0.06 * Math.sin(t * 37); g.fillStyle = '#e8d5b0'; g.fillRect(0, 0, CW, CH); g.restore(); return; }
    if (k === 'crt') { const o = Math.max(2, h * 0.01); for (let a = 0; a < 8; a++) tint(g, base, '#6dff9b', Math.cos(a * Math.PI / 4) * o, Math.sin(a * Math.PI / 4) * o, 1); tint(g, base, 'rgba(70,255,140,.6)', 0, 0, h * 0.05); tint(g, base, '#062012');
      g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = (t * 120) % 4; y < CH; y += 4) g.fillRect(0, y, CW, 1.6); g.restore(); return; }
    if (k === 'pixel' || k === 'mosaic') {
      const n = look.n, w = Math.ceil(CW / n), hh = Math.ceil(CH / n); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, w + 2, hh + 2); tg.imageSmoothingEnabled = true; tg.drawImage(base, 0, 0, w, hh);
      const img = tg.getImageData(0, 0, w, hh), d = img.data;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) { d[i + 3] = 0; continue; } d[i + 3] = 255; const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (look.pal === 'gb') { const p = lum > 90 ? [139, 172, 15] : [15, 56, 15]; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; } }
      tg.putImageData(img, 0, 0);
      if (k === 'pixel') { g.imageSmoothingEnabled = false; if (look.outline) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.drawImage(tiny, 0, 0, w, hh, dx * n, dy * n, w * n, hh * n); } g.globalCompositeOperation = 'source-in'; g.fillStyle = '#f6f0d8'; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = 'source-over'; }
        g.drawImage(tiny, 0, 0, w, hh, 0, 0, w * n, hh * n); g.imageSmoothingEnabled = true; return; }
      // mosaic: each sample becomes a tessera with a grout gap and a little jitter in tone and position
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (!d[i + 3]) continue; const hsh = V.hash(x * 13.1 + y * 7.7), v = (hsh - 0.5) * 26;
        g.fillStyle = `rgb(${V.clamp((d[i] + v) / 255) * 255},${V.clamp((d[i + 1] + v) / 255) * 255},${V.clamp((d[i + 2] + v * 0.8) / 255) * 255})`; g.fillRect(x * n + 1 + (hsh - 0.5) * 1.5, y * n + 1 + (V.hash(x + y * 3.3) - 0.5) * 1.5, n - 2, n - 2); }
      return; }
    g.drawImage(base, 0, 0);
  }

  // draw the walking cat at (x, y) [frame coords] with height h, blending look A → B by mix
  V.drawStyledCat = (ctx, x, y, drawCat, h, lookA, lookB, mix, t, flip) => {
    bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, CW, CH); bg.save(); bg.translate(OX, OY); drawCat(bg); bg.restore();
    const fd = flip ? -1 : 1;
    if (mix <= 0.001 || lookA === lookB) { finish(oa, lookA, h, t, fd); ctx.drawImage(outA, x - OX, y - OY); return; }
    if (mix >= 0.999) { finish(oa, lookB, h, t, fd); ctx.drawImage(outA, x - OX, y - OY); return; }
    finish(oa, lookA, h, t, fd); finish(ob, lookB, h, t, fd);
    ctx.save(); ctx.globalAlpha = 1 - mix; ctx.drawImage(outA, x - OX, y - OY); ctx.globalAlpha = mix; ctx.drawImage(outB, x - OX, y - OY); ctx.restore();
  };
})();

/* landing: a small, world-appropriate reaction when the cat sits down (drawn in scene coordinates) */
(function () {
  const FX = { s_egypt: ['dust', '230,200,140'], s_roman: ['tiles'], s_type: ['ink'], s_medieval: ['sparkle', '240,200,90'], s02_glass: ['sparkle', '255,240,200'], s_suzhou: ['ink'],
    s_vermeer: ['dust', '255,235,190'], s03_mondrian: ['blocks'], s_warhol: ['dots'], s_jigsaw: ['dust', '255,230,190'], s_crossword: ['dust', '240,235,220'],
    s05_pixel: ['pixel', '#f6f0d8'], s08_crt: ['pixel', '#6dff9b'], s_tilt: ['dust', '200,190,170'], s09_manual: ['lines'], s07_metro: ['ring'], s06_sheet: ['ring'] };
  V.landFx = (g, id, x, y, h, q) => { // q: seconds since landing
    const f = FX[id]; if (!f || q < 0 || q > 0.7) return; const k = q / 0.7, r = V.rng(id.length * 7 + 3);
    g.save();
    if (f[0] === 'dust') for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, d = (0.25 + r() * 0.35) * h * V.E.out3(k), yy = y - r() * h * 0.08 - k * h * 0.05, rad = h * (0.04 + r() * 0.04) * (0.6 + k);
      g.fillStyle = `rgba(${f[1]},${0.45 * (1 - k)})`; g.beginPath(); g.arc(x + s * d, yy, rad, 0, 7); g.fill(); }
    if (f[0] === 'ink') { for (let i = 0; i < 12; i++) { const a = Math.PI + (i / 11) * Math.PI, d = h * (0.3 + r() * 0.25) * V.E.out3(Math.min(1, k * 2)), rad = h * (0.008 + r() * 0.012);
      g.fillStyle = `rgba(20,16,14,${0.85 * (1 - V.smooth(0.5, 1, k))})`; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.25 - h * 0.01, rad, 0, 7); g.fill(); } }
    if (f[0] === 'sparkle') for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + 0.7 * r()), d = h * (0.45 + r() * 0.3), s = h * 0.05 * Math.sin(Math.PI * V.clamp(k * 1.4 - r() * 0.4));
      if (s <= 0) continue; const cx = x + Math.cos(a) * d, cy = y - h * 0.45 + Math.sin(a) * d * 0.7; g.fillStyle = `rgba(${f[1]},.95)`; g.beginPath(); g.moveTo(cx, cy - s); g.lineTo(cx + s * 0.22, cy - s * 0.22); g.lineTo(cx + s, cy); g.lineTo(cx + s * 0.22, cy + s * 0.22); g.lineTo(cx, cy + s); g.lineTo(cx - s * 0.22, cy + s * 0.22); g.lineTo(cx - s, cy); g.lineTo(cx - s * 0.22, cy - s * 0.22); g.closePath(); g.fill(); }
    if (f[0] === 'tiles' || f[0] === 'pixel' || f[0] === 'blocks') { const cols = f[0] === 'blocks' ? ['#d42a1f', '#1f3e8c', '#f2c418', '#111'] : f[0] === 'tiles' ? ['#2a2522', '#8a7b66', '#c9b99a', '#5b4c3f'] : [f[1]];
      for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1, vx = sd * h * (0.3 + r() * 0.6), vy = -h * (0.5 + r() * 0.6), tt = q, px = x + sd * h * 0.36 + vx * tt, py = y - h * 0.05 + vy * tt + h * 3.2 * tt * tt, s = h * (f[0] === 'pixel' ? 0.035 : 0.03);
        if (py > y + 4) continue; g.globalAlpha = 1 - V.smooth(0.6, 1, k); g.fillStyle = cols[i % cols.length]; g.save(); g.translate(px, py); if (f[0] !== 'pixel') g.rotate(tt * (r() - 0.5) * 12); g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } }
    if (f[0] === 'dots') { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, d = h * (0.55 + 0.25 * V.E.out3(k)); g.fillStyle = i % 2 ? `rgba(255,42,160,${1 - k})` : `rgba(0,180,240,${1 - k})`; g.beginPath(); g.arc(x + Math.cos(a) * d * 0.8, y - h * 0.45 + Math.sin(a) * d * 0.6, h * 0.025 * (1 - k * 0.5), 0, 7); g.fill(); } }
    if (f[0] === 'lines') { g.strokeStyle = `rgba(20,20,20,${1 - k})`; g.lineWidth = Math.max(2, h * 0.012); g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const yy = y - h * (0.05 + i * 0.07), x0 = x + s * h * (0.42 + 0.1 * k); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + s * h * 0.12, yy - h * 0.02 * i); g.stroke(); } }
    if (f[0] === 'ring') { g.strokeStyle = `rgba(30,120,220,${0.8 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - 2, h * (0.3 + 0.5 * V.E.out3(k)), h * (0.06 + 0.1 * V.E.out3(k)), 0, 0, 7); g.stroke(); }
    g.restore();
  };
})();
