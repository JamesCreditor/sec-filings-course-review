const { chromium } = require('/tmp/pw/node_modules/playwright');

const VIEWS = [
  { name: 'desk', w: 1366, h: 768 },
  { name: 'phoneP', w: 390, h: 844 },
  { name: 'phoneL', w: 844, h: 390 },
  { name: 'tabP', w: 768, h: 1024 },
  { name: 'tabL', w: 1024, h: 768 }
];

function overlaps(a, b, pad = 2) {
  return a.left < b.right - pad && a.right > b.left + pad && a.top < b.bottom - pad && a.bottom > b.top + pad;
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--ignore-gpu-blocklist'] });
  const report = [];
  for (const view of VIEWS) {
    const page = await browser.newPage({ viewport: { width: view.w, height: view.h } });
    const errors = [];
    page.on('pageerror', e => errors.push('page ' + e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    await page.goto('http://127.0.0.1:8765/picture-instructions-el2-v2/index.html?qa=1&fast=12', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => window.__course, { timeout: 30000 });
    await page.evaluate(() => {
      const r = document.getElementById('rotate');
      if (r && !r.classList.contains('hide')) document.getElementById('rotateOk').click();
      document.getElementById('gateBtn').click();
    });
    await page.waitForTimeout(500);
    for (let i = 0; i < 12; i++) {
      await page.evaluate(n => { window.__course.go(n); }, i);
      await page.waitForTimeout(1600);
      const sample = await page.evaluate(() => {
        const stage = document.getElementById('stage').getBoundingClientRect();
        const scale = stage.width / 1280;
        const box = el => {
          const r = el.getBoundingClientRect();
          return { left: (r.left - stage.left) / scale, top: (r.top - stage.top) / scale, right: (r.right - stage.left) / scale, bottom: (r.bottom - stage.top) / scale, name: (el.className || el.id || el.tagName).toString().slice(0, 40) };
        };
        const vis = el => {
          const s = getComputedStyle(el);
          return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > .2 && el.getClientRects().length;
        };
        const nodes = [...document.querySelectorAll('#screens .h1, #screens .kicker, #screens .goalChip, #screens .picStrip, #screens .panel, #screens .panelL, #screens .choice, #screens .btn, #screens .instr, #screens .proj, #screens .stepRow, #screens .orderTray, #screens .orderBoxes, #top .pill, #foot .round, #continueBtn')].filter(vis);
        const boxes = nodes.map(box);
        const overlaps = (a, b, pad = 2) => a.left < b.right - pad && a.right > b.left + pad && a.top < b.bottom - pad && a.bottom > b.top + pad;
        const cut = boxes.filter(b => b.left < -2 || b.top < -2 || b.right > 1282 || b.bottom > 722);
        const hits = [];
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i], b = boxes[j];
          if (nodes[i].contains(nodes[j]) || nodes[j].contains(nodes[i])) continue;
          if (overlaps(a, b, 3)) hits.push(a.name + ' × ' + b.name);
        }
        const neo = window.__course.neoRects();
        const uiHits = boxes.filter(b => !String(b.name).includes('round') && overlaps(b, neo.head, 2)).map(b => b.name);
        return { cut, hits, uiHits, neoY: window.__course.W.neo.position.y, title: document.querySelector('.h1')?.innerText || '' };
      });
      if (sample.cut.length || sample.hits.length || sample.uiHits.length || sample.neoY < -0.05) {
        report.push({ view: view.name, screen: i, ...sample, errors: errors.slice() });
      }
    }
    if (errors.length) report.push({ view: view.name, errors });
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
  console.log('issues', report.length);
})().catch(e => { console.error(e); process.exit(1); });
