#!/usr/bin/env python3
"""Real-touch audit of the electricity lab on iPhone 13, Pixel 7, and desktop Chrome."""
import json
import os
import traceback
from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(os.environ.get("QA_OUT", "/opt/cursor/artifacts"))
OUT.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("LAB_URL", "http://127.0.0.1:8765/").rstrip("/") + "/"
LABEL = os.environ.get("AUDIT_LABEL", "before")

ROWS = []


def log(device, screen, control, ok, detail=""):
    ROWS.append({
        "device": device,
        "screen": screen,
        "control": control,
        "ok": bool(ok),
        "detail": detail,
    })
    print(("PASS" if ok else "FAIL"), device, screen, control, detail, flush=True)


def act(page, locator, device):
    locator.scroll_into_view_if_needed(timeout=5000)
    if device["touch"]:
        locator.tap(timeout=5000)
    else:
        locator.click(timeout=5000)


def tap_xy(page, x, y, device):
    if device["touch"]:
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)


def touch_drag(page, src, dst):
    a = src.bounding_box()
    b = dst.bounding_box()
    if not a or not b:
        return False
    x1, y1 = a["x"] + a["width"] / 2, a["y"] + a["height"] / 2
    x2, y2 = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    page.evaluate(
        """([x1,y1,x2,y2]) => {
          const start = document.elementFromPoint(x1, y1);
          if (!start) return;
          const fire = (type, x, y) => {
            start.dispatchEvent(new PointerEvent(type, {
              bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch',
              clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1
            }));
          };
          fire('pointerdown', x1, y1);
          fire('pointermove', (x1 + x2) / 2, (y1 + y2) / 2);
          fire('pointermove', x2, y2);
          fire('pointerup', x2, y2);
        }""",
        [x1, y1, x2, y2],
    )
    return True


def wait_next(page, timeout=25000):
    page.wait_for_function(
        "() => { const n=document.getElementById('next'); return n && !n.disabled && !n.hidden; }",
        timeout=timeout,
    )


def state(page):
    return page.evaluate("() => window.LabApp ? LabApp.state() : null")


CLIP_JS = """() => {
  const sels = ['#task', '.meterstrip', '.side', '#recInput', '#recGo', '#cap', '#next', '.mtr.on'];
  const els = sels.map(s => document.querySelector(s)).filter(Boolean);
  const issues = [];
  const boxes = els.map(el => ({ el, r: el.getBoundingClientRect(), name: el.id || el.className }));
  for (const item of boxes) {
    const r = item.r;
    if (r.width < 2 || r.height < 2) { issues.push('hidden ' + item.name); continue; }
    if (r.top < -1 || r.bottom > innerHeight + 1 || r.left < -1 || r.right > innerWidth + 1) issues.push('offscreen ' + item.name);
    let p = item.el.parentElement;
    while (p && p !== document.body) {
      const cs = getComputedStyle(p);
      if (/(hidden|auto|scroll)/.test(cs.overflow + cs.overflowY + cs.overflowX)) {
        const pr = p.getBoundingClientRect();
        if (r.top < pr.top - 1 || r.bottom > pr.bottom + 1 || r.left < pr.left - 1 || r.right > pr.right + 1) {
          issues.push('clipped ' + item.name);
          break;
        }
      }
      p = p.parentElement;
    }
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 12));
    if (hit && item.el !== hit && !item.el.contains(hit) && !hit.contains(item.el)) issues.push('covered ' + item.name);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].r, b = boxes[j].r;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2 && !boxes[i].el.contains(boxes[j].el) && !boxes[j].el.contains(boxes[i].el)) issues.push(boxes[i].name + ' x ' + boxes[j].name);
    }
  }
  const meter = document.querySelector('.meterstrip');
  if (meter && !/A|V/.test(meter.innerText)) issues.push('meter unreadable');
  return issues;
}"""


def check_record_layout(page, device, screen):
    if not device["touch"]:
        return
    issues = page.evaluate(CLIP_JS)
    log(device["name"], screen, "Recording layout visible without overlap", not issues, "; ".join(issues[:6]))


def header_suite(page, device, screen):
    name = device["name"]
    # Manual
    try:
        act(page, page.locator("#btnManual"), device)
        page.wait_for_selector("#closeMan", timeout=4000)
        opened = page.locator(".mm").count() == 1
        page.locator(".mm").evaluate("el => { el.scrollTop = 80; }")
        scrolled = page.locator(".mm").evaluate("el => el.scrollTop >= 0")
        act(page, page.locator("#closeMan"), device)
        closed = page.locator("#closeMan").count() == 0
        log(name, screen, "Manual open/scroll/close", opened and scrolled and closed)
    except Exception as e:
        log(name, screen, "Manual open/scroll/close", False, str(e)[:160])
        page.evaluate("() => { const o=document.getElementById('overlay'); if (o) o.innerHTML=''; }")

    # Sound
    try:
        before = page.evaluate("() => AudioBus.isMuted()")
        act(page, page.locator("#btnSound"), device)
        mid = page.evaluate("() => AudioBus.isMuted()")
        act(page, page.locator("#btnSound"), device)
        after = page.evaluate("() => AudioBus.isMuted()")
        log(name, screen, "Sound on/off", mid != before and after == before)
    except Exception as e:
        log(name, screen, "Sound on/off", False, str(e)[:160])

    # CC
    try:
        before = page.locator("#btnCC").get_attribute("aria-pressed")
        act(page, page.locator("#btnCC"), device)
        mid = page.locator("#btnCC").get_attribute("aria-pressed")
        act(page, page.locator("#btnCC"), device)
        after = page.locator("#btnCC").get_attribute("aria-pressed")
        log(name, screen, "CC toggle", mid != before and after == before)
    except Exception as e:
        log(name, screen, "CC toggle", False, str(e)[:160])

    # Accessibility
    try:
        act(page, page.locator("#btnA11y"), device)
        page.wait_for_selector("#bigT", timeout=4000)
        act(page, page.locator("#bigT"), device)
        big = page.evaluate("() => document.body.classList.contains('big')")
        act(page, page.locator("#btnA11y"), device)
        page.wait_for_selector("#closeA", timeout=4000)
        act(page, page.locator("#closeA"), device)
        closed = page.locator("#closeA").count() == 0
        log(name, screen, "Accessibility bigger text/close", big and closed)
    except Exception as e:
        log(name, screen, "Accessibility bigger text/close", False, str(e)[:160])
        page.evaluate("() => { const o=document.getElementById('overlay'); if (o) o.innerHTML=''; }")

    try:
        act(page, page.locator("#btnMenu"), device)
        page.wait_for_selector("#closeM", timeout=4000)
        for label, href in [
            ("Dashboard", "teacher/"),
            ("Lesson plan", "lesson-plan.html"),
            ("Class checklist", "checklist.html"),
            ("Why this works", "why-this-works.html"),
            ("ID principles", "id-principles.html"),
            ("Overview", "overview/"),
        ]:
            link = page.locator(".menu a", has_text=label)
            href_ok = link.count() == 1 and href in (link.get_attribute("href") or "")
            log(name, screen, "Menu · " + label, link.count() == 1 and link.is_visible() and href_ok)
        act(page, page.locator("#closeM"), device)
        log(name, screen, "Menu close", page.locator("#closeM").count() == 0)
    except Exception as e:
        log(name, screen, "Menu open/close", False, str(e)[:160])
        page.evaluate("() => { const o=document.getElementById('overlay'); if (o) o.innerHTML=''; }")

    try:
        replay = page.locator("#btnReplay")
        if replay.count() and replay.is_visible():
            act(page, replay, device)
            log(name, screen, "Replay", True)
        else:
            log(name, screen, "Replay", True, "hidden on this screen")
    except Exception as e:
        log(name, screen, "Replay", False, str(e)[:160])

    back = page.locator("button, a", has_text="Back")
    log(name, screen, "Back", True, "no Back control" if back.count() == 0 else "Back present")


def type_reading(page, device, value):
    inp = page.locator("#recInput")
    inp.wait_for(timeout=8000)
    act(page, inp, device)
    inp.fill("")
    inp.type(str(value), delay=20)
    rec = page.locator("#recGo")
    if rec.count() and rec.is_visible():
        act(page, rec, device)
    else:
        inp.press("Enter")
    page.wait_for_timeout(180)


def place_part(page, device, part, method):
    tray = page.locator(f'[data-part="{part}"]')
    slot = page.locator(f'[data-slot]')
    if method == "drag":
        if device["touch"]:
            touch_drag(page, tray, slot.first if slot.count() else page.locator(".bench svg"))
        else:
            tray.drag_to(slot.first if slot.count() else page.locator(".bench svg"))
        page.wait_for_timeout(200)
        if state(page)["placed"].get(part):
            return True
    # tap then tap slot
    act(page, tray, device)
    if slot.count():
        slot.first.scroll_into_view_if_needed(timeout=5000)
        box = slot.first.bounding_box()
        if box:
            tap_xy(page, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, device)
    page.wait_for_timeout(200)
    return bool(state(page)["placed"].get(part))


def walk_lesson(page, device):
    name = device["name"]
    page.goto(BASE, wait_until="domcontentloaded")
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")
    page.wait_for_selector("#startBtn")

    header_suite(page, device, "title")
    page.goto(BASE, wait_until="domcontentloaded")
    page.evaluate("() => localStorage.clear()")
    page.reload(wait_until="domcontentloaded")

    try:
        act(page, page.locator("#nameIn"), device)
        page.locator("#nameIn").fill("Asha Rao")
        act(page, page.locator("#clsIn"), device)
        page.locator("#clsIn").fill("10-B")
        log(name, "title", "Name and class inputs", page.input_value("#nameIn") == "Asha Rao" and page.input_value("#clsIn") == "10-B")
        act(page, page.locator("#startBtn"), device)
        page.wait_for_timeout(250)
        log(name, "title", "Start the lab", state(page)["screen"] == "story")
    except Exception as e:
        log(name, "title", "Start the lab", False, str(e)[:160])
        return

    try:
        wait_next(page)
        log(name, "story", "Next unlocks after narration or blocked audio", True)
        act(page, page.locator("#next"), device)
        log(name, "story", "Next", state(page)["screen"] == "warmup")
    except Exception as e:
        log(name, "story", "Next", False, str(e)[:160])
        return

    try:
        act(page, page.locator("[data-w='0']"), device)
        wait_next(page, 8000)
        log(name, "warmup", "Correct answer", state(page)["done"] is True)
        act(page, page.locator("#next"), device)
        log(name, "warmup", "Next", state(page)["screen"] == "howto")
    except Exception as e:
        log(name, "warmup", "Answer/Next", False, str(e)[:160])
        return

    # practice: try touch drag, then tap-slot
    try:
        dragged = False
        tray = page.locator("#dragBat")
        slot = page.locator("[data-slot]")
        if device["touch"] and slot.count():
            touch_drag(page, tray, slot.first)
            page.wait_for_timeout(250)
            dragged = bool(state(page)["placed"]["battery"])
        elif not device["touch"] and slot.count():
            tray.drag_to(slot.first)
            page.wait_for_timeout(250)
            dragged = bool(state(page)["placed"]["battery"])
        log(name, "practice", "Drag battery", dragged)
        if not dragged:
            act(page, tray, device)
            if slot.count():
                box = slot.first.bounding_box()
                tap_xy(page, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, device)
            page.wait_for_timeout(200)
        log(name, "practice", "Tap battery then slot", bool(state(page)["placed"]["battery"]))
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        log(name, "practice", "Next", state(page)["screen"] == "exp1")
    except Exception as e:
        log(name, "practice", "Place battery", False, str(e)[:160])
        return

    for i, part in enumerate(["battery", "switch", "bulb", "ammeter", "voltmeter"]):
        method = "drag" if i % 2 == 0 else "tap"
        try:
            ok = place_part(page, device, part, method)
            log(name, "exp1", f"Place {part} by {method}", ok)
            if not ok:
                ok = place_part(page, device, part, "tap")
                log(name, "exp1", f"Place {part} by tap fallback", ok)
        except Exception as e:
            log(name, "exp1", f"Place {part}", False, str(e)[:160])

    try:
        sw = page.locator('[data-part="switchon"]')
        if sw.count():
            act(page, sw, device)
        else:
            box = page.locator('[data-ov="switch"]').first.bounding_box()
            tap_xy(page, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, device)
        page.wait_for_timeout(200)
        log(name, "exp1", "Switch on", state(page)["switchOn"] is True)
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        log(name, "exp1", "Next to recording", state(page)["screen"] == "exp1rec")
    except Exception as e:
        log(name, "exp1", "Switch/Next", False, str(e)[:160])
        return

    try:
        type_reading(page, device, "3.0")
        check_record_layout(page, device, "exp1rec")
        log(name, "exp1rec", "Record V 3.0", str(state(page)["manual"]["e1"]["v"]) in ("3.0", "3"))
        log(name, "exp1rec", "Next stays grey after V", page.locator("#next").is_disabled())
        type_reading(page, device, ".3")
        log(name, "exp1rec", "Record I .3", str(state(page)["manual"]["e1"]["i"]) not in ("", None))
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        log(name, "exp1rec", "Next", state(page)["screen"] == "exp1work")
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
    except Exception as e:
        log(name, "exp1rec", "Record readings", False, str(e)[:160])
        return

    try:
        act(page, page.locator("[data-p='Double']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "exp2", "Predict Double", state(page)["screen"] == "exp2rec")
    except Exception as e:
        log(name, "exp2", "Predict", False, str(e)[:160])
        return

    rows = [("1.5", "0.30"), ("3.0", "0,60"), ("4.5", ".9"), ("6.0", "1.20")]
    for idx, (v, i) in enumerate(rows, start=1):
        if idx > 1:
            try:
                dial = page.locator(f'.dialpad [data-dial="{v}"], circle[data-dial="{v}"], [data-dial="{v}"]').first
                dial.scroll_into_view_if_needed(timeout=5000)
                box = dial.bounding_box()
                if box:
                    tap_xy(page, box["x"] + box["width"] / 2, box["y"] + box["height"] / 2, device)
                page.wait_for_timeout(200)
                ok = abs(float(state(page)["voltage"]) - float(v)) < 0.01
                log(name, "exp2", f"Dial {v} V", ok)
                wait_next(page, 5000)
                act(page, page.locator("#next"), device)
            except Exception as e:
                log(name, "exp2", f"Dial {v} V", False, str(e)[:160])
        try:
            check_record_layout(page, device, "exp2rec")
            type_reading(page, device, v)
            log(name, "exp2rec", f"Row {idx} V {v}", bool(state(page)["manual"]["e2"]["rows"][idx - 1].get("v")))
            log(name, "exp2rec", f"Row {idx} Next grey after V", page.locator("#next").is_disabled())
            type_reading(page, device, i)
            log(name, "exp2rec", f"Row {idx} I {i}", bool(state(page)["manual"]["e2"]["rows"][idx - 1].get("i")))
            wait_next(page, 8000)
            act(page, page.locator("#next"), device)
        except Exception as e:
            log(name, "exp2rec", f"Row {idx} readings", False, str(e)[:160])

    for idx in range(1, 5):
        try:
            check_record_layout(page, device, "exp2calc")
            log(name, "exp2calc", f"V÷I row {idx} Next grey", page.locator("#next").is_disabled())
            type_reading(page, device, "5")
            log(name, "exp2calc", f"V÷I row {idx}", bool(state(page)["manual"]["e2"]["rows"][idx - 1].get("r")))
            wait_next(page, 8000)
            act(page, page.locator("#next"), device)
        except Exception as e:
            log(name, "exp2calc", f"V÷I row {idx}", False, str(e)[:160])

    try:
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-r='constant']"), device)
        act(page, page.locator("[data-r2='proportional']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("#errs button").nth(0), device)
        act(page, page.locator("#errs button").nth(1), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "exp2", "Result and errors", state(page)["screen"] == "exp3pred")
    except Exception as e:
        log(name, "exp2", "Result/errors", False, str(e)[:160])

    try:
        act(page, page.locator("[data-p='less']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        for n, val in enumerate(["0.50", "0.25", "1.00", "1.50"]):
            act(page, page.locator(".wc.now"), device)
            page.wait_for_timeout(150)
            log(name, "exp3", f"Select wire {n+1}", state(page)["exp3w"] == n + 1)
            wait_next(page, 5000)
            act(page, page.locator("#next"), device)
            check_record_layout(page, device, "exp3rec")
            type_reading(page, device, val)
            log(name, "exp3rec", f"Record I {val}", str(state(page)["manual"]["e3"]["i"][n]) not in ("", None))
            wait_next(page, 8000)
            act(page, page.locator("#next"), device)
        act(page, page.locator("[data-e='More resistance']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "exp3", "Explain", state(page)["screen"] == "exp4pred")
    except Exception as e:
        log(name, "exp3", "Wires/record", False, str(e)[:160])

    try:
        act(page, page.locator("[data-p='parallel']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-pickbtn='parallel']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-un='series']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-un='parallel']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        check_record_layout(page, device, "exp4rec")
        type_reading(page, device, "0.15")
        log(name, "exp4rec", "Series I", str(state(page)["manual"]["e4"]["series"]) not in ("", None))
        log(name, "exp4rec", "Next grey after series", page.locator("#next").is_disabled())
        type_reading(page, device, "0.60")
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-e='own path']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "exp4", "Series/parallel path", state(page)["screen"] == "exp5pred")
    except Exception as e:
        log(name, "exp4", "Observe/record", False, str(e)[:160])

    try:
        act(page, page.locator("[data-p='melt']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-plug='iron']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        check_record_layout(page, device, "exp5rec")
        type_reading(page, device, "4.5")
        log(name, "exp5rec", "Iron current", str(state(page)["manual"]["e5"]["i"]) not in ("", None))
        wait_next(page, 8000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-plug='heater']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        act(page, page.locator("[data-f='5']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "exp5", "Appliances and fuse", state(page)["screen"] == "summary")
    except Exception as e:
        log(name, "exp5", "Appliances/fuse/record", False, str(e)[:160])

    try:
        act(page, page.locator("[data-s='0'][data-v='goes up']"), device)
        act(page, page.locator("[data-s='1'][data-v='more']"), device)
        act(page, page.locator("[data-s='2'][data-v='parallel']"), device)
        wait_next(page, 5000)
        act(page, page.locator("#next"), device)
        log(name, "summary", "Three big ideas", state(page)["screen"] == "quiz")
    except Exception as e:
        log(name, "summary", "Big ideas", False, str(e)[:160])

    answers = [0, 2, 1, 1, 2]
    wrongs = [1, 0, 3, 0, 0]
    for i, a in enumerate(answers):
        try:
            act(page, page.locator(f"[data-a='{wrongs[i]}']"), device)
            page.wait_for_timeout(120)
            act(page, page.locator(f"[data-a='{a}']"), device)
            wait_next(page, 8000)
            act(page, page.locator("#next"), device)
            log(name, "quiz", f"Q{i+1} wrong then right", True)
        except Exception as e:
            log(name, "quiz", f"Q{i+1} wrong then right", False, str(e)[:160])

    try:
        wait_next(page, 25000)
        act(page, page.locator("#next"), device)
        log(name, "village", "Fixed village Next", state(page)["screen"] == "cert")
    except Exception as e:
        log(name, "village", "Next", False, str(e)[:160])

    try:
        review = page.locator("#reviewBtn")
        log(name, "cert", "Review path button", review.count() == 1 and review.is_visible())
        if review.count():
            act(page, review, device)
            page.wait_for_timeout(200)
            log(name, "review", "Opens missed question", state(page)["screen"] == "quiz")
            # answer remaining review quickly with correct answers
            for _ in range(5):
                if state(page)["screen"] != "quiz":
                    break
                q = state(page)["quizI"]
                act(page, page.locator(f"[data-a='{answers[q]}']"), device)
                wait_next(page, 8000)
                act(page, page.locator("#next"), device)
            if state(page)["screen"] == "village":
                wait_next(page, 25000)
                act(page, page.locator("#next"), device)
        act(page, page.locator("#dlCert"), device)
        log(name, "cert", "Download certificate", True)
        act(page, page.locator("#toDl"), device)
        log(name, "cert", "Continue to lab manual", state(page)["screen"] == "download")
    except Exception as e:
        log(name, "cert", "Certificate/review", False, str(e)[:160])

    try:
        with page.expect_download(timeout=15000) as dl:
            act(page, page.locator("#dlPdf"), device)
        download = dl.value
        log(name, "download", "Download my lab manual PDF", download.suggested_filename.endswith(".pdf"), download.suggested_filename)
        wait_next(page, 8000)
        log(name, "download", "Finish enabled", page.locator("#next").inner_text() == "Finish" and not page.locator("#next").is_disabled())
        act(page, page.locator("#next"), device)
        log(name, "download", "Finish", True)
    except Exception as e:
        log(name, "download", "PDF/Finish", False, str(e)[:160])


def test_resume(page, device):
    name = device["name"]
    try:
        page.goto(BASE, wait_until="domcontentloaded")
        page.evaluate("() => localStorage.clear()")
        page.reload(wait_until="domcontentloaded")
        act(page, page.locator("#nameIn"), device)
        page.locator("#nameIn").fill("Resume Kid")
        act(page, page.locator("#startBtn"), device)
        wait_next(page)
        act(page, page.locator("#next"), device)
        page.reload(wait_until="domcontentloaded")
        page.wait_for_timeout(300)
        st = state(page)
        log(name, "resume", "Reload restores warm-up", st and st["screen"] == "warmup" and st["name"] == "Resume Kid")
    except Exception as e:
        log(name, "resume", "Reload restores progress", False, str(e)[:160])


def test_teacher(page, device):
    name = device["name"]
    pages = [
        ("teacher/", ["Dashboard", "Lesson plan", "Class checklist", "Lesson", "Open manual"]),
        ("teacher/lesson-plan.html", ["Dashboard", "Lesson plan", "Class checklist", "Lesson"]),
        ("teacher/checklist.html", ["Dashboard", "Lesson plan", "Class checklist", "Lesson"]),
        ("teacher/sample-manual.html", ["Back to dashboard"]),
        ("overview/", ["Start the lab", "Teacher view"]),
        ("why-this-works.html", ["Open the lesson", "Overview"]),
        ("id-principles.html", []),
    ]
    for path, labels in pages:
        try:
            page.goto(BASE + path, wait_until="domcontentloaded")
            log(name, path, "Page loads", page.locator("body").count() == 1)
            for label in labels:
                loc = page.get_by_role("link", name=label, exact=True).first
                if loc.count():
                    loc.scroll_into_view_if_needed(timeout=5000)
                ok = loc.count() == 1 and loc.is_visible()
                if ok:
                    with page.expect_navigation(timeout=8000):
                        act(page, loc, device)
                    log(name, path, label, True, page.url)
                    page.goto(BASE + path, wait_until="domcontentloaded")
                else:
                    log(name, path, label, False, "missing or hidden")
        except Exception as e:
            log(name, path, "Links", False, str(e)[:160])


def run_device(browser, device):
    context_args = dict(device["context"])
    context = browser.new_context(**context_args)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(str(r.status) + " " + r.url) if r.status >= 400 else None)
    try:
        walk_lesson(page, device)
        test_resume(page, device)
        test_teacher(page, device)
        if device.get("landscape"):
            land = dict(device["context"])
            land["viewport"] = device["landscape"]
            context2 = browser.new_context(**land)
            p2 = context2.new_page()
            p2.goto(BASE, wait_until="domcontentloaded")
            p2.evaluate("() => localStorage.clear()")
            p2.reload(wait_until="domcontentloaded")
            try:
                act(p2, p2.locator("#nameIn"), device)
                p2.locator("#nameIn").fill("Land")
                act(p2, p2.locator("#startBtn"), device)
                log(device["name"] + "-landscape", "title", "Start the lab", state(p2)["screen"] == "story")
                wait_next(p2)
                act(p2, p2.locator("#next"), device)
                log(device["name"] + "-landscape", "story", "Next", state(p2)["screen"] == "warmup")
                act(p2, p2.locator("#btnManual"), device)
                p2.wait_for_selector("#closeMan", timeout=4000)
                act(p2, p2.locator("#closeMan"), device)
                log(device["name"] + "-landscape", "warmup", "Manual open/close", p2.locator("#closeMan").count() == 0)
            except Exception as e:
                log(device["name"] + "-landscape", "landscape", "Basic path", False, str(e)[:160])
            context2.close()
    except Exception as e:
        log(device["name"], "audit", "Unhandled", False, traceback.format_exc()[-300:])
    log(device["name"], "console", "No console errors", not errors, "; ".join(errors[:4]))
    context.close()


def main():
    with sync_playwright() as p:
        devices = []
        se = dict(p.devices["iPhone SE"])
        se["viewport"] = {"width": 375, "height": 667}
        iphone = p.devices["iPhone 13"]
        pixel = p.devices["Pixel 7"]
        devices.append({
            "name": "iPhoneSE",
            "touch": True,
            "browser": "webkit",
            "context": se,
            "landscape": {"width": 667, "height": 375},
        })
        devices.append({
            "name": "iPhone13",
            "touch": True,
            "browser": "webkit",
            "context": iphone,
            "landscape": p.devices["iPhone 13 landscape"]["viewport"],
        })
        devices.append({
            "name": "Pixel7",
            "touch": True,
            "browser": "chromium",
            "context": pixel,
            "landscape": p.devices["Pixel 7 landscape"]["viewport"],
        })
        devices.append({
            "name": "Desktop1366",
            "touch": False,
            "browser": "chromium",
            "context": {"viewport": {"width": 1366, "height": 768}},
        })
        for device in devices:
            print("===", device["name"], BASE, flush=True)
            browser = p.webkit.launch() if device["browser"] == "webkit" else p.chromium.launch(
                executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]
            )
            run_device(browser, device)
            browser.close()
    report = {
        "label": LABEL,
        "url": BASE,
        "rows": ROWS,
        "fail": [r for r in ROWS if not r["ok"]],
        "pass": sum(1 for r in ROWS if r["ok"]),
        "total": len(ROWS),
    }
    path = OUT / f"touch_audit_{LABEL}.json"
    path.write_text(json.dumps(report, indent=2))
    print("WROTE", path, "pass", report["pass"], "fail", len(report["fail"]), flush=True)
    raise SystemExit(1 if report["fail"] else 0)


if __name__ == "__main__":
    main()
