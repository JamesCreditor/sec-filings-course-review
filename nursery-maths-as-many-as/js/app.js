import { createPond } from "./pond3d.js";

const stage = document.getElementById("stage");
const dotsEl = document.getElementById("dots");
const soundBtn = document.getElementById("soundBtn");
const ccBtn = document.getElementById("ccBtn");
const replayBtn = document.getElementById("replayBtn");

const SCREENS = ["start", "intro", "story", "contrast", "explore", "practice", "game", "check", "end"];
const state = {
  screen: "start", muted: false, cc: false, lastKey: "start",
  practice: 0, stars: 0, check: 0, answers: [null, null, null]
};

let LINES = {};
let pond = null;
let raf = 0;
let clock = 0;
let lastTs = 0;
const audio = new Audio();
let speakWait = null;

const PRACTICE = [
  { ducks: 2, pads: 2 },
  { ducks: 3, pads: 3 },
  { ducks: 4, pads: 4 }
];

function stopSpeak() {
  audio.pause();
  if (speakWait) { speakWait(); speakWait = null; }
}
function caption(text) {
  const cap = document.getElementById("caption");
  if (!cap) return;
  cap.hidden = !state.cc || !text;
  cap.textContent = text || "";
}
function speak(key) {
  state.lastKey = key;
  const text = LINES[key] || "";
  caption(text);
  stopSpeak();
  if (state.muted || !text) return Promise.resolve();
  audio.src = "audio/" + key + ".mp3";
  return new Promise((resolve) => {
    speakWait = resolve;
    audio.onended = () => { speakWait = null; resolve(); };
    audio.onerror = () => { speakWait = null; resolve(); };
    audio.play().catch(() => { speakWait = null; resolve(); });
  });
}
function sfx(name) {
  if (state.muted) return;
  const a = new Audio("audio/" + name + ".mp3");
  a.volume = 0.7;
  a.play().catch(() => {});
}
function quack() {
  sfx("sfx_quack");
  sfx("sfx_splash");
}

function save() {
  const data = JSON.stringify({ screen: state.screen, practice: state.practice, stars: state.stars, check: state.check, answers: state.answers });
  try { localStorage.setItem("nursery-as-many-as-l1", data); } catch (e) {}
  if (window.Scorm && Scorm.active()) {
    Scorm.set("cmi.suspend_data", data);
    Scorm.set("cmi.core.lesson_location", state.screen);
    Scorm.commit();
  }
}
function loadSave() {
  let raw = "";
  if (window.Scorm && Scorm.active()) raw = Scorm.get("cmi.suspend_data");
  if (!raw) { try { raw = localStorage.getItem("nursery-as-many-as-l1") || ""; } catch (e) {} }
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    if (d && d.screen && d.screen !== "start") Object.assign(state, d);
  } catch (e) {}
}

function stopPond() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  pond = null;
}
function startPond(canvas, sunset, framing) {
  stopPond();
  pond = createPond(canvas, { sunset: !!sunset, pixelRatio: 1.5, framing: framing || "play" });
  requestAnimationFrame(() => pond && pond.resize());
  lastTs = performance.now();
  const loop = (ts) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    clock += dt;
    if (pond) pond.update(clock, dt);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const ro = new ResizeObserver(() => pond && pond.resize());
  ro.observe(canvas);
}

function shell(html) {
  stopPond();
  stage.innerHTML = html + '<div class="caption" id="caption" hidden></div>';
  caption(LINES[state.lastKey] || "");
}
function go(screen) {
  state.screen = screen;
  save();
  render();
}
function renderDots() {
  const i = SCREENS.indexOf(state.screen);
  dotsEl.innerHTML = SCREENS.map((name, idx) => {
    const cls = idx < i ? "done" : idx === i ? "on" : "";
    return `<button class="dot ${cls}" type="button" data-screen="${name}" aria-label="Step ${idx + 1}"></button>`;
  }).join("");
  dotsEl.querySelectorAll(".dot").forEach((btn) => {
    btn.onclick = () => go(btn.getAttribute("data-screen"));
  });
}

function placeHits(kind) {
  if (!pond) return;
  const layer = stage.querySelector(".overlay-ui");
  if (!layer) return;
  pond.ducks.forEach((duck, i) => {
    const hit = layer.querySelector(`[data-duck="${i}"]`);
    if (!hit || duck.userData.held) return;
    const p = pond.project(duck);
    hit.style.left = p.x + "px";
    hit.style.top = p.y + "px";
  });
  pond.pads.forEach((pad, i) => {
    const hit = layer.querySelector(`[data-pad="${i}"]`);
    if (!hit) return;
    const p = pond.project(pad);
    hit.style.left = p.x + "px";
    hit.style.top = (p.y + 18) + "px";
  });
  requestAnimationFrame(() => placeHits(kind));
}

function renderStart() {
  shell(`<section class="screen gate">
    <img class="logo logo-title" src="assets/brand/classofone_logo.png" alt="">
    <div class="hero"><canvas class="pond-canvas" id="hero"></canvas></div>
    <h1>As many as</h1>
    <p>Tap, drag, and match.</p>
    <button class="bigbtn" id="startBtn" type="button">Start</button>
  </section>`);
  const canvas = document.getElementById("hero");
  startPond(canvas, false);
  pond.setCounts(3, 3);
  pond.ducks.forEach((d, i) => { d.position.set(pond.pads[i].position.x, 0.08, pond.pads[i].position.z); });
  document.getElementById("startBtn").onclick = () => { sfx("sfx_whoosh"); go("intro"); };
  speak("start");
}

function renderFilm(screen, src, key, next) {
  shell(`<section class="screen">
    <video class="film" id="film" src="${src}" playsinline muted>
      <track kind="captions" srclang="en" label="English" src="${src.replace(".mp4", ".vtt")}">
    </video>
    <div class="actions"><button class="bigbtn" id="filmNext" type="button">Next</button></div>
  </section>`);
  const film = document.getElementById("film");
  film.muted = true;
  film.play().catch(() => {});
  speak(key);
  const advance = () => go(next);
  film.onended = advance;
  document.getElementById("filmNext").onclick = advance;
}

function idleDucks(n) {
  const slots = pond.row(n, 1.55, 5.6);
  pond.ducks.forEach((duck, i) => {
    duck.position.set(slots[i][0], 0, slots[i][1]);
    duck.userData.homeX = slots[i][0];
    duck.userData.homeZ = slots[i][1];
    duck.userData.placed = false;
    duck.userData.face = 0.05;
  });
}

function renderExplore() {
  shell(`<section class="screen">
    <canvas class="pond-canvas" id="pond"></canvas>
    <div class="overlay-ui">
      <div class="banner">Tap a duck</div>
      ${[0,1,2].map((i) => `<button class="hit" data-duck="${i}" type="button" aria-label="Duck ${i+1}"></button>`).join("")}
      <div class="actions"><button class="bigbtn" id="exploreNext" type="button" hidden>Next</button></div>
    </div>
  </section>`);
  startPond(document.getElementById("pond"), false);
  pond.setCounts(3, 3);
  idleDucks(3);
  let counted = 0;
  stage.querySelectorAll("[data-duck]").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.duck);
      const duck = pond.ducks[i];
      if (duck.userData.placed) return;
      duck.userData.placed = true;
      const pad = pond.pads[counted];
      counted += 1;
      const sx = duck.position.x, sz = duck.position.z;
      const t0 = clock;
      duck.userData.lockedY = true;
      const hop = () => {
        const u = Math.min(1, (clock - t0) / 0.7);
        duck.position.x = sx + (pad.position.x - sx) * u;
        duck.position.z = sz + (pad.position.z - sz) * u;
        duck.position.y = Math.sin(u * Math.PI) * 0.55;
        if (u < 1) requestAnimationFrame(hop);
        else {
          duck.userData.lockedY = false;
          duck.position.y = 0.08;
          pond.splash(pad.position.x, pad.position.z);
          quack();
        }
      };
      hop();
      speak("n" + counted);
      if (counted === 3) document.getElementById("exploreNext").hidden = false;
    };
  });
  document.getElementById("exploreNext").onclick = () => go("practice");
  placeHits();
  speak("explore");
}

function bindDrag(onMatch) {
  const layer = stage.querySelector(".overlay-ui");
  layer.querySelectorAll("[data-duck]").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      const i = Number(btn.dataset.duck);
      const duck = pond.ducks[i];
      if (duck.userData.placed) return;
      duck.userData.held = true;
      btn.setPointerCapture(e.pointerId);
      sfx("sfx_tap");
      const move = (ev) => {
        const rect = pond.renderer.domElement.getBoundingClientRect();
        btn.style.left = (ev.clientX - rect.left) + "px";
        btn.style.top = (ev.clientY - rect.top) + "px";
        const hit = pond.screenToWater(ev.clientX, ev.clientY);
        if (hit) {
          duck.position.x = hit.x;
          duck.position.z = hit.z;
          duck.position.y = 0.42;
          duck.userData.lockedY = true;
        }
      };
      const up = (ev) => {
        btn.removeEventListener("pointermove", move);
        btn.removeEventListener("pointerup", up);
        duck.userData.held = false;
        duck.userData.lockedY = false;
        const rect = pond.renderer.domElement.getBoundingClientRect();
        const x = ev.clientX - rect.left;
        const y = ev.clientY - rect.top;
        const snap = window.innerWidth <= 700 ? 96 : 118;
        let landed = -1;
        let best = snap;
        pond.pads.forEach((pad, pi) => {
          if (pad.userData.full) return;
          const p = pond.project(pad);
          const dist = Math.hypot(x - p.x, y - p.y);
          if (dist < best) { best = dist; landed = pi; }
        });
        if (landed >= 0) {
          duck.userData.placed = true;
          pond.pads[landed].userData.full = true;
          duck.position.set(pond.pads[landed].position.x, 0.08, pond.pads[landed].position.z);
          pond.splash(duck.position.x, duck.position.z);
          quack();
          onMatch(landed, btn);
        } else {
          duck.userData.wobble = 0.8;
          duck.position.set(duck.userData.homeX, 0, duck.userData.homeZ);
          sfx("sfx_tap");
        }
      };
      btn.addEventListener("pointermove", move);
      btn.addEventListener("pointerup", up);
    });
  });
}

function renderPractice() {
  const round = PRACTICE[Math.min(state.practice, PRACTICE.length - 1)];
  shell(`<section class="screen">
    <canvas class="pond-canvas" id="pond"></canvas>
    <div class="overlay-ui">
      <div class="banner">Drag each duck to a pad</div>
      ${Array.from({length: round.ducks}, (_, i) => `<button class="hit" data-duck="${i}" type="button" aria-label="Duck"></button>`).join("")}
      ${Array.from({length: round.pads}, (_, i) => `<span class="hit pad" data-pad="${i}"></span>`).join("")}
      <div class="actions"><button class="bigbtn" id="practiceNext" type="button" hidden>Next</button></div>
    </div>
  </section>`);
  startPond(document.getElementById("pond"), false);
  pond.setCounts(round.ducks, round.pads);
  idleDucks(round.ducks);
  let matched = 0;
  bindDrag(() => {
    matched += 1;
    speak("matchok");
    if (matched === round.ducks) document.getElementById("practiceNext").hidden = false;
  });
  document.getElementById("practiceNext").onclick = () => {
    if (state.practice < PRACTICE.length - 1) { state.practice += 1; save(); renderPractice(); renderDots(); }
    else { state.practice = 0; go("game"); }
  };
  placeHits();
  speak("practice");
}

function starSVG(on) {
  return `<svg class="star ${on ? "on" : ""}" viewBox="0 0 48 48"><path d="M24 4 l6 13 14 1.6-10.4 9.4 3 13.8L24 35.2 11.4 41.8l3-13.8L4 18.6 18 17z" fill="#F6C945" stroke="#DA4E4F" stroke-width="1.6"/></svg>`;
}

function renderGame() {
  shell(`<section class="screen">
    <canvas class="pond-canvas" id="pond"></canvas>
    <div class="overlay-ui">
      <div class="stars" id="stars">${starSVG(state.stars>0)}${starSVG(state.stars>1)}${starSVG(state.stars>2)}</div>
      <div class="timer"><i id="bar"></i></div>
      <div class="banner" style="top:136px">Matching race with stars</div>
      ${[0,1,2].map((i) => `<button class="hit" data-duck="${i}" type="button" aria-label="Duck"></button>`).join("")}
      <div class="actions"><button class="bigbtn" id="gameNext" type="button" hidden>Next</button></div>
    </div>
  </section>`);
  startPond(document.getElementById("pond"), true);
  pond.setCounts(3, 3);
  const homes = pond.row(3, 1.55, 5.6);
  pond.ducks.forEach((duck, i) => {
    duck.position.set(-4.6, 0, 1.55);
    duck.userData.homeX = homes[i][0];
    duck.userData.homeZ = homes[i][1];
    duck.userData.face = -0.6;
    const started = performance.now() + i * 280;
    const swim = (now) => {
      if (!pond || duck.userData.held || duck.userData.placed) return;
      const u = Math.min(1, Math.max(0, (now - started) / 1100));
      duck.position.x = -4.6 + u * (homes[i][0] + 4.6);
      duck.position.z = 1.55;
      if (u < 1) requestAnimationFrame(swim);
    };
    requestAnimationFrame(swim);
  });
  let matched = 0;
  let left = 1;
  const bar = document.getElementById("bar");
  const tick = setInterval(() => {
    left -= 0.012;
    if (bar) bar.style.transform = "scaleX(" + Math.max(0.06, left) + ")";
    if (left <= 0) clearInterval(tick);
  }, 180);
  bindDrag((padIndex, btn) => {
    matched += 1;
    state.stars = matched;
    const stars = document.querySelectorAll("#stars .star");
    if (stars[matched - 1]) stars[matched - 1].classList.add("on");
    const fly = document.createElement("div");
    fly.className = "flystar";
    fly.innerHTML = starSVG(true);
    fly.style.left = btn.style.left;
    fly.style.top = btn.style.top;
    const tray = document.getElementById("stars").getBoundingClientRect();
    const stageBox = stage.getBoundingClientRect();
    fly.style.setProperty("--dx", (tray.left + tray.width / 2 - stageBox.left - parseFloat(btn.style.left)) + "px");
    fly.style.setProperty("--dy", (tray.top + tray.height / 2 - stageBox.top - parseFloat(btn.style.top)) + "px");
    stage.querySelector(".overlay-ui").appendChild(fly);
    sfx("sfx_star");
    speak("star");
    if (matched === 3) {
      clearInterval(tick);
      speak("racewon");
      document.getElementById("gameNext").hidden = false;
    }
  });
  document.getElementById("gameNext").onclick = () => go("check");
  placeHits();
  speak("game");
}

function cupIcon() {
  return '<span class="mini"><svg viewBox="0 0 64 64"><path d="M16 18 h28 l-4 28 h-20 z" fill="#DA4E4F"/><ellipse cx="30" cy="18" rx="14" ry="5" fill="#7EC8E3"/></svg></span>';
}
function saucerIcon() {
  return '<span class="mini"><svg viewBox="0 0 64 48"><ellipse cx="32" cy="26" rx="26" ry="10" fill="#FBE4E4"/><ellipse cx="32" cy="24" rx="16" ry="6" fill="#DA4E4F"/></svg></span>';
}

const CHECKS = [
  { key: "check1", prompt: 3, a: 3, b: 2, answer: "a", kind: "same" },
  { key: "check2", prompt: 2, a: 2, b: 1, answer: "b", kind: "not" },
  { key: "check3", prompt: 4, a: 3, b: 4, answer: "b", kind: "same" }
];

function padIcon() {
  return '<span class="mini"><svg viewBox="0 0 72 48"><ellipse cx="36" cy="26" rx="30" ry="16" fill="#F0A3A4"/><path d="M36 26 L58 16 A30 16 0 0 1 58 36 Z" fill="#FEF8F8"/><circle cx="30" cy="22" r="5" fill="#DA4E4F"/></svg></span>';
}

function renderCheck() {
  let idx = state.answers.findIndex((x) => x === null);
  if (idx < 0) idx = 2;
  state.check = idx;
  const q = CHECKS[idx];
  const label = q.kind === "not" ? "Tap the group that does not have as many" : "Tap the group that has as many as";
  shell(`<section class="screen">
    <canvas class="pond-canvas" id="pond"></canvas>
    <div class="overlay-ui">
      <div class="banner">${label}</div>
      <div class="check-wrap">
        <div class="choice-row">
          <button class="choice" data-pick="a" type="button" aria-label="Group A">${Array.from({length:q.a}, padIcon).join("")}</button>
          <button class="choice" data-pick="b" type="button" aria-label="Group B">${Array.from({length:q.b}, padIcon).join("")}</button>
        </div>
      </div>
    </div>
  </section>`);
  startPond(document.getElementById("pond"), false, "check");
  pond.setCounts(q.prompt, q.prompt);
  pond.pads.forEach((pad) => { pad.position.z = -0.85; });
  pond.ducks.forEach((d, i) => d.position.set(pond.pads[i].position.x, 0.08, pond.pads[i].position.z));
  stage.querySelectorAll(".choice").forEach((btn) => {
    btn.onclick = () => {
      const ok = btn.dataset.pick === q.answer;
      if (state.answers[idx] === null) {
        state.answers[idx] = ok;
        save();
      }
      if (ok) {
        btn.classList.add("ok");
        sfx("sfx_ok");
        speak("right").then(() => {
          if (idx < 2) renderCheck();
          else go("end");
        });
      } else {
        speak("again");
      }
    };
  });
  speak(q.key);
}

function renderEnd() {
  const score = state.answers.filter(Boolean).length;
  shell(`<section class="screen bye">
    <img class="logo logo-title" src="assets/brand/classofone_logo.png" alt="">
    <div class="sticker"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#DA4E4F"/><circle cx="60" cy="60" r="40" fill="#7EC8E3"/><path d="M60 28 l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="#F6C945"/></svg></div>
    <h1>You did it!</h1>
    <p>As many as sticker</p>
    <div class="hero"><canvas class="pond-canvas" id="hero"></canvas></div>
    <button class="bigbtn ghost" id="againBtn" type="button">Play again</button>
  </section>`);
  startPond(document.getElementById("hero"), false);
  pond.setCounts(3, 3);
  pond.ducks.forEach((d, i) => { d.position.set(pond.pads[i].position.x, 0.08, pond.pads[i].position.z); d.userData.wobble = 0; });
  sfx("sfx_cheer");
  speak("bye").then(() => {
    if (window.Scorm) Scorm.finish(score, 3);
  });
  document.getElementById("againBtn").onclick = () => {
    state.answers = [null, null, null];
    state.stars = 0;
    state.practice = 0;
    try { localStorage.removeItem("nursery-as-many-as-l1"); } catch (e) {}
    go("start");
  };
}

function render() {
  renderDots();
  if (state.screen === "start") renderStart();
  else if (state.screen === "intro") renderFilm("intro", "video/intro.mp4", "intro", "story");
  else if (state.screen === "story") renderFilm("story", "video/story.mp4", "story", "contrast");
  else if (state.screen === "contrast") renderFilm("contrast", "video/contrast.mp4", "contrast", "explore");
  else if (state.screen === "explore") renderExplore();
  else if (state.screen === "practice") renderPractice();
  else if (state.screen === "game") renderGame();
  else if (state.screen === "check") renderCheck();
  else renderEnd();
}

soundBtn.onclick = () => {
  state.muted = !state.muted;
  soundBtn.setAttribute("aria-pressed", state.muted ? "false" : "true");
  if (state.muted) stopSpeak();
  else speak(state.lastKey);
};
ccBtn.onclick = () => {
  state.cc = !state.cc;
  ccBtn.setAttribute("aria-pressed", state.cc ? "true" : "false");
  caption(LINES[state.lastKey] || "");
};
replayBtn.onclick = () => {
  const film = document.getElementById("film");
  if (film) { film.currentTime = 0; film.play().catch(() => {}); }
  speak(state.lastKey);
};

const wanted = new URLSearchParams(location.search).get("screen");
if (SCREENS.includes(wanted)) state.screen = wanted;

fetch("audio/lines.json").then((r) => r.json()).then((j) => {
  LINES = j;
  if (window.Scorm) Scorm.init();
  if (!wanted) loadSave();
  render();
}).catch(() => render());

window.Lesson = { go, state };
