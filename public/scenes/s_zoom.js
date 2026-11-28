/* Video meeting gallery (generic, no brand). Nine tiles of a serious weekly meeting. Tile 5 is 万里 — camera off, away from his desk.
 * The cat walks into his frame, the camera wakes, and the cat sits in his square for the rest of the meeting. Everyone has noticed.
 * Everyone else has noticed. Flat illustration style for the people, webcam softness, UI chrome. */
(function () {
  const PEOPLE = [
    { name: '王总（主持人）', skin: '#e9b48f', hair: '#2a2220', hairT: 'short', shirt: '#2f4f7f', bg: 'shelf', glasses: true },
    { name: '小李', skin: '#f1c7a4', hair: '#3a2a20', hairT: 'side', shirt: '#d9d4c8', bg: 'wall1' },
    { name: '老张', skin: '#f3cfb3', hair: '#1c1614', hairT: 'long', shirt: '#b0445a', bg: 'plant' },
    { name: '阿冬', skin: '#d9a07a', hair: '#151110', hairT: 'buzz', shirt: '#3d6b4f', bg: 'window' },
    { name: '万里', cat: true },
    { name: '老刘', skin: '#eab995', hair: '#5a3a24', hairT: 'curly', shirt: '#e3a33b', bg: 'wall2', glasses: true },
    { name: '小月', skin: '#f0c2a0', hair: '#2b1e1a', hairT: 'bun', shirt: '#6a5aa0', bg: 'kitchen' },
    { name: '小孙', skin: '#c88f6a', hair: '#141010', hairT: 'short', shirt: '#4a4a52', bg: 'shelf' },
    { name: '阿赵', skin: '#f4d0b8', hair: '#6b3a22', hairT: 'bob', shirt: '#2f8f9a', bg: 'blur' },
  ];
  function bg(g, x, y, w, h, kind, seed) {
    const r = V.rng(seed);
    if (kind === 'shelf') { g.fillStyle = '#c9b89c'; g.fillRect(x, y, w, h); g.fillStyle = '#7a5a3a'; for (let k = 0; k < 3; k++) { g.fillRect(x, y + 40 + k * 80, w, 8); for (let b = 0; b < 16; b++) { g.fillStyle = ['#a33', '#346', '#c93', '#363', '#555', '#a63'][Math.floor(r() * 6)]; const bw = 10 + r() * 12; g.fillRect(x + 10 + b * 32, y + 40 + k * 80 - (30 + r() * 30), bw, 30 + r() * 30); } g.fillStyle = '#7a5a3a'; } }
    else if (kind === 'wall1') { g.fillStyle = '#e8e2d6'; g.fillRect(x, y, w, h); g.fillStyle = '#c9bfae'; g.fillRect(x + w * 0.62, y + 30, 120, 90); g.strokeStyle = '#6b5a48'; g.lineWidth = 6; g.strokeRect(x + w * 0.62, y + 30, 120, 90); }
    else if (kind === 'plant') { g.fillStyle = '#dfe6e0'; g.fillRect(x, y, w, h); g.fillStyle = '#4f8a54'; for (let k = 0; k < 9; k++) { g.save(); g.translate(x + 70, y + h * 0.55); g.rotate(-1.2 + k * 0.3); g.beginPath(); g.ellipse(0, -60, 16, 60, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#c07a4a'; g.fillRect(x + 40, y + h * 0.55, 60, 70); }
    else if (kind === 'window') { g.fillStyle = '#d8d3c8'; g.fillRect(x, y, w, h); g.fillStyle = '#bcd7ee'; g.fillRect(x + w * 0.55, y + 20, w * 0.4, h * 0.6); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(x + w * 0.55, y + 20, w * 0.4, h * 0.6); g.beginPath(); g.moveTo(x + w * 0.75, y + 20); g.lineTo(x + w * 0.75, y + 20 + h * 0.6); g.stroke(); }
    else if (kind === 'wall2') { g.fillStyle = '#e9d7c0'; g.fillRect(x, y, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = ['#d96', '#69a', '#9a6', '#a69'][k]; g.fillRect(x + 30 + k * 40, y + 40, 26, 34); } }
    else if (kind === 'kitchen') { g.fillStyle = '#f3efe8'; g.fillRect(x, y, w, h); g.fillStyle = '#d6d0c4'; for (let k = 0; k < 6; k++) g.fillRect(x + k * 90, y + 20, 84, 100); g.fillStyle = '#9aa'; g.fillRect(x, y + h * 0.62, w, 10); }
    else { const gg = g.createRadialGradient(x + w / 2, y + h / 2, 20, x + w / 2, y + h / 2, w * 0.7); gg.addColorStop(0, '#9fb0c4'); gg.addColorStop(1, '#4e5a6b'); g.fillStyle = gg; g.fillRect(x, y, w, h); }
  }
  function person(g, cx, by, s, p, look, blink) {
    // shoulders & shirt
    g.fillStyle = p.shirt; g.beginPath(); g.moveTo(cx - s * 0.75, by); g.quadraticCurveTo(cx - s * 0.7, by - s * 0.55, cx, by - s * 0.6); g.quadraticCurveTo(cx + s * 0.7, by - s * 0.55, cx + s * 0.75, by); g.fill();
    g.fillStyle = p.skin; g.fillRect(cx - s * 0.1, by - s * 0.72, s * 0.2, s * 0.18);
    // hair back (long / bob)
    g.fillStyle = p.hair; if (p.hairT === 'long') { V.rr(g, cx - s * 0.3, by - s * 1.18, s * 0.6, s * 0.75, s * 0.25); g.fill(); } if (p.hairT === 'bob') { V.rr(g, cx - s * 0.3, by - s * 1.18, s * 0.6, s * 0.55, s * 0.25); g.fill(); }
    // head
    g.fillStyle = p.skin; g.beginPath(); g.ellipse(cx + look * s * 0.03, by - s * 0.9, s * 0.23, s * 0.28, 0, 0, 7); g.fill();
    // hair front
    g.fillStyle = p.hair; g.beginPath();
    if (p.hairT === 'buzz') { g.ellipse(cx + look * s * 0.03, by - s * 1.05, s * 0.23, s * 0.14, 0, Math.PI, 0); }
    else if (p.hairT === 'curly') { for (let k = 0; k < 7; k++) { g.moveTo(cx - s * 0.22 + k * s * 0.075 + s * 0.06, by - s * 1.12); g.arc(cx - s * 0.22 + k * s * 0.075, by - s * 1.12, s * 0.07, 0, 7); } }
    else if (p.hairT === 'bun') { g.ellipse(cx, by - s * 1.08, s * 0.24, s * 0.14, 0, Math.PI, 0); g.moveTo(cx + s * 0.1, by - s * 1.25); g.arc(cx, by - s * 1.25, s * 0.1, 0, 7); }
    else { g.ellipse(cx + look * s * 0.03, by - s * 1.06, s * 0.25, s * 0.15, p.hairT === 'side' ? -0.2 : 0, Math.PI, 0); }
    g.fill();
    // eyes looking toward the cat tile, eyebrows raised
    const ex = look * s * 0.05; g.fillStyle = '#1b1614';
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * s * 0.08 + ex, by - s * 0.9, s * 0.022, blink ? s * 0.004 : s * 0.03, 0, 0, 7); g.fill(); g.fillRect(cx + sx * s * 0.08 - s * 0.04 + ex, by - s * 0.99, s * 0.08, s * 0.012); }
    g.strokeStyle = '#7a3b2a'; g.lineWidth = s * 0.015; g.beginPath(); g.ellipse(cx + ex, by - s * 0.79, s * 0.03, s * 0.022, 0, 0, 7); g.stroke(); // a small "o" mouth
    if (p.glasses) { g.strokeStyle = '#222'; g.lineWidth = s * 0.012; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * s * 0.08 + ex, by - s * 0.9, s * 0.06, 0, 7); g.stroke(); } }
  }
  function micOff(g, x, y) { g.fillStyle = '#e5484d'; V.rr(g, x, y, 34, 34, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; V.rr(g, x + 12, y + 7, 10, 16, 5); g.stroke(); g.beginPath(); g.moveTo(x + 8, y + 28); g.lineTo(x + 26, y + 6); g.stroke(); }
  V.scenes.s_zoom = {
    hudStyle: { font: V.FONT.mono, color: '#ffffff', stroke: 'rgba(0,0,0,.8)', cardBg: 'rgba(30,32,38,.95)', cardInk: '#eef0f4', cardEdge: '#8ab4ff' },
    draw(ctx, u) {
      ctx.fillStyle = '#1a1c21'; ctx.fillRect(0, 0, V.PW, V.PH);
      // top bar
      V.text(ctx, '● 周例会　·　第 47 分钟', 960, 34, 22, { font: V.FONT.sans, color: '#c9ccd3', align: 'center' });
      const tw = 560, th = 222, gx = 14, x0 = (V.PW - (3 * tw + 2 * gx)) / 2, y0 = 52;
      const m = V.cat.move(u - 1.2);
      PEOPLE.forEach((p, i) => {
        const x = x0 + (i % 3) * (tw + gx), y = y0 + Math.floor(i / 3) * (th + gx);
        ctx.save(); V.rr(ctx, x, y, tw, th, 10); ctx.clip();
        if (p.cat) {
          // a quiet home office: desk edge, lamp glow, the cat filling the frame
          const gg = ctx.createLinearGradient(x, y, x, y + th); gg.addColorStop(0, '#3a3530'); gg.addColorStop(1, '#5b4c3e'); ctx.fillStyle = gg; ctx.fillRect(x, y, tw, th);
          const lg = ctx.createRadialGradient(x + 120, y + 40, 10, x + 120, y + 40, 260); lg.addColorStop(0, 'rgba(255,210,150,.45)'); lg.addColorStop(1, 'rgba(255,210,150,0)'); ctx.fillStyle = lg; ctx.fillRect(x, y, tw, th);
          ctx.fillStyle = '#7a5a3e'; ctx.fillRect(x, y + th - 30, tw, 30);
          if (u > 1.2) V.cat.sit(ctx, x + tw / 2, y + th - 18 - (1 - m.drop) * 60, th * 0.84, m, { fill: '#141214' });
          // before the cat: 万里 is away — camera off, just his initial on grey
          const off = 1 - V.smooth(0.95, 1.15, u);
          if (off > 0) { ctx.globalAlpha = off; ctx.fillStyle = '#2a2d33'; ctx.fillRect(x, y, tw, th); ctx.fillStyle = '#5b6b8c'; ctx.beginPath(); ctx.arc(x + tw / 2, y + th / 2 - 6, 52, 0, 7); ctx.fill();
            V.text(ctx, '万', x + tw / 2, y + th / 2 + 10, 46, { font: V.FONT.sans, color: '#fff', weight: 700, align: 'center' }); V.text(ctx, '摄像头已关闭　·　暂时离开', x + tw / 2, y + th - 62, 18, { font: V.FONT.sans, color: '#9aa0aa', align: 'center' }); ctx.globalAlpha = 1; }
          if (u > 1.0 && u < 1.3) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - V.smooth(1.0, 1.3, u))})`; ctx.fillRect(x, y, tw, th); }
        } else {
          bg(ctx, x, y, tw, th, p.bg, i + 3);
          const look = (i % 3) < 1 ? 1 : (i % 3) > 1 ? -1 : 0; // everyone glances toward the middle tile
          person(ctx, x + tw / 2, y + th + 6 + Math.sin(u * 1.3 + i) * 3, th * 0.78, p, u > 2.0 ? look : 0, V.fract(u * 0.37 + i * 0.29) < 0.05);
        }
        // webcam softness + noise
        ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(x, y, tw, th);
        ctx.restore();
        // name pill
        const name = p.name; ctx.font = `500 20px ${V.FONT.sans}`; const nw = ctx.measureText(name).width + 60;
        ctx.fillStyle = 'rgba(0,0,0,.6)'; V.rr(ctx, x + 10, y + th - 44, nw, 34, 8); ctx.fill(); V.text(ctx, name, x + 52, y + th - 20, 20, { font: V.FONT.sans, color: '#fff', weight: 500 });
        micOff(ctx, x + 14, y + th - 44); if (!p.cat && i % 2) { ctx.fillStyle = '#2a2d33'; V.rr(ctx, x + 14, y + th - 44, 34, 34, 8); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; V.rr(ctx, x + 26, y + th - 39, 10, 15, 5); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 31, y + th - 29, 9, 0.2, Math.PI - 0.2); ctx.moveTo(x + 31, y + th - 20); ctx.lineTo(x + 31, y + th - 15); ctx.stroke(); }
        // active-speaker / pinned border
        if (p.cat && u > 2.2) { ctx.strokeStyle = '#8ab4ff'; ctx.lineWidth = 5; V.rr(ctx, x, y, tw, th, 10); ctx.stroke(); }
      });
      // chat toast
      if (u > 2.8) { const k = V.E.out3(V.prog(u, 2.8, 0.3)); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = 'rgba(40,43,50,.96)'; V.rr(ctx, 1380, 58 - (1 - k) * 20, 470, 92, 12); ctx.fill(); V.text(ctx, '王总（主持人）：', 1404, 92 - (1 - k) * 20, 20, { font: V.FONT.sans, color: '#8ab4ff', weight: 700 }); V.text(ctx, '万里　这是你吗', 1404, 128 - (1 - k) * 20, 22, { font: V.FONT.sans, color: '#fff' }); ctx.restore(); }
    },
  };
})();
