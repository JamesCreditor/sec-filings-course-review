/* Course map, topic locks and shared progress for HVAC Fundamentals. */
(function (root) {
  'use strict';
  var KEY = 'hvac-fundamentals-course-v1';
  var TOPICS = [
    { id: '1.1', mod: 1, title: 'The refrigeration cycle and heat transfer', need: null },
    { id: '1.2', mod: 1, title: 'HVAC principles: moist air and comfort', need: '1.1' },
    { id: '1.3', mod: 1, title: 'Refrigerants and system operation', need: '1.2' },
    { id: 'm1test', mod: 1, title: 'Module 1 test', need: '1.3' }
  ];
  function review() { return !!root.HVAC_REVIEW || /[?&]review=1(?:&|$)/.test(location.search); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { done: {} }; } catch (e) { return { done: {} }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function mark(id) { var d = load(); d.done[id] = 1; save(d); }
  function topicDone(id) { return !!load().done[id]; }
  function unlocked(id) {
    if (review()) return true;
    var t = TOPICS.filter(function (x) { return x.id === id; })[0];
    if (!t) return true;
    if (!t.need) return true;
    return topicDone(t.need);
  }
  function lockMessage(id) {
    var t = TOPICS.filter(function (x) { return x.id === id; })[0];
    if (!t || !t.need) return '';
    var prev = TOPICS.filter(function (x) { return x.id === t.need; })[0];
    return 'This opens after you finish ' + (prev ? prev.title : t.need) + '.';
  }
  function groupOf(slide) {
    if (!slide) return '';
    if (slide.g === '1.1' || slide.g === '1.2' || slide.g === '1.3') return slide.g;
    if (slide.id === 'test' || slide.id === 'report' || slide.id === 'end') return 'm1test';
    return 'start';
  }
  function syncFromSlides(slides, doneMap) {
    ['1.1', '1.2', '1.3'].forEach(function (g) {
      var all = slides.filter(function (s) { return s.g === g; });
      if (all.length && all.every(function (s) { return doneMap[s.id]; })) mark(g);
    });
  }
  root.HVAC = {
    review: review, mark: mark, topicDone: topicDone, unlocked: unlocked, lockMessage: lockMessage,
    groupOf: groupOf, syncFromSlides: syncFromSlides, TOPICS: TOPICS, load: load,
    m1Complete: function () { return topicDone('m1test') || review(); }
  };

  function status(id) {
    if (topicDone(id)) return 'done';
    if (!unlocked(id)) return 'lock';
    return 'open';
  }
  function label(st) { return st === 'done' ? 'Done' : st === 'lock' ? 'Locked' : 'Open'; }
  root.HVACMAP = {
    open: function () {
      var layer = document.getElementById('map-layer'); if (!layer) return;
      var m1 = [['1.1', './'], ['1.2', './'], ['1.3', './'], ['m1test', './']];
      function block(title, rows, soon) {
        var h = '<section class="map-mod' + (soon ? ' soon' : ' m1') + '"><h3>' + title + '</h3>';
        if (soon) return h + '<p>Coming soon</p></section>';
        rows.forEach(function (r) {
          var t = TOPICS.filter(function (x) { return x.id === r[0]; })[0], st = status(r[0]);
          h += '<button type="button" class="map-topic ' + st + '" data-href="' + r[1] + '" data-id="' + r[0] + '"' + (st === 'lock' ? ' disabled' : '') + '><span>' + t.title + '</span><span class="st">' + label(st) + '</span></button>';
          if (st === 'lock') h += '<p class="lead">' + lockMessage(r[0]) + '</p>';
        });
        return h + '</section>';
      }
      layer.hidden = false;
      var pdf = 'assets/Module-1-Lab-Sheets.pdf';
      layer.innerHTML = '<div class="map-card" role="dialog" aria-modal="true" aria-labelledby="map-title"><div class="map-scroll"><p class="kicker">HVAC Fundamentals</p><h2 id="map-title">Course map</h2><p class="lead">This course shows how a cooling system moves heat, how moist air changes comfort, and how to read a running unit safely. Module 1 is open now. It has three topics, three labs, a lab report and a test. Modules 2, 3 and 4 are coming soon.</p><h3>What you will be able to do</h3><ul class="map-objs"><li>Explain how a cooling system moves heat, and measure cooling and COP.</li><li>Read moist air on a psychrometric chart and split sensible and latent load.</li><li>Use superheat, subcooling and refrigerant safety data.</li></ul><div class="map-grid">' + block('Module 1 · How cooling works', m1) + block('Module 2', null, true) + block('Module 3', null, true) + block('Module 4', null, true) + '</div></div><div class="map-actions"><a class="btn ghost" href="' + pdf + '" target="_blank" rel="noopener">Module 1 lab sheets</a><button type="button" class="btn primary" id="map-close">Close map</button><p class="lead map-review">Reviewers can add ?review=1 to the address to open every topic.</p></div></div>';
      layer.querySelector('#map-close').onclick = function () { layer.hidden = true; };
      layer.onclick = function (e) { if (e.target === layer) layer.hidden = true; };
      layer.querySelectorAll('.map-topic').forEach(function (b) {
        b.onclick = function () {
          if (b.disabled) return;
          var id = b.dataset.id;
          layer.hidden = true;
          var S = window.SLIDES || [], idx = 0;
          if (id === 'm1test') idx = S.findIndex(function (s) { return s.id === 'test'; });
          else idx = S.findIndex(function (s) { return s.g === id; });
          if (idx >= 0 && window.APP) APP.go(idx);
        };
      });
    }
  };
})(window);
