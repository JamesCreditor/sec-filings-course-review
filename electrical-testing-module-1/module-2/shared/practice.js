// Guided practical bench: checklist, live log, chart, hints, safety gate, score and printable report.
import { el } from './player.js';

const tone = (ok) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = ok ? 660 : 180; g.gain.value = 0.03;
    o.connect(g); g.connect(ctx.destination); o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, 90);
  } catch { /* sound is optional */ }
};

export function practice(c, spec) {
  const state = { step: 0, wrong: 0, hints: 0, rows: [], series: [], safe: false, mute: false };
  const root = el('div', 'prac');
  const head = el('div', 'prac-head');
  head.innerHTML = `<b>${spec.title}</b><span>${spec.job}</span>`;
  const list = el('ol', 'prac-steps');
  spec.steps.forEach((s, i) => {
    const li = el('li', i === 0 ? 'now' : '');
    li.innerHTML = `<b>${i + 1}</b><span>${s}</span>`;
    list.append(li);
  });
  const tools = el('div', 'row prac-tools');
  const hint = el('button', '', 'Hint');
  const mute = el('button', '', 'Sound on');
  mute.setAttribute('aria-pressed', 'true');
  tools.append(hint, mute);
  const log = el('table', 'prac-log');
  log.hidden = true;
  log.innerHTML = '<tr><th>Step</th><th>Reading</th></tr>';
  const chart = el('canvas', 'prac-chart');
  chart.hidden = true;
  chart.width = 320; chart.height = 120;
  chart.setAttribute('role', 'img');
  chart.setAttribute('aria-label', 'Live chart of logged readings');
  const note = el('p', 'note', spec.note || 'Do the job in order. The meter and the circuit respond as they would on the bench.');
  root.append(head, list, tools, note, log, chart);
  document.querySelector('.prac')?.remove();
  const panel = document.querySelector('#panel');
  const body = document.querySelector('#body');
  if (panel && body) panel.insertBefore(root, body);
  else c.body(root);

  const paint = () => {
    [...list.children].forEach((li, i) => {
      li.className = i < state.step ? 'done' : i === state.step ? 'now' : '';
    });
  };
  const draw = () => {
    const g = chart.getContext('2d');
    g.clearRect(0, 0, chart.width, chart.height);
    g.strokeStyle = '#d5dde8'; g.beginPath(); g.moveTo(28, 8); g.lineTo(28, 100); g.lineTo(310, 100); g.stroke();
    const pts = state.series;
    if (pts.length < 1) return;
    const ys = pts.map(p => p.y), min = Math.min(...ys), max = Math.max(...ys), span = max - min || 1;
    g.strokeStyle = '#0f7c83'; g.lineWidth = 2; g.beginPath();
    pts.forEach((p, i) => {
      const x = 36 + (pts.length === 1 ? 0 : i * (260 / (pts.length - 1)));
      const y = 96 - ((p.y - min) / span) * 80;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.stroke();
  };
  hint.onclick = () => {
    state.hints++;
    note.textContent = spec.hints[Math.min(state.step, spec.hints.length - 1)] || 'Follow the checklist. A wrong setup shows the reading a real instrument would show.';
  };
  mute.onclick = () => {
    state.mute = !state.mute;
    mute.textContent = state.mute ? 'Sound off' : 'Sound on';
    mute.setAttribute('aria-pressed', state.mute ? 'false' : 'true');
  };

  return {
    state,
    async safety(text) {
      note.textContent = text;
      note.scrollIntoView({ block: 'nearest' });
      await c.press('I have checked this is safe');
      state.safe = true;
      note.textContent = 'Safety check done. Continue with the next step.';
    },
    mark(i) { state.step = Math.max(state.step, i + 1); paint(); },
    fail(msg) {
      state.wrong++;
      if (!state.mute) tone(false);
      note.textContent = msg;
      note.className = 'note err';
    },
    log(name, value, y) {
      log.hidden = false;
      state.rows.push([name, value]);
      const tr = el('tr');
      tr.innerHTML = `<td>${name}</td><td>${value}</td>`;
      log.append(tr);
      if (Number.isFinite(y)) { chart.hidden = false; state.series.push({ y }); }
      draw();
      if (!state.mute) tone(true);
      note.className = 'note';
      log.scrollIntoView({ block: 'nearest' });
    },
    score() {
      const done = Math.min(state.step, spec.steps.length);
      const pct = Math.max(0, Math.round(100 * done / spec.steps.length - state.wrong * 6 - state.hints * 2));
      return { pct, wrong: state.wrong, hints: state.hints, rows: state.rows };
    }
  };
}

export async function closePractice(c, spec, bench) {
  const s = bench.score();
  const box = el('div', 'prac-end');
  box.innerHTML = `<p class="badge">Score ${s.pct}%</p><p>${s.wrong} wrong actions, ${s.hints} hints. The report uses the readings you logged.</p><p class="note">For review: a subject expert has not checked this practical lab.</p>`;
  c.body(box);
  c.report({
    key: spec.key,
    title: spec.title,
    rows: () => s.rows.length ? s.rows : [['No readings', 'Finish the bench work first']],
    ask: spec.ask || 'What the readings show, and what I would do next ...'
  });
  const print = el('button', 'pri', 'Print my lab report');
  print.onclick = () => window.print();
  c.add(print);
  c.done();
}
