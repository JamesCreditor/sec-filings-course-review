// Practical labs for Module 1. Each lab is one bench job, done in the order a technician would do it.
import { meterLab } from './shared/meterlab.js';
import { practice, closePractice } from './shared/practice.js';
import { el } from './shared/player.js';
import { buildLed, tryResistors, buildSeries, measureSeries, repeatCell } from './homelab.js';

const PSU = {
  r100: v => v / 98.4,
  lamp: v => v <= 0 ? 0 : v < 4 ? 0.052 * (v / 2) ** Math.log2(1.5) : 0.078 * (v / 4) ** (Math.log(100 / 78) / Math.log(1.5))
};

function supply(c, fit) {
  const S = { v: 0, on: false };
  c.show('psu');
  c.set({ meter: false, leads: false, frame: 'psu' });
  const st = c.st();
  Object.assign(st, { fit, on: false, v: 0, i: 0, burn: 0 });
  const dv = el('div', 'dialv');
  const dn = el('button', 'sq', '−'), up = el('button', 'sq', '+'), sw = el('button', '', 'Switch on');
  dn.setAttribute('aria-label', 'Less voltage'); up.setAttribute('aria-label', 'More voltage');
  const row = el('div', 'row'); row.append(dn, dv, up);
  document.querySelectorAll('#body .labc').forEach(n => n.remove());
  const box = el('div', 'labc'); box.append(row, sw); c.add(box);
  const max = fit === 'lamp' ? 7 : 12;
  const amps = () => fit && PSU[fit] ? PSU[fit](S.v) : 0;
  const upd = () => {
    st.fit = fit; st.v = S.v; st.on = S.on; st.i = amps();
    st.burn = S.on && fit === 'r100' && S.v * st.i > 0.5 ? 1 : 0;
    dv.textContent = S.v.toFixed(1) + ' V';
    sw.textContent = S.on ? 'Switch off' : 'Switch on';
    sw.classList.toggle('sel', S.on);
  };
  const step = d => { S.v = Math.max(0, Math.min(max, +(S.v + d).toFixed(1))); upd(); };
  dn.onclick = () => step(-0.5); up.onclick = () => step(0.5);
  sw.onclick = () => { S.on = !S.on; upd(); };
  upd();
  return {
    S,
    fit(next) { fit = next; upd(); },
    current: () => +(amps() * 1000).toFixed(1),
    power: () => S.on ? S.v * amps() : 0
  };
}

async function waitUntil(c, fn) {
  while (c.live() && !fn()) await c.wait(150);
}

export async function lab11(c) {
  c.clearRec('1.1'); c.recTag('1.1'); c.layout('lab');
  c.show('psu'); c.set({ meter: false, leads: false, frame: 'psu' });
  Object.assign(c.st(), { fit: null, on: false, v: 0, i: 0, burn: 0 });
  const bench = practice(c, {
    title: 'Lab 1.1 Bench supply',
    job: 'Set the supply, stay inside the resistor rating, and log current against voltage.',
    steps: ['Supply off and at 0 V', 'Fit the 100 Ω resistor', 'Stay at or below 7.1 V', 'Log 2 V, 4 V and 6 V', 'Repeat with the lamp', 'Write the report'],
    hints: ['Switch the supply off before you change the part.', 'The 100 Ω resistor is rated 0.5 W. P = V² / R.', 'Set the voltage, switch on, then record the live current.', 'A lamp does not keep the same resistance as it heats.', 'Use the logged currents, not a guessed value.'],
    note: 'The supply and the part are live on the bench. Current is calculated from the fitted part.'
  });
  await bench.safety('Before power: supply off, voltage at zero, and the 100 Ω resistor ready.');
  let p = supply(c, null);
  await waitUntil(c, () => !p.S.on && p.S.v === 0);
  bench.mark(0); bench.log('Supply start', 'Off, 0.0 V');
  await c.press('Fit the 100 Ω resistor');
  p.fit('r100');
  bench.mark(1);
  await waitUntil(c, () => p.S.on && Math.abs(p.S.v - 2) < 0.01);
  if (p.power() > 0.5) bench.fail('That voltage puts more than 0.5 W in the resistor. Turn it down.');
  bench.mark(2);
  for (const v of [2, 4, 6]) {
    await waitUntil(c, () => p.S.on && Math.abs(p.S.v - v) < 0.01);
    if (p.power() > 0.5) { bench.fail('The resistor is over its 0.5 W rating. Switch off and fit a new one.'); p.S.on = false; }
    const i = p.current();
    bench.log(`Resistor at ${v} V`, `${i} mA`, i);
    c.record('1.1', `Resistor at ${v} V`, `${i} mA`);
  }
  bench.mark(3);
  p = supply(c, 'lamp');
  for (const v of [2, 4, 6]) {
    await waitUntil(c, () => p.S.on && Math.abs(p.S.v - v) < 0.01);
    const i = p.current();
    bench.log(`Lamp at ${v} V`, `${i} mA`, i);
    c.record('1.1', `Lamp at ${v} V`, `${i} mA`);
  }
  bench.mark(4);
  await closePractice(c, { key: '1.1', title: 'Lab report: bench supply', ask: 'How the lamp current differed from the resistor, and why ...' }, bench);
  bench.mark(5);
  c.done();
}

export async function lab12(c) {
  c.clearRec('1.2'); c.recTag('1.2'); c.layout('lab');
  c.show('s100'); c.set({ meter: true, leads: true, frame: 'bench', dial: 0, red: null, blk: 'COM' });
  const bench = practice(c, {
    title: 'Lab 1.2 Voltage and current',
    job: 'Prove the meter, measure voltage across each part, then open the link and measure current.',
    steps: ['Meter on volts', 'Battery voltage', 'Voltage across each resistor', 'Open the link and measure current', 'Check the voltage sum', 'Write the report'],
    hints: ['Voltage is measured across a part. Current is measured in line.', 'Red probe on the more positive point.', 'Open the link only for the current reading.', 'The two resistor voltages should add up to the battery voltage.', 'A meter on the wrong function gives the wrong kind of reading.'],
    note: 'Place both probes on the 3D bench. Drag the view if you need a clearer angle.'
  });
  await bench.safety('Battery circuit only. Prove the meter on the battery before the other readings.');
  const jobs = [
    { circ: 's100', mode: 'v', pair: ['A', 'N'], say: 'n1', unit: 'V', name: 'Battery' },
    { circ: 's100', mode: 'v', pair: ['A', 'M'], say: 'n2', unit: 'V', name: 'Resistor 1, 100 Ω' },
    { circ: 's100', mode: 'v', pair: ['M', 'G'], say: 'n3', unit: 'V', name: 'Resistor 2, 220 Ω' },
    { circ: 's100', mode: 'a', pair: ['G', 'N'], say: 'n5', unit: 'mA', name: 'Current in line' }
  ];
  const vals = [];
  for (let i = 0; i < jobs.length; i++) {
    c.body();
    const r = await meterLab(c, jobs[i], { rec: '1.2' });
    const n = parseFloat(r.t);
    vals.push(n);
    bench.log(jobs[i].name, `${r.t} ${jobs[i].unit}`, n);
    bench.mark(i === 0 ? 1 : i < 3 ? 2 : 3);
  }
  const sum = vals[1] + vals[2];
  bench.log('Sum of resistor voltages', `${sum.toFixed(2)} V`, sum);
  bench.mark(4);
  await closePractice(c, { key: '1.2', title: 'Lab report: voltage and current', ask: 'Whether the resistor voltages add up to the battery, and what the current was ...' }, bench);
  bench.mark(5);
  c.done();
}

export async function lab13(c) {
  c.clearRec('1.3'); c.recTag('1.3'); c.layout('lab');
  c.show('cell'); c.set({ meter: true, leads: true, frame: 'bench', dial: 6, red: 'V', blk: 'COM' });
  const bench = practice(c, {
    title: 'Lab 1.3 Units and accuracy',
    job: 'Choose the range, take five readings of the cell, and record the scatter.',
    steps: ['Fit the leads', 'Choose a range that shows the cell', 'Take five readings', 'Record average and spread', 'Write the report'],
    hints: ['A range that is too large hides the digits you need.', 'Lift the probes between readings.', 'The average is the sum divided by five.', 'Spread is the largest reading minus the smallest.'],
    note: 'Each reading comes from the cell model, with the small scatter a real meter shows.'
  });
  await bench.safety('Use the AA cell only. Do not connect this meter to a wall outlet in this lab.');
  const vals = await repeatCell(c);
  vals.forEach((v, i) => bench.log('Reading ' + (i + 1), v.toFixed(3) + ' V', v));
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const spread = Math.max(...vals) - Math.min(...vals);
  bench.log('Average', avg.toFixed(3) + ' V', avg);
  bench.log('Spread', spread.toFixed(3) + ' V', spread);
  c.record('1.3', 'Average of five', avg.toFixed(3) + ' V');
  bench.mark(3);
  await closePractice(c, { key: '1.3', title: 'Lab report: five readings', ask: 'What the average and the spread say about this cell ...' }, bench);
  bench.mark(4);
  c.done();
}

export async function home11(c) {
  c.clearRec('h1'); c.recTag('h1'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 1.1 LED circuit',
    job: 'Build the LED circuit, change the resistor only with the battery disconnected, and log the current.',
    steps: ['Place battery, LED and resistor', 'Check polarity', 'Measure 100 Ω, 220 Ω and 470 Ω', 'Write the report'],
    hints: ['The long leg of the LED faces the plus side.', 'Disconnect the battery before you change the resistor.', 'Current follows I = (3.0 − 1.9) / R.']
  });
  await bench.safety('Two AA cells only. Disconnect the battery before any change.');
  c.show('led'); c.set({ meter: false, leads: false, frame: 'flat' });
  await buildLed(c); bench.mark(1);
  await tryResistors(c);
  [100, 220, 470].forEach(r => {
    const i = ((3.0 - 1.9) / r) * 1000;
    bench.log(`${r} Ω`, `${i.toFixed(1)} mA`, i);
  });
  bench.mark(2);
  await closePractice(c, { key: 'h1', title: 'Lab report: LED circuit', ask: 'How the resistor changed the current and the light ...' }, bench);
  bench.mark(3); c.done();
}

export async function home12(c) {
  c.clearRec('h2'); c.recTag('h2'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 1.2 Series circuit',
    job: 'Build the series circuit with the battery last, then measure the battery and both resistors.',
    steps: ['Place both resistors', 'Connect the battery last', 'Measure three voltages', 'Write the report'],
    hints: ['Fit the battery last.', 'Measure across the battery, then across each resistor.', 'The two resistor voltages should add up to the battery voltage.']
  });
  await bench.safety('Two AA cells only. Build the circuit before you measure.');
  await buildSeries(c); bench.mark(1);
  const vals = await measureSeries(c, meterLab);
  ['Battery', 'Resistor 1', 'Resistor 2'].forEach((n, i) => bench.log(n, vals[i].toFixed(2) + ' V', vals[i]));
  bench.mark(2);
  await closePractice(c, { key: 'h2', title: "Lab report: Kirchhoff's voltage law", ask: 'The sum and the battery voltage differ by ...' }, bench);
  bench.mark(3); c.done();
}

export async function home13(c) {
  c.clearRec('h3'); c.recTag('h3'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 1.3 Repeat readings',
    job: 'Take five separate readings of the same cell and record the average and the spread.',
    steps: ['Set the meter', 'Take five readings', 'Record average and spread', 'Write the report'],
    hints: ['Lift the probes between readings.', 'Use all five readings for the average.']
  });
  await bench.safety('One AA cell. Keep the probes on the cell terminals only.');
  const vals = await repeatCell(c);
  vals.forEach((v, i) => bench.log('Reading ' + (i + 1), v.toFixed(3) + ' V', v));
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  bench.log('Average', avg.toFixed(3) + ' V', avg);
  bench.mark(2);
  await closePractice(c, { key: 'h3', title: 'Lab report: repeat readings', ask: 'What the five readings show ...' }, bench);
  bench.mark(3); c.done();
}
