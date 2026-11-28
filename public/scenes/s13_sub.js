/* 13 · the subtitle box. "研究人员决定　停止实验" — the cat sits in the subtitle box; the words get squeezed into two vertical columns. */
(function () {
  V.scenes.s13_sub = {
    noHud: true,
    draw(ctx, u, meta) {
      V.archive(ctx, u, { dim: 0.5, zoom: 1 + V.E.io2(V.prog(u, 0, 6)) * 0.22, focus: [1100, 330], lamp: [1100, 200] });
      V.hud(ctx, u, { ...meta, card: null }, { color: '#f4efe2' });
      const m = V.cat.move(u - 1.6), sq = V.E.io3(V.prog(u, 1.9, 0.5));
      const bw = V.lerp(760, 520, sq), bh = V.lerp(76, 260, sq), bx = 960 - bw / 2, by = V.PH - 60 - bh;
      ctx.fillStyle = 'rgba(0,0,0,.72)'; V.rr(ctx, bx, by, bw, bh, 12); ctx.fill();
      const A = '研究人员决定', B = '停止实验';
      if (sq < 0.02) V.text(ctx, A + '　' + B, 960, by + 52, 40, { font: V.FONT.sans, weight: 500, color: '#fff', align: 'center', track: 2 });
      else {
        // characters flow from the line into two vertical columns at the box edges
        const chars = [...A, ...B]; const lead = 38;
        chars.forEach((ch, i) => {
          const lineX = 960 - (chars.length * 42) / 2 + i * 42 + 21, lineY = by + 52;
          const left = i < A.length, col = left ? i : i - A.length, n = left ? A.length : B.length;
          const vx = left ? bx + 34 : bx + bw - 34, vy = by + 40 + col * lead + (left ? 0 : (A.length - B.length) * lead / 2);
          V.text(ctx, ch, V.lerp(lineX, vx, sq), V.lerp(lineY, vy, sq), V.lerp(40, 32, sq), { font: V.FONT.sans, weight: 500, color: '#fff', align: 'center' });
        });
      }
      if (u > 1.6) V.cat.sit(ctx, 960, by + bh - 10 - (1 - m.drop) * 60, bh * 0.92, m, { fill: '#121014' });
      // card stays in its corner, cat-less
      V.catCard(ctx, u, V.find('s13_sub'), m, { squeeze: 0, cat: false });
    },
  };
})();
