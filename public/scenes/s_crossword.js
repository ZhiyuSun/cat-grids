/* Newspaper crossword. A pencilled-in puzzle; the cat sits in one white square of "7 横" and turns it into a black square.
 * The clue list updates; a red pen circles it. Newsprint, pencil graphite, coffee ring. */
(function () {
  const C = 92, COLS = 11, ROWS = 8, X0 = 330, Y0 = 34;
  // a proper grid: 180° symmetric, numbered by the usual rule (a white cell starting an across or down run of 2+)
  const G = ['...#...#...', '.#...#...#.', '....#...#..', '##...#....#', '#....#...##', '..#...#....', '.#...#...#.', '...#...#...'];
  const W = (c, r) => r >= 0 && r < ROWS && c >= 0 && c < COLS && G[r][c] === '.';
  const BLACK = new Set(), NUM = {}; let nn = 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { if (!W(c, r)) { BLACK.add(c + ',' + r); continue; } if ((!W(c - 1, r) && W(c + 1, r)) || (!W(c, r - 1) && W(c, r + 1))) NUM[c + ',' + r] = ++nn; }
  const CAT = [3, 4]; // col,row — the third square of 18 横 (坐进去了), where 去 was pencilled
  // pencilled answers (only the solved ones): 1横 毛线球 · 3横 快递盒 · 28横 猫砂盆 · 1纵 毛毛虫 · 3纵 快递 · 18横 坐进_了
  const FILL = { '0,0': '毛', '1,0': '线', '2,0': '球', '4,0': '快', '5,0': '递', '6,0': '盒', '0,1': '毛', '0,2': '虫', '4,1': '递', '1,4': '坐', '2,4': '进', '4,4': '了', '8,7': '猫', '9,7': '砂', '10,7': '盆' };
  const newsprint = () => V.gfx('newsprint', V.PW, V.PH, (g) => { g.drawImage(V.paper('np', 960, 402, { base: [226, 221, 205], amt: 16, seed: 41, fibre: 0.6 }), 0, 0, V.PW, V.PH);
    // faint show-through of the other side's columns
    g.save(); g.scale(-1, 1); g.globalAlpha = 0.05; g.fillStyle = '#000'; for (let c = 0; c < 6; c++) for (let l = 0; l < 40; l++) g.fillRect(-(60 + c * 310 + 280), 20 + l * 19, 260 * (0.6 + 0.4 * V.hash(c * 40 + l)), 8); g.restore();
    // coffee ring
    g.strokeStyle = 'rgba(120,80,40,.22)'; g.lineWidth = 9; g.beginPath(); g.arc(1500, 640, 120, 0.3, 5.9); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(120,80,40,.15)'; g.beginPath(); g.arc(1504, 636, 112, 0, 6.28); g.stroke(); });
  const pencil = (ctx, s, x, y, size, seed) => { ctx.save(); ctx.translate(x, y); ctx.rotate((V.hash(seed) - 0.5) * 0.12); V.text(ctx, s, 0, 0, size, { font: '"Noto Serif CJK SC",serif', weight: 500, color: 'rgba(60,60,64,.82)', align: 'center', baseline: 'middle' }); ctx.restore(); };
  V.scenes.s_crossword = {
    hudStyle: { font: V.FONT.serif, color: '#1a1a1a', stroke: 'rgba(226,221,205,.95)', cardBg: 'rgba(240,236,224,.97)', cardInk: '#1a1a1a', cardEdge: '#1a1a1a', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.6);
      ctx.drawImage(newsprint(), 0, 0);
      // grid (continues off the bottom of the page crop)
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = X0 + c * C, y = Y0 + r * C, k = c + ',' + r;
        if (BLACK.has(k)) { ctx.fillStyle = '#1b1a19'; ctx.fillRect(x, y, C, C); // printed black: slightly uneven ink
          ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x + 4, y + 4, C - 8, 6); continue; }
        if (NUM[k]) V.text(ctx, String(NUM[k]), x + 5, y + 18, 16, { font: '"Inter",sans-serif', color: '#1a1a1a', weight: 600 });
        if (FILL[k]) pencil(ctx, FILL[k], x + C / 2, y + C / 2 + 6, 52, c * 13 + r);
      }
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(X0, Y0 + r * C); ctx.lineTo(X0 + COLS * C, Y0 + r * C); ctx.stroke(); } for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(X0 + c * C, Y0); ctx.lineTo(X0 + c * C, Y0 + ROWS * C); ctx.stroke(); }
      ctx.lineWidth = 4; ctx.strokeRect(X0, Y0, COLS * C, ROWS * C);
      // the cat in 7 横's third square: it becomes a black square
      const [cc, cr] = CAT, cx = X0 + cc * C, cy = Y0 + cr * C;
      if (u > 1.6) { ctx.save(); ctx.beginPath(); ctx.rect(cx + 1, cy + 1, C - 2, C - 2); ctx.clip(); V.cat.sit(ctx, cx + C / 2, cy + C - 4 - (1 - m.drop) * 20, C * 0.96, m, { fill: '#1b1a19' }); ctx.restore(); }
      else if (u > 0.4) { const p = V.clamp((u - 0.4) / 1.2); V.cat.walk(ctx, V.lerp(1380, cx + C / 2, p), cy + C - 4, C * 0.9, u * 1.6, { flip: true }, { fill: '#1b1a19' }); }
      // the pencil "去" was there before: smudged eraser marks
      if (u > 2.4) { ctx.fillStyle = 'rgba(120,120,125,.18)'; ctx.beginPath(); ctx.ellipse(cx + C / 2 + 30, cy + C / 2 - 30, 40, 16, -0.5, 0, 7); ctx.fill(); }
      // clues column
      const lx = 1385; V.text(ctx, '横向', lx, 70, 30, { font: V.FONT.serif, weight: 900, color: '#1a1a1a' });
      const clues = ['1　猫的玩具之一（3）', '3　网购送来的盒子（3）', '18　猫对任何格子做的事（4）', '28　猫的厕所（3）'];
      clues.forEach((s2, i) => V.text(ctx, s2, lx, 116 + i * 40, 24, { font: V.FONT.serif, color: '#1a1a1a' }));
      V.text(ctx, '纵向', lx, 300, 30, { font: V.FONT.serif, weight: 900, color: '#1a1a1a' });
      ['1　猫会盯着看的虫子（3）', '3　网购的送货方式（2）'].forEach((s2, i) => V.text(ctx, s2, lx, 346 + i * 40, 24, { font: V.FONT.serif, color: '#1a1a1a' }));
      // red pen: circle clue 7 and the cat square, with a note
      if (u > 2.6) { const k = V.prog(u, 2.6, 0.5); ctx.strokeStyle = '#c4231c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(lx + 175, 190, 210, 26, -0.03, 0, 6.3 * k); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + C / 2, cy + C / 2, C * 0.7, C * 0.66, 0.1, 0, 6.3 * k); ctx.stroke();
        if (k > 0.8) V.text(ctx, '这格现在是黑的？', lx + 40, 520, 30, { font: '"Comic Relief","Noto Sans CJK SC"', color: '#c4231c', weight: 700 }); }
      // page header strip
      ctx.fillStyle = '#1a1a1a'; ctx.fillRect(lx, 560, 480, 3); V.text(ctx, '周末填字　第 4417 期　难度 ★★★', lx, 594, 22, { font: V.FONT.serif, color: '#1a1a1a' });
      V.dapple(ctx, u, 0, 0, V.PW, V.PH, { n: 9, size: 260, alpha: 0.06, seed: 8, speed: 0.5 });
      V.grain(ctx, u, 0.06, V.PW, V.PH);
    },
  };
})();
