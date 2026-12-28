// The multimeter as a 3D model. 1 unit = 1 cm. The face looks towards +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';

export const POS = [
  { f: 'off', t: 'OFF', say: 'Off' },
  { f: 'vac', r: 600, t: '600', say: 'V AC, 600 V' },
  { f: 'vac', r: 200, t: '200', say: 'V AC, 200 V' },
  { f: 'vdc', r: 600, t: '600', say: 'V DC, 600 V' },
  { f: 'vdc', r: 200, t: '200', say: 'V DC, 200 V' },
  { f: 'vdc', r: 20, t: '20', say: 'V DC, 20 V' },
  { f: 'vdc', r: 2, t: '2', say: 'V DC, 2 V' },
  { f: 'ohm', r: 200, t: '200', say: 'Ohms, 200 Ω' },
  { f: 'ohm', r: 2e3, t: '2k', say: 'Ohms, 2 kΩ' },
  { f: 'ohm', r: 2e4, t: '20k', say: 'Ohms, 20 kΩ' },
  { f: 'ohm', r: 2e5, t: '200k', say: 'Ohms, 200 kΩ' },
  { f: 'cont', t: 'beep', say: 'Beeper' },
  { f: 'adc', r: 0.2, t: '200m', say: 'A DC, 200 mA' },
  { f: 'adc', r: 10, t: '10', say: 'A DC, 10 A' }
];
export const SOCK = { A10: -2.7, mA: -0.9, COM: 0.9, V: 2.7 };
export const SOCK_Y = -6.75, DIAL_Y = -0.35, LABEL_R = 2.62, FACE_Z = 1.72;
export const angleOf = i => Math.PI / 2 - i * 2 * Math.PI / POS.length;
const GROUP = { off: '#5b6472', vac: '#b3261e', vdc: '#1f5fbf', ohm: '#2c7a33', cont: '#7a3fb5', adc: '#b4540a' };
const FONT = 'Inter, Arial, sans-serif';

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const mat = (color, rough = 0.55, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

/* small signs drawn by hand, so they never depend on a font */
function signAC(g, x, y, s) { g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24; const X = x - s / 2 + u * s, Y = y - Math.sin(u * 2 * Math.PI) * s * 0.24; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
function signDC(g, x, y, s) { g.beginPath(); g.moveTo(x - s / 2, y - s * 0.13); g.lineTo(x + s / 2, y - s * 0.13); for (let i = 0; i < 3; i++) { const a = x - s / 2 + i * s * 0.375; g.moveTo(a, y + s * 0.15); g.lineTo(a + s * 0.25, y + s * 0.15); } g.stroke(); }
function signBeep(g, x, y, s) { g.beginPath(); g.arc(x - s * 0.34, y, s * 0.1, 0, 7); g.fill(); for (const r of [0.3, 0.52, 0.74]) { g.beginPath(); g.arc(x - s * 0.34, y, s * r, -0.75, 0.75); g.stroke(); } }

/* the printed front: 7.7 x 16.6 cm at 128 px a cm */
const FW = 7.7, FH = 16.6, K = 128;
function faceTexture() {
  const c = canvas(FW * K, FH * K), g = c.getContext('2d');
  const X = x => (x + FW / 2) * K, Y = y => (FH / 2 - y) * K;
  g.fillStyle = '#f4f6f9'; g.fillRect(0, 0, c.width, c.height);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = 'round';
  // coloured fields behind each family of settings
  const step = 2 * Math.PI / POS.length;
  let i = 0;
  while (i < POS.length) {
    let j = i; while (j + 1 < POS.length && POS[j + 1].f === POS[i].f) j++;
    g.beginPath(); const a0 = -angleOf(i) - step * 0.46, a1 = -angleOf(j) + step * 0.46;
    g.arc(X(0), Y(DIAL_Y), 3.12 * K, a0, a1); g.arc(X(0), Y(DIAL_Y), 2.05 * K, a1, a0, true); g.closePath();
    g.fillStyle = GROUP[POS[i].f]; g.globalAlpha = 0.14; g.fill(); g.globalAlpha = 1;
    g.beginPath(); g.arc(X(0), Y(DIAL_Y), 3.17 * K, a0, a1); g.strokeStyle = GROUP[POS[i].f]; g.lineWidth = 0.11 * K; g.stroke();
    i = j + 1;
  }
  POS.forEach((p, k) => {
    const a = angleOf(k), x = X(Math.cos(a) * LABEL_R), y = Y(DIAL_Y + Math.sin(a) * LABEL_R);
    g.fillStyle = g.strokeStyle = '#141b26'; g.lineWidth = 0.06 * K;
    if (p.f === 'cont') signBeep(g, x, y, 0.62 * K);
    else { g.font = `600 ${(p.t.length > 3 ? 0.42 : 0.47) * K}px ${FONT}`; g.fillText(p.t, x, y); }
  });
  // family names in the corners round the dial
  const fam = (x, y, letter, col, sign) => {
    g.fillStyle = g.strokeStyle = col; g.lineWidth = 0.075 * K; g.font = `700 ${0.72 * K}px ${FONT}`;
    g.fillText(letter, X(x), Y(y)); if (sign) sign(g, X(x + 0.68), Y(y), 0.62 * K);
  };
  fam(2.7, 2.72, 'V', GROUP.vac, signAC); fam(2.55, -3.2, 'V', GROUP.vdc, signDC);
  fam(-2.75, -3.2, 'Ω', GROUP.ohm); fam(-3.15, 2.72, 'A', GROUP.adc, signDC);
  // sockets
  const lab = { A10: '10 A', mA: 'mA', COM: 'COM', V: 'V Ω' };
  for (const k in SOCK) {
    g.fillStyle = '#141b26'; g.font = `700 ${0.5 * K}px ${FONT}`; g.fillText(lab[k], X(SOCK[k]), Y(SOCK_Y + 1.28));
    g.font = `600 ${0.25 * K}px ${FONT}`; g.fillStyle = '#5b6472';
    const sub = { A10: 'max 10 A', mA: 'max 200 mA', COM: 'black lead', V: 'max 600 V' }[k];
    g.fillText(sub, X(SOCK[k]), Y(SOCK_Y + 0.9));
  }
  g.fillStyle = '#5b6472'; g.font = `600 ${0.27 * K}px ${FONT}`; g.fillText('CAT III 600 V   ·   FUSED', X(0), Y(3.42));
  g.fillStyle = '#141b26'; g.font = `700 ${0.36 * K}px ${FONT}`; g.fillText('DIGITAL MULTIMETER', X(0), Y(7.86));
  return tex(c);
}
function backTexture() {
  const c = canvas(768, 640), g = c.getContext('2d');
  g.fillStyle = '#f5b82e'; g.fillRect(0, 0, 768, 640); g.fillStyle = '#141b26'; g.fillRect(24, 24, 720, 592); g.fillStyle = '#f5b82e'; g.fillRect(34, 34, 700, 572);
  g.fillStyle = '#141b26'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.beginPath(); g.moveTo(384, 66); g.lineTo(464, 200); g.lineTo(304, 200); g.closePath(); g.fill(); g.fillStyle = '#f5b82e'; g.font = `800 92px ${FONT}`; g.fillText('!', 384, 156);
  g.fillStyle = '#141b26'; g.font = `700 74px ${FONT}`; ['REMOVE BOTH', 'TEST LEADS', 'BEFORE OPENING'].forEach((t, i) => g.fillText(t, 384, 274 + i * 86));
  g.font = `600 40px ${FONT}`; g.fillText('Battery and fuses inside', 384, 552);
  return tex(c);
}

/* the display: seven segment digits */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', O: 'abcdef', L: 'fed', '-': 'g' };
export class Display {
  constructor() { this.c = canvas(640, 280); this.g = this.c.getContext('2d'); this.t = tex(this.c); this.v = null; this.show('', ''); }
  show(txt, unit, on = true) {
    const key = txt + '|' + unit + on; if (key === this.v) return; this.v = key;
    const g = this.g; g.fillStyle = on ? '#cfdcc9' : '#aab5ab'; g.fillRect(0, 0, 640, 280);
    if (on) {
      g.fillStyle = '#18221b'; g.strokeStyle = '#18221b';
      const w = 84, h = 168, gap = 26, y = 58; let x = 470; const ch = [...txt].reverse(); let dot = false;
      for (const d of ch) {
        if (d === '.') { dot = true; continue; }
        x -= w + gap; const L = 17, s = SEG[d] || '';
        const H = (yy) => { g.fillRect(x + 9, yy, w - 18, L); }, V = (xx, yy) => { g.fillRect(xx, yy + 6, L, h / 2 - 12); };
        if (s.includes('a')) H(y); if (s.includes('g')) H(y + h / 2 - L / 2); if (s.includes('d')) H(y + h - L);
        if (s.includes('f')) V(x - 4, y); if (s.includes('b')) V(x + w - L + 4, y); if (s.includes('e')) V(x - 4, y + h / 2); if (s.includes('c')) V(x + w - L + 4, y + h / 2);
        if (dot) { g.beginPath(); g.arc(x + w + gap / 2, y + h - 6, 12, 0, 7); g.fill(); dot = false; }
      }
      const m = /^(.*?)(~|=)?$/.exec(unit || ''); g.font = `700 76px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(m[1], 482, 224);
      g.lineWidth = 9; g.lineCap = 'round'; if (m[2] === '~') signAC(g, 522, 100, 70); if (m[2] === '=') signDC(g, 522, 100, 70);
    }
    this.t.needsUpdate = true;
  }
}

function fuse(big) {
  const G = new THREE.Group(), r = big ? 0.42 : 0.3, L = big ? 2.9 : 2.3;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L * 0.66, 24), mat('#dfeaf2', 0.1, 0, { transparent: true, opacity: 0.42 })); glass.rotation.z = Math.PI / 2;
  G.add(glass);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, L * 0.2, 24), mat('#c9ced6', 0.3, 0.55)); cap.rotation.z = Math.PI / 2; cap.position.x = s * L * 0.42; G.add(cap); }
  const wire = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L * 0.34, 8), mat('#b06a2c', 0.4, 0.4, { emissive: '#ff5a00', emissiveIntensity: 0 })); w.rotation.z = Math.PI / 2; w.position.x = s * L * 0.17; G.add(w); wire.push(w); }
  G.userData = { wire, L, setHeat(h, broken) { wire.forEach((w, i) => { w.material.emissiveIntensity = h * 2.2; w.scale.y = broken ? 0.5 : 1; w.position.x = (i ? 1 : -1) * L * (broken ? 0.25 : 0.17); }); glass.material.color.set(broken ? '#6b6259' : '#dfeaf2'); glass.material.opacity = broken ? 0.6 : 0.42; } };
  return G;
}

export function buildMeter() {
  const root = new THREE.Group(), front = new THREE.Group(), back = new THREE.Group(), core = new THREE.Group(), door = new THREE.Group();
  root.add(front, back, core); back.add(door);
  const parts = {}, name = (o, n) => { o.name = n; o.traverse(m => { m.userData.part = m.userData.part || n; }); parts[n] = o; return o; };
  const teal = mat('#0f7c83', 0.6), tealD = mat('#0a5f66', 0.65);
  const box = (w, h, d, r, m) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m); b.castShadow = b.receiveShadow = true; return b; };

  // front half
  const shellF = box(8.8, 17.6, 1.5, 0.7, teal); shellF.position.z = 0.9; front.add(name(shellF, 'case'));
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshStandardMaterial({ map: faceTexture(), roughness: 0.6 })); plate.position.z = FACE_Z - 0.04; plate.receiveShadow = true; front.add(name(plate, 'face'));
  const disp = new Display();
  const bez = box(6.9, 3.35, 0.3, 0.14, mat('#1c2733', 0.5)); bez.position.set(0, 5.62, FACE_Z); const lcd = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.71), new THREE.MeshBasicMaterial({ map: disp.t })); lcd.position.set(0, 5.62, FACE_Z + 0.16);
  const dg = new THREE.Group(); dg.add(bez, lcd); front.add(name(dg, 'display'));
  const dial = new THREE.Group(); dial.position.set(0, DIAL_Y, FACE_Z);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.82, 0.42, 56), mat('#27323f', 0.6)); base.rotation.x = Math.PI / 2; base.position.z = 0.16; base.castShadow = true;
  const grip = box(0.92, 3.2, 0.72, 0.3, mat('#38475a', 0.5)); grip.position.z = 0.6;
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.95, 0.05), new THREE.MeshBasicMaterial({ color: '#ffffff' })); tip.position.set(0, 1.03, 0.97);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 3), new THREE.MeshBasicMaterial({ color: '#ffffff' })); arrow.position.set(0, 1.76, 0.36);
  dial.add(base, grip, tip, arrow); front.add(name(dial, 'dial'));
  for (const k in SOCK) {
    const s = new THREE.Group(); s.position.set(SOCK[k], SOCK_Y, FACE_Z);
    const col = k === 'COM' ? '#1c2733' : k === 'V' ? '#b3261e' : '#c0651a';
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.13, 14, 40), mat(col, 0.45)); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32), mat('#06090d', 0.9)); hole.position.z = 0.01;
    const metal = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 10, 28), mat('#d9b35a', 0.35, 0.5)); metal.position.z = 0.03;
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.9), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.set(0, 0.35, 0.25); hit.userData.hit = true;
    s.add(ring, hole, metal, hit); front.add(name(s, 'sock' + k));
  }

  // back half
  const shellB = box(8.8, 17.6, 2.0, 0.7, tealD); shellB.position.z = -0.75; back.add(name(shellB, 'backcase'));
  const stand = box(5.6, 7.4, 0.26, 0.12, mat('#1c2733', 0.6)); stand.position.set(0, -3.9, -1.86); back.add(name(stand, 'stand'));
  const dr = box(6.4, 5.3, 0.3, 0.14, mat('#27323f', 0.6)); dr.position.set(0, 4.3, -1.8);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 4.4), new THREE.MeshStandardMaterial({ map: backTexture(), roughness: 0.6 })); lbl.rotation.y = Math.PI; lbl.position.set(0, 4.3, -1.965);
  door.add(dr, lbl);
  for (const s of [-1, 1]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 20), mat('#c9ced6', 0.3, 0.55)); sc.rotation.x = Math.PI / 2; sc.position.set(s * 2.92, 4.3, -1.97); door.add(sc); }
  name(door, 'door');

  // inside
  const pcb = box(7.4, 15.4, 0.16, 0.05, mat('#1d6b45', 0.65)); core.add(name(pcb, 'board'));
  const tr = mat('#d8a93a', 0.4, 0.45), chip = mat('#161c24', 0.5);
  for (let r = 0; r < 4; r++) { const t = new THREE.Mesh(new THREE.RingGeometry(0.62 + r * 0.36, 0.78 + r * 0.36, 56, 1, r * 0.8, 5.2 - r * 0.3), tr); t.position.set(0, DIAL_Y, 0.095); core.add(t); }
  const u1 = box(2.1, 2.1, 0.3, 0.05, chip); u1.position.set(-1.4, 4.4, 0.2); const u2 = box(1.2, 0.9, 0.26, 0.05, chip); u2.position.set(1.7, 3.4, 0.2); core.add(u1, u2);
  for (let k = 0; k < 9; k++) { const p = box(0.12, 0.34, 0.06, 0.02, tr); p.position.set(-2.2 + k * 0.2, 5.62, 0.12); const q = p.clone(); q.position.y = 3.18; core.add(p, q); }
  const bat = new THREE.Group(); const cell = box(2.65, 4.6, 1.5, 0.12, mat('#27323f', 0.5)), band = box(2.68, 1.3, 1.53, 0.1, mat('#f5b82e', 0.5)); band.position.y = -1.2; bat.add(cell, band);
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20), mat('#c9ced6', 0.3, 0.55)); t.position.set(s * 0.62, 2.38, 0); bat.add(t); }
  bat.position.set(-1.9, 4.1, -0.95); core.add(name(bat, 'battery'));
  const f1 = fuse(true), f2 = fuse(false); f1.position.set(1.75, -3.55, 0.5); f2.position.set(1.75, -4.75, 0.5); core.add(name(f1, 'fuse10'), name(f2, 'fuseMA'));
  // the thick strip that a large current uses, and the big resistance that a voltage uses
  const shunt = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.13, 12, 30, Math.PI), mat('#c98a3a', 0.35, 0.5)); shunt.position.set(-1.7, -4.7, 0.12); shunt.rotation.x = Math.PI / 2 * 0.55; core.add(name(shunt, 'shunt'));
  const hiR = new THREE.Group(); const hb = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.35, 6, 18), mat('#7fb4d9', 0.5)); hb.rotation.z = Math.PI / 2; hiR.add(hb);
  ['#7a4a21', '#141b26', '#1f5fbf'].forEach((c, k) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.355, 0.17, 20), mat(c, 0.5)); b.rotation.z = Math.PI / 2; b.position.x = -0.5 + k * 0.42; hiR.add(b); });
  hiR.position.set(1.75, -2.3, 0.45); core.add(name(hiR, 'bigR'));
  for (const k in SOCK) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 26, 1, true), mat(k === 'COM' ? '#1c2733' : k === 'V' ? '#b3261e' : '#c0651a', 0.45, 0, { side: THREE.DoubleSide })); b.rotation.x = Math.PI / 2; b.position.set(SOCK[k], SOCK_Y, 0.72); core.add(b); }
  core.traverse(m => { if (m.isMesh) m.castShadow = true; });

  return { root, front, back, core, door, dial, disp, parts, fuse10: f1, fuseMA: f2 };
}

/* a plug, a cable and a probe */
export class Lead {
  constructor(color, partName) {
    this.g = new THREE.Group(); const m = mat(color, 0.5), dark = mat(new THREE.Color(color).multiplyScalar(0.62), 0.6), steel = mat('#d3d8de', 0.28, 0.6);
    this.plug = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 1.9, 28), m); b.rotation.x = Math.PI / 2; b.position.z = 0.95; const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.26, 1.5, 22), dark); boot.position.set(0, -0.75, 1.55); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 14), m); cap.scale.z = 0.45; cap.position.z = 1.9;
    this.plug.add(b, boot, cap);
    this.probe = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 5.4, 24), m); h.position.y = -4.6; const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 28), dark); collar.position.y = -1.85; const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.36, 1.5, 20), dark); neck.position.y = -1.05; const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.1, 0.42, 14), steel); tip.position.y = -0.2; const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.9, 20), dark); tail.position.y = -7.7;
    this.probe.add(h, collar, neck, tip, tail);
    this.cable = new THREE.Mesh(new THREE.BufferGeometry(), dark); this.g.add(this.plug, this.probe, this.cable);
    this.g.traverse(o => { if (o.isMesh) o.castShadow = true; o.userData.part = partName; });
    this.key = '';
  }
  /* the origin of the probe is its metal point */
  redraw() {
    const p = this.plug.position, a = this.probe.localToWorld(new THREE.Vector3(0, -8.1, 0)), a2 = this.probe.localToWorld(new THREE.Vector3(0, -10.4, 0));
    this.g.worldToLocal(a); this.g.worldToLocal(a2);
    const key = [p.x, p.y, p.z, a.x, a.y, a.z, a2.x].map(n => n.toFixed(2)).join(); if (key === this.key) return; this.key = key;
    const s = new THREE.Vector3(p.x, p.y - 1.5, p.z + 1.55), s2 = new THREE.Vector3(p.x, p.y - 4.2, p.z + 1.0);
    const mid = s2.clone().add(a2).multiplyScalar(0.5); mid.y = Math.min(s2.y, a2.y) - 1.6; mid.z = 0;
    const cv = new THREE.CatmullRomCurve3([s, s2, mid, a2, a], false, 'centripetal');
    this.cable.geometry.dispose(); this.cable.geometry = new THREE.TubeGeometry(cv, 56, 0.2, 10); this.curve = cv;
  }
}
