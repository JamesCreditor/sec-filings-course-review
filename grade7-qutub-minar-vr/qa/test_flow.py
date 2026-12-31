"""Walk the simplified lesson on desktop and mobile."""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get(
    "G7_BASE",
    "https://jamescreditor.github.io/sec-filings-course-review/grade7-qutub-minar-vr/",
)
SHOTS = os.environ.get("G7_SHOTS", "")
VIEWPORTS = [
    ("desktop", {"width": 1366, "height": 768}, False),
    ("mobile", {"width": 390, "height": 844}, True),
]


def screen(page):
    return page.evaluate("document.body.dataset.screen")


def shot(page, name):
    if not SHOTS:
        return
    os.makedirs(SHOTS, exist_ok=True)
    page.screenshot(path=os.path.join(SHOTS, name), full_page=False)


def wait_cue(page):
    page.wait_for_function(
        """() => {
          const log = window.__g7audio || [];
          const screen = document.body.dataset.screen;
          return log.some(ev => ev.ev === 'play' && String(ev.id).indexOf('cue_') === 0 && ev.screen === screen);
        }""",
        timeout=20000,
    )


def click_next(page):
    wait_cue(page)
    page.locator("#next").click(force=True)
    page.wait_for_timeout(200)


def expect_blocked(page, label):
    before = screen(page)
    page.locator("#next").click(force=True)
    page.wait_for_timeout(200)
    if screen(page) != before:
        raise AssertionError(f"{label}: Next advanced before the task was done")


def wait_step(page, text, timeout=20000):
    page.wait_for_function(
        """(text) => {
          const el = document.getElementById('stepLine');
          return el && el.textContent.indexOf(text) >= 0;
        }""",
        arg=text,
        timeout=timeout,
    )


def close_card(page):
    if page.locator("#closeCard").count():
        page.locator("#closeCard").click(force=True)
        page.wait_for_timeout(150)


def find_clues(page, label, shot_prefix):
    wait_step(page, "Find 3 glowing clues")
    if shot_prefix:
        shot(page, shot_prefix + "_clues.png")
    for n in range(3):
        if n == 2:
            page.wait_for_function(
                """() => {
                  const el = document.getElementById('stepLine');
                  return el && (el.textContent.indexOf('Tap the') >= 0 || el.textContent.indexOf('Find 3') >= 0);
                }""",
                timeout=5000,
            )
        spots = page.locator("[data-hotspot]:not(.hide):not(.on)")
        if spots.count() < 1:
            raise AssertionError(f"{label}: no new glowing clue visible")
        spots.first.click(force=True)
        page.wait_for_selector("#closeCard", timeout=5000)
        close_card(page)
    page.wait_for_selector("#stampMoment", timeout=5000)
    if shot_prefix:
        shot(page, shot_prefix + "_stamp.png")
    if label == "mobile" and shot_prefix == "":
        pass
    page.wait_for_function(
        """() => {
          const el = document.getElementById('stepLine');
          return el && el.textContent.indexOf('Stamp earned') >= 0 && !document.getElementById('stampMoment');
        }""",
        timeout=8000,
    )


def audio_overlap(page):
    log = page.evaluate("window.__g7audio || []")
    active = None
    for ev in log:
        if ev["ev"] == "play":
            if active:
                raise AssertionError(f"audio overlap: {active} still playing when {ev['id']} started")
            active = ev["id"]
        elif ev["ev"] in ("ended", "stop", "error"):
            active = None
    return log


def run_viewport(browser, name, viewport, mobile):
    context = browser.new_context(viewport=viewport, is_mobile=mobile, has_touch=mobile)
    page = context.new_page()
    errors = []
    bad = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda r: bad.append(r.url) if r.status >= 400 else None)
    page.goto(BASE, wait_until="domcontentloaded", timeout=45000)
    page.wait_for_selector("#btnStart", timeout=20000)
    page.fill("#studentName", "Asha")
    page.click("#btnStart")
    page.wait_for_function("document.body.dataset.screen === 'story'")
    page.wait_for_selector("#storyPassport")
    if name == "desktop":
        shot(page, "g7_desktop_story_passport.png")
    else:
        shot(page, "g7_mobile_story_passport.png")
    click_next(page)
    page.wait_for_function("document.body.dataset.screen === 'stop1'", timeout=8000)

    prefix = "g7_desktop_stop1" if name == "desktop" else ""
    wait_step(page, "Look around")
    if prefix:
        shot(page, "g7_desktop_stop1_look.png")
    expect_blocked(page, name)
    find_clues(page, name, "g7_mobile_stop1" if name == "mobile" else prefix)
    click_next(page)

    for stop in ["stop2", "stop3", "stop4", "stop5", "stop6"]:
        page.wait_for_function(f"document.body.dataset.screen === '{stop}'", timeout=8000)
        wait_step(page, "Look around")
        expect_blocked(page, name)
        find_clues(page, name, "")
        click_next(page)

    page.wait_for_function("document.body.dataset.screen === 'heritage'")
    expect_blocked(page, name)
    for i in range(4):
        page.locator(f'[data-sort="{i}"]').click(force=True)
        page.wait_for_timeout(80)
    click_next(page)

    for i in range(5):
        page.wait_for_function(f"document.body.dataset.screen === 'quiz{i}'")
        expect_blocked(page, name)
        answer = {"quiz0": "B", "quiz1": "C", "quiz2": "B", "quiz3": "B", "quiz4": "B"}[f"quiz{i}"]
        page.locator(f'[data-opt="{answer}"]').click(force=True)
        page.wait_for_selector("#qfb .qfb", timeout=4000)
        click_next(page)

    page.wait_for_function("document.body.dataset.screen === 'end'")
    text = page.locator(".cert").inner_text()
    for needle in ["Heritage Explorer", "Asha", "6/6", "5/5"]:
        if needle not in text:
            raise AssertionError(f"{name}: certificate missing {needle}: {text}")
    stamps = page.evaluate("window.__g7.state.stamps.filter(Boolean).length")
    clues = page.evaluate("Object.keys(window.__g7.state.seen).length")
    if stamps != 6 or clues != 18:
        raise AssertionError(f"{name}: stamps {stamps}, clues {clues}")
    if name == "desktop":
        shot(page, "g7_desktop_certificate.png")
    else:
        shot(page, "g7_mobile_certificate.png")
    audio_overlap(page)
    cues = page.evaluate(
        """() => (window.__g7audio || []).filter(ev => ev.ev === 'play' && String(ev.id).indexOf('cue_') === 0)"""
    )
    screens = [ev.get("screen") for ev in cues]
    expected = ["story", "stop1", "stop2", "stop3", "stop4", "stop5", "stop6", "heritage", "quiz0", "quiz1", "quiz2", "quiz3", "quiz4"]
    if screens != expected:
        raise AssertionError(f"{name}: cue screens {screens}")
    if any(screens.count(s) != 1 for s in expected):
        raise AssertionError(f"{name}: a screen played the Next cue more than once")
    if errors:
        raise AssertionError(f"{name}: console errors {errors}")
    if bad:
        raise AssertionError(f"{name}: failed requests {bad}")
    context.close()
    print("PASS", name)


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--use-gl=swiftshader", "--ignore-gpu-blocklist"])
        try:
            for name, viewport, mobile in VIEWPORTS:
                run_viewport(browser, name, viewport, mobile)
        finally:
            browser.close()
    print("ALL PASS", BASE)


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        import traceback
        traceback.print_exc()
        print("FAIL", exc)
        sys.exit(1)
