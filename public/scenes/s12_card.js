/* 12 · act three begins. The researchers pin all observations on a wall (a grid, of course).
 * The cat ignores the wall and walks into the HUD's own record card, pushing the text aside. */
(function () {
  const KEYS = [['s00_thermal', 9], ['s_egypt', 3.5], ['s_roman', 3.5], ['s_type', 4.2], ['s_medieval', 3.5], ['s02_glass', 4], ['s_suzhou', 3.5], ['s_vermeer', 3.5], ['s01_ukiyoe', 4], ['s03_mondrian', 4], ['s_warhol', 3.5], ['s04_manga', 3], ['s_jigsaw', 4], ['s_crossword', 3.5], ['s_ice', 4.2], ['s_tetris', 3.8], ['s05_pixel', 3.2], ['s_mine', 3.2], ['s08_crt', 3], ['s06_sheet', 3.5], ['s07_metro', 3.5], ['s09_manual', 3.5], ['s_zoom', 3.5], ['s_captcha', 5.3], ['s10_xray', 3.5], ['s_tilt', 3.8], ['s11_sat', 3.6]];
  let thumbs = null;
  V.thumbs = () => {
    if (thumbs) return thumbs;
    const mk = ([id, u]) => { const c = V.canvas(V.PW, V.PH), g = c.getContext('2d'); const hid = V.hideCat; V.hideCat = false; try { V.scenes[id].draw(g, u, V.find(id), 0); } catch (e) { console.error('thumb', id, e.message); g.fillStyle = '#333'; g.fillRect(0, 0, V.PW, V.PH); } V.hideCat = hid; const t = V.canvas(480, 201); const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(c, 0, 0, 480, 201); return t; };
    thumbs = KEYS.map(mk);
    if (V.scenes.s_film) thumbs.push(mk(['s_film', 4])); // frame 26 (built after the others, since it shows them)
    return thumbs;
  };
  // the archive wall: 4 x 3 thumbnails
  V.archiveSlot = (i) => { const NC = 10, W = 160, H = 67, gx = 16, gy = 44, x0 = V.PW - (NC * W + (NC - 1) * gx) - 60, y0 = 44; return [x0 + (i % NC) * (W + gx), y0 + Math.floor(i / NC) * (H + gy), W, H]; };
  V.archive = (ctx, u, o = {}) => {
    ctx.fillStyle = '#17181b'; ctx.fillRect(0, 0, V.PW, V.PH);
    ctx.save(); if (o.zoom) { const [fx, fy] = o.focus || [960, 400]; ctx.translate(fx, fy); ctx.scale(o.zoom, o.zoom); if (o.rot) ctx.rotate(o.rot); ctx.translate(-fx, -fy); }
    // cork-ish board texture
    ctx.save(); ctx.globalAlpha = 0.25; ctx.drawImage(V.paper('board', 480, 201, { base: [40, 40, 44], amt: 30, seed: 4 }), 0, 0, V.PW, V.PH); ctx.restore();
    const T = V.thumbs(), NC = 10, W = 160, H = 67, gx = 16, gy = 44, x0 = V.PW - (NC * W + (NC - 1) * gx) - 60, y0 = 44;
    T.forEach((t, i) => {
      const x = x0 + (i % NC) * (W + gx), y = y0 + Math.floor(i / NC) * (H + gy), k = o.pin == null ? 1 : V.E.outBack(V.prog(u, o.pin + i * 0.08, 0.3));
      if (k <= 0) return;
      ctx.save(); ctx.translate(x + W / 2, y + H / 2); ctx.scale(k, k); ctx.rotate((V.hash(i) - 0.5) * 0.03);
      ctx.fillStyle = '#f1ede3'; ctx.fillRect(-W / 2 - 8, -H / 2 - 8, W + 16, H + 44);
      ctx.drawImage(t, -W / 2, -H / 2, W, H);
      V.text(ctx, '#' + String(i + 1).padStart(3, '0'), -W / 2 + 4, H / 2 + 24, 14, { font: V.FONT.mono, color: '#333' });
      ctx.save(); ctx.translate(W / 2 - 42, H / 2 + 19); ctx.rotate(-0.08); ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 2; ctx.strokeRect(-38, -12, 76, 21); V.text(ctx, '坐进去了', 0, 4, 13, { font: V.FONT.sans, weight: 700, color: '#b3261e', align: 'center' }); ctx.restore();
      ctx.restore();
    });
    { const i = T.length, x = x0 + (i % NC) * (W + gx), y = y0 + Math.floor(i / NC) * (H + gy); ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(241,237,227,.5)'; ctx.lineWidth = 2; ctx.strokeRect(x - 8, y - 8, W + 16, H + 44); ctx.setLineDash([]); V.text(ctx, '#' + String(T.length + 1).padStart(3, '0') + '　待观察', x + W / 2, y + H / 2 + 6, 16, { font: V.FONT.mono, color: 'rgba(241,237,227,.6)', align: 'center' }); ctx.restore(); }
    ctx.restore();
    if (o.lamp) { const lg = ctx.createRadialGradient(o.lamp[0], o.lamp[1], 50, o.lamp[0], o.lamp[1], 900); lg.addColorStop(0, 'rgba(255,230,180,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH); }
    if (o.dim) { ctx.fillStyle = `rgba(10,10,12,${o.dim})`; ctx.fillRect(0, 0, V.PW, V.PH); }
  };
  // card with the cat inside (shared by 12/13/14)
  V.catCard = (ctx, u, meta, m, o = {}) => {
    const W = 520, H = 158, x = V.PW - W - 48, y = V.PH - H - 44;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 16; ctx.fillStyle = 'rgba(246,241,228,.97)'; ctx.fillRect(x, y, W, H); ctx.restore();
    ctx.strokeStyle = '#1d1a17'; ctx.lineWidth = 2; ctx.strokeRect(x + 8, y + 8, W - 16, H - 16);
    const sq = V.E.io3(V.clamp(o.squeeze == null ? 1 : o.squeeze)); // text squeezed to the left 45%
    ctx.save(); ctx.translate(x + 28, 0); ctx.scale(V.lerp(1, 0.5, sq), 1);
    const c = meta.card;
    V.text(ctx, '观察记录　' + String(meta.no).padStart(3, '0'), 0, y + 44, 20, { font: V.FONT.mono, color: '#1d1a17', alpha: 0.6 });
    V.text(ctx, '格子类型　' + c.type, 0, y + 80, 26, { font: V.FONT.sans, color: '#1d1a17', weight: 500 });
    V.text(ctx, '入格方式　' + c.how, 0, y + 112, 22, { font: V.FONT.sans, color: '#1d1a17', alpha: 0.8 });
    V.text(ctx, '结果　坐进去了', 0, y + 141, 22, { font: V.FONT.sans, color: '#b3261e', weight: 700 });
    ctx.restore();
    if (o.cat !== false) V.cat.sit(ctx, x + W - 130, y + H - 12 - (1 - m.drop) * 40, 138, m, { fill: '#121014' });
    return { x, y, W, H };
  };

  V.scenes.s12_card = {
    noHud: true,
    draw(ctx, u, meta) {
      V.archive(ctx, u, { pin: V.morphIn ? -9 : 0, dim: V.smooth(1.6, 2.6, u) * 0.35 });
      // the number HUD as usual
      V.hud(ctx, u, { ...meta, card: null }, { color: '#f4efe2' });
      // the cat walks in from the left along the bottom and steps into the card
      const m = V.cat.move(u - 3.2);
      if (u < 3.2) { const p = V.clamp((u - 1.4) / 1.8); if (p > 0) V.cat.walk(ctx, V.lerp(-200, 1550, p), V.PH - 50, 150, u * 1.6, {}); V.catCard(ctx, u, meta, m, { squeeze: 0, cat: false }); }
      else V.catCard(ctx, u, meta, m, { squeeze: V.prog(u, 3.4, 0.4) });
      // narration
      const k = V.smooth(0.4, 0.8, u) * (1 - V.smooth(2.4, 2.8, u));
      if (k > 0) V.text(ctx, '二十八次观察　二十八次坐进去了', 960, 760, 34, { font: V.FONT.sans, weight: 500, color: '#fff', align: 'center', alpha: k, shadow: { c: 'rgba(0,0,0,.9)', b: 10 } });
    },
  };
})();
