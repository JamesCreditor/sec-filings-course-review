// The cable lab: two testers, one cable. The learner picks the tester, zeroes the leads, sets the voltage, touches the ends and tests.
import { beep } from './shared/beep.js';
/* copper in ohms, cover in megohms */
export const CABLE = { A: [0.17, 250], B: [0.18, 0.35], C: [Infinity, 180], New: [0.18, 95] };
const VOLT = [250, 500, 1000], LEADS = 0.24;
const pair = st => { if (st.short) return 'short'; if (!st.a || !st.b) return null; const [w, e] = [st.a[0] === st.b[0], st.a[1] === st.b[1]]; return w ? 'copper' : e ? 'cover' : 'cross'; };
export function readCable(cable, st) {
  const [cu, cov] = CABLE[cable], k = pair(st);
  if (st.tool === 'c') { const r = k === 'short' ? 0 : k === 'copper' ? cu : Infinity, v = r + (st.zeroed ? 0 : LEADS); return { t: v > 200 ? 'OL' : Math.max(0, v).toFixed(2), u: 'Ω', beep: v < 2 }; }
  if (!st.tested) return { t: '---', u: 'MΩ' }; const m = k === 'cover' || (k === 'cross' && isFinite(cu)) ? cov : k === 'copper' && isFinite(cu) || k === 'short' ? 0 : 999; return { t: m === 999 ? 'OL' : m < 10 ? m.toFixed(2) : String(m), u: 'MΩ' };
}
/* job: { cable, f: 'zero' | 'copper' | 'cover', say, name, from? } */
export function cableLab(c, job, { quiet, rec } = {}) {
  const S = c.stage, { el } = c, st = { tool: 'c', a: null, b: null, short: false, zeroed: false, volt: 0, tested: false, wrong: 0, ...job.from }; let busy = false, R, fin; const out = new Promise(r => { fin = r; });
  S.show('cable'); const P = S.prop.st; P.cable(job.cable); S.set({ meter: false, leads: false, bench: true, frame: 'cables', walk: null, oy: 0, ox: 0, rx: 0, ry: 0, open: 0 });
  const btn = (t, f, k = '') => el('button', k, t, () => { if (!busy) f(); }), row = (...x) => { const r = el('div', 'row socks'); r.append(...x); return r; }, idle = () => { st.tested = false; };
  const tc = btn('Continuity', () => tool('c')), ti = btn('Insulation', () => tool('i')), dv = el('div', 'dialv lcd'), tips = btn('Tips together', () => { st.short = !st.short; st.a = st.b = null; idle(); upd(); }), ze = btn('Zero', () => { if (st.short) st.zeroed = true; upd(); if (job.f === 'zero' && st.zeroed) done(); else if (!st.short && !quiet) wrong('wzero'); });
  const vs = VOLT.map((v, i) => btn(v + ' V', () => { st.volt = i; idle(); upd(); })), te = btn('Test', test, 'red'), r1 = row(tc, ti, dv), r2 = row(tips, ze), r3 = row(...vs, te), go = el('button', 'pri', job.f === 'zero' ? '' : 'Record this reading', () => { if (!busy) record(); }), box = el('div', 'labc'); box.append(r1, r2, r3); if (job.f !== 'zero') box.append(go); c.add(box);
  function tool(t) { st.tool = t; st.a = st.b = null; st.short = false; idle(); upd(); }
  function touch(p) { idle(); st.short = false; if (st.a === p) st.a = null; else if (st.b === p) st.b = null; else if (!st.a) st.a = p; else if (!st.b) st.b = p; else { st.a = st.b; st.b = p; } upd(); }
  async function test() { busy = true; P.hv = 1; c.onTap(null); c.rings([]); for (const t of ['0.00', '0.12', '0.28']) { P.T.i.disp.show(t, 'MΩ', true); dv.textContent = t + ' MΩ'; await c.wait(350); } st.tested = true; busy = false; upd(); await c.wait(500); P.hv = 0; }
  function upd() {
    R = readCable(job.cable, st); Object.assign(P, { tool: st.tool, a: st.a, b: st.b, short: st.short, volt: st.volt }); P.T.c.disp.show(st.tool === 'c' ? R.t : '', st.tool === 'c' ? 'Ω' : '', st.tool === 'c'); P.T.i.disp.show(st.tool === 'i' ? R.t : '', st.tool === 'i' ? 'MΩ' : '', st.tool === 'i'); dv.textContent = R.t + ' ' + R.u; if (R.beep) beep();
    tc.classList.toggle('sel', st.tool === 'c'); ti.classList.toggle('sel', st.tool === 'i'); tips.classList.toggle('sel', st.short); r2.style.display = st.tool === 'c' ? '' : 'none'; r3.style.display = st.tool === 'i' ? '' : 'none'; vs.forEach((b, i) => b.classList.toggle('sel', i === st.volt));
    c.onTap(h => { if (busy || !h?.pt) return; if (h.pt === 'tc' || h.pt === 'ti') { if (h.pt[1] !== st.tool) tool(h.pt[1]); return; } if (CABLE[job.cable] && /^[LN][12]$/.test(h.pt)) touch(h.pt); }, busy || job.f === 'zero' ? [] : ['L1', 'N1', 'L2', 'N2'].filter(p => p !== st.a && p !== st.b).map(p => 'pt:' + p));
  }
  async function wrong(id) { busy = true; st.wrong++; c.rings([]); await c.say(id, 'err'); busy = false; upd(); }
  function judge() {
    const k = pair(st); if (job.f === 'copper') return st.tool !== 'c' ? 'wcop' : !st.zeroed ? 'wzero' : k !== 'copper' ? 'wends' : null;
    return st.tool !== 'i' ? 'wcov' : k !== 'cover' ? 'wtwo' : st.volt === 0 ? 'wv250' : st.volt === 2 ? 'wv1000' : !st.tested ? 'wtest' : null;
  }
  function record() { const k = judge(); if (quiet) { busy = true; c.onTap(null); c.rings([]); return fin({ ok: !k, volt: VOLT[st.volt], st }); } k ? wrong(k) : done(); }
  async function done() { busy = true; c.rings([]); c.onTap(null); go.disabled = true; if (rec) c.record(rec, job.name, R.t + ' ' + R.u); await c.say(job.yes || 'gy', 'good'); fin({ ok: true, wrong: st.wrong, st }); }
  if ('__T' in globalThis) globalThis.__LAB = { kind: 'cable', job, st, quiet, get busy() { return busy; } };
  upd(); P.home(); return out;
}
