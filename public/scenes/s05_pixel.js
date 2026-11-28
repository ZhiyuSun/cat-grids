/* 05 · 16-bit pixel RPG — the cat sits on the one path tile the hero needs ("猫　不肯让开"), then is found sitting in the inventory. */
(function () {
  const LW = 480, LH = 201, T = 16; // low-res canvas, tile 16
  const low = V.canvas(LW, LH), g = low.getContext('2d');
  const K = { grass: '#5fb04a', grass2: '#4e9a3c', path: '#d8b878', path2: '#c4a061', water: '#3f7fd6', water2: '#6aa4ee', tree: '#2c6b2f', trunk: '#6b4626', roof: '#c4453a', wall: '#efe2c0', ink: '#141018', ui: '#1d2b6b', uiE: '#f4f4f4' };
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
  function tile(tx, ty, kind) { const x = tx * T, y = ty * T;
    if (kind === 'g') { px(x, y, T, T, K.grass); if ((tx * 7 + ty * 3) % 5 === 0) { px(x + 4, y + 6, 1, 2, K.grass2); px(x + 5, y + 5, 1, 2, K.grass2); px(x + 11, y + 10, 1, 2, K.grass2); } }
    if (kind === 'p') { px(x, y, T, T, K.path); if ((tx + ty) % 3 === 0) { px(x + 3, y + 4, 2, 1, K.path2); px(x + 10, y + 11, 2, 1, K.path2); } }
    if (kind === 'w') { px(x, y, T, T, K.water); px(x + 2 + ((tx * 5) % 7), y + 5, 4, 1, K.water2); }
    if (kind === 't') { px(x, y, T, T, K.grass); px(x + 7, y + 10, 2, 6, K.trunk); g.fillStyle = K.tree; g.beginPath(); g.arc(x + 8, y + 7, 7, 0, 7); g.fill(); px(x + 4, y + 3, 3, 2, '#4a9a46'); }
  }
  // 12x12 sprites as strings
  const CATS = ['..#......#...', '..##....##...', '..########...', '.##########..', '.#y##..#y##..', '.##########..', '..########...', '...######....', '..########...', '.##########..', '.##########..', '.###########.', '.##########.#', '..#########.#', '..##########.'];
  const HERO = ['....rrrr....', '...rrrrrr...', '...ssssss...', '...s#ss#s...', '...ssssss...', '....bbbb....', '..sbbbbbbs..', '..sbbbbbbs..', '...bbbbbb...', '...bb..bb...', '...kk..kk...', '..kkk..kkk..'];
  const COL = { '#': '#141018', y: '#e6e040', r: '#c4453a', s: '#f2c49a', b: '#2f5fc4', k: '#4a2e1a' };
  function sprite(rows, x, y, sc = 1) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') px(x + i * sc, y + j * sc, sc, sc, COL[c]); })); }
  function win(x, y, w, h) { px(x, y, w, h, K.uiE); px(x + 1, y + 1, w - 2, h - 2, K.ink); px(x + 2, y + 2, w - 4, h - 4, K.ui); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2f45a8'); gr.addColorStop(1, '#141c4a'); g.fillStyle = gr; g.fillRect(x + 2, y + 2, w - 4, h - 4); }
  let TXT = [];
  function txt(s, x, y, c = '#fff', size = 8) { TXT.push([s, x, y, c, size]); }

  V.scenes.s05_pixel = {
    hudStyle: { font: V.FONT.mono, color: '#ffffff', stroke: 'rgba(20,16,24,.9)', cardBg: 'rgba(29,43,107,.95)', cardInk: '#ffffff', cardEdge: '#ffffff' },
    draw(ctx, u) {
      g.imageSmoothingEnabled = false; TXT = [];
      // map 30 x 13 tiles
      for (let ty = 0; ty < 13; ty++) for (let tx = 0; tx < 30; tx++) {
        let k = 'g'; if (ty === 7 || (tx === 13 && ty > 7)) k = 'p'; if (ty >= 10 && tx < 9) k = 'w'; if ((tx === 2 || tx === 5 || tx === 24 || tx === 27) && ty < 5) k = 't'; if (ty === 2 && tx > 18 && tx < 22) k = 't';
        tile(tx, ty, k);
      }
      // a house
      px(15 * T, 2 * T, 4 * T, 3 * T, K.wall); g.fillStyle = K.roof; g.beginPath(); g.moveTo(14.5 * T, 2.2 * T); g.lineTo(17 * T, 0.4 * T); g.lineTo(19.5 * T, 2.2 * T); g.fill(); px(16.5 * T, 3.6 * T, 10, 22, K.trunk); px(15.4 * T, 3 * T, 10, 8, '#7fb6e6'); px(18.1 * T, 3 * T, 10, 8, '#7fb6e6');
      // cat on the path tile, hero blocked to its left
      const bump = Math.max(0, Math.sin(u * 8)) * (u > 0.6 && u < 2 ? 1 : 0);
      sprite(HERO, 10 * T + 2 - bump * 2, 7 * T - 6);
      if (u < 3.4 && !V.hideCat) sprite(CATS, 12 * T + 2, 7 * T - 2);
      // "!" over hero
      if (u > 0.4) { txt('!', 10 * T + 7, 7 * T - 18, '#ffe040', 10); }
      // dialog box
      if (u > 0.8) { win(40, 140, 400, 52); txt('猫　不肯让开', 54, 150, '#fff', 12); txt('▶ 推开　　　等它走　　　绕路', 54, 170, '#c8d0ff', 8); if (Math.floor(u * 3) % 2) txt('▼', 422, 178, '#fff', 8); }
      // inventory window
      if (u > 3.0) {
        const k = V.clamp((u - 3.0) / 0.2);
        win(280, 18, 186, 116 * k + 4);
        if (k >= 1) {
          txt('道具', 292, 26, '#ffe040', 10);
          const items = [['剑', '#c8d0d8'], ['药', '#e05050'], ['钥', '#e0c040'], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']];
          for (let i = 0; i < 8; i++) { const ix = 292 + (i % 4) * 42, iy = 44 + Math.floor(i / 4) * 42; px(ix, iy, 36, 36, '#0e1440'); px(ix + 1, iy + 1, 34, 34, '#22307a'); if (items[i][0]) { px(ix + 12, iy + 8, 12, 16, items[i][1]); txt(items[i][0], ix + 13, iy + 25, '#fff', 8); } }
          // cat sitting in slot 4 (i=3)
          sprite(CATS, 292 + 3 * 42 + 5, 44 + 3, 2);
          px(292 + 3 * 42 - 1, 43, 38, 1, '#ffe040'); px(292 + 3 * 42 - 1, 80, 38, 1, '#ffe040'); px(292 + 3 * 42 - 1, 43, 1, 38, '#ffe040'); px(292 + 3 * 42 + 36, 43, 1, 38, '#ffe040');
          txt('猫 ×1　（无法丢弃）', 292, 134 - 10, '#fff', 8);
        }
      }
      ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, LW * 4, LH * 4);
      ctx.textBaseline = 'top'; for (const [s2, x, y, c, size] of TXT) { const fs = Math.round(size * 4 / 16) * 16 || 16; ctx.font = `${fs}px ${V.FONT.pixel}`; ctx.fillStyle = '#000'; ctx.fillText(s2, x * 4 + 4, y * 4 + 4); ctx.fillStyle = c; ctx.fillText(s2, x * 4, y * 4); }
      // CRT-ish softness: faint scanlines
      ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < V.PH; y += 4) ctx.fillRect(0, y, V.PW, 1);
    },
  };
})();
