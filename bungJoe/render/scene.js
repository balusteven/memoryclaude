import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

for (const [fam, url, w] of [
  ['Fredoka', 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2', '700'],
  ['Pixel', 'node_modules/@fontsource/press-start-2p/files/press-start-2p-latin-400-normal.woff2', '400'],
]) { const ff = new FontFace(fam, `url(${url})`, { weight: w }); await ff.load(); document.fonts.add(ff); }

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xfff4e6, 0xffa060, 1.2));
const key = new THREE.DirectionalLight(0xfff3e2, 3.2); key.position.set(-6, 10, 12); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 9, bottom: -3, near: 1, far: 50 });
scene.add(key);
const rim = new THREE.DirectionalLight(0xffd29a, 2.6); rim.position.set(8, 6, -8); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xcfe4ff, 1.4); rim2.position.set(-9, 4, -6); scene.add(rim2);

const plastic = (hex, r = 0.3) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: 0 });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const rbox = (w, h, d, m, r = 0.08) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof m === 'number' ? plastic(m) : m);
const cyl = (rt, rb, h, m, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof m === 'number' ? plastic(m) : m);

// ---------- faces
const FACE_CACHE = {};
function faceTex(opt = {}) {
  const k = JSON.stringify(opt); if (FACE_CACHE[k]) return FACE_CACHE[k];
  const { mood = 'excited', lashes = false, mustache = false, glasses = false, brow = '#2a1a12' } = opt;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const ink = '#1a1420'; g.lineCap = 'round'; g.lineJoin = 'round';
  // brows: [inner y, outer y, arch]
  const B = { excited: [122, 122, 32], happy: [122, 122, 18], surprised: [96, 96, 30], sad: [100, 128, 0], confused: [122, 122, 18], determined: [134, 108, 0] }[mood];
  g.strokeStyle = brow; g.lineWidth = 20;
  for (const ex of [172, 340]) { const s = ex < 256 ? 1 : -1; const xin = ex + s * 40, xout = ex - s * 40;
    let yin = B[0], yout = B[1]; if (mood === 'confused' && ex > 256) { yin -= 26; yout -= 34; }
    g.beginPath(); g.moveTo(xout, yout); g.quadraticCurveTo(ex, (yin + yout) / 2 - B[2], xin, yin); g.stroke(); }
  const eye = (ex, ry = 40, rx = 30) => { g.fillStyle = ink; g.beginPath(); g.ellipse(ex, 200, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex + rx * 0.33, 200 - ry * 0.4, rx * 0.37, ry * 0.33, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ex - rx * 0.33, 200 + ry * 0.5, rx * 0.18, 0, Math.PI * 2); g.fill(); };
  for (const ex of [172, 340]) {
    if (mood === 'happy') { g.lineWidth = 18; g.strokeStyle = ink; g.beginPath(); g.arc(ex, 214, 30, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
    else if (mood === 'surprised') { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, 200, 44, 0, Math.PI * 2); g.fill(); g.lineWidth = 9; g.strokeStyle = ink; g.stroke(); eye(ex, 22, 20); }
    else if (mood === 'sad') eye(ex, 34, 28);
    else if (mood === 'determined') eye(ex, 32, 30);
    else eye(ex);
    if (lashes) { g.strokeStyle = ink; g.lineWidth = 9; const s = ex < 256 ? -1 : 1; const y0 = mood === 'happy' ? 190 : 170;
      g.beginPath(); g.moveTo(ex + s * 26, y0 + 4); g.lineTo(ex + s * 44, y0 - 10); g.stroke(); g.beginPath(); g.moveTo(ex + s * 14, y0 - 6); g.lineTo(ex + s * 26, y0 - 24); g.stroke(); }
  }
  if (mood === 'sad') { g.fillStyle = 'rgba(90,170,255,0.9)'; g.beginPath(); g.ellipse(352, 262, 12, 18, 0, 0, Math.PI * 2); g.fill(); }
  if (mood === 'determined') { g.fillStyle = 'rgba(255,255,255,0)'; }
  if (glasses) { g.lineWidth = 12; g.strokeStyle = '#3b2b20'; for (const ex of [172, 340]) { g.beginPath(); g.roundRect(ex - 58, 152, 116, 100, 26); g.stroke(); } g.beginPath(); g.moveTo(230, 196); g.lineTo(282, 196); g.stroke(); }
  if (mood !== 'sad') { g.fillStyle = 'rgba(255,105,110,0.42)'; for (const ex of [108, 404]) { g.beginPath(); g.ellipse(ex, 276, 36, 21, 0, 0, Math.PI * 2); g.fill(); } }
  if (mustache) { g.fillStyle = '#2a1a12'; g.beginPath(); g.ellipse(222, 300, 44, 17, -0.18, 0, Math.PI * 2); g.ellipse(290, 300, 44, 17, 0.18, 0, Math.PI * 2); g.fill(); }
  const my = mustache ? 318 : 290;
  g.strokeStyle = ink; g.lineWidth = 12;
  if (mood === 'excited' || mood === 'happy') {
    const mw = mood === 'excited' ? 84 : 62, mh = mood === 'excited' ? 118 : 74;
    const mouth = () => { g.beginPath(); g.moveTo(256 - mw + 14, my); g.lineTo(256 + mw - 14, my); g.quadraticCurveTo(256 + mw, my, 256 + mw - 4, my + 14);
      g.bezierCurveTo(256 + mw - 14, my + mh * 0.85, 256 + 30, my + mh, 256, my + mh); g.bezierCurveTo(256 - 30, my + mh, 256 - mw + 14, my + mh * 0.85, 256 - mw + 4, my + 14);
      g.quadraticCurveTo(256 - mw, my, 256 - mw + 14, my); g.closePath(); };
    mouth(); g.fillStyle = '#6e1420'; g.fill();
    g.save(); mouth(); g.clip();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(256, my - 4, mw * 0.95, mh * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff6f86'; g.beginPath(); g.ellipse(256, my + mh * 0.92, mw * 0.62, mh * 0.32, 0, 0, Math.PI * 2); g.fill();
    g.restore(); mouth(); g.stroke();
  } else if (mood === 'surprised') {
    g.fillStyle = '#6e1420'; g.beginPath(); g.ellipse(256, my + 40, 30, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (mood === 'sad') {
    g.beginPath(); g.moveTo(206, my + 44); g.quadraticCurveTo(256, my + 4, 306, my + 44); g.stroke();
  } else if (mood === 'confused') {
    g.beginPath(); g.moveTo(206, my + 30); g.bezierCurveTo(230, my + 10, 250, my + 50, 272, my + 26); g.quadraticCurveTo(290, my + 12, 306, my + 22); g.stroke();
  } else if (mood === 'determined') {
    g.beginPath(); g.moveTo(196, my + 16); g.quadraticCurveTo(256, my + 56, 316, my + 10); g.lineTo(300, my + 4); g.quadraticCurveTo(256, my + 30, 210, my + 8); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; FACE_CACHE[k] = t; return t;
}
function starTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const star = (cx, cy, R, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const rad = i % 2 ? r : R; const a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } g.closePath(); };
  g.lineJoin = 'round'; star(128, 136, 108, 46); g.lineWidth = 18; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = '#ff7a00'; g.fill();
  star(118, 124, 42, 18); g.fillStyle = 'rgba(255,220,150,0.6)'; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- character factory
function makeChar(o) {
  const { skin = 0xeab184, shirt, shirt2 = shirt, pants, hair = 0x2a1a12, style = 'neat', skirt = null, face = {}, logo = false, scale = 1, shoes = 0xffffff, sole = 0xff7a1a, hijab = null, peci = false, legs = null, skirtLen = 1.0 } = o;
  const root = new THREE.Group(); scene.add(root); const body = new THREE.Group(); root.add(body);
  const legM = plastic(pants);
  const mkLeg = (x) => { const p = new THREE.Group(); p.position.set(x, 1.5, 0); const l = rbox(0.6, 1.5, 0.74, legs != null ? plastic(legs) : legM, 0.06); l.position.y = -0.75; p.add(l);
    const sh = rbox(0.66, 0.32, 0.86, shoes, 0.08); sh.position.set(0, -1.36, 0.06); p.add(sh);
    const so = rbox(0.68, 0.1, 0.88, sole, 0.04); so.position.set(0, -1.5, 0.06); p.add(so); body.add(p); return p; };
  mkLeg(-0.31); mkLeg(0.31);
  if (skirt != null) { const L = skirtLen; const sk = cyl(0.74, 0.8 + 0.28 * L, L, plastic(skirt, 0.45), 28); sk.scale.z = 0.78; sk.position.y = 1.8 - L / 2; body.add(sk);
    const band = cyl(0.76, 0.76, 0.12, plastic(skirt, 0.45), 28); band.scale.z = 0.78; band.position.y = 1.76; body.add(band); }
  else { const hip = rbox(1.27, 0.26, 0.74, legM, 0.05); hip.position.y = 1.6; body.add(hip); }
  const torso = rbox(1.38, 1.32, 0.8, shirt, 0.1); torso.position.y = 2.38; body.add(torso);
  const collar = mesh(new THREE.TorusGeometry(0.3, 0.07, 10, 28), plastic(shirt2)); collar.rotation.x = Math.PI / 2; collar.position.y = 3.04; body.add(collar);
  const hem = rbox(1.4, 0.14, 0.82, shirt2, 0.05); hem.position.y = 1.78; body.add(hem);
  if (logo) { const lg = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshStandardMaterial({ map: starTex(), roughness: 0.4, transparent: true })); lg.position.set(-0.34, 2.68, 0.405); body.add(lg); }
  const mkArm = (sd) => { const p = new THREE.Group(); p.position.set(sd * 0.88, 2.85, 0);
    const sl = rbox(0.42, 0.5, 0.46, shirt, 0.08); sl.position.y = -0.2; p.add(sl);
    const cf = rbox(0.44, 0.1, 0.48, shirt2, 0.04); cf.position.y = -0.46; p.add(cf);
    const a = rbox(0.36, 0.72, 0.4, skin, 0.08); a.position.y = -0.82; p.add(a);
    const fist = rbox(0.42, 0.36, 0.44, skin, 0.1); fist.position.y = -1.3; p.add(fist);
    const thumb = rbox(0.15, 0.17, 0.34, skin, 0.07); thumb.position.set(0.02, -1.24, 0.3); thumb.visible = false; p.add(thumb);
    body.add(p); return { p, thumb }; };
  const armL = mkArm(-1), armR = mkArm(1);
  const neck = cyl(0.22, 0.22, 0.2, skin, 16); neck.position.y = 3.1; body.add(neck);
  const headPiv = new THREE.Group(); headPiv.position.y = 3.15; body.add(headPiv);
  const head = rbox(1.2, 1.12, 1.08, plastic(skin, 0.32), 0.22); head.position.y = 0.58; headPiv.add(head);
  const fpl = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.06), new THREE.MeshStandardMaterial({ map: faceTex(face), transparent: true, roughness: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  fpl.position.set(0, 0.54, 0.545); headPiv.add(fpl);
  const hm = plastic(hair, 0.42);
  const add = (m, x, y, z, rz = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, 0, rz); headPiv.add(m); return m; };
  if (!hijab) for (const sx of [-1, 1]) add(rbox(0.12, 0.26, 0.2, skin, 0.05), sx * 0.64, 0.52, 0);
  if (style === 'neat') {
    add(rbox(1.3, 0.36, 1.18, hm, 0.14), 0, 1.13, -0.02);                 // cap
    add(rbox(1.3, 0.92, 0.32, hm, 0.12), 0, 0.73, -0.45);                 // back
    for (const sx of [-1, 1]) add(rbox(0.12, 0.44, 0.9, hm, 0.05), sx * 0.64, 0.92, -0.06); // sideburn panels
    add(rbox(1.28, 0.26, 0.3, hm, 0.1), 0, 1.02, 0.47);                   // straight fringe
    add(rbox(0.86, 0.3, 1.2, hm, 0.15), -0.2, 1.33, 0.0, 0.1);            // side-swept volume
    add(rbox(0.36, 0.24, 1.1, hm, 0.1), 0.43, 1.29, -0.02);               // part side
  } else if (style === 'short') {
    add(rbox(1.28, 0.32, 1.16, hm, 0.12), 0, 1.12, -0.02); add(rbox(1.28, 0.8, 0.3, hm, 0.1), 0, 0.78, -0.45);
    add(rbox(1.24, 0.18, 0.22, hm, 0.07), 0, 1.0, 0.5);
  } else if (style === 'pig') {
    add(rbox(1.3, 0.36, 1.18, hm, 0.14), 0, 1.13, -0.02); add(rbox(1.3, 1.0, 0.32, hm, 0.1), 0, 0.7, -0.45);
    add(rbox(1.26, 0.24, 0.26, hm, 0.08), 0, 1.0, 0.5);
    for (const sx of [-1, 1]) { add(mesh(new THREE.SphereGeometry(0.3, 16, 12), hm), sx * 0.8, 0.82, -0.15); add(mesh(new THREE.SphereGeometry(0.12, 12, 10), plastic(0xff4d8d)), sx * 0.68, 0.98, -0.1); }
  } else if (style === 'gray') {
    add(rbox(1.28, 0.22, 1.16, hm, 0.1), 0, 1.08, -0.02); add(rbox(1.28, 0.7, 0.28, hm, 0.1), 0, 0.72, -0.45);
    for (const sx of [-1, 1]) add(rbox(0.12, 0.4, 0.8, hm, 0.05), sx * 0.64, 0.72, -0.1);
  }
  if (peci) { const p = cyl(0.6, 0.62, 0.36, plastic(0x1a1a1a, 0.6), 4); p.rotation.y = Math.PI / 4; p.scale.set(1.0, 1, 0.82); p.position.set(0, 1.3, 0); headPiv.add(p); }
  if (hijab) {
    const hj = plastic(hijab, 0.5);
    add(rbox(1.38, 0.46, 1.24, hj, 0.22), 0, 1.14, -0.02); add(rbox(1.36, 1.3, 0.36, hj, 0.14), 0, 0.6, -0.47);
    for (const sx of [-1, 1]) add(rbox(0.16, 1.22, 1.08, hj, 0.07), sx * 0.67, 0.56, -0.04);
    const drape = cyl(0.72, 1.0, 0.62, hj, 28); drape.scale.z = 0.72; drape.position.y = -0.12; headPiv.add(drape);
  }
  root.scale.setScalar(scale);
  root.traverse(m => { if (m.isMesh && m !== fpl) { m.castShadow = true; m.receiveShadow = true; } });
  return { root, body, armL, armR, headPiv, fpl, face };
}

const joe = makeChar({ shirt: 0x1f6fe5, shirt2: 0x7fc0ff, pants: 0x1c2a4d, style: 'neat', face: { mood: 'excited' }, logo: true });
const ibu = makeChar({ skin: 0xe2a577, shirt: 0xe0558f, shirt2: 0xffb3cf, pants: 0x6b3fa0, skirt: 0x6b3fa0, skirtLen: 1.55, legs: 0x6b3fa0, hijab: 0x8a5cd0, style: 'none', face: { mood: 'happy', lashes: true }, shoes: 0x6b3fa0, sole: 0x4a2a7a });
const ayah = makeChar({ skin: 0xd9996a, shirt: 0x2e9e5b, shirt2: 0xbfeccf, pants: 0x5a4632, style: 'short', face: { mood: 'happy', mustache: true }, shoes: 0x3a2a1a, sole: 0x22160c });
const adik = makeChar({ skin: 0xf0be92, shirt: 0xffffff, shirt2: 0xffffff, pants: 0xd02a2a, skirt: 0xd02a2a, skirtLen: 0.95, legs: 0xf4f4f4, style: 'pig', hair: 0x3a2414, face: { mood: 'excited', lashes: true }, scale: 0.8, shoes: 0x222222, sole: 0x111111 });
const kakek = makeChar({ skin: 0xcf9466, shirt: 0x9a5a2a, shirt2: 0xe2b77a, pants: 0x3a3a3a, style: 'gray', hair: 0xd8d8d8, peci: true, face: { mood: 'happy', glasses: true, mustache: true, brow: '#cfcfcf' }, shoes: 0x3a2a1a, sole: 0x22160c });
const CAST = [joe, ibu, ayah, adik, kakek];
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

function joePose() {
  const j = joe; j.root.position.set(0, 0, 0); j.root.rotation.set(0, -0.22, 0); j.headPiv.rotation.set(-0.06, 0.12, 0.08);
  j.armR.p.rotation.set(0, 0, 2.55); j.armR.thumb.visible = false;
  j.armL.p.rotation.set(-1.45, 0.75, -0.05); j.armL.thumb.visible = true; j.body.rotation.z = 0.03;
}
function show(list) { CAST.forEach(c => c.root.visible = list.includes(c)); }

// ---------- 2D
const out = document.createElement('canvas'); document.body.appendChild(out);
function background(g, W, H, cx, cy) {
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.6);
  gr.addColorStop(0, '#ffc34d'); gr.addColorStop(0.45, '#ff9a1a'); gr.addColorStop(1, '#ff6a00');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(255,240,200,0.16)';
  const n = 20, R = Math.hypot(W, H);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + Math.PI / n) * R, Math.sin(a + Math.PI / n) * R); g.closePath(); g.fill(); }
  g.restore();
}
function cubes(g, W, H, list) {
  for (const [x, y, s, col, rot] of list) {
    g.save(); g.translate(x * W, y * H); g.rotate(rot); const S = s * Math.min(W, H);
    g.fillStyle = 'rgba(120,40,0,0.18)'; g.fillRect(-S / 2 + S * 0.08, -S / 2 + S * 0.1, S, S);
    g.fillStyle = col; g.fillRect(-S / 2, -S / 2, S, S);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-S / 2, -S / 2, S, S * 0.18);
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(-S / 2, S / 2 - S * 0.16, S, S * 0.16);
    g.restore();
  }
}
function render3D(W, H, tx, ty, camPos, look, fov) {
  renderer.setSize(W, H, false);
  const cam = new THREE.PerspectiveCamera(fov, W / H, 0.5, 100);
  cam.position.copy(camPos); cam.lookAt(look);
  cam.setViewOffset(W, H, W / 2 - tx, H / 2 - ty, W, H); cam.updateProjectionMatrix();
  renderer.render(scene, cam); return renderer.domElement;
}
function outlined(g, txt, x, y, fill, stroke, lw) { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

window.render = (kind) => {
  joePose();
  if (kind === 'profile') {
    show([joe]);
    const W = 2048, H = 2048; out.width = W; out.height = H; const g = out.getContext('2d');
    background(g, W, H, W * 0.5, H * 0.42);
    cubes(g, W, H, [[0.16, 0.2, 0.07, '#ffe14d', 0.3], [0.86, 0.24, 0.055, '#4dd2ff', -0.25], [0.12, 0.72, 0.05, '#ffffff', 0.5], [0.88, 0.7, 0.065, '#7bff8a', 0.2]]);
    g.drawImage(render3D(W, H, W * 0.5, H * 0.5, V(1.1, 3.95, 8.2), V(0.1, 3.45, 0), 27), 0, 0);
    return out.toDataURL('image/png');
  }
  if (kind === 'guide') {
    show([joe]); const j = joe;
    const W = 2560, H = 1440; out.width = W; out.height = H; const g = out.getContext('2d');
    g.fillStyle = '#fff6ea'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,140,40,0.10)'; g.lineWidth = 2; for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // header
    const hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, '#ff6a00'); hg.addColorStop(1, '#ffa11a');
    g.fillStyle = hg; g.fillRect(0, 0, W, 190);
    g.beginPath(); g.roundRect(60, 40, 600, 112, 20); g.fillStyle = '#16244f'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.beginPath(); g.roundRect(64, 44, 592, 104, 17); g.stroke();
    g.font = '400 60px Pixel'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0b1230'; g.fillText('BIJOE DOE', 364, 104); g.fillStyle = '#fff'; g.fillText('BIJOE DOE', 360, 100);
    g.textAlign = 'left'; g.font = '700 62px Fredoka'; g.fillStyle = '#ffffff'; g.fillText('Character Guide', 710, 82);
    g.font = '700 36px Fredoka'; g.fillStyle = '#16244f'; g.fillText('Karakter utama & pemandu cerita · "Youtuber magang, semoga berhasil!"', 712, 140);
    const label = (txt, x, y, size = 34, col = '#16244f', align = 'center') => { g.font = `700 ${size}px Fredoka`; g.textAlign = align; g.fillStyle = col; g.fillText(txt, x, y); };
    const panel = (x, y, w, h) => { g.save(); g.shadowColor = 'rgba(160,80,0,0.18)'; g.shadowOffsetY = 8; g.shadowBlur = 18; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fillStyle = '#ffffff'; g.fill(); g.restore(); };
    const neutral = () => { j.root.position.set(0, 0, 0); j.body.rotation.set(0, 0, 0); j.headPiv.rotation.set(0, 0, 0);
      j.armL.p.rotation.set(0, 0, -0.08); j.armR.p.rotation.set(0, 0, 0.08); j.armL.thumb.visible = j.armR.thumb.visible = false; };
    const setFace = (m) => { j.fpl.material.map = faceTex({ mood: m }); j.fpl.material.needsUpdate = true; };
    // turnaround
    panel(50, 230, 1700, 1000); label('TAMPAK KARAKTER', 90, 286, 38, '#ff6a00', 'left');
    const views = [['DEPAN', 0], ['3/4', -0.62], ['SAMPING', -Math.PI / 2], ['BELAKANG', Math.PI]];
    neutral(); setFace('happy');
    views.forEach(([name, ry], i) => {
      j.root.rotation.set(0, ry, 0);
      const pw = 400, ph = 820, px = 90 + i * 410, py = 310;
      const c3 = render3D(pw, ph, pw / 2, ph * 0.5, V(0, 2.35, 34), V(0, 2.35, 0), 8.6);
      g.fillStyle = 'rgba(255,140,40,0.10)'; g.beginPath(); g.ellipse(px + pw / 2, py + ph - 22, 130, 20, 0, 0, Math.PI * 2); g.fill();
      g.drawImage(c3, px, py);
      label(name, px + pw / 2, py + ph + 50, 36);
    });
    // height ruler
    g.strokeStyle = '#ffb066'; g.lineWidth = 4; g.setLineDash([12, 10]); for (const yy of [356, 1096]) { g.beginPath(); g.moveTo(90, yy); g.lineTo(1720, yy); g.stroke(); } g.setLineDash([]);
    // expressions
    panel(1790, 230, 720, 640); label('EKSPRESI', 1830, 286, 38, '#ff6a00', 'left');
    const moods = [['excited', 'Semangat'], ['happy', 'Senang'], ['surprised', 'Kaget'], ['sad', 'Sedih'], ['confused', 'Bingung'], ['determined', 'Yakin']];
    neutral(); j.root.rotation.set(0, -0.2, 0);
    moods.forEach(([m, name], i) => {
      setFace(m); const cw = 220, ch = 220, cx = 1820 + (i % 3) * 230, cy = 320 + Math.floor(i / 3) * 270;
      g.fillStyle = '#fff1df'; g.beginPath(); g.roundRect(cx, cy, cw, ch, 22); g.fill();
      g.drawImage(render3D(cw, ch, cw / 2, ch / 2, V(0.4, 3.95, 14), V(0, 3.86, 0), 9.0), cx, cy);
      label(name, cx + cw / 2, cy + ch + 34, 30);
    });
    setFace('excited');
    // palette + notes
    panel(1790, 900, 720, 500); label('WARNA & CIRI KHAS', 1830, 956, 38, '#ff6a00', 'left');
    const pal = [['#1F6FE5', 'Baju'], ['#7FC0FF', 'Kerah'], ['#1C2A4D', 'Celana'], ['#2A1A12', 'Rambut'], ['#EAB184', 'Kulit'], ['#FF7A00', 'Bintang']];
    pal.forEach(([hex, nm], i) => { const x = 1830 + i * 112, y = 990; g.beginPath(); g.roundRect(x, y, 92, 92, 18); g.fillStyle = hex; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.12)'; g.stroke();
      label(nm, x + 46, y + 124, 24); g.font = '700 18px Fredoka'; g.fillStyle = '#8a6a4a'; g.fillText(hex, x + 46, y + 150); });
    const notes = ['Rambut rapi, belah samping, poni lurus', 'Bintang oranye kecil di dada kiri', 'Selalu ceria — ekspresi utama: Semangat', 'Peran: pemandu cerita, menyapa penonton'];
    g.font = '700 27px Fredoka'; g.textAlign = 'left'; g.fillStyle = '#16244f';
    notes.forEach((n, i) => { g.fillStyle = '#ff7a00'; g.beginPath(); g.arc(1844, 1196 + i * 48, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#16244f'; g.fillText(n, 1866, 1206 + i * 48); });
    label('Bijoe Doe v1', 90, 1300, 26, '#c08050', 'left');
    return out.toDataURL('image/png');
  }
  // thumbnail 1280x720
  show(CAST);
  const row = [[ibu, -2.9, -2.6, 0.28], [ayah, -2.55, -6.8, 0.15], [adik, 2.0, -2.1, -0.18], [kakek, 3.0, -4.9, -0.3]];
  for (const [c, x, z, ry] of row) { c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.headPiv.rotation.set(0, 0, 0);
    c.armL.p.rotation.set(0, 0, -0.5); c.armR.p.rotation.set(0, 0, 0.5); c.armL.thumb.visible = c.armR.thumb.visible = false; }
  ibu.armR.p.rotation.set(-0.9, 0, 0.45); adik.armL.p.rotation.set(0, 0, -2.6); adik.armR.p.rotation.set(0, 0, 2.6);
  ayah.root.scale.setScalar(1.18); kakek.armL.p.rotation.set(0, 0, -2.3);
  const W = 1280, H = 720; out.width = W; out.height = H; const g = out.getContext('2d');
  background(g, W, H, W * 0.68, H * 0.45);
  cubes(g, W, H, [[0.05, 0.12, 0.07, '#ffe14d', 0.3], [0.95, 0.1, 0.06, '#7bff8a', 0.2], [0.06, 0.88, 0.06, '#4dd2ff', -0.3]]);
  g.drawImage(render3D(W, H, W * 0.722, H * 0.57, V(0.6, 3.9, 11.5), V(0.1, 3.1, -1.6), 30), 0, 0);
  // text block (left)
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.save(); g.shadowColor = 'rgba(90,30,0,0.45)'; g.shadowOffsetX = 7; g.shadowOffsetY = 8;
  g.beginPath(); g.roundRect(40, 58, 420, 104, 20); g.fillStyle = '#16244f'; g.fill(); g.restore();
  g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.beginPath(); g.roundRect(44, 62, 412, 96, 17); g.stroke();
  g.font = '400 44px Pixel'; g.textAlign = 'center'; g.fillStyle = '#0b1230'; g.fillText('BIJOE DOE', 250 + 4, 132 + 5); g.fillStyle = '#fff'; g.fillText('BIJOE DOE', 250, 132);
  g.textAlign = 'left'; g.font = '700 92px Fredoka';
  outlined(g, 'YOUTUBER', 44, 290, '#ffffff', '#16244f', 22);
  outlined(g, 'MAGANG,', 44, 386, '#ffffff', '#16244f', 22);
  g.font = '700 74px Fredoka';
  g.save(); g.translate(44, 0); g.rotate(-0.04);
  g.beginPath(); g.roundRect(-6, 430, 470, 168, 24); g.fillStyle = '#16244f'; g.fill();
  outlined(g, 'SEMOGA', 22, 508, '#ffd23f', '#16244f', 6); outlined(g, 'BERHASIL!', 22, 580, '#ffd23f', '#16244f', 6);
  g.restore();
  return out.toDataURL('image/png');
};
window.ready = true;
