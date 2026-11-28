/* Cold open: seven worlds, seven landings, one beat each — then the title on black. */
(function () {
  const CUTS = [['s03_mondrian', 2.2], ['s_warhol', 1.6], ['s02_glass', 1.6], ['s_roman', 1.6], ['s01_ukiyoe', 2.4], ['s_jigsaw', 2.4], ['s_tilt', 2.2]];
  const CL = 0.4, buf = V.canvas(V.PW, V.PH);
  V.scenes.s_intro = {
    noHud: true,
    draw(ctx, u) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V.PW, V.PH);
      // the hook: one line on black, before anything moves
      const PRE = 1.3;
      if (u < PRE) { const a = V.smooth(0.1, 0.4, u) * (1 - V.smooth(PRE - 0.25, PRE - 0.05, u)); V.text(ctx, '人类画了四千年格子', V.PW / 2, V.PH / 2 + 16, 46, { font: V.FONT.serif, weight: 600, color: '#e8e3d6', align: 'center', alpha: a, track: 8 }); return; }
      u -= PRE;
      const k = Math.floor(u / CL);
      if (k < CUTS.length && u >= 0) {
        const [id, sit] = CUTS[k], q = (u - k * CL) / CL, g = buf.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, V.PW, V.PH);
        const hid = V.hideCat; V.hideCat = false; V.scenes[id].draw(g, sit + 0.45 + q * 0.5, V.find(id), 0); V.hideCat = hid;
        const sc = 1.07 - 0.07 * V.E.out3(q); ctx.save(); ctx.translate(V.PW / 2, V.PH / 2); ctx.scale(sc, sc); ctx.drawImage(buf, -V.PW / 2, -V.PH / 2); ctx.restore();
        if (q < 0.08) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - q / 0.08)})`; ctx.fillRect(0, 0, V.PW, V.PH); }
        // a counter ticking with each landing
        V.text(ctx, '坐进去了 ×' + (k + 1), 56, 92, 44, { font: V.FONT.mono, weight: 700, color: '#fff', stroke: 'rgba(0,0,0,.7)', strokeW: 6 });
        return;
      }
      // title
      const t = u - CUTS.length * CL, a = V.smooth(0.05, 0.4, t);
      V.text(ctx, '猫坐进了所有格子', V.PW / 2, V.PH / 2 + 30, 108, { font: V.FONT.serif, weight: 900, color: '#f2eee4', align: 'center', alpha: a, track: 6 });
      V.text(ctx, '一项仍在进行的观察', V.PW / 2, V.PH / 2 + 110, 30, { font: V.FONT.serif, color: '#8a8780', align: 'center', alpha: V.smooth(0.4, 0.8, t), track: 4 });
      if (t > 0.9) V.cat.eyes(ctx, V.PW / 2, V.PH / 2 - 150, 520, { blink: t > 1.35 && t < 1.45 }, {});
    },
  };
})();
