/* Interactive home labs that replace the picture-and-tabs Do it screens. */
(function () {
  'use strict';
  var U = UI, C = U.C, T = U.T, R = U.R, f = U.f, K = LK;
  function slide(id) { return (window.SLIDES || []).filter(function (s) { return s.id === id; })[0]; }
  function replace(id, render) { var s = slide(id); if (s) s.render = render; }

  /* Topic 1.1: two cups, still air and a fan. Learner places the thermometer and records a cooling curve. */
  replace('t1_do', function (ctx) {
    var m = U.mount(ctx), rec = K.lab('h1');
    rec.still = rec.still || []; rec.fan = rec.fan || [];
    var mode = 'still', t = 0, running = false, placed = false, probe = 45, timer = null;
    function temp(kind, min) {
      var k = kind === 'fan' ? 0.085 : 0.038;
      return 24 + (45 - 24) * Math.exp(-k * min);
    }
    function draw() {
      var s = U.head('DO IT · HOME LAB', 'Does moving air carry heat away faster?') + U.card(16, 78, 488, 438) + U.card(520, 78, 472, 438);
      s += T(32, 90, 456, 'Warm water starts near 45 °C. Choose a cup, place the thermometer, then record every 2 minutes.', { z: 15, c: C.mute, lh: 19, max: 3 });
      s += U.img(32, 150, 456, 200, 'assets/home1.jpg', 14);
      s += T(40, 360, 210, 'Still air  ' + f(temp('still', t), 1) + ' °C', { z: 15, f: 'i7' }) + T(260, 360, 220, 'Fan on  ' + f(temp('fan', t), 1) + ' °C', { z: 15, f: 'i7' });
      if (placed) s += U.lcd(mode === 'fan' ? 280 : 70, 162, 92, 36, f(probe, 1), 18);
      s += T(540, 96, 430, 'Your readings, °C', { z: 18, f: 'j7' });
      s += K.table(540, 132, [90, 110, 110], 28, ['Minute', 'Still', 'Fan'], [0, 2, 4, 6, 8, 10].map(function (min, i) {
        return [String(min), rec.still[i] == null ? '' : f(rec.still[i], 1), rec.fan[i] == null ? '' : f(rec.fan[i], 1)];
      }), { z: 15, hz: 13 });
      var ready = rec.still.length >= 6 && rec.fan.length >= 6 && rec.still[5] != null && rec.fan[5] != null;
      if (ready) s += K.note(540, 360, 430, 130, 'ok', 'The fan cup cooled faster', 'After 10 minutes the still cup is ' + f(rec.still[5], 1) + ' °C and the fan cup is ' + f(rec.fan[5], 1) + ' °C. Moving air carries heat away faster.');
      else       s += K.note(540, 330, 430, 100, 'tip', placed ? 'Record this reading' : 'Place the thermometer', placed ? 'Time is ' + t + ' min. The probe shows ' + f(probe, 1) + ' °C.' : 'Tap a cup, then Place probe.');
      m.g('bg', s);
      m.c('b', U.B(32, 400, 108, 44, 'Still cup', { k: mode === 'still' ? 'on' : '', z: 14 }) + U.B(146, 400, 100, 44, 'Fan cup', { k: mode === 'fan' ? 'on' : '', z: 14 }) + U.B(252, 400, 148, 44, placed ? 'Thermometer in' : 'Place probe', { k: 'pri', z: 14 }) + U.B(32, 452, 150, 44, running ? 'Timing…' : 'Start 2 min', { k: 'line', z: 14, off: !placed || running }) + U.B(540, 448, 210, 44, 'Record reading', { k: 'pri', z: 15, off: !placed }));
    }
    function hint() {
      if (rec.still[5] != null && rec.fan[5] != null) return ctx.done('Select Next for the check.');
      ctx.hint(placed ? 'Start the timer, then record the reading.' : 'Choose a cup and place the thermometer.');
    }
    draw(); hint();
    m.on('b', 'click', 'button', function (b) {
      var lab = b.dataset.l;
      if (lab === 'Still cup') { mode = 'still'; placed = false; }
      if (lab === 'Fan cup') { mode = 'fan'; placed = false; }
      if (lab === 'Place probe' || lab === 'Thermometer in') { placed = true; probe = temp(mode, t); }
      if (lab === 'Start 2 min' && placed && !running) {
        running = true; var start = t, goal = Math.min(10, t + 2);
        timer = setInterval(function () {
          t = Math.min(goal, +(t + 0.25).toFixed(2)); probe = temp(mode, t); draw();
          if (t >= goal) { clearInterval(timer); running = false; t = goal; probe = temp(mode, t); draw(); hint(); }
        }, 80);
      }
      if (lab === 'Record reading' && placed) {
        var i = Math.round(t / 2);
        if (Math.abs(t - i * 2) > 0.2) { ctx.toast('Wait until the clock reaches the next 2 minute mark.'); return; }
        var arr = mode === 'fan' ? rec.fan : rec.still;
        arr[i] = +probe.toFixed(1); ctx.save();
      }
      draw(); hint();
    });
    ctx.onLeave(function () { clearInterval(timer); });
    ctx.hint('Listen first.'); ctx.say('t1_do').then(function () { if (ctx.is()) hint(); });
  });

  /* Topic 1.2: wet and dry bulb in three rooms. */
  replace('t2_do', function (ctx) {
    var m = U.mount(ctx), rec = K.lab('h2'); rec.rows = rec.rows || [null, null, null];
    var rooms = [{ n: 'Kitchen', db: 28.0, wb: 21.5 }, { n: 'Bedroom', db: 26.5, wb: 22.0 }, { n: 'Store', db: 24.0, wb: 23.0 }];
    var i = 0, wick = false, fanned = 0, timer = null;
    function rh(db, wb) { var w = MD.air.wwb(db, wb); return MD.air.rh(db, w); }
    function draw() {
      var r = rooms[i], wet = wick && fanned >= 3 ? r.wb : r.db;
      var s = U.head('DO IT · HOME LAB', 'Which room has the most humid air?') + U.card(16, 78, 488, 438) + U.card(520, 78, 472, 438);
      s += T(32, 90, 456, 'Room ' + (i + 1) + ' of 3: ' + r.n + '. Wet the cotton, fan both thermometers, then read them.', { z: 15, c: C.mute, lh: 19, max: 2 });
      s += U.img(32, 136, 250, 168, 'assets/home2.jpg', 14);
      s += T(296, 140, 190, 'Dry bulb', { z: 14, f: 'i7', c: C.mute }) + T(296, 160, 190, f(r.db, 1) + ' °C', { z: 24, f: 'j8' });
      s += T(296, 200, 190, 'Wet bulb', { z: 14, f: 'i7', c: C.mute }) + T(296, 220, 190, f(wet, 1) + ' °C', { z: 24, f: 'j8', c: '#2563eb' });
      s += T(32, 312, 456, wick ? 'Cotton is wet.' : 'Cotton is dry, so both bulbs match.', { z: 15, lh: 20 });
      s += T(32, 334, 456, 'Fan time: ' + fanned + ' of 3', { z: 15, f: 'i7' });
      s += K.table(540, 120, [120, 90, 90, 100], 32, ['Room', 'Dry', 'Wet', 'RH'], rooms.map(function (rm, k) {
        var row = rec.rows[k]; return [rm.n, row ? f(row.db, 1) : '', row ? f(row.wb, 1) : '', row ? f(row.rh * 100) + '%' : ''];
      }), { z: 15 });
      var done = rec.rows.every(Boolean);
      if (done) {
        var best = rec.rows[0].rh >= rec.rows[1].rh && rec.rows[0].rh >= rec.rows[2].rh ? 0 : rec.rows[1].rh >= rec.rows[2].rh ? 1 : 2;
        s += K.note(540, 280, 430, 200, 'ok', rooms[best].n + ' is the most humid', 'Its wet bulb is closest to its dry bulb, so the air already holds more water. A cooling coil in that room would collect more condensate.');
      } else s += K.note(540, 280, 430, 200, 'tip', 'Read both thermometers', 'A dry wick makes the wet bulb read too high. Fan for 3 counts before you record.');
      m.g('bg', s);
      m.c('b', U.B(32, 400, 150, 44, 'Wet the cotton', { k: wick ? 'on' : 'pri', z: 14, pos: 'below' }) + U.B(190, 400, 120, 44, 'Fan both', { k: 'line', z: 14, off: !wick }) + U.B(318, 400, 150, 44, 'Record room', { k: 'pri', z: 14 }) + (done || !rec.rows[i] ? '' : U.B(32, 468, 180, 40, i < 2 ? 'Next room' : 'Finish rooms', { k: 'line', z: 14 })));
    }
    function hint() { if (rec.rows.every(Boolean)) return ctx.done('Select Next for the check.'); ctx.hint('Wet the cotton, fan both thermometers, then record.'); }
    draw();
    m.on('b', 'click', 'button', function (b) {
      var lab = b.dataset.l;
      if (lab === 'Wet the cotton') wick = true;
      if (lab === 'Fan both' && wick) fanned = Math.min(3, fanned + 1);
      if (lab === 'Record room') {
        if (!wick) { ctx.toast('The wick is dry, so the wet bulb cannot fall. Wet the cotton first.'); return; }
        if (fanned < 3) { ctx.toast('Fan both thermometers until the wet bulb settles.'); return; }
        var r = rooms[i]; rec.rows[i] = { db: r.db, wb: r.wb, rh: rh(r.db, r.wb) }; ctx.save();
      }
      if (lab === 'Next room' || lab === 'Finish rooms') { if (rec.rows[i]) { i = Math.min(2, i + 1); wick = false; fanned = 0; } }
      draw(); hint();
    });
    ctx.hint('Listen first.'); ctx.say('t2_do').then(function () { if (ctx.is()) hint(); });
  });

  /* Topic 1.3: read two equipment labels and compute climate effect. */
  replace('t3_do', function (ctx) {
    var m = U.mount(ctx), rec = K.lab('h3'); rec.got = rec.got || {};
    var items = [
      { id: 'fridge', n: 'Kitchen fridge', gas: 'R-600a', kg: 0.045, gwp: 3, group: 'A3' },
      { id: 'ac', n: 'Split air conditioner', gas: 'R-32', kg: 0.85, gwp: 675, group: 'A2L' }
    ];
    var cur = 0, opened = false, read = false;
    function draw() {
      var it = items[cur], got = rec.got[it.id];
      var s = U.head('DO IT · HOME LAB', 'Which machine has the larger climate effect?') + U.card(16, 78, 488, 438) + U.card(520, 78, 472, 438);
      if (it.id === 'ac') s += U.img(32, 118, 456, 168, 'assets/home3.jpg', 14);
      else {
        s += R(32, 118, 456, 168, '#dbe4ee', { r: 14 }) + R(140, 128, 240, 148, '#f8fafc', { r: 16, s: C.line }) + T(156, 138, 208, 'KITCHEN FRIDGE', { z: 14, f: 'i7', c: C.acc });
        if (!read) s += R(156, 168, 208, 88, '#e2e8f0', { r: 10 }) + T(166, 200, 188, 'Label covered', { z: 16, f: 'i7', a: 'middle', c: C.mute });
      }
      if (read && it.id !== 'ac') s += R(156, 164, 208, 100, '#fff', { r: 10, s: C.line }) + T(168, 172, 184, 'RATING LABEL', { z: 12, f: 'i7', c: C.acc }) + T(168, 190, 184, it.gas + ' · ' + Math.round(it.kg * 1000) + ' g', { z: 14, f: 'i7' }) + T(168, 212, 184, 'Group ' + it.group, { z: 14 });
      s += T(32, 294, 456, 'Read the label. Do not open the machine. Then use GWP and work out charge × GWP.', { z: 14, c: C.mute, lh: 18, max: 2 });
      if (read && it.id === 'ac') s += T(32, 334, 456, it.gas + ' · ' + Math.round(it.kg * 1000) + ' g · Group ' + it.group, { z: 14, f: 'i7', max: 1 });
      if (read) s += T(32, 356, 220, 'GWP ' + it.gwp + ', IPCC AR4', { z: 14, f: 'i7' }) + T(260, 352, 220, f(it.kg * it.gwp, 1) + ' kg CO2', { z: 20, f: 'j8' });
      s += T(540, 100, 430, 'Your table', { z: 18, f: 'j7' });
      s += K.table(540, 136, [150, 80, 70, 90], 34, ['Machine', 'Gas', 'kg', 'kg CO2'], items.map(function (x) {
        var g = rec.got[x.id]; return [x.n, g ? x.gas : '', g ? f(x.kg, 3) : '', g ? f(x.kg * x.gwp, 1) : ''];
      }), { z: 14 });
      if (rec.got.fridge && rec.got.ac) s += K.note(540, 280, 430, 200, 'ok', 'The air conditioner has the larger effect', '0.045 × 3 = 0.1 kg CO2, and 0.85 × 675 = 573.8 kg CO2. Charge times GWP matters more than GWP alone. GWP values are IPCC AR4.');
      else s += K.note(540, 280, 430, 200, opened ? 'warn' : 'tip', opened ? 'Stop. Do not open it' : 'Read the label only', opened ? 'The label is enough. Opening a sealed system can release refrigerant.' : 'Tap Read label, then Record this machine.');
      m.g('bg', s);
      m.c('b', U.B(32, 400, 140, 44, 'Read label', { k: 'pri', z: 14 }) + U.B(180, 400, 130, 44, 'Open cover', { k: 'line', z: 14 }) + U.B(318, 400, 160, 44, 'Record machine', { k: 'pri', z: 14 }) + U.B(32, 452, 180, 44, cur ? 'First machine' : 'Second machine', { k: 'line', z: 14 }));
    }
    function hint() { if (rec.got.fridge && rec.got.ac) return ctx.done('Select Next for the check.'); ctx.hint('Read the label, then record this machine.'); }
    draw();
    m.on('b', 'click', 'button', function (b) {
      var lab = b.dataset.l, it = items[cur];
      if (lab === 'Open cover') { opened = true; ctx.toast('Do not open the machine. Read the label only.'); }
      if (lab === 'Read label') { opened = false; read = true; }
      if (lab === 'Record machine') {
        if (!read) { ctx.toast('Read the label before you record this machine.'); return; }
        rec.got[it.id] = 1; ctx.save();
      }
      if (lab === 'Second machine') { cur = 1; read = !!rec.got.ac; opened = false; }
      if (lab === 'First machine') { cur = 0; read = !!rec.got.fridge; opened = false; }
      draw(); hint();
    });
    ctx.hint('Listen first.'); ctx.say('t3_do').then(function () { if (ctx.is()) hint(); });
  });
})();
