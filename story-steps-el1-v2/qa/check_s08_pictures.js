const { chromium } = require('/tmp/node_modules/playwright');

function intersects(a, b, pad = 1) {
  return a.left < b.right - pad && a.right > b.left + pad && a.top < b.bottom - pad && a.bottom > b.top + pad;
}

async function openMode(browser, mode) {
  const fast = 'qa=1&fast=2';
  let page, frame;
  if (mode === 'mobile' || mode === 'tablet') {
    const vp = mode === 'mobile' ? { width: 390, height: 844 } : { width: 820, height: 1180 };
    page = await browser.newPage({ viewport: vp });
    const url = mode === 'mobile'
      ? 'http://127.0.0.1:8765/story-steps-el1-v2/mobile.html'
      : 'http://127.0.0.1:8765/story-steps-el1-v2/tablet.html';
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.click('#port');
    await page.waitForTimeout(400);
    frame = page.frames().find(f => f.url().includes('index.html'));
    await frame.goto('http://127.0.0.1:8765/story-steps-el1-v2/index.html?' + fast, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } else {
    page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    frame = page;
    await page.goto('http://127.0.0.1:8765/story-steps-el1-v2/index.html?' + fast, { waitUntil: 'domcontentloaded', timeout: 60000 });
  }
  await frame.waitForFunction(() => window.__course, { timeout: 60000 });
  await frame.evaluate(() => document.getElementById('gateBtn')?.click());
  await frame.waitForFunction(() => document.getElementById('gate')?.classList.contains('gone'), { timeout: 20000 });
  const rotate = await frame.evaluate(() => {
    const r = document.getElementById('rotate');
    return !!(r && !r.classList.contains('hide'));
  });
  if (rotate) await frame.locator('#rotateOk').click();
  await frame.waitForTimeout(250);
  return { page, frame };
}

async function sample(frame) {
  return frame.evaluate(() => {
    const stage = document.getElementById('stage').getBoundingClientRect();
    const scale = stage.width / 1280;
    const box = el => {
      const r = el.getBoundingClientRect();
      return {
        left: (r.left - stage.left) / scale,
        top: (r.top - stage.top) / scale,
        right: (r.right - stage.left) / scale,
        bottom: (r.bottom - stage.top) / scale
      };
    };
    const proj = obj => {
      const W = window.__course.W;
      const THREE = W.THREE;
      obj.updateWorldMatrix(true, true);
      const bounds = new THREE.Box3().setFromObject(obj);
      let left = 1e9, top = 1e9, right = -1e9, bottom = -1e9;
      for (const x of [bounds.min.x, bounds.max.x]) {
        for (const y of [bounds.min.y, bounds.max.y]) {
          for (const z of [bounds.min.z, bounds.max.z]) {
            const p = W.worldToStage(new THREE.Vector3(x, y, z));
            left = Math.min(left, p.x);
            top = Math.min(top, p.y);
            right = Math.max(right, p.x);
            bottom = Math.max(bottom, p.y);
          }
        }
      }
      return { left, top, right, bottom, visible: obj.visible };
    };
    const c1 = document.getElementById('c1');
    const v1 = document.getElementById('v1');
    const img = document.querySelector('.panelL.lav img');
    const apple = window.__course.W.apple;
    const basket = window.__course.W.basket;
    return {
      c1: c1 ? box(c1) : null,
      v1: v1 ? box(v1) : null,
      img: img ? box(img) : null,
      apple: apple && apple.visible ? proj(apple) : null,
      basket: basket && basket.visible ? proj(basket) : null
    };
  });
}

(async () => {
  const mode = process.argv[2] || 'desk';
  const browser = await chromium.launch({
    executablePath: '/usr/local/bin/google-chrome',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
  });
  const { page, frame } = await openMode(browser, mode);
  const ids = await frame.evaluate(() => window.__course.SCREENS.map(s => s.id));
  await frame.evaluate(n => { void window.__course.go(n); }, ids.indexOf('s08'));
  await frame.waitForFunction(() => {
    const c1 = document.getElementById('c1');
    return c1 && window.__course.W.apple && window.__course.W.apple.visible;
  }, { timeout: 25000 });

  const hits = [];
  let sawApple = false;
  let sawBasket = false;
  let sawEnd = false;
  let minAppleGap = 1e9;
  let minBasketGap = 1e9;
  const t0 = Date.now();
  while (Date.now() - t0 < 14000) {
    const s = await sample(frame);
    if (s.v1 && s.img && intersects(s.v1, s.img)) hits.push('vague text box intersects thinking picture');
    if (s.c1 && s.apple) {
      sawApple = true;
      minAppleGap = Math.min(minAppleGap, s.apple.top - s.c1.bottom);
      if (intersects(s.c1, s.apple) || s.apple.top < s.c1.bottom) hits.push('clear text box intersects apple');
    }
    if (s.c1 && s.basket) {
      sawBasket = true;
      minBasketGap = Math.min(minBasketGap, s.basket.top - s.c1.bottom);
      if (intersects(s.c1, s.basket) || s.basket.top < s.c1.bottom) hits.push('clear text box intersects basket');
    }
    const settled = await frame.evaluate(() => {
      const apple = window.__course.W.apple;
      const basket = window.__course.W.basket;
      return !!(apple && basket && apple.visible && basket.visible && Math.abs(apple.position.x - basket.position.x) < 0.05 && apple.position.y > basket.position.y);
    });
    if (settled) sawEnd = true;
    if (sawEnd && Date.now() - t0 > 9000) break;
    await frame.waitForTimeout(80);
  }

  await frame.evaluate(() => {
    document.querySelectorAll('#c1 span').forEach((s, n) => s.classList.add('h' + 'AOP'[n]));
  });
  await frame.waitForTimeout(150);
  const hi = await sample(frame);
  if (hi.c1 && hi.apple && (intersects(hi.c1, hi.apple) || hi.apple.top < hi.c1.bottom)) hits.push('highlighted text box intersects apple');
  if (hi.c1 && hi.basket && (intersects(hi.c1, hi.basket) || hi.basket.top < hi.c1.bottom)) hits.push('highlighted text box intersects basket');

  const unique = [...new Set(hits)];
  console.log(JSON.stringify({
    mode,
    sawApple,
    sawBasket,
    sawEnd,
    minAppleGap: +minAppleGap.toFixed(1),
    minBasketGap: +minBasketGap.toFixed(1),
    hits: unique
  }));
  await browser.close();
  if (!sawApple || !sawBasket || !sawEnd || unique.length) process.exit(1);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
