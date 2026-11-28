/* Tilt-shift miniature: a sunny parking lot seen from high up, toy-like cars, a narrow band of focus.
 * A red car signals for the only free space, B-17. The cat walks in first and sits in it. The car puts its hazards on. */
(function () {
  const WW = 2400, WH = 1400, SLW = 120, SLD = 250, COL0 = 180;
  const CARS = ['#d8352a', '#2f6fd1', '#f2c230', '#f3f1ea', '#56c4a6', '#262a31', '#f08a2b', '#8e5ad6', '#cfd5dc', '#3b9a4e'];
  const ROWS = [{ y: 180, label: 'A' }, { y: 180 + SLD, label: 'A', flip: true }, { y: 820, label: 'B' }, { y: 820 + SLD, label: 'B', flip: true }];
  const FREE = { row: 2, col: 9 }; // B-17
  const slot = (row, col) => [COL0 + col * SLW, ROWS[row].y];
  function car(g, x, y, w, h, color, rot = 0, lights = {}) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; V.rr(g, -w / 2 + 10, -h / 2 + 14, w, h, 22); g.fill(); // sun shadow
    const bg = g.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, color); bg.addColorStop(0.5, '#ffffff22'); bg.addColorStop(1, color);
    g.fillStyle = color; V.rr(g, -w / 2, -h / 2, w, h, 22); g.fill();
    g.fillStyle = 'rgba(255,255,255,.22)'; V.rr(g, -w / 2 + 6, -h / 2 + 6, w * 0.3, h - 12, 14); g.fill(); // glossy side
    g.fillStyle = '#20303c'; V.rr(g, -w / 2 + 12, -h / 2 + h * 0.24, w - 24, h * 0.18, 8); g.fill(); // windscreen
    g.fillStyle = '#2b3a46'; V.rr(g, -w / 2 + 14, h / 2 - h * 0.3, w - 28, h * 0.13, 8); g.fill(); // rear window
    g.fillStyle = 'rgba(0,0,0,.12)'; V.rr(g, -w / 2 + 12, -h / 2 + h * 0.42, w - 24, h * 0.3, 10); g.fill(); // roof
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-w / 2 + 16, -h / 2 + h * 0.26, (w - 32) * 0.35, 4);
    g.fillStyle = '#fffbe0'; g.fillRect(-w / 2 + 6, -h / 2 + 2, 14, 6); g.fillRect(w / 2 - 20, -h / 2 + 2, 14, 6);
    g.fillStyle = lights.brake ? '#ff3020' : '#a8231a'; g.fillRect(-w / 2 + 6, h / 2 - 8, 16, 6); g.fillRect(w / 2 - 22, h / 2 - 8, 16, 6);
    if (lights.stripes) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-9, -h / 2 + 4, 6, h * 0.22); g.fillRect(3, -h / 2 + 4, 6, h * 0.22); g.fillRect(-9, h / 2 - h * 0.17, 6, h * 0.15); g.fillRect(3, h / 2 - h * 0.17, 6, h * 0.15); }
    if (lights.brake) { g.save(); g.shadowColor = '#ff2a10'; g.shadowBlur = 26; g.fillStyle = '#ff4a30'; g.fillRect(-w / 2 + 6, h / 2 - 8, 16, 6); g.fillRect(w / 2 - 22, h / 2 - 8, 16, 6); g.restore(); }
    if (lights.reverse) { g.save(); g.shadowColor = '#ffffff'; g.shadowBlur = 20; g.fillStyle = '#ffffff'; g.fillRect(-w / 2 + 24, h / 2 - 7, 10, 5); g.fillRect(w / 2 - 34, h / 2 - 7, 10, 5); g.restore(); }
    if (lights.blink) { g.fillStyle = '#ffb020'; g.shadowColor = '#ffb020'; g.shadowBlur = 18; g.fillRect(-w / 2 - 2, h / 2 - 14, 8, 10); if (lights.both) g.fillRect(w / 2 - 6, h / 2 - 14, 8, 10); g.shadowBlur = 0; }
    g.restore();
  }
  function world(u) {
    const c = world.c || (world.c = V.canvas(WW, WH)), g = c.getContext('2d');
    if (!world.base) { // static asphalt, lines, trees
      const b = (world.base = V.canvas(WW, WH)), bg = b.getContext('2d');
      bg.drawImage(V.paper('asphalt', 600, 350, { base: [92, 94, 98], amt: 30, seed: 8, fibre: 0 }), 0, 0, WW, WH);
      for (let i = 0; i < 40; i++) { bg.fillStyle = `rgba(30,30,32,${0.1 + V.hash(i) * 0.15})`; bg.beginPath(); bg.ellipse(V.hash(i * 3) * WW, V.hash(i * 5) * WH, 30 + V.hash(i * 7) * 70, 20 + V.hash(i * 9) * 30, V.hash(i), 0, 7); bg.fill(); }
      bg.strokeStyle = '#f1f1ea'; bg.lineWidth = 7;
      ROWS.forEach((r) => { for (let k = 0; k <= 16; k++) { const x = COL0 + k * SLW; bg.beginPath(); bg.moveTo(x, r.y); bg.lineTo(x, r.y + SLD - 10); bg.stroke(); } });
      // painted slot numbers & arrows in the aisle
      bg.fillStyle = 'rgba(241,241,234,.9)'; bg.font = '700 34px "Inter"'; bg.textAlign = 'center'; for (let k = 0; k < 16; k++) { bg.fillText('B-' + (8 + k), COL0 + k * SLW + SLW / 2, 820 + 40); }
      for (let x = 300; x < WW; x += 420) { bg.beginPath(); bg.moveTo(x, 700); bg.lineTo(x + 80, 700); bg.lineTo(x + 80, 684); bg.lineTo(x + 120, 712); bg.lineTo(x + 80, 740); bg.lineTo(x + 80, 724); bg.lineTo(x, 724); bg.fill(); }
      // planters with round trees
      for (const [x, y] of [[100, 700], [2250, 700], [1100, 1300], [600, 60], [1700, 60]]) { bg.fillStyle = '#6e8f4e'; V.rr(bg, x - 90, y - 50, 180, 100, 20); bg.fill(); bg.fillStyle = 'rgba(0,0,0,.3)'; bg.beginPath(); bg.arc(x + 30, y + 30, 90, 0, 7); bg.fill(); const tg = bg.createRadialGradient(x - 30, y - 30, 10, x, y, 100); tg.addColorStop(0, '#8fcf5a'); tg.addColorStop(1, '#2f6b2b'); bg.fillStyle = tg; bg.beginPath(); bg.arc(x, y, 90, 0, 7); bg.fill(); }
      // parked cars
      ROWS.forEach((r, ri) => { for (let k = 0; k < 16; k++) { if (ri === FREE.row && k === FREE.col) continue; if (V.hash(ri * 17 + k) > 0.86) continue; const x = COL0 + k * SLW + SLW / 2, y = r.y + SLD / 2 - 8; car(bg, x, y, 92, 196, CARS[Math.floor(V.hash(k * 3 + ri * 7) * CARS.length)], r.flip ? Math.PI : 0); } });
    }
    g.drawImage(world.base, 0, 0);
    // tiny people walking
    for (let i = 0; i < 5; i++) { const x = (300 + i * 430 + u * 30 * (i % 2 ? 1 : -1)) % WW, y = 690 + (i % 3) * 30; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 8, y + 8, 12, 6, 0, 0, 7); g.fill(); g.fillStyle = ['#e94', '#38c', '#c33', '#fd5', '#7c5'][i]; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y - 2, 6, 0, 7); g.fill(); }
    // the red car, waiting in the aisle to reverse into B-17
    // it drives up the aisle, stops past the space, signals, starts to reverse in — and brakes hard when the cat takes it
    const [fx, fy] = slot(FREE.row, FREE.col), blink = Math.floor(u * 3) % 2 === 0, stopX = fx + SLW / 2 + 190, AY = 748;
    const drive = V.E.out3(V.prog(u, 0.1, 1.5)), rev = V.E.io2(V.prog(u, 1.85, 0.5)), jolt = u > 2.35 ? Math.exp(-(u - 2.35) * 9) * Math.sin((u - 2.35) * 30) * 6 : 0;
    const cxr = V.lerp(fx - 900, stopX, drive) - rev * 70 + jolt, cyr = AY + rev * 34, rot = Math.PI / 2 - rev * 0.42;
    car(g, cxr, cyr, 92, 196, '#e3342a', rot, { blink: u > 0.9 && blink, both: u > 2.6, brake: (u > 1.5 && u < 1.9) || u > 2.33, reverse: u > 1.85 && u < 2.33, stripes: true });
    if (u > 2.42 && u < 3.3) { const k = V.smooth(2.42, 2.55, u) * (1 - V.smooth(3.1, 3.3, u)); g.save(); g.globalAlpha = k; g.fillStyle = '#fff'; g.strokeStyle = '#1d1d1f'; g.lineWidth = 6; V.rr(g, cxr + 110, cyr - 70, 170, 96, 22); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cxr + 120, cyr + 6); g.lineTo(cxr + 90, cyr + 40); g.lineTo(cxr + 150, cyr + 20); g.fill(); g.font = '900 64px "Noto Sans CJK SC"'; g.fillStyle = '#d8352a'; g.textAlign = 'center'; g.fillText('嘀！', cxr + 195, cyr - 1); g.restore(); }
    return c;
  }
  // oblique projection of the ground plane: y = H0 + K / v
  const VR = 0.72, K = 803 / (1 - 1 / (1 + VR)), H0 = -K / (1 + VR), scaleX = (v) => (V.PW * 1.18 / WW) / v;
  const vOfY = (y) => K / (y - H0), wyOfV = (v) => WH - ((v - 1) / VR) * WH;
  const proj = (wx, wy) => { const v = 1 + ((WH - wy) / WH) * VR; return [V.PW / 2 + (wx - WW / 2) * scaleX(v), H0 + K / v, v]; };
  const sharp = V.canvas(V.PW, V.PH), blur = V.canvas(V.PW / 2, V.PH / 2);
  V.scenes.s_tilt = {
    get spot() { const [fx, fy] = slot(FREE.row, FREE.col), [x, y, v] = proj(fx + SLW / 2, fy + SLD * 0.62); return [x, y, SLW * scaleX(v) * 1.35]; },
    get cell() { const [fx, fy] = slot(FREE.row, FREE.col), [x, y, v] = proj(fx + SLW / 2, fy + SLD * 0.7), w = SLW * scaleX(v) * 1.6; return [x - w / 2, y - w * 1.2, w, w * 1.3]; },
    hudStyle: { font: '"Inter",' + V.FONT.sans, color: '#ffffff', stroke: 'rgba(0,0,0,.6)', cardBg: 'rgba(255,255,255,.97)', cardInk: '#1d1d1f', cardEdge: '#1d1d1f' },
    draw(ctx, u) {
      const W = world(u), sg = sharp.getContext('2d');
      sg.fillStyle = '#5c5e62'; sg.fillRect(0, 0, V.PW, V.PH);
      for (let y = 0; y < V.PH; y += 2) { const v = vOfY(y + 1), wy = wyOfV(v), s = scaleX(v), ww = V.PW / s; sg.drawImage(W, WW / 2 - ww / 2, Math.max(0, Math.min(WH - 2, wy)), ww, 2, 0, y, V.PW, 2); }
      // the cat (drawn in screen space, scaled by depth)
      const [fx, fy] = slot(FREE.row, FREE.col), m = V.cat.move(u - 2.2);
      if (u > 2.2) { const [x, y, v] = proj(fx + SLW / 2, fy + SLD * 0.62), h = SLW * scaleX(v) * 1.35; sg.fillStyle = 'rgba(0,0,0,.35)'; sg.beginPath(); sg.ellipse(x + h * 0.15, y + 2, h * 0.34, h * 0.08, 0, 0, 7); sg.fill(); V.cat.sit(sg, x, y - (1 - m.drop) * 20, h, m, { fill: '#18161a', eye: '#e2e04a' }); }
      else if (u > 0.4) { const p = V.clamp((u - 0.4) / 1.8), wx = V.lerp(fx - 700, fx + SLW / 2, p), wy = V.lerp(720, fy + SLD * 0.62, V.smooth(0.6, 1, p)), [x, y, v] = proj(wx, wy), h = SLW * scaleX(v) * 1.35; V.cat.walk(sg, x, y, h, u * 1.8, {}, { fill: '#18161a', eye: '#e2e04a' }); }
      // toy look: saturation & contrast, then tilt-shift blur top and bottom
      ctx.filter = 'saturate(1.55) contrast(1.12) brightness(1.06)'; ctx.drawImage(sharp, 0, 0); ctx.filter = 'none';
      const bg = blur.getContext('2d'); bg.clearRect(0, 0, blur.width, blur.height); bg.filter = 'blur(5px) saturate(1.5)'; bg.drawImage(sharp, 0, 0, blur.width, blur.height); bg.filter = 'none';
      bg.globalCompositeOperation = 'destination-in'; const mg = bg.createLinearGradient(0, 0, 0, blur.height); mg.addColorStop(0, 'rgba(0,0,0,1)'); mg.addColorStop(0.3, 'rgba(0,0,0,.6)'); mg.addColorStop(0.42, 'rgba(0,0,0,0)'); mg.addColorStop(0.58, 'rgba(0,0,0,0)'); mg.addColorStop(0.74, 'rgba(0,0,0,.7)'); mg.addColorStop(1, 'rgba(0,0,0,1)'); bg.fillStyle = mg; bg.fillRect(0, 0, blur.width, blur.height); bg.globalCompositeOperation = 'source-over';
      ctx.drawImage(blur, 0, 0, V.PW, V.PH);
      // warm sun
      const sun = ctx.createLinearGradient(0, 0, V.PW, V.PH); sun.addColorStop(0, 'rgba(255,230,180,.12)'); sun.addColorStop(1, 'rgba(0,0,0,.1)'); ctx.fillStyle = sun; ctx.fillRect(0, 0, V.PW, V.PH);
      V.vignette(ctx, 0.3);
    },
  };
})();
