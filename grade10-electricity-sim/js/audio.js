(function (global) {
  var current = null;
  var currentId = null;
  var muted = false;
  var cc = true;
  var log = [];
  var onCaption = function () {};
  var speaking = false;
  var muteTimer = null;

  function emit(type, id) {
    var ev = { t: Date.now(), id: id || currentId, type: type };
    log.push(ev);
    try { console.log("[audio]", ev); } catch (e) {}
  }

  function stop() {
    if (muteTimer) { clearTimeout(muteTimer); muteTimer = null; }
    if (current) {
      try { current.pause(); current.currentTime = 0; } catch (e) {}
      current = null;
    }
    if (currentId) emit("stop", currentId);
    speaking = false;
    currentId = null;
    onCaption("", "");
  }

  function play(id, who, text) {
    stop();
    currentId = id;
    speaking = true;
    if (cc) onCaption(who || "Narrator", text || "");
    if (muted || !id) {
      var ms = Math.max(900, String(text || "").length * 45);
      muteTimer = setTimeout(function () {
        speaking = false;
        emit("end", id);
        onCaption("", "");
        if (global.AudioBus._onend) global.AudioBus._onend(id);
      }, ms);
      emit("play", id);
      return Promise.resolve();
    }
    var a = new Audio("assets/audio/" + id + ".mp3");
    current = a;
    emit("play", id);
    a.onended = function () {
      if (current === a) {
        speaking = false;
        emit("end", id);
        onCaption("", "");
        current = null;
        if (global.AudioBus._onend) global.AudioBus._onend(id);
      }
    };
    a.onerror = function () {
      speaking = false;
      emit("end", id);
      onCaption("", "");
      if (global.AudioBus._onend) global.AudioBus._onend(id);
    };
    return a.play().catch(function () {
      emit("blocked", id);
      speaking = false;
      if (global.AudioBus._onend) global.AudioBus._onend(id);
    });
  }

  function playingCount() {
    var n = 0;
    if (current && !current.paused) n++;
    document.querySelectorAll("audio").forEach(function (el) {
      if (!el.paused) n++;
    });
    return n;
  }

  global.AudioBus = {
    play: play,
    stop: stop,
    replay: function (id, who, text) { return play(id, who, text); },
    setMuted: function (v) { muted = !!v; if (muted) stop(); },
    isMuted: function () { return muted; },
    setCC: function (v) { cc = !!v; if (!cc) onCaption("", ""); },
    ccOn: function () { return cc; },
    isSpeaking: function () { return speaking; },
    currentId: function () { return currentId; },
    log: function () { return log.slice(); },
    playingCount: playingCount,
    onCaption: function (fn) { onCaption = fn; },
    _onend: null
  };
})(window);
