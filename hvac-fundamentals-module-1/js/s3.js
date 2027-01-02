/* Topic 1.3: refrigerants and system operation. */
(function () {
  'use strict';
  var U = UI, C = U.C, T = U.T, R = U.R, f = U.f, K = LK, A = 'assets/', SP = RIG.split, G = '1.3', GT = 'Refrigerants and system operation', COLD = C.cold, ATM = 101;
  var KL = 'LAB 3 · RUNNING AIR CONDITIONER', LO = MD.lab3.loads, SETS = LO.map(function (t) { return t + ' °C'; });

  K.film({ id: 't3_see', g: G, gt: GT, title: 'See it: the refrigerant boils', k: 'SEE IT', head: 'Inside the evaporator pipe', vo: 't3_see', src: A + 'boil', alt: 'View through a clear evaporator pipe. Blue liquid enters on the left, boils with many bubbles, and is all vapour on the right.', h: 72,
    steps: [{ s: 0, t: 'A clear pipe', d: 'We look inside the evaporator.', c: C.acc }, { s: 1, t: 'Liquid in', d: 'Cold liquid comes in here.', c: COLD, at: [7, 47, 118, 210] }, { s: 2, t: 'It boils', d: 'Room heat makes bubbles.', c: C.warm, at: [40, 48, 420, 210] }, { s: 3, t: 'Same temperature', d: 'It hardly changes during boiling.', c: C.acc, at: [40, 48, 420, 210] }, { s: 4, t: 'Last drop', d: 'All the liquid is gone.', c: C.hot, at: [88, 58, 130, 120] }, { s: 5, t: 'Superheat', d: 'Only now does the vapour warm up.', c: C.hot, at: [95, 46, 86, 210] }] });

  /* ---------- Explore: five refrigerants side by side ---------- */
  var RF = window.REFS = [
    { n: 'R-22', s: 'A1', g: 1810, p: 1534, c: '#64748b', t: 'It cools well, but it harms the ozone layer. New equipment does not use it.' },
    { n: 'R-410A', s: 'A1', g: 2088, p: 2419, c: '#db2777', t: 'It does not burn, but it warms the climate more than the other four. Many split units use it.' },
    { n: 'R-32', s: 'A2L', g: 675, p: 2478, c: '#2563eb', t: 'About one third of the climate effect of R-410A. It is hard to light, but it can burn.' },
    { n: 'R-454B', s: 'A2L', g: 465, p: 2313, c: '#0891b2', t: 'A blend that contains R-32. It is made for new units in place of R-410A.' },
    { n: 'R-290', s: 'A3', g: 3, p: 1369, c: '#15803d', t: 'This is propane. Almost no climate effect, but it burns easily. The charge must be small.' }];
  K.add({ id: 't3_ref', g: G, title: 'Explore it: compare five refrigerants', render: function (ctx) {
    var m = U.mount(ctx), seen = {}, cur = -1, an = 0, tm = null, ORD = [];
    m.g('bg', U.card(12, 2, 1256, 518) + T(32, 16, 700, 'EXPLORE IT', { z: 13, f: 'i7', c: C.acc }) + T(32, 34, 900, 'Safety first, then the climate', { z: 23, f: 'j8' }));
    var X = 32, Y = 138, CW = [150, 150], RH = 62, ROW = [['3', 'Burns easily'], ['2', 'Burns'], ['2L', 'Hard to light'], ['1', 'No flame']];
    function grid() {
      var s = T(X, 78, 400, 'Safety group', { z: 17, f: 'j7' }) + T(X + 116, 106, CW[0], 'A: less toxic', { z: 14, f: 'i6', a: 'middle', c: C.mute }) + T(X + 116 + CW[0] + 6, 106, CW[1], 'B: more toxic', { z: 14, f: 'i6', a: 'middle', c: C.mute });
      ROW.forEach(function (r, i) { var y = Y + i * (RH + 6); s += T(X, y + 10, 110, r[0], { z: 18, f: 'j8' }) + T(X, y + 34, 112, r[1], { z: 14, c: C.mute }); [0, 1].forEach(function (j) { s += R(X + 116 + j * (CW[0] + 6), y, CW[j], RH, [['#fee2e2', '#fecaca'], ['#ffedd5', '#fed7aa'], ['#fef9c3', '#fef08a'], ['#dcfce7', '#fef9c3']][i][j], { r: 10 }) + T(X + 116 + j * (CW[0] + 6) + 8, y + 4, 40, 'AB'[j] + r[0], { z: 13, f: 'i7', c: '#475569' }); }); });
      var at = { A1: 3, A2L: 2, A3: 0 }, n = {}; ORD.forEach(function (i) { var r = RF[i], y = Y + at[r.s] * (RH + 6), k = n[r.s] = (n[r.s] || 0) + 1; s += pill(X + 156, y + (r.s === 'A3' ? 19 : k === 1 ? 5 : 34), r, i === cur); });
      m.g('grid', s);
    }
    function pill(x, y, r, on) { return R(x, y, 100, 25, r.c, { r: 12, s: on ? C.ink : r.c, sw: on ? 2.5 : 1 }) + T(x, y + 3, 100, r.n, { z: 14, f: 'i7', c: '#fff', a: 'middle', lh: 18 }); }
    function bars() {
      var x = 520, w = 420, s = T(x, 78, 420, 'Climate effect (GWP, 100 years)', { z: 17, f: 'j7' }) + T(x, 106, 440, 'IPCC AR4, 100-year GWP. Warming from 1 kg, compared with 1 kg of CO2.', { z: 14, c: C.mute });
      RF.forEach(function (r, i) { var y = Y + i * 54, on = seen[i], L = Math.max(3, r.g / 2088 * (w - 130)) * (i === cur ? an : 1); s += T(x, y + 9, 66, r.n, { z: 15, f: 'i7', c: on ? C.ink : C.dim }) + R(x + 72, y, w - 72, 38, C.panel, { r: 8 }); if (on) s += R(x + 72, y, L.toFixed(1), 38, r.c, { r: 8 }) + (i !== cur || an >= 1 ? T(x + 80 + L, y + 9, 60, r.g.toLocaleString('en-US'), { z: 15, f: 'i7' }) : ''); });
      m.g('bars', s);
    }
    function info() {
      var r = RF[cur], x = 968, s = R(x, 78, 284, 330, C.panel, { r: 14 });
      if (!r) s += T(x + 20, 200, 244, 'Tap a refrigerant below.', { z: 19, f: 'j7', a: 'middle', c: C.mute, lh: 27 });
      else s += T(x + 20, 92, 244, r.n, { z: 26, f: 'j8', c: r.c }) + T(x + 20, 132, 244, 'Safety group ' + r.s, { z: 17, f: 'i7' }) + T(x + 20, 162, 244, r.t, { z: 17, lh: 25 }) + T(x + 20, 338, 244, 'Pressure at 40 °C', { z: 14, c: C.mute }) + T(x + 20, 358, 244, r.p.toLocaleString('en-US') + ' kPa absolute', { z: 17, f: 'i7' });
      m.g('info', s);
    }
    function btns() { m.c('b', RF.map(function (r, i) { return U.B(32 + i * 246, 434, 236, 56, r.n, { v: i, k: i === cur ? 'on' : seen[i] ? 'seen' : '', z: 19, cue: r.n.toLowerCase(), cl: 'Tap here' }); }).join('')); }
    function all() { grid(); bars(); info(); btns(); }
    function hint() { var i = 0; while (i < 5 && seen[i]) i++; if (i < 5) ctx.hint('Tap ' + RF[i].n + '.'); else ctx.done(); }
    all(); m.on('b', 'click', 'button', function (b) { cur = +b.dataset.v; if (!seen[cur]) { seen[cur] = 1; ORD.push(cur); } an = 0; clearInterval(tm); tm = setInterval(function () { an = Math.min(1, an + .08); bars(); if (an >= 1) clearInterval(tm); }, 40); all(); hint(); });
    ctx.onLeave(function () { clearInterval(tm); }); ctx.hint('Listen first.'); ctx.say('ref3').then(function () { if (ctx.is()) hint(); });
  } });

  K.ar({ id: 't3_ar', g: G, title: 'Explore it: the gauge set in AR', vo: 'ar3', head: 'Your gauge set in 3D', glb: 'gauges.glb', img: 'gauges.jpg', orbit: '0deg 86deg 1.1m', alt: '3D model of a refrigeration gauge set with a blue low side gauge, a red high side gauge, two hand valves and three hoses.', parts: GAUGE.parts,
    qs: [{ q: 'Which gauge shows the pressure in the evaporator?', a: 0, y: 'Blue is always the low side.' }, { q: 'Which gauge can show 2,500 kPa safely?', a: 1, y: 'Red is the high side. Its scale goes to 5,000 kPa.' }, { q: 'Which hose goes to a vacuum pump or a recovery machine?', a: 4, y: 'The yellow hose is for service. In this lab it stays closed.' }, { q: 'Which valve would let high pressure into the yellow hose?', a: 3, y: 'Keep the red valve closed while the unit runs.' }] });

  /* ---------- the unit: moving parts drawn on the 3D picture ---------- */
  var gr = K.RW * (SP.loE[0] - SP.lo[0]) / 100, PPE = [91, 88], HB = [63.1, 44.5], HR = [92.6, 44.5];
  function tag(x, y, t) { var w = U.tw(t, 12, 'i7') + 14; return R(x - w / 2, y, w, 18, '#fff', { r: 9, s: C.line, sw: 1 }) + T(x - w / 2, y, w, t, { z: 12, f: 'i7', a: 'middle', lh: 18 }); }
  var D3 = window.SPLIT = {
    all: function (s, o) {
      o = o || {}; var a = K.px(SP.lo), b = K.px(SP.hi), q = U.needle(a[0], a[1], gr * .95, Math.min(1800, s.lo), 1800) + U.needle(b[0], b[1], gr * .95, s.hi, 5000), L = function (k, w, h, t, z) { var p = K.px(SP[k]); q += U.lcd(p[0], p[1], w, h, t, z); };
      L('ts', 68, 21, f(s.ts, 1), 15); L('tl', 68, 21, f(s.tl, 1), 15); L('odb', 96, 36, f(s.odb, 1), 21); L('iwb', 96, 36, f(s.iwb, 1), 21);
      var p = K.px([13.97, 0])[0], r = K.px([30.24, 0])[0], t = K.px([47.65, 0])[0]; q += tag(p, 33, 'Outdoor air, °C') + tag(r, 33, 'Indoor wet bulb, °C') + tag(t, 106, 'Suction pipe, °C') + tag(t, 208, 'Liquid pipe, °C');
      var u = K.px([42.2, 53]); q += T(u[0] - 32, u[1], 64, 'R-410A', { z: 13, f: 'i7', a: 'middle', lh: 17 }) + T(u[0] - 32, u[1] + 20, 64, 'Fixed', { z: 12, a: 'middle', lh: 15, c: C.mute }) + T(u[0] - 32, u[1] + 35, 64, 'orifice', { z: 12, a: 'middle', lh: 15, c: C.mute });
      if (o.fan) { var F = K.px(SP.fan); q += K.fans([[F[0], F[1], 94, 'v2']]); }
      if (o.cover) { var c = K.px(SP.cs); q += R(c[0] - 14, c[1] - 26, 32, 52, '#334155', { r: 8, s: '#94a3b8', sw: 1.5 }) + U.L('M' + (c[0] - 14) + ' ' + (c[1] - 10) + 'h32M' + (c[0] - 14) + ' ' + (c[1] + 10) + 'h32', '#94a3b8', 2); }
      return q;
    },
    wheel: function (p, open) { var a = K.px(p); return tag(a[0], a[1] + 18, open ? 'Open' : 'Closed'); },
    ppe: function (on) { var p = K.px(PPE), x = p[0], y = p[1]; return R(x - 40, y - 34, 80, 62, '#fff', { r: 12, s: on ? C.ok : C.line }) + '<g transform="translate(' + (x - 28) + ' ' + (y - 22) + ')"><rect x="0" y="0" width="25" height="17" rx="8" fill="#bfe3ff" stroke="#1e3a5f" stroke-width="3"/><rect x="31" y="0" width="25" height="17" rx="8" fill="#bfe3ff" stroke="#1e3a5f" stroke-width="3"/><path d="M25 7h6" stroke="#1e3a5f" stroke-width="3"/><path d="M14 44v-10c0-3 5-3 5 0v-6c0-3 5-3 5 0v-2c0-3 5-3 5 0v2c0-3 5-3 5 0v9l4-4c3-2 5 1 3 3l-7 10z" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/></g>'; }
  };

  /* ---------- LAB 3 ---------- */
  K.tabs({ id: 'l3_method', g: G, title: 'Lab 3: read the method', k: KL, head: 'What do superheat and subcooling tell you?', vo: 'l3_method', pic: A + 'split.jpg', cap: 'Split air conditioner with a gauge set and a clamp thermometer', go: 'Select Next to set up the gauges.', start: 'Open each tab above. Read before you start.', tabs: [
    { t: 'Aim', h: 'What you will find out', p: ['Superheat: how much warmer the vapour is than its boiling temperature.', 'Subcooling: how much colder the liquid is than its condensing temperature.', 'You will measure both on a running unit at five indoor loads.'], li: ['Independent variable: indoor wet bulb temperature', 'Measured: two pressures and two pipe temperatures', 'Kept the same: outdoor air and refrigerant charge'], gap: 8 },
    { t: 'Equipment', h: 'What you will use', li: ['Split air conditioner with R-410A and a fixed orifice', 'Low side gauge, 0 to 1,800 kPa. High side gauge, 0 to 5,000 kPa', 'Two clamp thermometers, on the suction pipe and the liquid pipe', 'Foam to cover the clamp', 'Test room panel: outdoor air and indoor wet bulb', 'Pressure and temperature table for R-410A'] },
    { t: 'Steps', h: 'What you will do', li: ['Zero the gauges, close both hand valves, and cover the clamp.', 'Open the service ports. Run the unit for 15 minutes.', 'At each load, wait until every trend line is flat.', 'Read both gauges and both pipe temperatures.', 'Find superheat and subcooling. Plot superheat against load.'], gap: 8 },
    { t: 'Safety', h: 'In a real lab', li: ['Wear goggles and gloves. Liquid refrigerant freezes skin and eyes.', 'Only a trained person connects or removes the hoses.', 'Never let refrigerant out into the air. In many countries it is against the law.', 'Keep clothes and hoses away from the outdoor fan.'], c: C.bad, warn: ['Stop and call the supervisor', 'if a hose hisses, or the high gauge goes above 4,000 kPa.'] }] });

  var STAND = Math.round(MD.p410(30) - ATM), OFF = 60;
  K.setup({ id: 'l3_setup', g: G, lab: 'l3', title: 'Lab 3: set up the gauges', k: KL, unit: 'unit', vo: 'l3_setup', pic: A + 'split.jpg', co: SP, tip: 'Tap each item on the picture. You can press Start at any time, but a missed check has a result.',
    checks: [{ id: 'ppe', n: 'Goggles and gloves', t: 'Put on goggles and gloves', d: 'Your eyes and hands are protected.', at: [PPE, 84, 66, 0, -3] }, { id: 'zero', n: 'Gauge zero', t: 'Zero both gauges', d: 'There was no pressure, but the low gauge showed ' + OFF + ' kPa. Now both needles stand at 0.', at: [[77.99, 30.38], 192, 92] }, { id: 'val', n: 'Hand valves', t: 'Close both hand valves', d: 'The two sides are now separate.', at: [[77.9, 44.5], 252, 42] }, { id: 'cov', n: 'Clamp cover', t: 'Cover the clamp with foam', d: 'The clamp now feels the pipe and not the warm air.', at: ['cs', 58, 58] }, { id: 'port', n: 'Service ports', t: 'Open both service ports', d: 'Your supervisor connected the hoses. The gauges now show the pressure in the unit.', at: [[50.9, 77.3], 54, 88, 2, 8] }],
    faults: [{ id: 'ppe', t: 'The supervisor stops you', d: 'No goggles or gloves, no start. Liquid refrigerant boils at about −51 °C in open air. It can freeze an eye.' }, { id: 'port', t: 'Both gauges stay at zero', d: 'The unit runs, but its pressure cannot reach the gauges. Open the service ports.' }, { id: 'val', t: 'The two needles meet', d: 'With the hand valves open, high pressure gas runs through the gauge set to the low side. You cannot read either side.' }, { id: 'zero', t: 'The low gauge reads too high', d: 'It showed ' + OFF + ' kPa before there was any pressure. Every low reading would be ' + OFF + ' kPa wrong, about 2 K of superheat.' }, { id: 'cov', t: 'The clamp reads too warm', d: 'It also feels the outdoor air, so it shows 4.5 K too much. You would think the unit is short of refrigerant.' }],
    win: 'The unit ran for 15 minutes. The low side fell, the high side rose, and the suction pipe got cold.',
    over: function (d, r) {
      var u = r ? r.t : 0, e = d.zero ? 0 : OFF, g = MD.lab3.steady(14, 30, !!d.cov), pl = MD.p410(g.Te) - ATM, ph = MD.p410(g.Tc) - ATM, s = { lo: e, hi: 0, ts: 30, tl: 30, odb: 30, iwb: 14 };
      if (d.port) { s.lo = STAND + e; s.hi = STAND; }
      if (r) { s.ts = 30 + (g.ts - 30) * u; s.tl = 30 + (g.tl - 30) * u; if (d.port) { if (d.val) { s.lo = STAND + (pl - STAND) * u + e; s.hi = STAND + (ph - STAND) * u; } else { s.lo = STAND - 150 * u + e; s.hi = STAND - 130 * u; } } if (r.bad === 'ppe') { s.lo = d.port ? STAND + e : e; s.hi = d.port ? STAND : 0; s.ts = s.tl = 30; } }
      return D3.all(s, { fan: r && r.bad !== 'ppe', cover: d.cov }) + D3.wheel(HB, !d.val) + D3.wheel(HR, !d.val) + D3.ppe(d.ppe);
    } });

  var IN = [
    { k: 'lo', n: 'Low side gauge', h: 'Low\nkPa', u: 'kPa', c: 'lo', tol: 16, dial: [1800, 300, 50, C.lo, 'LOW'], tip: 'Each small mark is 50 kPa. Read between the marks.', w: [88, 88] },
    { k: 'hi', n: 'High side gauge', h: 'High\nkPa', u: 'kPa', c: 'hi', tol: 34, dial: [5000, 1000, 100, C.hi, 'HIGH'], tip: 'Each small mark is 100 kPa. Read between the marks.', w: [88, 88] },
    { k: 'ts', n: 'Suction pipe', h: 'Suction\n°C', u: '°C', d: 1, tol: .11, tip: 'Type the number on the display, with one decimal.', xy: [K.px(SP.ts)[0], 149], w: [116, 33], cp: 'left' },
    { k: 'tl', n: 'Liquid pipe', h: 'Liquid\n°C', u: '°C', d: 1, tol: .11, tip: 'Type the number on the display, with one decimal.', xy: [K.px(SP.tl)[0], 184], w: [116, 33], cp: 'left' }];
  function goal3(i, rec) { var g = MD.lab3.steady(LO[i], rec.z[0], true); return { lo: MD.p410(g.Te + rec.z[1 + i]) - ATM, hi: MD.p410(g.Tc) - ATM, ts: g.ts, tl: g.tl, odb: rec.z[0], iwb: LO[i] }; }
  K.run({ id: 'l3_run', g: G, lab: 'l3', title: 'Lab 3: take your readings', vo: 'l3_run', pic: A + 'split.jpg', co: SP, sets: SETS, c0: 'Indoor wet bulb', cw: [128, 84, 84, 84, 84], rh: 24, th: 52, ins: IN, go: 'Select Next to work out your results.',
    init: function (r) { if (!r.z) { r.z = [+(29.4 + Math.random() * 1.2).toFixed(1)]; LO.forEach(function () { r.z.push(+((Math.random() - .5) * .5).toFixed(2)); }); } }, goal: goal3,
    from: function (g) { return { lo: g.lo + 110, hi: g.hi - 320, ts: g.ts + 6, tl: g.tl - 4, odb: g.odb, iwb: g.iwb }; },
    tau: { lo: 26, hi: 34, ts: 44, tl: 36, iwb: 12 }, drift: [['lo', 9, 'low side', 'kPa', 0], ['hi', 25, 'high side', 'kPa', 0], ['ts', .35, 'suction pipe', 'K', 1], ['tl', .35, 'liquid pipe', 'K', 1]],
    trend: [['Low side', 'lo', 650, 1080, C.lo], ['High side', 'hi', 2050, 2700, C.hi], ['Suction', 'ts', 0, 28, COLD], ['Liquid', 'tl', 28, 42, C.warm]],
    next: { xy: [K.px(SP.iwb)[0], 91], w: [128, 66], cp: 'side', n: 'Indoor wet bulb panel', say: function (i) { return 'Tap the indoor wet bulb panel to set ' + SETS[i] + '.'; } }, oneD: 'Now set the next load.', allD: 'You have all five rows.',
    over: function (s) { return D3.all(s, { fan: 1, cover: 1 }); } });

  function L3() { var r = K.lab('l3'); if (!(r.r && r.r.every(Boolean))) return [[755, 2390, 3.8, 34], [805, 2430, 8.7, 35], [860, 2475, 13.6, 36], [915, 2515, 18.5, 37.1], [975, 2560, 23.4, 38]]; return r.r; }
  function an(D) { return D.map(function (r, i) { var pl = r[0] + ATM, ph = r[1] + ATM, te = MD.T410(pl), tc = MD.T410(ph); return { w: LO[i], pl: pl, ph: ph, te: te, tc: tc, ts: r[2], tl: r[3], sh: r[2] - te, sc: tc - r[3] }; }); }
  function target(w) { var z = (K.lab('l3').z || [30])[0]; return (3 * (w * 1.8 + 32) - 80 - (z * 1.8 + 32)) / 2 / 1.8; }
  window.L3 = { rows: L3, an: an, target: target };
  function row(p) { var t = HD.r410, i = 0; while (i < t.length - 2 && p > t[i + 1][1]) i++; return i; }
  function interp(p) { var t = HD.r410, i = row(p); return t[i][0] + ' + 5 × (' + f(p) + ' − ' + t[i][1] + ') / (' + t[i + 1][1] + ' − ' + t[i][1] + ')'; }
  K.calc({ id: 'l3_calc', g: G, title: 'Lab 3: superheat and subcooling', k: KL, head: 'From pressure to superheat', vo: 'l3_calc', data: L3,
    fields: function (D) { var c = an(D), a = c[0], b = c[4]; return [
      { n: '14 °C: low side, absolute', hn: 'the absolute low pressure', u: 'kPa', d: 0, a: a.pl, tol: 1.1, fm: 'Absolute pressure = gauge pressure + pressure of the air, 101 kPa.', sub: f(D[0][0]) + ' + 101', save: null },
      { n: '14 °C: boiling temperature', hn: 'the boiling temperature', u: '°C', d: 1, a: a.te, tol: .35, fm: 'Find the two rows in the table around ' + f(a.pl) + ' kPa. Then go the same part of the way between them.', w: 'Your answer must lie between ' + HD.r410[row(a.pl)][0] + ' and ' + HD.r410[row(a.pl) + 1][0] + ' °C.', sub: interp(a.pl), p: a.pl },
      { n: '14 °C: superheat', hn: 'the superheat', u: 'K', d: 1, a: a.sh, tol: .4, fm: 'Superheat = suction pipe temperature − boiling temperature.', sub: f(a.ts, 1) + ' − ' + f(a.te, 1) },
      { n: '14 °C: high side, absolute', hn: 'the absolute high pressure', u: 'kPa', d: 0, a: a.ph, tol: 1.1, fm: 'Absolute pressure = gauge pressure + 101 kPa.', sub: f(D[0][1]) + ' + 101' },
      { n: '14 °C: condensing temperature', hn: 'the condensing temperature', u: '°C', d: 1, a: a.tc, tol: .35, fm: 'Use the table again, this time around ' + f(a.ph) + ' kPa.', w: 'Your answer must lie between ' + HD.r410[row(a.ph)][0] + ' and ' + HD.r410[row(a.ph) + 1][0] + ' °C.', sub: interp(a.ph), p: a.ph },
      { n: '14 °C: subcooling', hn: 'the subcooling', u: 'K', d: 1, a: a.sc, tol: .4, fm: 'Subcooling = condensing temperature − liquid pipe temperature.', sub: f(a.tc, 1) + ' − ' + f(a.tl, 1) },
      { n: '22 °C: superheat', hn: 'the superheat at 22 °C', u: 'K', d: 1, a: b.sh, tol: .5, ft: 'On your own', fm: 'Do the same three steps for the highest load.', w: 'Add 101 to ' + f(D[4][0]) + ' kPa. Find the boiling temperature. Then subtract it from ' + f(b.ts, 1) + ' °C.', sub: 'Boiling temperature is ' + f(b.te, 1) + ' °C, so ' + f(b.ts, 1) + ' − ' + f(b.te, 1), p: b.pl },
      { n: '22 °C: subcooling', hn: 'the subcooling at 22 °C', u: 'K', d: 1, a: b.sc, tol: .5, ft: 'On your own', fm: 'Do the same three steps on the high side.', w: 'Add 101 to ' + f(D[4][1]) + ' kPa. Find the condensing temperature. Then subtract ' + f(b.tl, 1) + ' °C.', sub: 'Condensing temperature is ' + f(b.tc, 1) + ' °C, so ' + f(b.tc, 1) + ' − ' + f(b.tl, 1), p: b.ph }]; },
    left: function (D, x, y, w, q) {
      var c = an(D), t = HD.r410, cw = [150, 90, 90, 95, 95];
      if (!q) return T(x + 20, y + 14, w - 40, 'All five loads', { z: 17, f: 'j7' }) + K.table(x + 20, y + 44, [160, 90, 90, 90, 90], 40, ['Indoor wet bulb', 'Boils\n°C', 'Condenses\n°C', 'Superheat\nK', 'Subcooling\nK'], c.map(function (a) { return [a.w + ' °C', f(a.te, 1), f(a.tc, 1), f(a.sh, 1), f(a.sc, 1)]; }), { z: 17, hz: 13, hh: 6 }) + T(x + 20, y + 316, w - 40, 'You worked out the first and the last row. The same method fills the other three from your readings.', { z: 16, c: C.mute, lh: 24 });
      var hi = q.p ? row(q.p) : -1, s = T(x + 20, y + 12, w - 40, 'Your readings', { z: 16, f: 'j7' }) + K.table(x + 20, y + 36, cw, 28, ['Indoor wet bulb', 'Low, kPa', 'High, kPa', 'Suction, °C', 'Liquid, °C'], [0, 4].map(function (i) { return [LO[i] + ' °C', f(D[i][0]), f(D[i][1]), f(D[i][2], 1), f(D[i][3], 1)]; }), { z: 16, hz: 13 }) + T(x + 20, y + 134, w - 40, 'R-410A table: boiling temperature and absolute pressure', { z: 16, f: 'j7' });
      [0, 6].forEach(function (o, j) { var X = x + 20 + j * 268; s += R(X, y + 160, 252, 28, C.panel, { r: 8 }) + T(X, y + 165, 126, 'Boils at, °C', { z: 13, f: 'i6', c: C.mute, a: 'middle' }) + T(X + 126, y + 165, 126, 'kPa absolute', { z: 13, f: 'i6', c: C.mute, a: 'middle' }); for (var i = 0; i < 6; i++) { var k = o + i, Y = y + 190 + i * 33, on = k === hi || k === hi + 1; s += (on ? R(X, Y, 252, 31, C.soft, { r: 6, s: C.acc }) : '') + T(X, Y + 5, 126, t[k][0], { z: 17, f: on ? 'i7' : 'i4', a: 'middle' }) + T(X + 126, Y + 5, 126, t[k][1].toLocaleString('en-US'), { z: 17, f: on ? 'i7' : 'i4', a: 'middle' }); if (i < 5) s += U.L('M' + X + ' ' + (Y + 32) + 'h252', C.line, 1); } });
      return s + T(x + 20, y + 400, w - 40, 'Between two rows, work out the part of the way.', { z: 15, c: C.mute });
    },
    endT: 'You can read a running unit', end: function (D) { var c = an(D); return 'Superheat went from ' + f(c[0].sh, 1) + ' to ' + f(c[4].sh, 1) + ' K. Subcooling went from ' + f(c[0].sc, 1) + ' to ' + f(c[4].sc, 1) + ' K. One changed a lot, the other only a little.'; } });

  function SHchart() {
    var x = 62, y = 44, w = 770, h = 408, X = function (t) { return x + (t - 12) / 12 * w; }, Y = function (k) { return y + h - k / 20 * h; }, s = R(x, y, w, h, '#fbfdff', { r: 0, s: C.line });
    for (var t = 12; t <= 24; t++) s += U.L('M' + X(t).toFixed(1) + ' ' + y + 'V' + (y + h), t % 2 ? '#e8eef5' : '#cbd5e1', 1) + (t % 2 ? '' : T(X(t) - 20, y + h + 5, 40, t, { z: 14, a: 'middle', c: C.mute, lh: 18 }));
    for (var k = 0; k <= 20; k++) s += U.L('M' + x + ' ' + Y(k).toFixed(1) + 'H' + (x + w), k % 5 ? '#eef2f7' : '#cbd5e1', 1) + (k % 5 ? '' : T(x - 40, Y(k) - 9, 32, k, { z: 14, a: 'end', c: C.mute, lh: 18 }));
    s += T(x, 14, 300, 'Superheat, K', { z: 15, f: 'i7' }) + T(x, y + h + 24, w, 'Indoor wet bulb temperature, °C', { z: 14, f: 'i6', a: 'middle', c: C.mute });
    return { x: x, y: y, w: w, h: h, svg: s, to: function (a, b) { return [X(a), Y(b)]; }, inv: function (a, b) { return [12 + (a - x) / w * 12, (y + h - b) / h * 20]; } };
  }
  window.SHchart = SHchart;
  function tline(ch) { var a = ch.to(14, Math.max(0, target(14))), b = ch.to(22, target(22)); return U.L('M' + a.join(' ') + 'L' + b.join(' '), C.ok, 3, 'stroke-dasharray="9 7"'); }
  K.plot({ id: 'l3_plot', g: G, title: 'Lab 3: plot the superheat', k: KL, head: 'Superheat against load', vo: 'l3_plot', data: L3, chart: SHchart, step: 50,
    points: function (D) { return an(D).map(function (a, i) { return { X: a.w, Y: a.sh, c: C.acc, n: a.w + ' °C wet bulb', v: 'Superheat ' + f(a.sh, 1) + ' K', h: 'Go up from ' + a.w + ' °C to ' + f(a.sh, 1) + ' K. Each thin line is 1 K.', miss: function (g) { return Math.abs(g[0] - a.w) > .24 ? 'Your point is at ' + f(g[0], 1) + ' °C. You need ' + a.w + ' °C.' : 'The temperature is right. Go ' + (g[1] > a.sh ? 'lower' : 'higher') + ', to ' + f(a.sh, 1) + ' K.'; }, tx: 16, ty: 13 }; }); },
    line: function (P, ch) { var o = P.length > 1 ? U.L('M' + P.map(function (p) { return ch.to(p.X, p.Y).map(function (v) { return v.toFixed(1); }).join(' '); }).join('L'), C.acc, 4) : ''; if (P.length === 5) { var q = ch.to(19.1, target(19.1)); o += tline(ch) + R(q[0] + 24, q[1] + 26, 208, 26, '#fff', { r: 13, s: C.ok }) + T(q[0] + 24, q[1] + 31, 208, 'Target line, fixed orifice', { z: 14, f: 'i7', c: C.ok, a: 'middle', lh: 17 }); } return o; },
    endT: 'The charge is right', end: 'Your points follow the green target line for this outdoor temperature. The more load, the more superheat.' });

  K.explain({ id: 'l3_explain', g: G, lab: 'l3', title: 'Lab 3: explain your results', k: KL, head: 'What does your line tell a technician?', vo: 'l3_explain', data: L3, q: 'Why does superheat go up with the indoor load? A second unit shows superheat far above your line. What could be wrong, and what would you check next?',
    left: function (D, x, y, w) {
      var c = an(D), X = function (t) { return x + 60 + (t - 14) / 8 * 410; }, Y = function (k) { return y + 270 - k / 16 * 210; }, P = function (k) { return 'M' + c.map(function (a) { return X(a.w).toFixed(1) + ' ' + Y(a[k]).toFixed(1); }).join('L'); }, s = T(x + 20, y + 14, 300, 'Your results, K', { z: 16, f: 'j7' });
      [0, 5, 10, 15].forEach(function (k) { s += U.L('M' + (x + 52) + ' ' + Y(k) + 'H' + (x + 480), C.line, 1) + T(x + 16, Y(k) - 9, 28, k, { z: 13, a: 'end', c: C.mute, lh: 18 }); });
      LO.forEach(function (t) { s += T(X(t) - 20, y + 276, 40, t, { z: 13, a: 'middle', c: C.mute, lh: 18 }); });
      s += U.L(P('sc'), C.warm, 4) + U.L(P('sh'), C.acc, 4) + c.map(function (a) { return '<circle cx="' + X(a.w) + '" cy="' + Y(a.sh) + '" r="6" fill="' + C.acc + '"/><circle cx="' + X(a.w) + '" cy="' + Y(a.sc) + '" r="6" fill="' + C.warm + '"/>'; }).join('') + T(x + 60, y + 298, 410, 'Indoor wet bulb, °C', { z: 13, a: 'middle', c: C.mute });
      return s + R(x + 24, y + 336, 14, 14, C.acc, { r: 4 }) + T(x + 46, y + 333, 440, 'Superheat: ' + f(c[0].sh, 1) + ' to ' + f(c[4].sh, 1) + ' K', { z: 16, f: 'i6' }) + R(x + 24, y + 366, 14, 14, C.warm, { r: 4 }) + T(x + 46, y + 363, 440, 'Subcooling: ' + f(c[0].sc, 1) + ' to ' + f(c[4].sc, 1) + ' K', { z: 16, f: 'i6' });
    },
    model: ['With more heat indoors, the last drop boils away earlier in the coil. The vapour has more pipe to warm up in.', 'A fixed orifice cannot open wider to send more liquid, so the superheat goes up.', 'Superheat far above the line means too little refrigerant in the coil: a low charge or a blockage.', 'Check the subcooling next. Low subcooling points to a low charge. Normal or high points to a blockage.'] });

  K.tabs({ id: 't3_do', g: G, title: 'Do it: actual labs', k: 'DO IT · ACTUAL LAB', head: 'Now find real refrigerant data', vo: 't3_do', pic: A + 'home3.jpg', cap: 'A label on the side of an outdoor unit', go: 'Select Next for the check.', start: 'Open each tab to see your two activities.', tabs: [
    { t: 'At home', pic: A + 'home3.jpg', cap: 'A label on the side of an outdoor unit', h: 'Which refrigerants are in your home?', num: 1, li: ['Find the label on two machines: a fridge, a freezer or an air conditioner.', 'Write down the refrigerant and its weight in grams or kilograms.', 'Find its safety group and GWP in the lab sheets.', 'Climate effect = weight in kg × GWP. Which machine has the larger effect?'], gap: 7, link: ['Print lab sheets', A + 'Module-1-Lab-Sheets.pdf'], warn: ['Only read the label', 'Never open, cut or connect anything. Do not climb.'] },
    { t: 'In the lab', pic: A + 'split.jpg', cap: 'Supervised lab only', h: 'Read a real running unit', num: 1, li: ['Your supervisor connects the hoses. You check the zero and the valves.', 'Run the unit for 15 minutes. Read both gauges and both pipes.', 'Work out superheat and subcooling with the table for its refrigerant.', 'Compare with the target on the unit or in its manual.'], gap: 7, link: ['Print lab sheets', A + 'Module-1-Lab-Sheets.pdf'], warn: ['Supervisor needed', 'High pressure, live wires and a turning fan.'] },
    { t: 'What to hand in', h: 'Add this to your lab report', li: ['A table for two machines: refrigerant, weight, safety group, GWP and climate effect', 'Your real readings, with superheat and subcooling', 'One paragraph: is the real unit charged correctly? How sure are you?', 'A photo of each label. Cover any serial number.'] }] });

  /* ---------- 1.3 Show it ---------- */
  function room() { var c = K.lab('c3'); if (!c.a) c.a = 44 + Math.round(Math.random() * 12); return c; }
  var CH = [{ n: 'R-410A', kg: 1.9, g: 2088, s: 'A1' }, { n: 'R-32', kg: 1.4, g: 675, s: 'A2L', l: .229 }, { n: 'R-290', kg: .75, g: 3, s: 'A3', l: .0168 }];
  function big(l, a) { return 2.5 * l * 1.8 * Math.sqrt(a); }
  window.C3 = { room: room, ch: CH, big: big };
  K.calc({ id: 't3_check', g: G, title: 'Show it: a small classroom', k: 'SHOW IT', head: 'Which unit is safe and good for the climate?', vo: 't3_check', data: room,
    fields: function (D) { var a = D.a, F = 'Largest charge = 2.5 × L × h × √A. Give two decimals.'.replace('√A', 'square root of A'); return [
      { n: 'R-32: largest charge allowed', hn: 'the largest R-32 charge', u: 'kg', d: 2, a: big(.229, a), tol: big(.229, a) * .02, fm: F, w: 'Take the square root of the floor area first. Use L for R-32.', sub: '2.5 × 0.229 × 1.8 × ' + f(Math.sqrt(a), 2) },
      { n: 'R-290: largest charge allowed', hn: 'the largest R-290 charge', u: 'kg', d: 2, a: big(.0168, a), tol: .02, fm: F, w: 'Use L for R-290.', sub: '2.5 × 0.0168 × 1.8 × ' + f(Math.sqrt(a), 2) }].concat(CH.map(function (r) { return { n: r.n + ': climate effect', hn: 'the climate effect of ' + r.n, u: 'kg CO2', d: 0, a: r.kg * r.g, tol: Math.max(.6, r.kg * r.g * .01), fm: 'Climate effect = charge in kg × GWP, if all of it leaks.', w: 'Use the charge of the ' + r.n + ' unit.', sub: r.kg + ' × ' + r.g.toLocaleString('en-US') }; })); },
    left: function (D, x, y, w) { return T(x + 20, y + 14, w - 40, 'Classroom, ' + D.a + ' m². Three units, same cooling.', { z: 18, f: 'j7' }) + K.table(x + 20, y + 48, [112, 100, 100, 100, 108], 40, ['Unit', 'Safety\ngroup', 'Charge\nkg', 'GWP', 'L'], CH.map(function (r) { return [r.n, r.s, r.kg, r.g.toLocaleString('en-US'), r.l || '–']; }), { z: 17, hz: 14, hh: 6 }) + T(x + 20, y + 230, w - 40, 'A is the floor area in m². h is the height of a wall unit, 1.8 m. L comes from the smallest amount in air that can burn. A small L means a small charge. R-410A does not burn, so it has no L.', { z: 16, c: C.mute, lh: 24 }) + T(x + 20, y + 344, w - 40, 'This is a teaching calculation from AS/NZS 5149.1. On a real job, follow the code in your country and the manual of the unit.', { z: 15, c: C.dim, lh: 21 }); },
    endT: 'Now you have the numbers', end: function (D) { return 'The R-290 unit holds 0.75 kg, and this room allows ' + f(big(.0168, D.a), 2) + ' kg. The R-32 unit holds 1.4 kg, and the room allows ' + f(big(.229, D.a), 2) + ' kg.'; } });

  K.add({ id: 't3_pick', g: G, title: 'Show it: defend your choice', render: function (ctx) {
    var m = U.mount(ctx), rec = room(), pick = rec.p === undefined ? -1 : rec.p, saved = !!rec.n;
    m.g('bg', U.head('SHOW IT', 'Choose one unit for the classroom, and defend it') + U.card(16, 78, 1248, 438));
    function cards() {
      m.g('cards', CH.map(function (r, i) { var x = 34 + i * 408, lim = r.l ? big(r.l, rec.a) : null, on = i === pick, ok = lim === null || r.kg <= lim; return R(x, 94, 396, 150, on ? C.soft : '#fff', { r: 14, s: on ? C.acc : C.line, sw: on ? 3 : 1.5 }) + T(x + 18, 106, 200, r.n, { z: 22, f: 'j8' }) + T(x + 18, 142, 220, 'Safety group ' + r.s, { z: 15, c: C.mute }) + T(x + 18, 172, 250, 'Charge ' + r.kg + ' kg' + (lim === null ? '' : ', limit ' + f(lim, 2) + ' kg'), { z: 15, f: 'i6', c: ok ? C.ink : C.bad }) + T(x + 18, 202, 260, 'Climate effect ' + Math.round(r.kg * r.g).toLocaleString('en-US') + ' kg CO2', { z: 15, f: 'i6' }); }).join(''));
      m.c('cb', saved ? '' : CH.map(function (r, i) { return U.B(34 + i * 408 + 286, 106, 96, 44, i === pick ? 'Chosen' : 'Choose', { v: i, k: i === pick ? 'on' : 'line', z: 15, pad: 6, cue: 'choose', cl: 'Choose one', aria: 'Choose ' + r.n }); }).join(''));
    }
    function write() { m.g('r', T(34, 260, 900, 'Write to the school. Why is this the best unit for this room? Why not the other two?', { z: 18, f: 'j7' })); m.c('r', '<textarea class="ta" maxlength="420" data-cue="write" data-cue-pos="in" data-cue-label="Write here" aria-label="Your reasons" style="' + U.box(34, 296, 1040, 200) + '"></textarea>' + U.B(1092, 446, 154, 50, 'Save', { k: 'pri', cue: 'save', z: 17 })); m.q('textarea').value = rec.n || ''; }
    function model() {
      var fb = [['warn', 'It is safe in a fire, but look at the climate', 'R-410A has about four times the climate effect of the R-32 unit here. A stronger choice is R-32.'], ['ok', 'A strong choice', 'R-32 is far below the safe charge for this room, and it has about one quarter of the climate effect of the R-410A unit here.'], ['bad', 'This one is not safe here', 'R-290 is best for the climate, but 0.75 kg is above the limit for this room. If it leaks, the air could burn.']][pick], s = K.note(34, 258, 1212, 66, fb[0], fb[1], fb[2]) + T(34, 338, 560, 'You wrote', { z: 14, f: 'i7', c: C.acc }) + T(34, 358, 560, rec.n, { z: 15, lh: 20, max: 7 }), y = 358;
      s += T(640, 338, 560, 'A strong answer says', { z: 14, f: 'i7', c: C.ok }); ['Safety first: compare the charge with the limit for this floor area.', 'Then the climate: compare charge × GWP, not GWP alone.', 'Say what must still be done: airflow, no flames near the unit, and a trained installer.'].forEach(function (l) { s += U.tick(652, y + 12, 10) + T(672, y, 560, l, { z: 16, lh: 22 }); y = U.y + 6; }); if (y > 512) U.log.push(['model too tall', 't3_pick', y]);
      m.g('r', s); m.c('r', U.B(1136, 466, 110, 40, 'Edit', { k: 'line', z: 15 }));
    }
    function hint() { if (pick < 0) ctx.hint('Choose one unit.'); else ctx.hint('Write your reasons, then select Save.'); }
    cards(); if (saved) model(); else write();
    m.on('cb', 'click', 'button', function (b) { pick = +b.dataset.v; rec.p = pick; ctx.save(); cards(); hint(); });
    m.on('r', 'click', 'button', function (b) {
      if (b.dataset.l === 'Edit') { saved = false; cards(); write(); hint(); return; }
      if (pick < 0) { ctx.toast('Choose one unit first.'); return; }
      var t = m.q('textarea').value.replace(/\s+/g, ' ').trim(); if (t.split(' ').filter(Boolean).length < 10) { ctx.toast('Write a little more. Use at least ten words.'); m.q('textarea').focus(); return; }
      rec.n = t; saved = true; ctx.save(); cards(); model(); ctx.done();
    });
    ctx.hint('Listen first.'); ctx.say('t3_pick').then(function () { if (!ctx.is()) return; if (saved) ctx.done(); else hint(); });
  } });
})();
