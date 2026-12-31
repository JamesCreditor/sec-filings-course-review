// Course map: introduction, objectives, locked topics, assessments and resources.
import { REVIEW } from './gate.js';
import { el } from './player.js';

export function courseMap(c, P, spec) {
  const wrap = el('div', 'cmap');
  const intro = el('section', 'cintro');
  intro.innerHTML = `<p class="kicker">${spec.kicker}</p><h2>${spec.title}</h2><p>${spec.intro}</p>`;
  wrap.append(intro);

  const obj = el('section', 'cobj');
  obj.innerHTML = `<h3>Learning objectives</h3><ul>${spec.objectives.map(o => `<li>${o}</li>`).join('')}</ul>`;
  wrap.append(obj);

  const list = el('div', 'map');
  spec.cards.forEach((card, i) => {
    const open = spec.open(i);
    const done = P.partDone(card.part);
    const cls = done ? 'fin' : open ? (i === spec.cue ? 'cue go' : '') : 'lock';
    const status = done ? 'Done ✓' : open ? (i === spec.cue ? 'Start here' : 'Open') : 'Locked';
    const badge = card.part?.steps?.some(s => s.name === '3D') ? '<i class="badge3d">3D</i>' : '';
    const b = el('button', cls, `<b>${card.name}</b><span>${card.blurb}</span>${badge}<em>${status}</em>`);
    b.disabled = !open;
    b.setAttribute('aria-disabled', open ? 'false' : 'true');
    if (!open) b.title = card.lockMsg;
    b.onclick = () => {
      if (!open) {
        spec.onLock(card.lockMsg);
        return;
      }
      const next = card.part.flat.find(x => !P.save.done[card.part.id]?.[x.id]) || card.part.flat[0];
      P.go(next);
    };
    list.append(b);
  });
  wrap.append(list);

  const extra = el('section', 'cres');
  extra.innerHTML = `<h3>Assessments and resources</h3>`;
  const ul = el('ul', 'reslist');
  spec.resources.forEach(r => {
    const li = el('li');
    if (r.href) {
      const a = el('a', '', r.label);
      a.href = r.href;
      li.append(a);
    } else li.textContent = r.label;
    if (r.note) li.append(el('small', '', ' ' + r.note));
    ul.append(li);
  });
  extra.append(ul);
  if (REVIEW) extra.append(el('p', 'note', 'Review mode is on. Every part is open. Remove ?review=1 for the learner path.'));
  wrap.append(extra);
  c.body(wrap);
}
