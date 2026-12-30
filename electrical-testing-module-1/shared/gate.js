// Linear unlock, reviewer bypass, and answer checks that are not stored as plain keys.
export const REVIEW = new URLSearchParams(location.search).get('review') === '1';
export const noteReview = () => {
  if (!REVIEW) return;
  document.documentElement.dataset.review = '1';
};

export function partOpen(parts, save, partDone, i) {
  if (REVIEW || i <= 0) return true;
  return partDone(parts[i - 1]);
}

export function screenOpen(part, save, scr) {
  if (REVIEW) return true;
  if (!scr || scr.i === 0) return true;
  const prev = part.flat[scr.i - 1];
  return !!save.done[part.id]?.[prev.id];
}

export function stepOpen(part, save, si) {
  if (REVIEW || si === 0) return true;
  const prev = part.flat.filter(x => x.si === si - 1);
  return prev.every(x => save.done[part.id]?.[x.id]);
}

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return hex(d);
}

/* Compare a typed number with a salted hash of the accepted values. */
export async function matchNum(v, pack) {
  if (!pack) return false;
  const { salt, hashes, places = 3 } = pack;
  const n = Number(v);
  if (!Number.isFinite(n)) return false;
  const cand = new Set();
  const p = 10 ** places;
  for (let k = -2; k <= 2; k++) cand.add((Math.round(n * p) / p + k / p).toFixed(places));
  cand.add(String(n));
  cand.add(n.toFixed(places));
  cand.add(n.toFixed(Math.max(0, places - 1)));
  cand.add(n.toFixed(places + 1));
  for (const c of cand) {
    if (hashes.includes(await sha(salt + '|' + c))) return true;
  }
  return false;
}

export async function matchText(s, pack) {
  if (!pack) return false;
  const t = String(s).replace(/<[^>]*>/g, '').trim().toLowerCase().replace(/\s+/g, ' ');
  return pack.hashes.includes(await sha(pack.salt + '|' + t));
}

export const isPack = x => !!(x && Array.isArray(x.hashes) && x.salt);

export function shuffle(a) {
  const x = a.map((v, i) => ({ v, i }));
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}
