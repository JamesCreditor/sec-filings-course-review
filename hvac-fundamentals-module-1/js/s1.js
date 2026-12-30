/* Start of the module and topic 1.1: the refrigeration cycle and heat transfer. */
(function () {
  'use strict';
  var U = UI, C = U.C, T = U.T, R = U.R, f = U.f, K = LK, A = 'assets/', RG = RIG.trainer, HOT = C.hot, WARM = C.warm, COLD = C.cold, COOL = C.cool;
  var FN = ['Off', 'Low', 'Medium', 'High'], FL = [0, 40, 65, 95];

  /* ---------- the trainer: everything that moves on top of the 3D picture ---------- */
  var gr = (RG.loE[0] - RG.lo[0]) * K.RW / 100;
  var TR = window.TRAINER = {
    needles: function (s) { var a = K.px(RG.lo), b = K.px(RG.hi); return U.needle(a[0], a[1], gr * .95, s.lo, 600) + U.needle(b[0], b[1], gr * .95, s.hi, 2000); },
    lcds: function (s) {
      var o = '', L = function (k, t, w) { var p = K.px(RG[k]); o += U.lcd(p[0], p[1], w || 51, 23, t, 14); };
      L('air', f(s.air)); L('pow', f(s.w)); ['t1', 't2', 't3', 't4'].forEach(function (k) { L(k.toUpperCase(), f(s[k], 1), 49); }); return o;
    },
    tags: function () {
      var o = '', G = function (k, dx, dy, t) { var p = K.px(RG[k]), w = U.tw(t, 12, 'i7') + 12; o += R(p[0] + dx - w / 2, p[1] + dy - 9, w, 18, '#fff', { r: 9, s: C.line, sw: 1 }) + T(p[0] + dx - w / 2, p[1] + dy - 9, w, t, { z: 12, f: 'i7', a: 'middle', lh: 18 }); };
      G('T1', 0, 24, 'T1 °C'); G('T2', 0, 24, 'T2 °C'); G('T3', 46, 0, 'T3 °C'); G('T4', -46, 0, 'T4 °C'); G('air', 0, -36, 'Air flow, L/s'); G('pow', 0, -36, 'Power, W'); return o;
    },
    knob: function (i) { var p = K.px(RG.knob), a = (-100 + i * 66) * Math.PI / 180; return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="#1f2937" stroke="#94a3b8" stroke-width="1.5"/>' + U.L('M' + p[0] + ' ' + p[1] + 'L' + (p[0] + Math.sin(a) * 11).toFixed(1) + ' ' + (p[1] - Math.cos(a) * 11).toFixed(1), '#fff', 3); },
    fans: function (v, c) { var a = K.px(RG.evap), b = K.px(RG.cond), L = []; if (v) L.push([a[0], a[1], 61, 'v' + v]); if (c) L.push([b[0], b[1], 61, 'v2']); return K.fans(L); },
    air: function (s) { var o = '', a = [96, 60], b = [96, 300], P = function (p, n, v) { o += R(p[0] - 58, p[1] - 13, 116, 26, '#0c1a26', { r: 6 }) + T(p[0] - 52, p[1] - 9, 56, n, { z: 12, f: 'i6', c: '#cbd5e1', lh: 18 }) + T(p[0] - 4, p[1] - 9, 56, v, { z: 14, f: 'i7', c: '#7ef0c1', a: 'end', lh: 18 }); }; P(a, 'Air in', f(s.ain, 1)); P(b, 'Air out', f(s.aout, 1)); return o; },
    off: function (ta) { ta = ta || 26; var p = MD.p134(ta) - 101; return { air: 0, ain: ta, aout: ta, lo: p, hi: p, t1: ta, t2: ta, t3: ta, t4: ta, w: 0 }; },
    mix: function (a, b, u) { var o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k] + (b[k] - a[k]) * (typeof u === 'function' ? u(k) : u); }); return o; }
  };
  var PIC = U.card(K.RX - 4, K.RY - 4, K.RW + 8, K.RH + 8);
  function rigPic(src) { return PIC + U.img(K.RX, K.RY, K.RW, K.RH, A + src, 14); }

  /* ---------- 0 Welcome ---------- */
  K.add({ id: 'welcome', g: 'Start', title: 'Welcome', render: function (ctx) {
    var m = U.mount(ctx);
    m.g('bg', U.img(0, 0, 1280, 584, A + 'glass.jpg', 0) + R(0, 0, 1280, 584, '#f6f8fb', { r: 0, op: .28 }) + R(56, 96, 540, 330, '#fff', { r: 24, op: .95 }));
    m.g('t', T(92, 126, 470, 'HVAC Fundamentals · Module 1', { z: 15, f: 'i7', c: C.acc }) + T(92, 156, 470, 'The refrigeration cycle, moist air and refrigerants', { z: 32, f: 'j8', lh: 40 }) + T(92, 290, 470, 'Three lab simulations. Your own readings. One lab report.', { z: 18, c: C.mute, lh: 26 }));
    m.c('go', U.B(92, 354, 180, 50, 'Start', { k: 'pri', z: 18, pos: 'side' }));
    ctx.hint('Select Start.');
    m.on('go', 'click', 'button', function () { APP.unlock(); m.c('go', ''); ctx.hint('Listen first.'); ctx.say('w').then(function () { ctx.done(); }); });
  } });

  /* ---------- 1 Path ---------- */
  K.add({ id: 'path', g: 'Start', title: 'How each topic works', render: function (ctx) {
    var m = U.mount(ctx), P = [['See it', '3D film', 'glass.jpg', '38% 0'], ['Explore it', 'AR or VR', 'room.jpg'], ['Practise it', 'Simulation lab', 'trainer.jpg'], ['Do it', 'Actual lab', 'split.jpg'], ['Show it', 'Check', '']];
    m.g('h', U.head('MODULE 1', 'Five steps in every topic'));
    function draw(k) {
      m.g('b', P.map(function (p, i) { var x = 28 + i * 247, on = i <= k; return '<g opacity="' + (on ? 1 : .25) + '">' + U.card(x, 84, 235, 244, { s: i === k ? C.acc : C.line }) + (p[2] ? U.img(x + 8, 92, 219, 140, A + p[2], 10) : R(x + 8, 92, 219, 140, C.soft, { r: 10 }) + U.tick(x + 117, 162, 40)) + U.dot(x + 32, 258, 15, i + 1) + T(x + 56, 245, 170, p[0], { z: 20, f: 'j8' }) + T(x + 56, 276, 170, p[1], { z: 16, c: C.mute }) + '</g>'; }).join(''));
    }
    m.g('tp', [['1.1', 'The refrigeration cycle and heat transfer'], ['1.2', 'HVAC principles: moist air and comfort'], ['1.3', 'Refrigerants and system operation']].map(function (t, i) { var x = 28 + i * 412; return U.card(x, 348, 400, 100) + T(x + 22, 358, 360, 'Topic ' + t[0] + ' · 3D · AR · VR', { z: 14, f: 'i7', c: C.acc }) + T(x + 22, 380, 356, t[1], { z: 18, f: 'j7', lh: 24, max: 2 }); }).join(''));
    draw(-1); ctx.hint('Watch and listen.'); var mk = {}, seen = {};
    [1, 2, 3, 4, 5].forEach(function (s, i) { mk['s' + s] = function () { if (ctx.is()) draw(i); }; });
    m.c('steps', P.map(function (p, i) { return U.B(28 + i * 247, 460, 235, 40, 'Open ' + p[0], { v: i, z: 14 }); }).join(''));
    m.on('steps', 'click', 'button', function (b) { var i = +b.dataset.v; seen[i] = 1; draw(i); if (Object.keys(seen).length === 5) ctx.done('All five steps opened. Select Next.'); else ctx.hint('Tap each of the five steps.'); });
    ctx.say('path', mk).then(function () { if (ctx.is()) { draw(4); ctx.hint('Tap each of the five steps.'); } });
  } });

  /* ---------- 2 Safety ---------- */
  K.add({ id: 'safety', g: 'Start', title: 'Safety first', render: function (ctx) {
    var m = U.mount(ctx), found = {}, on = -1, talk = false, D = [
      { n: 'Electricity', c: 'gfci', w: 60, h: 66, dy: 14, t: 'Lock out the supply before you open a cover. Test the safety switch (RCD) every time.', k: C.warn },
      { n: 'Hot pipe', p: [64, 58.5], w: 60, h: 84, t: 'The discharge pipe can pass 70 °C. Wear gloves and let it cool.', k: C.hot },
      { n: 'Moving fan', c: 'cond', w: 140, h: 140, t: 'Keep fingers, hair and loose clothes away.', k: C.acc },
      { n: 'High pressure', c: 'hi', w: 92, h: 92, t: 'Escaping refrigerant can freeze skin and eyes. Wear goggles and gloves.', k: C.bad }];
    m.g('rig', rigPic('trainer.jpg')); m.g('ov', TR.needles({ lo: 215, hi: 903 }) + TR.fans(2, 1));
    function pt(d) { return K.px(d.c ? RG[d.c] : d.p); }
    function paint() {
      m.g('mk', D.map(function (d, i) { if (!found[i]) return ''; var p = pt(d); return '<rect x="' + (p[0] - d.w / 2) + '" y="' + (p[1] - d.h / 2 + (d.dy || 0)) + '" width="' + d.w + '" height="' + d.h + '" rx="16" fill="none" stroke="' + d.k + '" stroke-width="4"/>' + U.dot(p[0] + d.w / 2 - 4, p[1] - d.h / 2 + (d.dy || 0) + 4, 13, i + 1, d.k); }).join(''));
      m.g('side', U.card(788, 2, 480, 518) + T(810, 18, 436, 'SAFETY START', { z: 13, f: 'i7', c: C.acc }) + T(810, 38, 436, 'Four dangers on this unit', { z: 23, f: 'j8' }) + D.map(function (d, i) { var y = 84 + i * 84; return R(804, y, 448, 76, i === on ? C.soft : '#fff', { r: 14, s: i === on ? C.acc : C.line }) + U.dot(830, y + 38, 14, i + 1, found[i] ? d.k : '#94a3b8') + (found[i] ? T(856, y + 7, 386, d.n, { z: 17, f: 'i7' }) + T(856, y + 30, 386, d.t, { z: 15, c: C.mute, lh: 20, max: 2 }) : T(856, y + 26, 386, 'Not found yet', { z: 16, c: C.dim })); }).join('') + (Object.keys(found).length === 4 ? K.note(804, 426, 448, 84, 'warn', 'At home', 'Look and measure only. Electrical, refrigerant and pressure work belongs in a supervised lab.') : ''));
      m.c('hot', D.map(function (d, i) { var p = pt(d); return U.H(p[0] - d.w / 2, p[1] - d.h / 2 + (d.dy || 0), d.w, d.h, d.n, { v: i, k: found[i] ? 'quiet' : 'pulse', cl: 'Tap here' }); }).join(''));
    }
    function hint() { var n = 4 - Object.keys(found).length; if (n) { var k = 0; while (found[k]) k++; ctx.hint('Tap the next danger: ' + D[k].n.toLowerCase() + '.'); } }
    paint(); m.on('hot', 'click', 'button', function (b) {
      var i = +b.dataset.v; found[i] = 1; on = i; paint(); ctx.hint('Listen first.'); var all = Object.keys(found).length === 4;
      ctx.say('safe_' + (i + 1)).then(function () { if (!ctx.is()) return; if (!all) return hint(); if (talk) return ctx.done(); talk = true; return ctx.say('safe_end').then(function () { if (ctx.is()) ctx.done(); }); });
    });
    ctx.hint('Listen first.'); ctx.say('safe').then(function () { if (ctx.is()) hint(); });
  } });

  var G = '1.1', GT = 'The cycle and heat transfer';
  /* ---------- 1.1 See it ---------- */
  K.film({ id: 't1_see', g: G, gt: GT, title: 'See it: the refrigeration cycle', k: 'SEE IT', head: 'One loop that moves heat', vo: 't1_see', scene: function (ctx, m) { m.g('rig', rigPic('glass.jpg')); K.flow(ctx, m, 'flow', function () { return 1; }); m.g('ov', TR.needles({ lo: 215, hi: 903 }) + TR.fans(2, 1)); },
    steps: [
      { s: 1, t: 'Compressor', d: 'Cool vapour in. Hot, high pressure gas out.', c: HOT, at: [50, 78, 124, 150] },
      { s: 2, t: 'Condenser', d: 'Hot gas gives heat to the air and turns to liquid.', c: WARM, at: [78.4, 41, 196, 200] },
      { s: 3, t: 'Expansion valve', d: 'The pressure drops, so the temperature drops.', c: COLD, at: [50, 15.6, 70, 60] },
      { s: 5, t: 'Evaporator', d: 'Cold refrigerant takes heat from the room and boils.', c: COOL, at: [21.6, 41, 196, 200] },
      { s: 6, t: 'Back to the start', d: 'The cool vapour returns to the compressor.', c: COOL, at: [40, 58, 112, 90] }] });

  /* ---------- 1.1 Explore: walk the loop in the 3D home ---------- */
  K.add({ id: 't1_walk', g: G, title: 'Explore it: walk the loop in a home', render: function (ctx) {
    var m = U.mount(ctx, 'walk3'), api = null, nx = 0, ST = [['Compressor', HOT, 'Cool vapour in, hot gas out', 'about 2,520 kPa (365 psi)', 'about 71 °C (160 °F)'], ['Condenser coil', WARM, 'Gas turns into warm liquid', 'about 2,520 kPa (365 psi)', 'about 43 °C (110 °F)'], ['Expansion valve', COLD, 'Pressure and temperature drop', 'about 815 kPa (118 psi)', 'about 4 °C (40 °F)'], ['Evaporator coil', COOL, 'Room heat boils the refrigerant', 'about 815 kPa (118 psi)', 'about 4 °C (40 °F)']], cur = -1;
    m.m('<div class="scene3" tabindex="0" aria-label="3D home with an air conditioner. The indoor unit is on the wall, the outdoor unit is outside, and pipes join them." style="' + U.box(16, 6, 906, 510) + '"></div>'); var host = m.q('.scene3');
    function side() {
      var s = U.card(938, 6, 326, 510) + T(960, 22, 282, 'EXPLORE IT', { z: 13, f: 'i7', c: C.acc }) + T(960, 42, 282, 'Follow the loop in a real home', { z: 21, f: 'j8', lh: 27 });
      if (cur >= 0) { var t = ST[cur]; s += R(954, 324, 294, 180, C.panel, { r: 14 }) + R(970, 340, 12, 12, t[1], { r: 6 }) + T(990, 335, 250, t[0], { z: 17, f: 'i7' }) + T(970, 362, 268, t[2], { z: 15, c: C.mute, max: 1 }) + T(970, 392, 268, 'Gauge pressure', { z: 13, f: 'i6', c: C.dim }) + T(970, 410, 268, t[3], { z: 16, f: 'i7', max: 1 }) + T(970, 442, 268, 'Temperature', { z: 13, f: 'i6', c: C.dim }) + T(970, 460, 268, t[4], { z: 16, f: 'i7', max: 1 }); }
      else s += T(970, 340, 262, 'Typical values for R-410A on a hot day, 35 °C outside.', { z: 16, c: C.mute, lh: 23 });
      m.g('side', s);
      m.c('st', ST.map(function (t, i) { return U.B(954, 108 + i * 52, 294, 46, t[0], { k: 'step' + (i < nx ? ' seen' : '') + (i === cur ? ' on' : ''), v: i, z: 16, off: i > nx, cue: 'stop ' + (i + 1), pos: 'left' }); }).join(''));
    }
    function pick(k) {
      if (k > nx || APP.voLocked()) return; cur = k; if (api) { api.select(k); } var first = k === nx; if (first) { nx++; if (api) { api.upTo(Math.min(nx, 3)); } } if (api && api.setNext) api.setNext(nx < 4 ? nx : -1); side(); if (!api) flat();
      ctx.hint('Listen first.'); ctx.say('w3d_' + (k + 1)).then(function () { if (!ctx.is()) return; if (nx < 4) ctx.hint('Tap stop ' + (nx + 1) + ', the ' + ST[nx][0].toLowerCase() + '.'); else { tools(); ctx.done(); } });
    }
    function flat() { var g = R(16, 6, 906, 510, C.soft, { r: 14 }) + U.img(91, 6, 756, 510, A + 'trainer.jpg', 0); if (cur >= 0) { var a = [[50, 80], [78.4, 41], [50, 16], [21.6, 41]][cur], x = 91 + 7.56 * a[0], y = 6 + 5.1 * a[1]; g += '<circle cx="' + x + '" cy="' + y + '" r="60" fill="none" stroke="#fff" stroke-width="9"/><circle class="ringp" cx="' + x + '" cy="' + y + '" r="60" fill="none" stroke="' + ST[cur][1] + '" stroke-width="5"/>'; } g += R(159, 478, 620, 32, '#fff', { r: 16 }) + T(169, 484, 600, 'This device cannot show 3D. The lab trainer has the same four parts.', { z: 15, f: 'i6', c: C.mute, a: 'middle', max: 1 }); m.g('flat', g); }
    function tools() { if (!api) return; m.c('tl', U.B(30, 458, 120, 44, 'X-ray', { k: 'white', id: 'tx', z: 15 }) + U.B(158, 458, 130, 44, 'Reset view', { k: 'white', id: 'th', z: 15 }) + '<span id="vrs"></span>'); api.xrSupported().then(function (ok) { if (ok && ctx.is()) { m.q('#vrs').innerHTML = U.B(296, 458, 120, 44, 'Enter VR', { k: 'pri', id: 'tv', z: 15 }); } }).catch(function () {}); }
    m.c('st', ''); m.c('tl', ''); side(); m.on('st', 'click', 'button', function (b) { pick(+b.dataset.v); });
    var xr = false; m.on('tl', 'click', 'button', function (b) { if (b.id === 'tx') { xr = !xr; api.setXray(xr); b.classList.toggle('on', xr); } if (b.id === 'th') api.home(); if (b.id === 'tv') { if (api.inVR()) api.exitVR(); else api.enterVR().catch(function () { ctx.toast('VR could not start on this device. The 3D view works here.'); }); } });
    function go() { if (ctx.is()) ctx.hint('Tap stop 1, the compressor.'); }
    function fall() { if (!ctx.is()) return; api = null; host.hidden = true; flat(); ctx.say('w3d').then(go); }
    var ok = false; try { var cv = document.createElement('canvas'); ok = !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch (e) {}
    ctx.hint('Listen first.');
    if (!ok) return fall();
    import(new URL('js/split3d.js', document.baseURI).href).then(function (mod) {
      if (!ctx.is()) return; if (!mod.webglOK()) return fall();
      api = mod.mount(host, { mode: 'walk', glb: A + 'outdoor-unit.glb', keyTarget: host, onPick: pick, onLook: function () {}, stops: false, onXR: function (on) { var b = m.q('#tv'); if (b) b.textContent = on ? 'Exit VR' : 'Enter VR'; } });
      ctx.onLeave(function () { api && api.dispose(); }); api.upTo(-1); ctx.say('w3d').then(function () { if (!ctx.is()) return; api.upTo(0); if (api.setNext) api.setNext(0); go(); });
    }).catch(fall);
  } });

  /* ---------- AR screen shared by 1.1 and 1.3: find the part ---------- */
  K.ar = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), k = 0, flat = false, gl = false; try { var cv = document.createElement('canvas'); gl = !!(cv.getContext('webgl2') || cv.getContext('webgl')); } catch (e) {}
      m.g('bg', U.card(12, 2, 876, 518)); m.m('<div class="mvb" style="' + U.box(16, 6, 868, 510) + '"></div>'); var box = m.q('.mvb');
      function side(msg) {
        var s = U.card(900, 2, 368, 518) + T(922, 18, 324, 'EXPLORE IT IN AR', { z: 13, f: 'i7', c: C.acc }) + T(922, 38, 324, o.head, { z: 21, f: 'j8', lh: 27 });
        if (k < o.qs.length) s += R(914, 104, 340, 176, C.soft, { r: 14, s: C.acc }) + T(934, 118, 300, 'Question ' + (k + 1) + ' of ' + o.qs.length, { z: 14, f: 'i7', c: C.acc }) + T(934, 142, 300, o.qs[k].q, { z: 19, f: 'j7', lh: 27, max: 5 });
        else s += U.tick(1084, 160, 34) + T(922, 210, 324, 'You found every part', { z: 20, f: 'j7', a: 'middle' });
        if (msg) s += K.note(914, 292, 340, 128, msg[0], msg[1], msg[2]);
        s += T(922, 436, 324, flat && !gl ? 'This device shows a picture. A phone or a newer computer shows the model in 3D.' : 'On a phone, select View on my table. On a computer, drag to turn the model.', { z: 15, c: C.mute, lh: 21 }); m.g('side', s);
      }
      function tap(i) { if (APP.voLocked() || k >= o.qs.length) return; var q = o.qs[k]; if (q.a === i) { k++; side(['ok', 'Yes, the ' + o.parts[i].n.toLowerCase(), q.y]); if (k < o.qs.length) ctx.hint('Answer question ' + (k + 1) + '. Tap a part.'); else ctx.done(); } else side(['bad', 'That is the ' + o.parts[i].n.toLowerCase(), o.parts[i].d]); paint(); }
      function hot(i, st) { return '<button type="button" class="ptb" data-v="' + i + '" ' + st + ' aria-label="Part ' + String.fromCharCode(65 + i) + '">' + String.fromCharCode(65 + i) + '</button>'; }
      var CUE = '<span class="cue-anchor" style="top:44px" data-cue="tap a part" data-cue-label="Tap a part" data-cue-pos="in"></span>';
      function paint() {}
      function still() { flat = true; box.innerHTML = '<img alt="' + U.esc(o.alt) + '" src="' + A + o.img + '" style="width:868px;height:510px;object-fit:cover;border-radius:14px">' + o.parts.map(function (p, i) { return hot(i, 'style="position:absolute;left:' + p.xy[0] + '%;top:' + p.xy[1] + '%"'); }).join('') + CUE; }
      box.addEventListener('click', function (e) { var b = e.target.closest('.ptb'); if (b) { e.stopPropagation(); tap(+b.dataset.v); } });
      still(); side(); ctx.hint('Listen first.');
      if (gl) import(new URL('vendor/model-viewer.min.js', document.baseURI).href).then(function () { return customElements.whenDefined('model-viewer'); }).then(function () {
        if (!ctx.is()) return; var mv = document.createElement('div');
        mv.innerHTML = '<model-viewer src="' + A + o.glb + '" poster="' + A + o.img + '" alt="' + U.esc(o.alt) + '" camera-controls touch-action="none" ar ar-modes="webxr scene-viewer quick-look" ar-scale="auto" shadow-intensity="0.8" exposure="1" environment-image="neutral" camera-orbit="' + o.orbit + '" min-camera-orbit="-80deg 40deg auto" max-camera-orbit="80deg 100deg auto" style="width:868px;height:510px;border-radius:14px;background:#e8eef6">' + o.parts.map(function (p, i) { return hot(i, 'slot="hotspot-' + (i + 1) + '" data-position="' + p.p.join(' ') + '" data-normal="0 0 1"'); }).join('') + '<button slot="ar-button" class="ab pri arb">View on my table</button></model-viewer>';
        var v = mv.firstChild; v.addEventListener('load', function () { if (!ctx.is()) return; }); v.addEventListener('error', function () { if (ctx.is()) still(); }); box.innerHTML = CUE; box.appendChild(v); flat = false;
        setTimeout(function () { if (v.canActivateAR === false) { var b = v.querySelector('.arb'); if (b) b.hidden = true; } }, 1500);
      }).catch(function () {});
      ctx.say(o.vo).then(function () { if (ctx.is()) ctx.hint('Answer question 1. Tap a part.'); });
    } });
  };
  K.ar({ id: 't1_ar', g: G, title: 'Explore it: the trainer in AR', vo: 'ar1', head: 'Your lab trainer in 3D', glb: 'trainer.glb', img: 'trainer.jpg', orbit: '0deg 84deg 1.6m', alt: '3D model of a refrigeration trainer with a compressor, two coils with fans, an expansion valve and two gauges.',
    parts: [{ n: 'Compressor', d: 'It pumps the vapour and raises its pressure.', xy: [50, 82], p: [0, -0.16, 0.12] }, { n: 'Condenser', d: 'It gives heat to the air.', xy: [78.4, 41], p: [0.272, 0.08, 0.108] }, { n: 'Expansion valve', d: 'It drops the pressure.', xy: [50, 15], p: [0, 0.256, 0.064] }, { n: 'Evaporator', d: 'It takes heat from the air.', xy: [21.6, 41], p: [-0.272, 0.08, 0.108] }, { n: 'Low gauge', d: 'It shows the pressure on the evaporator side.', xy: [43, 43], p: [-0.068, 0.088, 0.04] }],
    qs: [{ q: 'Which part takes heat out of the room air?', a: 3, y: 'The refrigerant boils inside it and takes in heat.' }, { q: 'Which part would you touch last, because it is hot and electric?', a: 0, y: 'Its discharge side is hot, and its cover hides live wires.' }, { q: 'Where does the pressure drop suddenly?', a: 2, y: 'Warm liquid goes in. A cold mix comes out.' }, { q: 'Which part gives the heat away?', a: 1, y: 'Hot gas turns to liquid here, and the air carries the heat off.' }] });

  /* ---------- LAB 1 ---------- */
  var KL = 'LAB 1 · REFRIGERATION TRAINER';
  K.tabs({ id: 'l1_method', g: G, title: 'Lab 1: read the method', k: KL, head: 'How does air flow change the cooling?', vo: 'l1_method', pic: A + 'trainer.jpg', cap: 'Small refrigeration trainer, R-134a', go: 'Select Next to set up the trainer.', start: 'Open each tab above. Read before you start.', tabs: [
    { t: 'Aim', h: 'What you will find out', p: ['You will run a small refrigeration trainer at three evaporator fan speeds.', 'You will measure how much heat it moves, how much power it uses, and its coefficient of performance (COP).'], li: ['Independent variable: air flow over the evaporator', 'Measured: pressures, temperatures, air flow and power', 'Kept the same: room air and condenser fan'] },
    { t: 'Equipment', h: 'What you will use', li: ['Refrigeration trainer with R-134a', 'Low side gauge, 0 to 600 kPa. High side gauge, 0 to 2,000 kPa', 'Four pipe thermometers, T1 to T4', 'Two air thermometers, before and after the evaporator', 'Air flow meter in L/s, and a power meter in W'] },
    { t: 'Steps', h: 'What you will do', li: ['Do the safety and start checks.', 'Start on Low fan speed. Wait until every trend line is flat.', 'Read every instrument and write it in your table.', 'Change to Medium, wait again, and read. Then do High.', 'Calculate cooling and COP, and draw the cycle.'], gap: 8 },
    { t: 'Safety', h: 'In a real lab', li: ['Wear goggles and gloves. Tie back hair and loose clothes.', 'Test the RCD safety switch before you use the unit.', 'Do not touch the discharge pipe or the fans.', 'Never open a valve or a pipe joint on the trainer.'], c: C.bad, warn: ['Stop and call the supervisor', 'if a pipe leaks, a fan stops, or a gauge goes near its limit.'] }] });

  var PPE = [94, 79]; // goggles and gloves lie on the bench
  function ppe(on) { var p = K.px(PPE), x = p[0], y = p[1]; return '<g opacity="' + (on ? 1 : .95) + '">' + R(x - 40, y - 34, 80, 62, '#fff', { r: 12, s: on ? C.ok : C.line }) + '<g transform="translate(' + (x - 28) + ' ' + (y - 22) + ')"><rect x="0" y="0" width="25" height="17" rx="8" fill="#bfe3ff" stroke="#1e3a5f" stroke-width="3"/><rect x="31" y="0" width="25" height="17" rx="8" fill="#bfe3ff" stroke="#1e3a5f" stroke-width="3"/><path d="M25 7h6" stroke="#1e3a5f" stroke-width="3"/><path d="M14 44v-10c0-3 5-3 5 0v-6c0-3 5-3 5 0v-2c0-3 5-3 5 0v2c0-3 5-3 5 0v9l4-4c3-2 5 1 3 3l-7 10z" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/></g></g>'; }
  K.setup({ id: 'l1_setup', g: G, lab: 'l1', title: 'Lab 1: set up the trainer', k: KL, unit: 'trainer', vo: 'l1_setup', pic: A + 'trainer.jpg', co: RG, tip: 'Tap each item on the picture. You can press Start at any time, but a missed check has a result.',
    checks: [{ id: 'ppe', n: 'Goggles and gloves', t: 'Put on goggles and gloves', d: 'Your eyes and hands are protected.', at: [PPE, 84, 66, 0, -3] }, { id: 'rcd', n: 'RCD test', t: 'Test the RCD safety switch', d: 'The switch trips in the test, so it protects you. It is reset now.', at: ['gfci', 44, 26] }, { id: 'cf', n: 'Condenser fan', t: 'Switch on the condenser fan', d: 'Air now moves over the hot coil.', at: ['cfan', 40, 40] }, { id: 'ef', n: 'Evaporator fan', t: 'Set the evaporator fan to Low', d: 'The knob is on Low. Air flow is about 40 L/s.', at: ['knob', 44, 44] }],
    faults: [{ id: 'ppe', t: 'The supervisor stops you', d: 'No goggles or gloves, no start. Escaping refrigerant can freeze your eyes in a moment.' }, { id: 'rcd', t: 'The supervisor stops you', d: 'You did not test the RCD. If a wire inside is damaged, only this switch protects you.' }, { id: 'cf', t: 'High pressure trip', d: 'With no condenser fan, the heat cannot leave. The high gauge went past 2,000 kPa and the trainer cut out.' }, { id: 'ef', t: 'The coil froze', d: 'With no air over the evaporator, it went far below 0 °C, ice formed, and the low pressure switch cut out.' }],
    win: 'The gauges move apart: low side down, high side up. The trainer now needs time to become steady.',
    over: function (d, r) {
      var off = TR.off(26), s = off;
      if (r) {
        var on = r.bad === 'ppe' || r.bad === 'rcd' ? off : r.bad === 'cf' ? { air: 40, ain: 26, aout: 20, lo: 330, hi: 2060, t1: 19, t2: 118, t3: 68, t4: 11, w: 360 } : r.bad === 'ef' ? { air: 0, ain: 26, aout: 26, lo: 0, hi: 680, t1: -18, t2: 92, t3: 25, t4: -26, w: 99 } : MD.lab1.out(MD.lab1.steady({ v: 40, ta: 26, cond: 1 }), { v: 40, ta: 26 });
        var u = r.t; s = TR.mix(off, on, 1 - Math.pow(1 - u, 2)); s.air = on.air;
      } else if (d.ef) s = Object.assign({}, off, { air: 40 });
      return TR.needles(s) + TR.lcds(s) + TR.tags() + TR.knob(d.ef ? 1 : 0) + TR.fans(d.ef ? 1 : 0, d.cf) + ppe(d.ppe) + (d.rcd ? U.tick(K.px(RG.gfci)[0] + 34, K.px(RG.gfci)[1], 10) : '') + (r && r.bad === 'ef' && r.t > .5 ? '<circle cx="' + K.px(RG.evap)[0] + '" cy="' + K.px(RG.evap)[1] + '" r="66" fill="#fff" opacity="' + ((r.t - .5) * 1.4).toFixed(2) + '"/>' : '');
    } });

  /* the readings */
  var IN = [
    { k: 'air', n: 'Air flow', h: 'Flow\nL/s', u: 'L/s', c: 'air', lcd: 0, w: [64, 34], cp: 'below' }, { k: 'ain', n: 'Air in', h: 'In\n°C', u: '°C', xy: [96, 60], lcd: 1, w: [124, 32] }, { k: 'aout', n: 'Air out', h: 'Out\n°C', u: '°C', xy: [96, 300], lcd: 1, w: [124, 32] },
    { k: 'lo', n: 'Low gauge', h: 'Low\nkPa', u: 'kPa gauge', c: 'lo', dial: [600, 100, 10, '#2563eb', 'LOW'], tol: 8, w: [88, 88] }, { k: 'hi', n: 'High gauge', h: 'High\nkPa', u: 'kPa gauge', c: 'hi', dial: [2000, 400, 50, '#dc2626', 'HIGH'], tol: 32, w: [88, 88] },
    { k: 't1', n: 'T1, into the compressor', h: 'T1\n°C', u: '°C', c: 'T1', lcd: 1, w: [58, 32] }, { k: 't2', n: 'T2, out of the compressor', h: 'T2\n°C', u: '°C', c: 'T2', lcd: 1, w: [58, 32] }, { k: 't3', n: 'T3, after the condenser', h: 'T3\n°C', u: '°C', c: 'T3', lcd: 1, w: [58, 32] },
    { k: 'w', n: 'Power', h: 'Power\nW', u: 'W', c: 'pow', lcd: 0, w: [64, 34] }];
  var FIVE = { air: 1, aout: 1, lo: 1, hi: 1, w: 1 };
  K.add({ id: 'l1_run', g: G, title: 'Lab 1: take your readings', render: function (ctx) {
    var m = U.mount(ctx), rec = K.lab('l1'), rows = (rec.r || [null, null, null]).slice(), sp = 0, sel = null, cur = {}, first = null, H = { lo: [], hi: [], aout: [] }, msg = null, busy = true, ta = rec.ta = rec.ta || +(26 + (Math.random() - .5) * 1.6).toFixed(1), full = rows.every(Boolean), n = 0, seen = [];
    function tgt() { var v = FL[sp + 1] + (sp - 1) * .4, o = { v: v, ta: ta }; var q = MD.lab1.out(MD.lab1.steady({ v: v, ta: ta, cond: 1 }), o); return q; }
    var goal = tgt(), s = TR.mix(TR.off(ta), goal, .35); s.air = goal.air;
    var TAU = { lo: 40, t4: 40, t1: 45, aout: 40, hi: 90, t2: 90, t3: 90, w: 60, air: 4, ain: 5 };
    m.g('rig', rigPic('trainer.jpg')); m.g('fx', TR.tags()); m.g('zb', '');
    function need() { return IN.filter(function (i) { return (sp0() || FIVE[i.k]) && cur[i.k] === undefined; }); }
    function sp0() { return !rows.some(Boolean); }
    function live() { m.g('live', TR.needles(s) + TR.lcds(s) + TR.air(s)); zoomLive(); }
    function pos(i) { return i.xy || K.px(RG[i.c]); }
    function hots() {
      m.g('knob', TR.knob(sp + 1) + TR.fans(sp + 1, 1)); var nd = rows[sp] ? [] : need();
      m.c('hot', IN.map(function (i, j) { var p = pos(i); return U.H(p[0] - i.w[0] / 2, p[1] - i.w[1] / 2, i.w[0], i.w[1], i.n, { v: j, k: (cur[i.k] !== undefined ? 'ok' : nd.indexOf(i) >= 0 ? 'pulse' : 'quiet') + (sel === i ? ' sel' : ''), aria: 'Read ' + i.n, pos: i.cp }); }).join('') + (function () { var p = K.px(RG.knob); return U.H(p[0] - 22, p[1] - 22, 44, 44, 'fan knob', { v: 'knob', k: rows[sp] && !rows.every(Boolean) ? 'pulse' : 'quiet', aria: 'Evaporator fan knob, now ' + FN[sp + 1], cl: 'Turn the knob' }); })());
    }
    function table() {
      var hd = ['Fan'].concat(IN.map(function (i) { return i.h; })), cw = [58].concat(IN.map(function () { return 46; }));
      m.g('tab', U.card(788, 208, 480, 152) + K.table(796, 214, cw, 30, hd, [0, 1, 2].map(function (r) { var q = rows[r]; return [FN[r + 1]].concat(IN.map(function (i, j) { var v = q ? q[j] : r === sp ? cur[i.k] : null; return v === null || v === undefined ? '' : f(v, i.lcd === 1 ? 1 : 0); })); }), { hh: 8, hz: 12, z: 13, hi: sp }));
    }
    function trend() { m.g('tr', U.card(788, 366, 480, 74) + [['Low gauge', 'lo', 100, 620, C.lo], ['High gauge', 'hi', 500, 1100, C.hi], ['Air out', 'aout', 12, 28, COLD]].map(function (a, i) { var x = 798 + i * 156; return T(x, 370, 148, a[0], { z: 12, f: 'i6', c: C.mute }) + K.trend(x, 388, 148, 46, H[a[1]], a[2], a[3], a[4], 120); }).join('')); }
    function note() { var q = msg || (sel ? ['tip', 'Read and type', sel.dial ? 'Each small mark is ' + sel.dial[2] + ' kPa. Read between the marks.' : 'Type the number you see.'] : rows.every(Boolean) ? ['ok', 'Readings complete', 'The next screen uses these numbers.'] : ['tip', 'Fan speed: ' + FN[sp + 1], 'Wait until all three trend lines are flat.']); m.g('msg', K.note(788, 446, 476, 70, q[0], q[1], q[2])); }
    function zoomLive() {
      if (!sel) { m.g('zoom', ''); return; }
      if (sel.dial) m.g('zoom', U.needle(890, 104, 84, s[sel.k], sel.dial[0])); else m.g('zoom', U.lcd(890, 104, 164, 76, f(s[sel.k], sel.lcd), 40));
    }
    function zoom() {
      m.g('zb', U.card(788, 2, 480, 200) + (!sel ? T(812, 84, 432, rows.every(Boolean) ? 'All three rows are complete.' : rows[sp] ? 'Turn the fan knob on the picture.' : 'Tap an instrument on the picture to look at it closely.', { z: 18, f: 'j7', a: 'middle', c: C.mute, lh: 26 }) : (sel.dial ? U.dial(890, 104, 84, null, sel.dial[0], sel.dial[1], sel.dial[2], sel.dial[3], sel.dial[4]) : R(800, 56, 180, 96, '#5c6b7c', { r: 12 })) + T(996, 24, 256, sel.n, { z: 19, f: 'j7', lh: 25, max: 2 }) + T(1124, 110, 120, sel.u, { z: 16, c: C.mute })));
      m.c('zi', sel ? U.I(996, 98, 118, 44, { id: 'ri', aria: sel.n }) + U.B(996, 148, 118, 42, 'Record', { k: 'pri', id: 'rb', z: 16, cue: 'record' }) : ''); zoomLive(); var i = m.q('#ri'); if (i && !APP.voLocked()) i.focus();
    }
    function hint() {
      if (rows.every(Boolean)) return ctx.done('Select Next to calculate.');
      if (rows[sp]) return ctx.hint('Turn the fan knob to ' + FN[(sp + 1) % 3 + 1] + '.');
      if (sel) return ctx.hint('Type the reading, then select Record.');
      var nd = need(); ctx.hint('When the lines are flat, read the ' + nd[0].n.split(',')[0].replace(/^[A-Z](?=[a-z])/, function (c) { return c.toLowerCase(); }) + '.');
    }
    function all() { hots(); table(); zoom(); note(); hint(); }
    function record() {
      var i = m.q('#ri'); if (!i || !sel) return; var v = U.num(i.value); if (v === null) { i.focus(); return; }
      var L = seen.map(function (q) { return q[sel.k]; }), a = Math.min.apply(null, L), b = Math.max.apply(null, L), tl = sel.tol || (sel.lcd ? .25 : 1.6);
      if (v < a - tl || v > b + tl) { i.classList.add('no'); i.select(); msg = ['bad', 'Read it again', sel.dial ? 'Look at the needle. Each small mark is ' + sel.dial[2] + ' kPa.' : 'That is not what the display shows.']; return note(); }
      if (!first) first = { lo: s.lo, aout: s.aout }; cur[sel.k] = v; sel = null; msg = null;
      if (!need().length) finish(); all();
    }
    function finish() {
      if (Math.abs(first.lo - s.lo) > 7 || Math.abs(first.aout - s.aout) > .45) { msg = ['bad', 'Your readings drifted', 'The low side moved ' + f(Math.abs(first.lo - s.lo)) + ' kPa while you read. Let it settle, then read again.']; cur = {}; first = null; rec.x = (rec.x || 0) + 1; return; }
      rows[sp] = IN.map(function (i) { return cur[i.k] !== undefined ? cur[i.k] : +s[i.k].toFixed(1); }); cur = {}; first = null; rec.r = rows; ctx.save();
      msg = ['ok', FN[sp + 1] + ' speed is complete', rows.every(Boolean) ? 'You have three full sets of readings.' : 'From now on, a data logger writes the other columns for you.'];
    }
    m.c('hot', ''); m.c('zi', '');
    m.on('hot', 'click', 'button', function (b) {
      if (b.dataset.v === 'knob') { if (rows.every(Boolean)) return; sp = (sp + 1) % 3; if (Object.keys(cur).length) msg = ['warn', 'Table row cleared', 'You changed the speed before the row was complete.']; else msg = null; cur = {}; first = null; sel = null; goal = tgt(); return all(); }
      if (rows[sp]) { ctx.toast('This row is complete. Turn the fan knob to the next speed.'); return; }
      sel = IN[+b.dataset.v]; msg = null; all();
    });
    m.on('zi', 'click', '#rb', record); m.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ri') record(); }); m.el.addEventListener('input', function (e) { e.target.classList.remove('no'); });
    var tm = setInterval(function () { // 0.1 s here is 2 s in the lab
      n++; Object.keys(s).forEach(function (k) { s[k] += (goal[k] - s[k]) * (1 - Math.exp(-2 / TAU[k])); });
      var z = Object.assign({}, s); seen.push(z); if (seen.length > 30) seen.shift(); H.lo.push(s.lo + Math.sin(n * .7) * 1.2); H.hi.push(s.hi + Math.sin(n * .9) * 2); H.aout.push(s.aout); if (H.lo.length > 130) { H.lo.shift(); H.hi.shift(); H.aout.shift(); }
      if (n % 2 === 0) live(); if (n % 4 === 0) trend();
    }, 100); ctx.onLeave(function () { clearInterval(tm); });
    if (full) { sp = 2; goal = tgt(); s = goal; } seen.push(Object.assign({}, s)); live(); trend(); hots(); table(); zoom(); note(); ctx.hint('Listen first.'); ctx.say('l1_run').then(function () { if (ctx.is()) { busy = false; all(); } });
  } });

  /* readings, or a sample set if someone opens a later screen first */
  function L1() { var rec = K.lab('l1'); if (!(rec.r && rec.r.every(Boolean))) return [1, 2, 3].map(function (i) { var q = MD.lab1.out(MD.lab1.steady({ v: FL[i], ta: 26, cond: 1 }), { v: FL[i], ta: 26 }); return IN.map(function (x) { return +q[x.k].toFixed(x.lcd === 1 ? 1 : 0); }); }); return rec.r; }
  var Q1 = function (r) { return 1.2 * r[0] * (r[1] - r[2]); };
  window.L1 = { rows: L1, q: Q1, names: IN };
  K.calc({ id: 'l1_calc', g: G, title: 'Lab 1: calculate cooling and COP', k: KL, head: 'From your readings to cooling and COP', vo: 'l1_calc', data: L1,
    fields: function (D) { var F = []; D.forEach(function (r, i) { var q = Q1(r), nm = FN[i + 1]; F.push({ n: nm + ' speed: cooling, Q', hn: 'the cooling at ' + nm + ' speed', u: 'W', d: 0, a: q, tol: Math.max(4, q * .03), fm: 'Q = 1.2 × air flow (L/s) × (air in − air out). The answer is in watts.', sub: 'Q = 1.2 × ' + f(r[0]) + ' × (' + f(r[1], 1) + ' − ' + f(r[2], 1) + '). Now work it out.' }); F.push({ n: nm + ' speed: COP', hn: 'the COP at ' + nm + ' speed', u: 'no unit', d: 2, a: q / r[8], tol: Math.max(.05, q / r[8] * .03), fm: 'COP = cooling Q (W) / power (W). Give two decimals.', sub: 'COP = ' + f(q) + ' / ' + f(r[8]) + '. Now work it out.' }); }); return F; },
    left: function (D, x, y, w, q) {
      var s = T(x + 20, y + 14, w - 40, 'Your readings', { z: 16, f: 'i7' }) + K.table(x + 20, y + 40, [110, 100, 100, 100, 110], 34, ['Fan speed', 'Air flow, L/s', 'Air in, °C', 'Air out, °C', 'Power, W'], D.map(function (r, i) { return [FN[i + 1], f(r[0]), f(r[1], 1), f(r[2], 1), f(r[8])]; }), { hz: 13, z: 17 });
      if (q) return s + R(x + 20, y + 196, w - 40, 222, C.panel, { r: 14 }) + T(x + 40, y + 212, w - 80, 'Where 1.2 comes from', { z: 16, f: 'i7' }) + T(x + 40, y + 240, w - 80, 'One litre of air weighs about 1.2 grams. One gram of air needs about 1 joule to change by 1 °C.', { z: 16, lh: 24, c: C.mute }) + T(x + 40, y + 298, w - 80, 'So 1.2 × litres each second × °C gives joules each second. That is watts.', { z: 16, lh: 24, c: C.mute }) + T(x + 40, y + 360, w - 80, 'COP tells you how many watts of cooling you get for each watt of electricity.', { z: 16, lh: 24, c: C.mute });
      var mx = 800; return s + T(x + 20, y + 196, w - 40, 'Cooling (blue) and power (grey), W', { z: 15, f: 'i7' }) + D.map(function (r, i) { var c = Q1(r), yy = y + 226 + i * 62; return T(x + 20, yy + 10, 80, FN[i + 1], { z: 15, f: 'i6' }) + R(x + 100, yy, c / mx * 380, 24, C.acc, { r: 5 }) + T(x + 106 + c / mx * 380, yy + 2, 60, f(c), { z: 15, f: 'i7' }) + R(x + 100, yy + 27, r[8] / mx * 380, 18, '#94a3b8', { r: 5 }) + T(x + 106 + r[8] / mx * 380, yy + 26, 200, f(r[8]) + ' W, COP ' + f(c / r[8], 2), { z: 15, f: 'i6', c: C.mute }); }).join('');
    }, endT: 'Your results', end: function (D) { return 'More air gave ' + f((Q1(D[2]) / Q1(D[0]) - 1) * 100) + '% more cooling, but only ' + f((D[2][8] / D[0][8] - 1) * 100) + '% more power. So the COP went up.'; } });

  /* pressure enthalpy chart */
  function PH() {
    var x = 78, y = 38, w = 770, h = 422, h0 = 180, h1 = 480, p0 = 100, p1 = 3000, X = function (q) { return x + (q - h0) / (h1 - h0) * w; }, Y = function (p) { return y + h - Math.log(p / p0) / Math.log(p1 / p0) * h; }, s = R(x, y, w, h, '#fbfdff', { r: 0, s: C.line });
    [100, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000, 3000].forEach(function (p) { s += U.L('M' + x + ' ' + Y(p).toFixed(1) + 'h' + w, '#e2e8f0', 1); s += T(x - 52, Y(p) - 9, 46, p, { z: 13, a: 'end', c: C.mute, lh: 18 }); });
    for (var q = 180; q <= h1; q += 20) { s += U.L('M' + X(q) + ' ' + y + 'v' + h, q % 40 ? '#eef2f7' : '#e2e8f0', 1); if (q % 40 === 20) s += T(X(q) - 24, y + h + 4, 48, q, { z: 13, a: 'middle', c: C.mute, lh: 18 }); }
    var dm = HD.dome.filter(function (d) { return d[2] >= p0 && d[2] <= p1; }), pa = 'M' + dm.map(function (d) { return X(d[0]).toFixed(1) + ' ' + Y(d[2]).toFixed(1); }).join('L'), pb = dm.slice().reverse().map(function (d) { return 'L' + X(d[1]).toFixed(1) + ' ' + Y(d[2]).toFixed(1); }).join('');
    s += '<clipPath id="phc"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#phc)"><path d="' + pa + pb + 'Z" fill="#e8f1ff" opacity=".8"/>' + U.L(pa, '#2563eb', 2.5) + U.L('M' + dm.map(function (d) { return X(d[1]).toFixed(1) + ' ' + Y(d[2]).toFixed(1); }).join('L'), '#dc2626', 2.5);
    Object.keys(HD.iso).forEach(function (t) { var L = HD.iso[t]; s += U.L('M' + L.map(function (a) { return X(a[0]).toFixed(1) + ' ' + Y(a[1]).toFixed(1); }).join('L'), '#f59e0b', 1.4, 'stroke-dasharray="5 4"'); }); s += '</g>';
    Object.keys(HD.iso).forEach(function (t) { var L = HD.iso[t], e = L.filter(function (a) { return a[1] >= (t < 0 ? 106 : 135); }).pop(); if (e && +t >= 0 && X(e[0]) < x + w - 50) s += T(X(e[0]) - 4, Y(e[1]) - 24, 60, t + ' °C', { z: 13, f: 'i6', c: C.warn }); });
    [0, 20, 40, 60].forEach(function (t) { var hh = MD.hl134(t), p = MD.p134(t); s += U.dot(X(hh), Y(p), 3.5, undefined, '#2563eb') + (t === 40 ? T(X(hh) + 8, Y(p) + 4, 54, t + ' °C', { z: 13, f: 'i6', c: C.lo }) : T(X(hh) - 62, Y(p) - 18, 54, t + ' °C', { z: 13, f: 'i6', c: C.lo, a: 'end' })); });
    s += T(x + 210, y + h - 60, 200, 'Liquid and vapour mix', { z: 14, f: 'i6', c: C.mute }) + T(x + 6, y + 8, 90, 'Liquid', { z: 14, f: 'i6', c: C.lo }) + T(X(431), y + 1, 60, 'Vapour', { z: 14, f: 'i6', c: C.hi }) + T(X(472) - 54, Y(300), 50, '80 °C', { z: 13, f: 'i6', c: C.warn, a: 'end' }) + T(x, y + h + 22, w, 'Enthalpy, kJ/kg', { z: 14, f: 'i6', a: 'middle', c: C.mute }) + T(24, 5, 260, 'Absolute pressure, kPa', { z: 14, f: 'i6', c: C.mute });
    return { x: x, y: y, w: w, h: h, svg: s, to: function (a, b) { return [X(a), Y(b)]; }, inv: function (a, b) { return [h0 + (a - x) / w * (h1 - h0), p0 * Math.exp((y + h - b) / h * Math.log(p1 / p0))]; } };
  }
  function cyc(D) { var r = D[1], pl = r[3] + 101, ph = r[4] + 101, h1 = MD.hv134(r[5], pl), h2 = MD.hv134(r[6], ph), h3 = MD.hl134(r[7]); return { pl: pl, ph: ph, h: [h1, h2, h3, h3], r: r }; }
  window.L1.cyc = function () { return cyc(L1()); }; window.PHchart = PH;
  K.plot({ id: 'l1_plot', g: G, title: 'Lab 1: draw your cycle', k: KL, head: 'Your cycle on the R-134a chart', vo: 'l1_plot', data: L1, chart: PH, step: 56,
    points: function (D) { var c = cyc(D), miss = function (P, H) { return function (g) { return (Math.abs(Math.log(g[1] / P)) > .12 ? 'Your point is at about ' + f(g[1]) + ' kPa. You need ' + f(P) + ' kPa.' : 'The pressure is right. ' + H); }; };
      return [
        { l: 1, c: COOL, X: c.h[0], Y: c.pl, n: 'Point 1, into the compressor', v: 'T1 = ' + f(c.r[5], 1) + ' °C at ' + f(c.pl) + ' kPa', h: 'These are Medium speed readings. Absolute pressure = gauge + 101. Go to ' + f(c.pl) + ' kPa, right of the red line. Then find ' + f(c.r[5]) + ' °C between the 0 °C and 20 °C dashed lines.', miss: miss(c.pl, 'Now find ' + f(c.r[5]) + ' °C between the 0 °C and 20 °C dashed lines, right of the red line.') },
        { l: 2, c: HOT, X: c.h[1], Y: c.ph, n: 'Point 2, out of the compressor', v: 'T2 = ' + f(c.r[6], 1) + ' °C at ' + f(c.ph) + ' kPa', h: 'Go up to ' + f(c.ph) + ' kPa. Stay on the vapour side, at the dashed line near ' + f(c.r[6]) + ' °C.', miss: miss(c.ph, 'Look at the 60 °C, 80 °C and 100 °C dashed lines.') },
        { l: 3, c: WARM, X: c.h[2], Y: c.ph, n: 'Point 3, after the condenser', v: 'T3 = ' + f(c.r[7], 1) + ' °C at ' + f(c.ph) + ' kPa', h: 'Now it is liquid. Find ' + f(c.r[7]) + ' °C on the blue line, then go straight up to ' + f(c.ph) + ' kPa.', miss: miss(c.ph, 'Use the temperatures beside the blue line.') },
        { l: 4, c: COLD, X: c.h[3], Y: c.pl, n: 'Point 4, after the valve', v: 'Same enthalpy as point 3, at ' + f(c.pl) + ' kPa', h: 'The valve does not add or remove heat. Go straight down from point 3 to ' + f(c.pl) + ' kPa.', miss: miss(c.pl, 'It must be straight below point 3.') }]; },
    line: function (P, ch) { if (P.length < 2) return ''; var d = 'M' + P.map(function (p) { return ch.to(p.X, p.Y).map(function (q) { return q.toFixed(1); }).join(' '); }).join('L') + (P.length === 4 ? 'Z' : ''); return U.L(d, '#0f172a', 3.5, P.length === 4 ? 'style="fill:rgba(29,78,216,.10)"' : ''); },
    endT: 'Read your cycle', end: function (D) { var c = cyc(D); return 'Heat taken in: h1 − h4 = ' + f(c.h[0] - c.h[3]) + ' kJ/kg. Work put in: h2 − h1 = ' + f(c.h[1] - c.h[0]) + ' kJ/kg. Every kilogram moves about ' + f((c.h[0] - c.h[3]) / (c.h[1] - c.h[0]), 1) + ' times as much heat as the work it needs.'; } });

  K.explain({ id: 'l1_explain', g: G, lab: 'l1', title: 'Lab 1: explain your results', k: KL, head: 'What did the air flow change?', vo: 'l1_explain', data: L1, q: 'What happened to the low pressure, the cooling and the COP when you gave the coil more air? Why?',
    left: function (D, x, y, w) { var g = function (yy, t, vals, mx, c, d) { return T(x + 24, yy, w - 48, t, { z: 15, f: 'i7' }) + vals.map(function (v, i) { return T(x + 24, yy + 26 + i * 27, 80, FN[i + 1], { z: 14, c: C.mute }) + R(x + 104, yy + 25 + i * 27, v / mx * 300, 20, c, { r: 5 }) + T(x + 112 + v / mx * 300, yy + 25 + i * 27, 70, f(v, d), { z: 15, f: 'i7' }); }).join(''); }; return g(y + 18, 'Low gauge, kPa', D.map(function (r) { return r[3]; }), 400, C.lo, 0) + g(y + 152, 'Cooling, W', D.map(Q1), 850, COLD, 0) + g(y + 286, 'COP', D.map(function (r) { return Q1(r) / r[8]; }), 3.6, C.ok, 2); },
    model: ['More air brings more heat to the coil each second, so more refrigerant boils and the cooling goes up.', 'The boiling temperature rises, so the low pressure rises too.', 'The compressor lifts the vapour across a smaller pressure ratio. Cooling grows faster than power, so the COP goes up.', 'This is why a dirty filter costs money: less air means less cooling for almost the same power.'] });

  K.tabs({ id: 't1_do', g: G, title: 'Do it: actual labs', k: 'DO IT · ACTUAL LAB', head: 'Now do it for real', vo: 't1_do', pic: A + 'home1.jpg', cap: 'Two cups, one fan, one thermometer', go: 'Select Next for the check.', start: 'Open each tab to see your two activities.', tabs: [
    { t: 'At home', pic: A + 'home1.jpg', cap: 'Two cups, one fan, one thermometer', h: 'Does moving air carry heat away faster?', num: 1, li: ['Fill two equal cups with warm tap water, about 45 °C. Never use boiling water.', 'Put one in still air. Put one 50 cm in front of a table fan.', 'Read both every 2 minutes for 20 minutes.', 'Plot both lines on one graph. Which cup loses heat faster, and by how much?'], gap: 7, link: ['Print lab sheets', A + 'Module-1-Lab-Sheets.pdf'], warn: ['Stay safe', 'Keep water away from the fan and its plug.'] },
    { t: 'In the lab', pic: A + 'trainer.jpg', cap: 'Supervised lab only', h: 'Run the real trainer at three fan speeds', num: 1, li: ['Do the same checks, with your supervisor next to you.', 'Wait for steady readings at each speed, for example three equal readings two minutes apart.', 'Record pressures, temperatures, watts and air flow.', 'Plot the cycle and compare your real COP with your simulation COP.'], gap: 7, link: ['Print lab sheets', A + 'Module-1-Lab-Sheets.pdf'], warn: ['Supervisor needed', 'Mains power, hot pipes and refrigerant under pressure.'] },
    { t: 'What to hand in', h: 'Add this to your lab report', li: ['Your two cooling curves, with units on both axes', 'Your real trainer table and your P-h plot', 'One paragraph: why are the real and simulated results different?'] }] });

  /* ---------- 1.1 Show it ---------- */
  K.calc({ id: 't1_check', g: G, title: 'Show it: a new system', k: 'SHOW IT', head: 'Test report: how well does this system perform?', vo: 't1_check',
    data: function () { var c = K.lab('c1'); if (!c.v) { c.v = 5 * Math.round(48 + Math.random() * 16); c.a = 25 + Math.round(Math.random() * 4) / 2; c.b = 13 + Math.round(Math.random() * 4) / 2; c.w = 10 * Math.round(1.2 * c.v * (c.a - c.b) / (3 + Math.random() * .7) / 10); } return c; },
    fields: function (D) { var q = 1.2 * D.v * (D.a - D.b); return [
      { n: 'Cooling, Q', hn: 'the cooling', u: 'W', d: 0, a: q, tol: q * .02, ft: 'Your turn', fm: 'Use the same method as in Lab 1.', w: 'Use the air flow and both air temperatures.', sub: '1.2 × ' + D.v + ' × (' + f(D.a, 1) + ' − ' + f(D.b, 1) + ')' },
      { n: 'COP', hn: 'the COP', u: 'no unit', d: 2, a: q / D.w, tol: q / D.w * .03, ft: 'Your turn', fm: 'How much cooling for each watt of power?', w: 'Divide the cooling by the power.', sub: f(q) + ' / ' + D.w },
      { n: 'Energy used in 6 hours', hn: 'the energy used in 6 hours', u: 'kWh', d: 1, a: D.w * 6 / 1000, tol: .11, ft: 'Your turn', fm: 'Power in kW × hours. Give one decimal.', w: 'Change watts to kilowatts first.', sub: D.w / 1000 + ' kW × 6 h' },
      { n: 'Power for the same Q if COP is 2.0', hn: 'the power if the COP falls to 2.0', u: 'W', d: 0, a: q / 2, tol: q * .012, ft: 'Dirty coil', fm: 'A blocked coil drops the COP to 2.0. How many watts give the same cooling?', w: 'Turn the COP formula around: power = Q / COP.', sub: f(q) + ' / 2.0' }]; },
    left: function (D, x, y, w) { return T(x + 20, y + 16, w - 40, 'Classroom unit, test data', { z: 18, f: 'j7' }) + K.table(x + 20, y + 50, [300, 220], 40, ['Measured', 'Value'], [['Air flow', D.v + ' L/s'], ['Air into the coil', f(D.a, 1) + ' °C'], ['Air out of the coil', f(D.b, 1) + ' °C'], ['Electrical power', D.w + ' W']], { z: 18, hz: 14 }) + T(x + 20, y + 274, w - 40, 'The air is dry in this test, so all the cooling shows as a temperature drop. In topic 1.2 you add the water in the air.', { z: 16, c: C.mute, lh: 24 }) + T(x + 20, y + 366, w - 40, 'Allow a small rounding difference of 2 to 3%.', { z: 15, c: C.dim }); },
    endT: 'Topic 1.1 complete', end: 'You can measure a system, find its cooling and COP, and say what a dirty coil costs.' });
})();
