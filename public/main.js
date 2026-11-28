/* main.js — timeline + transitions + frame dispatcher. window.renderAt(t) draws film time t; window.renderScene(id,u) draws one scene. */
(function () {
  // cell = where the cat ends up sitting (picture coords) — used by the "dive into the cell" transitions.
  // tr = transition INTO the next scene.
  const TL = (V.TL = [
    { id: 's_intro', dur: 5.8, hud: false },
    { id: 's00_thermal', caps: [['2017年　网友发现', 7.3, 8.55], ['猫会坐进地上任何一个方框', 8.6, 9.9], ['研究人员决定　加大难度', 10.1, 11.9]], dur: 12, sit: 6.0, cell: [760, 380, 400, 330], tr: 'scan', card: { type: '地上的胶带方框', how: '绕一圈　再坐' } },
    { id: 's_egypt', label: ['仿　古埃及墓室壁画', '新王国时期　约公元前 1350 年'], caps: [['研究人员决定　回到四千年前', 0.35, 2.4]], dur: 5, sit: 1.8, cell: [1252, 150, 200, 470], tr: 'iris', card: { type: '王名圈', how: '挤走法老　再坐' } },
    { id: 's_roman', label: ['仿　庞贝“CAVE CANEM”马赛克', '公元 1 世纪　悲剧诗人之家门廊'], push: { at: 2.6, hold: 1.4, f: [960, 560], s: 1.55 }, dur: 6, sit: 1.6, cell: [640, 120, 640, 470], tr: 'mosaic', card: { type: '马赛克边框', how: '一颗一颗　拼进去' } },
    { id: 's_type', label: ['仿　活字印刷', '排字盘与印样'], push: { at: 3.2, hold: 1.0, f: [1420, 352], s: 2.1 }, dur: 6, sit: 1.8, tr: 'iris', card: { type: '排字盘的一格', how: '挤掉铅字　再坐' } },
    { id: 's_medieval', label: ['仿　泥金装饰手抄本', '欧洲　13 世纪前后'], dur: 5, sit: 1.6, cell: [266, 156, 248, 248], tr: 'iris', card: { type: '首字母方框', how: '挤开字母　再坐' } },
    { id: 's02_glass', label: ['仿　哥特式彩色玻璃窗', '欧洲　12—13 世纪'], dur: 5, sit: 1.6, cell: [840, 410, 120, 115], tr: 'flash', card: { type: '花窗铅格', how: '挤进去　再坐' } },
    { id: 's_suzhou', via: [800, 792], exitVia: [1010, 792], label: ['仿　苏州园林花窗', '明清'], dur: 5, sit: 1.8, tr: 'iris', card: { type: '海棠花窗', how: '先看一眼　再坐' } },
    { id: 's_vermeer', label: ['仿　维米尔《倒牛奶的女仆》', '约 1658 年　布面油画'], push: { at: 2.8, hold: 1.3, f: [1062, 690], s: 1.9 }, dur: 6, sit: 2.0, cell: [990, 590, 145, 160], tr: 'iris', card: { type: '黑白格地砖', how: '挑一块黑的　再坐' } },
    { id: 's01_ukiyoe', label: ['仿　浮世绘', '江户时代　木版套色'], labelRight: 1640, entry: 'shadow', dur: 5, sit: 2.4, cell: [960, 240, 220, 180], tr: 'doors', card: { type: '障子纸门的一格', how: '戳破　再坐' } },
    { id: 's03_mondrian', label: ['仿　蒙德里安《红、蓝、黄的构成》', '1930 年　布面油画'], caps: [['研究人员决定　换成现代艺术', 0.35, 2.3]], dur: 5, sit: 2.2, cell: [790, 290, 400, 310], tr: 'roll', card: { type: '红色方块', how: '推开圆形　再坐' } },
    { id: 's_warhol', tr: 'morph', label: ['仿　安迪·沃霍尔的波普版画', '1960 年代　丝网印刷'], dur: 5, sit: 1.6, cell: [967, 408, 462, 380], card: { type: '丝网版画第 7 格', how: '换掉罐头　再坐' } },
    { id: 's04_manga', dur: 5, sit: 0.8, cell: [640, 30, 768, 743], tr: 'shatter', card: { type: '第三格', how: '先看一眼　再睡' } },
    { id: 's_jigsaw', dur: 6, sit: 2.4, tr: 'iris', card: { type: '第 1000 片', how: '自己补上' } },
    { id: 's_crossword', dur: 6, sit: 1.6, cell: [606, 402, 92, 92], tr: 'cells', card: { type: '填字游戏　18 横', how: '坐成一个黑格' } },
    { id: 's_ice', dur: 6.5, sit: 1.5, tr: 'iris', card: { type: '冰格　第 5 格', how: '先看一眼　再流进去' } },
    { id: 's_tetris', caps: [['研究人员决定　把格子做成游戏', 0.3, 2.0]], dur: 5, sit: 2.0, tr: 'pixel', card: { type: '第 20 行的缺口', how: '掉下来　卡住' } },
    { id: 's05_pixel', dur: 5, sit: 3.0, cell: [1672, 176, 144, 144], tr: 'iris', card: { type: '背包道具格', how: '先看一眼　再坐' } },
    { id: 's_mine', hideClip: [268, 156, 1300, 604], entry: 'hide', dur: 4, sit: 1.6, tr: 'iris', card: { type: '扫雷　第 9 行第 14 列', how: '被点开' } },
    { id: 's08_crt', caps: [['研究人员决定　把格子藏进电脑里', 0.3, 1.9]], dur: 4, sit: 1.6, cell: [751, 396, 417, 351], tr: 'crt', card: { type: '命令行输入框', how: '先踩键盘　再坐' } },
    { id: 's06_sheet', dur: 4, sit: 0.8, cell: [214, 396, 330, 300], tr: 'iris', card: { type: '单元格 B7', how: '自动调整列宽' } },
    { id: 's07_metro', dur: 4, sit: 0.8, cell: [840, 300, 240, 240], tr: 'iris', card: { type: '换乘站', how: '先看一眼　再坐' } },
    { id: 's09_manual', via: [[1110, 702], [1330, 300]], exitVia: [[1420, 290], [1560, 702]], hidePoly: [[[1230, 525], [1360, 600], [1360, 420], [1230, 345]], [[1360, 600], [1503, 517.5], [1503, 337.5], [1360, 420]]], dur: 6, sit: 1.6, cell: [1210, 250, 300, 330], tr: 'iris', card: { type: '包装纸箱', how: '跳过第 1–6 步' } },
    { id: 's_zoom', tr: 'morph', caps: [['研究人员决定　开会讨论一下', 0.35, 2.4]], dur: 6, sit: 1.2, cell: [680, 288, 560, 222], card: { type: '视频会议　万里的格', how: '趁他不在　坐进去' } },
    { id: 's_captcha', caps: [['研究人员决定　让电脑来认', 0.3, 2.1]], dur: 7, sit: 1.5, tr: 'iris', card: { type: '验证码　第 8 格', how: '点掉了　又回来' } },
    { id: 's10_xray', entry: 'hide', dur: 6, sit: 2.3, cell: [630, 180, 380, 460], tr: 'iris', card: { type: '行李箱', how: '先过安检　再坐' } },
    { id: 's_tilt', dur: 6, sit: 2.2, tr: 'out', card: { type: '停车位　B-17', how: '抢在车前　再坐' } },
    { id: 's11_sat', caps: [['研究人员决定　从太空找', 0.35, 2.3]], entry: 'hide', dur: 6, sit: 2.6, cell: [830, 305, 260, 190], tr: 'out', card: { type: '农田　第 2233 块', how: '先看一眼　再坐' } },
    { id: 's_film', tr: 'morph', caps: [['研究人员决定　回看录像', 0.35, 2.3]], dur: 6, sit: 2.4, card: { type: '第 28 帧', how: '先看一眼　再坐' } },
    { id: 's12_card', dur: 6, sit: 3.2, tr: 'dissolve', card: { type: '本卡片', how: '先看一眼　再坐' } },
    { id: 's13_sub', dur: 6, sit: 1.6, card: { type: '字幕框', how: '先看一眼　再坐' } },
    { id: 's_danmaku', dur: 7, sit: 2.9, tr: 'dissolve', card: { type: '弹幕输入框', how: '先看一眼　再发一条' } },
    { id: 's14_bar', dur: 8, sit: 3.0, tr: 'stamp', card: { type: '银幕黑边', how: '越界' } },
    { id: 's15_seal', dur: 16, sit: 10.6, tr: 'slow', card: { type: '落款印章', how: '走完全卷　再坐' } },
    { id: 's16_end', dur: 17.5, hud: false },
    { id: 'test', dur: 4, card: { type: '测试' } },
  ]);
  // one-take: where the cat sits in each scene (picture coords: x, bottom y, height), when it arrives, and where it leaves from
  const SPOT = {"s_ice": {"arr": 1.3}, "s_captcha": {"arr": 1.4}, "s_danmaku": {"end": [1012, 775, 150]}, "s00_thermal": {"end": [960, 655, 250]}, "s_egypt": {"spot": [1352, 604, 235], "arr": 1.8}, "s_roman": {"spot": [1050, 478, 280], "arr": 1.6}, "s_type": {"spot": [760, 526, 101], "arr": 1.8}, "s_medieval": {"spot": [412, 398, 228], "arr": 1.6}, "s02_glass": {"spot": [900, 521, 113], "arr": 1.6}, "s_suzhou": {"spot": [905, 636, 178], "arr": 1.8}, "s_vermeer": {"arr": 2.0}, "s01_ukiyoe": {"spot": [1070, 413, 172], "arr": 2.2}, "s03_mondrian": {"spot": [990, 589, 288], "arr": 2.2}, "s_warhol": {"spot": [1198, 766, 297], "arr": 1.6}, "s04_manga": {"spot": [1004, 525, 300], "arr": 0.8}, "s_jigsaw": {"spot": [1086, 643, 230], "arr": 2.4}, "s_crossword": {"spot": [652, 490, 88], "arr": 1.6}, "s_tetris": {"spot": [960, 120, 80], "arr": 0.3, "end": [960, 760, 80]}, "s05_pixel": {"spot": [800, 500, 60], "arr": 0.6, "end": [1744, 308, 120]}, "s_mine": {"spot": [1063, 513, 57], "arr": 1.1}, "s08_crt": {"spot": [960, 740, 330], "arr": 1.6}, "s06_sheet": {"spot": [279, 464, 35], "arr": 0.8, "end": [379, 728, 288]}, "s07_metro": {"spot": [960, 494, 150], "arr": 0.8}, "s09_manual": {"spot": [1374, 500, 220], "arr": 1.6}, "s_zoom": {"spot": [960, 492, 186], "arr": 1.2}, "s10_xray": {"spot": [2150, 640, 330], "arr": 0.7}, "s_tilt": {"arr": 2.2}, "s11_sat": {"spot": [1300, 950, 120], "arr": 1.0}, "s_film": {"spot": [960, 454, 120], "arr": 2.4}, "s12_card": {"spot": [1742, 747, 138], "arr": 3.2}, "s13_sub": {"spot": [960, 733, 70], "arr": 1.6, "end": [960, 733, 239]}, "s14_bar": {"spot": [960, 803, 160], "arr": 2.95}};
  TL.forEach((m) => Object.assign(m, SPOT[m.id] || {}));
  { let n = 0; TL.forEach((m) => { if (m.id !== 's_intro') m.no = ++n; else m.no = 0; if (m.sit != null) m.resultAt = m.sit + 0.9; }); }
  let t0 = 0; for (const m of TL) { m.t0 = t0; m.t1 = t0 + m.dur; t0 += m.dur; } V.DUR = TL.filter((m) => m.id !== 'test').reduce((a, m) => a + m.dur, 0);
  const TRLEN = { iris: 1.0, dive: 1.1, out: 1.1, scan: 0.9, mosaic: 0.9, flash: 0.7, doors: 0.9, roll: 1.0, shatter: 0.9, cells: 0.7, pixel: 0.7, crt: 0.7, dissolve: 0.5, stamp: 1.3, slow: 1.6, morph: 1.3 };

  const cv = document.getElementById('c'); cv.width = V.W; cv.height = V.H;
  const ctx = cv.getContext('2d');
  V.ctx = ctx;
  const pics = [V.canvas(V.PW, V.PH), V.canvas(V.PW, V.PH)];
  const frames = [V.canvas(V.W, V.H), V.canvas(V.W, V.H)];
  const DEP = 0.9, NOWALK = new Set(['s_intro', 's15_seal', 's16_end', 'test']);
  const oneTake = (a, b) => a && b && !NOWALK.has(a.id) && !NOWALK.has(b.id) && a.id !== 's14_bar' && a.id !== 's13_sub';
  const spotOf = (m, which) => { const sc = V.scenes[m.id]; if (which === 'end' && m.end) return m.end; if (m.spot) return m.spot; if (sc && sc.spot) return sc.spot; const [x, y, w, h] = cellOf(m); return [x + w / 2, y + h, h * 0.9]; };
  // documentary camera: a slow push toward where the cat sits (fixed point = the cat, so the one-take stays aligned)
  const NOCAM = new Set(['s_intro', 's_mine', 's12_card', 's13_sub', 's_danmaku', 's14_bar', 's15_seal', 's16_end', 'test']);
  V.cam = (m, u) => { if (!m || NOCAM.has(m.id)) return null; const sp = spotOf(m, 'spot'), k = V.E.io2(V.clamp(u / m.dur)); return { s: 1 + 0.045 * k, fx: sp[0], fy: sp[1] - sp[2] * 0.45 }; };
  V.camPt = (m, u, p) => { const c = V.cam(m, u); return c ? [c.fx + (p[0] - c.fx) * c.s, c.fy + (p[1] - c.fy) * c.s, p[2] * c.s] : p; };
  // film finish: soft bloom on the highlights, a light vignette, fine moving grain
  const bloom = V.canvas(480, 201), bloomG = bloom.getContext('2d');
  const fgrain = (k) => V.gfx('fgrain' + k, 960, 402, (c) => { const img = c.createImageData(960, 402), d = img.data, r = V.rng(101 + k * 17); for (let i = 0; i < d.length; i += 4) { const v = ((r() + r() + r()) / 3) * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } c.putImageData(img, 0, 0); });
  const NOTEX = new Set(['s_danmaku', 'test']);
  const finish = (g, pic, m, t) => { if (NOTEX.has(m.id)) return;
    bloomG.filter = 'blur(3px) brightness(0.85) contrast(2.4)'; bloomG.clearRect(0, 0, 480, 201); bloomG.drawImage(pic, 0, 0, 480, 201); bloomG.filter = 'none';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.13; g.drawImage(bloom, 0, 0, V.PW, V.PH); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); V.vignette(g, 0.18); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.07; g.drawImage(fgrain(Math.floor(t * 24) % 8), 0, 0, V.PW, V.PH); g.restore(); };
  // standard walk-ins: the walking cat stops on the spot and looks (beat one) before the world's own cat sits (beat two)
  const STAND = new Set(['s_egypt', 's_roman', 's_type', 's_medieval', 's02_glass', 's_suzhou', 's_vermeer', 's03_mondrian', 's_warhol', 's_jigsaw', 's_crossword', 's07_metro', 's09_manual', 's_zoom', 's_tilt', 's_film']);
  const standEnd = (m) => (STAND.has(m.id) ? Math.max(m.arr || 0, (m.sit != null ? m.sit : m.arr || 0) + 0.5) : m.arr || 0);
  V.noDropFor = (m) => STAND.has(m.id);
  V.hiddenFor = (m, u) => { const i = TL.indexOf(m); return (oneTake(TL[i - 1], m) && u < standEnd(m)) || (oneTake(m, TL[i + 1]) && u > m.dur - DEP); };
  // the one global cat, walking between worlds (screen coords on the full frame)
  V.gcat = (t) => {
    for (let i = 0; i < TL.length - 1; i++) { const a = TL[i], b = TL[i + 1]; if (!oneTake(a, b)) continue;
      const t0 = a.t1 - DEP, t1 = b.t0 + (b.arr || 0), t2 = b.t0 + standEnd(b); if (t < t0 || t >= t2) continue;
      const P0 = V.camPt(a, a.dur - DEP, spotOf(a, 'end')), P1 = V.camPt(b, b.arr || 0, spotOf(b, 'spot'));
      // path: own end → (a's exit waypoint) → (b's entry waypoint) → b's spot; each waypoint is a point on the ground [x, y]
      const many = (v) => (v ? (Array.isArray(v[0]) ? v : [v]) : []);
      const pts = [P0]; for (const w of many(a.exitVia)) pts.push(V.camPt(a, a.dur - DEP, [w[0], w[1], P0[2]])); for (const w of many(b.via)) pts.push(V.camPt(b, b.arr || 0, [w[0], w[1], P1[2]])); pts.push(P1);
      const seg = []; let tot = 0; for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) + 1; seg.push(d); tot += d; }
      const q = V.clamp((t - t0) / (t1 - t0)), e = V.E.io2(q), standing = t >= t1;
      let sd = e * tot, j = 0; while (j < seg.length - 1 && sd > seg[j]) { sd -= seg[j]; j++; } const f = V.clamp(sd / seg[j]), A = pts[j], B = pts[j + 1];
      const sdx = B[0] - A[0], sdy = B[1] - A[1];
      const amp = pts.length === 2 ? Math.min(90, 30 + Math.abs(sdx) * 0.06) : Math.min(60, 20 + seg[j] * 0.05) + (Math.abs(sdy) > 60 ? Math.abs(sdy) * 0.3 : 0);
      const hop = standing ? 0 : Math.sin(Math.PI * (pts.length === 2 ? q : f)) * amp;
      const x = V.lerp(A[0], B[0], f), yG = V.lerp(A[1], B[1], f), hh = V.lerp(P0[2], P1[2], V.smooth(0.15, 0.95, q));
      const dirX = Math.abs(sdx) > 2 ? sdx : P1[0] - P0[0];
      return { t0, x0: P0[0], y0: V.LB + P0[1], h0: P0[2], yG: V.LB + yG, hop, x, y: V.LB + yG - hop, h: hh, flip: dirX < 0, ph: (e * tot) / ((P0[2] + P1[2]) * 0.42) + i * 0.37, q, b, a, standing, run: tot / (t1 - t0) > 700 };
    }
    return null;
  };
  const drawGcat = (t) => { const g = V.gcat(t); if (!g) return; if (g.b.entry === 'shadow' && t >= g.b.t0 - 0.05) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, V.LB - 200, V.W, V.PH + 200); if (g.b.hideClip && t >= g.b.t0) { const [hx, hy, hw, hh] = g.b.hideClip; ctx.rect(hx, V.LB + hy + hh, hw, -hh); } { const w = t >= g.b.t0 ? g.b : g.a; if (w.hidePoly) for (const poly of w.hidePoly) { poly.forEach((p, k) => { const [px, py] = V.camPt(w, t - w.t0, [p[0], p[1], 1]); k ? ctx.lineTo(px, V.LB + py) : ctx.moveTo(px, V.LB + py); }); ctx.closePath(); } } ctx.clip('evenodd');
    const st = { fill: '#121014', eye: '#d6df3f' }, k = V.E.out3(V.prog(t - g.t0, 0, 0.3));
    // getting up: the walk starts from a crouch and straightens (the scene's own cat crouched just before — see C.move)
    // which world's look: A until the transition, B after, cross-faded through it
    const len = TRLEN[g.a.tr] || 0.6, mix = V.smooth(g.b.t0 - len / 2, g.b.t0 + len / 2, t);
    // contact shadow on the floor (shrinks and fades as the cat hops)
    const sh = V.lerp(V.catCastsShadow(g.a.id) ? 1 : 0, V.catCastsShadow(g.b.id) ? 1 : 0, mix) * (1 - V.clamp(g.hop / 110) * 0.7);
    if (sh > 0.01) { const rx = g.h * 0.42 * (1 - V.clamp(g.hop / 110) * 0.3), gr = ctx.createRadialGradient(g.x, g.yG, 0, g.x, g.yG, rx); gr.addColorStop(0, `rgba(0,0,0,${0.32 * sh})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(g.x, g.yG); ctx.scale(1, 0.16); ctx.translate(-g.x, -g.yG); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(g.x, g.yG, rx, 0, 7); ctx.fill(); ctx.restore(); }
    V.drawStyledCat(ctx, g.x, g.y, (c) => { c.scale(1 + 0.05 * (1 - k), 0.84 + 0.16 * k); V.cat.walk(c, 0, 0, g.h * 0.95, g.ph, { flip: g.flip, always: true }, st); }, g.h, V.catLook(g.a.id), V.catLook(g.b.id), mix, t, g.flip);
    ctx.restore(); };
  const cellOf = (m) => { const sc = V.scenes[m.id]; return (sc && sc.cell) || m.cell || [V.PW / 2 - 150, V.PH / 2 - 120, 300, 240]; };

  // draw one scene (picture + HUD + letterbox + over-bars layer) onto a full-frame canvas
  function drawScene(m, u, t, slot = 0, out = ctx) {
    const sc = V.scenes[m.id], pic = pics[slot], pctx = pic.getContext('2d');
    pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.globalAlpha = 1; pctx.globalCompositeOperation = 'source-over'; pctx.filter = 'none';
    pctx.clearRect(0, 0, V.PW, V.PH);
    const lb = sc && sc.lb ? sc.lb(u) : 1;
    out.setTransform(1, 0, 0, 1, 0, 0); out.globalAlpha = 1; out.globalCompositeOperation = 'source-over'; out.filter = 'none'; out.fillStyle = '#000'; out.fillRect(0, 0, V.W, V.H);
    V.hideCat = V.forceHideCat || V.hiddenFor(m, u);
    V.noDrop = V.noDropFor(m);
    { const pv = TL[TL.indexOf(m) - 1]; V.morphIn = !!(pv && pv.tr === 'morph'); }
    { const nx = TL[TL.indexOf(m) + 1]; V.depIn = nx && oneTake(m, nx) ? u - (m.dur - DEP) : null; }
    if (sc) { pctx.save(); const cam = V.cam(m, u); if (cam) { pctx.translate(cam.fx, cam.fy); pctx.scale(cam.s, cam.s); pctx.translate(-cam.fx, -cam.fy); } sc.draw(pctx, u, m, t); if (m.sit != null && !m.entry && !V.hideCat) { const sp = spotOf(m, 'spot'); V.landFx(pctx, m.id, sp[0], sp[1], sp[2], u - m.sit - 0.62); } pctx.restore(); finish(pctx, pic, m, t); if (!sc.noHud && !V.skipHud) { pctx.save(); V.hud(pctx, u, m, sc.hudStyle || {}); pctx.restore(); } }
    else { pctx.fillStyle = '#333'; pctx.fillRect(0, 0, V.PW, V.PH); V.text(pctx, m.id + ' (todo)', 960, 400, 60, { color: '#fff', align: 'center' }); }
    if (m.caps) { pctx.save(); for (const [txt, c0, c1] of m.caps) { const k = V.smooth(c0, c0 + 0.2, u) * (1 - V.smooth(c1 - 0.2, c1, u)); if (k > 0) V.caption(pctx, txt, k); } pctx.restore(); }
    if (m.push) { const { at, hold, f, s: S } = m.push, k = V.E.io3(V.prog(u, at, 0.5)) * (1 - V.E.io3(V.prog(u, at + 0.5 + hold, 0.4))); if (k > 0) { const sc = V.lerp(1, S, k), fx = f[0], fy = f[1]; const tmp = pics[slot ^ 1].getContext('2d'); tmp.setTransform(1, 0, 0, 1, 0, 0); tmp.clearRect(0, 0, V.PW, V.PH); tmp.drawImage(pic, 0, 0); pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.clearRect(0, 0, V.PW, V.PH); pctx.save(); pctx.translate(V.lerp(fx, V.PW / 2, k * 0.5), V.lerp(fy, V.PH / 2, k * 0.5)); pctx.scale(sc, sc); pctx.translate(-fx, -fy); pctx.drawImage(pics[slot ^ 1], 0, 0); pctx.restore(); } }
    if (m.label) { const k = V.smooth(0.35, 0.8, u) * (1 - V.smooth(3.3, 3.8, u)); if (k > 0) { pctx.save(); V.placard(pctx, m.label[0], m.label[1], k, m.labelRight); pctx.restore(); } }
    if (lb >= 1) out.drawImage(pic, 0, V.LB);
    else { const h = V.lerp(V.H, V.PH, lb), k = h / V.PH, w = V.PW * k; out.drawImage(pic, (V.W - w) / 2, (V.H - h) / 2, w, h); }
    V.bars(out, lb);
    if (sc && sc.over) { out.save(); sc.over(out, u, m, t); out.restore(); }
    V.hideCat = false;
  }

  // a finished full frame (picture + HUD + bars) of another scene, e.g. as the 'video' inside a player
  V.frameOf = (id, u, g, hide = true) => { const m = V.find(id), h = V.hideCat, f = V.forceHideCat; V.forceHideCat = hide; drawScene(m, u, m.t0 + u, 1, g); V.forceHideCat = f; V.hideCat = h; };

  // ---------------- transitions (A, B are full frames; picture occupies y = LB .. LB+PH) ----------------
  const P = { x: 0, y: V.LB, w: V.PW, h: V.PH };
  const clipPic = () => { ctx.beginPath(); ctx.rect(0, V.LB, V.W, V.PH); ctx.clip(); };
  const drawPic = (F, x, y, w, h, a = 1) => { ctx.globalAlpha = a; ctx.drawImage(F, 0, V.LB, V.PW, V.PH, x, y, w, h); ctx.globalAlpha = 1; };
  const T = {};
  // dive: the camera pushes into the cat's cell; the next scene is inside it
  T.dive = (A, B, p, a, b) => {
    const [cx, cy, cw, ch] = cellOf(a), S = Math.max(V.PW / cw, V.PH / ch) * 1.02, e = V.E.io3(p), s = Math.pow(S, e);
    const ccx = cx + cw / 2, ccy = cy + ch / 2, sx = V.lerp(ccx, V.PW / 2, e), sy = V.lerp(ccy, V.PH / 2, e);
    ctx.save(); clipPic();
    drawPic(A, sx - ccx * s, V.LB + sy - ccy * s, V.PW * s, V.PH * s);
    // the cell on screen
    const rx = sx - (ccx - cx) * s, ry = V.LB + sy - (ccy - cy) * s, rw = cw * s, rh = ch * s;
    const k = V.smooth(0.25, 0.75, p); // B fades in inside the cell
    const cover = Math.max(rw / V.PW, rh / V.PH), bw = V.PW * cover, bh = V.PH * cover;
    const f = V.smooth(0.7, 1, p), dx = V.lerp(rx + (rw - bw) / 2, 0, f), dy = V.lerp(ry + (rh - bh) / 2, V.LB, f), dw = V.lerp(bw, V.PW, f), dh = V.lerp(bh, V.PH, f);
    ctx.save(); ctx.beginPath(); ctx.rect(V.lerp(rx, 0, f), V.lerp(ry, V.LB, f), V.lerp(rw, V.PW, f), V.lerp(rh, V.PH, f)); ctx.clip(); drawPic(B, dx, dy, dw, dh, k); ctx.restore();
    ctx.restore();
  };
  // iris: the next world opens in a circle around the walking cat
  T.iris = (A, B, p, a, b) => {
    const g = V.gcat(V.T || 0), cx = g ? g.x : V.W / 2, cy = g ? g.y - g.h * 0.5 : V.LB + V.PH / 2, R = V.E.in2(p) * Math.hypot(V.W, V.PH) * 1.05;
    ctx.drawImage(A, 0, 0); ctx.save(); clipPic(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    if (p > 0.02 && p < 0.98) { ctx.save(); clipPic(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore(); }
  };
  // out: the previous scene shrinks into a cell of the next one (reverse dive)
  T.out = (A, B, p, a, b) => {
    const [cx, cy, cw, ch] = cellOf(b), S = Math.max(V.PW / cw, V.PH / ch) * 1.02, e = V.E.io3(p), s = Math.pow(S, 1 - e);
    const ccx = cx + cw / 2, ccy = cy + ch / 2, sx = V.lerp(V.PW / 2, ccx, e), sy = V.lerp(V.PH / 2, ccy, e);
    ctx.save(); clipPic();
    drawPic(B, sx - ccx * s, V.LB + sy - ccy * s, V.PW * s, V.PH * s);
    const rx = sx - (ccx - cx) * s, ry = V.LB + sy - (ccy - cy) * s, rw = cw * s, rh = ch * s;
    const k = 1 - V.smooth(0.3, 0.8, p), cover = Math.max(rw / V.PW, rh / V.PH);
    ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip(); drawPic(A, rx + (rw - V.PW * cover) / 2, ry + (rh - V.PH * cover) / 2, V.PW * cover, V.PH * cover, k);
    ctx.restore();
  };
  // scan: a thermal scan line sweeps across; behind it, the next scene
  T.scan = (A, B, p) => {
    const x = V.E.io2(p) * (V.W + 80) - 40; ctx.drawImage(A, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, V.LB, Math.max(0, x), V.PH); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    const g = ctx.createLinearGradient(x - 120, 0, x, 0); g.addColorStop(0, 'rgba(255,170,60,0)'); g.addColorStop(1, 'rgba(255,190,90,.45)'); ctx.fillStyle = g; ctx.fillRect(x - 120, V.LB, 120, V.PH);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, V.LB, 3, V.PH);
  };
  // grid of cells flipping to the next scene (size = cell px)
  const cellsT = (A, B, p, seed, cs, edge = true) => {
    ctx.drawImage(A, 0, 0); ctx.save(); clipPic();
    const nx = Math.ceil(V.W / cs), ny = Math.ceil(V.PH / cs);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const d = Math.hypot(i - nx / 2, (j - ny / 2) * 1.6) / Math.hypot(nx / 2, ny * 0.8), th = d * 0.6 + V.hash(i * 31 + j * 7 + seed) * 0.25;
      const k = V.clamp((p - th) / 0.18); if (k <= 0) continue;
      const x = i * cs, y = V.LB + j * cs, e = V.E.outBack(k), w = cs * e, h = cs * e;
      ctx.drawImage(B, x + (cs - w) / 2, y + (cs - h) / 2, w, h, x + (cs - w) / 2, y + (cs - h) / 2, w, h);
      if (edge && k < 1) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.strokeRect(x + (cs - w) / 2, y + (cs - h) / 2, w, h); }
    }
    ctx.restore();
  };
  T.cells = (A, B, p, a, b) => cellsT(A, B, p, b.no, 120);
  // mosaic: tesserae scatter and resettle (small cells with random order + jitter)
  T.mosaic = (A, B, p, a, b) => {
    ctx.drawImage(A, 0, 0); ctx.save(); clipPic(); const cs = 24;
    for (let y = V.LB; y < V.LB + V.PH; y += cs) for (let x = 0; x < V.W; x += cs) { const h = V.hash(x * 0.13 + y * 0.71), k = V.clamp((p - h * 0.75) / 0.25); if (k <= 0) continue; const j = (1 - k) * 30, ox = (V.hash(x + y) - 0.5) * j, oy = (V.hash(x - y) - 0.5) * j; ctx.drawImage(B, x, y, cs, cs, x + ox, y + oy, cs, cs); }
    ctx.restore();
  };
  // flash: the coloured light blooms to white, then settles into the next scene
  T.flash = (A, B, p) => { ctx.drawImage(p < 0.5 ? A : B, 0, 0); const w = Math.sin(Math.PI * p); ctx.save(); clipPic(); ctx.fillStyle = `rgba(255,248,226,${w * 0.95})`; ctx.fillRect(0, V.LB, V.W, V.PH); ctx.restore(); };
  // doors: the shoji slides open from the middle
  T.doors = (A, B, p) => { const e = V.E.io3(p), half = V.W / 2, off = e * half; ctx.drawImage(B, 0, 0); ctx.save(); clipPic(); ctx.drawImage(A, 0, V.LB, half, V.PH, -off, V.LB, half, V.PH); ctx.drawImage(A, half, V.LB, half, V.PH, half + off, V.LB, half, V.PH); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(half - off - 14, V.LB, 14, V.PH); ctx.fillRect(half + off, V.LB, 14, V.PH); ctx.restore(); };
  // roll: the pushed blue disc rolls across and the next scene is painted behind it
  T.roll = (A, B, p) => { const R = 150, x = -R + V.E.io2(p) * (V.W + 2 * R), y = V.LB + V.PH - R - 40; ctx.drawImage(A, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, V.LB, Math.max(0, x), V.PH); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.rotate(x / R); ctx.fillStyle = '#1f3e8c'; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.fillStyle = '#f2c418'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -0.4, 0.9); ctx.fill(); ctx.restore(); };
  // shatter: the page breaks into jigsaw-ish shards that fall away
  T.shatter = (A, B, p) => { ctx.drawImage(B, 0, 0); ctx.save(); clipPic(); const cs = 160; for (let y = V.LB; y < V.LB + V.PH; y += cs) for (let x = 0; x < V.W; x += cs) { const h = V.hash(x * 0.7 + y * 0.3), k = V.clamp((p - h * 0.4) / 0.6); if (k >= 1) continue; const fall = V.E.in2(k) * 900, rot = (h - 0.5) * 2 * k; ctx.save(); ctx.globalAlpha = 1 - V.smooth(0.7, 1, k); ctx.translate(x + cs / 2 + (h - 0.5) * 200 * k, y + cs / 2 + fall); ctx.rotate(rot); ctx.drawImage(A, x, y, cs, cs, -cs / 2, -cs / 2, cs, cs); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 2; ctx.strokeRect(-cs / 2, -cs / 2, cs, cs); ctx.restore(); } ctx.restore(); };
  // pixel: pixelate out, pixelate in
  const tmp = V.canvas(V.W, V.H);
  T.pixel = (A, B, p) => { const F = p < 0.5 ? A : B, k = 1 - Math.abs(p - 0.5) * 2, n = Math.max(1, Math.round(V.lerp(1, 48, Math.pow(k, 1.5)))); const g = tmp.getContext('2d'), w = Math.ceil(V.W / n), h = Math.ceil(V.H / n); g.imageSmoothingEnabled = true; g.clearRect(0, 0, w, h); g.drawImage(F, 0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, 0, w, h, 0, 0, V.W, V.H); ctx.imageSmoothingEnabled = true; V.bars(ctx, 1); };
  // crt: the tube switches off (collapse to a line, then a dot), next scene fades up
  T.crt = (A, B, p) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V.W, V.H); if (p < 0.55) { const q = p / 0.55, sy = Math.max(0.004, 1 - V.E.in2(Math.min(1, q * 1.6))), sx = q > 0.62 ? Math.max(0.002, 1 - V.E.in2((q - 0.62) / 0.38)) : 1; const w = V.W * sx, h = V.PH * sy; ctx.drawImage(A, 0, V.LB, V.W, V.PH, (V.W - w) / 2, V.LB + (V.PH - h) / 2, w, h); ctx.fillStyle = `rgba(200,255,210,${q})`; ctx.fillRect((V.W - w) / 2, V.LB + (V.PH - h) / 2, w, Math.max(2, h)); } else { const q = (p - 0.55) / 0.45; ctx.globalAlpha = V.E.out2(q); ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; if (q < 0.4) { ctx.fillStyle = `rgba(220,255,225,${1 - q / 0.4})`; ctx.beginPath(); ctx.arc(V.W / 2, V.LB + V.PH / 2, 6, 0, 7); ctx.fill(); } } };
  // ---- grid relay: the cells of one world fly into the cells of the next, their contents cross-fading in flight
  const camRect = (m, u, r) => { const c = V.cam(m, u); return c ? [c.fx + (r[0] - c.fx) * c.s, c.fy + (r[1] - c.fy) * c.s, r[2] * c.s, r[3] * c.s] : r; };
  const MORPH = {
    's_warhol>s04_manga': (a) => { const cols = 4, gw = 14, pw = (V.PW - gw * 5) / 4, ph = (V.PH - gw * 3) / 2, cell = (i) => camRect(a, a.dur, [gw + (i % cols) * (pw + gw), gw + Math.floor(i / cols) * (ph + gw), pw, ph]);
      const PN = V.scenes.s04_manga.panels; return [[3, 0], [7, 1], [6, 2], [0, 3], [4, 4]].map(([i, j]) => [cell(i), [PN[j].x, PN[j].y, PN[j].w, PN[j].h]]).concat([1, 2, 5].map((i) => [cell(i), null])); },
    's_zoom>s_captcha': (a) => { const tw = 560, th = 222, gx = 14, x0 = (V.PW - (3 * tw + 2 * gx)) / 2, y0 = 52, cell = (i) => camRect(a, a.dur, [x0 + (i % 3) * (tw + gx), y0 + Math.floor(i / 3) * (th + gx), tw, th]);
      const map = [0, 1, 2, 3, 7, 5, 6, 4, 8]; return map.map((j, i) => [cell(i), V.scenes.s_captcha.tileRect(j)]); },
    's_film>s12_card': (a) => { const T = V.thumbs(); return V.filmFrames(a.dur).map((f) => [camRect(a, a.dur, f.r), V.archiveSlot(f.id === -1 ? T.length - 1 : f.id)]); },
  };
  const hudBuf = V.canvas(V.PW, V.PH);
  T.morph = (A, B, p, a, b) => {
    const pairs = (MORPH[a.id + '>' + b.id] || (() => []))(a), n = pairs.length;
    ctx.drawImage(A, 0, 0); ctx.globalAlpha = V.smooth(0.3, 0.8, p); ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1;
    ctx.save(); clipPic(); ctx.fillStyle = `rgba(0,0,0,${0.28 * Math.sin(Math.PI * p)})`; ctx.fillRect(0, V.LB, V.W, V.PH); ctx.restore();
    ctx.save(); clipPic();
    pairs.forEach(([ra, rb], i) => {
      const d = (i / Math.max(1, n)) * 0.25, e = V.E.io3(V.clamp((p - d) / 0.62));
      if (!rb) { if (e >= 1) return; const k = 1 - e; ctx.globalAlpha = k; ctx.drawImage(A, ra[0], V.LB + ra[1], ra[2], ra[3], ra[0] + ra[2] * (1 - k) / 2, V.LB + ra[1] + ra[3] * (1 - k) / 2, ra[2] * k, ra[3] * k); ctx.globalAlpha = 1; return; }
      const r = [V.lerp(ra[0], rb[0], e), V.lerp(ra[1], rb[1], e), V.lerp(ra[2], rb[2], e), V.lerp(ra[3], rb[3], e)], lift = Math.sin(Math.PI * e);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30 * lift; ctx.shadowOffsetY = 14 * lift;
      ctx.drawImage(A, ra[0], V.LB + ra[1], ra[2], ra[3], r[0], V.LB + r[1], r[2], r[3]); ctx.restore();
      const kb = V.smooth(0.3, 0.75, e); if (kb > 0) { ctx.globalAlpha = kb; ctx.drawImage(B, rb[0], V.LB + rb[1], rb[2], rb[3], r[0], V.LB + r[1], r[2], r[3]); ctx.globalAlpha = 1; }
      if (lift > 0.05) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * lift})`; ctx.lineWidth = 2; ctx.strokeRect(r[0], V.LB + r[1], r[2], r[3]); }
    });
    ctx.restore();
    // the HUDs are kept out of the flying cells (so the observation number never doubles) and cross-fade on top
    for (const [m, al] of [[a, 1 - V.smooth(0.15, 0.45, p)], [b, V.smooth(0.55, 0.85, p)]]) { if (al <= 0) continue; const g = hudBuf.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, V.PW, V.PH); const sc = V.scenes[m.id]; if (sc && !sc.noHud) V.hud(g, (V.T || 0) - m.t0, m, sc.hudStyle || {}); ctx.globalAlpha = al; ctx.drawImage(hudBuf, 0, V.LB); ctx.globalAlpha = 1; }
  };
  T.dissolve = (A, B, p) => { ctx.drawImage(A, 0, 0); ctx.globalAlpha = V.smooth(0, 1, p); ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; };
  T.slow = T.dissolve;
  // stamp: in the dark, a red seal thuds down; the scroll unrolls from it
  T.stamp = (A, B, p) => {
    ctx.drawImage(A, 0, 0); const k = V.smooth(0, 0.3, p); ctx.save(); clipPic(); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, V.LB, V.W, V.PH); ctx.restore();
    const hit = V.prog(p, 0.3, 0.12), S = 130, s = V.lerp(2.2, 1, V.E.in2(hit)), cx = V.W / 2, cy = V.LB + V.PH / 2;
    if (p > 0.3 && p < 0.75) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, hit * 2); ctx.fillStyle = '#b8291f'; ctx.fillRect(-S / 2, -S / 2, S, S); ctx.fillStyle = 'rgb(236,228,208)'; V.cat.sit(ctx, 0, S / 2 - 10, S * 0.82, { wrap: 1, always: true }, { fill: 'rgb(236,228,208)', noEyes: true }); ctx.restore(); }
    if (p > 0.55) { const q = V.E.io3(V.prog(p, 0.55, 0.45)), w = V.W * q; ctx.save(); ctx.beginPath(); ctx.rect(cx - w / 2, V.LB, w, V.PH); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); }
  };

  V.find = (id) => TL.find((m) => m.id === id);
  V.spotOf = (m, k) => spotOf(m, k);
  window.renderScene = (id, u) => { const m = V.find(id); drawScene(m, u, m.t0 + u); };
  window.renderAt = (t) => {
    V.T = t;
    const i = Math.max(0, TL.findIndex((s) => t >= s.t0 && t < s.t1)), m = TL[i];
    let a = null, b = null;
    const L = (x) => TRLEN[x.tr] || 0.6;
    if (i < TL.length - 1 && m.tr && t > m.t1 - L(m) / 2) { a = m; b = TL[i + 1]; }
    else if (i > 0 && TL[i - 1].tr && t < m.t0 + L(TL[i - 1]) / 2) { a = TL[i - 1]; b = m; }
    if (!a || a.id === 'test' || b.id === 'test') { drawScene(m, t - m.t0, t); drawGcat(t); return; }
    const len = L(a), p = V.clamp((t - (b.t0 - len / 2)) / len);
    const fA = frames[0].getContext('2d'), fB = frames[1].getContext('2d');
    V.skipHud = a.tr === 'morph'; drawScene(a, t - a.t0, t, 0, fA); drawScene(b, t - b.t0, t, 1, fB); V.skipHud = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V.W, V.H);
    (T[a.tr] || T.dissolve)(frames[0], frames[1], p, a, b);
    drawGcat(t);
  };
  window.renderTransition = (id, p) => { const i = TL.findIndex((m) => m.id === id), a = TL[i], b = TL[i + 1]; const t = b.t0 - L0(a) / 2 + p * L0(a); window.renderAt(t); };
  const L0 = (x) => TRLEN[x.tr] || 0.6;
  window.__ready = true;
})();
