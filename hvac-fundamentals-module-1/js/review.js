/* Reviewer bypass only. Add ?review=1 to the address to open every screen.
   ?screen=N does nothing unless review=1 is also present, so learners cannot skip the locks. */
(function () {
  var q = location.search || '';
  if (!/[?&]review=1(?:&|$)/.test(q)) return;
  window.HVAC_REVIEW = true;
  var S = window.SLIDES || [], done = {};
  S.forEach(function (s) { done[s.id] = 1; });
  var m = /[?&]screen=(\d+)/.exec(q);
  var i = m ? Math.min(S.length, Math.max(1, +m[1])) - 1 : 0;
  try {
    var o = JSON.parse(localStorage.getItem('hvac-fundamentals-m1-v2') || 'null') || {};
    localStorage.setItem('hvac-fundamentals-m1-v2', JSON.stringify({ i: i, max: S.length - 1, done: done, quiz: o.quiz || null, lab: o.lab || {} }));
  } catch (e) { /* storage blocked */ }
})();
