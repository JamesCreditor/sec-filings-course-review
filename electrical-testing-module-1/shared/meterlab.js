// A real measurement on the 3D meter: the learner picks volts or amps, places both probes, opens the link, and records.
// The reading is calculated from the circuit, so every mistake gives the result it would give on a real bench.
import { POS } from './meter.js';
export const CIRCUITS = {
  pp3: { e: 9.42, r: 1.5, el: [], n: { p: 'P', n: 'N' } }, bank: { e: 38.42, r: 0.1, el: [], n: { p: 'P', n: 'N' } },
  s100: { e: 6.243, r: 0.3, el: [['A', 'M', 100.1], ['M', 'G', 219.66]] }, s1M: { e: 6.243, r: 0.3, el: [['A', 'M', 1e6], ['M', 'G', 1e6]] },
  s330: { e: 6.243, r: 0.3, el: [['A', 'M', 330.6], ['M', 'G', 149.3]] },
  shome: { e: 3.12, r: 0.3, el: [['A', 'M', 1000], ['M', 'G', 2200]] }
};
const SER = { bp: 'A', A: 'A', M: 'M', B: 'G', ga: 'G', gb: 'N', bn: 'N' };
/* node voltages of a small circuit: conductances and one battery with its own resistance */
export function solve(c, link, meter) {
  const pos = c.el.length ? 'A' : 'P', E = [...c.el, [pos, 'N', c.r]]; if (c.el.length && !link) E.push(['G', 'N', 0.002]); if (meter) E.push(meter); if (c.el.length) E.push(['G', 'N', 1e12]);
  const N = [...new Set(E.flatMap(e => e.slice(0, 2)))].filter(x => x !== 'N'), n = N.length, A = N.map(() => Array(n + 1).fill(0));
  for (const [a, b, r] of E) { if (a === b) continue; const i = N.indexOf(a), j = N.indexOf(b), g = 1 / r; if (i >= 0) A[i][i] += g; if (j >= 0) A[j][j] += g; if (i >= 0 && j >= 0) { A[i][j] -= g; A[j][i] -= g; } }
  A[N.indexOf(pos)][n] += c.e / c.r;
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;[A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let q = i; q <= n; q++) A[k][q] -= f * A[i][q]; } }
  const V = { N: 0 }; N.forEach((k, i) => { V[k] = A[i][n] / A[i][i]; }); return V;
}
export function sense(circ, mode, red, blk, link) {
  const c = CIRCUITS[circ], nd = k => c.n ? c.n[k] : SER[k], a = red && nd(red), b = blk && nd(blk); if (!mode) return { t: '', u: '', on: false }; const volts = mode === 'v', R = volts ? 1e7 : 1;
  if (!a || !b) return { t: volts ? '0.00' : '0.0', u: volts ? 'V=' : 'mA=', on: true, v: 0 };
  const V = solve(c, link, a === b ? null : [a, b, R]), d = V[a] - V[b]; if (volts) { const dg = Math.abs(d) > 19.99 ? 1 : 2; return { t: d.toFixed(dg).replace(/^-0\.00$/, '0.00'), u: 'V=', on: true, v: d, dg }; }
  const I = d / R; return { t: (I * 1000).toFixed(1).replace(/^-0\.0$/, '0.0'), u: 'mA=', on: true, v: I * 1000, blow: Math.abs(I) > 0.2 };
}
/* job: { circ, mode:'v'|'a', pair:[red node, black node], say, unit, name } */
export function meterLab(c, job, { quiet, rec } = {}) {
  const S = c.stage, series = !CIRCUITS[job.circ].n; S.show(job.circ); S.set({ meter: true, frame: 'bench', open: 0, dial: 0, red: null, blk: 'COM', leads: true, leadsRest: 'side', redTip: null, blkTip: null, link: 0, heat: 0, broken: false, flow: null, glow: null });
  const st = { mode: null, red: null, blk: null, link: 0, act: 'red', wrong: 0 }; const nd = k => k && (CIRCUITS[job.circ].n?.[k] || SER[k]); let R = null, res, busy = false;
  const out = new Promise(r => { res = r; });
  const { el } = c, b = (t, f) => el('button', '', t, () => { if (!busy) f(); });
  const bv = b('Volts', () => mode('v')), ba = b('Amps', () => mode('a')), br = b('Red probe', () => { st.act = 'red'; draw(); }), bb = b('Black probe', () => { st.act = 'blk'; draw(); }), bl = b('Open the link', () => tog()), go = el('button', 'pri', 'Record this reading', () => { if (!busy) judge(); });
  const row = (...x) => { const r = el('div', 'row'); r.append(...x); return r; }; const box = el('div', 'labc'); box.append(row(bv, ba), row(br, bb), row(...(series ? [bl, go] : [go]))); c.add(box);
  const pts = () => Object.keys(S.pts).filter(k => k !== st.red && k !== st.blk);
  function mode(m) { st.mode = m; upd(); } function tog() { st.link = st.link ? 0 : 1; upd(); }
  function draw() {
    bv.classList.toggle('sel', st.mode === 'v'); ba.classList.toggle('sel', st.mode === 'a'); br.classList.toggle('sel', st.act === 'red'); bb.classList.toggle('sel', st.act === 'blk'); bl.textContent = st.link ? 'Close the link' : 'Open the link'; go.classList.toggle('go', !!(st.mode && st.red && st.blk)); go.disabled = !(st.mode && st.red && st.blk);
    c.onTap(h => { if (busy || !h) return; if (h.pt === 'link') return tog(); if (!h.pt) return; if (st.red === h.pt) st.red = null; if (st.blk === h.pt) st.blk = null; st[st.act] = h.pt; st.act = st.act === 'red' ? 'blk' : 'red'; upd(); }, pts().map(k => 'pt:' + k));
  }
  function upd() {
    R = sense(job.circ, st.mode, st.red, st.blk, st.link); S.set({ dial: st.mode === 'v' ? (R.dg === 1 ? 4 : 5) : st.mode === 'a' ? 12 : 0, red: st.mode === 'v' ? 'V' : st.mode === 'a' ? 'mA' : null, redTip: st.red && S.pts[st.red], blkTip: st.blk && S.pts[st.blk], link: st.link }); S.m.disp.show(R.t, R.u, R.on); draw(); if (R.blow) blow();
  }
  async function blow() {
    busy = true; st.wrong++; c.rings([]); c.flash(); S.m.disp.show('0.0', 'mA=', true); await c.wait(500); S.set({ frame: 'fuses', open: 1, heat: 1, heatOn: 'mA', broken: 'mA' }); await c.wait(900); if (quiet) { res({ ok: false, blown: true }); return; }
    box.style.display = 'none'; await c.say('wblow', 'err'); await c.press('Replace the fuse'); S.set({ heat: 0, broken: false, open: 0, frame: 'bench' }); Object.assign(st, { mode: null, red: null, blk: null, act: 'red' }); box.style.display = ''; await c.say(job.say); busy = false; upd();
  }
  const right = () => { const a = nd(st.red), b2 = nd(st.blk), eq = (x, y) => x === y || (!st.link && series && [x, y].every(q => 'GN'.includes(q))); return { on: st.mode === job.mode, ok: eq(a, job.pair[0]) && eq(b2, job.pair[1]), rev: eq(a, job.pair[1]) && eq(b2, job.pair[0]) }; };
  async function judge() {
    const r = right(), shut = job.mode === 'a' ? st.link : !(st.link && series); if (quiet) { busy = true; c.rings([]); return res({ ok: r.on && r.ok && !!shut, t: R.t }); }
    const no = !r.on ? (job.mode === 'v' ? 'wvolt' : 'wamp') : job.mode === 'a' && !st.link ? 'wm2' : job.mode === 'v' && !shut ? 'wm1' : r.rev ? 'wminus' : !r.ok ? (job.mode === 'a' ? 'wm2' : 'wplace') : null;
    busy = true; const keep = c.stage && [...pts().map(k => 'pt:' + k)]; c.rings([]); if (no) { st.wrong++; await c.say(no, 'err'); busy = false; draw(); return; }
    if (rec) c.record(rec, job.name, R.t + ' ' + job.unit); await c.say('gy', 'good'); res({ ok: true, t: R.t });
  }
  S.m.disp.show('', '', false); draw(); return out;
}
