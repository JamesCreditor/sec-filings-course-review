// Module test for Module 2: ten questions, two versions
import { moduleTest, bare, M, c0 } from './shared/kit.js'; import { quiet } from './t21.js'; import { clampQuiet, clampCover } from './t22.js'; import { cableIdle } from './t23.js';
const pick = (c, o, i) => c.choose(o, i, '', '', { quiet: true }), num = (c, top, o) => c.ask({ top: c.f(top), quiet: true, btn: 'Save', ...o }).then(r => r.ok);
const face = (c, t, u, d) => { c.show(null); c.stage.m.disp.show(t, u, true); c.set({ ...bare, meter: true, frame: 'display', dial: d, red: 'V', blk: 'COM', leads: false }); }, hero = c => { c.show(null); c.stage.m.disp.show('', '', false); c.set({ ...bare, meter: true, bench: false, frame: 'hero', dial: 0, red: 'V', blk: 'COM', leads: true, leadsRest: 'down' }); };
const T = { s: 'Safety', t1: '2.1 Multimeters', t2: '2.2 Clamp meters', t3: '2.3 Insulation and continuity' };
const QS = v => [
  ['s', 'q1', c => pick(c, ['The outlet in my kitchen', 'Batteries up to 9 V', 'A car battery'], 1), c => hero(c)],
  ['t1', v ? 'c4' : 'c1', c => quiet(c, v ? 'bank' : 'pp3')],
  ['t1', 'q09', c => num(c, `V DC: ± (0.5% + 2 digits)<br><b>${v ? '1.480 V, one digit = 0.001 V' : '8.92 V, one digit = 0.01 V'}</b>`, { label: 'Uncertainty ±', unit: 'V', lo: v ? 0.009 : 0.06, hi: v ? 0.01 : 0.07 }), c => face(c, v ? '1.480' : '8.92', 'V=', v ? 6 : 5)],
  ['s', 'q2', c => pick(c, ['Move the red lead back to the volt socket', 'Leave it ready for the next current', 'Only turn the dial'], 0), c => hero(c)],
  ['t2', 'x6', c => clampQuiet(c, 'h3')],
  ['t2', 'x7', c => num(c, M(v ? '3.20 A on the clamp' : '2.10 A on the clamp', '5 turns through the jaws'), { label: 'I =', unit: 'A', lo: v ? 0.64 : 0.42, hi: v ? 0.64 : 0.42 }), c => clampCover(c, 'lamp', 'l', v ? '3.20' : '2.10')],
  ['s', 'x10', c => pick(c, ['Press test to see if it works', 'Choose the highest voltage', 'Switch off, prove dead, disconnect both ends'], 2), c => cableIdle(c, 'i')],
  ['t3', 'x8', c => num(c, M(v ? '500 V across 0.25 MΩ' : '500 V across 0.40 MΩ'), { label: 'I =', unit: 'mA', lo: v ? 2 : 1.25, hi: v ? 2 : 1.25 }), c => cableIdle(c, 'i')],
  ['t3', 'x9', c => pick(c, ['Continuity tester, power off', 'Insulation tester at 1000 V', 'Clamp meter, power off'], 0), c => cableIdle(c, 'c')],
  ['s', 'q4', c => pick(c, ['Put tape on it and carry on', 'Use it for low voltages only', 'Do not use it, replace the lead'], 2), c => hero(c)]
];
export const mtest = moduleTest({ T, QS, idle: hero });
