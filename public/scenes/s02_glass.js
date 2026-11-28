/* 02 · stained glass — a leaded window of coloured quarries; the cat squeezes into one and becomes a piece of dark glass.
 * The sun behind throws a coloured copy of the window onto the stone floor — with a cat-shaped shadow in it. */
(function () {
  const WX = 600, WY = 30, WW = 720, WH = 610, NC = 6, NR = 4; // lancet window (rect + arch)
  const cw = WW / NC, rh = (WH - 150) / NR, GY = WY + 150; // grid starts under the arch
  const PAL = ['#9e0f24', '#16338a', '#d08a10', '#1f6b3e', '#b9c9c0', '#5a1f6e', '#d9ad2f', '#2a5fa8'];
  const CAT = { c: 2, r: 2 };
  const col = (c, r) => PAL[Math.floor(V.hash2(c * 3 + 1, r * 5 + 2) * PAL.length)];
  function archPath() { const p = new Path2D(); p.moveTo(WX, GY); p.lineTo(WX, WY + 120); p.quadraticCurveTo(WX, WY, WX + WW / 2, WY - 20); p.quadraticCurveTo(WX + WW, WY, WX + WW, WY + 120); p.lineTo(WX + WW, WY + WH); p.lineTo(WX, WY + WH); p.closePath(); return p; }
  // glass texture (streaks + seeds), cached
  const glassTex = () => V.gfx('glass', 520, 560, (g, cv) => {
    const img = g.createImageData(520, 560), d = img.data;
    for (let y = 0; y < 560; y++) for (let x = 0; x < 520; x++) { const v = 200 + (V.fbm(x / 30, y / 120, 3) - 0.5) * 120 + (V.hash2(x, y) > 0.997 ? 60 : 0); const i = (y * 520 + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
  function drawWindow(ctx, lit, catIn, m) {
    ctx.save(); ctx.clip(archPath());
    // arch head: one big amber/ruby rosette piece set
    for (let i = 0; i < 5; i++) { const p = new Path2D(); const a0 = Math.PI + i * Math.PI / 5, a1 = a0 + Math.PI / 5; p.moveTo(WX + WW / 2, GY); p.arc(WX + WW / 2, GY, 400, a0, a1); p.closePath(); ctx.fillStyle = ['#a3172b', '#d79a1c', '#1f3f9a', '#d79a1c', '#a3172b'][i]; ctx.fill(p); }
    ctx.fillStyle = '#e2c35b'; ctx.beginPath(); ctx.arc(WX + WW / 2, GY, 70, Math.PI, 0); ctx.fill(); ctx.fillStyle='#1f3f9a'; ctx.beginPath(); ctx.arc(WX + WW / 2, GY, 30, Math.PI, 0); ctx.fill();
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { ctx.fillStyle = col(c, r); ctx.fillRect(WX + c * cw, GY + r * rh, cw, rh); }
    // the cat piece
    if (catIn) {
      const x = WX + CAT.c * cw, y = GY + CAT.r * rh;
      ctx.fillStyle = '#c9d6cf'; ctx.fillRect(x, y, cw, rh); // clear glass behind
      V.cat.sit(ctx, x + cw / 2, y + rh - 4 - (1 - m.drop) * 20, rh * 0.98, m, { fill: '#170b20', eye: '#f0b623', pupil: '#3b2418', glint: false });
    }
    // light & texture
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.75; ctx.drawImage(glassTex(), WX, WY - 20, WW, WH + 20);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // glow: sun behind (radial brightening)
    ctx.globalCompositeOperation = 'screen'; const sg = ctx.createRadialGradient(WX + WW * 0.7, WY + 120, 20, WX + WW * 0.6, WY + 200, 520); sg.addColorStop(0, `rgba(255,240,200,${0.28 * lit})`); sg.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = sg; ctx.fillRect(WX, WY - 20, WW, WH + 20);
    ctx.globalCompositeOperation = 'source-over';
    // grisaille shading at edges of each quarry
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const x = WX + c * cw, y = GY + r * rh, k = V.hash2(c + 9, r + 3); const eg = ctx.createRadialGradient(x + cw * (0.3 + k * 0.4), y + rh * 0.4, 5, x + cw / 2, y + rh / 2, cw * 0.8); eg.addColorStop(0, `rgba(255,255,255,${0.12 + k * 0.15})`); eg.addColorStop(1, 'rgba(40,20,10,.35)'); ctx.fillStyle = eg; ctx.fillRect(x, y, cw, rh); }
    // grisaille painting on some quarries: quatrefoils and vine scrolls in brown enamel
    ctx.strokeStyle = 'rgba(70,40,20,.55)'; ctx.lineWidth = 3;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { if ((c === CAT.c && r === CAT.r) || V.hash2(c * 5 + 2, r * 3 + 1) < 0.45) continue; const x = WX + c * cw + cw / 2, y = GY + r * rh + rh / 2, R = Math.min(cw, rh) * 0.28; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.6, R * 0.5, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.arc(x, y, R * 0.25, 0, 7); ctx.stroke(); }
    if (catIn) { const x = WX + CAT.c * cw, y = GY + CAT.r * rh; ctx.globalAlpha = 0.9; V.cat.sit(ctx, x + cw / 2, y + rh - 4 - (1 - m.drop) * 20, rh * 0.98, m, { fill: '#170b20', eye: '#f0b623', pupil: '#3b2418', glint: false }); ctx.globalAlpha = 1; }
    // lead cames
    ctx.strokeStyle = '#1b1a1d'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    for (let c = 1; c < NC; c++) { ctx.beginPath(); ctx.moveTo(WX + c * cw, GY); ctx.lineTo(WX + c * cw, WY + WH); ctx.stroke(); }
    for (let r = 0; r < NR; r++) { ctx.beginPath(); ctx.moveTo(WX, GY + r * rh); ctx.lineTo(WX + WW, GY + r * rh); ctx.stroke(); }
    for (let i = 0; i <= 5; i++) { const a = Math.PI + i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(WX + WW / 2, GY); ctx.lineTo(WX + WW / 2 + Math.cos(a) * 260, GY + Math.sin(a) * 400); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(WX + WW / 2, GY, 70, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(WX + WW / 2, GY, 30, Math.PI, 0); ctx.stroke();
    if (catIn) { const x = WX + CAT.c * cw, y = GY + CAT.r * rh; ctx.save(); ctx.lineWidth = 7; const st = { body: (p) => ctx.stroke(p), head: (p) => ctx.stroke(p), tail: (pts, w) => { ctx.lineWidth = 6; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q))); ctx.stroke(); }, noEyes: true }; V.cat.sit(ctx, x + cw / 2, y + rh - 4 - (1 - m.drop) * 20, rh * 0.98, m, st); ctx.restore(); }
    // iron saddle bars
    ctx.strokeStyle = '#0d0c0e'; ctx.lineWidth = 6; for (const r of [0, 3]) { ctx.beginPath(); ctx.moveTo(WX - 30, GY + r * rh + rh / 2); ctx.lineTo(WX + WW + 30, GY + r * rh + rh / 2); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#121113'; ctx.lineWidth = 14; ctx.stroke(archPath());
  }
  const stone = () => V.gfx('stone', V.PW, V.PH, (g) => {
    g.fillStyle = '#4b4640'; g.fillRect(0, 0, V.PW, V.PH);
    const r = V.rng(11);
    for (let y = 0, row = 0; y < 640; y += 74, row++) for (let x = -((row % 2) * 70); x < V.PW; x += 150 + r() * 40) {
      const w = 140 + r() * 40, v = 70 + r() * 26; g.fillStyle = `rgb(${v + 8},${v + 2},${v - 6})`; g.fillRect(x + 4, y + 4, w - 8, 66);
      g.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 40; k++) g.fillRect(x + r() * w, y + r() * 70, 2 + r() * 6, 1 + r() * 3);
    }
    // floor flags
    g.fillStyle = '#3a3631'; g.fillRect(0, 640, V.PW, V.PH - 640);
    for (let k = 0; k < 9; k++) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(960 + (k - 4) * 160, 640); g.lineTo(960 + (k - 4) * 420, V.PH); g.stroke(); }
    for (const y of [680, 735, 800]) { g.beginPath(); g.moveTo(0, y); g.lineTo(V.PW, y); g.stroke(); }
  });

  V.scenes.s02_glass = {
    hudStyle: { font: V.FONT.serif, color: '#f1e7d0', stroke: 'rgba(0,0,0,.7)', cardBg: 'rgba(238,230,212,.95)', cardInk: '#201c18', cardEdge: '#201c18', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.6), catIn = u > 1.6, lit = V.smooth(2.6, 3.4, u) * 0.6 + 0.4;
      ctx.drawImage(stone(), 0, 0);
      // splayed embrasure
      ctx.fillStyle = '#6d665c'; V.poly(ctx, [[WX - 120, WY - 60], [WX + WW + 120, WY - 60], [WX + WW + 60, WY + WH + 40], [WX - 60, WY + WH + 40]]); ctx.fill();
      ctx.fillStyle = '#5a544b'; V.poly(ctx, [[WX - 120, WY - 60], [WX - 20, WY - 30], [WX - 20, WY + WH + 10], [WX - 60, WY + WH + 40]]); ctx.fill();
      ctx.fillStyle = '#827a6d'; V.poly(ctx, [[WX - 60, WY + WH + 40], [WX + WW + 60, WY + WH + 40], [WX + WW + 20, WY + WH + 10], [WX - 20, WY + WH + 10]]); ctx.fill();
      ctx.fillStyle = 'rgba(10,8,12,.45)'; ctx.fillRect(0, 0, V.PW, V.PH);
      drawWindow(ctx, lit, catIn, m);
      { const b = V.canvas(V.PW / 4, V.PH / 4), bg2 = b.getContext('2d'); bg2.filter = 'blur(10px)'; bg2.drawImage(ctx.canvas, 0, 0, V.PW / 4, V.PH / 4); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.22 * lit; ctx.drawImage(b, 0, 0, V.PW, V.PH); ctx.restore(); }
      // coloured light copy on the floor (sheared projection) — needs sun
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.85 * lit; ctx.filter = 'blur(4px)';
      ctx.transform(1.0, 0, -0.75, 0.4, 230, 560);
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { ctx.fillStyle = col(c, r); ctx.fillRect(WX + c * cw + 4, GY + r * rh + 4, cw - 8, rh - 8); }
      ctx.restore();
      if (catIn) { // the cat's own dark shape inside the coloured light pool
        const x = WX + CAT.c * cw, y = GY + CAT.r * rh;
        ctx.save(); ctx.globalAlpha = 0.85 * lit; ctx.filter = 'blur(3px)'; ctx.transform(1.0, 0, -0.75, 0.4, 230, 560);
        ctx.fillStyle = 'rgba(230,240,232,.9)'; ctx.fillRect(x + 4, y + 4, cw - 8, rh - 8);
        V.cat.sit(ctx, x + cw / 2, y + rh - 4 - (1 - m.drop) * 20, rh * 0.98, m, { fill: '#0c0810', noEyes: true });
        ctx.restore();
      }
      // dust beam from window
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.18 * lit; const bg = ctx.createLinearGradient(WX, WY, 400, 800); bg.addColorStop(0, '#fff1cc'); bg.addColorStop(1, 'rgba(255,241,204,0)'); ctx.fillStyle = bg;
      V.poly(ctx, [[WX, WY + WH], [WX + WW, WY + WH], [WX + WW - 300, V.PH], [WX - 520, V.PH]]); ctx.fill(); ctx.restore();
      V.motes(ctx, u, 300, 380, 900, 420, 70, 3, '255,240,210', 2.4);
      V.vignette(ctx, 0.5); V.grain(ctx, u, 0.05, V.PW, V.PH);
    },
  };
})();
