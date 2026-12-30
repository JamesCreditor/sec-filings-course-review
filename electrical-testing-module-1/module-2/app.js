// Module 2: Test Instruments
import './bench.js'; import { Stage } from './shared/stage.js'; import { lines, dur } from './data.js';
import { startModule, bare } from './shared/kit.js'; import { t21 } from './t21.js'; import { t22 } from './t22.js'; import { t23 } from './t23.js'; import { mtest } from './mtest.js';
import { REVIEW } from './shared/gate.js';
let m1 = {}; try { m1 = JSON.parse(localStorage.getItem('etm-m1') || '{}'); } catch { m1 = {}; }
if (!REVIEW && !m1.done?.mt?.mt0) {
  document.body.className = 'sheet home';
  document.querySelector('#cap').textContent = 'Module 2 is locked';
  document.querySelector('#body').innerHTML = '<p>Finish Module 1 and pass its module test first. Reviewers can add ?review=1 to the address.</p><p><a class="mod" href="../">Open Module 1</a></p>';
} else {

let stage; try { stage = new Stage(document.querySelector('#c')); } catch (e) { console.warn(e); }
const cards = [[t21, 'Multimeters', 'Set up, read and trust a meter'], [t22, 'Clamp meters', 'Read current without opening a circuit'], [t23, 'Insulation and continuity', 'Prove a cable is safe to use'], [mtest, 'Module test', 'Ten questions, eight to pass']];
startModule({ stage, lines, dur, store: 'etm-m2', title: 'Test Instruments', sub: 'Module 2 of Electrical Testing and Measurement. Meters, clamps and cable tests.', cards, cover: c => { c.show(null); c.stage.m.disp.show('3.17', 'V=', true); c.set({ ...bare, meter: true, bench: false, frame: 'hero', dial: 5, red: 'V', blk: 'COM', leads: true, leadsRest: 'down' }); } });
}
