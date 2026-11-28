// node tools/shot.mjs out/name.png scene u [scene u ...]   -> renders keyframes (scene-local time u)
// node tools/shot.mjs out/x.png t 12.3 ...   (film time)   ·   CATCROP=1 → crop 760×520 around the walking cat, tiled into one sheet
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb', '--font-render-hinting=none'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction('window.__ready');
await page.evaluate(() => document.fonts.ready);
const a = process.argv.slice(2);
const out = a.shift();
const jobs = []; for (let i = 0; i < a.length; i += 2) jobs.push([a[i], +a[i + 1]]);
let n = 0;
for (const [id, u] of jobs) {
  const t0 = Date.now();
  const url = await page.evaluate((id, u, crop) => { if (id === 't') window.renderAt(u); else if (id.startsWith('tr:')) window.renderTransition(id.slice(3), u); else window.renderScene(id, u);
    const c = document.getElementById('c'); if (!crop) return c.toDataURL('image/png');
    const g = V.gcat(u), x = g ? g.x : 960, y = g ? g.y - (g.h * 0.4) : 540, o = document.createElement('canvas'); o.width = 760; o.height = 520; const oc = o.getContext('2d');
    oc.drawImage(c, x - 380, y - 300, 760, 520, 0, 0, 760, 520); oc.fillStyle = '#fff'; oc.font = '20px monospace'; oc.fillText(u.toFixed(2) + ' ' + (g ? g.a.id + '→' + g.b.id : ''), 8, 24); return o.toDataURL('image/png'); }, id, u, !!process.env.CATCROP);
  const f = jobs.length > 1 ? out.replace(/\.png$/, `-${n}.png`) : out;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  console.log(f, id, u, (Date.now() - t0) + 'ms'); n++;
}
await browser.close(); server.close();
