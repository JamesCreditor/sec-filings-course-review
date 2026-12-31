"""Walk the lesson on desktop and mobile and check Next gates plus certificate counts."""
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get(
    "G7_BASE",
    "https://jamescreditor.github.io/sec-filings-course-review/grade7-qutub-minar-vr/",
)
VIEWPORTS = [
    ("desktop", {"width": 1366, "height": 768}, False),
    ("mobile", {"width": 390, "height": 844}, True),
]


def screen(page):
    return page.evaluate("document.body.dataset.screen")


def click_next(page):
    page.locator("#next").click(force=True)
    page.wait_for_timeout(250)


def expect_blocked(page, name):
    before = screen(page)
    click_next(page)
    after = screen(page)
    if after != before:
        raise AssertionError(f"{name}: Next left {before} for {after} before the task was done")
    blocked = page.locator("#next").get_attribute("data-blocked")
    if blocked != "1":
        raise AssertionError(f"{name}: Next was not marked blocked on {before}")


def case1_point(page):
    page.wait_for_function(
        """() => {
          const lens = document.getElementById('lensFollow');
          if (!lens || lens.hidden) return false;
          const r = lens.getBoundingClientRect();
          return r.width > 40 && r.y > 40;
        }""",
        timeout=8000,
    )
    box = page.locator("#lensFollow").bounding_box()
    return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2


def solve_case1(page, point):
    page.mouse.click(point[0], point[1])
    page.wait_for_function("window.__g7.state.cases[0] === true", timeout=5000)


def solve_case2(page):
    page.wait_for_selector("#photo.on", timeout=8000)
    page.wait_for_timeout(400)
    box = page.locator("#photoMove").bounding_box()
    if not box:
        raise AssertionError("case 2 photo is not visible")
    page.mouse.click(box["x"] + box["width"] * 0.24, box["y"] + box["height"] * 0.48)
    page.wait_for_function("window.__g7.state.cases[1] === true", timeout=5000)


def run_viewport(browser, name, viewport, mobile):
    context = browser.new_context(
        viewport=viewport,
        is_mobile=mobile,
        has_touch=mobile,
    )
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(BASE, wait_until="domcontentloaded", timeout=45000)
    page.wait_for_selector("#btnStart", timeout=20000)

    if mobile:
        card = page.locator(".titlecard").bounding_box()
        if not card or card["y"] < viewport["height"] * 0.48:
            raise AssertionError(f"{name}: title card covers the minaret, top={None if not card else card['y']}")
        if card["height"] > viewport["height"] * 0.42:
            raise AssertionError(f"{name}: title card is too tall ({card['height']})")

    page.fill("#studentName", "Asha")
    page.click("#btnStart")
    page.wait_for_function("document.body.dataset.screen === 'story'")

    for _ in range(5):
        click_next(page)
    page.wait_for_function("document.body.dataset.screen === 'stop1'")

    for stop in ["stop1", "stop2"]:
        if screen(page) != stop:
            raise AssertionError(f"{name}: expected {stop}, got {screen(page)}")
        click_next(page)

    if screen(page) != "case1":
        raise AssertionError(f"{name}: expected case1, got {screen(page)}")
    page.wait_for_timeout(800)
    target = case1_point(page)
    expect_blocked(page, name)
    solve_case1(page, target)
    click_next(page)
    if screen(page) != "stop3":
        raise AssertionError(f"{name}: case 1 did not continue, got {screen(page)}")

    for stop in ["stop3", "stop4", "stop5", "stop6"]:
        if screen(page) != stop:
            raise AssertionError(f"{name}: expected {stop}, got {screen(page)}")
        click_next(page)

    if screen(page) != "case2":
        raise AssertionError(f"{name}: expected case2, got {screen(page)}")
    page.wait_for_timeout(600)
    expect_blocked(page, name)
    solve_case2(page)
    click_next(page)
    if screen(page) != "heritage":
        raise AssertionError(f"{name}: case 2 did not continue, got {screen(page)}")

    expect_blocked(page, name)
    for i in range(4):
        page.locator(f'[data-sort="{i}"]').click(force=True)
        page.wait_for_timeout(120)
        if i < 3:
            expect_blocked(page, name)
    click_next(page)
    if screen(page) != "quiz0":
        raise AssertionError(f"{name}: heritage did not continue, got {screen(page)}")

    for i in range(5):
        expect_blocked(page, name)
        page.locator("[data-opt]").first.click(force=True)
        page.wait_for_selector("#qfb .qfb", timeout=4000)
        click_next(page)

    if screen(page) != "end":
        raise AssertionError(f"{name}: expected certificate, got {screen(page)}")
    text = page.locator(".cert").inner_text()
    for needle in ["Heritage Explorer", "Asha", "6/6", "2/2"]:
        if needle not in text:
            raise AssertionError(f"{name}: certificate missing {needle!r} in {text!r}")
    quiz = page.evaluate("window.__g7.state.quiz.filter(Boolean).length")
    if quiz != 5:
        raise AssertionError(f"{name}: quiz answers recorded {quiz}/5")
    if "0/6" in text or "0/2" in text:
        raise AssertionError(f"{name}: certificate still shows empty counts: {text!r}")
    if errors:
        raise AssertionError(f"{name}: page errors {errors}")
    context.close()
    print(f"PASS {name}")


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
