import { W, H, T, P, FB, LUT, makeOut } from './engine.js';
import * as A from './art.js';
const cv = document.getElementById('c'), OUT = makeOut(cv), fb = new FB();
const YL = P.yellow, OR = P.orange, RD = P.red, G = P.grass, LF = P.leaf;
const big = (sp, x, y, k, flip = false) => { for (let yy = 0; yy < sp.h; yy++) for (let xx = 0; xx < sp.w; xx++) { const c = sp.d[yy * sp.w + (flip ? sp.w - 1 - xx : xx)]; if (c !== T) fb.rect(x + xx * k, y + yy * k, k, k, c); } };
const title = (s, x, y, sc, cols) => { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2], [0, 4], [2, 4], [-2, 4]]) A.text(fb, s, x + dx, y + dy, P.white[0], null, sc); A.bigText(fb, s, x, y, sc, cols); };
const GOLD = [P.white[0], YL[4], YL[3], YL[3], OR[3], OR[2], OR[1]], REDC = [OR[4], OR[3], RD[3], RD[3], RD[2], RD[2], RD[1]];
const V = [
 () => { A.sky(fb); A.clouds(fb, 3); A.hills(fb, 120, 5, LF, 0, 0, 1); A.grass(fb, 0, 136, W, 80, 0, { flowers: 1 }); A.road(fb, 150, 22, 0); for (let i = 0; i < 6; i++) A.palm(fb, 10 + i * 70, 150, 1.1, 1);
   fb.shadow(310, 214, 52, 7); big(A.bibit(0, 'shock'), 266, 82, 5); fb.shadow(120, 214, 40, 6); big(A.oyen(0, 'shock'), 40, 120, 4); A.emote(fb, 92, 116, '!', 0);
   title('DULU CUMA', 12, 10, 4, GOLD); title('PAJANGAN?!', 12, 46, 5, REDC); },
 () => { A.sky(fb, [P.orange[2], P.orange[3], P.orange[4], P.yellow[4]], 140); A.grass(fb, 0, 120, W, 96, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) A.palm(fb, 200 + c * 16 + (r % 2) * 8, 120 + r * 10, .3 + r * .06, c, { fruit: r > 1 });
   A.woodBox(fb, 16, 112, 150, 92); for (let i = 0; i < 4; i++) A.potPlant(fb, 40 + i * 32, 190, 1.4, 0); A.text(fb, '1848', 66, 124, P.wood[0], P.cream[0], 2);
   fb.poly([[168, 150], [186, 150], [186, 140], [204, 158], [186, 176], [186, 166], [168, 166]], P.ink[0]); fb.poly([[170, 152], [188, 152], [188, 145], [201, 158], [188, 171], [188, 164], [170, 164]], RD[2]); fb.hline(170, 186, 153, RD[3]);
   title('4 BIBIT', 12, 10, 5, GOLD); title('= 60% DUNIA', 150, 52, 4, REDC); big(A.oyen(0, 'happy'), 316, 150, 2); },
 () => { A.sky(fb, [P.night[1], P.night[2], P.navy[2], P.navy[3]], 130); for (let i = 0; i < 60; i++) fb.px((i * 97) % W, (i * 53) % 110, i % 4 ? P.navy[4] : P.white[0]); A.water(fb, 0, 130, W, 86, 2); A.ship(fb, 250, 138, 1, 1);
   for (let i = 0; i < 4; i++) A.potPlant(fb, 264 + i * 9, 138, .55, 0); big(A.oyen(0, 'think'), 30, 104, 4); A.emote(fb, 78, 100, '?', 0);
   title('DARI MANA', 120, 12, 4, GOLD); title('SAWIT KITA?', 112, 48, 4, REDC); A.woodBox(fb, 130, 92, 100, 26); A.text(fb, 'TAHUN 1848', 148, 101, RD[2], P.cream[0]); }];
window.frame = t => { const v = V[Math.round(t)]; fb.clear(P.ink[0]); v(); OUT.present(fb, LUT.full); OUT.show(); };
window.frameJPEG = (t, q = .92) => { window.frame(t); return cv.toDataURL('image/jpeg', q).split(',')[1]; };
window.DUR = 3; window.SHOTS = []; window.READY = true;
