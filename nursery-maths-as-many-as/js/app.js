(function () {
  var LINES = {};
  var stage = document.getElementById("stage");
  var dotsEl = document.getElementById("dots");
  var soundBtn = document.getElementById("soundBtn");
  var ccBtn = document.getElementById("ccBtn");
  var replayBtn = document.getElementById("replayBtn");

  var SCREENS = ["start", "story", "match", "game", "check", "end"];
  var state = { screen: "start", muted: false, cc: false, lastKey: "start", stars: 0 };
  var audio = new Audio();
  var speakWait = null;

  function duckSVG() {
    return '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="84" rx="24" ry="6" fill="rgba(15,23,42,.12)"/>' +
      '<ellipse cx="50" cy="56" rx="28" ry="20" fill="#F6C945"/>' +
      '<ellipse cx="54" cy="58" rx="14" ry="9" fill="#E2AE2C"/>' +
      '<circle cx="30" cy="38" r="18" fill="#F6C945"/>' +
      '<circle cx="24" cy="35" r="3.4" fill="#0F172A"/>' +
      '<circle cx="25.2" cy="33.8" r="1.2" fill="#fff"/>' +
      '<circle cx="34" cy="44" r="3.2" fill="#F3B7C8"/>' +
      '<ellipse cx="12" cy="42" rx="10" ry="5.5" fill="#F0A04B"/>' +
      '<path d="M18 46 q8 4 14 0" stroke="#E2AE2C" stroke-width="2" fill="none"/>' +
      "</svg>";
  }

  function padSVG() {
    return '<svg viewBox="0 0 104 78" aria-hidden="true">' +
      '<ellipse cx="52" cy="44" rx="44" ry="24" fill="#E8898A"/>' +
      '<ellipse cx="52" cy="40" rx="36" ry="19" fill="#FBE4E4"/>' +
      '<path d="M52 40 L86 30" stroke="#DA4E4F" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      "</svg>";
  }

  function cupSVG() {
    return '<svg viewBox="0 0 96 96" aria-hidden="true">' +
      '<ellipse cx="48" cy="84" rx="22" ry="5" fill="rgba(15,23,42,.12)"/>' +
      '<path d="M26 30 h44 l-7 40 h-30 z" fill="#DA4E4F"/>' +
      '<ellipse cx="48" cy="30" rx="22" ry="8" fill="#7EC8E3"/>' +
      '<path d="M70 40 q16 8 0 22" stroke="#E8898A" stroke-width="6" fill="none"/>' +
      "</svg>";
  }

  function saucerSVG() {
    return '<svg viewBox="0 0 96 72" aria-hidden="true">' +
      '<ellipse cx="48" cy="40" rx="40" ry="16" fill="#FBE4E4"/>' +
      '<ellipse cx="48" cy="38" rx="26" ry="10" fill="#E8898A"/>' +
      "</svg>";
  }

  function starSVG(on) {
    return '<svg class="star' + (on ? " on" : "") + '" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 l6 13 14 1.6-10.4 9.4 3 13.8L24 35.2 11.4 41.8l3-13.8L4 18.6 18 17z" fill="#F6C945" stroke="#E2AE2C" stroke-width="1.6"/></svg>';
  }

  function pondDecor() {
    return '<span class="cloud" style="width:86px;left:8%;top:12%"></span>' +
      '<span class="cloud" style="width:70px;left:68%;top:18%;animation-delay:1.2s"></span>' +
      '<span class="ripple" style="left:18%;top:62%;width:64px;height:64px"></span>' +
      '<span class="ripple" style="left:62%;top:70%;width:52px;height:52px;animation-delay:.8s"></span>';
  }

  function stopSpeak() {
    audio.pause();
    if (speakWait) { speakWait(); speakWait = null; }
  }

  function showCaption(text) {
    var cap = document.getElementById("caption");
    if (!cap) return;
    cap.hidden = !state.cc || !text;
    cap.textContent = text || "";
  }

  function speak(key) {
    state.lastKey = key;
    var text = LINES[key] || "";
    showCaption(text);
    stopSpeak();
    if (state.muted || !text) return Promise.resolve();
    audio.src = "audio/" + key + ".mp3";
    return new Promise(function (resolve) {
      speakWait = resolve;
      audio.onended = function () { speakWait = null; resolve(); };
      audio.onerror = function () { speakWait = null; resolve(); };
      audio.play().catch(function () { speakWait = null; resolve(); });
    });
  }

  function sfx(name) {
    if (state.muted) return;
    var a = new Audio("audio/" + name + ".mp3");
    a.volume = 0.65;
    a.play().catch(function () {});
  }

  function react(el, kind) {
    if (!el) return;
    el.classList.remove("happy", "cheer");
    void el.offsetWidth;
    el.classList.add(kind || "happy");
    sfx(kind === "cheer" ? "sfx_star" : "sfx_pop");
  }

  function burst() {
    var box = document.getElementById("confetti");
    if (!box) return;
    var colors = ["#DA4E4F", "#7EC8E3", "#F6C945", "#F0A3A4", "#FEF8F8"];
    var html = "";
    for (var i = 0; i < 26; i++) {
      html += '<i style="left:' + (Math.random() * 100) + "%;background:" + colors[i % colors.length] + ";animation-delay:" + (Math.random() * 0.25) + 's"></i>';
    }
    box.innerHTML = html;
  }

  function shell(inner) {
    stage.innerHTML = inner + '<div class="caption" id="caption" hidden></div><div class="confetti" id="confetti"></div>';
    showCaption(LINES[state.lastKey] || "");
  }

  function renderDots() {
    var i = SCREENS.indexOf(state.screen);
    dotsEl.innerHTML = SCREENS.map(function (name, idx) {
      var cls = idx < i ? "done" : idx === i ? "on" : "";
      return '<button class="dot ' + cls + '" type="button" data-screen="' + name + '" aria-label="Step ' + (idx + 1) + '"></button>';
    }).join("");
    dotsEl.querySelectorAll(".dot").forEach(function (btn) {
      btn.onclick = function () { go(btn.getAttribute("data-screen")); };
    });
  }

  function go(screen) {
    state.screen = screen;
    render();
  }

  function renderStart() {
    shell(
      '<section class="screen gate">' +
        '<img class="logo logo-title" src="assets/brand/classofone_logo.png" alt="">' +
        '<div class="pond hero-pond">' + pondDecor() +
          '<div class="pad-slot" style="left:58%;top:48%">' + padSVG() + "</div>" +
          '<button class="actor bob" type="button" style="left:16%;top:28%">' + duckSVG() + "</button>" +
          '<button class="actor bob" type="button" style="left:36%;top:40%;animation-delay:.3s">' + duckSVG() + "</button>" +
        "</div>" +
        "<h1>As many as</h1>" +
        "<p>Tap, drag, and match.</p>" +
        '<button class="bigbtn" id="startBtn" type="button">Start</button>' +
      "</section>"
    );
    stage.querySelectorAll(".actor").forEach(function (el) {
      el.onclick = function () { react(el, "happy"); };
    });
    document.getElementById("startBtn").onclick = function () {
      sfx("sfx_whoosh");
      go("story");
    };
    speak("start");
  }

  function renderStory() {
    shell(
      '<section class="screen">' +
        '<div class="banner">Does every duck have a pad?</div>' +
        '<div class="pond" id="pond">' + pondDecor() +
          '<div class="pad-slot" style="left:8%;top:58%">' + padSVG() + "</div>" +
          '<div class="pad-slot" style="left:38%;top:62%">' + padSVG() + "</div>" +
          '<div class="pad-slot" style="left:68%;top:58%">' + padSVG() + "</div>" +
          '<button class="actor bob" type="button" style="left:9%;top:40%">' + duckSVG() + "</button>" +
          '<button class="actor bob" type="button" style="left:39%;top:44%;animation-delay:.2s">' + duckSVG() + "</button>" +
          '<button class="actor bob" type="button" style="left:69%;top:40%;animation-delay:.4s">' + duckSVG() + "</button>" +
        "</div>" +
        '<div class="actions"><button class="bigbtn" id="storyNext" type="button">Next</button></div>' +
      "</section>"
    );
    stage.querySelectorAll(".actor").forEach(function (el) {
      el.onclick = function () { react(el, "happy"); sfx("sfx_splash"); };
    });
    document.getElementById("storyNext").onclick = function () { go("match"); };
    speak("st4").then(function () {
      if (state.screen === "story") speak("st5");
    });
  }

  function hit(el, x, y) {
    var r = el.getBoundingClientRect();
    return x >= r.left - 16 && x <= r.right + 16 && y >= r.top - 16 && y <= r.bottom + 16;
  }

  function enableDrag(item, pond, onDrop) {
    var dragging = false, sx, sy, ol, ot;
    item.addEventListener("pointerdown", function (e) {
      if (item.dataset.done) return;
      dragging = true;
      item.classList.add("dragging");
      item.classList.remove("bob");
      item.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY;
      ol = item.offsetLeft; ot = item.offsetTop;
      sfx("sfx_tap");
    });
    item.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      item.style.left = ol + (e.clientX - sx) + "px";
      item.style.top = ot + (e.clientY - sy) + "px";
      pond.querySelectorAll(".drop").forEach(function (d) {
        d.classList.toggle("hot", !d.dataset.full && hit(d, e.clientX, e.clientY));
      });
    });
    item.addEventListener("pointerup", function (e) {
      if (!dragging) return;
      dragging = false;
      item.classList.remove("dragging");
      pond.querySelectorAll(".drop").forEach(function (d) { d.classList.remove("hot"); });
      onDrop(item, e);
    });
  }

  function renderMatch() {
    shell(
      '<section class="screen">' +
        '<div class="banner">Drag each duck to a pad</div>' +
        '<div class="pond" id="pond">' + pondDecor() +
          '<div class="drop" data-drop="0" style="left:8%;top:62%">' + padSVG() + "</div>" +
          '<div class="drop" data-drop="1" style="left:38%;top:66%">' + padSVG() + "</div>" +
          '<div class="drop" data-drop="2" style="left:68%;top:62%">' + padSVG() + "</div>" +
          '<button class="actor bob" data-item="0" type="button" style="left:10%;top:22%">' + duckSVG() + "</button>" +
          '<button class="actor bob" data-item="1" type="button" style="left:40%;top:26%">' + duckSVG() + "</button>" +
          '<button class="actor bob" data-item="2" type="button" style="left:70%;top:22%">' + duckSVG() + "</button>" +
        "</div>" +
        '<div class="actions"><button class="bigbtn" id="matchNext" type="button" hidden>Next</button></div>' +
      "</section>"
    );
    var pond = document.getElementById("pond");
    var matched = 0;
    pond.querySelectorAll("[data-item]").forEach(function (el) {
      enableDrag(el, pond, function (item, e) {
        if (item.dataset.done) return;
        var landed = null;
        pond.querySelectorAll(".drop").forEach(function (d) {
          if (!d.dataset.full && hit(d, e.clientX, e.clientY)) landed = d;
        });
        if (landed) {
          item.dataset.done = "1";
          landed.dataset.full = "1";
          item.style.left = landed.offsetLeft + 6 + "px";
          item.style.top = landed.offsetTop - 36 + "px";
          react(item, "happy");
          sfx("sfx_splash");
          matched++;
          speak("exok");
          if (matched === 3) {
            burst();
            sfx("sfx_ok");
            document.getElementById("matchNext").hidden = false;
          }
        } else {
          item.style.left = "";
          item.style.top = item.dataset.item === "1" ? "26%" : "22%";
          item.classList.add("bob");
        }
      });
    });
    document.getElementById("matchNext").onclick = function () { go("game"); };
    speak("ex2");
  }

  function renderGame() {
    shell(
      '<section class="screen">' +
        '<div class="stars" id="stars">' + starSVG(state.stars > 0) + starSVG(state.stars > 1) + starSVG(state.stars > 2) + "</div>" +
        '<div class="timer"><i id="bar"></i></div>' +
        '<div class="banner">Matching race with stars</div>' +
        '<div class="pond" id="pond">' + pondDecor() +
          '<div class="drop" data-drop="0" style="left:8%;top:62%">' + padSVG() + "</div>" +
          '<div class="drop" data-drop="1" style="left:38%;top:66%">' + padSVG() + "</div>" +
          '<div class="drop" data-drop="2" style="left:68%;top:62%">' + padSVG() + "</div>" +
          '<button class="actor bob" data-item="0" type="button" style="left:10%;top:22%">' + duckSVG() + "</button>" +
          '<button class="actor bob" data-item="1" type="button" style="left:40%;top:26%">' + duckSVG() + "</button>" +
          '<button class="actor bob" data-item="2" type="button" style="left:70%;top:22%">' + duckSVG() + "</button>" +
        "</div>" +
        '<div class="actions"><button class="bigbtn" id="gameNext" type="button" hidden>Next</button></div>' +
      "</section>"
    );
    var pond = document.getElementById("pond");
    var matched = 0;
    var bar = document.getElementById("bar");
    var left = 1;
    var tick = setInterval(function () {
      left -= 0.008;
      if (bar) bar.style.transform = "scaleX(" + Math.max(0.08, left) + ")";
      if (left <= 0) clearInterval(tick);
    }, 160);
    pond.querySelectorAll("[data-item]").forEach(function (el) {
      enableDrag(el, pond, function (item, e) {
        if (item.dataset.done) return;
        var landed = null;
        pond.querySelectorAll(".drop").forEach(function (d) {
          if (!d.dataset.full && hit(d, e.clientX, e.clientY)) landed = d;
        });
        if (landed) {
          item.dataset.done = "1";
          landed.dataset.full = "1";
          item.style.left = landed.offsetLeft + 6 + "px";
          item.style.top = landed.offsetTop - 36 + "px";
          react(item, "cheer");
          matched++;
          if (matched === 3) {
            clearInterval(tick);
            state.stars = 1;
            var stars = document.querySelectorAll("#stars .star");
            if (stars[0]) stars[0].classList.add("on");
            burst();
            sfx("sfx_cheer");
            speak("gm2");
            document.getElementById("gameNext").hidden = false;
          }
        } else {
          item.style.left = "";
          item.style.top = item.dataset.item === "1" ? "26%" : "22%";
          item.classList.add("bob");
        }
      });
    });
    document.getElementById("gameNext").onclick = function () { go("check"); };
    speak("gm1");
  }

  function cups(n) {
    var html = '<div class="mini-row">';
    for (var i = 0; i < n; i++) html += '<span class="mini">' + cupSVG() + "</span>";
    return html + "</div>";
  }

  function renderCheck() {
    shell(
      '<section class="screen">' +
        '<div class="banner">Tap the group that has as many as</div>' +
        '<div class="pond target-pond">' +
          '<div class="mini-row big"><span class="mini">' + saucerSVG() + '</span><span class="mini">' + saucerSVG() + '</span><span class="mini">' + saucerSVG() + "</span></div>" +
        "</div>" +
        '<div class="choice-row">' +
          '<button class="choice" type="button" data-pick="a">' + cups(3) + "</button>" +
          '<button class="choice" type="button" data-pick="b" style="animation-delay:.25s">' + cups(2) + "</button>" +
        "</div>" +
      "</section>"
    );
    stage.querySelectorAll(".choice").forEach(function (btn) {
      btn.onclick = function () {
        if (btn.getAttribute("data-pick") === "a") {
          btn.classList.add("ok");
          burst();
          sfx("sfx_ok");
          speak("shok").then(function () { go("end"); });
        } else {
          btn.classList.add("bad");
          speak("shtry");
          setTimeout(function () { btn.classList.remove("bad"); }, 450);
        }
      };
    });
    speak("shq1");
  }

  function renderEnd() {
    shell(
      '<section class="screen bye">' +
        '<img class="logo logo-end" src="assets/brand/classofone_logo.png" alt="">' +
        '<div class="sticker"><svg viewBox="0 0 168 168" aria-hidden="true"><circle cx="84" cy="84" r="74" fill="#DA4E4F"/><circle cx="84" cy="84" r="58" fill="#7EC8E3"/><path d="M84 40 l11 23 25 3-19 17 5 25-22-13-22 13 5-25-19-17 25-3z" fill="#F6C945"/></svg></div>' +
        "<h1>You did it!</h1>" +
        "<p>As many as sticker</p>" +
        '<div class="pond hero-pond">' + pondDecor() +
          '<button class="actor cheer" type="button" style="left:12%;top:28%">' + duckSVG() + "</button>" +
          '<button class="actor cheer" type="button" style="left:40%;top:34%;animation-delay:.15s">' + duckSVG() + "</button>" +
          '<button class="actor cheer" type="button" style="left:66%;top:28%;animation-delay:.3s">' + duckSVG() + "</button>" +
        "</div>" +
        '<button class="bigbtn ghost" id="againBtn" type="button">Play again</button>' +
      "</section>"
    );
    burst();
    sfx("sfx_cheer");
    stage.querySelectorAll(".actor").forEach(function (el) {
      el.onclick = function () { react(el, "cheer"); };
    });
    document.getElementById("againBtn").onclick = function () { state.stars = 0; go("start"); };
    speak("bye");
  }

  function render() {
    renderDots();
    if (state.screen === "start") renderStart();
    else if (state.screen === "story") renderStory();
    else if (state.screen === "match") renderMatch();
    else if (state.screen === "game") renderGame();
    else if (state.screen === "check") renderCheck();
    else renderEnd();
  }

  soundBtn.onclick = function () {
    state.muted = !state.muted;
    soundBtn.setAttribute("aria-pressed", state.muted ? "false" : "true");
    soundBtn.setAttribute("aria-label", state.muted ? "Sound off" : "Sound on");
    if (state.muted) stopSpeak();
    else speak(state.lastKey);
  };
  ccBtn.onclick = function () {
    state.cc = !state.cc;
    ccBtn.setAttribute("aria-pressed", state.cc ? "true" : "false");
    showCaption(LINES[state.lastKey] || "");
  };
  replayBtn.onclick = function () { speak(state.lastKey); };

  var wanted = new URLSearchParams(location.search).get("screen");
  if (SCREENS.indexOf(wanted) >= 0) state.screen = wanted;

  fetch("audio/lines.json").then(function (r) { return r.json(); }).then(function (j) {
    LINES = j;
    render();
  }).catch(function () { render(); });

  window.Lesson = { go: go, state: state };
})();
