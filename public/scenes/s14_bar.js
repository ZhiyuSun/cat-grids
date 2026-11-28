/* 14 · the letterbox bar. The cat walks to the bottom edge of the picture, hops down into the black bar and lies there.
 * Black on black: only two yellow eyes in the bar and a tail hanging up into the picture. */
(function () {
  V.scenes.s14_bar = {
    noHud: true,
    draw(ctx, u, meta) {
      { const off = V.smooth(6.6, 6.9, u) * (Math.sin(u * 40) > 0.3 || u > 6.9 ? 1 : 0.4); V.archive(ctx, u, { dim: 0.55 + off * 0.35, zoom: 0.92, focus: [960, 400], rot: -0.015 }); }
      V.hud(ctx, u, { ...meta, card: null }, { color: '#f4efe2' });
      V.catCard(ctx, u, meta, {}, { squeeze: 0, cat: false });
      // walk to the bottom edge, look down (in picture)
      if (u < 2.6) { const p = V.clamp((u - 0.4) / 1.6); V.cat.walk(ctx, V.lerp(-150, 900, p), V.PH - 20, 160, u * 1.6, {}); }
      else if (u < 3.1) { const m = V.cat.move(u - 2.6); V.cat.side(ctx, 920, V.PH - 4 + V.E.in2(V.prog(u, 2.9, 0.2)) * 200, 170, { wrap: 0.2 }); }
    },
    // drawn on the full 1080 canvas, after the bars
    over(ctx, u) {
      if (u < 2.9) return;
      const barY = V.LB + V.PH, k = V.E.out3(V.prog(u, 2.95, 0.35));
      const y = barY + V.LB - 20 + (1 - k) * -60;
      ctx.save();
      // tail hangs up out of the bar, into the picture (black against the picture)
      V.cat.lie(ctx, 960, y, 210, { flip: true, tailDrop: 0, blink: u > 5.6 && u < 5.75 }, {
        fill: '#121014',
        tail: (pts, w) => { const sw = Math.sin(u * 2.2) * 18; const tp = [[pts[0][0], pts[0][1]], [pts[0][0] - 40, barY - 10], [pts[0][0] - 50 + sw * 0.5, barY - 80], [pts[0][0] - 30 + sw, barY - 150]]; ctx.fillStyle = '#121014'; V.brushStroke(ctx, V.bez(tp[0], tp[1], tp[2], tp[3], 24), w, { taper: [0.05, 0.35], min: 0.35 }); },
      });
      ctx.restore();
    },
  };
})();
