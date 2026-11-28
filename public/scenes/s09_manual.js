/* 09 · instruction manual — steps 1–6: a person assembles a fine cat bed. Step 7: the cat sits in the cardboard box. Step 8: the bed goes in the closet. */
(function () {
  const INK = '#1a1a1a', PAPER = '#fbfaf7';
  const L = (ctx, w = 3) => { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  // isometric box (open flaps) at x,y bottom-centre, size s
  function box(ctx, x, y, s, open = 1) {
    const w = s, d = s * 0.55, h = s * 0.6, ix = 0.866, iy = 0.5;
    const A = [x - w * ix * 0.5, y - w * iy * 0.5], B = [x, y], Cc = [x + d * ix, y - d * iy], D = [A[0] + d * ix, A[1] - d * iy];
    const up = (p) => [p[0], p[1] - h];
    ctx.fillStyle = '#fff'; L(ctx);
    V.poly(ctx, [A, B, up(B), up(A)]); ctx.fill(); ctx.stroke(); // front-left face
    V.poly(ctx, [B, Cc, up(Cc), up(B)]); ctx.fill(); ctx.stroke(); // front-right face
    // inside back walls (darker hatch)
    V.poly(ctx, [up(A), up(D), up(Cc), up(B)]); ctx.fillStyle = '#e9e6df'; ctx.fill(); ctx.stroke();
    // flaps
    if (open) { const f = s * 0.32; ctx.fillStyle = '#fff';
      V.poly(ctx, [up(A), up(B), [up(B)[0] - f * 0.2, up(B)[1] + f * 0.9], [up(A)[0] - f * 0.2, up(A)[1] + f * 0.9]]); // front-left flap folded down (hidden) skip
      V.poly(ctx, [up(A), up(D), [up(D)[0] - f * 0.9, up(D)[1] - f * 0.2], [up(A)[0] - f * 0.9, up(A)[1] - f * 0.2]]); ctx.fill(); ctx.stroke();
      V.poly(ctx, [up(D), up(Cc), [up(Cc)[0] + f * 0.1, up(Cc)[1] - f * 0.9], [up(D)[0] + f * 0.1, up(D)[1] - f * 0.9]]); ctx.fill(); ctx.stroke();
      V.poly(ctx, [up(B), up(Cc), [up(Cc)[0] + f * 0.9, up(Cc)[1] + f * 0.1], [up(B)[0] + f * 0.9, up(B)[1] + f * 0.1]]); ctx.fill(); ctx.stroke(); }
    return { rimY: up(B)[1], cx: (up(A)[0] + up(Cc)[0]) / 2 };
  }
  function bed(ctx, x, y, s) { L(ctx); ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.18, s * 0.6, s * 0.22, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.2, s * 0.42, s * 0.13, 0, 0, 7); ctx.stroke();
    for (const dx of [-0.45, 0.45]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y - s * 0.08); ctx.lineTo(x + dx * s, y + s * 0.05); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x - s * 0.1, y - s * 0.1); ctx.lineTo(x - s * 0.1, y + s * 0.08); ctx.stroke(); }
  function person(ctx, x, y, s, pose = 0) { L(ctx, 3); ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x, y - s * 0.86, s * 0.11, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.13, y - s * 0.72); ctx.quadraticCurveTo(x, y - s * 0.78, x + s * 0.13, y - s * 0.72); ctx.lineTo(x + s * 0.11, y - s * 0.36); ctx.lineTo(x - s * 0.11, y - s * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 0.06 * s, y - s * 0.36); ctx.lineTo(x - 0.09 * s, y); ctx.moveTo(x + 0.06 * s, y - s * 0.36); ctx.lineTo(x + 0.09 * s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.12, y - s * 0.68); ctx.lineTo(x + s * (0.3 + pose * 0.05), y - s * (0.5 + pose * 0.1)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.12, y - s * 0.68); ctx.lineTo(x - s * 0.25, y - s * 0.45); ctx.stroke(); }
  function screw(ctx, x, y) { L(ctx, 2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 6, Math.PI, 0); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 4, y + 8 + i * 7); ctx.lineTo(x + 4, y + 12 + i * 7); ctx.stroke(); } }
  function stepNo(ctx, n, x, y, size = 64) { V.text(ctx, String(n), x, y, size, { font: '"Inter","Noto Sans CJK SC"', weight: 800, color: INK }); }

  V.scenes.s09_manual = {
    hudStyle: { font: '"Inter",' + V.FONT.sans, color: INK, stroke: 'rgba(251,250,247,.95)', cardBg: 'rgba(255,255,255,.98)', cardInk: INK, cardEdge: INK },
    draw(ctx, u) {
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, V.PW, V.PH);
      const cellW = 300, cellH = 318, x0 = 250, y0 = 120;
      const steps = [
        (x, y) => { box(ctx, x + 150, y + 270, 150, 0); V.text(ctx, '×1', x + 230, y + 120, 30, { font: '"Inter"', color: INK, weight: 700 }); },
        (x, y) => { for (let i = 0; i < 4; i++) screw(ctx, x + 70 + i * 40, y + 120); V.text(ctx, '×4', x + 230, y + 150, 30, { font: '"Inter"', color: INK, weight: 700 }); L(ctx); ctx.strokeRect(x + 50, y + 210, 200, 20); V.text(ctx, '×2', x + 230, y + 260, 30, { font: '"Inter"', color: INK, weight: 700 }); },
        (x, y) => { bed(ctx, x + 150, y + 220, 200); L(ctx, 2); ctx.beginPath(); ctx.arc(x + 150, y + 260, 30, 0.3, 5.5); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 178, y + 238); ctx.lineTo(x + 182, y + 250); ctx.lineTo(x + 168, y + 252); ctx.stroke(); },
        (x, y) => { bed(ctx, x + 180, y + 260, 160); person(ctx, x + 70, y + 290, 220, 1); },
        (x, y) => { bed(ctx, x + 150, y + 250, 200); L(ctx, 2); ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(x + 150, y + 140, 70, 24, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x + 150, y + 170); ctx.lineTo(x + 150, y + 200); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 142, y + 190); ctx.lineTo(x + 150, y + 202); ctx.lineTo(x + 158, y + 190); ctx.stroke(); },
        (x, y) => { bed(ctx, x + 180, y + 260, 170); person(ctx, x + 70, y + 290, 220, 0); V.text(ctx, '✓', x + 230, y + 110, 70, { font: '"DejaVu Sans"', color: INK, weight: 700 }); },
      ];
      steps.forEach((fn, i) => { const x = 250 + (i % 3) * 268, y = 40 + Math.floor(i / 3) * 370; const k = V.prog(u, i * 0.12, 0.2); if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); ctx.scale(0.84, 0.84); stepNo(ctx, i + 1, 10, 56); fn(0, 0); ctx.restore(); });
      // step 7: big panel, the cat in the box, the bed ignored
      const bx = 1060, by = 40, bw = 560, bh = 720;
      if (u > 0.9) {
        L(ctx, 4); ctx.strokeRect(bx, by, bw, bh); stepNo(ctx, 7, bx + 22, by + 92, 96);
        const b = box(ctx, bx + 300, by + 560, 300, 1);
        const m = V.cat.move(u - 1.6);
        if (u > 1.6) { ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, b.rimY + 6 - by); ctx.clip(); V.cat.sit(ctx, b.cx + 8, b.rimY + 80 - (1 - m.drop) * 50, 220, m, { fill: '#121014' }); ctx.restore(); }
        // re-draw the front faces over the cat's lower half
        box(ctx, bx + 300, by + 560, 300, 1); // (flaps over; cat body hidden by box front) — redraw front faces only:
        ctx.save(); ctx.beginPath(); ctx.rect(bx, b.rimY - 2, bw, 400); ctx.clip(); box(ctx, bx + 300, by + 560, 300, 0); ctx.restore();
        if (u > 1.6) { ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, b.rimY - by + 1); ctx.clip(); V.cat.sit(ctx, b.cx + 8, b.rimY + 80 - (1 - m.drop) * 50, 220, m, { fill: '#121014' }); ctx.restore(); }
        // the assembled bed, ignored, with a "?"
        bed(ctx, bx + 130, by + 660, 150);
        V.text(ctx, '?', bx + 130, by + 590, 60, { font: '"Inter"', weight: 800, color: INK, align: 'center' });
      }
      // step 8: bed into the closet
      if (u > 2.4) { const x = 1650, y = 40; L(ctx, 3); stepNo(ctx, 8, x, y + 56, 64);
        ctx.fillStyle = '#fff'; ctx.strokeRect(x + 20, y + 120, 200, 300); ctx.beginPath(); ctx.moveTo(x + 120, y + 120); ctx.lineTo(x + 120, y + 420); ctx.stroke();
        bed(ctx, x + 70, y + 400, 90); L(ctx, 2); ctx.beginPath(); ctx.moveTo(x + 130, y + 480); ctx.lineTo(x + 80, y + 440); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 80, y + 456); ctx.lineTo(x + 78, y + 438); ctx.lineTo(x + 96, y + 438); ctx.stroke(); }
      // page footer
      V.text(ctx, 'KATTLÅDA　猫床　AA-2087641-3', 60, V.PH - 24, 18, { font: '"Inter"', color: '#666', track: 2 });
    },
  };
})();
