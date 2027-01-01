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

## Retest
Local Chromium skip walk at 1366×768 completed with no page errors, max 1 media sound, no raw caption tags, and no overlap, off-screen, horizontal-scroll, or clipped-text findings.

Live walks are recorded below after the review-preview publish.

## Deviations
- Phone title photo stays hidden so Start remains tappable.
- Below 1024 px the path side card stays hidden.
- Overlap checks clip stage children to the visible stage.
- XSD files are not bundled; the manifest still declares SCORM 1.2.
