// Topic 2.1 Multimeters
import { el } from './shared/player.js'; import { dmmLab } from './shared/dmmlab.js'; import { xrButtons } from './xr.js';
import { M, c0, bare, film, goals, kit, own, pick, check, record, report, findPart, nl } from './shared/kit.js';
const meter = (c, o) => { c.show(null); c.set({ ...bare, meter: true, bench: false, frame: 'hero', ...o }); };
const disp = (c, t = '', u = '', on = false) => c.stage.m.disp.show(t, u, on);
/* ---- jobs: part, function, the two right points ---- */
const J = {
  tips: { part: 'tips', f: 'ohm', dial: 7, at: ['m', 'm'], say: 'm1', name: 'Test leads', unit: 'Ω' },
  aa: { part: 'aa', f: 'vdc', at: ['p', 'n'], say: 'm2', name: 'Two AA batteries', unit: 'V' },
  aa2: { part: 'aa', f: 'vdc', range: 200, at: ['p', 'n'], say: 'm2b', name: 'Batteries, 200 V range', unit: 'V', from: { dial: 5, red: 'V' } },
  r1k: { part: 'r1k', f: 'ohm', at: ['a', 'b'], say: 'm3', name: 'Resistor marked 1 kΩ', unit: 'kΩ', from: { dial: 4, red: 'V' } },
  load: { part: 'load', f: 'ohm', at: ['a', 'b'], say: 'm3b', name: 'Load marked 10 Ω', unit: 'Ω', from: { dial: 8, red: 'V' } },
  wa: { part: 'wireA', f: 'cont', at: ['a', 'b'], say: 'm4', name: 'Wire A', from: { dial: 7, red: 'V' } }, wb: { part: 'wireB', f: 'cont', at: ['a', 'b'], say: 'm4b', name: 'Wire B', from: { dial: 11, red: 'V' } },
  vl: { part: 'circuit', f: 'vdc', at: ['ra', 'rb'], say: 'm5', name: 'Voltage across the load', unit: 'V', from: { dial: 11, red: 'V' } },
  il: { part: 'circuit', f: 'adc', at: ['ga', 'gb'], open: 1, link: 1, say: 'm5b', name: 'Load current', unit: 'A', from: { dial: 5, red: 'V' } },
  out: { part: 'outlet', f: 'vac', range: 600, at: ['a', 'b'], say: 'm6', name: 'Wall outlet', unit: 'V', from: { dial: 13, red: 'A10' } },
  pp3: { part: 'pp3', f: 'vdc', at: ['p', 'n'], say: 'c1', unit: 'V' }, r47: { part: 'r47k', f: 'ohm', at: ['a', 'b'], say: 'c2', unit: 'kΩ' }, mot: { part: 'motor', f: 'adc', at: ['ga', 'gb'], say: 'c3', unit: 'A' },
  bank: { part: 'bank', f: 'vdc', at: ['p', 'n'], say: 'c4', unit: 'V' }, r220: { part: 'r220', f: 'ohm', at: ['a', 'b'], say: 'c5', unit: 'kΩ' }, sen: { part: 'sensor', f: 'adc', at: ['ga', 'gb'], say: 'c6', unit: 'mA' }
};
export { J };
const R = '2.1', H = '2.1h', lab = async (c, k, o) => { c.body(); c.layout('lab'); await c.say(J[k].say); return dmmLab(c, J[k], { rec: R, ...o }); };
export const quiet = async (c, k) => { c.body(); const r = await dmmLab(c, J[k], { quiet: true }); return r.ok; };
const Q = (c, top, o) => { c.body(); return c.ask({ top: c.f(top), ...o }); };
const spec = 'Data sheet, DC volts: ±(0.5% + 2 digits)', specR = 'Data sheet, ohms: ±(0.8% + 2 digits)';

const explore = { id: 'e1x', run: async c => {
  meter(c, { dial: 5, red: 'V', blk: 'COM', leads: false, frame: 'whole' }); disp(c, '0.00', 'V=', true); c.body();
  for (const [id, ok] of [['e1', ['display']], ['e2', ['dial']], ['e3', ['sockCOM']], ['e4', ['sockV']], ['e5', ['sockA10']]]) { c.set({ frame: id > 'e2' ? 'socks' : 'whole' }); await c.say(id); await findPart(c, ok, 'no1'); await c.say('ok2', 'good'); }
  c.set({ open: 1, frame: 'open' }); await c.say('e6'); await findPart(c, ['fuse10', 'fuseMA'], 'no1'); await c.say('ok1', 'good'); c.done();
} };
const inside = { id: 'i1x', run: async c => {
  meter(c, { open: 1, frame: 'open', leads: false, blk: 'COM' }); disp(c); const seen = new Set(), g = el('div', 'opts short'); let end; const all = new Promise(r => { end = r; });
  for (const [t, k, dial, red, say, d] of [['Volts', 'V', 4, 'V', 'iV', ['240.0', 'V=']], ['Ohms', 'O', 8, 'V', 'iO', ['0.985', 'kΩ']], ['Amps', 'A', 13, 'A10', 'iA', ['0.29', 'A=']]]) g.append(el('button', '', t, async e => { if (!c.live() || c.busy) return; c.busy = 1;[...g.children].forEach(b => b.classList.remove('sel')); e.currentTarget.classList.add('sel'); c.set({ flow: k, dial, red }); disp(c, ...d, true); await c.say(say); c.busy = 0; seen.add(k); if (seen.size === 3) end(); }));
  c.body(g); await c.say('i0'); await all; await c.wait(300); c.set({ flow: 'V', dial: 3, red: 'V' }); disp(c, '240', 'V=', true); c.body(); await c.say('iq'); await c.choose(['24 A', '24 mA', '24 µA'], 2, 'iqn', 'iqy', { top: c.f('240 V ÷ 10 000 000 Ω') }); c.done();
} };
const behind = { id: 'a1x', run: async c => {
  meter(c, { frame: 'whole', leads: false, dial: 0 }); disp(c); c.body(); await c.say('a0'); c.drag(); while (c.spin() < 0.75) await c.wait(150); c.drag(false); c.set({ oy: 0, ox: 0, ry: Math.PI, frame: 'back' }); await c.wait(900);
  await c.say('a1'); await c.choose(['Turn the dial to volts', 'Take both test leads off', 'Hold the case with one hand'], 1, 'a3', 'a2'); c.done(); xrButtons(c, 'ar');
} };
const reading = (c, t, u, d, r = 'V') => { meter(c, { frame: 'display', dial: d, red: r, blk: 'COM', leads: false }); disp(c, t, u, true); };

export const t21 = { id: 't21', name: 'Multimeters', sub: '2.1', steps: [
  { name: 'Path', screens: [goals('p1', ['Six measurements with a real fault each time', 'Your own meter and a lab report'], c => meter(c, {}))] },
  { name: '3D film', screens: [film('f1x', [
    { id: 'f1', go: c => { meter(c, { ry: -0.25, leads: false }); disp(c, '3.17', 'V=', true); } },
    { id: 'f2', go: c => { c.set({ frame: 'whole', ry: 0, dial: 5 }); }, f: c0('Function and range', 'The dial sets both') },
    { id: 'f3', go: c => { disp(c, '0.00', 'V=', true); c.set({ frame: 'socks', blk: 'COM', leads: true, leadsRest: 'down' }); }, f: c0('COM', 'Black lead, always') },
    { id: 'f4', go: c => { c.set({ red: 'V' }); setTimeout(() => c.live() && c.set({ red: 'mA' }), 3200); setTimeout(() => c.live() && c.set({ red: 'A10' }), 5200); }, f: c0('V Ω &nbsp; mA &nbsp; 10 A', 'Red lead, by the job') },
    { id: 'f5', go: c => { c.set({ leads: false, red: null, blk: null, dial: 0, open: 1, frame: 'open' }); disp(c); } },
    { id: 'f6', go: c => { c.set({ frame: 'inside', flow: 'V', dial: 5 }); }, f: c0('One dial, many paths') },
    { id: 'f7', go: c => { c.set({ frame: 'fuses', flow: null, heat: 0.8, heatOn: 'mA' }); setTimeout(() => c.live() && c.set({ broken: 'mA', heat: 0 }), 5200); }, f: c0('200 mA and 10 A', 'One fuse for each current socket') },
    { id: 'f8', go: c => { c.set({ open: 0, broken: false, heat: 0, frame: 'hero', dial: 5, red: 'V', blk: 'COM', leads: true, leadsRest: 'down' }); disp(c, '0.00', 'V=', true); }, f: c0('Function → range → socket', 'Then touch the circuit') }])] },
  { name: 'Explore', screens: [explore, inside, { id: 'u1x', run: async c => {
    reading(c, '3.17', 'V=', 5); c.body(c.f(M('±(0.5% + 2 digits)', 'From the data sheet'))); await c.say('u0'); c.body(c.f(M('0.016 + 0.02 = 0.036 V', '0.5% of 3.17, plus 2 digits'))); await c.say('u1'); c.body(nl({ lo: 3.11, hi: 3.23, step: 0.02, val: 3.17, band: 0.04, fmt: v => v.toFixed(2), note: '3.17 ± 0.04 V' })); await c.say('u2'); c.done();
  } }, behind] },
  { name: 'Lab', screens: [
    { id: 'l1', run: async c => { c.clearRec(R); c.show('tips'); c.set({ ...bare, meter: true, leads: true, frame: 'bench' }); disp(c); c.body(); await c.say('s0'); await c.say('s1'); await lab(c, 'tips', { guide: true }); await c.say('k1', 'good'); c.done(); } },
    { id: 'l2', run: async c => { c.recTag(R); await lab(c, 'aa'); await c.say('k2'); let r = await Q(c, M('3.17 V', spec), { label: '±', unit: 'V', lo: 0.035, hi: 0.04, no: 'k2n', yes: 'k2y' }); c.record(R, 'Uncertainty, 20 V range', '± ' + r.s + ' V'); await lab(c, 'aa2'); c.body(c.f(M('3.2 V ± 0.2 V', 'The same batteries, on a range that is too large'))); await c.say('k2b', 'good'); c.done(); } },
    { id: 'l3', run: async c => { c.recTag(R); await lab(c, 'r1k'); await c.say('k3'); let r = await Q(c, M('0.985 kΩ', 'Marked 1 kΩ ±5%'), { label: 'Difference', unit: '%', lo: 1.45, hi: 1.55, no: 'k3n', yes: 'k3y' }); c.record(R, 'Difference from the mark', r.s + '%, passes'); await lab(c, 'load'); await c.say('k3b'); r = await Q(c, M('10.4 Ω', 'Leads: 0.3 Ω'), { label: 'Load', unit: 'Ω', lo: 10.05, hi: 10.15, no: 'k3bn', yes: 'k3by' }); c.record(R, 'Load without the leads', r.s + ' Ω'); c.done(); } },
    { id: 'l4', run: async c => { c.recTag(R); await lab(c, 'wa'); await lab(c, 'wb'); await c.say('ok3', 'good'); c.done(); } },
    { id: 'l5', run: async c => { c.recTag(R); await lab(c, 'vl'); await c.say('k5'); let r = await Q(c, M('2.98 V across 10.1 Ω', 'I = V ÷ R'), { label: 'Current', unit: 'A', lo: 0.29, hi: 0.3, no: 'k5n', yes: 'k5y' }); c.record(R, 'Current from Ohm’s law', r.s + ' A'); await lab(c, 'il');
      c.body(); await c.say('k5c'); await c.choose(['0.295 ± 0.012 A, from Ohm’s law', '0.29 ± 0.03 A, from the meter'], 0, 'k5cn', 'k5cy'); await c.say('k5r'); r = await Q(c, M('3.17 V with no load, 2.98 V with load', 'Current 0.295 A'), { label: 'r =', unit: 'Ω', lo: 0.6, hi: 0.68, no: 'k5rn', yes: 'k5ry' }); c.record(R, 'Internal resistance', r.s + ' Ω'); c.done(); } },
    { id: 'l6', run: async c => { c.recTag(R); await lab(c, 'out'); await c.say('k6'); const r = await Q(c, M('240 V ÷ 0.55 Ω', 'A 10 A fuse is all that stands in the way'), { label: 'Current', unit: 'A', lo: 430, hi: 440, no: 'k6n', yes: 'k6y' }); c.record(R, 'Fault current, wrong socket', r.s + ' A'); c.done(); } },
    record('l7', R)] },
  { name: 'Home lab', screens: [
    { id: 'h1x', layout: 'sheet', run: async c => { meter(c, {}); c.body(); await c.say('h0'); for (const [q, o, r] of [['q1', ['A wall outlet', 'Two AA batteries', 'A car battery'], 1], ['q2', ['Move the red lead back to V Ω', 'Leave the lead for next time', 'Measure a voltage at once'], 0], ['q3', ['Measure it there, on ohms', 'Take it out, then measure', 'Use the beeper'], 1], ['q4', ['Cover the crack with tape', 'Use it for low voltage', 'Change the lead'], 2]]) { c.body(); await c.say(q); await c.choose(o, r, q + 'n', 'ok2'); } c.done(); } },
    kit('h1', ['A multimeter and its leads', 'Two AA batteries in a holder', 'One resistor, 100 Ω to 100 kΩ', 'A short piece of wire']),
    { id: 'h2x', layout: 'sheet', run: async c => { c.clearRec(H); c.body(); await c.say('h2'); await own(c, H, 'My test leads', 'Ω', 0, 3); await c.say('hs', 'good');
      c.body(); await c.say('h3'); const v = []; for (let i = 1; i < 4; i++) v.push(await own(c, H, `Batteries, reading ${i}`, 'V', 2, 3.6)); c.record(H, 'Mean of three', (v.reduce((a, b) => a + b) / 3).toFixed(3) + ' V'); c.record(H, 'Spread, largest minus smallest', (Math.max(...v) - Math.min(...v)).toFixed(3) + ' V'); await c.say('hs', 'good'); c.done(); } },
    { id: 'h3x', layout: 'sheet', run: async c => { c.body(); await c.say('h4'); const m = await own(c, H, 'Marked value', 'Ω', 10, 1e6, { name: 'Resistor, marked' }), r = await own(c, H, 'My reading', 'Ω', m * 0.7, m * 1.3, { name: 'Resistor, measured' }); c.record(H, 'Difference from the mark', ((r - m) / m * 100).toFixed(1) + '%'); await c.say('hs', 'good');
      c.body(); await c.say('h5'); const o = ['It beeps all the time', 'It stops when I bend it', 'No beep at all'], i = await pick(c, o); c.record(H, 'My wire', ['Good', 'Broken strands inside', 'Broken'][i]); await c.say('hs', 'good'); c.done(); } },
    report('h6', H, 'Lab 2.1: Set up and prove a multimeter', 'My conclusion: what limits the accuracy of my results')] },
  { name: 'Check', screens: [check('ck21', 'c0', [
    async c => { const o = []; const go = async (k, t) => { await c.say(J[k].say); o.push([t, await quiet(c, k)]); };
      await go('pp3', 'Nine volt battery: 9.42 V'); reading(c, '9.42', 'V=', 5); c.body(); await c.say('cq1'); o.push(['Uncertainty: ±0.07 V', (await c.ask({ top: c.f(M('9.42 V', spec)), label: '±', unit: 'V', lo: 0.06, hi: 0.071, quiet: true })).ok]);
      await go('r47', 'Resistor: 47.9 kΩ'); reading(c, '47.9', 'kΩ', 10); c.body(); await c.say('cq2'); o.push(['47.9 ± 0.6 kΩ against 46.5 to 47.5 kΩ: this meter cannot tell', await c.choose(['Yes', 'No', 'Cannot tell with this meter'], 2, '', '', { quiet: true, top: c.f(M('47.9 kΩ', specR)) })]);
      await go('mot', 'Motor current: 2.06 A'); reading(c, '2.06', 'A=', 13, 'A10'); c.body(); await c.say('cq3'); o.push(['Voltage in the meter: 0.10 V', (await c.ask({ top: c.f(M('2.06 A', 'The 10 A path has 0.05 Ω')), label: 'V =', unit: 'V', lo: 0.1, hi: 0.105, quiet: true })).ok]); return o; },
    async c => { const o = []; const go = async (k, t) => { await c.say(J[k].say); o.push([t, await quiet(c, k)]); };
      await go('bank', 'Battery bank: 38.4 V'); reading(c, '38.4', 'V=', 4); c.body(); await c.say('cq1'); o.push(['Uncertainty: ±0.39 V', (await c.ask({ top: c.f(M('38.4 V', spec)), label: '±', unit: 'V', lo: 0.38, hi: 0.4, quiet: true })).ok]);
      await go('r220', 'Resistor: 0.240 kΩ'); reading(c, '0.240', 'kΩ', 8); c.body(); await c.say('cq2'); o.push(['240 ± 4 Ω is above the limit of 231 Ω: it fails', await c.choose(['Yes', 'No', 'Cannot tell with this meter'], 1, '', '', { quiet: true, top: c.f(M('0.240 kΩ', specR)) })]);
      await go('sen', 'Sensor current: 61.4 mA'); reading(c, '61.4', 'mA=', 12, 'mA'); c.body(); await c.say('cq3'); o.push(['Voltage in the meter: 0.061 V', (await c.ask({ top: c.f(M('61.4 mA', 'The mA path has 1 Ω')), label: 'V =', unit: 'V', lo: 0.06, hi: 0.062, quiet: true })).ok]); return o; }
  ], 'Uncertainty: % of the reading, plus digits × one step of the display.<br>Compare the whole band with the limits, not only the reading.<br>Meter voltage = current × resistance of its path.')] }
] };
