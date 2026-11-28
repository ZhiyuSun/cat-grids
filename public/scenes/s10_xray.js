/* 10 · airport security X-ray — a suitcase on the belt; the screen shows a cat skeleton folded neatly into the case. The operator draws a
 * red box around it; the cat sits in the red box. Colour code: organic = orange, inorganic/bone = green, metal = blue. */
(function () {
  const ORG = '#e98b2a', ORGD = '#b9621a', INO = '#45b36b', MET = '#2f5ec4', BG = '#e8e4d8';
  function bag(ctx, x, y, w, h) {
    // shell (organic-ish plastic), frame (metal)
    ctx.fillStyle = 'rgba(233,139,42,.28)'; V.rr(ctx, x, y, w, h, 30); ctx.fill();
    ctx.strokeStyle = MET; ctx.lineWidth = 8; V.rr(ctx, x + 10, y + 10, w - 20, h - 20, 24); ctx.stroke();
    ctx.fillStyle = MET; ctx.fillRect(x + w / 2 - 80, y - 40, 160, 16); ctx.fillRect(x + w / 2 - 80, y - 40, 14, 44); ctx.fillRect(x + w / 2 + 66, y - 40, 14, 44);
    for (const wx of [x + 40, x + w - 70]) { ctx.beginPath(); ctx.arc(wx + 15, y + h + 8, 16, 0, 7); ctx.fill(); }
    // contents: clothes (organic folds), laptop (metal), cables (inorganic), shoes, bottle
    ctx.fillStyle = 'rgba(233,139,42,.55)'; for (let i = 0; i < 4; i++) { V.rr(ctx, x + 40, y + 40 + i * 50, 300, 40, 18); ctx.fill(); }
    ctx.fillStyle = 'rgba(47,94,196,.75)'; ctx.fillRect(x + w - 360, y + 40, 320, 210); ctx.fillStyle = 'rgba(47,94,196,.95)'; ctx.fillRect(x + w - 340, y + 60, 280, 10);
    ctx.strokeStyle = INO; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 60, y + h - 60); for (let i = 0; i < 9; i++) ctx.quadraticCurveTo(x + 90 + i * 30, y + h - 110 + (i % 2) * 60, x + 110 + i * 30, y + h - 70); ctx.stroke();
    ctx.fillStyle = 'rgba(233,139,42,.7)'; ctx.beginPath(); ctx.ellipse(x + w - 140, y + h - 90, 90, 40, -0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + w - 260, y + h - 70, 80, 36, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(69,179,107,.7)'; V.rr(ctx, x + w - 420, y + h - 170, 40, 130, 10); ctx.fill();
  }
  function skeleton(ctx, x, y, s, m) {
    // body (organic)
    V.cat.sit(ctx, x, y, s, m, { fill: 'rgba(233,139,42,.85)', noEyes: true, tail: (pts, w) => { ctx.fillStyle = 'rgba(233,139,42,.85)'; V.brushStroke(ctx, pts, w, { taper: [0.05, 0.4], min: 0.35 }); } });
    const hy = y - (0.64 - (m.squash || 0) * 0.05) * s;
    ctx.strokeStyle = INO; ctx.fillStyle = 'rgba(69,179,107,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    // skull
    ctx.save(); ctx.translate(x, hy); ctx.rotate(m.tilt || 0);
    ctx.beginPath(); ctx.ellipse(0, -0.08 * s, 0.15 * s, 0.12 * s, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-0.065 * s, -0.08 * s, 0.035 * s, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0.065 * s, -0.08 * s, 0.035 * s, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.06 * s, 0.02 * s); ctx.lineTo(0.06 * s, 0.02 * s); ctx.stroke();
    ctx.restore();
    // spine
    const sp = V.bez([x, hy + 0.06 * s], [x + 0.02 * s, y - 0.4 * s], [x - 0.04 * s, y - 0.2 * s], [x + 0.02 * s, y - 0.06 * s], 14);
    sp.forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, 7); ctx.fill(); });
    // ribs
    for (let i = 0; i < 6; i++) { const yy = y - 0.5 * s + i * 0.045 * s, w = 0.11 * s + Math.sin(i / 5 * Math.PI) * 0.06 * s; ctx.beginPath(); ctx.ellipse(x, yy, w, 0.02 * s, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    // legs & pelvis
    ctx.beginPath(); ctx.moveTo(x - 0.08 * s, y - 0.4 * s); ctx.lineTo(x - 0.09 * s, y - 0.02 * s); ctx.moveTo(x + 0.08 * s, y - 0.4 * s); ctx.lineTo(x + 0.09 * s, y - 0.02 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - 0.12 * s, 0.18 * s, 0.06 * s, 0, 0, 7); ctx.stroke();
    // tail vertebrae
    V.cat.tailSit(m).forEach((p, i) => { if (i % 3) return; ctx.beginPath(); ctx.arc(x + p[0] * s, y + p[1] * s, 4, 0, 7); ctx.fill(); });
  }
  V.scenes.s10_xray = {
    hudStyle: { font: V.FONT.mono, color: '#ffffff', stroke: 'rgba(0,0,0,.8)', cardBg: 'rgba(20,24,30,.94)', cardInk: '#e9eef5', cardEdge: '#e9eef5', cardFont: V.FONT.sans },
    draw(ctx, u) {
      const m = V.cat.move(u - 2.3);
      // operator screen chrome
      ctx.fillStyle = '#1b1f26'; ctx.fillRect(0, 0, V.PW, V.PH);
      ctx.fillStyle = BG; ctx.fillRect(40, 30, 1560, 740);
      // belt rollers faint
      ctx.strokeStyle = 'rgba(0,0,0,.06)'; ctx.lineWidth = 2; for (let x = 40 - ((u * 120) % 60); x < 1600; x += 60) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 770); ctx.stroke(); }
      ctx.save(); ctx.beginPath(); ctx.rect(40, 30, 1560, 740); ctx.clip();
      const slide = (1 - V.E.out3(V.prog(u, 0, 1.0))) * 1200;
      const X = 260 + slide, Y = 150, W = 1100, H = 520;
      ctx.globalCompositeOperation = 'multiply';
      bag(ctx, X, Y, W, H);
      // the cat, folded into the middle of the case (organic orange + green bones)
      const cx = X + 560, cy = Y + H - 40;
      if (!V.hideCat) skeleton(ctx, cx, cy, 430, u > 2.3 ? m : { tilt: 0.25, look: 1 });
      ctx.globalCompositeOperation = 'source-over';
      // operator's red marking box, cat sits in it
      if (u > 1.4) { const k = V.E.out3(V.prog(u, 1.4, 0.35)); const pad = (1 - k) * 120; ctx.strokeStyle = '#e0242b'; ctx.lineWidth = 6; ctx.strokeRect(cx - 190 - pad, cy - 450 - pad, 380 + pad * 2, 460 + pad * 2);
        ctx.fillStyle = '#e0242b'; ctx.fillRect(cx - 190 - pad, cy - 494 - pad, 300, 44); V.text(ctx, '疑似有机物 · 请开箱', cx - 178 - pad, cy - 462 - pad, 26, { font: V.FONT.sans, weight: 700, color: '#fff' }); }
      ctx.restore();
      // side panel
      ctx.fillStyle = '#262b34'; ctx.fillRect(1620, 30, 260, 740);
      const btn = (s, y, on) => { ctx.fillStyle = on ? '#e0242b' : '#3a414d'; V.rr(ctx, 1640, y, 220, 64, 8); ctx.fill(); V.text(ctx, s, 1750, y + 42, 24, { font: V.FONT.sans, weight: 600, color: '#fff', align: 'center' }); };
      btn('有机物', 60, false); btn('无机物', 140, false); btn('高穿透', 220, false); btn('标记', 300, u > 1.4); btn('放行', 380, false);
      V.text(ctx, 'LANE 3', 1750, 520, 28, { font: V.FONT.mono, color: '#9aa4b2', align: 'center' });
      V.text(ctx, '密度：毛茸茸', 1750, 570, 22, { font: V.FONT.sans, color: '#9aa4b2', align: 'center' });
      V.text(ctx, '呼噜：检出', 1750, 610, 22, { font: V.FONT.sans, color: u > 2.8 ? '#ff8b8b' : '#9aa4b2', align: 'center' });
      // colour legend
      [[ORG, '有机'], [INO, '无机'], [MET, '金属']].forEach(([c, s], i) => { ctx.fillStyle = c; ctx.fillRect(60 + i * 130, 784 - 4, 24, 14); V.text(ctx, s, 92 + i * 130, 794, 18, { font: V.FONT.sans, color: '#9aa4b2' }); });
    },
  };
})();
