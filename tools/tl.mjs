// dump the resolved timeline (t0, dur, sit, arr, tr) as JSON for the audio build
import puppeteer from 'puppeteer-core'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(root, u === '/' ? 'index.html' : u); if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(res); });
await new Promise((r) => server.listen(0, r));
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage();
await p.goto(`http://localhost:${server.address().port}/`); await p.waitForFunction('window.__ready');
const tl = await p.evaluate(() => V.TL.filter((m) => m.id !== 'test').map((m) => ({ id: m.id, no: m.no, t0: m.t0, dur: m.dur, sit: m.sit, arr: m.arr, tr: m.tr })));
fs.writeFileSync(path.resolve(root, '..', 'audio', 'timeline.json'), JSON.stringify(tl, null, 1)); console.log(tl.length, tl.at(-1).t0 + tl.at(-1).dur);
await b.close(); server.close();
