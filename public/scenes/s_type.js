/* Song-dynasty movable type (毕昇活字). An iron forme packed with clay type sorts — each a mirrored, inked character.
 * One sort is missing; the black cat sits in the slot (a black cat is already inked). The printed sheet beside it shows the
 * text the right way round — with a cat-shaped character where the cat sat. */
(function () {
  const TEXT = '庆历中有布衣毕昇又为活板其法用胶泥刻字薄如钱唇每字为一印火烧令坚先设一铁板其上以松脂腊和纸灰之类冒之欲印则以一铁范置铁板上乃密布字印满铁范为一板持就火炀之药稍熔则以一平板按其面则字平如砥若止印三二本未为简易若印数十百千本则极为神速';
  const COLS = 10, ROWS = 7, S = 90, X0 = 175, Y0 = 80; // forme
  const CAT = { c: 6, r: 4 };
  const charAt = (c, r) => TEXT[(c * ROWS + r) % TEXT.length];
  const woodTex = () => V.gfx('typewood', V.PW, V.PH, (g) => { g.fillStyle = '#5a3a22'; g.fillRect(0, 0, V.PW, V.PH); g.globalCompositeOperation = 'multiply'; g.drawImage(V.woodgrain('tw', 960, 402, { period: 9 }), 0, 0, V.PW, V.PH); g.globalCompositeOperation = 'source-over'; const lg = g.createRadialGradient(500, 200, 100, 700, 400, 1300); lg.addColorStop(0, 'rgba(255,210,150,.25)'); lg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = lg; g.fillRect(0, 0, V.PW, V.PH); });
  // one clay sort, seen from above: bevelled block, inked mirrored character
  const sortCache = {};
  function sort(ch, seed) {
    if (sortCache[ch]) return sortCache[ch];
    const c = V.canvas(S, S), g = c.getContext('2d');
    const base = 168 + V.hash(seed) * 22;
    g.fillStyle = `rgb(${base},${base * 0.78 | 0},${base * 0.55 | 0})`; g.fillRect(0, 0, S, S);
    // bevels: lit top-left, shaded bottom-right
    g.fillStyle = 'rgba(255,235,200,.35)'; V.poly(g, [[0, 0], [S, 0], [S - 8, 8], [8, 8]]); g.fill(); V.poly(g, [[0, 0], [8, 8], [8, S - 8], [0, S]]); g.fill();
    g.fillStyle = 'rgba(40,20,5,.45)'; V.poly(g, [[S, 0], [S, S], [S - 8, S - 8], [S - 8, 8]]); g.fill(); V.poly(g, [[0, S], [S, S], [S - 8, S - 8], [8, S - 8]]); g.fill();
    // ink stain on the face
    g.fillStyle = 'rgba(20,14,10,.22)'; g.fillRect(8, 8, S - 16, S - 16);
    // the raised character, mirrored, glossy black ink
    g.save(); g.translate(S / 2, S / 2 + 4); g.scale(-1, 1); g.font = `900 ${S * 0.62}px "Noto Serif CJK SC"`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,240,210,.35)'; g.fillText(ch, -1.5, -1.5); g.fillStyle = '#16110e'; g.fillText(ch, 0, 0); g.restore();
    // clay texture
    const img = g.getImageData(0, 0, S, S), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (V.hash(i * 0.37 + seed) - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(img, 0, 0);
    return (sortCache[ch] = c);
  }
  const sheet = () => V.gfx('typesheet', 720, 600, (g) => {
    g.drawImage(V.paper('xuan', 360, 300, { base: [238, 230, 210], amt: 14, seed: 21, fibre: 1.2 }), 0, 0, 720, 600);
    // printed columns, right to left, read top to bottom — the forme mirrored
    const cs = 60, x0 = 720 - 60, y0 = 60;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const x = x0 - c * cs - 4, y = y0 + r * 68;
      if (c === CAT.c && r === CAT.r) continue;
      g.save(); g.globalAlpha = 0.82 + V.hash(c * 9 + r) * 0.18; g.font = `900 46px "Noto Serif CJK SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b1715'; g.fillText(charAt(c, r), x - cs / 2 + 8, y + 26); g.restore();
    }
    // the cat-shaped character, printed with uneven ink
    const cx = x0 - CAT.c * cs - 4 - cs / 2 + 8, cy = y0 + CAT.r * 68 + 50;
    V.cat.sit(g, cx, cy, 52, { wrap: 1, always: true }, { fill: '#1b1715', noEyes: true });
    // ink texture & bleed
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${V.hash(i) * 0.35})`; g.fillRect(V.hash(i * 3) * 720, V.hash(i * 7) * 600, 2, 2); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(160,40,30,.55)'; g.lineWidth = 1.2; for (let c = 0; c <= COLS; c++) { g.beginPath(); g.moveTo(x0 - c * cs + 4, 40); g.lineTo(x0 - c * cs + 4, 560); g.stroke(); } // red column rules
    g.strokeStyle = 'rgba(160,40,30,.7)'; g.lineWidth = 3; g.strokeRect(20, 30, 680, 540);
  });
  V.scenes.s_type = {
    cell: [X0 + CAT.c * S, Y0 + CAT.r * S, S, S],
    hudStyle: { font: V.FONT.serif, color: '#f3e6cc', stroke: 'rgba(30,18,10,.85)', cardBg: 'rgba(238,230,210,.97)', cardInk: '#1b1715', cardEdge: '#8a2a20', cardFont: V.FONT.serif },
    draw(ctx, u) {
      const m = V.cat.move(u - 1.8);
      ctx.drawImage(woodTex(), 0, 0);
      // iron forme: dark frame with rivets
      ctx.fillStyle = '#2b2a2c'; ctx.fillRect(X0 - 26, Y0 - 26, COLS * S + 52, ROWS * S + 52);
      ctx.fillStyle = '#4a494c'; ctx.fillRect(X0 - 26, Y0 - 26, COLS * S + 52, 6); ctx.fillRect(X0 - 26, Y0 - 26, 6, ROWS * S + 52);
      for (const [x, y] of [[X0 - 13, Y0 - 13], [X0 + COLS * S + 13, Y0 - 13], [X0 - 13, Y0 + ROWS * S + 13], [X0 + COLS * S + 13, Y0 + ROWS * S + 13]]) { ctx.fillStyle = '#6a686c'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#121112'; ctx.fillRect(X0, Y0, COLS * S, ROWS * S);
      // the sorts
      const lift = V.E.out3(V.prog(u, 0.6, 0.6)); // the displaced sort is lifted out and set aside
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
        if (c === CAT.c && r === CAT.r) continue;
        const j = (V.hash(c * 13 + r * 5) - 0.5) * 2.4;
        ctx.drawImage(sort(charAt(c, r), c * 7 + r), X0 + c * S + 1 + j, Y0 + r * S + 1 - j, S - 2, S - 2);
      }
      // the displaced sort, lying on the table, tilted
      { const ch = charAt(CAT.c, CAT.r), x = V.lerp(X0 + CAT.c * S, 1000, lift), y = V.lerp(Y0 + CAT.r * S, 740, lift); ctx.save(); ctx.translate(x + S / 2, y + S / 2); ctx.rotate(lift * 0.5); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 14 * lift; ctx.shadowOffsetY = 8 * lift; ctx.drawImage(sort(ch, 99), -S / 2, -S / 2, S, S); ctx.restore(); }
      // the slot: the cat, its fur as glossy as the ink
      if (u > 1.8) { const sx = X0 + CAT.c * S, sy = Y0 + CAT.r * S; ctx.save(); ctx.beginPath(); ctx.rect(sx - 30, sy - 120, S + 60, S + 120); ctx.clip(); const cy = sy + S - 4 - (1 - m.drop) * 40; ctx.shadowColor = 'rgba(255,215,160,.55)'; ctx.shadowBlur = 10; V.cat.sit(ctx, sx + S / 2, cy, S * 1.12, m, { fill: '#16110e', eye: '#d9c43c' }); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.22; V.cat.sit(ctx, sx + S / 2 - 3, cy - 2, S * 1.12, m, { fill: '#7a5a3a', noEyes: true, body: (p) => { ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(255,220,170,1)'; ctx.fillRect(sx - 40, sy - 120, 40, 240); ctx.restore(); }, head: () => {}, tail: () => {} }); ctx.restore(); }
      // ink brush and ink stone
      ctx.fillStyle = '#1c1a1c'; V.rr(ctx, 1120, 670, 220, 110, 16); ctx.fill(); ctx.fillStyle = '#0b0a0b'; ctx.beginPath(); ctx.ellipse(1190, 722, 50, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(1180, 714, 30, 10, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(1300, 640); ctx.rotate(-0.5); ctx.fillStyle = '#9a7a4a'; ctx.fillRect(-8, -140, 16, 150); ctx.fillStyle = '#1a1614'; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(0, 60, 14, 10); ctx.fill(); ctx.restore();
      // the printed sheet (pulled from the forme), slightly curled shadow
      const sk = V.E.out3(V.prog(u, 2.6, 0.7));
      ctx.save(); ctx.translate(V.lerp(1980, 1190, sk), 40); ctx.rotate(V.lerp(0.1, 0.035, sk)); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; ctx.drawImage(sheet(), 0, 0, 620, 517); ctx.restore();
      if (sk > 0.9) { ctx.strokeStyle = 'rgba(200,40,30,.9)'; ctx.lineWidth = 4; const ccx = 1190 + 620 * ((720 - 60 - CAT.c * 60 - 34) / 720), ccy = 40 + 517 * ((60 + CAT.r * 68 + 30) / 600); ctx.beginPath(); ctx.ellipse(ccx + 12, ccy + 18, 42, 42, 0, 0, 6.3 * V.prog(u, 3.4, 0.4)); ctx.stroke(); }
      // lamp light & dust
      V.motes(ctx, u, 700, 0, 1220, 700, 30, 9, '255,220,160', 2.2); ctx.fillStyle = `rgba(255,190,110,${0.03 + 0.02 * Math.sin(u * 9.3) * Math.sin(u * 3.1)})`; ctx.fillRect(0, 0, V.PW, V.PH);
      V.vignette(ctx, 0.45);
    },
  };
})();
