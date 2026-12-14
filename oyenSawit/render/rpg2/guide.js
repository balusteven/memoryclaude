import { T, P, HEX, RAMP_OF, STEP } from './engine.js';
import * as A from './art.js';
const toPNG = (sp, k, bg = null) => { const c = document.createElement('canvas'); c.width = sp.w * k; c.height = sp.h * k; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const v = sp.d[y * sp.w + x]; if (v === T) continue; g.fillStyle = HEX[v]; g.fillRect(x * k, y * k, k, k); } return c.toDataURL('image/png'); };
const out = {};
for (const m of ['n', 'happy', 'shock', 'think', 'talk']) out['oyen_' + m] = toPNG(A.oyen(0, m), 12);
for (const m of ['n', 'happy', 'shock', 'sweat', 'talk']) out['bibit_' + m] = toPNG(A.bibit(0, m), 12);
for (let f = 0; f < 4; f++) { out['oyen_walk' + f] = toPNG(A.oyen(f, 'n'), 10); out['bibit_walk' + f] = toPNG(A.bibit(f, 'n'), 10); }
out.pt_oyen = toPNG(A.portrait('OYEN'), 8); out.pt_bibit = toPNG(A.portrait('BIBIT'), 8);
window.OUT = out; window.PAL = { orange: P.orange.map(i => HEX[i]), cream: [HEX[P.cream[0]], HEX[P.paper[0]]], night: P.night.map(i => HEX[i]), pink: P.pink.map(i => HEX[i]), brick: P.brick.map(i => HEX[i]), leaf: P.leaf.map(i => HEX[i]), ink: [HEX[P.ink[0]]] }; window.READY = true;
