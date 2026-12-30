/* End of the module: test, lab report, close. */
(function () {
  'use strict';
  var U = UI, C = U.C, T = U.T, R = U.R, f = U.f, K = LK, A = 'assets/', G = 'End', GT = 'Test and report', TR = TRAINER, SP = SPLIT, D2 = DUCT;
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function th(n) { return Math.round(n).toLocaleString('en-US'); }
  function trainer(s, fan) { return { pic: 'trainer.jpg', ov: TR.needles(s) + TR.fans(fan === undefined ? 2 : fan, 1) + (s.t1 ? TR.lcds(s) + TR.tags() : '') }; }
  function split(s) { return { pic: 'split.jpg', ov: SP.all(Object.assign({ odb: 30, iwb: 18 }, s), { fan: s.fan !== 0, cover: 1 }) }; }

  function r22() { var v = split({ lo: 1090, hi: 1090, ts: 30, tl: 30, fan: 0 }); v.ov = v.ov.replace(/R-410A/g, 'R-22'); return v; }
  /* every try gets new numbers and a new order of answers */
  function bank() {
    var m = L1M(), w = rnd([190, 200, 210]), cop = rnd([2.6, 2.8, 3.1]), q = Math.round(w * cop / 5) * 5, s = rnd([1.8, 2.1, 2.4]), l = rnd([.6, .7, .9]), p = rnd([[697, 0, 798], [832, 5, 933], [984, 10, 1085]]), sh = rnd([6, 7, 8]), kg = rnd([.9, 1.1, 1.3]), af = rnd([45, 50, 55]), dt = rnd([8, 9, 10]), d = rnd([[27, 21, 18.3], [26, 21, 18.8], [28, 22, 19.3]]);
    var hot = MD.lab3.steady(20, 30, true), lo = MD.p410(hot.Te - 6) - 101, hi = MD.p410(hot.Tc - 7) - 101, humid = MD.lab2.state(.7, 150, 27);
    return [
      { t: '1.1', s: 1, v: trainer({ lo: TR.off().lo, hi: TR.off().hi }, 0), q: 'You must open the electrical cover of this unit. You have pressed Stop. What do you do next?', o: ['Wait two minutes, then open the cover', 'Lock and tag the supply, then test that it is dead', 'Put on gloves, then open the cover', 'Ask a friend to watch the Start button'], a: 1, y: 'Only a locked supply and a test for zero voltage prove that the unit is dead.' },
      { t: '1.1', v: trainer({ lo: m[0].lo, hi: m[0].hi }), q: 'The air flow is ' + af + ' L/s. The air goes in ' + dt + ' K warmer than it comes out. What is the cooling?', a: 1.2 * af * dt, tol: 1.2 * af * dt * .02, u: 'W', d: 0, y: '1.2 × ' + af + ' × ' + dt + ' = ' + f(1.2 * af * dt) + ' W.' },
      { t: '1.1', v: trainer({ lo: m[0].lo, hi: m[0].hi }), q: 'A unit moves ' + q + ' W of heat out of a room. It uses ' + w + ' W of power. What is its COP?', a: q / w, tol: .03, u: '', d: 2, y: 'COP = ' + q + ' / ' + w + ' = ' + f(q / w, 2) + '.' },
      { t: '1.1', v: trainer({ lo: m[1].lo, hi: m[1].hi }, 1), q: 'The filter blocks slowly, so less air crosses the evaporator. What will the gauges and the cooling show?', o: ['Low pressure rises, and cooling falls', 'Low pressure falls, and cooling rises', 'Low pressure falls, and cooling falls', 'Nothing changes until the filter is full'], a: 2, y: 'Less air brings less heat. The refrigerant boils colder, and the unit moves less heat.' },
      { t: '1.2', v: { pic: 'duct.jpg', ov: D2.all({ dbi: 27, wbi: 21, dbo: 14, wbo: 13.2, air: 150 }, 0, 3) + D2.jug(300, false, 0) }, q: 'The sensible load on a coil is ' + f(s, 1) + ' kW. The latent load is ' + f(l, 1) + ' kW. What is the sensible heat ratio?', a: s / (s + l), tol: .012, u: '', d: 2, y: f(s, 1) + ' / (' + f(s, 1) + ' + ' + f(l, 1) + ') = ' + f(s / (s + l), 2) + '.' },
      { t: '1.2', v: { pic: 'duct.jpg', ov: D2.all({ dbi: d[0], wbi: d[1], dbo: 14, wbo: 13.6, air: 150 }, 1, 3) + D2.jug(420, true, 3) }, q: 'Room air has a dew point of ' + d[2] + ' °C. The coil surface is at 11 °C. What happens to the air at the coil?', o: ['It cools, but it keeps its water', 'It cools, and it gains water', 'It cools, and it loses water', 'It loses water, but it does not cool'], a: 2, y: 'The surface is colder than the dew point, so water turns to drops on the coil.' },
      { t: '1.3', v: split({ lo: p[0], hi: 2430, ts: p[1] + sh, tl: 35.2 }), q: 'The low gauge shows ' + p[0] + ' kPa. R-410A boils at ' + p[1] + ' °C at ' + th(p[2]) + ' kPa absolute. What is the superheat? Read the suction pipe.', a: sh, tol: .15, u: 'K', d: 1, y: p[0] + ' + 101 = ' + (p[0] + 101) + ' kPa, so it boils at ' + p[1] + ' °C. ' + f(p[1] + sh, 1) + ' − ' + p[1] + ' = ' + sh + ' K.' },
      { t: '1.3', v: split({ lo: lo, hi: hi, ts: hot.Te - 6 + 23, tl: hot.Tc - 7 - 1.4, iwb: 20 }), q: 'This unit has 23 K of superheat. The target is 11 K. Its subcooling is only 1.4 K. What is the most likely fault?', o: ['Too much refrigerant', 'A blocked liquid line', 'Too little refrigerant', 'Too much heat in the room'], a: 2, y: 'High superheat with low subcooling: there is not enough liquid. Find the leak first.' },
      { t: '1.3', s: 1, v: { pic: 'room.jpg', crop: 1, ov: '' }, q: 'A propane (R-290) unit leaks in a small room. You hear it hiss. What do you do first?', o: ['Switch the unit off at the wall, then open a window', 'Find the hole and close it with tape', 'Turn on a fan to blow the gas away', 'Get everyone out, touch no switch, and call for help'], a: 3, y: 'A spark from a switch or a fan can light the gas. People out first, then the emergency plan.' },
      { t: '1.3', s: 1, v: r22(), q: 'An old R-22 unit must go. A worker wants to open the port and let the gas out. What do you say?', o: ['Go ahead, if we are outdoors', 'Stop. A licensed technician must recover it', 'Go ahead, but do it slowly', 'Go ahead, R-22 does not burn'], a: 1, y: 'R-22 harms the ozone layer and the climate. It goes into a recovery cylinder.' }];
  }
  function L1M() { return [{ lo: 215, hi: 903 }, { lo: 165, hi: 850 }]; }
  /* Answer index stays in this closure. The page does not publish a global answer key. */

  K.add({ id: 'test', g: G, gt: GT, title: 'Module test', render: function (ctx) {
    var m = U.mount(ctx), st = APP.state(), Q, i = 0, pick = -1, shown = false, res, ord;
    function photo(v) { return U.card(K.RX - 4, K.RY - 4, K.RW + 8, K.RH + 8) + (v.crop ? '<svg x="' + K.RX + '" y="' + K.RY + '" width="' + K.RW + '" height="' + K.RH + '" viewBox="1080 470 912 615" preserveAspectRatio="none"><image href="' + A + v.pic + '" x="0" y="0" width="3072" height="1536"/></svg>' : U.img(K.RX, K.RY, K.RW, K.RH, A + v.pic, 14)); }
    function start() { Q = mix(bank()); i = 0; res = []; show(); }
    function show() {
      var q = Q[i]; pick = -1; shown = false; m.g('pic', photo(q.v)); m.g('ov', q.v.ov);
      m.g('q', U.card(788, 2, 480, 518) + T(806, 14, 300, 'QUESTION ' + (i + 1) + ' OF 10', { z: 13, f: 'i7', c: C.acc }) + (q.s ? R(1142, 7, 108, 22, C.bads, { r: 11 }) + T(1142, 9, 108, 'Safety', { z: 13, f: 'i7', c: C.bad, a: 'middle', lh: 18 }) : '') + T(806, 45, 438, q.q, { z: 18, f: 'j7', lh: 25, max: 5 })); m.g('bar', bar());
      if (U.h > 128) U.log.push(['question too long', q.q]);
      ord = q.o ? mix(q.o.map(function (x, k) { return k; })) : null; ans(); go();
      ctx.hint(q.o ? 'Choose an answer, then select Submit.' : 'Type your answer, then select Submit.');
    }
    function bar() { var s = ''; for (var k = 0; k < 10; k++) s += R(806 + k * 45, 34, 40, 4, k < res.length ? (res[k] ? C.ok : C.bad) : k === i ? C.acc : C.line, { r: 2 }); return s; }
    function ans() {
      var q = Q[i];
      if (q.o) m.c('a', ord.map(function (k, n) { return U.B(804, 178 + n * 54, 448, 50, q.o[k], { v: k, z: 16, k: 'lft' + (shown ? (k === q.a ? ' good' : k === pick ? ' wrong' : '') : k === pick ? ' on' : ''), off: shown, cue: 'choose an answer', cl: 'Choose one', pos: 'side', pad: 12 }); }).join(''));
      else if (!m.q('#ti') || !shown) { m.c('a', U.I(804, 212, 170, 56, { id: 'ti', aria: 'Your answer' })); m.g('u', T(988, 226, 260, (q.u ? q.u + ', ' : '') + (q.d ? q.d === 2 ? 'two decimals' : 'one decimal' : 'whole number'), { z: 17, c: C.mute })); }
      if (q.o) m.g('u', '');
    }
    function go() { m.c('go', shown ? U.B(804, 464, 448, 40, i < 9 ? 'Next question' : 'See your result', { k: 'pri', z: 17, cue: i < 9 ? 'next question' : 'see your result', cl: 'Click here', pos: 'below' }) : U.B(804, 464, 448, 40, 'Submit', { k: 'pri', z: 17 })); if (!shown) m.g('fb', ''); }
    function submit() {
      var q = Q[i], ok, v;
      if (q.o) { if (pick < 0) { ctx.toast('Choose an answer first.'); return; } ok = pick === q.a; }
      else { v = U.num(m.q('#ti').value); if (!isFinite(v)) { ctx.toast('Type a number first.'); return; } ok = Math.abs(v - q.a) <= q.tol + 1e-9; m.q('#ti').disabled = true; m.q('#ti').classList.toggle('no', !ok); }
      res[i] = ok; shown = true; if (q.o) ans(); go(); m.g('fb', K.note(804, q.o ? 394 : 300, 448, q.o ? 66 : 76, ok ? 'ok' : 'bad', ok ? 'Correct' : q.o ? 'Not correct' : 'The answer is ' + f(q.a, q.d) + (q.u ? ' ' + q.u : ''), q.y)); m.g('bar', bar());
      ctx.hint(i < 9 ? 'Read the reason, then select Next question.' : 'Select See your result.');
    }
    function result() {
      var n = res.filter(Boolean).length, sf = Q.every(function (q, k) { return !q.s || res[k]; }), ok = n >= 8 && sf, z = st.quiz || {}, best = Math.max(z.s || 0, n);
      st.quiz = { s: ok ? Math.max(z.p ? z.s : 0, n) : z.p ? z.s : best, p: ok || z.p ? 1 : 0, n: (z.n || 0) + 1 }; if (st.quiz.p && window.HVAC) HVAC.mark('m1test'); ctx.save(); try { SCORM.score(st.quiz.p ? Math.max(80, st.quiz.s * 10) : Math.min(n * 10, 70), !!st.quiz.p); } catch (e) {}
      final(n, sf, ok);
    }
    function final(n, sf, ok) {
      ['ov', 'q', 'u', 'fb', 'bar'].forEach(function (k) { m.g(k, ''); }); m.c('a', '');
      var cx = 200, r = 104, L = 2 * Math.PI * r, s = U.card(12, 2, 1256, 518) + '<circle cx="' + cx + '" cy="196" r="' + r + '" fill="none" stroke="' + C.line + '" stroke-width="20"/><circle cx="' + cx + '" cy="196" r="' + r + '" fill="none" stroke="' + (ok ? C.ok : C.warn) + '" stroke-width="20" stroke-linecap="round" stroke-dasharray="' + (L * n / 10).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 ' + cx + ' 196)"/>' + T(cx - 90, 160, 180, n + ' / 10', { z: 42, f: 'j8', a: 'middle', lh: 52 }) + T(40, 322, 320, ok ? 'You passed' : 'Not yet', { z: 26, f: 'j8', a: 'middle', c: ok ? C.ok : C.warn }) + T(40, 362, 320, ok ? 'Every safety question is right.' : !sf && n >= 8 ? 'Your score is high enough, but every safety question must be right.' : 'You need 8 of 10, and every safety question right.', { z: 16, c: C.mute, a: 'middle', lh: 23 });
      if (res) s += Q.map(function (q, k) { var x = 400 + (k % 2) * 428, y = 24 + (k >> 1) * 82; return R(x, y, 418, 74, res[k] ? C.oks : C.bads, { r: 12 }) + (res[k] ? U.tick(x + 26, y + 37, 13) : U.cross(x + 26, y + 37, 13)) + T(x + 50, y + 10, 350, 'Topic ' + q.t + (q.s ? ' · Safety' : ''), { z: 13, f: 'i7', c: q.s ? C.bad : C.mute }) + T(x + 50, y + 30, 356, NM[q.id], { z: 16, f: 'i6', lh: 20, max: 2 }); }).join('');
      m.g('pic', s);
      if (ok) { m.c('go', ''); ctx.done('Select Next to see your lab report.'); } else { m.c('go', U.B(90, 440, 220, 52, 'Try again', { k: 'pri', z: 18, cl: 'Click here' })); ctx.hint('Read what to learn again, then select Try again.'); }
    }
    var NM = ['Lock out before you open a cover', 'Cooling from air flow', 'Coefficient of performance', 'Less air over the coil', 'Sensible heat ratio', 'Dew point and the coil', 'Superheat from gauge pressure', 'Finding a fault from two numbers', 'A leak of a gas that burns', 'Old refrigerant'], bk = bank; bank = function () { var b = bk(); b.forEach(function (q, k) { q.id = k; }); return b; };
    ['pic', 'ov', 'q', 'u', 'fb', 'bar'].forEach(function (k) { m.g(k, ''); }); m.c('a', ''); m.c('go', '');
    m.on('a', 'click', 'button', function (b) { if (shown) return; pick = +b.dataset.v; ans(); ctx.hint('Select Submit, or choose another answer.'); });
    m.on('a', 'keydown', 'input', function (b, e) { if (e.key === 'Enter' && !shown) submit(); });
    m.on('go', 'click', 'button', function (b) { var l = b.dataset.l; if (l === 'Submit') submit(); else if (l === 'Next question') { i++; show(); } else if (l === 'See your result') result(); else start(); });
    if (st.quiz && st.quiz.p) {
      m.g('pic', U.card(12, 2, 1256, 518) + U.tick(640, 170, 56) + T(340, 250, 600, 'You passed this test', { z: 30, f: 'j8', a: 'middle' }) + T(340, 296, 600, 'Your best score is ' + st.quiz.s + ' of 10. You can take it again, and your pass stays.', { z: 18, c: C.mute, a: 'middle', lh: 26 })); m.c('go', U.B(540, 370, 200, 50, 'Take it again', { k: 'line', z: 17 })); ctx.done('Select Next to see your lab report.');
      return;
    }
    m.g('pic', U.card(12, 2, 1256, 518) + T(340, 100, 600, 'Module test', { z: 34, f: 'j8', a: 'middle' }) + [['10', 'questions'], ['8', 'right to pass'], ['3', 'on safety, all right']].map(function (a, k) { var x = 268 + k * 256; return R(x, 190, 232, 150, C.soft, { r: 18 }) + T(x, 208, 232, a[0], { z: 52, f: 'j8', c: k === 2 ? C.bad : C.acc, a: 'middle', lh: 64 }) + T(x, 288, 232, a[1], { z: 18, f: 'i6', a: 'middle' }); }).join('') + T(340, 354, 600, 'You can try again. The numbers change each time.', { z: 17, c: C.mute, a: 'middle' }));
    ctx.hint('Listen first.'); ctx.say('test').then(function () { if (!ctx.is()) return; m.c('go', U.B(540, 426, 200, 54, 'Start the test', { k: 'pri', z: 18, cl: 'Click here' })); ctx.hint('Select Start the test.'); });
  } });

  /* ---------- lab report ---------- */
  function E(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var FN = ['Low', 'Medium', 'High'];
  function parts() {
    var a = L1.rows(), b = L2.rows(), bn = L2.an(b), c = L3.rows(), cn = L3.an(c), st = APP.state(), c3 = C3.room(), e = function (k) { return K.lab(k).n || ''; }, own = function (k) { var r = K.lab(k).r; return r && r.every(Boolean) ? '' : ' (example readings, finish the lab to see yours)'; };
    return [
      { k: 'Lab 1', t: 'Refrigeration trainer, R-134a' + own('l1'), aim: 'How air flow over the evaporator changes the cooling and the COP.', h: ['Fan', 'Air flow, L/s', 'Air in, °C', 'Air out, °C', 'Low, kPa', 'High, kPa', 'Power, W', 'Cooling, W', 'COP'], r: a.map(function (r, i) { var q = L1.q(r); return [FN[i], f(r[0]), f(r[1], 1), f(r[2], 1), f(r[3]), f(r[4]), f(r[8]), f(q), f(q / r[8], 2)]; }), n: 7, x: e('l1'), ch: function () { return chart(PHchart(), 'l1'); }, cap: 'Your cycle at Medium speed' },
      { k: 'Lab 2', t: 'Cooling coil in a duct' + own('l2'), aim: 'How humid air splits the load on the coil into sensible and latent parts.', h: ['Air', 'Dry in, °C', 'Wet in, °C', 'Dry out, °C', 'Wet out, °C', 'Water, mL', 'Total, kW', 'Sensible, kW', 'Latent, kW', 'SHR'], r: b.map(function (r, i) { var q = bn[i]; return [['Drier', 'Humid'][i], f(r[0], 1), f(r[1], 1), f(r[3], 1), f(r[4], 1), f(r[5]), f(q.q, 2), f(q.s, 2), f(q.l, 2), f(q.shr, 2)]; }), n: 6, x: e('l2'), ch: function () { return chart(PSYchart(), 'l2'); }, cap: 'Your air on the psychrometric chart' },
      { k: 'Lab 3', t: 'Running air conditioner, R-410A' + own('l3'), aim: 'How superheat and subcooling change with the indoor load.', h: ['Wet bulb, °C', 'Low, kPa', 'High, kPa', 'Suction, °C', 'Liquid, °C', 'Boils, °C', 'Condenses, °C', 'Superheat, K', 'Subcooling, K'], r: c.map(function (r, i) { var q = cn[i]; return [q.w, f(r[0]), f(r[1]), f(r[2], 1), f(r[3], 1), f(q.te, 1), f(q.tc, 1), f(q.sh, 1), f(q.sc, 1)]; }), n: 5, x: e('l3'), ch: function () { return chart(SHchart(), 'l3'); }, cap: 'Your superheat against load' },
      { k: 'Classroom', t: 'Choice of unit, ' + c3.a + ' m² classroom', aim: 'Your choice: ' + (c3.p === undefined ? 'none yet' : C3.ch[c3.p].n) + '.', h: ['Unit', 'Safety group', 'Charge, kg', 'Largest charge, kg', 'Climate effect, kg CO2'], r: C3.ch.map(function (r) { return [r.n, r.s, r.kg, r.l ? f(C3.big(r.l, c3.a), 2) : '–', th(r.kg * r.g)]; }), n: 3, x: c3.n || '', ch: null, cap: 'Module test: ' + (st.quiz ? st.quiz.s + ' of 10, ' + (st.quiz.p ? 'passed' : 'not passed yet') : 'not taken'), cc: st.quiz && st.quiz.p ? C.ok : C.warn }];
  }
  function chart(ch, k) {
    var P = [], s = ch.svg, a;
    if (k === 'l1') { var c = L1.cyc(); a = [[c.h[0], c.pl], [c.h[1], c.ph], [c.h[2], c.ph], [c.h[3], c.pl]]; P = a.map(function (q) { return ch.to(q[0], q[1]); }); s += '<path d="M' + P.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z" fill="rgba(29,78,216,.10)" stroke="#0f172a" stroke-width="3.5"/>'; }
    if (k === 'l2') { L2.an(L2.rows()).forEach(function (r) { [r.a, r.b].forEach(function (q) { P.push(ch.to(q.t, q.w)); }); }); [0, 2].forEach(function (i) { s += U.L('M' + P[i].map(function (v) { return v.toFixed(1); }).join(' ') + 'L' + P[i + 1].map(function (v) { return v.toFixed(1); }).join(' '), i ? C.hot : C.warm, 4); }); }
    if (k === 'l3') { P = L3.an(L3.rows()).map(function (q) { return ch.to(q.w, q.sh); }); s += U.L('M' + P.map(function (p) { return p.map(function (v) { return v.toFixed(1); }).join(' '); }).join('L'), C.acc, 4); }
    return s + P.map(function (p, i) { return U.dot(p[0], p[1], 12, i + 1, C.acc); }).join('');
  }
  function sheet(name) {
    var P = parts(), css = 'body{font:14px/1.5 Arial,sans-serif;color:#0f172a;margin:28px}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:26px 0 4px;color:#1d4ed8}table{border-collapse:collapse;width:100%;margin:8px 0}td,th{border:1px solid #cbd5e1;padding:5px 6px;text-align:center;font-size:12.5px}th{background:#eef4ff}.x{border-left:4px solid #1d4ed8;padding:4px 12px;margin:8px 0;white-space:pre-wrap}.s{break-inside:avoid}.w{border:1px solid #94a3b8;height:120px;margin:6px 0}svg{width:100%;max-width:640px;height:auto;display:block}small{color:#475569}';
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>HVAC Module 1 lab report</title><style>' + css + '</style></head><body><h1>HVAC Fundamentals, Module 1: lab report</h1><p>Name: <b>' + (E(name) || '______________________________') + '</b> &nbsp; Date: ' + new Date().toLocaleDateString('en-GB') + '</p><small>The readings in Labs 1 to 3 come from simulations. They are your own readings, as you typed them, unless a title says example readings.</small>' +
      P.map(function (p) { return '<div class="s"><h2>' + E(p.k + ': ' + p.t) + '</h2><p>' + E(p.aim) + '</p><table><tr>' + p.h.map(function (h) { return '<th>' + E(h) + '</th>'; }).join('') + '</tr>' + p.r.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + E(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' + (p.ch ? '<svg viewBox="0 0 880 520">' + p.ch() + '</svg><small>' + E(p.cap) + '</small>' : '<p><b>' + E(p.cap) + '</b></p>') + '<p><b>My explanation</b></p><div class="x">' + (E(p.x) || 'Not written yet.') + '</div></div>'; }).join('') +
      '<div class="s"><h2>Real labs</h2><p>Home activities: add your tables from topics 1.1, 1.2 and 1.3.</p><div class="w"></div><p>Supervised labs: add your real readings, with date and unit.</p><div class="w"></div></div></body></html>';
  }
  window.REPORT = { parts: parts, sheet: sheet };
  K.add({ id: 'report', g: G, title: 'Your lab report', render: function (ctx) {
    var m = U.mount(ctx), P = parts(), cur = 0, nm = ''; try { nm = (SCORM.get('cmi.core.student_name') || '').split(',').reverse().join(' ').trim(); } catch (e) {}
    m.g('h', U.head('LAB REPORT', 'Your own readings, on one report'));
    function tabs() { m.c('t', P.map(function (p, i) { return U.B(16 + i * 150, 78, 140, 44, p.k, { v: i, k: 'tab' + (i === cur ? ' on' : ''), z: 16 }); }).join('')); }
    function body() {
      var p = P[cur], w = 1216, n = p.h.length, fw = p.h.map(function (h) { return Math.max(U.tw(h.split(', ')[0], 13, 'i6') + 16, 60); }), k = (w - 0) / fw.reduce(function (a, b) { return a + b; }, 0), cw = fw.map(function (q) { return q * k; }), RH = 27;
      var s = U.card(16, 130, 1248, 386) + T(34, 142, 1200, p.t, { z: 18, f: 'j7' }) + K.table(32, 172, cw, RH, p.h.map(function (h) { return h.replace(', ', '\n'); }), p.r, { z: 15, hz: 13, hh: 6 }), y = 172 + 46 + p.r.length * RH + 10;
      if (p.ch) { var H = 506 - y, W = H / 520 * 880; s += '<svg x="32" y="' + y + '" width="' + W.toFixed(1) + '" height="' + H + '" viewBox="0 0 880 520">' + p.ch() + '</svg>'; var X = 32 + W + 24; s += T(X, y + 4, 1240 - X, 'Your explanation', { z: 14, f: 'i7', c: C.acc }) + T(X, y + 28, 1240 - X, p.x || 'Not written yet.', { z: 16, lh: 23, max: 7 }); }
      else s += T(34, y + 14, 1200, p.aim, { z: 17, f: 'j7' }) + T(34, y + 46, 1200, p.x || 'Not written yet.', { z: 16, lh: 24, max: 4 }) + T(34, 476, 1200, p.cap, { z: 17, f: 'i7', c: p.cc });
      m.g('b', s);
    }
    m.c('p', U.B(1034, 78, 230, 44, 'Print or save', { k: 'pri', z: 17, cue: 'print or save', cl: 'Click here' }));
    tabs(); body();
    m.on('t', 'click', 'button', function (b) { cur = +b.dataset.v; tabs(); body(); });
    m.on('p', 'click', 'button', function () {
      var h = sheet(nm), w = null; try { w = window.open('', '_blank'); } catch (e) {}
      if (w && w.document) { w.document.write(h); w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 400); }
      else { try { var l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([h], { type: 'text/html' })); l.download = 'HVAC-Module-1-lab-report.html'; document.body.appendChild(l); l.click(); l.remove(); ctx.toast('Your report is saved as a file. Open it to print.'); } catch (e) { ctx.toast('This window cannot print. Open the module in its own tab.'); } }
      ctx.done();
    });
    ctx.hint('Listen first.'); ctx.say('report').then(function () { if (ctx.is()) ctx.hint('Look at your report, then select Print or save.'); });
  } });

  K.add({ id: 'end', g: G, title: 'Module complete', render: function (ctx) {
    var m = U.mount(ctx), st = APP.state(), a = L1.rows(), c = L3.an(L3.rows()), b = L2.an(L2.rows());
    m.g('bg', U.img(0, 0, 1280, 584, A + 'split.jpg', 0) + R(0, 0, 1280, 584, '#f6f8fb', { r: 0, op: .5 }) + R(56, 40, 700, 400, '#fff', { r: 24, op: .97 }) + T(92, 66, 600, 'Module 1 complete', { z: 32, f: 'j8' }) + T(92, 116, 620, 'What you proved with your own readings', { z: 18, c: C.mute }));
    m.g('l', [['More air over the coil raised the COP from ' + f(L1.q(a[0]) / a[0][8], 2) + ' to ' + f(L1.q(a[2]) / a[2][8], 2) + '.'], ['Humid air moved the sensible heat ratio from ' + f(b[0].shr, 2) + ' to ' + f(b[1].shr, 2) + '.'], ['More load raised the superheat from ' + f(c[0].sh, 1) + ' to ' + f(c[4].sh, 1) + ' K.'], ['You scored ' + (st.quiz ? st.quiz.s : 0) + ' of 10 in the module test.']].map(function (t, i) { var y = 160 + i * 56; return U.tick(110, y + 18, 15) + T(138, y + 5, 590, t[0], { z: 19, f: 'i6' }); }).join('') + T(92, 396, 620, 'Module 1 badge: cooling systems, earned.', { z: 18, f: 'j7', c: C.ok }));
    m.g('c', R(56, 458, 1168, 58, '#fff', { r: 14, op: .95 }) + T(76, 466, 1130, 'Voice: Kyutai Pocket TTS (CC BY 4.0), with a speaker from the VCTK Corpus (CC BY 4.0). Refrigerant properties: CoolProp. GWP values: IPCC Fourth Assessment Report (AR4), 100-year. Labs are simulations for teaching. Follow local law and the maker’s manual on real equipment.', { z: 14, c: C.mute, lh: 20 }));
    m.c('map', U.B(790, 300, 400, 52, 'Open course map', { k: 'pri', z: 18 }));
    m.on('map', 'click', 'button', function () { if (window.HVACMAP) HVACMAP.open(); });
    ctx.hint('Listen first.'); ctx.say('end').then(function () { if (ctx.is()) ctx.done(); });
  } });
})();
