// The lesson player: one voice, one instruction at a time, screens that fit the page.
// How to use it: see shared/README.md
import { REVIEW, partOpen, screenOpen, stepOpen, shuffle, matchNum, matchText, isPack, noteReview } from './gate.js';
const $ = s => document.querySelector(s);
export const el = (tag, cls, html, on) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (on) n.addEventListener('click', on); return n; };
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };

export function createPlayer({ stage, lines, dur, audio = 'audio/', store, title, parts }) {
  noteReview();
  const cap = $('#cap'), hint = $('#hint'), body = $('#body'), rings = $('#rings'), tag = $('#tag'), stg = $('#stage'), back = $('#back'), next = $('#next'), snd = $('#snd'), count = $('#count'), main = $('main'), mapb = $('#mapb');
  const save = Object.assign({ done: {}, rec: {}, text: {}, voice: true }, mem.get(store, {})), keep = () => mem.set(store, save);
  const au = new Audio(); au.preload = 'auto'; let tok = 0, cur = null, locked = false, tapFn = null, ringKeys = [], ringFn = null, drag = false, idle = 0, stopVoice = null;
  const url = id => new URL(audio + id + '.mp3', document.baseURI).href;

  /* ---- voice ---- */
  const lock = v => { locked = v; const dim = v && !document.body.classList.contains('home'); body.classList.toggle('off', dim); body.inert = dim; stg.classList.toggle('off', v); };
  function voice(id, t) { // resolves when the line has ended
    return new Promise(done => {
      stopVoice?.(); let ended = false, timer = 0; const need = (dur[id] || lines[id].length / 14) * 1000;
      const end = () => { if (ended) return; ended = true; clearTimeout(timer); au.onended = au.onerror = null; stopVoice = null; done(); };
      stopVoice = () => { ended = true; clearTimeout(timer); au.onended = au.onerror = null; au.pause(); stopVoice = null; };
      const silent = () => { if (!ended) { clearTimeout(timer); timer = setTimeout(end, need + 250); } };
      if (!save.voice || !dur[id]) return silent();
      au.onended = () => { clearTimeout(timer); timer = setTimeout(end, 220); }; au.onerror = silent; au.src = url(id);
      const p = au.play(); if (p?.catch) p.catch(silent); timer = setTimeout(end, need + 6000);
    });
  }
  snd.onclick = () => { save.voice = !save.voice; keep(); snd.textContent = save.voice ? 'Voice on' : 'Voice off'; snd.setAttribute('aria-pressed', save.voice); au.muted = !save.voice; };
  snd.textContent = save.voice ? 'Voice on' : 'Voice off'; snd.setAttribute('aria-pressed', save.voice); au.muted = !save.voice;

  /* ---- one screen ---- */
  function context(t, scr) {
    const live = () => t === tok; const g = p => new Promise((r, j) => p.then(v => { if (live()) r(v); }, e => { if (live()) j(e); }));
    const c = {
      live, stage, scr, save, keep, el,
      wait: ms => g(new Promise(r => setTimeout(r, ms))),
      /* speak a line; the words on screen are the words spoken */
      async say(id, cls = '') { if (!live()) return new Promise(() => {}); lock(true); idle = 0; cap.classList.add('fade'); await c.wait(cap.textContent ? 180 : 20); cap.textContent = lines[id]; cap.className = cls; hint.textContent = ''; if (!cls) c.q = id; await g(voice(id, t)); if (cls === 'err' && c.q) { hint.textContent = lines[id]; cap.textContent = lines[c.q]; cap.className = ''; } lock(false); idle = 0; },
      body(...n) { body.classList.remove('rept'); body.replaceChildren(...n.filter(Boolean).map(x => typeof x === 'string' ? el('div', 'f', x) : x)); document.body.classList.toggle('chart', !!body.querySelector('.plot.big')); stage.fit?.(); },
      add(...n) { body.append(...n); }, f: h => el('div', 'f', h),
      set: o => stage.set(o), st: () => stage.prop?.st,
      show(p) { stage.show(p); },
      layout(l) { document.body.className = l; stage.fit?.(); },
      btn: (label, cls = 'pri go') => { const b = el('button', cls, label); const p = g(new Promise(r => { b.onclick = () => { if (!locked) r(b); }; })); return [b, p]; },
      async press(label) { const [b, p] = c.btn(label); body.append(b); await p; b.remove(); },
      /* one right answer, help after a wrong one */
      choose(opts, right, no, yes, { top, quiet } = {}) {
        return g(new Promise(res => {
          const order = shuffle(opts);
          const box = el('div', 'opts' + (opts.every(o => o.replace(/<[^>]*>/g, '').length < 17) ? ' short' : '')); let busy = false;
          order.forEach(({ v: o, i }) => box.append(el('button', '', o, async e => {
            if (busy || locked) return; busy = true; const b = e.currentTarget;
            const hit = isPack(right) ? await matchText(o, right) : typeof right === 'string' ? o === right : i === right;
            if (quiet) { [...box.children].forEach(x => { x.disabled = true; }); b.classList.add('sel'); return res(hit); }
            if (hit) { b.classList.add('yes'); [...box.children].forEach(x => { if (x !== b) x.disabled = true; }); if (yes) await c.say(yes, 'good'); res(true); }
            else { b.classList.add('nope'); b.disabled = true; await c.say(no, 'err'); busy = false; }
          }))); if (top) body.append(top); body.append(box);
        }));
      },
      /* a number typed by the learner */
      ask({ label = '', unit = '', lo, hi, pack, no, yes, top, quiet, btn = 'Check', pre, keepRow }) {
        return g(new Promise(res => {
          const w = el('div', 'in'), i = el('input'), b = el('button', 'pri', btn), row = el('div', 'row'); i.inputMode = 'decimal'; i.autocomplete = 'off'; i.setAttribute('aria-label', label + ' ' + unit);
          if (label) w.append(el('label', '', label)); w.append(i, el('span', '', unit)); b.classList.add('fix'); row.append(w, b); if (top) body.append(top); body.append(row); let busy = false;
          i.oninput = () => { i.value = i.value.replace(',', '.').replace(/[^0-9.\-−]/g, ''); b.classList.toggle('go', i.value.length > 0); };
          const good = async v => pack ? matchNum(v, pack) : v >= lo - 1e-9 && v <= hi + 1e-9;
          const go = async () => {
            const s = i.value.replace(/[^0-9.]/g, ''), v = parseFloat(s); if (busy || locked || !(v >= 0)) { i.focus(); return; } busy = true; b.classList.remove('go');
            if (quiet) { i.disabled = b.disabled = true; return res({ ok: await good(v), v, s }); }
            const p = pre && await pre(v); if (p) { await c.say(p, 'err'); busy = false; return; }
            if (await good(v)) { i.disabled = b.disabled = true; w.classList.add('ok'); if (!keepRow) b.remove(); if (yes) await c.say(yes, 'good'); res({ ok: true, v, s }); }
            else { w.classList.add('no'); await c.say(typeof no === 'function' ? no(v) : no, 'err'); w.classList.remove('no'); busy = false; i.select?.(); }
          };
          b.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
        }));
      },
      /* tap a part of the 3D picture. right: list of keys that count */
      find(right, no, { hint = 6, test } = {}) {
        idle = 0; ringKeys = []; const keys = right.map(k => 'pt:' + k); let busy = false;
        ringFn = () => { ringKeys = keys; };
        return g(new Promise(res => { c._hint = hint; tapFn = async h => { if (busy || locked) return; if (!h) return; if (test ? test(h) : right.includes(h.pt)) { ringKeys = []; ringFn = null; tapFn = null; res(h); } else { busy = true; await c.say(no, 'err'); ringKeys = keys; busy = false; } }; }));
      },
      onTap(fn, keys = []) { tapFn = fn; ringKeys = keys; }, rings: k => { ringKeys = k; }, drag(v = true) { drag = v; },
      spin: () => Math.abs(stage.t.oy) + Math.abs(stage.t.ox),
      flash() { stg.append(el('div', 'blown')); setTimeout(() => $('.blown')?.remove(), 800); },
      /* the lab record: rows of [what, value] */
      record(k, name, val) { const r = save.rec[k] ||= []; const i = r.findIndex(x => x[0] === name); if (i < 0) r.push([name, val]); else r[i][1] = val; keep(); recTag(k); },
      recTag, clearRec(k) { save.rec[k] = []; keep(); recTag(k); }, rows: k => save.rec[k] || [],
      recTable(rows) { return recTable(rows); },
      table(head, rows) { return el('table', rows.length > 8 ? 'long' : '', `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` + rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')); },
      report({ key, title: tt, rows, ask }) {
        const ta = el('textarea'); ta.value = save.text[key] || ''; ta.placeholder = ask; ta.setAttribute('aria-label', 'Conclusion'); const cp = el('button', '', 'Copy my report'), nt = el('span', 'note', 'Saved on this device.');
        ta.oninput = () => { save.text[key] = ta.value; keep(); if (ta.value.trim().length >= 40) c.done(); };
        const textOf = () => tt + '\n\n' + rows().map(r => r.join(': ')).join('\n').replace(/<[^>]+>/g, '') + '\n\nConclusion\n' + ta.value;
        cp.onclick = async () => { const s = textOf(); try { await navigator.clipboard.writeText(s); nt.textContent = 'Copied. Paste it where you need it.'; } catch { ta.focus(); ta.select(); nt.textContent = 'Copy did not work here. Select the text and copy it.'; } };
        const dl = el('button', '', 'Download my report');
        dl.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([textOf()], { type: 'text/plain' })); a.download = (tt || 'lab-report').replace(/[^\w]+/g, '-') + '.txt'; a.click(); nt.textContent = 'Downloaded.'; };
        const r = el('div', 'row'), w = el('div', 'rep'); r.append(cp, dl, nt); w.append(ta, r); body.append(w); body.classList.add('rept'); if (ta.value.trim().length >= 40) c.done();
      },
      done() { if (!live()) return; const p = save.done[scr.part.id] ||= {}; p[scr.id] = 1; keep(); next.disabled = false; next.classList.add('go'); heads(); },
      go, home, vrTap(h) { if (!locked && tapFn) { idle = 0; tapFn(h); } }
    };
    return c;
  }
  function recTag(k) { const r = k && save.rec[k] || []; tag.replaceChildren(); if (r.length) { const b = el('button', 'recb', `Lab record: ${r.length}`, () => overlay(k)); tag.append(b); } }
  /* a long record becomes two halves: side by side on a wide screen, one under the other on a phone */
  function recTable(rows) { const one = (r, k) => el('table', (rows.length > 8 ? 'long ' : '') + k, '<tr><th>Lab record</th><th>Value</th></tr>' + r.map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')); if (rows.length < 10) return one(rows, ''); const h = Math.ceil(rows.length / 2), d = el('div', 'halves'); d.append(one(rows.slice(0, h), ''), one(rows.slice(h), 'more')); return d; }
  function overlay(k) { if ($('.over')) return; const o = el('div', 'over'), x = el('button', 'pri', 'Close', () => { o.remove(); }); const t = recTable(save.rec[k]); o.append(t, x); document.body.append(o); x.focus?.(); }

  /* ---- moving between screens ---- */
  const flat = []; parts.forEach(p => { p.flat = []; p.steps.forEach((s, si) => s.screens.forEach(x => { const o = { ...x, part: p, si, i: p.flat.length }; p.flat.push(o); flat.push(o); })); });
  const partDone = p => p.flat.every(x => save.done[p.id]?.[x.id]);
  function heads() {
    const p = cur?.part, ol = $('#steps'); $('.ttl b').textContent = p ? p.name : title; $('.ttl span').textContent = p ? p.sub : ''; ol.replaceChildren(); if (!p || p.steps.length < 2) return;
    p.steps.forEach((s, i) => { const a = p.flat.filter(x => x.si === i), d = a.filter(x => save.done[p.id]?.[x.id]).length; const open = stepOpen(p, save, i); const li = el('li', (i === cur.si ? 'on' : '') + (open ? '' : ' lock')); const b = el('button', '', `<i><b style="width:${Math.round(100 * d / a.length)}%"></b></i>${s.name}`, () => { if (!open) { hint.textContent = 'Finish the step before this one first.'; return; } go(a.find(x => !save.done[p.id]?.[x.id]) || a[0]); }); if (i === cur.si) b.setAttribute('aria-current', 'step'); if (!open) b.setAttribute('aria-disabled', 'true'); li.append(b); ol.append(li); });
  }
  let turning = null;
  function clear() { tok++; stopVoice?.(); au.pause(); tapFn = null; ringKeys = []; ringFn = null; drag = false; lock(false); $('.over')?.remove(); $('.blown')?.remove(); $('.prac')?.remove(); }
  function go(s) {
    const pi = parts.findIndex(p => p.id === s.part.id);
    if (!partOpen(parts, save, partDone, pi) || !screenOpen(s.part, save, s)) { home(); hint.textContent = 'This part is locked. Finish the one before it first.'; return; }
    clear(); const t = tok; main.classList.add('fade'); next.disabled = true; next.classList.remove('go'); clearTimeout(turning);
    turning = setTimeout(() => {
      if (t !== tok) return; cur = s; document.body.className = s.layout || 'lab'; cap.textContent = hint.textContent = ''; cap.className = ''; body.replaceChildren(); tag.replaceChildren(); stage.set({ oy: 0, ox: 0, walk: null }); stage.vrTap = null;
      heads(); count.textContent = s.count === false ? '' : `${s.i + 1} of ${s.part.flat.length}`; back.style.visibility = 'visible'; next.textContent = s.i === s.part.flat.length - 1 ? 'Finish' : 'Next'; next.disabled = !save.done[s.part.id]?.[s.id];
      main.classList.remove('fade'); stage.fit?.(); const c = context(t, s); Promise.resolve(s.run(c)).catch(e => { console.error(s.id, e); if (t === tok) c.done(); });
    }, 300);
  }
  function home() { clear(); cur = null; const t = tok; main.classList.add('fade'); clearTimeout(turning); turning = setTimeout(() => { if (t !== tok) return; document.body.className = 'sheet home'; cap.textContent = hint.textContent = ''; cap.className = ''; body.replaceChildren(); tag.replaceChildren(); heads(); count.textContent = ''; back.style.visibility = 'hidden'; next.disabled = true; next.classList.remove('go'); main.classList.remove('fade'); homeRun(context(t, { id: 'home', part: { id: 'home' } })); }, 300); }
  let homeRun = () => {};
  back.onclick = () => { if (!cur) return; const f = cur.part.flat; cur.i ? go(f[cur.i - 1]) : home(); };
  next.onclick = () => { if (next.disabled || !cur) return; const f = cur.part.flat; cur.i < f.length - 1 ? go(f[cur.i + 1]) : home(); };
  if (mapb) mapb.onclick = () => home();

  /* ---- the 3D picture ---- */
  const can = stage.canvas; let dn = null;
  const xy = e => { const r = can.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  can.addEventListener('pointerdown', e => { const [x, y] = xy(e); dn = { x, y, x0: x, y0: y, m: false }; can.setPointerCapture?.(e.pointerId); });
  can.addEventListener('pointermove', e => { if (!dn) return; const [x, y] = xy(e); if (Math.hypot(x - dn.x0, y - dn.y0) > 7) dn.m = true; if (dn.m && drag) { const k = stage.t.walk ? 0.004 : -0.008; stage.set({ oy: stage.t.oy + (x - dn.x) * k, ox: Math.max(-0.7, Math.min(0.7, stage.t.ox - (y - dn.y) * k * (stage.t.walk ? -1 : 1))) }); } dn.x = x; dn.y = y; });
  can.addEventListener('pointerup', e => { if (!dn) return; const [x, y] = xy(e), m = dn.m; dn = null; if (m || locked || !tapFn) return; idle = 0; tapFn(stage.pick(x, y)); });
  can.addEventListener('pointercancel', () => { dn = null; });
  function frame(dt) {
    stage.update(dt); stage.render(); if (!locked) idle += dt; if (ringFn && !locked && idle > 6) { ringFn(); ringFn = null; }
    const want = locked ? [] : ringKeys; while (rings.children.length < want.length) { const b = el('button', 'ring'); b.onclick = () => { if (!locked && tapFn) { idle = 0; tapFn(b.hit); } }; rings.append(b); } while (rings.children.length > want.length) rings.lastChild.remove();
    want.forEach((k, i) => { const p = stage.screen(stage.partPos(k)), b = rings.children[i], ok = p.front && p.x > 4 && p.y > 4 && p.x < stage.W - 4 && p.y < stage.H - 4; b.style.display = ok ? '' : 'none'; b.style.left = p.x + 'px'; b.style.top = p.y + 'px'; b.hit = k.startsWith('pt:') ? { pt: k.slice(3) } : { part: k }; b.setAttribute('aria-label', 'Point ' + (i + 1)); });
  }
  let last = 0; const loop = now => { const dt = Math.min(0.1, (now - last) / 1000 || 0.016); last = now; if (!stage.r.xr?.isPresenting && !document.body.classList.contains('sheet') && !document.hidden) frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  return { start(run) { homeRun = run; }, go, home, frame, parts, flat, save, keep, partDone, lines, REVIEW, partOpen: i => partOpen(parts, save, partDone, i), get cur() { return cur; }, get locked() { return locked; }, get rings() { return ringKeys; }, get tap() { return tapFn; }, cover(run) { clear(); document.body.className = 'cover'; run(context(tok, { id: 'cover', part: { id: 'cover' } })); } };
}
