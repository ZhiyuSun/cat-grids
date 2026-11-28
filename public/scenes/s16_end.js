/* End. Three lines land on beats; then the list of everything the cat pushed out; then, in the dark, an empty box — and two eyes. */
(function () {
  const OUT = [['法老的名字', '1 个'], ['看门的狗', '1 只'], ['铅字', '1 枚'], ['字母 C', '1 个'], ['猫粮罐头', '1 罐'], ['漫画里的剧情', '1 段'], ['俄罗斯方块', '2 行'], ['勇者的去路', '1 条'], ['B 列的数字', '1 个'], ['地铁线路', '5 条'], ['精心组装的猫床', '1 张'], ['填字答案', '1 格'], ['冰块', '1 块'], ['周例会', '47 分钟'], ['验证码', '3 次'], ['红色轿车的车位', '1 个'], ['弹幕框里的“发个弹幕吧”', '5 个字'], ['研究人员的实验', '1 项']];
  V.scenes.s16_end = {
    noHud: true,
    draw(ctx, u) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, V.PW, V.PH);
      const fadeA = 1 - V.smooth(4.6, 5.2, u);
      const line = (a, b, t0, y, color = '#f2eee4') => { const k = V.E.out3(V.prog(u, t0, 0.35)) * fadeA; if (k <= 0) return; V.text(ctx, a, 900, y, 44, { font: V.FONT.serif, weight: 600, color, align: 'right', alpha: k }); V.text(ctx, b, 960, y, 44, { font: V.FONT.serif, weight: 600, color, alpha: k }); };
      line('观察总数', '33', 0.4, 300); line('坐进去了', '33', 1.4, 380); line('作者', '猫', 2.4, 460, '#d6df3f');
      // the list of things pushed out, rolling up
      if (u > 5.0 && u < 11) {
        const a = V.smooth(5.0, 5.4, u) * (1 - V.smooth(10.4, 11, u));
        V.text(ctx, '本片中被猫挤出去的东西', 960, 110, 30, { font: V.FONT.serif, weight: 700, color: '#f2eee4', align: 'center', alpha: a });
        ctx.save(); ctx.beginPath(); ctx.rect(0, 150, V.PW, 560); ctx.clip();
        const y0 = 720 - (u - 5.0) * 165;
        OUT.forEach(([k, v], i) => { const y = y0 + i * 46; const fade = V.smooth(150, 220, y) * (1 - V.smooth(640, 710, y)) * a; if (fade <= 0) return; V.text(ctx, k, 930, y, 30, { font: V.FONT.serif, color: '#cfcabd', align: 'right', alpha: fade }); V.text(ctx, v, 990, y, 30, { font: V.FONT.serif, color: '#cfcabd', alpha: fade }); });
        ctx.restore();
      }
      // epilogue: an empty cardboard box in the dark; two eyes open inside it
      if (u > 11.2) {
        const k = V.smooth(11.2, 11.8, u); ctx.save(); ctx.globalAlpha = k * 0.55; ctx.strokeStyle = '#8a8780'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        const x = 960, y = 560, w = 220, h = 140;
        V.poly(ctx, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]]); ctx.stroke();
        V.poly(ctx, [[x - w / 2, y - h], [x - w / 2 - 60, y - h - 50], [x - w / 2 + 40, y - h - 70], [x - w / 2 + 40, y - h]]); ctx.stroke();
        V.poly(ctx, [[x + w / 2, y - h], [x + w / 2 + 60, y - h - 50], [x + w / 2 - 40, y - h - 70], [x + w / 2 - 40, y - h]]); ctx.stroke();
        ctx.restore();
        if (u > 12.4) { const blink = (u > 13.2 && u < 13.32) || (u > 15.6 && u < 15.72); V.cat.eyes(ctx, 960, 470, 170, { blink, look: Math.sin(u * 2) * 0.5 }, {}); }
        // the last line: not a moral — a look at the viewer's own cat
        const lk = V.smooth(13.7, 14.4, u) * (1 - V.smooth(16.4, 17, u));
        if (lk > 0) V.text(ctx, '此刻　你家那只　大概也坐在某个格子里', 960, 700, 32, { font: V.FONT.serif, weight: 500, color: '#cfcabd', align: 'center', alpha: lk, track: 3 });
      }
    },
  };
})();
