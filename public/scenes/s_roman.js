/* Rome · Pompeii floor mosaic. The famous doorway emblem "CAVE CANEM" (beware of the dog) — the cat sits in the emblem
 * and the tesserae rearrange the inscription to CAVE FELEM. Everything is built from individual stone tesserae. */
(function () {
  const src = V.canvas(V.PW, V.PH), sg = src.getContext('2d');
  const KEY = ['#######.', '#.....#.', '#.###.#.', '#.#.#.#.', '#.#...#.', '#.#####.', '#.......', '########'];
  const EM = { x: 640, y: 120, w: 640, h: 470 }; // emblem
  function drawSource(u) {
    const g = sg; g.fillStyle = '#e4d8c2'; g.fillRect(0, 0, V.PW, V.PH);
    // field pattern: scattered dark crosslets on cream
    g.fillStyle = '#2b2622'; for (let y = 40; y < V.PH; y += 84) for (let x = 40 + ((y / 84) % 2) * 42; x < V.PW; x += 84) { g.fillRect(x - 3, y - 10, 7, 21); g.fillRect(x - 10, y - 3, 21, 7); }
    // meander border band (tile 14 → band 8 tiles)
    const T = 14, bandY = [14, V.PH - 14 - 8 * T];
    for (const by of bandY) { g.fillStyle = '#efe6d4'; g.fillRect(0, by, V.PW, 8 * T); g.fillStyle = '#1e1a17'; for (let tx = 0; tx < V.PW / T; tx++) for (let r = 0; r < 8; r++) if (KEY[r][tx % 8] === '#') g.fillRect(tx * T, by + r * T, T, T); }
    // emblem: frame of ochre/red guilloche-ish bands
    const e = EM; g.fillStyle = '#7a2e1f'; g.fillRect(e.x - 34, e.y - 34, e.w + 68, e.h + 68); g.fillStyle = '#d7b46a'; g.fillRect(e.x - 22, e.y - 22, e.w + 44, e.h + 44);
    g.fillStyle = '#2b2622'; for (let i = 0; i < (e.w + 44) / 22; i++) { g.fillRect(e.x - 22 + i * 22 + 6, e.y - 18, 10, 10); g.fillRect(e.x - 22 + i * 22 + 6, e.y + e.h + 8, 10, 10); } for (let i = 0; i < (e.h + 44) / 22; i++) { g.fillRect(e.x - 18, e.y - 22 + i * 22 + 6, 10, 10); g.fillRect(e.x + e.w + 8, e.y - 22 + i * 22 + 6, 10, 10); }
    // emblem field: warm cream with a threshold shadow, a door-chain ring on the wall
    const fg = g.createLinearGradient(0, e.y, 0, e.y + e.h); fg.addColorStop(0, '#efe3cb'); fg.addColorStop(1, '#d9c7a6'); g.fillStyle = fg; g.fillRect(e.x, e.y, e.w, e.h);
    g.fillStyle = '#b69a72'; g.fillRect(e.x, e.y + e.h - 110, e.w, 110);
    // the dog — chained, pushed to the side, looking worried (small, tucked at left)
    const dogOut = V.E.io3(V.prog(u, 1.0, 0.8));
    g.save(); g.translate(e.x + V.lerp(250, 90, dogOut), e.y + e.h - 100); g.scale(V.lerp(1, 0.65, dogOut), V.lerp(1, 0.65, dogOut));
    const D = '#2f2925';
    g.fillStyle = D; g.beginPath(); g.ellipse(0, -70, 105, 34, -0.05, 0, 7); g.fill(); // body
    for (const [lx, a2] of [[-80, 0.25], [-55, -0.2], [60, -0.25], [85, 0.2]]) { g.save(); g.translate(lx, -50); g.rotate(a2); g.fillRect(-8, 0, 16, 62); g.restore(); }
    g.save(); g.translate(108, -112); g.rotate(-0.25); g.beginPath(); g.ellipse(0, 0, 34, 26, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(20, -8); g.lineTo(70, 4); g.lineTo(62, 18); g.lineTo(14, 18); g.fill(); g.beginPath(); g.moveTo(-14, -18); g.lineTo(-8, -58); g.lineTo(10, -20); g.fill(); g.restore();
    g.fillRect(70, -100, 30, 40);
    g.strokeStyle = '#a3321f'; g.lineWidth = 9; g.beginPath(); g.moveTo(84, -110); g.lineTo(96, -80); g.stroke(); // red collar
    g.strokeStyle = D; g.lineWidth = 10; g.beginPath(); g.moveTo(-98, -80); g.quadraticCurveTo(-150, -110, -140, -160); g.stroke();
    g.fillStyle = '#e4d8c2'; g.beginPath(); g.arc(118, -122, 4, 0, 7); g.fill();
    g.restore();
    // the chain (still attached to nothing)
    g.strokeStyle = '#3a332d'; g.lineWidth = 6; g.setLineDash([12, 6]); g.beginPath(); g.moveTo(e.x + 20, e.y + 40); g.quadraticCurveTo(e.x + 180, e.y + 200, e.x + V.lerp(330, 150, dogOut), e.y + 280); g.stroke(); g.setLineDash([]);
    // the cat in the centre of the emblem
    if (u > 1.6) { const m = V.cat.move(u - 1.6); V.cat.sit(g, e.x + e.w / 2 + 90, e.y + e.h - 112 - (1 - m.drop) * 60, 280, m, { fill: '#1c1816', eye: '#e3c13c', pupil: '#1c1816', glint: false }); }
    // inscription: CAVE CANEM → CAVE FELEM, letter by letter
    const word = u < 2.4 ? 'CAVE CANEM' : 'CAVE FELEM';
    g.fillStyle = '#1c1816'; g.font = `62px "Archivo Black","Anton",sans-serif`; g.textAlign = "center"; g.letterSpacing = "10px"; g.fillText(word, e.x + e.w / 2, e.y + e.h - 18);
  }
  function tessellate(ctx, u) {
    const d = sg.getImageData(0, 0, V.PW, V.PH).data;
    ctx.fillStyle = '#6f675b'; ctx.fillRect(0, 0, V.PW, V.PH); // mortar
    const lay = (x0, y0, x1, y1, T, seed) => {
      for (let y = y0; y < y1; y += T) for (let x = x0; x < x1; x += T) {
        const h = V.hash2(x * 0.37 + seed, y * 0.53), h2 = V.hash2(y * 0.71, x * 0.29 + seed);
        const cx = Math.min(V.PW - 1, Math.max(0, x + T / 2 | 0)), cy = Math.min(V.PH - 1, Math.max(0, y + T / 2 | 0)), i = (cy * V.PW + cx) * 4;
        if (h > 0.996 && (x < EM.x - 40 || x > EM.x + EM.w + 40 || y < EM.y - 40 || y > EM.y + EM.h + 40)) continue; // lost tesserae
        const j = (h - 0.5) * 22; // stone colour variation
        ctx.fillStyle = `rgb(${d[i] + j | 0},${d[i + 1] + j * 0.9 | 0},${d[i + 2] + j * 0.8 | 0})`;
        const gap = T > 10 ? 1.4 : 1.0, ox = (h2 - 0.5) * T * 0.14, oy = (h - 0.5) * T * 0.14, w = T - gap - (h2 - 0.3) * T * 0.16, hh = T - gap - (h - 0.3) * T * 0.16;
        ctx.save(); ctx.translate(x + T / 2 + ox, y + T / 2 + oy); ctx.rotate((h - 0.5) * 0.14);
        ctx.fillRect(-w / 2, -hh / 2, w, hh);
        ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(-w / 2, hh / 2 - 2, w, 2); ctx.fillRect(w / 2 - 2, -hh / 2, 2, hh);
        ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-w / 2, -hh / 2, w, 1.5);
        ctx.restore();
      }
    };
    lay(0, 0, V.PW, V.PH, 14, 1);
    // finer opus vermiculatum inside the emblem
    ctx.fillStyle = '#6f675b'; ctx.fillRect(EM.x - 34, EM.y - 34, EM.w + 68, EM.h + 68);
    lay(EM.x - 34, EM.y - 34, EM.x + EM.w + 34, EM.y + EM.h + 34, 7, 7);
  }
  V.scenes.s_roman = {
    hudStyle: { font: '"Cardo",' + V.FONT.serif, color: '#1c1816', stroke: 'rgba(228,216,194,.95)', cardBg: 'rgba(236,226,206,.97)', cardInk: '#1c1816', cardEdge: '#7a2e1f', cardFont: V.FONT.serif },
    draw(ctx, u) {
      drawSource(u); tessellate(ctx, u);
      // raking daylight from the atrium: a soft warm wash + polish sheen
      const lg = ctx.createLinearGradient(0, 0, V.PW, V.PH); lg.addColorStop(0, 'rgba(255,236,200,.16)'); lg.addColorStop(0.6, 'rgba(255,236,200,0)'); lg.addColorStop(1, 'rgba(40,25,10,.22)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, V.PW, V.PH);
      // leaves over the atrium opening: their shadows drift across the floor, dust in the light
      V.dapple(ctx, u, 0, 0, V.PW, V.PH, { n: 16, size: 170, alpha: 0.12, seed: 5, speed: 0.8 }); V.motes(ctx, u, 0, 0, V.PW, 520, 22, 3, '255,236,200', 2);
      V.vignette(ctx, 0.3);
    },
  };
})();
