/* 24 · CAPTCHA. "请选择包含 猫 的所有图块". The cat walks onto the page and sits in tile 8.
 * The cursor clicks it; like a real CAPTCHA, the tile fades and a new image comes in — the cat again. Click; again.
 * Then every tile refreshes, and every tile has the cat: it has sat in all the grids. 验证 → 请再试一次. */
(function () {
  const GX = 690, GY = 180, TS = 176, GAP = 6, MX = 674, MY = 16, MW = 572, MH = 772;
  const tileXY = (i) => [GX + (i % 3) * (TS + GAP), GY + Math.floor(i / 3) * (TS + GAP)];
  const CATT = 7;
  // a soft "photo" of a room: wall, skirting, wooden floor, window light, sofa, plant, rug
  const room = (key, alt) => V.gfx('cap_' + key, 540, 540, (g) => {
    const r = V.rng(alt ? 77 : 33), H = 540, W = 540, wallH = alt ? 200 : 236;
    let gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, alt ? '#e8dfd2' : '#efe7da'); gr.addColorStop(1, alt ? '#cfc4b4' : '#d8cdbb'); g.fillStyle = gr; g.fillRect(0, 0, W, wallH);
    g.fillStyle = '#f6f1e8'; g.fillRect(0, wallH - 14, W, 14); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, wallH, W, 4);
    // floor planks
    gr = g.createLinearGradient(0, wallH, 0, H); gr.addColorStop(0, alt ? '#a87a52' : '#b98a5e'); gr.addColorStop(1, alt ? '#7d5638' : '#8e6241'); g.fillStyle = gr; g.fillRect(0, wallH, W, H - wallH);
    for (let k = 0; k < 9; k++) { const y = wallH + Math.pow(k / 9, 1.6) * (H - wallH) + 6; g.fillStyle = 'rgba(60,35,20,.25)'; g.fillRect(0, y, W, 1.5); for (let j = 0; j < 4; j++) { const x = (r() * W + k * 60) % W; g.fillRect(x, y, 1.5, (H - wallH) * 0.08 * (1 + k / 4)); } }
    for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,230,200' : '50,30,15'},${0.04 * r()})`; g.fillRect(r() * W, wallH + r() * (H - wallH), 30 + r() * 60, 1); }
    // window light on the floor
    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,236,200,.28)'; V.poly(g, alt ? [[300, wallH + 20], [460, wallH + 20], [540, H], [260, H]] : [[60, wallH + 30], [240, wallH + 30], [330, H], [20, H]]); g.fill(); g.restore();
    if (!alt) {
      // sofa (left), plant (right), rug (centre)
      g.fillStyle = '#5d6f7d'; V.rr(g, -40, 150, 220, 170, 26); g.fill(); g.fillStyle = '#6f8392'; V.rr(g, -40, 120, 200, 70, 24); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-40, 318, 220, 12);
      g.fillStyle = '#e9e4da'; g.beginPath(); g.ellipse(300, 470, 210, 60, 0, 0, 7); g.fill(); g.strokeStyle = '#c9b8a0'; g.lineWidth = 6; g.beginPath(); g.ellipse(300, 470, 188, 50, 0, 0, 7); g.stroke();
      g.fillStyle = '#c98f5b'; V.poly(g, [[440, 300], [500, 300], [490, 360], [450, 360]]); g.fill(); g.fillStyle = '#4c7c4f'; for (let k = 0; k < 11; k++) { g.save(); g.translate(470, 300); g.rotate(-1.4 + k * 0.28); g.beginPath(); g.ellipse(0, -60, 13, 60, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#f7f3ea'; g.fillRect(250, 30, 150, 120); g.strokeStyle = '#8a7660'; g.lineWidth = 6; g.strokeRect(250, 30, 150, 120); g.fillStyle = '#9db7c9'; g.fillRect(262, 42, 126, 96);
    } else {
      g.fillStyle = '#7a4d3a'; V.rr(g, 330, 120, 260, 150, 20); g.fill(); g.fillStyle = '#8d5b45'; V.rr(g, 330, 96, 240, 60, 20); g.fill();
      g.fillStyle = '#d7c9a8'; g.beginPath(); g.ellipse(200, 440, 230, 70, 0, 0, 7); g.fill();
      g.fillStyle = '#ddd2bd'; V.rr(g, 40, 60, 120, 140, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(60, 80, 80, 100);
    }
    // lens: vignette + grain + softness
    gr = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 420); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},.05)`; g.fillRect(r() * W, r() * H, 1.5, 1.5); }
  });
  const POSE = ['sit', 'loaf', 'side', 'sit', 'loaf', 'side', 'loaf', 'sit', 'sit'];
  // a tile image: base = original slice, or a crop of the alt room; cat pose drawn into it
  function tile(g, i, x, y, img, u, catPose, m, always, a = 1) {
    g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x, y, TS, TS); g.clip();
    if (img === 0) g.drawImage(room('a', false), (i % 3) * 180, Math.floor(i / 3) * 180, 180, 180, x, y, TS, TS);
    else { const c = room('b', true), sx = (V.hash(i * 7 + img) * 300) | 0, sy = 180 + ((V.hash(i * 3 + img) * 120) | 0); g.drawImage(c, sx, sy, 200, 200, x, y, TS, TS); }
    if (catPose) {
      const st = { fill: '#121014', eye: '#d6df3f' }, o = Object.assign({}, m || { wrap: 1 }, { always });
      const cx = x + TS / 2 + (img ? (V.hash(i + img) - 0.5) * 30 : 0), by = y + TS - 10;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, by, TS * 0.3, 8, 0, 0, 7); g.fill();
      if (catPose === 'sit') V.cat.sit(g, cx, by, 140, o, st);
      else if (catPose === 'loaf') V.cat.loaf(g, cx, by, 110, o, st);
      else if (catPose === 'curl') V.cat.curl(g, cx, by, 120, o, st);
      else if (catPose === 'side') V.cat.side(g, cx, by, 120, o, st);
    }
    g.restore();
  }
  const check = (g, x, y, k) => { g.save(); g.translate(x + 22, y + 22); g.scale(k, k); g.fillStyle = '#4a8fe7'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-2, 7); g.lineTo(9, -6); g.stroke(); g.restore(); };
  V.scenes.s_captcha = {
    tileRect: (i) => { const [x, y] = tileXY(i); return [x, y, TS, TS]; },
    spot: [GX + (CATT % 3) * (TS + GAP) + TS / 2, GY + 2 * (TS + GAP) + TS - 10, 140],
    cell: [GX + TS + GAP, GY + 2 * (TS + GAP), TS, TS],
    hudStyle: { font: V.FONT.mono, color: '#2b3a52', stroke: 'rgba(255,255,255,.9)', cardBg: 'rgba(255,255,255,.97)', cardInk: '#1f2b3d', cardEdge: '#4a8fe7' },
    draw(ctx, u) {
      // blurred page behind
      ctx.fillStyle = '#e6e9ee'; ctx.fillRect(0, 0, V.PW, V.PH);
      ctx.save(); ctx.filter = 'blur(6px)'; ctx.fillStyle = '#fff'; ctx.fillRect(120, 80, 440, 640); ctx.fillStyle = '#d4dae3'; for (let k = 0; k < 9; k++) ctx.fillRect(160, 130 + k * 60, 360 * (0.5 + 0.5 * V.hash(k)), 22); ctx.fillStyle = '#fff'; ctx.fillRect(1360, 80, 440, 640); ctx.fillStyle = '#d4dae3'; for (let k = 0; k < 9; k++) ctx.fillRect(1400, 130 + k * 60, 360 * (0.5 + 0.5 * V.hash(k + 9)), 22); ctx.restore();
      ctx.fillStyle = 'rgba(20,24,32,.35)'; ctx.fillRect(0, 0, V.PW, V.PH);
      // modal
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; ctx.fillRect(MX, MY, MW, MH); ctx.restore();
      ctx.fillStyle = '#4a8fe7'; ctx.fillRect(GX, MY + 14, 540, 150);
      V.text(ctx, '请选择包含', GX + 24, MY + 56, 22, { font: V.FONT.sans, color: '#fff' });
      V.text(ctx, '猫', GX + 24, MY + 116, 56, { font: V.FONT.sans, color: '#fff', weight: 900 });
      V.text(ctx, '的所有图块', GX + 90, MY + 114, 22, { font: V.FONT.sans, color: '#fff' });
      V.text(ctx, '如果没有，请点击“跳过”', GX + 24, MY + 148, 18, { font: V.FONT.sans, color: 'rgba(255,255,255,.85)' });
      // sample thumbnail in the header (a cat, of course)
      ctx.save(); ctx.fillStyle = '#d9cbb5'; ctx.fillRect(GX + 420, MY + 30, 104, 118); V.cat.sit(ctx, GX + 472, MY + 144, 96, { wrap: 1, always: true }, { fill: '#121014', eye: '#d6df3f' }); ctx.restore();
      // tiles
      const C1 = 2.4, C2 = 3.45, ALL = 4.45, VER = 5.75;
      const fadeOut = (c) => V.smooth(c + 0.3, c + 0.55, u), fadeIn = (c) => V.smooth(c + 0.6, c + 0.85, u);
      for (let i = 0; i < 9; i++) {
        const [x, y] = tileXY(i);
        if (i === CATT) {
          // the real cat's tile: image 0 → click → image 1 (cat again) → click → image 2 (cat again)
          const stage = u < C1 + 0.55 ? 0 : u < C2 + 0.55 ? 1 : 2, c = stage === 0 ? C1 : stage === 1 ? C2 : null;
          const sel = c != null && u > c ? V.E.outBack(V.prog(u, c, 0.2)) : 0, shrink = 1 - 0.12 * sel * (1 - fadeOut(c || 0));
          const a = stage === 0 ? 1 - fadeOut(C1) : stage === 1 ? fadeIn(C1) * (1 - fadeOut(C2)) : fadeIn(C2);
          ctx.fillStyle = '#fff'; ctx.fillRect(x, y, TS, TS);
          ctx.save(); ctx.translate(x + TS / 2, y + TS / 2); ctx.scale(shrink, shrink); ctx.translate(-x - TS / 2, -y - TS / 2);
          const m = V.cat.move(u - (stage === 0 ? 1.5 : stage === 1 ? C1 + 0.7 : C2 + 0.7));
          tile(ctx, i, x, y, stage, u, stage === 1 ? 'loaf' : 'sit', m, false, a);
          ctx.restore();
          if (sel > 0 && c != null && u < c + 0.55) check(ctx, x, y, sel);
        } else {
          const t0 = ALL + [0, 3, 6, 1, 4, 2, 5, 8, 7].indexOf(i) * 0.09, k = V.smooth(t0, t0 + 0.18, u), stage = u > t0 + 0.09 ? 3 : 0;
          ctx.fillStyle = '#fff'; ctx.fillRect(x, y, TS, TS);
          tile(ctx, i, x, y, stage, u, stage ? POSE[i] : null, { wrap: 1, tilt: (V.hash(i) - 0.5) * 0.3, blink: V.fract(u * 0.4 + V.hash(i)) < 0.04 }, true, stage ? k : 1 - k * 0.5);
        }
      }
      // footer: refresh / audio / info icons, verify button, error
      ctx.fillStyle = '#e8eaee'; ctx.fillRect(MX, GY + 3 * TS + 2 * GAP + 10, MW, 1);
      const fy = GY + 3 * TS + 2 * GAP + 40;
      const err = V.smooth(VER + 0.25, VER + 0.4, u);
      if (err < 1) ['↻', '🎧', 'ⓘ'].forEach((s, i) => V.text(ctx, s, GX + 8 + i * 46, fy + 10, 26, { font: V.FONT.sans, color: '#7a8496', alpha: 1 - err }));
      if (err > 0) V.text(ctx, '请再试一次', GX + 8, fy + 8, 24, { font: V.FONT.sans, color: '#d93025', weight: 700, alpha: err });
      const pressed = u > VER && u < VER + 0.15; V.rr(ctx, GX + 420, fy - 24, 120, 46, 4); ctx.fillStyle = pressed ? '#2f6fc4' : '#4a8fe7'; ctx.fill(); V.text(ctx, '验证', GX + 480, fy + 8, 22, { font: V.FONT.sans, color: '#fff', weight: 700, align: 'center' });
      // cursor: tile 8 (twice), then 验证
      const [tx, ty] = tileXY(CATT), P1 = [tx + TS * 0.7, ty + TS * 0.45], PV = [GX + 490, fy + 4];
      let cx, cy;
      if (u < C1) { const k = V.E.io3(V.prog(u, 1.7, 0.65)); cx = V.lerp(1500, P1[0], k); cy = V.lerp(760, P1[1], k); }
      else if (u < VER - 0.6) { const k = V.E.io3(V.prog(u, C2 - 0.4, 0.35)) * (1 - V.E.io3(V.prog(u, C2 + 0.3, 0.4))); cx = P1[0] + k * 6; cy = P1[1] - k * 30; }
      else { const k = V.E.io3(V.prog(u, VER - 0.6, 0.55)); cx = V.lerp(P1[0], PV[0], k); cy = V.lerp(P1[1], PV[1], k); }
      const click = [C1, C2, VER].some((c) => u > c - 0.03 && u < c + 0.1);
      ctx.save(); ctx.translate(cx, cy); if (click) ctx.scale(0.88, 0.88); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2; V.poly(ctx, [[0, 0], [0, 34], [9, 26], [15, 40], [21, 37], [15, 24], [26, 24]]); ctx.fill(); ctx.stroke(); ctx.restore();
      V.grain(ctx, u, 0.035, V.PW, V.PH);
    },
  };
})();
