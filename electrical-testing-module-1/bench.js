// The equipment of Module 1. Each builder adds one thing to the bench of shared/stage.js.
import * as THREE from 'three';
import { BUILD, FRAMES, V3, BENCH, rb, cyl, tube, at, steel, post, word, print, resistor } from './shared/stage.js';
import { Display, mat } from './shared/meter.js';

Object.assign(FRAMES, {
  solo: { c: [11, 0.4, 0], s: [13.5, 14.5], yaw: 0.12, pitch: -0.42 }, flat: { c: [11, 0.4, 0], s: [13, 14], pitch: -0.14 },
  wire: { c: [4.6, 0, 0], s: [9, 7], yaw: 0.35, pitch: 0.12 }, thin: { c: [11, 0, 0], s: [9.5, 6.6], yaw: -0.2, pitch: 0.1 },
  psu: { c: [11, -0.2, 0], s: [11.8, 13.4], pitch: -0.1 }, dialcell: { c: [0, 1.6, 0], s: [9.6, 14.5], yaw: 0.03, pitch: -0.06 }
});
const RED = '#c0302a', BLK = '#1c2733', ORG = '#c0651a';
const tag = (G, id) => G.traverse(o => { o.userData.pt ||= id; });

export function cells(G, x, y, n, L = 4.9, R = 0.72) {
  const g = new THREE.Group(), H = n * R * 2.35 + 0.4; g.add(at(rb(L + 1.5, H, 0.9, 0.2, mat('#2b3645', 0.6)), x, y, BENCH + 0.5));
  for (let i = 0; i < n; i++) { const yy = y + (n - 1) / 2 * R * 2.35 - i * R * 2.35, s = i % 2 ? -1 : 1, z = BENCH + 0.5 + R;
    g.add(at(cyl(R, L, mat('#e9edf2', 0.35, 0.25), 'x'), x, yy, z), at(cyl(R + 0.005, L * 0.35, mat('#1f5fbf', 0.4), 'x'), x - s * L * 0.32, yy, z), at(cyl(R * 0.36, 0.3, steel(), 'x'), x + s * (L / 2 + 0.15), yy, z), at(word('AA 1.5 V', L * 0.5, R * 1.1, '#141b26', R * 72), x + s * L * 0.15, yy, z + R + 0.03)); }
  G.add(g); return g;
}
function bulb(G, st, x, y, z = BENCH + 1.5) {
  const g = new THREE.Group(), glass = new THREE.Mesh(new THREE.SphereGeometry(1.45, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#f3f8ff', roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false })), fil = [];
  g.add(at(cyl(0.72, 1.5, mat('#b9c0c9', 0.35, 0.5)), 0, -1.9, 0), at(cyl(0.86, 0.3, mat('#2b3645', 0.5)), 0, -2.7, 0));
  for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 24), mat('#8d959f', 0.4, 0.5)), 0, -1.5 - i * 0.35, 0)), g.children.at(-1).rotation.x = Math.PI / 2;
  const w = mat('#6d5a45', 0.5, 0.3, { emissive: '#ff9a2e', emissiveIntensity: 0 }); fil.push(tube(Array.from({ length: 22 }, (_, i) => [-0.62 + i * 0.059, 0.15 + 0.16 * Math.sin(i * 1.9), 0.16 * Math.cos(i * 1.9)]), 0.045, w));
  g.add(fil[0], tube([[-0.25, -1.3, 0], [-0.5, -0.5, 0], [-0.62, 0.15, 0]], 0.04, steel()), tube([[0.25, -1.3, 0], [0.5, -0.5, 0], [0.62, 0.15, 0]], 0.04, steel()), glass);
  const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(0.35, 'rgba(255,200,90,.45)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthWrite: false })); halo.position.z = 0.2; halo.userData.nohit = true; g.add(halo);
  at(g, x, y, z); G.add(g); st.glow = v => { w.emissiveIntensity = v * 3; w.color.set(v > 0.05 ? '#ffd27a' : '#6d5a45'); halo.material.opacity = Math.min(1, v); glass.material.color.set(v > 0.05 ? '#fff3d0' : '#f3f8ff'); glass.material.opacity = 0.28 + 0.2 * v; }; st.glow(0); return g;
}
function sign(G, t, x, y, z) { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#14284b'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#fff'; g.font = '700 54px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 50); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m })); s.scale.set(1.7, 0.64, 1); at(s, x, y, z); s.visible = false; G.add(s); return s; }

/* battery, wires, lamp: the first circuit */
BUILD.loop = (G, st) => {
  tag(cells(G, 11, -3.7, 2), 'bat'); tag(bulb(G, st, 11, 4.6), 'lamp');
  const A = [[14.2, -2.8, -1.2], [16, -2.2, -1.5], [16.2, 0.8, -1.6], [15.4, 2.2, -1.5], [12.2, 1.95, -1], [11.7, 2.0, -0.9]], B = [[10.3, 2.0, -0.9], [9.8, 1.95, -1], [6.6, 2.2, -1.5], [5.8, 0.8, -1.6], [6, -2.2, -1.5], [7.8, -2.9, -1.2]];
  const w = new THREE.Group(); w.add(tube(A, 0.16, mat(ORG, 0.5)), tube(B, 0.16, mat(BLK, 0.5))); G.add(w); tag(w, 'wire');
  G.add(at(word('+', 1, 1, RED, 100), 15.1, -4.2, -1.9), at(word('−', 1, 1, BLK, 100), 6.9, -4.2, -1.9));
  const P = new THREE.CatmullRomCurve3([...A, ...B, [9, -3, -0.9], [13, -3, -0.9]].map(p => V3(...p)), true, 'centripetal');
  const dots = Array.from({ length: 24 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ color: '#f5b82e' })); G.add(d); d.userData.nohit = true; return d; });
  st.marks = new THREE.Group(); [['A', 16.1, 0.4], ['B', 5.9, 0.4], ['C', 7.0, -2.0]].forEach(([t, x, y]) => { const m = print(1.7, 1.7, (g, W, H) => { g.fillStyle = '#14284b'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 100px Inter, Arial, sans-serif'; g.fillText(t, W / 2, H / 2 + 6); }); st.marks.add(at(m, x, y, -0.9)); }); st.marks.visible = false; G.add(st.marks);
  st.on = 1; let v = 0; st.tick = (dt, c) => { v += (st.on - v) * Math.min(1, dt * 3); st.glow(v * (0.85 + 0.06 * Math.sin(c * 9))); dots.forEach((d, i) => { d.visible = st.on > 0; P.getPointAt((i / 24 + c * 0.05) % 1, d.position); d.position.z += 0.25; }); };
  st.spots = { bat: V3(11, -3.7, 0.4), lamp: V3(11, 4.8, 0.6), wire: V3(16.1, 0.2, -1.3) }; return {};
};
/* inside the wire: thick copper, then the thin lamp wire */
BUILD.atoms = (G, st) => {
  const R = 2.5, r = 1.25, x0 = -8, a = 8.6, b = 13.4, x1 = 28, skin = c => new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: 0.2, side: THREE.DoubleSide, roughness: 0.2, depthWrite: false });
  G.add(at(new THREE.Mesh(new THREE.CylinderGeometry(R, R, a - x0, 48, 1, true), skin('#c98a3a')), (a + x0) / 2, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, b - a - 1.2, 48, 1, true), skin('#8894a3')), 11, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(R, R, x1 - b, 48, 1, true), skin('#c98a3a')), (b + x1) / 2, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(r, R, 0.6, 48, 1, true), skin('#c98a3a')), a + 0.3, 0, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(R, r, 0.6, 48, 1, true), skin('#c98a3a')), b - 0.3, 0, 0));
  G.children.forEach(o => { o.rotation.z = Math.PI / 2; });
  const ion = []; const grid = (xa, xb, dx, rr, dy, thin) => { for (let i = 0, x = xa; x < xb; x += dx, i++) for (let y = -rr; y <= rr; y += dy) for (let z = -rr; z <= rr; z += dy) { const Y = y + (i % 2) * dy / 2, Z = z + (i % 2) * dy / 2; if (Y * Y + Z * Z < rr * rr) ion.push([x, Y, Z, thin]); } };
  grid(-3, a, 1.45, 2.05, 1.45, 0); grid(a + 0.7, b - 0.4, 0.8, 0.95, 0.8, 1); grid(b + 0.4, 21, 1.45, 2.05, 1.45, 0);
  const IM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 18, 14), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2 }), ion.length); const M = new THREE.Matrix4(), col = new THREE.Color(); G.add(IM); IM.frustumCulled = false;
  const N = 60, e = Array.from({ length: N }, (_, i) => ({ x: -4 + 26 * i / N, p: i * 2.4, q: (i * 0.618) % 1 })); const EM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshStandardMaterial({ color: '#1f6fe0', emissive: '#1f6fe0', emissiveIntensity: 0.5, roughness: 0.3 }), N); EM.frustumCulled = false; G.add(EM);
  st.speed = 1; st.heat = 0; let hh = 0;
  st.tick = (dt, c) => { hh += (st.heat - hh) * Math.min(1, dt * 1.5); ion.forEach(([x, y, z, t], i) => { const j = (t ? 0.05 + 0.13 * hh : 0.03); M.makeTranslation(x + j * Math.sin(c * 17 + i * 3.1), y + j * Math.sin(c * 15 + i * 1.7), z + j * Math.cos(c * 16 + i)); if (t) M.scale(V3(0.72, 0.72, 0.72)); IM.setMatrixAt(i, M); col.set(t ? '#8b95a3' : '#cf8136'); if (t) col.lerp(new THREE.Color('#ff7a1a'), hh); IM.setColorAt(i, col); }); IM.instanceMatrix.needsUpdate = true; if (IM.instanceColor) IM.instanceColor.needsUpdate = true;
    e.forEach((k, i) => { const thin = k.x > a && k.x < b; k.x += dt * st.speed * (thin ? 1.5 : 0.9) * (0.6 + 0.8 * Math.abs(Math.sin(c * (thin ? 7 : 3) + k.p))); if (k.x > 22) k.x = -4; const rr = (thin ? 0.85 : 1.95) * Math.sqrt(0.15 + 0.85 * k.q); M.makeTranslation(k.x, rr * Math.sin(k.p + 0.5 * Math.sin(c * 2.2 + i)), rr * Math.cos(k.p + 0.5 * Math.sin(c * 2.2 + i))); EM.setMatrixAt(i, M); }); EM.instanceMatrix.needsUpdate = true; };
  st.tick(0.01, 0); return {};
};
/* bench power supply with two displays, and a test board */
BUILD.psu = (G, st) => {
  const y = 3.3; G.add(at(rb(10.6, 6, 2.6, 0.3, mat('#dfe5ec', 0.5)), 11, y, BENCH + 1.3), at(rb(9.9, 5.3, 0.2, 0.2, mat('#2b3645', 0.55)), 11, y, BENCH + 2.62)); const Z = BENCH + 2.76;
  st.dv = new Display(); st.da = new Display(); for (const [d, x, t] of [[st.dv, 8.75, 'VOLTAGE'], [st.da, 13.25, 'CURRENT']]) G.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.8), new THREE.MeshStandardMaterial({ map: d.t, roughness: 0.4 })), x, y + 1.15, Z), at(word(t, 3.4, 0.6, '#ffffff', 40), x, y + 2.35, Z));
  const kn = new THREE.Group(); kn.add(cyl(0.72, 0.9, mat('#e9edf2', 0.4), 'z'), at(rb(0.12, 0.55, 0.1, 0.04, mat('#f5b82e', 0.4)), 0, 0.35, 0.46)); G.add(at(kn, 8.2, y - 1.35, Z + 0.4)); st.knob = kn; st.led = mat('#5b6472', 0.4, 0, { emissive: '#2ecc55', emissiveIntensity: 0 }); G.add(at(cyl(0.2, 0.2, st.led, 'z'), 10.4, y - 0.75, Z)); const sw = at(rb(0.9, 1, 0.5, 0.12, mat('#aab3bf', 0.4)), 10.4, y - 1.6, Z + 0.1); G.add(sw); st.sw = sw;
  for (const [x, c, t] of [[12.4, BLK, '−'], [14.3, RED, '+']]) G.add(at(cyl(0.5, 0.8, mat(c, 0.4), 'z'), x, y - 1.5, Z + 0.3), at(word(t, 0.9, 0.9, '#ffffff', 80), x, y - 0.6, Z));
  G.add(at(rb(9.6, 4.6, 0.5, 0.25, mat('#ffffff', 0.7)), 11, -3.9, BENCH + 0.25)); const a = post(G, 7.4, -3.9, -1.5), b = post(G, 14.6, -3.9, -1.5);
  G.add(tube([[14.3, y - 1.5, Z + 0.75], [15.8, y - 2.4, Z + 0.9], [16.6, -1.4, -0.6], [16, -3.2, -1], [14.6, -3.9, -1.15]], 0.15, mat(RED, 0.5)), tube([[12.4, y - 1.5, Z + 0.75], [11.6, y - 3.2, Z + 1], [7.2, -0.8, 0], [6.4, -2.6, -0.9], [7.4, -3.9, -1.15]], 0.15, mat(BLK, 0.5)));
  const R = new THREE.Group(), L = new THREE.Group(); st.body = resist(R, 11, -3.9, ['#7a4a21', '#141b26', '#7a4a21', '#c9a13b'], 7, 1.25); R.add(at(word('100 Ω  0.5 W', 5, 0.9, '#141b26', 58), 11, -5.5, -1.55)); G.add(R);
  const s2 = {}; const lb = bulb(L, s2, 11, -3.1, -0.3); lb.scale.setScalar(0.95); L.add(tube([[7.4, -3.9, -1.2], [9, -4.6, -1.2], [10.5, -5.2, -0.6]], 0.09, steel()), tube([[14.6, -3.9, -1.2], [13, -4.6, -1.2], [11.5, -5.2, -0.6]], 0.09, steel())); G.add(L);
  const smoke = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), new THREE.MeshBasicMaterial({ color: '#7b838d', transparent: true, opacity: 0, depthWrite: false })); m.userData.nohit = true; G.add(m); return m; });
  st.fit = null; st.on = false; st.v = 0; st.i = 0; st.burn = 0; let bb = 0, gl = 0;
  st.tick = (dt, c, s) => { R.visible = st.fit === 'r100'; L.visible = st.fit === 'lamp'; st.dv.show(st.v.toFixed(2), 'V=', true); st.da.show(st.on ? (st.i * 1000).toFixed(1) : '0.0', 'mA=', true); st.led.emissiveIntensity = st.on ? 1.6 : 0; st.sw.rotation.x = st.on ? -0.35 : 0.35; st.knob.rotation.z = 2.2 - st.v * 0.42;
    bb += (st.burn - bb) * Math.min(1, dt * 2); st.body.forEach(m => { m.emissive.set('#ff4a00'); m.emissiveIntensity = bb * 0.9; }); gl += ((st.on && st.fit === 'lamp' ? Math.pow(st.v / 6, 1.7) : 0) - gl) * Math.min(1, dt * 5); s2.glow(gl);
    smoke.forEach((m, i) => { const k = (c * 0.35 + i / 14) % 1; m.material.opacity = bb * 0.5 * (1 - k); m.position.set(11 + 1.5 * Math.sin(i * 2.3) + 0.5 * Math.sin(c + i), -3.5 + k * 4.6, 0.2); m.scale.setScalar(0.6 + 1.7 * k); }); };
  st.spots = { board: V3(11, -3.9, -1) }; return {};
};
function resist(G, x, y, bands, len, k = 1) { const z = BENCH + 0.9, bm = [mat('#dcc59a', 0.55)]; G.add(at(cyl(0.05, len, steel(), 'x'), x, y, z)); const b = at(new THREE.Mesh(new THREE.CapsuleGeometry(0.5 * k, 2.1 * k, 8, 24), bm[0]), x, y, z); b.rotation.z = Math.PI / 2; b.castShadow = true; G.add(b); bands.forEach((c, i) => G.add(at(cyl(0.517 * k, 0.24 * k, mat(c, 0.45), 'x'), x + (-0.85 + i * 0.46 + (i === 3 ? 0.25 : 0)) * k, y, z))); return bm; }
/* three resistors to choose from */
BUILD.tray = (G, st) => {
  st.spots = {}; [['r1k', 4.2, ['#7a4a21', '#141b26', '#c0302a', '#c9a13b']], ['r10', 0.4, ['#7a4a21', '#141b26', '#141b26', '#c9a13b']], ['r100', -3.4, ['#7a4a21', '#141b26', '#7a4a21', '#c9a13b']]].forEach(([id, y, b]) => { const g = new THREE.Group(); g.add(at(rb(11.4, 3.2, 0.4, 0.25, mat('#ffffff', 0.7)), 11, y, BENCH + 0.2)); resist(g, 11, y, b, 9.6, 1.9); g.children.forEach(o => { if (o.position.z > BENCH + 0.5) o.position.z += 0.3; }); G.add(g); tag(g, id); st.spots[id] = V3(11, y, 0); }); return {};
};
/* two resistors in series with a link that opens */
const series = (n, t1, t2, b1, b2) => (G, st) => {
  cells(G, 11, n > 2 ? -4.3 : -3.6, n, n > 2 ? 4.4 : 4.9, n > 2 ? 0.55 : 0.72); const w = mat(ORG, 0.5), k = mat(BLK, 0.5), yb = n > 2 ? -2.6 : -2.8;
  const p = { bp: post(G, 15.3, yb, -1.5), A: post(G, 15.3, 4.8, -1.5), M: post(G, 11, 4.8, -1.5), B: post(G, 6.7, 4.8, -1.5), ga: post(G, 6.7, 2.7, -1.5), gb: post(G, 6.7, -0.1, -1.5), bn: post(G, 6.7, yb, -1.5) };
  G.add(tube([[14.1, yb, -1.2], [14.7, yb, -1.3], [15.3, yb, -1.4]], 0.14, w), tube([[15.3, yb, -1.4], [15.9, 0, -1.5], [15.9, 3, -1.5], [15.3, 4.8, -1.4]], 0.14, w), tube([[6.7, 4.8, -1.4], [6.6, 3.8, -1.45], [6.7, 2.7, -1.4]], 0.14, k), tube([[6.7, -0.1, -1.4], [6.6, -1.4, -1.45], [6.7, yb, -1.4]], 0.14, k), tube([[6.7, yb, -1.4], [7.3, yb, -1.3], [7.9, yb, -1.2]], 0.14, k));
  resist(G, 13.15, 4.8, b1, 4.2, 0.82); resist(G, 8.85, 4.8, b2, 4.2, 0.82); G.add(at(word('R1  ' + t1, 4.4, 0.95, '#141b26', 62), 13.15, 6.3, -2), at(word('R2  ' + t2, 4.4, 0.95, '#141b26', 62), 8.75, 6.3, -2), at(word('+', 1, 1, RED, 90), 16.6, yb, -1.9), at(word('−', 1, 1, BLK, 90), 5.5, yb, -1.9));
  const pv = at(new THREE.Group(), 6.7, -0.1, -1.05); pv.add(at(rb(0.5, 3.1, 0.2, 0.08, mat('#d9b35a', 0.35, 0.5)), 0, 1.4, 0), at(rb(0.95, 1.2, 0.7, 0.2, mat('#f5b82e', 0.5)), 0, 1.45, 0.3)); tag(pv, 'link'); G.add(pv); st.link = pv;
  st.signs = [sign(G, 'R1', 13.15, 5.4, 1.1), sign(G, 'R2', 8.85, 5.4, 1.1), sign(G, 'Battery', 11, -4, 1.4), sign(G, 'Link', 6.4, 1.4, 1.2)]; st.spots = { link: V3(6.7, 1.3, -0.6) }; return p;
};
const BR = '#7a4a21', K = '#141b26', RD = '#c0302a', GD = '#c9a13b', GN = '#2c7a33';
BUILD.s100 = series(4, '100 Ω', '220 Ω', [BR, K, BR, GD], [RD, RD, BR, GD]); BUILD.s1M = series(4, '1 MΩ', '1 MΩ', [BR, K, GN, GD], [BR, K, GN, GD]);
BUILD.s330 = series(4, '330 Ω', '150 Ω', ['#e8772e', '#e8772e', BR, GD], [BR, GN, BR, GD]); BUILD.shome = series(2, '1 kΩ', '2.2 kΩ', [BR, K, RD, GD], [RD, RD, RD, GD]);
/* one cell */
BUILD.cell = G => { G.add(at(rb(7, 2.4, 0.9, 0.2, mat('#2b3645', 0.6)), 11, 1.6, BENCH + 0.5), at(cyl(0.85, 5.4, mat('#e9edf2', 0.35, 0.25), 'x'), 11, 1.6, BENCH + 1.4), at(cyl(0.855, 1.9, mat('#1f5fbf', 0.4), 'x'), 9.3, 1.6, BENCH + 1.4), at(cyl(0.3, 0.35, steel(), 'x'), 13.85, 1.6, BENCH + 1.4), at(word('AA 1.5 V', 3, 1, K, 60), 11.8, 1.6, BENCH + 2.28), at(word('+', 1, 1, RED, 100), 14.7, 3.4, -1.9), at(word('−', 1, 1, K, 100), 7.3, 3.4, -1.9)); return { n: post(G, 7.3, 1.6, -1.2), p: post(G, 14.7, 1.6, -1.2) }; };
BUILD.r470 = G => { resistor(G, 11, 2, ['#e3c21f', '#7a3fb5', BR, GD]); G.add(at(word('470 Ω  ±5%', 5, 1.1, K, 72), 11, 4.4, -2)); return { a: post(G, 7.9, 2, -1.3), b: post(G, 14.1, 2, -1.3) }; };
/* the home circuit: battery, resistor, LED */
BUILD.led = (G, st) => {
  cells(G, 11, -3.6, 2); const w = mat(ORG, 0.5), k = mat(BLK, 0.5);
  const hold = new THREE.Group(); G.add(hold);
  const paintR = bands => { while (hold.children.length) hold.remove(hold.children[0]); resist(hold, 13.6, 4.2, bands, 4.6, 0.9); };
  paintR([BR, K, BR, GD]);
  G.add(at(word('Resistor', 3.6, 0.95, K, 58), 13.6, 5.7, -2), at(word('LED', 2, 0.95, K, 58), 8, 7.1, -2), at(word('+', 1, 1, RED, 90), 15.4, -4.5, -1.9), at(word('−', 1, 1, K, 90), 6.6, -4.5, -1.9));
  G.add(tube([[14.2, -2.7, -1.2], [16, -2, -1.5], [16.6, 2, -1.5], [15.9, 4.2, -1.3]], 0.14, w), tube([[7.8, -2.8, -1.2], [5.9, -2, -1.5], [5.6, 0.4, -1.5], [7.3, 1.6, -1.4]], 0.14, k));
  const m = mat('#e0463c', 0.25, 0, { transparent: true, opacity: 0.85, emissive: '#ff2a1a', emissiveIntensity: 0 }); const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 0.9, 10, 28), m); d.castShadow = true;
  const led = new THREE.Group(); led.add(at(d, 8, 4.9, -1), at(cyl(0.98, 0.35, m), 8, 4.1, -1), tube([[8.35, 4, -1], [8.35, 3.2, -1.1], [9, 3.1, -1.2], [10.2, 3.9, -1.3], [11.3, 4.2, -1.3]], 0.08, steel()), tube([[7.65, 4, -1], [7.65, 2.6, -1.2], [7.3, 1.6, -1.4]], 0.08, steel()), at(word('long leg', 2.6, 0.7, '#52607a', 40), 9.7, 2.5, -1.9));
  G.add(led);
  const P = [[14.2, -2.7, -1.0], [16.2, 0.4, -1.2], [15.9, 4.2, -1.1], [11.3, 4.2, -1.1], [8.2, 3.4, -1.1], [7.3, 1.6, -1.2], [6.2, -1.2, -1.2], [7.8, -2.8, -1.0]];
  const curve = new THREE.CatmullRomCurve3(P.map(p => V3(...p)), true, 'centripetal');
  const dots = Array.from({ length: 18 }, () => { const q = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#f5b82e' })); q.userData.nohit = true; G.add(q); return q; });
  const BAND = { 100: [BR, K, BR, GD], 220: [RED, RED, BR, GD], 470: ['#e3c21f', '#7a3fb5', BR, GD] };
  st.lit = 0; st.r = 100; st.batt = true; st.fwd = true; let v = 0, lastR = 100;
  st.tick = (dt, c) => {
    if (st.r !== lastR && BAND[st.r]) { paintR(BAND[st.r]); lastR = st.r; }
    led.rotation.z = st.fwd === false ? Math.PI : 0;
    const on = st.batt !== false && st.fwd !== false ? st.lit : 0;
    v += (on - v) * Math.min(1, dt * 4); m.emissiveIntensity = v * 2.2;
    dots.forEach((q, i) => { q.visible = on > 0.04; if (q.visible) curve.getPointAt((i / 18 + c * 0.08 * (0.4 + on)) % 1, q.position); });
  };
  return {};
};
