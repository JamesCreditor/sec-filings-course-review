/* Topic 3D animation, magic-window VR, and AR launch. Falls back to the earlier screen without WebGL. */
(function () {
  'use strict';
  function slide(id) { return (SLIDES || []).filter(function (s) { return s.id === id; })[0]; }

  function shell(ctx, title) {
    var root = document.createElement('div');
    root.className = 'bench3';
    root.innerHTML = '<div class="bench-ui"><div class="bench-check"><h2>' + title + '</h2><p class="xr-step">Step 1</p></div><div class="bench-actions"></div><div class="bench-tools"><button type="button" data-a="play">Pause</button><button type="button" data-a="step">Step</button><button type="button" data-a="labels">Labels on</button><button type="button" data-a="explode">Explode</button><button type="button" data-a="vr">VR view</button></div></div><input class="xr-scrub" type="range" min="0" max="1000" value="0" aria-label="Animation position" style="position:absolute;left:280px;right:20px;bottom:64px;z-index:3">';
    ctx.el.appendChild(root);
    return root;
  }

  function mountTopic(ctx, spec) {
    var old = spec.fallback;
    import(new URL('js/topicxr-scene.js', document.baseURI).href).then(function (mod) {
      if (!mod.webglOK()) { old(ctx); return; }
      var root = shell(ctx, spec.title);
      var playing = true, t = 0, labels = true, explode = false, api = null, vr = false;
      function paint() {
        root.querySelector('.xr-step').textContent = spec.steps[Math.min(spec.steps.length - 1, Math.floor(t * spec.steps.length))] || '';
        root.querySelector('[data-a=play]').textContent = playing ? 'Pause' : 'Play';
        root.querySelector('[data-a=labels]').textContent = labels ? 'Labels on' : 'Labels off';
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var a = b.dataset.a;
        if (a === 'play') playing = !playing;
        if (a === 'step') { playing = false; t = (t + 1 / spec.steps.length) % 1; }
        if (a === 'labels') { labels = !labels; if (api) api.setLabels(labels); }
        if (a === 'explode') { explode = !explode; if (api) api.setExplode(explode); }
        if (a === 'vr') {
          vr = !vr;
          if (api) api.setMagic(vr);
          if (vr && navigator.xr && navigator.xr.requestSession) {
            navigator.xr.isSessionSupported('immersive-vr').then(function (ok) {
              if (ok && api) api.enterVR().catch(function () { ctx.toast('Headset VR did not start. Magic-window VR is on.'); });
              else ctx.toast('No headset here. Magic-window VR is on: drag to look around.');
            }).catch(function () { ctx.toast('Magic-window VR is on: drag to look around.'); });
          } else ctx.toast('Magic-window VR is on: drag to look around.');
        }
        paint();
      });
      root.querySelector('.xr-scrub').addEventListener('input', function () { playing = false; t = this.value / 1000; paint(); });
      api = mod.mount(root, spec.kind, {
        time: function () { return t; },
        tick: function (dt) { if (playing) t = (t + dt * 0.08) % 1; root.querySelector('.xr-scrub').value = Math.round(t * 1000); }
      });
      ctx.onLeave(function () { if (api) api.dispose(); });
      paint();
      ctx.say(spec.voice).then(function () {
        if (!ctx.alive) return;
        ctx.hint('Play the animation, then use Step, Labels and VR view.');
        ctx.done('You can replay the animation. Select Next when you are ready.');
      });
      ctx.hint('Listen first.');
    }).catch(function () { old(ctx); });
  }

  function replace(id, spec) {
    var s = slide(id); if (!s) return;
    spec.fallback = s.render;
    s.render = function (ctx) { mountTopic(ctx, spec); };
  }

  replace('t1_see', { kind: 'cycle', title: '3D animation: the refrigeration cycle', voice: 't1_see', steps: ['Compressor raises the pressure', 'Condenser gives heat to the air', 'Expansion valve drops the pressure', 'Evaporator takes heat from the room'] });
  replace('t2_see', { kind: 'coil', title: '3D animation: the coil dries the air', voice: 't2_see', steps: ['Warm moist air enters', 'Air cools on the coil', 'Below the dew point, drops form', 'Water leaves through the drain'] });
  replace('t3_see', { kind: 'boil', title: '3D animation: refrigerant boils', voice: 't3_see', steps: ['Cold liquid enters', 'Heat makes bubbles', 'Temperature stays almost steady', 'After the last drop, vapour warms up'] });

  /* AR launch with QR on the existing explore screens, without removing the 3D task. */
  function addAR(id, topic) {
    var s = slide(id); if (!s) return;
    var old = s.render;
    s.render = function (ctx) {
      old(ctx);
      var bar = document.createElement('div');
      bar.className = 'bench-tools';
      bar.style.zIndex = '4';
      bar.innerHTML = '<a class="btn ghost" href="ar.html?topic=' + topic + '">Open AR</a><img src="assets/qr-' + topic + '.png" alt="QR code to open the Topic ' + topic + ' AR activity on a phone" width="72" height="72">';
      ctx.el.appendChild(bar);
    };
  }
  addAR('t1_ar', '1.1');
  addAR('t2_vr', '1.2');
  addAR('t3_ar', '1.3');
})();
