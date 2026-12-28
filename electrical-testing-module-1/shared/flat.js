/* A plain picture for browsers without WebGL: same scene, simple light, no shadows. */
import * as THREE from 'three';
const lin = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const out = new Uint8ClampedArray(4097).map((_, i) => { const c = i / 4096; return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055); });
export class FlatRenderer {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); if (!this.g) throw new Error('no canvas'); this.shadowMap = {}; this.xr = { isPresenting: false }; this.busy = 0; this.tex = new WeakMap(); }
  setPixelRatio() {} setClearColor() {} setAnimationLoop() {}
  setSize(w, h) { const k = Math.min(1, 760 / Math.max(w, h)) || 1; this.W = this.c.width = Math.max(2, Math.round(w * k)); this.H = this.c.height = Math.max(2, Math.round(h * k)); this.img = this.g.createImageData(this.W, this.H); this.zb = new Float32Array(this.W * this.H); this.busy = 0; }
  pixels(t) {
    const im = t.image; if (!im?.getContext) return null; let r = this.tex.get(t); if (r && r.v === t.version) return r;
    r = { v: t.version, w: im.width, h: im.height, d: im.getContext('2d').getImageData(0, 0, im.width, im.height).data, ru: t.repeat.x, rv: t.repeat.y }; this.tex.set(t, r); return r;
  }
  render(scene, cam) {
    const t0 = performance.now(); if (t0 < this.busy) return; const { W, H, zb } = this, px = this.img.data; px.fill(0); zb.fill(0);
    scene.updateMatrixWorld(); cam.updateMatrixWorld(); const VP = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), fr = new THREE.Frustum().setFromProjectionMatrix(VP), solid = [], glass = [], sph = new THREE.Sphere();
    const walk = o => { if (!o.visible) return; if (o.isMesh && o.geometry.attributes.position) { const m = o.material, op = m.transparent ? m.opacity : 1; if (!m.isShadowMaterial && m.visible && op > 0.02) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (fr.intersectsSphere(sph)) (m.transparent ? glass : solid).push([o, m, op, sph.center.distanceToSquared(cam.position)]); } } for (const k of o.children) walk(k); };
    walk(scene); glass.sort((a, b) => b[3] - a[3]); const M = new THREE.Matrix4(), N = new THREE.Matrix3(), near = cam.near;
    const L1 = [-0.317, 0.529, 0.776], L2 = [0.749, 0.094, 0.655];
    for (const list of [solid, glass]) for (const [o, m, op] of list) {
      const G = o.geometry, P = G.attributes.position, nr = G.attributes.normal, uv = G.attributes.uv, ix = G.index, tx = m.map && uv ? this.pixels(m.map) : null; M.multiplyMatrices(VP, o.matrixWorld); const e = M.elements; N.getNormalMatrix(o.matrixWorld); const n = N.elements, lit = !m.isMeshBasicMaterial && nr, c = m.color || { r: 1, g: 1, b: 1 }, em = m.emissive, ei = m.emissiveIntensity ?? 1, both = m.side === THREE.DoubleSide, back = m.side === THREE.BackSide;
      const A = new Float32Array(P.count * 6); for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), j = i * 6; A[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; A[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; A[j + 2] = e[3] * x + e[7] * y + e[11] * z + e[15];
        let s = 1; if (lit) { const a = nr.getX(i), b = nr.getY(i), d = nr.getZ(i); let u = n[0] * a + n[3] * b + n[6] * d, v = n[1] * a + n[4] * b + n[7] * d, w = n[2] * a + n[5] * b + n[8] * d; const l = 1 / (Math.hypot(u, v, w) || 1); u *= l; v *= l; w *= l; s = (2.3 * Math.max(0, u * L1[0] + v * L1[1] + w * L1[2]) + 0.9 * Math.max(0, u * L2[0] + v * L2[1] + w * L2[2]) + 2.1 * (0.8 + 0.2 * v)) / Math.PI; }
        A[j + 3] = s; if (tx) { A[j + 4] = uv.getX(i) * tx.ru; A[j + 5] = uv.getY(i) * tx.rv; }
      }
      const er = em ? em.r * ei : 0, eg = em ? em.g * ei : 0, eb = em ? em.b * ei : 0, zw = m.depthWrite !== false, zt = m.depthTest !== false;
      const tri = (a, b, d) => { // each is [x, y, w, shade, u, v]
        const wa = 1 / a[2], wb = 1 / b[2], wd = 1 / d[2], ax = (a[0] * wa + 1) * W / 2, ay = (1 - a[1] * wa) * H / 2, bx = (b[0] * wb + 1) * W / 2, by = (1 - b[1] * wb) * H / 2, dx = (d[0] * wd + 1) * W / 2, dy = (1 - d[1] * wd) * H / 2;
        const ar = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); if (!ar || (!both && (back ? ar < 0 : ar > 0))) return; const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, dx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, dy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, dy) - 0.5)), k = 1 / ar;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const X = x + 0.5, Y = y + 0.5, q = ((bx - X) * (dy - Y) - (by - Y) * (dx - X)) * k, r = ((dx - X) * (ay - Y) - (dy - Y) * (ax - X)) * k, s = 1 - q - r; if (q < 0 || r < 0 || s < 0) continue;
          const z = q * wa + r * wb + s * wd, i = y * W + x; if (zt && z < zb[i]) continue; const sh = q * a[3] + r * b[3] + s * d[3]; let R = c.r, g = c.g, B = c.b, al = op;
          if (tx) { let u = (q * a[4] * wa + r * b[4] * wb + s * d[4] * wd) / z, v = (q * a[5] * wa + r * b[5] * wb + s * d[5] * wd) / z; u -= Math.floor(u * 0.999999); v -= Math.floor(v * 0.999999); const t = 4 * (Math.min(tx.h - 1, (1 - v) * tx.h | 0) * tx.w + Math.min(tx.w - 1, u * tx.w | 0)); R *= lin[tx.d[t]]; g *= lin[tx.d[t + 1]]; B *= lin[tx.d[t + 2]]; if (m.transparent) al *= tx.d[t + 3] / 255; }
          if (al < 0.02 || (m.alphaTest && al < m.alphaTest)) continue; if (zw) zb[i] = z; const p = i * 4, f = w => out[Math.min(4096, w * 4096) | 0], r8 = f(R * sh + er), g8 = f(g * sh + eg), b8 = f(B * sh + eb);
          if (al > 0.98) { px[p] = r8; px[p + 1] = g8; px[p + 2] = b8; px[p + 3] = 255; } else { const o0 = px[p + 3] / 255, oa = al + o0 * (1 - al); px[p] = (r8 * al + px[p] * o0 * (1 - al)) / oa; px[p + 1] = (g8 * al + px[p + 1] * o0 * (1 - al)) / oa; px[p + 2] = (b8 * al + px[p + 2] * o0 * (1 - al)) / oa; px[p + 3] = oa * 255; }
        }
      };
      const v = i => A.subarray(i * 6, i * 6 + 6), cut = (a, b) => { const t = (near - a[2]) / (b[2] - a[2]); return a.map((q, i) => q + (b[i] - q) * t); }, cnt = ix ? ix.count : P.count, dr = G.drawRange, end = Math.min(cnt, dr.start + dr.count);
      for (let i = dr.start; i + 2 < end; i += 3) { const T = [v(ix ? ix.getX(i) : i), v(ix ? ix.getX(i + 1) : i + 1), v(ix ? ix.getX(i + 2) : i + 2)]; if (T[0][2] > near && T[1][2] > near && T[2][2] > near) tri(T[0], T[1], T[2]); else { const O = []; for (let j = 0; j < 3; j++) { const a = T[j], b = T[(j + 1) % 3]; if (a[2] > near) O.push(a); if ((a[2] > near) !== (b[2] > near)) O.push(cut(a, b)); } if (O.length > 2) tri(O[0], O[1], O[2]); if (O.length > 3) tri(O[0], O[2], O[3]); } }
    }
    this.g.putImageData(this.img, 0, 0); const t1 = performance.now(); this.busy = t1 + Math.min(400, (t1 - t0) * 1.2);
  }
}
