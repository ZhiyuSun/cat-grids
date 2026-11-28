// node tools/walkstrip.mjs out/walk.png  -> 8 phases of V.cat.walk + the sit pose, large, on paper
import puppeteer from 'puppeteer-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const server = http.createServer((req, res) => { const f = path.join(root, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0])); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage(); page.on('pageerror', (e) => console.log(e.message));
await page.setViewport({ width: 1920, height: 1080 }); await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction('window.__ready');
const url = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1920; c.height = 760; const g = c.getContext('2d'); g.fillStyle = '#ece6d8'; g.fillRect(0, 0, 1920, 760); V.hideCat = false;
  for (let i = 0; i < 8; i++) V.cat.walk(g, 230 + (i % 4) * 460, 340 + Math.floor(i / 4) * 360, 300, i / 8, { always: true }, { fill: '#121014', eye: '#d6df3f' });
  return c.toDataURL('image/png'); });
fs.writeFileSync(process.argv[2], Buffer.from(url.split(',')[1], 'base64')); await browser.close(); server.close();
