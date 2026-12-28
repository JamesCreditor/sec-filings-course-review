/* Review copy only: add ?screen=12 to the address to open a screen directly. All other screens are open in the menu. */
(function () {
  var q = /[?&]screen=(\d+)/.exec(location.search); if (!q) return;
  var S = window.SLIDES || [], i = Math.min(S.length, Math.max(1, +q[1])) - 1, done = {};
  S.forEach(function (s, k) { if (k !== i) done[s.id] = 1; });
  try { var o = JSON.parse(localStorage.getItem('hvac-fundamentals-m1-v2') || 'null') || {}; localStorage.setItem('hvac-fundamentals-m1-v2', JSON.stringify({ i: i, max: S.length - 1, done: done, quiz: null, lab: o.lab || {} })); } catch (e) { /* storage blocked */ }
})();
