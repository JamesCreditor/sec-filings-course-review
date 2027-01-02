// Virtual home labs for Module 2.
import { dmmLab } from './shared/dmmlab.js';
import { el } from './shared/player.js';

export async function homeMeterLab(c) {
  const jobs = [
    { part: 'tips', f: 'ohm', dial: 7, at: ['m', 'm'], say: 'h2', name: 'My test leads', unit: 'Ω' },
    { part: 'aa', f: 'vdc', at: ['p', 'n'], say: 'h3', name: 'Batteries, reading 1', unit: 'V' },
    { part: 'aa', f: 'vdc', at: ['p', 'n'], say: 'h3', name: 'Batteries, reading 2', unit: 'V' },
    { part: 'aa', f: 'vdc', at: ['p', 'n'], say: 'h3', name: 'Batteries, reading 3', unit: 'V' },
    { part: 'r1k', f: 'ohm', at: ['a', 'b'], say: 'h4', name: 'Resistor, measured', unit: 'kΩ' },
    { part: 'wireA', f: 'cont', at: ['a', 'b'], say: 'h5', name: 'My wire' }
  ];
  for (const job of jobs) {
    c.body();
    await c.say(job.say);
    await dmmLab(c, job, { rec: '2.1h' });
  }
}

export async function cableBuild(c) {
  const st = { stripped: 0, parted: false, taped: false, wiresInTape: 0, turns: 0 };
  const box = el('div', 'labc');
  const view = el('div', 'readout');
  const paint = () => {
    view.innerHTML = `Cover opened: <b>${st.stripped} cm</b><br>Wires parted: <b>${st.parted ? 'yes' : 'no'}</b><br>Tape on one wire: <b>${st.taped ? 'yes' : 'no'}</b><br>Turns through the paper ring: <b>${st.turns}</b>`;
  };
  const strip = el('input'); strip.type = 'range'; strip.min = 0; strip.max = 15; strip.value = 0; strip.setAttribute('aria-label', 'Length of cover opened, centimetres');
  strip.oninput = () => { st.stripped = +strip.value; paint(); };
  const part = el('button', '', 'Part the two wires', () => { if (st.stripped >= 10) { st.parted = true; paint(); } });
  const tape = el('button', '', 'Put tape round one wire', () => { if (st.parted) { st.taped = true; st.wiresInTape = 1; paint(); } });
  const both = el('button', '', 'Put tape round both wires', () => { if (st.parted) { st.taped = true; st.wiresInTape = 2; paint(); } });
  const turn = el('button', '', 'Pass the wire through the paper ring', () => { if (st.taped && st.wiresInTape === 1) { st.turns++; paint(); } });
  box.append(el('p', 'note', 'Use only a loose piece with two free ends. Open 10 cm of cover, part the wires, tape one wire, then make as many turns as you can.'), strip, part, tape, both, turn, view);
  c.body(box); paint();
  await new Promise(res => {
    const tick = () => {
      if (!c.live()) return;
      if (st.stripped >= 10 && st.parted && st.taped && st.wiresInTape === 1 && st.turns >= 5) return res(st);
      setTimeout(tick, 200);
    };
    tick();
  });
  return st;
}

export async function fuseBench(c) {
  const jobs = [
    { part: 'tips', f: 'ohm', at: ['m', 'm'], say: 'g2', name: 'Tips together', unit: 'Ω' },
    { part: 'wireA', f: 'cont', at: ['a', 'b'], say: 'g3', name: 'My wire' },
    { part: 'wireA', f: 'ohm', at: ['a', 'b'], say: 'g4', name: 'My fuse', unit: 'Ω' }
  ];
  for (const job of jobs) {
    c.body();
    await c.say(job.say);
    await dmmLab(c, job, { rec: '2.3h' });
  }
}

export async function catLab(c) {
  c.show(null);
  c.set({ meter: true, bench: false, frame: 'whole', leads: false, dial: 0 });
  const spots = [
    ['A kettle on a bench, fed from a wall socket', 'CAT II'],
    ['A lighting circuit in a building', 'CAT III'],
    ['The service entrance, where the supply enters', 'CAT IV'],
    ['A battery pack on the bench, under 30 V', 'The meter voltage rating is enough']
  ];
  c.body(el('p', 'note', 'The meter face is marked CAT III 600 V. Match each job to the lowest category that is still safe. GS38 asks for insulated leads, finger barriers on the probes, and an exposed metal tip of 4 mm or less. With a multimeter, the leads should also be fused. For review: a subject expert has not checked this lesson.'));
  for (const [job, ans] of spots) {
    c.add(c.f(`<b>${job}</b>`));
    await c.choose(['CAT II', 'CAT III', 'CAT IV', 'The meter voltage rating is enough'], ans, 'no1', 'ok2');
  }
  await c.choose(
    ['Any probe, if the voltage is under 600 V', 'Probes and leads rated at least as high as the meter category', 'Unfused leads, because the meter already has a fuse'], {salt:'k1r',hashes:['2a257997fb9ae16d0baa766b8fc00f3aaa9f3655283b5450736be436b4aac779']},
    'no1',
    'ok1'
  );
}
