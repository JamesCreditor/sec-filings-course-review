#!/usr/bin/env python3
"""End-to-end QA for the A1 lesson."""
import json, os, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOT = ROOT / "qa" / "screenshots"
SHOT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("LESSON_URL", "http://127.0.0.1:8765/index.html")
VIEWPORTS = [(1366,768),(1024,768),(768,1024),(390,844),(360,740)]

OVERLAP_JS = """() => {
 const stage=document.querySelector('.stage');
 const SR=stage?stage.getBoundingClientRect():null;
 function box(e){
  const r=e.getBoundingClientRect();
  if(SR && stage.contains(e)){
   const left=Math.max(r.left,SR.left), top=Math.max(r.top,SR.top), right=Math.min(r.right,SR.right), bottom=Math.min(r.bottom,SR.bottom);
   return {left,top,right,bottom};
  }
  return r;
 }
 const els=[...document.querySelectorAll('[data-ov]')].filter(e=>{const r=box(e);return (r.right-r.left)>0&&(r.bottom-r.top)>0});
 const W=innerWidth,H=innerHeight,out=[];
 const R=els.map(box);
 for(let i=0;i<els.length;i++){const a=R[i];
  if(a.left<-1||a.top<-1||a.right>W+1||a.bottom>H+1) out.push('offscreen: '+els[i].dataset.ov);
  for(let j=i+1;j<els.length;j++){ if(els[i].contains(els[j])||els[j].contains(els[i])) continue; const b=R[j];
   const w=Math.min(a.right,b.right)-Math.max(a.left,b.left), h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(w>1&&h>1) out.push(els[i].dataset.ov+' x '+els[j].dataset.ov+' ('+Math.round(w)+'x'+Math.round(h)+')');}}
 const scroll = document.documentElement.scrollWidth > innerWidth + 1;
 return {n:els.length,out,scroll};
}"""

def wait_next(page, timeout=45000):
    page.wait_for_function("() => window.LessonQA && (window.LessonQA.state.nextReady || window.LessonQA.state.pbOpen)", timeout=timeout)

def click_next(page):
    wait_next(page)
    page.click("#btn-next")
    page.wait_for_timeout(250)

def overlap(page, name, report):
    r = page.evaluate(OVERLAP_JS)
    report["overlap"][name] = r
    if r["out"] or r["scroll"]:
        report["overlap_fail"].append({name: r})

def walk(page, report, vp, fail_check=False, skip_speak=True):
    page.goto(BASE + "?qa=1", wait_until="networkidle")
    page.wait_for_function("() => window.LessonQA")
    overlap(page, f"{vp}-01", report)
    page.click("#btn-start")
    page.wait_for_selector("#btn-watch", timeout=25000)
    page.click("#btn-watch")
    wait_next(page)
    overlap(page, f"{vp}-02", report)
    click_next(page)
    page.wait_for_selector("[data-goal]")
    for i in range(4):
        page.locator("[data-goal]").nth(i).click()
        page.wait_for_timeout(200)
    wait_next(page)
    overlap(page, f"{vp}-03", report)
    click_next(page)
    page.wait_for_selector("[data-card]")
    for i in range(8):
        page.locator("[data-card]").nth(i).click()
        page.wait_for_timeout(150)
    wait_next(page)
    overlap(page, f"{vp}-04", report)
    click_next(page)
    # match
    page.wait_for_selector("[data-pic]")
    pairs = [("hello","Hello!"),("morning","Good morning!"),("from","I am from …"),("name","My name is …")]
    for pic, word in pairs:
        page.click(f'[data-pic="{pic}"]')
        page.locator("[data-word]").filter(has_text=word).click()
        page.wait_for_timeout(200)
    wait_next(page)
    overlap(page, f"{vp}-05", report)
    click_next(page)
    page.click("#btn-listen")
    page.click('[data-opt="morning"]')
    wait_next(page)
    overlap(page, f"{vp}-06", report)
    click_next(page)
    page.wait_for_function("() => window.LessonQA.state.d07ready", timeout=40000)
    page.locator("[data-reply]").nth(0).click()
    wait_next(page)
    overlap(page, f"{vp}-07", report)
    click_next(page)
    # build sentence tap to place
    page.wait_for_selector("[data-tile]")
    for word, slot in [("My",0),("name",1),("is",2),("Omar.",3)]:
        page.locator(f'[data-tile="{word}"]').click()
        page.locator(f'[data-slot="{slot}"]').click()
        page.wait_for_timeout(150)
    wait_next(page, 50000)
    overlap(page, f"{vp}-08", report)
    click_next(page)
    page.wait_for_function("() => window.LessonQA.state.d09ready", timeout=40000)
    if fail_check:
        page.locator("[data-reply]").nth(1).click()  # wrong once
        page.wait_for_timeout(400)
    page.locator("[data-reply]").nth(0).click()
    wait_next(page)
    overlap(page, f"{vp}-09", report)
    click_next(page)
    page.wait_for_selector("#btn-skip")
    if skip_speak:
        page.click("#btn-skip")
    wait_next(page)
    overlap(page, f"{vp}-10", report)
    click_next(page)
    page.fill("#inp-name", "Abdullah")
    page.select_option("#sel-country", "c_saudi_arabia")
    page.click("#btn-save")
    wait_next(page)
    overlap(page, f"{vp}-11", report)
    # phrasebook
    if page.locator("#btn-pb-p").is_visible():
        page.click("#btn-pb-p")
    else:
        page.click("#btn-pb")
    page.wait_for_timeout(400)
    overlap(page, f"{vp}-12", report)
    if page.locator("#btn-ar-p").is_visible():
        page.click("#btn-ar-p")
    else:
        page.click("#btn-ar")
    page.wait_for_timeout(200)
    report["arabic_on"] = page.locator("[lang=ar]").count() > 0
    page.click("#btn-next")  # back to lesson
    click_next(page)
    # check
    page.wait_for_selector("#btn-confirm", timeout=30000)
    def answer_item(correct=True):
        page.wait_for_selector("#btn-confirm", timeout=20000)
        item_build = page.locator("[data-tile]").count() > 0
        if item_build:
            seq = ["My","name","is","Omar."] if page.locator('[data-tile="My"]').count() else ["I","am","from","Riyadh."]
            if not correct:
                seq = list(reversed(seq))
            for i,w in enumerate(seq):
                loc = page.locator(f'[data-tile="{w}"]')
                if loc.count():
                    loc.click()
                    page.locator(f'[data-slot="{i}"]').click()
        else:
            idx = page.evaluate("() => window.LessonQA.state.checkIndex")
            aset = page.evaluate("() => window.LessonQA.state.checkSet")
            correct_text = {
                ("A",0):"Good morning, Sarah!",
                ("A",2):"Nice to meet you too.",
                ("A",3):"I am from Riyadh.",
                ("A",4):"Goodbye! See you tomorrow.",
                ("B",0):"Goodbye! See you tomorrow.",
                ("B",2):"Hello, Sarah!",
                ("B",3):"My name is Omar.",
                ("B",4):"Nice to meet you too.",
            }.get((aset, idx))
            if correct and correct_text:
                page.locator("[data-check-opt]").filter(has_text=correct_text).first.click()
            else:
                page.locator("[data-check-opt]").nth(1).click()
        page.click("#btn-confirm")
        page.wait_for_timeout(300)
    # first check: fail if requested
    for i in range(5):
        answer_item(correct=not fail_check or i==0)
    page.wait_for_timeout(800)
    if fail_check:
        # should be able to go to review
        if page.evaluate("() => window.LessonQA.state.screen") == 13:
            wait_next(page)
            click_next(page)
        page.wait_for_function("() => window.LessonQA.state.screen===14", timeout=15000)
        overlap(page, f"{vp}-14", report)
        # hear review cards
        cards = page.locator("[data-review]")
        for i in range(cards.count()):
            cards.nth(i).click()
            page.wait_for_timeout(400)
        if page.locator("#btn-retry-check").count():
            page.click("#btn-retry-check")
        else:
            wait_next(page); click_next(page)
        page.wait_for_selector("#btn-confirm", timeout=20000)
        for i in range(5):
            answer_item(correct=True)
        page.wait_for_timeout(600)
    if page.evaluate("() => window.LessonQA.state.screen") == 13:
        wait_next(page)
        click_next(page)
    page.wait_for_function("() => window.LessonQA.state.screen===15", timeout=20000)
    overlap(page, f"{vp}-15", report)
    stats = page.evaluate("() => window.LessonQA.stats()")
    report["audio"][vp] = {"maxConcurrent": stats["maxConcurrent"], "nextCueCount": stats["nextCueCount"]}
    page.screenshot(path=str(SHOT / f"{vp}-15.png"), full_page=False)

def main():
    report = {"overlap":{}, "overlap_fail":[], "audio":{}, "console":[], "failed":[], "viewports":[]}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox","--autoplay-policy=no-user-gesture-required","--use-fake-ui-for-media-stream"])
        # full pass + fail path at desktop
        for w,h in VIEWPORTS:
            context = browser.new_context(viewport={"width":w,"height":h}, has_touch=(w<600))
            page = context.new_page()
            page.on("console", lambda m: report["console"].append(m.text) if m.type=="error" else None)
            page.on("pageerror", lambda e: report["console"].append(str(e)))
            page.on("response", lambda r: report["failed"].append(r.url) if r.status>=400 else None)
            fail = (w==1366)
            try:
                walk(page, report, f"{w}x{h}", fail_check=fail, skip_speak=True)
                report["viewports"].append({"vp":f"{w}x{h}","ok":True,"fail_path":fail})
            except Exception as e:
                page.screenshot(path=str(SHOT / f"{w}x{h}-error.png"))
                report["viewports"].append({"vp":f"{w}x{h}","ok":False,"error":str(e)})
            context.close()
        # touch drag/tap on phone
        context = browser.new_context(viewport={"width":390,"height":844}, has_touch=True)
        page = context.new_page()
        page.goto(BASE+"?qa=1", wait_until="networkidle")
        page.evaluate("() => { window.LessonQA.go(8); }")
        page.wait_for_selector("[data-tile]")
        # tap to place
        page.locator('[data-tile="My"]').click()
        page.locator('[data-slot="0"]').click()
        tap_ok = page.evaluate("() => window.LessonQA.state.slots[0]==='My'")
        # pointer drag
        tile = page.locator('[data-tile="name"]')
        slot = page.locator('[data-slot="1"]')
        tb, sb = tile.bounding_box(), slot.bounding_box()
        page.locator('[data-tile="name"]').dispatch_event("pointerdown", {"clientX": tb["x"]+10, "clientY": tb["y"]+10, "pointerId": 1})
        page.evaluate("""([x,y]) => {
          document.dispatchEvent(new PointerEvent('pointermove', {clientX:x, clientY:y, bubbles:true}));
          document.dispatchEvent(new PointerEvent('pointerup', {clientX:x, clientY:y, bubbles:true}));
        }""", [sb["x"]+sb["width"]/2, sb["y"]+sb["height"]/2])
        page.wait_for_timeout(200)
        drag_ok = page.evaluate("() => window.LessonQA.state.slots[1]==='name'")
        report["touch"] = {"tap": tap_ok, "drag": drag_ok}
        context.close()
        browser.close()
    out = ROOT / "qa" / "qa_report.json"
    out.write_text(json.dumps(report, indent=2))
    print(json.dumps({k: report[k] for k in ("viewports","overlap_fail","audio","touch","console","failed")}, indent=2)[:4000])

if __name__ == "__main__":
    main()
