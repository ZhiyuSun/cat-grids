/* Jigsaw · a 1000-piece puzzle of a lakeside sunset, nearly finished. The one missing piece is cat-shaped.
 * The cat walks over, looks, and sits in it — a perfect fit. Pieces have tabs, relief and a slight sheen each. */
(function () {
  const X0 = 150, Y0 = 40, NX = 26, NY = 13, CS = 52, W = NX * CS, H = NY * CS;
  const HOLE = { x: X0 + 18 * CS, y: Y0 + 11.6 * CS, s: 230 }; // cat-shaped hole: bottom-centre & height
  const picture = () => V.gfx('jigpic', W, H, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, H * 0.6); sky.addColorStop(0, '#2b3f7a'); sky.addColorStop(0.45, '#d9727a'); sky.addColorStop(0.8, '#f6b765'); sky.addColorStop(1, '#fbe3a2'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(W * 0.62, H * 0.5, 56, 0, 7); g.fill();
    // clouds
    for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,${190 + i * 3},${170 + i * 4},.35)`; g.beginPath(); g.ellipse(V.hash(i) * W, 40 + V.hash(i * 3) * 160, 120 + V.hash(i * 5) * 120, 16, 0, 0, 7); g.fill(); }
    // mountains, three layers
    const ridge = (base, amp, col, seed) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, base - V.fbm(x / 260 + seed, seed, 4) * amp); g.lineTo(W, H); g.fill(); };
    ridge(H * 0.6, 230, '#6a4f7e', 1); ridge(H * 0.62, 170, '#4b3d6a', 5); ridge(H * 0.66, 110, '#2f2a4a', 9);
    // lake with reflections
    const lk = g.createLinearGradient(0, H * 0.64, 0, H); lk.addColorStop(0, '#f1a86a'); lk.addColorStop(0.4, '#9a6a8a'); lk.addColorStop(1, '#2c2f5a'); g.fillStyle = lk; g.fillRect(0, H * 0.64, W, H * 0.36);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,236,190,${0.15 + V.hash(i) * 0.3})`; const y = H * 0.66 + V.hash(i * 7) * H * 0.3; g.fillRect(W * 0.62 - 40 - V.hash(i * 3) * 60, y, 80 + V.hash(i * 9) * 120, 2); }
    // pines on the shore + a sailboat
    for (let i = 0; i < 30; i++) { const x = V.hash(i * 4.4) * W * 0.45, b = H * 0.68; g.fillStyle = '#1b1c2c'; g.beginPath(); g.moveTo(x, b - 70 - V.hash(i) * 50); g.lineTo(x - 18, b); g.lineTo(x + 18, b); g.fill(); }
    g.fillStyle = '#1b1c2c'; g.beginPath(); g.moveTo(W * 0.42, H * 0.78); g.lineTo(W * 0.47, H * 0.78); g.lineTo(W * 0.46, H * 0.8); g.lineTo(W * 0.43, H * 0.8); g.fill(); g.beginPath(); g.moveTo(W * 0.445, H * 0.62); g.lineTo(W * 0.445, H * 0.775); g.lineTo(W * 0.475, H * 0.77); g.fill();
    // painterly grain
    const img = g.getImageData(0, 0, W, H), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (V.hash(i * 0.13) - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(img, 0, 0);
  });
  // piece edges with tabs
  const edgeDir = (k) => (V.hash(k * 1.913) > 0.5 ? 1 : -1);
  function edgePath(g, x1, y1, x2, y2, dir) { // a straight edge with a knob in the middle
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L * dir, ny = dx / L * dir, P = (t, o) => [x1 + dx * t + nx * o * L, y1 + dy * t + ny * o * L];
    g.lineTo(...P(0.36, 0)); g.bezierCurveTo(...P(0.42, 0.02), ...P(0.34, 0.2), ...P(0.5, 0.22)); g.bezierCurveTo(...P(0.66, 0.2), ...P(0.58, 0.02), ...P(0.64, 0)); g.lineTo(x2, y2);
  }
  const lines = () => V.gfx('jiglines', W + 4, H + 4, (g) => {
    g.translate(2, 2); g.lineJoin = 'round';
    const draw = (style, w, off) => { g.strokeStyle = style; g.lineWidth = w;
      for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) { g.beginPath(); g.moveTo(i * CS + off, j * CS + off); edgePath(g, i * CS + off, j * CS + off, (i + 1) * CS + off, j * CS + off, edgeDir(i * 97 + j * 13)); g.stroke(); }
      for (let i = 1; i < NX; i++) for (let j = 0; j < NY; j++) { g.beginPath(); g.moveTo(i * CS + off, j * CS + off); edgePath(g, i * CS + off, j * CS + off, i * CS + off, (j + 1) * CS + off, edgeDir(i * 31 + j * 71 + 5)); g.stroke(); } };
    draw('rgba(255,255,255,.28)', 1.6, 1.2); draw('rgba(0,0,0,.42)', 1.8, 0);
  });
  function loosePiece(g, x, y, rot, seed) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); edgePath(g, 0, 0, CS, 0, 1); edgePath(g, CS, 0, CS, CS, -1); edgePath(g, CS, CS, 0, CS, 1); edgePath(g, 0, CS, 0, 0, -1); g.closePath(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = '#c9a07a'; g.fill(); g.shadowBlur = 0; g.save(); g.clip(); g.drawImage(picture(), -(seed % NX) * CS - 10, -((seed * 7) % NY) * CS - 10); g.restore(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  V.scenes.s_jigsaw = {
    cell: [HOLE.x - 120, HOLE.y - 250, 240, 260],
    hudStyle: { font: V.FONT.sans, color: '#2a2420', stroke: 'rgba(214,196,170,.95)', cardBg: 'rgba(248,244,236,.97)', cardInk: '#2a2420', cardEdge: '#2a2420' },
    draw(ctx, u) {
      const m = V.cat.move(u - 2.4);
      // wooden table
      ctx.fillStyle = '#a7835c'; ctx.fillRect(0, 0, V.PW, V.PH); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(V.woodgrain('jt', 960, 402, { period: 12 }), 0, 0, V.PW, V.PH); ctx.restore();
      // the puzzle on its board
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.fillStyle = '#d8c6a4'; ctx.fillRect(X0 - 14, Y0 - 14, W + 28, H + 28); ctx.restore();
      ctx.drawImage(picture(), X0, Y0);
      // per-piece sheen variation
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const h = V.hash(i * 13.1 + j * 7.7); ctx.fillStyle = h > 0.5 ? `rgba(255,255,255,${(h - 0.5) * 0.07})` : `rgba(0,0,0,${(0.5 - h) * 0.08})`; ctx.fillRect(X0 + i * CS, Y0 + j * CS, CS, CS); }
      ctx.drawImage(lines(), X0 - 2, Y0 - 2);
      // the cat-shaped hole: cardboard backing showing through
      const hole = (g, fill, extra = {}) => V.cat.sit(g, HOLE.x, HOLE.y, HOLE.s, { wrap: 1, always: true }, { fill, noEyes: true, ...extra });
      ctx.save(); hole(ctx, '#bba985'); ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 3; hole(ctx, 'rgba(0,0,0,0)', { body: (p) => ctx.stroke(p), head: (p) => ctx.stroke(p), tail: (pts, w) => { ctx.fillStyle = 'rgba(0,0,0,.25)'; V.brushStroke(ctx, pts, w, { taper: [0.05, 0.4], min: 0.35 }); } }); ctx.restore();
      // the cat arrives and sits in it — a perfect fit
      if (u > 2.4) V.cat.sit(ctx, HOLE.x, HOLE.y - (1 - m.drop) * 70, HOLE.s, m, { fill: '#17151a', eye: '#e2d64a' });
      else if (u > 0.3) { const p = V.clamp((u - 0.3) / 2.1); V.cat.walk(ctx, V.lerp(-200, HOLE.x - 60, p), V.lerp(V.PH - 10, V.PH - 30, p), 190, u * 1.6, {}, { fill: '#17151a', eye: '#e2d64a' }); }
      // loose pieces & the box lid
      loosePiece(ctx, 60, 690, 0.4, 37); loosePiece(ctx, 1520, 740, -0.3, 101);
      ctx.save(); ctx.translate(1660, 60); ctx.rotate(0.06); ctx.fillStyle = '#20244a'; ctx.fillRect(0, 0, 240, 330); ctx.drawImage(picture(), 12, 40, 216, 108); ctx.fillStyle = '#f6b765'; V.text(ctx, '1000', 120, 210, 64, { font: '"Archivo Black","Anton"', color: '#f6b765', align: 'center' }); V.text(ctx, '片　·　湖光山色', 120, 254, 22, { font: V.FONT.sans, color: '#f1e6cc', align: 'center' }); V.text(ctx, '（内含 999 片）', 120, 292, 18, { font: V.FONT.sans, color: '#f1e6cc', align: 'center', alpha: 0.8 }); ctx.restore();
      V.motes(ctx, u, 0, 0, V.PW, 600, 20, 21, '255,230,190', 2);
      // lamp light
      const lg = ctx.createRadialGradient(800, 300, 200, 900, 400, 1200); lg.addColorStop(0, 'rgba(255,240,210,.12)'); lg.addColorStop(1, 'rgba(0,0,0,.4)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH);
    },
  };
})();
