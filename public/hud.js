/* hud.js — observation number (top-left) + observation record card (bottom-right), inside the picture area. */
(function () {
  V.hud = (ctx, u, meta, st = {}) => {
    if (meta.hud === false) return;
    const s = Object.assign({ font: V.FONT.mono, color: '#f4efe2', stroke: 'rgba(0,0,0,.55)', cardBg: 'rgba(246,241,228,.94)', cardInk: '#1d1a17', cardEdge: '#1d1a17', cardFont: V.FONT.sans }, meta.hudStyle || {}, st);
    const x0 = 56, y0 = 64;
    // --- number
    const pop = V.E.outBack(V.prog(u, 0.05, 0.35));
    if (pop > 0) {
      ctx.save(); ctx.translate(x0, y0 + 48); ctx.scale(pop, pop);
      V.text(ctx, '观察', 0, -54, 24, { font: s.font, color: s.color, weight: 500, stroke: s.stroke, strokeW: 5, track: 4 });
      V.text(ctx, '#' + String(meta.no).padStart(3, '0'), 0, 20, 76, { font: s.font, color: s.color, weight: 700, stroke: s.stroke, strokeW: 8 });
      ctx.restore();
    }
    // --- card
    const k = V.E.out3(V.prog(u, 0.6, 0.4));
    if (k <= 0 || !meta.card) return;
    const W = 520, H = 158, x = V.PW - W - 48 + (1 - k) * 600, y = V.PH - H - 44;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.fillStyle = s.cardBg; ctx.fillRect(x, y, W, H); ctx.restore();
    ctx.strokeStyle = s.cardEdge; ctx.lineWidth = 2; ctx.strokeRect(x + 8, y + 8, W - 16, H - 16);
    const c = meta.card, L = x + 28;
    V.text(ctx, '观察记录　' + String(meta.no).padStart(3, '0'), L, y + 44, 20, { font: V.FONT.mono, color: s.cardInk, alpha: 0.6, track: 2 });
    V.text(ctx, '格子类型　' + c.type, L, y + 80, 26, { font: s.cardFont, color: s.cardInk, weight: 500 });
    V.text(ctx, '入格方式　' + (c.how || '先看一眼　再坐'), L, y + 112, 22, { font: s.cardFont, color: s.cardInk, alpha: 0.8 });
    const rk = V.prog(u, meta.resultAt || 1.6, 0.25);
    if (rk > 0) {
      V.text(ctx, '结果　' + (c.result || '坐进去了'), L, y + 141, 22, { font: s.cardFont, color: '#b3261e', weight: 700, alpha: rk });
    }
  };
  // museum placard (top-right): what this world imitates
  V.placard = (ctx, a, b, k = 1, right = V.PW - 48) => {
    ctx.save(); ctx.font = `600 24px ${V.FONT.serif}`; const w1 = ctx.measureText(a).width; ctx.font = `400 16px ${V.FONT.serif}`; ctx.letterSpacing = '1px'; const w2 = ctx.measureText(b).width; ctx.restore();
    const w = Math.max(w1, w2) + 48, h = b ? 84 : 58, x = right - w, y = 40 - (1 - k) * 8;
    ctx.save(); ctx.globalAlpha = k; ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; ctx.fillStyle = 'rgba(250,248,243,.93)'; ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#1f1c19'; ctx.fillRect(x + 18, y + 16, 3, h - 32); ctx.restore();
    V.text(ctx, a, x + 32, y + 36, 24, { font: V.FONT.serif, weight: 600, color: '#1f1c19', alpha: k });
    if (b) V.text(ctx, b, x + 32, y + 64, 16, { font: V.FONT.serif, color: '#5f5a52', alpha: k, track: 1 });
  };
  V.caption = (ctx, s, k = 1) => {
    ctx.save(); ctx.font = `500 40px ${V.FONT.sans}`; ctx.letterSpacing = '2px'; const w = ctx.measureText(s).width + 80, h = 76, x = Math.min(V.PW / 2 - w / 2, 1330 - w), y = V.PH - 60 - h;
    ctx.globalAlpha = k; ctx.fillStyle = 'rgba(0,0,0,.72)'; V.rr(ctx, x, y + (1 - k) * 10, w, h, 12); ctx.fill(); ctx.restore();
    V.text(ctx, s, x + w / 2, V.PH - 60 - 24 + (1 - k) * 10, 40, { font: V.FONT.sans, weight: 500, color: '#fff', align: 'center', track: 2, alpha: k });
  };
})();
