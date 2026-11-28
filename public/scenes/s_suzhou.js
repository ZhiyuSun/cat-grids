/* Suzhou garden leak-window (漏窗). A whitewashed wall under grey tiles, a begonia-shaped window filled with ice-crack lattice;
 * through it, bamboo and a Taihu rock. The cat sits in one of the lattice cells and becomes the framed view (框景). */
(function () {
  const CX = 900, CY = 420, RW = 330, RH = 300;
  const C = { wall: '#ebe6da', tile: '#3d4045', tileL: '#5d6066', frame: '#8a8a84', frameD: '#5e5f5b', lattice: '#6e706b', latticeD: '#43453f', ink: '#22231f' };
  function begonia(g) { // four-lobed 海棠 outline
    const p = new Path2D(), N = 200; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = 1 - 0.16 * Math.pow(Math.abs(Math.sin(2 * a)), 0.7) * 0 - 0.12 * (1 - Math.abs(Math.cos(2 * a))); const x = CX + Math.cos(a) * RW * r, y = CY + Math.sin(a) * RH * r; i ? p.lineTo(x, y) : p.moveTo(x, y); } p.closePath(); return p;
  }
  const CATP = [[820, 640], [990, 640], [1010, 520], [900, 455], [800, 505]]; // the cat's cell (pentagon)
  // garden seen through the window
  const garden = () => V.gfx('szgarden', V.PW, V.PH, (g) => {
    const sky = g.createLinearGradient(0, 100, 0, 760); sky.addColorStop(0, '#dfe7e4'); sky.addColorStop(1, '#f1efe6'); g.fillStyle = sky; g.fillRect(0, 0, V.PW, V.PH);
    // far wall + trees, misty
    g.fillStyle = 'rgba(120,140,120,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(560 + i * 90, 330 + (i % 3) * 20, 80, 60, 0, 0, 7); g.fill(); }
    // Taihu rock: grey, porous
    const rock = new Path2D(); rock.moveTo(640, 760); rock.bezierCurveTo(600, 560, 700, 430, 760, 380); rock.bezierCurveTo(820, 330, 860, 420, 840, 480); rock.bezierCurveTo(900, 470, 930, 560, 880, 640); rock.bezierCurveTo(900, 700, 880, 760, 640, 760); rock.closePath();
    const rg = g.createLinearGradient(600, 380, 900, 760); rg.addColorStop(0, '#a7aaa3'); rg.addColorStop(1, '#5d615b'); g.fillStyle = rg; g.fill(rock);
    g.save(); g.clip(rock); for (let i = 0; i < 14; i++) { const x = 650 + V.hash(i) * 230, y = 420 + V.hash(i + 9) * 300, r = 8 + V.hash(i * 3) * 22; g.fillStyle = 'rgba(40,44,40,.55)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, V.hash(i), 0, 7); g.fill(); g.strokeStyle = 'rgba(220,224,216,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(x - 2, y - 2, r, 3.4, 5.2); g.stroke(); } g.restore();
    // bamboo: stalks with nodes, leaf clusters
    for (let i = 0; i < 8; i++) { const x = 900 + i * 48 + V.hash(i) * 20; const gg = g.createLinearGradient(x - 8, 0, x + 8, 0); gg.addColorStop(0, '#4f7a46'); gg.addColorStop(1, '#2f5530'); g.fillStyle = gg; g.fillRect(x - 6, 80, 12, 700); g.fillStyle = '#25442a'; for (let y = 120 + V.hash(i * 5) * 60; y < 760; y += 90) g.fillRect(x - 7, y, 14, 4); }
    for (let k = 0; k < 140; k++) { const x = 860 + V.hash(k * 2.1) * 420, y = 90 + V.hash(k * 3.3) * 520, a = -0.9 + V.hash(k * 7.7) * 0.6; g.save(); g.translate(x, y); g.rotate(a); const lg = g.createLinearGradient(0, 0, 60, 0); lg.addColorStop(0, '#355f35'); lg.addColorStop(1, '#6f9a5a'); g.fillStyle = lg; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -9, 62, 0); g.quadraticCurveTo(30, 7, 0, 0); g.fill(); g.restore(); }
    // pond edge and lotus pads below
    g.fillStyle = '#7f9a95'; g.fillRect(0, 700, V.PW, 103); g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) g.fillRect(560 + i * 60, 712 + (i % 3) * 14, 40, 2);
  });
  // ice-crack lattice: recursive convex splits
  function split(poly, depth, seed, out) {
    let A = 0; for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; A += x1 * y2 - x2 * y1; } A = Math.abs(A) / 2;
    if (A < 15000 || depth > 8) { out.push(poly); return; }
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length + (V.hash(seed) - 0.5) * 30, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length + (V.hash(seed + 1) - 0.5) * 30;
    const ang = V.hash(seed + 2) * Math.PI, dx = Math.cos(ang), dy = Math.sin(ang);
    const P = [], Q = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const sa = (a[0] - cx) * dy - (a[1] - cy) * dx, sb = (b[0] - cx) * dy - (b[1] - cy) * dx; (sa >= 0 ? P : Q).push(a); if (sa * sb < 0) { const t = sa / (sa - sb), ip = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; P.push(ip); Q.push(ip); } }
    if (P.length < 3 || Q.length < 3) { out.push(poly); return; }
    split(P, depth + 1, seed * 1.7 + 3.1, out); split(Q, depth + 1, seed * 2.3 + 7.9, out);
  }
  const cells = []; split([[CX - RW, CY - RH], [CX + RW, CY - RH], [CX + RW, CY + RH], [CX - RW, CY + RH]], 0, 5, cells);
  const shadowLeaves = () => V.gfx('szshadow', V.PW, V.PH, (g) => { g.fillStyle = 'rgba(60,70,60,1)'; for (let k = 0; k < 90; k++) { const x = 1330 + V.hash(k * 5.1) * 560, y = 60 + V.hash(k * 1.7) * 600, a = 0.4 + V.hash(k) * 0.8; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(34, -9, 70, 0); g.quadraticCurveTo(34, 8, 0, 0); g.fill(); g.restore(); } for (let i = 0; i < 3; i++) g.fillRect(1400 + i * 140, 0, 9, 800); });
  V.scenes.s_suzhou = {
    cell: [790, 455, 230, 190],
    hudStyle: { font: V.FONT.serif, color: '#2b2c28', stroke: 'rgba(235,230,218,.95)', cardBg: 'rgba(240,236,226,.97)', cardInk: '#2b2c28', cardEdge: '#5e5f5b', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.8);
      // wall: whitewash with rain streaks and stains
      ctx.drawImage(V.paper('szwall', 960, 402, { base: [235, 230, 218], amt: 10, seed: 61, fibre: 0 }), 0, 0, V.PW, V.PH);
      for (let i = 0; i < 40; i++) { const x = V.hash(i * 3.3) * V.PW, h = 80 + V.hash(i) * 300; const sg = ctx.createLinearGradient(0, 96, 0, 96 + h); sg.addColorStop(0, 'rgba(110,105,90,.18)'); sg.addColorStop(1, 'rgba(110,105,90,0)'); ctx.fillStyle = sg; ctx.fillRect(x, 96, 4 + V.hash(i * 9) * 10, h); }
      // bamboo shadows moving on the wall
      ctx.save(); ctx.globalAlpha = 0.16; ctx.filter = 'blur(3px)'; ctx.translate(Math.sin(u * 1.3) * 6, 0); ctx.drawImage(shadowLeaves(), 0, 0); ctx.restore();
      // grey tile coping
      ctx.fillStyle = C.tile; ctx.fillRect(0, 0, V.PW, 70); ctx.fillStyle = C.tileL; ctx.fillRect(0, 62, V.PW, 10);
      for (let x = 0; x < V.PW; x += 40) { ctx.fillStyle = C.tileL; ctx.fillRect(x, 0, 18, 62); ctx.fillStyle = C.tile; ctx.beginPath(); ctx.arc(x + 9, 74, 14, 0, Math.PI); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 9, 74, 9, 0, Math.PI); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 86, V.PW, 14);
      // stone plinth & moss at the bottom
      ctx.fillStyle = '#9a9a92'; ctx.fillRect(0, 760, V.PW, 43); ctx.fillStyle = 'rgba(80,110,60,.5)'; for (let i = 0; i < 200; i++) { ctx.beginPath(); ctx.arc(V.hash(i * 2.2) * V.PW, 758 + V.hash(i) * 10, 2 + V.hash(i * 5) * 5, 0, 7); ctx.fill(); }
      // the window
      const W = begonia();
      ctx.save(); ctx.clip(W); ctx.drawImage(garden(), 0, 0);
      // bamboo sway inside: a soft moving light dapple
      ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(1050 + Math.sin(u) * 30, 300, 160, 80, 0.3, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      // lattice: tile strips with a lit edge
      ctx.lineJoin = 'round';
      for (const pl of cells) { ctx.beginPath(); pl.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.strokeStyle = C.latticeD; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = C.lattice; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke(); }
      // the cat's cell: garden restored inside, a clean pentagon
      const cp = new Path2D(); CATP.forEach((p, i) => (i ? cp.lineTo(...p) : cp.moveTo(...p))); cp.closePath();
      ctx.save(); ctx.clip(cp); ctx.drawImage(garden(), 0, 0); ctx.restore();
      ctx.strokeStyle = C.latticeD; ctx.lineWidth = 15; ctx.stroke(cp); ctx.strokeStyle = C.lattice; ctx.lineWidth = 11; ctx.stroke(cp);
      // the cat's ears/tail may overlap the strip (it sits ON the lower bar)
      // the cat sits ON the lower bar of its cell, in front of the lattice — the same layer it walked and jumped in on
      if (u > 1.8) V.cat.sit(ctx, 905, 636 - (1 - m.drop) * 50, 178, m, { fill: '#17161a', eye: '#d7d640' });
      ctx.restore();
      // window frame: grey brick moulding, double line
      ctx.strokeStyle = C.frameD; ctx.lineWidth = 34; ctx.stroke(W); ctx.strokeStyle = C.frame; ctx.lineWidth = 26; ctx.stroke(W); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 3; ctx.stroke(W);
      ctx.save(); ctx.translate(CX, CY); ctx.scale(1.075, 1.08); ctx.translate(-CX, -CY); ctx.strokeStyle = 'rgba(80,80,74,.5)'; ctx.lineWidth = 2; ctx.stroke(W); ctx.restore();
      // a little name plaque
      ctx.fillStyle = '#2f3a38'; ctx.fillRect(1420, 140, 240, 76); ctx.strokeStyle = '#b89a5a'; ctx.lineWidth = 3; ctx.strokeRect(1426, 146, 228, 64); V.text(ctx, '漏　窗', 1540, 192, 40, { font: V.FONT.serif, weight: 700, color: '#d8c79a', align: 'center' });
      // bamboo just out of frame: its shadow sways on the white wall
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.filter = 'blur(3px)'; ctx.fillStyle = 'rgba(70,80,74,.16)'; ctx.strokeStyle = 'rgba(70,80,74,.16)';
      for (const [sx, top, sd] of [[120, 60, 1], [300, 180, 2], [1720, 90, 3]]) { const sway = Math.sin(u * 1.3 + sd) * 0.03;
        ctx.save(); ctx.translate(sx, V.PH); ctx.rotate(sway); ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -(V.PH - top)); ctx.stroke();
        for (let k = 0; k < 9; k++) { const y = -(V.PH - top) * (0.35 + k * 0.07), side = k % 2 ? 1 : -1, fl = Math.sin(u * 2.2 + k + sd) * 0.12;
          for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(5, y); ctx.rotate(side * (0.9 + j * 0.35) + fl); ctx.beginPath(); ctx.ellipse(side * 0, -70, 9, 70, 0, 0, 7); ctx.fill(); ctx.restore(); } }
        ctx.restore(); }
      ctx.restore();
      V.vignette(ctx, 0.22);
    },
  };
})();
