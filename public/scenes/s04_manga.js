/* 04 · manga panels — a spread read right to left. Panel 3 is taken by a sleeping cat that uses a speech balloon as a cushion;
 * the story's footprints have to route around the panel border. Ink + screentone only; one spot colour (vermilion) for the purr SFX. */
(function () {
  const PAPER = '#F3F0E8', INK = '#121212', ACC = '#F03C1E';
  // panels (right to left reading): rects in picture coords
  const G = 22;
  const PN = [
    { x: 1430, y: 30, w: 460, h: 360 }, // 1 (top right)
    { x: 1430, y: 412, w: 460, h: 361 }, // 2
    { x: 640, y: 30, w: 768, h: 743 },  // 3 big centre — the cat
    { x: 30, y: 30, w: 588, h: 360 },   // 4
    { x: 30, y: 412, w: 588, h: 361 },  // 5
  ];
  function tone(ctx, x, y, w, h, step = 10, r = 2.2, ang = 0.785) { // dot screentone
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = INK;
    const c = Math.cos(ang), s = Math.sin(ang), cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2;
    for (let i = -R; i < R; i += step) for (let j = -R; j < R; j += step) { const px = cx + i * c - j * s, py = cy + i * s + j * c; ctx.beginPath(); ctx.arc(px, py, typeof r === 'function' ? r(px, py) : r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function speed(ctx, x, y, w, h, cx, cy, n = 90, seed = 1) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = INK; const r = V.rng(seed); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, r0 = 140 + r() * 120, L = 600; const p = [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * (r0 + L), cy + Math.sin(a) * (r0 + L)]]; V.brushStroke(ctx, p, 3 + r() * 5, { taper: [0.9, 0], min: 0.02 }); } ctx.restore(); }
  function balloon(ctx, x, y, w, h, tail) { ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, 7); if (tail) { ctx.moveTo(x + tail[0], y + tail[1]); ctx.lineTo(x + tail[2], y + tail[3]); ctx.lineTo(x + tail[4], y + tail[5]); } ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); }
  function sfx(ctx, s, x, y, size, rot, color = INK, fill = '#fff') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); V.text(ctx, s, 0, 0, size, { font: V.FONT.sans, weight: 900, color: fill, stroke: color, strokeW: size * 0.16, align: 'center' }); V.text(ctx, s, 0, 0, size, { font: V.FONT.sans, weight: 900, color: fill, align: 'center' }); ctx.restore(); }
  function footprints(ctx, pts, seed) { ctx.fillStyle = INK; pts.forEach((p, i) => { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2] || 0); ctx.beginPath(); ctx.ellipse(i % 2 ? 10 : -10, 0, 9, 16, 0, 0, 7); ctx.fill(); ctx.restore(); }); }

  V.scenes.s04_manga = {
    panels: PN,
    hudStyle: { font: V.FONT.sans, color: INK, stroke: 'rgba(243,240,232,.95)', cardBg: 'rgba(255,255,255,.97)', cardInk: INK, cardEdge: INK },
    draw(ctx, u) {
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, V.PW, V.PH);
      const open = (i) => V.E.out3(V.prog(u, i * 0.25, 0.3));
      // --- panel 1: someone running (speed lines + feet) "急！"
      let p = PN[0];
      if (open(0) > 0) { speed(ctx, p.x, p.y, p.w, p.h, p.x + p.w * 0.45, p.y + p.h * 0.55, 80, 2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(p.x + p.w * 0.45, p.y + p.h * 0.55, 120, 100, 0, 0, 7); ctx.fill();
        // sneaker
        ctx.save(); ctx.translate(p.x + 210, p.y + 210); ctx.rotate(-0.25); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; V.rr(ctx, -80, -30, 160, 60, 28); ctx.fill(); ctx.stroke(); tone(ctx, -80, 10, 160, 22, 7, 1.6); ctx.beginPath(); ctx.moveTo(-80, 12); ctx.lineTo(80, 12); ctx.stroke(); ctx.restore();
        balloon(ctx, p.x + 330, p.y + 90, 95, 50, [10, 40, 0, 90, 40, 40]); V.vtext(ctx, '来不及了', p.x + 330, p.y + 50, 24, { font: V.FONT.sans, weight: 700, color: INK, lead: 0.95 }); }
      // --- panel 2: the path is blocked — exclamation
      p = PN[1];
      if (open(1) > 0) { tone(ctx, p.x, p.y, p.w, p.h, 9, (x, y) => 1 + 2.5 * V.clamp((y - p.y) / p.h)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 120, 0, 7); ctx.fill();
        sfx(ctx, '！？', p.x + p.w / 2, p.y + p.h / 2 + 50, 140, -0.1);
        footprints(ctx, [[p.x + 80, p.y + 300, -0.3], [p.x + 130, p.y + 270, -0.3], [p.x + 180, p.y + 250, -0.5]]); }
      // --- panel 3: the cat, asleep on a speech balloon
      p = PN[2];
      if (open(2) > 0) {
        tone(ctx, p.x, p.y, p.w, p.h, 12, (x, y) => 0.6 + 2.6 * V.clamp(Math.hypot(x - (p.x + p.w / 2), y - (p.y + p.h * 0.62)) / 520));
        // soft white glow behind
        const gg = ctx.createRadialGradient(p.x + p.w / 2, p.y + p.h * 0.6, 60, p.x + p.w / 2, p.y + p.h * 0.6, 330); gg.addColorStop(0, PAPER); gg.addColorStop(1, 'rgba(243,240,232,0)'); ctx.fillStyle = gg; ctx.fillRect(p.x, p.y, p.w, p.h);
        // squashed speech balloon as cushion (text squeezed out)
        const bx = p.x + p.w / 2, by = p.y + p.h * 0.72;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(bx, by, 250, 70, 0, 0, 7); ctx.moveTo(bx - 120, by + 60); ctx.lineTo(bx - 160, by + 140); ctx.lineTo(bx - 60, by + 66); ctx.fill(); ctx.stroke();
        V.text(ctx, '前　面　的　让　一　下', bx, by + 52, 22, { font: V.FONT.sans, weight: 700, color: INK, align: 'center', alpha: 0.9 });
        // the cat: loaf, eyes closed
        const breathe = 1 + Math.sin(u * 3) * 0.01;
        V.cat.lie(ctx, bx - 20, by - 40, 300 * breathe, { flip: true, tailDrop: 0.2 }, { fill: INK, noEyes: true });
        // closed eyes + white highlight lines on black fur (manga convention)
        if (!V.hideCat) { ctx.strokeStyle = PAPER; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (const ex of [-0.5, -0.56]) { const x = bx - 20 + ex * 300, y = by - 40 - 0.3 * 300; ctx.beginPath(); ctx.arc(x, y - 4, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
        ctx.lineWidth = 3; for (const [a, b, c] of [[-60, -95, 70], [20, -100, 80], [100, -92, 60]]) { ctx.beginPath(); ctx.moveTo(bx + a, by - 40 + b); ctx.quadraticCurveTo(bx + a + c / 2, by - 40 + b - 10, bx + a + c, by - 40 + b); ctx.stroke(); } }
        sfx(ctx, '呼噜', p.x + 170, p.y + 150, 120, -0.18, INK, ACC);
        sfx(ctx, '呼噜', p.x + p.w - 150, p.y + 260, 90, 0.15, INK, ACC);
        V.text(ctx, 'z', bx - 230, by - 210, 60, { font: V.FONT.sans, weight: 900, color: INK }); V.text(ctx, 'z', bx - 270, by - 260, 44, { font: V.FONT.sans, weight: 900, color: INK });
      }
      // --- panel 4: footprints detour along the gutter
      p = PN[3];
      if (open(3) > 0) { footprints(ctx, [[p.x + p.w - 60, p.y + 80, 1.4], [p.x + p.w - 120, p.y + 110, 1.6], [p.x + p.w - 190, p.y + 120, 1.7], [p.x + p.w - 260, p.y + 140, 1.8], [p.x + p.w - 330, p.y + 150, 1.7]]);
        balloon(ctx, p.x + 230, p.y + 250, 170, 70, [40, 50, 80, 110, 90, 45]); V.text(ctx, '只好绕路……', p.x + 230, p.y + 262, 34, { font: V.FONT.sans, weight: 700, color: INK, align: 'center' }); }
      // --- panel 5: close-up, one eye half open
      p = PN[4];
      if (open(4) > 0) { ctx.fillStyle = INK; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = '#e8e3d3'; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 190, 34, 0, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 14, 30, 0, 0, 7); ctx.fill();
        ctx.fillStyle = INK; ctx.fillRect(p.x + p.w / 2 - 200, p.y + p.h / 2 - 40, 400, 26);
        V.text(ctx, '……', p.x + p.w - 90, p.y + 80, 48, { font: V.FONT.sans, color: PAPER, weight: 900, align: 'center' }); }
      // panel borders
      ctx.strokeStyle = INK; ctx.lineWidth = 5; PN.forEach((q, i) => { if (open(i) > 0) ctx.strokeRect(q.x, q.y, q.w, q.h); });
      // paper grain
      V.grain(ctx, 0, 0.05, V.PW, V.PH);
    },
  };
})();
