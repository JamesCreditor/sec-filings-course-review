/* Practical 3D lab bench. Learners orbit the bench, pick up tools, connect them,
   and read live instruments driven by the course physics models. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

function mat(color, rough, metal) {
  return new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.55 : rough, metalness: metal || 0.05 });
}
function box(w, h, d, color, rough, metal) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal));
  m.castShadow = true; m.receiveShadow = true; return m;
}
function cyl(r, h, color, rough, metal) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), mat(color, rough, metal));
  m.castShadow = true; m.receiveShadow = true; return m;
}

export function gaugeTexture(label, value, max, unit, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f8fafc'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
  g.strokeStyle = color; g.lineWidth = 10; g.stroke();
  g.fillStyle = '#0f172a'; g.font = '700 22px sans-serif'; g.textAlign = 'center'; g.fillText(label, 128, 78);
  g.font = '800 36px sans-serif'; g.fillText(String(Math.round(value)), 128, 150);
  g.font = '600 16px sans-serif'; g.fillStyle = '#475569'; g.fillText(unit + '  max ' + max, 128, 178);
  const a = Math.PI * 0.75 + Math.PI * 1.5 * Math.max(0, Math.min(1, value / max));
  g.strokeStyle = '#111827'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function mount(host, spec) {
  const W = () => host.clientWidth || 800, H = () => host.clientHeight || 480;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d5dee8');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(42, W() / H(), 0.05, 40);
  camera.position.set(0.2, 1.55, 2.6);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.7, 0);
  controls.minDistance = 1.2;
  controls.maxDistance = 4.2;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.35;

  scene.add(new THREE.HemisphereLight('#ffffff', '#b7c0cc', 0.7));
  const sun = new THREE.DirectionalLight('#fff6ea', 2.1);
  sun.position.set(2.2, 4.2, 2.4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.near = 0.5; sun.shadow.camera.far = 12;
  sun.shadow.camera.left = -3; sun.shadow.camera.right = 3; sun.shadow.camera.top = 3; sun.shadow.camera.bottom = -3;
  scene.add(sun);

  const bench = box(3.2, 0.08, 1.6, '#c4a574', 0.7, 0.02);
  bench.position.set(0, 0.46, 0); scene.add(bench);
  const legM = mat('#6b5344', 0.6, 0.05);
  [[-1.4, -0.65], [1.4, -0.65], [-1.4, 0.65], [1.4, 0.65]].forEach(function (p) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), legM);
    leg.position.set(p[0], 0.23, p[1]); leg.castShadow = true; scene.add(leg);
  });

  const pickables = [];
  const api = { scene: scene, camera: camera, renderer: renderer, pickables: pickables, disposed: false };
  spec.build(api, { THREE: THREE, box: box, cyl: cyl, mat: mat, gaugeTexture: gaugeTexture });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drag = null;
  function hit(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const objs = pickables.filter(function (o) { return o.visible; });
    const hits = ray.intersectObjects(objs, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.pick && o.parent) o = o.parent;
    return o && o.userData.pick ? o : null;
  }
  renderer.domElement.addEventListener('pointerdown', function (ev) {
    const o = hit(ev); if (!o) return;
    drag = { o: o, x: ev.clientX, y: ev.clientY, moved: false };
    controls.enabled = false;
    renderer.domElement.setPointerCapture(ev.pointerId);
  });
  renderer.domElement.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 4) drag.moved = true;
    if (drag.moved && spec.onDrag) spec.onDrag(drag.o, ev, api);
  });
  renderer.domElement.addEventListener('pointerup', function (ev) {
    if (!drag) return;
    const o = drag.o, moved = drag.moved; drag = null; controls.enabled = true;
    if (moved && spec.onDrop) spec.onDrop(o, ev, api);
    else if (spec.onPick) spec.onPick(o, api);
  });

  const ro = new ResizeObserver(function () {
    renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix();
  });
  ro.observe(host);

  let last = performance.now();
  renderer.setAnimationLoop(function (now) {
    if (api.disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (spec.tick) spec.tick(dt, api);
    controls.update();
    renderer.render(scene, camera);
  });

  api.dispose = function () {
    api.disposed = true;
    renderer.setAnimationLoop(null);
    ro.disconnect();
    controls.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  };
  api.resetView = function () { camera.position.set(0.2, 1.55, 2.6); controls.target.set(0, 0.7, 0); };
  return api;
}
