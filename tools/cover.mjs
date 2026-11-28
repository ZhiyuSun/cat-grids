// node tools/cover.mjs <outdir>  — writes cover_<kind>_<w>x<h>.png
import puppeteer from 'puppeteer-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..', 'public'), out = process.argv[2];
const server = http.createServer((req, res) => { const f = path.join(root, req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0])); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage(); page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction('window.__ready', { timeout: 30000 });
await page.addScriptTag({ content: fs.readFileSync(path.join(here, 'cover_lib.js'), 'utf8') });
for (const kind of (process.argv[3] || 'collage,captcha,mondrian').split(',')) for (const [w, h] of [[1920, 1080], [1440, 1080]]) {
  const url = await page.evaluate((k, w, h) => V.cover(k, w, h).toDataURL('image/png'), kind, w, h);
  fs.writeFileSync(path.join(out, `cover_${kind}_${w}x${h}.png`), Buffer.from(url.split(',')[1], 'base64')); console.log(kind, w, h); }
await browser.close(); server.close();
