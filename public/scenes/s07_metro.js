/* 07 · transit map — the cat curls up into the central interchange ring. Every line reroutes around it; the map updates: 猫站（暂停服务）. */
(function () {
  const BG = '#f6f4ee', INK = '#1d1d1f';
  const LINES = [
    { c: '#e3262f', name: '1号线', pts: [[60, 420], [560, 420], [760, 420], [960, 420], [1160, 420], [1400, 420], [1860, 420]] },
    { c: '#0a6bb7', name: '2号线', pts: [[960, -20], [960, 220], [960, 420], [960, 620], [960, 830]] },
    { c: '#00985f', name: '3号线', pts: [[300, 60], [560, 320], [760, 420], [960, 420], [1160, 420], [1420, 680], [1650, 830]] },
    { c: '#f4a81d', name: '4号线', pts: [[260, 780], [560, 520], [760, 420], [960, 420], [1160, 420], [1400, 180], [1700, -20]] },
    { c: '#8c4799', name: '5号线', pts: [[60, 650], [500, 650], [700, 650], [960, 620], [1240, 650], [1860, 650]] },
  ];
  const HUB = [960, 420];
  function routed(p, k) { // push points away from the hub by k
    const dx = p[0] - HUB[0], dy = p[1] - HUB[1], d = Math.hypot(dx, dy);
    if (d < 1) return null; // the hub itself: removed
    const R = 150; if (d > R * 1.6) return p;
    const push = k * Math.max(0, R * 1.6 - d) * 0.9; return [p[0] + dx / d * push, p[1] + dy / d * push];
  }
  function path(ctx, pts, k) {
    const q = pts.map((p) => routed(p, k)).filter(Boolean);
    // insert detour around hub: for lines passing through hub, add arc points
    ctx.beginPath(); q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    return q;
  }
  V.scenes.s07_metro = {
    hudStyle: { font: '"Inter",' + V.FONT.sans, color: INK, stroke: 'rgba(246,244,238,.95)', cardBg: 'rgba(255,255,255,.98)', cardInk: INK, cardEdge: INK },
    draw(ctx, u) {
      const m = V.cat.move(u - 0.8), k = V.E.io3(V.prog(u, 1.3, 0.8));
      ctx.fillStyle = BG; ctx.fillRect(0, 0, V.PW, V.PH);
      // river
      ctx.strokeStyle = '#cfe3f0'; ctx.lineWidth = 60; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-20, 560); ctx.lineTo(420, 560); ctx.lineTo(620, 760); ctx.lineTo(1300, 760); ctx.lineTo(1500, 560); ctx.lineTo(1960, 560); ctx.stroke();
      // lines (detour: before k, straight through the hub; after, bend around)
      for (const L of LINES) {
        ctx.strokeStyle = L.c; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const q = path(ctx, L.pts, k); ctx.stroke();
        // trains: small white cars running along the (re-routed) line
        { const seg = []; let tot = 0; for (let j = 1; j < q.length; j++) { const d = Math.hypot(q[j][0] - q[j - 1][0], q[j][1] - q[j - 1][1]); seg.push(d); tot += d; }
          for (let n = 0; n < 2; n++) { let s = ((u * 150 * (n ? -1 : 1) + LINES.indexOf(L) * 337 + n * tot / 2) % tot + tot) % tot, j = 0; while (j < seg.length - 1 && s > seg[j]) { s -= seg[j]; j++; }
            const a = q[j], b = q[j + 1], f = s / seg[j], x = V.lerp(a[0], b[0], f), y = V.lerp(a[1], b[1], f); if (Math.hypot(x - HUB[0], y - HUB[1]) < 190) continue;
            ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.fillStyle = '#fff'; V.rr(ctx, -18, -7, 36, 14, 7); ctx.fill(); ctx.strokeStyle = L.c; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); } }
        // stations ticks
        q.forEach((p, i) => { if (i === 0 || i === q.length - 1) return; if (Math.hypot(p[0] - HUB[0], p[1] - HUB[1]) < 300) return; ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.fill(); ctx.stroke(); });
      }
      // interchanges where lines meet near the hub (moved out)
      for (const p of [[760, 420], [1160, 420], [960, 620], [960, 220]]) { const q = routed(p, k); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(q[0], q[1], 22, 0, 7); ctx.fill(); ctx.stroke(); }
      // the hub ring, now holding the cat
      const R = 120;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(HUB[0], HUB[1], V.lerp(28, R, k), 0, 7); ctx.fill(); ctx.stroke();
      if (u > 0.8) { const s = V.E.outBack(V.prog(u, 1.0, 0.5)); if (s > 0) { ctx.save(); ctx.beginPath(); ctx.arc(HUB[0], HUB[1], R - 5, 0, 7); ctx.clip(); V.cat.loaf(ctx, HUB[0], HUB[1] + R * 0.62, R * 1.5 * s, { blink: u > 3.2 && u < 3.4 }, { fill: '#121014' }); ctx.restore(); } }
      // labels
      const lab = (s, x, y, o = {}) => V.text(ctx, s, x, y, o.size || 24, { font: '"Inter","Noto Sans CJK SC",sans-serif', color: INK, weight: o.w || 500, align: o.a || 'left', ...o });
      lab('中央公园', 560 - 10, 380, { a: 'right' }); lab('人民广场', 1180, 470); lab('图书馆', 1440, 400); lab('北站', 990, 120); lab('港口', 1420, 720); lab('南湖', 1000, 800 - 10);
      lab('老城', 520, 300, { a: 'right' }); lab('东门', 1440, 160);
      if (k > 0.3) { lab('猫站', HUB[0], HUB[1] - R - 54, { a: 'center', size: 38, w: 800 }); lab('（暂停服务）', HUB[0], HUB[1] - R - 20, { a: 'center', size: 24, w: 500, color: '#e3262f' }); }
      // legend box
      ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillRect(40, 600, 300, 170); ctx.strokeRect(40, 600, 300, 170);
      LINES.forEach((L, i) => { ctx.fillStyle = L.c; ctx.fillRect(60, 620 + i * 28, 50, 12); lab(L.name, 126, 633 + i * 28, { size: 20 }); });
      // service notice ticker
      if (u > 2.4) { ctx.fillStyle = '#e3262f'; ctx.fillRect(400, 20, 1120, 50); lab('通知：因猫在换乘站内休息，全线绕行，恢复时间未知', 960, 54, { a: 'center', color: '#fff', size: 26, w: 700 }); }
    },
  };
})();
