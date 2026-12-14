// engine.js — mesin pixel OyenSawit: 384×216 ×5, palet hangat (terinspirasi rasa warna game bertani modern; aset & UI orisinal),
// shading 3–4 tingkat dari kiri-atas, outline berwarna (tingkat tergelap ramp-nya), bayangan jatuh berdither.
export const W = 384, H = 216, SCALE = 5, T = 255;
const RAMPS = {
  ink: ['#1f1424'], white: ['#ffffff'], paper: ['#fff6e0'], cream: ['#f3e2bd'],
  skin: ['#5e3328', '#8a5240', '#c27f5e', '#e8b38a', '#f7d6b0'],
  grass: ['#244f25', '#2f6a2c', '#4a8f34', '#6fb03c', '#9bd157', '#c4e77a'],
  dirt: ['#4a2e1e', '#6e4529', '#94623a', '#b98352', '#d9a96b', '#f0cf96'],
  wood: ['#3b2216', '#5c3520', '#80502e', '#a66d3e', '#c98d55'],
  water: ['#1b3a66', '#245a95', '#3a83c4', '#5fb0e0', '#a6dcf2', '#e4f6fb'],
  sky: ['#79bfe6', '#9cd5f0', '#c4e8f6', '#e8f6fb'],
  stone: ['#3a3430', '#5e554c', '#877c6e', '#b3a896', '#dcd3c0', '#f2ecdf'],
  red: ['#5a1622', '#8f2430', '#c43a3a', '#ec6250', '#ff9a7a'],
  orange: ['#7a3716', '#b2551f', '#e07b2c', '#f9a443', '#ffcd78', '#ffe7b0'],
  yellow: ['#8a6512', '#c79a22', '#f2c437', '#ffe27a', '#fff6c4'],
  leaf: ['#123d2c', '#1d5e3c', '#2a8550', '#3fae6a', '#6bd08a', '#a9ecb4'],
  navy: ['#1b1d3d', '#26305a', '#3c4a8a', '#5b6fb5', '#8fa3dc'],
  plum: ['#2e1b3d', '#4f3070', '#7d4f9a', '#b07ac9', '#dcb2ea'],
  pink: ['#9c3d5c', '#d0647e', '#f598ad', '#ffc9d4'],
  haze: ['#5c564a', '#7f776a', '#a49b8a', '#c8bfab', '#e3dbc6'],
  night: ['#0e0c1e', '#1a1836', '#2a2a52', '#3d4372'],
  brick: ['#4e1f17', '#7a3324', '#a54a31', '#c96b47', '#e39368'],
};
export const HEX = [], P = {}, RAMP_OF = [], STEP = [];
for (const [k, arr] of Object.entries(RAMPS)) { P[k] = []; arr.forEach((h, i) => { P[k].push(HEX.length); RAMP_OF.push(k); STEP.push(i); HEX.push(h); }); }
export const NPAL = HEX.length;
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const RGB = HEX.map(rgb);
export const DARK = HEX.map((_, i) => { const r = P[RAMP_OF[i]]; return r[Math.max(0, STEP[i] - 1)]; });
export const LIGHT = HEX.map((_, i) => { const r = P[RAMP_OF[i]]; return r[Math.min(r.length - 1, STEP[i] + 1)]; });
export const OUTL = HEX.map((_, i) => { const r = P[RAMP_OF[i]]; return RAMP_OF[i] === 'white' || RAMP_OF[i] === 'paper' || RAMP_OF[i] === 'cream' ? P.stone[1] : r[0] === i ? P.ink[0] : r[0]; });
const pack = ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r;
export function lutFrom(fn) { const L = new Uint32Array(256); for (let i = 0; i < NPAL; i++) L[i] = pack(fn(RGB[i], i)); return L; }
export const LUT = { full: lutFrom(c => c) };
LUT.dusk = lutFrom(([r, g, b]) => [Math.min(255, r * 1.02 + 10), g * .86, b * .74]);
LUT.sepia = lutFrom(([r, g, b]) => { const l = .3 * r + .59 * g + .11 * b; return [Math.min(255, lerp(r, l * 1.1 + 18, .28)), lerp(g, l * 1.0 + 6, .28), lerp(b, l * .85, .28)]; });
LUT.night = lutFrom(([r, g, b]) => [r * .55, g * .6, Math.min(255, b * .85 + 20)]);
export function darken(L, f) { const q = Math.round(f * 4) / 4, O = new Uint32Array(256); for (let i = 0; i < 256; i++) { const v = L[i]; if (!v) continue; O[i] = pack([(v & 255) * (1 - q) | 0, (v >> 8 & 255) * (1 - q) | 0, (v >> 16 & 255) * (1 - q) | 0]); } return O; }
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export function lerp(a, b, t) { return a + (b - a) * t; }
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const eo = t => 1 - (1 - t) * (1 - t);
export function hash(x, y = 0, z = 0) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; export const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;

export class FB {
  constructor(w = W, h = H) { this.w = w; this.h = h; this.d = new Uint8Array(w * h); }
  clear(c = 0) { this.d.fill(c); }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || c === T || c === undefined) return; this.d[y * this.w + x] = c; }
  get(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return T; return this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) this.px(x + i, y + j, c); }
  hline(x0, x1, y, c) { for (let x = Math.round(x0); x <= Math.round(x1); x++) this.px(x, y, c); }
  vline(x, y0, y1, c) { for (let y = Math.round(y0); y <= Math.round(y1); y++) this.px(x, y, c); }
  line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  disc(cx, cy, r, c) { for (let y = Math.floor(-r); y <= r; y++) for (let x = Math.floor(-r); x <= r; x++) if (x * x + y * y <= r * r + r * .8) this.px(cx + x, cy + y, c); }
  ell(cx, cy, rx, ry, c) { for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) if ((x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5) <= 1) this.px(cx + x, cy + y, c); }
  // bola/elips berbayang: terang di kiri-atas, gelap di kanan-bawah (ramp)
  shadedEll(cx, cy, rx, ry, ramp, base = 2) { for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) { const q = (x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5); if (q > 1) continue; const l = (-x / rx - y / ry) * .6 + (1 - q) * .5; let s = base + (l > .55 ? 1 : 0) + (l > .95 ? 1 : 0) - (l < -.2 ? 1 : 0) - (l < -.7 ? 1 : 0); if (bayer(cx + x, cy + y) < .5 && l > .45 && l < .6) s--; this.px(cx + x, cy + y, ramp[clamp(s, 0, ramp.length - 1)]); } }
  poly(pts, c) { const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) this.hline(Math.round(xs[i]), Math.round(xs[i + 1]) - 1, y, c); } }
  gradV(x0, y0, w, h, cols) { const n = cols.length - 1; for (let y = 0; y < h; y++) { const v = y / Math.max(1, h - 1) * n, b = Math.min(n - 1, Math.floor(v)), f = v - b; for (let x = 0; x < w; x++) this.px(x0 + x, y0 + y, cols[bayer(x0 + x, y0 + y) < f ? b + 1 : b]); } }
  blit(s, dx, dy, flip = false) { dx = Math.round(dx); dy = Math.round(dy); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.d[y * s.w + (flip ? s.w - 1 - x : x)]; if (c !== T) this.px(dx + x, dy + y, c); } }
  // bayangan jatuh: menggelapkan apa pun di bawahnya (2 tingkat di tengah, 1 tingkat di tepi berdither)
  shadow(cx, cy, rx, ry, k = 1) { for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) { const q = (x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5); if (q > 1) continue; const X = Math.round(cx + x), Y = Math.round(cy + y); let c = this.get(X, Y); if (c === T) continue; if (q < .55 || bayer(X, Y) < .55) c = DARK[c]; if (k > 1 && q < .35) c = DARK[c]; this.px(X, Y, c); } }
  tint(x0, y0, w, h, f) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = this.get(x, y); if (c === T) continue; if (bayer(x, y) < f) this.px(x, y, DARK[c]); } }
}
// sprite prosedural + outline berwarna
const CACHE = new Map();
export function spr(key, w, h, draw, outline = true) { if (CACHE.has(key)) return CACHE.get(key); const s = new FB(w + 2, h + 2); s.clear(T); draw(s, 1, 1);
  if (outline) { const d = s.d.slice(); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (d[y * s.w + x] !== T) continue; let best = T; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= s.w || yy >= s.h) continue; const c = d[yy * s.w + xx]; if (c !== T) { best = OUTL[c]; if (dy === -1) break; } } if (best !== T) s.d[y * s.w + x] = best; } }
  const o = { w: s.w, h: s.h, d: s.d }; CACHE.set(key, o); return o; }
export function makeOut(canvas) { const lo = document.createElement('canvas'); lo.width = W; lo.height = H; const g = lo.getContext('2d'); const img = g.createImageData(W, H); const u32 = new Uint32Array(img.data.buffer); const o = canvas.getContext('2d'); o.imageSmoothingEnabled = false;
  return { present(fb, lut) { const d = fb.d; for (let i = 0; i < d.length; i++) u32[i] = lut[d[i]]; g.putImageData(img, 0, 0); }, post(fn) { fn(u32); g.putImageData(img, 0, 0); }, show() { o.drawImage(lo, 0, 0, W * SCALE, H * SCALE); } }; }
export function mosaic(u32, n) { if (n <= 1) return; const src = u32.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const bx = Math.floor(x / n) * n, by = Math.floor(y / n) * n; u32[y * W + x] = src[by * W + bx]; } }
