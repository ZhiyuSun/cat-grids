// injected into the page by tools/cover.mjs — builds B站 covers from the film's own scenes
(function () {
  const TL = window.__TL || [];
  V.sceneShot = (id, u) => { const m = V.find(id), c = V.canvas(V.PW, V.PH), g = c.getContext('2d'); const h = V.hideCat; V.hideCat = false; V.noDrop = true; V.depIn = null; V.T = m.t0 + u; g.save(); V.scenes[id].draw(g, u, m, m.t0 + u); g.restore(); V.hideCat = h; return c; };
  const crop = (g, src, sx, sy, sw, sh, dx, dy, dw, dh) => g.drawImage(src, Math.max(0, sx), Math.max(0, sy), sw, sh, dx, dy, dw, dh);
  const title = (g, x, y, size, o = {}) => {
    g.save(); g.textAlign = o.align || 'left'; g.font = `900 ${size}px ${V.FONT.serif}`; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = size * 0.25; g.shadowOffsetY = size * 0.06;
    g.strokeStyle = o.stroke || '#111'; g.lineWidth = size * 0.16; g.strokeText(o.text || '猫坐进了所有格子', x, y); g.shadowColor = 'transparent';
    g.fillStyle = o.fill || '#fff6e0'; g.fillText(o.text || '猫坐进了所有格子', x, y); g.restore(); };
  const tag = (g, x, y, s, size, bg, fg) => { g.save(); g.font = `800 ${size}px ${V.FONT.sans}`; const w = g.measureText(s).width + size * 1.1; g.fillStyle = bg; V.rr(g, x, y - size * 1.05, w, size * 1.55, size * 0.3); g.fill(); g.fillStyle = fg; g.fillText(s, x + size * 0.55, y + size * 0.12); g.restore(); return w; };
  V.cover = (kind, W, H) => {
    const c = V.canvas(W, H), g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
    if (kind === 'collage') {
      // eight worlds, one cat in each (two rows) — the title on a band below, clear of the feed's bottom overlay
      const L = [['s_egypt', 1.8, [1352, 604, 235]], ['s01_ukiyoe', 3.2, [1070, 413, 172]], ['s03_mondrian', 3.4, [990, 589, 288]], ['s02_glass', 2.8, null],
                 ['s_roman', 2.6, [1050, 478, 280]], ['s_warhol', 2.4, null], ['s04_manga', 2.5, null], ['s_ice', 3.6, null]];
      const gap = Math.round(W * 0.006), rows = 2, cols = 4, top = H * 0.66, cw = (W - gap * (cols + 1)) / cols, ch = (top - gap * (rows + 1)) / rows;
      L.forEach(([id, du, sp], i) => { const m = V.find(id), u = (m.sit || 1) + du, img = V.sceneShot(id, u); const s = sp || V.spotOf(m, 'spot');
        const hh = Math.min(V.PH, s[2] * 1.9), ww = Math.min(V.PW, hh * cw / ch), sx = V.clamp((s[0] - ww / 2) / Math.max(1, V.PW - ww)) * (V.PW - ww), sy = V.clamp((s[1] - s[2] * 0.5 - hh / 2) / Math.max(1, V.PH - hh)) * (V.PH - hh);
        const x = gap + (i % cols) * (cw + gap), y = gap + Math.floor(i / cols) * (ch + gap); crop(g, img, sx, sy, ww, hh, x, y, cw, ch); });
      const gr = g.createLinearGradient(0, top - 60, 0, H); gr.addColorStop(0, 'rgba(17,17,17,0)'); gr.addColorStop(0.2, '#111'); g.fillStyle = gr; g.fillRect(0, top - 60, W, H);
      title(g, W / 2, top + H * 0.15, Math.min(W * 0.088, H * 0.15), { align: 'center' });
      g.save(); g.font = `700 ${Math.min(W * 0.026, H * 0.045)}px ${V.FONT.sans}`; g.textAlign = 'center'; g.fillStyle = '#ffd54a'; g.fillText('人类画了四千年格子　猫一个都没放过', W / 2, top + H * 0.225); g.restore();
    }
    if (kind === 'captcha') {
      const img = V.sceneShot('s_captcha', 5.55); // nine tiles, nine cats
      g.fillStyle = '#dfe3ea'; g.fillRect(0, 0, W, H); g.save(); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(W * 0.03, H * 0.08, W * 0.4, H * 0.84); g.fillStyle = 'rgba(190,198,210,.6)'; for (let k = 0; k < 9; k++) g.fillRect(W * 0.06, H * 0.14 + k * H * 0.085, W * 0.3 * (0.5 + 0.5 * V.hash(k)), H * 0.03); g.restore();
      const mx = 674, my = 16, mw = 572, mh = 772, k = (H * 0.94) / mh, dx = W - mw * k - W * 0.04, dy = H * 0.03;
      g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 12; g.drawImage(img, mx, my, mw, mh, dx, dy, mw * k, mh * k); g.restore();
      const fs = Math.min(W * 0.075, (dx - W * 0.06) / 4.3);
      title(g, W * 0.045, H * 0.34, fs, { text: '猫坐进了', fill: '#fff6e0' }); title(g, W * 0.045, H * 0.34 + fs * 1.25, fs, { text: '所有格子', fill: '#ffd54a' });
      tag(g, W * 0.045, H * 0.34 + fs * 2.4, '验证失败：每一格都是猫', fs * 0.36, '#d93025', '#fff');
    }
    if (kind === 'mondrian') {
      const img = V.sceneShot('s03_mondrian', 3.4), k = H / V.PH, sx = 380, sw = W / k; g.drawImage(img, sx, 0, sw, V.PH, 0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.0)';
      title(g, W * 0.5, H * 0.18, W * 0.075, { align: 'center', fill: '#111', stroke: '#fff' });
      g.save(); g.font = `800 ${W * 0.024}px ${V.FONT.sans}`; const tw = g.measureText('人类画了四千年格子　猫一个都没放过').width; g.restore(); tag(g, W * 0.5 - (tw + W * 0.0264) / 2, H * 0.3, '人类画了四千年格子　猫一个都没放过', W * 0.024, '#111', '#fff');
    }
    return c;
  };
})();
