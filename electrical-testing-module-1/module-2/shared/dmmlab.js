// The whole lab instrument: the learner turns the dial, moves the red lead, touches the points and types the reading.
// Every value is calculated from the part, the setting and the lead, so a wrong setup shows what a real meter shows.
import { POS } from './meter.js';
import { beep } from './beep.js';
const Z = Infinity;
/* each part as a source seen from two points: [volts, ohms] */
export const PARTS = {
  tips: () => [0, 0.3], wireA: () => [0, 0.1], wireB: () => [0, Z],
  aa: a => [a === 'p' ? 3.17 : -3.17, 0.644], pp3: a => [a === 'p' ? 9.42 : -9.42, 1.5], bank: a => [a === 'p' ? 38.42 : -38.42, 0.1],
  r1k: () => [0, 984.7], load: () => [0, 10.1], r47k: () => [0, 47900], r220: () => [0, 239.7],
  outlet: () => [238, 0.4, true], motor: a => [a === 'ga' ? 12 : -12, 12 / 2.06 - 0.02], sensor: a => [a === 'ga' ? 5 : -5, 5 / 0.0614 - 1],
  circuit: (a, b, open) => { const N = { ra: 'P', rb: 'G', ga: 'G', gb: open ? 'N' : 'G' }, k = N[a] + N[b], s = 'PNG'.includes(N[a]) && ['PG', 'PN', 'GN'].includes(k) ? 1 : -1, q = s > 0 ? k : k[1] + k[0]; const [e, r] = open ? { PG: [0, 10.1], PN: [3.17, 0.644], GN: [3.17, 10.744] }[q] || [0, 0.002] : { PG: [2.98, 0.605] }[q] || [0, 0.002]; return [s * e, r]; }
};
const fx = (v, d) => { const t = v.toFixed(d); return +t === 0 ? t.replace('-', '') : t; };
/* what the display shows */
export function readMeter(part, st) {
  const p = POS[st.dial], sock = st.red, on = p.f !== 'off', two = st.a && st.b; let [e, r, ac] = two ? PARTS[part](st.a, st.b, st.link) : [0, Z]; if (!sock) { e = 0; r = Z; }
  const amp = sock === 'mA' || sock === 'A10', I = amp ? e / (r + (sock === 'mA' ? 1 : 0.02)) : 0, o = { on, t: '', u: '', v: 0, I };
  if (amp && Math.abs(I) > (sock === 'mA' ? 0.2 : 10)) o.blow = sock; else if (amp && Math.abs(e) > 1 && r < 1) o.short = true;
  if (p.f === 'vdc' || p.f === 'vac') { const d = { 600: 0, 200: 1, 20: 2, 2: 3 }[p.r]; o.v = amp || (p.f === 'vac') !== !!ac ? 0 : e; o.over = Math.abs(o.v) > p.r; o.t = o.over ? 'OL' : fx(o.v, d); o.u = p.f === 'vac' ? 'V~' : 'V='; o.one = 10 ** -d; }
  else if (p.f === 'ohm') { const k = p.r > 200, d = { 200: 1, 2000: 3, 20000: 2, 200000: 1 }[p.r]; o.v = amp || !sock ? Z : r + 0.3 * (part === 'tips' ? 0 : 1); if (part === 'r1k') o.v = 985; if (part === 'r47k') o.v = 47900; if (part === 'r220') o.v = 240; o.over = o.v > p.r; o.t = o.over ? 'OL' : fx(k ? o.v / 1000 : o.v, d); o.u = k ? 'kΩ' : 'Ω'; o.live = two && Math.abs(e) > 0.1; }
  else if (p.f === 'cont') { o.v = amp ? Z : r; o.over = o.v > 200; o.t = o.over ? 'OL' : '0.3'; o.u = 'Ω'; o.beep = !o.over && two; o.live = two && Math.abs(e) > 0.1; }
  else if (p.f === 'adc') { const fit = sock === (p.r > 1 ? 'A10' : 'mA'); o.v = fit ? I : 0; o.t = p.r > 1 ? fx(o.v, 2) : fx(o.v * 1000, 1); o.u = p.r > 1 ? 'A=' : 'mA='; }
  return o;
}
const NO = { vac: 'wvolt', vdc: 'wvolt', ohm: 'wohm', cont: 'wcont', adc: 'wamp' };
/* job: { part, f, at:[red, black], say, name, unit, range?, open?, from?, link? }. guide: one step at a time with the voice */
export function dmmLab(c, job, { quiet, rec, guide } = {}) {
  const S = c.stage, { el } = c, st = { dial: 0, red: null, a: null, b: null, link: 0, tip: 'a', wrong: 0, ...job.from }; let R, busy = false, step = guide ? 0 : 9, fin; const out = new Promise(r => { fin = r; });
  S.show(job.part); S.set({ meter: true, bench: true, frame: 'bench', open: 0, leads: true, leadsRest: 'side', blk: 'COM', heat: 0, broken: false, flow: null, glow: null, rx: 0, ry: 0, oy: 0, ox: 0, walk: null });
  const btn = (t, f, k = '') => el('button', k, t, () => { if (!busy) f(); }), row = (k, ...x) => { const r = el('div', 'row' + k); r.append(...x); return r; };
  const dv = el('div', 'dialv'), dn = btn('↺', () => turn(st.dial - 1), 'sq'), up = btn('↻', () => turn(st.dial + 1), 'sq'); dn.setAttribute('aria-label', 'Turn the dial left'); up.setAttribute('aria-label', 'Turn the dial right');
  const sk = { A10: btn('10 A', () => plug('A10')), mA: btn('mA', () => plug('mA')), V: btn('V Ω', () => plug('V')) }, tipb = btn('', () => { st.tip = st.tip === 'a' ? 'b' : 'a'; draw(); }, 'tipb');
  const r1 = row('', dn, dv, up), r2 = row(' socks', ...Object.values(sk), tipb), box = el('div', 'labc'); box.append(r1, r2); c.add(box); const pts = Object.keys(S.pts), one = pts.length === 1; let r3;
  const lift = () => { st.a = st.b = null; st.tip = 'a'; };
  function turn(d) { st.dial = (d + POS.length) % POS.length; lift(); upd(); } function plug(s) { st.red = s; lift(); upd(); }
  function touch(p) { if (step < 2) return; if (one) { if (!st.a) st.a = p; else st.b = p; } else if (st.a === p) { st.a = null; st.tip = 'a'; } else if (st.b === p) { st.b = null; st.tip = 'b'; } else { st[st.tip] = p; st.tip = st.tip === 'a' ? 'b' : 'a'; if (st.tip === 'b' && st.b) st.tip = 'a'; } upd(); }
  const V0 = p => p && S.pts[p];
  function draw() {
    dv.textContent = POS[st.dial].say; for (const k in sk) sk[k].classList.toggle('sel', st.red === k); tipb.innerHTML = `<i class="${st.tip === 'a' ? 'tr' : 'tb'}"></i>${st.tip === 'a' ? 'Red tip' : 'Black tip'}`;
    r1.style.display = step === 0 || step === 9 ? '' : 'none'; r2.style.display = step === 1 || step === 9 ? '' : 'none'; tipb.style.display = step === 9 && !one ? '' : 'none'; if (r3) r3.style.display = step >= 4 ? '' : 'none';
    const free = one ? pts : pts.filter(p => p !== st.a && p !== st.b), keys = step === 0 ? ['dial'] : step === 1 ? ['sockV'] : step === 4 ? [] : free.map(p => 'pt:' + p); if (job.link && step === 9 && !st.link) keys.push('pt:link');
    c.onTap(h => { if (busy || !h) return; if (h.pt === 'link') { if (job.link) { st.link = st.link ? 0 : 1; lift(); upd(); } return; } if (h.pt) return touch(h.pt); if (h.sock && h.sock !== 'COM' && (step === 1 || step === 9)) return plug(h.sock); if (h.pos != null && (step === 0 || step === 9)) return turn(h.pos); }, busy ? [] : keys);
  }
  function upd() {
    R = readMeter(job.part, st); const a = V0(st.a), b = V0(st.b); S.set({ dial: st.dial, red: st.red, redTip: a && one && b ? a.clone().add({ x: 0.02, y: 0, z: 0 }) : a, blkTip: b && one ? b.clone().add({ x: -0.02, y: 0, z: 0 }) : b, link: st.link }); S.m.disp.show(R.t, R.u, R.on); if (R.beep) beep();
    if (R.blow) return blow(R.blow); if (R.short && !quiet) return bad('wshort'); if (R.live && !quiet) return bad('wlive'); draw(); if (guide) next();
  }
  async function bad(id) { busy = true; st.wrong++; c.rings([]); if (id === 'wshort') c.flash(); await c.say(id, 'err'); lift(); busy = false; upd(); }
  async function next() { const ok = [st.dial === job.dial, st.red === 'V', st.a, st.b][step]; if (step > 3 || !ok) return; busy = true; step++; draw(); await c.say(['gd', 'gs', 'gr', 'gb', 'gv'][step]); busy = false; if (step === 4) step = 4; draw(); r3?.querySelector('input')?.focus?.({ preventScroll: true }); }
  async function blow(k) {
    busy = true; st.wrong++; c.onTap(null); c.rings([]); c.flash(); S.m.disp.show('0.0', R.u, true); await c.wait(500); S.set({ frame: 'fuses', open: 1, heat: 1, heatOn: k, broken: k, redTip: null, blkTip: null }); await c.wait(900); if (quiet) return fin({ ok: false, blown: true });
    box.style.display = 'none'; if (r3) r3.style.display = 'none'; await c.say(job.f === 'adc' && k === 'mA' ? 'wma' : 'wshort', 'err'); await c.say('wblow', 'err'); await c.press('Replace the fuse'); S.set({ heat: 0, broken: false, open: 0, frame: 'bench' }); Object.assign(st, { dial: 0, red: null, a: null, b: null, tip: 'a' }); box.style.display = ''; if (r3) r3.style.display = ''; await c.say(job.say); busy = false; upd();
  }
  /* the first thing that is wrong, or null */
  function judge(v) {
    const p = POS[st.dial]; if (p.f === 'off') return 'woff'; if (p.f !== job.f) return job.f === 'vdc' && p.f === 'vac' ? 'wdc' : job.f === 'vac' && p.f === 'vdc' ? 'wac' : NO[job.f];
    if (st.red !== (p.f === 'adc' ? (p.r > 1 ? 'A10' : 'mA') : 'V')) return 'wsock'; if (job.open && !st.link) return 'wlink'; if (!st.a || !st.b) return 'wplace';
    const [x, y] = job.at, ok = st.a === x && st.b === y, rev = st.a === y && st.b === x, pol = p.f === 'vdc' || p.f === 'adc'; if (!ok && !rev) return 'wplace'; if (job.range && p.r !== job.range) return job.range === 600 ? 'whigh' : 'wr200'; if (rev && pol) return 'wminus'; if (p.f === 'cont') return null; if (R.over) return 'wover';
    if (!job.range && POS.some(q => q.f === p.f && q.r < p.r && Math.abs(R.v) <= q.r)) return 'wcoarse'; return v == null || Math.abs(v - Math.abs(+R.t)) < 1e-9 ? null : 'gn';
  }
  const done = async v => { busy = true; c.rings([]); c.onTap(null); if (quiet) return fin({ ok: !judge(v), v }); if (rec) c.record(rec, job.name, job.f === 'cont' ? (R.over ? 'OL, broken' : 'Beep, good') : R.t + ' ' + R.u.replace(/[~=]/, '')); if (job.f !== 'cont') await c.say('gy', 'good'); fin({ ok: true, v: +R.t, wrong: st.wrong }); };
  if (job.f === 'cont') {
    r3 = el('div', 'opts short'); ['Good', 'Broken'].forEach((t, i) => r3.append(btn(t, async () => { const bad = judge() || (R.over !== !!i ? 'wno' : null); busy = true; if (bad && !quiet) { c.rings([]); st.wrong++; await c.say(bad, 'err'); busy = false; return draw(); } if (!quiet) await c.say(i ? 'wbad' : 'wgood', 'good'); done(); }))); c.add(r3);
  } else { c.ask({ label: 'Reading', unit: job.unit, lo: 0, hi: 1e9, btn: 'Record', quiet, pre: v => { const k = judge(v); if (k) st.wrong++; return k; } }).then(r => done(r.v)); r3 = document.querySelector('#body > .row:last-child'); }
  if ('__T' in globalThis) globalThis.__LAB = { kind: 'dmm', job, st, quiet, get busy() { return busy; } };
  upd(); if (guide) (async () => { busy = true; draw(); await c.say('gd'); busy = false; draw(); })(); return out;
}
