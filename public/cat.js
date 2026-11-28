/* cat.js — the one black cat. Geometry in unit coords (height ≈ 1, origin = bottom centre, y up is negative),
 * returned as Path2D scaled to px. Every style renders these same shapes its own way.
 * Poses: sit (front), loaf (front), curl (top view), lie (side, long), side (profile sit), walk (profile)
 * The signature two-beat move: LOOK (head tilt, "meow") then SIT (drop in, tail wraps, "purr").
 */
(function () {
  const C = (V.cat = {});
  C.EYE = '#d6df3f'; C.EYE2 = '#9fb52a'; C.BLACK = '#121014';

  function P(cmds, s, ox = 0, oy = 0, mx = 1) {
    // cmds: array of ['M',x,y] ['L',x,y] ['C',x1,y1,x2,y2,x,y] ['Q',x1,y1,x,y] ['Z']
    const p = new Path2D();
    const X = (x) => ox + x * s * mx, Y = (y) => oy + y * s;
    for (const c of cmds) {
      if (c[0] === 'M') p.moveTo(X(c[1]), Y(c[2]));
      else if (c[0] === 'L') p.lineTo(X(c[1]), Y(c[2]));
      else if (c[0] === 'C') p.bezierCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4]), X(c[5]), Y(c[6]));
      else if (c[0] === 'Q') p.quadraticCurveTo(X(c[1]), Y(c[2]), X(c[3]), Y(c[4]));
      else if (c[0] === 'Z') p.closePath();
    }
    return p;
  }

  // ---- front sit. head tilt via o.tilt (radians), drop (0..1 sinks body), ears ----
  C.sitCmds = (o = {}) => {
    const q = o.squash || 0, w = 1 + q * 0.12, top = -0.6 + q * 0.05;
    return [
      ['M', -0.3 * w, 0],
      ['C', -0.38 * w, -0.05, -0.37 * w, -0.25, -0.27 * w, -0.33],
      ['C', -0.2 * w, -0.4, -0.17 * w, -0.48, -0.15 * w, top],
      ['L', 0.15 * w, top],
      ['C', 0.17 * w, -0.48, 0.2 * w, -0.4, 0.27 * w, -0.33],
      ['C', 0.37 * w, -0.25, 0.38 * w, -0.05, 0.3 * w, 0],
      ['Z'],
    ];
  };
  C.sitCmdsQ = (o = {}) => {
    const q = o.squash || 0, w = 1 + q * 0.12, top = -0.48 + q * 0.04;
    return [['M', -0.31 * w, 0], ['C', -0.43 * w, -0.03, -0.42 * w, -0.24, -0.29 * w, -0.33], ['C', -0.22 * w, -0.39, -0.2 * w, -0.44, -0.17 * w, top],
      ['L', 0.17 * w, top], ['C', 0.2 * w, -0.44, 0.22 * w, -0.39, 0.29 * w, -0.33], ['C', 0.42 * w, -0.24, 0.43 * w, -0.03, 0.31 * w, 0], ['Z']];
  };
  // inner detail lines (front legs, haunch) for line-based styles
  C.sitDetail = () => [
    [[-0.075, -0.4], [-0.085, -0.2], [-0.09, -0.01]],
    [[0.075, -0.4], [0.085, -0.2], [0.09, -0.01]],
    [[-0.2, -0.3], [-0.16, -0.18], [-0.15, -0.02]],
    [[0.2, -0.3], [0.16, -0.18], [0.15, -0.02]],
  ];
  C.headCmds = () => [
    ['M', -0.2, -0.0],
    ['C', -0.23, -0.07, -0.22, -0.14, -0.19, -0.18],
    ['L', -0.17, -0.34], // left ear outer up to tip
    ['L', -0.07, -0.24],
    ['C', -0.03, -0.255, 0.03, -0.255, 0.07, -0.24],
    ['L', 0.17, -0.34],
    ['L', 0.19, -0.18],
    ['C', 0.22, -0.14, 0.23, -0.07, 0.2, -0.0],
    ['C', 0.15, 0.08, -0.15, 0.08, -0.2, -0.0],
    ['Z'],
  ];
  // Q head: wider cheeks, shorter ears with soft tips (walking cat)
  C.headQ = () => [
    ['M', -0.24, -0.02], ['C', -0.275, -0.12, -0.255, -0.22, -0.2, -0.27],
    ['L', -0.205, -0.385], ['Q', -0.2, -0.42, -0.17, -0.4], ['L', -0.08, -0.33],
    ['C', -0.03, -0.345, 0.03, -0.345, 0.08, -0.33],
    ['L', 0.17, -0.4], ['Q', 0.2, -0.42, 0.205, -0.385], ['L', 0.2, -0.27],
    ['C', 0.255, -0.22, 0.275, -0.12, 0.24, -0.02], ['C', 0.18, 0.08, -0.18, 0.08, -0.24, -0.02], ['Z']];
  C.tailSit = (o = {}) => {
    // tail wrap around front of feet; wrap 0..1 (0 = tail straight out behind-right, 1 = fully wrapped)
    const w = o.wrap == null ? 1 : o.wrap;
    const tip = [V.lerp(0.55, -0.26, w), V.lerp(-0.35, -0.06, w)];
    return V.bez([0.27, -0.04], [V.lerp(0.45, 0.28, w), V.lerp(-0.1, 0.0, w)], [V.lerp(0.6, -0.05, w), V.lerp(-0.25, 0.0, w)], tip, 30);
  };

  /** draw the front-sitting cat with a renderer. r = { body(path), head(path), tail(pts,width), eyes(lx,ly,rx,ry,r) }
   * x,y = bottom centre px, s = height px. o.tilt head tilt, o.look 0..1 (eyes shift), o.blink, o.squash, o.wrap */
  C.sit = (ctx, x, y, s, o = {}, style = {}) => {
    const body = P(C.Q ? C.sitCmdsQ(o) : C.sitCmds(o), s, x, y);
    const headY = y + ((C.Q ? -0.5 : -0.64) + (o.squash || 0) * 0.05) * s;
    ctx.save();
    const fill = style.fill || C.BLACK;
    // tail behind? draw after body (in front of feet)
    ctx.fillStyle = fill;
    if (style.body) style.body(body); else ctx.fill(body);
    if (style.detail) style.detail(C.sitDetail().map((l) => l.map((p) => [x + p[0] * s, y + p[1] * s])));
    // head
    ctx.save(); ctx.translate(x, headY); ctx.rotate(o.tilt || 0);
    const hk = C.Q ? 1.15 : 1, head = P(C.Q ? C.headQ() : C.headCmds(), s * hk, 0, 0);
    if (style.head) style.head(head); else ctx.fill(head);
    if (!style.noEyes) { if (C.Q) C.eyesQ(ctx, 0, -0.11 * s * hk, s * hk * 1.0, o, style); else C.eyes(ctx, 0, -0.08 * s, s, o, style); }
    ctx.restore();
    // tail
    const tp = C.tailSit(o).map((p) => [x + p[0] * s, y + p[1] * s]);
    if (style.tail) style.tail(tp, s * 0.075); else { ctx.fillStyle = fill; V.brushStroke(ctx, tp, s * 0.075, { taper: [0.05, 0.35], min: 0.35 }); }
    ctx.restore();
    return { body, headY };
  };
  // Q eyes: big round irises, round pupils, two glints; blink = happy arcs. s = head scale
  C.eyesQ = (ctx, cx, cy, s, o = {}, style = {}) => {
    if (style.noEyes) return; const TAU = Math.PI * 2, ex = 0.105 * s, lk = (o.look || 0) * 0.016 * s, ec = style.eye || C.EYE;
    for (const sx of [-1, 1]) { const x = cx + sx * ex;
      if (o.blink) { ctx.strokeStyle = ec; ctx.lineWidth = 0.012 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, cy + 0.012 * s, 0.04 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); continue; }
      ctx.fillStyle = ec; ctx.beginPath(); ctx.ellipse(x, cy, 0.058 * s, 0.054 * s, 0, 0, TAU); ctx.fill();
      if (style.noPupil) continue;
      const pr = o.dilate ? 0.042 : 0.03; ctx.fillStyle = style.pupil || '#0b0a0c'; ctx.beginPath(); ctx.ellipse(x + lk, cy + 0.004 * s, pr * s, 0.04 * s, 0, 0, TAU); ctx.fill();
      if (style.glint !== false) { ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(x + lk - 0.012 * s, cy - 0.016 * s, 0.012 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + lk + 0.012 * s, cy + 0.017 * s, 0.006 * s, 0, TAU); ctx.fill(); } }
  };
  C.Q = false;
  C.eyes = (ctx, cx, cy, s, o = {}, style = {}) => {
    if (style.noEyes) return;
    const dx = 0.085 * s, rw = 0.042 * s, rh = (o.blink ? 0.004 : 0.03) * s, look = (o.look || 0) * 0.012 * s;
    for (const sx of [-1, 1]) {
      ctx.fillStyle = style.eye || C.EYE;
      ctx.beginPath(); ctx.ellipse(cx + sx * dx + look, cy, rw, rh, sx * -0.18, 0, Math.PI * 2); ctx.fill();
      if (!o.blink && !style.noPupil) {
        ctx.fillStyle = style.pupil || '#0a0a0a';
        ctx.beginPath(); ctx.ellipse(cx + sx * dx + look * 1.6, cy, rw * (o.dilate ? 0.55 : 0.22), rh * 0.95, 0, 0, Math.PI * 2); ctx.fill();
        if (style.glint !== false) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(cx + sx * dx + look - rw * 0.35, cy - rh * 0.35, rw * 0.16, 0, Math.PI * 2); ctx.fill(); }
      }
    }
  };

  // ---- loaf (front): wide rounded body, head on top, no legs ----
  C.loaf = (ctx, x, y, s, o = {}, style = {}) => {
    const body = P([
      ['M', -0.45, 0], ['C', -0.52, -0.05, -0.52, -0.3, -0.4, -0.38], ['C', -0.3, -0.45, 0.3, -0.45, 0.4, -0.38],
      ['C', 0.52, -0.3, 0.52, -0.05, 0.45, 0], ['Z']], s, x, y);
    ctx.save(); ctx.fillStyle = style.fill || C.BLACK;
    if (style.body) style.body(body); else ctx.fill(body);
    ctx.save(); ctx.translate(x + (o.hx || 0) * s, y - 0.42 * s); ctx.rotate(o.tilt || 0);
    const hk = C.Q ? 1.12 : 1, head = P(C.Q ? C.headQ() : C.headCmds(), s * hk, 0, 0);
    if (style.head) style.head(head); else ctx.fill(head);
    if (C.Q) C.eyesQ(ctx, 0, -0.11 * s * hk, s * hk, o, style); else C.eyes(ctx, 0, -0.08 * s, s, o, style);
    ctx.restore(); ctx.restore();
    return { body };
  };

  // ---- curl (top view): body ring, head tucked at angle a, tail wraps ----
  C.curl = (ctx, x, y, r, o = {}, style = {}) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = style.fill || C.BLACK;
    const body = new Path2D(); body.ellipse(0, 0, r, r * 0.9, 0, 0, Math.PI * 2);
    if (style.body) style.body(body); else ctx.fill(body);
    // head (top view) on the rim, ears poking out past the body
    const ha = o.headA == null ? 0.7 : o.headA, hd = r * 0.8, hx = Math.cos(ha) * hd, hy = Math.sin(ha) * hd * 0.9, hs = r;
    const head = new Path2D();
    head.ellipse(hx, hy, hs * 0.3, hs * 0.27, ha, 0, Math.PI * 2);
    const rx = Math.cos(ha), ry = Math.sin(ha), tx = -ry, ty = rx;
    const ear = (sd) => { const bx = hx + rx * hs * 0.16 + tx * sd * hs * 0.13, by = hy + ry * hs * 0.16 + ty * sd * hs * 0.13;
      head.moveTo(bx - tx * hs * 0.09, by - ty * hs * 0.09); head.lineTo(bx + rx * hs * 0.24 + tx * sd * hs * 0.06, by + ry * hs * 0.24 + ty * sd * hs * 0.06); head.lineTo(bx + tx * hs * 0.09, by + ty * hs * 0.09); head.closePath(); };
    ear(-1); ear(1);
    if (style.head) style.head(head); else ctx.fill(head);
    // tail around rim
    const tp = []; for (let i = 0; i <= 28; i++) { const a = ha + 0.5 + i / 28 * 2.4; const rr = r * (0.98 - i / 28 * 0.1); tp.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.9]); }
    if (style.tail) style.tail(tp, r * 0.2); else V.brushStroke(ctx, tp, r * 0.2, { taper: [0.05, 0.4], min: 0.3 });
    if (o.eyes) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha + Math.PI / 2); C.eyes(ctx, 0, -hs * 0.02, hs * 0.85, { blink: o.blink }, style); ctx.restore(); }
    ctx.restore();
  };

  // ---- profile sit (facing right). mx=-1 to face left ----
  C.sideCmds = () => [
    ['M', -0.32, 0],
    ['C', -0.42, -0.02, -0.44, -0.24, -0.34, -0.36],     // haunch
    ['C', -0.24, -0.5, -0.08, -0.6, 0.02, -0.64],          // back up to neck
    ['L', 0.0, -0.74],                                     // back of head
    ['L', 0.02, -0.9], ['L', 0.09, -0.8],                  // ear 1
    ['L', 0.14, -0.82], ['L', 0.17, -0.94], ['L', 0.21, -0.79], // ear 2
    ['C', 0.25, -0.75, 0.29, -0.71, 0.3, -0.67],           // forehead/nose
    ['L', 0.27, -0.64], ['C', 0.24, -0.6, 0.19, -0.58, 0.15, -0.58], // chin
    ['C', 0.14, -0.45, 0.13, -0.3, 0.14, -0.04],           // chest down front leg
    ['L', 0.2, -0.02], ['L', 0.2, 0], ['Z'],
  ];
  C.side = (ctx, x, y, s, o = {}, style = {}) => {
    const mx = o.flip ? -1 : 1;
    const body = P(C.sideCmds(), s, x, y, mx);
    ctx.save(); ctx.fillStyle = style.fill || C.BLACK;
    if (style.body) style.body(body); else ctx.fill(body);
    const tw = o.wrap == null ? 1 : o.wrap;
    const tp = V.bez([-0.3, -0.04], [-0.5, 0.02], [V.lerp(-0.5, -0.1, tw), 0.03], [V.lerp(-0.62, 0.12, tw), V.lerp(-0.25, -0.01, tw)], 26).map((p) => [x + p[0] * s * mx, y + p[1] * s]);
    if (style.tail) style.tail(tp, s * 0.07); else V.brushStroke(ctx, tp, s * 0.07, { taper: [0.05, 0.4], min: 0.35 });
    if (!style.noEyes) { ctx.fillStyle = style.eye || C.EYE; ctx.beginPath(); ctx.ellipse(x + 0.205 * s * mx, y - 0.725 * s, 0.022 * s, 0.017 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    return { body };
  };

  // ---- lie (side, long, facing right): for frames, bars, panels. o.tailDrop 0..1 = tail hangs down off edge ----
  C.lie = (ctx, x, y, s, o = {}, style = {}) => {
    const mx = o.flip ? -1 : 1;
    const body = P([
      ['M', -0.62, 0], ['C', -0.72, -0.02, -0.74, -0.2, -0.6, -0.26], ['C', -0.4, -0.33, 0.1, -0.33, 0.3, -0.27],
      ['L', 0.34, -0.36], ['L', 0.36, -0.5], ['L', 0.42, -0.42], ['L', 0.47, -0.43], ['L', 0.52, -0.53], ['L', 0.54, -0.39],
      ['C', 0.6, -0.34, 0.63, -0.28, 0.6, -0.22], ['C', 0.57, -0.17, 0.5, -0.16, 0.46, -0.16],
      ['C', 0.55, -0.1, 0.66, -0.05, 0.72, -0.02], ['L', 0.72, 0], ['Z']], s, x, y, mx);
    ctx.save(); ctx.fillStyle = style.fill || C.BLACK;
    if (style.body) style.body(body); else ctx.fill(body);
    const d = o.tailDrop || 0;
    const tp = V.bez([-0.6, -0.08], [-0.85, -0.05], [V.lerp(-1.0, -0.8, d), V.lerp(-0.1, 0.3, d)], [V.lerp(-1.15, -0.82, d), V.lerp(-0.25, 0.6, d)], 26).map((p) => [x + p[0] * s * mx, y + p[1] * s]);
    if (style.tail) style.tail(tp, s * 0.07); else V.brushStroke(ctx, tp, s * 0.07, { taper: [0.05, 0.4], min: 0.35 });
    if (!style.noEyes) { ctx.fillStyle = style.eye || C.EYE; for (const ex of [0.5, 0.56]) { ctx.beginPath(); ctx.ellipse(x + ex * s * mx, y - 0.3 * s, 0.018 * s, o.blink ? 0.003 * s : 0.013 * s, 0, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
    return { body };
  };

  // ---- walk (profile, facing right), phase p 0..1 ----
  // ---- walk v3 (Q 版): big round head = the sitting cat's head ×1.35, egg body, four stubby legs in a bouncy trot,
  // a thick question-mark tail. p = gait cycles (cadence ×1.5 so the short legs don't skate) ----
  C.walkQ = (ctx, x, y, s, p = 0, o = {}, style = {}) => {
    const mx = o.flip ? -1 : 1, X = (u) => x + u * s * mx, Y = (v) => y + v * s, TAU = Math.PI * 2, q = p * 1.5;
    const fill = style.fill || C.BLACK;
    const hop = Math.abs(Math.sin(q * TAU)), lift = hop * 0.035, sq = 1 - 0.06 * (1 - hop);  // bounce: up between steps, squash on contact
    const LEG = 0.15, LW = 0.105;
    const leg = (hx, ph, far) => { const a = Math.sin((q + ph) * TAU), ang = a * 0.36, up = Math.max(0, Math.cos((q + ph) * TAU)) * 0.03;
      ctx.save(); ctx.translate(X(hx), Y(-LEG - lift - up)); ctx.rotate(ang * mx);
      const pth = new Path2D(); pth.roundRect(-LW / 2 * s, -0.04 * s, LW * s, (LEG + 0.04) * s, [LW * 0.35 * s, LW * 0.35 * s, LW * 0.5 * s, LW * 0.5 * s]);
      if (style.body) style.body(pth); else ctx.fill(pth);
      if (far && !style.body && !style.tail) { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill(pth); ctx.fillStyle = fill; }
      ctx.restore(); };
    ctx.save(); ctx.fillStyle = fill;
    // far legs (diagonal trot: near-fore with far-hind, far-fore with near-hind)
    leg(0.17, 0.5, true); leg(-0.13, 0, true);
    // tail: short, fat, up and curled — wags with the step
    const w1 = Math.sin(q * TAU) * 0.05, w2 = Math.sin(q * TAU - 1.1) * 0.07;
    const tp = V.bez([-0.25, -0.3 - lift], [-0.42, -0.34], [-0.44 + w1, -0.56], [-0.36 + w2, -0.64], 16).concat(V.bez([-0.36 + w2, -0.64], [-0.32 + w2, -0.68], [-0.26 + w2, -0.66], [-0.28 + w2, -0.6], 8).slice(1)).map((t) => [X(t[0]), Y(t[1])]);
    if (style.tail) style.tail(tp, s * 0.09); else V.brushStroke(ctx, tp, s * 0.095, { taper: [0.02, 0.2], min: 0.6 });
    // egg body
    const body = new Path2D(); body.ellipse(X(-0.03), Y(-0.29 - lift), 0.27 * s / sq * 0.98, 0.16 * s * sq, 0, 0, TAU);
    if (style.body) style.body(body); else ctx.fill(body);
    // near legs
    leg(0.12, 0, false); leg(-0.18, 0.5, false);
    // the head: big, round, both eyes to camera, bobbing a beat behind the body
    const hb = Math.abs(Math.sin(q * TAU - 0.5)) * 0.03, blink = V.fract(p * 0.37 + (o.seed || 0)) < 0.035, hk = 1.12;
    ctx.save(); ctx.translate(X(0.19), Y(-0.43 - lift * 0.6 - hb)); ctx.rotate(mx * (0.05 * Math.sin(q * TAU) - 0.04));
    const head = P(C.headQ(), s * hk, 0, 0, 1);
    if (style.body) style.body(head); else ctx.fill(head);
    C.eyesQ(ctx, 0.012 * s * mx, -0.11 * s * hk, s * hk * 1.15, { look: mx * 0.9, blink }, style);
    ctx.restore();
    ctx.restore();
  };
  C.walk = (ctx, x, y, s, p = 0, o = {}, style = {}) => {
    const mx = o.flip ? -1 : 1, X = (u) => x + u * s * mx, Y = (v) => y + v * s, TAU = Math.PI * 2;
    const fill = style.fill || C.BLACK;
    const bob = 0.014 * Math.cos(p * TAU * 2), roll = 0.02 * Math.sin(p * TAU);
    const chaikin = (q, n = 3) => { for (let it = 0; it < n; it++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const [a0, a1] = q[i], [b0, b1] = q[i + 1]; o.push([0.75 * a0 + 0.25 * b0, 0.75 * a1 + 0.25 * b1], [0.25 * a0 + 0.75 * b0, 0.25 * a1 + 0.75 * b1]); } o.push(q[q.length - 1]); q = o; } return q; };
    const limb = (pts, w, taper = [0, 0]) => { const sp = chaikin(pts, 1).map(([u, v]) => [X(u), Y(v)]); if (style.tail) style.tail(sp, w * s); else V.brushStroke(ctx, sp, w * s, { taper, min: 0.75 }); };
    const paw = (u, v, a) => { ctx.save(); ctx.translate(X(u), Y(v)); ctx.rotate(a * mx); ctx.beginPath(); ctx.ellipse(0.02 * s * mx, -0.022 * s, 0.056 * s, 0.032 * s, 0, 0, TAU); ctx.fill(); ctx.restore(); };
    const ik = (a, b, l1, l2, bendSign) => { const dx = b[0] - a[0], dy = b[1] - a[1]; let d = Math.hypot(dx, dy); const dd = Math.min(d, l1 + l2 - 1e-4); const t = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - t * t)); const ux = dx / d, uy = dy / d; return [a[0] + ux * t - uy * h * bendSign, a[1] + uy * t + ux * h * bendSign]; };
    const DUTY = 0.6, STRIDE = 0.24;
    const foot = (root, off) => { const f = V.fract(p + off); if (f < DUTY) return { u: root + STRIDE * (0.5 - f / DUTY), lift: 0, sw: 0 }; const k = (f - DUTY) / (1 - DUTY); return { u: root + STRIDE * (-0.5 + V.E.io2(k)), lift: Math.sin(Math.PI * k) * 0.07, sw: Math.sin(Math.PI * k) }; };
    const fore = (off) => { const sh = [0.15, -0.4 + bob + roll], f = foot(0.16, off), pw = [f.u, -0.012 - f.lift], wr = [pw[0] - 0.01 - 0.045 * f.sw, pw[1] - 0.05 + 0.02 * f.sw], el = ik(sh, wr, 0.18, 0.17, 1); limb([[sh[0] + 0.01, sh[1] - 0.07], sh, el, wr, [pw[0], pw[1]]], 0.1, [0, 0.1]); paw(pw[0], pw[1] + 0.006, -0.5 * f.sw); };
    const hind = (off) => { const hp = [-0.25, -0.42 + bob - roll], f = foot(-0.24, off), pw = [f.u, -0.012 - f.lift], hk = [pw[0] - 0.05 - 0.02 * f.sw, pw[1] - 0.09 + 0.03 * f.sw], kn = ik(hp, hk, 0.2, 0.15, -1); limb([[hp[0] + 0.02, hp[1] - 0.07], hp, kn], 0.17, [0, 0.4]); limb([[V.lerp(hp[0], kn[0], 0.7), V.lerp(hp[1], kn[1], 0.7)], kn, hk, pw], 0.095, [0, 0.1]); paw(pw[0], pw[1] + 0.006, -0.4 * f.sw); };
    ctx.save(); ctx.fillStyle = fill;
    // far legs first, a touch lighter so the gait reads inside the silhouette
    hind(0); fore(0.25);
    if (!style.tail && !style.body && !style.flat) { ctx.fillStyle = 'rgba(255,255,255,0.065)'; hind(0); fore(0.25); ctx.fillStyle = fill; }
    // tail: up and over into a question mark, swaying with the step
    const sw = Math.sin(p * TAU) * 0.05, sw2 = Math.sin(p * TAU - 0.9) * 0.06;
    const tp = V.bez([-0.38, -0.47 + bob], [-0.6, -0.52 + bob], [-0.58 + sw, -0.86], [-0.47 + sw2, -0.97], 18).concat(V.bez([-0.47 + sw2, -0.97], [-0.43 + sw2, -1.02], [-0.36 + sw2, -1.0], [-0.37 + sw2 * 1.2, -0.94], 8).slice(1)).map((q) => [X(q[0]), Y(q[1])]);
    if (style.tail) style.tail(tp, s * 0.075); else V.brushStroke(ctx, tp, s * 0.078, { taper: [0.05, 0.25], min: 0.5 });
    // body: a bean with a round rump and a deep chest
    const body = P([
      ['M', -0.4, -0.44 + bob], ['C', -0.42, -0.6, -0.26, -0.62 + bob, -0.08, -0.585 + bob], ['C', 0.08, -0.56 + bob, 0.2, -0.6 + bob, 0.3, -0.55 + bob],
      ['C', 0.36, -0.47 + bob, 0.32, -0.33 + bob, 0.18, -0.32 + bob], ['C', 0.06, -0.3 + bob, -0.1, -0.33 + bob, -0.24, -0.31 + bob],
      ['C', -0.36, -0.3 + bob, -0.42, -0.35 + bob, -0.4, -0.44 + bob], ['Z']], s, x, y, mx);
    if (style.body) style.body(body); else ctx.fill(body);
    const rump = new Path2D(); rump.ellipse(X(-0.25), Y(-0.43 + bob - roll), 0.15 * s, 0.13 * s, 0, 0, TAU); if (style.body) style.body(rump); else ctx.fill(rump);
    // near legs
    hind(0.5); fore(0.75);
    // head: the sitting cat's head, a little smaller, bobbing against the body and looking where it goes
    const hb = 0.012 * Math.cos(p * TAU * 2 + 1.2), blink = V.fract(p * 0.37 + (o.seed || 0)) < 0.035;
    ctx.save(); ctx.translate(X(0.33), Y(-0.6 + bob * 0.4 + hb)); ctx.rotate(mx * (-0.06 + 0.03 * Math.sin(p * TAU * 2)));
    const hk = 0.95, head = P(C.headCmds(), s * hk, 0, 0, 1);
    if (style.body) style.body(head); else ctx.fill(head);
    C.eyes(ctx, 0, -0.08 * s * hk, s * hk, { look: mx * 0.9, blink }, style);
    ctx.restore();
    ctx.restore();
  };
  C.walkOld = (ctx, x, y, s, p = 0, o = {}, style = {}) => {
    const mx = o.flip ? -1 : 1, X = (u) => x + u * s * mx, Y = (v) => y + v * s;
    ctx.save(); ctx.fillStyle = style.fill || C.BLACK;
    const bob = Math.sin(p * Math.PI * 4) * 0.01;
    const body = P([
      ['M', -0.45, -0.32 + bob], ['C', -0.5, -0.5, -0.3, -0.52, 0.0, -0.5 + bob], ['C', 0.2, -0.5, 0.3, -0.52, 0.34, -0.52 + bob],
      ['L', 0.36, -0.62], ['L', 0.39, -0.74], ['L', 0.44, -0.64], ['L', 0.49, -0.65], ['L', 0.53, -0.76], ['L', 0.55, -0.62],
      ['C', 0.62, -0.58, 0.64, -0.52, 0.6, -0.47], ['C', 0.55, -0.42, 0.45, -0.42, 0.38, -0.36],
      ['C', 0.3, -0.3, 0.0, -0.28, -0.45, -0.32 + bob], ['Z']], s, x, y, mx);
    if (style.body) style.body(body); else ctx.fill(body);
    const leg = (hx, ph) => { const a = Math.sin((p + ph) * Math.PI * 2) * 0.12; const fx = hx + a, lift = Math.max(0, Math.cos((p + ph) * Math.PI * 2)) * 0.05; const pts = [[X(hx), Y(-0.36)], [X((hx + fx) / 2), Y(-0.18 - lift)], [X(fx), Y(-0.01 - lift)]]; if (style.tail) style.tail(pts, s * 0.07); else V.brushStroke(ctx, pts, s * 0.075, { taper: [0, 0.1], min: 0.6 }); };
    leg(-0.36, 0); leg(-0.3, 0.5); leg(0.24, 0.5); leg(0.3, 0);
    const tw = Math.sin(p * Math.PI * 2) * 0.05;
    const tp = V.bez([-0.44, -0.4], [-0.62, -0.5], [-0.7, -0.75 + tw], [-0.6, -0.9 + tw], 22).map((q) => [X(q[0]), Y(q[1])]);
    if (style.tail) style.tail(tp, s * 0.065); else V.brushStroke(ctx, tp, s * 0.065, { taper: [0.05, 0.4], min: 0.4 });
    if (!style.noEyes) { ctx.fillStyle = style.eye || C.EYE; ctx.beginPath(); ctx.ellipse(X(0.545), Y(-0.6), 0.02 * s, 0.015 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  };

  // ---- the shared two-beat move. u = seconds since the move started. returns pose params ----
  // beat 1 (0..0.5): LOOK — head tilts, eyes on the grid.  beat 2 (0.5..1.0): SIT — drop, squash, tail wraps.
  C.move = (u) => {
    const look = V.smooth(0, 0.25, u) * (1 - V.smooth(0.55, 0.8, u));
    const drop = V.noDrop ? 1 : V.E.out3(V.prog(u, 0.5, 0.25));
    const squash = Math.max(0, Math.sin(V.prog(u, 0.62, 0.3) * Math.PI)) * 0.6;
    const wrap = V.E.io2(V.prog(u, 0.7, 0.45));
    const idle = Math.max(0, u - 1.2);
    const breath = idle > 0 ? Math.sin(idle * 3.4) * 0.018 : 0;
    const blink = idle > 0.6 && (V.fract(idle * 0.31 + 0.2) < 0.035);
    const flick = idle > 0 ? Math.max(0, Math.sin(idle * 2.1)) * 0.08 : 0;
    // anticipation before leaving (one-take): tail unwraps, a small crouch, the head turns to where it's going
    const dp = V.depIn != null ? V.smooth(-0.38, -0.02, V.depIn) : 0;
    return { tilt: look * 0.28 + (idle > 0 ? Math.sin(idle * 0.9) * 0.03 : 0) * (1 - dp) + dp * 0.18, look: Math.max(look, dp * 0.8), drop, squash: squash + breath + dp * 0.32, wrap: (Math.min(1, wrap) - flick) * (1 - dp), blink, meow: u >= 0 && u < 0.5, purr: u >= 0.5 };
  };
  // one-take mode: while the global cat is walking, scenes must not draw their own cat (unless o.always — holes, seals, icons)
  for (const name of ['sit', 'loaf', 'curl', 'side', 'lie', 'walk']) { const f = C[name]; C[name] = (...a) => { const o = name === 'walk' ? a[5] : a[4]; if (V.hideCat && !(o && o.always)) return {}; return f(...a); }; }
})();
