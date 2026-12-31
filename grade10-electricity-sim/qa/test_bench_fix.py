#!/usr/bin/env python3
"""Exp 1 practice through recording, plus Exp 2 recording, at desktop and phone."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(os.environ.get("QA_OUT", "/opt/cursor/artifacts"))
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("LAB_URL", "http://127.0.0.1:8765/")

OVERLAP_JS = """() => {
 const els=[...document.querySelectorAll('[data-ov]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0 && getComputedStyle(e).visibility!=='hidden' && getComputedStyle(e).display!=='none'});
 const W=innerWidth,H=innerHeight,out=[];
 const R=els.map(e=>e.getBoundingClientRect());
 for(let i=0;i<els.length;i++){const a=R[i];
  if(a.left<-1||a.top<-1||a.right>W+1||a.bottom>H+1) out.push('offscreen: '+els[i].dataset.ov);
  for(let j=i+1;j<els.length;j++){ if(els[i].contains(els[j])||els[j].contains(els[i])) continue; const b=R[j];
   const w=Math.min(a.right,b.right)-Math.max(a.left,b.left), h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(w>2&&h>2) out.push(els[i].dataset.ov+' x '+els[j].dataset.ov);}}
 return out;
}"""

AUDIO_JS = """() => {
  if (window.__audioHooked) return;
  window.__audioHooked = true;
  window.__audioLog = [];
  window.__audioPeak = 0;
  const playing = () => [...document.querySelectorAll('audio')].filter(a => !a.paused && !a.ended).length;
  const note = () => { const n = playing(); window.__audioPeak = Math.max(window.__audioPeak, n); window.__audioLog.push(n); };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { const r = play.apply(this, arguments); note(); return r; };
}"""


def wait_next(page):
    page.wait_for_function("() => { const n=document.getElementById('next'); return n && !n.disabled && !n.hidden; }", timeout=20000)


def click_next(page):
    wait_next(page)
    page.click("#next")
    page.wait_for_timeout(200)


def save_reading(page, value):
    page.wait_for_selector("#recInput", timeout=8000)
    page.fill("#recInput", str(value))
    page.locator("#recInput").press("Enter")
    page.wait_for_timeout(150)


def bench_state(page):
    return page.evaluate("""() => {
      const svg = document.querySelector('.bench svg');
      if (!svg) return null;
      const texts = [...svg.querySelectorAll('text')].map(t => t.textContent);
      return {
        dots: svg.querySelectorAll('.cur-dots').length,
        halo: !!svg.querySelector('[fill="url(#halo)"]'),
        readouts: texts.filter(t => /^[0-9.]+ [AV]$/.test(t)),
        battery: texts.filter(t => t.indexOf('Battery') === 0),
        switchHighlight: !!svg.querySelector('[data-ov="switch-active"]')
      };
    }""")


def run(browser, w, h, tag):
    page = browser.new_page(viewport={"width": w, "height": h})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.add_init_script(AUDIO_JS)
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="networkidle")
    page.evaluate(AUDIO_JS)
    page.click("#btnSound")
    page.fill("#nameIn", "Asha Rao")
    page.click("#startBtn")
    overlaps = {}

    def snap(name):
        page.wait_for_timeout(200)
        page.screenshot(path=str(OUT / f"{tag}_{name}.png"), full_page=False)
        overlaps[name] = page.evaluate(OVERLAP_JS)

    wait_next(page)
    click_next(page)
    snap("warmup")
    page.click("[data-w='0']")
    click_next(page)
    snap("practice")
    practice = bench_state(page)
    page.evaluate("() => LabApp.place('battery')")
    click_next(page)
    for part in ["battery", "switch", "bulb", "ammeter", "voltmeter"]:
        page.evaluate(f"() => LabApp.place('{part}')")
        page.wait_for_timeout(80)
    snap("exp1_unpowered")
    unpowered = bench_state(page)
    btn = page.locator("[data-part=switchon]")
    if btn.count():
        btn.click()
    else:
        page.evaluate("""() => {
          const sw = document.querySelector('[data-ov=switch]');
          if (sw) sw.dispatchEvent(new MouseEvent('click', {bubbles:true}));
        }""")
    page.wait_for_timeout(200)
    snap("exp1_on")
    powered = bench_state(page)
    click_next(page)
    snap("exp1_record_v")
    save_reading(page, "3.0")
    click_next(page)
    save_reading(page, "3.0")
    snap("exp1_wrong")
    save_reading(page, "0.30")
    click_next(page)
    click_next(page)
    page.click("[data-p='Double']")
    click_next(page)
    snap("exp2_record")
    exp2 = bench_state(page)
    save_reading(page, "1.5")
    click_next(page)
    save_reading(page, "0.30")
    snap("exp2_recorded")
    audio_peak = page.evaluate("() => window.__audioPeak || 0")
    page.close()
    bad = {k: v for k, v in overlaps.items() if v}
    return {
        "errors": errors,
        "overlaps": bad,
        "audio_peak": audio_peak,
        "practice": practice,
        "unpowered": unpowered,
        "powered": powered,
        "exp2": exp2,
    }


def main():
    report = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for w, h, tag in [(1366, 768, "live1366"), (390, 844, "live390")]:
            print("running", tag, BASE)
            report[tag] = run(browser, w, h, tag)
            print(tag, "errors", report[tag]["errors"], "overlaps", report[tag]["overlaps"], "audio", report[tag]["audio_peak"])
            print(" practice", report[tag]["practice"])
            print(" unpowered", report[tag]["unpowered"])
            print(" powered", report[tag]["powered"])
            print(" exp2", report[tag]["exp2"])
        browser.close()
    Path(OUT / "bench_fix_report.json").write_text(json.dumps(report, indent=2))
    failed = any(v["errors"] or v["overlaps"] or v["audio_peak"] > 1 for v in report.values())
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
