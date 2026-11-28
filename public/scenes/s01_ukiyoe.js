/* 01 · ukiyo-e — moonlit shoji. The cat's shadow on the paper, a paw pokes a pane, the hole is cat-shaped, it sits in the pane. */
(function () {
  const SH = V.canvas(V.PW, V.PH);
  const C = { washi: '#efe3c6', paperLit: '#f6ecd0', wood: '#6b3f22', woodD: '#3e2414', tatami: '#c9b86a', tatamiD: '#a8964c', heri: '#23201c', ink: '#1c1a1f', sky: '#27365e', moon: '#f4e8bd', vermil: '#c8402e', plum: '#d8586a', shadow: 'rgba(48,40,60,.55)' };
  const X0 = 300, Y0 = 60, PW = 1320, PH = 540, NC = 6, NR = 3; // shoji grid
  const cw = PW / NC, rh = PH / NR;
  const HOLE = { c: 3, r: 1 }; // pane the cat takes

  function paneRect(c, r) { return [X0 + c * cw, Y0 + r * rh, cw, rh]; }

  V.scenes.s01_ukiyoe = {
    hudStyle: { font: V.FONT.serif, color: '#1c1a1f', stroke: 'rgba(239,227,198,.9)', cardBg: 'rgba(239,227,198,.96)', cardInk: '#1c1a1f', cardEdge: '#1c1a1f', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 2.4);
      const tear = V.E.out3(V.prog(u, 2.0, 0.35)); // paw tears through
      const inPane = u > 2.3;
      // washi base
      ctx.drawImage(V.paper('washi', 960, 402, { base: [239, 227, 198], amt: 14 }), 0, 0, V.PW, V.PH);
      // ---- room: wall above, lintel, posts ----
      V.block(ctx, V.rectPath(0, 0, V.PW, Y0 - 18), '#d9c7a0', { dx: 1.5 });
      V.block(ctx, V.rectPath(0, Y0 - 22, V.PW, 26), C.wood, { dx: 2, dy: 1 });
      V.block(ctx, V.rectPath(X0 - 70, Y0 - 22, 60, PH + 60), C.wood, { dx: 2 });
      V.block(ctx, V.rectPath(X0 + PW + 10, Y0 - 22, 60, PH + 60), C.wood, { dx: 2 });
      // left alcove: hanging scroll with a plum painting
      V.block(ctx, V.rectPath(50, Y0 + 20, 140, 420), '#e8dcc0', { dx: 1 });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(50, Y0 + 20, 140, 420);
      V.block(ctx, V.rectPath(66, Y0 + 60, 108, 300), '#f1e8d2', { dx: -1 });
      ctx.fillStyle = C.ink; V.brushStroke(ctx, [[90, 340], [110, 270], [104, 210], [130, 150], [150, 120]], 7, { taper: [0.1, 0.5] });
      for (const [px, py] of [[112, 262], [128, 160], [148, 124], [104, 214]]) { ctx.fillStyle = C.plum; ctx.beginPath(); ctx.arc(px + 6, py, 7, 0, 7); ctx.fill(); }
      // ---- shoji paper: moonlight from behind, bokashi from top ----
      const pg = ctx.createLinearGradient(0, Y0, 0, Y0 + PH); pg.addColorStop(0, '#b9b49a'); pg.addColorStop(0.3, C.paperLit); pg.addColorStop(1, '#f2e6c4');
      const paper = V.rectPath(X0, Y0, PW, PH); V.block(ctx, paper, pg, { dx: 2.5, dy: 1, grainA: 0.6 });
      // moon glow disc behind the paper
      ctx.save(); ctx.globalAlpha = 0.5; const mg = ctx.createRadialGradient(1380, 170, 10, 1380, 170, 170); mg.addColorStop(0, '#fffbe6'); mg.addColorStop(1, 'rgba(255,251,230,0)'); ctx.fillStyle = mg; ctx.fillRect(X0, Y0, PW, PH); ctx.restore();
      // plum branch shadow on the paper
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, PW, PH); ctx.clip(); ctx.translate(Math.sin(u * 1.1) * 6, Math.sin(u * 0.7) * 2); ctx.fillStyle = 'rgba(70,62,80,.38)';
      V.brushStroke(ctx, [[1700, 60], [1520, 130], [1400, 150], [1300, 220], [1210, 240]], 18, { taper: [0, 0.6] });
      V.brushStroke(ctx, [[1450, 140], [1420, 90], [1380, 70]], 9, { taper: [0, 0.7] });
      V.brushStroke(ctx, [[1330, 205], [1300, 280], [1260, 310]], 8, { taper: [0, 0.7] });
      for (const [bx, by] of [[1390, 72], [1300, 214], [1258, 312], [1230, 236], [1500, 128], [1420, 96]]) { ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.fill(); }
      // the cat's shadow on the paper before it pokes through (look beat)
      if (!inPane) { // the one cat, walking behind the paper: only its shadow shows
        const g = V.gcat ? V.gcat(V.T || 0) : null; const [hx, hy, hw, hh] = paneRect(HOLE.c, HOLE.r);
        // a shadow is one soft shape: draw the cat solid off-screen, then lay it on the paper blurred and translucent
        const sg = SH.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, V.PW, V.PH);
        if (g && u < 2.2) V.cat.walk(sg, g.x, g.y - V.LB, g.h * 1.25, g.ph, { flip: g.flip, always: true }, { fill: '#3a3048', noEyes: true, flat: true });
        else V.cat.sit(sg, hx + hw / 2, hy + hh + 6, 230, { tilt: 0.25 * V.smooth(2.0, 2.2, u), always: true }, { fill: '#3a3048', noEyes: true });
        ctx.globalAlpha = 0.5; ctx.filter = 'blur(5px)'; ctx.drawImage(SH, 0, 0); ctx.filter = 'none'; }
      ctx.restore();
      // ---- torn pane ----
      const [hx, hy, hw, hh] = paneRect(HOLE.c, HOLE.r);
      if (tear > 0) {
        // dark garden through the hole
        const hole = new Path2D(); const jag = (i) => (V.hash(i * 3.7) - 0.5) * 16;
        const pts = []; const N = 40; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; const rx = hw * 0.5 * tear, ry = hh * 0.5 * tear; pts.push([hx + hw / 2 + Math.cos(a) * (rx + jag(i)), hy + hh / 2 + Math.sin(a) * (ry + jag(i + 50))]); }
        pts.forEach((p, i) => (i ? hole.lineTo(...p) : hole.moveTo(...p))); hole.closePath();
        ctx.save(); ctx.clip(V.rectPath(hx + 3, hy + 3, hw - 6, hh - 6));
        V.block(ctx, hole, C.sky, { dx: 0 });
        ctx.save(); ctx.clip(hole); ctx.fillStyle = C.moon; ctx.beginPath(); ctx.arc(hx + hw * 0.78, hy + hh * 0.25, hw * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = '#e9e0c0'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(hx + V.hash(i) * hw, hy + V.hash(i + 9) * hh * 0.5, 1.8, 0, 7); ctx.fill(); } ctx.restore();
        ctx.restore();
        // curled paper flaps at the pane edges
        ctx.fillStyle = '#fbf3dc'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6;
        for (let i = 0; i < 7; i++) { const fx = hx + 12 + i * (hw - 24) / 6, fy = i % 2 ? hy + 6 : hy + hh - 8, dir = i % 2 ? 1 : -1; const f = new Path2D(); f.moveTo(fx - 9, fy); f.lineTo(fx + 2, fy + dir * 22 * tear); f.lineTo(fx + 10, fy); f.closePath(); ctx.fill(f); ctx.stroke(f); }
      }
      // ---- lattice (kumiko) on top: wood, key line ----
      ctx.save();
      for (let c = 0; c <= NC; c++) { const x = X0 + c * cw; const w = c % 3 === 0 ? 22 : 12; V.block(ctx, V.rectPath(x - w / 2, Y0, w, PH), C.wood, { dx: 3, dy: 1.5, grainA: 0.5 }); }
      for (let r = 0; r <= NR; r++) { const y = Y0 + r * rh; V.block(ctx, V.rectPath(X0, y - 6, PW, 12), C.wood, { dx: 3, dy: 1.5, grainA: 0.5 }); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      for (let c = 0; c <= NC; c++) { const x = X0 + c * cw, w = c % 3 === 0 ? 22 : 12; ctx.strokeRect(x - w / 2, Y0, w, PH); }
      for (let r = 0; r <= NR; r++) { ctx.strokeRect(X0, Y0 + r * rh - 6, PW, 12); }
      ctx.restore();
      // ---- the cat in the pane ----
      if (inPane && !V.hideCat) {
        const s = 172, cx = hx + hw / 2, by = hy + hh - 7 - (1 - m.drop) * 30;
        ctx.save();
        // key-block silhouette: black body with a slightly offset deep indigo block for "printed black"
        V.cat.sit(ctx, cx + 2, by + 1.5, s, m, { fill: '#2a2c45', noEyes: true });
        V.cat.sit(ctx, cx, by, s, m, { fill: C.ink, eye: '#e3d24a', pupil: '#1c1a1f', glint: false });
        // white fur key-lines (ukiyo-e style hair strokes)
        ctx.strokeStyle = 'rgba(239,227,198,.22)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 9; i++) { const yy = by - s * (0.12 + i * 0.045), xx = cx + (i % 2 ? -1 : 1) * s * (0.2 - i * 0.01); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + (i % 2 ? -8 : 8), yy + 6, xx + (i % 2 ? -12 : 12), yy + 14); ctx.stroke(); }
        ctx.restore();
      }
      // ---- tatami floor: stacked flat bands ----
      const fy = Y0 + PH + 20;
      V.block(ctx, V.rectPath(0, fy, V.PW, V.PH - fy), C.tatami, { dx: 2, grainA: 0.6 });
      ctx.strokeStyle = 'rgba(110,98,40,.45)'; ctx.lineWidth = 1.2; for (let y = fy + 8; y < V.PH; y += 9) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(V.PW, y); ctx.stroke(); }
      V.block(ctx, V.rectPath(0, fy, V.PW, 16), C.heri, { dx: 1 });
      V.block(ctx, V.rectPath(0, fy + 120, V.PW, 14), C.heri, { dx: 1 });
      // ---- title cartouche (top right, inside print) + seal ----
      const tx = 1700, ty = 90;
      V.block(ctx, V.rectPath(tx, ty, 74, 300), '#e9c97a', { dx: 2 }); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.strokeRect(tx, ty, 74, 300);
      V.vtext(ctx, '猫入障子図', tx + 37, ty + 22, 44, { font: V.FONT.jp, color: C.ink, weight: 700 });
      V.vtext(ctx, '格子坊画', tx + 110, ty + 40, 26, { font: V.FONT.jp, color: C.ink });
      ctx.fillStyle = C.vermil; ctx.fillRect(tx + 92, ty + 160, 38, 38); V.text(ctx, '格', tx + 111, ty + 191, 28, { font: V.FONT.jp, color: '#f3e3c4', align: 'center', weight: 700 });
      // ---- print border: thin double ink line + edge ageing ----
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(22, 18, V.PW - 44, V.PH - 36); ctx.lineWidth = 1.2; ctx.strokeRect(30, 26, V.PW - 60, V.PH - 52);
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.5; ctx.drawImage(V.paper('washi2', 960, 402, { base: [255, 248, 232], amt: 26, seed: 3 }), 0, 0, V.PW, V.PH); ctx.restore();
      V.vignette(ctx, 0.18);
    },
  };
})();
