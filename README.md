# 猫坐进了所有格子

一部全代码生成的伪纪录短片（3 分 44 秒）：一只黑猫一镜到底，走过 29 种画风，坐进 33 个格子（致敬 B站 2233）。

画面、转场、字幕、配乐、音效全部由本仓库的代码生成，没有任何外部图片或音频素材，文字只用系统字体。
渲染是确定性的：同一份代码、同样的 Chrome 和字体，每次跑出的每一帧 JPEG 和整条 WAV 都逐字节一致。

## 快速开始

依赖：

- Node 18+、Chrome（或 Chromium）、Python 3（numpy、scipy）、ffmpeg
- 字体：Noto Sans / Serif / Sans Mono CJK SC、Noto Serif CJK JP、Inter、Crimson Text、DejaVu Sans Mono、Unifont（缺了会回退到别的字体，画面能出，但字形会变）

原始成片用的是 Chrome for Testing 153、Node 22、ffmpeg 6.1、numpy 2.5、scipy 1.18。

```bash
npm install                         # puppeteer-core
pip install numpy scipy
CHROME=/path/to/chrome ./build.sh   # 帧 + 配乐 + out/preview_1080p.mp4
./build.sh upload                   # 另出 4K 上传版 out/upload_4k.mp4（−14 LUFS，约 330 MB）
node tools/cover.mjs covers         # 封面：cover_{collage,captcha,mondrian}_{1920x1080,1440x1080}.png
```

`CHROME` 默认是 `/usr/bin/google-chrome`。全片 5371 帧，2 核机器上渲染约 1 小时，可用 `WORKERS` 加并发。中断后重跑会跳过已有的帧。

## 目录

```
public/            画面（浏览器里运行的 Canvas2D 代码）
  index.html       按顺序加载下面所有脚本
  kit.js           画布尺寸、缓动、噪声、hash/rng、字体、离屏缓存 V.gfx
  cat.js           猫：坐姿、走路步态 C.walk（v2）、移动 C.move（蓄力、起跳、落地）
  gstyle.js        走路的猫随画风变化（LOOK 表）、接触阴影、落地特效 V.landFx
  hud.js           字幕、画风标签、记录卡、观察编号
  main.js          时间线 TL、一镜到底的猫 V.gcat、转场、镜头推近、胶片质感、window.renderAt(t)
  scenes/*.js      每个世界一个文件：V.scenes.<id> = { draw(ctx, u), cell, spot, hudStyle, … }
audio/
  build.py         整条配乐与音效（120 BPM，8 小节主题，每个世界换配器）→ mix.wav
  dsp.py           合成器与效果：木琴、竖琴、管钟、mrrp 小颤音、轻呼噜、合唱、混响、总线压缩
  timeline.json    由 tools/tl.mjs 从画面时间线导出，配乐按它卡点
tools/
  render.mjs       逐帧渲染（Puppeteer 调 renderAt(t)，toDataURL 存 JPEG）
  tl.mjs           导出时间线给配乐
  shot.mjs         渲染关键帧拼图：shot.mjs out/x.png <场景> <场景内秒数> …；CATCROP=1 只裁猫
  eval.mjs         在页面里执行任意表达式，调试用
  walkstrip.mjs    猫走路 8 相位 + 坐姿对照图
  cover.mjs        封面（cover_lib.js 里定义构图）
docs/brief.md      制作方案：场次表、已确认的创作决定、各版改动
build.sh           从零重建整部片子
```

## 工作原理

- **画面是纯函数。** `window.renderAt(t)` 只依赖影片时间 `t`，里面不用 `Math.random`，也不用 `Date`，随机数一律来自带种子的 `V.rng` 和 `V.hash2`。所以任意一帧都能单独渲染，多进程并行也不会互相影响。
- **画幅。** 输出 16:9（1920×1080），画内是 2.39:1 宽银幕（1920×803，上下黑边各 138）。第 032 次观察里，猫跳进的就是这条黑边。
- **时间线。** `main.js` 的 `TL` 数组里每一项是一个世界，字段包括 `dur`、`sit`（坐下时刻）、`cell`/`spot`（格子与落座点）、`via`/`exitVia`（进出路径点）、`tr`（转场：scan、iris、mosaic、morph…）、`caps`（字幕）、`label`（画风标签）、`card`（记录卡）、`push`（镜头推近）。时长由 `TL` 累加得出。
- **一镜到底的猫。** `V.gcat(t)` 把相邻两个世界的离场路径和入场路径连成一条折线，猫在转场中间也不断开。遮挡用 `hidePoly`/`hideClip` 处理，比如猫跳进纸箱后，下半身被箱壁挡住。
- **声音。** 配乐全部用 numpy 合成。转场处做等功率交叉淡化；从 X 光那一场起升 2 个半音，到印章那一场为止；猫开口时音乐自动避让（duck）。上传前用 ffmpeg loudnorm 把响度统一到 −14 LUFS。

## 改一处、看一眼

```bash
node tools/shot.mjs out/check.png s_zoom 2.5 s_captcha 3     # 看两个场景的关键帧
CATCROP=1 node tools/shot.mjs out/cat.png t 83.3 t 84.0      # 按影片时间，只裁猫附近
node tools/render.mjs --fps 24 --dir frames --q 0.95 --from 80 --to 90   # 只重渲一段
```

改了时长或坐下时刻后，记得先跑 `node tools/tl.mjs`，再重建配乐。
