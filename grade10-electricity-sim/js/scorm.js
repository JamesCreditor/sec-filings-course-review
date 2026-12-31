(function (global) {
  var api = null;
  var ready = false;
  function findAPI(win) {
    var n = 0;
    while (win && n < 12) {
      if (win.API) return win.API;
      if (win.parent && win.parent !== win) win = win.parent;
      else break;
      n++;
    }
    return null;
  }
  function init() {
    api = findAPI(window);
    if (!api) return false;
    var ok = api.LMSInitialize("");
    ready = ok === "true" || ok === true;
    if (ready) {
      var st = api.LMSGetValue("cmi.core.lesson_status");
      if (!st || st === "not attempted" || st === "unknown") api.LMSSetValue("cmi.core.lesson_status", "incomplete");
      api.LMSCommit("");
    }
    return ready;
  }
  function get(k) { return ready ? (api.LMSGetValue(k) || "") : ""; }
  function set(k, v) { if (ready) api.LMSSetValue(k, String(v)); }
  function commit() { if (ready) api.LMSCommit(""); }
  function finish(score, max, passed) {
    if (!ready) return;
    api.LMSSetValue("cmi.core.score.min", "0");
    api.LMSSetValue("cmi.core.score.max", String(max));
    api.LMSSetValue("cmi.core.score.raw", String(score));
    api.LMSSetValue("cmi.core.lesson_status", passed ? "passed" : "completed");
    api.LMSCommit("");
    api.LMSFinish("");
    ready = false;
  }
  global.Scorm = { init: init, get: get, set: set, commit: commit, finish: finish, active: function () { return ready; } };
})(window);
