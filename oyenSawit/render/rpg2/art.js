// art.js — ubin, objek, pemeran, potret, dan UI kayu untuk OyenSawit (semua digambar prosedural, orisinal)
import { W, H, T, P, DARK, LIGHT, FB, spr, hash, bayer, clamp, lerp } from './engine.js';
import { text, textW, wrap } from './font.js';
const G = P.grass, D = P.dirt, WD = P.wood, WA = P.water, ST = P.stone, LF = P.leaf, OR = P.orange, SK = P.skin, RD = P.red, BR = P.brick, YL = P.yellow;
export const INK = P.ink[0];

// ---------- langit & latar jauh ----------
export function sky(fb, ramp = P.sky, y1 = 120) { fb.gradV(0, 0, W, y1, [ramp[0], ramp[1], ramp[2], ramp[3] ?? ramp[2]]); }
export function clouds(fb, t, sp = 3, y = 22, n = 4, ramp = [P.sky[2], P.sky[3], P.white[0]]) { for (let i = 0; i < n; i++) { const x = ((i * 131 + t * sp) % (W + 120)) - 60, yy = y + (i % 3) * 14; for (const [dx, dy, r] of [[0, 0, 9], [10, -4, 11], [22, 0, 8], [12, 4, 9]]) fb.shadedEll(x + dx, yy + dy, r * 1.3, r * .8, [ramp[0], ramp[0], ramp[1], ramp[2], ramp[2]], 2); } }
export function hills(fb, y0, amp, ramp, ox, ph = 0, base = 2) { for (let x = 0; x < W; x++) { const X = x + ox, h = y0 + Math.round(Math.sin(X * .021 + ph) * amp + Math.sin(X * .007 + ph * 2) * amp * .8); for (let y = h; y < H; y++) fb.px(x, y, ramp[clamp(base + (y === h ? 1 : 0) - (y > h + 6 && bayer(x, y) < .3 ? 1 : 0), 0, ramp.length - 1)]); } }
// ---------- ubin tanah ----------
export function grass(fb, x0, y0, w, h, ox = 0, o = {}) { const g = o.ramp || G; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const X = x + ox, r = hash(X >> 1, y >> 1, 7); let c = g[3]; if (r < .13) c = g[4]; else if (r > .9) c = g[2]; fb.px(x, y, c); }
  for (let gy = y0 + 2; gy < y0 + h; gy += 6) for (let gx = x0 - (ox % 7) - 7; gx < x0 + w; gx += 7) { const X = gx + Math.round(ox), r = hash(Math.floor((gx + ox) / 7), gy, 3); if (r > .55) continue; const x = gx + Math.floor(r * 6); fb.px(x, gy, g[5]); fb.px(x - 1, gy + 1, g[4]); fb.px(x + 1, gy + 1, g[4]); fb.px(x, gy + 1, g[2]); fb.px(x, gy + 2, g[2]);
    if (o.flowers && r < .06) { const fc = [P.white[0], YL[3], P.pink[2]][Math.floor(r * 50) % 3]; fb.px(x + 3, gy - 1, fc); fb.px(x + 2, gy, fc); fb.px(x + 4, gy, fc); fb.px(x + 3, gy + 1, fc); fb.px(x + 3, gy, YL[2]); } } }
export function dirt(fb, x0, y0, w, h, ox = 0, ramp = D) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const X = x + ox, r = hash(X >> 1, y >> 1, 11); let c = ramp[4]; if (r < .1) c = ramp[5]; else if (r > .86) c = ramp[3]; if (hash(X, y, 2) > .985) c = ramp[2]; fb.px(x, y, c); } }
export function water(fb, x0, y0, w, h, t, ox = 0) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const X = x + ox, d = (y - y0) / h; let c = d < .3 ? WA[3] : d < .7 ? WA[2] : WA[1]; const wv = Math.sin(X * .12 + y * .9 - t * 2.4) + Math.sin(X * .05 - t * 1.3 + y * .3); if (wv > 1.55) c = WA[4]; if (wv > 1.85) c = WA[5]; fb.px(x, y, c); } }
export function road(fb, y0, h, ox) { for (let y = y0; y < y0 + h; y++) for (let x = 0; x < W; x++) { const r = hash((x + ox) >> 1, y >> 1, 5); fb.px(x, y, r > .9 ? ST[2] : r < .08 ? ST[1] : ST[1] + (y === y0 ? 2 : 0) || ST[1]); } fb.hline(0, W, y0, ST[3]); fb.hline(0, W, y0 + h - 1, ST[0]);
  for (let x = -((ox) % 30) - 30; x < W; x += 30) fb.rect(x, y0 + Math.floor(h / 2), 14, 2, P.cream[0]); }
// ---------- objek ----------
export function palm(fb, x, y, s = 1, t = 0, o = {}) { const h = Math.round(52 * s), tw = Math.max(2, Math.round(3 * s)); x = Math.round(x); y = Math.round(y); if (o.shadow !== false) fb.shadow(x + 6 * s, y, 14 * s, 3.5 * s);
  const lean = o.lean || 0; for (let k = 0; k < h; k++) { const yy = y - k, xx = x + Math.round(lean * k * k / (h * 6)), w = tw + (k < 6 ? 1 : 0); for (let i = -w; i <= w; i++) { const band = ((k + (i > 0 ? 2 : 0)) % 5) < 1; let c = i < -w / 2 ? WD[4] : i > w / 3 ? WD[2] : WD[3]; if (band) c = WD[1]; fb.px(xx + i, yy, c); } }
  const cx = x + Math.round(lean * h / 6), cy = y - h, sw = Math.sin(t * 1.5 + x * .1) * .06;
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * .33 + sw * (1 + Math.abs(i - 5) * .2), L = (24 - Math.abs(i - 5) * 1.4) * s; for (let k = 2; k < L; k++) { const u = k / L, px = cx + Math.cos(a) * k, py = cy + Math.sin(a) * k + u * u * L * .55 * (Math.abs(i - 5) / 5 + .3); const lit = Math.sin(a) < -.3 ? 1 : 0; fb.px(px, py, LF[2 + lit + (u < .3 ? 1 : 0)]);
      if (k % 2 === 0 && u > .15) { const n = Math.round((1 - u) * 3 * s) + 1; for (let j = 1; j <= n; j++) { fb.px(px - Math.sin(a) * j * .6, py + j * .8, LF[1 + lit]); fb.px(px + Math.sin(a) * j * .6, py + j * .8, LF[2]); } } } }
  if (o.fruit !== false) { const f = o.fruitK ?? 1; if (f > 0) { fb.shadedEll(cx - 3 * s, cy + 4 * s, 3.4 * s * f, 3.8 * s * f, [RD[0], RD[1], RD[2], OR[3], OR[4]], 2); fb.shadedEll(cx + 3 * s, cy + 5 * s, 3 * s * f, 3.4 * s * f, [RD[0], RD[1], RD[2], OR[2], OR[4]], 2); } }
  fb.shadedEll(cx, cy, 3 * s, 2.4 * s, LF, 3); }
export function tree(fb, x, y, r, t = 0, ramp = G) { fb.shadow(x + r * .4, y, r * 1.1, r * .3); for (let k = 0; k < r * .9; k++) for (let i = -2; i <= 2; i++) fb.px(x + i, y - k, i < 0 ? WD[3] : i > 0 ? WD[1] : WD[2]);
  const cy = y - r * 1.4; for (const [dx, dy, rr] of [[-r * .55, r * .2, r * .7], [r * .55, r * .25, r * .65], [0, -r * .3, r * .8], [0, r * .25, r * .75]]) fb.shadedEll(x + dx + Math.sin(t + dx) * .6, cy + dy, rr, rr * .85, ramp, 3); }
export function bush(fb, x, y, r, ramp = G) { fb.shadow(x + 2, y, r * 1.2, r * .35); fb.shadedEll(x - r * .5, y - r * .6, r * .7, r * .6, ramp, 3); fb.shadedEll(x + r * .5, y - r * .6, r * .7, r * .6, ramp, 3); fb.shadedEll(x, y - r * .9, r * .8, r * .7, ramp, 3); }
export function fence(fb, x0, x1, y) { for (let x = x0; x < x1; x += 10) { fb.rect(x, y - 12, 3, 12, WD[3]); fb.px(x, y - 12, WD[4]); fb.vline(x + 2, y - 12, y, WD[1]); } fb.rect(x0, y - 9, x1 - x0, 2, WD[3]); fb.hline(x0, x1, y - 9, WD[4]); fb.rect(x0, y - 4, x1 - x0, 2, WD[2]); }
export function sign(fb, x, y, str, ramp = WD) { const w = textW(str) + 10; fb.shadow(x + 3, y, w * .5, 3); fb.rect(x - 1, y - 22, 3, 22, ramp[1]); fb.rect(x - w / 2, y - 34, w, 14, ramp[3]); fb.hline(x - w / 2, x + w / 2 - 1, y - 34, ramp[4]); fb.hline(x - w / 2, x + w / 2 - 1, y - 21, ramp[1]); fb.vline(x - w / 2, y - 34, y - 21, ramp[1]); fb.vline(x + w / 2 - 1, y - 34, y - 21, ramp[1]); text(fb, str, Math.round(x - textW(str) / 2), y - 31, P.cream[0], ramp[0]); }
export function potPlant(fb, x, y, k = 1, t = 0) { if (k <= 0) return; fb.shadow(x + 1, y, 6, 1.5); fb.poly([[x - 5, y - 8], [x + 5, y - 8], [x + 4, y], [x - 4, y]], BR[3]); fb.vline(x + 3, y - 7, y - 1, BR[2]); fb.hline(x - 6, x + 5, y - 9, BR[4]); fb.hline(x - 6, x + 5, y - 8, BR[2]);
  const hh = Math.round(4 + 8 * k); fb.vline(x, y - 9 - hh, y - 9, LF[2]); const sw = Math.round(Math.sin(t * 2 + x) * 1); for (const sd of [-1, 1]) for (let j = 0; j < 5 * k + 1; j++) { fb.px(x + sd * (j + 1) + sw, y - 9 - hh + j * .6 - 1, LF[3 + (sd < 0 ? 1 : 0)]); fb.px(x + sd * (j + 1) + sw, y - 8 - hh + j * .6, LF[2]); } }
export function house(fb, x, y, w, h, o = {}) { const wall = o.wall || P.cream, roof = o.roof || BR; fb.shadow(x + w * .55, y, w * .6, 5);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fb.px(x + i, y - h + j, i > w * .75 ? DARK[wall[0]] : (hash(i, j, 3) > .93 ? ST[4] : wall[0])); fb.hline(x, x + w - 1, y - 1, ST[2]);
  const rh = o.roofH || Math.round(w * .3); for (let j = 0; j < rh; j++) { const inset = Math.round((rh - j) * (o.gable ? 1.1 : .35)); for (let i = -4 + inset; i < w + 4 - inset; i++) { const tile = (j % 4 === 3) || ((i + (Math.floor(j / 4) % 2) * 3) % 6 === 0); fb.px(x + i, y - h - rh + j, tile ? roof[1] : (i > w * .7 ? roof[2] : roof[3])); } }
  for (let i = 0; i < (o.cols || 0); i++) { const cx = x + 6 + i * ((w - 12) / Math.max(1, o.cols - 1)); fb.rect(cx - 2, y - h + 2, 4, h - 3, ST[5]); fb.vline(cx + 1, y - h + 2, y - 2, ST[3]); }
  for (let i = 0; i < (o.win || 0); i++) { const wx = x + 8 + i * ((w - 22) / Math.max(1, o.win - 1)); fb.rect(wx, y - h + 8, 7, 10, WA[1]); fb.rect(wx + 1, y - h + 9, 2, 3, WA[4]); fb.rect(wx - 1, y - h + 18, 9, 2, WD[2]); } if (o.door) { fb.rect(x + w / 2 - 5, y - 16, 10, 16, WD[2]); fb.vline(x + w / 2 + 3, y - 15, y - 1, WD[1]); fb.px(x + w / 2 + 2, y - 8, YL[2]); } }
export function flagNL(fb, x, y, t) { fb.vline(x, y, y + 26, WD[1]); for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) { const wv = Math.round(Math.sin(i * .5 - t * 6) * 1); fb.px(x + 1 + i, y + 1 + j + wv, j < 4 ? RD[2] : j < 8 ? P.white[0] : P.navy[3]); } }
export function ship(fb, x, y, t, s = 1) { const b = Math.round(Math.sin(t * 2.2) * 1.5); y += b; fb.poly([[x, y], [x + 70, y], [x + 62, y + 14], [x + 8, y + 14]], WD[2]); fb.hline(x, x + 70, y, WD[4]); fb.hline(x + 2, x + 68, y + 4, WD[3]); fb.hline(x + 6, x + 64, y + 13, WD[1]); for (let i = 0; i < 6; i++) fb.rect(x + 12 + i * 9, y + 6, 3, 3, WD[0]);
  for (const [mx, mh] of [[24, 46], [46, 40]]) { fb.vline(x + mx, y - mh, y, WD[1]); for (let j = 0; j < mh - 8; j++) { const wd = Math.round((1 - Math.abs(j / (mh - 8) - .5) * 1.2) * 14); for (let i = 0; i < wd; i++) fb.px(x + mx + 1 + i, y - mh + 4 + j, i > wd - 4 ? ST[3] : i < 2 ? P.white[0] : ST[5]); } }
  flagNL(fb, x + 24, y - 60, t); fb.px(x + 46, y - 41, RD[2]); }
export function crate(fb, x, y, w = 22, h = 14) { fb.shadow(x + w * .6, y, w * .6, 3); fb.rect(x, y - h, w, h, WD[3]); fb.rect(x, y - h, w, 2, WD[4]); fb.rect(x + w - 3, y - h, 3, h, WD[2]); fb.line(x + 1, y - h + 2, x + w - 2, y - 1, WD[1]); fb.hline(x, x + w - 1, y - 1, WD[1]); }
export function smokeCol(fb, x, y, t, n = 5, ramp = P.haze) { for (let i = 0; i < n; i++) { const k = ((t * .35 + i / n) % 1), r = 5 + k * 14; fb.shadedEll(x + Math.sin(k * 5 + i) * 6 + k * 10, y - k * 70, r, r * .8, ramp, 2 + (k > .6 ? 1 : 0)); } }
export function factory(fb, x, y, t) { house(fb, x, y, 70, 30, { wall: [BR[3]], roof: ST, win: 3, roofH: 10 }); fb.rect(x + 52, y - 66, 8, 36, BR[2]); fb.rect(x + 52, y - 66, 3, 36, BR[3]); fb.hline(x + 51, x + 60, y - 66, BR[1]); smokeCol(fb, x + 56, y - 66, t, 6); }
// ---------- pemeran ----------
// Oyen: kucing oranye gemuk berpeci. fr = frame jalan (0..3), mood: n / happy / shock / think / talk
export const oyen = (fr = 0, mood = 'n') => spr(`oyen${fr}${mood}`, 24, 28, (f, x, y) => { const step = [0, 1, 0, -1][fr % 4], bob = fr % 2;
  // ekor
  for (let k = 0; k < 7; k++) { f.px(x + 19 + Math.round(Math.sin(k * .7 + fr) * 1), y + 18 - k, OR[2 + (k > 4 ? 1 : 0)]); f.px(x + 20 + Math.round(Math.sin(k * .7 + fr) * 1), y + 18 - k, OR[1]); }
  // kaki
  f.ell(x + 7 + step, y + 26, 2.5, 1.5, OR[4]); f.ell(x + 15 - step, y + 26, 2.5, 1.5, OR[3]);
  // badan
  f.shadedEll(x + 11, y + 19 + bob * .3, 9, 7.5, OR, 3); f.shadedEll(x + 10, y + 20, 5, 5, [P.cream[0], P.cream[0], P.paper[0], P.paper[0], P.white[0]], 2);
  for (const [sx, sy] of [[3, 16], [4, 19], [17, 16], [18, 19]]) f.px(x + sx, y + sy, OR[1]);
  // tangan
  f.ell(x + 3, y + 21 - bob, 2, 2, OR[3]); f.ell(x + 19, y + 21 + bob, 2, 2, OR[2]);
  // kepala + telinga
  f.poly([[x + 3, y + 8], [x + 4, y + 1], [x + 9, y + 5]], OR[3]); f.poly([[x + 19, y + 8], [x + 18, y + 1], [x + 13, y + 5]], OR[2]); f.px(x + 5, y + 4, P.pink[2]); f.px(x + 17, y + 4, P.pink[1]);
  f.shadedEll(x + 11, y + 10, 8.5, 6.8, OR, 3); f.ell(x + 11, y + 13, 4, 2.4, P.cream[0]);
  for (const sx of [8, 11, 14]) f.px(x + sx, y + 4, OR[1]);
  // peci
  f.poly([[x + 5, y + 5], [x + 6, y], [x + 17, y], [x + 18, y + 5]], P.night[1]); f.hline(x + 7, x + 16, y, P.night[2]); f.hline(x + 5, x + 17, y + 4, P.ink[0]); f.hline(x + 7, x + 11, y + 1, P.night[3]);
  // wajah
  if (mood === 'happy') { f.px(x + 7, y + 9, INK); f.px(x + 8, y + 8, INK); f.px(x + 9, y + 9, INK); f.px(x + 13, y + 9, INK); f.px(x + 14, y + 8, INK); f.px(x + 15, y + 9, INK); }
  else if (mood === 'shock') { f.rect(x + 7, y + 7, 3, 3, P.white[0]); f.rect(x + 13, y + 7, 3, 3, P.white[0]); f.px(x + 8, y + 8, INK); f.px(x + 14, y + 8, INK); }
  else if (mood === 'think') { f.hline(x + 7, x + 9, y + 9, INK); f.rect(x + 13, y + 8, 2, 2, INK); f.px(x + 13, y + 8, P.white[0]); }
  else { f.rect(x + 7, y + 8, 2, 2, INK); f.rect(x + 14, y + 8, 2, 2, INK); f.px(x + 7, y + 8, P.white[0]); f.px(x + 14, y + 8, P.white[0]); }
  f.px(x + 11, y + 11, P.pink[1]); if (mood === 'shock' || mood === 'talk') f.rect(x + 10, y + 13, 3, 2, RD[1]); else { f.px(x + 10, y + 13, INK); f.px(x + 12, y + 13, INK); }
  f.px(x + 5, y + 11, P.pink[2]); f.px(x + 17, y + 11, P.pink[2]); for (const sd of [-1, 1]) { f.px(x + 11 + sd * 6, y + 12, OR[5]); f.px(x + 11 + sd * 8, y + 11, OR[5]); } });
// Bibit: pot berjalan dengan dua daun sawit
export const bibit = (fr = 0, mood = 'n') => spr(`bibit${fr}${mood}`, 18, 26, (f, x, y) => { const step = [0, 1, 0, -1][fr % 4], bob = fr % 2;
  f.ell(x + 5 + step, y + 24, 2, 1.3, BR[1]); f.ell(x + 12 - step, y + 24, 2, 1.3, BR[1]);
  f.poly([[x + 2, y + 12 + bob], [x + 15, y + 12 + bob], [x + 13, y + 23], [x + 4, y + 23]], BR[3]); for (let j = 13; j < 23; j++) { f.px(x + 3 + Math.floor((j - 12) / 5), y + j, BR[4]); f.px(x + 12 - Math.floor((j - 12) / 6), y + j, BR[2]); f.px(x + 13 - Math.floor((j - 12) / 6), y + j, BR[2]); }
  f.rect(x + 1, y + 10 + bob, 16, 3, BR[3]); f.hline(x + 1, x + 16, y + 10 + bob, BR[4]); f.hline(x + 2, x + 15, y + 12 + bob, BR[1]);
  if (mood === 'happy') { f.px(x + 5, y + 16, INK); f.px(x + 6, y + 15, INK); f.px(x + 7, y + 16, INK); f.px(x + 10, y + 16, INK); f.px(x + 11, y + 15, INK); f.px(x + 12, y + 16, INK); }
  else if (mood === 'shock' || mood === 'sweat') { f.rect(x + 5, y + 14, 3, 3, P.white[0]); f.rect(x + 10, y + 14, 3, 3, P.white[0]); f.px(x + 6, y + 15, INK); f.px(x + 11, y + 15, INK); if (mood === 'sweat') { f.px(x + 15, y + 13, WA[4]); f.px(x + 15, y + 14, WA[3]); } }
  else { f.rect(x + 5, y + 15, 2, 2, INK); f.rect(x + 11, y + 15, 2, 2, INK); f.px(x + 5, y + 15, P.white[0]); f.px(x + 11, y + 15, P.white[0]); }
  if (mood === 'shock' || mood === 'talk' || mood === 'sweat') f.rect(x + 8, y + 19, 2, 2, RD[0]); else { f.px(x + 7, y + 19, INK); f.px(x + 8, y + 20, INK); f.px(x + 9, y + 20, INK); f.px(x + 10, y + 19, INK); }
  f.px(x + 4, y + 18, P.pink[2]); f.px(x + 13, y + 18, P.pink[2]);
  f.vline(x + 8, y + 5 + bob, y + 9 + bob, LF[2]); f.vline(x + 9, y + 5 + bob, y + 9 + bob, LF[1]);
  f.poly([[x + 8, y + 7 + bob], [x + 1, y + 1 - bob], [x - 0, y + 5], [x + 6, y + 9 + bob]], LF[3]); f.poly([[x + 9, y + 7 + bob], [x + 16, y + 0 + bob], [x + 17, y + 4], [x + 11, y + 9 + bob]], LF[2]);
  f.line(x + 7, y + 7 + bob, x + 2, y + 3 - bob, LF[4]); f.line(x + 10, y + 7 + bob, x + 15, y + 2 + bob, LF[3]); f.px(x + 2, y + 2 - bob, LF[5]); });
// NPC generik bernama (bukan potret orang asli)
const NPCS = { gub: { coat: P.navy, pants: [P.white[0], P.white[0], P.stone[4], P.stone[5], P.white[0]], hat: 'bicorne', stache: 1, gold: 1 }, teys: { coat: P.leaf, pants: WD, hat: 'straw', beard: 1 }, hallet: { coat: ST, pants: ST, hat: 'bowler', stache: 1 },
  worker: { coat: P.cream.concat(P.cream, P.cream).slice(0, 5).map((v, i) => [ST[3], ST[4], P.cream[0], P.paper[0], P.white[0]][i]), pants: WD, hat: 'caping' }, shop: { coat: P.plum, pants: WD, hat: 'cap', apron: 1 }, sailor: { coat: P.navy, pants: P.navy, hat: 'cap' } };
export const npc = (kind, fr = 0, mood = 'n') => spr(`npc${kind}${fr}${mood}`, 18, 34, (f, x, y) => { const o = NPCS[kind], step = [0, 1, 0, -1][fr % 4], c = o.coat, p = o.pants;
  f.rect(x + 5 + step, y + 25, 3, 8, p[2]); f.rect(x + 10 - step, y + 25, 3, 8, p[1]); f.rect(x + 4 + step, y + 32, 4, 2, WD[0]); f.rect(x + 10 - step, y + 32, 4, 2, WD[0]);
  f.poly([[x + 3, y + 14], [x + 15, y + 14], [x + 15, y + 26], [x + 3, y + 26]], c[3]); f.vline(x + 4, y + 15, y + 25, c[4]); f.rect(x + 12, y + 15, 3, 11, c[2]); f.hline(x + 3, x + 15, y + 25, c[1]);
  if (o.apron) { f.rect(x + 6, y + 17, 6, 9, P.cream[0]); f.vline(x + 11, y + 17, y + 25, ST[4]); } if (o.gold) { f.rect(x + 2, y + 14, 3, 2, YL[2]); f.rect(x + 13, y + 14, 3, 2, YL[2]); f.vline(x + 9, y + 15, y + 25, YL[3]); f.line(x + 4, y + 15, x + 14, y + 25, RD[2]); }
  f.rect(x + 1, y + 15, 2, 9, c[3]); f.rect(x + 15, y + 15, 2, 9, c[2]); f.rect(x + 1, y + 23, 2, 2, SK[3]); f.rect(x + 15, y + 23, 2, 2, SK[2]);
  f.shadedEll(x + 9, y + 9, 5, 5.5, SK, 3); f.rect(x + 7, y + 13, 4, 2, SK[2]);
  if (mood === 'shock') { f.rect(x + 6, y + 8, 2, 2, P.white[0]); f.rect(x + 10, y + 8, 2, 2, P.white[0]); f.px(x + 7, y + 9, INK); f.px(x + 11, y + 9, INK); } else { f.px(x + 7, y + 9, INK); f.px(x + 11, y + 9, INK); }
  if (o.stache) { f.hline(x + 6, x + 12, y + 12, WD[1]); f.px(x + 5, y + 11, WD[1]); f.px(x + 13, y + 11, WD[1]); } if (o.beard) { f.rect(x + 6, y + 12, 7, 3, WD[2]); f.hline(x + 7, x + 11, y + 15, WD[1]); }
  if (o.hat === 'bicorne') { f.poly([[x - 1, y + 5], [x + 9, y - 2], [x + 19, y + 5], [x + 9, y + 3]], P.night[1]); f.hline(x + 2, x + 16, y + 4, P.night[2]); f.px(x + 13, y + 1, YL[3]); }
  if (o.hat === 'straw') { f.rect(x + 1, y + 4, 16, 2, YL[3]); f.rect(x + 4, y + 0, 10, 4, YL[2]); f.hline(x + 4, x + 13, y + 3, RD[2]); f.hline(x + 1, x + 16, y + 5, YL[1]); }
  if (o.hat === 'bowler') { f.rect(x + 2, y + 4, 14, 2, P.night[1]); f.shadedEll(x + 9, y + 3, 5, 3.5, P.night, 1); }
  if (o.hat === 'caping') { f.poly([[x - 1, y + 6], [x + 9, y - 1], [x + 19, y + 6]], YL[2]); f.line(x + 9, y, x + 18, y + 5, YL[1]); }
  if (o.hat === 'cap') { f.rect(x + 3, y + 1, 12, 4, c[2]); f.rect(x + 12, y + 4, 5, 1, c[1]); } });
// ---------- potret 44×44 ----------
export const portrait = who => spr('pt' + who, 42, 42, (f, x, y) => { f.gradV(x, y, 42, 42, [P.sky[3], P.sky[2], P.sky[1]]);
  if (who === 'OYEN') { f.poly([[x + 4, y + 22], [x + 6, y + 4], [x + 17, y + 14]], OR[3]); f.poly([[x + 38, y + 22], [x + 36, y + 4], [x + 25, y + 14]], OR[2]); f.px(x + 8, y + 10, P.pink[2]); f.px(x + 34, y + 10, P.pink[1]);
    f.shadedEll(x + 21, y + 30, 17, 13, OR, 3); f.shadedEll(x + 21, y + 44, 15, 6, OR, 2); f.ell(x + 21, y + 35, 8, 5, P.cream[0]); f.poly([[x + 8, y + 19], [x + 10, y + 9], [x + 32, y + 9], [x + 34, y + 19]], P.night[1]); f.hline(x + 11, x + 31, y + 9, P.night[2]); f.hline(x + 8, x + 33, y + 18, INK); f.hline(x + 12, x + 20, y + 11, P.night[3]); f.hline(x + 12, x + 16, y + 12, P.night[3]);
    f.rect(x + 13, y + 25, 4, 4, INK); f.rect(x + 26, y + 25, 4, 4, INK); f.rect(x + 13, y + 25, 2, 2, P.white[0]); f.rect(x + 26, y + 25, 2, 2, P.white[0]); f.rect(x + 20, y + 31, 3, 2, P.pink[1]); f.hline(x + 18, x + 20, y + 35, INK); f.hline(x + 23, x + 25, y + 35, INK); f.rect(x + 8, y + 31, 4, 2, P.pink[2]); f.rect(x + 31, y + 31, 4, 2, P.pink[2]); }
  else if (who === 'BIBIT') { f.poly([[x + 6, y + 22], [x + 36, y + 22], [x + 32, y + 42], [x + 10, y + 42]], BR[3]); f.rect(x + 4, y + 19, 34, 5, BR[3]); f.hline(x + 4, x + 37, y + 19, BR[4]); f.rect(x + 28, y + 24, 4, 18, BR[2]);
    f.rect(x + 13, y + 28, 4, 4, INK); f.rect(x + 25, y + 28, 4, 4, INK); f.rect(x + 13, y + 28, 2, 2, P.white[0]); f.rect(x + 25, y + 28, 2, 2, P.white[0]); f.hline(x + 18, x + 23, y + 36, INK); f.px(x + 17, y + 35, INK); f.px(x + 24, y + 35, INK); f.rect(x + 9, y + 33, 3, 2, P.pink[2]); f.rect(x + 30, y + 33, 3, 2, P.pink[2]);
    f.rect(x + 20, y + 9, 2, 10, LF[2]); f.poly([[x + 20, y + 13], [x + 3, y + 3], [x + 1, y + 11], [x + 17, y + 18]], LF[3]); f.poly([[x + 22, y + 13], [x + 39, y + 1], [x + 41, y + 9], [x + 25, y + 18]], LF[2]); f.line(x + 19, y + 13, x + 4, y + 5, LF[4]); f.line(x + 23, y + 13, x + 38, y + 3, LF[3]); }
  else if (who === 'NARATOR') { f.rect(x + 6, y + 10, 30, 26, P.paper[0]); f.vline(x + 21, y + 10, y + 35, ST[3]); for (let i = 0; i < 5; i++) { f.hline(x + 9, x + 18, y + 14 + i * 4, ST[2]); f.hline(x + 24, x + 33, y + 14 + i * 4, ST[2]); } f.rect(x + 4, y + 34, 34, 3, WD[2]); f.line(x + 34, y + 4, x + 26, y + 22, P.white[0]); f.line(x + 35, y + 5, x + 27, y + 23, ST[3]); }
  else { const k = { GUBERNUR: 'gub', TEYSMANN: 'teys', HALLET: 'hallet', PEDAGANG: 'shop' }[who] || 'worker'; const s = npc(k, 0); for (let yy = 0; yy < 17; yy++) for (let xx = 0; xx < s.w; xx++) { const c = s.d[yy * s.w + xx]; if (c !== T) f.rect(x + 3 + xx * 2, y + 4 + yy * 2, 2, 2, c); } } });
// ---------- UI kayu + perkamen ----------
export function woodBox(fb, x, y, w, h) { fb.rect(x + 1, y, w - 2, h, WD[0]); fb.rect(x, y + 1, w, h - 2, WD[0]); fb.rect(x + 1, y + 1, w - 2, h - 2, WD[3]); for (let i = x + 2; i < x + w - 2; i++) { if (hash(i, y, 4) > .7) fb.px(i, y + 2, WD[4]); if (hash(i, y + h, 4) > .7) fb.px(i, y + h - 3, WD[2]); } fb.hline(x + 2, x + w - 3, y + 1, WD[4]);
  fb.rect(x + 4, y + 4, w - 8, h - 8, WD[1]); fb.rect(x + 5, y + 5, w - 10, h - 10, P.paper[0]); fb.hline(x + 5, x + w - 6, y + h - 6, P.cream[0]); fb.vline(x + w - 6, y + 5, y + h - 6, P.cream[0]);
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]]) { fb.rect(cx, cy, 2, 2, YL[2]); fb.px(cx, cy, YL[4]); } }
export function nameTag(fb, x, y, s) { const w = textW(s) + 12; fb.rect(x, y, w, 13, WD[0]); fb.rect(x + 1, y + 1, w - 2, 11, WD[3]); fb.hline(x + 1, x + w - 2, y + 1, WD[4]); text(fb, s, x + 6, y + 3, P.paper[0], WD[0]); }
export function dialog(fb, o) { const X = 6, Y = 158, Wd = W - 12, Hd = 56; woodBox(fb, X, Y, Wd, Hd); let tx = X + 12;
  if (o.portrait) { const p = o.portrait; fb.rect(X + 5, Y + 5, p.w + 2, p.h + 2, WD[1]); fb.blit(p, X + 6, Y + 6); tx = X + p.w + 18; }
  if (o.name) nameTag(fb, X + 8, Y - 11, o.name);
  const n = Math.max(0, Math.floor(o.t * (o.cps || 34))), lines = wrap(o.text, X + Wd - tx - 10); let used = 0;
  lines.slice(0, 4).forEach((ln, i) => { const vis = ln.slice(0, Math.max(0, n - used)); used += ln.length + 1; text(fb, vis, tx, Y + 9 + i * 11, P.wood[0], P.cream[0]); });
  if (n >= o.text.length && Math.floor(o.t * 3) % 2 === 0) text(fb, '▼', X + Wd - 14, Y + Hd - 13, RD[2]); }
export function banner(fb, s, y = 6, col = P.wood[0]) { const w = Math.max(110, textW(s) + 30), x = Math.round((W - w) / 2); woodBox(fb, x, y, w, 21); text(fb, s, x + Math.round((w - textW(s)) / 2), y + 7, col, P.cream[0]); }
export function emote(fb, x, y, kind, t) { const b = Math.round(Math.sin(t * 8)); fb.rect(x - 5, y - 12 + b, 11, 10, P.white[0]); fb.hline(x - 4, x + 4, y - 13 + b, P.white[0]); fb.px(x, y - 2 + b, P.white[0]); fb.px(x - 1, y - 2 + b, P.white[0]);
  for (let i = -5; i <= 5; i++) { fb.px(x + i, y - 13 + b, ST[2]); } fb.vline(x - 6, y - 12 + b, y - 3 + b, ST[2]); fb.vline(x + 6, y - 12 + b, y - 3 + b, ST[2]);
  if (kind === '!') { fb.vline(x, y - 11 + b, y - 6 + b, RD[2]); fb.px(x, y - 4 + b, RD[2]); } else if (kind === '?') text(fb, '?', x - 2, y - 11 + b, P.navy[2]); else if (kind === '♥') text(fb, '♥', x - 2, y - 11 + b, RD[2]); else { fb.px(x - 3, y - 6 + b, ST[1]); fb.px(x, y - 6 + b, ST[1]); fb.px(x + 3, y - 6 + b, ST[1]); } }
export function bigText(fb, s, x, y, sc, cols, outline = INK) { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [1, 2], [-1, 2], [0, 3], [1, 3]]) text(fb, s, x + dx, y + dy, outline, null, sc); return text(fb, s, x, y, typeof cols === 'number' ? cols : (yy => cols[Math.min(cols.length - 1, Math.floor(yy * cols.length / 7))]), null, sc); }
export function itemIcon(fb, x, y, kind) {
  if (kind === 'bibit') { potPlant(fb, x + 6, y + 14, .7); }
  else if (kind === 'sabun') { fb.rect(x + 1, y + 5, 12, 8, P.pink[2]); fb.rect(x + 1, y + 5, 12, 2, P.pink[3]); fb.rect(x + 10, y + 5, 3, 8, P.pink[1]); fb.disc(x + 4, y + 3, 1.5, P.white[0]); fb.disc(x + 8, y + 2, 1, P.white[0]); }
  else if (kind === 'lilin') { fb.rect(x + 5, y + 4, 5, 10, P.paper[0]); fb.vline(x + 9, y + 4, y + 13, P.cream[0]); fb.px(x + 7, y + 3, INK); fb.disc(x + 7, y + 1, 1.5, YL[3]); fb.px(x + 7, y, P.white[0]); }
  else if (kind === 'margarin') { fb.rect(x + 1, y + 6, 13, 8, YL[3]); fb.rect(x, y + 4, 15, 3, RD[2]); fb.hline(x, x + 14, y + 4, RD[3]); fb.rect(x + 11, y + 6, 3, 8, YL[1]); }
  else if (kind === 'minyak') { fb.poly([[x + 7, y], [x + 13, y + 8], [x + 11, y + 13], [x + 3, y + 13], [x + 1, y + 8]], YL[2]); fb.px(x + 5, y + 7, YL[4]); fb.px(x + 5, y + 8, YL[4]); fb.vline(x + 11, y + 8, y + 12, YL[1]); }
  else if (kind === 'kedelai') { for (const [a, b] of [[4, 8], [8, 6], [10, 10], [6, 11]]) fb.shadedEll(x + a, y + b, 2.5, 2, [YL[0], YL[1], YL[2], YL[3], YL[4]], 2); }
  else if (kind === 'tandan') { fb.shadedEll(x + 7, y + 8, 6, 6, [RD[0], RD[1], RD[2], OR[3], OR[4]], 2); for (const [a, b] of [[5, 6], [9, 7], [7, 10]]) fb.px(x + a, y + b, OR[4]); } }
export { text, textW, wrap };
