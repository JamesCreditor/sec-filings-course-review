// Topic 2.2 Clamp meters
import { el } from './shared/player.js'; import { clampLab } from './clamplab.js'; import { xrButtons } from './xr.js';
import { M, c0, bare, film, goals, kit, own, check, record, report, walker } from './shared/kit.js';
const K = {
  kl: { load: 'kettle', at: 'l', say: 'r2', name: 'Kettle, live wire' }, kn: { load: 'kettle', at: 'n', say: 'r3', name: 'Kettle, neutral wire' }, kc: { load: 'kettle', at: 'cab', say: 'r4', name: 'Kettle, whole cable' },
  ll: { load: 'lamp', at: 'l', say: 'r6', name: 'Lamp, live wire' }, lx: { load: 'lamp', at: 'x10', say: 'r8', name: 'Lamp, ten turns' },
  pl: { load: 'pump', at: 'l', say: 'r10', name: 'Pump, live wire' }, pn: { load: 'pump', at: 'n', say: 'r11', name: 'Pump, neutral wire' }, pc: { load: 'pump', at: 'cab', say: 'r12', name: 'Pump, whole cable' },
  h1: { load: 'heater', say: 't1', val: 12.46, tol: 0.02, from: { place: 'cab' } }, d1: { load: 'drill', say: 't2', val: 4.35, tol: 0.01, from: { place: 'l', open: true } }, f1: { load: 'fan', say: 't3', val: 0.306, tol: 0.001, from: { place: 'l' } },
  h2: { load: 'heater2', say: 't1', val: 8.24, tol: 0.02, from: { place: 'cab' } }, d2: { load: 'drill2', say: 't2', val: 5.12, tol: 0.01, from: { place: 'l', open: true } }, f2: { load: 'fan2', say: 't3', val: 0.248, tol: 0.001, from: { place: 'l' } },
  h3: { load: 'heater3', say: 'x6', at: 'l', val: 7.85, tol: 0.02 }
};
export { K };
const R = '2.2', H = '2.2h', lab = async (c, k) => { c.body(); c.layout('lab'); await c.say(K[k].say); return clampLab(c, K[k], { rec: R }); };
export const clampQuiet = async (c, k) => { c.body(); const r = await clampLab(c, K[k], { quiet: true }); return r.ok; };
const Q = (c, top, o) => { c.body(); return c.ask({ top: c.f(top), ...o }); };
const spec = 'Data sheet, clamp: ±(2% + 5 digits)';
const field = (c, v, frame = 'field') => { c.show('field'); c.set({ ...bare, bench: false, frame }); Object.assign(c.st().v, { field: 1, amp: 1, ring: 0, two: 0, turns: 0, gap: 0, ...v }); };
const bench = (c, load, place, frame = 'clamp') => { c.show('clamp'); c.set({ ...bare, frame }); const s = c.st(); s.load(load); s.put(place); s.home(); s.cm.t.open = 0; s.cm.t.dial = 1; return s; };
export const clampCover = (c, load = 'kettle', place = 'l', t = '9.87') => { bench(c, load, place).cm.disp.show(t, 'A~', true); };

export const t22 = { id: 't22', name: 'Clamp meters', sub: '2.2', steps: [
  { name: 'Path', screens: [goals('p3', ['Three loads, and a pump that leaks', 'Your own cable, and a lab report'], c => clampCover(c))] },
  { name: '3D film', screens: [film('n1x', [
    { id: 'n1', go: c => { clampCover(c); c.set({ frame: 'clampnear' }); } },
    { id: 'n2', go: c => { field(c, { amp: 0.35 }); setTimeout(() => c.live() && c.st()?.v && Object.assign(c.st().v, { amp: 1 }), 3400); }, f: c0('More current, stronger field') },
    { id: 'n3', go: c => { field(c, { ring: 1 }, 'fieldnear'); }, f: c0('Iron ring and coil', 'The field goes round inside the iron') },
    { id: 'n4', go: c => { field(c, { ring: 1 }); }, f: c0('∮ B · dl = μ₀ I', 'I is all the current through the ring') },
    { id: 'n5', go: c => { field(c, { ring: 1, two: 1 }, 'fieldnear'); }, f: c0('+10 A − 10 A = 0 A', 'Out in one wire, back in the other') },
    { id: 'n6', go: c => { const s = bench(c, 'kettle', null); s.cm.disp.show('0.00', 'A~', true); s.cm.t.open = 1; setTimeout(() => { if (c.live()) { s.put('l'); s.cm.t.open = 0; } }, 900); setTimeout(() => c.live() && s.cm.disp.show('9.87', 'A~', true), 2600); }, f: c0('One wire, jaws closed') },
    { id: 'n7', go: c => { field(c, { ring: 1, turns: 1, field: 0 }, 'fieldnear'); }, f: c0('Reading ÷ turns = current', '4.18 A ÷ 10 = 0.418 A') }])] },
  { name: 'Explore', screens: [{ id: 'v3x', run: async c => {
    c.show('panel'); const w = { x: 11, y: -5, a: Math.PI / 2, h: 3.2, t: 0.04 }, W = walker(c, w, [4, 18, -9, 3.6]); c.body(W.g); await c.say('v1'); c.drag(); xrButtons(c, 'vr'); while (!W.moved()) await c.wait(150);
    await c.say('v2'); let n = W.near(11, 0.4, Math.PI / 2, 0.08); c.add(n); await c.find(['pl'], 'v2n', { hint: 20 }); n.remove(); await c.say('v2y', 'good');
    await c.say('v3'); n = W.near(13, 0, Math.PI / 2, -0.34); c.add(n); await c.find(['cab'], 'v3n', { hint: 20 }); n.remove(); await c.say('v3y', 'good'); c.done();
  } }] },
  { name: 'Lab', screens: [
    { id: 'l1', run: async c => { c.clearRec(R); bench(c, 'kettle', null).cm.disp.show('0.00', 'A~', true); c.body(); await c.say('r0'); await c.say('r1'); const r = await Q(c, M('1200 W at 120 V', 'I = P ÷ V'), { label: 'I =', unit: 'A', lo: 9.95, hi: 10.05, no: 'r1n', yes: 'r1y' }); c.record(R, 'Kettle, expected', r.s + ' A'); await lab(c, 'kl'); await lab(c, 'kn'); await lab(c, 'kc'); c.done(); } },
    { id: 'l2', run: async c => { c.recTag(R); clampCover(c, 'kettle', 'cab', '0.00'); c.body(); await c.say('r5'); await c.choose(['The jaws are dirty', 'The two fields cancel', 'The kettle has stopped'], 1, 'r5n', 'r5y', { top: c.f(M('0.00 A', 'Jaws round the whole cable')) }); c.done(); xrButtons(c, 'ar'); } },
    { id: 'l3', run: async c => { c.recTag(R); await lab(c, 'll'); await c.say('r7'); let r = await Q(c, M('0.42 A', spec), { label: '±', unit: 'A', lo: 0.055, hi: 0.06, no: 'r7n', yes: 'r7y' }); c.record(R, 'Uncertainty, one turn', '± ' + r.s + ' A'); await lab(c, 'lx'); await c.say('r9'); r = await Q(c, M('4.18 A', 'Ten turns through the jaws'), { label: 'I =', unit: 'A', lo: 0.4175, hi: 0.4185, no: 'r9n', yes: 'r9y' }); c.record(R, 'Lamp, true current', '0.418 ± 0.013 A'); c.done(); } },
    { id: 'l4', run: async c => { c.recTag(R); await lab(c, 'pl'); await lab(c, 'pn'); await lab(c, 'pc'); c.body(); await c.say('r13'); await c.choose(['It is used up in the motor', 'It goes to ground through the pump', 'The clamp is not accurate enough'], 1, 'r13n', 'r13y', { top: c.f(M('6.35 A out, 6.10 A back', '0.25 A in the whole cable')) }); c.record(R, 'Leakage to ground', '0.25 A, pump out of use'); c.done(); } },
    record('l5', R)] },
  { name: 'Home lab', screens: [
    kit('j0', ['A loose piece of cable, 1 m', 'A cable stripper', 'Coloured tape', 'A strip of paper and glue']),
    { id: 'j1x', layout: 'sheet', run: async c => { c.clearRec(H); c.show(null); c.body(); await c.say('j1'); await c.choose(['Open it carefully', 'Take a piece with two free ends', 'Unplug it, then open it'], 1, 'j1n', 'ok2'); c.body(); await c.say('j2'); await c.press('Done'); c.record(H, 'Cable', 'Two free ends, wires parted'); c.body(); await c.say('j3'); await c.ask({ label: 'Wires inside', unit: 'wires', lo: 1, hi: 1, no: 'j3n', yes: 'ok3' }); c.record(H, 'Wires inside my tape ring', '1'); c.done(); } },
    { id: 'j2x', layout: 'sheet', run: async c => { c.recTag(H); c.body(); await c.say('j4'); const n = await own(c, H, 'My turns', 'turns', 1, 60, { name: 'Turns in my paper ring', odd: 'jodd' }); await c.say('hs', 'good'); const x = 6 / n; await c.say('j5'); await Q(c, M('6 A on the clamp', `${n} turns in the ring`), { label: 'I =', unit: 'A', lo: x * 0.985, hi: x * 1.015, no: 'j5n', yes: 'ok3' }); c.record(H, 'True current at 6 A', x.toFixed(2) + ' A'); c.done(); } },
    report('j6', H, 'Lab 2.2: Where the clamp goes', 'My conclusion: where the clamp goes, and why')] },
  { name: 'Check', screens: [check('ck22', 't0', [['h1', 'd1', 'f1', 'Heater: 12.46 A, one wire only', 'Drill: 4.35 A, jaws closed', 'Fan: 0.306 A, from 3.06 A on ten turns'], ['h2', 'd2', 'f2', 'Heater: 8.24 A, one wire only', 'Drill: 5.12 A, jaws closed', 'Fan: 0.248 A, from 2.48 A on ten turns']].map(s => async c => { const o = []; for (let i = 0; i < 3; i++) { await c.say(K[s[i]].say); o.push([s[i + 3], await clampQuiet(c, s[i])]); } return o; }),
    'Clamp one wire, never the whole cable.<br>Close the jaws fully, and choose amps AC.<br>True current = reading ÷ turns.')] }
] };
