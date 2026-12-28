// The clamp lab: the learner chooses amps AC or DC, opens and closes the jaws, taps the place and types the reading.
import { WAYS } from './bench.js';
/* true currents: live, neutral, and the reading on the ten turn coil */
export const LOAD = { kettle: [9.87, 9.87, 98.7], lamp: [0.42, 0.42, 4.18], pump: [6.35, 6.10, 63.5], heater: [12.46, 12.46, 124.6], drill: [4.35, 4.35, 43.5], fan: [0.31, 0.31, 3.06], heater2: [8.24, 8.24, 82.4], drill2: [5.12, 5.12, 51.2], fan2: [0.25, 0.25, 2.48], heater3: [7.85, 7.85, 78.5] };
export const readClamp = (load, st) => { const [l, n, x] = LOAD[load], v = { l, n, cab: l - n, x10: x }[st.place] || 0; return !st.ac ? 0 : st.open ? v * 0.713 : v; };
const show = v => v.toFixed(v < 60 ? 2 : 1);
/* job: { load, at, say, name, val? (the answer to type when it is not the reading), from? } */
export function clampLab(c, job, { quiet, rec } = {}) {
  const S = c.stage, { el } = c, st = { place: null, ac: true, open: false, wrong: 0, ...job.from }; let busy = false, V = 0, fin; const out = new Promise(r => { fin = r; });
  S.show('clamp'); const P = S.prop.st; P.load(job.load.replace(/\d/, '')); S.set({ meter: false, leads: false, bench: true, frame: 'clamp', walk: null, oy: 0, ox: 0, rx: 0, ry: 0, open: 0 });
  const btn = (t, f, k = '') => el('button', k, t, () => { if (!busy) f(); }), row = (...x) => { const r = el('div', 'row socks'); r.append(...x); return r; };
  const ac = btn('A ~', () => { st.ac = true; upd(); }), dc = btn('A ⎓', () => { st.ac = false; upd(); }), dv = el('div', 'dialv lcd'), jaw = btn('', () => { st.open = !st.open; upd(); }, 'tipb'), box = el('div', 'labc'); ac.setAttribute('aria-label', 'Amps AC'); dc.setAttribute('aria-label', 'Amps DC'); box.append(row(ac, dc, dv, jaw)); c.add(box);
  function upd() {
    V = readClamp(job.load, st); P.put(st.place); P.cm.t.open = st.open ? 1 : 0; P.cm.t.dial = st.ac ? 1 : 2; const t = show(V); P.cm.disp.show(t, st.ac ? 'A~' : 'A=', true); dv.textContent = t + ' A'; ac.classList.toggle('sel', st.ac); dc.classList.toggle('sel', !st.ac); jaw.textContent = st.open ? 'Close jaws' : 'Open jaws';
    c.onTap(h => { if (busy || !h || !WAYS[h.pt]) return; st.place = st.place === h.pt ? null : h.pt; upd(); }, busy ? [] : Object.keys(WAYS).filter(k => k !== st.place).map(k => 'pt:' + k));
  }
  const near = (v, x) => Math.abs(v - x) <= Math.max(0.0051, x * 0.0015);
  function judge(v) {
    if (job.val != null) return Math.abs(v - job.val) <= job.tol + 1e-9 ? null : 'gn';
    if (!st.place) return 'xnone'; if (!st.ac) return 'xac'; if (st.open) return 'xopen'; if (st.place !== job.at) return st.place === 'cab' ? 'xboth' : 'xwire'; return near(Math.abs(v), +show(V)) ? null : 'gn';
  }
  const done = async v => { busy = true; c.rings([]); c.onTap(null); const ok = !judge(v); if (quiet) return fin({ ok, v }); if (rec) c.record(rec, job.name, show(V) + ' A'); await c.say('gy', 'good'); fin({ ok: true, v, wrong: st.wrong }); };
  c.ask({ label: job.val != null ? 'True current' : 'Reading', unit: 'A', lo: -1e9, hi: 1e9, btn: 'Record', quiet, pre: v => { const k = judge(v); if (k) st.wrong++; return k; } }).then(r => done(r.v));
  if ('__T' in globalThis) globalThis.__LAB = { kind: 'clamp', job, st, quiet, get busy() { return busy; } };
  upd(); if (job.from) P.home(); return out;
}
