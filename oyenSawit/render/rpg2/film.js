// film.js — OyenSawit · Sejarah Sawit Bab 1 (versi penuh). Narasi: seluruh rekaman user, dipotong per kalimat, diselingi dialog lucu.
import { W, H, T, P, FB, LUT, darken, makeOut, mosaic, hash, clamp, lerp, prog, eo, bayer } from './engine.js';
import * as A from './art.js';
const { text, textW } = A;
const cv = document.getElementById('c'), OUT = makeOut(cv), fb = new FB();
const G = P.grass, WA = P.water, ST = P.stone, LF = P.leaf, OR = P.orange, RD = P.red, YL = P.yellow, WD = P.wood;
const FEET = 148;

// ---------- kalimat (waktu dari Whisper, teks dari naskah) ----------
const SN = [
  [0.06, 3.86, 'lane', 'Ada tanaman yang dulu hanya jadi pajangan di pinggir jalan.'],
  [3.86, 8.48, 'map', 'Sekarang 16 juta orang di Indonesia hidupnya bergantung pada tanaman ini.'],
  [8.48, 13.63, 'battle', 'Tapi tanaman yang sama juga sering dituduh sebagai penyebab utama kabut asap.'],
  [13.63, 17.44, 'year', 'Cerita ini dimulai tahun 1848.'],
  [17.44, 23.70, 'batavia', 'Saat itu Indonesia masih dijajah Belanda, dengan gubernur jenderal bernama Rochussen.'],
  [23.70, 28.39, 'sea', 'Di tahun itu, Belanda membawa empat bibit sawit ke Kebun Raya Bogor.'],
  [28.39, 34.16, 'route', 'Dua bibit berasal dari Pulau Reunion di dekat Afrika, dan dua lagi dari Amsterdam.'],
  [34.16, 37.44, 'bogor', 'Bibit-bibit itu diterima dan ditanam oleh Teysmann.'],
  [37.44, 40.31, 'bogor', 'Teysmann adalah seorang kepala kebun di sana.'],
  [40.31, 42.68, 'bogor', 'Tujuannya hanya untuk koleksi tanaman.'],
  [42.68, 45.55, 'bogor', 'Ternyata tanah Bogor sangat cocok untuk sawit.'],
  [45.55, 49.65, 'bogor', 'Tahun 1853, keempat pohon itu sudah berbuah.'],
  [49.65, 57.84, 'spread', 'Bijinya kemudian disebarkan ke berbagai daerah, dan pada tahun 1875 sebagian sampai di Deli, Sumatra.'],
  [57.84, 61.64, 'deli', 'Tapi di Sumatra, sawit tidak ditanam untuk diambil minyaknya.'],
  [61.64, 65.28, 'deli', 'Sawit hanya dijadikan sebagai tanaman penghias jalan.'],
  [65.28, 73.75, 'port', 'Sekitar tiga puluh tahun kemudian, datang Adrien Hallet, pengusaha asal Belgia yang pernah mengelola perkebunan di Kongo, Afrika.'],
  [73.75, 77.44, 'port', 'Saat melihat sawit di Sumatra, Hallet kaget.'],
  [77.44, 81.00, 'compare', 'Buahnya lebih banyak dan tumbuhnya lebih cepat dibanding di Afrika,'],
  [81.00, 82.88, 'compare', 'tempat asal sawit itu sendiri.'],
  [82.88, 89.28, 'estate', 'Tahun 1911, ia membuka perkebunan sawit komersial pertama di Pulu Raja, Asahan.'],
  [89.28, 93.40, 'factory', 'Di tahun yang sama, pabrik sawit pertama didirikan di Sungai Liput, Aceh.'],
  [93.40, 99.15, 'europe', 'Hallet berani membuka perkebunan sawit karena saat itu Eropa sedang butuh banyak minyak sawit.'],
  [99.15, 106.60, 'shop', 'Sejak revolusi industri, pabrik-pabrik di sana memakai minyak sawit untuk membuat sabun dan lilin, menggantikan lemak hewan.'],
  [106.60, 110.96, 'shop', 'Lalu muncul margarin, yang juga membutuhkan banyak minyak nabati.'],
  [110.96, 114.88, 'africa', 'Masalahnya, sawit di Afrika masih diambil dari pohon-pohon liar.'],
  [114.88, 118.76, 'africa', 'Jadi pasokannya tidak cukup untuk memenuhi kebutuhan Eropa.'],
  [118.76, 127.23, 'stats', 'Belakangan, penelitian juga membuktikan bahwa satu hektar sawit bisa menghasilkan minyak sampai sepuluh kali lipat dibanding kedelai.'],
  [127.23, 134.00, 'chance', 'Jadi Hallet melihat peluang: Eropa butuh pasokan minyak sawit baru, dan Sumatra bisa menjadi tempatnya.'],
  [134.00, 138.40, 'expand', 'Dan perhitungan Hallet benar. Sejak itu, kebun sawit terus meluas.'],
  [138.40, 145.40, 'family', 'Sampai sekarang, induk benih sawit unggul kita masih keturunan langsung dari empat pohon tadi. Bibit itu bernama Dura Deli.'],
  [145.40, 156.12, 'final', 'Hasilnya, menurut data Departemen Pertanian Amerika, Indonesia sekarang menghasilkan sekitar 46 juta ton minyak sawit per tahun. Hampir 60 persen dari produksi dunia.'],
];
const TALK = { 2: [['BIBIT', 'Aku baru level 1, kok sudah dituduh?', 'sweat'], ['OYEN', 'Tenang. Kita mulai dari awal ceritanya dulu.', 'n']],
  6: [['OYEN', 'Jadi kamu ini barang impor?', 'think'], ['BIBIT', 'Dua dari pulau, dua dari kota. Lengkap.', 'happy']],
  9: [['BIBIT', 'Jadi aku cuma koleksi?', 'sweat'], ['OYEN', 'Koleksi yang paling ganteng. Tenang saja.', 'happy']],
  14: [['OYEN', 'Dari koleksi jadi hiasan jalan. Naik pangkat atau turun?', 'think'], ['BIBIT', 'Yang penting tetap dilihat orang.', 'happy']],
  20: [['OYEN', 'Pak Hallet tadi kaget kenapa?', 'think'], ['BIBIT', 'Mungkin belum pernah lihat yang secakep aku.', 'happy']],
  23: [['OYEN', 'Sabun, lilin, margarin. Kamu serba bisa ya.', 'happy'], ['BIBIT', 'Kecuali menangkap tikus. Itu tugasmu.', 'happy']],
  26: [['OYEN', 'Sepuluh kali lipat? Kedelai pasti sedih.', 'think'], ['BIBIT', 'Tenang. Tempe tetap juara.', 'happy']],
  30: [['BIBIT', 'Jadi aku keturunan empat pohon dari Bogor?', 'shock'], ['OYEN', 'Iya. Kakek buyutmu sudah terkenal sejak 1848.', 'happy']] };
const TL = []; let tc = 0; const seg = (o, dur) => { TL.push({ ...o, t0: tc, t1: tc + dur }); tc += dur; };
seg({ kind: 'intro', scene: 'intro' }, 8.6); seg({ kind: 'lead', scene: 'lane' }, 1.2);
const VOICE = []; let chunkStart = null;
SN.forEach((s, i) => { if (chunkStart === null) chunkStart = [tc, s[0]]; seg({ kind: 'vo', scene: s[2], i, src: s }, s[1] - s[0]);
  if (TALK[i] || i === SN.length - 1) { VOICE.push([chunkStart[0], chunkStart[1], s[1]]); chunkStart = null; }
  if (TALK[i]) seg({ kind: 'talk', scene: s[2], lines: TALK[i], i }, 4.8); });
seg({ kind: 'outro', scene: 'outro' }, 12);
const DUR = tc; window.DUR = DUR; window.VOICE = VOICE;
const ST0 = SN.map((s, i) => TL.find(q => q.i === i && q.kind === 'vo').t0);
const S = src => { for (let i = SN.length - 1; i >= 0; i--) if (src >= SN[i][0]) return ST0[i] + (src - SN[i][0]); return 0; };   // waktu rekaman → waktu film
const segAt = t => TL.find(s => t >= s.t0 && t < s.t1) || TL[TL.length - 1];
const sceneStart = (name, t) => { let st = 0; for (const s of TL) { if (s.t0 > t) break; if (s.scene === name && (TL[TL.indexOf(s) - 1] || {}).scene !== name) st = s.t0; } return st; };

// ---------- bantu ----------
const actor = (sp, x, feet = FEET, flip = false) => { fb.shadow(x + sp.w / 2, feet, sp.w * .38, 2.4); fb.blit(sp, x, feet - sp.h + 1, flip); };
let LASTP = null; const party = (x, t, walk, o = {}) => { LASTP = [x + (o.flip ? 0 : 22), (o.feet ?? FEET) - 14]; const fr = walk ? Math.floor(t * 8) % 4 : 0; actor(A.oyen(fr, o.mo || 'n'), x, o.feet ?? FEET, o.flip); actor(A.bibit((fr + 1) % 4, o.mb || 'n'), x + (o.flip ? -22 : 26), o.feet ?? FEET, o.flip); };
const win = (x, y, w, h) => A.woodBox(fb, x, y, w, h);
function dashLine(a, b, k, col, arc = 20) { const n = 60; for (let i = 0; i < n * k; i += 2) { const u = i / n; fb.rect(Math.round(lerp(a[0], b[0], u)), Math.round(lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * arc), 2, 2, col); } }
function island(pts, ramp = G) { fb.poly(pts.map(([x, y]) => [x + 2, y + 2]), P.dirt[5]); fb.poly(pts, ramp[3]); const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]); for (let y = Math.min(...ys); y < Math.max(...ys); y++) for (let x = Math.min(...xs); x < Math.max(...xs); x++) { const c = fb.get(x, y); if (c !== ramp[3]) continue; const r = hash(x >> 1, y >> 1, 9); if (r < .15) fb.px(x, y, ramp[4]); else if (r > .88) fb.px(x, y, ramp[2]); } }
function mapSea(t) { A.water(fb, 0, 0, W, H, t * .4, 0); for (let i = 0; i < 30; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * 150; if (Math.floor(t * 2 + i) % 5 === 0) fb.px(x, y, WA[5]); } }
const SUMATRA = [[40, 20], [62, 16], [100, 52], [132, 86], [146, 108], [136, 118], [108, 102], [72, 68], [44, 40]], JAWA = [[150, 128], [196, 124], [246, 130], [276, 136], [272, 143], [230, 142], [180, 140], [152, 136]], KALIM = [[160, 30], [216, 22], [232, 60], [208, 96], [170, 92], [158, 60]], SULA = [[256, 44], [276, 40], [270, 64], [290, 80], [272, 84], [268, 104], [256, 76]], PAPUA = [[318, 70], [372, 64], [384, 96], [350, 108], [326, 94]];
function bigNum(s, x, y, sc, cols) { A.bigText(fb, s, x, y, sc, cols); }
const typeBox = (x, y, w, lines, t0, t) => { win(x, y, w, 12 + lines.length * 11); lines.forEach((l, i) => { const n = Math.floor(Math.max(0, t - t0 - i * .3) * 40); text(fb, l.slice(0, n), x + 8, y + 7 + i * 11, WD[0], P.cream[0]); }); };

// ---------- adegan ----------
const SC = {};
SC.intro = (t, lt) => { if (lt < 3.6) { fb.clear(P.night[0]); for (let i = 0; i < 60; i++) fb.px(hash(i, 3) * W, hash(i, 4) * H, Math.floor(t * 3 + i) % 7 ? P.night[3] : P.white[0]);
    const k = prog(lt, .3, 1.1), y = Math.round(lerp(-40, 70, eo(k))); bigNum('OYENSAWIT', Math.round(W / 2 - textW('OYENSAWIT', 4) / 2), y, 4, [YL[4], YL[3], YL[3], OR[3], OR[3], OR[2], OR[1]]);
    if (lt > 1.2) { party(Math.round(lerp(-60, 156, prog(lt, 1.2, 2.6))), t, lt < 2.6, { feet: 150, mb: 'happy', mo: 'happy' }); } if (lt > 2.6) { A.emote(fb, 168, 122, '♥', t); text(fb, 'mempersembahkan', Math.round(W / 2 - textW('mempersembahkan') / 2), 166, P.night[3]); } return; }
  A.sky(fb, [P.sky[0], P.sky[1], P.sky[2], P.sky[3]], 120); A.clouds(fb, t, 4); A.hills(fb, 96, 6, LF, t * 3, 1, 1); A.grass(fb, 0, 112, W, 104, t * 10, { flowers: 1 }); for (let i = 0; i < 7; i++) A.palm(fb, ((i * 70 - t * 10) % 490 + 490) % 490 - 50, 140, 1, t);
  win(70, 18, 244, 74); bigNum('SEJARAH SAWIT', Math.round(W / 2 - textW('SEJARAH SAWIT', 3) / 2), 30, 3, [YL[4], YL[3], OR[3], OR[2], OR[1], RD[2], RD[1]]); text(fb, 'BAB 1  BIBIT DARI JAUH', Math.round(W / 2 - textW('BAB 1  BIBIT DARI JAUH') / 2), 62, WD[1]); text(fb, 'sebuah cerita OyenSawit', Math.round(W / 2 - textW('sebuah cerita OyenSawit') / 2), 76, WD[2]);
  party(150, t, false, { mb: 'happy' }); win(150, 166, 90, 34); text(fb, 'MULAI BARU', 174, 174, lt > 7.2 ? RD[2] : WD[0]); text(fb, 'LANJUTKAN', 174, 186, ST[2]); fb.blit(spr_hand(), 158 + (lt < 7.2 && Math.floor(t * 4) % 2 ? 1 : 0), 174); };
const spr_hand = () => ({ w: 9, h: 7, d: (() => { const rows = ['.kk......', 'kwwk.....', 'kwwwkkkk.', 'kwwwwwwwk', 'kwwwwkkk.', 'kwwwwk...', '.kkkk....']; const d = new Uint8Array(63).fill(T); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') d[y * 9 + x] = c === 'k' ? P.ink[0] : P.white[0]; })); return d; })() });
SC.lane = (t, lt) => { const sc = lt * 26; A.sky(fb); A.clouds(fb, t); A.hills(fb, 88, 5, LF, sc * .2, 0, 1); for (let i = 0; i < 5; i++) A.house(fb, ((i * 96 - sc * .45) % 480 + 480) % 480 - 60, 112, 50, 22, { wall: [i % 2 ? P.cream[0] : P.paper[0]], roof: i % 2 ? P.navy : P.brick, win: 2, roofH: 10 });
  A.grass(fb, 0, 112, W, 20, sc * .8); A.road(fb, 132, 22, sc); A.grass(fb, 0, 154, W, 62, sc, { flowers: 1 }); for (let i = 0; i < 7; i++) A.palm(fb, ((i * 64 - sc) % 448 + 448) % 448 - 32, 132, 1.05, t + i);
  party(150, t, true, { feet: FEET }); if (lt > 1.6) A.emote(fb, 160, FEET - 30, '?', t); };
SC.map = (t, lt) => { mapSea(t); for (const p of [SUMATRA, KALIM, JAWA, SULA, PAPUA]) island(p); for (let i = 0; i < 26; i++) { const p = [SUMATRA, KALIM][i % 2], x = p[2][0] - 10 + hash(i, 5) * 40, y = p[2][1] + hash(i, 6) * 30; A.palm(fb, x, y, .32, t + i, { shadow: false }); }
  const k = prog(t, S(4.37), S(4.37) + 1.6); win(236, 8, 140, 40); text(fb, 'BERGANTUNG PADA SAWIT', 244, 15, WD[1], P.cream[0]); A.bigText(fb, Math.round(16 * k) + ' JUTA', 246, 27, 1, RD[2], P.cream[0]); text(fb, 'ORANG', 310, 28, WD[0], P.cream[0]);
  for (let i = 0; i < 14; i++) { const x = 60 + i * 20, y = 126 + (i % 3) * 6; if (k * 14 > i) { fb.shadow(x + 4, y + 8, 3, 1); fb.blit(A.npc(i % 3 ? 'worker' : 'shop', 0), x, y - 26); } } };
SC.battle = (t, lt, sg) => { const hz = clamp(lt / 1.2); A.sky(fb, P.haze.slice(1), 120); fb.tint(0, 0, W, 120, .15); A.hills(fb, 94, 4, P.haze, t * 2, 0, 1); A.grass(fb, 0, 112, W, 104, 0, { ramp: P.leaf }); for (let i = 0; i < 9; i++) A.palm(fb, 150 + i * 28, 132, .9, t + i, { fruit: false });
  fb.tint(0, 0, W, 140, .25 * hz); const hit = S(10.59), sh = t > hit && t < hit + .3 ? [3, -2, 1, -1][Math.floor((t - hit) * 14) % 4] : 0;
  const mx = 78 + sh, my = 96 + Math.round(Math.sin(t * 2) * 2); for (const [dx, dy, r] of [[-18, 6, 18], [16, 4, 20], [0, -10, 22], [-30, -6, 14], [28, -10, 14], [0, 12, 18]]) fb.shadedEll(mx + dx, my + dy, r, r * .8, P.haze, 2); fb.rect(mx - 12, my - 4, 6, 3, P.ink[0]); fb.rect(mx + 8, my - 4, 6, 3, P.ink[0]); fb.rect(mx - 4, my + 8, 9, 3, P.haze[0]);
  fb.shadow(mx, 140, 34, 5); party(250 - sh, t, false, { flip: true, mb: t > hit ? 'sweat' : 'n', mo: sg.kind === 'talk' ? 'n' : (t > S(12.55) ? 'shock' : 'n') });
  win(268, 8, 108, 40); text(fb, 'OYEN', 276, 15, WD[0], P.cream[0]); text(fb, 'BIBIT', 276, 28, WD[0], P.cream[0]); for (const [yy, f] of [[16, .9], [29, t > hit ? .55 : .85]]) { fb.rect(306, yy, 62, 6, WD[1]); fb.rect(307, yy + 1, Math.round(60 * f), 4, f > .6 ? G[4] : YL[3]); }
  A.banner(fb, sg.kind === 'talk' ? 'BIBIT bingung!' : t < hit ? 'KABUT ASAP muncul!' : 'BIBIT dituduh!', 8, RD[1]); };
SC.year = (t, lt) => { fb.clear(P.night[1]); for (let i = 0; i < 70; i++) fb.px(hash(i, 7) * W, hash(i, 8) * 140, Math.floor(t * 3 + i) % 6 ? P.night[3] : P.white[0]); const ox = Math.round(lt * 30); for (let i = 0; i < W; i++) fb.vline(i, 150 + Math.round(Math.sin((i + ox) * .05) * 3), H, P.night[2]);
  bigNum('1848', Math.round(W / 2 - textW('1848', 6) / 2), 38, 6, [P.white[0], YL[4], YL[3], YL[3], OR[3], OR[2], OR[1]]); text(fb, 'MASA HINDIA BELANDA', Math.round(W / 2 - textW('MASA HINDIA BELANDA') / 2), 104, P.sky[2]); party(Math.round(lerp(-50, 150, prog(lt, 0, 3))), t, lt < 3, { feet: 150 }); };
SC.batavia = (t, lt) => { A.sky(fb); A.clouds(fb, t); A.hills(fb, 92, 4, LF, 0, 3, 1); A.grass(fb, 0, 112, W, 104, 0, { flowers: 1 }); A.dirt(fb, 0, 136, W, 18, 0);
  A.house(fb, 150, 124, 170, 44, { cols: 8, roofH: 18, gable: 1, door: 1, wall: [P.paper[0]], roof: ST }); A.flagNL(fb, 235, 40, t); A.tree(fb, 40, 124, 14, t); A.tree(fb, 352, 126, 12, t + 1); A.bush(fb, 132, 132, 7); A.bush(fb, 334, 132, 7);
  const gx = 230; actor(A.npc('gub', 0), gx, FEET); actor(A.npc('sailor', 0), 170, FEET); actor(A.npc('sailor', 0), 296, FEET, true); party(Math.round(lerp(-50, 70, prog(lt, 0, 2))), t, lt < 2);
  if (t > S(23.03) - .3) { win(gx - 34, 86, 90, 30); text(fb, 'ROCHUSSEN', gx - 25, 93, RD[2], P.cream[0]); text(fb, 'Gub. Jenderal', gx - 25, 103, WD[1], P.cream[0]); } };
SC.sea = (t, lt) => { A.sky(fb, P.sky, 100); A.clouds(fb, t, 6); A.water(fb, 0, 100, W, 116, t, lt * 30); const x = Math.round(lerp(-60, 290, prog(lt, 0, 4.6))); A.ship(fb, x, 112, t); for (let i = 0; i < 4; i++) A.potPlant(fb, x + 14 + i * 9, 112, .55, t);
  const g = S(25.71); if (t > g) { A.banner(fb, 'Dapat 4 BIBIT SAWIT!', 8); A.itemIcon(fb, Math.round(W / 2 - textW('Dapat 4 BIBIT SAWIT!') / 2) - 18, 9, 'bibit'); } if (t > S(27.72)) { win(270, 40, 104, 22); text(fb, 'TUJUAN: BOGOR', 278, 47, WD[0], P.cream[0]); } };
SC.route = (t, lt, sg) => { mapSea(t); island([[8, 34], [64, 26], [86, 62], [80, 104], [60, 140], [32, 134], [14, 84]]); island([[118, 4], [196, 2], [208, 26], [160, 36], [122, 28]]); island(JAWA.map(([x, y]) => [x + 70, y - 12])); island([[100, 118], [108, 115], [111, 121], [103, 125]]);
  text(fb, 'AFRIKA', 24, 76, P.white[0], G[1]); text(fb, 'PULAU REUNION', 82, 130, YL[4], WA[0]); fb.disc(105, 120, 2, RD[2]); text(fb, 'EROPA', 146, 12, P.white[0], G[1]); text(fb, 'AMSTERDAM', 150, 38, YL[4], WA[0]); fb.disc(160, 30, 2, RD[2]); text(fb, 'BOGOR', 226, 136, YL[4], WA[0]); fb.disc(234, 124, 2.5, RD[2]);
  dashLine([105, 120], [234, 124], sg.kind === 'talk' ? 1 : prog(t, S(30.32), S(30.32) + 1.4), YL[3], 26); dashLine([160, 30], [234, 124], sg.kind === 'talk' ? 1 : prog(t, S(33.36), S(33.36) + 1.2), YL[4], 40);
  if (t > S(30.6)) { win(282, 8, 98, 34); A.itemIcon(fb, 288, 12, 'bibit'); text(fb, 'x2 REUNION', 304, 16, WD[0], P.cream[0]); if (t > S(33.6) || sg.kind === 'talk') { A.itemIcon(fb, 288, 25, 'bibit'); text(fb, 'x2 AMSTERDAM', 304, 29, WD[0], P.cream[0]); } }
  if (sg.kind === 'talk') party(160, t, false, { feet: 96, mo: 'think', mb: 'happy' }); };
SC.bogor = (t, lt, sg) => { const i = sg.i, grow = i >= 10 ? prog(t, S(42.9), S(45.4)) : 0, fruit = i >= 11 ? prog(t, S(48.81), S(48.81) + .6) : 0;
  A.sky(fb); A.clouds(fb, t); A.hills(fb, 90, 5, LF, 0, 1, 1); A.grass(fb, 0, 112, W, 104, 0, { flowers: 1 }); A.dirt(fb, 150, 128, 140, 24, 0);
  A.house(fb, 296, 118, 76, 28, { wall: [P.paper[0]], roof: P.brick, win: 2, roofH: 12 }); A.tree(fb, 30, 126, 15, t); A.tree(fb, 80, 120, 11, t + 2); A.sign(fb, 92, 134, 'KEBUN RAYA BOGOR'); A.fence(fb, 0, 130, 146);
  for (let k = 0; k < 4; k++) { const x = 168 + k * 30; if (grow > 0) A.palm(fb, x, 146, .25 + grow * .7, t + k, { fruitK: fruit, fruit: fruit > 0 }); else if (t > S(36.0) + k * .35 || i > 7) A.potPlant(fb, x, 146, 1, t); }
  const ty = i === 7 ? Math.round(lerp(300, 140, prog(t, S(34.3), S(35.8)))) : 140; actor(A.npc('teys', i === 7 && t < S(35.8) ? Math.floor(t * 8) % 4 : 0), ty, FEET);
  if (i === 8 && sg.kind === 'vo') { win(112, 76, 96, 30); text(fb, 'TEYSMANN', 121, 83, RD[2], P.cream[0]); text(fb, 'Kepala Kebun', 121, 93, WD[1], P.cream[0]); }
  if (i === 9 && sg.kind === 'vo' && t > S(41.53)) { A.banner(fb, 'Status: KOLEKSI TANAMAN', 8); }
  if (i === 10 && t > S(44.0)) A.emote(fb, 211, 70, '!', t); if (i === 11 && t > S(46.05)) { A.bigText(fb, '1853', 20, 20, 3, [P.white[0], YL[4], YL[3], OR[3], OR[2], OR[1], RD[2]]); }
  party(40, t, false, { mo: sg.kind === 'talk' ? sg.lines[Math.min(1, Math.floor((t - sg.t0) / 2.4))][0] === 'OYEN' ? 'talk' : 'n' : 'n', mb: sg.kind === 'talk' ? 'sweat' : 'happy' }); };
SC.spread = (t, lt) => { mapSea(t); for (const p of [SUMATRA, KALIM, JAWA, SULA]) island(p); fb.disc(178, 134, 2.5, RD[2]); text(fb, 'BOGOR', 168, 120, YL[4], WA[0]);
  for (let i = 0; i < 7; i++) { const k = clamp(prog(t, S(50.4), S(54.0)) * 1.3 - i * .05); if (k <= 0) continue; const tx = [100, 230, 120, 200, 260, 90, 150][i], ty = [80, 135, 70, 60, 70, 60, 133][i]; const x = lerp(178, tx, k), y = lerp(134, ty, k) - Math.sin(k * Math.PI) * 20; A.itemIcon(fb, x - 7, y - 8, 'tandan'); }
  if (t > S(54.22)) A.bigText(fb, '1875', 260, 16, 3, [P.white[0], YL[4], YL[3], OR[3], OR[2], OR[1], RD[2]]); if (t > S(56.65)) { fb.disc(70, 38, 3, RD[2]); win(10, 10, 112, 22); text(fb, 'DELI, SUMATRA', 18, 17, RD[2], P.cream[0]); } };
SC.deli = (t, lt, sg) => { const sc = lt * 18; A.sky(fb); A.clouds(fb, t); A.hills(fb, 92, 4, LF, sc * .2, 2, 1); for (let i = 0; i < 4; i++) A.house(fb, ((i * 120 - sc * .4) % 480 + 480) % 480 - 60, 116, 64, 26, { wall: [P.paper[0]], roof: WD, win: 2, roofH: 10 });
  A.grass(fb, 0, 116, W, 100, sc * .8, { flowers: 1 }); A.dirt(fb, 0, 132, W, 22, sc); for (let i = 0; i < 7; i++) { const x = ((i * 60 - sc) % 420 + 420) % 420 - 30; A.palm(fb, x, 132, .95, t + i); }
  party(150, t, sg.kind !== 'talk', { mo: sg.kind === 'talk' ? 'think' : 'n', mb: 'n' }); if (sg.i === 13 && sg.kind === 'vo') { win(260, 40, 110, 32); A.itemIcon(fb, 268, 46, 'minyak'); text(fb, 'MINYAK SAWIT', 286, 48, WD[0], P.cream[0]); text(fb, 'tidak dipakai', 286, 58, RD[2], P.cream[0]); if (t > S(60.79)) { fb.line(264, 44, 368, 68, RD[2]); fb.line(264, 45, 368, 69, RD[2]); } }
  if (sg.i === 14 && sg.kind === 'vo' && t > S(64.14)) A.banner(fb, 'Status: TANAMAN HIAS JALAN', 8); };
SC.port = (t, lt, sg) => { A.sky(fb, [P.sky[0], P.sky[1], P.sky[2], P.sky[3]], 96); A.clouds(fb, t); A.water(fb, 0, 96, W, 50, t); for (let x = 0; x < W; x++) for (let y = 146; y < H; y++) fb.px(x, y, (x + y) % 9 === 0 ? WD[2] : WD[3]); for (let x = 0; x < W; x += 16) { fb.vline(x, 146, 216, WD[1]); } fb.hline(0, W, 146, WD[4]);
  A.ship(fb, 240, 120, t); for (let i = 0; i < 4; i++) A.palm(fb, 20 + i * 34, 146, .8, t + i); A.crate(fb, 196, 146); A.crate(fb, 210, 140, 14, 10);
  const k = prog(t, S(67.0), S(69.0)), hx = Math.round(lerp(300, 180, k)); actor(A.npc('hallet', k < 1 ? Math.floor(t * 8) % 4 : 0, sg.i === 16 && t > S(76.67) ? 'shock' : 'n'), hx, FEET, true);
  if (sg.i === 15 && t > S(67.69)) { win(hx - 44, 64, 112, 30); text(fb, 'ADRIEN HALLET', hx - 35, 71, RD[2], P.cream[0]); text(fb, 'Pengusaha, Belgia', hx - 35, 81, WD[1], P.cream[0]); }
  if (sg.i === 15 && t > S(72.48)) { win(10, 8, 126, 22); text(fb, 'Pernah di: KONGO', 19, 15, WD[0], P.cream[0]); } if (sg.i === 16 && t > S(76.67)) A.emote(fb, hx + 9, FEET - 36, '!', t);
  party(120, t, false, { mo: sg.i === 16 && t > S(76.67) ? 'shock' : 'n' }); };
SC.compare = (t, lt) => { A.sky(fb); A.grass(fb, 0, 100, W, 116, 0, { flowers: 1 }); win(20, 10, 344, 136); text(fb, 'SUMATRA', 70, 20, G[1], P.cream[0]); text(fb, 'AFRIKA', 250, 20, OR[1], P.cream[0]); fb.vline(192, 18, 138, WD[2]);
  A.palm(fb, 92, 124, 1.25, t, { fruitK: 1.5 }); A.palm(fb, 270, 124, .8, t, { fruitK: .7 }); const k = prog(t, S(77.8), S(79.0)), k2 = prog(t, S(79.18), S(80.4));
  for (const [x, a, b] of [[34, 1, .55]]) { } text(fb, 'BUAH', 40, 128, WD[0], P.cream[0]); fb.rect(68, 128, Math.round(80 * k), 5, RD[2]); fb.rect(216, 128, Math.round(44 * k), 5, RD[2]); text(fb, 'TUMBUH', 40, 136, WD[0], P.cream[0]); fb.rect(78, 136, Math.round(74 * k2), 5, G[4]); fb.rect(226, 136, Math.round(36 * k2), 5, G[4]);
  if (t > S(81.0)) { win(206, 28, 140, 22); text(fb, 'Afrika: asal sawit', 216, 35, RD[2], P.cream[0]); } };
SC.estate = (t, lt) => { A.sky(fb); A.clouds(fb, t); A.hills(fb, 90, 4, LF, 0, 0, 1); A.grass(fb, 0, 108, W, 108, 0); const k = prog(t, S(84.0), S(88.0));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const id = r * 9 + c; if (id / 36 > k) continue; A.palm(fb, 40 + c * 38 + (r % 2) * 19, 112 + r * 12, .45 + r * .08, t + id); } A.sign(fb, 46, 150, 'PULU RAJA, ASAHAN');
  if (t > S(83.41)) A.bigText(fb, '1911', 296, 12, 3, [P.white[0], YL[4], YL[3], OR[3], OR[2], OR[1], RD[2]]); actor(A.npc('hallet', 0), 300, FEET); actor(A.npc('worker', 0), 330, FEET, true); party(130, t, false, { mb: 'happy' });
  if (t > S(84.8)) A.banner(fb, 'KEBUN SAWIT KOMERSIAL PERTAMA', 8, RD[1]); };
SC.factory = (t, lt, sg) => { A.sky(fb); A.clouds(fb, t); A.hills(fb, 92, 4, LF, 0, 2, 1); A.grass(fb, 0, 112, W, 104, 0, { flowers: 1 }); A.dirt(fb, 0, 136, W, 16, 0); A.factory(fb, 210, 134, t); A.crate(fb, 190, 148); for (let i = 0; i < 4; i++) A.palm(fb, 20 + i * 36, 134, .8, t + i);
  actor(A.npc('worker', 0), 170, FEET); actor(A.npc('worker', 0), 300, FEET, true); party(110, t, false, { mo: sg.kind === 'talk' ? 'think' : 'n', mb: sg.kind === 'talk' ? 'happy' : 'n' }); if (sg.kind === 'vo' && t > S(92.88) - .4) A.sign(fb, 330, 150, 'SUNGAI LIPUT, ACEH');
  if (sg.kind === 'vo' && t > S(90.38)) A.banner(fb, 'PABRIK SAWIT PERTAMA', 8, RD[1]); };
SC.europe = (t, lt) => { A.sky(fb, [P.stone[3], P.stone[4], P.sky[2], P.sky[3]], 110); A.clouds(fb, t, 2, 20, 3, [P.stone[3], P.stone[4], P.stone[5]]); for (let i = 0; i < 6; i++) A.house(fb, i * 66 - 6, 130, 60, 44 + (i % 3) * 8, { wall: [[P.brick[3], P.stone[4], P.cream[0]][i % 3]], roof: ST, win: 2, roofH: 12, gable: 1 });
  for (let x = 0; x < W; x++) for (let y = 130; y < H; y++) fb.px(x, y, ((x >> 3) + (y >> 2)) % 2 ? ST[3] : ST[2]); A.factory(fb, 300, 130, t); party(Math.round(lerp(-50, 140, prog(lt, 0, 2.5))), t, lt < 2.5, { feet: 150 });
  if (t > S(96.59)) { win(20, 10, 160, 32); text(fb, 'EROPA BUTUH:', 28, 16, WD[0], P.cream[0]); A.itemIcon(fb, 28, 26, 'minyak'); text(fb, 'MINYAK SAWIT  x BANYAK', 46, 29, RD[2], P.cream[0]); } };
SC.shop = (t, lt, sg) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, y < 120 ? ((x % 24 < 1) ? WD[1] : (y % 12 < 1 ? WD[2] : WD[3])) : (((x >> 4) + (y >> 4)) % 2 ? WD[2] : WD[1]));
  fb.rect(0, 92, W, 30, WD[2]); fb.hline(0, W, 92, WD[4]); for (let i = 0; i < 12; i++) { fb.rect(14 + i * 30, 60, 18, 30, [P.pink[2], P.paper[0], YL[3]][i % 3]); fb.hline(14 + i * 30, 31 + i * 30, 60, P.white[0]); }
  actor(A.npc('shop', 0), 182, 122); win(222, 32, 154, 74); text(fb, 'TOKO EROPA', 232, 39, RD[2], P.cream[0]); const it = [['sabun', 'SABUN', S(104.16)], ['lilin', 'LILIN', S(104.79)], ['margarin', 'MARGARIN', S(107.33)]];
  it.forEach(([k, n, t0], j) => { if (t < t0 && sg.kind === 'vo') return; A.itemIcon(fb, 232, 50 + j * 16, k); text(fb, n, 252, 53 + j * 16, WD[0], P.cream[0]); text(fb, 'dari minyak sawit', 300, 53 + j * 16, G[1], P.cream[0]); });
  if (t > S(105.87) && t < S(107.2) && sg.kind === 'vo') { win(20, 14, 150, 22); text(fb, 'LEMAK HEWAN', 30, 21, WD[0], P.cream[0]); fb.line(26, 24, 164, 26, RD[2]); }
  if (t < S(104.0) && sg.kind === 'vo') A.banner(fb, 'REVOLUSI INDUSTRI', 8); party(60, t, false, { feet: 150, mo: sg.kind === 'talk' ? 'happy' : 'n', mb: 'happy' }); };
SC.africa = (t, lt, sg) => { A.sky(fb, [P.sky[0], OR[4], OR[5], YL[4]], 120); A.hills(fb, 96, 5, P.dirt, t * 2, 0, 2); A.grass(fb, 0, 112, W, 104, 0, { ramp: [P.grass[1], P.grass[2], P.grass[3], P.yellow[2], P.yellow[3], P.yellow[4]] });
  for (let i = 0; i < 11; i++) A.palm(fb, 10 + i * 36 + hash(i, 3) * 14, 132 + hash(i, 4) * 12, .7 + hash(i, 5) * .5, t + i, { lean: (hash(i, 6) - .5) * 1.5 }); if (t > S(113.86)) A.banner(fb, 'POHON SAWIT LIAR', 8);
  if (sg.i >= 25 || t > S(114.9)) { const f = sg.i === 25 && sg.kind === 'vo' ? 1 - prog(t, S(115.0), S(116.4)) * .8 : .2; win(250, 36, 124, 30); text(fb, 'PASOKAN', 258, 42, WD[0], P.cream[0]); fb.rect(258, 52, 108, 7, WD[1]); fb.rect(259, 53, Math.round(106 * f), 5, f < .4 ? RD[2] : G[4]); }
  party(100, t, false, { mo: 'think' }); };
SC.stats = (t, lt, sg) => { A.sky(fb); A.grass(fb, 0, 110, W, 106, 0, { flowers: 1 }); win(40, 8, 304, 136); text(fb, 'MINYAK PER 1 HEKTAR', 120, 16, WD[0], P.cream[0]);
  const k = sg.kind === 'talk' ? 1 : prog(t, S(124.0), S(125.6)), k2 = sg.kind === 'talk' ? 1 : prog(t, S(126.3), S(126.9)); const base = 128;
  fb.rect(90, base - Math.round(96 * k), 46, Math.round(96 * k), OR[3]); fb.rect(90, base - Math.round(96 * k), 6, Math.round(96 * k), OR[4]); fb.rect(130, base - Math.round(96 * k), 6, Math.round(96 * k), OR[1]); A.itemIcon(fb, 106, base + 2, 'tandan'); text(fb, 'SAWIT', 92, base - Math.round(96 * k) - 10, RD[2], P.cream[0]);
  fb.rect(232, base - Math.round(10 * k2), 46, Math.round(10 * k2), YL[3]); A.itemIcon(fb, 248, base + 2, 'kedelai'); text(fb, 'KEDELAI', 232, base - 22, WD[0], P.cream[0]); fb.hline(60, 320, base, WD[1]);
  if (k >= 1) A.bigText(fb, '10x', 160, 60, 3, [P.white[0], YL[4], YL[3], OR[3], OR[2], OR[1], RD[2]]); party(330, t, false, { feet: 196, flip: true, mo: sg.kind === 'talk' ? 'think' : 'shock', mb: 'happy' }); };
SC.chance = (t, lt) => { mapSea(t); island([[120, 4], [210, 2], [222, 34], [166, 46], [124, 34]]); island(SUMATRA.map(([x, y]) => [x + 150, y + 90]).map(([x, y]) => [x * .9 + 30, y * .9 + 10])); text(fb, 'EROPA', 150, 16, P.white[0], G[1]); text(fb, 'SUMATRA', 230, 120, P.white[0], G[1]);
  dashLine([170, 30], [262, 140], prog(t, S(131.62), S(132.8)), YL[4], -40); win(10, 70, 160, 44); A.itemIcon(fb, 18, 78, 'minyak'); text(fb, 'Eropa: butuh minyak', 36, 81, WD[0], P.cream[0]); if (t > S(131.62)) { A.itemIcon(fb, 18, 93, 'tandan'); text(fb, 'Sumatra: bisa memasok', 36, 96, G[1], P.cream[0]); }
  fb.shadow(330, 150, 8, 2); fb.blit(A.npc('hallet', 0), 320, 117); A.emote(fb, 329, 112, '!', t); };
SC.expand = (t, lt) => { A.sky(fb); A.clouds(fb, t); A.grass(fb, 0, 90, W, 126, 0); const k = prog(lt, .4, 4.0); for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) { const id = (r * 12 + c); if (hash(id, 9) > k * 1.1) continue; A.palm(fb, 10 + c * 32 + (r % 2) * 16, 96 + r * 10, .3 + r * .07, t + id, { fruit: r > 2 }); }
  if (t > S(135.51)) A.banner(fb, 'PERHITUNGAN HALLET: BENAR!', 8, G[1]); if (t > S(137.64)) { win(130, 36, 124, 22); text(fb, 'KEBUN MELUAS', 152, 43, RD[2], P.cream[0]); } };
SC.family = (t, lt, sg) => { A.sky(fb, [P.night[1], P.night[2], P.navy[2], P.navy[3]], 120); for (let i = 0; i < 40; i++) fb.px(hash(i, 2) * W, hash(i, 3) * 90, Math.floor(t * 3 + i) % 6 ? P.navy[4] : P.white[0]); A.grass(fb, 0, 112, W, 104, 0, { ramp: [P.grass[0], P.grass[0], P.grass[1], P.grass[2], P.grass[3], P.grass[3]] });
  for (let k = 0; k < 4; k++) A.palm(fb, 140 + k * 34, 112, .8, t + k); const kk = sg.kind === 'talk' ? 1 : prog(t, S(142.56), S(143.8)); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const id = k * 3 + j; if (id / 12 > kk) continue; const x = 116 + id * 14; fb.line(140 + k * 34, 114, x, 140, P.yellow[2]); A.potPlant(fb, x, 148, .7, t); }
  if (t > S(144.54) || sg.kind === 'talk') { win(10, 10, 150, 46); A.itemIcon(fb, 18, 18, 'bibit'); text(fb, 'DURA DELI', 36, 18, RD[2], P.cream[0]); text(fb, 'Induk benih unggul.', 18, 34, WD[0], P.cream[0]); text(fb, 'Keturunan 4 pohon Bogor.', 18, 44, WD[1], P.cream[0]); }
  party(40, t, false, { mo: 'happy', mb: sg.kind === 'talk' ? 'shock' : 'happy' }); };
SC.final = (t, lt, sg) => { A.sky(fb, [P.orange[2], P.orange[3], P.orange[4], P.yellow[4]], 110); fb.shadedEll(300, 96, 22, 22, [P.orange[3], P.yellow[2], P.yellow[3], P.yellow[4], P.white[0]], 3); A.hills(fb, 96, 4, LF, 0, 1, 1); A.grass(fb, 0, 108, W, 108, 0);
  for (let i = 0; i < 12; i++) A.palm(fb, 6 + i * 34, 120 + (i % 2) * 6, .7, t + i); win(20, 8, 168, 60); text(fb, 'PRODUKSI INDONESIA', 30, 14, WD[1], P.cream[0]); if (t > S(150.61) || sg.kind === 'talk') { A.bigText(fb, '46 JUTA TON', 30, 28, 2, [P.white[0], YL[4], YL[3], OR[3], OR[2], RD[2], RD[1]]); text(fb, 'per tahun  (USDA)', 30, 52, WD[0], P.cream[0]); }
  if (t > S(153.6) || sg.kind === 'talk') { win(210, 8, 140, 60); const cx = 244, cy = 38, r = 22; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (x * x + y * y > r * r) continue; const a = (Math.atan2(x, -y) + 2 * Math.PI) % (2 * Math.PI); fb.px(cx + x, cy + y, a < 2 * Math.PI * .6 * (sg.kind === 'talk' ? 1 : prog(t, S(153.6), S(154.6))) ? (x < 0 ? RD[3] : RD[2]) : P.stone[4]); } text(fb, '60%', 274, 26, RD[2], P.cream[0]); text(fb, 'produksi', 274, 38, WD[0], P.cream[0]); text(fb, 'dunia', 274, 48, WD[0], P.cream[0]); }
  party(150, t, false, { mo: 'happy', mb: sg.kind === 'talk' ? 'shock' : 'happy' }); };
SC.outro = (t, lt) => { A.sky(fb, [P.orange[2], P.orange[3], P.orange[4], P.yellow[4]], 110); A.hills(fb, 96, 4, LF, lt * 6, 1, 1); A.grass(fb, 0, 108, W, 108, lt * 30); for (let i = 0; i < 8; i++) A.palm(fb, ((i * 60 - lt * 30) % 480 + 480) % 480 - 40, 130, .9, t + i);
  if (lt < 2.6) { party(150, t, false, { mo: 'happy', mb: 'happy' }); win(112, 50, 160, 36); if (lt < 1.4) { text(fb, 'MENYIMPAN' + '...'.slice(0, 1 + Math.floor(lt * 4) % 3), 124, 58, WD[0], P.cream[0]); fb.rect(124, 72, 136, 6, WD[1]); fb.rect(125, 73, Math.round(134 * lt / 1.4), 4, G[4]); } else text(fb, 'BAB 1 TERSIMPAN!', Math.round(W / 2 - textW('BAB 1 TERSIMPAN!') / 2), 64, Math.floor(lt * 6) % 3 ? RD[2] : WD[0], P.cream[0]); return; }
  party(150, t, true, { mo: 'happy', mb: 'happy', feet: 196 });
  const lines = [['NASKAH DAN NARASI', 'OyenSawit'], ['PEMERAN', 'Oyen dan Bibit'], ['SUMBER DATA', 'lihat deskripsi video'], ['BERSAMBUNG', 'Bab 2: Tanaman Ajaib?']]; const k = lt - 2.6;
  if (lt <= 9) lines.forEach(([a, b], i) => { const y = Math.round(150 - (k - i * 1.5) * 28); if (y < -20 || y > 170) return; text(fb, a, Math.round(W / 2 - textW(a) / 2), y, P.white[0], P.ink[0]); text(fb, b, Math.round(W / 2 - textW(b) / 2), y + 11, YL[4], P.ink[0]); });
  if (lt > 9) { win(104, 40, 176, 58); A.bigText(fb, 'OYENSAWIT', Math.round(W / 2 - textW('OYENSAWIT', 2) / 2), 50, 2, [YL[4], YL[3], OR[3], OR[2], OR[1], RD[2], RD[1]]); text(fb, 'Subscribe untuk Bab 2', Math.round(W / 2 - textW('Subscribe untuk Bab 2') / 2), 76, RD[2], P.cream[0]); A.emote(fb, 270, 46, '♥', t); } };

// ---------- peristiwa suara ----------
const EV = []; const ev = (t, k) => EV.push([+t.toFixed(3), k]);
ev(.4, 'logo'); ev(1.3, 'step'); ev(2.7, 'heart'); ev(3.6, 'title'); ev(7.1, 'cursor'); ev(7.2, 'select');
ev(S(4.37), 'tick'); ev(ST0[2] - .3, 'encounter'); ev(S(10.59), 'hit'); ev(ST0[3] - .2, 'bitdrop'); ev(S(23.03) - .3, 'blip'); ev(S(25.71), 'itemget'); ev(S(30.32), 'cursor'); ev(S(30.6), 'item'); ev(S(33.36), 'cursor'); ev(S(33.6), 'item');
for (let k = 0; k < 4; k++) ev(S(36.0) + k * .35, 'plant'); ev(S(38.0), 'blip'); ev(S(41.53), 'status'); ev(S(42.9), 'grow'); ev(S(44.0), 'emote'); ev(S(46.05), 'pop'); ev(S(48.81), 'ripe'); ev(S(50.4), 'whoosh'); ev(S(54.22), 'pop'); ev(S(56.65), 'blip'); ev(S(60.79), 'buzz'); ev(S(64.14), 'status');
ev(S(67.0), 'step'); ev(S(67.69), 'blip'); ev(S(72.48), 'blip'); ev(S(76.67), 'emote'); ev(S(77.8), 'rise'); ev(S(83.41), 'pop'); ev(S(84.0), 'grow'); ev(S(84.8), 'status'); ev(S(90.38), 'status'); ev(S(96.59), 'item');
ev(S(104.16), 'item'); ev(S(104.79), 'item'); ev(S(105.87), 'buzz'); ev(S(107.33), 'item'); ev(S(113.86), 'status'); ev(S(115.0), 'down'); ev(S(124.0), 'rise'); ev(S(126.3), 'down'); ev(S(131.62), 'cursor'); ev(S(131.62) + .1, 'emote'); ev(S(135.51), 'levelup'); ev(S(137.64), 'grow');
ev(S(142.56), 'grow'); ev(S(144.54), 'itemget'); ev(S(150.61), 'pop'); ev(S(153.6), 'rise'); const oo = TL[TL.length - 1].t0; for (let i = 0; i < 6; i++) ev(oo + i * .22, 'savetick'); ev(oo + 1.4, 'savedone'); ev(oo + 11.2, 'heart');
window.EVENTS = EV.sort((a, b) => a[0] - b[0]);
window.TALKS = TL.filter(s => s.kind === 'talk').flatMap(s => s.lines.map((ln, i) => [s.t0 + i * (s.t1 - s.t0) / s.lines.length, ln[0], ln[1].length / 32]));
window.AREAS = TL.map(s => [s.t0, s.t1, s.scene, s.kind]); window.SHOTS = TL;
const CUTS = TL.map(s => s.t0).filter((t, i) => i && TL[i].scene !== TL[i - 1].scene); window.CUTS = CUTS;

// ---------- frame ----------
const fb2 = new FB(); const ez = k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
function zoomTo(cx, cy, z) { const hw = W / (2 * z), hh = H / (2 * z); cx = clamp(cx, hw, W - hw); cy = clamp(cy, hh, H - hh); for (let y = 0; y < H; y++) { const sy = Math.floor(cy - hh + (y + .5) / z); for (let x = 0; x < W; x++) fb2.d[y * W + x] = fb.d[sy * W + Math.floor(cx - hw + (x + .5) / z)]; } fb.d.set(fb2.d); }
function frame(t) { const sg = segAt(t), st = sceneStart(sg.scene, t); fb.clear(P.ink[0]); LASTP = null; SC[sg.scene](t, t - st, sg);
  if (sg.kind === 'talk' && LASTP) { const k = ez(prog(t, sg.t0, sg.t0 + .45)) * (1 - ez(prog(t, sg.t1 - .4, sg.t1))); if (k > 0) zoomTo(LASTP[0], LASTP[1] - 6, 1 + k); }
  if (sg.kind === 'vo') A.dialog(fb, { portrait: A.portrait('NARATOR'), name: 'NARATOR', text: sg.src[3], t: t - sg.t0, cps: sg.src[3].length / Math.max(.8, (sg.t1 - sg.t0) * .92) });
  else if (sg.kind === 'talk') { const n = sg.lines.length, per = (sg.t1 - sg.t0) / n, i = Math.min(n - 1, Math.floor((t - sg.t0) / per)), [who, s] = sg.lines[i]; A.dialog(fb, { portrait: A.portrait(who), name: who, text: s, t: t - sg.t0 - i * per, cps: 32 }); }
  let lut = sg.scene === 'final' || sg.scene === 'outro' ? LUT.dusk : LUT.full, mos = 1;
  CUTS.forEach((ct, i) => { const w = i === 0 ? .9 : .22, d = t - ct; if (d > -w && d < w) { const f = 1 - Math.abs(d) / w; lut = darken(lut, i === 0 ? Math.min(1, f * 1.3) : f * .75); if (i > 0) mos = Math.max(mos, 1 + Math.round(f * 5)); } });
  if (t < .5) lut = darken(lut, 1 - t / .5); if (t > DUR - .8) lut = darken(lut, (t - (DUR - .8)) / .8);
  OUT.present(fb, lut); if (mos > 1) OUT.post(u => mosaic(u, mos)); OUT.show(); }
window.frame = frame;
window.frameJPEG = (t, q = .92) => { frame(t); return cv.toDataURL('image/jpeg', q).split(',')[1]; };
window.READY = true;
