/* 06 · spreadsheet — the cat sits in B7. Column B and row 7 auto-fit to the cat; every formula touching it becomes #REF!; Undo doesn't work. */
(function () {
  const F = '"Inter","Noto Sans CJK SC",sans-serif';
  const GRID = '#d6d9de', HEAD = '#f3f4f6', SEL = '#1a7f45', INK = '#202124';
  const data = { 2: ['日期', '鱼干', '猫粮', '罐头', '合计'], 3: ['周一', 2, 3, 1, '=SUM'], 4: ['周二', 1, 4, 2, '=SUM'], 5: ['周三', 3, 2, 1, '=SUM'], 6: ['周四', 2, 3, 2, '=SUM'], 7: ['周五', 'CAT', 2, 1, '=SUM'], 8: ['周六', 4, 1, 3, '=SUM'], 9: ['周日', 2, 2, 2, '=SUM'], 10: ['合计', '=SUMC', '=SUMC', '=SUMC', '=SUMC'] };
  V.scenes.s06_sheet = {
    hudStyle: { font: V.FONT.mono, color: '#1a7f45', stroke: 'rgba(255,255,255,.95)', cardBg: 'rgba(255,255,255,.98)', cardInk: INK, cardEdge: SEL },
    draw(ctx, u) {
      const m = V.cat.move(u - 0.8), fit = V.E.outBack(V.prog(u, 1.4, 0.45));
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, V.PW, V.PH);
      // --- title bar + ribbon
      ctx.fillStyle = SEL; ctx.fillRect(0, 0, V.PW, 46); V.text(ctx, '猫的周账.xlsx　—　已保存', 960, 31, 22, { font: F, color: '#fff', align: 'center' });
      ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 46, V.PW, 96); ctx.fillStyle = GRID; ctx.fillRect(0, 141, V.PW, 1);
      ['文件', '开始', '插入', '页面布局', '公式', '数据', '审阅', '视图'].forEach((t, i) => V.text(ctx, t, 150 + i * 96, 76, 20, { font: F, color: i === 1 ? SEL : '#444', weight: i === 1 ? 700 : 400 }));
      ctx.fillStyle = SEL; ctx.fillRect(238, 86, 46, 3);
      // ribbon buttons
      // ribbon controls: clipboard, font, size, B I U, colour, alignment, merge, number format, sum
      const box = (x, w, label, o = {}) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#c8ccd1'; ctx.lineWidth = 1.5; V.rr(ctx, x, 98, w, 32, 4); ctx.fill(); ctx.stroke(); V.text(ctx, label, x + 10, 121, 17, { font: F, color: '#333', ...o }); if (o.drop) V.text(ctx, '▾', x + w - 18, 120, 14, { font: F, color: '#777' }); };
      const btn = (x, label, o = {}) => { V.text(ctx, label, x, 122, o.size || 20, { font: o.font || F, color: o.color || '#333', weight: o.w || 400, italic: o.it, align: 'center' }); if (o.ul) { ctx.fillStyle = o.ul; ctx.fillRect(x - 10, 126, 20, 3); } };
      V.text(ctx, '📋', 150, 124, 22, { font: '"Noto Color Emoji"' }); V.text(ctx, '粘贴', 182, 121, 16, { font: F, color: '#333' });
      box(240, 150, '等线', { drop: true }); box(398, 64, '11', { drop: true });
      btn(492, 'B', { w: 800 }); btn(526, 'I', { it: true, font: '"Gelasio",serif' }); btn(560, 'U', { ul: '#333' }); btn(604, 'A', { ul: '#e02b20', w: 600 }); btn(640, '◩', { size: 18 });
      ctx.fillStyle = '#d6d9de'; ctx.fillRect(668, 100, 1, 28);
      for (let k = 0; k < 3; k++) { const x = 690 + k * 34; ctx.fillStyle = '#555'; for (let l = 0; l < 4; l++) ctx.fillRect(x + (k === 1 ? (l % 2) * 3 : k === 2 ? 6 - (l % 2) * 6 : 0), 104 + l * 6, l % 2 ? 14 : 20, 2); }
      box(800, 120, '合并居中', { drop: true }); box(930, 110, '常规', { drop: true }); btn(1066, '%'); btn(1098, ',', { w: 700 }); btn(1140, '.00'); btn(1196, 'Σ', { w: 700 }); V.text(ctx, '条件格式　　套用表格格式　　单元格样式', 1240, 121, 16, { font: F, color: '#555' });
      // undo button greyed with tooltip
      ctx.fillStyle = '#e8eaed'; V.rr(ctx, 40, 98, 80, 32, 4); ctx.fill(); V.text(ctx, '↶ 撤销', 80, 121, 18, { font: F, color: '#aaa', align: 'center' });
      // --- formula bar
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 142, V.PW, 44); ctx.fillStyle = GRID; ctx.fillRect(0, 185, V.PW, 1); ctx.fillRect(120, 148, 1, 32);
      V.text(ctx, 'B7', 60, 172, 22, { font: F, color: INK, align: 'center', weight: 600 });
      V.text(ctx, 'ƒx', 150, 172, 22, { font: F, color: '#888', italic: true });
      V.text(ctx, u > 1.4 ? '=猫()' : '2', 196, 172, 22, { font: F, color: INK });
      // --- grid geometry: col widths (B grows), row heights (7 grows)
      const cols = [64, 150, V.lerp(130, 330, fit), 130, 130, 140, 130, 130, 130, 130, 130, 130];
      const rows = []; for (let r = 1; r <= 14; r++) rows.push(r === 7 ? V.lerp(36, 300, fit) : 36);
      const gx0 = 0, gy0 = 186, hh = 30;
      ctx.fillStyle = HEAD; ctx.fillRect(0, gy0, V.PW, hh);
      let x = gx0; const cx = [x]; for (const w of cols) { x += w; cx.push(x); }
      let y = gy0 + hh; const ry = [y]; for (const h of rows) { y += h; ry.push(y); }
      // row header column
      ctx.fillStyle = HEAD; ctx.fillRect(0, gy0, cols[0], V.PH);
      // col letters
      'ABCDEFGHIJK'.split('').forEach((L, i) => { const a = cx[i + 1], b = cx[i + 2]; if (i === 1) { ctx.fillStyle = '#d3e8dc'; ctx.fillRect(a, gy0, b - a, hh); } V.text(ctx, L, (a + b) / 2, gy0 + 22, 18, { font: F, color: i === 1 ? SEL : '#555', align: 'center', weight: i === 1 ? 700 : 400 }); });
      rows.forEach((h, j) => { if (j + 1 === 7) { ctx.fillStyle = '#d3e8dc'; ctx.fillRect(0, ry[j], cols[0], h); } V.text(ctx, String(j + 1), cols[0] / 2, ry[j] + Math.min(h, 36) / 2 + 7 + (j + 1 === 7 ? h / 2 - 18 : 0), 18, { font: F, color: j + 1 === 7 ? SEL : '#555', align: 'center' }); });
      // grid lines
      ctx.fillStyle = GRID; for (const a of cx) ctx.fillRect(a, gy0, 1, V.PH); for (const b of ry) ctx.fillRect(0, b, V.PW, 1);
      // cells
      const ref = u > 1.6;
      for (let r = 2; r <= 10; r++) { const row = data[r]; if (!row) continue; row.forEach((v, c) => {
        const a = cx[c + 1], b = cx[c + 2], top = ry[r - 1], bot = ry[r], mid = top + Math.min(36, bot - top) / 2 + 7 + (r === 7 ? (bot - top) / 2 - 18 : 0);
        let s = v, col = INK, w = 400, al = 'right';
        if (typeof v === 'string' && v.startsWith('=')) { s = ref && (r === 7 || v === '=SUMC') ? '#REF!' : String((data[r][1] | 0) + data[r][2] + data[r][3]); if (v === '=SUMC' && !ref) s = '16'; col = s === '#REF!' ? '#c5221f' : INK; w = s === '#REF!' ? 700 : 400; }
        if (r === 2 || c === 0) { al = 'left'; w = 600; }
        if (v === 'CAT') return;
        V.text(ctx, String(s), al === 'left' ? a + 12 : b - 12, mid, 20, { font: F, color: col, align: al, weight: w });
        if (s === '#REF!') { ctx.fillStyle = '#c5221f'; V.poly(ctx, [[a + 2, top + 2], [a + 12, top + 2], [a + 2, top + 12]]); ctx.fill(); }
      }); }
      // header row style
      ctx.fillStyle = 'rgba(26,127,69,.08)'; ctx.fillRect(cx[1], ry[1], cx[6] - cx[1], 36);
      // the cat in B7
      const a = cx[2], b = cx[3], top = ry[6], bot = ry[7];
      if (u > 0.8) V.cat.sit(ctx, (a + b) / 2, bot - 6 - (1 - m.drop) * 60, (bot - top) * 0.96, m, { fill: '#121014' });
      // selection rectangle
      ctx.strokeStyle = SEL; ctx.lineWidth = 3; ctx.strokeRect(a, top, b - a, bot - top); ctx.fillStyle = SEL; ctx.fillRect(b - 5, bot - 5, 10, 10);
      // toast: undo doesn't work
      if (u > 2.6) { const k = V.E.out3(V.prog(u, 2.6, 0.3)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#323232'; V.rr(ctx, 1200, 220 - (1 - k) * 20, 560, 64, 8); ctx.fill(); V.text(ctx, '⚠　无法撤销：单元格已被占用', 1230, 262 - (1 - k) * 20, 24, { font: F, color: '#fff' }); ctx.restore(); }
      // sheet tabs + status bar
      ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, V.PH - 36, V.PW, 36); ctx.fillStyle = GRID; ctx.fillRect(0, V.PH - 36, V.PW, 1);
      ctx.fillStyle = '#fff'; ctx.fillRect(60, V.PH - 36, 130, 30); V.text(ctx, '工作表1', 125, V.PH - 14, 18, { font: F, color: SEL, align: 'center', weight: 700 }); ctx.fillStyle = SEL; ctx.fillRect(60, V.PH - 8, 130, 3);
      V.text(ctx, '就绪　　计数：1 只猫', 240, V.PH - 13, 18, { font: F, color: '#555' });
    },
  };
})();
