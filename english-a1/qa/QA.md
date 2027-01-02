# QA report · Beginner English A1 · Unit 1 Lesson 1

Date: 1 January 2027

The first QA report said the lesson passed. An independent live review then found critical, high, and medium bugs. That earlier report was not accurate. This report records the retest after those fixes.

## What the first report missed
- Phrasebook PDF Arabic was blank because presentation-form glyphs were missing from the embedded font.
- Phone clips on screens 02, 07 and 09 had zero height.
- Changing a setting during a clip could leave the screen stuck.
- Captions showed raw WebVTT `<v>` tags.
- Desktop mouse drag did not place tiles.
- Screen 11 could play the name and the phrase at the same time.

## Fixes
The tested patch was applied, then reviewed and extended:
- PDF Arabic is drawn on a canvas with Noto Kufi Arabic, right to left, and embedded as an image.
- Clips keep a 16:9 box on phone and tablet.
- A playing clip is moved across re-renders and resumed if the browser paused it. Stopping a clip resolves its waiter so the screen is not stuck.
- Caption text strips VTT tags. The last caption is restored after re-render.
- Tiles no longer use native HTML drag. Pointer drag moves the tile and places it.
- Replay plays the last spoken line. Back keeps Next open on a finished screen.
- Menu opens as a stage panel. Trainer and overview pages no longer scroll sideways.
- At 360×740, screen 08 shows the slots and the tiles together.
- Finish shows “Lesson complete. You can close this window.”

## Live retest
`walk.py` skip walks against https://jamescreditor.github.io/sec-filings-course-review/english-a1/ :

| Viewport | Result |
|---|---|
| 1366×768, mouse drag on screen 08 | Pass. max sound 1, no layout findings, no raw VTT tags |
| 1024×768 | Pass. max sound 1, no layout findings |
| 768×1024 | Pass. max sound 1, no layout findings |
| 390×844 | Pass after the caption and slot fix. max sound 1, no layout findings |
| 360×740 | First live walk found a clipped caption and slot 4 past the right edge. After the fix, the walk passed with no layout findings |

The 1366 walk used drag to build Omar's sentence. Phrasebook and certificate PDFs downloaded.

## Follow-up, 2 January 2027
Screen 14 at 360×740 clipped the review cards below the stage, and the stage did not scroll. The stage now scrolls on short viewports, and the three review steps stay inside the card. The same scroll check covers 320×640, including the match screen. In the phrasebook PDF, a Latin name inside an Arabic line now uses Inter/Poppins with the Arabic font. On a 360 px phone the phrasebook panel stacks, so the download card stays inside the screen.

Live `walk.py` after merge `4c9fcd4`: fail path at 360×740 and 390×844, and pass path at 1366×768. Each walk finished with no page errors, max one sound, no media overlaps, and no layout findings. The 360×740 review card was reachable by scrolling the stage, and step 3 stayed inside the card. The downloaded phrasebook, rendered with `pdftoppm`, shows `Abdullah` in a sans-serif face beside the Arabic.

## Deviations
- Phone title photo stays hidden so Start remains tappable.
- Below 1024 px the path side card stays hidden.
- Overlap checks clip stage children to the visible stage.
- XSD files are not bundled; the manifest still declares SCORM 1.2.
