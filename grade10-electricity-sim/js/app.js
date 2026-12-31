(function () {
  var STORE = "g10-electricity-lab";
  var pages = ["Circuit", "Ohm's law", "Resistance", "Series & parallel", "Power & fuse"];
  var ERRORS = [
    "The wire warms up, so its resistance rises slightly.",
    "Parallax when reading the needle at an angle.",
    "Loose connections add extra resistance.",
    "The meters may have a small zero error.",
    "The cells may not be exactly 1.5 V."
  ];
  var QUIZ = [
    { q: "Where must an ammeter be connected?", bloom: "REMEMBER", opts: ["In series with the part", "In parallel", "Either way", "It is not needed"], a: 0, why: "An ammeter has to carry the same current as the bulb, so it sits inside the loop.", hint: "Think: same current as the bulb." },
    { q: "A wire is swapped for one of the same material and thickness, but twice as long. Its resistance…", bloom: "ANALYSE", opts: ["Halves", "Stays the same", "Doubles", "Becomes four times"], a: 2, why: "Charge has twice as far to squeeze through, so the resistance doubles. R depends on l.", hint: "R depends on length." },
    { q: "A 6 V battery is connected across a 3 Ω resistor. What current flows?", bloom: "APPLY", opts: ["0.5 A", "2 A", "3 A", "18 A"], a: 1, why: "18 comes from 6 × 3. More resistance should mean less current, so divide, don't multiply.", hint: "Use I = V ÷ R, then tap again." },
    { q: "Two identical bulbs are lit and one burns out. In which circuit does the other stay lit?", bloom: "ANALYSE", opts: ["Series", "Parallel", "Both", "Neither"], a: 1, why: "In series, there's only one path, so one gap stops everything.", hint: "Which circuit gives each bulb its own path?" },
    { q: "A 1000 W iron and a 1000 W heater share one 220 V socket with a 5 A fuse. What happens?", bloom: "APPLY", opts: ["Both work normally", "Only the heater works", "The fuse melts, because about 9.1 A is more than 5 A", "The iron gets hotter"], a: 2, why: "I = P ÷ V = 2000 ÷ 220 ≈ 9.1 A. The fuse protects the cables.", hint: "Add the powers, then divide by 220 V." }
  ];

  var defaultManual = function () {
    return {
      e1: { v: "", i: "", result: "", errors: [], apparatus: {} },
      e2: { rows: [{}, {}, {}, {}], result: ["", ""], errors: [], apparatus: {} },
      e3: { i: ["", "", "", ""], result: "", errors: [] },
      e4: { series: "", parallel: "", result: "", errors: [] },
      e5: { i: "", result: "", errors: [] }
    };
  };

  var S = {
    screen: "title",
    step: 0,
    name: "",
    cls: "10",
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    placed: { battery: false, switch: false, bulb: false, ammeter: false, voltmeter: false },
    switchOn: false,
    voltage: 1.5,
    dialLocked: true,
    highlight: "",
    active: "",
    hint: "",
    done: false,
    cuePlayed: false,
    pagesDone: [false, false, false, false, false],
    manual: defaultManual(),
    rec: { tries: 0, shown: false, field: null, expect: 0, unit: "A", row: 1 },
    quizI: 0,
    quizTries: 0,
    quizScore: 0,
    quizMiss: [],
    review: false,
    summary: [false, false, false],
    pdfDone: false,
    warmupTries: 0,
    pred: {},
    exp3w: 0,
    exp4: 0,
    exp5: { iron: false, heater: false, fuse: "" },
    howto: false,
    selectedPart: null,
    logMiss: []
  };

  function $(id) { return document.getElementById(id); }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {}
    if (window.Scorm && Scorm.active()) {
      Scorm.set("cmi.suspend_data", JSON.stringify(S).slice(0, 4000));
      Scorm.commit();
    }
  }
  function load() {
    var raw = "";
    if (window.Scorm && Scorm.active()) raw = Scorm.get("cmi.suspend_data");
    if (!raw) try { raw = localStorage.getItem(STORE) || ""; } catch (e) {}
    if (!raw) return;
    try {
      var o = JSON.parse(raw);
      Object.keys(o).forEach(function (k) { S[k] = o[k]; });
    } catch (e) {}
  }

  function tick() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 5 5 9-10"/></svg>'; }
  function parseReading(val) {
    var s = String(val == null ? "" : val).trim().replace(",", ".");
    if (s.charAt(0) === ".") s = "0" + s;
    return s;
  }
  function near(a, b, tol) { return Math.abs(Number(parseReading(a)) - Number(b)) <= (tol == null ? 0.05 : tol); }
  function filled(v) { return v !== "" && v != null; }
  function isRecordScreen() {
    return S.screen === "exp1rec" || S.screen === "exp2rec" || S.screen === "exp2calc" || S.screen === "exp3rec" || S.screen === "exp4rec" || S.screen === "exp5rec";
  }
  function currentCellValue() {
    var f = S.rec.field;
    var row = (S.manual.e2.rows[S.rec.row - 1] || {});
    if (f === "e1v") return S.manual.e1.v;
    if (f === "e1i") return S.manual.e1.i;
    if (f && f.indexOf("e2v") === 0) return row.v;
    if (f && f.indexOf("e2i") === 0) return row.i;
    if (f && f.indexOf("e2r") === 0) return row.r;
    if (f && f.indexOf("e3i") === 0) return S.manual.e3.i[S.rec.row - 1];
    if (f === "e4s") return S.manual.e4.series;
    if (f === "e4p") return S.manual.e4.parallel;
    if (f === "e5i") return S.manual.e5.i;
    return "";
  }
  function recordStepComplete() {
    if (S.screen === "exp1rec") return filled(S.manual.e1.v) && filled(S.manual.e1.i);
    if (S.screen === "exp2rec") {
      var row = S.manual.e2.rows[S.rec.row - 1] || {};
      return filled(row.v) && filled(row.i);
    }
    if (S.screen === "exp2calc") return filled((S.manual.e2.rows[S.rec.row - 1] || {}).r);
    if (S.screen === "exp3rec") return filled(S.manual.e3.i[S.rec.row - 1]);
    if (S.screen === "exp4rec") return filled(S.manual.e4.series) && filled(S.manual.e4.parallel);
    if (S.screen === "exp5rec") return filled(S.manual.e5.i);
    return true;
  }
  function nextRecordInStep() {
    var f = S.rec.field;
    if (f === "e1v") return { field: "e1i", expect: 0.30, unit: "A", row: 1, meter: "ammeter" };
    if (f && f.indexOf("e2v") === 0) return { field: "e2i" + S.rec.row, expect: S.rec.row * 0.3, unit: "A", row: S.rec.row, meter: "ammeter" };
    if (f === "e4s") return { field: "e4p", expect: 0.60, unit: "A", row: 2, meter: "ammeter" };
    return null;
  }

  function notebookHTML(phone) {
    var cur = currentPage();
    return pages.map(function (p, i) {
      var cls = S.pagesDone[i] ? "done" : (cur === i + 1 ? "cur" : "");
      var inner = S.pagesDone[i] ? tick() : String(i + 1);
      return phone
        ? '<div class="s ' + cls + '"><i>' + inner + "</i>" + p + "</div>"
        : '<div class="slot ' + cls + '"><i>' + inner + "</i>" + p + "</div>";
    }).join("");
  }
  function currentPage() {
    if (S.screen.indexOf("exp1") === 0) return 1;
    if (S.screen.indexOf("exp2") === 0) return 2;
    if (S.screen.indexOf("exp3") === 0) return 3;
    if (S.screen.indexOf("exp4") === 0) return 4;
    if (S.screen.indexOf("exp5") === 0) return 5;
    return 0;
  }

  function setTask(tag, text, extra, hint) {
    var el = $("task");
    el.hidden = S.screen === "title" || S.screen === "cert";
    el.className = "task" + (hint ? " hint" : "");
    var showTick = S.done && (!isRecordScreen() || (recordStepComplete() && filled(currentCellValue())));
    el.innerHTML = '<span class="tag' + (hint ? "" : "") + '">' + tag + '</span><span class="tx">' + text + "</span>" + (extra || "") + (showTick ? '<span class="ok">' + tick() + "</span>" : "");
  }

  function setNext(on, label) {
    var n = $("next");
    n.disabled = !on;
    n.className = "next" + (on ? "" : " off");
    n.textContent = label || (S.screen === "download" ? "Finish" : S.screen === "quiz" ? "Next" : "Next");
    if (S.screen === "quiz" && S.quizI === 4 && S.done) n.textContent = "See my badge";
    if (S.screen === "cert") { n.hidden = true; $("bottom").hidden = true; }
    else if (S.screen === "title") { n.hidden = true; $("bottom").hidden = true; }
    else { n.hidden = false; $("bottom").hidden = false; $("task").hidden = false; }
  }

  function speak(id, who, text) {
    S.lastLine = { id: id, who: who, text: text };
    AudioBus.play(id, who, text);
  }

  function maybeCue() {
    if (!S.done || S.cuePlayed || AudioBus.isSpeaking()) return;
    if (isRecordScreen() && !(recordStepComplete() && filled(currentCellValue()))) return;
    S.cuePlayed = true;
    var cue = "cue_next", line = "Now click on the Next button.";
    if (S.screen === "quiz") {
      if (S.quizI === 4) { cue = "cue_badge"; line = "Now click on See my badge."; }
      else { cue = "cue_next_q"; line = "Now click on Next question."; }
    }
    if (S.screen === "download") { cue = "cue_finish"; line = "Now click on the Finish button."; }
    speak(cue, "Narrator", line);
    $("next").classList.add("pulse");
  }

  function markDone() {
    S.done = true;
    save();
    renderChrome();
    maybeCue();
  }

  AudioBus.onCaption(function (who, text) {
    $("capWho").textContent = who || "Narrator";
    $("capText").textContent = text || "";
    $("cap").classList.toggle("off", !AudioBus.ccOn());
  });
  AudioBus._onend = function () { maybeCue(); };

  function renderChrome() {
    $("nb").innerHTML = '<div class="t">LAB<br>MANUAL</div>' + notebookHTML(false);
    $("pnb").innerHTML = '<div class="t">LAB MANUAL</div><div class="r">' + notebookHTML(true) + "</div>";
    var ready = S.done && !(S.screen === "download" && !S.pdfDone);
    if (isRecordScreen()) ready = ready && recordStepComplete() && filled(currentCellValue());
    setNext(ready, S.screen === "download" ? "Finish" : "Next");
  }

  function go(screen, step) {
    AudioBus.stop();
    document.body.classList.remove("title-screen", "cert-screen", "rec-screen", "dl-screen");
    S.screen = screen;
    S.step = step || 0;
    S.done = false;
    S.cuePlayed = false;
    S.hint = "";
    S.selectedPart = null;
    if (screen === "exp1") {
      S.placed = { battery: false, switch: false, bulb: false, ammeter: false, voltmeter: false };
      S.switchOn = false;
    }
    save();
    render();
  }

  function place(part) {
    if (S.screen === "howto" && part === "battery") {
      S.placed.battery = true;
      S.howto = true; markDone(); speak("howto", "Narrator", "You can drag a part, or tap it and then tap its slot. The keyboard works too.");
      render(); return;
    }
    if (S.screen !== "exp1") return;
    var order = ["battery", "switch", "bulb", "ammeter", "voltmeter"];
    var need = order[S.step];
    if (part !== need) return;
    S.placed[part] = true;
    S.manual.e1.apparatus[part] = true;
    if (S.step < 4) {
      S.step++;
      S.done = false;
      render();
      var lines = ["exp1_1", "exp1_2", "exp1_3", "exp1_4", "exp1_5"];
      speak(lines[S.step], "Narrator", (window.LINES || {})[lines[S.step]] || "");
    } else {
      S.step = 5;
      render();
      speak("exp1_5", "Narrator", (window.LINES || {}).exp1_5);
    }
    save();
  }

  function startRecord(field, expect, unit, row, meter) {
    S.rec = { tries: 0, shown: false, field: field, expect: expect, unit: unit, row: row, meter: meter };
    S.highlight = meter || "";
    S.done = false;
    S.cuePlayed = false;
    S.hint = "";
    render();
    var id = unit === "V" ? "rec_v" : unit === "ohm" ? "rec_div" : "rec_i";
    speak(id, "Narrator", window.LINES[id]);
  }

  function submitReading(val, field) {
    var rec = S.rec;
    if (field && field !== rec.field) return;
    val = parseReading(val);
    if (val === "" || val == null) return;
    if (filled(currentCellValue())) return;
    var ok = near(val, rec.expect, rec.unit === "ohm" ? 0.3 : 0.051);
    if (ok || rec.shown) {
      applyReading(ok ? val : rec.expect);
      var nxt = nextRecordInStep();
      if (nxt && !recordStepComplete()) {
        startRecord(nxt.field, nxt.expect, nxt.unit, nxt.row, nxt.meter);
        return;
      }
      speak("rec_ok", "Narrator", "Recorded.");
      markDone();
      render();
      return;
    }
    rec.tries++;
    if (rec.tries === 1) {
      S.hint = rec.unit === "A" ? "Read the ammeter again: it shows amperes." : rec.unit === "V" ? "Read the voltmeter again: it shows volts." : "Divide V by I, then type the value.";
      var hid = rec.unit === "A" ? "hint_ammeter" : rec.unit === "V" ? "hint_voltmeter" : "hint_div";
      speak(hid, "Narrator", S.hint);
    } else {
      rec.shown = true;
      S.hint = (window.LINES && window.LINES.rec_copy) || "Here's the reading. Copy it in, and look at that meter once more.";
      S.logMiss.push({ field: rec.field, expect: rec.expect });
      speak("rec_copy", "Narrator", S.hint);
    }
    render();
  }

  function applyReading(val) {
    var f = S.rec.field;
    if (f === "e1v") S.manual.e1.v = val;
    if (f === "e1i") S.manual.e1.i = val;
    if (f && f.indexOf("e2v") === 0) S.manual.e2.rows[S.rec.row - 1].v = val;
    if (f && f.indexOf("e2i") === 0) S.manual.e2.rows[S.rec.row - 1].i = val;
    if (f && f.indexOf("e2r") === 0) S.manual.e2.rows[S.rec.row - 1].r = val;
    if (f && f.indexOf("e3i") === 0) S.manual.e3.i[S.rec.row - 1] = val;
    if (f === "e4s") S.manual.e4.series = val;
    if (f === "e4p") S.manual.e4.parallel = val;
    if (f === "e5i") S.manual.e5.i = val;
    save();
  }

  function cellHTML(val, active, bad) {
    var has = filled(val);
    var cls = "fld" + (has ? " ok" : active ? " act" : "") + (bad && !has ? " bad" : "");
    if (active && !has) return '<span class="' + cls + '"><input id="recInput" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="Type the reading" value="' + (bad || "") + '"></span>';
    return '<span class="' + cls + '">' + (has ? val : "") + (has ? tick() : "") + "</span>";
  }

  function apparatusHTML(items) {
    return '<h4>Apparatus · ticked as you placed it</h4><div class="appg">' + items.map(function (t) {
      return '<span class="on"><i>' + tick() + "</i>" + t + "</span>";
    }).join("") + "</div>";
  }

  function obsTable(kind) {
    var phoneRec = phoneLayout() && isRecordScreen();
    if (kind === "e2") {
      var rows = S.manual.e2.rows.map(function (r, i) {
        if (phoneRec && S.rec.row !== i + 1) return "";
        var recV = S.screen === "exp2rec" && S.rec.field === "e2v" + (i + 1);
        var recI = S.screen === "exp2rec" && S.rec.field === "e2i" + (i + 1);
        var recR = S.screen === "exp2calc" && S.rec.row === i + 1;
        var badI = recI && S.rec.tries > 0 && !S.done;
        return "<tr" + (recV || recI || recR ? ' style="background:#fff7f7"' : "") + "><td>" + (i + 1) + "</td><td>" + cellHTML(r.v, recV) + "</td><td>" + cellHTML(r.i, recI, badI ? "3.0" : "") + "</td><td>" + (S.screen === "exp2calc" || r.r ? cellHTML(r.r, recR) : '<span class="later">after row 4</span>') + "</td></tr>";
      }).join("");
      return '<table class="ot" data-ov="obs-table"><tr><th>S. No.</th><th>V (volts)</th><th>I (amperes)</th><th>V ÷ I (Ω)</th></tr>' + rows + "</table>" +
        apparatusHTML(["Battery (4 × 1.5 V cells)", "Plug key", "Nichrome wire", "Ammeter (0–1.5 A)", "Voltmeter (0–6 V)", "Connecting wires"]);
    }
    if (kind === "e1") {
      var aV = S.screen === "exp1rec" && S.rec.field === "e1v";
      var aI = S.screen === "exp1rec" && S.rec.field === "e1i";
      return '<table class="ot" data-ov="obs-table"><tr><th>S. No.</th><th>V (volts)</th><th>I (amperes)</th><th>R = V ÷ I (Ω)</th></tr>' +
        "<tr><td>1</td><td>" + cellHTML(S.manual.e1.v, aV) + "</td><td>" + cellHTML(S.manual.e1.i, aI, aI && S.rec.tries ? "3.0" : "") + "</td><td>" + (S.manual.e1.v && S.manual.e1.i ? "10" : '<span class="later">after readings</span>') + "</td></tr></table>" +
        apparatusHTML(["Battery 2 × 1.5 V", "Switch", "Bulb 10 Ω", "Ammeter", "Voltmeter", "Connecting wires"]);
    }
    if (kind === "e3") {
      var names = ["Nichrome 50 cm thin", "Nichrome 100 cm thin", "Nichrome 50 cm thick", "Copper 50 cm thin"];
      var rows3 = names.map(function (n, i) {
        if (phoneRec && S.rec.row !== i + 1) return "";
        var active = S.screen === "exp3rec" && S.rec.row === i + 1;
        return "<tr><td>" + (i + 1) + "</td><td>" + n + "</td><td>" + cellHTML(S.manual.e3.i[i], active) + "</td></tr>";
      }).join("");
      return '<table class="ot" data-ov="obs-table"><tr><th>S. No.</th><th>Wire</th><th>I (amperes)</th></tr>' + rows3 + "</table>" +
        apparatusHTML(["Battery 3.0 V", "Ammeter", "4 wires", "Plug key"]);
    }
    if (kind === "e4") {
      var aS = S.rec.field === "e4s";
      var aP = S.rec.field === "e4p";
      return '<table class="ot" data-ov="obs-table"><tr><th>Circuit</th><th>I (amperes)</th></tr>' +
        (phoneRec && S.rec.field === "e4p" ? "" : "<tr><td>Series</td><td>" + cellHTML(S.manual.e4.series, aS) + "</td></tr>") +
        (phoneRec && S.rec.field === "e4s" ? "" : "<tr><td>Parallel</td><td>" + cellHTML(S.manual.e4.parallel, aP) + "</td></tr>") +
        "</table>" +
        apparatusHTML(["Two batteries", "Two bulbs", "Ammeter", "Connecting wires"]);
    }
    if (kind === "e5") {
      return '<table class="ot" data-ov="obs-table"><tr><th>Appliance</th><th>P (W)</th><th>V (volts)</th><th>I = P ÷ V (A)</th></tr>' +
        "<tr><td>Iron</td><td>1000</td><td>220</td><td>" + cellHTML(S.manual.e5.i, S.rec.field === "e5i") + "</td></tr></table>" +
        apparatusHTML(["Mains 220 V", "5 A fuse", "Iron 1000 W", "Heater 1000 W"]);
    }
    return "";
  }

  function renderTitle() {
    $("stage").innerHTML = '<div class="hero" data-ov="hero"><div class="copy"><span class="ey">Grade 10 Science · NCERT Chapter 11 · Electricity</span><h1>The Virtual <em>Electricity Lab</em></h1><p class="lead">Help Riya fix her science fair stall, one experiment at a time.</p><ul class="obj"><div class="t">BY THE END, YOU CAN</div><li><i>1</i>Build a circuit with an ammeter and a voltmeter.</li><li><i>2</i>Calculate current using V = I × R.</li><li><i>3</i>Predict how a wire\'s length and thickness change resistance.</li><li><i>4</i>Explain why homes use parallel wiring and fuses.</li></ul><div class="namebox"><input id="nameIn" placeholder="Your name" value="' + (S.name || "") + '" aria-label="Your name"><input id="clsIn" placeholder="Class" value="' + (S.cls || "10") + '" aria-label="Class"></div><div class="start"><button class="sb" id="startBtn" type="button">Start the lab</button><div class="meta">About 40 minutes<br>Laptop, smartboard or phone</div></div></div><div class="art" data-ov="art">' + LabSVG.exp1({ placed: { battery: 1, switch: 1, bulb: 1, ammeter: 1, voltmeter: 1 }, switchOn: true, highlight: "" }) + "</div></div>";
    $("task").hidden = true;
    $("bottom").hidden = true;
    document.body.classList.add("title-screen");
    document.body.classList.remove("cert-screen");
    S.done = false;
    setNext(false);
    $("next").hidden = true;
    speak("title", "Narrator", window.LINES.title);
    $("startBtn").onclick = function () {
      S.name = $("nameIn").value.trim() || "Student";
      S.cls = $("clsIn").value.trim() || "10";
      go("story");
    };
  }

  function renderStory(fixed) {
    $("stage").innerHTML = '<div class="sc" data-ov="story-card"><div class="who2">' + LabSVG.riya() + '<div><div class="nm">Riya</div><div class="rl">Class 10 · science fair team</div></div></div><p class="st">' + (fixed ? "My lights are bright, and the board stays cool. I can explain why to the judges too!" : "The science fair is on Friday. My lights are dim, and my extension board feels warm.") + "</p></div><div class=\"ill\" data-ov=\"illustration\">" + LabSVG.village(fixed) + "</div>";
    setTask(fixed ? "Riya's fix" : "Story", "Listen to Riya, then tap Next.");
    speak(fixed ? "village" : "story", fixed ? "Riya" : "Narrator", window.LINES[fixed ? "village" : "story"]);
    AudioBus._onend = function (id) {
      if (id === (fixed ? "village" : "story") || id === "cue_next") {
        if (!S.done) markDone();
        else maybeCue();
      }
    };
    setTimeout(function () {
      if ((S.screen === "story" || S.screen === "village") && !S.done) markDone();
    }, 14000);
  }

  function renderWarmup() {
    $("stage").innerHTML = '<div class="wl" data-ov="cell-panel">' + LabSVG.dryCell() + '</div><div class="wq" data-ov="question"><div class="k">WARM-UP · FROM EARLIER CLASSES</div><h2>What does a cell do in a circuit?</h2><div class="op"><button class="o" data-w="0"><span>A</span>It pushes charge around a closed loop.</button><button class="o" data-w="1"><span>B</span>It stores light for the bulb.</button><button class="o" data-w="2"><span>C</span>It uses up the current.</button></div><div class="fb" id="wfb" hidden></div></div>';
    setTask("Warm-up", S.hint || "Tap the best answer.", "", !!S.hint);
    speak("warmup", "Narrator", window.LINES.warmup);
    $("stage").querySelectorAll("[data-w]").forEach(function (b) {
      b.onclick = function () {
        if (S.done) return;
        if (b.dataset.w === "0") {
          b.classList.add("right");
          $("wfb").hidden = false;
          $("wfb").innerHTML = "<b>Yes!</b> The cell gives the push. Today you'll measure that push in volts, and the flow in amperes.";
          speak("warmup_ok", "Narrator", window.LINES.warmup_ok);
          markDone();
        } else {
          S.warmupTries++;
          S.hint = "A cell gives the push that moves charge.";
          speak("warmup_bad", "Narrator", window.LINES.warmup_bad);
          if (S.warmupTries >= 2) { markDone(); }
          renderChrome();
          setTask("Hint", S.hint, "", true);
        }
      };
    });
  }

  function renderHowto() {
    if (!S.howto) S.placed = { battery: false, switch: false, bulb: false, ammeter: false, voltmeter: false };
    $("stage").innerHTML = '<div class="bench full" data-ov="bench">' + LabSVG.exp1({ placed: S.placed, switchOn: false, active: S.placed.battery ? "" : "battery" }) + '</div><div class="side"><h3>Practice</h3><button class="tr now" id="dragBat" draggable="true" data-part="battery"><b>1</b><span>Battery</span></button></div>';
    setTask("How to use", "Drag the battery onto the bench.");
    speak("howto", "Narrator", window.LINES.howto);
    bindDrag();
  }

  function bindDrag() {
    var part = $("dragBat") || document.querySelector(".tr.now");
    var svg = $("stage").querySelector("svg");
    if (part) {
      part.onclick = function () { S.selectedPart = part.dataset.part; };
      part.ondragstart = function (e) { e.dataTransfer.setData("text/plain", part.dataset.part); };
      part.onpointerdown = function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        S.selectedPart = part.dataset.part;
        S.drag = { part: part.dataset.part, x: e.clientX, y: e.clientY, moved: false };
        try { part.setPointerCapture(e.pointerId); } catch (err) {}
      };
      part.onpointermove = function (e) {
        if (!S.drag) return;
        if (Math.abs(e.clientX - S.drag.x) + Math.abs(e.clientY - S.drag.y) > 8) S.drag.moved = true;
      };
      part.onpointerup = function (e) {
        if (!S.drag) return;
        var moved = S.drag.moved;
        var dragged = S.drag.part;
        S.drag = null;
        if (!moved) return;
        var hit = document.elementFromPoint(e.clientX, e.clientY);
        if (hit && (hit.closest("[data-slot]") || hit.closest(".bench svg") || hit.closest("svg"))) place(dragged);
      };
    }
    if (!svg) return;
    svg.ondragover = function (e) { e.preventDefault(); };
    svg.ondrop = function (e) {
      e.preventDefault();
      place(e.dataTransfer.getData("text/plain"));
    };
    function onBenchTap(e) {
      var slot = e.target.closest("[data-slot]");
      var sw = e.target.closest("[data-part=switch], [data-ov=switch]");
      if (slot) place(S.selectedPart || slot.getAttribute("data-slot").toLowerCase());
      if (sw && S.screen === "exp1" && S.step === 5) {
        S.switchOn = true;
        speak("exp1_6", "Narrator", window.LINES.exp1_6);
        markDone();
        render();
      }
      var dial = e.target.closest("[data-dial]");
      if (dial && S.screen === "exp2dial" && !S.dialLocked) {
        var v = Number(dial.getAttribute("data-dial"));
        if (v === S.needDial) {
          S.voltage = v;
          S.dialLocked = true;
          markDone();
          render();
        }
      }
    }
    svg.onclick = onBenchTap;
    var slotEl = svg.querySelector("[data-slot]");
    if (slotEl) try { slotEl.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
  }

  function renderExp1() {
    var labels = ["Drag the battery onto the bench.", "Drag the switch into the loop.", "Drag the bulb into the loop.", "Drag the ammeter into the glowing slot.", "Drag the voltmeter across the bulb.", "Tap the switch to turn it on."];
    var parts = ["battery", "switch", "bulb", "ammeter", "voltmeter", "switchon"];
    var tray = ["Battery", "Switch", "Bulb", "Ammeter", "Voltmeter", "Switch on"].map(function (n, i) {
      var cls = i < S.step ? "done" : i === S.step ? "now" : "todo";
      return '<button class="tr ' + cls + '" draggable="' + (i === S.step && i < 5) + '" data-part="' + parts[i] + '"><b>' + (i < S.step ? tick() : i + 1) + "</b><span>" + n + "</span></button>";
    }).join("");
    $("stage").innerHTML = '<div class="bench" data-ov="bench">' + LabSVG.exp1({ placed: S.placed, switchOn: S.switchOn, active: parts[S.step], highlight: S.highlight }) + '</div><div class="side" data-ov="side"><h3>Parts · step ' + (S.step + 1) + ' of 6</h3><div class="tray">' + tray + "</div></div>";
    setTask("Exp 1 · Step " + (S.step + 1), labels[S.step]);
    if (S.step === 0 && !S.placed.battery) speak("exp1_open", "Riya", window.LINES.exp1_open);
    bindDrag();
    var swBtn = $("stage").querySelector('[data-part="switchon"]');
    if (swBtn) swBtn.onclick = function () {
      if (S.step !== 5) return;
      S.switchOn = true;
      speak("exp1_6", "Narrator", window.LINES.exp1_6);
      markDone();
      render();
    };
    var svg = $("stage").querySelector(".bench svg");
    if (svg) svg.addEventListener("click", function () {
      if (S.screen === "exp1" && S.step === 5 && !S.switchOn) {
        S.switchOn = true;
        speak("exp1_6", "Narrator", window.LINES.exp1_6);
        markDone();
        render();
      }
    });
    if (S.step === 5 && S.switchOn) markDone();
  }

  function phoneLayout() {
    return window.LabSVG && LabSVG.phone ? LabSVG.phone() : window.innerWidth <= 900;
  }

  function recordMeters(kind) {
    var hi = S.highlight;
    if (kind === "e1") {
      return { items: [
        { label: "Ammeter", val: 0.30, max: 1.5, unit: "A", on: hi === "ammeter" },
        { label: "Voltmeter", val: 3.0, max: 6, unit: "V", on: hi === "voltmeter" }
      ] };
    }
    if (kind === "e2") {
      var row = S.manual.e2.rows[S.rec.row - 1] || {};
      var V = Number(S.voltage || 1.5);
      var I = V / 5;
      if (S.screen === "exp2calc") {
        return { items: [
          { label: "V", val: Number(row.v || V), max: 6, unit: "V", on: false },
          { label: "I", val: Number(row.i || I), max: 1.5, unit: "A", on: false }
        ], note: "V ÷ I for row " + S.rec.row };
      }
      return { items: [
        { label: "Ammeter", val: I, max: 1.5, unit: "A", on: hi === "ammeter" },
        { label: "Voltmeter", val: V, max: 6, unit: "V", on: hi === "voltmeter" }
      ], note: "Dial " + V.toFixed(1) + " V" };
    }
    if (kind === "e3") return { items: [{ label: "Ammeter", val: Math.min(Number(S.rec.expect) || 0, 1.5), max: 1.5, unit: "A", on: true }], note: Number(S.rec.expect) >= 1.5 ? "Needle at full scale" : "" };
    if (kind === "e4") return { items: [{ label: "Ammeter", val: Number(S.rec.expect) || 0, max: 1.5, unit: "A", on: true }], note: S.rec.field === "e4p" ? "Parallel" : "Series" };
    if (kind === "e5") return { items: [{ label: "Current", val: 4.5, max: 10, unit: "A", on: true }], note: "Iron 1000 W · 220 V" };
    return { items: [] };
  }

  function keepRecordVisible() {
    if (!document.body.classList.contains("rec-screen")) return;
    var strip = document.querySelector(".meterstrip");
    var inp = $("recInput");
    var vv = window.visualViewport;
    var keyboard = vv && vv.height < window.innerHeight - 80;
    if (!keyboard) return;
    if (strip) try { strip.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    if (inp) try { inp.scrollIntoView({ block: "center", inline: "nearest" }); } catch (e) {}
  }

  function renderRecordScreen(kind) {
    var bench;
    if (kind === "e2") bench = LabSVG.exp2({ voltage: S.voltage, dialLocked: true, highlight: S.highlight });
    else if (kind === "e3") bench = LabSVG.exp3({ current: S.rec.expect, highlight: S.highlight });
    else if (kind === "e4") bench = LabSVG.exp4({ highlight: S.highlight });
    else if (kind === "e5") bench = LabSVG.exp5({ highlight: S.highlight });
    else bench = LabSVG.exp1({ placed: { battery: 1, switch: 1, bulb: 1, ammeter: 1, voltmeter: 1 }, switchOn: true, highlight: S.highlight });
    var title = { e1: "Lab manual · Exp 1 · Observation table", e2: "Lab manual · Exp 2 · Observation table", e3: "Lab manual · Exp 3 · Observation table", e4: "Lab manual · Exp 4 · Observation table", e5: "Lab manual · Exp 5 · Observation table" }[kind];
    var side = "<h3>" + title + "</h3>" + obsTable(kind);
    if (!filled(currentCellValue())) side += '<button type="button" class="recgo" id="recGo">Record reading</button>';
    if (S.rec.shown) side += '<p class="later">Copy: ' + S.rec.expect + "</p>";
    document.body.classList.add("rec-screen");
    var visual = phoneLayout()
      ? LabSVG.meterStrip(recordMeters(kind))
      : '<div class="bench" data-ov="bench">' + bench + "</div>";
    $("stage").innerHTML = visual + '<div class="side" data-ov="side">' + side + "</div>";
    var meterName = S.rec.unit === "V" ? "voltmeter" : S.rec.unit === "ohm" ? "V ÷ I" : "ammeter";
    var hintTag = S.hint ? (S.rec.tries === 1 ? "Hint · 1 retry left" : "Hint") : "Record";
    setTask(hintTag, S.hint || ("Record the " + meterName + " reading in row " + S.rec.row + "."), "", !!S.hint);
    var inp = $("recInput");
    if (inp) {
      inp.focus();
      keepRecordVisible();
      inp.addEventListener("focus", keepRecordVisible);
      var field = S.rec.field;
      inp.onkeydown = function (e) { if (e.key === "Enter") submitReading(inp.value, field); };
      inp.onchange = function () { submitReading(inp.value, field); };
      var goBtn = $("recGo");
      if (goBtn) goBtn.onclick = function () { submitReading(inp.value, field); };
    }
  }

  function renderExp2() {
    $("stage").innerHTML = '<div class="bench" data-ov="bench">' + LabSVG.exp2({ voltage: S.voltage, dialLocked: S.dialLocked, highlight: S.highlight }) + '</div><div class="side"><h3>Lab manual · your graph and table</h3>' + LabSVG.graph(S.manual.e2.rows) + obsTable("e2") + "</div>";
    if (S.screen === "exp2pred") {
      setTask("Exp 2 · Predict", "Double the voltage. The current will…", '<span class="chips"><button data-p="Halve">Halve</button><button data-p="Stay the same">Stay the same</button><button data-p="Double">Double</button></span>');
      speak("exp2_predict", "Narrator", window.LINES.exp2_predict);
      $("task").querySelectorAll("[data-p]").forEach(function (b) {
        b.onclick = function () { S.pred.e2 = b.dataset.p; markDone(); };
      });
    } else if (S.screen === "exp2dial") {
      setTask("Exp 2 · Observe", "Tap " + S.needDial.toFixed(1) + " V on the dial.");
      S.dialLocked = false;
      if (phoneLayout()) {
        var pad = '<div class="dialpad" data-ov="dial-pad">' + [1.5, 3, 4.5, 6].map(function (v) {
          return '<button type="button" data-dial="' + v.toFixed(1) + '">' + v.toFixed(1) + " V</button>";
        }).join("") + "</div>";
        $("stage").insertAdjacentHTML("afterbegin", pad);
        $("stage").querySelectorAll(".dialpad [data-dial]").forEach(function (btn) {
          btn.onclick = function () {
            var v = Number(btn.getAttribute("data-dial"));
            if (v === Number(S.needDial)) {
              S.voltage = v;
              S.dialLocked = true;
              markDone();
              render();
            }
          };
        });
      }
      bindDrag();
    } else if (S.screen === "exp2graph") {
      setTask("Exp 2 · Graph", "Look at your graph.");
      speak("rec_graph", "Narrator", window.LINES.rec_graph);
      markDone();
    } else if (S.screen === "exp2result") {
      setTask("Exp 2 · Result", "Tap the word that completes your result.", '<span class="chips"><button data-r="constant">constant</button><button data-r="changing">changing</button></span>');
      speak("rec_result", "Narrator", window.LINES.rec_result);
      $("task").querySelector("[data-r=constant]").onclick = function () {
        S.manual.e2.result[0] = "constant";
        setTask("Exp 2 · Result", "Tap the word that completes your result.", '<span class="chips"><button data-r2="proportional">proportional</button><button data-r2="equal">equal</button></span>');
        $("task").querySelector("[data-r2=proportional]").onclick = function () {
          S.manual.e2.result[1] = "proportional";
          markDone();
        };
      };
    } else if (S.screen === "exp2errors") {
      renderErrors("e2");
    }
  }

  function renderErrors(key) {
    $("stage").innerHTML = '<div class="side" style="width:100%"><h3>Sources of error · pick 2 of 5</h3><div class="errpick" id="errs"></div></div>';
    var box = $("errs");
    ERRORS.forEach(function (t, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.onclick = function () {
        var arr = S.manual[key].errors;
        if (arr.indexOf(t) >= 0) return;
        if (arr.length >= 2) return;
        arr.push(t);
        b.classList.add("sel");
        if (arr.length === 2) markDone();
      };
      box.appendChild(b);
    });
    setTask("Errors", "Choose one source of error.");
    speak("rec_errors", "Narrator", window.LINES.rec_errors);
  }

  function renderExp3() {
    var wires = [
      { n: "Nichrome", d: "50 cm · thin", i: 0.50 },
      { n: "Nichrome", d: "100 cm · thin", i: 0.25 },
      { n: "Nichrome", d: "50 cm · thick", i: 1.00 },
      { n: "Copper", d: "50 cm · thin", i: 1.50 }
    ];
    var cards = wires.map(function (w, i) {
      var cls = i < S.exp3w ? "done" : i === S.exp3w ? "now" : "todo";
      var reading = i < S.exp3w ? (w.i >= 1.5 ? "off scale" : w.i.toFixed(2) + " A") : "Not tested";
      return '<div class="wc ' + cls + '"><div class="wn">' + w.n + '</div><div class="wd">' + w.d + '</div><div class="wr">' + reading + "</div></div>";
    }).join("");
    var I = S.exp3w > 0 ? wires[Math.min(S.exp3w, 4) - 1].i : 0;
    $("stage").innerHTML = '<div class="bench" data-ov="bench">' + LabSVG.exp3({ current: I }) + '</div><div class="side"><h3>Wires tested · ' + S.exp3w + ' of 4</h3><div class="wg">' + cards + "</div></div>";
    if (S.screen === "exp3pred") {
      setTask("Exp 3 · Predict", "A wire twice as long. The current will…", '<span class="chips"><button data-p="less">Less current</button><button data-p="same">Stay the same</button><button data-p="more">More current</button></span>');
      speak("exp3_predict", "Narrator", window.LINES.exp3_predict);
      $("task").querySelectorAll("[data-p]").forEach(function (b) {
        b.onclick = function () { S.pred.e3 = b.dataset.p; markDone(); };
      });
    } else if (S.screen === "exp3wire") {
      setTask("Exp 3 · Observe", "Clip in the next wire.");
      var nowCard = $("stage").querySelector(".wc.now");
      if (nowCard) nowCard.onclick = function () {
        S.exp3w++;
        speak("exp3_w" + S.exp3w, "Narrator", window.LINES["exp3_w" + S.exp3w]);
        markDone();
        render();
      };
    } else if (S.screen === "exp3explain") {
      setTask("Exp 3 · Explain", "Why did the current halve? Tap one.", '<span class="chips"><button data-e="More resistance">More resistance</button><button data-e="Weaker battery">Weaker battery</button></span>');
      speak("exp3_riya", "Riya", window.LINES.exp3_riya);
      $("task").querySelector("[data-e='More resistance']").onclick = function () {
        S.manual.e3.result = "Longer means more resistance, so the current halves.";
        speak("exp3_explain", "Narrator", window.LINES.exp3_explain);
        markDone();
      };
    }
  }

  function renderExp4() {
    var seriesOpen = S.exp4 >= 2;
    var paraOpen = S.exp4 >= 3;
    $("stage").innerHTML = '<div class="bench full" data-ov="bench">' + LabSVG.exp4() + "</div>";
    if (S.screen === "exp4pred") {
      setTask("Exp 4 · Predict", "Which pair will glow brighter?", '<span class="chips"><button data-p="series">Series</button><button data-p="parallel">Parallel</button></span>');
      speak("exp4_predict", "Narrator", window.LINES.exp4_predict);
      $("task").querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { S.pred.e4 = b.dataset.p; markDone(); }; });
    } else if (S.screen === "exp4bright") {
      setTask("Exp 4 · Observe", "Tap the circuit with brighter bulbs.", '<span class="chips"><button data-pickbtn="parallel">Parallel</button><button data-pickbtn="series">Series</button></span>');
      function bright() { speak("exp4_s1", "Narrator", window.LINES.exp4_s1); markDone(); }
      $("task").querySelector("[data-pickbtn=parallel]").onclick = bright;
    } else if (S.screen === "exp4series") {
      setTask("Exp 4 · Observe", "Unscrew one bulb in the series circuit.", '<span class="chips"><button data-un="series">Unscrew series bulb</button></span>');
      function unsS() { S.exp4 = 2; speak("exp4_s2", "Narrator", window.LINES.exp4_s2); markDone(); render(); }
      $("task").querySelector("[data-un=series]").onclick = unsS;
    } else if (S.screen === "exp4para") {
      setTask("Exp 4 · Observe", "Unscrew one bulb in the parallel circuit.", '<span class="chips"><button data-un="parallel">Unscrew parallel bulb</button></span>');
      function unsP() { S.exp4 = 3; speak("exp4_s3", "Narrator", window.LINES.exp4_s3); markDone(); render(); }
      $("task").querySelector("[data-un=parallel]").onclick = unsP;
    } else if (S.screen === "exp4explain") {
      setTask("Exp 4 · Explain", "Why did one bulb stay lit? Tap one.", '<span class="chips"><button data-e="own path">Each bulb has its own path</button><button data-e="one path">There is only one path</button></span>');
      $("task").querySelector("[data-e='own path']").onclick = function () {
        S.manual.e4.result = "In parallel, each bulb has its own path.";
        speak("exp4_explain", "Narrator", window.LINES.exp4_explain);
        markDone();
      };
    }
  }

  function renderExp5() {
    var I = !S.exp5.iron ? 0 : S.exp5.heater ? 9.1 : 4.5;
    $("stage").innerHTML = '<div class="bench" data-ov="bench">' + LabSVG.exp5() + "</div>" +
      '<div class="side"><h3>P = V × I, so I = P ÷ V</h3><div class="pr"><span>Iron</span><b>1000 W ÷ 220 V</b><em>' + (S.exp5.iron ? "4.5 A" : "–") + '</em></div><div class="pr tot"><span>Total</span><b>2000 W ÷ 220 V</b><em>' + (S.exp5.heater ? "9.1 A" : "–") + "</em></div></div>";
    if (S.screen === "exp5pred") {
      setTask("Exp 5 · Predict", "Add a heater. The 5 A fuse will…", '<span class="chips"><button data-p="hold">Hold</button><button data-p="melt">Melt</button></span>');
      speak("exp5_predict", "Narrator", window.LINES.exp5_predict);
      $("task").querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { S.pred.e5 = b.dataset.p; markDone(); }; });
    } else if (S.screen === "exp5iron") {
      setTask("Exp 5 · Observe", "Drag the iron plug into the board.", '<span class="chips"><button data-plug="iron">Iron plug</button></span>');
      $("task").querySelector("[data-plug=iron]").onclick = function () {
        S.exp5.iron = true; speak("exp5_iron", "Narrator", window.LINES.exp5_iron); markDone(); render();
      };
    } else if (S.screen === "exp5heat") {
      setTask("Exp 5 · Observe", "Drag the heater plug into the board.", '<span class="chips"><button data-plug="heater">Heater plug</button></span>');
      $("task").querySelector("[data-plug=heater]").onclick = function () {
        S.exp5.heater = true; speak("exp5_heater", "Narrator", window.LINES.exp5_heater); markDone(); render();
      };
    } else if (S.screen === "exp5fuse") {
      setTask("Exp 5 · Fuse", "Tap the right fuse for the iron.", '<span class="chips"><button data-f="1">1 A</button><button data-f="5">5 A</button><button data-f="15">15 A</button></span>');
      speak("exp5_fuse", "Narrator", window.LINES.exp5_fuse);
      $("task").querySelector("[data-f='5']").onclick = function () {
        S.exp5.fuse = "5";
        S.manual.e5.result = "A 5 A fuse suits the iron. Adding the heater melts it.";
        speak("exp5_safety", "Narrator", window.LINES.exp5_safety);
        markDone();
      };
    }
  }

  function renderSummary() {
    var lines = [
      ["When the voltage goes up, the current ", "goes up", ["goes up", "goes down"]],
      ["A longer, thinner wire has ", "more", ["more", "less"]],
      ["Homes are wired in ", "parallel", ["series", "parallel"]]
    ];
    var html = lines.map(function (ln, i) {
      var done = S.summary[i];
      var now = !done && (i === 0 || S.summary[i - 1]);
      return '<div class="ln ' + (done ? "done" : now ? "now" : "") + '"><i>' + (i + 1) + "</i><span>" + ln[0] + (done ? "<u>" + ln[1] + "</u>" : '<span class="blank"></span>') + ".</span>" +
        (now ? '<div class="ch">' + ln[2].map(function (c) { return '<button data-s="' + i + '" data-v="' + c + '">' + c + "</button>"; }).join("") + "</div>" : "") + "</div>";
    }).join("");
    $("stage").innerHTML = '<div class="nbk" data-ov="notebook-card"><div class="k">LAB MANUAL · MY BIG IDEAS</div><h2>Riya\'s three big ideas</h2>' + html + "</div>";
    var n = S.summary.filter(Boolean).length + 1;
    setTask("Summary", "Tap the word that finishes line " + Math.min(n, 3) + ".");
    speak("sum" + Math.min(n, 3), "Narrator", window.LINES["sum" + Math.min(n, 3)]);
    $("stage").querySelectorAll("[data-s]").forEach(function (b) {
      b.onclick = function () {
        var i = Number(b.dataset.s);
        if (b.dataset.v === lines[i][1]) {
          S.summary[i] = true;
          if (S.summary.every(Boolean)) markDone();
          else render();
        }
      };
    });
  }

  function renderQuiz() {
    var q = QUIZ[S.quizI];
    $("stage").innerHTML = '<div class="qd"><h3>CIRCUIT FOR THIS QUESTION</h3><p>Use what you measured in the lab.</p></div><div class="q" data-ov="question"><div class="qh"><span>QUESTION ' + (S.quizI + 1) + ' OF 5 <em class="bl">' + q.bloom + '</em></span></div><h2>' + q.q + '</h2><div class="opts">' +
      q.opts.map(function (o, i) { return '<button class="o" data-a="' + i + '"><span>' + "ABCD"[i] + "</span>" + o + "</button>"; }).join("") +
      '</div><div class="fb" id="qfb" hidden></div><div class="tries" id="qtries"></div></div>';
    setTask(S.hint ? "Hint" : "Check", S.hint || "Tap the correct answer.", "", !!S.hint);
    speak("q" + (S.quizI + 1), "Narrator", window.LINES["q" + (S.quizI + 1)]);
    $("stage").querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        if (S.done) return;
        var i = Number(b.dataset.a);
        if (i === q.a) {
          b.classList.add("right");
          $("qfb").hidden = false;
          $("qfb").innerHTML = "<b>Yes!</b> " + q.why;
          if (S.quizTries === 0) S.quizScore++;
          speak("q_ok" + (S.quizI + 1), "Narrator", window.LINES["q_ok" + (S.quizI + 1)]);
          markDone();
        } else {
          S.quizTries++;
          b.classList.add("wrong");
          $("qfb").hidden = false;
          $("qfb").innerHTML = "<b>Not quite.</b> " + q.why;
          S.hint = q.hint;
          $("qtries").textContent = S.quizTries === 1 ? "1 retry left" : "";
          speak("q_bad", "Narrator", window.LINES.q_bad);
          if (S.quizTries >= 2) {
            if (S.quizMiss.indexOf(S.quizI) < 0) S.quizMiss.push(S.quizI);
            markDone();
          }
          setTask("Hint", S.hint, "", true);
        }
      };
    });
  }

  function renderCert() {
    var score = S.quizScore;
    $("stage").innerHTML = '<div class="certwrap"><div class="cert" data-ov="certificate"><div class="in"><div class="seal">LAB<br>SCIENTIST</div><img src="assets/brand/logo.png" alt="The Class of One"><div class="k">CERTIFICATE OF ACHIEVEMENT</div><div class="tt">Junior Lab Scientist</div><div class="aw">awarded to</div><div class="nmr"><span class="nm">' + (S.name || "Student") + '</span></div><div class="aw">for completing the Virtual Electricity Lab, Grade 10 Science (NCERT Chapter 11)</div><div class="res"><div class="rc"><b>' + S.pagesDone.filter(Boolean).length + ' of 5</b><span>lab manual pages complete</span></div><div class="rc"><b>' + score + ' of 5</b><span>correct · 4 needed</span></div><div class="rc"><b>3 of 3</b><span>big ideas in the summary</span></div></div></div></div><div class="acts"><button class="a1" id="dlCert" type="button">Download certificate</button><button class="a2" id="toDl" type="button">Continue to lab manual</button>' + (score < 4 ? '<button class="a2" id="reviewBtn" type="button">Review missed ideas</button>' : "") + "</div></div>";
    $("task").hidden = true;
    $("bottom").hidden = true;
    document.body.classList.add("cert-screen");
    document.body.classList.remove("title-screen");
    speak("cert", "Narrator", window.LINES.cert);
    $("toDl").onclick = function () { go("download"); };
    $("dlCert").onclick = function () { window.print(); };
    if ($("reviewBtn")) $("reviewBtn").onclick = function () { S.review = true; S.quizI = S.quizMiss[0] || 0; S.quizTries = 0; go("quiz"); };
  }

  function renderDownload() {
    $("stage").innerHTML = '<div class="dlwrap"><div class="pv" data-ov="pdf-preview"><div class="pg back"></div><div class="pg front"><img class="lg" src="assets/brand/logo.png" alt=""><h5>PRACTICAL RECORD</h5><h2>Virtual Electricity Lab<br>Class 10 Science · Chapter 11</h2><div class="kv">Name: <b>' + (S.name || "Student") + "</b><br>Class: " + S.cls + " · Date: " + S.date + '</div><table><tr><th>No.</th><th>Experiment</th><th>Page</th></tr><tr><td>1</td><td>Circuit with ammeter and voltmeter</td><td>2</td></tr><tr><td>2</td><td>Ohm\'s law: V and I</td><td>3</td></tr><tr><td>3</td><td>What changes resistance</td><td>4</td></tr><tr><td>4</td><td>Series and parallel</td><td>5</td></tr><tr><td>5</td><td>Power and the fuse</td><td>6</td></tr></table><div class="pf">Powered by Edulectual LMS</div></div></div><div class="rc2" data-ov="ready-card"><h1>Your lab manual is ready</h1><div class="s">6-page PDF: cover, then one page per experiment</div><div class="ex"><div><i>' + tick() + '</i><b>Exp 1 · Circuit</b><span>apparatus, readings, result</span></div><div><i>' + tick() + '</i><b>Exp 2 · Ohm\'s law</b><span>4 readings, V ÷ I, graph</span></div><div><i>' + tick() + '</i><b>Exp 3 · Resistance</b><span>4 wires, conclusion</span></div><div><i>' + tick() + '</i><b>Exp 4 · Series & parallel</b><span>readings, conclusion</span></div><div><i>' + tick() + '</i><b>Exp 5 · Power & fuse</b><span>calculation, conclusion</span></div></div><div class="who3"><div>Name<b>' + (S.name || "Student") + "</b></div><div>Class<b>" + S.cls + "</b></div><div>Date<b>" + S.date + '</b></div><div>Pages<b>6</b></div></div><button class="dlb" id="dlPdf" type="button">Download my lab manual (PDF)</button><div class="dls">Your teacher can also open it.</div></div></div>';
    document.body.classList.add("dl-screen");
    setTask("Lab manual", "Tap Download to save your lab manual.");
    speak("dl", "Narrator", window.LINES.dl);
    setNext(S.pdfDone, "Finish");
    $("dlPdf").onclick = function () {
      LabPDF.download(S);
      S.pdfDone = true;
      save();
      markDone();
      setNext(true, "Finish");
    };
  }

  function renderManual(sample) {
    AudioBus.stop();
    var ov = $("overlay");
    var m = sample ? sampleManual() : S;
    ov.innerHTML = '<div class="shade"></div><div class="mm" data-ov="manual"><div class="mt"><button class="on">Exp 2 · Ohm\'s law</button><span class="ro">Completed · read-only</span><button class="x" id="closeMan">Close ✕</button></div><div class="cols"><div><div class="cd"><div class="sh">Experiment 2 · Practical record</div><p><b>Ohm\'s law: V and I for a nichrome wire</b></p><p>' + (m.name || S.name || "Student") + " · " + S.date + '</p></div><div class="cd"><div class="sh">Aim</div><p>To study how the current (I) through a nichrome wire changes with the potential difference (V) across it, and find its resistance. (NCERT Activity 11.1)</p></div><div class="cd"><div class="sh">Apparatus</div><p>Battery 4 × 1.5 V, plug key, nichrome wire, ammeter, voltmeter, connecting wires.</p></div></div><div><div class="cd"><div class="sh">Observation table · typed by you</div>' +
      "<table class='mo'><tr><th>S.No.</th><th>V (volts)</th><th>I (amperes)</th><th>V÷I (Ω)</th></tr>" +
      (m.manual.e2.rows || []).map(function (r, i) { return "<tr><td>" + (i + 1) + "</td><td>" + (r.v || "") + "</td><td>" + (r.i || "") + "</td><td>" + (r.r || "") + "</td></tr>"; }).join("") +
      '</table></div><div class="cd"><div class="sh">Calculation</div><p>Mean R = 5.0 Ω</p></div><div class="cd"><div class="sh">Precautions</div><ol><li>Ammeter in series, voltmeter across the wire.</li><li>Read each needle at eye level.</li><li>Close the key only while reading.</li></ol></div></div><div><div class="cd"><div class="sh">Graph · plotted from your table</div>' + LabSVG.graph(m.manual.e2.rows) + '</div><div class="cd"><div class="sh">Result / conclusion</div><p>V ÷ I is constant, so V is proportional to I. The resistance of the wire is 5.0 Ω.</p></div><div class="cd"><div class="sh">Sources of error</div><p>The wire warms up, so its resistance rises slightly. Parallax when reading the needle at an angle.</p></div></div></div></div>';
    $("closeMan").onclick = function () { ov.innerHTML = ""; };
    var shade = ov.querySelector(".shade");
    if (shade) shade.onclick = function () { ov.innerHTML = ""; };
  }

  function sampleManual() {
    return {
      name: "Ishaan Verma",
      manual: { e2: { rows: [{ v: 1.5, i: 0.3, r: 5 }, { v: 3, i: 0.6, r: 5 }, { v: 4.5, i: 0.9, r: 5 }, { v: 6, i: 1.2, r: 5 }] } }
    };
  }

  function nextScreen() {
    if (!S.done && S.screen !== "title") return;
    if (isRecordScreen() && !(recordStepComplete() && filled(currentCellValue()))) return;
    AudioBus.stop();
    var sc = S.screen;
    if (sc === "story") return go("warmup");
    if (sc === "warmup") return go("howto");
    if (sc === "howto") { S.step = 0; return go("exp1"); }
    if (sc === "exp1") {
      S.screen = "exp1rec"; startRecord("e1v", 3.0, "V", 1, "voltmeter"); speak("rec_first", "Narrator", (window.LINES || {}).rec_first); return;
    }
    if (sc === "exp1rec") {
      S.screen = "exp1work"; S.done = false; render(); return;
    }
    if (sc === "exp1work") { S.pagesDone[0] = true; S.voltage = 1.5; return go("exp2pred"); }
    if (sc === "exp2pred") { S.screen = "exp2rec"; startRecord("e2v1", 1.5, "V", 1, "voltmeter"); return; }
    if (sc === "exp2rec") {
      var row = S.rec.row;
      if (row < 4) { S.needDial = [0, 1.5, 3, 4.5, 6][row + 1]; S.screen = "exp2dial"; S.done = false; S.dialLocked = false; render(); return; }
      S.screen = "exp2calc"; startRecord("e2r1", 5, "ohm", 1, ""); return;
    }
    if (sc === "exp2dial") {
      var r = S.voltage === 3 ? 2 : S.voltage === 4.5 ? 3 : 4;
      S.screen = "exp2rec"; startRecord("e2v" + r, S.voltage, "V", r, "voltmeter"); return;
    }
    if (sc === "exp2calc") {
      if (S.rec.row < 4) { startRecord("e2r" + (S.rec.row + 1), 5, "ohm", S.rec.row + 1, ""); S.screen = "exp2calc"; return; }
      return go("exp2graph");
    }
    if (sc === "exp2graph") return go("exp2result");
    if (sc === "exp2result") return go("exp2errors");
    if (sc === "exp2errors") { S.pagesDone[1] = true; return go("exp3pred"); }
    if (sc === "exp3pred") { S.exp3w = 0; return go("exp3wire"); }
    if (sc === "exp3wire") {
      if (S.exp3w >= 1 && S.exp3w <= 4 && !S.manual.e3.i[S.exp3w - 1]) {
        var expI = [0.5, 0.25, 1.0, 1.5][S.exp3w - 1];
        S.screen = "exp3rec";
        startRecord("e3i" + S.exp3w, expI, "A", S.exp3w, "ammeter");
        return;
      }
      if (S.exp3w >= 4) return go("exp3explain");
      S.done = false;
      render();
      return;
    }
    if (sc === "exp3rec") {
      if (S.exp3w >= 4) return go("exp3explain");
      S.screen = "exp3wire";
      S.done = false;
      render();
      return;
    }
    if (sc === "exp3explain") { S.pagesDone[2] = true; return go("exp4pred"); }
    if (sc === "exp4pred") return go("exp4bright");
    if (sc === "exp4bright") return go("exp4series");
    if (sc === "exp4series") return go("exp4para");
    if (sc === "exp4para") {
      S.screen = "exp4rec"; startRecord("e4s", 0.15, "A", 1, "ammeter"); return;
    }
    if (sc === "exp4rec") {
      return go("exp4explain");
    }
    if (sc === "exp4explain") { S.pagesDone[3] = true; return go("exp5pred"); }
    if (sc === "exp5pred") return go("exp5iron");
    if (sc === "exp5iron") { S.screen = "exp5rec"; startRecord("e5i", 4.5, "A", 1, "ammeter"); return; }
    if (sc === "exp5rec") return go("exp5heat");
    if (sc === "exp5heat") return go("exp5fuse");
    if (sc === "exp5fuse") { S.pagesDone[4] = true; return go("summary"); }
    if (sc === "summary") { S.quizI = 0; S.quizTries = 0; return go("quiz"); }
    if (sc === "quiz") {
      if (S.quizI < 4) { S.quizI++; S.quizTries = 0; S.hint = ""; return go("quiz"); }
      return go("village");
    }
    if (sc === "village") return go("cert");
    if (sc === "download") {
      if (!S.pdfDone) return;
      if (window.Scorm && Scorm.active()) Scorm.finish(S.quizScore, 5, S.quizScore >= 4);
      return;
    }
  }

  function render() {
    AudioBus._onend = function () { maybeCue(); };
    $("overlay").innerHTML = "";
    $("next").hidden = false;
    renderChrome();
    var sc = S.screen;
    if (sc === "title") return renderTitle();
    if (sc === "story") return renderStory(false);
    if (sc === "warmup") return renderWarmup();
    if (sc === "howto") return renderHowto();
    if (sc === "exp1") return renderExp1();
    if (sc === "exp1rec" || sc === "exp2rec" || sc === "exp2calc" || sc === "exp3rec" || sc === "exp4rec" || sc === "exp5rec") {
      var kind = sc.indexOf("exp2") === 0 ? "e2" : sc.indexOf("exp3") === 0 ? "e3" : sc.indexOf("exp4") === 0 ? "e4" : sc.indexOf("exp5") === 0 ? "e5" : "e1";
      return renderRecordScreen(kind);
    }
    if (sc === "exp1work") {
      $("stage").innerHTML = '<div class="bench" data-ov="bench">' + LabSVG.exp1({ placed: { battery: 1, switch: 1, bulb: 1, ammeter: 1, voltmeter: 1 }, switchOn: true }) + '</div><div class="worked" data-ov="worked-example"><div class="k">WORKED EXAMPLE</div><div style="font-size:20px;font-weight:700">R = V ÷ I = 3.0 ÷ 0.30 = 10 Ω</div><div>Using the two meter readings above</div></div>';
      setTask("Exp 1 · Result", "Read the worked example.");
      speak("exp1_worked", "Narrator", window.LINES.exp1_worked);
      markDone();
      return;
    }
    if (sc.indexOf("exp2") === 0) return renderExp2();
    if (sc.indexOf("exp3") === 0) return renderExp3();
    if (sc.indexOf("exp4") === 0) return renderExp4();
    if (sc.indexOf("exp5") === 0) return renderExp5();
    if (sc === "summary") return renderSummary();
    if (sc === "quiz") return renderQuiz();
    if (sc === "village") return renderStory(true);
    if (sc === "cert") return renderCert();
    if (sc === "download") return renderDownload();
  }

  function boot() {
    window.LINES = window.LINES || {};
    if (window.Scorm) Scorm.init();
    if (window.Scorm && Scorm.active()) {
      S.name = Scorm.get("cmi.core.student_name") || S.name;
    }
    load();
    $("next").onclick = nextScreen;
    if (window.visualViewport) window.visualViewport.addEventListener("resize", keepRecordVisible);
    window.addEventListener("resize", keepRecordVisible);
    $("btnReplay").onclick = function () {
      if (S.lastLine) speak(S.lastLine.id, S.lastLine.who, S.lastLine.text);
    };
    $("btnCC").onclick = function () {
      var on = $("btnCC").getAttribute("aria-pressed") !== "true";
      $("btnCC").setAttribute("aria-pressed", on ? "true" : "false");
      AudioBus.setCC(on);
    };
    $("btnSound").onclick = function () { AudioBus.setMuted(!AudioBus.isMuted()); };
    $("btnManual").onclick = function () { renderManual(false); };
    $("btnA11y").onclick = function () {
      $("overlay").innerHTML = '<div class="a11y"><button id="bigT">Bigger text</button><button id="closeA">Close</button></div>';
      $("bigT").onclick = function () { document.body.classList.toggle("big"); };
      $("closeA").onclick = function () { $("overlay").innerHTML = ""; };
    };
    $("btnMenu").onclick = function () {
      $("overlay").innerHTML = '<div class="menu"><a href="teacher/">Dashboard</a><a href="teacher/lesson-plan.html">Lesson plan</a><a href="teacher/checklist.html">Class checklist</a><a href="why-this-works.html">Why this works</a><a href="id-principles.html">ID principles</a><a href="overview/">Overview</a><button id="closeM">Close</button></div>';
      $("closeM").onclick = function () { $("overlay").innerHTML = ""; };
    };
    document.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && S.selectedPart) place(S.selectedPart);
    });
    var params = new URLSearchParams(location.search);
    if (params.get("sampleManual") === "1") renderManual(true);
    render();
  }

  window.LabApp = {
    state: function () { return S; },
    go: go,
    place: place,
    submitReading: submitReading,
    setDial: function (v) {
      if (S.screen === "exp2dial" && Number(v) === Number(S.needDial)) {
        S.voltage = Number(v);
        S.dialLocked = true;
        markDone();
        render();
      }
    }
  };
  boot();
})();
