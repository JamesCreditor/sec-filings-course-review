import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

function mat(color, metal) { return new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: metal || 0.15 }); }

export function mount(host, kind, opts) {
  const W = () => host.clientWidth || 800, H = () => host.clientHeight || 480;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.xr.enabled = true;
  host.insertBefore(renderer.domElement, host.firstChild);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d5dee8');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(42, W() / H(), 0.05, 40);
  camera.position.set(0.4, 1.4, 2.8);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.6, 0);
  controls.minDistance = 1.1;
  controls.maxDistance = 5;

  scene.add(new THREE.HemisphereLight('#ffffff', '#b7c0cc', 0.75));
  const sun = new THREE.DirectionalLight('#fff6ea', 2);
  sun.position.set(2, 4, 2); sun.castShadow = true; scene.add(sun);

  const parts = [];
  function add(mesh, x, y, z) { mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh); parts.push(mesh); return mesh; }
  const colors = { cycle: ['#6366f1', '#e5484d', '#f59e0b', '#0ea5e9'], coil: ['#f59e0b', '#0ea5e9'], boil: ['#0ea5e9', '#e0f2fe'] };
  if (kind === 'cycle') {
    add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.3), mat('#334155', 0.4)), -0.7, 0.4, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.12), mat('#f59e0b')), 0.5, 0.9, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 16), mat('#0ea5e9')), 0.5, 0.35, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.12), mat('#6366f1')), -0.5, 0.9, 0);
  } else if (kind === 'coil') {
    add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 0.35), mat('#cbd5e1', 0.4)), 0, 0.7, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.32), mat('#38bdf8', 0.5)), 0, 0.7, 0);
  } else {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.8, 24), mat('#dbeafe', 0.1));
    pipe.rotation.z = Math.PI / 2; add(pipe, 0, 0.7, 0);
  }

  const beads = [];
  const n = kind === 'boil' ? 28 : 36;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(kind === 'boil' ? 0.035 : 0.045, 12, 12), mat('#38bdf8'));
    scene.add(m); beads.push(m);
  }
  const labelGroup = new THREE.Group(); scene.add(labelGroup);

  let magic = false, explode = false;
  const api = {
    setLabels(on) { labelGroup.visible = on; },
    setExplode(on) { explode = on; parts.forEach((p, i) => { p.position.y += 0; p.userData.baseY = p.userData.baseY ?? p.position.y; p.position.y = p.userData.baseY + (on ? 0.25 + i * 0.08 : 0); }); },
    setMagic(on) { magic = on; controls.enabled = !on; },
    async enterVR() {
      const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
      renderer.xr.setReferenceSpaceType('local');
      await renderer.xr.setSession(session);
    },
    dispose() { renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); }
  };

  const look = { x: 0, y: 0 };
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!magic || e.buttons !== 1) return;
    look.x += e.movementX * 0.005; look.y = Math.max(-0.6, Math.min(0.6, look.y + e.movementY * 0.005));
  });

  renderer.setAnimationLoop(() => {
    const t = opts.time();
    opts.tick(0.016);
    beads.forEach((b, i) => {
      const u = (t + i / beads.length) % 1;
      if (kind === 'cycle') {
        const a = u * Math.PI * 2;
        b.position.set(Math.cos(a) * 0.85, 0.65 + Math.sin(a) * 0.35, Math.sin(a) * 0.15);
        const phase = u < 0.25 ? '#e5484d' : u < 0.5 ? '#f59e0b' : u < 0.75 ? '#0ea5e9' : '#6366f1';
        b.material.color.set(phase);
      } else if (kind === 'coil') {
        b.position.set(-0.9 + u * 1.8, 0.7 + Math.sin(u * 12) * 0.05, 0.05);
        b.material.color.set(u > 0.55 ? '#e0f2fe' : '#f59e0b');
        b.scale.setScalar(u > 0.55 ? 1.3 : 0.7);
      } else {
        b.position.set(-0.85 + u * 1.7, 0.7 + Math.sin(i + t * 8) * 0.04, 0);
        b.material.color.set(u < 0.25 ? '#0284c7' : u < 0.7 ? '#e0f2fe' : '#f97316');
        b.scale.setScalar(u > 0.25 && u < 0.7 ? 1.4 : 0.8);
      }
    });
    if (magic) {
      camera.position.set(0, 1.1, 0.2);
      camera.rotation.set(look.y, look.x, 0);
    } else controls.update();
    renderer.render(scene, camera);
  });

  const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); });
  ro.observe(host);
  api.dispose = ((old) => () => { ro.disconnect(); old(); })(api.dispose);
  return api;
}
