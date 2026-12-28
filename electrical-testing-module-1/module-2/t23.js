// Topic 2.3 Insulation and continuity testers
import { cableLab } from './cablelab.js'; import { xrButtons } from './xr.js';
import { M, c0, bare, film, goals, kit, own, check, record, report } from './shared/kit.js';
const Z = { zeroed: true };
const K = {
  z: { cable: 'A', f: 'zero', say: 'z1', yes: 'z1y', name: 'Leads, after zero' }, ac: { cable: 'A', f: 'copper', say: 'z3', name: 'Cable A, copper', from: Z }, ai: { cable: 'A', f: 'cover', say: 'z4', name: 'Cable A, cover', from: Z },
  bc: { cable: 'B', f: 'copper', say: 'z5', name: 'Cable B, copper', from: { ...Z, tool: 'i', volt: 1 } }, bi: { cable: 'B', f: 'cover', say: 'z6', name: 'Cable B, cover', from: Z }, cc: { cable: 'C', f: 'copper', say: 'z9', name: 'Cable C, copper', from: { ...Z, tool: 'i', volt: 2 } }, ci: { cable: 'C', f: 'cover', say: 'z11', name: 'Cable C, cover', from: Z },
  nc: { cable: 'New', f: 'copper', say: 'y1' }, ni: { cable: 'New', f: 'cover', say: 'y2', from: { tool: 'c' } }, oc: { cable: 'B', f: 'copper', say: 'y1' }, oi: { cable: 'B', f: 'cover', say: 'y2', from: { tool: 'c', volt: 2 } }
};
const R = '2.3', H = '2.3h', lab = async (c, k) => { c.body(); c.layout('lab'); await c.say(K[k].say); return cableLab(c, K[k], { rec: R }); }, quiet = async (c, k) => { c.body(); return (await cableLab(c, K[k], { quiet: true })).ok; };
const Q = (c, top, o) => { c.body(); return c.ask({ top: c.f(top), ...o }); };
const cut = (c, v, frame = 'cut') => { c.show('cutaway'); c.set({ ...bare, bench: false, frame }); Object.assign(c.st().v, { brk: 0, crack: 0, leak: 0, run: 1, ...v }); };
const bench = (c, cable, o = {}, frame = 'cables') => { c.show('cable'); c.set({ ...bare, frame }); const s = c.st(); s.cable(cable); const { ct = '0.00', it = '---', ...x } = o; Object.assign(s, { tool: 'c', a: null, b: null, short: false, volt: 1, hv: 0, ...x }); s.home(); s.T.c.disp.show(s.tool === 'c' ? ct : '', s.tool === 'c' ? 'Ω' : '', s.tool === 'c'); s.T.i.disp.show(s.tool === 'i' ? it : '', s.tool === 'i' ? 'MΩ' : '', s.tool === 'i'); return s; };
const both = c => { const s = bench(c, 'A', { tool: 'c' }, 'testers'); s.T.i.disp.show('---', 'MΩ', true); };

export const t23 = { id: 't23', name: 'Insulation and continuity testers', sub: '2.3', steps: [
  { name: 'Path', screens: [goals('p4', ['Three cables, two tests on each', 'Your own wire and fuse, and a lab report'], c => bench(c, 'A'))] },
  { name: '3D film', screens: [film('d1x', [
    { id: 'd1', go: c => cut(c) }, { id: 'd2', go: c => bench(c, 'A', { a: 'L1', b: 'L2', ct: '0.17' }), f: c0('0.17 Ω', 'End to end, along the copper') },
    { id: 'd3', go: c => cut(c, { brk: 1 }), f: c0('OL', 'No path, no sound') }, { id: 'd4', go: c => cut(c, { crack: 1, leak: 0.35 }, 'cutnear'), f: c0('A damaged cover', 'The current leaks to the other wire') },
    { id: 'd5', go: c => { cut(c, { crack: 1, leak: 0.12, run: 0 }, 'cutnear'); setTimeout(() => c.live() && c.st()?.v && Object.assign(c.st().v, { leak: 1 }), 4200); }, f: c0('3 V or 500 V', 'A higher voltage shows the weak place') },
    { id: 'd6', go: c => bench(c, 'A', { tool: 'i', a: 'L1', b: 'N1', it: '250' }), f: c0('At least 1 MΩ', 'Usual limit for a house circuit, at 500 V') }, { id: 'd7', go: c => cut(c), f: c0('Copper: low Ω &nbsp; Cover: high MΩ', 'Both tests, every time') }])] },
  { name: 'Explore', screens: [{ id: 'b1x', run: async c => {
    both(c); c.body(); await c.say('b1'); await c.find(['tc'], 'bn', { hint: 7 }); await c.say('ok1', 'good'); await c.say('b2'); await c.find(['ti'], 'bn', { hint: 7 }); await c.say('ok2', 'good');
    c.body(); await c.say('b3'); await c.choose(['Switch off and disconnect both ends', 'Start with a lower voltage', 'Hold only the covers of the wires'], 0, 'b3n', 'b3y'); c.done(); xrButtons(c, 'ar');
  } }] },
  { name: 'Lab', screens: [
    { id: 'l1', run: async c => { c.clearRec(R); bench(c, 'A'); c.body(); await c.say('z0'); await lab(c, 'z'); await c.say('z2'); const r = await Q(c, M('25 m of copper, 2.5 mm²', 'R = ρ L ÷ A &nbsp; ρ = 1.72 × 10⁻⁸ Ω m'), { label: 'R =', unit: 'Ω', lo: 0.17, hi: 0.175, no: 'z2n', yes: 'z2y' }); c.record(R, 'Cable A, expected copper', r.s + ' Ω'); await lab(c, 'ac'); await lab(c, 'ai'); c.done(); } },
    { id: 'l2', run: async c => { c.recTag(R); await lab(c, 'bc'); await lab(c, 'bi'); c.body(); await c.say('z7'); await c.choose(['Above the limit', 'Below the limit'], 1, 'z7n', 'z7y', { top: c.f(M('0.35 MΩ', 'Limit: at least 1 MΩ')) }); await c.say('z8'); const r = await Q(c, M('500 V across 0.35 MΩ', 'I = V ÷ R'), { label: 'I =', unit: 'mA', lo: 1.4, hi: 1.45, no: 'z8n', yes: 'z8y' }); c.record(R, 'Cable B, leakage at 500 V', r.s + ' mA, fails'); c.done(); } },
    { id: 'l3', run: async c => { c.recTag(R); await lab(c, 'cc'); c.body(); await c.say('z10'); await c.choose(['The copper is very good', 'The copper is broken inside', 'The leads are not at zero'], 1, 'z10n', 'z10y', { top: c.f(M('OL')) }); await lab(c, 'ci'); await c.say('z12'); const r = await Q(c, M('180 MΩ', 'The new cable is 4 times longer'), { label: 'R =', unit: 'MΩ', lo: 44, hi: 46, no: 'z12n', yes: 'z12y' }); c.record(R, 'Same cover, 4 times longer', r.s + ' MΩ'); c.done(); } },
    record('l4', R)] },
  { name: 'Home lab', screens: [
    kit('g0', ['A multimeter with a beeper', 'A loose piece of wire', 'A loose fuse', 'A dry table']),
    { id: 'g1x', layout: 'sheet', run: async c => { c.clearRec(H); c.show(null); c.body(); await c.say('g1'); await c.choose(['In its circuit, switched off', 'Out of the circuit, on the table', 'In its circuit, switched on'], 1, 'g1n', 'ok2'); for (const [k, n] of [['g2', 'Tips together'], ['g3', 'My wire'], ['g4', 'My fuse']]) { c.body(); await c.say(k); await own(c, H, n, 'Ω', 0, 5); await c.say('hs', 'good'); } c.done(); } },
    { id: 'g2x', layout: 'sheet', run: async c => { c.recTag(H); c.body(); await c.say('g5'); await c.choose(['The path is complete now', 'The fuse has the right rating', 'The fuse will blow at the right time'], 0, 'g5n', 'g5y'); c.record(H, 'The beep proves', 'The path is complete now'); c.done(); } },
    report('g6', H, 'Lab 2.3: What a beeper can prove', 'My conclusion: what the beeper proved, and what it cannot prove')] },
  { name: 'Check', screens: [check('ck23', 'y0', [['nc', 'ni', 0, 'Copper: 0.18 Ω, leads at zero', 'Cover: 95 MΩ at 500 V', 'It can be used: low copper, cover above 1 MΩ'], ['oc', 'oi', 1, 'Copper: 0.18 Ω, leads at zero', 'Cover: 0.35 MΩ at 500 V', 'It cannot be used: the cover is below 1 MΩ']].map(s => async c => {
    const o = []; await c.say('y1'); o.push([s[3], await quiet(c, s[0])]); await c.say('y2'); o.push([s[4], await quiet(c, s[1])]); c.body(); await c.say('y3'); o.push([s[5], await c.choose(['Yes', 'No'], s[2], '', '', { quiet: true })]);
    c.body(); await c.say('y4'); o.push(['500 V finds a weak cover, and a good one survives it', await c.choose(['It is the highest on the tester', 'It is above normal use, and safe for a good cover', 'It gives the fastest reading'], 1, '', '', { quiet: true })]); return o; }),
    'Zero the leads. Copper: one wire, end to end.<br>Cover: two wires at one end, 500 V, press test.<br>Pass: low ohms in the copper, 1 MΩ or more in the cover.')] }
] };
export const cableIdle = (c, tool) => bench(c, 'New', { tool, it: '---', ct: 'OL' });
