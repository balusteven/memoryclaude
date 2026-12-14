import { chromium } from 'playwright-core'; import fs from 'fs';
const [port, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text()); }); p.on('pageerror', e => console.error('PERR', e.message));
await p.goto(`http://localhost:${port}/${process.env.PAGE || 'index.html'}`); await p.waitForFunction(() => window.READY || window.ERR, null, { timeout: 120000 });
const err = await p.evaluate(() => window.ERR); if (err) { console.error(err); process.exit(1); }
console.log(JSON.stringify(await p.evaluate(() => [window.DUR, window.SHOTS.length])));
const OD = process.env.OUT || 'stills'; fs.mkdirSync(OD, { recursive: true });
for (const t of ts) { const st = Date.now(); const b64 = await p.evaluate(t => window.frameJPEG(t, 0.85), +t); fs.writeFileSync(`${OD}/${(+t).toFixed(1).padStart(6, '0')}.jpg`, Buffer.from(b64, 'base64')); console.log(t, Date.now() - st, 'ms'); }
await b.close();
