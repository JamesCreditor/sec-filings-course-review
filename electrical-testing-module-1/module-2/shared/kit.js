// Screens that every module uses: films, the path, kit lists, checks, records, reports, module test, cover and map.
import { el, createPlayer } from './player.js';
import { courseMap } from './map.js';
import { REVIEW } from './gate.js';
export const M = (a, b) => `<b class="big">${a}</b>${b || ''}`;
export const c0 = (a, b) => el('div', 'f', M(a, b));
export const bare = { meter: false, leads: false, leadsRest: 'side', red: null, blk: null, redTip: null, blkTip: null, dial: 0, open: 0, heat: 0, heatOn: null, broken: false, flow: null, link: 0, glow: null, walk: null, rx: 0, ry: 0, bench: true };

/* a film: the picture moves, one voice line at a time, then Next opens */
export const film = (id, shots, layout = 'film') => ({ id, layout, run: async c => {
  const play = async () => {
    c.body();
    for (let i = 0; i < shots.length; i++) {
      const s = shots[i];
      c.body(...(s.f ? [].concat(s.f) : []));
      s.go?.(c);
      c.drag(true);
      await c.say(s.id);
      const row = el('div', 'filmctl');
      row.append(el('button', '', 'Look round the picture', () => { c.set({ oy: (c.stage.t.oy || 0) + 0.45 }); }));
      c.add(row);
      if (i < shots.length - 1) await c.press('Next shot');
      else await c.press('Finish the film');
      row.remove();
      c.drag(false);
    }
    c.done();
    c.add(el('button', 'lnk', 'Play again', play));
  };
  await play();
} });
export const goals = (g, names, go) => ({ id: 'path', layout: 'sheet', run: async c => {
  go?.(c); const ol = el('ol', 'path'); const seen = new Set();
  [['See', 'A short 3D film'], ['Explore', 'A 3D picture you can move'], ['Lab', names[0]], ['Home lab', names[1]], ['Check', 'New problems, no help']].forEach(([a, b], i) => {
    const li = el('li', '', `<b>${a}</b>${b}`);
    li.tabIndex = 0; li.setAttribute('role', 'button');
    const mark = () => { seen.add(i); li.classList.add('sel'); if (seen.size === 5) c.done(); };
    li.onclick = mark; li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(); } };
    ol.append(li);
  });
  c.body(c.f('Tap each of the five steps to open it.'), ol); await c.say(g);
} });
export const kit = (line, items) => ({ id: 'kit', layout: 'sheet', run: async c => {
  const d = el('div', 'opts two kit'); const bench = el('div', 'readout', 'Bench: nothing placed yet.'); let n = 0;
  items.forEach(x => { const b = el('button', '', `<i>✓</i><span>${x}</span>`, () => { if (c.live() && !b.classList.contains('sel')) { b.classList.add('sel'); n++; bench.textContent = 'Bench: ' + n + ' of ' + items.length + ' items placed.'; if (n === items.length) c.done(); } }); d.append(b); });
  c.body(c.f('Place each item on the bench. Check the label before you tap it.'), d, bench); await c.say(line);
} });
/* a number from the learner's own bench: odd values are asked again, never marked wrong */
export const own = async (c, rec, label, unit, lo, hi, { odd = 'hodd', name = label } = {}) => { let tries = 0; const r = await c.ask({ label, unit, lo: 0, hi: 1e9, btn: 'Save', pre: v => (v < lo || v > hi) && !tries++ ? odd : null }); c.record(rec, name, r.s + ' ' + unit); return r.v; };
/* one of several honest answers: all are right */
export const pick = (c, opts) => new Promise(res => { const o = el('div', 'opts' + (opts.every(t => t.length < 17) ? ' short' : '')); opts.forEach((t, i) => o.append(el('button', '', t, e => { if (c.live() && !document.querySelector('#body.off')) { e.currentTarget.classList.add('sel'); res(i); } }))); c.add(o); });
/* a check: answers without help, then the result, then a new set until it is passed */
export const check = (id, intro, sets, method) => ({ id, run: async c => {
  let k = c.save.set?.[id] || 0; for (;;) {
    c.body(); c.layout('lab'); await c.say(intro); const out = await sets[k % sets.length](c); (c.save.set ||= {})[id] = ++k; c.keep(); const ok = out.every(o => o[1]);
    c.layout('sheet'); c.show(null); c.set({ ...bare }); const ul = el('ul', 'res f'); out.forEach(o => ul.append(el('li', '', `<b class="${o[1] ? 'good' : 'err'}">${o[1] ? 'Right' : 'Not right'}</b> ${o[0]}`))); c.body(ul, ok ? null : c.f(method));
    await c.say(ok ? 'ckp' : 'ckf', ok ? 'good' : ''); if (ok) return c.done(); await c.press('Try a new set');
  }
} });
export const record = (id, key) => ({ id, layout: 'sheet', run: async c => { c.body(c.recTable(c.rows(key).length ? c.rows(key) : [['Nothing yet', 'Do the lab first']])); await c.say('send', 'good'); c.done(); } });
export const report = (id, key, title, ask) => ({ id, layout: 'sheet', run: async c => { c.body(c.table(['My home lab', 'Result'], c.rows(key).length ? c.rows(key) : [['Nothing yet', 'Do the home lab first']])); c.report({ key, title, rows: () => c.rows(key), ask }); await c.say(id); } });
/* tap a part of the 3D meter */
export const findPart = (c, ok, no) => new Promise(res => { let busy = false, end = false; c.onTap(async h => { if (busy || !h) return; const k = h.sock ? 'sock' + h.sock : h.pos != null ? 'dial' : h.part; if (ok.includes(k)) { end = true; c.onTap(null); res(k); } else { busy = true; await c.say(no, 'err'); busy = false; } }, []); c.wait(7000).then(() => { if (!busy && !end) c.rings(ok); }); });
/* a number line with the reading and its band */
export const nl = ({ lo, hi, step, val, band, dots = [], fmt = v => v.toFixed(3), note = '' }) => { const X = v => 22 + (v - lo) / (hi - lo) * 316; let s = '<svg class="plot" viewBox="0 0 360 118" role="img" aria-label="Number line">'; if (band) s += `<rect x="${X(val - band)}" y="30" width="${X(val + band) - X(val - band)}" height="38" rx="5" fill="#f5b82e" opacity=".45"/>`; s += '<path d="M14 68H346" stroke="#14284b" stroke-width="2.5"/>'; for (let v = lo; v <= hi + step / 9; v += step) s += `<path d="M${X(v)} 62v12" stroke="#14284b" stroke-width="2"/><text x="${X(v)}" y="92" font-size="13" text-anchor="middle" fill="#52607a" font-family="Inter,Arial">${fmt(v)}</text>`; if (val != null) s += `<circle cx="${X(val)}" cy="68" r="7" fill="#0f7c83" stroke="#fff" stroke-width="2"/>`; dots.forEach((d, i) => { s += `<circle cx="${X(d)}" cy="${52 - 10 * dots.slice(0, i).filter(q => Math.abs(q - d) < 1e-6).length}" r="5" fill="#14284b"/>`; }); s += `<text x="180" y="112" font-size="13" text-anchor="middle" fill="#17233a" font-family="Inter,Arial" font-weight="600">${note}</text></svg>`; const d = el('div'); d.innerHTML = s; return d.firstChild; };
/* walk inside a 3D place. box: x and y limits */
export function walker(c, w, [x0, x1, y0, y1]) {
  c.set({ ...bare, walk: w }); const mv = (f, s, r) => { w.h = 3.2; w.t = -0.06; w.a += r; w.x = Math.max(x0, Math.min(x1, w.x + Math.cos(w.a) * f + Math.sin(w.a) * s)); w.y = Math.max(y0, Math.min(y1, w.y + Math.sin(w.a) * f - Math.cos(w.a) * s)); c.set({ walk: w, oy: 0, ox: 0 }); };
  const g = el('div', 'walk'); for (const [t, l, f, s, r] of [['↺', 'Turn left', 0, 0, 0.35], ['↑', 'Walk forward', 2.2, 0, 0], ['↻', 'Turn right', 0, 0, -0.35], ['←', 'Step left', 0, -2, 0], ['↓', 'Walk back', -2.2, 0, 0], ['→', 'Step right', 0, 2, 0]]) { const b = el('button', '', t, () => mv(f, s, r)); b.setAttribute('aria-label', l); b.title = l; g.append(b); }
  const s0 = w.x + w.y * 100 + w.a; return { g, moved: () => w.x + w.y * 100 + w.a !== s0 || c.spin() > 0.2, near: (x, y, a, t = -0.06) => el('button', 'lnk', 'Take me there', () => { Object.assign(w, { x, y, a, h: 3.2, t }); c.set({ walk: w, oy: 0, ox: 0 }); }) };
}
/* the module test: ten questions, eight to pass, every safety question right */
export const moduleTest = ({ T, QS, idle }) => ({ id: 'mt', name: 'Module test', sub: 'Test', steps: [{ name: 'Test', screens: [{ id: 'mt0', count: false, run: async c => {
  let v = c.save.mt || 0; for (;;) { idle(c); c.body(); await c.say('mt0'); await c.press('Start the test'); const out = []; let n = 0;
    for (const [t, q, run, pre] of QS(v % 2)) { document.querySelector('#count').textContent = `${++n} of 10`; c.body(); pre?.(c); await c.say(q); out.push([t, await run(c)]); await c.wait(350); }
    c.save.mt = ++v; c.keep(); document.querySelector('#count').textContent = ''; const right = out.filter(o => o[1]).length, sf = out.filter(o => o[0] === 's').every(o => o[1]), pass = right >= 8 && sf; idle(c);
    const ul = el('ul', 'res f'); for (const t in T) { const a = out.filter(o => o[0] === t), r = a.filter(o => o[1]).length; ul.append(el('li', '', `<b class="${r === a.length ? 'good' : 'err'}">${r} of ${a.length}</b> ${T[t]}`)); } c.body(c.f(M(`${right} of 10`, sf ? '' : 'A safety question was wrong.')), ul); c.save.best = Math.max(c.save.best || 0, right); await c.say(pass ? 'mtp' : 'mtf', pass ? 'good' : ''); if (pass) return c.done(); await c.press('Take a new test'); }
} }] }] });
/* cover and map */
export function startModule({ stage, lines, dur, store, title, sub, cards, cover }) {
  if (!stage) { document.querySelector('#cap').textContent = 'This browser cannot show 3D pictures.'; document.querySelector('#body').append(el('p', '', 'Please open the lesson in a current version of Chrome, Edge, Firefox or Safari.')); return; }
  const P = createPlayer({ stage, lines, dur, audio: 'audio/', store, title, parts: cards.map(x => x[0]) }); window.__P = P;
  P.start(async c => {
    const cue = P.parts.findIndex(p => !P.partDone(p));
    courseMap(c, P, {
      kicker: 'Electrical Testing and Measurement',
      title: 'Module 2 · Test Instruments',
      intro: 'This module teaches how to choose and use a multimeter, a clamp meter, and insulation and continuity testers. Finish each topic before the next one opens.',
      objectives: ['Set up a multimeter, take a reading, and say how far to trust it.', 'Read current with a clamp without opening the circuit, and find a leak.', 'Prove a cable has a sound copper path and a sound cover.', 'Match the meter and the leads to the measurement category of the job.'],
      cards: cards.map(([part, name, blurb], i) => ({ part, name, blurb, lockMsg: i === 0 ? '' : `Finish ${cards[i - 1][1]} first.` })),
      cue: cue < 0 ? cards.length : cue,
      open: i => P.partOpen(i),
      onLock: msg => { document.querySelector('#hint').textContent = msg; document.querySelector('#cap').textContent = msg; },
      resources: [
        { href: '../pathway/', label: 'Course pathway video' },
        { href: '../', label: 'Module 1: Measurement Fundamentals' },
        { label: 'Module test: ten questions, eight to pass, every safety question right.' },
        { label: 'For review: a subject expert has not checked the CAT rating lesson.' }
      ]
    });
    if (cue < 0) return c.say('mtp', 'good');
    await c.say(cue === 0 ? 'mp' : 'mpn');
  });
  P.cover(c => { cover(c); document.querySelector('#cap').textContent = title; c.body(el('p', '', 'Module 2 of Electrical Testing and Measurement. Meters, clamps and cable tests.'), el('button', 'pri go', Object.keys(P.save.done).length ? 'Continue' : 'Start', () => P.home()), Object.assign(el('a', 'mod', 'Open Module 1: Measurement Fundamentals'), { href: '../' }), Object.assign(el('a', 'mod', 'Course pathway'), { href: '../pathway/' }), el('small', '', 'Sound on, please. Voice made with Pocket TTS by Kyutai and the VCTK voice set, CC BY 4.0.')); });
  return P;
}
