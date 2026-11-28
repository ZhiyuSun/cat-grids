/* 15 · the ice-cube tray. Kitchen counter, subway tiles, morning light. A translucent tray, seven wells, some water,
 * some ice. The well in the middle is far too small for a cat. The cat sits on the rim, looks — and pours itself in.
 * It fills the well like a liquid, ears and eyes left above the surface. Then it frosts over. 注：猫是液体 */
(function () {
  const TX0 = 150, TX1 = 1330, RIM = 390, BOT = 604, COUNTER = 628, N = 7, PITCH = (TX1 - TX0 - 24) / N, WW = PITCH - 24, CATW = 4;
  const wellX = (i) => TX0 + 24 + i * PITCH, wellC = (i) => wellX(i) + WW / 2;
  const LEVEL = RIM + 10;
  const CONTENT = ['ice', 'ice', 'water', 'empty', null, 'water', 'water'];
  const wellPath = (i, top = RIM - 2) => { const x = wellX(i), r = 34, p = new Path2D(); p.moveTo(x, top); p.lineTo(x + 4, BOT - r); p.quadraticCurveTo(x + 6, BOT, x + r, BOT); p.lineTo(x + WW - r, BOT); p.quadraticCurveTo(x + WW - 6, BOT, x + WW - 4, BOT - r); p.lineTo(x + WW, top); p.closePath(); return p; };
  const kitchen = () => V.gfx('ice_kitchen', V.PW, V.PH, (g) => {
    // subway tiles, warm morning light from the left
    g.fillStyle = '#e9e6df'; g.fillRect(0, 0, V.PW, COUNTER);
    const tw = 150, th = 75;
    for (let r = 0; r * th < COUNTER; r++) for (let c = -1; c * tw < V.PW + tw; c++) {
      const x = c * tw + (r % 2 ? tw / 2 : 0), y = r * th, gr = g.createLinearGradient(x, y, x, y + th);
      gr.addColorStop(0, '#f8f6f1'); gr.addColorStop(0.5, '#efece5'); gr.addColorStop(1, '#e2ded5'); g.fillStyle = gr; V.rr(g, x + 3, y + 3, tw - 6, th - 6, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 12, y + 8, tw - 40, 3);
    }
    let lg = g.createLinearGradient(0, 0, V.PW, 0); lg.addColorStop(0, 'rgba(255,214,150,.25)'); lg.addColorStop(0.5, 'rgba(255,214,150,0)'); lg.addColorStop(1, 'rgba(40,50,70,.18)'); g.fillStyle = lg; g.fillRect(0, 0, V.PW, COUNTER);
    // window light falling across the tiles (two panes)
    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,230,180,.22)'; V.poly(g, [[120, 0], [520, 0], [760, COUNTER], [360, COUNTER]]); g.fill(); V.poly(g, [[560, 0], [760, 0], [1000, COUNTER], [800, COUNTER]]); g.fill(); g.restore();
    // counter: quartz top (thin, seen nearly edge-on) + cabinet front
    lg = g.createLinearGradient(0, COUNTER, 0, COUNTER + 34); lg.addColorStop(0, '#d9d6cf'); lg.addColorStop(1, '#f2efe9'); g.fillStyle = lg; g.fillRect(0, COUNTER, V.PW, 34);
    const r = V.rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '90,90,95' : '255,255,255'},${0.25 * r()})`; g.fillRect(r() * V.PW, COUNTER + r() * 34, 2, 1.4); }
    g.fillStyle = '#fbfaf7'; g.fillRect(0, COUNTER + 34, V.PW, 4);
    lg = g.createLinearGradient(0, COUNTER + 38, 0, V.PH); lg.addColorStop(0, '#5d6b74'); lg.addColorStop(1, '#3f4a52'); g.fillStyle = lg; g.fillRect(0, COUNTER + 38, V.PW, V.PH);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, COUNTER + 38, V.PW, 10);
    for (let x = -100; x < V.PW; x += 640) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(x + 20, COUNTER + 60, 600, 200); g.fillStyle = '#c9c4b8'; V.rr(g, x + 290, COUNTER + 76, 60, 8, 4); g.fill(); }
    // a glass of water (right) and two loose cubes melting (left)
    const gx = 1560, gy = COUNTER + 6; g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(gx, gy, 80, 10, 0, 0, 7); g.fill();
    lg = g.createLinearGradient(gx - 70, 0, gx + 70, 0); lg.addColorStop(0, 'rgba(200,225,240,.55)'); lg.addColorStop(0.3, 'rgba(255,255,255,.25)'); lg.addColorStop(1, 'rgba(160,190,210,.5)'); g.fillStyle = lg; V.poly(g, [[gx - 70, gy - 260], [gx + 70, gy - 260], [gx + 60, gy], [gx - 60, gy]]); g.fill();
    g.fillStyle = 'rgba(150,195,225,.35)'; V.poly(g, [[gx - 66, gy - 170], [gx + 66, gy - 170], [gx + 60, gy], [gx - 60, gy]]); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(gx - 50, gy - 240); g.lineTo(gx - 44, gy - 20); g.stroke();
    [[120, 30], [170, 18]].forEach(([x, s]) => { g.fillStyle = 'rgba(160,200,230,.25)'; g.beginPath(); g.ellipse(x, COUNTER + 8, s * 2.2, 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(225,240,250,.85)'; V.rr(g, x - s, COUNTER + 4 - s * 1.6, s * 2, s * 1.6, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - s + 4, COUNTER + 8 - s * 1.6, s * 0.8, 3); });
    // tray shadow
    g.fillStyle = 'rgba(40,40,50,.18)'; g.beginPath(); g.ellipse((TX0 + TX1) / 2 + 40, COUNTER + 4, (TX1 - TX0) / 2 + 30, 12, 0, 0, 7); g.fill();
  });
  function contents(g, i, u) {
    const kind = CONTENT[i], x = wellX(i);
    if (kind === 'water' || kind === 'ice') {
      const lvl = kind === 'ice' ? RIM + 18 : RIM + 40 + i * 3;
      g.save(); g.clip(wellPath(i)); const lg = g.createLinearGradient(0, lvl, 0, BOT); lg.addColorStop(0, kind === 'ice' ? 'rgba(232,244,252,.92)' : 'rgba(150,200,235,.55)'); lg.addColorStop(1, kind === 'ice' ? 'rgba(200,225,242,.95)' : 'rgba(110,170,215,.65)'); g.fillStyle = lg; g.fillRect(x - 10, lvl, WW + 20, BOT - lvl + 10);
      if (kind === 'ice') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; const r = V.rng(i + 3); for (let k = 0; k < 6; k++) { g.beginPath(); const sx = x + 20 + r() * (WW - 40), sy = lvl + 20 + r() * 80; g.moveTo(sx, sy); g.lineTo(sx + (r() - 0.5) * 50, sy + r() * 40); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 14, lvl + 6, WW * 0.5, 4); }
      else { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 20; k++) { const xx = x + (k / 20) * WW, yy = lvl + Math.sin(k * 0.8 + u * 3 + i) * 1.2; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
      g.restore();
    }
  }
  V.scenes.s_ice = {
    spot: [wellC(CATW), RIM, 230],
    cell: [wellX(CATW), RIM - 60, WW, BOT - RIM + 60],
    hudStyle: { font: V.FONT.mono, color: '#2b3540', stroke: 'rgba(250,248,243,.95)', cardBg: 'rgba(250,249,246,.97)', cardInk: '#22303a', cardEdge: '#22303a' },
    draw(ctx, u) {
      ctx.drawImage(kitchen(), 0, 0);
      V.motes(ctx, u, 0, 0, 900, COUNTER, 26, 11, '255,240,210', 2.2);
      // tray body (translucent silicone) behind its contents
      const tray = new Path2D(); tray.roundRect(TX0, RIM - 8, TX1 - TX0, COUNTER - RIM + 8, [18, 18, 10, 10]);
      ctx.fillStyle = 'rgba(178,212,232,.35)'; ctx.fill(tray);
      for (let i = 0; i < N; i++) { ctx.fillStyle = 'rgba(70,110,140,.16)'; ctx.fill(wellPath(i)); contents(ctx, i, u); }
      // ---- the cat: on the rim (look) → pours into well 5 → a cat-shaped liquid, ears and eyes above the surface → frost
      const SITU = 1.3, POUR0 = 2.15, POUR1 = 3.05, cx = wellC(CATW);
      const OUT0 = 4.95, OUT1 = 5.5, out = V.E.io2(V.prog(u, OUT0, OUT1 - OUT0)), pour = V.E.io2(V.prog(u, POUR0, POUR1 - POUR0)) * (1 - out), m = V.cat.move(u - SITU), st = { fill: '#121014', eye: '#d6df3f' };
      const fillLvl = V.lerp(BOT + 4, LEVEL, V.E.out3(V.prog(u, POUR0 + 0.15, POUR1 - POUR0)) * (1 - V.E.in2(V.prog(u, OUT0 - 0.05, OUT1 - OUT0))));
      const settle = u > POUR1 && u < OUT0 ? Math.exp(-(u - POUR1) * 3.2) * Math.sin((u - POUR1) * 16) : 0;
      if (u >= SITU && !V.hideCat) {
        // the liquid already in the well
        ctx.save(); ctx.clip(wellPath(CATW)); ctx.fillStyle = '#121014'; ctx.beginPath(); ctx.moveTo(wellX(CATW) - 10, BOT + 10); ctx.lineTo(wellX(CATW) - 10, fillLvl);
        for (let k = 0; k <= 20; k++) { const xx = wellX(CATW) + (k / 20) * WW, bulge = Math.sin(Math.PI * k / 20) * (6 + 6 * settle); ctx.lineTo(xx, fillLvl - bulge); } ctx.lineTo(wellX(CATW) + WW + 10, BOT + 10); ctx.closePath(); ctx.fill(); ctx.restore();
        // the cat sinking into the well: everything above the rim keeps its shape, everything below conforms to the well
        const sink = V.lerp(0, 152 + (LEVEL - RIM), pour), squeeze = 1 - 0.18 * Math.sin(Math.PI * pour) + 0.05 * settle;
        const clip = new Path2D(); clip.rect(0, 0, V.PW, RIM - 1); clip.addPath(wellPath(CATW, RIM - 2));
        ctx.save(); ctx.clip(clip); ctx.translate(cx, RIM + sink); ctx.scale(squeeze, 1 / squeeze); V.cat.sit(ctx, 0, -(1 - m.drop) * 26, 230, Object.assign({}, m, { wrap: V.lerp(m.wrap, 0, pour) }), st); ctx.restore();
        // frost creeping over the surface after it settles
        const fr = V.smooth(3.9, 4.7, u) * (1 - V.smooth(4.7, 5.0, u));
        if (fr > 0) { ctx.save(); ctx.clip(clip); ctx.globalAlpha = fr; const r = V.rng(9); ctx.strokeStyle = 'rgba(225,240,252,.75)'; ctx.lineWidth = 1.6; for (let k = 0; k < 40; k++) { const a = r() * 6.28, x0 = cx + (r() - 0.5) * WW, y0 = LEVEL - 60 + r() * (BOT - LEVEL + 60), L = 6 + r() * 14; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a + 1.2) * L * 0.6, y0 + Math.sin(a + 1.2) * L * 0.6); ctx.stroke(); } ctx.restore(); }
      }
      // tray front: rim highlight, well walls, front face tint over the contents
      ctx.fillStyle = 'rgba(205,228,242,.12)'; ctx.fill(tray);
      ctx.strokeStyle = 'rgba(120,160,190,.55)'; ctx.lineWidth = 2.5; ctx.stroke(tray);
      for (let i = 0; i < N; i++) { ctx.strokeStyle = 'rgba(110,150,180,.45)'; ctx.lineWidth = 2; ctx.stroke(wellPath(i)); }
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(TX0 + 14, RIM - 6, TX1 - TX0 - 28, 3);
      for (let i = 0; i <= N; i++) { const x = TX0 + 24 + i * PITCH - 12; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x - 4, RIM, 3, COUNTER - RIM - 16); }
      // the researcher's red pen note
      if (u > 3.4) { const k = V.prog(u, 3.4, 0.5); ctx.strokeStyle = '#c4231c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, (LEVEL + BOT) / 2 - 30, WW * 0.8, 150, -0.05, 0, 6.3 * k); ctx.stroke();
        if (k > 0.7) { ctx.beginPath(); ctx.moveTo(cx + 110, RIM - 70); ctx.quadraticCurveTo(cx + 200, RIM - 160, cx + 260, RIM - 170); ctx.stroke(); V.text(ctx, '注：猫是液体', cx + 270, RIM - 160, 40, { font: '"Comic Relief","Noto Sans CJK SC"', color: '#c4231c', weight: 700, alpha: V.smooth(0.7, 1, k) }); } }
      V.vignette && V.vignette(ctx, 0.25);
      V.grain(ctx, u, 0.04, V.PW, V.PH);
    },
  };
})();
