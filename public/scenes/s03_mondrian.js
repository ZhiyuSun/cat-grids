/* 03 · Mondrian / Bauhaus — an oil painting of black lines and primary blocks. The lines shuffle to give the cat the red square;
 * the cat pushes the blue disc off the canvas edge. Black cat = Mondrian's own black. */
(function () {
  const P = { white: '#f2efe6', red: '#c9271d', blue: '#1f3e8c', yellow: '#f2c418', black: '#141214', grey: '#d9d6cc' };
  function canvasTex() { return V.gfx('canvasTex', 960, 402, (g) => { const img = g.createImageData(960, 402), d = img.data; for (let y = 0; y < 402; y++) for (let x = 0; x < 960; x++) { const w = ((x % 3 === 0) ? -10 : 0) + ((y % 3 === 0) ? -10 : 0); const n = 240 + w + (V.hash2(x, y) - 0.5) * 18 + (V.noise2(x / 60, y / 60) - 0.5) * 20; const i = (y * 960 + x) * 4; d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255; } g.putImageData(img, 0, 0); }); }
  // brushy flat fill (horizontal strokes)
  function paint(ctx, x, y, w, h, c, seed) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const r = V.rng(seed); const vert = r() > 0.5; for (let i = 0; i < (w * h) / 900; i++) { ctx.globalAlpha = 0.025 + r() * 0.035; ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; const sx = x + r() * w, sy = y + r() * h, L = 40 + r() * 220, t = 2 + r() * 5; if (vert) ctx.fillRect(sx, sy - L / 2, t, L); else ctx.fillRect(sx - L / 2, sy, L, t); } ctx.restore(); }
  V.scenes.s03_mondrian = {
    hudStyle: { font: '"Futura","TeX Gyre Adventor",' + V.FONT.sans, color: '#141214', stroke: 'rgba(242,239,230,.9)', cardBg: 'rgba(242,239,230,.97)', cardInk: '#141214', cardEdge: '#141214' },
    draw(ctx, u) {
      const m = V.cat.move(u - 2.2);
      const k = V.E.io3(V.prog(u, 0.9, 0.8)); // lines make room
      // grid lines (x positions / y positions); the red square widens from 300 to 360 for the cat
      const xs = [210, 520, V.lerp(820, 790, k), V.lerp(1120, 1190, k), 1500, 1720];
      const ys = [120, V.lerp(330, 290, k), 600];
      ctx.fillStyle = P.white; ctx.fillRect(0, 0, V.PW, V.PH);
      paint(ctx, xs[0], 0, xs[2] - xs[0], ys[0], '#f4f1e8', 11); paint(ctx, xs[4], ys[0], V.PW - xs[4], ys[2] - ys[0], '#efebe0', 12); paint(ctx, 0, ys[0], xs[0], ys[2] - ys[0], '#f1eee5', 13);
      // blocks
      paint(ctx, xs[2], ys[1], xs[3] - xs[2], ys[2] - ys[1], P.red, 3);
      paint(ctx, 0, 0, xs[0], ys[0], P.yellow, 4);
      paint(ctx, xs[4], ys[2], xs[5] - xs[4], V.PH - ys[2], P.blue, 5);
      paint(ctx, xs[0], ys[2], xs[1] - xs[0], V.PH - ys[2], P.yellow, 6);
      paint(ctx, xs[5], 0, V.PW - xs[5], ys[0], P.grey, 7);
      paint(ctx, xs[3], 0, xs[4] - xs[3], ys[0], P.blue, 8);
      paint(ctx, xs[1], ys[0], xs[2] - xs[1], ys[1] - ys[0], P.grey, 9);
      // black lines
      const L = 22;
      // hand-painted black bars: lines stop where Mondrian stopped them, edges wobble slightly, paint has a sheen
      const bar = (x0, y0, x1, y1, w, seed) => { const vert = x0 === x1, n = 40, pts = [], pts2 = [];
        for (let i = 0; i <= n; i++) { const k = i / n, j1 = (V.noise1(k * 9 + seed) - 0.5) * 3, j2 = (V.noise1(k * 9 + seed + 50) - 0.5) * 3; if (vert) { const y = V.lerp(y0, y1, k); pts.push([x0 - w / 2 + j1, y]); pts2.push([x0 + w / 2 + j2, y]); } else { const x = V.lerp(x0, x1, k); pts.push([x, y0 - w / 2 + j1]); pts2.push([x, y0 + w / 2 + j2]); } }
        ctx.fillStyle = P.black; V.poly(ctx, [...pts, ...pts2.reverse()]); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.05)'; if (vert) ctx.fillRect(x0 - w / 2 + 3, y0, 3, y1 - y0); else ctx.fillRect(x0, y0 - w / 2 + 3, x1 - x0, 3); };
      bar(xs[0], 0, xs[0], V.PH, L, 1); bar(xs[1], ys[0], xs[1], V.PH, L, 2); bar(xs[2], 0, xs[2], V.PH, L, 3); bar(xs[3], 0, xs[3], V.PH, L, 4); bar(xs[4], 0, xs[4], V.PH, L, 5); bar(xs[5], 0, xs[5], ys[0], L, 6);
      bar(0, ys[0], V.PW, ys[0], L, 7); bar(xs[1], ys[1], xs[4], ys[1], L, 8); bar(0, ys[2], V.PW, ys[2], L, 9); bar(xs[3], 450, xs[4], 450, 14, 10);
      // the cat in the red square
      if (u > 2.2) { const cx = (xs[2] + xs[3]) / 2, by = ys[2] - L / 2 - (1 - m.drop) * 40; V.cat.sit(ctx, cx, by, (ys[2] - ys[1]) * 0.93, m, { fill: P.black, eye: P.yellow, pupil: P.black, glint: false }); }
      // the disc: sat on the line at ys[1] right of the square; pushed at u 3.2, rolls off right edge
      const push = V.prog(u, 3.4, 1.6), dx = V.E.in2(push) * 900, dy = push > 0.55 ? V.E.in2((push - 0.55) / 0.45) * 220 : 0;
      const R = 90, cx = 1330 + dx, cy = ys[1] - L / 2 - R + dy, rot = dx / R;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.fillStyle = P.blue; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
      ctx.fillStyle = P.yellow; ctx.beginPath(); ctx.arc(0, 0, R, -0.4, 0.9); ctx.lineTo(0, 0); ctx.fill();
      ctx.restore();
      if (push > 0 && push < 1) { ctx.strokeStyle = P.black; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - R - 30 - i * 30, cy - 40 + i * 40); ctx.lineTo(cx - R - 110 - i * 30, cy - 40 + i * 40); ctx.stroke(); } }
      // canvas weave + light varnish
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.6; ctx.drawImage(canvasTex(), 0, 0, V.PW, V.PH); ctx.restore();
      V.vignette(ctx, 0.12);
    },
  };
})();
