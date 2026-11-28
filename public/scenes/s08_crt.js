/* 08 · CRT ASCII terminal — the cat walks on the keyboard (fffffff), then the characters pile into an ASCII cat that sits in the input box. */
(function () {
  const CW = 16, CH = 30, COLS = 110, ROWS = 24; // char cell on the "tube" (pre-curvature)
  const tube = V.canvas(COLS * CW + 80, ROWS * CH + 60), tg = tube.getContext('2d');
  const RAMP = ' .:-=+*#%@';
  // sample the cat silhouette into a char grid
  const mask = V.canvas(48, 26), mg = mask.getContext('2d');
  function catChars(m) { mg.clearRect(0, 0, 48, 26); mg.save(); mg.scale(1, 0.55); V.cat.sit(mg, 24, 46, 46, m, { fill: '#fff', noEyes: true }); mg.restore(); return mg.getImageData(0, 0, 48, 26).data; }
  V.scenes.s08_crt = {
    hudStyle: { font: V.FONT.mono, color: '#8dff9a', stroke: 'rgba(0,20,0,.8)', cardBg: 'rgba(4,22,8,.92)', cardInk: '#8dff9a', cardEdge: '#8dff9a', cardFont: V.FONT.mono },
    draw(ctx, u) {
      const G = '#7dff8f', GD = '#2e8a3a';
      tg.fillStyle = '#031006'; tg.fillRect(0, 0, tube.width, tube.height);
      tg.font = `600 ${CH - 6}px ${V.FONT.mono}`; tg.textBaseline = 'top';
      const put = (s, c, r, col = G) => { tg.fillStyle = col; tg.fillText(s, 40 + c * CW, 30 + r * CH); };
      put('cat@grid:~$ ls ./格子', 0, 0); put('box/  cell/  panel/  slot/  tile/  window/', 0, 1, GD);
      put('cat@grid:~$ sudo sit --anywhere', 0, 2);
      // keyboard walk: rows of f's / d's / g's streaming
      const nf = Math.floor(V.clamp(u / 1.6) * 7);
      const walk = ['fffffffffffffffffffffffffffffffffffffff', 'ddddddfffffffffffgggggggggggggggggggggghhhhhhh', 'fffffffffffffffffffffffff', 'jjjjjjjjjjjjjjjjjjjjkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk;;;;;;;', 'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff', 'vvvvvvvvvvvvvvvvvvvvvvbbbbbbbbbbbbbbbb', 'ffffffffffffffffffffffffffffffffffffff'];
      for (let i = 0; i < nf; i++) put(walk[i], 0, 3 + i, i % 2 ? GD : G);
      if (u > 1.2) put('bash: fffffffffff: 未找到命令', 0, 10, '#ff8a7a');
      // input box, the ASCII cat sits in it
      const bx = 40, by = 12, bw = 30, bh = 12;
      tg.strokeStyle = G; tg.lineWidth = 2; tg.strokeRect(40 + bx * CW, 30 + by * CH - 4, bw * CW, bh * CH);
      put('[ 输入 ]', bx + 1, by - 1, G);
      put('>', bx + 1, by + bh - 1, G);
      if (u > 1.6) {
        const m = V.cat.move(u - 1.6), d = catChars(m);
        for (let r = 0; r < bh - 1; r++) for (let c = 0; c < bw - 4; c++) {
          const sx = Math.floor((c / (bw - 4)) * 48), sy = Math.floor((r / (bh - 1)) * 26), a = d[(sy * 48 + sx) * 4 + 3] / 255;
          if (a > 0.1) { const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(a * (RAMP.length - 1)))]; put(ch === ' ' ? '.' : ch, bx + 2 + c, by + r, G); }
        }
        // eyes
        if (Math.floor(u * 2) % 5) { put('o', bx + 11, by + 2, '#e8ff6a'); put('o', bx + 15, by + 2, '#e8ff6a'); }
      }
      // cursor
      if (Math.floor(u * 2) % 2) { tg.fillStyle = G; tg.fillRect(40 + (bx + 3) * CW, 30 + (by + bh - 1) * CH, CW - 2, CH - 6); }
      put('cat@grid:~$ exit', 0, 21, GD); put('exit: 拒绝。　猫正在使用此终端', 0, 22, '#ff8a7a');
      // ---- to screen with phosphor glow + barrel distortion approximation ----
      ctx.fillStyle = '#0b0c0b'; ctx.fillRect(0, 0, V.PW, V.PH);
      const sx = 160, sy = 20, sw = 1600, sh = 760;
      ctx.save(); V.rr(ctx, sx, sy, sw, sh, 60); ctx.clip();
      // slices for barrel curvature
      const N = 60; for (let i = 0; i < N; i++) { const t0 = i / N, yy = sy + t0 * sh, bend = Math.pow((t0 - 0.5) * 2, 2) * 24; ctx.drawImage(tube, 0, t0 * tube.height, tube.width, tube.height / N + 1, sx + bend, yy, sw - bend * 2, sh / N + 1); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.globalAlpha = 0.6; ctx.drawImage(ctx.canvas, sx, sy, sw, sh, sx, sy, sw, sh); ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let y = sy; y < sy + sh; y += 3) ctx.fillRect(sx, y, sw, 1);
      ctx.fillStyle = `rgba(140,255,160,${0.025 + 0.02 * Math.sin(u * 50)})`; ctx.fillRect(sx, sy, sw, sh); const roll = sy + V.fract(u * 0.25) * sh; const rg = ctx.createLinearGradient(0, roll - 60, 0, roll); rg.addColorStop(0, 'rgba(150,255,170,0)'); rg.addColorStop(1, 'rgba(150,255,170,.05)'); ctx.fillStyle = rg; ctx.fillRect(sx, roll - 60, sw, 60);
      const vg = ctx.createRadialGradient(960, 400, 300, 960, 400, 950); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = vg; ctx.fillRect(sx, sy, sw, sh);
      ctx.restore();
      // bezel
      ctx.strokeStyle = '#2a2b28'; ctx.lineWidth = 24; V.rr(ctx, sx - 12, sy - 12, sw + 24, sh + 24, 70); ctx.stroke();
      // a black paw in the corner (on the keyboard)
      if (u < 1.8) { ctx.fillStyle = '#121014'; ctx.beginPath(); ctx.ellipse(400 + u * 600, 810, 70, 50, 0, 0, 7); ctx.fill(); }
    },
  };
})();
