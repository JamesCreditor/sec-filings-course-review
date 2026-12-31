(function () {
  const FILMS = [
    { file: "assets/films/scene1_morning_pond_1080p.mp4", vtt: "assets/films/scene1_morning_pond.vtt", title: "Morning at the pond" },
    { file: "assets/films/scene2_one_pad_each_1080p.mp4", vtt: "assets/films/scene2_one_pad_each.vtt", title: "One pad each" },
    { file: "assets/films/scene3_uh_oh_puddle_1080p.mp4", vtt: "assets/films/scene3_uh_oh_puddle.vtt", title: "Uh-oh, Puddle!" },
    { file: "assets/films/scene4_find_one_more_1080p.mp4", vtt: "assets/films/scene4_find_one_more.vtt", title: "Let's find one more!" },
    { file: "assets/films/scene5_as_many_as_1080p.mp4", vtt: "assets/films/scene5_as_many_as.vtt", title: "As many as!" },
    { file: "assets/films/scene6_lily_pad_picnic_1080p.mp4", vtt: "assets/films/scene6_lily_pad_picnic.vtt", title: "The lily pad picnic" }
  ];
  const STONES = ["story", "explore", "practice", "game", "check", "end"];
  const DUCKS = ["pip", "pop", "puddle"];
  const ART = "assets/art/sprites/";
  const SAVE_KEY = "nursery-lily-picnic";

  const stage = document.getElementById("stage");
  const stonesEl = document.getElementById("stones");
  const soundBtn = document.getElementById("soundBtn");
  const ccBtn = document.getElementById("ccBtn");
  const replayBtn = document.getElementById("replayBtn");
  const teacherBtn = document.getElementById("teacherBtn");
  const teacherMenu = document.getElementById("teacherMenu");
  const params = new URLSearchParams(location.search);
  const classMode = params.get("class") === "1";
  if (classMode) document.body.classList.add("class-mode");

  const state = {
    screen: "start",
    scene: 0,
    muted: false,
    cc: true,
    practice: 0,
    gameSet: 0,
    stars: 0,
    check: 0,
    answers: [null, null, null],
    tries: [0, 0, 0],
    unlocked: false
  };

  let prompts = {};
  let promptText = "";
  let cues = [];
  const voice = new Audio();
  voice.preload = "auto";
  let voiceToken = 0;
  let voicePlaying = false;
  let voiceWaiters = [];
  let idleTimer = 0;
  let idleCount = 0;
  let hintEl = null;
  let screenToken = 0;
  let locked = false;
  let lastTapAt = 0;
  let sfxNode = null;
  let pendingSave = null;

  function sprite(name) { return ART + name + ".webp"; }
  function duckImg(who, mood) { return sprite(who + "_" + (mood || "idle")); }

  function caption(text) {
    const cap = document.getElementById("caption");
    if (!cap) return;
    cap.hidden = !state.cc || !text;
    cap.textContent = text || "";
  }

  function voiceIsPlaying() {
    return voicePlaying && !voice.paused && !voice.ended;
  }

  function stopVoice() {
    voiceToken += 1;
    voicePlaying = false;
    voice.onended = null;
    voice.onerror = null;
    voice.pause();
    try { voice.currentTime = 0; } catch (e) {}
    const waiters = voiceWaiters;
    voiceWaiters = [];
    waiters.forEach(function (fn) { fn(); });
  }

  function stopFilm() {
    const film = document.getElementById("film");
    if (!film) return;
    film.onended = null;
    film.onerror = null;
    film.ontimeupdate = null;
    film.pause();
  }

  function speak(id, opts) {
    opts = opts || {};
    const item = prompts[id];
    promptText = item ? item.text : "";
    caption(promptText);
    stopVoice();
    clearIdle();
    if (state.muted || !item) {
      if (!opts.idle) scheduleIdle();
      return Promise.resolve();
    }
    const token = voiceToken;
    voicePlaying = true;
    voice.src = item.file;
    return new Promise(function (resolve) {
      let settled = false;
      let guard = 0;
      function done() {
        if (settled) return;
        settled = true;
        if (guard) clearTimeout(guard);
        if (token === voiceToken) {
          voicePlaying = false;
          voice.onended = null;
          voice.onerror = null;
          if (!opts.idle) scheduleIdle();
          else if (idleCount < 2) scheduleIdle();
        }
        resolve();
      }
      voiceWaiters.push(done);
      voice.onended = done;
      voice.onerror = done;
      const waitMs = Math.round(((item.duration_s || 12) + 2) * 1000);
      guard = setTimeout(function () {
        if (token === voiceToken) {
          try { voice.pause(); } catch (e) {}
        }
        done();
      }, waitMs);
      voice.play().catch(done);
    });
  }

  function sfx(name) {
    if (state.muted) return;
    if (sfxNode) {
      sfxNode.pause();
      sfxNode = null;
    }
    const a = new Audio("assets/sfx/" + name + ".mp3");
    a.volume = voiceIsPlaying() ? 0.35 : 0.55;
    sfxNode = a;
    a.play().catch(function () {});
  }

  function praise() {
    const ids = ["praise_1", "praise_2", "praise_3", "praise_4", "praise_5"];
    return speak(ids[Math.floor(Math.random() * ids.length)]);
  }
  function retryLine() {
    const ids = ["retry_1", "retry_2", "retry_3"];
    return speak(ids[Math.floor(Math.random() * ids.length)]);
  }

  function save() {
    const data = JSON.stringify({
      screen: state.screen, scene: state.scene, practice: state.practice,
      gameSet: state.gameSet, stars: state.stars, check: state.check,
      answers: state.answers, tries: state.tries
    });
    try { localStorage.setItem(SAVE_KEY, data); } catch (e) {}
    if (window.Scorm && Scorm.active()) {
      Scorm.set("cmi.suspend_data", data);
      Scorm.set("cmi.core.lesson_location", state.screen);
      Scorm.commit();
    }
  }

  function readSave() {
    let raw = "";
    if (window.Scorm && Scorm.active()) raw = Scorm.get("cmi.suspend_data");
    if (!raw) { try { raw = localStorage.getItem(SAVE_KEY) || ""; } catch (e) {} }
    if (!raw) return null;
    try {
      const d = JSON.parse(raw);
      if (!d || !d.screen || d.screen === "start") return null;
      if (["story", "explore", "practice", "game", "check", "end"].indexOf(d.screen) < 0) return null;
      return d;
    } catch (e) { return null; }
  }

  function clearSave() {
    pendingSave = null;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    if (window.Scorm && Scorm.active()) {
      Scorm.set("cmi.suspend_data", "");
      Scorm.set("cmi.core.lesson_location", "start");
      Scorm.commit();
    }
  }

  function applySave(d) {
    state.screen = d.screen;
    state.scene = Math.max(0, Math.min(5, Number(d.scene) || 0));
    state.practice = Math.max(0, Math.min(2, Number(d.practice) || 0));
    state.gameSet = Math.max(0, Math.min(3, Number(d.gameSet) || 0));
    state.stars = Math.max(0, Math.min(4, Number(d.stars) || 0));
    state.check = Math.max(0, Math.min(2, Number(d.check) || 0));
    state.answers = Array.isArray(d.answers) && d.answers.length === 3 ? d.answers.slice() : [null, null, null];
    state.tries = Array.isArray(d.tries) && d.tries.length === 3 ? d.tries.slice() : [0, 0, 0];
    state.unlocked = true;
  }

  function resetProgress() {
    state.screen = "start";
    state.scene = 0;
    state.practice = 0;
    state.gameSet = 0;
    state.stars = 0;
    state.check = 0;
    state.answers = [null, null, null];
    state.tries = [0, 0, 0];
    clearSave();
  }

  function renderStones() {
    const idx = STONES.indexOf(state.screen === "start" ? "" : state.screen);
    const active = Math.max(0, idx);
    stonesEl.innerHTML = STONES.map(function (_, i) {
      const cls = i < idx ? "done" : i === idx ? "on" : "";
      const frog = i === active ? '<img class="tiko-hop" alt="" src="' + sprite("tiko_idle") + '">' : "";
      return '<span class="stone-slot">' + frog + '<span class="stone ' + cls + '"></span></span>';
    }).join("");
  }

  function removeHint() {
    if (hintEl) hintEl.remove();
    hintEl = null;
  }

  function shell(html) {
    screenToken += 1;
    locked = false;
    stopVoice();
    stopFilm();
    clearIdle();
    idleCount = 0;
    removeHint();
    stage.innerHTML = html + '<div class="caption" id="caption" hidden></div>';
    caption(promptText);
    return screenToken;
  }

  function go(screen) {
    stopVoice();
    stopFilm();
    clearIdle();
    removeHint();
    locked = false;
    state.screen = screen;
    save();
    render();
  }

  function scheduleIdle() {
    clearIdle();
    if (["explore", "practice", "game", "check"].indexOf(state.screen) < 0) return;
    if (idleCount >= 2) return;
    const token = screenToken;
    idleTimer = setTimeout(function () {
      if (token !== screenToken) return;
      if (voiceIsPlaying() || locked) { scheduleIdle(); return; }
      idleCount += 1;
      speak("idle_reprompt", { idle: true });
      showHint();
    }, 6000);
  }
  function clearIdle() { if (idleTimer) clearTimeout(idleTimer); idleTimer = 0; }

  function showHint() {
    const target = stage.querySelector("[data-hint]");
    if (!target) return;
    removeHint();
    hintEl = document.createElement("div");
    hintEl.className = "hand";
    hintEl.innerHTML = '<svg viewBox="0 0 64 64"><path d="M28 8c0-3 5-3 5 0v20h2V14c0-3 5-3 5 0v16h2V18c0-3 5-3 5 0v20c0 12-8 18-16 18-9 0-15-7-15-16V28c0-3 5-3 5 0v8h2V8z" fill="#fff" stroke="#DA4E4F" stroke-width="2"/></svg>';
    const box = target.getBoundingClientRect();
    const host = stage.getBoundingClientRect();
    hintEl.style.left = (box.left - host.left + box.width * 0.55) + "px";
    hintEl.style.top = (box.top - host.top + box.height * 0.35) + "px";
    stage.appendChild(hintEl);
  }

  function setHint(el) {
    stage.querySelectorAll("[data-hint]").forEach(function (node) { node.removeAttribute("data-hint"); });
    if (el) el.dataset.hint = "1";
  }

  function debounceTap() {
    const now = Date.now();
    if (now - lastTapAt < 420) return true;
    lastTapAt = now;
    return false;
  }

  function splashAt(el) {
    const host = stage.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("i");
      s.className = "splash";
      s.style.left = (box.left - host.left + box.width / 2) + "px";
      s.style.top = (box.top - host.top + box.height * 0.45) + "px";
      s.style.setProperty("--dx", ((i - 2.5) * 14) + "px");
      s.style.setProperty("--dy", (-18 - (i % 3) * 10) + "px");
      stage.appendChild(s);
      setTimeout(function () { s.remove(); }, 520);
    }
  }
  function sparkleAt(el) {
    const host = stage.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    for (let i = 0; i < 8; i++) {
      const s = document.createElement("i");
      s.className = "spark";
      s.style.left = (box.left - host.left + box.width / 2) + "px";
      s.style.top = (box.top - host.top + box.height / 2) + "px";
      s.style.setProperty("--dx", (Math.cos(i) * 46) + "px");
      s.style.setProperty("--dy", (Math.sin(i * 1.7) * 36) + "px");
      stage.appendChild(s);
      setTimeout(function () { s.remove(); }, 650);
    }
  }

  function place(el, xPct, yPct, widthPx) {
    el.style.left = xPct + "%";
    el.style.top = yPct + "%";
    el.style.width = widthPx + "px";
  }
  function duckWidth(who) {
    const mobile = window.innerWidth <= 700;
    const base = mobile ? Math.max(98, window.innerWidth * 0.25) : 132;
    return who === "puddle" ? Math.round(base * 0.85) : base;
  }
  function padWidth() {
    return window.innerWidth <= 700 ? Math.max(118, window.innerWidth * 0.30) : 168;
  }
  function itemWidth() {
    return window.innerWidth <= 700 ? Math.max(96, window.innerWidth * 0.25) : 110;
  }

  function makeDuck(who, mood) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sprite bob";
    btn.dataset.who = who;
    btn.setAttribute("aria-label", who);
    btn.innerHTML = '<img alt="" src="' + duckImg(who, mood) + '">';
    btn.style.width = duckWidth(who) + "px";
    return btn;
  }
  function makePad() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sprite pad";
    btn.setAttribute("aria-label", "Lily pad");
    btn.innerHTML = '<img alt="" src="' + sprite("lily_pad") + '">';
    btn.style.width = padWidth() + "px";
    return btn;
  }

  function layoutRow(count, y) {
    const mobile = window.innerWidth <= 700;
    if (mobile && count > 2) {
      const span = 64;
      const start = 50 - span / 2;
      return Array.from({ length: count }, function (_, i) {
        return [start + (span * i) / (count - 1), y];
      });
    }
    const span = mobile ? 56 : 62;
    const start = 50 - span / 2;
    const xs = [];
    for (let i = 0; i < count; i++) xs.push([count === 1 ? 50 : start + (span * i) / (count - 1), y]);
    return xs;
  }

  function nextButton(id) {
    return '<button class="nextbtn soft" id="' + id + '" type="button">Next</button>';
  }
  function markNextReady(id) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.remove("soft");
    btn.classList.add("ready");
  }

  function renderStart() {
    const resume = pendingSave;
    shell('<section class="screen start-card">' +
      '<img class="plate" alt="" src="assets/art/backgrounds/bg_practice_pond_1920x1080.jpg">' +
      '<div class="hero-row pads">' +
      '<span class="hero-duck"><img alt="" src="' + sprite("lily_pad") + '"><img alt="" src="' + duckImg("pip") + '"></span>' +
      '<span class="hero-duck"><img alt="" src="' + sprite("lily_pad") + '"><img alt="" src="' + duckImg("pop") + '"></span>' +
      '<span class="hero-duck puddle"><img alt="" src="' + sprite("lily_pad") + '"><img alt="" src="' + duckImg("puddle") + '"></span>' +
      '<img class="tiko-hero" alt="" src="' + sprite("tiko_idle") + '">' +
      "</div><h1>As many as</h1><p>Pip, Pop and Puddle</p>" +
      '<button class="playbtn" id="playBtn" type="button" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>' +
      (resume ? '<div class="resume-row"><button class="textbtn" id="continueBtn" type="button">Continue</button><button class="textbtn" id="startAgainBtn" type="button">Start again</button></div>' : "") +
      "</section>");
    document.getElementById("playBtn").onclick = function () {
      if (debounceTap()) return;
      state.unlocked = true;
      state.scene = 0;
      state.practice = 0;
      state.gameSet = 0;
      state.stars = 0;
      state.check = 0;
      state.answers = [null, null, null];
      state.tries = [0, 0, 0];
      pendingSave = null;
      go("story");
    };
    const cont = document.getElementById("continueBtn");
    if (cont) {
      cont.onclick = function () {
        if (!pendingSave) return;
        applySave(pendingSave);
        pendingSave = null;
        render();
      };
    }
    const again = document.getElementById("startAgainBtn");
    if (again) {
      again.onclick = function () {
        resetProgress();
        state.unlocked = true;
        render();
      };
    }
    caption(prompts.start_welcome ? prompts.start_welcome.text : "Tap play!");
    promptText = prompts.start_welcome ? prompts.start_welcome.text : "";
  }

  function parseVtt(text) {
    const out = [];
    const blocks = text.replace(/\r/g, "").split("\n\n");
    blocks.forEach(function (block) {
      const lines = block.split("\n").filter(Boolean);
      const time = lines.find(function (l) { return l.indexOf("-->") >= 0; });
      if (!time) return;
      const parts = time.split("-->");
      const body = lines.slice(lines.indexOf(time) + 1).join(" ");
      out.push({ start: vttTime(parts[0]), end: vttTime(parts[1]), text: body });
    });
    return out;
  }
  function vttTime(s) {
    const p = s.trim().split(":");
    if (p.length === 3) return (+p[0]) * 3600 + (+p[1]) * 60 + parseFloat(p[2]);
    return (+p[0]) * 60 + parseFloat(p[1]);
  }

  function renderStory() {
    const film = FILMS[state.scene] || FILMS[0];
    const token = shell('<section class="screen story-screen">' +
      '<div class="film-frame">' +
      '<video class="film" id="film" playsinline webkit-playsinline preload="auto" src="' + film.file + '"></video>' +
      '<div class="player">' +
      '<button class="roundbtn light" id="storyReplay" type="button" aria-label="Replay"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg></button>' +
      '<button class="roundbtn" id="storyPause" type="button" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12"/></svg></button>' +
      '<button class="roundbtn" id="storyNext" type="button" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
      "</div></div></section>");
    placeStoryChrome();
    const video = document.getElementById("film");
    video.muted = state.muted || !state.unlocked;
    video.playsInline = true;
    fetch(film.vtt).then(function (r) { return r.text(); }).then(function (t) {
      if (token !== screenToken) return;
      cues = parseVtt(t);
    });
    let advanced = false;
    const advance = function () {
      if (advanced || token !== screenToken || state.screen !== "story" || !video.isConnected) return;
      advanced = true;
      video.ontimeupdate = null;
      video.onended = null;
      video.onerror = null;
      if (state.scene < FILMS.length - 1) { state.scene += 1; save(); renderStory(); renderStones(); }
      else go("explore");
    };
    video.ontimeupdate = function () {
      if (token !== screenToken || state.screen !== "story" || !video.isConnected) return;
      const cue = cues.find(function (c) { return video.currentTime >= c.start && video.currentTime <= c.end; });
      promptText = cue ? cue.text : "";
      caption(promptText);
      if (video.duration && video.currentTime >= video.duration - 0.2 && !video.paused) advance();
    };
    video.onended = advance;
    video.onerror = function () { advance(); };
    video.play().catch(function () {});
    document.getElementById("storyReplay").onclick = function () {
      if (debounceTap()) return;
      video.currentTime = 0;
      video.play().catch(function () {});
    };
    document.getElementById("storyPause").onclick = function () {
      if (video.paused) video.play().catch(function () {});
      else video.pause();
    };
    document.getElementById("storyNext").onclick = function () {
      if (debounceTap()) return;
      advance();
    };
    const nextFilm = FILMS[state.scene + 1];
    if (nextFilm) { const pre = document.createElement("link"); pre.rel = "preload"; pre.as = "video"; pre.href = nextFilm.file; document.head.appendChild(pre); }
  }

  function pondWorld(bg) {
    return '<section class="screen"><img class="plate" alt="" src="' + bg + '"><div class="world" id="world"></div></section>';
  }

  function exploreLayout() {
    const mobile = window.innerWidth <= 700;
    if (mobile) {
      return {
        ducks: [[22, 78], [50, 82], [76, 78]],
        pads: [[22, 36], [50, 42], [78, 36]]
      };
    }
    return {
      ducks: [[14, 74], [28, 82], [16, 92]],
      pads: [[62, 40], [80, 50], [66, 64]]
    };
  }

  function renderExplore() {
    const token = shell(pondWorld("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg") + nextButton("exploreNext"));
    const world = document.getElementById("world");
    const layout = exploreLayout();
    const ducks = [];
    const pads = [];
    let phase = "ducks";
    const tappedDucks = {};
    let padCount = 0;

    DUCKS.forEach(function (who, i) {
      const duck = makeDuck(who, "idle");
      place(duck, layout.ducks[i][0], layout.ducks[i][1], duckWidth(who));
      if (i === 0) duck.dataset.hint = "1";
      world.appendChild(duck);
      ducks.push(duck);
      duck.onclick = function () {
        if (locked || debounceTap() || phase !== "ducks" || tappedDucks[who]) return;
        tappedDucks[who] = true;
        duck.classList.remove("bob");
        duck.classList.add("wiggle", "happy", "hop");
        duck.querySelector("img").src = duckImg(who, "happy");
        const tag = document.createElement("span");
        tag.className = "name-tag";
        tag.textContent = who.charAt(0).toUpperCase() + who.slice(1);
        duck.appendChild(tag);
        sfx("quack");
        locked = true;
        const nextDuck = ducks.find(function (d) { return !tappedDucks[d.dataset.who]; });
        setHint(nextDuck || null);
        speak("name_" + who).then(function () {
          if (token !== screenToken) return;
          locked = false;
          if (DUCKS.every(function (name) { return tappedDucks[name]; })) {
            phase = "pads";
            setHint(pads[0]);
            locked = true;
            speak("explore_pads").then(function () {
              if (token !== screenToken) return;
              locked = false;
              showHint();
            });
          } else showHint();
        });
      };
    });

    layout.pads.forEach(function (pos, i) {
      const pad = makePad();
      place(pad, pos[0], pos[1], padWidth());
      world.appendChild(pad);
      pads.push(pad);
      pad.onclick = function () {
        if (locked || debounceTap() || phase !== "pads" || pad.dataset.counted === "1") return;
        pad.dataset.counted = "1";
        padCount += 1;
        pad.classList.add("wobble", "glow");
        const badge = document.createElement("span");
        badge.className = "pad-badge";
        badge.textContent = String(padCount);
        pad.appendChild(badge);
        sfx("splash");
        splashAt(pad);
        locked = true;
        const nextPad = pads.find(function (p) { return p.dataset.counted !== "1"; });
        setHint(nextPad || null);
        speak("count_" + padCount).then(function () {
          if (token !== screenToken) return;
          if (padCount === 3) {
            phase = "done";
            markNextReady("exploreNext");
            speak("explore_done").then(function () {
              if (token !== screenToken) return;
              go("practice");
            });
          } else {
            locked = false;
            showHint();
          }
        });
      };
    });

    const tiko = document.createElement("img");
    tiko.src = sprite("tiko_idle");
    tiko.alt = "";
    tiko.style.cssText = "position:absolute;right:3%;bottom:10%;width:" + (window.innerWidth <= 700 ? 78 : 120) + "px;pointer-events:none";
    world.appendChild(tiko);

    document.getElementById("exploreNext").onclick = function () {
      if (debounceTap()) return;
      go("practice");
    };
    speak("explore_intro").then(function () {
      if (token !== screenToken) return;
      showHint();
    });
  }

  function bindDrag(item, onDrop) {
    item.addEventListener("pointerdown", function (e) {
      if (item.dataset.placed === "1" || locked) return;
      item.setPointerCapture(e.pointerId);
      item.classList.remove("bob");
      const move = function (ev) {
        const host = stage.getBoundingClientRect();
        item.style.left = ((ev.clientX - host.left) / host.width) * 100 + "%";
        item.style.top = ((ev.clientY - host.top) / host.height) * 100 + "%";
      };
      const up = function (ev) {
        item.removeEventListener("pointermove", move);
        item.removeEventListener("pointerup", up);
        onDrop(item, ev.clientX, ev.clientY);
      };
      item.addEventListener("pointermove", move);
      item.addEventListener("pointerup", up);
    });
  }

  function nearest(nodes, x, y, radius) {
    let best = null;
    let bestD = radius;
    nodes.forEach(function (node) {
      if (node.dataset.full === "1") return;
      const b = node.getBoundingClientRect();
      const d = Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2));
      if (d < bestD) { bestD = d; best = node; }
    });
    return best;
  }

  function advancePractice() {
    if (state.practice < 2) { state.practice += 1; save(); renderPractice(); renderStones(); }
    else { state.practice = 0; go("game"); }
  }

  function renderPractice() {
    const round = state.practice;
    const duckCount = round === 0 ? 2 : 3;
    const padCount = round === 2 ? 2 : duckCount;
    const names = DUCKS.slice(0, duckCount);
    const token = shell(pondWorld("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg") +
      (round === 2 ? '<button class="sprite" id="reeds" type="button" aria-label="Reeds" style="' + (window.innerWidth <= 700 ? "left:4%;top:18%;width:" + Math.max(96, window.innerWidth * 0.25) + "px;transform:none" : "right:2%;bottom:6%;width:150px;left:auto;top:auto;transform:none") + '"><img alt="" src="' + sprite("reed_clump") + '"></button>' : "") +
      nextButton("practiceNext"));
    const world = document.getElementById("world");
    const mobile = window.innerWidth <= 700;
    const padPos = mobile
      ? layoutRow(3, 42)
      : [[62, 46], [78, 62], [62, 76]];
    const duckPos = mobile
      ? layoutRow(duckCount, 78)
      : names.map(function (_, i) { return [16 + i * 14, 78]; });
    const pads = [];
    for (let i = 0; i < padCount; i++) {
      const pad = makePad();
      place(pad, padPos[i][0], padPos[i][1], padWidth());
      world.appendChild(pad);
      pads.push(pad);
    }
    let matched = 0;
    let tries = 0;
    let waitingReeds = false;
    let finished = false;
    const home = [];
    names.forEach(function (who, i) {
      const duck = makeDuck(who, "idle");
      if (i === 0) duck.dataset.hint = "1";
      place(duck, duckPos[i][0], duckPos[i][1], duckWidth(who));
      home.push([duckPos[i][0], duckPos[i][1]]);
      world.appendChild(duck);
      bindDrag(duck, function (item, x, y) {
        if (finished) return;
        if (waitingReeds && item.dataset.who === "puddle") {
          place(item, home[i][0], home[i][1], duckWidth(who));
          item.classList.add("bob");
          return;
        }
        const snap = Math.max(padWidth() * 1.15, window.innerWidth <= 700 ? window.innerWidth * 0.32 : 160);
        const pad = nearest(pads, x, y, snap);
        if (pad) {
          item.dataset.placed = "1";
          pad.dataset.full = "1";
          const pb = pad.getBoundingClientRect();
          const host = stage.getBoundingClientRect();
          item.style.left = ((pb.left + pb.width / 2 - host.left) / host.width) * 100 + "%";
          item.style.top = ((pb.top + pb.height * 0.35 - host.top) / host.height) * 100 + "%";
          item.querySelector("img").src = duckImg(who, "happy");
          item.classList.add("happy", "hop");
          pad.classList.add("glow");
          sfx("splash"); sfx("quack"); sparkleAt(item); splashAt(pad);
          matched += 1;
          const nextDuck = world.querySelector('[data-who]:not([data-placed="1"])');
          setHint(nextDuck);
          if (round === 2 && matched === 2 && pads.length === 2) {
            waitingReeds = true;
            const puddle = world.querySelector('[data-who="puddle"]');
            if (puddle) puddle.querySelector("img").src = duckImg("puddle", "sad");
            const reedBtn = document.getElementById("reeds");
            setHint(reedBtn);
            locked = true;
            speak("drag_r3_leftover").then(function () {
              if (token !== screenToken) return;
              return speak("drag_r3_find_one_more");
            }).then(function () {
              if (token !== screenToken) return;
              locked = false;
              showHint();
            });
          } else if (matched === names.length) {
            finished = true;
            markNextReady("practiceNext");
            locked = true;
            speak("drag_done").then(function () {
              if (token !== screenToken || !finished) return;
              advancePractice();
            });
          } else praise();
        } else {
          tries += 1;
          place(item, home[i][0], home[i][1], duckWidth(who));
          item.classList.add("bob", "wiggle");
          retryLine();
          if (tries >= 2) showHint();
        }
      });
    });
    const reeds = document.getElementById("reeds");
    if (reeds) {
      reeds.onclick = function () {
        if (locked || debounceTap() || !waitingReeds || pads.length > 2) return;
        const pad = makePad();
        place(pad, padPos[2][0], padPos[2][1], padWidth());
        pad.classList.add("glow");
        world.appendChild(pad);
        pads.push(pad);
        waitingReeds = false;
        const puddle = world.querySelector('[data-who="puddle"]');
        setHint(puddle);
        speak("drag_r3_found").then(function () {
          if (token !== screenToken) return;
          showHint();
        });
      };
    }
    document.getElementById("practiceNext").onclick = function () {
      if (debounceTap()) return;
      finished = true;
      advancePractice();
    };
    const intro = round === 0 ? "drag_r1" : round === 1 ? "drag_r2" : "drag_r3";
    speak(round === 0 ? "drag_intro" : intro).then(function () {
      if (token !== screenToken) return;
      if (round === 0) return speak("drag_r1_hint").then(function () { if (token === screenToken) showHint(); });
      showHint();
    });
  }

  function renderGame() {
    const token = shell(pondWorld("assets/art/backgrounds/bg_cupcake_picnic_1920x1080.jpg") +
      '<div class="jar" id="jar"></div>' +
      '<button class="sprite" id="basket" type="button" aria-label="Basket" hidden style="left:12%;top:86%;width:' + itemWidth() + 'px"><img alt="" src="' + sprite("basket") + '"></button>' +
      nextButton("gameNext"));
    const world = document.getElementById("world");
    const jar = document.getElementById("jar");
    for (let i = 0; i < state.stars; i++) jar.insertAdjacentHTML("beforeend", '<img alt="" src="' + sprite("star") + '">');
    const duckPos = layoutRow(3, window.innerWidth <= 700 ? 70 : 72);
    const ducks = DUCKS.map(function (who, i) {
      const duck = makeDuck(who, "idle");
      place(duck, duckPos[i][0], duckPos[i][1], duckWidth(who));
      duck.dataset.full = "0";
      world.appendChild(duck);
      return duck;
    });
    const set = state.gameSet;
    const cakeCount = set === 3 ? 2 : 3;
    let given = 0;
    let finished = false;
    const cakes = [];
    function placeCake(cake, x) {
      place(cake, x, 28, window.innerWidth <= 700 ? Math.max(98, window.innerWidth * 0.25) : 96);
      cake.style.top = "8%";
      cake.style.transform = "translate(-50%, 0)";
    }
    for (let i = 0; i < cakeCount; i++) {
      const cake = document.createElement("button");
      cake.type = "button";
      cake.className = "sprite item bob";
      cake.dataset.hint = i === 0 ? "1" : "";
      cake.setAttribute("aria-label", "Cupcake");
      cake.innerHTML = '<img alt="" src="' + sprite("cupcake") + '">';
      const x = (window.innerWidth <= 700 ? 15 : 28) + i * (window.innerWidth <= 700 ? 26 : 22);
      placeCake(cake, x);
      world.appendChild(cake);
      cakes.push(cake);
      bindDrag(cake, function (item, xDrop, yDrop) {
        if (finished) return;
        const snap = window.innerWidth <= 700 ? window.innerWidth * 0.34 : 190;
        const duck = nearest(ducks, xDrop, yDrop, snap);
        if (duck) {
          item.dataset.placed = "1";
          duck.dataset.full = "1";
          item.remove();
          duck.querySelector("img").src = duckImg(duck.dataset.who, "happy");
          sfx("sparkle"); sparkleAt(duck);
          given += 1;
          if (given === 3) finishSet();
          else if (set === 3 && given === 2) {
            setHint(document.getElementById("basket"));
            document.getElementById("basket").hidden = false;
            speak("game_set4_missing").then(function () {
              if (token === screenToken) showHint();
            });
          }
        } else {
          item.style.left = ((window.innerWidth <= 700 ? 15 : 28) + cakes.indexOf(item) * (window.innerWidth <= 700 ? 26 : 22)) + "%";
          item.style.top = "8%";
          retryLine();
        }
      });
    }
    function finishSet() {
      if (finished) return;
      finished = true;
      state.stars = Math.max(state.stars, set + 1);
      jar.insertAdjacentHTML("beforeend", '<img alt="" src="' + sprite("star") + '">');
      sfx("sparkle");
      locked = true;
      speak("game_star").then(function () {
        if (token !== screenToken) return;
        if (set < 3) {
          state.gameSet = set + 1;
          save();
          renderGame();
          renderStones();
          return;
        }
        markNextReady("gameNext");
        return speak("game_end").then(function () {
          if (token !== screenToken) return;
          state.gameSet = 0;
          go("check");
        });
      });
    }
    document.getElementById("basket").onclick = function () {
      if (debounceTap() || cakes.length >= 3) return;
      const cake = document.createElement("button");
      cake.type = "button";
      cake.className = "sprite item bob";
      cake.setAttribute("aria-label", "Cupcake");
      cake.innerHTML = '<img alt="" src="' + sprite("cupcake") + '">';
      placeCake(cake, 72);
      world.appendChild(cake);
      cakes.push(cake);
      document.getElementById("basket").hidden = true;
      speak("game_set4_found");
      bindDrag(cake, function (item, x, y) {
        const duck = nearest(ducks, x, y, window.innerWidth <= 700 ? window.innerWidth * 0.34 : 190);
        if (duck) {
          item.remove();
          duck.dataset.full = "1";
          duck.querySelector("img").src = duckImg(duck.dataset.who, "happy");
          given += 1;
          sfx("sparkle");
          if (given === 3) finishSet();
        }
      });
    };
    document.getElementById("gameNext").onclick = function () {
      if (debounceTap()) return;
      if (set < 3) {
        state.gameSet = set + 1;
        state.stars = Math.max(state.stars, set + 1);
        save();
        renderGame();
        renderStones();
      } else {
        state.gameSet = 0;
        go("check");
      }
    };
    speak(set === 0 ? "game_intro" : "game_set_next").then(function () {
      if (token === screenToken) showHint();
    });
  }

  function miniPond(matched) {
    const ducks = matched ? ["pip", "pop"] : ["pip", "pop", "puddle"];
    const pads = 2;
    return '<span class="mini-ducks">' + ducks.map(function (who) {
      return '<img alt="" src="' + duckImg(who, matched ? "happy" : "sad") + '">';
    }).join("") + '</span><span class="mini-pads">' + Array.from({ length: pads }, function () {
      return '<img alt="" src="' + sprite("lily_pad") + '">';
    }).join("") + "</span>";
  }

  function renderCheck() {
    let idx = state.answers.findIndex(function (x) { return x === null; });
    if (idx < 0) idx = Math.min(state.check, 2);
    state.check = idx;
    let token;
    if (idx === 0) {
      token = shell(pondWorld("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg") +
        '<div class="check-row">' +
        '<button class="pondpick" data-pick="yes" data-hint="1" type="button" aria-label="Every duckling has a pad">' + miniPond(true) + "</button>" +
        '<button class="pondpick" data-pick="no" type="button" aria-label="A duckling has no pad">' + miniPond(false) + "</button>" +
        "</div>" + nextButton("checkNext"));
    } else if (idx === 1) {
      token = shell(pondWorld("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg") +
        '<div class="hatfrog">' +
        '<div class="hatfrog-row"><img alt="" src="' + sprite("tiko_idle") + '"><img alt="" src="' + sprite("tiko_idle") + '"></div>' +
        '<div class="hatfrog-row">' + hatImg() + hatImg() + hatImg() + "</div>" +
        "</div>" +
        '<div class="check-row">' +
        '<button class="facebtn" data-pick="yes" type="button" aria-label="Happy face, yes">😊</button>' +
        '<button class="facebtn" data-pick="no" data-hint="1" type="button" aria-label="Thinking face, no">🤔</button>' +
        "</div>" + nextButton("checkNext"));
    } else {
      token = shell(pondWorld("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg") + nextButton("checkNext"));
      const world = document.getElementById("world");
      const duckPos = layoutRow(3, window.innerWidth <= 700 ? 80 : 78);
      DUCKS.forEach(function (who, i) {
        const duck = makeDuck(who, "idle");
        duck.dataset.full = "0";
        place(duck, duckPos[i][0], duckPos[i][1], duckWidth(who));
        world.appendChild(duck);
      });
      for (let i = 0; i < 3; i++) {
        const worm = document.createElement("button");
        worm.type = "button";
        worm.className = "sprite item bob";
        worm.dataset.hint = i === 0 ? "1" : "";
        worm.setAttribute("aria-label", "Worm");
        worm.innerHTML = '<img alt="" src="' + sprite("worm") + '">';
        place(worm, 22 + i * 28, window.innerWidth <= 700 ? 18 : 16, itemWidth());
        worm.style.transform = "translate(-50%, 0)";
        world.appendChild(worm);
        bindDrag(worm, function (item, x, y) {
          if (locked) return;
          const ducks = Array.from(world.querySelectorAll(".sprite")).filter(function (n) { return n.dataset.who; });
          const duck = nearest(ducks, x, y, window.innerWidth <= 700 ? window.innerWidth * 0.34 : 190);
          if (duck) {
            item.remove();
            duck.dataset.full = "1";
            duck.querySelector("img").src = duckImg(duck.dataset.who, "happy");
            sfx("sparkle");
            const got = ducks.filter(function (d) { return d.dataset.full === "1"; }).length;
            if (got === 3) finishCheck(true);
          } else {
            state.tries[2] += 1;
            retryLine();
            if (state.tries[2] >= 2) showHint();
          }
        });
      }
    }
    stage.querySelectorAll("[data-pick]").forEach(function (btn) {
      btn.onclick = function () {
        if (locked || debounceTap()) return;
        const expect = idx === 0 ? "yes" : "no";
        answerCheck(btn.dataset.pick === expect);
      };
    });
    document.getElementById("checkNext").onclick = function () {
      if (debounceTap()) return;
      if (state.answers[idx] === null) state.answers[idx] = false;
      save();
      if (idx < 2) { state.check = idx + 1; renderCheck(); renderStones(); }
      else go("end");
    };
    const key = idx === 0 ? "check_q1" : idx === 1 ? "check_q2" : "check_q3";
    const first = idx === 0 && state.answers[0] === null && state.tries[0] === 0;
    (first ? speak("check_intro").then(function () {
      if (token !== screenToken) return;
      return speak(key);
    }) : speak(key)).then(function () {
      if (token === screenToken) showHint();
    });
  }
  function hatImg() {
    return '<img class="hat" alt="" src="' + sprite("hat") + '">';
  }
  function answerCheck(ok) {
    const idx = state.check;
    if (ok) finishCheck(true);
    else {
      state.tries[idx] += 1;
      retryLine();
      if (state.tries[idx] >= 2) {
        showHint();
        state.answers[idx] = false;
        save();
        locked = true;
        const token = screenToken;
        setTimeout(function () {
          if (token !== screenToken) return;
          if (idx < 2) { state.check = idx + 1; renderCheck(); renderStones(); }
          else go("end");
        }, 1600);
      }
    }
  }
  function finishCheck(ok) {
    const idx = state.check;
    if (locked) return;
    locked = true;
    if (state.answers[idx] === null) state.answers[idx] = !!ok;
    save();
    markNextReady("checkNext");
    const token = screenToken;
    praise().then(function () {
      if (token !== screenToken) return;
      if (idx < 2) { state.check = idx + 1; renderCheck(); renderStones(); }
      else go("end");
    });
  }

  function renderEnd() {
    const score = state.answers.filter(Boolean).length;
    const token = shell('<section class="screen">' +
      '<img class="plate" alt="" src="assets/art/backgrounds/bg_celebration_1920x1080.jpg">' +
      '<div class="confetti" id="confetti"></div>' +
      '<div class="end-card">' +
      '<div class="hero-row">' +
      '<img alt="" src="' + duckImg("pip", "happy") + '">' +
      '<img alt="" src="' + duckImg("pop", "happy") + '">' +
      '<img class="puddle" alt="" src="' + duckImg("puddle", "happy") + '">' +
      '<img alt="" src="' + sprite("tiko_cheering") + '">' +
      "</div>" +
      '<img class="sticker" alt="" src="' + sprite("star") + '">' +
      "<h1>As many as!</h1><p>Golden star sticker</p>" +
      '<div class="end-actions">' +
      '<button id="againBtn" type="button" aria-label="Play again"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/></svg></button>' +
      '<button id="homeBtn" type="button" aria-label="Home"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9H4z"/></svg></button>' +
      "</div></div></section>");
    const box = document.getElementById("confetti");
    for (let i = 0; i < 24; i++) {
      const bit = document.createElement("i");
      bit.style.left = (i * 4.1) + "%";
      bit.style.background = i % 2 ? "#DA4E4F" : "#F6C945";
      bit.style.animationDelay = (i * 0.08) + "s";
      box.appendChild(bit);
    }
    speak("celebration").then(function () {
      if (token !== screenToken) return;
      return speak("celebration_buttons");
    });
    if (window.Scorm) Scorm.finish(score, 3);
    document.getElementById("againBtn").onclick = function () {
      resetProgress();
      state.unlocked = true;
      go("story");
    };
    document.getElementById("homeBtn").onclick = function () {
      resetProgress();
      go("start");
    };
  }

  function placeStoryChrome() {
    const screen = stage.querySelector(".story-screen");
    const frame = stage.querySelector(".film-frame");
    const player = stage.querySelector(".player");
    const cap = document.getElementById("caption");
    if (state.screen !== "story" || window.innerWidth <= 700) {
      stage.style.width = "";
      stage.style.alignSelf = "";
    } else {
      stage.style.width = "";
      const h = stage.getBoundingClientRect().height;
      const maxW = document.getElementById("app").clientWidth - (classMode ? 0 : 24);
      stage.style.width = Math.min(maxW, h * 16 / 9) + "px";
      stage.style.alignSelf = "center";
    }
    if (!screen || !frame) return;
    if (cap) frame.appendChild(cap);
    if (!player) return;
    if (window.innerWidth <= 700) screen.appendChild(player);
    else frame.appendChild(player);
  }

  function render() {
    renderStones();
    if (state.screen === "start") renderStart();
    else if (state.screen === "story") renderStory();
    else if (state.screen === "explore") renderExplore();
    else if (state.screen === "practice") renderPractice();
    else if (state.screen === "game") renderGame();
    else if (state.screen === "check") renderCheck();
    else renderEnd();
    if (state.screen !== "story") placeStoryChrome();
  }

  function jumpTeacher(screen, scene) {
    teacherMenu.hidden = true;
    state.unlocked = true;
    pendingSave = null;
    if (screen === "again") {
      resetProgress();
      render();
      return;
    }
    if (screen === "story") state.scene = Math.max(0, Math.min(5, Number(scene) || 0));
    if (screen === "practice") state.practice = 0;
    if (screen === "game") { state.gameSet = 0; state.stars = 0; }
    if (screen === "check") {
      state.check = 0;
      state.answers = [null, null, null];
      state.tries = [0, 0, 0];
    }
    go(screen);
  }

  soundBtn.onclick = function () {
    state.muted = !state.muted;
    soundBtn.setAttribute("aria-pressed", state.muted ? "false" : "true");
    const film = document.getElementById("film");
    if (film) film.muted = state.muted;
    if (state.muted) stopVoice();
    else if (state.screen !== "story") speak(Object.keys(prompts).find(function (k) { return prompts[k].text === promptText; }) || "start_welcome");
  };
  ccBtn.onclick = function () {
    state.cc = !state.cc;
    ccBtn.setAttribute("aria-pressed", state.cc ? "true" : "false");
    caption(promptText);
  };
  replayBtn.onclick = function () {
    const film = document.getElementById("film");
    if (film) { film.currentTime = 0; film.play().catch(function () {}); }
    else {
      const id = Object.keys(prompts).find(function (k) { return prompts[k].text === promptText; });
      if (id) speak(id);
    }
  };
  if (teacherBtn) {
    teacherBtn.onclick = function () { teacherMenu.hidden = false; };
    document.getElementById("teacherClose").onclick = function () { teacherMenu.hidden = true; };
    teacherMenu.addEventListener("click", function (e) {
      if (e.target === teacherMenu) teacherMenu.hidden = true;
      const btn = e.target.closest("[data-jump]");
      if (btn) jumpTeacher(btn.dataset.jump, btn.dataset.scene);
    });
  }

  function preload() {
    const files = [];
    ["pip", "pop", "puddle"].forEach(function (who) {
      ["idle", "happy", "sad"].forEach(function (mood) { files.push(duckImg(who, mood)); });
    });
    ["tiko_idle", "tiko_cheering", "lily_pad", "cupcake", "star", "reed_clump", "hat", "worm", "basket"].forEach(function (n) { files.push(sprite(n)); });
    files.push("assets/art/backgrounds/bg_practice_pond_1920x1080.jpg");
    files.push("assets/art/backgrounds/bg_cupcake_picnic_1920x1080.jpg");
    files.push("assets/art/backgrounds/bg_celebration_1920x1080.jpg");
    Object.keys(prompts).forEach(function (k) { files.push(prompts[k].file); });
    FILMS.forEach(function (film) { files.push(film.file); files.push(film.vtt); });
    let done = 0;
    const fill = document.getElementById("loadFill");
    return Promise.all(files.map(function (src) {
      return fetch(src).then(function (r) { return r.blob(); }).catch(function () {}).then(function () {
        done += 1;
        fill.style.width = Math.round((done / files.length) * 100) + "%";
      });
    }));
  }

  const wanted = params.get("screen");
  fetch("assets/audio/prompts.json").then(function (r) { return r.json(); }).then(function (j) {
    (j.prompts || []).forEach(function (p) {
      prompts[p.id] = Object.assign({}, p, { file: p.file.indexOf("assets/") === 0 ? p.file : "assets/" + p.file });
    });
    return preload();
  }).then(function () {
    document.getElementById("loader").hidden = true;
    document.getElementById("app").hidden = false;
    if (window.Scorm) Scorm.init();
    if (wanted && ["start", "story", "explore", "practice", "game", "check", "end"].indexOf(wanted) >= 0) {
      state.screen = wanted;
      state.unlocked = true;
      if (params.get("scene")) state.scene = Math.max(0, Math.min(5, Number(params.get("scene")) - 1));
    } else {
      pendingSave = readSave();
      state.screen = "start";
    }
    render();
  }).catch(function () {
    document.getElementById("loader").hidden = true;
    document.getElementById("app").hidden = false;
    render();
  });

  window.addEventListener("resize", function () {
    if (state.screen === "story") placeStoryChrome();
  });

  window.Lesson = {
    go: go,
    state: state,
    films: FILMS,
    idleCount: function () { return idleCount; },
    voicePlaying: voiceIsPlaying,
    locked: function () { return locked; }
  };
})();
