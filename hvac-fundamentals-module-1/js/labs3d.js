/* Replace every lab in Module 1 with a practical 3D procedure. Falls back to the earlier screen if WebGL is missing. */
(function () {
  'use strict';
  function slide(id) { return (window.SLIDES || []).filter(function (s) { return s.id === id; })[0]; }
  function noise(v, n) { return v + (Math.random() - 0.5) * n; }

  function shell(ctx, title) {
    var root = document.createElement('div');
    root.className = 'bench3';
    root.innerHTML = '<div class="bench-ui"><div class="bench-check"><h2>Procedure</h2><ol></ol></div><div class="bench-side"><h2>Live readings</h2><div class="bench-read"></div><canvas class="bench-chart" width="260" height="72"></canvas><table class="bench-table"></table></div><div class="bench-msg" hidden></div><div class="bench-actions"></div><div class="bench-tools"><button type="button" data-a="mute">Sound on</button><button type="button" data-a="view">Reset view</button></div></div>';
    ctx.el.appendChild(root);
    return root;
  }
  function beep(muted) {
    if (muted) return;
    try {
      var ac = new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 640; g.gain.value = 0.04; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.08);
    } catch (e) {}
  }
  function chart(cv, hist, lo, hi) {
    var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    if (hist.length < 2) return;
    g.strokeStyle = '#1d4ed8'; g.lineWidth = 2; g.beginPath();
    hist.forEach(function (v, i) {
      var x = i / (hist.length - 1) * cv.width, y = cv.height - 4 - (cv.height - 8) * Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    });
    g.stroke();
  }

  function runLab(ctx, cfg) {
    var fallback = cfg.fallback;
    var go = function (mod) {
      if (!mod.webglOK()) { if (fallback) fallback(ctx); return; }
      var root = shell(ctx, cfg.title);
      var muted = false, step = 0, log = [], hist = [], api = null, state = cfg.start();
      var check = root.querySelector('.bench-check ol');
      var read = root.querySelector('.bench-read');
      var table = root.querySelector('.bench-table');
      var msg = root.querySelector('.bench-msg');
      var actions = root.querySelector('.bench-actions');
      function say(text, kind) { msg.hidden = !text; msg.textContent = text || ''; msg.className = 'bench-msg' + (kind ? ' ' + kind : ''); }
      var lastActs = '';
      function paint(full) {
        check.innerHTML = cfg.steps.map(function (s, i) { return '<li class="' + (i < step ? 'ok' : i === step ? 'now' : '') + '">' + (i + 1) + '. ' + s + '</li>'; }).join('');
        var live = cfg.live(state);
        read.innerHTML = live.map(function (r) { return '<span>' + r[0] + '</span><b>' + r[1] + '</b>'; }).join('');
        table.innerHTML = cfg.table(log);
        chart(root.querySelector('.bench-chart'), hist, cfg.chartLo, cfg.chartHi);
        var html = cfg.actions(state, step).map(function (a) { return '<button type="button" data-a="' + a.id + '"' + (a.pri ? ' class="pri"' : '') + '>' + a.label + '</button>'; }).join('');
        if (full || html !== lastActs) { actions.innerHTML = html; lastActs = html; }
      }
      function act(id) {
        var r = cfg.act(id, state, step);
        if (r && r.msg) say(r.msg, r.bad ? 'bad' : r.ok ? 'ok' : '');
        if (r && r.bad) beep(muted);
        if (r && r.advance) step = Math.min(cfg.steps.length, step + 1);
        if (r && r.log) { log.push(r.log); }
        if (r && r.done) {
          cfg.save(state, log);
          ctx.save();
          say(cfg.summary(state, log), 'ok');
          ctx.done('Lab recorded. Select Next.');
        }
        paint(true);
      }
      root.querySelector('.bench-ui').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'mute') { muted = !muted; b.textContent = muted ? 'Sound off' : 'Sound on'; return; }
        if (b.dataset.a === 'view') { if (api) api.resetView(); return; }
        if (b.dataset.a) act(b.dataset.a);
      });
      paint(true);
      say(cfg.intro);
      import(new URL('js/bench3d.js', document.baseURI).href).then(function (mod) {
        if (!ctx.alive) return;
        api = mod.mount(root, {
          build: function (api, kit) { api.kit = kit; cfg.build(api, kit, state); },
          onPick: function (obj) { if (obj.userData.action) act(obj.userData.action); },
          onDrop: function (obj) { if (obj.userData.drop) act(obj.userData.drop); },
          tick: function (dt) {
            cfg.tick(state, dt);
            hist.push(cfg.chartValue(state)); if (hist.length > 80) hist.shift();
            if (api && cfg.sync) cfg.sync(api, state);
            if ((hist.length % 8) === 0) paint(false);
          }
        });
        ctx.onLeave(function () { if (api) api.dispose(); });
        paint(true);
        ctx.hint('Follow the procedure on the bench. Drag to look around.');
        ctx.say(cfg.voice).then(function () { if (ctx.alive) ctx.hint('Do the next step on the checklist.'); });
      }).catch(function () { root.remove(); if (fallback) fallback(ctx); });
    };
    import(new URL('js/bench3d.js', document.baseURI).href).then(go).catch(function () { if (fallback) fallback(ctx); });
  }

  function replace(id, cfg) {
    var s = slide(id); if (!s) return;
    var old = s.render;
    cfg.fallback = old;
    s.render = function (ctx) { runLab(ctx, cfg); };
  }

  /* Lab 1: refrigeration trainer, three fan speeds. */
  replace('l1_run', {
    title: 'Lab 1',
    steps: ['Put on goggles and gloves', 'Test the RCD', 'Start condenser fan, then evaporator fan on Low', 'Wait until readings settle', 'Record Low, then Medium, then High', 'Save the three rows'],
    chartLo: 10, chartHi: 30, intro: 'Work the trainer in order. A missed safety step stops the lab.',
    voice: 'Run the refrigeration trainer. Put on your protection, test the safety switch, start the fans, and record three fan speeds.',
    start: function () { return { ppe: false, rcd: false, cf: false, ef: 0, t: 0, settled: false, rows: [], ta: 26 }; },
    live: function (s) {
      var q = reading1(s);
      return [['Air out', q.aout.toFixed(1) + ' °C'], ['Low side', Math.round(q.lo) + ' kPa'], ['High side', Math.round(q.hi) + ' kPa'], ['Power', Math.round(q.w) + ' W'], ['Air flow', Math.round(q.air) + ' L/s']];
    },
    chartValue: function (s) { return reading1(s).aout; },
    table: function (log) { return '<tr><th>Fan</th><th>Out °C</th><th>Low</th><th>COP</th></tr>' + log.map(function (r) { return '<tr><td>' + r.fan + '</td><td>' + r.aout + '</td><td>' + r.lo + '</td><td>' + r.cop + '</td></tr>'; }).join(''); },
    actions: function (s, step) {
      var a = [];
      if (!s.ppe) a.push({ id: 'ppe', label: 'Put on PPE', pri: true });
      else if (!s.rcd) a.push({ id: 'rcd', label: 'Test RCD', pri: true });
      else if (!s.cf) a.push({ id: 'cf', label: 'Condenser fan', pri: true });
      else if (!s.ef) a.push({ id: 'low', label: 'Fan Low', pri: true });
      else {
        a.push({ id: 'low', label: 'Low' }, { id: 'med', label: 'Medium' }, { id: 'high', label: 'High' }, { id: 'rec', label: 'Record reading', pri: true });
      }
      if (s.rows.length === 3) a.push({ id: 'save', label: 'Save lab', pri: true });
      return a;
    },
    act: function (id, s) {
      if (id === 'ppe') { s.ppe = true; return { msg: 'Eyes and hands protected.', advance: true }; }
      if (id === 'rcd') { if (!s.ppe) return { bad: true, msg: 'Put on goggles and gloves first.' }; s.rcd = true; return { msg: 'RCD tripped and reset. The circuit is protected.', advance: true }; }
      if (id === 'cf') { if (!s.rcd) return { bad: true, msg: 'Test the RCD before you start the unit.' }; s.cf = true; return { msg: 'Condenser fan running.', advance: true }; }
      if (id === 'low' || id === 'med' || id === 'high') {
        if (!s.cf) return { bad: true, msg: 'Start the condenser fan first. With no outdoor air the high side would climb and trip.' };
        s.ef = id === 'low' ? 1 : id === 'med' ? 2 : 3; s.t = 0; s.settled = false;
        return { msg: 'Evaporator fan set. Wait for the readings to settle.', advance: stepWait(s) };
      }
      if (id === 'rec') {
        if (!s.settled) return { bad: true, msg: 'The readings are still moving. Wait until the trend is flat.' };
        var q = reading1(s), cool = 1.2 * q.air * (q.ain - q.aout);
        var row = { fan: ['', 'Low', 'Medium', 'High'][s.ef], aout: q.aout.toFixed(1), lo: Math.round(q.lo), cop: (cool / q.w).toFixed(2), raw: q };
        if (s.rows.some(function (r) { return r.fan === row.fan; })) return { bad: true, msg: 'That fan speed is already in the table.' };
        s.rows.push(row); return { msg: row.fan + ' recorded.', log: row, advance: s.rows.length < 3 };
      }
      if (id === 'save') {
        if (s.rows.length < 3) return { bad: true, msg: 'Record Low, Medium and High first.' };
        return { done: true };
      }
    },
    tick: function (s, dt) { if (s.ef) { s.t += dt; if (s.t > 4) s.settled = true; } },
    build: function (api, kit) {
      var body = kit.box(1.5, 0.85, 0.5, '#e8eef4', 0.35, 0.25); body.position.set(0, 0.98, 0); api.scene.add(body);
      var coilL = kit.box(0.42, 0.55, 0.08, '#7dd3fc', 0.35, 0.45); coilL.position.set(-0.42, 0.95, 0.26); api.scene.add(coilL);
      var coilR = kit.box(0.42, 0.55, 0.08, '#fdba74', 0.35, 0.45); coilR.position.set(0.42, 0.95, 0.26); api.scene.add(coilR);
      var fan = kit.cyl(0.16, 0.05, '#334155', 0.4, 0.4); fan.rotation.x = Math.PI / 2; fan.position.set(-0.42, 0.95, 0.32); fan.userData = { pick: true, action: 'low' }; api.scene.add(fan); api.pickables.push(fan);
      var fan2 = kit.cyl(0.16, 0.05, '#334155', 0.4, 0.4); fan2.rotation.x = Math.PI / 2; fan2.position.set(0.42, 0.95, 0.32); fan2.userData = { pick: true, action: 'cf' }; api.scene.add(fan2); api.pickables.push(fan2);
      var g1 = kit.cyl(0.13, 0.04, '#ffffff', 0.3, 0.1); g1.rotation.x = Math.PI / 2; g1.position.set(-0.12, 1.22, 0.28); g1.userData.gauge = 'lo'; g1.material.map = kit.gaugeTexture('LOW', 190, 600, 'kPa', '#2563eb'); api.scene.add(g1);
      var g2 = kit.cyl(0.13, 0.04, '#ffffff', 0.3, 0.1); g2.rotation.x = Math.PI / 2; g2.position.set(0.16, 1.22, 0.28); g2.userData.gauge = 'hi'; g2.material.map = kit.gaugeTexture('HIGH', 190, 2000, 'kPa', '#dc2626'); api.scene.add(g2);
      var pipe = kit.cyl(0.025, 0.7, '#94a3b8', 0.3, 0.6); pipe.rotation.z = Math.PI / 2; pipe.position.set(0, 0.62, 0.28); api.scene.add(pipe);
      var ppe = kit.box(0.22, 0.08, 0.16, '#f59e0b', 0.6, 0); ppe.position.set(-1.1, 0.56, 0.4); ppe.userData = { pick: true, action: 'ppe' }; api.scene.add(ppe); api.pickables.push(ppe);
    },
    sync: function (api, s) {
      var q = reading1(s);
      if (!api.scene) return;
      api.scene.traverse(function (o) {
        if (o.userData && o.userData.gauge === 'lo') {
          o.material.map = api.kit.gaugeTexture('LOW', q.lo, 600, 'kPa', '#2563eb');
          o.material.needsUpdate = true;
        }
        if (o.userData && o.userData.gauge === 'hi') {
          o.material.map = api.kit.gaugeTexture('HIGH', q.hi, 2000, 'kPa', '#dc2626');
          o.material.needsUpdate = true;
        }
      });
    },
    save: function (s) {
      var order = ['Low', 'Medium', 'High'];
      var rows = order.map(function (name) {
        var r = s.rows.filter(function (x) { return x.fan === name; })[0].raw;
        return [r.air, r.ain, r.aout, r.lo, r.hi, r.t1, r.t2, r.t3, r.w];
      });
      var rec = LK.lab('l1'); rec.r = rows; rec.ta = 26;
    },
    summary: function (s) { return 'Three fan speeds recorded. Cooling and COP use your own readings on the next screens.'; }
  });

  function stepWait() { return false; }
  function reading1(s) {
    var flows = [0, 40, 65, 95];
    var v = flows[s.ef] || 0;
    if (!s.cf || !v) return { air: v, ain: 26, aout: 26, lo: 190, hi: 190, t1: 26, t2: 26, t3: 26, w: 0 };
    var st = MD.lab1.steady({ v: v, ta: 26, cond: 1 });
    var o = MD.lab1.out(st, { v: v, ta: 26 });
    var k = s.settled ? 1 : Math.min(1, s.t / 4);
    return { air: v, ain: 26, aout: noise(26 + (o.aout - 26) * k, 0.05), lo: noise(190 + (o.lo - 190) * k, 1.2), hi: noise(190 + (o.hi - 190) * k, 2), t1: o.t1, t2: o.t2, t3: o.t3, w: o.w * k };
  }

  /* Lab 2: wet bulb, coil, condensate. */
  replace('l2_run', {
    steps: ['Wet both wicks', 'Start the fan and open chilled water', 'Empty the jug and set drier air', 'Read thermometers and collect water', 'Repeat with humid air', 'Save both rows'],
    chartLo: 8, chartHi: 30, intro: 'A dry wick makes the wet bulb read the same as the dry bulb.',
    voice: 'Prepare the duct, then measure drier air and humid air.',
    start: function () { return { wick: false, fan: false, coil: false, jug: false, hum: 0, t: 0, rows: [], collect: 0 }; },
    live: function (s) { var q = reading2(s); return [['Dry in', q.dbi.toFixed(1) + ' °C'], ['Wet in', q.wbi.toFixed(1) + ' °C'], ['Dry out', q.dbo.toFixed(1) + ' °C'], ['Wet out', q.wbo.toFixed(1) + ' °C'], ['Water', Math.round(q.ml) + ' mL']]; },
    chartValue: function (s) { return reading2(s).dbo; },
    table: function (log) { return '<tr><th>Air</th><th>Dry out</th><th>mL</th></tr>' + log.map(function (r) { return '<tr><td>' + r.n + '</td><td>' + r.dbo + '</td><td>' + r.ml + '</td></tr>'; }).join(''); },
    actions: function (s) {
      var a = [];
      if (!s.wick) a.push({ id: 'wick', label: 'Wet wicks', pri: true });
      if (!s.fan) a.push({ id: 'fan', label: 'Start fan', pri: true });
      if (!s.coil) a.push({ id: 'coil', label: 'Open chilled water', pri: true });
      if (!s.jug) a.push({ id: 'jug', label: 'Empty jug', pri: true });
      if (s.wick && s.fan && s.coil && s.jug) {
        a.push({ id: 'dry', label: 'Drier air' }, { id: 'wet', label: 'Humid air' }, { id: 'water', label: 'Collect water 10 min', pri: true }, { id: 'rec', label: 'Record row', pri: true });
      }
      if (s.rows.length === 2) a.push({ id: 'save', label: 'Save lab', pri: true });
      return a;
    },
    act: function (id, s) {
      if (id === 'wick') { s.wick = true; return { msg: 'Wicks wet. The wet bulb can now read below the dry bulb.', advance: true }; }
      if (id === 'fan') { s.fan = true; return { msg: 'Air is moving through the duct.', advance: true }; }
      if (id === 'coil') { if (!s.fan) return { bad: true, msg: 'Start the fan before the coil. A cold coil with no air can ice up.' }; s.coil = true; return { msg: 'Chilled water is flowing.', advance: true }; }
      if (id === 'jug') { s.jug = true; return { msg: 'Jug empty.', advance: true }; }
      if (id === 'dry' || id === 'wet') { s.hum = id === 'wet' ? 1 : 0; s.t = 0; s.collect = 0; return { msg: id === 'wet' ? 'Humidifier on high.' : 'Humidifier on low.' }; }
      if (id === 'water') { if (s.t < 4) return { bad: true, msg: 'Wait until the thermometers settle before you collect water.' }; s.collect = 1; return { msg: 'Ten minutes of condensate collected. Read the jug.' }; }
      if (id === 'rec') {
        if (!s.collect) return { bad: true, msg: 'Collect the water before you record the row.' };
        var q = reading2(s), n = s.hum ? 'Humid' : 'Drier';
        if (s.rows.some(function (r) { return r.n === n; })) return { bad: true, msg: 'That row is already recorded.' };
        var row = { n: n, dbo: q.dbo.toFixed(1), ml: Math.round(q.ml), raw: q };
        s.rows.push(row); return { msg: n + ' air recorded.', log: row, advance: true };
      }
      if (id === 'save') { if (s.rows.length < 2) return { bad: true, msg: 'Record both humidity levels.' }; return { done: true }; }
    },
    tick: function (s, dt) { if (s.fan && s.coil) s.t += dt; },
    build: function (api, kit) {
      var duct = kit.box(1.8, 0.28, 0.36, '#cbd5e1', 0.35, 0.4); duct.position.set(0, 0.85, 0); api.scene.add(duct);
      var coil = kit.box(0.12, 0.26, 0.34, '#38bdf8', 0.3, 0.5); coil.position.set(0.1, 0.85, 0); coil.userData = { pick: true, action: 'coil' }; api.scene.add(coil); api.pickables.push(coil);
      var jug = kit.cyl(0.08, 0.16, '#e0f2fe', 0.2, 0); jug.position.set(0.15, 0.6, 0.28); jug.userData = { pick: true, action: 'jug' }; api.scene.add(jug); api.pickables.push(jug);
    },
    save: function (s) {
      var rows = ['Drier', 'Humid'].map(function (n) { var q = s.rows.filter(function (r) { return r.n === n; })[0].raw; return [q.dbi, q.wbi, q.air, q.dbo, q.wbo, q.ml]; });
      LK.lab('l2').r = rows;
    },
    summary: function () { return 'Both humidity runs are saved for the psychrometric chart.'; }
  });
  function reading2(s) {
    var rh = s.hum ? 0.70 : 0.46;
    var st = MD.lab2.state(rh, 150, 27);
    if (!s.wick) { st.wb1 = st.t1; st.wb2 = s.coil ? st.t2 : st.t1; }
    if (!s.fan || !s.coil) return { dbi: 27, wbi: s.wick ? st.wb1 : 27, air: s.fan ? 150 : 0, dbo: 27, wbo: 27, ml: 0 };
    var k = Math.min(1, s.t / 4);
    return { dbi: st.t1, wbi: st.wb1, air: 150, dbo: 27 + (st.t2 - 27) * k, wbo: st.wb1 + (st.wb2 - st.wb1) * k, ml: s.collect ? st.ml10 : 0 };
  }

  /* Lab 3: manifold, superheat, subcooling. */
  replace('l3_run', {
    steps: ['Put on goggles and gloves', 'Zero the gauges and close both hand valves', 'Connect blue to suction and red to liquid', 'Cover the clamp thermometer', 'Run and record five indoor loads', 'Save the lab'],
    chartLo: 0, chartHi: 20, intro: 'Connect the manifold only after the valves are closed and the gauges read zero.',
    voice: 'Set up the gauge set safely, then measure superheat at five indoor loads.',
    start: function () { return { ppe: false, zero: false, valves: false, blue: false, red: false, cover: false, load: 0, t: 0, rows: [] }; },
    live: function (s) { var q = reading3(s); return [['Low', Math.round(q.lo) + ' kPa'], ['High', Math.round(q.hi) + ' kPa'], ['Suction', q.ts.toFixed(1) + ' °C'], ['Liquid', q.tl.toFixed(1) + ' °C'], ['Superheat', q.sh.toFixed(1) + ' K']]; },
    chartValue: function (s) { return reading3(s).sh; },
    table: function (log) { return '<tr><th>WB</th><th>SH</th><th>SC</th></tr>' + log.map(function (r) { return '<tr><td>' + r.w + '</td><td>' + r.sh + '</td><td>' + r.sc + '</td></tr>'; }).join(''); },
    actions: function (s) {
      var a = [];
      if (!s.ppe) a.push({ id: 'ppe', label: 'Put on PPE', pri: true });
      else if (!s.zero) a.push({ id: 'zero', label: 'Zero gauges', pri: true });
      else if (!s.valves) a.push({ id: 'valves', label: 'Close hand valves', pri: true });
      else if (!s.blue) a.push({ id: 'blue', label: 'Connect blue hose', pri: true });
      else if (!s.red) a.push({ id: 'red', label: 'Connect red hose', pri: true });
      else if (!s.cover) a.push({ id: 'cover', label: 'Cover clamp', pri: true });
      else {
        a.push({ id: 'load', label: 'Next load' }, { id: 'rec', label: 'Record load', pri: true });
      }
      if (s.rows.length === 5) a.push({ id: 'save', label: 'Save lab', pri: true });
      return a;
    },
    act: function (id, s) {
      if (id === 'ppe') { s.ppe = true; return { msg: 'Goggles and gloves on. Liquid refrigerant can freeze skin.', advance: true }; }
      if (id === 'zero') { s.zero = true; return { msg: 'Both gauges now read 0 kPa with no hose connected.', advance: true }; }
      if (id === 'valves') { s.valves = true; return { msg: 'Hand valves closed. The two sides stay separate.', advance: true }; }
      if (id === 'blue') { if (!s.valves) return { bad: true, msg: 'Close the hand valves before you connect a hose.' }; s.blue = true; return { msg: 'Blue hose on the suction port.', advance: true }; }
      if (id === 'red') { s.red = true; return { msg: 'Red hose on the liquid port.', advance: true }; }
      if (id === 'cover') { s.cover = true; s.t = 0; return { msg: 'Clamp covered, so it reads the pipe and not the warm air.', advance: true }; }
      if (id === 'load') { s.load = (s.load + 1) % 5; s.t = 0; return { msg: 'Indoor wet bulb set to ' + MD.lab3.loads[s.load] + ' °C. Wait for the readings to settle.' }; }
      if (id === 'rec') {
        if (s.t < 3) return { bad: true, msg: 'Wait until the pressures settle.' };
        var q = reading3(s), w = MD.lab3.loads[s.load];
        if (s.rows.some(function (r) { return r.w === w; })) return { bad: true, msg: 'This load is already recorded. Choose the next load.' };
        var row = { w: w, sh: q.sh.toFixed(1), sc: q.sc.toFixed(1), raw: q };
        s.rows.push(row); return { msg: 'Load ' + w + ' °C recorded.', log: row, advance: s.rows.length === 5 };
      }
      if (id === 'save') { if (s.rows.length < 5) return { bad: true, msg: 'Record all five loads.' }; return { done: true }; }
    },
    tick: function (s, dt) { if (s.cover) s.t += dt; },
    build: function (api, kit) {
      var unit = kit.box(0.9, 0.7, 0.4, '#e2e8f0', 0.4, 0.15); unit.position.set(0.3, 0.9, 0); api.scene.add(unit);
      var man = kit.box(0.46, 0.28, 0.08, '#f8fafc', 0.4, 0.1); man.position.set(-0.7, 0.85, 0.2); api.scene.add(man);
      var blue = kit.cyl(0.025, 0.5, '#2563eb', 0.5, 0); blue.rotation.z = Math.PI / 2; blue.position.set(-0.35, 0.7, 0.25); blue.userData = { pick: true, action: 'blue', drop: 'blue' }; api.scene.add(blue); api.pickables.push(blue);
      var red = kit.cyl(0.025, 0.5, '#dc2626', 0.5, 0); red.rotation.z = Math.PI / 2; red.position.set(-0.35, 0.62, 0.32); red.userData = { pick: true, action: 'red', drop: 'red' }; api.scene.add(red); api.pickables.push(red);
    },
    save: function (s) {
      var rows = MD.lab3.loads.map(function (w) { var q = s.rows.filter(function (r) { return r.w === w; })[0].raw; return [q.lo, q.hi, q.ts, q.tl]; });
      LK.lab('l3').r = rows;
    },
    summary: function () { return 'Five loads recorded. Superheat and subcooling are calculated from your pressures and pipe temperatures.'; }
  });
  function reading3(s) {
    var w = MD.lab3.loads[s.load], g = MD.lab3.steady(w, 30, s.cover);
    if (!s.blue || !s.red) return { lo: 0, hi: 0, ts: 30, tl: 30, sh: 0, sc: 0 };
    var k = Math.min(1, s.t / 3);
    var lo = (MD.p410(g.Te) - 101) * k, hi = (MD.p410(g.Tc) - 101) * k;
    var ts = 30 + (g.ts - 30) * k, tl = 30 + (g.tl - 30) * k;
    return { lo: noise(lo, 1.5), hi: noise(hi, 2), ts: noise(ts, 0.05), tl: noise(tl, 0.05), sh: ts - g.Te, sc: g.Tc - tl };
  }

  /* Home labs */
  replace('t1_do', {
    steps: ['Fill two cups with warm water', 'Place one cup in still air and one in front of the fan', 'Put the thermometer in a cup', 'Record every 2 minutes to 10 minutes', 'Repeat for the other cup', 'Save the curves'],
    chartLo: 20, chartHi: 48, intro: 'Never use boiling water. Keep the fan plug dry.',
    voice: 'Measure how fast two cups of warm water cool, one in still air and one in front of a fan.',
    start: function () { return { filled: false, fan: false, cup: '', probe: false, min: 0, still: [], blown: [] }; },
    live: function (s) { return [['Time', s.min + ' min'], ['Probe', s.probe ? tempCup(s).toFixed(1) + ' °C' : '—'], ['Still rows', String(s.still.length)], ['Fan rows', String(s.blown.length)]]; },
    chartValue: function (s) { return s.probe ? tempCup(s) : 45; },
    table: function (log) { return '<tr><th>Cup</th><th>min</th><th>°C</th></tr>' + log.map(function (r) { return '<tr><td>' + r.cup + '</td><td>' + r.min + '</td><td>' + r.t + '</td></tr>'; }).join(''); },
    actions: function (s) {
      var a = [];
      if (!s.filled) a.push({ id: 'fill', label: 'Fill both cups', pri: true });
      else {
        a.push({ id: 'still', label: 'Still cup' }, { id: 'fan', label: 'Fan cup' }, { id: 'probe', label: 'Place thermometer', pri: true }, { id: 'wait', label: 'Wait 2 min' }, { id: 'rec', label: 'Record', pri: true });
      }
      if (s.still.length >= 6 && s.blown.length >= 6) a.push({ id: 'save', label: 'Save lab', pri: true });
      return a;
    },
    act: function (id, s) {
      if (id === 'fill') { s.filled = true; return { msg: 'Both cups start near 45 °C.', advance: true }; }
      if (id === 'still' || id === 'fan') { s.cup = id; s.probe = false; return { msg: 'Now place the thermometer in the ' + id + ' cup.' }; }
      if (id === 'probe') { if (!s.cup) return { bad: true, msg: 'Choose a cup first.' }; s.probe = true; return { msg: 'Probe reads ' + tempCup(s).toFixed(1) + ' °C.', advance: true }; }
      if (id === 'wait') { if (!s.probe) return { bad: true, msg: 'Place the thermometer first.' }; s.min = Math.min(10, s.min + 2); return { msg: 'Time is ' + s.min + ' min. Probe ' + tempCup(s).toFixed(1) + ' °C.' }; }
      if (id === 'rec') {
        if (!s.probe) return { bad: true, msg: 'Place the thermometer before you record.' };
        var row = { cup: s.cup, min: s.min, t: tempCup(s).toFixed(1) };
        (s.cup === 'fan' ? s.blown : s.still).push(row);
        return { msg: 'Recorded ' + row.t + ' °C.', log: row };
      }
      if (id === 'save') return { done: true };
    },
    tick: function () {},
    build: function (api, kit) {
      var c1 = kit.cyl(0.12, 0.22, '#fb923c', 0.3, 0); c1.position.set(-0.35, 0.62, 0.1); c1.userData = { pick: true, action: 'still' }; api.scene.add(c1); api.pickables.push(c1);
      var c2 = kit.cyl(0.12, 0.22, '#38bdf8', 0.3, 0); c2.position.set(0.35, 0.62, 0.1); c2.userData = { pick: true, action: 'fan' }; api.scene.add(c2); api.pickables.push(c2);
      var th = kit.cyl(0.015, 0.28, '#94a3b8', 0.3, 0.4); th.position.set(0, 0.7, 0.4); th.userData = { pick: true, action: 'probe', drop: 'probe' }; api.scene.add(th); api.pickables.push(th);
      var fan = kit.cyl(0.16, 0.04, '#334155', 0.4, 0.3); fan.rotation.x = Math.PI / 2; fan.position.set(0.7, 0.85, -0.2); api.scene.add(fan);
    },
    save: function (s) { LK.lab('h1').still = s.still.map(function (r) { return +r.t; }); LK.lab('h1').fan = s.blown.map(function (r) { return +r.t; }); },
    summary: function (s) {
      var a = s.still[s.still.length - 1], b = s.blown[s.blown.length - 1];
      return 'The fan cup finished at ' + (b ? b.t : '—') + ' °C and the still cup at ' + (a ? a.t : '—') + ' °C. Moving air carried heat away faster.';
    }
  });
  function tempCup(s) { var k = s.cup === 'fan' ? 0.085 : 0.038; return 24 + 21 * Math.exp(-k * s.min); }

  replace('t2_do', {
    steps: ['Check both thermometers match', 'Tie and wet the cotton wick', 'Fan both thermometers', 'Read dry bulb and wet bulb', 'Repeat in three rooms', 'Save the humidity results'],
    chartLo: 18, chartHi: 30, intro: 'Use the wet cotton only after both thermometers agree.',
    voice: 'Measure dry bulb and wet bulb in three rooms and find which air is most humid.',
    start: function () { return { room: 0, wick: false, fan: 0, rows: [] }; },
    live: function (s) { var r = rooms2[s.room]; var wet = s.wick && s.fan >= 3 ? r.wb : r.db; return [['Room', r.n], ['Dry', r.db.toFixed(1) + ' °C'], ['Wet', wet.toFixed(1) + ' °C']]; },
    chartValue: function (s) { var r = rooms2[s.room]; return s.wick && s.fan >= 3 ? r.wb : r.db; },
    table: function (log) { return '<tr><th>Room</th><th>RH</th></tr>' + log.map(function (r) { return '<tr><td>' + r.n + '</td><td>' + r.rh + '</td></tr>'; }).join(''); },
    actions: function (s) {
      return [{ id: 'wick', label: 'Wet cotton', pri: !s.wick }, { id: 'fan', label: 'Fan thermometers' }, { id: 'rec', label: 'Record room', pri: true }, { id: 'next', label: 'Next room' }, { id: 'save', label: 'Save lab', pri: true }];
    },
    act: function (id, s) {
      if (id === 'wick') { s.wick = true; return { msg: 'Cotton wet.', advance: true }; }
      if (id === 'fan') { if (!s.wick) return { bad: true, msg: 'Wet the cotton first, or the wet bulb stays equal to the dry bulb.' }; s.fan = Math.min(3, s.fan + 1); return { msg: 'Fanned ' + s.fan + ' of 3.' }; }
      if (id === 'rec') {
        if (!s.wick || s.fan < 3) return { bad: true, msg: 'Wet the wick and fan until the wet bulb settles.' };
        var r = rooms2[s.room], w = MD.air.wwb(r.db, r.wb), rh = Math.round(MD.air.rh(r.db, w) * 100);
        var row = { n: r.n, rh: rh + '%' }; s.rows[s.room] = row; return { msg: r.n + ' humidity ' + rh + '%.', log: row, advance: true };
      }
      if (id === 'next') { s.room = Math.min(2, s.room + 1); s.wick = false; s.fan = 0; return { msg: 'Now in the ' + rooms2[s.room].n + '.' }; }
      if (id === 'save') { if (s.rows.filter(Boolean).length < 3) return { bad: true, msg: 'Record all three rooms.' }; return { done: true }; }
    },
    tick: function () {},
    build: function (api, kit) {
      var d = kit.cyl(0.03, 0.4, '#dc2626', 0.3, 0.1); d.position.set(-0.2, 0.75, 0); api.scene.add(d);
      var w = kit.cyl(0.03, 0.4, '#2563eb', 0.3, 0.1); w.position.set(0.2, 0.75, 0); w.userData = { pick: true, action: 'wick' }; api.scene.add(w); api.pickables.push(w);
    },
    save: function (s) { LK.lab('h2').rows = s.rows; },
    summary: function () { return 'Three rooms recorded. The room with the wet bulb closest to the dry bulb is the most humid.'; }
  });
  var rooms2 = [{ n: 'Kitchen', db: 28, wb: 21.5 }, { n: 'Bedroom', db: 26.5, wb: 22 }, { n: 'Store', db: 24, wb: 23 }];

  replace('t3_do', {
    steps: ['Find the rating label', 'Read refrigerant and charge', 'Do not open the machine', 'Look up GWP and compute charge times GWP', 'Repeat on the second machine', 'Save the comparison'],
    chartLo: 0, chartHi: 2500, intro: 'Read the label only. Opening a sealed system can release refrigerant.',
    voice: 'Read the labels on two machines and compare their climate effect.',
    start: function () { return { i: 0, read: false, rows: [] }; },
    live: function (s) { var m = machines[s.i]; return [['Machine', m.n], ['Label', s.read ? m.gas + ', ' + m.g + ' g' : 'Not read'], ['Effect', s.read ? (m.kg * m.gwp).toFixed(1) + ' kg CO2' : '—']]; },
    chartValue: function (s) { var m = machines[s.i]; return s.read ? m.kg * m.gwp : 0; },
    table: function (log) { return '<tr><th>Machine</th><th>kg CO2</th></tr>' + log.map(function (r) { return '<tr><td>' + r.n + '</td><td>' + r.co2 + '</td></tr>'; }).join(''); },
    actions: function () { return [{ id: 'read', label: 'Read label', pri: true }, { id: 'open', label: 'Open cover' }, { id: 'rec', label: 'Record machine', pri: true }, { id: 'next', label: 'Other machine' }, { id: 'save', label: 'Save lab', pri: true }]; },
    act: function (id, s) {
      if (id === 'open') return { bad: true, msg: 'Stop. Do not open the machine. The label is enough.' };
      if (id === 'read') { s.read = true; return { msg: machines[s.i].n + ' uses ' + machines[s.i].gas + '.', advance: true }; }
      if (id === 'rec') {
        if (!s.read) return { bad: true, msg: 'Read the label first.' };
        var m = machines[s.i], row = { n: m.n, co2: (m.kg * m.gwp).toFixed(1) };
        s.rows[s.i] = row; return { msg: 'Climate effect ' + row.co2 + ' kg CO2. GWP is IPCC AR4.', log: row, advance: true };
      }
      if (id === 'next') { s.i = s.i ? 0 : 1; s.read = false; return { msg: 'Now reading the ' + machines[s.i].n + '.' }; }
      if (id === 'save') { if (s.rows.filter(Boolean).length < 2) return { bad: true, msg: 'Record both machines.' }; return { done: true }; }
    },
    tick: function () {},
    build: function (api, kit) {
      var a = kit.box(0.5, 0.7, 0.4, '#e2e8f0', 0.4, 0.1); a.position.set(-0.45, 0.9, 0); a.userData = { pick: true, action: 'read' }; api.scene.add(a); api.pickables.push(a);
      var b = kit.box(0.7, 0.55, 0.4, '#cbd5e1', 0.4, 0.15); b.position.set(0.5, 0.82, 0); b.userData = { pick: true, action: 'next' }; api.scene.add(b); api.pickables.push(b);
    },
    save: function (s) { LK.lab('h3').got = { fridge: !!s.rows[0], ac: !!s.rows[1] }; },
    summary: function () { return 'The air conditioner has the larger climate effect because charge times GWP is much larger.'; }
  });
  var machines = [{ n: 'Kitchen fridge', gas: 'R-600a', g: 45, kg: 0.045, gwp: 3 }, { n: 'Split air conditioner', gas: 'R-410A', g: 1150, kg: 1.15, gwp: 2088 }];
})();
