#!/usr/bin/env python3
"""Walk the learner path, check Next gating, audio, overlaps, PDF and certificate."""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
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
   if(w>2&&h>2) out.push(els[i].dataset.ov+' x '+els[j].dataset.ov+' ('+Math.round(w)+'x'+Math.round(h)+')');}}
 return {n:els.length,out};
}"""


def wait_next(page, timeout=20000):
    page.wait_for_function("() => { const n=document.getElementById('next'); return n && !n.disabled && !n.hidden; }", timeout=timeout)


def click_next(page):
    wait_next(page)
    page.click("#next")
    page.wait_for_timeout(200)


def save_reading(page, value):
    page.wait_for_selector("#recInput", timeout=8000)
    page.fill("#recInput", str(value))
    page.locator("#recInput").press("Enter")
    page.wait_for_timeout(150)


def run_viewport(browser, w, h, tag, full=True):
    page = browser.new_page(viewport={"width": w, "height": h})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(BASE, wait_until="networkidle")
    page.evaluate("() => { localStorage.clear(); }")
    page.reload(wait_until="networkidle")
    page.click("#btnSound")  # mute for speed; muted mode keeps caption timing
    shots = []

    def snap(name):
        path = OUT / f"{tag}_{name}.png"
        page.screenshot(path=str(path), full_page=False)
        shots.append(str(path))
        ov = page.evaluate(OVERLAP_JS)
        return ov

    overlaps = {}
    overlaps["title"] = snap("title")
    page.fill("#nameIn", "Asha Rao")
    page.fill("#clsIn", "10-B")
    assert page.locator("#next").is_disabled() or page.locator("#next").is_hidden()
    page.click("#startBtn")
    page.wait_for_timeout(300)
    overlaps["story"] = snap("story")
    assert page.locator("#next").is_disabled()
    wait_next(page, 25000)
    click_next(page)

    overlaps["warmup"] = snap("warmup")
    page.click("[data-w='0']")
    click_next(page)

    overlaps["howto"] = snap("howto")
    page.click("#dragBat")
    page.evaluate("() => window.LabApp.place('battery')")
    click_next(page)

    # Exp 1
    overlaps["exp1"] = snap("exp1")
    for part in ["battery", "switch", "bulb", "ammeter", "voltmeter"]:
        page.evaluate(f"() => window.LabApp.place('{part}')")
        page.wait_for_timeout(80)
    page.evaluate("""() => {
      const svg=document.querySelector('#stage svg');
      const sw=svg && (svg.querySelector('[data-part=switch]') || svg.querySelector('[data-ov=switch]'));
      if (sw) sw.dispatchEvent(new MouseEvent('click', {bubbles:true}));
      else {
        const btn=document.querySelector('[data-part=switchon]');
        if (btn) btn.click();
      }
    }""")
    page.wait_for_timeout(200)
    click_next(page)

    overlaps["exp1rec"] = snap("exp1rec")
    save_reading(page, "3.0")
    assert page.locator("#next").is_disabled()
    # wrong reading then retry
    page.wait_for_selector("#recInput")
    save_reading(page, "3.0")  # wrong for ammeter
    page.wait_for_timeout(200)
    overlaps["wrong"] = snap("wrong_reading")
    save_reading(page, "0.30")
    click_next(page)
    overlaps["worked"] = snap("worked")
    click_next(page)

    if not full:
        page.close()
        return {"errors": errors, "overlaps": overlaps, "shots": shots}

    # Exp 2 predict
    page.click("[data-p='Double']")
    click_next(page)
    # row 1 V I
    save_reading(page, "1.5")
    assert page.locator("#next").is_disabled()
    save_reading(page, "0.30"); click_next(page)
    for v, i in [(3.0, 0.60), (4.5, 0.90), (6.0, 1.20)]:
        page.evaluate(f"() => window.LabApp.setDial({v})")
        page.wait_for_timeout(150)
        click_next(page)
        save_reading(page, str(v))
        assert page.locator("#next").is_disabled()
        save_reading(page, f"{i:.2f}"); click_next(page)
    for _ in range(4):
        assert page.locator("#next").is_disabled()
        save_reading(page, "5"); click_next(page)
    click_next(page)  # graph
    page.click("[data-r='constant']")
    page.click("[data-r2='proportional']")
    click_next(page)
    page.locator("#errs button").nth(0).click()
    page.locator("#errs button").nth(1).click()
    click_next(page)

    # Exp 3
    page.click("[data-p='less']"); click_next(page)
    for n in range(4):
        page.click(".wc.now")
        click_next(page)
        val = ["0.50", "0.25", "1.00", "1.50"][n]
        save_reading(page, val); click_next(page)
    page.click("[data-e='More resistance']"); click_next(page)

    # Exp 4
    page.click("[data-p='parallel']"); click_next(page)
    page.click("[data-pickbtn='parallel']"); click_next(page)
    page.click("[data-un='series']"); click_next(page)
    page.click("[data-un='parallel']"); click_next(page)
    save_reading(page, "0.15")
    assert page.locator("#next").is_disabled()
    save_reading(page, "0.60"); click_next(page)
    page.click("[data-e='own path']"); click_next(page)

    # Exp 5
    page.click("[data-p='melt']"); click_next(page)
    page.click("[data-plug='iron']"); click_next(page)
    save_reading(page, "4.5"); click_next(page)
    page.click("[data-plug='heater']"); click_next(page)
    page.click("[data-f='5']"); click_next(page)

    # summary
    page.click("[data-s='0'][data-v='goes up']")
    page.click("[data-s='1'][data-v='more']")
    page.click("[data-s='2'][data-v='parallel']")
    click_next(page)

    # quiz with one wrong then retry on Q3
    answers = [0, 2, 1, 1, 2]
    for i, a in enumerate(answers):
        if i == 2:
            page.click("[data-a='3']")  # 18 A wrong
            page.wait_for_timeout(150)
            overlaps["quiz_hint"] = snap("quiz_hint")
        page.click(f"[data-a='{a}']")
        click_next(page)

    overlaps["village"] = snap("village")
    wait_next(page, 25000)
    click_next(page)
    overlaps["cert"] = snap("certificate")
    page.click("#toDl")
    overlaps["download"] = snap("download")
    assert page.locator("#next").is_disabled()
    with page.expect_download() as dl:
        page.click("#dlPdf")
    download = dl.value
    pdf_path = OUT / f"{tag}_lab_manual.pdf"
    download.save_as(str(pdf_path))
    click_next(page)

    audio = page.evaluate("""() => {
      const log = window.AudioBus.log();
      let overlap=0, playing=null;
      for (const e of log) {
        if (e.type==='play') { if (playing) overlap++; playing=e.id; }
        if (e.type==='end' || e.type==='stop') { if (playing===e.id) playing=null; }
      }
      return {overlap, playingCount: window.AudioBus.playingCount(), log: log.slice(-12)};
    }""")
    page.close()
    return {"errors": errors, "overlaps": overlaps, "shots": shots, "audio": audio, "pdf": str(pdf_path)}


def main():
    report = {"viewports": {}, "overlap_total": 0, "console_errors": []}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for w, h, tag, full in [
            (1366, 768, "d1366", True),
            (1920, 1080, "d1920", False),
            (768, 1024, "t768", False),
            (390, 844, "p390", True),
        ]:
            print("running", tag, flush=True)
            try:
                res = run_viewport(browser, w, h, tag, full=full)
            except Exception as e:
                report["viewports"][tag] = {"fail": str(e)}
                print("FAIL", tag, e, flush=True)
                continue
            ov_count = sum(len(v.get("out", [])) for v in res["overlaps"].values())
            report["overlap_total"] += ov_count
            report["console_errors"].extend(res["errors"])
            report["viewports"][tag] = {
                "errors": res["errors"],
                "overlap_screens": {k: v.get("out", []) for k, v in res["overlaps"].items()},
                "overlap_count": ov_count,
                "shots": res["shots"],
                "audio": res.get("audio"),
                "pdf": res.get("pdf"),
            }
            print(tag, "overlaps", ov_count, "errors", res["errors"], flush=True)
        browser.close()
    (OUT / "qa_report.json").write_text(json.dumps(report, indent=2))
    (ROOT / "qa" / "qa_report.json").write_text(json.dumps(report, indent=2))
    print(json.dumps({"overlap_total": report["overlap_total"], "console_errors": report["console_errors"]}, indent=2))
    if report["console_errors"] or any("fail" in v for v in report["viewports"].values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
