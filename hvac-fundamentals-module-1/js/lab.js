/* The parts every lab screen is built from: tabs, set up, rig, calculations, chart, explanation. */
(function (root) {
  'use strict';
  var U = root.UI, C = U.C, T = U.T, R = U.R, f = U.f, K = root.LK = {};
  root.SLIDES = root.SLIDES || [];
  K.add = function (s) { s.full = true; root.SLIDES.push(s); };
  K.RX = 16; K.RY = 6; K.RW = 756; K.RH = 510; // where the 3D rig picture sits
  K.px = function (c) { return [K.RX + K.RW * c[0] / 100, K.RY + K.RH * c[1] / 100]; };
  K.lab = function (id) { var st = APP.state(); st.lab[id] = st.lab[id] || {}; return st.lab[id]; };
  K.note = function (x, y, w, h, kind, title, text) { var c = { ok: [C.oks, C.ok], bad: [C.bads, C.bad], tip: [C.soft, C.acc], warn: [C.warns, C.warn] }[kind]; var s = R(x, y, w, h, c[0], { r: 14, s: c[1], sw: 1 }); s += T(x + 16, y + (h < 74 ? 6 : 10), w - 32, title, { z: 15, f: 'i7', c: c[1], max: 1 }); var t = T(x + 16, y + (h < 74 ? 26 : 32), w - 32, text, { z: 15, c: C.ink, lh: h < 74 ? 19 : 20 }); if (U.y > y + h - 2) U.log.push(['note too tall', text, U.y, y + h]); return s + t; };
  K.near = function (v, a, tol) { return v !== null && Math.abs(v - a) <= tol + 1e-9; };

  /* ---- tabs: picture on the left, one tab at a time on the right ---- */
  K.tabs = function (o) {
    K.add({ id: o.id, g: o.g, gt: o.gt, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), seen = {}, n = o.tabs.length, ready = false, cur = -1, P = [16, 92, 470, 424];
      m.g('bg', U.head(o.k, o.head, o.sub) + U.card(P[0], P[1], P[2], P[3]));
      function pic(src, cap) { m.g('pic', U.img(P[0] + 8, P[1] + 8, P[2] - 16, P[3] - (cap ? 58 : 16), src, 12) + (cap ? T(P[0] + 18, P[1] + P[3] - 40, P[2] - 36, cap, { z: 14, c: C.mute, max: 1 }) : '')); }
      function paint(k) {
        cur = k; var bw = (762 - (n - 1) * 8) / n;
        m.c('tabs', o.tabs.map(function (t, i) { return U.B(Math.round(502 + i * (bw + 8)), 92, Math.round(bw), 46, t.t, { k: 'tab' + (i === k ? ' on' : '') + (seen[i] ? ' seen' : ''), v: i, z: 16, pad: 6, cue: t.t.toLowerCase(), cl: 'Tap here' }); }).join(''));
        if (k < 0) { m.g('body', U.card(502, 146, 762, 370) + T(542, 290, 682, o.start || 'Open each tab above.', { z: 22, f: 'j7', a: 'middle', c: C.mute })); return; }
        var t = o.tabs[k], s = U.card(502, 146, 762, 370), y = 166;
        if (t.h) { s += T(526, y, 714, t.h, { z: 20, f: 'j8' }); y = U.y + 10; }
        (t.p || []).forEach(function (p) { s += T(526, y, 714, p, { z: 17, lh: 25 }); y = U.y + 10; });
        (t.li || []).forEach(function (l, i) { s += t.num ? U.dot(538, y + 13, 13, i + 1) : R(533, y + 8, 9, 9, t.c || C.acc, { r: 5 }); s += T(564, y, 676, l, { z: 17, lh: 25 }); y = U.y + (t.gap || 10); });
        if (t.warn) { s += K.note(526, 446, t.link ? 498 : 714, 60, 'warn', t.warn[0], t.warn[1]); if (y > 448) U.log.push(['tab too tall', o.id, k, y]); }
        if (y > 516) U.log.push(['tab too tall', o.id, k, y]);
        m.g('body', s); if (t.pic) pic(t.pic, t.cap);
        m.c('link', t.link ? '<a class="ab line" target="_blank" rel="noopener" href="' + t.link[1] + '" data-l="' + t.link[0] + '" data-z="15" style="' + U.box(1040, 462, 200, 42) + ';font-size:15px;line-height:20px">' + t.link[0] + '</a>' : '');
      }
      pic(o.pic, o.cap); paint(-1);
      function hint() { var i = 0; while (i < n && seen[i]) i++; if (i < n) ctx.hint('Tap ' + o.tabs[i].t + '.'); else ctx.done(o.go); }
      m.on('tabs', 'click', 'button', function (b) { var k = +b.dataset.v; seen[k] = 1; paint(k); hint(); });
      ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) hint(); });
    } });
  };

  /* ---- refrigerant beads that run along the pipes of the 3D picture ---- */
  K.flow = function (ctx, m, id, speed, r) {
    var PP = root.RIG.pipes, order = ['hot', 'warm', 'cold', 'cool'], col = { hot: '#ff3b3b', warm: '#ff9d0a', cold: '#0aa5ff', cool: '#6d5cff' }, B = [], s = '';
    order.forEach(function (k) {
      var q = PP[k].map(K.px), L = [0]; for (var i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      var n = Math.round(L[L.length - 1] / { hot: 21, warm: 13, cold: 17, cool: 24 }[k]); for (var j = 0; j < n; j++) B.push({ q: q, L: L, o: j / n, n: n, k: k });
    });
    function at(b, t) { var d = ((b.o + t) % 1) * b.L[b.L.length - 1], i = 1; while (i < b.L.length - 1 && b.L[i] < d) i++; var u = (d - b.L[i - 1]) / (b.L[i] - b.L[i - 1] || 1); return [b.q[i - 1][0] + (b.q[i][0] - b.q[i - 1][0]) * u, b.q[i - 1][1] + (b.q[i][1] - b.q[i - 1][1]) * u]; }
    B.forEach(function (b) { var p = at(b, 0); s += '<circle cx="0" cy="0" r="' + (r || 4.6) * (b.k === 'warm' ? 1.12 : 1) + '" fill="' + col[b.k] + '" stroke="#fff" stroke-width=".8" stroke-opacity=".7" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"/>'; });
    var g = m.g(id, s), els = g.children, t = 0, last = 0, on = true;
    function step(now) { if (!on) return; var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt * speed(); for (var i = 0; i < B.length; i++) { var p = at(B[i], t * 90 / B[i].L[B[i].L.length - 1]); els[i].setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')'); } root.requestAnimationFrame(step); }
    root.requestAnimationFrame(step); ctx.onLeave(function () { on = false; });
  };
  /* turning fan blur over the still fans: list of [x, y, r, cssClass] */
  K.fans = function (L) { return L.map(function (a) { var s = ''; for (var i = 0; i < 5; i++) s += '<path d="M0 0L' + (a[2] * .95).toFixed(1) + ' ' + (-a[2] * .22).toFixed(1) + 'A' + a[2] + ' ' + a[2] + ' 0 0 1 ' + (a[2] * .95).toFixed(1) + ' ' + (a[2] * .22).toFixed(1) + 'Z" fill="#dbeafe" opacity=".32" transform="rotate(' + i * 72 + ')"/>'; return '<g transform="translate(' + a[0] + ' ' + a[1] + ')"><g class="spin ' + a[3] + '">' + s + '</g></g>'; }).join(''); };

  /* ---- 3D film (or moving 3D picture) with callouts that follow the voice ---- */
  K.film = function (o) {
    K.add({ id: o.id, g: o.g, gt: o.gt, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), vx = 16, vy = 6, vw = o.scene ? K.RW : 906, vh = 510, sx = vx + vw + 16, sw = 1264 - sx, v = null;
      if (o.scene) o.scene(ctx, m);
      else {
        m.m('<video class="film" muted loop playsinline autoplay preload="auto" poster="' + o.src + '.jpg" src="' + o.src + '.mp4" style="' + U.box(vx, vy, vw, vh) + '" aria-label="' + U.esc(o.alt) + '"></video>');
        v = m.q('video'); try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      }
      function side(k) {
        var s = U.card(sx, 6, sw, 510) + T(sx + 22, 22, sw - 44, o.k, { z: 13, f: 'i7', c: C.acc }) + T(sx + 22, 42, sw - 44, o.head, { z: 22, f: 'j8', lh: 28 }), y = U.y + 14, h = Math.min(o.h || 92, (512 - y) / o.steps.length);
        o.steps.forEach(function (st, i) { var on = i === k, up = U.tw(st.d, 14) > sw - 84 ? 9 : 0; s += R(sx + 14, y, sw - 28, h - 8, on ? C.soft : '#fff', { r: 12, s: on ? C.acc : C.line }) + U.dot(sx + 36, y + (h - 8) / 2, 13, i + 1, st.c || C.acc) + T(sx + 60, y + (h - 8) / 2 - 21 - up, sw - 84, st.t, { z: 16, f: 'i7', max: 1 }) + T(sx + 60, y + (h - 8) / 2 + 1 - up, sw - 84, st.d, { z: 14, c: C.mute, lh: 18, max: 2 }); y += h; });
        m.g('side', s);
        var c = k >= 0 && o.steps[k].at, a = c && [vx + vw * c[0] / 100, vy + vh * c[1] / 100];
        m.g('ring', c ? '<rect x="' + (a[0] - c[2] / 2) + '" y="' + (a[1] - c[3] / 2) + '" width="' + c[2] + '" height="' + c[3] + '" rx="18" fill="none" stroke="#fff" stroke-width="8" opacity=".85"/><rect class="ringp" x="' + (a[0] - c[2] / 2) + '" y="' + (a[1] - c[3] / 2) + '" width="' + c[2] + '" height="' + c[3] + '" rx="18" fill="none" stroke="' + (o.steps[k].c || C.acc) + '" stroke-width="4"/>' : '');
      }
      side(-1); var mk = {}; o.steps.forEach(function (st, i) { mk['s' + st.s] = function () { if (ctx.is()) side(i); }; });
      var seen = {}, at = 0;
      function run() { ctx.hint('Watch and listen.'); m.c('again', ''); m.c('steps', ''); ctx.say(o.vo, mk).then(function () { if (!ctx.is()) return; side(-1); at = 0; m.c('again', U.B(vx + 14, vy + vh - 58, 148, 44, 'Watch again', { k: 'white', z: 15 })); m.c('steps', U.B(sx + 14, 468, sw - 28, 36, 'Show step 1', { v: 0, z: 14 })); ctx.hint('Show each step to check what you saw.'); }); }
      m.c('steps', '');
      m.on('steps', 'click', 'button', function () { seen[at] = 1; side(at); at += 1; if (at >= o.steps.length) ctx.done('You checked every step. Select Next.'); else { m.c('steps', U.B(sx + 14, 468, sw - 28, 36, 'Show step ' + (at + 1), { v: at, z: 14 })); ctx.hint('Show step ' + (at + 1) + '.'); } });
      m.c('again', ''); m.on('again', 'click', 'button', run); run();
      ctx.onLeave(function () { try { if (v) v.pause(); } catch (e) {} });
    } });
  };

  /* ---- set up: do the checks on the rig, then press Start ---- */
  K.setup = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), done = {}, busy = false, won = false, timer = null;
      m.g('rig', U.card(K.RX - 4, K.RY - 4, K.RW + 8, K.RH + 8) + U.img(K.RX, K.RY, K.RW, K.RH, o.pic, 14));
      function paint(msg) {
        var s = U.card(788, 2, 480, 518) + T(810, 18, 436, o.k, { z: 13, f: 'i7', c: C.acc }) + T(810, 36, 436, 'Before you start', { z: 22, f: 'j8' }), y = 76;
        o.checks.forEach(function (c, i) { var ok = done[c.id]; s += R(804, y, 448, 44, ok ? C.oks : '#fff', { r: 12, s: ok ? C.ok : C.line }) + (ok ? U.tick(828, y + 22, 12) : U.dot(828, y + 22, 12, i + 1, '#94a3b8')) + T(850, y + 11, 394, c.t, { z: 16, max: 1 }); y += 50; });
        m.g('list', s); var my = y + 4, mh = 452 - my;
        m.g('msg', msg ? K.note(804, my, 448, mh, msg[0], msg[1], msg[2]) : K.note(804, my, 448, mh, 'tip', 'How it works', o.tip));
        m.c('go', U.B(804, 462, 448, 48, won ? 'Running' : busy ? 'Wait' : 'Start the ' + o.unit, { k: 'pri', z: 17, cue: 'press start', cl: 'Click Start', off: busy || won }));
        m.g('over', o.over ? o.over(done, null) : '');
        m.c('hot', o.checks.map(function (c) { var h = c.at, a = K.px(o.co[h[0]] || h[0]); return U.H(a[0] - h[1] / 2 + (h[3] || 0), a[1] - h[2] / 2 + (h[4] || 0), h[1], h[2], c.n, { v: c.id, k: done[c.id] ? 'ok' : 'pulse', aria: c.t }); }).join(''));
      }
      function hint() { var left = o.checks.filter(function (c) { return !done[c.id]; }); ctx.hint(left.length ? 'Do the checks on the picture. Start when you are ready.' : 'Press Start.'); }
      paint(); m.on('hot', 'click', 'button', function (b) { if (busy || won) return; var c = o.checks.filter(function (x) { return x.id === b.dataset.v; })[0]; done[c.id] = !done[c.id] || c.once ? 1 : 0; paint(done[c.id] ? ['ok', c.n + ' done', c.d] : null); hint(); });
      m.on('go', 'click', 'button', function () {
        if (busy || won) return; var bad = null; o.faults.some(function (q) { if (!done[q.id]) { bad = q; return true; } return false; });
        busy = true; paint(['tip', 'Starting', 'Watch the instruments.']); ctx.hint('Watch what happens.'); var t = 0;
        timer = setInterval(function () {
          t += .04; m.g('over', o.over ? o.over(done, { t: Math.min(1, t), bad: bad && bad.id }) : '');
          if (t < 1) return; clearInterval(timer); busy = false;
          var rec = K.lab(o.lab);
          if (bad) { rec.x = (rec.x || 0) + 1; ctx.save(); paint(['bad', bad.t, bad.d]); m.g('over', o.over ? o.over(done, { t: 1, bad: bad.id }) : ''); hint(); }
          else { won = true; paint(['ok', 'It runs', o.win]); m.g('over', o.over ? o.over(done, { t: 1 }) : ''); m.c('hot', ''); ctx.done('Select Next to take your readings.'); }
        }, 60);
      });
      ctx.onLeave(function () { clearInterval(timer); });
      ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) hint(); });
    } });
  };

  /* ---- calculations: one box at a time, checked against the learner's own readings ---- */
  K.calc = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), D = o.data(), F = o.fields(D), k = 0, tries = 0, val = [], pg = -1, per = 6;
      m.g('bg', U.head(o.k, o.head) + U.card(16, 78, 560, 438) + U.card(588, 78, 676, 438));
      function left(q) { m.g('left', o.left(D, 16, 78, 560, q)); }
      function rows() {
        var p = Math.floor(Math.min(k, F.length - 1) / per), s = '', c = '';
        for (var i = p * per; i < Math.min(F.length, p * per + per); i++) {
          var q = F[i], y = 90 + (i - p * per) * 52, on = i === k, ok = i < k;
          s += R(600, y, 652, 46, on ? C.soft : ok ? C.oks : '#fff', { r: 12, s: on ? C.acc : ok ? C.ok : C.line }) + (ok ? U.tick(622, y + 23, 11) : U.dot(622, y + 23, 11, i + 1, on ? C.acc : '#94a3b8')) + T(642, y + 12, 330, q.n, { z: 16, f: on ? 'i6' : 'i4', c: on || ok ? C.ink : C.dim, max: 1 });
          if (ok) s += T(980, y + 11, 90, f(val[i], q.d), { z: 18, f: 'i7', a: 'end' });
          if (on || ok) s += T(1082, y + 13, 66, q.u, { z: 15, c: C.mute, max: 1 });
          if (on) c += U.I(976, y + 4, 98, 38, { id: 'ci', aria: q.n, pos: 'below' }) + U.B(1150, y + 4, 94, 38, 'Check', { k: 'pri', z: 15, pad: 8, id: 'cb', cue: 'check' });
        }
        m.g('rows', s); m.c('rows', c); pg = p;
      }
      function help(kind, t, x) { m.g('help', K.note(600, 406, 652, 100, kind, t, x)); }
      function ask() { if (k < F.length) { left(F[k]); help('tip', F[k].ft || 'Formula', F[k].fm); ctx.hint('Type ' + (F[k].hn || F[k].n.toLowerCase()) + ', then select Check.'); } }
      function check() {
        var i = m.q('#ci'); if (!i) return; var v = U.num(i.value), q = F[k];
        if (v === null) { i.focus(); help('warn', 'Type a number', q.fm); return; }
        if (K.near(v, q.a, q.tol)) { val[k] = v; if (q.save) q.save(v); k++; tries = 0; ctx.save(); rows(); if (k < F.length) { ask(); var n = m.q('#ci'); if (n) n.focus(); } else { left(null); help('ok', o.endT, typeof o.end === 'function' ? o.end(D, val) : o.end); ctx.done(); } }
        else { tries++; i.classList.add('no'); i.select && i.select(); help('bad', tries < 2 ? 'Not yet' : 'Put in your numbers', tries < 2 ? (q.w || 'Check the formula and the units, then try again.') + ' ' + (q.w ? '' : q.fm) : q.sub); }
      }
      rows(); m.on('rows', 'click', '#cb', check); m.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ci') check(); });
      m.el.addEventListener('input', function (e) { e.target.classList.remove('no'); });
      left(F[0]); help('tip', F[0].ft || 'Formula', F[0].fm); ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) ask(); });
    } });
  };

  /* ---- chart: place each point by tapping (or arrow keys and Enter) ---- */
  K.plot = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), D = o.data(), ch = o.chart(D), P = o.points(D), k = 0, bad = 0, cur = null, X = ch.x, Y = ch.y, W = ch.w, H = ch.h;
      m.g('bg', U.card(12, 2, 856, 518) + U.card(880, 2, 388, 518) + ch.svg);
      m.c('pad', '<div class="pad" tabindex="0" role="application" data-cue="chart" data-cue-pos="in" data-cue-label="Tap on the chart" aria-label="Chart. Tap to place a point, or use the arrow keys and Enter." style="' + U.box(X, Y, W, H) + '"></div>');
      function pts() { var s = ''; if (o.line) s += o.line(P.slice(0, k), ch); P.slice(0, k).forEach(function (p, i) { var a = ch.to(p.X, p.Y); s += U.dot(a[0], a[1], 11, p.l || i + 1, p.c || C.acc); }); if (cur) s += U.L('M' + cur[0] + ' ' + Y + 'V' + (Y + H) + 'M' + X + ' ' + cur[1] + 'H' + (X + W), C.hot, 1.2, 'stroke-dasharray="4 4"'); m.g('pts', s); }
      function side(msg) {
        var s = T(900, 16, 350, o.k, { z: 13, f: 'i7', c: C.acc }) + T(900, 34, 350, o.head, { z: 21, f: 'j8', lh: 26, max: 2 }), y = Math.max(U.y + 10, 74), st = o.step || 58;
        P.forEach(function (p, i) { var on = i === k, ok = i < k; s += R(894, y, 360, st - 6, on ? C.soft : ok ? C.oks : '#fff', { r: 12, s: on ? C.acc : ok ? C.ok : C.line }) + (ok ? U.tick(914, y + st / 2 - 3, 11) : U.dot(914, y + st / 2 - 3, 11, p.l || i + 1, on ? p.c || C.acc : '#94a3b8')) + T(934, y + (st - 6) / 2 - (p.v ? 20 : 11), 312, p.n, { z: 15, f: 'i6', max: 1 }) + (p.v ? T(934, y + (st - 6) / 2 + 1, 312, p.v, { z: 14, c: C.mute, max: 1 }) : ''); y += st; });
        m.g('side', s); var top = Math.max(y + 6, 330); m.g('msg', K.note(894, top, 360, 508 - top, msg[0], msg[1], msg[2]));
      }
      function next() { if (k < P.length) { side(['tip', 'How to find it', P[k].h]); ctx.hint('Tap the chart where ' + (P[k].say || 'point ' + (P[k].l || k + 1)) + ' goes.'); } else { side(['ok', o.endT, typeof o.end === 'function' ? o.end(D) : o.end]); m.c('pad', ''); cur = null; pts(); if (o.fin) o.fin(D); ctx.save(); ctx.done(); } }
      function put(x, y) { if (k >= P.length) return; var a = ch.to(P[k].X, P[k].Y); if (Math.abs(a[0] - x) <= (P[k].tx || 16) && Math.abs(a[1] - y) <= (P[k].ty || 16)) { k++; bad = 0; cur = null; pts(); next(); } else { bad++; cur = [x, y]; pts(); side(['bad', bad < 3 ? 'Not there yet' : 'Look again', (P[k].miss ? P[k].miss(ch.inv(x, y), bad) : '') || P[k].h]); } }
      m.on('pad', 'click', '.pad', function (b, e) { var r = b.getBoundingClientRect(); put(X + (e.clientX - r.left) / r.width * W, Y + (e.clientY - r.top) / r.height * H); });
      m.el.addEventListener('keydown', function (e) { if (!e.target.classList.contains('pad')) return; var d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (d) { e.preventDefault(); cur = cur || [X + W / 2, Y + H / 2]; cur = [Math.max(X, Math.min(X + W, cur[0] + d[0])), Math.max(Y, Math.min(Y + H, cur[1] + d[1]))]; pts(); } else if (e.key === 'Enter' && cur) put(cur[0], cur[1]); });
      side(['tip', 'How to find it', P[0].h]); ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) next(); });
    } });
  };

  /* ---- explain: written answer, kept for the lab report, then a model answer ---- */
  K.explain = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), D = o.data(), rec = K.lab(o.lab), key = o.key || 'n';
      m.g('bg', U.head(o.k, o.head) + U.card(16, 78, 520, 438) + U.card(548, 78, 716, 438) + o.left(D, 16, 78, 520));
      function write() { m.g('r', T(572, 94, 668, o.q, { z: 18, f: 'j7', lh: 25 }) + T(572, 432, 440, 'Use your own numbers. Write two or three sentences.', { z: 15, c: C.mute })); m.c('r', '<textarea class="ta" maxlength="420" data-cue="write" data-cue-pos="in" data-cue-label="Write here" aria-label="Your explanation" style="' + U.box(572, 176, 668, 246) + '"></textarea>' + U.B(1090, 450, 150, 48, 'Save', { k: 'pri', cue: 'save', z: 17 })); m.q('textarea').value = rec[key] || ''; }
      function model() { var s = T(572, 94, 668, 'You wrote', { z: 14, f: 'i7', c: C.acc }) + T(572, 114, 668, rec[key], { z: 15, lh: 20, max: 8 }), y = U.y + 12; s += U.L('M572 ' + y + 'H1240') + T(572, y + 12, 668, 'A strong answer says', { z: 14, f: 'i7', c: C.ok }); y = U.y + 8; o.model.forEach(function (l) { s += U.tick(584, y + 12, 10) + T(604, y, 636, l, { z: 16, lh: 23 }); y = U.y + 8; }); if (y > 512) U.log.push(['model too tall', o.id, y]); m.g('r', s); m.c('r', U.B(1120, 462, 120, 42, 'Edit', { k: 'line', z: 15 })); }
      write(); m.on('r', 'click', 'button', function (b) { if (b.dataset.l === 'Edit') { write(); sv = true; ctx.hint('Change your answer, then select Save.'); return; } var t = m.q('textarea').value.replace(/\s+/g, ' ').trim(), n = t.split(' ').filter(Boolean).length; if (n < 10) { ctx.toast('Write a little more. Use at least ten words.'); m.q('textarea').focus(); return; } rec[key] = t; ctx.save(); model(); ctx.done(); });
      var sv = false; m.el.addEventListener('input', function (e) { if (!e.target.classList.contains('ta')) return; var ok = e.target.value.trim().split(/\s+/).length >= 10; if (ok !== sv) { sv = ok; ctx.hint(ok ? 'Select Save when you are ready.' : 'Write your answer, then select Save.'); } });
      ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) ctx.hint('Write your answer, then select Save.'); });
    } });
  };

  /* glass thermometer, enlarged: a window of the scale round the reading, half degree marks */
  K.thermo = function (x, y, w, h, v) {
    var lo = Math.floor(v / 5) * 5 - 3, hi = lo + 11, Y = function (t) { return y + h - 10 - (t - lo) / (hi - lo) * (h - 20); }, cx = x + w * .62, s = R(x, y, w, h, '#fff', { r: 12, s: C.line });
    for (var t = lo; t <= hi + .01; t += .5) { var M = Math.abs(t - Math.round(t)) < .01; s += U.L('M' + (cx - 12) + ' ' + Y(t).toFixed(1) + 'h' + (M ? -20 : -11), M ? C.ink : '#94a3b8', M ? 1.6 : 1.2); if (M && t % 5 === 0 || M && (t - lo) % 1 === 0 && h / (hi - lo) > 15) s += T(x + 4, Y(t) - 8, cx - 38 - x, t, { z: t % 5 ? 12 : 14, f: t % 5 ? 'i4' : 'i7', a: 'end', lh: 16 }); }
    return s + R(cx - 9, y + 6, 18, h - 12, '#eef4fa', { r: 9, s: '#cbd5e1' }) + R(cx - 4, Y(v).toFixed(1), 8, (y + h - 7 - Y(v)).toFixed(1), '#dc2626', { r: 3 });
  };

  /* ---- readings: wait for steady state, read each instrument, type it, repeat for every condition ---- */
  K.run = function (o) {
    K.add({ id: o.id, g: o.g, title: o.title, render: function (ctx) {
      var m = U.mount(ctx), rec = K.lab(o.lab), N = o.sets.length, rows = (rec.r || o.sets.map(function () { return null; })).slice(), sp = 0, sel = null, cur = {}, first = null, msg = null, H = {}, seen = [], n = 0, tim = null, IN = o.ins, G = null, s = null, full = rows.every(Boolean);
      if (o.init) o.init(rec); o.trend.forEach(function (a) { H[a[1]] = []; });
      function setG() { G = o.goal(sp, rec); } setG(); s = Object.assign({}, o.from(G)); if (full) { sp = N - 1; setG(); s = Object.assign({}, G); }
      m.g('rig', U.card(K.RX - 4, K.RY - 4, K.RW + 8, K.RH + 8) + U.img(K.RX, K.RY, K.RW, K.RH, o.pic, 14)); m.g('live', ''); m.g('zb', '');
      function gate() { return IN.filter(function (i) { return i.gate; })[0]; }
      function need() { var a = IN.filter(function (i) { return !i.gate && cur[i.k] === undefined; }); if (a.length) return a; var g = gate(); return g && cur[g.k] === undefined ? [g] : []; }
      function pos(i) { return i.xy || K.px(o.co[i.c]); }
      function live() { m.g('live', o.over(s, sp, tim, n)); zoomLive(); }
      function hots() { var nd = rows[sp] ? [] : need(), nx = o.next; m.c('hot', IN.map(function (i, j) { var p = pos(i); return U.H(p[0] - i.w[0] / 2, p[1] - i.w[1] / 2, i.w[0], i.w[1], i.n, { v: j, k: (cur[i.k] !== undefined ? 'ok' : nd.indexOf(i) >= 0 ? 'pulse' : 'quiet') + (sel === i ? ' sel' : ''), aria: 'Read ' + i.n, pos: i.cp }); }).join('') + (function () { var p = nx.xy || K.px(o.co[nx.c]); return U.H(p[0] - nx.w[0] / 2, p[1] - nx.w[1] / 2, nx.w[0], nx.w[1], nx.n, { v: 'next', k: rows[sp] && !rows.every(Boolean) ? 'pulse' : 'quiet', aria: nx.n, cl: 'Tap here', pos: nx.cp }); })()); }
      var th = o.rh || 30;
      function table() { m.g('tab', U.card(788, 208, 480, 16 + th * N + 38) + K.table(796, 214, o.cw, th, [o.c0].concat(IN.map(function (i) { return i.h; })), o.sets.map(function (nm, r) { var q = rows[r]; return [nm].concat(IN.map(function (i, j) { var v = q ? q[j] : r === sp ? cur[i.k] : null; return v === null || v === undefined ? '' : f(v, i.d || 0); })); }), { hh: 38 - th + 0, hz: 12, z: 14, hi: sp })); }
      var ty = 208 + 16 + th * N + 38 + 6, tH = o.th || 74;
      function trend() { var k = o.trend.length, w = Math.floor((460 - (k - 1) * 8) / k); m.g('tr', U.card(788, ty, 480, tH) + o.trend.map(function (a, i) { var x = 798 + i * (w + 8); return T(x, ty + 4, w, a[0], { z: 12, f: 'i6', c: C.mute }) + K.trend(x, ty + 22, w, tH - 28, H[a[1]], a[2], a[3], a[4], 120); }).join('')); }
      function note() { var y = ty + tH + 6, q = msg || (tim ? ['tip', o.timer.run, o.timer.runD] : sel ? ['tip', 'Read and type', sel.tip] : need()[0] && need()[0].gate && !rec['t' + sp] ? ['ok', 'Row nearly done', 'Only the ' + need()[0].h.split('\n')[0].toLowerCase() + ' is left.'] : rows.every(Boolean) ? ['ok', 'Readings complete', 'The next screen uses these numbers.'] : ['tip', o.c0 + ': ' + o.sets[sp], 'Wait until every trend line is flat. Then read.']); m.g('msg', K.note(788, y, 476, 516 - y, q[0], q[1], q[2])); }
      function zoomLive() { if (!sel) return m.g('zoom', tim ? (function () { var a = tim.t / tim.T; return U.lcd(1028, 86, 210, 70, Math.floor(a * o.timer.min) + ' min', 34) + R(828, 146, 400, 12, C.line, { r: 6 }) + R(828, 146, Math.max(12, 400 * a), 12, C.acc, { r: 6 }); })() : ''); m.g('zoom', sel.dial ? U.needle(890, 104, 84, s[sel.k], sel.dial[0]) : sel.thermo ? K.thermo(800, 12, 180, 182, s[sel.k]) : sel.draw ? sel.draw(s[sel.k]) : U.lcd(890, 104, 164, 76, f(s[sel.k], sel.d || 0), 40)); }
      function zoom() {
        m.g('zb', U.card(788, 2, 480, 200) + (tim ? '' : !sel ? T(812, 84, 432, rows.every(Boolean) ? 'All your readings are in the table.' : rows[sp] ? 'This row is in the table.' : 'Tap an instrument on the picture to look at it closely.', { z: 18, f: 'j7', a: 'middle', c: C.mute, lh: 26 }) : (sel.dial ? U.dial(890, 104, 84, null, sel.dial[0], sel.dial[1], sel.dial[2], sel.dial[3], sel.dial[4]) : sel.thermo || sel.draw ? '' : R(800, 56, 180, 96, '#5c6b7c', { r: 12 })) + T(996, 20, 256, sel.n, { z: 18, f: 'j7', lh: 24, max: 3 }) + T(1124, 110, 120, sel.u, { z: 16, c: C.mute })));
        m.c('zi', sel ? U.I(996, 98, 118, 44, { id: 'ri', aria: sel.n }) + U.B(996, 148, 118, 42, 'Record', { k: 'pri', id: 'rb', z: 16, cue: 'record' }) : ''); zoomLive(); var i = m.q('#ri'); if (i && !APP.voLocked()) i.focus();
      }
      function hint() {
        if (rows.every(Boolean)) return ctx.done(o.go); if (tim) return ctx.hint('Watch the timer.');
        if (rows[sp]) return ctx.hint(o.next.say(nextI())); if (sel) return ctx.hint('Type the reading, then select Record.');
        var nd = need()[0]; ctx.hint(nd.gate && !rec['t' + sp] ? o.timer.say : (nd.gate ? 'Read the ' : 'When the lines are flat, read the ') + (nd.say || nd.n).toLowerCase() + '.');
      }
      function nextI() { for (var i = 1; i <= N; i++) if (!rows[(sp + i) % N]) return (sp + i) % N; return sp; }
      function all() { hots(); table(); zoom(); note(); hint(); }
      function record() {
        var i = m.q('#ri'); if (!i || !sel) return; var v = U.num(i.value); if (v === null) { i.focus(); return; }
        var L = seen.map(function (q) { return q[sel.k]; }), a = Math.min.apply(null, L), b = Math.max.apply(null, L);
        if (v < a - sel.tol || v > b + sel.tol) { i.classList.add('no'); i.select(); msg = ['bad', 'Read it again', sel.tip]; return note(); }
        if (!first) first = Object.assign({}, s); cur[sel.k] = v; sel = null; msg = null;
        var g = gate(); if (!need().length || (g && need()[0] === g && !rec['t' + sp])) { if (drift()) return all(); }
        if (!need().length) { rows[sp] = IN.map(function (x) { return cur[x.k]; }); cur = {}; first = null; rec.r = rows; delete rec['t' + sp]; ctx.save(); msg = ['ok', o.sets[sp] + ': row complete', rows.every(Boolean) ? o.allD : o.oneD]; }
        all();
      }
      function drift() { var bad = o.drift.filter(function (d) { return Math.abs(first[d[0]] - s[d[0]]) > d[1]; })[0]; if (!bad) return false; msg = ['bad', 'Your readings drifted', 'The ' + bad[2] + ' moved ' + f(Math.abs(first[bad[0]] - s[bad[0]]), bad[4]) + ' ' + bad[3] + ' while you read. Let it settle, then read again.']; cur = {}; first = null; rec.x = (rec.x || 0) + 1; return true; }
      m.c('hot', ''); m.c('zi', '');
      m.on('hot', 'click', 'button', function (b) {
        if (tim) return;
        if (b.dataset.v === 'next') { if (rows.every(Boolean)) return; if (!rows[sp]) { ctx.toast('Finish this row first.'); return; } sp = nextI(); msg = null; cur = {}; first = null; sel = null; delete rec['t' + sp]; setG(); if (o.jump) o.jump(s, G); return all(); }
        if (rows[sp]) { ctx.toast('This row is complete. ' + o.next.say(nextI())); return; }
        var i = IN[+b.dataset.v];
        if (i.gate && !rec['t' + sp]) { if (need()[0] !== i) { ctx.toast(o.timer.wait); return; } s[i.k] = 0; tim = { t: 0, T: 60, k: i.k }; sel = null; msg = null; return all(); }
        sel = i; msg = null; all();
      });
      m.on('zi', 'click', '#rb', record); m.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ri') record(); }); m.el.addEventListener('input', function (e) { e.target.classList.remove('no'); });
      var tm = setInterval(function () {
        n++; Object.keys(G).forEach(function (k) { if (gate() && gate().k === k) return; s[k] += (G[k] - s[k]) * (1 - Math.exp(-2 / (o.tau[k] || 30))); });
        if (tim) { tim.t++; s[tim.k] = G[tim.k] * Math.min(1, tim.t / tim.T); if (tim.t >= tim.T) { tim = null; seen = []; rec['t' + sp] = 1; msg = ['ok', o.timer.end, o.timer.endD]; all(); } }
        seen.push(Object.assign({}, s)); if (seen.length > 30) seen.shift(); o.trend.forEach(function (a, i) { H[a[1]].push(s[a[1]] + Math.sin(n * (.7 + i * .2)) * (a[3] - a[2]) * .004); if (H[a[1]].length > 130) H[a[1]].shift(); });
        if (n % 2 === 0) live(); if (n % 4 === 0) trend();
      }, 100); ctx.onLeave(function () { clearInterval(tm); });
      seen.push(Object.assign({}, s)); live(); trend(); hots(); table(); zoom(); note(); ctx.hint('Listen first.'); ctx.say(o.vo).then(function () { if (ctx.is()) all(); });
    } });
  };

  /* small table */
  K.table = function (x, y, cw, rh, head, rows, o) { o = o || {}; var s = '', X = x, W = cw.reduce(function (a, b) { return a + b; }, 0); s += R(x, y, W, rh + (o.hh || 0), C.panel, { r: 8 }); head.forEach(function (h, i) { s += T(X + 4, y + (rh + (o.hh || 0)) / 2 - 9 * (String(h).split('\n').length), cw[i] - 8, h, { z: o.hz || 13, f: 'i6', c: C.mute, a: i ? 'middle' : 'start', lh: 17 }); X += cw[i]; }); y += rh + (o.hh || 0); rows.forEach(function (r, j) { X = x; if (o.hi === j) s += R(x, y, W, rh, C.soft, { r: 6 }); r.forEach(function (v, i) { if (v !== null && v !== undefined && v !== '') s += T(X + 4, y + rh / 2 - 10, cw[i] - 8, v, { z: o.z || 15, f: i ? 'i6' : 'i4', a: i ? 'middle' : 'start', c: o.col ? o.col(j, i) : C.ink, max: 1, lh: 20 }); X += cw[i]; }); y += rh; s += U.L('M' + x + ' ' + y + 'h' + W, C.line, 1); }); U.y = y; return s; };
  /* trend strip */
  K.trend = function (x, y, w, h, hist, lo, hi, col, n) { var s = R(x, y, w, h, '#f8fafc', { r: 8, s: C.line }); if (hist.length > 1) { var a = hist.slice(-n), d = 'M'; a.forEach(function (v, i) { d += (i ? 'L' : '') + (x + 4 + (w - 8) * i / (n - 1)).toFixed(1) + ' ' + (y + h - 4 - (h - 8) * Math.max(0, Math.min(1, (v - lo) / (hi - lo)))).toFixed(1); }); s += U.L(d, col, 2.4); } return s; };
})(window);
