/* Medieval · illuminated manuscript. The scribe left a square for the historiated initial "C" (Cattus…).
 * The cat sits in the gilded square; the blue letter gets squeezed into a thin sliver at the edge. Textura text, vine borders, a snail drolerie. */
(function () {
  const INK = '#2a1d14', RED = '#a8281e', BLUE = '#2a4a9a', VEL = [233, 218, 186];
  const vellum = () => V.gfx('vellum', V.PW, V.PH, (g) => {
    g.drawImage(V.paper('vel', 960, 402, { base: VEL, amt: 22, seed: 12, fibre: 0.4 }), 0, 0, V.PW, V.PH);
    // two pages, gutter shadow, cockled edges
    const gut = g.createLinearGradient(900, 0, 1020, 0); gut.addColorStop(0, 'rgba(90,60,30,0)'); gut.addColorStop(0.5, 'rgba(90,60,30,.4)'); gut.addColorStop(1, 'rgba(90,60,30,0)'); g.fillStyle = gut; g.fillRect(880, 0, 160, V.PH);
    const eg = g.createRadialGradient(960, 400, 500, 960, 400, 1100); eg.addColorStop(0, 'rgba(120,80,40,0)'); eg.addColorStop(1, 'rgba(120,80,40,.35)'); g.fillStyle = eg; g.fillRect(0, 0, V.PW, V.PH);
    // ruling lines (dry-point, faint)
    g.strokeStyle = 'rgba(150,110,80,.18)'; g.lineWidth = 1; for (let y = 120; y < 720; y += 34) { g.beginPath(); g.moveTo(150, y); g.lineTo(850, y); g.moveTo(1080, y); g.lineTo(1780, y); g.stroke(); }
  });
  // textura: words as rows of minims with diamond feet
  function textura(g, x, y, w, seed, color = INK, h = 22) {
    const r = V.rng(seed); let cx = x; g.fillStyle = color;
    while (cx < x + w - 20) {
      const n = 2 + Math.floor(r() * 6);
      for (let i = 0; i < n && cx < x + w - 8; i++) {
        const asc = r() > 0.86 ? -10 : 0, desc = r() > 0.92 ? 9 : 0;
        g.fillRect(cx, y - h + 4 + asc, 4.2, h - 6 - asc + desc);
        g.beginPath(); g.moveTo(cx - 1, y - h + 6 + asc); g.lineTo(cx + 2, y - h + 1 + asc); g.lineTo(cx + 6, y - h + 6 + asc); g.fill(); // diamond head
        g.beginPath(); g.moveTo(cx - 1, y - 2 + desc); g.lineTo(cx + 2, y + 2 + desc); g.lineTo(cx + 6, y - 2 + desc); g.fill();
        if (r() > 0.7) g.fillRect(cx, y - h + 4, 9, 2.5); // connecting hairline
        cx += 8.4;
      }
      cx += 12;
    }
  }
  function gold(g, path, x, y, w, h) {
    const gg = g.createLinearGradient(x, y, x + w, y + h); gg.addColorStop(0, '#b8892d'); gg.addColorStop(0.35, '#f3d77a'); gg.addColorStop(0.5, '#c99a37'); gg.addColorStop(0.75, '#f6e095'); gg.addColorStop(1, '#a87a26');
    g.save(); g.fillStyle = gg; g.fill(path); g.clip(path);
    // tooled diaper pattern (punched dots)
    g.fillStyle = 'rgba(120,80,20,.35)'; for (let yy = y; yy < y + h; yy += 18) for (let xx = x + ((yy - y) / 18 % 2) * 9; xx < x + w; xx += 18) { g.beginPath(); g.arc(xx, yy, 2, 0, 7); g.fill(); }
    g.restore();
  }
  function vine(g, pts, seed) {
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
    const r = V.rng(seed);
    for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; const side = i % 2 ? 1 : -1;
      // ivy leaf
      g.fillStyle = [BLUE, RED, '#3d7a4a'][i % 3]; g.save(); g.translate(x + side * 18, y); g.rotate(side * 0.6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(14, -16, 0, -30); g.quadraticCurveTo(-14, -16, 0, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); g.restore();
      // gold bezant
      const p = new Path2D(); p.arc(x - side * 16, y + 10, 6, 0, 7); gold(g, p, x - side * 16 - 6, y + 4, 12, 12); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(p);
    }
  }
  V.scenes.s_medieval = {
    hudStyle: { font: '"Cardo",' + V.FONT.serif, color: INK, stroke: 'rgba(233,218,186,.95)', cardBg: 'rgba(236,224,196,.97)', cardInk: INK, cardEdge: RED, cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.6), sq = V.E.io3(V.prog(u, 1.3, 0.7));
      ctx.drawImage(vellum(), 0, 0);
      // ---- left page ----
      V.text(ctx, 'Incipit liber de cattis', 520, 104, 34, { font: '"Cardo",serif', italic: true, color: RED, align: 'center' });
      const IB = { x: 240, y: 130, s: 300 };
      for (let i = 0; i < 17; i++) { const y = 160 + i * 34; const x0 = (y < IB.y + IB.s + 10) ? IB.x + IB.s + 24 : 240; textura(ctx, x0, y, 840 - x0, 100 + i, i === 9 ? RED : INK); }
      // historiated initial: gilded square, blue C, the cat inside
      const sqPath = V.rectPath(IB.x, IB.y, IB.s, IB.s);
      ctx.fillStyle = '#6b1f1a'; ctx.fillRect(IB.x - 10, IB.y - 10, IB.s + 20, IB.s + 20);
      gold(ctx, sqPath, IB.x, IB.y, IB.s, IB.s);
      // inner field: deep blue with white filigree behind the cat
      const inset = 26; ctx.fillStyle = '#20356e'; ctx.fillRect(IB.x + inset, IB.y + inset, IB.s - inset * 2, IB.s - inset * 2);
      ctx.strokeStyle = 'rgba(240,230,210,.55)'; ctx.lineWidth = 1.4; for (let i = 0; i < 9; i++) { const cx = IB.x + 60 + (i % 3) * 90, cy = IB.y + 60 + Math.floor(i / 3) * 90; ctx.beginPath(); for (let a = 0; a < 6.3; a += 0.2) { const rr = 8 + a * 2.2; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } ctx.stroke(); }
      // the letter C: full width at first, squeezed into the left edge
      ctx.save(); const lx = IB.x + inset + 6, lw = V.lerp(IB.s - inset * 2 - 12, 46, sq);
      ctx.translate(lx, IB.y + IB.s / 2); ctx.scale(lw / 240, 1);
      ctx.lineWidth = 46; ctx.strokeStyle = '#c84a2e'; ctx.beginPath(); ctx.arc(120, 0, 92, 0.75, 5.53); ctx.stroke();
      ctx.lineWidth = 6; ctx.strokeStyle = '#f2e3c6'; ctx.beginPath(); ctx.arc(120, 0, 92, 1.0, 5.3); ctx.stroke();
      ctx.restore();
      if (u > 1.6) V.cat.sit(ctx, IB.x + IB.s / 2 + 22, IB.y + IB.s - inset - 6 - (1 - m.drop) * 40, (IB.s - inset * 2) * 0.92, m, { fill: '#141013', eye: '#f1cf4a' });
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(IB.x, IB.y, IB.s, IB.s); ctx.strokeRect(IB.x + inset, IB.y + inset, IB.s - inset * 2, IB.s - inset * 2);
      // left page border vine
      vine(ctx, [[140, 120], [130, 220], [146, 320], [130, 420], [146, 520], [130, 620], [146, 720]], 3);
      vine(ctx, [[140, 740], [300, 752], [460, 740], [620, 752], [780, 740]], 5);
      // ---- right page ----
      for (let col = 0; col < 2; col++) for (let i = 0; i < 18; i++) { const y = 126 + i * 34; textura(ctx, 1090 + col * 360, y, 330, 300 + i + col * 40, (i === 3 && col === 0) ? RED : INK); }
      // small blue/red penwork initials in the text
      for (const [x, y] of [[1074, 160], [1434, 330], [1074, 500]]) { ctx.fillStyle = BLUE; ctx.fillRect(x, y - 26, 26, 30); ctx.strokeStyle = RED; ctx.lineWidth = 1.2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 4, y - 30 + k * 10); ctx.quadraticCurveTo(x - 14, y - 26 + k * 10, x - 6, y - 20 + k * 10); ctx.stroke(); } }
      vine(ctx, [[1800, 110], [1812, 210], [1796, 310], [1812, 410], [1796, 510], [1812, 610]], 9);
      // drolerie: a knight-snail in the bottom margin, looking at the cat
      ctx.save(); ctx.translate(1240, 760); ctx.fillStyle = '#c8a57a'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -10, 60, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5a2e'; ctx.beginPath(); for (let a = 0; a < 14; a += 0.2) { const rr = 3 + a * 2.6; ctx.lineTo(-10 + Math.cos(a) * rr, -36 + Math.sin(a) * rr); } ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, -18); ctx.lineTo(70, -50); ctx.moveTo(56, -18); ctx.lineTo(82, -44); ctx.stroke(); ctx.restore();
      V.text(ctx, '？', 1340, 720, 40, { font: '"Cardo",serif', color: RED });
      // overall: slight warm age
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(240,225,195,.4)'; ctx.fillRect(0, 0, V.PW, V.PH); ctx.restore();
      { const f = 0.85 + 0.15 * V.noise1(u * 6); const lg = ctx.createRadialGradient(520, 300, 60, 700, 380, 1400); lg.addColorStop(0, `rgba(255,200,120,${0.12 * f})`); lg.addColorStop(1, `rgba(30,15,5,${0.42 - 0.1 * f})`); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH); }
      V.vignette(ctx, 0.35);
    },
  };
})();
