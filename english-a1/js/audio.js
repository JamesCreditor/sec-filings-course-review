(function (global) {
  var current = null;
  var videoEl = null;
  var queue = [];
  var unlocked = false;
  var slow = false;
  var onCaption = function () {};
  var onIdle = function () {};
  var playingCount = 0;
  var maxConcurrent = 0;
  var log = [];
  var nextCueCount = {};
  var gen = 0;
  var lastItem = null;
  var videoDone = null;

  function mediaPath(file) {
    if (!file) return "";
    if (file.indexOf("blob:") === 0 || file.indexOf("media/") === 0) return file;
    if (file.indexOf("audio/") === 0 || file.indexOf("video/") === 0) return "media/" + file;
    return file;
  }
  function speakerOf(file, fallback) {
    if (fallback) return fallback;
    if (!file) return "NARRATOR";
    if (file.indexOf("/sarah/") >= 0 || file.indexOf("sarah/") >= 0) return "SARAH";
    if (file.indexOf("/omar/") >= 0 || file.indexOf("omar/") >= 0) return "OMAR";
    if (file.indexOf("phrases/") >= 0) return "SARAH";
    return "NARRATOR";
  }
  function bump() {
    playingCount = (current && !current.paused && !current.ended ? 1 : 0) + (videoEl && !videoEl.paused && !videoEl.ended ? 1 : 0);
    if (playingCount > maxConcurrent) maxConcurrent = playingCount;
  }
  function stopAll() {
    gen++;
    queue = [];
    if (current) {
      try { current.pause(); current.currentTime = 0; } catch (e) {}
      current = null;
    }
    if (videoEl) {
      try { videoEl.pause(); } catch (e) {}
      if (videoDone) { var done = videoDone; videoDone = null; done("stopped"); }
    }
    playingCount = 0;
    try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
  }
  var qaBoost = /(?:\?|&)qa=1(?:&|$)/.test(location.search) ? 6 : 1;
  function applyRate(el) {
    if (!el) return;
    el.playbackRate = (slow ? 0.8 : 1) * qaBoost;
    try { el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true; } catch (e) {}
  }
  function playFile(item) {
    return new Promise(function (resolve) {
      var my = gen;
      var audio = new Audio(mediaPath(item.file));
      current = audio;
      applyRate(audio);
      audio.preload = "auto";
      onCaption(item.speaker || speakerOf(item.file), item.text || "");
      log.push({ type:"audio", file:item.file, t:Date.now() });
      if (item.file && item.file.indexOf("n00_") < 0) lastItem = item;
      if (item.file && item.file.indexOf("n00_next") >= 0) {
        var k = item.screen || "x";
        nextCueCount[k] = (nextCueCount[k] || 0) + 1;
      }
      audio.onplay = bump;
      audio.onended = function () {
        if (my !== gen) return resolve();
        current = null; bump(); resolve();
      };
      audio.onerror = function () { current = null; bump(); resolve(); };
      var p = audio.play();
      if (p && p.catch) p.catch(function () { current = null; resolve(); });
      bump();
    });
  }
  function runQueue() {
    if (!queue.length) { onIdle(); return; }
    var item = queue.shift();
    playFile(item).then(runQueue);
  }
  function play(file, opts) {
    opts = opts || {};
    stopAll();
    var item = { file:file, text:opts.text || "", speaker:opts.speaker, screen:opts.screen };
    return playFile(item).then(function () { onIdle(); });
  }
  function enqueue(items) {
    stopAll();
    queue = items.slice();
    runQueue();
  }
  function playVideo(video, meta) {
    stopAll();
    videoEl = video;
    applyRate(video);
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.muted = false;
    onCaption(meta.speaker || "SARAH", "");
    log.push({ type:"video", file:meta.file, t:Date.now() });
    var track = video.textTracks && video.textTracks[0];
    if (track) {
      track.mode = "hidden";
      track.oncuechange = function () {
        var c = track.activeCues && track.activeCues[0];
        if (c) onCaption(meta.speaker || "SARAH", String(c.text).replace(/<[^>]*>/g, "").trim());
      };
    }
    video.ontimeupdate = function () {
      var box = video.closest && video.closest(".vid");
      if (!box || !video.duration) return;
      var bar = box.querySelector(".vt i"), lbl = box.querySelector(".vl");
      if (bar) bar.style.width = Math.min(100, video.currentTime / video.duration * 100) + "%";
      if (lbl) lbl.textContent = fmt(video.currentTime) + " / " + fmt(video.duration);
    };
    bump();
    return new Promise(function (resolve) {
      var my = gen;
      videoDone = function (why) { if (my !== gen && why !== "stopped") return; bump(); resolve(why || "ended"); };
      video.onended = function () {
        if (videoDone) { var done = videoDone; videoDone = null; done("ended"); }
      };
      var p = video.play();
      if (p && p.catch) p.catch(function () { if (videoDone) { var done = videoDone; videoDone = null; done("error"); } });
    });
  }
  function fmt(t) {
    t = Math.max(0, Math.floor(t || 0));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  }
  function playUrl(url, text) {
    stopAll();
    return playFile({ file: url, text: text || "Your recording", speaker: "YOU" }).then(function () { onIdle(); });
  }
  function unlock() {
    unlocked = true;
    var a = new Audio("media/audio/narration/n00_next.mp3");
    a.volume = 0;
    a.play().then(function(){ a.pause(); }).catch(function(){});
  }
  function setSlow(v) { slow = !!v; if (current) applyRate(current); if (videoEl) applyRate(videoEl); }
  function isPlaying() { return !!(current && !current.paused) || !!(videoEl && !videoEl.paused && !videoEl.ended); }

  global.AudioController = {
    play: play, playUrl: playUrl, enqueue: enqueue, playVideo: playVideo, stop: stopAll, unlock: unlock,
    setSlow: setSlow, lastItem: function () { return lastItem; }, replayLast: function () { return lastItem ? play(lastItem.file, lastItem) : Promise.resolve(); }, isPlaying: isPlaying, mediaPath: mediaPath,
    setCaptionHandler: function (fn) { onCaption = fn; },
    setIdleHandler: function (fn) { onIdle = fn; },
    stats: function () { return { maxConcurrent: maxConcurrent, log: log, nextCueCount: nextCueCount, playingCount: playingCount }; },
    resetStats: function () { maxConcurrent = 0; log = []; nextCueCount = {}; }
  };
})(window);
