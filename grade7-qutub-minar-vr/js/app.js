/* Qutub Minar VR Field Trip — The Class of One */
(function () {
  "use strict";

  const LINES = {
    story: "Meher's grandfather left her a Heritage Passport with 6 empty stamp boxes. Visit all 6 places, find the clues, and stamp each box to become a Heritage Explorer.",
    howto: "Drag or move your phone to look around. Tap the glowing clues. Collect a stamp at each stop.",
    stop1: "Welcome to the Qutb complex. Look around this courtyard.",
    s1_city: "These buildings began in the 1190s, when Delhi became the Sultanate capital.",
    s1_unesco: "Since 1993, the Qutb complex has been a UNESCO World Heritage Site.",
    s1_listen: "You can hear birds and visitors. Builders walked here 800 years ago.",
    stop2: "Look up. The Qutub Minar is about 72.5 metres tall.",
    s2_top: "Firuz Shah Tughluq repaired the top in the 1300s with marble and sandstone.",
    s2_who: "Qutbuddin Aibak began the Minar around 1199. Iltutmish added more storeys.",
    s2_insc: "Bands of carved Arabic writing wrap around the tower.",
    case1: "Tap the band of carved writing on the Minar.",
    stop3: "This is the Quwwat-ul-Islam Mosque. Look at the carved pillars.",
    s3_early: "Qutbuddin Aibak began this mosque in the 1190s.",
    s3_pillars: "Many pillars were carved for older temples and reused here.",
    s3_screen: "A tall stone screen of arches stood before the prayer hall.",
    stop4: "Here is the Iron Pillar, standing in the mosque courtyard.",
    s4_pillar: "The Iron Pillar is about 7.2 metres tall and over 1,600 years old.",
    s4_insc: "A Sanskrit inscription praises a king called Chandra.",
    s4_rust: "Phosphorus in the iron helps form a layer that slows rust.",
    stop5: "This is the Alai Darwaza, a gate built in 1311.",
    s5_gate: "Alauddin Khalji built this gateway in 1311.",
    s5_arch: "The stones lock together with a keystone. This is a true arch.",
    s5_colour: "Red sandstone is decorated with white marble.",
    stop6: "Look at both towers. One of them was never finished.",
    s6_plan: "Alauddin Khalji planned a minar twice as tall as the Qutub Minar.",
    s6_one: "Only the first storey was built. Work stopped in 1316.",
    case2: "Tap the tower that was never finished.",
    heritage: "Sort each card. Would you do this at a monument?",
    q1: "Who began building the Qutub Minar?",
    q1_ok: "Correct. Aibak began it around 1199.",
    q1_bad: "Not quite. Aibak began it around 1199.",
    q2: "How many storeys does the Qutub Minar have today?",
    q2_ok: "Correct. It has five storeys.",
    q2_bad: "Not quite. It has five storeys.",
    q3: "Why has the Iron Pillar hardly rusted?",
    q3_ok: "Correct. Phosphorus helps form a protective layer.",
    q3_bad: "Not quite. Phosphorus helps form a protective layer.",
    q4: "What makes the Alai Darwaza special?",
    q4_ok: "Correct. It uses true arches and a true dome.",
    q4_bad: "Not quite. It uses true arches and a true dome.",
    q5: "Why does the Alai Minar look unfinished?",
    q5_ok: "Correct. Work stopped after Alauddin Khalji died.",
    q5_bad: "Not quite. Work stopped after Alauddin Khalji died.",
    end: "Well done. Your passport is full. You are a Heritage Explorer.",
    stamp: "Stamp collected.",
    stamp1: "Stamp 1 of 6 collected!",
    stamp2: "Stamp 2 of 6 collected!",
    stamp3: "Stamp 3 of 6 collected!",
    stamp4: "Stamp 4 of 6 collected!",
    stamp5: "Stamp 5 of 6 collected!",
    stamp6: "Stamp 6 of 6 collected!",
    cue_next: "Now click on the Next button.",
    cue_next_question: "Now click on Next question.",
    cue_badge: "Now click on See my badge."
  };

  const STOPS = [
    { n: 1, name: "Welcome", label: "Welcome" },
    { n: 2, name: "Qutub Minar", label: "Qutub Minar" },
    { n: 3, name: "Mosque", label: "Mosque" },
    { n: 4, name: "Iron Pillar", label: "Iron Pillar" },
    { n: 5, name: "Alai Darwaza", label: "Alai Darwaza" },
    { n: 6, name: "Alai Minar", label: "Alai Minar" }
  ];

  const QUIZ = [
    { id: "q1", q: "Who began building the Qutub Minar?", img: "assets/photos/minar_look.jpg", cap: "Qutub Minar · Mehrauli", stop: "stop2",
      opts: [["A", "Alauddin Khalji"], ["B", "Qutbuddin Aibak"], ["C", "Firuz Shah Tughluq"], ["D", "Iltutmish"]], ans: "B",
      ok: "Aibak began it around 1199." },
    { id: "q2", q: "How many storeys does the Qutub Minar have today?", img: "assets/photos/minar_look.jpg", cap: "Qutub Minar · five storeys", stop: "stop2",
      opts: [["A", "3"], ["B", "4"], ["C", "5"], ["D", "7"]], ans: "C",
      ok: "The Qutub Minar has five storeys today." },
    { id: "q3", q: "Why has the Iron Pillar hardly rusted?", img: "assets/photos/iron.jpg", cap: "Iron Pillar · mosque courtyard", stop: "stop4",
      opts: [["A", "It is painted every year"], ["B", "Phosphorus in the iron helps form a protective layer"], ["C", "It is made of steel"], ["D", "It is kept indoors"]], ans: "B",
      ok: "Phosphorus in the iron helps form a protective layer." },
    { id: "q4", q: "The Alai Darwaza is special because it was one of the first buildings in India to use…", img: "assets/photos/alai_darwaza.jpg", cap: "Alai Darwaza · built 1311", stop: "stop5",
      opts: [["A", "Glass windows and tiles"], ["B", "True arches and a true dome"], ["C", "Iron beams to hold the roof"], ["D", "A tall minaret on top"]], ans: "B",
      ok: "It uses true arches and a true dome." },
    { id: "q5", q: "Why does the Alai Minar look unfinished?", img: "assets/photos/alai_pair.jpg", cap: "Alai Minar · unfinished", stop: "stop6",
      opts: [["A", "An earthquake destroyed it"], ["B", "Work stopped after Alauddin Khalji died"], ["C", "It was only a lookout post"], ["D", "Lightning hit it"]], ans: "B",
      ok: "Work stopped after Alauddin Khalji died in 1316." }
  ];

  const SORT = [
    { t: "Take photos, not stones", ok: true },
    { t: "Scratch your name on a pillar", ok: false },
    { t: "Put litter in the bins", ok: true },
    { t: "Climb the fence to hug the Iron Pillar", ok: false }
  ];

  /* Spherical hotspots. yaw/pitch are degrees in the panorama camera frame.
     These are calibrated against the real 360 views. */
  const SCENES = {
    title: { kind: "pano", pano: "inside", yaw: 286, pitch: 46, myaw: 268, mpitch: 40, auto: true },
    story: { kind: "pano", pano: "outside", yaw: 6, pitch: 14, myaw: 8, mpitch: 12, auto: false },
    howto: { kind: "pano", pano: "outside", yaw: 10, pitch: 8, myaw: 12, mpitch: 6, auto: false },
    stop1: { kind: "pano", pano: "outside", yaw: 10, pitch: 8, myaw: 12, mpitch: 6, auto: false, stop: 1,
      intro: "stop1",
      hotspots: [
        { id: "s1_city", yaw: 4, pitch: 4, label: "A city of the Sultans", icon: "i", side: "r", line: "s1_city",
          title: "A city of the Sultans", body: "These buildings began in the 1190s, when Delhi became the Sultanate capital.", pic: "assets/photos/courtyard.jpg" },
        { id: "s1_unesco", yaw: 28, pitch: 26, label: "World Heritage Site", icon: "i", side: "l", line: "s1_unesco",
          title: "World Heritage Site", body: "Since 1993, the Qutb complex has been a UNESCO World Heritage Site.", pic: "assets/photos/minar_look.jpg" },
        { id: "s1_listen", yaw: 14, pitch: -2, label: "Listen around you", icon: "a", side: "l", line: "s1_listen",
          title: "Listen around you", body: "You can hear birds and visitors. Builders walked here 800 years ago.", pic: "assets/photos/courtyard.jpg" }
      ] },
    stop2: { kind: "pano", pano: "inside", yaw: 282, pitch: 44, myaw: 268, mpitch: 34, auto: false, stop: 2,
      intro: "stop2",
      hotspots: [
        { id: "s2_top", yaw: 268, pitch: 56, label: "Top storeys", icon: "i", side: "l", line: "s2_top",
          title: "Top storeys", body: "Firuz Shah Tughluq repaired the top in the 1300s with marble and sandstone.",
          pic: "assets/photos/minar_detail.jpg" },
        { id: "s2_who", yaw: 266, pitch: 18, label: "Who built it?", icon: "a", side: "r", line: "s2_who",
          title: "Who built it?", body: "Qutbuddin Aibak began the Minar around 1199. Iltutmish added more storeys.",
          pic: "assets/photos/minar_look.jpg" },
        { id: "s2_insc", yaw: 267, pitch: 28, label: "Inscription band", icon: "s", side: "l", line: "s2_insc", case: 1,
          title: "Inscription band", body: "Bands of carved Arabic writing wrap around the tower.",
          pic: "assets/photos/minar_detail.jpg" }
      ] },
    stop3: { kind: "pano", pano: "inside", yaw: 318, pitch: 6, myaw: 312, mpitch: 6, auto: false, stop: 3,
      intro: "stop3",
      hotspots: [
        { id: "s3_early", yaw: 312, pitch: -4, label: "An early mosque", icon: "i", side: "r", line: "s3_early",
          title: "An early mosque", body: "Qutbuddin Aibak began this mosque in the 1190s.",
          pic: "assets/photos/courtyard.jpg" },
        { id: "s3_pillars", yaw: 332, pitch: 8, label: "Carved pillars", icon: "3", side: "r", line: "s3_pillars",
          title: "Carved pillars", body: "Many pillars were carved for older temples and reused here.",
          pic: "assets/photos/courtyard.jpg" },
        { id: "s3_screen", yaw: 292, pitch: 8, label: "Screen of arches", icon: "i", side: "r", line: "s3_screen",
          title: "Screen of arches", body: "A tall stone screen of arches stood before the prayer hall.",
          pic: "assets/photos/iron.jpg" }
      ] },
    stop4: { kind: "photo", src: "assets/photos/iron.jpg", stop: 4, intro: "stop4", focus: 46,
      hotspots: [
        { id: "s4_pillar", x: 50, y: 50, label: "Iron Pillar", icon: "i", side: "r", line: "s4_pillar",
          title: "The Iron Pillar", body: "The Iron Pillar is about 7.2 metres tall and over 1,600 years old.",
          pic: "assets/photos/iron_detail.jpg" },
        { id: "s4_insc", x: 50, y: 34, label: "Inscription", icon: "s", side: "l", line: "s4_insc",
          title: "The inscription", body: "A Sanskrit inscription praises a king called Chandra.",
          pic: "assets/photos/iron_detail.jpg" },
        { id: "s4_rust", x: 50, y: 66, label: "Why no rust?", icon: "a", side: "l", line: "s4_rust",
          title: "Why no rust?", body: "Phosphorus in the iron helps form a layer that slows rust.",
          pic: "assets/photos/iron.jpg" }
      ] },
    stop5: { kind: "photo", src: "assets/photos/alai_darwaza_ext.jpg", stop: 5, intro: "stop5", focus: 46,
      hotspots: [
        { id: "s5_gate", x: 32, y: 48, label: "The gate", icon: "i", side: "r", line: "s5_gate",
          title: "The gate", body: "Alauddin Khalji built this gateway in 1311.",
          pic: "assets/photos/alai_darwaza_ext.jpg" },
        { id: "s5_arch", x: 32, y: 33, label: "True arch", icon: "3", side: "l", line: "s5_arch",
          title: "True arch", body: "The stones lock together with a keystone. This is a true arch.",
          pic: "assets/photos/alai_darwaza.jpg" },
        { id: "s5_colour", x: 52, y: 30, label: "Red and white", icon: "i", side: "r", line: "s5_colour",
          title: "Red and white", body: "Red sandstone is decorated with white marble.",
          pic: "assets/photos/alai_darwaza_ext.jpg" }
      ] },
    stop6: { kind: "photo", src: "assets/photos/alai_pair.jpg", stop: 6, intro: "stop6", wide: true, focus: 50,
      hotspots: [
        { id: "s6_plan", x: 22, y: 36, label: "Never finished", icon: "i", side: "l", line: "s6_plan",
          title: "Never finished", body: "Alauddin Khalji planned a minar twice as tall as the Qutub Minar.",
          pic: "assets/photos/alai_minar_close.jpg" },
        { id: "s6_one", x: 28, y: 68, label: "One storey", icon: "i", side: "r", line: "s6_one",
          title: "One storey", body: "Only the first storey was built. Work stopped in 1316.",
          pic: "assets/photos/alai_pair.jpg" },
        { id: "s6_find", x: 24, y: 48, label: "Unfinished tower", icon: "s", side: "l", line: "case2", case: 2,
          title: "The unfinished tower", body: "This is the Alai Minar. Only its first storey was built.",
          pic: "assets/photos/alai_minar_close.jpg" }
      ] },
    heritage: { kind: "pano", pano: "inside", yaw: 328, pitch: 8, myaw: 330, mpitch: 6, auto: false, hotspots: [] }
  };

  const ORDER = ["title", "story", "howto", "stop1", "stop2", "stop3", "stop4", "stop5", "stop6", "heritage", "quiz0", "quiz1", "quiz2", "quiz3", "quiz4", "end"];

  const state = {
    screen: "title",
    name: "",
    stamps: [false, false, false, false, false, false],
    seen: {},
    cases: [false, false],
    hints: 0,
    quiz: [null, null, null, null, null],
    sort: [null, null, null, null],
    pledge: false,
    sound: true,
    cc: true,
    storyBeat: 0,
    idleCount: 0,
    step: "look",
    howtoSeen: false,
    startedAt: Date.now()
  };

  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const cap = $("cap");
  const capText = $("capText");
  const nextBtn = $("next");

  /* ---------- audio: one narrator channel ---------- */
  const voice = new Audio();
  voice.preload = "auto";
  const ambient = new Audio("assets/audio/ambient.mp3");
  ambient.loop = true;
  ambient.volume = 0.22;
  let voiceToken = 0;
  let speaking = false;
  let idleTimer = null;
  let lineEndedAt = 0;

  const audioLog = [];
  window.__g7audio = audioLog;
  function logAudio(ev, id) {
    audioLog.push({ t: Date.now(), ev: ev, id: id || "", screen: state.screen, playing: speaking && !voice.paused });
  }

  function stopVoice() {
    if (speaking || (voice.src && !voice.paused)) logAudio("stop", voice.dataset.line || "");
    voiceToken++;
    speaking = false;
    voice.onended = null;
    voice.pause();
    voice.removeAttribute("src");
    voice.load();
    ambient.volume = 0.22;
    clearTimeout(idleTimer);
  }

  function speak(id, opts) {
    opts = opts || {};
    const text = LINES[id] || id;
    const onScreen = (stage.innerText || "").replace(/\s+/g, " ");
    const duplicate = onScreen.indexOf(text.replace(/\s+/g, " ")) >= 0;
    if (state.cc && !duplicate) {
      cap.hidden = false;
      capText.textContent = text;
    } else {
      cap.hidden = true;
      if (state.cc) capText.textContent = text;
    }
    stopVoice();
    if (!state.sound) {
      lineEndedAt = Date.now();
      if (opts.then) opts.then();
      if (id.indexOf("cue_") !== 0) holdCue = false;
      maybeCueNext();
      return;
    }
    const token = voiceToken;
    speaking = true;
    ambient.volume = 0.08;
    voice.dataset.line = id;
    voice.src = "assets/audio/" + id + ".mp3";
    logAudio("play", id);
    const play = voice.play();
    if (play && play.catch) play.catch(function () {
      if (token !== voiceToken) return;
      speaking = false;
      lineEndedAt = Date.now();
      logAudio("error", id);
      if (opts.then) opts.then();
      if (id.indexOf("cue_") !== 0) holdCue = false;
      maybeCueNext();
    });
    voice.onended = function () {
      if (token !== voiceToken) return;
      speaking = false;
      ambient.volume = 0.22;
      lineEndedAt = Date.now();
      logAudio("ended", id);
      if (opts.then) opts.then();
      if (id.indexOf("cue_") !== 0) holdCue = false;
      maybeCueNext();
    };
  }

  let cueScreen = "";
  let holdCue = true;
  function maybeCueNext() {
    if (holdCue || nextBtn.hidden || speaking) return;
    if (state.screen === "title" || state.screen === "howto" || state.screen === "end") return;
    if (nextBlockReason()) return;
    if (document.getElementById("stampMoment")) return;
    if (cueScreen === state.screen) return;
    const label = (nextBtn.textContent || "").replace("→", "").trim();
    const id = label === "See my badge" ? "cue_badge" : label === "Next question" ? "cue_next_question" : "cue_next";
    cueScreen = state.screen;
    speak(id);
    nextBtn.classList.add("pulse");
  }

  function startAmbient() {
    if (!state.sound) return;
    ambient.play().catch(function () {});
  }

  /* ---------- SCORM 1.2 ---------- */
  const scorm = (function () {
    function api() {
      let w = window;
      for (let i = 0; i < 8 && w; i++) {
        if (w.API) return w.API;
        if (w.parent && w.parent !== w) w = w.parent;
        else break;
      }
      return null;
    }
    const a = api();
    let ready = false;
    if (a) {
      try { ready = a.LMSInitialize("") === "true" || a.LMSInitialize("") === true; } catch (e) { ready = false; }
      if (ready) {
        try {
          a.LMSSetValue("cmi.core.lesson_status", "incomplete");
          a.LMSSetValue("cmi.core.score.min", "0");
          a.LMSSetValue("cmi.core.score.max", "5");
          a.LMSCommit("");
        } catch (e) {}
      }
    }
    return {
      score: function (n) {
        if (!ready) return;
        try {
          a.LMSSetValue("cmi.core.score.raw", String(n));
          a.LMSCommit("");
        } catch (e) {}
      },
      complete: function (n) {
        if (!ready) return;
        try {
          a.LMSSetValue("cmi.core.score.raw", String(n));
          a.LMSSetValue("cmi.core.lesson_status", n >= 3 ? "passed" : "completed");
          a.LMSCommit("");
          a.LMSFinish("");
        } catch (e) {}
      }
    };
  })();

  /* ---------- 360 viewer ---------- */
  const canvas = $("gl");
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.xr.enabled = true;
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene3 = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 1200);
  camera.rotation.order = "YXZ";
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(500, 64, 40),
    new THREE.MeshBasicMaterial({ color: 0x87a0b4 })
  );
  sphere.geometry.scale(-1, 1, 1);
  scene3.add(sphere);

  const view = { yaw: 300, pitch: 36, auto: true, dragging: false, lx: 0, ly: 0, moved: 0 };
  const texCache = {};
  let currentPano = "";
  let gyroOn = false;
  const gyro = { a: 0, b: 0, g: 0, ready: false };

  function panoCandidates(which) {
    const mobile = innerWidth < 900 || matchMedia("(pointer: coarse)").matches;
    if (mobile) return [which + "_3840", which + "_4096"];
    return [which + "_3840", which + "_7680"];
  }

  function loadTexture(url) {
    if (texCache[url]) return Promise.resolve(texCache[url]);
    return new Promise(function (resolve, reject) {
      new THREE.TextureLoader().load(url, function (tex) {
        if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        texCache[url] = tex;
        resolve(tex);
      }, undefined, reject);
    });
  }

  function showPano(which) {
    currentPano = which;
    const list = panoCandidates(which);
    const first = "assets/panos/" + list[0] + ".jpg";
    loadTexture(first).then(function (tex) {
      if (currentPano !== which) return;
      sphere.material.map = tex;
      sphere.material.color.set(0xffffff);
      sphere.material.needsUpdate = true;
      if (list[1]) {
        const hi = "assets/panos/" + list[1] + ".jpg";
        loadTexture(hi).then(function (tex2) {
          if (currentPano !== which) return;
          sphere.material.map = tex2;
          sphere.material.needsUpdate = true;
        }).catch(function () {});
      }
    }).catch(function () {
      loadTexture("assets/panos/" + which + "_3840.jpg").then(function (tex) {
        sphere.material.map = tex;
        sphere.material.needsUpdate = true;
      }).catch(function () {});
    });
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 820 ? 72 : 88;
    camera.updateProjectionMatrix();
    layoutPhoto();
  }

  function sph(yaw, pitch, r) {
    const y = THREE.MathUtils.degToRad(yaw);
    const p = THREE.MathUtils.degToRad(pitch);
    return new THREE.Vector3(
      r * Math.cos(p) * Math.sin(y),
      r * Math.sin(p),
      -r * Math.cos(p) * Math.cos(y)
    );
  }

  const gyroQ = new THREE.Quaternion();
  function applyCamera() {
    if (gyroOn && gyro.ready && !renderer.xr.isPresenting) {
      camera.quaternion.copy(gyroQ);
    } else {
      camera.quaternion.identity();
      camera.rotation.y = THREE.MathUtils.degToRad(-view.yaw);
      camera.rotation.x = THREE.MathUtils.degToRad(view.pitch);
      camera.rotation.z = 0;
    }
  }

  const hotRoot = $("hotspots");
  let liveHotspots = [];

  function projectHotspots() {
    if (!liveHotspots.length || photoMode) return;
    const w = innerWidth, h = innerHeight;
    camera.updateMatrixWorld();
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    liveHotspots.forEach(function (hs) {
      const el = hs.el;
      if (!el) return;
      const v = hs.pos.clone().project(camera);
      const facing = hs.pos.clone().sub(camera.position).dot(fwd) > 0;
      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      const floor = innerWidth < 820 ? h - 196 : h + 40;
      const on = facing && x > -40 && x < w + 40 && y > 72 && y < floor;
      el.classList.toggle("hide", !on);
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.dataset.x = x.toFixed(1);
      el.dataset.y = y.toFixed(1);
      const lab = el.querySelector(".lab");
      if (lab && !hs.lock) placeLabel(lab, x, w);
    });
  }

  let photoMode = false;
  let photoFocus = 50;
  let photoTouched = false;
  const photo = $("photo");
  const photoMove = $("photoMove");
  const photoImg = $("photoImg");
  const photoHot = $("photoHotspots");
  const photoView = { x: 0, y: 0, t0: performance.now() };
  const photoPanLimit = { x: 10, y: 6 };

  function layoutPhoto() {
    if (!photoMode || !photoImg.naturalWidth) return;
    const vw = innerWidth, vh = innerHeight;
    const ir = photoImg.naturalWidth / photoImg.naturalHeight;
    const mobile = vw < 820;
    const wide = photo.classList.contains("wide");
    let w, h;
    photo.classList.toggle("fit", mobile);
    if (mobile) {
      photo.style.setProperty("--widebg", "url(" + photoImg.src + ")");
      if (wide) {
        w = Math.round(vw * 1.28);
        h = Math.round(w / ir);
      } else {
        h = Math.round(vh * 0.62);
        w = Math.round(h * ir);
        if (w < vw * 1.08) { w = Math.round(vw * 1.08); h = Math.round(w / ir); }
        if (vw / w < 0.52) { w = Math.round(vw / 0.52); h = Math.round(w / ir); }
      }
      photoMove.style.top = wide ? "36%" : "42%";
    } else if (vw / vh > ir) { w = vw * 1.14; h = w / ir; photoMove.style.top = "50%"; }
    else { h = vh * 1.14; w = h * ir; photoMove.style.top = "50%"; }
    photoMove.style.width = w + "px";
    photoMove.style.height = h + "px";
    photoMove.style.marginLeft = (-w / 2) + "px";
    photoMove.style.marginTop = (-h / 2) + "px";
    photoMove.style.left = "50%";
    photoPanLimit.x = Math.max(2, Math.abs(w - vw) / 2 / w * 100);
    photoPanLimit.y = Math.max(2, Math.abs(h - vh) / 2 / Math.max(h, 1) * 100);
    if (!photoTouched) {
      const want = 50 - photoFocus;
      photoView.x = Math.max(-photoPanLimit.x, Math.min(photoPanLimit.x, want));
      photoView.y = 0;
    }
    if (photoMode) placePhotoLabels();
  }

  function tickPhoto(now) {
    if (!photoMode) return;
    if (photo.classList.contains("blur")) {
      photoMove.style.transform = "scale(1.08)";
      return;
    }
    const t = (now - photoView.t0) / 1000;
    const widePhone = photo.classList.contains("wide") && innerWidth < 820;
    const fitPhone = innerWidth < 820;
    const kbX = Math.sin(t * 0.12) * (fitPhone ? 0.25 : 0.7) + photoView.x;
    const kbY = (fitPhone ? Math.sin(t * 0.18) * 0.2 : Math.cos(t * 0.1) * 0.45) + photoView.y;
    const sc = fitPhone ? 1 : 1.03 + Math.sin(t * 0.08) * 0.012;
    photoMove.style.transform = "translate(" + kbX + "%, " + kbY + "%) scale(" + sc + ")";
    if (photoMode) placePhotoLabels();
  }

  function showPhoto(src, blurred, wide, focus) {
    photoMode = true;
    photoFocus = focus == null ? 50 : focus;
    photoTouched = false;
    photo.classList.add("on");
    photo.classList.toggle("blur", !!blurred);
    photo.classList.toggle("wide", !!wide);
    canvas.style.visibility = "hidden";
    photoHot.innerHTML = "";
    photoImg.onload = function () {
      layoutPhoto();
    };
    photoImg.src = src;
    photoImg.alt = "Photograph of the monument";
    photoView.x = 0; photoView.y = 0; photoView.t0 = performance.now();
    if (photoImg.complete && photoImg.naturalWidth) layoutPhoto();
  }

  function hidePhoto() {
    photoMode = false;
    photo.classList.remove("on");
    photo.classList.remove("blur");
    photo.classList.remove("wide");
    photo.classList.remove("fit");
    photo.style.backgroundImage = "";
    photo.style.backgroundSize = "";
    photo.style.removeProperty("--widebg");
    photoMove.style.top = "50%";
    canvas.style.visibility = "visible";
    photoHot.innerHTML = "";
  }

  function animate(now) {
    if (!renderer.xr.isPresenting) {
      if (view.auto && !view.dragging && state.screen === "title") view.yaw += 0.035;
      applyCamera();
      renderer.render(scene3, camera);
      projectHotspots();
      tickPhoto(now || performance.now());
    } else {
      renderer.render(scene3, camera);
    }
    const cal = $("cal");
    if (cal.style.display === "block") {
      cal.textContent = "yaw " + view.yaw.toFixed(1) + "  pitch " + view.pitch.toFixed(1);
    }
  }
  renderer.setAnimationLoop(animate);

  function onPointerDown(e) {
    if (e.target.closest("button, a, input, .card, .task, .cons, .titlecard, .journal, .map, .modal, header, footer, .next, .cap")) return;
    view.dragging = true;
    view.moved = 0;
    view.lx = e.clientX;
    view.ly = e.clientY;
    view.auto = false;
  }
  function moveLens(e) {
    const lens = $("lensFollow");
    if (!lens || lens.hidden || state.screen !== "case1") return;
    lens.style.left = (e.clientX - 70) + "px";
    lens.style.top = (e.clientY - 70) + "px";
  }
  function onPointerMove(e) {
    moveLens(e);
    if (!view.dragging) return;
    const dx = e.clientX - view.lx;
    const dy = e.clientY - view.ly;
    view.lx = e.clientX;
    view.ly = e.clientY;
    view.moved += Math.abs(dx) + Math.abs(dy);
    if (photoMode) {
      photoTouched = true;
      photoView.x = Math.max(-photoPanLimit.x, Math.min(photoPanLimit.x, photoView.x + dx * 0.08));
      photoView.y = Math.max(-photoPanLimit.y, Math.min(photoPanLimit.y, photoView.y + dy * 0.06));
    } else if (!gyroOn) {
      view.yaw -= dx * 0.18;
      view.pitch = Math.max(-28, Math.min(74, view.pitch - dy * 0.16));
    }
  }
  function onPointerUp(e) {
    const wasDrag = view.dragging && view.moved > 8;
    view.dragging = false;
    if (wasDrag) return;
    if (state.screen === "case1" || state.screen === "case2") handleDetectiveTap(e);
  }
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("resize", resize);

  function enableGyro() {
    gyroOn = true;
    window.addEventListener("deviceorientation", function (ev) {
      if (ev.alpha == null && ev.beta == null) return;
      const alpha = THREE.MathUtils.degToRad(ev.alpha || 0);
      const beta = THREE.MathUtils.degToRad(ev.beta || 0);
      const gamma = THREE.MathUtils.degToRad(ev.gamma || 0);
      const orient = THREE.MathUtils.degToRad((screen.orientation && screen.orientation.angle) || window.orientation || 0);
      const euler = new THREE.Euler();
      const q0 = new THREE.Quaternion();
      const q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
      euler.set(beta, alpha, -gamma, "YXZ");
      gyroQ.setFromEuler(euler);
      gyroQ.multiply(q1);
      gyroQ.multiply(q0.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -orient));
      gyro.ready = true;
    });
  }
  function requestGyro() {
    const DOE = window.DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      DOE.requestPermission().then(function (res) {
        if (res === "granted") enableGyro();
        else toast("Motion access was not allowed. Drag to look around.");
      }).catch(function () { toast("Drag to look around."); });
    } else {
      enableGyro();
      toast("Move your phone to look around.");
    }
  }

  async function enterVR() {
    if (!navigator.xr) {
      toast("No VR headset found. You can look around on this screen.");
      return;
    }
    try {
      const session = await navigator.xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor"] });
      await renderer.xr.setSession(session);
      session.addEventListener("end", function () { resize(); });
    } catch (err) {
      toast("VR could not start on this device. Use Start on this screen.");
    }
  }

  /* ---------- UI helpers ---------- */
  const ICONS = {
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v5h5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M12 11v7M12 6.5v.5"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>',
    audio: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3" fill="#fff"/><circle cx="18" cy="16" r="3" fill="#fff"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6l-1 7h4l1 5H5l1-5h4z"/><path d="M4 19h16"/></svg>'
  };
  $("btnSound").innerHTML = ICONS.sound;
  $("btnRestart").innerHTML = ICONS.restart;

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("on");
    setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  function iconFor(k) {
    if (k === "3") return ICONS.cube;
    if (k === "s") return ICONS.search;
    if (k === "a") return ICONS.audio;
    return ICONS.info;
  }

  function placeLabel(lab, x, w) {
    const preferLeft = x > w * 0.52;
    lab.classList.toggle("l", preferLeft);
    lab.classList.toggle("r", !preferLeft);
    const rect = lab.getBoundingClientRect();
    if (rect.left < 8) {
      lab.classList.remove("l");
      lab.classList.add("r");
    } else if (rect.right > w - 8) {
      lab.classList.remove("r");
      lab.classList.add("l");
    }
  }

  function placePhotoLabels() {
    const w = innerWidth;
    photoHot.querySelectorAll(".hs").forEach(function (el) {
      const lab = el.querySelector(".lab");
      if (!lab) return;
      if (w < 820 && el.dataset.side) {
        lab.classList.toggle("l", el.dataset.side === "l");
        lab.classList.toggle("r", el.dataset.side !== "l");
        return;
      }
      const r = el.getBoundingClientRect();
      placeLabel(lab, r.left + r.width / 2, w);
    });
  }

  function hotspotEl(h, photo) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "hs" + (h.dim ? " dim" : "") + (state.seen[h.id] ? " on" : "");
    b.dataset.hotspot = h.id;
    b.setAttribute("aria-label", h.label);
    const label = (innerWidth < 820 && h.short) ? h.short : h.label;
    b.dataset.side = h.side || "r";
    b.innerHTML = '<span class="dot"></span><span class="lab ' + (h.side || "r") + ' dglass"><span class="ic">' + iconFor(h.icon) + "</span>" + label + "</span>";
    if (photo) {
      b.style.left = h.x + "%";
      b.style.top = h.y + "%";
    }
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      openHotspot(h);
    });
    return b;
  }

  function renderHotspots(list) {
    hotRoot.innerHTML = "";
    photoHot.innerHTML = "";
    liveHotspots = [];
    (list || []).forEach(function (h) {
      const el = hotspotEl(h, photoMode);
      if (photoMode) {
        photoHot.appendChild(el);
        const lab = el.querySelector(".lab");
        if (lab && h.x > 58) { lab.classList.add("l"); lab.classList.remove("r"); }
      } else {
        hotRoot.appendChild(el);
        liveHotspots.push({ el: el, pos: sph(h.yaw, h.pitch, 480), id: h.id, lock: !!h.lock });
      }
    });
  }

  function dots(label, stopIndex, doneAll) {
    renderPassport();
    const box = $("pdots");
    if (!box) return;
    box.hidden = true;
    return;
    $("gradechip").hidden = true;
    let html = "";
    for (let i = 1; i <= 6; i++) {
      const done = doneAll || state.stamps[i - 1];
      const cur = stopIndex === i;
      html += '<div class="pd' + (done && !cur ? " done" : "") + (cur ? " cur" : "") + '">' + (done && !cur ? ICONS.check : i) + "</div>";
    }
    html += '<span class="pdlab">' + label + "</span>";
    box.innerHTML = html;
  }

  function setNext(label) {
    nextBtn.hidden = false;
    nextBtn.innerHTML = label + ' <span aria-hidden="true">→</span>';
    refreshNext();
  }

  function heritageDone() {
    return state.sort.every(function (v) { return v != null; });
  }

  function quizAnswered() {
    return state.quiz.every(function (v) { return v != null; });
  }

  function certificateReady() {
    return state.stamps.every(Boolean) && heritageDone() && quizAnswered();
  }

  function nextBlockReason() {
    const scene = SCENES[state.screen];
    if (scene && scene.stop && !state.stamps[scene.stop - 1]) return "Find the 3 clues and collect the stamp.";
    if (state.screen === "heritage" && !heritageDone()) return "Sort all four cards before you continue.";
    if (state.screen.indexOf("quiz") === 0) {
      const i = Number(state.screen.slice(4));
      if (state.quiz[i] == null) return "Choose an answer before you continue.";
    }
    if (state.screen === "quiz4" && !certificateReady()) return "Fill the passport, finish the heritage sort and answer the quiz.";
    return "";
  }

  function refreshNext() {
    const reason = nextBlockReason();
    nextBtn.setAttribute("aria-disabled", reason ? "true" : "false");
    nextBtn.dataset.blocked = reason ? "1" : "0";
    nextBtn.classList.toggle("blocked", !!reason);
    if (reason) nextBtn.classList.remove("pulse");
    else maybeCueNext();
  }

  function mapSvg(here) {
    const pts = [[18, 120], [150, 82], [96, 64], [88, 52], [146, 110], [92, 14]];
    let marks = "";
    pts.forEach(function (p, i) {
      const n = i + 1;
      const cur = n === here;
      marks += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (cur ? 8.5 : 7.5) + '" fill="' + (cur ? "#DA4E4F" : (state.stamps[i] ? "#050706" : "#fff")) + '" stroke="' + (cur ? "#fff" : "#DA4E4F") + '" stroke-width="1.6"/>';
      marks += '<text x="' + p[0] + '" y="' + (p[1] + 3.2) + '" font-size="8.5" font-weight="700" fill="' + (cur || state.stamps[i] ? "#fff" : "#DA4E4F") + '" text-anchor="middle" font-family="Poppins">' + n + "</text>";
      if (cur) marks += '<text x="196" y="62" font-size="8" font-weight="600" fill="#DA4E4F" font-family="Poppins" text-anchor="end">You are here</text>';
    });
    let stamps = "";
    for (let i = 0; i < 6; i++) {
      stamps += state.stamps[i] ? '<span class="st got">' + ICONS.check + "</span>" : '<span class="st">' + (i + 1) + "</span>";
    }
    const got = state.stamps.filter(Boolean).length;
    return '<div class="map glass" id="mapPanel"><div class="mt"><b>Qutb complex</b><span>map · not to scale</span></div>' +
      '<svg viewBox="0 0 200 132" width="200" height="132" aria-hidden="true">' +
      '<rect x="40" y="30" width="96" height="72" rx="4" fill="#f3e3dc" stroke="#c9a99b" stroke-width="1.2"/>' +
      '<text x="62" y="98" font-size="7.5" fill="#8a6f63" font-family="Poppins">Mosque</text>' +
      '<path d="M18 120 C40 112 60 104 82 70 M82 70 L88 52 M88 52 L120 46 M120 46 L150 82 M150 82 L146 110 M88 52 L92 14" stroke="#DA4E4F" stroke-width="2" stroke-dasharray="4 3" fill="none"/>' +
      marks + "</svg>" +
      '<div class="pass"><span class="pl">' + ICONS.stamp + " Passport</span>" + stamps + '<span class="pc">' + got + "/6</span></div></div>";
  }

  function cluesFound(scene) {
    return (scene.hotspots || []).filter(function (h) { return state.seen[h.id]; }).length;
  }

  function visibleHotspots(scene) {
    const found = cluesFound(scene);
    return (scene.hotspots || []).filter(function (h) {
      return !h.case || found >= 2 || state.seen[h.id];
    });
  }

  function setStep(text, dots) {
    const box = $("hints");
    box.innerHTML = text ? '<div class="stepline" id="stepLine"><span>' + text + "</span>" + (dots || "") + "</div>" : "";
  }

  function clueDots(found) {
    let html = '<span class="dots" aria-hidden="true">';
    for (let i = 0; i < 3; i++) html += i < found ? "●" : "○";
    return html + "</span>";
  }

  function renderPassport() {
    const strip = $("passportStrip");
    if (!strip) return;
    strip.hidden = state.screen === "title";
    const scene = SCENES[state.screen];
    const current = scene && scene.stop ? scene.stop : 0;
    let html = "";
    for (let i = 0; i < 6; i++) {
      const stop = STOPS[i];
      html += '<span class="slot' + (state.stamps[i] ? " got" : "") + (current === stop.n ? " cur" : "") + '" data-slot="' + i + '" title="' + stop.label + '">' +
        "<b>" + (state.stamps[i] ? "✓" : stop.n) + "</b><small>" + stop.label + "</small></span>";
    }
    strip.innerHTML = html;
  }

  function hintsFor(scene) {
    if (!scene || !scene.stop) { setStep(""); return; }
    if (state.stamps[scene.stop - 1]) { setStep("Stamp earned"); return; }
    if (state.step === "look") { setStep("Look around"); return; }
    const found = cluesFound(scene);
    const nextCase = (scene.hotspots || []).find(function (h) { return h.case && !state.seen[h.id]; });
    if (found >= 2 && nextCase) {
      setStep(nextCase.case === 1 ? "Tap the inscription band" : "Tap the unfinished tower", clueDots(found));
      return;
    }
    setStep("Find 3 glowing clues", clueDots(found));
  }

  function wave() {
    let s = '<div class="wave">';
    [8, 18, 14, 16, 12, 20, 11, 17, 21, 9, 18, 13, 15, 10, 19, 12, 16, 14].forEach(function (h) {
      s += '<i style="height:' + h + 'px"></i>';
    });
    return s + "</div>";
  }

  function openHotspot(h) {
    if (state.step !== "clues" && !state.stamps[(SCENES[state.screen] || {}).stop - 1]) return;
    state.seen[h.id] = true;
    if (h.case) state.cases[h.case - 1] = true;
    stage.innerHTML = '<div class="card glass" data-card="' + h.id + '">' +
      '<div class="ct"><div><h2>' + h.title + "</h2></div>" +
      '<button class="x" type="button" id="closeCard" aria-label="Close">' + ICONS.close + "</button></div>" +
      '<p class="t">' + h.body + "</p></div>";
    speak(h.line);
    document.body.classList.add("cardopen");
    $("closeCard").onclick = function () {
      document.body.classList.remove("cardopen");
      stage.innerHTML = "";
      afterClue();
    };
    const scene = SCENES[state.screen];
    renderHotspots(visibleHotspots(scene));
    hintsFor(scene);
  }

  function afterClue() {
    const scene = SCENES[state.screen];
    if (!scene || !scene.stop) return;
    renderHotspots(visibleHotspots(scene));
    if (cluesFound(scene) >= 3 && !state.stamps[scene.stop - 1]) awardStamp(scene.stop);
    else hintsFor(scene);
  }

  function awardStamp(n) {
    state.stamps[n - 1] = true;
    state.step = "stamp";
    stopVoice();
    const place = STOPS[n - 1].label.toUpperCase();
    const moment = document.createElement("div");
    moment.className = "stampmoment";
    moment.id = "stampMoment";
    moment.innerHTML = '<div class="bigstamp"><span>' + place + '</span><b>✓</b></div>';
    document.body.appendChild(moment);
    if (state.sound) {
      const chime = new Audio("assets/audio/stamp_chime.mp3");
      chime.volume = 0.8;
      chime.play().catch(function () {});
      logAudio("chime", "stamp_chime");
    }
    hintsFor(SCENES[state.screen]);
    setNext("Next");
    nextBtn.classList.remove("pulse");
    setTimeout(function () {
      flyStamp(n - 1, moment);
    }, 2000);
  }

  function flyStamp(index, moment) {
    const slot = document.querySelector('[data-slot="' + index + '"]');
    const fly = moment || document.createElement("div");
    fly.className = "stampmoment fly";
    const end = slot ? slot.getBoundingClientRect() : { left: innerWidth / 2, top: 24, width: 28, height: 28 };
    const stamp = fly.querySelector(".bigstamp") || fly;
    stamp.style.left = (end.left + end.width / 2) + "px";
    stamp.style.top = (end.top + end.height / 2) + "px";
    stamp.style.transform = "translate(-50%, -50%) scale(.22)";
    setTimeout(function () {
      fly.remove();
      renderPassport();
      speak("stamp" + (index + 1));
      nextBtn.classList.add("pulse");
      refreshNext();
    }, 700);
  }

  function stopChrome() {
    return "";
  }

  /* ---------- detective ---------- */
  function handleDetectiveTap(e) {
    if (e.target.closest("button, .task, header, .next")) return;
    if (state.screen === "case1") {
      const target = sph(267, 28, 480);
      const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      ray.ray.closestPointToPoint(target, hit);
      const dist = hit.distanceTo(target);
      if (dist < 42) solveCase(1, e.clientX, e.clientY);
      else missCase(1, e.clientX, e.clientY);
    } else if (state.screen === "case2") {
      const rect = photoMove.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const onAlai = x > 4 && x < 46 && y > 8 && y < 92;
      const onQutub = x > 58 && x < 78 && y > 8 && y < 62;
      if (onAlai) solveCase(2, e.clientX, e.clientY);
      else if (onQutub) missCase(2, e.clientX, e.clientY, true);
      else missCase(2, e.clientX, e.clientY, false);
    }
  }

  function missCase(n, x, y, qutub) {
    state.hints = Math.min(2, state.hints + 1);
    speak(n === 1 ? (state.hints === 1 ? "case1_bad" : "case1_h1") : "case2_bad");
    const mark = document.createElement("div");
    mark.className = "mark bad";
    mark.style.left = x + "px";
    mark.style.top = y + "px";
    mark.textContent = "×";
    document.body.appendChild(mark);
    setTimeout(function () { mark.remove(); }, 1400);
    const hint = $("hintCount");
    if (hint) hint.textContent = "Clues used: " + state.hints + " of 2";
    if (n === 1 && state.hints >= 2) {
      toast("Hint: the band sits just under a balcony.");
      highlightCase1();
    }
    if (qutub) toast("Not this one. The Qutub Minar is finished!");
  }

  function solveCase(n, x, y) {
    state.cases[n - 1] = true;
    const follow = $("lensFollow");
    if (follow) follow.hidden = true;
    speak(n === 1 ? "case1_ok" : "case2_ok", {
      then: function () {
        if (n === 2 && state.screen === "case2") speak("case2_done");
      }
    });
    const lens = document.createElement("div");
    lens.className = "lens";
    lens.style.width = "180px";
    lens.style.height = "180px";
    lens.style.left = (x - 90) + "px";
    lens.style.top = (y - 90) + "px";
    document.body.appendChild(lens);
    const mark = document.createElement("div");
    mark.className = "mark ok";
    mark.style.left = x + "px";
    mark.style.top = (y - 70) + "px";
    mark.innerHTML = ICONS.check;
    document.body.appendChild(mark);
    setTimeout(function () { lens.remove(); mark.remove(); }, 2400);
    renderDetective(n, true);
    refreshNext();
  }

  function renderDetective(n, solved) {
    const title = n === 1 ? "Find the inscription band" : "Spot the unfinished minar";
    const body = n === 1
      ? "Sultans used beautiful Arabic writing as decoration. Drag to look, then tap the band of carved writing."
      : "Alauddin Khalji wanted a tower <b>twice as tall</b> as the Qutub Minar. Look around and tap the tower that was never finished.";
    const fb = solved
      ? '<div class="fb"><div class="fi">' + ICONS.check + '</div><div><b>Case solved!</b><span>' + (n === 1 ? "These bands are carved Arabic inscriptions." : "This is the <b>Alai Minar</b>. Only its first storey, about 25 m of rough rubble stone, was built. Work stopped when Alauddin Khalji died in 1316.") + "</span></div></div>"
      : "";
    const badge = state.cases[0] && state.cases[1] ? '<span class="badge">Detective badge unlocked</span>' : "";
    stage.innerHTML = '<div class="task glass"><div class="eyebrow">Monument Detective · Case ' + n + ' of 2</div><h2>' + title + "</h2><p>" + body + "</p>" + fb +
      '<div class="hint"><span id="hintCount">Clues used: ' + state.hints + ' of 2</span>' + badge + "</div></div>";
  }

  /* ---------- screens ---------- */
  function clearMarks() {
    document.querySelectorAll(".lens, .mark, .tip").forEach(function (n) {
      if (n.id === "lensFollow") { n.hidden = true; return; }
      n.remove();
    });
  }

  function go(name, silent) {
    stopVoice();
    clearTimeout(idleTimer);
    clearMarks();
    state.screen = name;
    holdCue = true;
    cueScreen = "";
    state.idleCount = 0;
    document.body.dataset.screen = name;
    document.body.classList.remove("endscene");
    document.body.classList.remove("cardopen");
    if (name.indexOf("quiz") !== 0) {
      document.body.classList.remove("noscene");
      document.body.classList.remove("quizscene");
    }
    stage.innerHTML = "";
    hotRoot.innerHTML = "";
    photoHot.innerHTML = "";
    liveHotspots = [];
    $("hints").innerHTML = "";
    cap.hidden = !state.cc;
    nextBtn.hidden = false;

    renderPassport();
    nextBtn.classList.remove("pulse");
    if (name === "title") return showTitle();
    if (name === "story") return showStory();
    if (name === "howto") return showHowto();
    if (name.indexOf("quiz") === 0) return showQuiz(Number(name.slice(4)));
    if (name === "end") return showEnd();
    if (name === "heritage") return showHeritage();
    const lens = $("lensFollow");
    if (lens) lens.hidden = true;
    return showStop(name);
  }

  function mountScene(scene) {
    if (scene.kind === "photo") {
      showPhoto(scene.src, false, scene.wide, scene.focus);
    } else {
      hidePhoto();
      const mobile = innerWidth < 820;
      view.yaw = mobile && scene.myaw != null ? scene.myaw : scene.yaw;
      view.pitch = mobile && scene.mpitch != null ? scene.mpitch : scene.pitch;
      view.auto = !!scene.auto;
      showPano(scene.pano);
    }
  }

  function showTitle() {
    $("pdots").hidden = true;
    $("gradechip").hidden = true;
    renderPassport();
    nextBtn.hidden = true;
    cap.hidden = true;
    mountScene(SCENES.title);
    stage.innerHTML =
      '<div class="live chip dglass"><span class="rec"></span>LIVE 360° · real photography · <span style="opacity:.8">drag to look around</span></div>' +
      '<div class="titlecard glass">' +
      '<div class="eyebrow">Qutb complex · Mehrauli, Delhi · UNESCO World Heritage Site</div>' +
      "<h1>Step inside the<br><span>Qutub Minar</span></h1>" +
      '<p class="lead">Fill Meher\'s passport. Visit 6 places and collect every stamp.</p>' +
      '<div class="nameRow"><input id="studentName" maxlength="40" placeholder="Your name, for the certificate" value="' + (state.name || "") + '"></div>' +
      '<div class="cta"><button class="b1" type="button" id="btnVR">Enter VR</button><button class="b2" type="button" id="btnStart">Start</button></div></div>';
    $("btnVR").onclick = function () { startAmbient(); enterVR(); };
    $("btnStart").onclick = startLesson;
    $("studentName").addEventListener("keydown", function (e) { if (e.key === "Enter") startLesson(); });
  }

  function startLesson() {
    const input = $("studentName");
    const name = (input && input.value || "").trim();
    if (!name) {
      toast("Please enter your name for the certificate.");
      if (input) input.focus();
      return;
    }
    state.name = name;
    startAmbient();
    go("story");
  }

  function showStory() {
    mountScene(SCENES.story);
    renderPassport();
    const slots = [1, 2, 3, 4, 5, 6].map(function (n) { return '<span class="pslot">' + n + "</span>"; }).join("");
    stage.innerHTML =
      '<div class="journal glass" id="storyPassport"><div class="jt">Heritage Passport</div>' +
      '<p class="hand">Meher\'s grandfather left her a Heritage Passport with 6 empty stamp boxes. Visit all 6 places, find the clues, and stamp each box to become a Heritage Explorer.</p>' +
      '<div class="pslots">' + slots + "</div></div>";
    setNext("Next");
    speak("story");
  }

  function showHowto() {
    if (state.howtoSeen) { go("stop1"); return; }
    mountScene(SCENES.howto);
    stage.innerHTML = '<div class="journal glass howto" id="howtoCard"><div class="jt">How to play</div>' +
      "<p>Drag or move your phone to look around.</p><p>Tap the glowing clues.</p><p>Collect a stamp at each stop.</p></div>";
    nextBtn.hidden = true;
    speak("howto");
    setTimeout(function () {
      if (state.screen !== "howto") return;
      state.howtoSeen = true;
      go("stop1");
    }, 3000);
  }

  function showStop(name) {
    const scene = SCENES[name];
    mountScene(scene);
    renderPassport();
    stage.innerHTML = "";
    setNext("Next");
    if (state.stamps[scene.stop - 1]) {
      state.step = "stamp";
      renderHotspots(scene.hotspots);
      hintsFor(scene);
      nextBtn.classList.add("pulse");
      return;
    }
    state.step = "look";
    hotRoot.innerHTML = "";
    photoHot.innerHTML = "";
    hintsFor(scene);
    const beginClues = function () {
      if (state.screen !== name || state.step !== "look") return;
      state.step = "clues";
      renderHotspots(visibleHotspots(scene));
      hintsFor(scene);
      refreshNext();
    };
    if (!state.sound) setTimeout(beginClues, 1200);
    else speak(scene.intro, { then: beginClues });
  }

  function highlightCase1() {
    hotRoot.innerHTML = "";
    liveHotspots = [];
    const el = document.createElement("button");
    el.type = "button";
    el.className = "hs casehint";
    el.dataset.hotspot = "caseTarget";
    el.setAttribute("aria-label", "Inscription band");
    el.innerHTML = '<span class="dot"></span>';
    el.addEventListener("click", function (ev) {
      ev.stopPropagation();
      const r = el.getBoundingClientRect();
      solveCase(1, r.left + 8, r.top + 8);
    });
    hotRoot.appendChild(el);
    liveHotspots.push({ el: el, pos: sph(267, 28, 480), id: "caseTarget" });
  }

  function showCase(n) {
    const scene = SCENES[n === 1 ? "case1" : "case2"];
    mountScene(scene);
    dots("Stop " + scene.stop + " of 6 · " + STOPS[scene.stop - 1].name, scene.stop);
    state.hints = 0;
    renderDetective(n, state.cases[n - 1]);
    setNext("Next");
    speak(n === 1 ? "case1" : "case2");
    liveHotspots = [];
    hotRoot.innerHTML = "";
    photoHot.innerHTML = "";
    const lens = $("lensFollow");
    if (lens) {
      lens.hidden = n !== 1 || state.cases[0];
      applyCamera();
      camera.updateMatrixWorld();
      const target = sph(267, 28, 480).project(camera);
      const lx = (target.x * 0.5 + 0.5) * innerWidth;
      const ly = (-target.y * 0.5 + 0.5) * innerHeight;
      lens.style.left = Math.round(lx - 70) + "px";
      lens.style.top = Math.round(ly - 70) + "px";
    }
  }

  function showHeritage() {
    const scene = SCENES.heritage;
    mountScene(scene);
    dots("Heritage & conservation", 0, true);
    renderHotspots(scene.hotspots);
    const cards = SORT.map(function (c, i) {
      const v = state.sort[i];
      const cls = v == null ? "q" : (v ? "ok" : "no");
      const mark = v == null ? "?" : (v ? "✓" : "×");
      return '<button class="sc ' + cls + '" type="button" data-sort="' + i + '"><span class="si">' + mark + "</span>" + c.t + "</button>";
    }).join("");
    stage.innerHTML =
      '<div class="cons glass"><h2>Sort each card</h2>' +
      '<p>Sort each card. Would you do this at a monument?</p>' +
      '<div class="sort">' + cards + "</div></div>";
    setStep("Sort each card");
    stage.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.onclick = function () {
        const i = Number(btn.dataset.sort);
        state.sort[i] = SORT[i].ok;
        showHeritageKeep();
      };
    });
    setNext("Next");
    speak("heritage");
  }

  function showHeritageKeep() {
    const cards = SORT.map(function (c, i) {
      const v = state.sort[i];
      const cls = v == null ? "q" : (v ? "ok" : "no");
      const mark = v == null ? "?" : (v ? "✓" : "×");
      return '<button class="sc ' + cls + '" type="button" data-sort="' + i + '"><span class="si">' + mark + "</span>" + c.t + "</button>";
    }).join("");
    const sort = stage.querySelector(".sort");
    if (sort) sort.innerHTML = cards;
    stage.querySelectorAll("[data-sort]").forEach(function (btn) {
      btn.onclick = function () {
        const i = Number(btn.dataset.sort);
        state.sort[i] = SORT[i].ok;
        showHeritageKeep();
      };
    });
    refreshNext();
  }

  function showQuiz(i) {
    const itemBg = QUIZ[i];
    showPhoto(itemBg.img, true, false, 50);
    document.body.classList.add("noscene");
    document.body.classList.add("quizscene");
    document.body.classList.remove("endscene");
    const item = QUIZ[i];
    dots("Check · Question " + (i + 1) + " of 5", 0, true);
    const bars = QUIZ.map(function (_, k) {
      return "<i class=\"" + (k < i ? "d" : k === i ? "c" : "") + "\"></i>";
    }).join("");
    const opts = item.opts.map(function (o) {
      return '<button class="o" type="button" data-opt="' + o[0] + '"><span>' + o[0] + "</span>" + o[1] + "</button>";
    }).join("");
    stage.innerHTML =
      '<div class="quizwrap"><div class="ph" style="background-image:url(' + item.img + ')"><span class="plab dglass">' + item.cap + "</span></div>" +
      '<div class="qcard glass"><div class="qh"><span class="eyebrow">Question ' + (i + 1) + ' of 5</span><div class="bar">' + bars + "</div></div>" +
      "<h2>" + item.q + "</h2><div class=\"opts\">" + opts + '</div><div id="qfb"></div></div></div>';
    stage.querySelectorAll("[data-opt]").forEach(function (btn) {
      btn.onclick = function () { answerQuiz(i, btn.dataset.opt); };
    });
    setStep("Choose one answer");
    setNext(i === 4 ? "See my badge" : "Next question");
    speak(item.id);
    if (state.quiz[i]) answerQuiz(i, state.quiz[i], true);
  }

  function answerQuiz(i, choice, silent) {
    const item = QUIZ[i];
    const right = choice === item.ans;
    if (state.quiz[i] == null) state.quiz[i] = choice;
    stage.querySelectorAll("[data-opt]").forEach(function (btn) {
      btn.classList.toggle("right", btn.dataset.opt === item.ans);
      btn.classList.toggle("wrong", btn.dataset.opt === choice && !right);
    });
    const fb = $("qfb");
    if (fb) {
      fb.innerHTML = '<div class="qfb"><b>' + (right ? "Correct! " : "Not quite. ") + "</b>" + item.ok +
        (right ? "" : ' <a href="#" data-revisit="' + item.stop + '">Revisit stop</a>') + "</div>";
      const link = fb.querySelector("[data-revisit]");
      if (link) link.onclick = function (e) { e.preventDefault(); go(item.stop); };
    }
    const score = state.quiz.filter(function (c, k) { return c && c === QUIZ[k].ans; }).length;
    scorm.score(score);
    if (!silent) speak(item.id + (right ? "_ok" : "_bad"));
    refreshNext();
  }

  function quizScore() {
    return state.quiz.filter(function (c, k) { return c === QUIZ[k].ans; }).length;
  }

  function showEnd() {
    if (!certificateReady()) {
      go("quiz4");
      toast("Fill the passport, finish the heritage sort and answer the quiz.");
      return;
    }
    hidePhoto();
    showPano("inside");
    canvas.style.visibility = "visible";
    view.yaw = innerWidth < 820 ? 268 : 286; view.pitch = innerWidth < 820 ? 36 : 42; view.auto = false;
    document.body.classList.remove("noscene");
    document.body.classList.add("endscene");
    dots(state.stamps.every(Boolean) ? "Complete · all 6 stamps" : "Complete · " + state.stamps.filter(Boolean).length + "/6 stamps", 0, state.stamps.every(Boolean));
    const stamps = STOPS.map(function (s, i) {
      const rot = [-8, 6, -4, 9, -10, 5][i];
      return '<div class="stp" style="transform:rotate(' + rot + 'deg)"><span class="sn">' + s.n + "</span><b>" + s.label + "</b><i>" + (state.stamps[i] ? "✓" : "") + "</i></div>";
    }).join("");
    const hotspots = Object.keys(state.seen).length;
    stage.innerHTML =
      '<div class="endwrap"><div class="cert glass">' +
      '<div class="medal"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#DA4E4F"/><circle cx="60" cy="60" r="47" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/><path d="M54 26h12l1 8h-14zM52 36h16l2 16H50zM49 54h22l3 22H46zM45 78h30l3 18H42z" fill="#fff"/></svg></div>' +
      '<div class="eyebrow">Badge earned</div><h1>Heritage Explorer</h1>' +
      '<p class="nm">Awarded to <b id="certName"></b> · Class 7</p>' +
      '<p class="desc">for filling the Heritage Passport and completing the check.</p>' +
      '<div class="stats"><div><b>' + state.stamps.filter(Boolean).length + '/6</b><span>stamps</span></div><div><b>' + hotspots + '</b><span>clues</span></div><div><b>' + quizScore() + '/5</b><span>quiz</span></div></div>' +
      '<div class="epass"><div class="pt">' + (state.stamps.every(Boolean) ? "Heritage passport complete" : "Heritage passport · " + state.stamps.filter(Boolean).length + "/6") + '</div><div class="stamps">' + stamps + "</div></div>" +
      '<div class="mini"><button class="cl" type="button" id="dlCert">Download certificate</button></div></div></div>';
    $("certName").textContent = state.name || "Student";
    $("dlCert").onclick = downloadCert;
    nextBtn.hidden = true;
    speak("end");
    scorm.complete(quizScore());
  }

  function downloadCert() {
    const draw = function () {
    const c = document.createElement("canvas");
    c.width = 1400; c.height = 990;
    const g = c.getContext("2d");
    g.fillStyle = "#FEF8F8"; g.fillRect(0, 0, 1400, 990);
    g.fillStyle = "#DA4E4F"; g.fillRect(0, 0, 1400, 18); g.fillRect(0, 972, 1400, 18);
    g.fillStyle = "#050706";
    g.font = "700 28px Poppins, sans-serif";
    g.fillText("The Class of One", 80, 80);
    g.fillStyle = "#DA4E4F";
    g.font = "600 18px Poppins, sans-serif";
    g.fillText("HERITAGE EXPLORER", 80, 150);
    g.fillStyle = "#050706";
    g.font = "700 64px Poppins, sans-serif";
    g.fillText("Certificate", 80, 230);
    g.font = "400 26px Poppins, sans-serif";
    g.fillText("Awarded to", 80, 310);
    g.font = "700 48px Poppins, sans-serif";
    g.fillStyle = "#DA4E4F";
    g.fillText(state.name || "Student", 80, 375);
    g.fillStyle = "#050706";
    g.font = "400 24px Poppins, sans-serif";
    wrapText(g, "for exploring the Qutb complex, Mehrauli, Delhi, in a 360° VR field trip, and completing the Grade 7 heritage check.", 80, 440, 1100, 34);
    g.font = "600 22px Poppins, sans-serif";
    g.fillText("Stops " + state.stamps.filter(Boolean).length + "/6    Cases " + state.cases.filter(Boolean).length + "/2    Quiz " + quizScore() + "/5", 80, 560);
    g.font = "400 18px Poppins, sans-serif";
    g.fillStyle = "#555";
    g.fillText(new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }), 80, 620);
    g.fillText("Powered by Edulectual LMS", 80, 900);
    const a = document.createElement("a");
    a.download = "heritage-explorer-" + (state.name || "student").replace(/\s+/g, "-") + ".png";
    a.href = c.toDataURL("image/png");
    a.click();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    else draw();
  }

  function wrapText(g, text, x, y, max, lh) {
    const words = text.split(" ");
    let line = "";
    words.forEach(function (w) {
      const test = line + w + " ";
      if (g.measureText(test).width > max) { g.fillText(line, x, y); line = w + " "; y += lh; }
      else line = test;
    });
    g.fillText(line, x, y);
  }

  function advance() {
    const blocked = nextBlockReason();
    if (blocked) {
      toast(blocked);
      refreshNext();
      return;
    }
    cueScreen = state.screen;
    stopVoice();
    const i = ORDER.indexOf(state.screen);
    if (i >= 0 && i < ORDER.length - 1) go(ORDER[i + 1]);
  }

  nextBtn.addEventListener("click", function () {
    state.idleCount = 0;
    advance();
  });

  $("btnSound").onclick = function () {
    state.sound = !state.sound;
    $("btnSound").classList.toggle("off", !state.sound);
    $("btnSound").innerHTML = state.sound ? ICONS.sound : ICONS.mute;
    if (!state.sound) { stopVoice(); ambient.pause(); }
    else startAmbient();
  };
  $("btnCC").onclick = function () {
    state.cc = !state.cc;
    $("btnCC").setAttribute("aria-pressed", state.cc ? "true" : "false");
    $("btnCC").classList.toggle("off", !state.cc);
    const onScreen = (stage.innerText || "").replace(/\s+/g, " ");
    const duplicate = capText.textContent && onScreen.indexOf(capText.textContent.replace(/\s+/g, " ")) >= 0;
    cap.hidden = !state.cc || !capText.textContent || duplicate;
  };
  $("btnRestart").onclick = function () {
    state.stamps = [false, false, false, false, false, false];
    state.seen = {};
    state.cases = [false, false];
    state.quiz = [null, null, null, null, null];
    state.sort = [null, null, null, null];
    state.pledge = false;
    go("title");
  };
  $("lnkClass").onclick = function () { document.body.classList.toggle("big"); };
  $("lnkTeacher").onclick = openJump;
  $("btnTeacher").onclick = openJump;
  $("passportStrip").onclick = function () {
    $("sheet").innerHTML = "<h2>Heritage Passport</h2><p>" + state.stamps.filter(Boolean).length + " of 6 stamps collected.</p><div class=\"pslots big\">" +
      STOPS.map(function (s, i) { return '<span class="pslot' + (state.stamps[i] ? " got" : "") + '">' + (state.stamps[i] ? "✓" : s.n) + "<small>" + s.label + "</small></span>"; }).join("") +
      '</div><p style="margin-top:12px"><button class="col" type="button" id="closeModal">Close</button></p>';
    $("modal").classList.add("on");
    $("closeModal").onclick = function () { $("modal").classList.remove("on"); };
  };
  $("lnkCredits").onclick = openCredits;

  function openJump() {
    const items = [
      ["title", "Title"], ["story", "Passport"], ["stop1", "Stop 1"], ["stop2", "Stop 2"],
      ["stop3", "Stop 3"], ["stop4", "Stop 4"], ["stop5", "Stop 5"], ["stop6", "Stop 6"],
      ["heritage", "Heritage"], ["quiz0", "Quiz"], ["end", "Certificate"]
    ];
    const here = SCENES[state.screen] && SCENES[state.screen].stop ? SCENES[state.screen].stop : 1;
    $("sheet").innerHTML = "<h2>Teacher menu</h2><div class=\"jump\">" +
      items.map(function (it) { return '<button type="button" data-jump="' + it[0] + '">' + it[1] + "</button>"; }).join("") +
      '</div><div class="teachacts"><button type="button" id="jumpMap">Map</button><button type="button" id="jumpGyro">Move phone to look</button><button type="button" id="jumpClass">Show on class screen</button><button type="button" id="jumpRestart">Restart</button></div>' +
      mapSvg(here) +
      '<p style="margin-top:12px"><a href="teacher/">Dashboard</a> · <a href="teacher/lesson-plan.html">Lesson plan</a> · <a href="teacher/checklist.html">Class checklist</a> · <button type="button" id="jumpCredits">Image credits</button></p>';
    $("modal").classList.add("on");
    $("sheet").querySelectorAll("[data-jump]").forEach(function (b) {
      b.onclick = function () {
        if (!state.name) state.name = "Student";
        if (b.dataset.jump === "end") {
          state.stamps = [true, true, true, true, true, true];
          state.cases = [true, true];
          state.sort = [true, false, true, false];
          state.quiz = QUIZ.map(function (q) { return q.ans; });
        }
        if (b.dataset.jump !== "howto") state.howtoSeen = true;
        $("modal").classList.remove("on");
        go(b.dataset.jump);
      };
    });
    const cred = $("jumpCredits");
    if (cred) cred.onclick = openCredits;
    $("jumpMap").onclick = function () {
      const m = $("mapPanel");
      if (m) m.classList.toggle("open");
    };
    $("jumpGyro").onclick = function () { $("modal").classList.remove("on"); requestGyro(); };
    $("jumpClass").onclick = function () { document.body.classList.toggle("big"); $("modal").classList.remove("on"); };
    $("jumpRestart").onclick = function () { $("btnRestart").click(); };
  }

  function openCredits() {
    $("sheet").innerHTML = "<h2>Image and sound credits</h2>" +
      "<p>All monument images are real photographs. No AI-generated imagery is used. Cropped and resized copies are shared under the same licence as the source.</p><ul>" +
      "<li>Qutub Minar Complex Inside Panorama — Samthe030601, <a href=\"https://commons.wikimedia.org/wiki/File:Qutub_Minar_Complex_Inside_Panorama.jpg\">CC BY-SA 4.0</a></li>" +
      "<li>Qutub Minar Complex Outside Panorama — Samthe030601, <a href=\"https://commons.wikimedia.org/wiki/File:Qutub_Minar_Complex_Outside_Panorama.jpg\">CC BY-SA 4.0</a></li>" +
      "<li>The Iron pillar of Delhi 01 — Hridya08, CC BY-SA 4.0</li>" +
      "<li>Delhi Iron pillar, 2010-09-27 — Aiwok, CC BY-SA 3.0</li>" +
      "<li>Qutub Minar and Alai Minar — Tarun Bhardwaj, CC BY-SA 4.0</li>" +
      "<li>Alai darwaza — Vssun, public domain</li>" +
      "<li>Alai Darwaza 05 — Indrajit Das, CC BY-SA 4.0</li>" +
      "<li>Qutub Minar - Detail — Andrew Moore, CC BY-SA 2.0</li>" +
      "<li>Quwwat ul-Islam Mosque courtyard — Pallav.journo, CC BY-SA 4.0</li>" +
      "<li>Birdsong: Huamei recordings by Jidanni, CC0, Wikimedia Commons. A very soft generated air bed sits under the birds.</li>" +
      "<li>Narration: Indian English voice, generated for this lesson.</li>" +
      "<li>Logo: The Class of One.</li></ul>" +
      '<p style="margin-top:12px"><button class="col" type="button" id="closeModal">Close</button></p>';
    $("modal").classList.add("on");
    $("closeModal").onclick = function () { $("modal").classList.remove("on"); };
  }
  $("modal").addEventListener("click", function (e) {
    if (e.target === $("modal")) $("modal").classList.remove("on");
  });

  /* QA hooks */
  window.__g7 = {
    state: state,
    view: view,
    go: go,
    project: function (id) {
      const hs = liveHotspots.find(function (h) { return h.id === id; });
      if (!hs) return null;
      const el = hs.el;
      return { x: Number(el.dataset.x), y: Number(el.dataset.y), hidden: el.classList.contains("hide") };
    },
    voicePlaying: function () { return speaking && !voice.paused; },
    speaking: function () { return speaking; }
  };

  if (location.search.indexOf("cal=1") >= 0) $("cal").style.display = "block";
  const jump = new URLSearchParams(location.search).get("jump");
  resize();
  if (jump && ORDER.indexOf(jump) >= 0) {
    state.name = "Student";
    startAmbient();
    state.howtoSeen = true;
    if (jump === "end") {
      state.stamps = [true, true, true, true, true, true];
      state.cases = [true, true];
      state.sort = [true, false, true, false];
      state.quiz = QUIZ.map(function (q) { return q.ans; });
    }
    go(jump);
  } else {
    go("title");
  }
})();
