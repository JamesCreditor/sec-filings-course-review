#!/usr/bin/env python3
"""Assert recording ticks and Next stay locked until every cell in the step is correct."""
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
  window.__audioPeak = 0;
  const playing = () => [...document.querySelectorAll('audio')].filter(a => !a.paused && !a.ended).length;
  const note = () => { window.__audioPeak = Math.max(window.__audioPeak, playing()); };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { const r = play.apply(this, arguments); note(); return r; };
}"""


def wait_next(page):
    page.wait_for_function("() => { const n=document.getElementById('next'); return n && !n.disabled && !n.hidden; }", timeout=20000)


def click_next(page):
    wait_next(page)
    page.click("#next")
    page.wait_for_timeout(180)


def save_reading(page, value):
    page.wait_for_selector("#recInput", timeout=8000)
    page.fill("#recInput", str(value))
    page.locator("#recInput").press("Enter")
    page.wait_for_timeout(160)


def ui(page):
    return page.evaluate("""() => {
      const task = document.getElementById('task');
      const next = document.getElementById('next');
      const cells = [...document.querySelectorAll('.ot .fld')].map(el => ({
        text: (el.textContent || '').replace(/\\s+/g, ' ').trim(),
        ok: el.classList.contains('ok'),
        act: el.classList.contains('act'),
        input: !!el.querySelector('input')
      }));
      const svg = document.querySelector('.bench svg');
      return {
        instruction: task ? task.innerText.replace(/\\s+/g, ' ').trim() : '',
        tick: !!(task && task.querySelector('.ok')),
        nextDisabled: !next || next.disabled,
        caption: (document.getElementById('capText') || {}).textContent || '',
        cells,
        ammeterGlow: !!(svg && svg.querySelector('[data-ov="ammeter"].glow, [data-ov="ammeter"] .glow')),
        voltGlow: !!(svg && svg.querySelector('[data-ov="voltmeter"].glow, [data-ov="voltmeter"] .glow')),
        screen: window.LabApp.state().screen,
        field: window.LabApp.state().rec && window.LabApp.state().rec.field,
        done: window.LabApp.state().done
      };
    }""")


def assert_locked(page, label, expect_text=None):
    st = ui(page)
    if not st["nextDisabled"]:
        raise AssertionError(label + ": Next enabled too early: " + json.dumps(st))
    if st["tick"]:
        raise AssertionError(label + ": tick shown before the cell is filled: " + json.dumps(st))
    if expect_text and expect_text not in st["instruction"]:
        raise AssertionError(label + ": instruction mismatch: " + json.dumps(st))
    empty_active = [c for c in st["cells"] if c["act"] and c["input"] and not c["ok"]]
    if st["tick"] and empty_active:
        raise AssertionError(label + ": tick on an empty cell")
    return st


def wait_next_cue(page):
    page.wait_for_function(
        "() => (document.getElementById('capText') || {}).textContent === 'Now click on the Next button.'",
        timeout=20000,
    )


def assert_ready(page, label):
    st = ui(page)
    if st["nextDisabled"]:
        raise AssertionError(label + ": Next still grey after the step is complete: " + json.dumps(st))
    if not st["tick"]:
        raise AssertionError(label + ": missing tick after the cell is correct: " + json.dumps(st))
    filled_ok = [c for c in st["cells"] if c["ok"] and not c["input"]]
    if not filled_ok:
        raise AssertionError(label + ": recorded cell did not turn green: " + json.dumps(st))
    wait_next_cue(page)
    st = ui(page)
    if "Now click on the Next button." not in st["caption"]:
        raise AssertionError(label + ": narrator did not cue Next: " + json.dumps(st))
    return st


def reach_exp2(page):
    page.click("#btnSound")
    page.fill("#nameIn", "Asha Rao")
    page.click("#startBtn")
    wait_next(page)
    click_next(page)
    page.click("[data-w='0']")
    click_next(page)
    page.evaluate("() => LabApp.place('battery')")
    click_next(page)
    for part in ["battery", "switch", "bulb", "ammeter", "voltmeter"]:
        page.evaluate(f"() => LabApp.place('{part}')")
        page.wait_for_timeout(60)
    btn = page.locator("[data-part=switchon]")
    if btn.count():
        btn.click()
    else:
        page.evaluate("""() => {
          const sw = document.querySelector('[data-ov=switch]');
          if (sw) sw.dispatchEvent(new MouseEvent('click', {bubbles:true}));
        }""")
    page.wait_for_timeout(160)
    click_next(page)
    save_reading(page, "3.0")
    assert_locked(page, "exp1 after V", "ammeter")
    save_reading(page, "0.30")
    click_next(page)
    click_next(page)
    page.click("[data-p='Double']")
    click_next(page)


def finish_exp2_then_later(page, snap):
    rows = [(1.5, 0.30), (3.0, 0.60), (4.5, 0.90), (6.0, 1.20)]
    for idx, (v, i) in enumerate(rows, start=1):
        if idx > 1:
            page.evaluate(f"() => LabApp.setDial({v})")
            page.wait_for_timeout(140)
            click_next(page)
        assert_locked(page, f"exp2 row {idx} V empty", "voltmeter")
        save_reading(page, str(v))
        st = assert_locked(page, f"exp2 row {idx} after V", "ammeter")
        if "Record the ammeter reading in row " + str(idx) not in st["instruction"]:
            raise AssertionError("expected ammeter instruction after V")
        snap(f"exp2_r{idx}_after_v")
        save_reading(page, f"{i:.2f}")
        assert_ready(page, f"exp2 row {idx} after I")
        snap(f"exp2_r{idx}_after_i")
        click_next(page)
    for idx in range(1, 5):
        assert_locked(page, f"exp2 V÷I row {idx} empty", "V ÷ I")
        snap(f"exp2_vi_{idx}_empty")
        save_reading(page, "5")
        assert_ready(page, f"exp2 V÷I row {idx} filled")
        snap(f"exp2_vi_{idx}_filled")
        click_next(page)
    click_next(page)  # graph
    page.click("[data-r='constant']")
    page.click("[data-r2='proportional']")
    click_next(page)
    page.locator("#errs button").nth(0).click()
    page.locator("#errs button").nth(1).click()
    click_next(page)

    page.click("[data-p='less']")
    click_next(page)
    page.click(".wc.now")
    click_next(page)
    assert_locked(page, "exp3 current empty", "ammeter")
    snap("exp3_record_empty")
    save_reading(page, "0.50")
    assert_ready(page, "exp3 current filled")
    snap("exp3_record_filled")
    click_next(page)
    for n, val in enumerate(["0.25", "1.00", "1.50"], start=2):
        page.click(".wc.now")
        click_next(page)
        save_reading(page, val)
        click_next(page)
    page.click("[data-e='More resistance']")
    click_next(page)

    page.click("[data-p='parallel']")
    click_next(page)
    page.click("[data-pickbtn='parallel']")
    click_next(page)
    page.click("[data-un='series']")
    click_next(page)
    page.click("[data-un='parallel']")
    click_next(page)
    assert_locked(page, "exp4 series empty", "ammeter")
    snap("exp4_record_empty")
    save_reading(page, "0.15")
    assert_locked(page, "exp4 after series", "ammeter")
    snap("exp4_after_series")
    save_reading(page, "0.60")
    assert_ready(page, "exp4 both filled")
    snap("exp4_record_filled")
    click_next(page)
    page.click("[data-e='own path']")
    click_next(page)

    page.click("[data-p='melt']")
    click_next(page)
    page.click("[data-plug='iron']")
    click_next(page)
    assert_locked(page, "exp5 current empty")
    snap("exp5_record_empty")
    save_reading(page, "4.5")
    assert_ready(page, "exp5 current filled")
    snap("exp5_record_filled")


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
    overlaps = {}

    def snap(name):
        page.wait_for_timeout(180)
        page.screenshot(path=str(OUT / f"{tag}_{name}.png"), full_page=False)
        overlaps[name] = page.evaluate(OVERLAP_JS)

    reach_exp2(page)
    snap("exp2_r1_v")
    finish_exp2_then_later(page, snap)
    audio_peak = page.evaluate("() => window.__audioPeak || 0")
    page.close()
    bad = {k: v for k, v in overlaps.items() if v}
    return {"errors": errors, "overlaps": bad, "audio_peak": audio_peak}


def main():
    report = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for w, h, tag in [(1366, 768, "rec1366"), (390, 844, "rec390")]:
            print("running", tag, BASE, flush=True)
            report[tag] = run(browser, w, h, tag)
            print(tag, "errors", report[tag]["errors"], "overlaps", report[tag]["overlaps"], "audio", report[tag]["audio_peak"], flush=True)
        browser.close()
    Path(OUT / "record_flow_report.json").write_text(json.dumps(report, indent=2))
    failed = any(v["errors"] or v["overlaps"] or v["audio_peak"] > 1 for v in report.values())
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
