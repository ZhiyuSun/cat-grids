/* Dutch Golden Age interior (Vermeer-like). Window light from the left, a wall map, a table with a jug — and a diagonal
 * black-and-white marble floor. The cat chooses a black tile and sits on it: black on black, only the eyes give it away. */
(function () {
  const VX = 1060, VY = 380, F = 900, EH = 1.55, WALLY = 545;
  const TS = 0.62; // tile size (world)
  const toScr = (X, Z) => [VX + X * F / Z, VY + EH * F / Z];
  const tileOf = (X, Z) => { const a = (X + Z) / Math.SQRT2, b = (X - Z) / Math.SQRT2; return (Math.floor(a / TS) + Math.floor(b / TS)) & 1; };
  const light = (X, Z) => 0.5 + 0.62 * Math.exp(-Math.pow((X + 2.6) / 2.4, 2)) * Math.exp(-Math.pow((Z - 6.5) / 4, 2));
  const floor = () => V.gfx('vfloor', V.PW, V.PH, (g) => {
    const img = g.createImageData(V.PW, V.PH), d = img.data;
    for (let y = WALLY; y < V.PH; y++) { const Z = EH * F / (y - VY); for (let x = 0; x < V.PW; x++) { const X = (x - VX) * Z / F; const t = tileOf(X, Z), L = light(X, Z);
      const veins = (V.fbm(X * 3, Z * 3, 3) - 0.5) * (t ? 18 : 30);
      let c = t ? [34, 31, 30] : [226, 219, 203]; const k = L * (t ? 1.6 : 1); const i = (y * V.PW + x) * 4;
      d[i] = Math.min(255, c[0] * k + veins); d[i + 1] = Math.min(255, c[1] * k + veins * 0.95); d[i + 2] = Math.min(255, c[2] * k * 0.95 + veins * 0.9); d[i + 3] = 255; } }
    g.putImageData(img, 0, 0);
    // grout lines soften
    g.globalAlpha = 0.25; g.filter = 'blur(0.6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  });
  const room = () => V.gfx('vroom', V.PW, V.PH, (g) => {
    // back wall: warm grey plaster lit from the left
    const wg = g.createLinearGradient(0, 0, V.PW, 0); wg.addColorStop(0, '#d8cfb6'); wg.addColorStop(0.45, '#bdb197'); wg.addColorStop(1, '#6e6553'); g.fillStyle = wg; g.fillRect(0, 0, V.PW, WALLY);
    const img = g.getImageData(0, 0, V.PW, WALLY), d = img.data; for (let y = 0; y < WALLY; y++) for (let x = 0; x < V.PW; x++) { const n = (V.fbm(x / 60, y / 60, 4) - 0.5) * 22; const i = (y * V.PW + x) * 4; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8; } g.putImageData(img, 0, 0);
    // left wall in perspective with the window
    g.fillStyle = '#a99c80'; V.poly(g, [[0, 0], [300, 0], [300, WALLY], [0, V.PH]]); g.fill();
    // window: leaded diamond panes, glowing
    const W = [[40, 60], [250, 110], [250, 430], [40, 560]];
    const glow = g.createLinearGradient(40, 0, 250, 0); glow.addColorStop(0, '#f4f0dc'); glow.addColorStop(1, '#cfd6c8'); g.fillStyle = glow; V.poly(g, W); g.fill();
    g.save(); V.poly(g, W); g.clip(); g.strokeStyle = 'rgba(60,55,45,.55)'; g.lineWidth = 1.6; for (let k = -20; k < 30; k++) { g.beginPath(); g.moveTo(40 + k * 24, 0); g.lineTo(40 + k * 24 + 400, 700); g.stroke(); g.beginPath(); g.moveTo(40 + k * 24, 700); g.lineTo(40 + k * 24 + 400, 0); g.stroke(); } g.restore();
    g.strokeStyle = '#4a3a28'; g.lineWidth = 12; V.poly(g, W); g.stroke(); g.beginPath(); g.moveTo(145, 85); g.lineTo(145, 495); g.stroke();
    // wall map with rods (a grid of latitude lines, of course)
    const mx = 760, my = 70, mw = 560, mh = 360;
    g.fillStyle = '#3a2a1a'; g.fillRect(mx - 14, my - 18, mw + 28, 16); g.fillRect(mx - 14, my + mh + 2, mw + 28, 16);
    g.fillStyle = '#cdb98e'; g.fillRect(mx, my, mw, mh);
    g.fillStyle = '#9c8459'; for (let i = 0; i < 7; i++) { g.beginPath(); const cx = mx + 60 + i * 75, cy = my + 120 + Math.sin(i * 1.7) * 70; for (let a = 0; a < 6.3; a += 0.3) { const rr = 40 + 30 * V.noise1(a * 2 + i * 5); g.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); } g.fill(); }
    g.strokeStyle = 'rgba(70,50,30,.45)'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(mx, my + i * mh / 8); g.lineTo(mx + mw, my + i * mh / 8); g.stroke(); g.beginPath(); g.moveTo(mx + i * mw / 8, my); g.lineTo(mx + i * mw / 8, my + mh); g.stroke(); }
    g.fillStyle = '#7d6440'; g.font = 'italic 22px "Cardo"'; g.fillText('NOVA DESCRIPTIO FELIUM', mx + 140, my + 32);
    // map lit gradient
    const ml = g.createLinearGradient(mx, 0, mx + mw, 0); ml.addColorStop(0, 'rgba(255,250,230,.15)'); ml.addColorStop(1, 'rgba(30,20,10,.35)'); g.fillStyle = ml; g.fillRect(mx, my, mw, mh);
    // skirting
    g.fillStyle = '#4b4032'; g.fillRect(300, WALLY - 14, V.PW, 14);
  });
  function table(g) {
    // table with a Turkish rug (red/blue), white jug and a basket — painterly
    g.fillStyle = '#7a2b22'; V.poly(g, [[330, 440], [760, 430], [820, 520], [300, 560]]); g.fill();
    for (let i = 0; i < 9; i++) { g.strokeStyle = ['#1f3a6b', '#d0a24a', '#2a1a14'][i % 3]; g.lineWidth = 6; g.beginPath(); g.moveTo(330 + i * 4, 450 + i * 12); g.lineTo(780 - i * 2, 444 + i * 9); g.stroke(); }
    g.fillStyle = 'rgba(10,8,6,.55)'; g.filter = 'blur(14px)'; V.poly(g, [[320, 700], [810, 640], [980, 700], [520, 800]]); g.fill(); g.filter = 'none';
    const rg = g.createLinearGradient(300, 0, 820, 0); rg.addColorStop(0, '#8a3328'); rg.addColorStop(1, '#3e1612'); g.fillStyle = rg; V.poly(g, [[300, 560], [820, 520], [810, 640], [320, 700]]); g.fill(); // rug hanging
    g.strokeStyle = 'rgba(20,10,8,.35)'; g.lineWidth = 10; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(360 + k * 80, 556 - k * 6); g.quadraticCurveTo(370 + k * 80, 620, 352 + k * 82, 690 - k * 8); g.stroke(); }
    g.strokeStyle = 'rgba(210,170,80,.5)'; g.lineWidth = 2; for (let x = 330; x < 810; x += 14) { g.beginPath(); g.moveTo(x, 650 - (x - 330) * 0.08); g.lineTo(x + 2, 690 - (x - 330) * 0.08); g.stroke(); }
    // bread basket
    g.fillStyle = '#9b6a32'; g.beginPath(); g.ellipse(700, 444, 60, 22, 0, 0, Math.PI); g.fill(); g.fillStyle = '#c99556'; g.beginPath(); g.ellipse(690, 434, 34, 16, 0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(722, 436, 26, 12, -0.2, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,245,215,.9)'; for (const [x, y] of [[684, 426], [700, 430], [716, 428], [728, 432]]) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  }
  // the maid pouring milk (after Vermeer): yellow bodice, blue-green sleeves, blue apron, white linen cap
  function maidBack(g) {
    const sh = (x0, x1, c0, c1) => { const gg = g.createLinearGradient(x0, 0, x1, 0); gg.addColorStop(0, c0); gg.addColorStop(1, c1); return gg; };
    // skirt & apron (mostly hidden by the table)
    g.fillStyle = sh(430, 650, '#a8452e', '#5a2016'); V.poly(g, [[452, 360], [628, 360], [664, 470], [420, 470]]); g.fill();
    g.fillStyle = sh(470, 620, '#4d6fb0', '#26396b'); V.poly(g, [[480, 362], [610, 362], [626, 470], [470, 470]]); g.fill();
    // bodice
    g.fillStyle = sh(470, 640, '#f0cf6a', '#8a6a22'); g.beginPath(); g.moveTo(482, 248); g.quadraticCurveTo(540, 232, 612, 250); g.lineTo(624, 300); g.lineTo(606, 372); g.lineTo(486, 372); g.lineTo(474, 300); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(60,40,10,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(546, 250); g.lineTo(548, 370); g.stroke();
    // neck & white collar
    g.fillStyle = '#e8c9a6'; g.fillRect(528, 214, 30, 30); g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(544, 248, 46, 14, 0, 0, Math.PI); g.fill();
    // head, tilted down toward the bowl
    g.save(); g.translate(546, 192); g.rotate(0.28);
    const hg = g.createRadialGradient(-12, -8, 4, 0, 0, 44); hg.addColorStop(0, '#f4d7b6'); hg.addColorStop(1, '#b98a64'); g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, 30, 38, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(90,50,30,.55)'; g.beginPath(); g.ellipse(10, -2, 8, 3, 0.3, 0, 7); g.fill(); // downcast eye
    g.fillStyle = '#b0603e'; g.beginPath(); g.ellipse(8, 22, 6, 3, 0.2, 0, 7); g.fill(); // lips
    // linen cap: covers the back of the head, folded edge
    const cg = g.createLinearGradient(-40, -40, 30, 20); cg.addColorStop(0, '#fbf8ef'); cg.addColorStop(1, '#bdb6a5'); g.fillStyle = cg;
    g.beginPath(); g.moveTo(-34, 18); g.quadraticCurveTo(-46, -40, 0, -46); g.quadraticCurveTo(30, -44, 30, -18); g.quadraticCurveTo(8, -26, -6, -8); g.quadraticCurveTo(-14, 12, -20, 30); g.closePath(); g.fill();
    g.restore();
    // far upper arm (blue-green sleeve)
    g.fillStyle = sh(470, 520, '#4f7a78', '#22403e'); V.poly(g, [[478, 256], [500, 262], [508, 340], [482, 344]]); g.fill();
    g.fillStyle = sh(600, 660, '#5a8684', '#2a4846'); V.poly(g, [[596, 256], [624, 262], [660, 330], [636, 344]]); g.fill();
  }
  function maidFront(g, u) {
    // forearms (rolled sleeves, bare skin) holding the jug, pouring into the bowl
    g.fillStyle = '#e2bf98'; V.poly(g, [[484, 340], [506, 336], [574, 382], [560, 398]]); g.fill(); V.poly(g, [[636, 340], [658, 330], [628, 388], [608, 384]]); g.fill();
    // bowl on the table
    g.fillStyle = '#7a4a26'; g.beginPath(); g.ellipse(540, 448, 52, 14, 0, 0, Math.PI); g.fill(); g.fillStyle = '#9c6534'; g.beginPath(); g.ellipse(540, 444, 52, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f1ece0'; g.beginPath(); g.ellipse(540, 444, 40, 8, 0, 0, 7); g.fill();
    // the jug, tilted
    g.save(); g.translate(596, 362); g.rotate(-1.75);
    const jg = g.createLinearGradient(-30, 0, 30, 0); jg.addColorStop(0, '#d8c08a'); jg.addColorStop(0.5, '#b08a4a'); jg.addColorStop(1, '#6a4a22'); g.fillStyle = jg;
    g.beginPath(); g.moveTo(-18, -44); g.quadraticCurveTo(-40, 0, -22, 38); g.lineTo(22, 38); g.quadraticCurveTo(40, 0, 18, -44); g.closePath(); g.fill();
    g.fillStyle = '#3a2410'; g.beginPath(); g.ellipse(0, -43, 17, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#6a4a22'; g.lineWidth = 6; g.beginPath(); g.arc(30, -6, 16, -1.3, 1.3); g.stroke();
    g.fillStyle = 'rgba(255,250,230,.9)'; for (const [x, y, r] of [[-20, -6, 3.5], [-17, 6, 2.5], [-22, 18, 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.restore();
    // the milk: a thin steady stream (the painting's famous one), quivering slightly
    g.strokeStyle = 'rgba(246,242,230,.95)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(552, 370); g.quadraticCurveTo(545 + Math.sin(u * 9) * 1.5, 405, 541, 440); g.stroke();
    // hands
    g.fillStyle = '#e8c49e'; g.beginPath(); g.ellipse(570, 392, 12, 9, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(616, 386, 12, 9, -0.4, 0, 7); g.fill();
  }
  function chair(g) { // lion-head chair, right foreground, dark
    g.fillStyle = '#2b1d14'; g.fillRect(1560, 380, 26, 420); g.fillRect(1720, 360, 26, 440); g.fillStyle = '#1f3557'; g.fillRect(1560, 430, 186, 150); g.fillStyle = '#2b1d14'; g.fillRect(1540, 620, 240, 30);
    g.fillStyle = '#8a6a3a'; g.beginPath(); g.arc(1573, 372, 18, 0, 7); g.fill(); g.beginPath(); g.arc(1733, 352, 18, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,200,.85)'; g.beginPath(); g.arc(1566, 366, 3, 0, 7); g.fill(); g.beginPath(); g.arc(1726, 346, 3, 0, 7); g.fill();
  }
  const CAT = [0.35, 4.1]; // world X, Z (snapped to a black tile below)
  function snapBlack(X, Z) { for (let r = 0; r < 20; r++) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, x = X + Math.cos(a) * r * 0.08, z = Z + Math.sin(a) * r * 0.08; const aa = (x + z) / Math.SQRT2, bb = (x - z) / Math.SQRT2; const ca = (Math.floor(aa / TS) + 0.5) * TS, cb = (Math.floor(bb / TS) + 0.5) * TS; const cx = (ca + cb) / Math.SQRT2, cz = (ca - cb) / Math.SQRT2; if (tileOf(cx, cz)) return [cx, cz]; } return [X, Z]; }
  const CT = snapBlack(...CAT);
  V.scenes.s_vermeer = {
    get spot() { const [sx, sy] = toScr(CT[0], CT[1]); return [sx, sy, 0.62 * F / CT[1]]; },
    hudStyle: { font: '"Cardo",' + V.FONT.serif, color: '#2a2218', stroke: 'rgba(216,207,182,.9)', cardBg: 'rgba(232,222,196,.96)', cardInk: '#2a2218', cardEdge: '#2a2218', cardFont: V.FONT.serif },
    draw(ctx, u) {
      ctx.drawImage(room(), 0, 0); ctx.drawImage(floor(), 0, 0, V.PW, V.PH, 0, 0, V.PW, V.PH);
      maidBack(ctx); table(ctx); maidFront(ctx, u); chair(ctx);
      // the cat: walks in from the right, looks, sits on the black tile
      const [sx, sy] = toScr(CT[0], CT[1]), hs = 0.62 * F / CT[1];
      if (u > 2.0) { const m = V.cat.move(u - 2.0);
        // soft contact shadow
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(sx, sy, hs * 0.36, hs * 0.07, 0, 0, 7); ctx.fill();
        V.cat.sit(ctx, sx, sy - (1 - m.drop) * 30, hs, m, { fill: '#1d1a19', eye: '#d9cf55' });
        // window light catching the fur on the left edge
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.18; V.cat.sit(ctx, sx - 3, sy - (1 - m.drop) * 30, hs, m, { fill: 'rgba(255,240,210,1)', noEyes: true, body: (p) => { ctx.save(); ctx.clip(p); const lg = ctx.createLinearGradient(sx - hs * 0.4, 0, sx, 0); lg.addColorStop(0, '#fff3d6'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(sx - hs, sy - hs * 1.2, hs * 2, hs * 1.3); ctx.restore(); }, head: () => {}, tail: () => {} }); ctx.restore();
      } else if (u > 0.4) { const p = V.clamp((u - 0.4) / 1.6), Z = V.lerp(3.9, CT[1], p), X = V.lerp(3.2, CT[0], p); const [wx, wy] = toScr(X, Z); V.cat.walk(ctx, wx, wy, 0.55 * F / Z, u * 1.6, { flip: true }, { fill: '#1d1a19', eye: '#d9cf55' }); }
      // light shaft from the window
      ctx.save(); ctx.globalCompositeOperation = 'screen'; const sh = ctx.createLinearGradient(150, 200, 900, 760); sh.addColorStop(0, 'rgba(255,244,214,.22)'); sh.addColorStop(1, 'rgba(255,244,214,0)'); ctx.fillStyle = sh; V.poly(ctx, [[250, 110], [250, 430], [1100, 803], [600, 803]]); ctx.fill(); ctx.restore();
      V.motes(ctx, u, 250, 120, 800, 620, 80, 5, '255,246,220', 2.2);
      // paint: brush texture, warm varnish, craquelure
      { const b = V.canvas(V.PW / 2, V.PH / 2), bg = b.getContext('2d'); bg.filter = 'blur(1.5px)'; bg.drawImage(ctx.canvas, 0, 0, V.PW, V.PH, 0, 0, V.PW / 2, V.PH / 2); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.45; ctx.drawImage(b, 0, 0, V.PW, V.PH); ctx.restore(); }
      const weave = V.gfx('vweave', 960, 402, (g) => { const img = g.createImageData(960, 402), d = img.data; for (let y = 0; y < 402; y++) for (let x = 0; x < 960; x++) { const n = 128 + ((x % 2) ? 14 : -14) * ((y % 2) ? 1 : -1) + (V.fbm(x / 8, y / 30, 2) - 0.5) * 60; const i = (y * 960 + x) * 4; d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255; } g.putImageData(img, 0, 0); });
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.35; ctx.drawImage(weave, 0, 0, V.PW, V.PH); ctx.restore();
      // right side falls into shadow (chiaroscuro)
      { const sg2 = ctx.createLinearGradient(700, 0, V.PW, 0); sg2.addColorStop(0, 'rgba(20,14,8,0)'); sg2.addColorStop(1, 'rgba(20,14,8,.5)'); ctx.fillStyle = sg2; ctx.fillRect(0, 0, V.PW, V.PH); }
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(232,206,150,.28)'; ctx.fillRect(0, 0, V.PW, V.PH); ctx.restore();
      const cr = V.gfx('craq', V.PW, V.PH, (g) => { const r = V.rng(77); g.strokeStyle = 'rgba(40,25,10,.07)'; g.lineWidth = 0.7; for (let k = 0; k < 1400; k++) { let x = r() * V.PW, y = r() * V.PH; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 3; s++) { x += (r() - 0.5) * 18; y += (r() - 0.5) * 18; g.lineTo(x, y); } g.stroke(); } });
      ctx.drawImage(cr, 0, 0);
      V.vignette(ctx, 0.55);
    },
  };
})();
