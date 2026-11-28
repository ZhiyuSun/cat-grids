/* Falling-blocks puzzle on a 4-shade green handheld LCD. The next piece is a cat (2x2). It drops into the only gap,
 * two lines flash and clear — everything around it vanishes, the cat stays exactly where it sat. */
(function () {
  const G = ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'];
  const LW = 480, LH = 201, CELL = 10, FX = 190, FY = 10, FC = 10, FR = 18;
  const low = V.canvas(LW, LH), g = low.getContext('2d');
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
  function block(cx, cy, shade = 0) { const x = FX + cx * CELL, y = FY + cy * CELL; px(x, y, CELL, CELL, G[0]); px(x + 1, y + 1, CELL - 2, CELL - 2, G[1 + shade]); px(x + 1, y + 1, CELL - 3, 1, G[2 + shade > 3 ? 3 : 2 + shade]); px(x + 3, y + 3, CELL - 6, CELL - 6, G[0]); px(x + 4, y + 4, CELL - 8, CELL - 8, G[1 + shade]); }
  const CATSPR = ['.#......#.....', '.##....##.....', '.########.....', '##########....', '#3##..##3#....', '##########....', '.########.....', '..######......', '.########...#.', '##########..#.', '###########.#.', '############..', '###########...', '.#########....'];
  function cat(x0, y0) { CATSPR.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') px(x0 + i * 1.43, y0 + j * 1.43, 2, 2, G[0]); if (c === '3') px(x0 + i * 1.43, y0 + j * 1.43, 2, 2, G[3]); })); }
  // the stack: rows 12..17, with a 2x2 gap at cols 4–5 rows 16–17
  const STACK = []; for (let r = 13; r < FR; r++) for (let c = 0; c < FC; c++) { if (c === 4 || c === 5) continue; if (r < 16 && V.hash(c * 7 + r * 3) > (r === 15 ? 0.75 : 0.35)) continue; STACK.push([c, r, Math.floor(V.hash(c + r * 11) * 2)]); }
  function txt(s, x, y, c, size = 8) { TX.push([s, x, y, c, size]); }
  let TX = [];
  V.scenes.s_tetris = {
    cell: [FX * 4 + 4 * CELL * 4, (FY + 16 * CELL) * 4, CELL * 8, CELL * 8],
    hudStyle: { font: V.FONT.pixel, color: G[3], stroke: 'rgba(15,56,15,.95)', cardBg: 'rgba(155,188,15,.96)', cardInk: G[0], cardEdge: G[0] },
    draw(ctx, u) {
      TX = []; g.imageSmoothingEnabled = false;
      px(0, 0, LW, LH, G[3]);
      // brick walls either side of the well
      for (let y = 0; y < LH; y += 6) for (let x = 0; x < LW; x += 12) { const ox = (y / 6) % 2 ? 6 : 0; if (x + ox > FX - 14 && x + ox < FX + FC * CELL + 4) continue; px(x + ox, y, 11, 5, G[2]); px(x + ox, y + 5, 12, 1, G[1]); }
      px(FX - 2, FY - 2, FC * CELL + 4, FR * CELL + 4, G[0]); px(FX, FY, FC * CELL, FR * CELL, G[3]);
      // the drop: cat falls step by step (one cell per beat-eighth), lands at row 16
      const landed = u >= 2.0, row = landed ? 16 : Math.min(16, Math.floor(V.clamp((u - 0.2) / 1.8) * 17));
      const flash = u > 2.2 && u < 2.9 ? Math.floor(u * 10) % 2 : 0, cleared = u >= 2.9;
      for (const [c, r, s] of STACK) {
        if (cleared && r >= 16) continue;
        const rr = cleared && r < 16 ? r + V.E.outBounce(V.prog(u, 2.9, 0.35)) * 2 : r; // the rest falls; the cat doesn't move
        if (!cleared && r >= 16 && flash) { px(FX + c * CELL, FY + r * CELL, CELL, CELL, G[3]); continue; }
        block(c, rr, s);
      }
      // the cat piece (2x2)
      const cx = FX + 4 * CELL, cy = FY + row * CELL;
      if (!V.hideCat) { px(cx, cy, CELL * 2, CELL * 2, G[3]); cat(cx + 0, cy + 0); }
      if (landed && u < 2.2) { px(cx - 2, cy - 2, CELL * 2 + 4, 1, G[0]); }
      // side panel
      const sx = FX + FC * CELL + 14;
      px(sx, 12, 90, 60, G[3]); px(sx, 12, 90, 2, G[0]); px(sx, 70, 90, 2, G[0]);
      txt('SCORE', sx + 6, 16, G[0], 8); txt(String(4417 + (cleared ? 300 : 0)).padStart(6, ' '), sx + 6, 30, G[0], 8);
      txt('LEVEL', sx + 6, 44, G[0], 8); txt('  9', sx + 50, 44, G[0], 8);
      txt('LINES', sx + 6, 56, G[0], 8); txt(String(cleared ? 213 : 211), sx + 52, 56, G[0], 8);
      px(sx + 10, 84, 60, 50, G[0]); px(sx + 12, 86, 56, 46, G[3]); txt('NEXT', sx + 22, 88, G[0], 8); cat(sx + 30, 104);
      if (cleared) { const k = Math.floor(u * 4) % 2; txt('？', cx + 6, cy - 16, G[0], 8); if (k) txt('不消除', sx - 2, 150, G[0], 8); }
      // to screen
      ctx.fillStyle = '#8a9a5b'; ctx.fillRect(0, 0, V.PW, V.PH);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, LW * 4, LH * 4);
      ctx.textBaseline = 'top'; for (const [s, x, y, c, size] of TX) { ctx.font = `${size * 4}px ${V.FONT.pixel}`; ctx.fillStyle = c; ctx.fillText(s, x * 4, y * 4); }
      // LCD: pixel grid, slight ghosting, reflective sheen
      ctx.fillStyle = 'rgba(15,56,15,.08)'; for (let x = 0; x < V.PW; x += 4) ctx.fillRect(x, 0, 1, V.PH); for (let y = 0; y < V.PH; y += 4) ctx.fillRect(0, y, V.PW, 1);
      const sh = ctx.createLinearGradient(0, 0, V.PW, V.PH); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, V.PW, V.PH);
      V.vignette(ctx, 0.3);
    },
  };
})();
