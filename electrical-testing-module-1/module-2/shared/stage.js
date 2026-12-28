// The 3D bench: camera, light, meter, leads, the things you measure. Everything moves by easing towards a target.
import * as THREE from 'three';
import { FlatRenderer } from './flat.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { buildMeter, Lead, Display, POS, SOCK, SOCK_Y, DIAL_Y, LABEL_R, FACE_Z, angleOf, mat } from './meter.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const BENCH = -2.12;
export const FRAMES = {
  whole: { c: [0, -0.6, 0], s: [10.5, 21] },
  hero: { c: [0.3, -0.8, 0], s: [13, 20.5], yaw: -0.5, pitch: 0.16 },
  display: { c: [0, 5.3, 1.7], s: [8.8, 5.6], yaw: 0.1, pitch: -0.1 },
  dial: { c: [0, DIAL_Y, 1.7], s: [8.7, 7.7], yaw: 0.05, pitch: -0.08 },
  socks: { c: [0, -6.6, 1.9], s: [9, 5.8], yaw: 0.16, pitch: -0.3 },
  bench: { c: [5.3, -0.5, 0], s: [21.4, 19.2], yaw: 0.02, pitch: -0.13 },
  open: { c: [0, -0.4, 0], s: [17, 19.5], yaw: -0.98, pitch: 0.2 },
  inside: { c: [0.1, -4.2, 0.4], s: [8.8, 8], yaw: -0.2, pitch: 0.1 },
  fuses: { c: [1.6, -4.1, 0], s: [5.4, 4.2], yaw: -0.25, pitch: 0.2 },
  back: { c: [0, 0, 0], s: [11, 20.5] }
};

/* ---------- things to measure ---------- */
export const rb = (w, h, d, r, m) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); b.castShadow = b.receiveShadow = true; return b; };
export const cyl = (r, h, m, axis = 'y') => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m); if (axis === 'x') c.rotation.z = Math.PI / 2; if (axis === 'z') c.rotation.x = Math.PI / 2; c.castShadow = c.receiveShadow = true; return c; };
export const tube = (pts, r, m) => { const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'centripetal'), 60, r, 10), m); t.castShadow = true; return t; };
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export function print(w, h, draw, bg) { const c = document.createElement('canvas'); c.width = w * 100; c.height = h * 100; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); } g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !bg })); }
const F = 'Inter, Arial, sans-serif';
export const steel = () => mat('#cfd5dc', 0.3, 0.5);
export const post = (G, x, y, z) => { const p = at(cyl(0.42, 0.5, steel(), 'z'), x, y, z); G.add(p); return V3(x, y, z + 0.27); };
export const word = (t, w = 1.6, h = 0.8, col = '#141b26', px = 60) => print(w, h, (g, W, H) => { g.fillStyle = col; g.font = `700 ${px}px ${F}`; g.fillText(t, W / 2, H / 2); });

function aaPack(G, x, y) {
  const tray = at(rb(6.4, 3.9, 0.9, 0.2, mat('#2b3645', 0.6)), x, y, BENCH + 0.5); G.add(tray);
  for (const s of [-1, 1]) {
    const yy = y + s * 0.86, m = mat('#e9edf2', 0.35, 0.25), e = mat(s > 0 ? '#1f5fbf' : '#1f5fbf', 0.4);
    G.add(at(cyl(0.72, 4.9, m, 'x'), x, yy, BENCH + 1.25), at(cyl(0.725, 1.7, e, 'x'), x - s * 1.55, yy, BENCH + 1.25), at(cyl(0.26, 0.3, steel(), 'x'), x + s * 2.6, yy, BENCH + 1.25));
    const l = print(2.4, 0.8, (g, W, H) => { g.fillStyle = '#141b26'; g.font = `700 52px ${F}`; g.fillText('AA 1.5 V', W / 2, H / 2); }); G.add(at(l, x + s * 0.75, yy, BENCH + 2.0));
  }
}
export function resistor(G, x, y, bands, len = 2.6) {
  const z = BENCH + 0.9; G.add(at(cyl(0.05, 7, steel(), 'x'), x, y, z));
  const body = at(new THREE.Mesh(new THREE.CapsuleGeometry(0.5, len - 0.6, 8, 24), mat('#dcc59a', 0.55)), x, y, z); body.rotation.z = Math.PI / 2; body.castShadow = true; G.add(body);
  bands.forEach((c, i) => G.add(at(cyl(0.515, 0.22, mat(c, 0.45), 'x'), x - 0.85 + i * 0.46 + (i === 3 ? 0.25 : 0), y, z)));
}
export const BUILD = {
  tips(G) { return { m: V3(11, 1.5, -0.4) }; },
  aa(G) {
    aaPack(G, 11, 1.2);
    const red = mat('#b3261e', 0.5), blk = mat('#1c2733', 0.5);
    G.add(tube([[14.2, 2.1, -1.2], [15.2, 2.4, -1.3], [14.8, 4.4, -1.4], [13.2, 5.0, -1.4]], 0.13, red), tube([[7.8, 2.0, -1.2], [6.9, 2.5, -1.3], [7.4, 4.4, -1.4], [8.8, 5.0, -1.4]], 0.13, blk));
    const p = { n: post(G, 8.9, 5, -1.5), p: post(G, 13.1, 5, -1.5) }; G.add(at(word('+', 1, 1, '#b3261e', 100), 13.1, 6.1, -1.9), at(word('−', 1, 1, '#141b26', 100), 8.9, 6.1, -1.9)); return p;
  },
  r1k(G) { resistor(G, 11, 2, ['#7a4a21', '#141b26', '#b3261e', '#c9a13b']); G.add(at(word('1 kΩ  ±5%', 5, 1.1, '#141b26', 72), 11, 4.4, -2)); return { a: post(G, 7.9, 2, -1.3), b: post(G, 14.1, 2, -1.3) }; },
  r47k(G) { resistor(G, 11, 2, ['#e3c21f', '#7a3fb5', '#e8772e', '#7a4a21']); G.add(at(word('47 kΩ  ±1%', 5, 1.1, '#141b26', 72), 11, 4.4, -2)); return { a: post(G, 7.9, 2, -1.3), b: post(G, 14.1, 2, -1.3) }; },
  r220(G) { resistor(G, 11, 2, ['#b3261e', '#b3261e', '#7a4a21', '#c9a13b']); G.add(at(word('220 Ω  ±5%', 5, 1.1, '#141b26', 72), 11, 4.4, -2)); return { a: post(G, 7.9, 2, -1.3), b: post(G, 14.1, 2, -1.3) }; },
  load(G) { G.add(at(cyl(0.05, 7, steel(), 'x'), 11, 2, -1.2), at(rb(3.8, 1.5, 1.4, 0.12, mat('#eceae2', 0.7)), 11, 2, -1.2)); G.add(at(word('10 Ω  5 W', 3.5, 1.1, '#141b26', 66), 11, 2, -0.48)); return { a: post(G, 7.9, 2, -1.3), b: post(G, 14.1, 2, -1.3) }; },
  wireA(G) { return wire(G, '#1f5fbf', 'A'); }, wireB(G) { return wire(G, '#2c7a33', 'B'); },
  circuit(G, st) {
    aaPack(G, 11, -3.2);
    const w = mat('#c0651a', 0.5), k = mat('#1c2733', 0.5);
    G.add(tube([[14.2, -2.3, -1.2], [15.6, -1.6, -1.5], [15.7, 2.6, -1.6], [14.1, 4.6, -1.5]], 0.14, w), tube([[7.8, -2.4, -1.2], [6.6, -1.8, -1.5], [6.5, -0.6, -1.5], [6.6, 0.2, -1.4]], 0.14, k), tube([[6.6, 3.0, -1.4], [6.5, 3.9, -1.5], [7.0, 4.6, -1.5], [7.9, 4.6, -1.5]], 0.14, k));
    G.add(at(cyl(0.05, 6.4, steel(), 'x'), 11, 4.6, -1.2), at(rb(3.6, 1.5, 1.4, 0.12, mat('#eceae2', 0.7)), 11, 4.6, -1.2), at(word('10 Ω', 3, 1.1, '#141b26', 72), 11, 4.6, -0.48));
    const link = at(rb(0.5, 3.1, 0.2, 0.08, mat('#d9b35a', 0.35, 0.5)), 0, 1.4, 0); const pivot = at(new THREE.Group(), 6.6, 0.2, -1.05); pivot.add(link); G.add(pivot); link.traverse(o => o.userData.pt = 'link');
    const handle = at(rb(0.95, 1.3, 0.7, 0.2, mat('#f5b82e', 0.5)), 0, 1.6, 0.3); handle.userData.pt = 'link'; pivot.add(handle); st.link = pivot;
    G.add(at(word('+', 1, 1, '#b3261e', 90), 15.0, -4.6, -1.9), at(word('−', 1, 1, '#141b26', 90), 7.0, -4.6, -1.9));
    return { rb: post(G, 7.9, 4.6, -1.3), ra: post(G, 14.1, 4.6, -1.3), gb: post(G, 6.6, 0.2, -1.5), ga: post(G, 6.6, 3.0, -1.5) };
  },
  outlet(G) {
    G.add(at(rb(7.2, 11.6, 0.55, 0.3, mat('#fbfbf8', 0.45)), 11, 1.6, BENCH + 0.3));
    const p = {};
    for (const s of [1, -1]) {
      const y = 1.6 + s * 2.5; G.add(at(rb(3.6, 3.5, 0.3, 0.7, mat('#eeeee8', 0.5)), 11, y, BENCH + 0.62));
      const h = mat('#11161d', 0.9); G.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 0.06), h), 10.3, y + 0.35, BENCH + 0.78), at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.85, 0.06), h), 11.7, y + 0.35, BENCH + 0.78), at(cyl(0.3, 0.06, h, 'z'), 11, y - 0.95, BENCH + 0.78));
      if (s > 0) { p.a = V3(10.3, y + 0.35, BENCH + 0.8); p.b = V3(11.7, y + 0.35, BENCH + 0.8); }
    }
    G.add(at(cyl(0.22, 0.1, steel(), 'z'), 11, 1.6, BENCH + 0.62)); G.add(at(word('SCREEN ONLY', 5.6, 1, '#b3261e', 66), 11, 8.2, -2)); return p;
  },
  pp3(G) {
    G.add(at(rb(3.4, 5.4, 1.9, 0.15, mat('#2b3645', 0.5)), 11, -0.4, -1.1), at(rb(3.44, 1.5, 1.94, 0.12, mat('#1f5fbf', 0.5)), 11, -1.9, -1.1), at(word('9 V', 2.6, 1.6, '#ffffff', 120), 11, 0.6, -0.13));
    const s = steel(); G.add(at(cyl(0.42, 0.45, s), 10.1, 2.5, -1.1), at(cyl(0.5, 0.35, s), 11.9, 2.5, -1.1), at(word('+', 1, 1, '#b3261e', 90), 9.0, 2.7, -1.9), at(word('−', 1, 1, '#141b26', 90), 13.0, 2.7, -1.9)); return { p: V3(10.1, 2.74, -0.95), n: V3(11.9, 2.7, -0.95) };
  },
  bank(G) {
    for (let i = 0; i < 3; i++) { const x = 8 + i * 3.1; G.add(at(rb(2.8, 4.4, 1.9, 0.18, mat('#2b3645', 0.55)), x, -0.3, -1.1), at(word('12 V', 2.4, 1.1, '#ffffff', 80), x, -0.6, -0.14)); G.add(at(cyl(0.26, 0.6, steel()), x - 0.8, 2.1, -1.1), at(cyl(0.26, 0.6, steel()), x + 0.8, 2.1, -1.1)); if (i < 2) G.add(at(rb(1.9, 0.3, 0.5, 0.06, mat('#c98a3a', 0.4, 0.5)), x + 1.55, 2.4, -1.1)); }
    G.add(at(word('+', 1, 1, '#b3261e', 90), 7.2, 3.7, -1.9), at(word('−', 1, 1, '#141b26', 90), 15, 3.7, -1.9)); return { p: V3(7.2, 2.42, -1.1), n: V3(15, 2.42, -1.1) };
  },
  motor(G) { return series(G, () => { G.add(at(cyl(1.5, 3.4, mat('#aab3bf', 0.35, 0.45), 'x'), 11.6, 4.3, -0.9), at(cyl(0.2, 1.6, steel(), 'x'), 14, 4.3, -0.9), at(word('MOTOR', 3, 1, '#141b26', 64), 11.4, 4.3, 0.64)); }); },
  sensor(G) { return series(G, () => { G.add(at(rb(3.8, 2.6, 1.2, 0.2, mat('#7a3fb5', 0.5)), 11.6, 4.3, -1.4), at(cyl(0.6, 0.4, mat('#dfeaf2', 0.2), 'z'), 12.7, 4.3, -0.65), at(word('SENSOR', 2.4, 0.8, '#ffffff', 50), 10.9, 4.3, -0.78)); }); }
};
function wire(G, c, t) { const m = mat(c, 0.55); G.add(tube([[8.3, 3.5, -1.6], [10, 5.4, -1.6], [11.6, 1.2, -1.6], [10.2, -1.6, -1.6], [13.6, -2, -1.6], [14.4, 1.4, -1.6]], 0.28, m)); const s = mat('#c98a3a', 0.35, 0.5); G.add(tube([[7.7, 2.6, -1.6], [8, 3.1, -1.6], [8.3, 3.5, -1.6]], 0.13, s), tube([[14.4, 1.4, -1.6], [14.5, 2, -1.6], [14.4, 2.6, -1.6]], 0.13, s)); G.add(at(word('Wire ' + t, 3.4, 1.1, '#141b26', 72), 11.2, 6.7, -2)); return { a: V3(7.75, 2.7, -1.5), b: V3(14.42, 2.4, -1.5) }; }
function series(G, thing) {
  G.add(at(rb(6, 2.6, 1.9, 0.2, mat('#2b3645', 0.55)), 11.3, -3.2, -1.1), at(word('SUPPLY', 3.4, 1, '#ffffff', 66), 11.3, -3.2, -0.14)); thing();
  const w = mat('#c0651a', 0.5), k = mat('#1c2733', 0.5);
  G.add(tube([[14.2, -3.2, -1.2], [15.5, -2.4, -1.5], [15.6, 2.4, -1.5], [13.2, 4.3, -1.5]], 0.14, w), tube([[10, 4.3, -1.5], [7.9, 4.4, -1.5], [7.2, 3.9, -1.5], [7.2, 3.0, -1.4]], 0.14, w), tube([[7.2, -0.2, -1.4], [7.1, -1.8, -1.5], [7.4, -3, -1.5], [8.4, -3.2, -1.4]], 0.14, k));
  return { ga: post(G, 7.2, 3.0, -1.5), gb: post(G, 7.2, -0.2, -1.5) };
}

/* ---------- the stage ---------- */
export class Stage {
  constructor(canvas) {
    this.canvas = canvas; let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { r = new FlatRenderer(canvas); } this.r = r;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setClearColor(0, 0);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 1, 200);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c3cedb', 2.1));
    const k = new THREE.DirectionalLight('#fff6e8', 2.3); k.position.set(-9, 15, 22); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -20, right: 24, top: 18, bottom: -20, near: 1, far: 70 }); k.shadow.bias = -0.0008; k.shadow.normalBias = 0.04; k.shadow.radius = 5; this.scene.add(k);
    const f = new THREE.DirectionalLight('#dbe9ff', 0.9); f.position.set(16, 2, 14); this.scene.add(f);
    this.bench = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.ShadowMaterial({ opacity: 0.2 })); this.bench.position.z = BENCH; this.bench.receiveShadow = true; this.scene.add(this.bench);
    const gr = document.createElement('canvas'); gr.width = gr.height = 256; const gg = gr.getContext('2d'); gg.fillStyle = '#dfe8f1'; gg.fillRect(0, 0, 256, 256); gg.strokeStyle = '#b9c8d8'; gg.lineWidth = 5; gg.strokeRect(0, 0, 256, 256); const gt = new THREE.CanvasTexture(gr); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 30); gt.anisotropy = 8;
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.9 })); this.ground.position.z = BENCH - 0.03; this.ground.visible = false; this.scene.add(this.ground);
    this.m = buildMeter(); this.scene.add(this.m.root);
    this.red = new Lead('#c62f26', 'red'); this.blk = new Lead('#26313e', 'black'); this.m.front.add(this.red.plug, this.blk.plug); this.scene.add(this.red.g, this.blk.g); this.red.g.remove(this.red.plug); this.blk.g.remove(this.blk.plug);
    this.props = {}; this.prop = null; this.pts = {};
    // what is true now (s) and what we are moving to (t)
    this.t = { rx: 0, ry: 0, open: 0, doorOpen: 0, dial: 0, red: null, blk: null, redTip: null, blkTip: null, link: 0, heat: 0, broken: false, flow: null, leads: true, bench: true, frame: 'hero', glow: null, meter: true, oy: 0, ox: 0, walk: null };
    this.s = { rx: 0, ry: 0, open: 0, dial: 0, link: 0, heat: 0, cx: 0, cy: 0, cz: 0, w: 13, h: 20, yaw: -0.5, pitch: 0.16, oy: 0, ox: 0, wx: 0, wy: 0, wa: 0, wt: 0 };
    this.rp = V3(9.2, -9, 5); this.bp = V3(13, -9, 5); this.rt = V3(8.6, -6.4, -1.2); this.bt = V3(12.4, -6.4, -1.2);
    this.dots = Array.from({ length: 26 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: '#f5b82e' })); d.visible = false; this.m.core.add(d); return d; });
    const P = a => new THREE.CatmullRomCurve3(a.map(p => V3(...p)), false, 'centripetal');
    this.paths = {
      V: P([[2.7, -6.75, 2.6], [2.7, -6.2, 0.5], [2.9, -3.2, 0.5], [2.6, -2.3, 0.95], [0.9, -2.3, 0.95], [0.1, -3, 0.5], [0.9, -6, 0.5], [0.9, -6.75, 2.6]]),
      O: P([[0.9, -6.75, 2.6], [0.9, -6, 0.5], [0.2, -3.2, 0.5], [0.2, -1.2, 0.6], [2.6, -1.2, 0.6], [2.9, -3, 0.5], [2.7, -6.2, 0.5], [2.7, -6.75, 2.6]]),
      A: P([[-2.7, -6.75, 2.6], [-2.7, -6, 0.5], [-2.45, -4.7, 0.5], [-1.7, -4.35, 0.85], [-0.95, -4.7, 0.5], [-0.4, -3.9, 0.5], [0.4, -3.55, 0.9], [3.1, -3.55, 0.9], [3.3, -5.2, 0.5], [1.2, -5.7, 0.5], [0.9, -6.75, 2.6]])
    };
    this.ray = new THREE.Raycaster(); this.clock = 0; this.ro = null; this.resize();
  }
  resize() { const w = this.canvas.clientWidth || 600, h = this.canvas.clientHeight || 400; if (w === this.W && h === this.H) return; this.W = w; this.H = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  set(o) { Object.assign(this.t, o); if (o.frame && typeof o.frame === 'string') this.t.f = { yaw: 0, pitch: 0, ...FRAMES[o.frame] }; }
  /* put a thing on the bench */
  show(name) {
    if (this.prop) this.prop.g.visible = false; this.prop = null; this.pts = {};
    if (!name) return; if (!this.props[name]) { const g = new THREE.Group(), st = {}; const pts = BUILD[name](g, st); st.spots ||= {}; g.traverse(o => { if (!o.userData.pt) o.userData.part = 'prop'; }); for (const k in pts) { const h = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); h.position.copy(pts[k]); h.userData.pt = k; g.add(h); } this.scene.add(g); this.props[name] = { g, pts, st }; }
    this.prop = this.props[name]; this.prop.g.visible = true; this.pts = this.prop.pts;
  }
  /* spread the two probes so they do not hide the work */
  fan(w) { const { redTip: a, blkTip: b } = this.t, me = w === 'red' ? a : b, ot = w === 'red' ? b : a; if (!me) return 0; const pts = Object.values(this.pts); if (pts.length === 1) return w === 'red' ? 0.6 : -0.6; const mx = pts.reduce((q, p) => q + p.x, 0) / pts.length; if (pts.every(p => Math.abs(p.x - mx) < 0.5) || (this.pts.ga && me.x < 7)) return me.y > 1.5 ? 1.05 : -0.2; return me.x < mx ? -0.3 : 0.3; }
  jump() { this.update(30, true); }
  update(dt, hard) {
    this.resize(); const { s, t, m } = this; const e = k => hard ? 1 : 1 - Math.exp(-k * dt); this.clock += Math.min(dt, 0.1);
    const f = t.f || FRAMES.hero; const g = (k, v, q) => { s[k] += (v - s[k]) * q; };
    const q = e(3.2); g('cx', f.c[0], q); g('cy', f.c[1], q); g('cz', f.c[2], q); g('w', f.s[0], q); g('h', f.s[1], q); g('yaw', f.yaw || 0, q); g('pitch', f.pitch || 0, q);
    g('rx', t.rx, e(6)); g('ry', t.ry, e(6)); g('open', t.open, e(2.4)); g('link', t.link, e(5)); g('heat', t.heat, e(3));
    let da = t.dial - s.dial; const n = POS.length; da = ((da % n) + n * 1.5) % n - n / 2; s.dial += da * e(7);
    // camera
    g('oy', t.oy, e(6)); g('ox', t.ox, e(6)); this.ground.visible = !!t.walk;
    if (this.r.xr.isPresenting) { /* the headset holds the camera */ } else if (t.walk) {
      const w = t.walk, wq = this.wasWalk ? e(2.6) : 1; let d = w.a + t.oy - s.wa; d = Math.atan2(Math.sin(d), Math.cos(d)); g('wx', w.x, wq); g('wy', w.y, wq); s.wa += d * wq; g('wt', (w.t || -0.18) + t.ox, wq);
      if (this.cam.fov !== 58) { this.cam.fov = 58; this.cam.updateProjectionMatrix(); } this.cam.up.set(0, 0, 1); this.cam.position.set(s.wx, s.wy, BENCH + (w.h || 3.2)); const c = Math.cos(s.wt); this.cam.lookAt(s.wx + Math.cos(s.wa) * c, s.wy + Math.sin(s.wa) * c, this.cam.position.z + Math.sin(s.wt));
    } else {
    if (this.cam.fov !== 26) { this.cam.fov = 26; this.cam.updateProjectionMatrix(); } this.cam.up.set(0, 1, 0);
    const th = Math.tan(this.cam.fov * Math.PI / 360), D = Math.max(s.h / 2 / th, s.w / 2 / th / this.cam.aspect) + 2;
    const ya = s.yaw + s.oy, pi = Math.max(-1.45, Math.min(1.45, s.pitch + s.ox)), cp = Math.cos(pi); this.cam.position.set(s.cx + D * Math.sin(ya) * cp, s.cy + D * Math.sin(pi), s.cz + D * Math.cos(ya) * cp); this.cam.lookAt(s.cx, s.cy, s.cz);
    }
    this.wasWalk = !!t.walk; this.prop?.st.tick?.(Math.min(dt, 0.1), this.clock, s);
    // meter
    m.root.visible = t.meter; const leads = t.leads && t.meter; m.root.rotation.set(s.rx, s.ry, 0); m.front.position.z = s.open * 6.2; m.back.position.z = -s.open * 5.4; m.dial.rotation.z = angleOf(s.dial) - Math.PI / 2;
    m.fuse10.userData.setHeat(t.heatOn === 'mA' ? 0 : s.heat, t.broken === 'A10'); m.fuseMA.userData.setHeat(t.heatOn === 'mA' ? s.heat : 0, t.broken === 'mA');
    m.front.visible = !t.noFront; this.bench.visible = t.bench && s.open < 0.02 && Math.abs(s.ry) < 0.02;
    // leads
    const pq = e(5), place = (L, k, home) => {
      const p = L.plug.position; const to = k ? V3(SOCK[k], SOCK_Y, FACE_Z) : home; const d = Math.hypot(to.x - p.x, to.y - p.y); const arc = k ? Math.min(3.4, d * 1.6) : 0;
      if (hard) p.copy(to); else { p.x += (to.x - p.x) * pq; p.y += (to.y - p.y) * pq; p.z += (to.z + arc - p.z) * e(8); }
    };
    place(this.red, t.red, V3(5.6, -9.5, 3)); place(this.blk, t.blk, V3(3.6, -11, 3));
    const rest = (a, b) => t.leadsRest === 'down' ? b : a;
    const rt = t.redTip || rest(V3(9.4, -6.2, -0.9), V3(2.2, -18, 0)), bt = t.blkTip || rest(V3(13, -6.2, -0.9), V3(-0.4, -18, 0)); const tq = e(4.5);
    for (const [L, cur, to, on, z] of [[this.red, this.rt, rt, t.redTip, this.fan('red')], [this.blk, this.bt, bt, t.blkTip, this.fan('blk')]]) { if (hard) cur.copy(to); else { const d = cur.distanceTo(to); cur.lerp(to, tq); if (on && d > 0.6) cur.z += Math.min(0.25, d * 0.03); } L.probe.position.copy(cur); const rz = z, rx = on ? -0.62 : -0.12; L.probe.rotation.z += (rz - L.probe.rotation.z) * (hard ? 1 : tq); L.probe.rotation.x += (rx - L.probe.rotation.x) * (hard ? 1 : tq); }
    this.red.g.visible = this.blk.g.visible = leads; this.red.plug.visible = leads || !!t.red; this.blk.plug.visible = leads || !!t.blk;
    if (leads) { this.scene.updateMatrixWorld(true); for (const L of [this.red, this.blk]) { const w = L.plug.getWorldPosition(V3()); const keep = L.plug.position.clone(); L.plug.position.copy(w); L.redraw(); L.plug.position.copy(keep); } }
    if (this.prop?.st.link) this.prop.st.link.rotation.z = s.link * 1.15;
    // moving charge
    const pa = t.flow && this.paths[t.flow]; const N = t.flow === 'A' ? 26 : t.flow ? 4 : 0, sp = t.flow === 'A' ? 0.42 : 0.1;
    this.dots.forEach((d, i) => { d.visible = !!pa && i < N && s.open > 0.5; if (d.visible) { pa.getPointAt((i / N + this.clock * sp) % 1, d.position); d.scale.setScalar(t.flow === 'A' ? 1.35 : 1); d.material.color.set(t.flow === 'A' ? '#ff6a1f' : '#f5b82e'); } });
    // a gentle light on the part we talk about
    const pulse = 0.25 + 0.25 * Math.sin(this.clock * 5);
    for (const k in m.parts) if (m.parts[k].userData.glow || t.glow === k) { const on = t.glow === k; m.parts[k].userData.glow = on; m.parts[k].traverse(o => { if (o.material?.emissive && !o.userData.hit) { o.material.emissive.set(on ? '#f5b82e' : '#000000'); o.material.emissiveIntensity = on ? pulse : 0; } }); }
  }
  /* a headset stands you inside the circuit (1 metre = 2 units); a phone in AR puts the bench on your table (1 metre = 45 units) */
  async xr(mode, onTap) {
    const r = this.r, ar = mode === 'immersive-ar', ses = await navigator.xr.requestSession(mode, { optionalFeatures: ['local-floor'] }); r.xr.enabled = true; const near = this.cam.near, meterOn = this.t.meter;
    const rig = this.rig || (this.rig = new THREE.Group()); this.scene.add(rig); rig.add(this.cam); rig.rotation.set(ar ? 0.9 : Math.PI / 2, 0, 0); rig.scale.setScalar(ar ? 45 : 2); rig.position.set(ar ? 5.5 : 11, ar ? -20 : -1.2, ar ? -25 : BENCH); this.cam.position.set(0, 1.6, 0); this.cam.rotation.set(0, 0, 0); this.cam.near = 0.1; this.cam.updateProjectionMatrix(); if (ar) { this.set({ walk: null }); this.ground.visible = false; }
    if (!this.hands) this.hands = [0, 1].map(i => { const c = r.xr.getController(i); c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0, 0), V3(0, 0, -8)]), new THREE.LineBasicMaterial({ color: '#14284b' }))); c.addEventListener('select', () => { const m = new THREE.Matrix4().extractRotation(c.matrixWorld); this.ray.ray.origin.setFromMatrixPosition(c.matrixWorld); this.ray.ray.direction.set(0, 0, -1).applyMatrix4(m).normalize(); const h = this.prop && this.ray.intersectObjects(this.prop.g.children, true).find(h => h.object.userData.pt); this.vrTap?.(h && { pt: h.object.userData.pt }); }); rig.add(c); return c; });
    this.vrTap = onTap; await r.xr.setSession(ses); let last = 0; r.setAnimationLoop(t => { this.update(Math.min(0.1, (t - last) / 1000 || 0.016)); last = t; this.render(); });
    ses.addEventListener('end', () => { r.setAnimationLoop(null); r.xr.enabled = false; this.cam.near = near; this.scene.add(this.cam); this.scene.remove(rig); this.vrTap = null; this.wasWalk = false; this.set({ meter: meterOn }); this.cam.fov = 1; });
  }
  render() { this.r.render(this.scene, this.cam); }
  screen(v) { const p = v.clone().project(this.cam); return { x: (p.x + 1) / 2 * this.W, y: (1 - p.y) / 2 * this.H, front: p.z < 1 }; }
  partPos(k) { this.scene.updateMatrixWorld(true); if (k.startsWith('pt:')) { const q = k.slice(3), st = this.prop.st; if (q === 'link') return st.link.localToWorld(V3(0, 1.6, 0.6)); return (this.pts[q] || st.spots[q]).clone(); } if (k.startsWith('pos:')) { const a = angleOf(+k.slice(4)); return this.m.front.localToWorld(V3(Math.cos(a) * LABEL_R, DIAL_Y + Math.sin(a) * LABEL_R, FACE_Z)); } return this.m.parts[k].getWorldPosition(V3()); }
  pick(x, y) {
    this.scene.updateMatrixWorld(true); this.ray.setFromCamera(new THREE.Vector2(x / this.W * 2 - 1, 1 - y / this.H * 2), this.cam);
    const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
    const hits = this.ray.intersectObjects(this.scene.children, true).filter(h => vis(h.object) && h.object !== this.bench && h.object !== this.ground);
    const pt = hits.find(h => h.object.userData.pt); if (pt) return { pt: pt.object.userData.pt };
    const h = hits.find(h => !['red', 'black'].includes(h.object.userData.part) || h.point.y > -9); if (!h) return null;
    const l = this.m.front.worldToLocal(h.point.clone()); const out = { part: h.object.userData.part };
    if (Math.abs(l.x) < 4.3 && l.z > 1.2 && l.y < -5.1) out.sock = Object.keys(SOCK).reduce((a, b) => Math.abs(SOCK[a] - l.x) < Math.abs(SOCK[b] - l.x) ? a : b);
    const dx = l.x, dy = l.y - DIAL_Y, rr = Math.hypot(dx, dy); if (rr > 1.75 && rr < 3.6 && l.z > 1.2 && !out.sock) out.pos = ((Math.round((Math.PI / 2 - Math.atan2(dy, dx)) / (2 * Math.PI / POS.length)) % POS.length) + POS.length) % POS.length;
    return out;
  }
}
