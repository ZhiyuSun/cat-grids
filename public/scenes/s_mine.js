/* Classic minesweeper window. The cursor clicks one square: not a number, not a mine — a cat sitting in it.
 * The neighbours all read "1" (one cat nearby); the smiley button turns into a cat face. */
(function () {
  const WX = 250, WY = 18, WW = 1420, WH = 770, CS = 58, NC = 22, NR = 10, GX = WX + 30, GY = WY + 150;
  const CAT = [13, 5];
  const GREY = '#c0c0c0', D = '#808080', L = '#ffffff';
  const NUMC = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000', '#808080'];
  // a pre-opened area (flood fill shape) with numbers
  const open = new Map();
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const d = Math.hypot((c - 6) / 6.5, (r - 4.5) / 3.6); if (d < 1) open.set(c + ',' + r, d < 0.7 ? 0 : 1 + Math.floor(V.hash(c * 3 + r * 7) * 3)); }
  const flags = new Set(['9,1', '10,6', '3,8', '16,2', '19,7']);
  const bevel = (g, x, y, w, h, t = 4, inset = false) => { g.fillStyle = inset ? D : L; g.fillRect(x, y, w, t); g.fillRect(x, y, t, h); g.fillStyle = inset ? L : D; g.fillRect(x, y + h - t, w, t); g.fillRect(x + w - t, y, t, h); };
  function led(g, x, y, s) { g.fillStyle = '#000'; g.fillRect(x, y, 120, 64); g.font = `700 56px "DejaVu Sans Mono",monospace`; g.textBaseline = 'top'; g.fillStyle = '#3a0000'; g.fillText('888', x + 8, y + 2); g.fillStyle = '#ff2a1a'; g.fillText(s, x + 8, y + 2); }
  V.scenes.s_mine = {
    cell: [GX + CAT[0] * CS, GY + CAT[1] * CS, CS, CS],
    hudStyle: { font: '"DejaVu Sans Mono",' + V.FONT.mono, color: '#ffffff', stroke: 'rgba(0,0,40,.85)', cardBg: 'rgba(192,192,192,.98)', cardInk: '#000', cardEdge: '#000080' },
    draw(ctx, u) {
      const clicked = u > 1.4, m = V.cat.move(u - 1.6);
      // desktop teal
      ctx.fillStyle = '#008080'; ctx.fillRect(0, 0, V.PW, V.PH);
      // window
      ctx.fillStyle = GREY; ctx.fillRect(WX, WY, WW, WH); bevel(ctx, WX, WY, WW, WH, 3);
      const tg = ctx.createLinearGradient(WX, 0, WX + WW, 0); tg.addColorStop(0, '#000080'); tg.addColorStop(1, '#1084d0'); ctx.fillStyle = tg; ctx.fillRect(WX + 4, WY + 4, WW - 8, 36);
      V.text(ctx, '💣　扫雷', WX + 14, WY + 31, 24, { font: V.FONT.sans, color: '#fff', weight: 700 });
      for (let i = 0; i < 3; i++) { ctx.fillStyle = GREY; ctx.fillRect(WX + WW - 40 - i * 36, WY + 8, 30, 26); bevel(ctx, WX + WW - 40 - i * 36, WY + 8, 30, 26, 2); } V.text(ctx, '×', WX + WW - 25, WY + 30, 22, { font: V.FONT.sans, align: 'center', weight: 700 });
      V.text(ctx, '游戏(G)　　帮助(H)', WX + 14, WY + 68, 22, { font: V.FONT.sans, color: '#000' });
      // counter panel
      ctx.fillStyle = GREY; bevel(ctx, WX + 20, WY + 80, WW - 40, 64 + 0, 3, true);
      led(ctx, WX + 34, WY + 80, '039'); led(ctx, WX + WW - 154, WY + 80, String(Math.min(999, 42 + Math.floor(u))).padStart(3, '0'));
      // smiley button
      const bx = WX + WW / 2 - 32, by = WY + 80; ctx.fillStyle = GREY; ctx.fillRect(bx, by, 64, 64); bevel(ctx, bx, by, 64, 64, 4, u > 1.3 && u < 1.5);
      if (u < 1.3) { ctx.fillStyle = '#ffff00'; ctx.beginPath(); ctx.arc(bx + 32, by + 32, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#000'; ctx.fillRect(bx + 23, by + 24, 5, 5); ctx.fillRect(bx + 36, by + 24, 5, 5); ctx.beginPath(); ctx.arc(bx + 32, by + 34, 10, 0.3, Math.PI - 0.3); ctx.stroke(); }
      else if (u < 1.9) { ctx.fillStyle = '#ffff00'; ctx.beginPath(); ctx.arc(bx + 32, by + 32, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = '#000'; ctx.fillRect(bx + 23, by + 22, 5, 7); ctx.fillRect(bx + 36, by + 22, 5, 7); ctx.beginPath(); ctx.arc(bx + 32, by + 40, 5, 0, 7); ctx.fill(); }
      else V.cat.loaf(ctx, bx + 32, by + 58, 52, { always: true }, { fill: '#111', eye: '#ffff00', glint: false });
      // something under the tiles: a lump travelling to the cat's square
      let lump = null; const g = V.gcat && V.gcat(V.T);
      if (g && g.b.id === 's_mine' && V.T >= g.b.t0) lump = [g.x, g.y - V.LB - g.h * 0.25];
      else if (u > 0.9 && u < 1.42) lump = [GX + CAT[0] * CS + CS / 2, GY + CAT[1] * CS + CS / 2];
      const lift = (x, y) => { if (!lump) return 0; const d = Math.hypot((x + CS / 2 - lump[0]) / CS, (y + CS / 2 - lump[1]) / (CS * 0.8)); return Math.max(0, 1 - d / 1.6) ** 1.5; };
      const late = [];
      const tile = (c, r, x, y, k, lf) => { ctx.save(); if (lf > 0.02) { ctx.fillStyle = `rgba(0,0,0,${0.4 * lf})`; ctx.fillRect(x + 4, y + 6, CS, CS); ctx.translate(x + CS / 2, y + CS / 2); ctx.rotate(Math.sin(c * 2.1 + r + u * 30) * 0.08 * lf); ctx.translate(-x - CS / 2, -y - CS / 2 - 20 * lf); }
        ctx.fillStyle = GREY; ctx.fillRect(x, y, CS, CS); bevel(ctx, x, y, CS, CS, 5); if (flags.has(k)) { ctx.fillStyle = '#000'; ctx.fillRect(x + 27, y + 14, 4, 30); ctx.fillRect(x + 18, y + 42, 22, 4); ctx.fillStyle = '#f00'; V.poly(ctx, [[x + 30, y + 12], [x + 14, y + 21], [x + 30, y + 30]]); ctx.fill(); } ctx.restore(); };
      // grid
      ctx.fillStyle = GREY; bevel(ctx, GX - 6, GY - 6, NC * CS + 12, NR * CS + 12, 6, true);
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
        const x = GX + c * CS, y = GY + r * CS, k = c + ',' + r, isCat = c === CAT[0] && r === CAT[1];
        const ring = clicked && Math.abs(c - CAT[0]) <= 1 && Math.abs(r - CAT[1]) <= 1;
        if (open.has(k) || ring) {
          ctx.fillStyle = '#bdbdbd'; ctx.fillRect(x, y, CS, CS); ctx.strokeStyle = D; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, CS, CS);
          const n = ring && !isCat ? 1 : open.get(k);
          if (!isCat && n) V.text(ctx, String(n), x + CS / 2, y + CS / 2 + 16, 44, { font: '"DejaVu Sans",sans-serif', weight: 800, color: NUMC[n], align: 'center' });
        } else { const lf = lift(x, y) * (1 + 0.15 * Math.sin(u * 40 + c)); if (lf > 0.02) late.push([lf, c, r, x, y, k]); else tile(c, r, x, y, k, 0); }
      }
      late.sort((a, b) => a[0] - b[0]).forEach(([lf, c, r, x, y, k]) => tile(c, r, x, y, k, lf));
      // the cat in its square
      if (u > 1.6) { const [c, r] = CAT, x = GX + c * CS, y = GY + r * CS; ctx.save(); ctx.beginPath(); ctx.rect(x, y - 40, CS, CS + 40); ctx.clip(); V.cat.sit(ctx, x + CS / 2, y + CS - 3 - (1 - m.drop) * 20, CS * 0.98, m, { fill: '#111', eye: '#ffff00', glint: false }); ctx.restore(); }
      // mouse cursor: travels to the cell, clicks
      const cp = V.E.io3(V.prog(u, 0.2, 1.1)), cx = V.lerp(1500, GX + CAT[0] * CS + 40, cp), cy = V.lerp(700, GY + CAT[1] * CS + 42, cp);
      if (u < 3.2) { ctx.save(); ctx.translate(cx, cy); if (u > 1.3 && u < 1.45) ctx.scale(0.9, 0.9); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; V.poly(ctx, [[0, 0], [0, 34], [9, 26], [15, 40], [21, 37], [15, 24], [26, 24]]); ctx.fill(); ctx.stroke(); ctx.restore(); }
      // CRT-ish softness
      ctx.fillStyle = 'rgba(0,0,0,.04)'; for (let y = 0; y < V.PH; y += 3) ctx.fillRect(0, y, V.PW, 1);
    },
  };
})();
