import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
const [port, out, t0s, t1s, fpsS] = process.argv.slice(2); const FPS = +(fpsS || 24);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('console', m => { if (m.type() === 'error') console.error('PAGE', m.text()); });
await p.goto(`http://localhost:${port}/${process.env.PAGE || 'index.html'}`); await p.waitForFunction(() => window.READY || window.ERR, null, { timeout: 120000 });
const err = await p.evaluate(() => window.ERR); if (err) { console.error(err); process.exit(1); }
const dur = await p.evaluate(() => window.DUR); const t0 = +(t0s || 0), t1 = Math.min(+(t1s || dur), dur);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const n0 = Math.round(t0 * FPS), n1 = Math.round(t1 * FPS); const st = Date.now();
for (let i = n0; i < n1; i++) { const b64 = await p.evaluate(t => window.frameJPEG(t, 0.9), i / FPS); if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if ((i - n0) % 240 === 0) console.log(out, i, ((i - n0 + 1) / ((Date.now() - st) / 1000)).toFixed(2) + ' fps'); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out, (Date.now() - st) / 1000);
