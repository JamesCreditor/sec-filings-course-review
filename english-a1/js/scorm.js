(function (global) {
  var api = null;
  var ready = false;
  var start = Date.now();
  var KEY = "english-a1-suspend";

  function findAPI(win) {
    var n = 0;
    while (win && n < 12) {
      try { if (win.API) return win.API; } catch (e) {}
      if (win.parent && win.parent !== win) win = win.parent;
      else break;
      n++;
    }
    try { if (win.opener && win.opener.API) return win.opener.API; } catch (e) {}
    return null;
  }
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function sessionTime() {
    var s = Math.floor((Date.now() - start) / 1000);
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }
  function init() {
    api = findAPI(window);
    start = Date.now();
    if (!api) return false;
    var ok = api.LMSInitialize("");
    ready = ok === "true" || ok === true;
    if (ready) {
      var st = api.LMSGetValue("cmi.core.lesson_status");
      if (!st || st === "not attempted" || st === "unknown") api.LMSSetValue("cmi.core.lesson_status", "incomplete");
      api.LMSSetValue("cmi.core.score.min", "0");
      api.LMSSetValue("cmi.core.score.max", "100");
      api.LMSCommit("");
    }
    return ready;
  }
  function get(k) { return ready ? (api.LMSGetValue(k) || "") : ""; }
  function set(k, v) { if (ready) api.LMSSetValue(k, String(v)); }
  function commit() {
    if (ready) {
      api.LMSSetValue("cmi.core.session_time", sessionTime());
      api.LMSCommit("");
    }
  }
  function saveLocal(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function loadLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }
  function persist(state) {
    var raw = JSON.stringify(state);
    if (raw.length > 4000) raw = raw.slice(0, 4000);
    if (ready) {
      set("cmi.suspend_data", raw);
      set("cmi.core.lesson_location", String(state.screen || 1));
      commit();
    }
    saveLocal(state);
    try { localStorage.setItem("english-a1-settings", JSON.stringify(state.settings || {})); } catch (e) {}
  }
  function restore() {
    if (ready) {
      var sus = get("cmi.suspend_data");
      if (sus) { try { return JSON.parse(sus); } catch (e) {} }
    }
    return loadLocal();
  }
  function learnerName() {
    if (!ready) return "";
    var n = get("cmi.core.student_name") || "";
    if (n.indexOf(",") >= 0) {
      var p = n.split(",");
      return (p[1] || "").trim() + " " + (p[0] || "").trim();
    }
    return n;
  }
  function reportScore(score5, passed, pending) {
    var raw = Math.max(0, Math.min(100, (score5 || 0) * 20));
    if (ready) {
      set("cmi.core.score.min", "0");
      set("cmi.core.score.max", "100");
      set("cmi.core.score.raw", String(raw));
      if (pending) set("cmi.core.lesson_status", "failed");
      else set("cmi.core.lesson_status", passed ? "passed" : "failed");
      commit();
    }
    return raw;
  }
  function interaction(n, id, response, result) {
    if (!ready) return;
    var i = String(n);
    set("cmi.interactions." + i + ".id", id);
    set("cmi.interactions." + i + ".type", "choice");
    set("cmi.interactions." + i + ".student_response", response || "");
    set("cmi.interactions." + i + ".result", result);
    commit();
  }
  function finish(score5, passed, pending) {
    reportScore(score5, passed, pending);
    if (ready) {
      set("cmi.core.session_time", sessionTime());
      api.LMSCommit("");
      api.LMSFinish("");
      ready = false;
    }
  }
  function track(verb, obj) {
    try {
      var log = JSON.parse(localStorage.getItem("english-a1-xapi") || "[]");
      log.push({ verb: verb, object: obj, t: Date.now() });
      localStorage.setItem("english-a1-xapi", JSON.stringify(log.slice(-80)));
    } catch (e) {}
  }
  global.Scorm = {
    init: init, get: get, set: set, commit: commit, persist: persist, restore: restore,
    learnerName: learnerName, reportScore: reportScore, interaction: interaction,
    finish: finish, track: track, active: function () { return ready; }, sessionTime: sessionTime
  };
})(window);
