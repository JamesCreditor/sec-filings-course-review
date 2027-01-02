// Virtual home labs for Module 1. The learner builds, switches, measures and records.
import { el } from './shared/player.js';
const VF = 1.9, VS = 3.0;
const BANDS = {
  100: ['#7a4a21', '#141b26', '#7a4a21', '#c9a13b'],
  220: ['#b3261e', '#b3261e', '#7a4a21', '#c9a13b'],
  470: ['#e3c21f', '#7a3fb5', '#7a4a21', '#c9a13b']
};

export function ledCurrent(r, { batt = true, fwd = true } = {}) {
  if (!batt || !fwd || !r) return 0;
  return Math.max(0, (VS - VF) / r);
}
export function ledBright(i) {
  if (i <= 0) return 0;
  return Math.min(1, i / 0.011);
}
export function ledWord(i) {
  if (i <= 0.0004) return 'off';
  if (i >= 0.009) return 'bright';
  if (i >= 0.004) return 'medium';
  return 'dim';
}

function liveLed(c, st) {
  const i = ledCurrent(st.r, st);
  const lit = ledBright(i);
  if (c.st()) {
    c.st().lit = lit;
    c.st().r = st.r;
    c.st().batt = st.batt;
    c.st().fwd = st.fwd;
  }
  return { i, lit, mA: +(i * 1000).toFixed(1), word: ledWord(i) };
}

export async function buildLed(c) {
  c.show('led');
  c.set({ meter: false, leads: false, frame: 'flat' });
  const st = { r: 0, batt: false, fwd: true, placed: { bat: false, led: false, res: false } };
  liveLed(c, st);
  const box = el('div', 'labc');
  const msg = el('p', 'note', 'Place each part. The long leg of the LED goes towards the plus side.');
  const row = el('div', 'opts two');
  const meter = el('div', 'readout', 'Current: — &nbsp; Light: off');
  const paint = () => {
    const R = liveLed(c, st);
    meter.innerHTML = st.batt && st.r
      ? `Current: <b>${R.mA} mA</b> &nbsp; Light: <b>${R.word}</b>`
      : `Current: <b>0.0 mA</b> &nbsp; Light: <b>off</b>`;
  };
  const need = () => st.placed.bat && st.placed.led && st.placed.res && st.fwd && st.batt && st.r === 220;
  [['Place the battery holder', 'bat'], ['Place the LED, long leg to +', 'led'], ['Fit the 220 Ω resistor', 'res']].forEach(([t, k]) => {
    row.append(el('button', '', t, () => {
      st.placed[k] = true;
      if (k === 'res') st.r = 220;
      if (k === 'bat') st.batt = true;
      paint();
    }));
  });
  const flip = el('button', '', 'Turn the LED round', () => { st.fwd = !st.fwd; paint(); });
  const batt = el('button', '', 'Disconnect / reconnect battery', () => { st.batt = !st.batt; paint(); });
  box.append(msg, row, flip, batt, meter);
  c.body(box);
  paint();
  await new Promise(res => {
    const tick = () => {
      if (!c.live()) return;
      if (need()) return res();
      if (st.placed.led && !st.fwd) msg.textContent = 'The LED is the wrong way round. Turn it so the long leg faces the plus side.';
      else if (st.placed.bat && st.placed.led && st.placed.res && !st.batt) msg.textContent = 'Reconnect the battery to test the circuit.';
      else msg.textContent = 'Place each part. The long leg of the LED goes towards the plus side.';
      setTimeout(tick, 200);
    };
    tick();
  });
}

export async function tryResistors(c) {
  c.show('led');
  c.set({ meter: false, leads: false, frame: 'flat' });
  c.recTag('h1');
  const st = { r: 100, batt: true, fwd: true };
  const seen = { 100: false, 220: false, 470: false };
  const box = el('div', 'labc');
  const warn = el('p', 'note', '');
  const readout = el('div', 'readout');
  const paint = () => {
    const R = liveLed(c, st);
    readout.innerHTML = `Resistor: <b>${st.r} Ω</b><br>Battery: <b>${st.batt ? 'connected' : 'disconnected'}</b><br>Current: <b>${R.mA} mA</b> &nbsp; Light: <b>${R.word}</b><br><span class="note">I = (3.0 − 1.9) / R</span>`;
    if (st.batt && st.r) seen[st.r] = true;
  };
  const row = el('div', 'opts short');
  [100, 220, 470].forEach(r => {
    row.append(el('button', '', r + ' Ω', () => {
      if (st.batt) {
        warn.textContent = 'Disconnect the battery before you change the resistor.';
        warn.className = 'note err';
        return;
      }
      st.r = r;
      warn.textContent = 'Now reconnect the battery and read the current and the light.';
      warn.className = 'note';
      paint();
    }));
  });
  const batt = el('button', 'pri', 'Disconnect battery', () => {
    st.batt = !st.batt;
    batt.textContent = st.batt ? 'Disconnect battery' : 'Reconnect battery';
    paint();
  });
  box.append(el('p', 'note', 'Pick a resistor, but only after the battery is disconnected. Brightness and current follow Ohm’s law and the LED voltage.'), row, batt, warn, readout);
  c.body(box);
  paint();
  await new Promise(res => {
    const tick = () => {
      if (!c.live()) return;
      if (seen[100] && seen[220] && seen[470]) {
        const a = ledCurrent(100), b = ledCurrent(220), d = ledCurrent(470);
        c.record('h1', 'Light with 100 Ω', `${(a * 1000).toFixed(1)} mA, bright`);
        c.record('h1', 'Light with 220 Ω', `${(b * 1000).toFixed(1)} mA, medium`);
        c.record('h1', 'Light with 470 Ω', `${(d * 1000).toFixed(1)} mA, dim`);
        return res();
      }
      setTimeout(tick, 200);
    };
    tick();
  });
}

export async function buildSeries(c) {
  c.show('shome');
  c.set({ meter: false, leads: false, frame: 'flat' });
  const placed = { r1: false, r2: false, bat: false };
  const box = el('div', 'labc');
  const note = el('p', 'note', 'Build the series circuit: resistor 1, resistor 2, then the battery last.');
  const row = el('div', 'opts');
  const order = [];
  const add = (k, t) => row.append(el('button', '', t, e => {
    if (placed[k]) return;
    placed[k] = true;
    order.push(k);
    e.currentTarget.classList.add('sel');
    e.currentTarget.disabled = true;
    if (k === 'bat' && order[order.length - 1] !== 'bat') note.textContent = 'Fit the battery last, after both resistors are in place.';
  }));
  add('r1', 'Place resistor 1, 1 kΩ');
  add('r2', 'Place resistor 2, 2.2 kΩ');
  add('bat', 'Connect the battery last');
  box.append(note, row);
  c.body(box);
  await new Promise(res => {
    const tick = () => {
      if (!c.live()) return;
      if (placed.r1 && placed.r2 && placed.bat && order[order.length - 1] === 'bat') return res();
      setTimeout(tick, 200);
    };
    tick();
  });
}

export async function measureSeries(c, meterLab) {
  const jobs = [
    { circ: 'shome', mode: 'v', pair: ['A', 'N'], say: 'r2', unit: 'V', name: 'Battery' },
    { circ: 'shome', mode: 'v', pair: ['A', 'M'], say: 'r2', unit: 'V', name: 'Resistor 1, 1 kΩ' },
    { circ: 'shome', mode: 'v', pair: ['M', 'G'], say: 'r2', unit: 'V', name: 'Resistor 2, 2.2 kΩ' }
  ];
  c.recTag('h2');
  const vals = [];
  for (const job of jobs) {
    c.body();
    const r = await meterLab(c, job, { rec: 'h2' });
    vals.push(parseFloat(r.t));
  }
  return vals;
}

const SCATTER = [1.587, 1.589, 1.586, 1.588, 1.585];
export async function repeatCell(c) {
  c.recTag('h3');
  const v = [];
  for (let i = 0; i < 5; i++) {
    c.show('cell');
    c.set({ meter: true, leads: true, frame: 'bench', red: 'V', blk: 'COM', dial: 6, redTip: c.stage.pts.p, blkTip: c.stage.pts.n });
    c.stage.m.disp.show('', 'V=', true);
    c.body(el('p', 'note', `Reading ${i + 1} of 5. Lift the probes, then take the reading.`));
    await c.press('Lift probes and read');
    c.set({ redTip: c.stage.pts.p.clone().add({ x: 0, y: 1.6, z: 1.4 }) });
    await c.wait(350);
    c.stage.m.disp.show('0.000', 'V=', true);
    c.set({ redTip: c.stage.pts.p, blkTip: c.stage.pts.n });
    await c.wait(400);
    const rd = SCATTER[i];
    c.stage.m.disp.show(rd.toFixed(3), 'V=', true);
    const typed = await c.ask({ label: 'Reading ' + (i + 1), unit: 'V', lo: rd, hi: rd, btn: 'Record', no: 'gn' });
    v.push(typed.v);
    c.record('h3', 'Reading ' + (i + 1), typed.s + ' V');
  }
  return v;
}

export { BANDS };
