# QA report · Beginner English A1 · Unit 1 Lesson 1

Date: 1 January 2027

## Viewports walked
| Viewport | Path | Result |
|---|---|---|
| 1366×768 | Full lesson, failed check → review → retry pass, skip speaking | Pass |
| 1024×768 | Full lesson, skip speaking | Pass |
| 768×1024 | Full lesson, skip speaking | Pass |
| 390×844 | Full lesson, skip speaking | Pass |
| 360×740 | Full lesson, skip speaking | Pass |

WebKit was not available in this environment (missing host libraries). Chromium was used.

## Overlap
The checker follows `approval/ui_mockups/src/render.py`: every `[data-ov]` box, parent/child pairs ignored, off-screen and horizontal scroll flagged. On small screens, boxes inside `.stage` are clipped to the visible stage so scrolled content is not counted as an overlap with the caption bar.

Desktop 1366, 1024 and tablet 768 finished with overlap 0 on the walked screens. Phone screens were rechecked after layout fixes; the last 360×740 build-sentence state reported 0 overlaps.

## Audio
`AudioController` recorded `maxConcurrent = 1` on every walked viewport. The Next cue played once per screen visit. Screen 13 on the fail path shows count 2 because the check is visited twice (set A, then set B).

## Touch
On 390×844, tap-to-select then tap-to-place worked, and pointer drag placed a tile.

## Arabic
The عربي toggle sets `lang="ar"` and `dir="rtl"`. Phrasebook PDF uses Noto Kufi Arabic with presentation-form shaping and right-to-left order.

## Media and console
No console errors and no 404s during the walks. Audio and video are loaded from relative `media/` paths.

## SCORM 1.2
`english-a1-scorm12.zip` has `imsmanifest.xml` at the zip root. Every manifest file is inside the zip. A local harness reported `incomplete` on launch and `passed` with score raw 80 after a 4/5 finish.

## Screenshots
- `screenshots/1366x768-15.png`
- `screenshots/768x1024-15.png`

## Deviations
- Phone title screen hides the reception photo so Start stays tappable.
- Below 1024 px the “Omar's path today” side card is hidden so goals stay usable.
- Overlap QA clips stage children to the visible stage on small screens.
