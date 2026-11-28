/* 15 · ink-wash handscroll. All observations become one long landscape scroll; the cat walks its length and sits in the
 * red seal at the end of the inscription. The seal is re-carved: a cat in white relief on red. */
(function () {
  const PAPER = [236, 228, 208], INK = '#1b1a1a', RED = '#b8291f';
  // ---------- ink landscape: massifs with ridge lines, hemp-fibre texture strokes, moss dots, pines, mist, a boat ----------
  function massif(g, xc, yb, W, H, k, seed) { // k = ink strength (far 0.3 … near 1)
    const r = V.rng(seed), N = 90, prof = [];
    const peaks = []; for (let i = 0; i < 3 + Math.floor(r() * 3); i++) peaks.push([(r() - 0.5) * 0.8, 0.45 + r() * 0.55, 0.08 + r() * 0.16]);
    for (let i = 0; i <= N; i++) { const t = i / N - 0.5; let h = 0; for (const [c, a, w] of peaks) h = Math.max(h, a * Math.exp(-Math.pow((t - c) / w, 2))); h *= 1 - Math.pow(Math.abs(t) * 2, 4); h += (V.noise1(i * 0.35 + seed) - 0.5) * 0.06; prof.push([xc + t * W, yb - Math.max(0, h) * H]); }
    // wash body: dark near the ridge, fading into mist
    const path = new Path2D(); path.moveTo(xc - W / 2, yb); prof.forEach((p) => path.lineTo(p[0], p[1])); path.lineTo(xc + W / 2, yb); path.closePath();
    g.save(); g.clip(path);
    const top = yb - H; const wg = g.createLinearGradient(0, top, 0, yb); wg.addColorStop(0, `rgba(24,22,22,${0.55 * k})`); wg.addColorStop(0.55, `rgba(24,22,22,${0.22 * k})`); wg.addColorStop(1, 'rgba(24,22,22,0)'); g.fillStyle = wg; g.fillRect(xc - W / 2, top, W, H);
    // hemp-fibre strokes (披麻皴) running down the slopes
    g.strokeStyle = `rgba(20,18,18,${0.22 * k})`; g.lineCap = 'round';
    for (let i = 0; i < 260 * (W / 900); i++) { const j = Math.floor(r() * N), p = prof[j], q = prof[Math.min(N, j + 1)]; const slope = (q[1] - p[1]) / (q[0] - p[0] + 1e-6); const y0 = p[1] + r() * (yb - p[1]) * 0.6; const len = 20 + r() * 50; const dx = slope > 0 ? -1 : 1; g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(p[0] + (r() - 0.5) * 20, y0); g.quadraticCurveTo(p[0] + dx * len * 0.3, y0 + len * 0.5, p[0] + dx * len * 0.45 + (r() - 0.5) * 8, y0 + len); g.stroke(); }
    g.restore();
    // ridge line: a dry brush with pressure
    g.fillStyle = `rgba(18,16,16,${0.85 * k})`; V.brushStroke(g, prof, 5 * k + 1.5, { taper: [0.05, 0.05], min: 0.25, press: true, seed });
    // moss dots (苔点) and tiny trees on the ridge
    for (let i = 0; i < 40 * (W / 900); i++) { const p = prof[Math.floor(r() * N)]; g.fillStyle = `rgba(14,12,12,${0.8 * k})`; g.beginPath(); g.ellipse(p[0] + (r() - 0.5) * 10, p[1] + r() * 14, 2 + r() * 3.5 * k, 1.5 + r() * 2.5 * k, r(), 0, 7); g.fill(); }
    for (let i = 0; i < 10; i++) { const p = prof[Math.floor(r() * N)]; if (p[1] > yb - H * 0.35) continue; g.fillStyle = `rgba(14,12,12,${0.75 * k})`; V.brushStroke(g, [[p[0], p[1] + 2], [p[0] + 1, p[1] - 14 * k]], 2, { taper: [0, 0.5] }); for (let t = 0; t < 4; t++) { g.beginPath(); g.arc(p[0] + (r() - 0.5) * 10, p[1] - 6 - r() * 12 * k, 2.2 * k + 1, 0, 7); g.fill(); } }
  }
  function pine(g, x, y, s) { const r = V.rng(Math.floor(x));
    g.fillStyle = INK; V.brushStroke(g, V.bez([x, y], [x + s * 0.12, y - s * 0.4], [x - s * 0.12, y - s * 0.7], [x + s * 0.04, y - s], 16), s * 0.07, { taper: [0, 0.4], press: true, seed: x });
    for (let k = 0; k < 4; k++) { const yy = y - s * (0.45 + k * 0.17), cx = x + (k % 2 ? 1 : -1) * s * 0.18, w = s * (0.38 - k * 0.05);
      V.brushStroke(g, [[x, yy + 6], [cx, yy]], 3, { taper: [0.1, 0.5] });
      for (let n = 0; n < 3; n++) { g.fillStyle = `rgba(18,16,16,${0.55 + r() * 0.3})`; g.beginPath(); g.ellipse(cx + (r() - 0.5) * w * 0.6, yy - 4 + (r() - 0.5) * 6, w * (0.45 + r() * 0.2), s * 0.04, (r() - 0.5) * 0.2, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(18,16,16,.25)'; g.beginPath(); g.ellipse(cx, yy - 2, w * 0.85, s * 0.07, 0, 0, 7); g.fill(); } }
  const land = () => V.gfx('scroll2', 3840, 803, (g) => {
    g.drawImage(V.paper('silk', 960, 201, { base: PAPER, amt: 12, seed: 5 }), 0, 0, 3840, 803);
    // far, pale massifs
    [[300, 470, 900, 260], [1300, 460, 1100, 300], [2400, 470, 1000, 240], [3300, 465, 900, 280]].forEach(([x, y, w, h], i) => massif(g, x, y, w, h, 0.32, 10 + i));
    // mist
    for (let i = 0; i < 5; i++) { const y = 470 + V.hash(i) * 40; const mg = g.createLinearGradient(0, y - 60, 0, y + 50); mg.addColorStop(0, 'rgba(236,228,208,0)'); mg.addColorStop(0.55, 'rgba(236,228,208,.9)'); mg.addColorStop(1, 'rgba(236,228,208,0)'); g.fillStyle = mg; g.fillRect(i * 800 - 100, y - 60, 1000, 110); }
    // mid massifs, darker, with a waterfall
    [[700, 640, 800, 380], [1900, 650, 900, 420], [3000, 640, 850, 360]].forEach(([x, y, w, h], i) => massif(g, x, y, w, h, 0.65, 30 + i));
    g.fillStyle = 'rgba(236,228,208,.95)'; V.brushStroke(g, [[1880, 330], [1886, 420], [1882, 520], [1890, 600]], 10, { taper: [0.3, 0.3] });
    // lower mist & water (left as paper)
    const wg = g.createLinearGradient(0, 600, 0, 700); wg.addColorStop(0, 'rgba(236,228,208,0)'); wg.addColorStop(1, 'rgba(236,228,208,.95)'); g.fillStyle = wg; g.fillRect(0, 600, 3840, 110);
    g.strokeStyle = 'rgba(30,28,28,.25)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const x = V.hash(i * 3) * 3700, y = 700 + V.hash(i * 7) * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + V.hash(i) * 50, y); g.stroke(); }
    // near rocks + pines (dark), and a fishing boat
    [[260, 803, 520, 150], [1400, 803, 600, 130], [2700, 803, 520, 140]].forEach(([x, y, w, h], i) => massif(g, x, y, w, h, 1, 60 + i));
    [[180, 720, 150], [240, 730, 120], [1460, 730, 140], [2640, 728, 150], [2700, 740, 110]].forEach(([x, y, s2]) => pine(g, x, y, s2));
    g.fillStyle = INK; g.beginPath(); g.moveTo(980, 712); g.quadraticCurveTo(1030, 726, 1080, 712); g.lineTo(1070, 718); g.quadraticCurveTo(1030, 730, 990, 718); g.fill(); V.brushStroke(g, [[1040, 712], [1020, 640]], 2, { taper: [0, 0.3] }); g.beginPath(); g.arc(1010, 702, 6, 0, 7); g.fill();
    // a pavilion with a lattice window (a grid even here)
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(2200, 590, 80, 50); g.beginPath(); g.moveTo(2180, 590); g.lineTo(2240, 556); g.lineTo(2300, 590); g.stroke(); for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(2200 + i * 20, 590); g.lineTo(2200 + i * 20, 640); g.stroke(); }
    // birds
    g.strokeStyle = 'rgba(24,22,22,.7)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = 1500 + i * 40, y = 160 + (i % 2) * 14; g.beginPath(); g.moveTo(x - 9, y - 3); g.quadraticCurveTo(x - 3, y - 7, x, y); g.quadraticCurveTo(x + 3, y - 7, x + 9, y - 3); g.stroke(); }
    // silk ageing
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(214,196,160,.35)'; g.fillRect(0, 0, 3840, 803); g.globalCompositeOperation = 'source-over';
  });
  V.scenes.s15_seal = {
    hudStyle: { font: V.FONT.serif, color: '#1b1a1a', stroke: 'rgba(236,228,208,.9)', cardBg: 'rgba(236,228,208,.97)', cardInk: '#1b1a1a', cardEdge: '#1b1a1a', cardFont: V.FONT.serif },
    draw(ctx, u, meta) {
      // pan along the scroll to its end
      const pan = V.E.io2(V.prog(u, 0, 9)) * (3840 - 1920);
      ctx.drawImage(land(), -pan, 0);
      // inscription at the scroll's end (always at x = 3840-560 in scroll coords)
      const ix = 3840 - 640 - pan, iy = 90;
      const cols = ['猫坐进了所有格子', '观察三十三次　无一例外', '丙午冬　格子坊记'];
      cols.forEach((s, i) => V.vtext(ctx, s, ix + 300 - i * 90, iy, i === 0 ? 54 : 34, { font: V.FONT.serif, weight: i === 0 ? 900 : 600, color: INK, lead: 1.15 }));
      // the seal
      const sx = ix - 90, sy = iy + 250, S = 130;
      const sat = V.E.out3(V.prog(u, 11.2, 0.6)); // cat has sat in it
      ctx.fillStyle = RED; ctx.fillRect(sx, sy, S, S);
      if (sat <= 0) { // ordinary 朱文 seal: red characters on paper inside a red frame
        ctx.fillStyle = 'rgb(236,228,208)'; ctx.fillRect(sx + 10, sy + 10, S - 20, S - 20);
        V.text(ctx, '格', sx + S / 2 - 26, sy + 60, 46, { font: V.FONT.serif, weight: 900, color: RED, align: 'center' }); V.text(ctx, '子', sx + S / 2 + 26, sy + 60, 46, { font: V.FONT.serif, weight: 900, color: RED, align: 'center' });
        V.text(ctx, '之', sx + S / 2 - 26, sy + 114, 46, { font: V.FONT.serif, weight: 900, color: RED, align: 'center' }); V.text(ctx, '印', sx + S / 2 + 26, sy + 114, 46, { font: V.FONT.serif, weight: 900, color: RED, align: 'center' });
      } else { // 白文: the cat, carved
        ctx.save(); ctx.globalAlpha = sat; V.cat.sit(ctx, sx + S / 2, sy + S - 10, S * 0.82, { wrap: 1, always: true }, { fill: 'rgb(236,228,208)', noEyes: true }); ctx.restore();
      }
      // seal texture: speckle where ink didn't take
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, S, S); ctx.clip(); const rr = V.rng(4); ctx.fillStyle = 'rgba(236,228,208,.55)'; for (let i = 0; i < 90; i++) ctx.fillRect(sx + rr() * S, sy + rr() * S, 1 + rr() * 3, 1 + rr() * 2); ctx.restore();
      // the cat walking along the scroll (ink silhouette), then stepping into the seal
      if (u < 11.2) {
        const p = V.prog(u, 1.0, 9.6); const x = V.lerp(-120, sx + S / 2 - 60, p), y = V.lerp(700, sy + S + 6, V.smooth(0.75, 1, p));
        if (p > 0 && p < 1) V.cat.walk(ctx, x, y, 110, u * 1.4, {}, { fill: INK });
        if (u > 10.6) { const m = V.cat.move(u - 10.6); V.cat.sit(ctx, sx + S / 2, sy + S - 10 - (1 - m.drop) * 60, S * 0.82, m, { fill: INK }); }
      }
      // mounting: brocade border top & bottom
      ctx.fillStyle = '#5b4a35'; ctx.fillRect(0, 0, V.PW, 16); ctx.fillRect(0, V.PH - 16, V.PW, 16);
      ctx.fillStyle = 'rgba(205,176,110,.6)'; for (let x = (-pan % 40); x < V.PW; x += 40) { ctx.fillRect(x, 4, 20, 8); ctx.fillRect(x + 20, V.PH - 12, 20, 8); }
    },
  };
})();
