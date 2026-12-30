import * as THREE from "../lib/three.module.js";

const YELLOW = 0xf6c945;
const BEAK = 0xf0a04b;
const CORAL = 0xda4e4f;
const PAD = 0xf0a3a4;
const PAD_TOP = 0xfbe4e4;
const WATER = 0x4ba3c7;
const SKY = 0xb9e0f2;

function mat(color, rough = 0.55) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
}

export function makeDuck() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), mat(YELLOW, 0.48));
  body.scale.set(1.25, 0.82, 1.05);
  body.position.y = 0.34;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), mat(0xffe08a, 0.5));
  belly.scale.set(1.1, 0.7, 0.9);
  belly.position.set(0.02, 0.26, 0.12);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), mat(YELLOW, 0.45));
  head.position.set(0.38, 0.62, 0);
  const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat(0xf3b7c8, 0.6));
  cheek.position.set(0.5, 0.56, 0.16);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mat(0x050706, 0.3));
  eye.position.set(0.52, 0.68, 0.14);
  const eye2 = eye.clone();
  eye2.position.z = -0.14;
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 12), mat(BEAK, 0.4));
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.66, 0.58, 0);
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), mat(0xe2ae2c, 0.5));
  wing.scale.set(1.1, 0.45, 0.7);
  wing.position.set(-0.02, 0.4, 0.28);
  const wing2 = wing.clone();
  wing2.position.z = -0.28;
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat(YELLOW, 0.5));
  tail.scale.set(1.2, 0.6, 0.7);
  tail.position.set(-0.48, 0.42, 0);
  g.add(body, belly, head, cheek, eye, eye2, beak, wing, wing2, tail);
  g.scale.setScalar(1.42);
  g.userData.kind = "duck";
  return g;
}

export function makePad() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const r = 0.72;
  shape.moveTo(0, 0);
  shape.absarc(0, 0, r, 0.42, Math.PI * 2 - 0.42, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  geo.rotateX(-Math.PI / 2);
  const pad = new THREE.Mesh(geo, mat(PAD, 0.62));
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.46, 24), mat(PAD_TOP, 0.7));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.07;
  const flower = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(i % 2 ? 0xffd0d1 : CORAL, 0.45));
    const a = (i / 6) * Math.PI * 2;
    petal.position.set(Math.cos(a) * 0.08, 0.12, Math.sin(a) * 0.08);
    petal.scale.set(1, 0.45, 1);
    flower.add(petal);
  }
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat(0xf6c945, 0.4));
  center.position.y = 0.14;
  flower.add(center);
  flower.position.set(-0.08, 0.02, 0.06);
  g.add(pad, top, flower);
  g.scale.setScalar(1.22);
  g.userData.kind = "pad";
  return g;
}

function makeReed(x, z, h, color) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 8), mat(color, 0.7));
  stem.position.y = h / 2;
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xf6c945, 0.5));
  tip.scale.set(0.7, 1.6, 0.7);
  tip.position.y = h + 0.04;
  g.add(stem, tip);
  g.position.set(x, 0, z);
  return g;
}

function makeRock(x, z, s, color) {
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat(color, 0.85));
  rock.position.set(x, s * 0.35, z);
  rock.rotation.set(0.3, 0.6, 0.2);
  rock.scale.y = 0.7;
  return rock;
}

export function createPond(canvas, opts = {}) {
  const sunset = !!opts.sunset;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.pixelRatio || 2));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(sunset ? 0xf6c3b0 : SKY);
  scene.fog = new THREE.Fog(sunset ? 0xf6c3b0 : SKY, 10, 22);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 2.55, 5.7);
  camera.lookAt(0, 0.22, 0.15);

  scene.add(new THREE.HemisphereLight(sunset ? 0xffe1d2 : 0xffffff, sunset ? 0xda4e4f : 0x7ec8e3, 1.05));
  const sunLight = new THREE.DirectionalLight(sunset ? 0xffd2b0 : 0xfff6e8, 1.15);
  sunLight.position.set(sunset ? -4 : 3.5, 6, 2);
  scene.add(sunLight);

  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), new THREE.MeshBasicMaterial({ color: sunset ? 0xffb15a : 0xffe08a }));
  sun.position.set(sunset ? -3.2 : 3.1, sunset ? 2.15 : 2.05, -2.3);
  scene.add(sun);

  const waterUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(sunset ? 0xc46a62 : WATER) },
    uLite: { value: new THREE.Color(sunset ? 0xf0a08a : 0x7ec8e3) }
  };
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying float vWave;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float w = sin(p.x * 1.7 + uTime * 1.5) * 0.07 + cos(p.y * 1.4 + uTime * 1.15) * 0.055;
          p.z += w;
          vWave = w;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uDeep;
        uniform vec3 uLite;
        varying float vWave;
        varying vec2 vUv;
        void main() {
          float band = smoothstep(-0.06, 0.08, vWave);
          vec3 c = mix(uDeep, uLite, band);
          float ring = abs(sin((vUv.x + vUv.y) * 28.0 + vWave * 20.0));
          c += ring * 0.035;
          gl_FragColor = vec4(c, 1.0);
        }
      `
    })
  );
  water.rotation.x = -Math.PI / 2;
  scene.add(water);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.22, 10, 48), mat(sunset ? 0xe7b2a4 : 0xf0a3a4, 0.8));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;
  scene.add(rim);

  [[-3.6, -2.2, 0.38, 0xc9847a], [3.8, -1.8, 0.46, 0xd7a08c], [-4.2, 1.6, 0.32, 0xb9c7d4], [4.1, 1.4, 0.28, 0xe2b7a4]].forEach(([x, z, s, c]) => {
    scene.add(makeRock(x, z, s, c));
  });
  [[-3.2, 2.3, 1.1, 0xda4e4f], [-2.9, 2.5, 0.85, 0xf0a04b], [3.3, 2.2, 1.2, 0xe8898a], [3.6, 2.4, 0.9, 0xf6c945]].forEach(([x, z, h, c]) => {
    scene.add(makeReed(x, z, h, c));
  });

  const ducks = [];
  const pads = [];
  const ripples = [];

  function frameCamera() {
    if (opts.framing === "check" && camera.aspect >= 0.95) {
      camera.position.set(0, 3.3, 6.4);
      camera.lookAt(0, 0.1, -0.4);
      return;
    }
    if (camera.aspect < 0.95) {
      camera.position.set(0, 3.8, 9.2);
      camera.lookAt(0, 0.15, 0.2);
    } else {
      camera.position.set(0, 2.55, 5.7);
      camera.lookAt(0, 0.22, 0.15);
    }
  }

  function resize() {
    const w = canvas.clientWidth || canvas.width || 800;
    const h = canvas.clientHeight || canvas.height || 450;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    frameCamera();
    camera.updateProjectionMatrix();
  }

  function row(count, z, span) {
    if (count <= 1) return [[0, z]];
    const width = Math.min(span, 1.85 * (count - 1));
    const step = width / (count - 1);
    return Array.from({ length: count }, (_, i) => [-width / 2 + i * step, z]);
  }

  function setCounts(duckCount, padCount) {
    ducks.forEach((d) => scene.remove(d));
    pads.forEach((p) => scene.remove(p));
    ducks.length = 0;
    pads.length = 0;
    const padSlots = row(Math.max(padCount, 1), -1.25, 5.8);
    for (let i = 0; i < padCount; i++) {
      const pad = makePad();
      pad.position.set(padSlots[i][0], 0.02, padSlots[i][1]);
      scene.add(pad);
      pads.push(pad);
    }
    for (let i = 0; i < duckCount; i++) {
      const duck = makeDuck();
      duck.userData.phase = i * 0.7;
      scene.add(duck);
      ducks.push(duck);
    }
  }

  function splash(x, z) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.2, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.05, z);
    ring.userData.life = 0.7;
    scene.add(ring);
    ripples.push(ring);
  }

  function update(t, dt) {
    waterUniforms.uTime.value = t;
    ducks.forEach((duck, i) => {
      if (duck.userData.held) return;
      const bob = Math.sin(t * 2.1 + duck.userData.phase) * 0.05;
      if (!duck.userData.lockedY) duck.position.y = bob;
      duck.rotation.y = Math.sin(t * 0.7 + i) * 0.15 + (duck.userData.face || 0);
      if (duck.userData.wobble > 0) {
        duck.rotation.z = Math.sin(t * 18) * 0.18 * duck.userData.wobble;
        duck.userData.wobble = Math.max(0, duck.userData.wobble - dt);
      } else {
        duck.rotation.z *= 0.8;
      }
    });
    pads.forEach((pad, i) => {
      pad.position.y = 0.02 + Math.sin(t * 1.6 + i) * 0.015;
    });
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ring = ripples[i];
      ring.userData.life -= dt;
      const k = 1 + (0.7 - ring.userData.life) * 2.2;
      ring.scale.set(k, k, k);
      ring.material.opacity = Math.max(0, ring.userData.life);
      if (ring.userData.life <= 0) {
        scene.remove(ring);
        ripples.splice(i, 1);
      }
    }
    renderer.render(scene, camera);
  }

  function project(obj) {
    const v = obj.position.clone();
    v.y += 0.42;
    v.project(camera);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
  }

  function screenToWater(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
      -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);
    const hit = new THREE.Vector3();
    ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit);
    return hit;
  }

  resize();
  return { scene, camera, renderer, ducks, pads, setCounts, update, resize, splash, project, screenToWater, row };
}
