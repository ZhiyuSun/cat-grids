/* Pop art · silkscreen grid of cat-food cans (generic, Warhol-like). Panel 7: the can is gone, the cat sits in its place —
 * printed with the same off-register black screen, flat day-glo colour and halftone. */
(function () {
  const BG = ['#ff4fa3', '#24c4e8', '#ffe02b', '#ff7a1f', '#9be03a', '#8e5cf0', '#ff3b3b', '#1fd1a5'];
  const NAMES = ['TUNA', 'SALMON', 'CHICKEN', 'BEEF', 'TURKEY', 'SARDINE', 'SHRIMP', 'LIVER'];
  const LABEL = ['#e2231a', '#1a3fe2', '#e2231a', '#1b1b1b', '#e2231a', '#1a3fe2', '#e2231a', '#1b1b1b'];
  function can(g, x, y, w, h, i, layer) {
    // layer 'col' = colour block, 'key' = black screen
    if (layer === 'col') {
      g.fillStyle = '#f4f1e8'; g.fillRect(x, y, w, h); // white can body
      g.fillStyle = LABEL[i]; g.fillRect(x, y + h * 0.08, w, h * 0.42); // top label band
      g.fillStyle = '#d9c25a'; g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2, h * 0.07, 0, 0, 7); g.fill(); // lid
      g.fillStyle = '#e8c44a'; g.beginPath(); g.arc(x + w / 2, y + h * 0.7, w * 0.12, 0, 7); g.fill(); // medallion
    } else {
      g.strokeStyle = '#111'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(x + w / 2, y + 2, w / 2, h * 0.07, 0, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + h); g.ellipse(x + w / 2, y + h, w / 2, h * 0.06, 0, Math.PI, 0, true); g.lineTo(x + w, y + 2); g.stroke();
      g.beginPath(); g.moveTo(x, y + h * 0.5); g.lineTo(x + w, y + h * 0.5); g.stroke();
      g.fillStyle = '#111'; g.font = `italic 700 ${w * 0.19}px "Gelasio","Lora",serif`; g.textAlign = 'center'; g.fillText('Kitty', x + w / 2, y + h * 0.24);
      g.font = `700 ${w * (NAMES[i].length > 6 ? 0.15 : 0.19)}px "Bitter","Gelasio",serif`; g.fillStyle = '#f4f1e8'; g.fillText(NAMES[i], x + w / 2, y + h * 0.42);
      g.fillStyle = '#111'; g.font = `700 ${w * 0.08}px "Bitter",serif`; g.fillText('CONDENSED', x + w / 2, y + h * 0.58); g.fillText('CAT FOOD', x + w / 2, y + h * 0.9);
      g.beginPath(); g.arc(x + w / 2, y + h * 0.7, w * 0.12, 0, 7); g.stroke();
    }
  }
  function halftone(g, x, y, w, h, seed) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = 'rgba(0,0,0,.16)'; for (let yy = y; yy < y + h; yy += 9) for (let xx = x + ((yy / 9) % 2) * 4.5; xx < x + w; xx += 9) { const r = 1.2 + 2.2 * V.fbm(xx / 160 + seed, yy / 160, 2); g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); } g.restore(); }
  function inkDrag(g, x, y, w, h, seed) { const r = V.rng(seed); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.05})`; g.fillRect(x, y + r() * h, w, 6 + r() * 30); } g.restore(); }
  V.scenes.s_warhol = {
    hudStyle: { font: '"Archivo Black","Anton",sans-serif', color: '#111', stroke: 'rgba(255,255,255,.95)', cardBg: 'rgba(255,255,255,.97)', cardInk: '#111', cardEdge: '#111' },
    draw(ctx, u) {
      ctx.fillStyle = '#f2efe6'; ctx.fillRect(0, 0, V.PW, V.PH);
      const cols = 4, rows = 2, gw = 14, pw = (V.PW - gw * (cols + 1)) / cols, ph = (V.PH - gw * (rows + 1)) / rows;
      const m = V.cat.move(u - 1.6);
      for (let i = 0; i < 8; i++) {
        const x = gw + (i % cols) * (pw + gw), y = gw + Math.floor(i / cols) * (ph + gw);
        // each print slightly different registration
        const dx = (V.hash(i * 3.1) - 0.5) * 12, dy = (V.hash(i * 7.7) - 0.5) * 10;
        ctx.fillStyle = BG[i]; ctx.fillRect(x, y, pw, ph);
        halftone(ctx, x, y, pw, ph, i);
        const cw = pw * 0.34, ch = ph * 0.74, cx = x + pw / 2 - cw / 2, cy = y + ph * 0.14;
        if (i === 6 && u > 1.3) {
          // the can slides out of its panel...
          const out = V.E.in2(V.prog(u, 1.3, 0.4));
          if (out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; can(ctx, cx + out * pw, cy, cw, ch, i, 'col'); can(ctx, cx + out * pw + dx, cy + dy, cw, ch, i, 'key'); ctx.restore(); }
          // ...and the cat is printed in its place: flat colour block + offset black screen
          if (u > 1.6) {
            const s = ph * 0.78, bx = x + pw / 2, by = y + ph * 0.94 - (1 - m.drop) * 40;
            V.cat.sit(ctx, bx + dx * 1.4, by + dy, s, m, { fill: '#ffe02b', noEyes: true }); // colour plate off-register (a yellow ghost)
            V.cat.sit(ctx, bx, by, s, m, { fill: '#111', eye: '#9be03a', pupil: '#111', glint: false });
            // label band printed across the cat, like the can's
            ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(226,35,26,.0)'; ctx.restore();
          }
        } else {
          can(ctx, cx, cy, cw, ch, i, 'col');
          can(ctx, cx + dx, cy + dy, cw, ch, i, 'key');
        }
        inkDrag(ctx, x, y, pw, ph, i + 11);
      }
      // signature, bottom right of the sheet
      V.grain(ctx, u, 0.05, V.PW, V.PH);
    },
  };
})();
