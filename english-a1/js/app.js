(function () {
  var CFG = { courseName:"", initials:"ES", logo:null, footer:"Sample built on Edulectual LMS" };
  var MANIFEST = {};
  var CLIPS = {};
  var qa = /(?:\?|&)qa=1(?:&|$)/.test(location.search);
  var state = {
    screen:1, started:false, done:false, nextReady:false, nextCuePlayed:false,
    hint:false, tries:0, showAnswer:false,
    heardGoals:{}, heardCards:{}, matched:{}, matchSel:null, wordOrder:[],
    listenPlayed:0, listenOk:false,
    d07ready:false, d07choice:null, d07wrong:null,
    tiles:[], slots:[null,null,null,null], tileSel:null, builtOk:false,
    d09ready:false, d09choice:null, d09wrong:null,
    speakStep:"a", recBlob:null, recUrl:null, recCount:0, recSec:0, speakDone:false, skipped:false,
    name:"", country:"", heardMine:false, saved:false, nameTip:"",
    pbOpen:false, pbTab:"all", pbHeardOnce:false, menuOpen:false,
    checkSet:"A", checkIndex:0, checkAnswers:[], checkScore:0, bestScore:0, attempts:0,
    missed:[], reviewHeard:{}, pendingCert:false, passed:false,
    recordings:0, startedAt:Date.now(), completed:{},
    settings:{ arabic:false, slow:false, cc:true, large:false, contrast:false }
  };

  var ICONS = {
    play:'<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/></svg>',
    spk:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none"/><path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.6 8.6 0 0 1 0 12"/></svg>',
    replay:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>',
    next:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    book:'<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    cc:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 10a2.5 2.5 0 1 0 0 4M17 10a2.5 2.5 0 1 0 0 4"/></svg>',
    tick:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
    vid:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>'
  };

  function $(sel, el){ return (el||document).querySelector(sel); }
  function phraseCount(){
    var n = Object.keys(state.heardCards).length;
    if (state.saved) n += 2;
    if (state.speakDone && !state.skipped) n += 1;
    return n;
  }
  function today(){
    var d = new Date();
    return d.toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" });
  }
  function persist(){
    Scorm.persist({
      screen: state.screen, heardCards: state.heardCards, heardGoals: state.heardGoals,
      name: state.name, country: state.country, saved: state.saved, settings: state.settings,
      bestScore: state.bestScore, attempts: state.attempts, passed: state.passed,
      pendingCert: state.pendingCert, speakDone: state.speakDone, skipped: state.skipped,
      recordings: state.recordings, started: state.started
    });
  }
  function applySettings(){
    document.body.classList.toggle("large", !!state.settings.large);
    document.body.classList.toggle("contrast", !!state.settings.contrast);
    document.body.classList.toggle("cc-off", !state.settings.cc);
    AudioController.setSlow(state.settings.slow);
  }
  var lastCap = { speaker:"", text:"" };
  function caption(speaker, text){
    lastCap = { speaker:speaker, text:text };
    var b = $("#cap-speaker"), s = $("#cap-text");
    if (!b) return;
    b.textContent = speaker || "";
    s.textContent = state.settings.cc ? (text || "") : "";
  }
  function textOf(file){
    var key = file.replace(/^media\//,"");
    var it = MANIFEST[key] || MANIFEST[file];
    return it ? it.text : "";
  }
  function speakerFor(file){
    if (!file) return "NARRATOR";
    if (file.indexOf("sarah")>=0) return "SARAH";
    if (file.indexOf("omar")>=0) return "OMAR";
    if (file.indexOf("phrases")>=0) return "SARAH";
    return "NARRATOR";
  }
  function playId(id, folder){
    var file = folder ? ("audio/"+folder+"/"+id+".mp3") : null;
    if (!file) {
      if (id.indexOf("n")===0 || id.indexOf("g")===0) file = "audio/narration/"+id+".mp3";
      else if (id.indexOf("i")===0) file = "audio/instructions/"+id+".mp3";
      else if (id.indexOf("s_")===0) file = "audio/sarah/"+id+".mp3";
      else if (id.indexOf("o_")===0) file = "audio/omar/"+id+".mp3";
      else file = "audio/phrases/"+(state.settings.slow?"slow":"normal")+"/"+id+".mp3";
    }
    return AudioController.play(file, { text:textOf(file), speaker:speakerFor(file), screen:state.screen });
  }
  function phraseFile(id){
    return "audio/phrases/"+(state.settings.slow?"slow":"normal")+"/"+id+".mp3";
  }

  function instrKey(){
    if (state.pbOpen) return 12;
    if (state.screen===10) return "10"+state.speakStep;
    if (state.screen===11) {
      if (!state.name) return "11a";
      if (!state.country) return "11b";
      return "11c";
    }
    return state.screen;
  }
  function currentInstr(){
    if (state.hint && CONTENT.hints[state.screen]) return CONTENT.hints[state.screen];
    return CONTENT.instructions[instrKey()] || CONTENT.instructions[state.screen];
  }

  function unlockNext(cue){
    state.done = true;
    var wait = function(){
      if (AudioController.isPlaying()) { setTimeout(wait, 120); return; }
      if (state.nextCuePlayed) { state.nextReady = true; renderChrome(); return; }
      state.nextCuePlayed = true;
      var file = cue === "result" ? "audio/narration/n00_next_result.mp3" : "audio/narration/n00_next.mp3";
      var scr = state.screen;
      AudioController.play(file, { text:textOf(file), speaker:"NARRATOR", screen:state.screen }).then(function(){
        state.completed[scr] = true;
        state.nextReady = true; renderChrome(); persist();
      });
      renderChrome();
    };
    wait();
  }

  function go(n){
    AudioController.stop();
    state.pbOpen = false; state.menuOpen = false;
    state.screen = n; state.done = false; state.nextReady = false; state.nextCuePlayed = false;
    state.hint = false; state.tries = 0; state.showAnswer = false;
    if (state.completed[n] && n!==13 && n!==14) { state.done = true; state.nextReady = true; state.nextCuePlayed = true; }
    persist();
    if (n===5) shuffleWords();
    if (n===8) resetBuild(CONTENT.tiles08, CONTENT.answer08);
    render();
    if (!(state.completed[n] && n!==13 && n!==14)) enterScreen();
    Scorm.track("experienced", "screen-"+n);
  }

  function enterScreen(){
    var s = state.screen;
    if (s===2) {
      AudioController.enqueue([
        { file:"audio/narration/n01_welcome.mp3", text:textOf("audio/narration/n01_welcome.mp3"), speaker:"NARRATOR" },
        { file:"audio/narration/n02_intro.mp3", text:textOf("audio/narration/n02_intro.mp3"), speaker:"NARRATOR" }
      ]);
    } else if (s===3) playId("n03_intro");
    else if (s===4) playId("n04_intro");
    else if (s===5) { playId("n05_intro"); }
    else if (s===6) playId("n06_intro");
    else if (s===7) {
      playId("n07_intro").then(function(){ playClip("s2_hello_name").then(function(){
        playId("o_hello_sarah").then(function(){ state.d07ready = true; render(); });
      }); });
    }
    else if (s===8) { playId("n08_intro"); }
    else if (s===9) {
      playClip("s3_where_from").then(function(){ state.d09ready = true; render(); });
    }
    else if (s===10) {
      state.speakStep = "a";
      playId("n10_intro").then(function(){ playClip("o_i_am_from_riyadh_final").then(function(){
        state.speakStep = "b"; render();
      }); });
    }
    else if (s===11) {
      playClip("s4_and_you");
    }
    else if (s===13) {
      state.checkIndex = 0; state.checkAnswers = [];
      playId("n13_intro").then(startCheckItem);
    }
    else if (s===14) playId("n14_fail");
    else if (s===15) {
      playId("n15_done").then(function(){ unlockNext(); });
    }
  }

  function playClip(id){
    var meta = CLIPS[id];
    var box = document.querySelector('[data-clip="'+id+'"]');
    if (!meta || !box) return Promise.resolve();
    var video = box.querySelector("video");
    var end = box.querySelector("img.end");
    if (end) end.style.display = "none";
    video.style.display = "block";
    return AudioController.playVideo(video, { speaker: meta.speaker.toUpperCase(), file: meta.file }).then(function(why){
      if (why === "stopped") { render(); return why; }
      video.style.display = "none";
      if (end) end.style.display = "block";
      if (id==="s1_welcome") {
        state.doneWatch = true;
        playId("n02_after").then(function(){ unlockNext(); render(); });
      }
      return why;
    });
  }

  function videoBox(id, tag){
    var meta = CLIPS[id] || {};
    return '<div class="vid" data-ov="video-'+id+'" data-clip="'+id+'" style="width:100%;height:100%;min-height:0">'+
      '<video playsinline preload="metadata" poster="media/'+(meta.poster||"")+'" src="media/'+(meta.file||"")+'" style="min-height:0">'+
      '<track kind="captions" src="media/'+(meta.captions||"")+'" srclang="en" default>'+
      '</video>'+
      '<img class="end" alt="" src="media/'+(meta.end_frame||meta.poster||"")+'" style="display:none">'+
      '<div class="vtag">'+ICONS.vid+(tag|| (meta.speaker+" · video"))+'</div>'+
      '<div class="vbar"><button class="vp" data-replay-clip="'+id+'" aria-label="Replay video">'+ICONS.replay+'</button><div class="vt"><i></i></div><span class="vl"></span></div></div>';
  }

  function shuffleWords(){
    var idx = [0,1,2,3];
    for (var i=idx.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=idx[i]; idx[i]=idx[j]; idx[j]=t; }
    state.wordOrder = idx;
  }
  function resetBuild(tiles, answer){
    state.tiles = tiles.map(function(t){ return typeof t==="string" ? {id:tileId(t), text:t} : t; });
    state.slots = answer.map(function(){ return null; });
    state.tileSel = null; state.builtOk = false;
  }
  function tileId(t){
    var map = {"My":"w_my","name":"w_name","is":"w_is","Omar.":"w_omar","from":"w_from","I":"w_i","am":"w_am","Riyadh.":"w_riyadh"};
    return map[t] || t;
  }

  function picSvg(kind){
    if (kind==="hello") return '<svg width="56" height="56" viewBox="0 0 64 64"><path d="M8 10 h42 a6 6 0 0 1 6 6 v22 a6 6 0 0 1 -6 6 h-24 l-10 9 v-9 h-8 a6 6 0 0 1 -6 -6 v-22 a6 6 0 0 1 6 -6z" fill="#DCE6F2" stroke="#0F2A4A" stroke-width="3"/><text x="29" y="34" text-anchor="middle" font-family="Poppins" font-weight="700" font-size="17" fill="#0F2A4A">Hi</text></svg>';
    if (kind==="morning") return '<svg width="56" height="56" viewBox="0 0 64 64"><path d="M6 46 H58" stroke="#0F2A4A" stroke-width="3"/><path d="M16 46 a16 16 0 0 1 32 0Z" fill="#E3A23B"/></svg>';
    if (kind==="from") return '<svg width="56" height="56" viewBox="0 0 64 64"><circle cx="30" cy="34" r="22" fill="#DCE6F2" stroke="#0F2A4A" stroke-width="3"/><path d="M8 34 H52" stroke="#0F2A4A" stroke-width="2"/></svg>';
    if (kind==="name") return '<svg width="56" height="56" viewBox="0 0 64 64"><rect x="6" y="14" width="52" height="38" rx="6" fill="#fff" stroke="#0F2A4A" stroke-width="3"/><rect x="6" y="14" width="52" height="12" fill="#0F2A4A"/></svg>';
    if (kind==="moon") return '<svg width="80" height="80" viewBox="0 0 64 64"><path d="M40 12 a20 20 0 1 0 14 34 a16 16 0 1 1 -14 -34Z" fill="#0F2A4A"/></svg>';
    if (kind==="door") return '<svg width="80" height="80" viewBox="0 0 64 64"><rect x="8" y="8" width="26" height="48" rx="3" fill="#DCE6F2" stroke="#0F2A4A" stroke-width="3"/></svg>';
    if (kind==="ask" || kind==="fromq") return '<svg width="56" height="56" viewBox="0 0 64 64"><circle cx="28" cy="32" r="18" fill="#DCE6F2" stroke="#0F2A4A" stroke-width="3"/><text x="46" y="22" font-size="18" font-weight="700" fill="#0F2A4A">?</text></svg>';
    if (kind==="meet") return '<svg width="56" height="56" viewBox="0 0 64 64"><circle cx="22" cy="20" r="8" fill="#0F2A4A"/><circle cx="42" cy="20" r="8" fill="#1F6F7D"/><path d="M8 50 Q10 32 22 32 Q34 32 36 50" fill="#0F2A4A"/><path d="M28 50 Q30 32 42 32 Q54 32 56 50" fill="#1F6F7D"/></svg>';
    return "";
  }

  function headerHtml(){
    var tools = '<div class="tools desk" data-ov="tools">'+
      '<button class="tb tog'+(state.settings.arabic?" on":"")+'" data-ov="ar-toggle" id="btn-ar" aria-pressed="'+state.settings.arabic+'"><span class="sw"></span><span lang="ar">عربي</span></button>'+
      '<div class="seg" data-ov="speed"><button data-speed="slow" class="'+(state.settings.slow?"on":"")+'">Slow</button><button data-speed="normal" class="'+(!state.settings.slow?"on":"")+'">Normal</button></div>'+
      '<button class="tb" data-ov="cc" id="btn-cc" aria-pressed="'+state.settings.cc+'">'+ICONS.cc+'CC</button>'+
      '<button class="tb" data-ov="phrasebook-btn" id="btn-pb">'+ICONS.book+'My Phrasebook <b>'+phraseCount()+'</b></button>'+
      '<button class="tb" data-ov="menu" id="btn-menu" aria-label="Menu">'+ICONS.menu+'</button></div>';
    var phoneTools = '<div class="tools phone" data-ov="tools-phone">'+
      '<button class="tb tog'+(state.settings.arabic?" on":"")+'" id="btn-ar-p"><span class="sw"></span><span lang="ar">عربي</span></button>'+
      '<div class="seg"><button data-speed="slow" class="'+(state.settings.slow?"on":"")+'">Slow</button><button data-speed="normal" class="'+(!state.settings.slow?"on":"")+'">Normal</button></div>'+
      '<button class="tb" id="btn-cc-p">CC</button>'+
      '<button class="tb" id="btn-pb-p" style="margin-left:auto">'+ICONS.book+'<b>'+phraseCount()+'</b></button></div>';
    var p = CONTENT.progress[state.pbOpen?12:state.screen];
    return '<div class="band"><header class="top"><div class="brand" data-ov="brand"><div class="mk">'+(CFG.logo?'<img src="'+CFG.logo+'" alt="">':CFG.initials)+'</div><div><div class="bn"><span data-course-name></span> · Beginner (A1)</div><div class="bs">Unit 1 · Lesson 1 · Hello! Nice to meet you</div></div></div>'+
      tools+'<button class="tb" id="btn-menu-p" data-ov="menu-phone" aria-label="Menu" style="display:none">'+ICONS.menu+'</button></header>'+
      phoneTools+
      '<div class="prog" data-ov="progress"><div class="bar"><i style="width:'+p.pct+'%"></i></div><span>'+p.label+'</span></div></div>';
  }

  function instrHtml(){
    var ins = currentInstr();
    return '<div class="instr'+(state.hint?" hint":"")+'" data-ov="instruction"><button class="ic" id="btn-ins" aria-label="Play instruction">'+ICONS.spk+'</button><div class="t">'+ins.en+'</div>'+
      (state.settings.arabic ? '<div class="ta" lang="ar" dir="rtl">'+ins.ar+'</div>' : '')+'</div>';
  }

  function capHtml(){
    var panel = state.pbOpen || state.menuOpen;
    var nextLabel = panel ? "Back to lesson" : (state.screen===15 ? (state.finished ? "Done" : "Finish") : "Next");
    var showNav = state.screen !== 1 || state.started;
    var locked = !state.nextReady;
    if (panel) locked = false;
    return '<div class="capbar"><button class="rp" data-ov="replay" id="btn-replay" aria-label="Replay">'+ICONS.replay+'</button>'+
      '<div class="cap" data-ov="caption"><b id="cap-speaker"></b><span id="cap-text"></span></div>'+
      (state.screen>1 && !panel ? '<button class="back" data-ov="back" id="btn-back">Back</button>' : '')+
      (showNav && state.screen!==1 ? '<button class="next '+(locked?"locked":"active")+'" data-ov="next" id="btn-next" '+(locked?"disabled":"")+'>'+(locked?ICONS.lock:"")+nextLabel+(locked?"":ICONS.next)+'</button>' : '')+
      '</div><footer class="ft" data-ov="footer">'+CFG.footer+'</footer>';
  }

  function screenHtml(){
    if (state.menuOpen) return menuPanelHtml();
    if (state.pbOpen) return phrasebookHtml();
    var s = state.screen;
    if (s===1) return screen01();
    if (s===2) return screen02();
    if (s===3) return screen03();
    if (s===4) return screen04();
    if (s===5) return screen05();
    if (s===6) return screen06();
    if (s===7) return screen07();
    if (s===8) return screen08();
    if (s===9) return screen09();
    if (s===10) return screen10();
    if (s===11) return screen11();
    if (s===13) return screen13();
    if (s===14) return screen14();
    if (s===15) return screen15();
    return "";
  }

  function screen01(){
    return '<div class="stage-inner"><div class="card hero grow" data-ov="hero"><div class="lbl">Unit 1 · Lesson 1</div><h1>Hello!<br>Nice to meet you</h1>'+
      '<div class="ar2" lang="ar" dir="rtl">مرحبًا! تشرّفتُ بمعرفتك</div>'+
      '<div class="chips"><span>CEFR Pre-A1 / A1</span><span>15–20 minutes</span><span>Audio on every word</span><span>Arabic help (optional)</span></div>'+
      '<p>Help Omar on his first day at a new office in Riyadh. Learn to say hello, say your name and say where you are from.</p>'+
      '<button class="btn gold start" data-ov="start" id="btn-start">'+ICONS.play+'Start</button></div>'+
      '<div class="card grow" data-ov="title-art" style="overflow:hidden;padding:0"><img src="media/images/omar_sarah_reception_v2.jpg" alt="Omar and Sarah at the front desk" style="width:100%;height:100%;object-fit:cover"></div></div>';
  }
  function screen02(){
    return '<div class="stage-inner"><div class="card grow" data-ov="scene" style="padding:0;overflow:hidden">'+videoBox("s1_welcome","Sarah · video")+'</div>'+
      '<div class="card" data-ov="story-card" style="width:min(418px,100%);padding:22px"><div class="lbl">Omar\'s first day</div><h2 style="margin:8px 0;color:var(--navy)">A new job in Riyadh</h2>'+
      '<p style="line-height:1.55;margin-bottom:14px">Omar is from Riyadh. Today he starts a new job at an international company. His colleagues come from many countries. Sarah works at the front desk.</p>'+
      '<div class="st"><div class="n">1</div>Say hello</div><div class="st"><div class="n">2</div>Say his name</div><div class="st"><div class="n">3</div>Say where he is from</div>'+
      (state.doneWatch?'<div style="color:var(--ok);font-weight:600;margin-top:10px">✓ You watched Sarah.</div>':'<button class="btn pri" id="btn-watch">'+ICONS.play+'Play Sarah</button>')+
      '</div></div>';
  }
  function screen03(){
    var rows = CONTENT.goals.map(function(g,i){
      return '<button class="row'+(state.heardGoals[g.id]?" ":"")+'" data-goal="'+g.id+'" data-ov="goal"><span class="spk">'+ICONS.spk+'</span><span class="tx">'+g.text+(state.settings.arabic?'<div class="gl" lang="ar" dir="rtl">'+g.ar+'</div>':'')+'</span><span class="sk">'+g.skill+'</span>'+(state.heardGoals[g.id]?'<span class="tick">'+ICONS.tick+'</span>':'')+'</button>';
    }).join("");
    return '<div class="stage-inner"><div class="card grow" data-ov="objectives" style="padding:20px"><div class="lbl">Today\'s goals · CEFR A1 can-do</div><h2 style="margin:8px 0 14px;color:var(--navy)">By the end, you can:</h2>'+rows+'</div>'+
      '<div class="card" data-ov="path" style="width:min(420px,100%);padding:20px"><div class="lbl">Omar\'s path today</div><h3 style="margin:8px 0 14px;color:var(--navy)">5 short steps · about 17 minutes</h3>'+
      '<div class="st"><div class="n">1</div><div><div>Learn the words</div><div style="font-size:13px;color:var(--muted)">Tap to hear 8 phrases</div></div></div><div class="st"><div class="n">2</div><div><div>Practise with Sarah</div><div style="font-size:13px;color:var(--muted)">Match, listen, build, reply</div></div></div><div class="st"><div class="n">3</div><div><div>Speak</div><div style="font-size:13px;color:var(--muted)">Record and compare (optional)</div></div></div><div class="st"><div class="n">4</div><div><div>Role-play check</div><div style="font-size:13px;color:var(--muted)">Pass with 4 of 5</div></div></div><div class="st"><div class="n">5</div><div><div>Can-do certificate</div><div style="font-size:13px;color:var(--muted)">Plus your phrasebook as a PDF</div></div></div></div></div>';
  }
  function screen04(){
    var n = Object.keys(state.heardCards).length;
    var cards = CONTENT.phrases.map(function(p,i){
      var heard = !!state.heardCards[p.id];
      return '<button class="vc'+(heard?"":"")+'" data-card="'+p.id+'" data-ov="card-'+i+'"><div class="pi">'+picSvg(["hello","morning","door","ask","name","fromq","from","meet"][i])+'</div><div class="ph">'+p.text+'</div>'+
        (state.settings.arabic?'<div class="gl" lang="ar" dir="rtl">'+p.ar+'</div>':'')+
        '<div class="bt"><span class="spk">'+ICONS.spk+'</span><span style="font-size:13px;font-weight:600;color:'+(heard?"var(--ok)":"var(--muted)")+'">'+(heard?"Heard":"Tap to hear")+'</span></div></button>';
    }).join("");
    return '<div class="col" style="height:100%"><div data-ov="vocab-head" style="display:flex;justify-content:space-between;margin-bottom:8px"><b style="color:var(--navy)">Omar\'s phrase cards</b><span>'+n+' of 8 heard · each card is saved to My Phrasebook</span></div><div class="grid4" style="flex:1">'+cards+'</div></div>';
  }
  function screen05(){
    var pics = CONTENT.match.map(function(m,i){
      var ok = state.matched[m.pic];
      return '<button class="pc'+(ok?" ok":"")+(state.matchSel===m.pic?" sel":"")+'" data-pic="'+m.pic+'" data-ov="pic-'+i+'"><span class="pi">'+picSvg(m.pic)+'</span><span>'+(ok?"Matched":"Picture "+(i+1))+'</span></button>';
    }).join("");
    var words = (state.wordOrder.length?state.wordOrder:[0,1,2,3]).map(function(wi,i){
      var m = CONTENT.match[wi];
      var ok = state.matched[m.pic];
      return '<div class="wd'+(ok?" ok":"")+(state.matchWord===m.pic?" sel":"")+'" data-ov="word-'+i+'"><button class="spk" data-hear="'+m.audio+'" aria-label="Hear '+m.word+'">'+ICONS.spk+'</button><button class="t" data-word="'+m.pic+'" style="flex:1;text-align:left;background:none">'+m.word+'</button>'+(ok?'<span class="tick">'+ICONS.tick+'</span>':'')+'</div>';
    }).join("");
    return '<div class="match" data-ov="match"><svg class="match-lines" id="match-lines" aria-hidden="true"></svg><div class="side">'+pics+'</div><div></div><div class="side">'+words+'</div></div>';
  }
  function screen06(){
    return '<div class="stage-inner"><div class="card" data-ov="listen-card" style="width:min(420px,100%);padding:20px;display:flex;flex-direction:column;align-items:center;text-align:center">'+
      '<img class="avi" src="media/images/sarah_hijab_closeup.jpg" width="96" height="96" alt="Sarah">'+
      '<p style="margin:10px 0;color:var(--muted)">It is 9 o\'clock in the morning. Sarah sees Omar.</p>'+
      '<button class="bigplay" data-ov="play-big" id="btn-listen" aria-label="Play Sarah">'+ICONS.play+'</button>'+
      '<div class="meta" style="margin-top:10px;color:var(--muted)">Played '+state.listenPlayed+' times · try Slow at the top</div></div>'+
      '<div class="grow col"><div class="opts"><button class="op'+(state.listenOk?" ok":"")+'" data-opt="morning" data-ov="opt-A"><div class="pi">'+picSvg("morning")+'</div><div>Sunrise</div></button>'+
      '<button class="op" data-opt="moon" data-ov="opt-B"><div class="pi">'+picSvg("moon")+'</div><div>Moon</div></button>'+
      '<button class="op" data-opt="door" data-ov="opt-C"><div class="pi">'+picSvg("door")+'</div><div>Door</div></button></div>'+
      (state.listenOk?'<div class="card" data-ov="feedback" style="margin-top:12px;padding:16px;background:var(--okbg)"><b>Right! Sarah says "Good morning!"</b><p>We say Good morning before 12 o\'clock. Later in the day, "Hello!" is always OK.</p></div>':'')+
      '</div></div>';
  }
  function dialogueShell(clip, sarahLine, gloss, replies, ready, choice, wrong, extraOmar){
    var opts = replies.map(function(r,i){
      var struck = wrong===r.text;
      return '<div class="r'+(struck?" x":"")+'" data-ov="reply-'+i+'"><button class="spk" data-hear="'+r.audio+'" aria-label="Hear reply">'+ICONS.spk+'</button><button data-reply="'+i+'" '+(ready && !choice?"":"disabled")+' style="flex:1;text-align:left;background:none;font:inherit;min-height:44px">'+r.text+'</button></div>';
    }).join("");
    return '<div class="stage-inner"><div class="card" data-ov="scene" style="width:min(380px,100%);padding:0;overflow:hidden;background:#0B1F38;display:flex;flex-direction:column">'+
      '<div style="height:46%">'+videoBox(clip,"Sarah · video")+'</div>'+
      '<div class="still" style="height:42%"><img src="media/images/omar_closeup.jpg" alt="Omar"><div class="vtag" style="background:rgba(255,255,255,.9);color:var(--navy)">Omar · still image + voice</div></div></div>'+
      '<div class="card grow" data-ov="chat" style="padding:16px;display:flex;flex-direction:column">'+
      '<div class="lbl">Conversation with Sarah</div>'+
      '<div class="msg" data-ov="msg"><img class="avi" src="media/images/sarah_hijab_closeup.jpg" width="40" height="40" alt="Sarah"><div class="bb cur"><span>'+sarahLine+(state.settings.arabic?'<span class="gl" lang="ar" dir="rtl">'+gloss+'</span>':'')+'</span></div></div>'+
      (extraOmar?'<div class="msg me"><img class="avi" src="media/images/omar_closeup.jpg" width="40" height="40" alt="Omar"><div class="bb">Hello, Sarah!</div></div>':'')+
      (wrong?'<div class="msg me"><div class="bb bad">'+wrong+'</div></div><div class="fbk" data-ov="feedback"><b>Not quite.</b> '+(state.screen===9?'Sarah asks where: a place. Omar said his name before. Now he says his city or country.':'Sarah asked his name.')+' <span>1 try left</span>'+(state.settings.arabic && state.screen===9?'<div class="gl" lang="ar" dir="rtl">كلمة <bdi dir="ltr">Where</bdi> تعني «أين»، أي سؤال عن المكان.</div>':'')+'</div>':'')+
      (choice?'<div class="msg me"><div class="bb">'+choice+'</div></div>':'')+
      '<div style="margin-top:auto"><div class="lbl">Omar\'s reply</div><div class="ro">'+opts+'</div></div></div></div>';
  }
  function screen07(){ return dialogueShell("s2_hello_name","Hello! I'm Sarah. What's your name?","مرحبًا! أنا سارة. ما اسمك؟", CONTENT.replies07, state.d07ready, state.d07choice, state.d07wrong, true); }
  function screen09(){ return dialogueShell("s3_where_from","Nice to meet you, Omar. Where are you from?","تشرّفتُ بمعرفتك يا عمر. من أين أنت؟", CONTENT.replies09, state.d09ready, state.d09choice, state.d09wrong, false); }
  function screen08(){
    var slots = state.slots.map(function(t,i){ return '<button class="sl'+(t?" f":"")+'" data-slot="'+i+'" data-ov="slot-'+(i+1)+'">'+(t||"")+'</button>'; }).join("");
    var tiles = state.tiles.map(function(t){
      var used = state.slots.indexOf(t.text)>=0;
      return used ? '<div class="tl ghost">'+t.text+'</div>' : '<button class="tl'+(state.tileSel===t.text?" sel":"")+'" data-tile="'+t.text+'" data-hear-tile="'+t.id+'" data-ov="tile-'+t.id+'">'+t.text+'</button>';
    }).join("");
    var pic = state.builtOk ? '<div style="width:120px;height:80px;flex:none;overflow:hidden;border-radius:14px">'+videoBox("o_my_name_is_omar_v2","Omar · video")+'</div>' : '<img class="avi" src="media/images/omar_closeup.jpg" width="72" height="72" alt="Omar">';
    return '<div class="col" style="height:100%;gap:16px"><div class="card" data-ov="sentence-card" style="padding:18px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'+pic+
      '<div class="grow"><div style="margin-bottom:12px"><span class="lbl">SARAH ASKED</span> "What\'s your name?" <button class="spk" id="btn-replay-sarah" style="display:inline-flex;vertical-align:middle">'+ICONS.spk+'</button></div><div class="slots">'+slots+'</div></div>'+
      '<button class="btn '+(state.builtOk?"pri":"dis")+'" id="btn-hear-built" '+(state.builtOk?"":"disabled")+'>Hear it</button></div>'+
      '<div class="card grow" data-ov="tray" style="padding:16px"><div class="lbl">Word tiles · tap a tile to hear it · tap a tile, then a slot</div><div class="tiles" style="margin-top:12px">'+tiles+'</div></div></div>';
  }
  function screen10(){
    return '<div class="stage-inner"><div class="card grow" data-ov="model-card" style="padding:20px"><div class="lbl">Say it like Omar</div><div style="font:600 32px Poppins;color:var(--navy);margin:8px 0">I am from <u style="text-decoration:none;border-bottom:4px solid var(--gold)">Riyadh</u>.</div>'+
      '<div style="color:var(--muted);margin-bottom:12px">Stress: I am from ri<b>YADH</b> · 4 words, 1 breath</div>'+
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="model-vid" style="width:200px;height:112px;flex:none;overflow:hidden">'+videoBox("o_i_am_from_riyadh_final","Omar · video")+'</div><button class="btn ghost" id="btn-watch-omar">Watch again</button></div>'+
      '<div data-ov="mic-row" style="margin-top:28px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="bigplay" id="btn-mic" style="width:74px;height:74px;background:var(--ok)">'+ICONS.mic+'</button>'+
      '<div><b>'+(state.recUrl?("Recorded · "+state.recSec.toFixed(1)+" seconds"):"Tap to record")+'</b><div style="color:var(--muted);font-size:13px">Up to 3 tries · your voice stays on this device</div></div>'+
      (state.recUrl?'<button class="btn ghost" id="btn-play-mine">Play mine</button>':'')+'</div></div>'+
      '<div class="card" data-ov="self-check" style="width:min(380px,100%);padding:20px;display:flex;flex-direction:column;gap:10px"><div class="lbl">Your check</div><h3>Does yours sound like Omar\'s?</h3>'+
      '<button class="btn gold" id="btn-yes" data-ov="yes"'+(state.recUrl?"":" disabled")+'>Yes, it\'s close</button>'+
      '<button class="btn ghost" id="btn-again">Try again</button>'+
      '<button class="btn ghost" id="btn-skip" data-ov="skip">No microphone? Skip speaking</button>'+
      '<p style="font-size:13px;color:var(--muted)">Tip: set the speed to Slow and watch Omar once more before you record.</p>'+
      '<p style="font-size:13px;color:var(--muted);margin-top:auto">The microphone is optional. Your voice stays on this device and is not marked.</p></div></div>';
  }
  function screen11(){
    var opts = CONTENT.countries.map(function(c){ return '<option value="'+c.id+'"'+(state.country===c.id?" selected":"")+'>'+c.name+'</option>'; }).join("");
    return '<div class="stage-inner"><div class="card" data-ov="sarah-card" style="width:min(420px,100%);padding:16px;display:flex;flex-direction:column;align-items:center">'+
      '<div style="width:100%;height:200px">'+videoBox("s4_and_you","Sarah · video")+'</div>'+
      '<div class="bb" style="margin-top:12px">And you? What\'s your name? Where are you from?</div>'+
      '<p style="margin-top:12px;color:var(--muted);text-align:center">Free practice: use your own name and country. There is no wrong answer here.</p></div>'+
      '<div class="card grow" data-ov="about-me" style="padding:20px"><div class="lbl">About me</div><h2 style="margin:8px 0 16px;color:var(--navy)">Tell Sarah about you</h2>'+
      '<div class="ln" data-ov="line-1">My name is <input id="inp-name" maxlength="30" value="'+state.name.replace(/"/g,"")+'" aria-label="Your name">.</div>'+
      '<div class="ln" data-ov="line-2">I am from <select id="sel-country" aria-label="Your country"><option value="">Choose</option>'+opts+'</select>.</div>'+
      (state.nameTip?'<p style="color:var(--warn);margin-bottom:10px">'+state.nameTip+'</p>':'')+
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" id="btn-hear-mine" data-ov="hear-mine">Hear my sentences</button><button class="btn gold" id="btn-save" data-ov="save">Save to My Phrasebook</button></div>'+
      '<p class="note" data-ov="note" style="margin-top:12px;color:var(--muted);font-size:13px">Capital letters and the full stop are checked gently; a missing one shows a tip, not a mistake.</p></div></div>';
  }
  function phrasebookHtml(){
    var rows = [];
    CONTENT.phrases.forEach(function(p){ if (state.heardCards[p.id]) rows.push(p); });
    if (state.speakDone && !state.skipped) rows.push(CONTENT.extraPhrases[0]);
    if (state.saved) {
      var c = CONTENT.countries.filter(function(x){return x.id===state.country;})[0];
      rows.push({ id:"p_my_name_is", text:"My name is "+state.name+".", ar:"اسمي "+state.name, tab:"mine", from:"Your turn" });
      rows.push({ id: state.country, text:"I am from "+(c?c.name:"")+".", ar:c?c.ar:"", tab:"mine", from:"Your turn" });
    }
    var tab = state.pbTab;
    var greetN = rows.filter(function(r){return r.tab==="greetings";}).length;
    var aboutN = rows.filter(function(r){return r.tab==="about";}).length;
    var mineN = rows.filter(function(r){return r.tab==="mine" || r.from==="Your turn";}).length;
    var shown = rows.filter(function(r){
      if (tab==="all") return true;
      if (tab==="greetings") return r.tab==="greetings";
      if (tab==="about") return r.tab==="about";
      if (tab==="mine") return r.tab==="mine" || r.from==="Your turn";
      return true;
    });
    var body = shown.map(function(r){
      return '<tr><td><button class="spk" data-hear="'+r.id+'">'+ICONS.spk+'</button> <button class="btn ghost" data-hear-slow="'+r.id+'" style="height:36px;min-height:36px">SLOW</button></td><td class="p">'+r.text+'</td>'+
        (state.settings.arabic?'<td class="a" lang="ar" dir="rtl">'+r.ar+'</td>':'<td></td>')+'<td>'+r.from+'</td></tr>';
    }).join("");
    return '<div class="panel" data-ov="phrasebook"><div class="card grow" style="padding:16px;overflow:auto"><div class="lbl">My Phrasebook · Unit 1 Lesson 1</div>'+
      '<div class="tabs"><button data-tab="all" class="'+(tab==="all"?"on":"")+'">All ('+rows.length+')</button><button data-tab="greetings" class="'+(tab==="greetings"?"on":"")+'">Greetings ('+greetN+')</button><button data-tab="about" class="'+(tab==="about"?"on":"")+'">About me ('+aboutN+')</button><button data-tab="mine" class="'+(tab==="mine"?"on":"")+'">My sentences ('+mineN+')</button></div>'+
      '<table class="pb"><tr><th>LISTEN</th><th>PHRASE</th><th>المعنى</th><th>SAVED FROM</th></tr>'+body+'</table></div>'+
      '<div class="card" data-ov="download" style="width:min(360px,100%);padding:16px"><div class="lbl">Take it with you</div><div class="pdfprev" data-ov="pdf-preview" aria-hidden="true"><div class="h"></div><div class="r"></div><div class="r"></div><div class="r"></div><div class="r"></div></div><p style="margin:12px 0;color:var(--muted)">A one-page PDF with every phrase, the Arabic meaning, and a QR code to hear each phrase on your phone.</p>'+
      '<button class="btn pri" id="btn-dl-pb" data-ov="dl-btn">Download My Phrasebook (PDF)</button></div></div>';
  }
  function currentCheck(){ return (state.checkSet==="A"?CONTENT.checkA:CONTENT.checkB)[state.checkIndex]; }
  function screen13(){
    var item = currentCheck();
    if (!item) return '<div class="card" style="padding:20px">Scoring…</div>';
    var left = item.clip ? '<div style="aspect-ratio:16/9;width:100%;border-radius:12px;overflow:hidden">'+videoBox(item.clip,"Sarah · video")+'</div>' : '<img class="avi" src="media/images/sarah_hijab_closeup.jpg" width="120" height="120" alt="Sarah" style="margin:12px auto">';
    var dots = [0,1,2,3,4].map(function(i){ return '<i class="'+(i<state.checkIndex?"d":i===state.checkIndex?"c":"")+'">'+(i+1)+'</i>'; }).join("");
    var body;
    if (item.type==="build") {
      var slots = state.slots.map(function(t,i){ return '<button class="sl'+(t?" f":"")+'" data-slot="'+i+'">'+(t||"")+'</button>'; }).join("");
      var tiles = state.tiles.map(function(t){
        var used = state.slots.indexOf(t.text)>=0;
        return used ? '<div class="tl ghost">'+t.text+'</div>' : '<button class="tl" data-tile="'+t.text+'">'+t.text+'</button>';
      }).join("");
      body = '<div class="slots">'+slots+'</div><div class="tiles" style="margin-top:12px">'+tiles+'</div>';
    } else {
      body = item.options.map(function(o,i){
        return '<div class="o'+(state.checkSel===i?" sel":"")+'" data-ov="opt-'+["A","B","C"][i]+'"><button data-check-opt="'+i+'" style="display:flex;align-items:center;gap:12px;flex:1;background:none;text-align:left;font:inherit;min-height:44px"><span class="k">'+["A","B","C"][i]+'</span>'+o.t+'</button><button class="spk" data-hear="'+o.a+'" aria-label="Hear option">'+ICONS.spk+'</button></div>';
      }).join("");
    }
    return '<div class="stage-inner"><div class="card" data-ov="roleplay" style="width:min(400px,100%);padding:16px;text-align:center">'+left+
      '<h3 style="margin-top:10px;color:var(--navy)">'+(item.context||"")+'</h3><div class="bb" style="margin-top:10px">'+item.line+'</div></div>'+
      '<div class="card grow" data-ov="question" style="padding:18px"><div style="display:flex;justify-content:space-between;align-items:center"><div class="dots">'+dots+'</div><div style="color:var(--teal);font-weight:700">Pass: 4 of 5 (80%)</div></div>'+
      '<h2 style="margin:12px 0;color:var(--navy)">What does Omar say?</h2>'+body+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><span style="color:var(--muted);font-size:13px">Answers are checked at the end of the role-play.</span><button class="btn pri" id="btn-confirm" data-ov="confirm">Confirm answer</button></div></div></div>';
  }
  function screen14(){
    var heardN = Object.keys(state.reviewHeard).length;
    var cards = state.missed.map(function(id,i){
      var info = CONTENT.reviewYou[id] || {};
      var heard = state.reviewHeard[id];
      return '<button class="card" data-review="'+id+'" data-ov="review-'+(i+1)+'" style="padding:16px;text-align:left"><div class="lbl">Review '+(i+1)+'</div>'+
        '<div style="color:var(--warn);margin:8px 0">You chose: "'+((state.checkAnswers.filter(function(a){return a.id===id;})[0]||{}).response||"")+'"</div>'+
        '<div class="pr"><span class="w">SARAH</span><span class="spk">'+ICONS.spk+'</span><span>'+(info.sarah||"")+'</span></div>'+
        '<div class="pr"><span class="w">YOU</span><span class="spk">'+ICONS.spk+'</span><span>'+(info.you||"")+'</span></div>'+
        '<div style="margin-top:8px;font-weight:600;color:'+(heard?"var(--ok)":"var(--gold2)")+'">'+(heard?"Heard":"Tap to hear")+'</div></button>';
    }).join("");
    var allHeard = heardN>=state.missed.length && state.missed.length;
    return '<div class="col" style="height:100%;gap:12px"><div class="card" data-ov="result" style="padding:16px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'+
      '<div class="ring" style="background:conic-gradient(var(--gold) 0 '+(state.checkScore*20)+'%,#EEE9E0 0)"><div>'+state.checkScore+'/5<small style="font-size:12px;color:var(--muted)">'+(state.checkScore*20)+'%</small></div></div>'+
      '<div><h2 style="color:var(--navy)">Almost there!</h2><p>You need 4 of 5 to get your certificate. Let\'s review, then try again.</p></div>'+
      '<div class="path" style="display:flex;gap:8px;margin-left:auto;flex-wrap:wrap"><div class="ps on" data-ov="path-1"><b>1 · Review</b><div>'+state.missed.length+' phrases</div></div><div class="ps'+(allHeard?"":" lk")+'" data-ov="path-2"><b>2 · Practise</b><div>2 quick items</div></div><div class="ps lk" data-ov="path-3"><b>3 · Check again</b><div>new questions</div></div></div></div>'+
      '<div class="stage-inner" style="flex:1">'+cards+'</div>'+
      (allHeard ? '<button class="btn gold" id="btn-retry-check">Try the check again</button>' : '')+'</div>';
  }
  function screen15(){
    var learner = state.name || Scorm.learnerName() || "Learner";
    var score = state.bestScore;
    return '<div class="stage-inner"><div class="card grow" data-ov="certificate" style="padding:10px"><div class="certbox"><div class="seal"><span>CEFR</span><span class="s2">A1</span><span>Can-do</span></div>'+
      '<div class="lbl" style="margin-top:12px"><span data-course-name></span> · Beginner English</div><h2 style="color:var(--navy)">Can-do Certificate</h2>'+
      '<div style="color:var(--muted)">This certifies that</div><h2>'+learner+'</h2>'+
      '<p>can greet people, say their name and say where they are from in English, and ask others the same questions.</p>'+
      (state.pendingCert?'<p style="color:var(--warn);font-weight:700">Certificate pending</p>':'')+
      '<div style="display:flex;gap:24px;margin-top:12px;color:var(--muted);font-size:13px"><div style="border-top:1px solid #B9C3CF;padding-top:6px;min-width:120px">Trainer signature</div><div style="border-top:1px solid #B9C3CF;padding-top:6px">Verification ID · '+(state.verifyId||"EA1")+'</div></div>'+
      '<div style="display:flex;gap:16px;margin-top:auto;flex-wrap:wrap;font-size:13px;color:var(--muted)"><div>Lesson<b style="display:block;color:var(--navy)">Unit 1 · Lesson 1</b></div><div>Level<b style="display:block;color:var(--navy)">CEFR A1</b></div><div>Date<b style="display:block;color:var(--navy)">'+today()+'</b></div><div>Check score<b style="display:block;color:var(--navy)">'+score+' / 5 ('+(score*20)+'%)</b></div></div></div></div>'+
      '<div class="card" data-ov="summary" style="width:min(480px,100%);padding:18px"><div class="lbl">Your progress</div><h3 style="margin:8px 0;color:var(--navy)">4 of 4 can-do goals</h3>'+
      CONTENT.goals.map(function(g){ return '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #EFEBE3"><span class="tick">'+ICONS.tick+'</span>'+g.text+'</div>'; }).join("")+
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0"><div style="background:#F6F4EF;border-radius:12px;padding:8px"><b>'+Math.max(1, Math.round((Date.now()-state.startedAt)/60000))+' min</b><div style="font-size:12px;color:var(--muted)">time</div></div><div style="background:#F6F4EF;border-radius:12px;padding:8px"><b>'+phraseCount()+'</b><div style="font-size:12px;color:var(--muted)">phrases saved</div></div><div style="background:#F6F4EF;border-radius:12px;padding:8px"><b>'+state.recordings+'</b><div style="font-size:12px;color:var(--muted)">recordings</div></div><div style="background:#F6F4EF;border-radius:12px;padding:8px"><b>'+(state.attempts>1?"2nd try":"1st try")+'</b><div style="font-size:12px;color:var(--muted)">check passed</div></div></div>'+
      (state.finished?'<p data-ov="finish-msg" style="margin:8px 0;color:var(--ok);font-weight:700">Lesson complete. You can close this window.</p>':'')+
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn gold" id="btn-dl-cert" data-ov="dl-cert">Certificate (PDF)</button><button class="btn pri" id="btn-dl-pb2" data-ov="dl-pb">My Phrasebook (PDF)</button></div>'+
      '<p style="margin-top:12px;color:var(--muted)">Next lesson: <b>Numbers 1 to 10 and phone numbers</b></p></div></div>';
  }

  function renderChrome(){
    var next = $("#btn-next");
    if (!next) return;
    var panel = state.pbOpen || state.menuOpen;
    var locked = panel ? false : !state.nextReady;
    next.className = "next " + (locked ? "locked" : "active");
    next.disabled = locked;
    var nextLabel = panel ? "Back to lesson" : (state.screen===15 ? (state.finished ? "Done" : "Finish") : "Next");
    next.innerHTML = (locked?ICONS.lock:"") + nextLabel + (locked?"":ICONS.next);
  }
  function fillNames(){
    document.querySelectorAll("[data-course-name]").forEach(function(e){ e.textContent = CFG.courseName; });
    document.title = CFG.courseName + " · Hello! Nice to meet you";
    if (window.innerWidth < 600) {
      var mp = $("#btn-menu-p"); if (mp) mp.style.display = "flex";
    }
  }
  function render(){
    var app = $("#app");
    var liveVid = document.querySelector("[data-clip] video");
    var liveId = (liveVid && !liveVid.paused && !liveVid.ended) ? liveVid.closest("[data-clip]").getAttribute("data-clip") : null;
    app.innerHTML = headerHtml() + instrHtml() + '<div class="stage" data-ov="stage">'+screenHtml()+'</div>' + capHtml() +
      "";
    fillNames();
    bind();
    if (liveId) {
      var nb = document.querySelector('[data-clip="'+liveId+'"]');
      var nv = nb && nb.querySelector("video");
      if (nv) {
        nv.replaceWith(liveVid);
        liveVid.style.display = "block";
        var ne = nb.querySelector("img.end"); if (ne) ne.style.display = "none";
        if (liveVid.paused && !liveVid.ended) liveVid.play().catch(function(){});
      }
    }
    caption(lastCap.speaker, lastCap.text);
    drawMatchLines();
  }
  function drawMatchLines(){
    var svg = document.getElementById("match-lines");
    if (!svg) return;
    var stage = svg.parentElement.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 "+stage.width+" "+stage.height);
    svg.innerHTML = "";
    Object.keys(state.matched).forEach(function(pic){
      var a = document.querySelector('[data-pic="'+pic+'"]');
      var b = document.querySelector('[data-word="'+pic+'"]');
      if (!a || !b) return;
      var ra=a.getBoundingClientRect(), rb=b.getBoundingClientRect();
      var line=document.createElementNS("http://www.w3.org/2000/svg","path");
      var x1=ra.right-stage.left, y1=ra.top+ra.height/2-stage.top, x2=rb.left-stage.left, y2=rb.top+rb.height/2-stage.top;
      line.setAttribute("d","M"+x1+" "+y1+" C "+(x1+40)+" "+y1+", "+(x2-40)+" "+y2+", "+x2+" "+y2);
      line.setAttribute("stroke","#1E7F52"); line.setAttribute("stroke-width","4"); line.setAttribute("fill","none");
      svg.appendChild(line);
    });
  }
  function menuPanelHtml(){
    var trainer = Scorm.active() ? "" : '<a class="btn ghost" href="trainer/index.html">Trainer pages</a>';
    return '<div class="panel" data-ov="menu-panel"><div class="card grow" style="padding:20px"><div class="lbl">Menu</div>'+
      '<div style="display:flex;flex-direction:column;gap:10px;margin-top:12px;max-width:360px">'+
      '<button class="btn ghost" id="m-large">Larger text</button>'+
      '<button class="btn ghost" id="m-contrast">High contrast</button>'+
      '<button class="btn ghost" id="m-restart">Restart lesson</button>'+trainer+
      '<p style="font-size:13px;color:var(--muted)">Keyboard: Tab to move, Enter or Space to activate.</p>'+
      '<button class="btn pri" id="m-back">Back to lesson</button></div></div></div>';
  }

  function bind(){
    var start = $("#btn-start");
    if (start) start.onclick = function(){ AudioController.unlock(); state.started = true; go(2); };
    ["btn-ar","btn-ar-p"].forEach(function(id){ var b=$("#"+id); if(b) b.onclick=function(){ state.settings.arabic=!state.settings.arabic; applySettings(); persist(); render(); }; });
    document.querySelectorAll("[data-speed]").forEach(function(b){ b.onclick=function(){ state.settings.slow = b.getAttribute("data-speed")==="slow"; applySettings(); persist(); render(); }; });
    ["btn-cc","btn-cc-p"].forEach(function(id){ var b=$("#"+id); if(b) b.onclick=function(){ state.settings.cc=!state.settings.cc; applySettings(); persist(); render(); }; });
    ["btn-pb","btn-pb-p"].forEach(function(id){ var b=$("#"+id); if(b) b.onclick=openPhrasebook; });
    ["btn-menu","btn-menu-p"].forEach(function(id){ var b=$("#"+id); if(b) b.onclick=function(){ AudioController.stop(); state.menuOpen=!state.menuOpen; render(); }; });
    var ins = $("#btn-ins"); if (ins) ins.onclick = function(){ var k=currentInstr(); playId(k.file || CONTENT.instructions[instrKey()].file); };
    var rp = $("#btn-replay"); if (rp) rp.onclick = function(){ /* last line stays in caption; replay instruction audio as fallback */ if (AudioController.lastItem()) AudioController.replayLast(); else { var k=currentInstr(); playId(k.file || "i01"); } };
    var back = $("#btn-back"); if (back) back.onclick = function(){ if (state.screen>1) go(state.screen===14?13:state.screen-1); };
    var next = $("#btn-next"); if (next) next.onclick = onNext;
    var watch = $("#btn-watch"); if (watch) watch.onclick = function(){ playClip("s1_welcome"); };
    var v1 = document.querySelector('[data-clip="s1_welcome"]'); if (v1) v1.onclick = function(){ if (!state.doneWatch) playClip("s1_welcome"); };
    document.querySelectorAll("[data-replay-clip]").forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); playClip(b.getAttribute("data-replay-clip")); }; });
    document.querySelectorAll("[data-goal]").forEach(function(b){ b.onclick=function(){
      var id=b.getAttribute("data-goal"); playId(id); state.heardGoals[id]=true;
      if (Object.keys(state.heardGoals).length===4) { render(); unlockNext(); }
      else render();
    }; });
    document.querySelectorAll("[data-card]").forEach(function(b){ b.onclick=function(){
      var id=b.getAttribute("data-card");
      AudioController.play(phraseFile(id), { text:textOf(phraseFile(id)), speaker:"SARAH" });
      state.heardCards[id]=true;
      if (Object.keys(state.heardCards).length===8 && !state.done) { render(); playId("n04_done").then(function(){ unlockNext(); }); }
      else render();
    }; });
    document.querySelectorAll("[data-pic]").forEach(function(b){
      b.onclick=function(){
        var pic=b.getAttribute("data-pic");
        if (state.matchWord) { state.matchSel=pic; tryMatch(state.matchWord); state.matchWord=null; }
        else { state.matchSel=pic; render(); }
      };
      b.addEventListener("pointerdown", function(e){ state.matchDrag=b.getAttribute("data-pic"); });
    });
    document.querySelectorAll("[data-word]").forEach(function(b){ b.onclick=function(){
      var word=b.getAttribute("data-word");
      if (state.matchSel) tryMatch(word);
      else { state.matchWord=word; render(); }
    }; });
    document.querySelectorAll("[data-hear]").forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); var id=b.getAttribute("data-hear");
      if (id.indexOf("s_")==0 || id.indexOf("o_")==0 || id.indexOf("p_")==0 || id.indexOf("c_")==0 || id.indexOf("w_")==0) {
        if (id.indexOf("s_")==0) playId(id); else if (id.indexOf("o_")==0) playId(id); else AudioController.play(phraseFile(id), {text:textOf(phraseFile(id)), speaker:"SARAH"});
      }
    }; });
    document.querySelectorAll("[data-hear-slow]").forEach(function(b){ b.onclick=function(){ var id=b.getAttribute("data-hear-slow"); AudioController.play("audio/phrases/slow/"+id+".mp3", {text:textOf("audio/phrases/slow/"+id+".mp3"), speaker:"SARAH"}); }; });
    var listen = $("#btn-listen"); if (listen) listen.onclick=function(){ state.listenPlayed++; playId("s_good_morning"); render(); };
    document.querySelectorAll("[data-opt]").forEach(function(b){ b.onclick=function(){ chooseListen(b.getAttribute("data-opt")); }; });
    document.querySelectorAll("[data-reply]").forEach(function(b){ b.onclick=function(){ chooseReply(+b.getAttribute("data-reply")); }; });
    document.querySelectorAll("[data-tile]").forEach(function(b){
      b.addEventListener("pointerdown", dragStart);
    });
    document.querySelectorAll("[data-slot]").forEach(function(b){ b.onclick=function(){ placeTile(+b.getAttribute("data-slot")); }; });
    var hearB = $("#btn-hear-built"); if (hearB) hearB.onclick=function(){ playClip(state.screen===8?"o_my_name_is_omar_v2":""); };
    var rs = $("#btn-replay-sarah"); if (rs) rs.onclick=function(){ playId("s_whats_your_name"); };
    var wo = $("#btn-watch-omar"); if (wo) wo.onclick=function(){ playClip("o_i_am_from_riyadh_final"); };
    var mic = $("#btn-mic"); if (mic) mic.onclick=startRec;
    var pm = $("#btn-play-mine"); if (pm) pm.onclick=function(){ if(state.recUrl) AudioController.playUrl(state.recUrl, "Your recording"); };
    var mb = $("#m-back"); if (mb) mb.onclick=function(){ state.menuOpen=false; render(); };
    var yes = $("#btn-yes"); if (yes) yes.onclick=function(){ state.speakDone=true; unlockNext(); };
    var ag = $("#btn-again"); if (ag) ag.onclick=function(){ state.speakStep="b"; render(); };
    var sk = $("#btn-skip"); if (sk) sk.onclick=skipSpeak;
    var nm = $("#inp-name"); if (nm) nm.oninput=function(){ state.name=nm.value; };
    var sc = $("#sel-country"); if (sc) sc.onchange=function(){ state.country=sc.value; render(); };
    var hm = $("#btn-hear-mine"); if (hm) hm.onclick=hearMine;
    var sv = $("#btn-save"); if (sv) sv.onclick=saveMine;
    document.querySelectorAll("[data-tab]").forEach(function(b){ b.onclick=function(){ state.pbTab=b.getAttribute("data-tab"); render(); }; });
    var dlp = $("#btn-dl-pb") || $("#btn-dl-pb2"); if ($("#btn-dl-pb")) $("#btn-dl-pb").onclick=downloadPb; if ($("#btn-dl-pb2")) $("#btn-dl-pb2").onclick=downloadPb;
    var dlc = $("#btn-dl-cert"); if (dlc) dlc.onclick=downloadCert;
    document.querySelectorAll("[data-check-opt]").forEach(function(b){ b.onclick=function(){ state.checkSel=+b.getAttribute("data-check-opt"); render(); }; });
    var cf = $("#btn-confirm"); if (cf) cf.onclick=confirmCheck;
    document.querySelectorAll("[data-review]").forEach(function(b){ b.onclick=function(){ hearReview(b.getAttribute("data-review")); }; });
    var rc = $("#btn-retry-check"); if (rc) rc.onclick=function(){ playId("n14_retry").then(function(){ state.checkSet="B"; go(13); }); };
    var ml=$("#m-large"); if(ml) ml.onclick=function(){ state.settings.large=!state.settings.large; applySettings(); persist(); render(); };
    var mc=$("#m-contrast"); if(mc) mc.onclick=function(){ state.settings.contrast=!state.settings.contrast; applySettings(); persist(); render(); };
    var mr=$("#m-restart"); if(mr) mr.onclick=function(){ localStorage.removeItem("english-a1-suspend"); location.reload(); };
  }

  function onNext(){
    if (state.menuOpen) { state.menuOpen=false; render(); return; }
    if (state.pbOpen) { state.pbOpen=false; AudioController.stop(); render(); return; }
    if (!state.nextReady) return;
    AudioController.stop();
    if (state.screen===13) {
      if (state.checkScore>=4 || state.pendingCert) go(15); else go(14);
      return;
    }
    if (state.screen===14) {
      playId("n14_retry").then(function(){ state.checkSet="B"; go(13); });
      return;
    }
    if (state.screen===15) {
      if (!state.finished) {
        state.finished = true;
        Scorm.finish(state.bestScore, state.passed, state.pendingCert);
        Scorm.track("completed","lesson");
        render();
      }
      return;
    }
    if (state.screen===11) go(13);
    else go(state.screen+1);
  }
  function openPhrasebook(){
    AudioController.stop();
    state.pbOpen = true; state.menuOpen=false;
    render();
    if (!state.pbHeardOnce) { state.pbHeardOnce=true; playId("n12_open"); }
  }
  function tryMatch(pic){
    if (!state.matchSel) return;
    if (state.matched[state.matchSel]) return;
    if (state.matchSel===pic) {
      state.matched[pic]=true; state.matchSel=null;
      var m = CONTENT.match.filter(function(x){return x.pic===pic;})[0];
      playId(m.ok);
      if (Object.keys(state.matched).length===4) unlockNext();
      render();
    } else {
      state.tries++;
      state.hint=true; state.matchSel=null;
      playId("n05_try");
      if (state.tries>=2) {
        CONTENT.match.forEach(function(m){ state.matched[m.pic]=true; });
        playId("n00_show_answer").then(function(){ unlockNext(); });
      }
      render();
    }
  }
  function chooseListen(opt){
    if (state.listenOk) return;
    if (opt==="morning") { state.listenOk=true; playId("n06_ok").then(function(){ unlockNext(); }); render(); }
    else {
      state.tries++;
      if (state.tries>=2) { state.listenOk=true; playId("n00_show_answer").then(function(){ unlockNext(); }); }
      else { state.hint=true; playId("n06_try"); }
      render();
    }
  }
  function chooseReply(i){
    var list = state.screen===7 ? CONTENT.replies07 : CONTENT.replies09;
    var r = list[i];
    if (r.ok) {
      if (state.screen===7) state.d07choice=r.text; else state.d09choice=r.text;
      playId(state.screen===7?"n07_ok":"n09_ok").then(function(){ unlockNext(); });
    } else {
      state.tries++;
      if (state.screen===7) state.d07wrong=r.text; else state.d09wrong=r.text;
      state.hint=true;
      if (state.tries>=2) {
        if (state.screen===7) state.d07choice=list[0].text; else state.d09choice=list[0].text;
        playId("n00_show_answer").then(function(){ unlockNext(); });
      } else playId(state.screen===7?"n07_try":"n09_try");
    }
    render();
  }
  function placeTile(i){
    if (!state.tileSel) return;
    state.slots[i]=state.tileSel; state.tileSel=null;
    checkBuild();
    render();
  }
  function checkBuild(){
    if (state.slots.some(function(x){return !x;})) return;
    var ans = (state.screen===13 ? currentCheck().answer : CONTENT.answer08);
    var ok = state.slots.every(function(t,i){ return t===ans[i]; });
    if (ok) {
      state.builtOk=true;
      if (state.screen===8) {
        playId("n08_ok").then(function(){ playClip("o_my_name_is_omar_v2").then(function(){ unlockNext(); }); });
      }
    } else if (state.screen===8) {
      state.tries++; state.hint=true;
      state.slots=[null,null,null,null];
      playId("n08_try");
      if (state.tries>=2) { state.slots=CONTENT.answer08.slice(); state.builtOk=true; playId("n00_show_answer").then(function(){ playClip("o_my_name_is_omar_v2").then(function(){ unlockNext(); }); }); }
    }
  }
  var dragTile=null, dragX=0, dragY=0, dragMoved=false, dragEl=null;
  function dragEnd(){ if (dragEl) { dragEl.style.transform=""; dragEl.style.pointerEvents=""; dragEl.style.zIndex=""; } dragEl=null; dragTile=null; }
  document.addEventListener("pointercancel", dragEnd);
  function dragStart(e){
    e.preventDefault();
    dragEl = e.currentTarget;
    dragTile = e.currentTarget.getAttribute("data-tile");
    dragX = e.clientX; dragY = e.clientY; dragMoved=false;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  document.addEventListener("pointerup", function(e){
    if (!dragTile) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var slot = el && el.closest("[data-slot]");
    if (slot && dragMoved) { state.tileSel=dragTile; placeTile(+slot.getAttribute("data-slot")); }
    else if (!dragMoved && dragTile) { playId(tileId(dragTile)); state.tileSel=dragTile; render(); }
    else if (dragEl) { dragEl.style.transform=""; }
    dragEnd();
    if (state.matchDrag) {
      var word = el && el.closest("[data-word]");
      if (word) { state.matchSel = state.matchDrag; tryMatch(word.getAttribute("data-word")); }
      state.matchDrag = null;
    }
  });
  document.addEventListener("pointermove", function(e){
    if (!dragTile) return;
    if (Math.abs(e.clientX-dragX)>4 || Math.abs(e.clientY-dragY)>4) dragMoved=true;
    if (dragMoved && dragEl) { dragEl.style.transform="translate("+(e.clientX-dragX)+"px,"+(e.clientY-dragY)+"px)"; dragEl.style.pointerEvents="none"; dragEl.style.zIndex="20"; dragEl.style.position="relative"; }
  });

  var mediaRec=null, chunks=[], recTimer=null, recStart=0;
  function startRec(){
    AudioController.stop();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { skipSpeak(); return; }
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
      chunks=[];
      mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable=function(ev){ if(ev.data.size) chunks.push(ev.data); };
      mediaRec.onstop=function(){
        stream.getTracks().forEach(function(t){ t.stop(); });
        state.recBlob = new Blob(chunks, {type: mediaRec.mimeType || "audio/webm"});
        if (state.recUrl) URL.revokeObjectURL(state.recUrl);
        state.recUrl = URL.createObjectURL(state.recBlob);
        state.recSec = (Date.now()-recStart)/1000;
        state.recCount++; state.recordings++;
        state.speakStep="c";
        playId("n10_tip");
        render();
      };
      recStart=Date.now();
      mediaRec.start();
      recTimer=setTimeout(function(){ if(mediaRec && mediaRec.state==="recording") mediaRec.stop(); }, 6000);
    }).catch(function(){ skipSpeak(); });
  }
  function skipSpeak(){
    state.skipped=true; state.speakDone=true;
    playId("n10_skip").then(function(){ unlockNext(); });
    render();
  }
  var hearTok = 0;
  function hearMine(){
    var c = state.country, tok = ++hearTok;
    var alive = function(){ return tok===hearTok && state.screen===11 && !state.pbOpen; };
    AudioController.play(phraseFile("p_my_name_is"), { text:"My name is "+(state.name||"…")+".", speaker:"SARAH" }).then(function(){
      return new Promise(function(res){
        if (!alive() || !window.speechSynthesis || !state.name) return res();
        var u = new SpeechSynthesisUtterance(state.name); u.lang = "en-US";
        u.rate = state.settings.slow ? 0.8 : 1;
        var t = setTimeout(res, 4000); u.onend = u.onerror = function(){ clearTimeout(t); res(); };
        speechSynthesis.speak(u);
      });
    }).then(function(){
      if (!alive() || !c) return;
      return AudioController.play(phraseFile(c), { text:textOf(phraseFile(c)), speaker:"SARAH" });
    }).then(function(){
      if (!alive()) return;
      state.heardMine = true; playId("n11_ok");
    });
  }
  function saveMine(){
    var n = (state.name||"").trim();
    if (n.length<2) { state.nameTip="Please write your name."; render(); return; }
    if (n[0] !== n[0].toUpperCase()) state.nameTip="Tip: start your name with a capital letter.";
    else state.nameTip="";
    if (!state.country) { state.nameTip="Please choose your country."; render(); return; }
    state.name=n; state.saved=true;
    playId("n11_saved").then(function(){ unlockNext(); });
    persist(); render();
  }
  function startCheckItem(){
    var item = currentCheck();
    state.checkSel=null;
    if (!item) return finishCheck();
    if (item.type==="build") resetBuild(item.tiles.map(function(t){return {id:tileId(t),text:t};}), item.answer);
    render();
    if (item.clip) playClip(item.clip);
    else if (item.sarah) playId(item.sarah);
  }
  function confirmCheck(){
    var item = currentCheck();
    var response="", ok=false;
    if (item.type==="build") {
      response = state.slots.join(" ");
      ok = item.answer.every(function(t,i){ return state.slots[i]===t; });
    } else {
      if (state.checkSel==null) return;
      response = item.options[state.checkSel].t;
      ok = !!item.options[state.checkSel].ok;
    }
    state.checkAnswers.push({ id:item.id, response:response, ok:ok });
    Scorm.interaction(state.checkIndex, item.id, response, ok?"correct":"wrong");
    state.checkIndex++;
    if (state.checkIndex>=5) finishCheck();
    else startCheckItem();
  }
  function finishCheck(){
    var score = state.checkAnswers.filter(function(a){return a.ok;}).length;
    state.checkScore=score;
    state.attempts++;
    if (score>state.bestScore) state.bestScore=score;
    state.missed = state.checkAnswers.filter(function(a){return !a.ok;}).map(function(a){return a.id;});
    Scorm.reportScore(state.bestScore, state.bestScore>=4, false);
    if (score>=4) {
      state.passed=true;
      playId("n13_pass").then(function(){ unlockNext("result"); });
    } else if (state.attempts>=2) {
      state.pendingCert=true;
      unlockNext("result");
    } else {
      unlockNext("result");
    }
    persist(); render();
  }
  function hearReview(id){
    var info = CONTENT.reviewYou[id];
    state.reviewHeard[id]=true;
    if (!info) { render(); return; }
    var seq=[];
    if (info.sarahAudio) seq.push({ file: info.sarahPhrase ? phraseFile(info.sarahAudio) : ("audio/sarah/"+info.sarahAudio+".mp3"), text:info.sarah, speaker:"SARAH" });
    if (info.omar) seq.push({ file:"audio/omar/"+info.youAudio+".mp3", text:info.you, speaker:"OMAR" });
    else seq.push({ file: phraseFile(info.youAudio), text:info.you, speaker:"SARAH" });
    AudioController.enqueue(seq);
    if (Object.keys(state.reviewHeard).length>=state.missed.length) unlockNext();
    render();
  }
  function pbRows(){
    var rows=[];
    CONTENT.phrases.forEach(function(p){ if(state.heardCards[p.id]) rows.push(p); });
    if (state.saved) {
      var c = CONTENT.countries.filter(function(x){return x.id===state.country;})[0];
      rows.push({id:"p_my_name_is", text:"My name is "+state.name+".", ar:"اسمي "+state.name});
      rows.push({id:state.country, text:"I am from "+(c?c.name:"")+".", ar:c?c.ar:""});
    }
    return rows;
  }
  function downloadPb(){
    PdfKit.phrasebook({ courseName:CFG.courseName, learner: state.name || Scorm.learnerName() || "Learner", date:today(), rows:pbRows(), footer:CFG.footer });
  }
  function downloadCert(){
    PdfKit.certificate({ courseName:CFG.courseName, learner: state.name || Scorm.learnerName() || "Learner", date:today(), score: state.bestScore+" / 5 ("+(state.bestScore*20)+"%)", verify:"EA1-"+Date.now().toString().slice(-6), footer:CFG.footer, pronoun:"their" });
  }

  AudioController.setCaptionHandler(caption);
  AudioController.setIdleHandler(function(){});

  Promise.all([
    fetch("config.json").then(function(r){return r.json();}),
    fetch("media/audio/audio_manifest.json").then(function(r){return r.json();}),
    fetch("media/video/clips_manifest.json").then(function(r){return r.json();})
  ]).then(function(arr){
    CFG = Object.assign(CFG, arr[0]);
    (arr[1].items||[]).forEach(function(it){ MANIFEST[it.file]=it; });
    (arr[2]||[]).forEach(function(c){ CLIPS[c.id]=c; });
    Scorm.init();
    var saved = Scorm.restore();
    if (saved && saved.settings) state.settings = Object.assign(state.settings, saved.settings);
    try {
      var st = JSON.parse(localStorage.getItem("english-a1-settings")||"null");
      if (st) state.settings = Object.assign(state.settings, st);
    } catch(e){}
    if (saved && saved.started && !qa) {
      state.heardCards = saved.heardCards||{};
      state.name = saved.name||"";
      state.country = saved.country||"";
      state.saved = !!saved.saved;
    }
    applySettings();
    render();
    Scorm.track("experienced","lesson");
  }).catch(function(err){
    document.body.innerHTML = "<p>The lesson could not load. "+err+"</p>";
  });

  window.LessonQA = {
    state: state,
    go: go,
    stats: function(){ return AudioController.stats(); },
    skipSpeak: skipSpeak,
    completeQuick: function(){}
  };
})();
