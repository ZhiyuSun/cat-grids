/* Egypt · tomb wall painting. A pharaoh offers lotus flowers to his own name — written in a cartouche.
 * The cat (Egyptians kept and revered cats) sits in the cartouche; the name's glyphs are squeezed out and tumble down the column. */
(function () {
  const C = { wall: '#d9c497', plaster: '#e8d9b3', blue: '#2b62a6', blueD: '#1d4373', green: '#3f8a66', red: '#b0452b', skin: '#a34a2a', ochre: '#d6a23f', gold: '#e0b54a', black: '#1c1916', white: '#f1e8d0', line: '#2a1c14' };
  const wallTex = () => V.gfx('egwall', V.PW, V.PH, (g) => {
    g.fillStyle = C.wall; g.fillRect(0, 0, V.PW, V.PH);
    const img = g.getImageData(0, 0, V.PW, V.PH), d = img.data;
    for (let y = 0; y < V.PH; y++) for (let x = 0; x < V.PW; x++) { const n = (V.fbm(x / 140, y / 140, 4) - 0.5) * 40 + (V.hash2(x, y) - 0.5) * 14; const i = (y * V.PW + x) * 4; d[i] += n; d[i + 1] += n * 0.9; d[i + 2] += n * 0.7; }
    g.putImageData(img, 0, 0);
    // cracks and losses (plaster fallen off)
    const r = V.rng(17); g.strokeStyle = 'rgba(70,45,25,.45)'; g.lineWidth = 1.4;
    for (let k = 0; k < 14; k++) { let x = r() * V.PW, y = r() * V.PH; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 14; s++) { x += (r() - 0.4) * 30; y += (r() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k < 6; k++) { const x = r() * V.PW, y = r() * V.PH, R = 20 + r() * 50; g.fillStyle = 'rgba(160,130,90,.55)'; g.beginPath(); for (let a = 0; a < 6.3; a += 0.4) { const rr = R * (0.6 + 0.5 * V.hash(a * 9 + k)); a ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7) : g.moveTo(x + rr, y); } g.fill(); }
  });
  // ---------- hieroglyphs (simple painted signs, ~unit box 60) ----------
  const G = {
    reed: (g, x, y, s) => { g.fillStyle = C.green; g.beginPath(); g.moveTo(x, y + s * 0.5); g.quadraticCurveTo(x + s * 0.1, y - s * 0.4, x + s * 0.25, y - s * 0.5); g.quadraticCurveTo(x + s * 0.2, y, x + s * 0.12, y + s * 0.5); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke(); },
    water: (g, x, y, s) => { g.strokeStyle = C.blue; g.lineWidth = s * 0.08; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(x - s * 0.45 + i * s * 0.11, y + (i % 2 ? -1 : 1) * s * 0.07); g.stroke(); },
    loaf: (g, x, y, s) => { g.fillStyle = C.blue; g.beginPath(); g.arc(x, y + s * 0.12, s * 0.25, Math.PI, 0); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke(); },
    sun: (g, x, y, s) => { g.fillStyle = C.red; g.beginPath(); g.arc(x, y, s * 0.22, 0, 7); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke(); g.fillStyle = C.line; g.beginPath(); g.arc(x, y, s * 0.04, 0, 7); g.fill(); },
    ankh: (g, x, y, s) => { g.strokeStyle = C.ochre; g.lineWidth = s * 0.09; g.beginPath(); g.ellipse(x, y - s * 0.25, s * 0.12, s * 0.16, 0, 0, 7); g.moveTo(x - s * 0.22, y - s * 0.06); g.lineTo(x + s * 0.22, y - s * 0.06); g.moveTo(x, y - s * 0.08); g.lineTo(x, y + s * 0.45); g.stroke(); },
    bird: (g, x, y, s) => { g.fillStyle = C.black; g.beginPath(); g.ellipse(x, y, s * 0.26, s * 0.14, -0.2, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 0.24, y - s * 0.16, s * 0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 0.2, y + s * 0.02); g.lineTo(x - s * 0.42, y + s * 0.12); g.lineTo(x - s * 0.2, y + s * 0.1); g.fill(); g.strokeStyle = C.black; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + s * 0.12); g.lineTo(x - s * 0.02, y + s * 0.4); g.moveTo(x + s * 0.08, y + s * 0.12); g.lineTo(x + s * 0.1, y + s * 0.4); g.stroke(); g.fillStyle = C.ochre; g.beginPath(); g.moveTo(x + s * 0.31, y - s * 0.17); g.lineTo(x + s * 0.42, y - s * 0.14); g.lineTo(x + s * 0.31, y - s * 0.12); g.fill(); },
    eye: (g, x, y, s) => { g.strokeStyle = C.black; g.lineWidth = s * 0.06; g.fillStyle = C.white; g.beginPath(); g.ellipse(x, y, s * 0.3, s * 0.12, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.black; g.beginPath(); g.arc(x, y, s * 0.08, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - s * 0.05, y + s * 0.12); g.lineTo(x - s * 0.1, y + s * 0.35); g.moveTo(x + s * 0.12, y + s * 0.1); g.quadraticCurveTo(x + s * 0.25, y + s * 0.35, x + s * 0.35, y + s * 0.25); g.stroke(); },
    snake: (g, x, y, s) => { g.strokeStyle = C.green; g.lineWidth = s * 0.08; g.beginPath(); g.moveTo(x - s * 0.4, y + s * 0.1); g.bezierCurveTo(x - s * 0.2, y - s * 0.2, x, y + s * 0.3, x + s * 0.2, y); g.lineTo(x + s * 0.3, y - s * 0.2); g.stroke(); },
    basket: (g, x, y, s) => { g.fillStyle = C.ochre; g.beginPath(); g.arc(x, y - s * 0.05, s * 0.3, 0, Math.PI); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke(); },
    hand: (g, x, y, s) => { g.fillStyle = C.red; g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.06); g.lineTo(x + s * 0.3, y - s * 0.08); g.quadraticCurveTo(x + s * 0.45, y, x + s * 0.3, y + s * 0.08); g.lineTo(x - s * 0.4, y + s * 0.06); g.fill(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.stroke(); },
  };
  const KEYS = Object.keys(G);
  function glyphColumn(g, x, y0, y1, seed, s = 54) { // a column of signs between divider lines
    let y = y0 + s * 0.6, i = 0; while (y < y1 - s * 0.4) { const k = KEYS[Math.floor(V.hash(seed * 31 + i * 7.3) * KEYS.length)]; G[k](g, x, y, s); y += s * (k === 'water' || k === 'loaf' || k === 'basket' ? 0.55 : 0.95); i++; }
  }
  function cartouche(g, x, y, w, h) { g.strokeStyle = C.line; g.lineWidth = 7; g.fillStyle = C.white; V.rr(g, x - w / 2, y, w, h, w / 2); g.fill(); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(x - w / 2 - 6, y + h + 14); g.lineTo(x + w / 2 + 6, y + h + 14); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(x - 10, y + h); g.lineTo(x - 10, y + h + 14); g.moveTo(x + 10, y + h); g.lineTo(x + 10, y + h + 14); g.stroke(); }
  // ---------- pharaoh in profile (facing right), canonical Egyptian proportions ----------
  function pharaoh(g, x, y, s, u) { // x,y = feet
    const P = (dx, dy) => [x + dx * s, y + dy * s], line = () => { g.strokeStyle = C.line; g.lineWidth = 2.2; g.stroke(); };
    // legs (striding: left foot forward = toward right)
    g.fillStyle = C.skin; V.poly(g, [P(-0.06, -0.42), P(0.02, -0.42), P(0.0, -0.02), P(0.1, 0), P(-0.05, 0)]); g.fill(); line();
    V.poly(g, [P(0.04, -0.42), P(0.11, -0.42), P(0.22, -0.02), P(0.32, 0), P(0.16, 0)]); g.fill(); line();
    // kilt (shendyt) white with gold belt and front panel
    g.fillStyle = C.white; V.poly(g, [P(-0.12, -0.58), P(0.13, -0.58), P(0.2, -0.36), P(-0.1, -0.38)]); g.fill(); line();
    g.fillStyle = C.ochre; V.poly(g, [P(0.02, -0.58), P(0.09, -0.58), P(0.13, -0.37), P(0.05, -0.37)]); g.fill(); line();
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(...P(-0.08 + i * 0.04, -0.56)); g.lineTo(...P(-0.06 + i * 0.05, -0.39)); g.strokeStyle = 'rgba(42,28,20,.35)'; g.lineWidth = 1.2; g.stroke(); }
    g.fillStyle = C.gold; g.fillRect(...P(-0.12, -0.61), 0.25 * s, 0.035 * s);
    // torso: frontal shoulders, profile chest
    g.fillStyle = C.skin; V.poly(g, [P(-0.16, -0.86), P(0.15, -0.86), P(0.1, -0.6), P(-0.1, -0.6)]); g.fill(); line();
    // broad collar (wesekh)
    for (let i = 3; i >= 0; i--) { g.fillStyle = [C.blue, C.gold, C.green, C.red][i]; g.beginPath(); g.ellipse(x + 0.01 * s, y - 0.86 * s, (0.17 + i * 0.025) * s, (0.06 + i * 0.022) * s, 0, 0, Math.PI); g.fill(); }
    // arms reaching forward holding lotus
    g.fillStyle = C.skin;
    V.poly(g, [P(0.1, -0.85), P(0.16, -0.84), P(0.39, -0.69), P(0.38, -0.65), P(0.12, -0.78)]); g.fill(); line();
    V.poly(g, [P(0.06, -0.8), P(0.12, -0.78), P(0.37, -0.62), P(0.36, -0.58), P(0.07, -0.73)]); g.fill(); line();
    // lotus stems + flowers
    g.strokeStyle = C.green; g.lineWidth = 3; for (const [a, b] of [[0.38, -0.86], [0.42, -0.8], [0.44, -0.72]]) { g.beginPath(); g.moveTo(...P(0.37, -0.65)); g.quadraticCurveTo(...P(a - 0.02, b + 0.05), ...P(a, b)); g.stroke(); g.fillStyle = C.blue; V.poly(g, [P(a, b), P(a - 0.03, b - 0.06), P(a, b - 0.04), P(a + 0.03, b - 0.07), P(a + 0.02, b)]); g.fill(); }
    // head (profile), nemes headdress striped
    g.fillStyle = C.skin; g.beginPath(); g.ellipse(x + 0.02 * s, y - 0.95 * s, 0.07 * s, 0.085 * s, 0, 0, 7); g.fill(); line();
    V.poly(g, [P(0.08, -0.95), P(0.11, -0.93), P(0.08, -0.91)]); g.fill(); // nose
    const nem = [P(-0.07, -1.05), P(0.06, -1.06), P(0.07, -0.99), P(0.01, -0.985), P(-0.01, -0.9), P(-0.02, -0.86), P(-0.1, -0.8), P(-0.1, -0.96)];
    g.fillStyle = C.gold; V.poly(g, nem); g.fill(); g.save(); g.clip();
    g.strokeStyle = C.blue; g.lineWidth = 0.011 * s; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(...P(-0.12, -1.06 + i * 0.03)); g.lineTo(...P(0.08, -1.02 + i * 0.03)); g.stroke(); } g.restore(); V.poly(g, nem); line();
    // eye with kohl line, false beard
    g.fillStyle = C.white; g.beginPath(); g.ellipse(x + 0.045 * s, y - 0.965 * s, 0.018 * s, 0.009 * s, 0, 0, 7); g.fill(); g.fillStyle = C.black; g.beginPath(); g.arc(x + 0.048 * s, y - 0.965 * s, 0.006 * s, 0, 7); g.fill();
    g.strokeStyle = C.black; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...P(0.026, -0.965)); g.lineTo(...P(0.075, -0.962)); g.lineTo(...P(0.085, -0.97)); g.stroke();
    g.fillStyle = C.blueD; V.poly(g, [P(0.04, -0.88), P(0.065, -0.88), P(0.06, -0.82), P(0.04, -0.82)]); g.fill();
    // uraeus
    g.fillStyle = C.gold; g.beginPath(); g.arc(...P(0.07, -1.05), 0.015 * s, 0, 7); g.fill();
  }
  // Egyptian cat (Bastet-like): profile seated, black, gold earring + collar
  function egyptCat(g, x, y, s, m) {
    if (V.hideCat) return;
    V.cat.side(g, x, y, s, { flip: true, wrap: m.wrap }, { fill: C.black, eye: '#e3c13c' });
    g.fillStyle = C.gold; g.beginPath(); g.ellipse(x - 0.06 * s, y - 0.6 * s, 0.1 * s, 0.025 * s, -0.4, 0, 7); g.fill();
    g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.arc(x - 0.06 * s, y - 0.79 * s, 0.022 * s, 0, 7); g.stroke();
    // painted eye-line (kohl) in gold
    g.strokeStyle = C.gold; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 0.19 * s, y - 0.725 * s); g.lineTo(x - 0.25 * s, y - 0.735 * s); g.stroke();
  }

  V.scenes.s_egypt = {
    hudStyle: { font: V.FONT.serif, color: '#2a1c14', stroke: 'rgba(232,217,179,.95)', cardBg: 'rgba(232,217,179,.97)', cardInk: '#2a1c14', cardEdge: '#2a1c14', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.8), sq = V.E.io3(V.prog(u, 1.2, 0.8));
      ctx.drawImage(wallTex(), 0, 0);
      // top frieze: star ceiling band + kheker frieze
      ctx.fillStyle = C.blueD; ctx.fillRect(0, 0, V.PW, 52); ctx.fillStyle = C.ochre;
      for (let x = 30; x < V.PW; x += 64) { ctx.save(); ctx.translate(x, 26); for (let k = 0; k < 5; k++) { ctx.rotate(Math.PI * 2 / 5); ctx.fillRect(-2, 0, 4, 12); } ctx.restore(); }
      for (let x = 0; x < V.PW; x += 36) { ctx.fillStyle = [C.red, C.green, C.blue][(x / 36) % 3]; V.poly(ctx, [[x + 4, 92], [x + 4, 66], [x + 18, 56], [x + 32, 66], [x + 32, 92]]); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = C.plaster; ctx.beginPath(); ctx.arc(x + 18, 70, 5, 0, 7); ctx.fill(); }
      // register lines
      ctx.fillStyle = C.blue; ctx.fillRect(0, 96, V.PW, 8); ctx.fillStyle = C.red; ctx.fillRect(0, 104, V.PW, 5);
      ctx.fillStyle = C.blue; ctx.fillRect(0, 742, V.PW, 8); ctx.fillStyle = C.red; ctx.fillRect(0, 750, V.PW, 6); ctx.fillStyle = C.ochre; ctx.fillRect(0, 756, V.PW, 47);
      // glyph columns behind (left text block)
      for (let c = 0; c < 4; c++) { const x = [1200, 1352, 1504, 1596][c]; ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - (c === 1 ? 110 : c === 2 ? 42 : 46), 120); ctx.lineTo(x - (c === 1 ? 110 : c === 2 ? 42 : 46), 735); ctx.stroke(); if (c !== 1) glyphColumn(ctx, x, 120, 735, c + 3); }
      ctx.beginPath(); ctx.moveTo(1642, 120); ctx.lineTo(1642, 735); ctx.stroke();
      // the pharaoh, facing his name
      pharaoh(ctx, 640, 740, 610, u);
      // offering table
      ctx.fillStyle = C.ochre; ctx.fillRect(900, 600, 140, 14); ctx.fillRect(962, 614, 16, 126); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.strokeRect(900, 600, 140, 14);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = [C.green, C.red, C.ochre, C.blue][i]; ctx.beginPath(); ctx.ellipse(925 + i * 30, 590 - (i % 2) * 14, 16, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      // the cartouche column (column 1)
      const cx = 1352, cy = 150, cw = 200, ch = 470;
      cartouche(ctx, cx, cy, cw, ch);
      // the name glyphs: inside the cartouche, then squeezed out & tumbling below
      const name = ['sun', 'reed', 'loaf', 'bird'];
      name.forEach((k, i) => { const y0 = cy + 70 + i * 90; const out = V.E.in2(V.clamp((sq - i * 0.08) / 0.7)); const tx = cx + (i % 2 ? 1 : -1) * out * 40, ty = V.lerp(y0, 650 + i * 22, out); ctx.save(); ctx.translate(tx, ty); ctx.rotate(out * (i % 2 ? 0.6 : -0.5)); G[k](ctx, 0, 0, 62); ctx.restore(); });
      // the cat, seated in the cartouche
      if (u > 1.8) egyptCat(ctx, cx - 0.07 * 235, cy + ch - 16 - (1 - m.drop) * 40, 235, m);
      else if (u > 0.4) { const p = V.clamp((u - 0.4) / 1.4); V.cat.walk(ctx, V.lerp(1900, cx + 40, p), 740, 170, u * 1.6, { flip: true }, { fill: C.black, eye: '#e3c13c' }); }
      // paint wear on top (multiply)
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.25; ctx.drawImage(V.paper('egwear', 960, 402, { base: [240, 230, 205], amt: 40, seed: 31 }), 0, 0, V.PW, V.PH); ctx.restore();
      { const f = 0.82 + 0.18 * V.noise1(u * 7) * (0.8 + 0.2 * V.noise1(u * 23)); const lg = ctx.createRadialGradient(260, 520, 40, 700, 420, 1500); lg.addColorStop(0, `rgba(255,170,80,${0.22 * f})`); lg.addColorStop(0.5, `rgba(120,60,20,${0.08 * f})`); lg.addColorStop(1, `rgba(20,10,4,${0.55 - 0.15 * f})`); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH); }
      V.motes(ctx, u, 0, 100, 1100, 650, 50, 7, '255,220,170', 2);
      V.vignette(ctx, 0.35);
    },
  };
})();
