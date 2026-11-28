/* Film strip on a light table. Three strips of 35mm film; every frame is one of the earlier observations.
 * One frame on the middle strip is still clear. The cat walks along the film and sits in it — frame 26. */
(function () {
  const FW = 300, FH = 126, GAP = 18, SH = 190; // frame size, strip height
  const STRIPS = [{ y: 30, off: 0, dir: -1, set: [0, 3, 6, 9, 12, 15, 18, 21, 24, 1] }, { y: 300, off: 0, dir: 1, set: [2, 5, 8, 11, 14, -1, 17, 20, 23, 4] }, { y: 570, off: 0, dir: -1, set: [7, 10, 13, 16, 19, 22, 0, 2, 5, 8] }];
  const EMPTY_I = 5; // index of the clear frame on the middle strip
  function strip(ctx, s, x0, u, thumbs) {
    const y = s.y, n = s.set.length;
    ctx.save();
    // film base
    ctx.fillStyle = 'rgba(28,18,10,.92)'; ctx.fillRect(-40, y, V.PW + 80, SH);
    // sprocket holes top & bottom
    ctx.fillStyle = 'rgba(245,250,255,.95)'; for (let x = (x0 % 28) - 28; x < V.PW + 28; x += 28) { V.rr(ctx, x, y + 8, 16, 18, 3); ctx.fill(); V.rr(ctx, x, y + SH - 26, 16, 18, 3); ctx.fill(); }
    // frames
    for (let k = -1; k < n + 6; k++) {
      const i = ((k % n) + n) % n, fx = x0 + k * (FW + GAP), fy = y + 32;
      if (fx > V.PW + 20 || fx + FW < -20) continue;
      const id = s.set[i];
      if (id === -1) { ctx.fillStyle = 'rgba(250,252,255,.97)'; ctx.fillRect(fx, fy, FW, FH); }
      else { const t = thumbs[id % thumbs.length]; ctx.drawImage(t, fx, fy, FW, FH); ctx.fillStyle = 'rgba(255,190,120,.10)'; ctx.fillRect(fx, fy, FW, FH); }
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; ctx.strokeRect(fx, fy, FW, FH);
      // edge print: frame numbers
      V.text(ctx, String(id === -1 ? 28 : id + 1).padStart(2, '0') + '　▸', fx + 4, y + SH - 4, 13, { font: V.FONT.mono, color: 'rgba(255,200,120,.75)' });
    }
    V.text(ctx, 'GEZI　SAFETY　FILM　·　观察记录', (x0 % 900) + 120, y + 28, 13, { font: V.FONT.mono, color: 'rgba(255,200,120,.6)', track: 3 });
    ctx.restore();
  }
  V.filmFrames = (u) => { const out = [], settle = V.E.out3(V.prog(u, 0, 2.0));
    STRIPS.forEach((s, j) => { let x0; if (j === 1) { const target = 960 - FW / 2 - EMPTY_I * (FW + GAP); x0 = V.lerp(target - 900, target, settle); } else x0 = -120 + s.dir * u * 40 - j * 140;
      const n = s.set.length; for (let k = -1; k < n + 6; k++) { const i = ((k % n) + n) % n, fx = x0 + k * (FW + GAP); if (fx > V.PW - 40 || fx + FW < 40) continue; out.push({ r: [fx, s.y + 32, FW, FH], id: s.set[i] }); } });
    return out; };
  V.scenes.s_film = {
    cell: [960 - FW / 2, 300 + 32, FW, FH],
    hudStyle: { font: V.FONT.mono, color: '#2a3442', stroke: 'rgba(240,246,255,.95)', cardBg: 'rgba(250,252,255,.97)', cardInk: '#1c2430', cardEdge: '#1c2430' },
    draw(ctx, u) {
      const thumbs = V.thumbs();
      // light table: cool white glow with a soft hot spot
      const lg = ctx.createRadialGradient(960, 400, 100, 960, 400, 1200); lg.addColorStop(0, '#fbfdff'); lg.addColorStop(1, '#c8d3df'); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH);
      ctx.strokeStyle = 'rgba(120,140,160,.15)'; ctx.lineWidth = 1; for (let x = 0; x < V.PW; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, V.PH); ctx.stroke(); }
      // strips sliding; the middle one stops with the clear frame centred
      const settle = V.E.out3(V.prog(u, 0, 2.0));
      STRIPS.forEach((s, j) => {
        let x0; if (j === 1) { const target = 960 - FW / 2 - EMPTY_I * (FW + GAP); x0 = V.lerp(target - 900, target, settle); }
        else x0 = -120 + s.dir * u * 40 - j * 140;
        strip(ctx, s, x0, u, thumbs);
      });
      // the cat walks along the middle strip and sits in the clear frame
      const fx = 960 - FW / 2, fy = 300 + 32;
      const m = V.cat.move(u - 2.4);
      if (u > 2.4) { ctx.save(); ctx.beginPath(); ctx.rect(fx, fy - 60, FW, FH + 60); ctx.clip(); V.cat.sit(ctx, 960, fy + FH - 4 - (1 - m.drop) * 30, FH * 0.95, m, { fill: '#121014', eye: '#d6df3f' }); ctx.restore(); }
      else if (u > 0.6) { const p = V.clamp((u - 0.6) / 1.8); V.cat.walk(ctx, V.lerp(-150, 920, p), 300 + 32 + FH - 2, 112, u * 1.6, {}, {}); }
      // grease-pencil mark circling frame 26 once the cat is in
      if (u > 3.0) { const k = V.prog(u, 3.0, 0.5); ctx.strokeStyle = 'rgba(220,40,30,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, fy + FH / 2, FW * 0.62, FH * 0.75, -0.04, 0, 6.3 * k); ctx.stroke(); if (k >= 1) V.text(ctx, '这一帧　有猫', 960 + FW * 0.5, 292, 30, { font: '"Comic Relief","Noto Sans CJK SC"', color: 'rgba(220,40,30,.95)', weight: 700 }); }
      V.vignette(ctx, 0.25);
    },
  };
})();
