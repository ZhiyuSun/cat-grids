// Frame renderer: node tools/render.mjs --fps 12 --workers 4 --dir frames12 [--from 0 --to 152] [--q 0.9] [--png]
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const A = {}; process.argv.slice(2).forEach((x, i, a) => { if (x.startsWith('--')) A[x.slice(2)] = a[i + 1] && !a[i + 1].startsWith('--') ? a[i + 1] : true; });
const fps = +(A.fps || 12), workers = +(A.workers || 4), dir = path.resolve(A.dir || 'frames'), q = +(A.q || 0.9), png = !!A.png;
fs.mkdirSync(dir, { recursive: true });
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(root, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--force-color-profile=srgb', '--font-render-hinting=none'] });
const open = async () => { const p = await browser.newPage(); p.on('pageerror', (e) => console.log('[pageerror]', e.message)); await p.setViewport({ width: 1920, height: 1080 }); await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction('window.__ready'); await p.evaluate(() => document.fonts.ready); return p; };
const page0 = await open(); const DUR = await page0.evaluate(() => V.TL.filter((m) => m.id !== 'test').reduce((a, m) => a + m.dur, 0));
const from = +(A.from || 0), to = Math.min(DUR, +(A.to || DUR));
const all = []; for (let f = Math.round(from * fps); f < Math.round(to * fps); f++) { const file = path.join(dir, `f${String(f).padStart(5, '0')}.${png ? 'png' : 'jpg'}`); if (A.resume && fs.existsSync(file)) continue; all.push([f, file]); }
console.log(`duration ${DUR}s, rendering ${all.length} frames @${fps}fps with ${workers} workers`);
const pages = [page0]; for (let i = 1; i < workers; i++) pages.push(await open());
let done = 0; const t0 = Date.now();
await Promise.all(pages.map(async (p, w) => {
  for (let k = w; k < all.length; k += workers) {
    const [f, file] = all[k];
    const url = await p.evaluate((t, png, q) => { window.renderAt(t); return document.getElementById('c').toDataURL(png ? 'image/png' : 'image/jpeg', q); }, f / fps, png, q);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    if (++done % 100 === 0) console.log(done, '/', all.length, ((Date.now() - t0) / done).toFixed(0) + 'ms/frame');
  }
}));
console.log('done in', ((Date.now() - t0) / 1000).toFixed(0) + 's');
await browser.close(); server.close();
