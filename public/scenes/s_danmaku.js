/* 31 · the film's own grids, part three: the danmaku box.
 * The camera pulls out of the last frame and finds the film playing in a video player, bullet comments flying.
 * The cat steps out of the video, down onto the control bar, and sits in the danmaku input box — which grows to fit it.
 * Then it sends one: 喵. Everything is drawn on the full 1920×1080 frame (over), page coordinates. */
(function () {
  const VX = 80, VY = 150, VW = 1280, VH = 720, BAR = VY + VH; // video rect, control bar top
  const IX = 846, IW = 392, IB = BAR + 46; // input box left, width, bottom
  const CAT0 = [VX + 960 * 2 / 3, VY + 871 * 2 / 3, 239.2 * 2 / 3], CAT1 = [IX + IW / 2 - 30, IB - 3, 150];
  const WALK0 = 1.7, SIT = 2.9;
  let video = null;
  const getVideo = () => { if (video) return video; video = V.canvas(V.W, V.H); V.frameOf('s13_sub', 6.0, video.getContext('2d'), true); return video; };
  const DM = [ // text, row, start time, colour
    ['坐进去了', 0, -0.4, '#fff'], ['前方高能', 2, 0.1, '#ffd54a'], ['猫是液体', 4, -0.2, '#fff'], ['2233', 1, 0.6, '#7fd3ff'], ['这也能坐', 6, 0.3, '#fff'],
    ['名场面', 3, 1.0, '#ff9ec6'], ['我家猫也这样', 5, 1.3, '#fff'], ['第 31 次了', 7, 0.9, '#fff'], ['哈哈哈哈哈哈', 8, 1.6, '#fff'], ['猫：这格我的', 1, 2.1, '#ffd54a'],
    ['已三连', 9, 2.4, '#fff'], ['它看了一眼', 2, 2.9, '#fff'], ['弹幕护体', 4, 3.1, '#7fd3ff'], ['awsl', 6, 3.3, '#ff9ec6'], ['它出来了！！', 0, 2.2, '#fff'],
    ['坐进弹幕框了', 3, 3.9, '#fff'], ['猫：发一条', 8, 4.3, '#fff'], ['2233', 5, 4.6, '#7fd3ff'], ['这格子也算？', 7, 5.0, '#fff'], ['承包这只猫', 9, 5.3, '#ffd54a'],
    ['前排', 1, 5.6, '#fff'], ['导演你出来', 2, 5.9, '#fff'], ['所有格子', 6, 6.1, '#fff'],
  ];
  const LIST = [['00:05', '开头这个热成像笑死'], ['00:31', 'CAVE FELEM'], ['01:02', '维米尔也被占了'], ['01:24', '猫是液体实锤'], ['01:58', '扫雷那个绝了'], ['02:21', '验证码！！'], ['02:47', '录像里也有猫'], ['03:02', '卡片也坐？'], ['03:09', '字幕被挤成竖的了'], ['03:14', '2233']];
  const drawDM = (g, u) => {
    g.save(); g.beginPath(); g.rect(VX, VY, VW, VH); g.clip();
    for (const [s, row, t0, col] of DM) { const sp = 300 + (s.length % 4) * 30, x = VX + VW + 20 - (u - (t0 + 0.6)) * sp; if (x < VX - 400 || x > VX + VW + 20) continue; V.text(g, s, x, VY + 52 + row * 46, 32, { font: V.FONT.sans, weight: 700, color: col, stroke: 'rgba(0,0,0,.75)', strokeW: 5, alpha: 0.95 }); }
    // the cat's own danmaku: framed (sent by you), row 3
    if (u > 3.7) { const x = VX + VW + 20 - (u - 3.7) * 330, y = VY + 52 + 3 * 46; if (x > VX - 200) { g.strokeStyle = '#7fd3ff'; g.lineWidth = 2; g.strokeRect(x - 8, y - 32, 76, 42); V.text(g, '喵', x + 30, y, 32, { font: V.FONT.sans, weight: 700, color: '#fff', stroke: 'rgba(0,0,0,.75)', strokeW: 5, align: 'center' }); } }
    g.restore();
  };
  const icon = (g, kind, x, y, on) => {
    g.save(); g.translate(x, y); g.fillStyle = on ? '#4fb3ff' : '#9a9aa3'; g.strokeStyle = g.fillStyle; g.lineWidth = 3;
    if (kind === 'like') { V.rr(g, -16, -2, 9, 20, 2); g.fill(); g.beginPath(); g.moveTo(-5, -2); g.lineTo(2, -18); g.quadraticCurveTo(8, -20, 7, -12); g.lineTo(5, -4); g.lineTo(16, -4); g.quadraticCurveTo(20, -3, 18, 3); g.lineTo(14, 16); g.quadraticCurveTo(12, 19, 8, 19); g.lineTo(-5, 19); g.closePath(); g.fill(); }
    if (kind === 'coin') { g.beginPath(); g.arc(0, 0, 18, 0, 7); g.stroke(); V.text(g, '币', 0, 7, 18, { font: V.FONT.sans, weight: 700, color: g.fillStyle, align: 'center' }); }
    if (kind === 'fav') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 19, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
    if (kind === 'share') { g.beginPath(); g.moveTo(-16, 14); g.quadraticCurveTo(-14, -6, 6, -6); g.lineTo(6, -16); g.lineTo(20, 0); g.lineTo(6, 14); g.lineTo(6, 4); g.quadraticCurveTo(-8, 2, -16, 14); g.fill(); }
    g.restore();
  };
  V.scenes.s_danmaku = {
    noHud: true,
    draw(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V.PW, V.PH); },
    over(g, u, meta) {
      const e = V.E.io3(V.prog(u, 0.35, 1.35)), sc = V.lerp(1.5, 1, e);
      g.save(); g.translate(V.lerp(-VX * 1.5, 0, e), V.lerp(-VY * 1.5, 0, e)); g.scale(sc, sc);
      // page
      g.fillStyle = '#141417'; g.fillRect(-200, -200, V.W + 400, V.H + 400);
      g.fillStyle = '#1b1b1f'; g.fillRect(0, 0, V.W, 62); g.fillStyle = '#26262b'; g.fillRect(0, 62, V.W, 1);
      ['首页', '动画', '音乐', '舞蹈', '游戏', '知识', '生活', '动物圈'].forEach((s, i) => V.text(g, s, 80 + i * 86, 40, 20, { font: V.FONT.sans, color: i === 7 ? '#fff' : '#9a9aa3', weight: i === 7 ? 700 : 400 }));
      V.rr(g, 760, 14, 420, 36, 18); g.fillStyle = '#26262b'; g.fill(); V.text(g, '猫　格子', 784, 39, 18, { font: V.FONT.sans, color: '#7a7a82' });
      g.fillStyle = '#3a3a42'; g.beginPath(); g.arc(1820, 31, 18, 0, 7); g.fill(); V.cat.sit(g, 1820, 46, 30, { always: true }, { fill: '#121014', noEyes: true });
      V.text(g, '猫坐进了所有格子', VX, 106, 32, { font: V.FONT.sans, weight: 700, color: '#f2f2f4' });
      V.text(g, '▶ 22.3万　　弹幕 2233　　2026-11-27　　全站排行榜最高第 33 名', VX, 138, 18, { font: V.FONT.sans, color: '#8a8a92' });
      // the video (the film's own last frame) + danmaku + progress bar
      g.drawImage(getVideo(), VX, VY, VW, VH);
      drawDM(g, u);
      const gp = 0.948; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(VX, VY + VH - 5, VW, 5); g.fillStyle = '#4fb3ff'; g.fillRect(VX, VY + VH - 5, VW * gp, 5); g.beginPath(); g.arc(VX + VW * gp, VY + VH - 3, 8 * e, 0, 7); g.fill();
      // control bar: watching count, the input box (it grows to fit the cat), send button
      g.fillStyle = '#1b1b1f'; g.fillRect(VX, BAR, VW, 60);
      V.text(g, '2233 人正在看，已装填 2233 条弹幕', VX + 20, BAR + 37, 18, { font: V.FONT.sans, color: '#8a8a92' });
      const grow = V.E.outBack(V.prog(u, 2.55, 0.45)), ih = V.lerp(38, 178, grow), iy = IB - ih;
      V.rr(g, IX, iy, IW, ih, 8); g.fillStyle = '#2a2a31'; g.fill(); g.strokeStyle = grow > 0.05 ? '#4fb3ff' : '#3a3a42'; g.lineWidth = 2; g.stroke();
      const ph = 1 - V.smooth(2.5, 2.9, u) * 0.55; V.text(g, '发个弹幕吧', IX + 16, IB - 12, 18 * ph, { font: V.FONT.sans, color: '#6d6d75' });
      V.rr(g, IX + IW + 10, IB - 38, 96, 38, 8); g.fillStyle = u > 3.55 && u < 3.75 ? '#7fd3ff' : '#4fb3ff'; g.fill(); V.text(g, '发送', IX + IW + 58, IB - 12, 18, { font: V.FONT.sans, weight: 700, color: '#fff', align: 'center' });
      // actions row
      [['like', '2233', true], ['coin', '2233', u > 4.4], ['fav', '2233', u > 4.6], ['share', '分享', false]].forEach(([k, n, on], i) => { icon(g, k, VX + 20 + i * 150, BAR + 110, on); V.text(g, n, VX + 48 + i * 150, BAR + 118, 22, { font: V.FONT.sans, color: on ? '#4fb3ff' : '#9a9aa3' }); });
      // sidebar: danmaku list + up next (thumbnails of earlier observations)
      const sx = 1400; V.rr(g, sx, VY, 440, 410, 10); g.fillStyle = '#1b1b1f'; g.fill();
      V.text(g, '弹幕列表', sx + 20, VY + 40, 20, { font: V.FONT.sans, weight: 700, color: '#e8e8ea' });
      const list = u > 3.75 ? LIST.concat([['03:16', '喵']]) : LIST; list.slice(-9).forEach(([tm, s], i) => { const mine = s === '喵'; V.text(g, tm, sx + 20, VY + 80 + i * 36, 16, { font: V.FONT.mono, color: '#7a7a82' }); V.text(g, s, sx + 96, VY + 80 + i * 36, 18, { font: V.FONT.sans, color: mine ? '#4fb3ff' : '#c8c8cc', weight: mine ? 700 : 400 }); });
      V.text(g, '接下来播放', sx, VY + 456, 20, { font: V.FONT.sans, weight: 700, color: '#e8e8ea' });
      const T = V.thumbs ? V.thumbs() : []; [['猫坐进了所有格子（加长版）', 9], ['猫是液体　完整实验记录', 14]].forEach(([s, k], i) => { const y = VY + 476 + i * 96; if (T[k]) g.drawImage(T[k], sx, y, 200, 84); V.text(g, s, sx + 214, y + 28, 17, { font: V.FONT.sans, color: '#d8d8dc' }); V.text(g, '22.3万播放', sx + 214, y + 58, 15, { font: V.FONT.sans, color: '#7a7a82' }); });
      // the cat: in the video's subtitle box → steps out → down onto the bar → into the input box
      if (u < WALK0) { V.cat.sit(g, CAT0[0], CAT0[1], CAT0[2], V.cat.move(4.4 + u), { fill: '#121014' }); }
      else if (u < SIT) { const q = (u - WALK0) / (SIT - WALK0), k = V.E.io2(q), x = V.lerp(CAT0[0], CAT1[0], k), y = V.lerp(CAT0[1], CAT1[1], k) - Math.sin(Math.PI * q) * 70, h = V.lerp(CAT0[2], CAT1[2], k); V.cat.walk(g, x, y, h * 0.95, (u - WALK0) * 2.2, {}, { fill: '#121014', eye: '#d6df3f' }); }
      else { const m = V.cat.move(u - SIT); V.cat.sit(g, CAT1[0], CAT1[1] - (1 - m.drop) * 30, CAT1[2], m, { fill: '#121014' }); }
      g.restore();
      // the observation HUD arrives once the page is revealed (picture-area coords)
      if (u > 1.5) { g.save(); g.translate(0, V.LB); V.hud(g, u - 1.5, { ...meta, resultAt: SIT + 0.9 - 1.5 }, {}); g.restore(); }
    },
  };
})();
