/* 00 · thermal camera — an empty room at night, a tape square on the floor; a warm shape walks in, circles, sits. */
(function () {
  const SW = 512, SH = 214; // sensor grid
  const IRON = ['#000008', '#120554', '#4D0894', '#991294', '#DB3352', '#FA7812', '#FFBF21', '#FFFADB'].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const LUT = []; for (let i = 0; i < 256; i++) { const x = i / 255 * (IRON.length - 1), k = Math.min(IRON.length - 2, Math.floor(x)), f = x - k; LUT.push(IRON[k].map((c, j) => c + (IRON[k + 1][j] - c) * f)); }
  const TMIN = 14, TMAX = 38; const g = (T) => `rgb(${Math.round(V.clamp((T - TMIN) / (TMAX - TMIN)) * 255)},0,0)`;
  const temp = V.canvas(SW * 3, SH * 3), tc = temp.getContext('2d');
  const sensor = V.canvas(SW, SH), sc = sensor.getContext('2d');
  const small = V.canvas(SW, SH), smc = small.getContext('2d');
  const K = 3 * SW / V.PW; // picture px -> temp canvas px
  // square on the floor (picture coords): perspective quad
  const SQ = [[760, 520], [1160, 520], [1225, 705], [695, 705]];

  function catPath(u) {
    // walk in from right (u 0.5..3.5), circle the square (3.5..6), look + sit at 6.0
    if (u < 6) {
      const p = V.clamp((u - 0.5) / 5.5);
      // path: enter right, go around behind square, come to front
      const pts = [[2100, 640], [1500, 600], [1250, 500], [960, 480], [700, 520], [640, 640], [820, 760], [960, 700]];
      const f = p * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
      const x = V.lerp(pts[i][0], pts[i + 1][0], k), y = V.lerp(pts[i][1], pts[i + 1][1], k);
      const dir = pts[i + 1][0] < pts[i][0] ? -1 : 1;
      return { mode: 'walk', x, y, dir, ph: u * 1.6 };
    }
    return { mode: 'sit', x: 960, y: 655, m: V.cat.move(u - 6) };
  }
  function drawCat(c, u, T) {
    const p = catPath(u);
    c.save(); c.scale(K, K);
    const st = { fill: g(T), noEyes: true, tail: (pts, w) => { c.fillStyle = g(T - 4.5); V.brushStroke(c, pts, w * 0.9, { taper: [0.05, 0.4], min: 0.35 }); }, detail: (lines) => { c.strokeStyle = g(T - 2.5); c.lineWidth = 5; lines.forEach((l) => { c.beginPath(); l.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }); } };
    // perspective scale by y
    const sc = V.lerp(0.75, 1.15, V.clamp((p.y - 450) / 330));
    if (p.mode === 'walk') V.cat.walk(c, p.x, p.y, 230 * sc, p.ph, { flip: p.dir < 0 }, st);
    else {
      V.cat.sit(c, p.x, p.y, 250, p.m, st);
      // warm face / eyes / ears inner
      c.fillStyle = g(T + 3);
      const hy = p.y - 0.64 * 250;
      c.beginPath(); c.ellipse(p.x, hy - 10, 40, 30, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = g(T + 5); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(p.x + s * 21, hy - 20, 9, 7, 0, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
    return p;
  }

  V.scenes.s00_thermal = {
    lb: (u) => V.E.io3(V.prog(u, 1.2, 0.35)),
    hudStyle: { font: V.FONT.mono, color: '#ffffff', stroke: 'rgba(0,0,0,.7)', cardBg: 'rgba(10,10,18,.82)', cardInk: '#f2f2f2', cardEdge: 'rgba(255,255,255,.5)' },
    draw(ctx, u, m, t) {
      // ---------- temperature field ----------
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.filter = 'none';
      tc.fillStyle = g(19.5); tc.fillRect(0, 0, temp.width, temp.height); // back wall
      tc.save(); tc.scale(K, K);
      // floor (cooler, darker toward camera)
      const fg = tc.createLinearGradient(0, 330, 0, 803); fg.addColorStop(0, g(18.2)); fg.addColorStop(1, g(16.4));
      tc.fillStyle = fg; tc.beginPath(); tc.moveTo(0, 360); tc.lineTo(1920, 360); tc.lineTo(1920, 803); tc.lineTo(0, 803); tc.fill();
      // skirting board line + wall corner
      tc.fillStyle = g(18.8); tc.fillRect(0, 348, 1920, 14);
      // window (cold) on back wall, with a warmer frame
      tc.fillStyle = g(20.5); tc.fillRect(1290, 70, 330, 230); tc.fillStyle = g(10); tc.fillRect(1305, 85, 145, 200); tc.fillRect(1460, 85, 145, 200);
      // radiator under window (hot, clips) with fins
      tc.fillStyle = g(44); tc.fillRect(1310, 300, 300, 52);
      // warm air plume above radiator
      tc.save(); tc.filter = 'blur(10px)'; for (let i = 0; i < 4; i++) { const wx = 1320 + i * 72 + Math.sin(u * 1.3 + i * 2) * 14; const pg = tc.createLinearGradient(0, 300, 0, 150); pg.addColorStop(0, 'rgba(255,0,0,.28)'); pg.addColorStop(1, 'rgba(255,0,0,0)'); tc.fillStyle = pg; tc.fillRect(wx, 150, 60, 150); } tc.restore();
      // sofa on the left (holds a little warmth), coffee table
      tc.fillStyle = g(21); V.rr(tc, -40, 330, 520, 200, 30); tc.fill(); tc.fillStyle = g(20.2); V.rr(tc, -40, 420, 560, 170, 24); tc.fill();
      tc.fillStyle = g(22.5); V.rr(tc, 90, 400, 150, 60, 20); tc.fill();
      tc.fillStyle = g(17.6); tc.fillRect(1500, 520, 300, 22); tc.fillRect(1520, 540, 14, 120); tc.fillRect(1766, 540, 14, 120);
      tc.fillStyle = g(30); tc.beginPath(); tc.ellipse(1600, 512, 26, 10, 0, 0, Math.PI * 2); tc.fill();
      // door on left (slightly cooler gap)
      tc.fillStyle = g(18.6); tc.fillRect(170, 40, 260, 318); tc.fillStyle = g(15.5); tc.fillRect(170, 352, 260, 6);
      // power socket / phone charger hot spot
      tc.fillStyle = g(27); tc.fillRect(560, 300, 22, 26);
      // tape square (tape reads a bit cooler: low emissivity)
      tc.strokeStyle = g(13.5); tc.lineWidth = 16; tc.lineJoin = 'miter';
      V.poly(tc, SQ); tc.stroke();
      // ghost footprints (residual heat), fading
      for (let i = 0; i < 14; i++) {
        const fu = 0.9 + i * 0.36; if (fu > u) break;
        const p = catPath(fu); if (p.mode !== 'walk') break;
        const age = u - fu, a = Math.exp(-age * 0.35);
        tc.fillStyle = `rgba(255,0,0,${0.35 * a})`;
        for (const s of [-1, 1]) { tc.beginPath(); tc.ellipse(p.x + s * 18 + (i % 2) * 12, p.y + 2 + s * 6, 12, 6, 0, 0, Math.PI * 2); tc.fill(); }
      }
      // warm patch where the cat sits (grows)
      if (u > 6.5) { const a = V.clamp((u - 6.5) / 4) * 0.3; const rg = tc.createRadialGradient(960, 665, 10, 960, 665, 140); rg.addColorStop(0, `rgba(255,0,0,${a})`); rg.addColorStop(1, 'rgba(255,0,0,0)'); tc.fillStyle = rg; tc.fillRect(800, 560, 320, 200); }
      tc.restore();
      // cat
      if (u > 0.5) drawCat(tc, u, 32.5);
      // optics blur into the sensor grid
      smc.filter = 'blur(0.8px)'; smc.clearRect(0, 0, SW, SH); smc.drawImage(temp, 0, 0, SW, SH); smc.filter = 'none';
      const src = smc.getImageData(0, 0, SW, SH).data;
      const out = sc.createImageData(SW, SH), d = out.data, fr = Math.floor(t * 30), r = V.rng(fr + 3);
      for (let y = 0; y < SH; y++) {
        const row = (V.hash(y * 3.1 + 0.2) - 0.5) * 3;
        for (let x = 0; x < SW; x++) {
          const i = (y * SW + x) * 4;
          const col = (V.hash(x * 1.7) - 0.5) * 3.5;
          const cx = (x / SW - 0.5), cy = (y / SH - 0.5), shade = -(cx * cx + cy * cy) * 18;
          let v = src[i] + (r() - 0.5) * 9 + col + row + shade;
          const c = LUT[Math.max(0, Math.min(255, v | 0))];
          d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        }
      }
      sc.putImageData(out, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sensor, 0, 0, V.PW, V.PH);
      // ---------- instrument overlay ----------
      const W = '#ffffff', halo = { c: 'rgba(0,0,0,.9)', b: 6 };
      // colour scale (right edge, above card)
      const bx = 1838, by = 70, bh = 330;
      for (let i = 0; i < bh; i++) { const c = LUT[Math.round((1 - i / bh) * 255)]; ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; ctx.fillRect(bx, by + i, 24, 1); }
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, 24, bh);
      V.text(ctx, TMAX.toFixed(1) + '°C', bx - 10, by + 16, 22, { font: V.FONT.mono, color: W, align: 'right', shadow: halo });
      V.text(ctx, TMIN.toFixed(1) + '°C', bx - 10, by + bh, 22, { font: V.FONT.mono, color: W, align: 'right', shadow: halo });
      // timestamp bottom-left
      const sec = 7 + Math.floor(u), ts = `2017-04-10  03:14:${String(sec % 60).padStart(2, '0')}`;
      V.text(ctx, 'REC ● ' + ts, 56, V.PH - 40, 26, { font: V.FONT.mono, color: W, shadow: halo });
      V.text(ctx, 'CAM 02  客厅', 56, V.PH - 74, 22, { font: V.FONT.mono, color: W, alpha: 0.8, shadow: halo });
      // spot meter on the cat / hot-spot tracker
      const p = catPath(u);
      if (u > 0.8) {
        let sx = p.x, sy = p.y - (p.mode === 'sit' ? 0.7 * 250 : 120);
        if (p.mode === 'sit') sy = p.y - 0.66 * 250;
        const T = (p.mode === 'sit' ? 37.1 : 36.4) + (V.hash(Math.floor(t * 6)) - 0.5) * 0.2;
        ctx.strokeStyle = W; ctx.lineWidth = 2; ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 4;
        ctx.beginPath(); ctx.moveTo(sx - 26, sy); ctx.lineTo(sx - 8, sy); ctx.moveTo(sx + 8, sy); ctx.lineTo(sx + 26, sy); ctx.moveTo(sx, sy - 26); ctx.lineTo(sx, sy - 8); ctx.moveTo(sx, sy + 8); ctx.lineTo(sx, sy + 26); ctx.stroke();
        ctx.shadowBlur = 0;
        V.text(ctx, 'Sp1  ' + T.toFixed(1) + '°C', sx + 34, sy - 12, 24, { font: V.FONT.mono, color: W, shadow: halo });
      }
      // area box around the tape square once she's sitting
      if (u > 6.9) {
        const k = V.E.out3(V.prog(u, 6.9, 0.3));
        ctx.strokeStyle = '#7DFFA0'; ctx.lineWidth = 2.5; ctx.setLineDash([12, 8]);
        const pad = (1 - k) * 60; ctx.strokeRect(680 - pad, 395 - pad, 560 + pad * 2, 325 + pad * 2); ctx.setLineDash([]);
        V.text(ctx, 'Bx1  区域内：猫  1', 684, 385 - pad, 24, { font: V.FONT.mono, color: '#7DFFA0', shadow: halo, alpha: k });
      }
      // title cards (narration)
      const card = (s, a, b, y) => { const k = V.smooth(a, a + 0.3, u) * (1 - V.smooth(b - 0.3, b, u)); if (k > 0) V.text(ctx, s, 960, y, 40, { font: V.FONT.sans, weight: 500, color: W, align: 'center', alpha: k, shadow: { c: 'rgba(0,0,0,.95)', b: 12 }, track: 2 }); };
    },
  };
})();
