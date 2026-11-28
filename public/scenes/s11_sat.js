/* 11 · satellite briefing — a patchwork of fields from orbit. The analyst's box narrows onto field 4417: a black cat is sitting in it. "已确认". */
(function () {
  const FIELDS = () => V.gfx('fields', 1920, 803, (g) => {
    const r = V.rng(21);
    g.fillStyle = '#6f7f4a'; g.fillRect(0, 0, 1920, 803);
    const pal = ['#7d9a4f', '#8fa95c', '#a7a35c', '#b49a63', '#6c8a45', '#c7b679', '#5e7a3c', '#9b8a58', '#86a056'];
    // rotated grid of fields
    g.save(); g.translate(960, 400); g.rotate(-0.12);
    for (let j = -6; j < 6; j++) for (let i = -10; i < 10; i++) {
      const w = 170, h = 120, x = i * w + (j % 2) * 30, y = j * h; const c = pal[Math.floor(r() * pal.length)];
      g.fillStyle = c; g.fillRect(x + 4, y + 4, w - 8, h - 8);
      // furrows
      g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; const vert = r() > 0.5;
      for (let k = 6; k < (vert ? w : h) - 8; k += 6) { g.beginPath(); if (vert) { g.moveTo(x + k, y + 6); g.lineTo(x + k, y + h - 6); } else { g.moveTo(x + 6, y + k); g.lineTo(x + w - 6, y + k); } g.stroke(); }
      // field edge hedges
      g.strokeStyle = 'rgba(40,60,30,.55)'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
    }
    // roads
    g.strokeStyle = '#d9d2c0'; g.lineWidth = 10; g.beginPath(); g.moveTo(-1200, 2); g.lineTo(1200, 2); g.stroke(); g.beginPath(); g.moveTo(-90, -700); g.lineTo(-60, 700); g.stroke();
    g.restore();
    // river
    g.strokeStyle = '#3f6a7a'; g.lineWidth = 22; g.beginPath(); g.moveTo(-20, 120); g.bezierCurveTo(400, 200, 500, 500, 900, 560); g.bezierCurveTo(1300, 620, 1500, 760, 1940, 820); g.stroke();
    // tree clumps
    for (let i = 0; i < 160; i++) { const x = r() * 1920, y = r() * 803; g.fillStyle = `rgba(40,62,32,${0.5 + r() * 0.4})`; g.beginPath(); g.arc(x, y, 3 + r() * 6, 0, 7); g.fill(); }
    // farm buildings
    g.fillStyle = '#c9c2b3'; g.fillRect(1180, 250, 40, 24); g.fillStyle = '#8a3b2e'; g.fillRect(1230, 248, 26, 30);
    // cloud shadows + a few thin clouds
    for (let i = 0; i < 4; i++) { const cx = 300 + i * 480, cy = 150 + (i % 2) * 380; const cg = g.createRadialGradient(cx, cy, 20, cx, cy, 260); cg.addColorStop(0, 'rgba(20,30,25,.28)'); cg.addColorStop(1, 'rgba(20,30,25,0)'); g.fillStyle = cg; g.beginPath(); g.ellipse(cx, cy, 300, 160, 0.3, 0, 7); g.fill(); }
    for (let i = 0; i < 3; i++) { const cx = 420 + i * 560, cy = 90 + (i % 2) * 360; g.save(); g.filter = 'blur(18px)'; g.fillStyle = 'rgba(245,248,250,.5)'; g.beginPath(); g.ellipse(cx - 60, cy - 70, 180, 70, 0.3, 0, 7); g.fill(); g.restore(); }
    // haze
    const hz = g.createLinearGradient(0, 0, 0, 803); hz.addColorStop(0, 'rgba(200,210,220,.18)'); hz.addColorStop(1, 'rgba(200,210,220,0)'); g.fillStyle = hz; g.fillRect(0, 0, 1920, 803);
  });
  const TGT = [742, 352]; // field centre with the cat (picture coords at zoom 1)
  V.scenes.s11_sat = {
    hudStyle: { font: V.FONT.mono, color: '#e8f0e8', stroke: 'rgba(0,0,0,.75)', cardBg: 'rgba(14,20,18,.9)', cardInk: '#e8f0e8', cardEdge: '#9fe3b0', cardFont: V.FONT.sans },
    draw(ctx, u) {
      const z = 1 + V.E.io3(V.prog(u, 0.2, 2.4)) * 0.9;
      ctx.save(); ctx.translate(960, 400); ctx.scale(z, z); ctx.translate(-V.lerp(960, TGT[0], (z - 1) / 0.9), -V.lerp(400, TGT[1], (z - 1) / 0.9));
      ctx.drawImage(FIELDS(), 0, 0);
      // the tiny cat in its field (from above-ish: sitting)
      V.cat.sit(ctx, TGT[0], TGT[1] + 18, 34, { wrap: 1 }, { fill: '#0d0c0e', noEyes: true });
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(TGT[0] + 10, TGT[1] + 18, 14, 4, 0, 0, 7); ctx.fill();
      ctx.restore();
      // thin cloud drifting below the satellite, with its shadow on the fields — kept clear of the target
      { const f = (z - 1) / 0.9, tx = 960 + (TGT[0] - V.lerp(960, TGT[0], f)) * z, ty = 400 + (TGT[1] - V.lerp(400, TGT[1], f)) * z;
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, V.PW, V.PH); ctx.arc(tx, ty, 260, 0, 7, true); ctx.clip('evenodd'); V.wisps(ctx, u, 0, 0, V.PW, V.PH, { n: 5, speed: 38, shadow: true, alpha: 0.5, seed: 6 }); ctx.restore(); }
      // sensor softness + grain
      V.grain(ctx, u, 0.07, V.PW, V.PH);
      // HUD: crosshair, coordinates, scale, north
      const W = '#e8f0e8', halo = { c: 'rgba(0,0,0,.85)', b: 6 };
      V.text(ctx, 'N 31°14\'07.2"  E 121°28\'44.9"', 1860, 54, 24, { font: V.FONT.mono, color: W, align: 'right', shadow: halo });
      V.text(ctx, 'GSD 0.3 m　·　2026-11-26 10:42 UTC', 1860, 86, 22, { font: V.FONT.mono, color: W, align: 'right', shadow: halo, alpha: 0.8 });
      ctx.strokeStyle = W; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, V.PH - 60); ctx.lineTo(260, V.PH - 60); ctx.moveTo(60, V.PH - 70); ctx.lineTo(60, V.PH - 50); ctx.moveTo(260, V.PH - 70); ctx.lineTo(260, V.PH - 50); ctx.stroke();
      V.text(ctx, z > 1.5 ? '20 m' : '50 m', 160, V.PH - 74, 20, { font: V.FONT.mono, color: W, align: 'center', shadow: halo });
      // target box narrowing on the field
      const k = V.E.out3(V.prog(u, 1.6, 0.6)), bw = V.lerp(700, 260, k), bh = V.lerp(500, 190, k);
      ctx.strokeStyle = '#9fe3b0'; ctx.lineWidth = 3; const L2 = 34; const bx = 960 - bw / 2, by = 400 - bh / 2;
      for (const [cx, cy, sx, sy] of [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]) { ctx.beginPath(); ctx.moveTo(cx, cy + sy * L2); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * L2, cy); ctx.stroke(); }
      V.text(ctx, '目标 #2233', bx, by - 14, 24, { font: V.FONT.mono, color: '#9fe3b0', shadow: halo });
      if (u > 2.6) { const a = V.prog(u, 2.6, 0.2); ctx.fillStyle = `rgba(159,227,176,${0.9 * a})`; ctx.fillRect(bx + bw + 16, by, 220, 82); V.text(ctx, '已确认', bx + bw + 32, by + 36, 30, { font: V.FONT.sans, weight: 800, color: '#0e1412', alpha: a }); V.text(ctx, '猫　坐姿　置信度 99.9%', bx + bw + 32, by + 66, 18, { font: V.FONT.sans, color: '#0e1412', alpha: a }); }
    },
  };
})();
