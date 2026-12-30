// Practical labs for Module 2: prove the tester, then do the real measurement sequence.
import { dmmLab } from './shared/dmmlab.js';
import { clampLab } from './clamplab.js';
import { cableLab } from './cablelab.js';
import { practice, closePractice } from './shared/practice.js';
import { homeMeterLab, cableBuild, fuseBench, catLab } from './homelab.js';

const J = {
  tips: { part: 'tips', f: 'ohm', dial: 7, at: ['m', 'm'], say: 'm1', name: 'Test leads', unit: 'Ω' },
  aa: { part: 'aa', f: 'vdc', at: ['p', 'n'], say: 'm2', name: 'Two AA batteries', unit: 'V' },
  r1k: { part: 'r1k', f: 'ohm', at: ['a', 'b'], say: 'm3', name: 'Resistor marked 1 kΩ', unit: 'kΩ' },
  vl: { part: 'circuit', f: 'vdc', at: ['ra', 'rb'], say: 'm5', name: 'Voltage across the load', unit: 'V' },
  il: { part: 'circuit', f: 'adc', at: ['ga', 'gb'], open: 1, link: 1, say: 'm5b', name: 'Load current', unit: 'A' }
};
const K = {
  kl: { load: 'kettle', at: 'l', say: 'r2', name: 'Kettle, live wire' }, kn: { load: 'kettle', at: 'n', say: 'r3', name: 'Kettle, neutral wire' }, kc: { load: 'kettle', at: 'cab', say: 'r4', name: 'Kettle, whole cable' },
  pl: { load: 'pump', at: 'l', say: 'r10', name: 'Pump, live wire' }, pn: { load: 'pump', at: 'n', say: 'r11', name: 'Pump, neutral wire' }, pc: { load: 'pump', at: 'cab', say: 'r12', name: 'Pump, whole cable' }
};

async function dmm(c, key, rec) {
  c.body(); c.layout('lab');
  return dmmLab(c, J[key], { rec });
}

export async function lab21(c) {
  c.clearRec('2.1'); c.layout('lab');
  c.show(null); c.set({ meter: true, bench: false, frame: 'hero', dial: 0, leads: true, red: null, blk: 'COM' });
  c.stage.m.disp.show('', '', false);
  const bench = practice(c, {
    title: 'Lab 2.1 Multimeter',
    job: 'Prove the leads, choose the function and range, then measure voltage, resistance and current.',
    steps: ['Prove the leads', 'Measure the batteries', 'Measure the resistor', 'Measure load voltage and current', 'Check the CAT rating', 'Write the report'],
    hints: ['Tips together on ohms should read near zero.', 'Start on a range that cannot overload, then choose a closer range.', 'Current is measured in line, with the link open.', 'This meter is marked CAT III 600 V. A wall outlet needs that rating or higher.']
  });
  await bench.safety('Inspect the leads. Do not use a cracked lead. This bench meter is marked CAT III 600 V.');
  let r = await dmm(c, 'tips', '2.1'); bench.log('Test leads', Number.isFinite(r.v) ? r.v + ' Ω' : 'Proved', r.v); bench.mark(0);
  r = await dmm(c, 'aa', '2.1'); bench.log('Batteries', r.v + ' V', r.v); bench.mark(1);
  r = await dmm(c, 'r1k', '2.1'); bench.log('Resistor', r.v + ' kΩ', r.v); bench.mark(2);
  const vl = await dmm(c, 'vl', '2.1'); const il = await dmm(c, 'il', '2.1');
  bench.log('Load voltage', vl.v + ' V', vl.v); bench.log('Load current', il.v + ' A', il.v); bench.mark(3);
  c.body(); await catLab(c); bench.mark(4);
  await closePractice(c, { key: '2.1', title: 'Lab report: multimeter', ask: 'Which setup mistakes the meter showed, and why the CAT rating matters ...' }, bench);
  bench.mark(5); c.done();
}

export async function lab22(c) {
  c.clearRec('2.2'); c.layout('lab');
  c.show('clamp'); c.set({ meter: false, leads: false, frame: 'clamp' });
  c.st()?.load?.('kettle'); c.st()?.put?.(null);
  if (c.st()?.cm) { c.st().cm.t.open = 1; c.st().cm.t.dial = 0; c.st().cm.disp.show('', '', false); }
  const bench = practice(c, {
    title: 'Lab 2.2 Clamp meter',
    job: 'Clamp one wire, close the jaws, and compare live, neutral and the whole cable.',
    steps: ['Choose amps AC', 'Clamp the live wire', 'Clamp the neutral', 'Clamp the whole cable', 'Measure the pump leak', 'Write the report'],
    hints: ['A clamp reads the field around the conductor.', 'Jaws must be closed.', 'Around the whole cable the live and neutral fields cancel.', 'This kettle example is a 120 V supply. The later fault example is 240 V.']
  });
  await bench.safety('Clamp only the insulated cable. Do not open a live conductor.');
  bench.mark(0);
  const jobs = ['kl', 'kn', 'kc', 'pl', 'pn', 'pc'];
  for (const k of jobs) {
    c.body();
    const r = await clampLab(c, K[k], { rec: '2.2' });
    bench.log(K[k].name, r.v + ' A', r.v);
    if (k === 'kl') bench.mark(1);
    if (k === 'kn') bench.mark(2);
    if (k === 'kc') bench.mark(3);
  }
  bench.mark(4);
  await closePractice(c, { key: '2.2', title: 'Lab report: clamp meter', ask: 'Where the clamp must go, and what the whole-cable reading showed ...' }, bench);
  bench.mark(5); c.done();
}

export async function lab23(c) {
  c.clearRec('2.3'); c.layout('lab');
  c.show('cable'); c.set({ meter: false, leads: false, frame: 'cables' });
  c.st()?.cable?.('A');
  const bench = practice(c, {
    title: 'Lab 2.3 Continuity and insulation',
    job: 'Zero the leads, prove the copper, then test the cover at 500 V.',
    steps: ['Zero the continuity leads', 'Test copper end to end', 'Set 500 V', 'Test the cover', 'Decide pass or fail', 'Write the report'],
    hints: ['Zero with the tips together.', 'Copper is measured end to end on one wire.', 'The cover test uses two wires at one end, with the cable disconnected.', 'A cover below 1 MΩ fails.']
  });
  await bench.safety('Switch off and disconnect both ends before any continuity or insulation test. 500 V is a test voltage, not a toy setting.');
  const jobs = [
    { cable: 'A', f: 'zero', name: 'Leads, after zero' },
    { cable: 'A', f: 'copper', name: 'Cable A, copper', from: { zeroed: true } },
    { cable: 'A', f: 'cover', name: 'Cable A, cover', from: { zeroed: true } },
    { cable: 'B', f: 'copper', name: 'Cable B, copper', from: { zeroed: true } },
    { cable: 'B', f: 'cover', name: 'Cable B, cover', from: { zeroed: true } }
  ];
  for (const job of jobs) {
    c.body();
    await cableLab(c, job, { rec: '2.3' });
    const row = c.rows('2.3').at(-1);
    bench.log(job.name, row ? row[1] : 'Recorded', parseFloat(row?.[1]));
    if (job.f === 'zero') bench.mark(0);
    if (job.name === 'Cable A, copper') bench.mark(1);
    if (job.name === 'Cable A, cover') bench.mark(3);
  }
  bench.mark(4);
  await closePractice(c, { key: '2.3', title: 'Lab report: cable tests', ask: 'Which cable can be used, and which reading failed the 1 MΩ limit ...' }, bench);
  bench.mark(5); c.done();
}

export async function home21(c) {
  c.clearRec('2.1h'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 2.1 Prove a meter',
    job: 'Prove the leads, measure the batteries three times, then measure the resistor and the wire.',
    steps: ['Prove the leads', 'Three battery readings', 'Resistor and wire', 'Write the report'],
    hints: ['Tips together first.', 'Take three separate battery readings.', 'A good wire beeps on continuity.']
  });
  await bench.safety('Use the batteries and the loose resistor only.');
  await homeMeterLab(c);
  c.rows('2.1h').forEach(r => bench.log(r[0], r[1], parseFloat(r[1])));
  bench.mark(2);
  await closePractice(c, { key: '2.1h', title: 'Lab report: prove a multimeter', ask: 'What limits the accuracy of my results ...' }, bench);
  bench.mark(3); c.done();
}

export async function home22(c) {
  c.clearRec('2.2h'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 2.2 Cable loop',
    job: 'Use a loose cable with two free ends, part the wires, tape one wire, and make the turns.',
    steps: ['Choose a loose piece', 'Open the cover and part the wires', 'Tape one wire', 'Make the turns', 'Write the report'],
    hints: ['Do not open a cable that is still connected.', 'Tape only one wire.', 'The 6 A figure later is a made-up reading for the calculation.']
  });
  await bench.safety('Use only a loose piece with two free ends. The cable is not live.');
  const st = await cableBuild(c);
  bench.log('Turns', String(st.turns), st.turns); bench.mark(3);
  c.save.turns = st.turns; c.keep();
  await closePractice(c, { key: '2.2h', title: 'Lab report: where the clamp goes', ask: 'Where the clamp goes, and why ...' }, bench);
  bench.mark(4); c.done();
}

export async function home23(c) {
  c.clearRec('2.3h'); c.layout('lab');
  const bench = practice(c, {
    title: 'Home lab 2.3 Beeper and fuse',
    job: 'Prove the leads, check the wire, and check the fuse out of circuit.',
    steps: ['Fuse out of the circuit', 'Prove the leads', 'Check the wire and the fuse', 'Write the report'],
    hints: ['Test a fuse out of its circuit, on the table.', 'A beep proves the path is complete. It does not prove the fuse rating.']
  });
  await bench.safety('Take the fuse out of the circuit. Test it on the dry table.');
  await fuseBench(c);
  c.rows('2.3h').forEach(r => bench.log(r[0], r[1], parseFloat(r[1])));
  bench.mark(2);
  await closePractice(c, { key: '2.3h', title: 'Lab report: what a beeper can prove', ask: 'What the beeper proved, and what it cannot prove ...' }, bench);
  bench.mark(3); c.done();
}
