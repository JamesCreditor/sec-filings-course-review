/* 360 degree room: drag to look, tap a place. Enter VR on a headset. */
import * as THREE from 'three';
export function webglOK() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
export function mount(host, o) {
  const W = host.clientWidth || 906, H = host.clientHeight || 510;
  const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.setSize(W, H, false); ren.outputColorSpace = THREE.SRGBColorSpace; ren.xr.enabled = true;
  host.innerHTML = ''; host.appendChild(ren.domElement); const cv = ren.domElement; cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab';
  const layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; host.appendChild(layer);
  const sc = new THREE.Scene(), rig = new THREE.Group(), cam = new THREE.PerspectiveCamera(68, W / H, .1, 100); sc.add(rig); rig.add(cam);
  const geo = new THREE.SphereGeometry(20, 64, 40); geo.scale(-1, 1, 1);
  const tex = new THREE.TextureLoader().load(o.img, function () { o.onReady && o.onReady(); }); tex.colorSpace = THREE.SRGBColorSpace;
  const ball = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex })); sc.add(ball);
  /* yaw 0 is the middle of the picture, plus is to the right */
  const dir = (y, p, r) => { const a = y * Math.PI / 180, b = p * Math.PI / 180; return new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)).multiplyScalar(r); };
  ball.rotation.y = Math.PI / 2 * 3; // the middle column of the picture faces -z
  let yaw = 0, pit = 2, ty = null, tp = null, act = [], last = null, moved = 0, dead = false;
  function label(t, on) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = on ? '#15803d' : '#1d4ed8'; g.beginPath(); if (g.roundRect) g.roundRect(4, 4, 504, 120, 56); else g.rect(4, 4, 504, 120); g.fill(); g.fillStyle = '#fff'; g.font = '700 52px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 68); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }
  const spots = o.spots.map(function (s, i) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ab pano'; b.dataset.v = s.k; b.textContent = s.n; b.dataset.cue = s.cue; b.dataset.cuePos = 'below'; b.style.pointerEvents = 'auto'; b.addEventListener('click', function (e) { e.stopPropagation(); if (moved < 8) o.onPick(s.k); }); layer.appendChild(b);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: label(s.n, false), depthTest: false })); sp.position.copy(dir(s.yaw, s.pitch, 8)); sp.scale.set(2.2, .55, 1); sp.visible = false; sp.userData.k = s.k; sc.add(sp); return { s: s, b: b, sp: sp, v: dir(s.yaw, s.pitch, 8) };
  });
  const board = new THREE.Sprite(new THREE.SpriteMaterial({ map: label(' ', false), depthTest: false })); board.position.copy(dir(0, 4.7, 8)); board.scale.set(4.4, 1.1, 1); board.visible = false; sc.add(board);
  cv.addEventListener('pointerdown', function (e) { last = [e.clientX, e.clientY]; moved = 0; ty = null; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
  cv.addEventListener('pointermove', function (e) { if (!last) return; const k = 68 / (cv.getBoundingClientRect().height || H); const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); yaw -= dx * k; pit = Math.max(-60, Math.min(70, pit + dy * k)); last = [e.clientX, e.clientY]; });
  const up = function () { last = null; moved = 0; cv.style.cursor = 'grab'; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const key = function (e) { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (d) { e.preventDefault(); ty = null; yaw += d[0]; pit = Math.max(-60, Math.min(70, pit + d[1])); } }; host.addEventListener('keydown', key);
  const ray = new THREE.Raycaster(), M4 = new THREE.Matrix4();
  [0, 1].forEach(function (i) { const c = ren.xr.getController(i); c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -6)]), new THREE.LineBasicMaterial({ color: 0x1d4ed8 }))); c.addEventListener('select', function () { M4.identity().extractRotation(c.matrixWorld); ray.ray.origin.setFromMatrixPosition(c.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(M4); ray.camera = cam; const h = ray.intersectObjects(spots.filter(function (s) { return s.sp.visible; }).map(function (s) { return s.sp; }))[0]; if (h) o.onPick(h.object.userData.k); }); rig.add(c); });
  const v = new THREE.Vector3();
  ren.setAnimationLoop(function () {
    if (dead) return; const xr = ren.xr.isPresenting;
    if (ty !== null) { let d = ((ty - yaw + 540) % 360) - 180; yaw += d * .08; pit += (tp - pit) * .08; if (Math.abs(d) < .2) ty = null; }
    if (!xr) cam.lookAt(dir(yaw, pit, 1));
    else { const p = ren.xr.getCamera().position; ball.position.copy(p); }
    cam.updateMatrixWorld();
    spots.forEach(function (s) { const on = act.indexOf(s.s.k) >= 0; s.sp.visible = xr && on; v.copy(s.v).project(cam); const vis = !xr && on && v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .95; s.b.style.display = vis ? '' : 'none'; if (vis) { s.b.style.left = ((v.x + 1) / 2 * (o.w || W)).toFixed(1) + 'px'; s.b.style.top = ((1 - v.y) / 2 * (o.h || H)).toFixed(1) + 'px'; } });
    board.visible = xr; ren.render(sc, cam);
  });
  let ses = null;
  return {
    show: function (ks, done) { act = ks; spots.forEach(function (s) { s.b.classList.toggle('good', done.indexOf(s.s.k) >= 0); }); },
    look: function (k) { const s = spots.filter(function (x) { return x.s.k === k; })[0]; if (s) { ty = s.s.yaw; tp = s.s.pitch * .75; } },
    say: function (t) { board.material.map.dispose(); board.material.map = label(t, true); board.material.needsUpdate = true; },
    xrSupported: function () { return navigator.xr && navigator.xr.isSessionSupported ? navigator.xr.isSessionSupported('immersive-vr') : Promise.resolve(false); },
    inVR: function () { return !!ses; },
    enterVR: function () { return navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }).then(function (s) { ses = s; ren.xr.setReferenceSpaceType('local'); s.addEventListener('end', function () { ses = null; o.onXR && o.onXR(false); }); return ren.xr.setSession(s).then(function () { o.onXR && o.onXR(true); }); }); },
    exitVR: function () { if (ses) ses.end(); },
    dispose: function () { dead = true; try { if (ses) ses.end(); } catch (e) {} ren.setAnimationLoop(null); host.removeEventListener('keydown', key); tex.dispose(); geo.dispose(); ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss(); host.innerHTML = ''; }
  };
}
