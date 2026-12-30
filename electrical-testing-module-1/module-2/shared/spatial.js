// A step-controlled 3D animation of the topic process, using the course bench scene.
import { el } from './player.js';

const TOPICS = {
  safety: {
    title: 'Safety start',
    show(c) { c.show('loop'); if (c.st()) { c.st().on = 0; if (c.st().marks) c.st().marks.visible = false; } c.set({ meter: false, leads: false, frame: 'solo', flow: null }); },
    steps: [
      { cap: 'The battery is connected and the loop is closed.', apply(c) { if (c.st()) c.st().on = 1; c.set({ flow: 'V' }); } },
      { cap: 'Current moves around the closed loop.', apply(c) { if (c.st()) c.st().on = 1; c.set({ flow: 'A' }); } },
      { cap: 'Disconnect the battery before you change a part.', apply(c) { if (c.st()) c.st().on = 0; c.set({ flow: null }); } }
    ]
  },
  t11: {
    title: 'Electrical quantities',
    show(c) { c.show('loop'); if (c.st()) { c.st().on = 0; if (c.st().marks) c.st().marks.visible = false; } c.set({ meter: false, leads: false, frame: 'solo', flow: null }); },
    steps: [
      { cap: 'Voltage is the push from the battery.', apply(c) { if (c.st()) c.st().on = 1; c.set({ flow: 'V' }); } },
      { cap: 'Current is the flow of charge around the loop.', apply(c) { if (c.st()) c.st().on = 1; c.set({ flow: 'A' }); } },
      { cap: 'The lamp resists the flow and takes power.', apply(c) { if (c.st()) { c.st().on = 1; c.st().heat = 1; } c.set({ flow: 'A' }); } },
      { cap: 'Open the switch and the current stops.', apply(c) { if (c.st()) { c.st().on = 0; c.st().heat = 0; } c.set({ flow: null }); } }
    ]
  },
  t12: {
    title: 'Measurement principles',
    show(c) { c.show('s100'); c.set({ meter: true, leads: true, frame: 'bench', dial: 5, red: 'V', blk: 'COM', link: 0, flow: null }); c.stage.m.disp.show('0.00', 'V=', true); },
    steps: [
      { cap: 'A voltmeter is connected across the battery.', apply(c) { const p = c.stage.pts; c.set({ redTip: p.A, blkTip: p.N, link: 0, flow: 'V' }); c.stage.m.disp.show('6.24', 'V=', true); } },
      { cap: 'The same meter across the first resistor.', apply(c) { const p = c.stage.pts; c.set({ redTip: p.A, blkTip: p.M, link: 0 }); c.stage.m.disp.show('1.95', 'V=', true); } },
      { cap: 'Current is measured in line, with the link open.', apply(c) { const p = c.stage.pts; c.set({ red: 'mA', redTip: p.G, blkTip: p.N, link: 1, flow: 'A' }); c.stage.m.disp.show('19.5', 'mA=', true); } },
      { cap: 'Close the link again before the next voltage reading.', apply(c) { c.set({ link: 0, red: 'V', redTip: null, blkTip: null, flow: null }); c.stage.m.disp.show('0.00', 'V=', true); } }
    ]
  },
  t13: {
    title: 'Units and accuracy',
    show(c) { c.show('cell'); c.set({ meter: true, leads: true, frame: 'bench', dial: 3, red: 'V', blk: 'COM' }); c.stage.m.disp.show('2', 'V=', true); },
    steps: [
      { cap: 'On the 600 V range the cell reads only 2 V.', apply(c) { c.set({ dial: 3 }); c.stage.m.disp.show('2', 'V=', true); } },
      { cap: 'On the 20 V range the same cell reads 1.59 V.', apply(c) { c.set({ dial: 5 }); c.stage.m.disp.show('1.59', 'V=', true); } },
      { cap: 'On the 2 V range the reading settles at 1.587 V.', apply(c) { c.set({ dial: 6 }); c.stage.m.disp.show('1.587', 'V=', true); } },
      { cap: 'The last digit can still move by a little.', apply(c) { c.set({ dial: 6 }); c.stage.m.disp.show('1.586', 'V=', true); } }
    ]
  },
  t21: {
    title: 'Multimeters',
    show(c) { c.show(null); c.set({ meter: true, bench: false, frame: 'hero', dial: 0, leads: true, red: null, blk: 'COM', open: 0 }); c.stage.m.disp.show('', '', false); },
    steps: [
      { cap: 'The dial starts at off. The display is blank.', apply(c) { c.set({ dial: 0, open: 0 }); c.stage.m.disp.show('', '', false); } },
      { cap: 'Turn the dial to DC volts and fit the red lead in V Ω.', apply(c) { c.set({ dial: 5, red: 'V' }); c.stage.m.disp.show('0.00', 'V=', true); } },
      { cap: 'A closer range shows more digits.', apply(c) { c.set({ dial: 6, red: 'V' }); c.stage.m.disp.show('1.587', 'V=', true); } },
      { cap: 'Open the case to see the fuse that protects the meter.', apply(c) { c.set({ open: 1, frame: 'open' }); } }
    ]
  },
  t22: {
    title: 'Clamp meters',
    show(c) { c.show('clamp'); c.set({ meter: false, leads: false, frame: 'clamp' }); const s = c.st(); s?.load?.('kettle'); s?.put?.(null); if (s?.cm) { s.cm.t.open = 1; s.cm.disp.show('0.00', 'A~', true); } },
    steps: [
      { cap: 'Open the jaws. The clamp is ready.', apply(c) { const s = c.st(); s?.put?.(null); if (s?.cm) { s.cm.t.open = 1; s.cm.disp.show('0.00', 'A~', true); } } },
      { cap: 'Close the jaws around the live wire only. The kettle reads 9.87 A.', apply(c) { const s = c.st(); s?.put?.('l'); if (s?.cm) { s.cm.t.open = 0; s.cm.disp.show('9.87', 'A~', true); } } },
      { cap: 'The neutral wire carries the same current back.', apply(c) { const s = c.st(); s?.put?.('n'); if (s?.cm) { s.cm.t.open = 0; s.cm.disp.show('9.87', 'A~', true); } } },
      { cap: 'Around the whole cable the two fields cancel. The reading is 0.00 A.', apply(c) { const s = c.st(); s?.put?.('cab'); if (s?.cm) { s.cm.t.open = 0; s.cm.disp.show('0.00', 'A~', true); } } }
    ]
  },
  t23: {
    title: 'Insulation and continuity',
    show(c) { c.show('cable'); c.set({ meter: false, leads: false, frame: 'cables' }); const s = c.st(); s?.cable?.('A'); if (s) { s.tool = 'c'; s.a = null; s.b = null; s.home?.(); s.T?.c.disp.show('OL', 'Ω', true); } },
    steps: [
      { cap: 'The cable is disconnected. The continuity tester is ready.', apply(c) { const s = c.st(); if (s) { s.tool = 'c'; s.a = null; s.b = null; s.T.c.disp.show('OL', 'Ω', true); } } },
      { cap: 'End to end on the live conductor, cable A reads 0.17 Ω.', apply(c) { const s = c.st(); if (s) { s.tool = 'c'; s.a = 'L1'; s.b = 'L2'; s.T.c.disp.show('0.17', 'Ω', true); } } },
      { cap: 'The cover test uses 500 V between live and neutral.', apply(c) { const s = c.st(); if (s) { s.tool = 'i'; s.volt = 1; s.a = 'L1'; s.b = 'N1'; s.T.i.disp.show('250', 'MΩ', true); } } },
      { cap: 'A cover below 1 MΩ fails. Cable B reads 0.35 MΩ.', apply(c) { const s = c.st(); s?.cable?.('B'); if (s) { s.tool = 'i'; s.volt = 1; s.a = 'L1'; s.b = 'N1'; s.T.i.disp.show('0.35', 'MΩ', true); } } }
    ]
  }
};

export function spatialScreen(id, topic) {
  return { id, run: async c => {
    const spec = TOPICS[topic];
    c.layout('lab');
    spec.show(c);
    c.drag(true);
    let i = 0, playing = false, timer = 0;
    const box = el('div', 'spatial');
    const cap = el('p', 'note', spec.steps[0].cap);
    const scrub = el('input');
    scrub.type = 'range'; scrub.min = 0; scrub.max = spec.steps.length - 1; scrub.step = 1; scrub.value = 0;
    scrub.setAttribute('aria-label', 'Animation step');
    const row = el('div', 'row filmctl');
    const play = el('button', 'pri', 'Play');
    const back = el('button', '', 'Previous step');
    const next = el('button', '', 'Next step');
    const look = el('button', '', 'Look round');
    row.append(play, back, next, look);
    box.append(el('p', 'xr-badges', '<span>3D</span>'), el('b', '', spec.title), cap, scrub, row);
    c.body(box);

    const show = n => {
      i = Math.max(0, Math.min(spec.steps.length - 1, n));
      scrub.value = String(i);
      cap.textContent = spec.steps[i].cap;
      spec.steps[i].apply(c);
      back.disabled = i === 0;
      next.disabled = i === spec.steps.length - 1;
    };
    const stop = () => { playing = false; play.textContent = 'Play'; clearInterval(timer); };
    play.onclick = () => {
      if (playing) return stop();
      playing = true; play.textContent = 'Pause';
      timer = setInterval(() => { if (!c.live()) return stop(); if (i >= spec.steps.length - 1) return stop(); show(i + 1); }, 2200);
    };
    back.onclick = () => { stop(); show(i - 1); };
    next.onclick = () => { stop(); show(i + 1); };
    look.onclick = () => c.set({ oy: (c.stage.t.oy || 0) + 0.4 });
    scrub.oninput = () => { stop(); show(+scrub.value); };
    show(0);
    await c.press('Finish the animation');
    stop();
    c.drag(false);
    c.done();
  } };
}
