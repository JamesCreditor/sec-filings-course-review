(function (global) {
  var DEFS = '<defs>' +
    '<linearGradient id="cellB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".45" stop-color="#6b6b6b"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient>' +
    '<linearGradient id="cellC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8792f"/><stop offset=".45" stop-color="#f3c47c"/><stop offset="1" stop-color="#7a4b16"/></linearGradient>' +
    '<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset=".5" stop-color="#a9a9a9"/><stop offset="1" stop-color="#6d6d6d"/></linearGradient>' +
    '<linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4441"/><stop offset="1" stop-color="#1b201f"/></linearGradient>' +
    '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a86c"/><stop offset="1" stop-color="#a8733c"/></linearGradient>' +
    '<radialGradient id="glassOn" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fffdf0"/><stop offset=".55" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffbe3d"/></radialGradient>' +
    '<radialGradient id="glassDim" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff2c4"/><stop offset=".6" stop-color="#e9c46a"/><stop offset="1" stop-color="#b98a2e"/></radialGradient>' +
    '<radialGradient id="glassOff" cx=".4" cy=".35" r=".65"><stop offset="0" stop-color="rgba(255,255,255,.55)"/><stop offset="1" stop-color="rgba(200,215,210,.18)"/></radialGradient>' +
    '<radialGradient id="halo"><stop offset="0" stop-color="rgba(255,222,120,.7)"/><stop offset=".4" stop-color="rgba(255,200,80,.25)"/><stop offset="1" stop-color="rgba(255,190,60,0)"/></radialGradient>' +
    '<radialGradient id="knob" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#5a6562"/><stop offset="1" stop-color="#151a19"/></radialGradient>' +
    '<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".45"/></filter>' +
    '</defs>';

  function ticks(kind) {
    var labels = kind === "A" ? ["0", "0.5", "1", "1.5"] : ["0", "2", "4", "6"];
    var s = "";
    for (var i = 0; i <= 12; i++) {
      var a = (-60 + i * 10) * Math.PI / 180;
      var r1 = i % 3 === 0 ? 42 : 38;
      s += '<line x1="' + (Math.sin(a) * r1) + '" y1="' + (-8 - Math.cos(a) * r1) + '" x2="' + (Math.sin(a) * 48) + '" y2="' + (-8 - Math.cos(a) * 48) + '" stroke="#222" stroke-width="' + (i % 3 === 0 ? 1.6 : 0.9) + '"/>';
    }
    s += '<text x="-34" y="1" text-anchor="middle" font-size="10" font-weight="600" fill="#333">' + labels[0] + '</text>';
    s += '<text x="-13" y="-17" text-anchor="middle" font-size="10" font-weight="600" fill="#333">' + labels[1] + '</text>';
    s += '<text x="13" y="-17" text-anchor="middle" font-size="10" font-weight="600" fill="#333">' + labels[2] + '</text>';
    s += '<text x="34" y="1" text-anchor="middle" font-size="10" font-weight="600" fill="#333">' + labels[3] + '</text>';
    return s;
  }

  function needle(val, max) {
    var t = Math.max(0, Math.min(1, val / max));
    var a = (-60 + t * 120) * Math.PI / 180;
    return '<line x1="0" y1="16" x2="' + (Math.sin(a) * 46) + '" y2="' + (16 - Math.cos(a) * 46) + '" stroke="#DA4E4F" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="16" r="5" fill="#050706"/>';
  }

  function meter(kind, val, x, y, scale, glow) {
    var max = kind === "A" ? 1.5 : 6;
    var unit = kind === "A" ? " A" : " V";
    var shown = kind === "A" ? val.toFixed(2) : val.toFixed(1);
    return '<g data-part="' + (kind === "A" ? "ammeter" : "voltmeter") + '" class="' + (glow ? "glow" : "") + '" transform="translate(' + x + ',' + y + ') scale(' + (scale || 1) + ')">' +
      '<rect x="-80" y="-64" width="160" height="132" rx="16" fill="url(#body)" stroke="#55605c" filter="url(#sh)"/>' +
      '<rect x="-68" y="-54" width="136" height="80" rx="10" fill="#fbfaf6"/>' + ticks(kind) +
      '<text x="-58" y="20" font-size="16" font-weight="800" fill="#C23F40">' + kind + '</text>' + needle(val, max) +
      '<rect x="-46" y="32" width="92" height="26" rx="6" fill="#0d1a14" stroke="#2c3a33"/>' +
      '<text x="0" y="51" text-anchor="middle" font-size="15" font-weight="700" fill="#7CF5B0">' + shown + unit + '</text>' +
      '<circle cx="-62" cy="45" r="8" fill="#222" stroke="#999" stroke-width="1.5"/><text x="-62" y="49.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">−</text>' +
      '<circle cx="62" cy="45" r="8" fill="#d23c3c" stroke="#ff9b9b" stroke-width="1.5"/><text x="62" y="49.5" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">+</text>' +
      '<text x="0" y="88" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">' + (kind === "A" ? "Ammeter" : "Voltmeter") + '</text></g>';
  }

  function battery(x, y, cells, label) {
    var w = cells === 1 ? 116 : 216;
    var inner = "";
    for (var i = 0; i < cells; i++) {
      var ox = 8 + i * 100;
      inner += '<rect x="' + ox + '" y="10" width="78" height="36" rx="6" fill="url(#cellB)"/>' +
        '<rect x="' + (ox + 62) + '" y="10" width="16" height="36" fill="url(#cellC)"/>' +
        '<rect x="' + (ox + 78) + '" y="21" width="7" height="14" rx="2" fill="url(#metal)"/>' +
        '<text x="' + (ox + 32) + '" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">1.5 V</text>';
    }
    return '<g data-part="battery" transform="translate(' + x + ',' + y + ')">' +
      '<rect x="0" y="0" width="' + w + '" height="56" rx="12" fill="#121615" stroke="#3c4542" filter="url(#sh)"/>' + inner +
      '<circle cx="-6" cy="28" r="9" fill="#222" stroke="#888" stroke-width="2"/><text x="-6" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">−</text>' +
      '<circle cx="' + (w + 6) + '" cy="28" r="9" fill="#d23c3c" stroke="#ff9b9b" stroke-width="2"/><text x="' + (w + 6) + '" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">+</text></g>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 86) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">' + label + '</text>';
  }

  function sw(x, y, on, glow) {
    return '<g data-part="switch" class="' + (glow ? "glow" : "") + '" transform="translate(' + x + ',' + y + ')" style="cursor:pointer">' +
      '<rect x="-46" y="-16" width="92" height="32" rx="9" fill="url(#body)" stroke="#55605c" filter="url(#sh)"/>' +
      '<circle cx="-34" cy="0" r="6" fill="url(#metal)"/><circle cx="34" cy="0" r="6" fill="url(#metal)"/>' +
      '<line x1="-34" y1="0" x2="' + (on ? 32 : 18) + '" y2="' + (on ? -3 : -34) + '" stroke="#e8e8e8" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="-34" cy="0" r="4" fill="#DA4E4F"/>' +
      '<text x="0" y="36" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">' + (on ? "Switch on" : "Switch off") + '</text></g>';
  }

  function bulb(x, y, mode, glow) {
    var fill = mode === "on" ? "url(#glassOn)" : mode === "dim" ? "url(#glassDim)" : "url(#glassOff)";
    var halo = mode === "off" ? "" : '<circle cx="0" cy="-8" r="' + (mode === "on" ? 115 : 66) + '" fill="url(#halo)" opacity="' + (mode === "on" ? 1 : 0.67) + '" pointer-events="none"/>';
    return '<g data-part="bulb" class="' + (glow ? "glow" : "") + '" transform="translate(' + x + ',' + y + ')">' + halo +
      '<rect x="-44" y="48" width="88" height="20" rx="6" fill="url(#body)" stroke="#4a5552"/>' +
      '<circle cx="-30" cy="58" r="6" fill="url(#metal)"/><circle cx="30" cy="58" r="6" fill="url(#metal)"/>' +
      '<rect x="-15" y="24" width="30" height="26" rx="3" fill="url(#metal)"/>' +
      '<path d="M-16 26 C-34 8,-34 -34,0 -34 C34 -34,34 8,16 26 Z" fill="' + fill + '" stroke="rgba(255,240,190,.9)" stroke-width="1.5"/>' +
      '<path d="M-6 -4 l3 -5 l3 5 l3 -5 l3 5" stroke="' + (mode === "off" ? "#7d7d7d" : "#ff7a1a") + '" stroke-width="2" fill="none"/></g>';
  }

  function wires(on) {
    var d = on ? ' class="cur-dots"' : "";
    return '<path d="M522 428 H820 V308 H730" fill="none" stroke="#d64545" stroke-width="6" stroke-linecap="round"/>' +
      (on ? '<path class="cur-dots" d="M522 428 H820 V308 H730" fill="none" stroke="#FFE27A" stroke-width="5" stroke-dasharray="0.1 20"/>' : "") +
      '<path d="M670 308 H560 V135 H462" fill="none" stroke="#3f7fe0" stroke-width="6"/>' +
      (on ? '<path class="cur-dots" d="M670 308 H560 V135 H462" fill="none" stroke="#FFE27A" stroke-width="5" stroke-dasharray="0.1 20"/>' : "") +
      '<path d="M338 135 H110 V428 H146" fill="none" stroke="#3f7fe0" stroke-width="6"/>' +
      '<path d="M214 428 H294" fill="none" stroke="#3f7fe0" stroke-width="6"/>' +
      '<circle cx="820" cy="370" r="11" fill="#d23c3c" stroke="#fff" stroke-width="2"/><text x="820" y="374.5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">+</text>' +
      '<circle cx="110" cy="300" r="11" fill="#2d5fb0" stroke="#fff" stroke-width="2"/><text x="110" y="304.5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">−</text>';
  }

  function slot(x, y, w, h, label) {
    return '<g data-slot="' + label + '"><rect class="slot-glow" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="18"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="600" fill="#FFC2C2">' + label + ' slot</text></g>';
  }

  function exp1(st) {
    var on = st.switchOn && st.placed.battery && st.placed.switch && st.placed.bulb && st.placed.ammeter && st.placed.voltmeter;
    var I = on ? 0.30 : 0;
    var V = on ? 3.0 : 0;
    var html = DEFS + wires(on);
    if (!st.placed.battery && st.active === "battery") html += slot(300, 390, 230, 80, "Battery");
    else if (st.placed.battery) html += '<g class="' + (st.active === "battery" ? "" : "dimmed") + '">' + battery(300, 400, 2, "Battery 3.0 V") + "</g>";
    if (!st.placed.switch && st.active === "switch") html += slot(130, 400, 110, 70, "Switch");
    else if (st.placed.switch) html += sw(180, 428, st.switchOn, st.active === "switchon");
    if (!st.placed.bulb && st.active === "bulb") html += slot(640, 190, 120, 150, "Bulb");
    else if (st.placed.bulb) html += bulb(700, 250, on ? "on" : "off", st.active === "bulb") + '<text x="700" y="338" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">Bulb</text>';
    if (!st.placed.ammeter && st.active === "ammeter") html += slot(314, 30, 172, 146, "Ammeter");
    else if (st.placed.ammeter) html += meter("A", I, 400, 90, 1, st.highlight === "ammeter");
    if (st.placed.ammeter && !st.placed.voltmeter && st.active === "voltmeter") html += slot(620, 40, 170, 150, "Voltmeter");
    if (st.placed.voltmeter) {
      html += '<path d="M762 155 H800 V308" fill="none" stroke="#d64545" stroke-width="6"/><path d="M638 155 H600 V308" fill="none" stroke="#3f7fe0" stroke-width="6"/>';
      html += meter("V", V, 700, 110, 1, st.highlight === "voltmeter");
    }
    return '<svg class="c" viewBox="0 0 860 498" data-ov="bench-svg">' + html + "</svg>";
  }

  function wireCoil(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="-66" y="-22" width="132" height="44" rx="8" fill="url(#wood)" filter="url(#sh)"/>' +
      '<path d="M-54 0 C-52 -16,-47 -16,-45 0 C-43 -16,-38 -16,-36 0 C-34 -16,-29 -16,-27 0 C-25 -16,-20 -16,-18 0 C-16 -16,-11 -16,-9 0 C-7 -16,-2 -16,0 0 C2 -16,7 -16,9 0 C11 -16,16 -16,18 0 C20 -16,25 -16,27 0 C29 -16,34 -16,36 0 C38 -16,43 -16,45 0 C47 -16,52 -16,54 0" fill="none" stroke="#9aa3a6" stroke-width="2.6"/>' +
      '<text x="0" y="42" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">Nichrome wire</text></g>';
  }

  function dial(v, locked, activeV) {
    var map = { 1.5: [-22, 13], 3: [-18, -19], 4.5: [18, -19], 6: [22, 13] };
    var p = map[v] || map[1.5];
    var labs = [1.5, 3, 4.5, 6].map(function (n) {
      var pos = { 1.5: [280, 318], 3: [293, 245], 4.5: [367, 245], 6: [380, 318] }[n];
      var on = n === v;
      return '<text data-dial="' + n.toFixed(1) + '" x="' + pos[0] + '" y="' + pos[1] + '" text-anchor="middle" font-size="11" font-weight="' + (on ? 700 : 500) + '" fill="' + (on ? "#FF9C9C" : "rgba(255,255,255,.7)") + '" style="cursor:' + (locked ? "default" : "pointer") + '">' + n.toFixed(1) + " V</text>";
    }).join("");
    return '<g data-ov="dial" class="' + (locked ? "dimmed" : "") + '"><circle cx="330" cy="285" r="74" fill="rgba(0,0,0,.25)" stroke="rgba(255,255,255,.12)"/>' + labs +
      '<circle cx="330" cy="285" r="34" fill="url(#knob)" stroke="#6b7774" stroke-width="2"/>' +
      '<line x1="330" y1="285" x2="' + (330 + p[0]) + '" y2="' + (285 + p[1]) + '" stroke="#DA4E4F" stroke-width="5" stroke-linecap="round"/>' +
      '<text x="330" y="377" text-anchor="middle" font-size="12.5" font-weight="600" fill="rgba(255,255,255,.85)">' + (locked ? "Voltage dial (locked)" : "Voltage dial") + "</text></g>";
  }

  function exp2(st) {
    var V = st.voltage;
    var I = V / 5;
    var html = DEFS +
      '<path d="M292 428 H820 V308 H772" fill="none" stroke="#d64545" stroke-width="6"/>' +
      '<path class="cur-dots" d="M292 428 H820 V308 H772" fill="none" stroke="#FFE27A" stroke-width="5" stroke-dasharray="0.1 20"/>' +
      '<path d="M186 135 H70 V428 H164" fill="none" stroke="#3f7fe0" stroke-width="6"/>' +
      battery(170, 400, V >= 3 ? 2 : 1, "Battery " + V.toFixed(1) + " V") +
      sw(220, 135, true, false) + wireCoil(700, 308) +
      meter("A", I, 400, 90, 1, st.highlight === "ammeter") +
      meter("V", V, 700, 110, 1, st.highlight === "voltmeter") +
      dial(V, st.dialLocked, st.needDial);
    return '<svg class="c" viewBox="0 0 860 498">' + html + "</svg>";
  }

  function graph(rows, w, h) {
    w = w || 390; h = h || 236;
    var L = 46, R = w - 14, T = 12, B = h - 34;
    function X(v) { return L + (v / 6) * (R - L); }
    function Y(i) { return B - (i / 1.5) * (B - T); }
    var s = "";
    [0, 1.5, 3, 4.5, 6].forEach(function (v) {
      s += '<line x1="' + X(v) + '" y1="' + T + '" x2="' + X(v) + '" y2="' + B + '" stroke="#efe6e6"/><text x="' + X(v) + '" y="' + (B + 16) + '" text-anchor="middle" font-size="11" fill="#5f5858">' + v.toFixed(1) + "</text>";
    });
    [0, 0.3, 0.6, 0.9, 1.2, 1.5].forEach(function (i) {
      s += '<line x1="' + L + '" y1="' + Y(i) + '" x2="' + R + '" y2="' + Y(i) + '" stroke="#efe6e6"/><text x="' + (L - 6) + '" y="' + (Y(i) + 4) + '" text-anchor="end" font-size="11" fill="#5f5858">' + i.toFixed(1) + "</text>";
    });
    s += '<line x1="' + L + '" y1="' + B + '" x2="' + R + '" y2="' + B + '" stroke="#050706" stroke-width="1.6"/><line x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + B + '" stroke="#050706" stroke-width="1.6"/>';
    var pts = [];
    (rows || []).forEach(function (r) {
      if (r && r.v != null && r.i != null) {
        pts.push(X(r.v) + "," + Y(r.i));
        s += '<circle cx="' + X(r.v) + '" cy="' + Y(r.i) + '" r="6" fill="#050706" stroke="#fff" stroke-width="2"/>';
      }
    });
    if (pts.length > 1) s += '<polyline points="' + L + "," + B + " " + pts.join(" ") + '" fill="none" stroke="#DA4E4F" stroke-width="2"/>';
    s += '<text x="' + ((L + R) / 2) + '" y="' + (h - 4) + '" text-anchor="middle" font-size="11" font-weight="600">Voltage V (volts)</text>';
    return '<svg data-ov="graph" viewBox="0 0 ' + w + " " + h + '" width="100%">' + s + "</svg>";
  }

  function village(fixed) {
    var win = fixed ? "#ffe58a" : "#6f6236";
    var glow = fixed ? '<circle cx="146" cy="236" r="44" fill="url(#brg)"/><circle cx="234" cy="236" r="44" fill="url(#brg)"/><circle cx="354" cy="256" r="44" fill="url(#brg)"/><circle cx="416" cy="256" r="44" fill="url(#brg)"/>' : "";
    var heat = fixed ? "" : '<path d="M548 326 q6 -10 0 -20 q-6 -10 0 -20 M608 326 q6 -10 0 -20 q-6 -10 0 -20 M668 326 q6 -10 0 -20 q-6 -10 0 -20" fill="none" stroke="#ff8a3c" stroke-width="3"/>';
    var tag1 = fixed ? "Bright: bulbs in parallel" : "Dim lights · Exp 4";
    var tag2 = fixed ? "Cool: kettle off, 5 A fuse" : "Warm board · Exp 5";
    return '<svg viewBox="0 0 800 476" style="width:100%;height:100%"><defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3431"/><stop offset="1" stop-color="#1a2120"/></linearGradient><radialGradient id="brg"><stop offset="0" stop-color="rgba(255,226,122,.95)"/><stop offset="1" stop-color="rgba(255,226,122,0)"/></radialGradient></defs>' +
      '<rect width="800" height="524" fill="url(#wall)"/>' +
      '<rect x="250" y="40" width="300" height="46" rx="10" fill="#fff"/><text x="400" y="71" text-anchor="middle" font-size="20" font-weight="700">SCIENCE FAIR · FRIDAY</text>' +
      '<rect x="50" y="356" width="700" height="18" rx="4" fill="#c9965c"/><rect x="62" y="374" width="676" height="150" fill="#DA4E4F"/>' +
      '<text x="400" y="470" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">RIYA\'S MODEL VILLAGE</text>' + glow +
      '<rect x="110" y="236" width="170" height="120" fill="#d9a86c"/><path d="M96 236 L195 166 L294 236z" fill="#b5562f"/>' +
      '<rect x="128" y="258" width="28" height="28" fill="' + win + '"/><rect x="234" y="258" width="28" height="28" fill="' + win + '"/>' +
      '<rect x="320" y="256" width="130" height="100" fill="#d9a86c"/><path d="M306 256 L385 186 L464 256z" fill="#b5562f"/>' +
      '<rect x="338" y="278" width="28" height="28" fill="' + win + '"/><rect x="404" y="278" width="28" height="28" fill="' + win + '"/>' +
      '<rect x="500" y="334" width="200" height="22" rx="6" fill="#f2f2f2"/>' + heat +
      '<rect x="40" y="112" width="210" height="34" rx="17" fill="#fff"/><text x="58" y="134" font-size="13" font-weight="600">' + tag1 + "</text>" +
      '<rect x="540" y="388" width="220" height="34" rx="17" fill="#fff"/><text x="556" y="410" font-size="13" font-weight="600">' + tag2 + "</text></svg>";
  }

  function riya() {
    return '<svg viewBox="0 0 120 120" width="88" height="88"><circle cx="60" cy="60" r="60" fill="#FDE3E3"/><path d="M22 120c2-26 18-38 38-38s36 12 38 38z" fill="#fff"/><path d="M50 84l10 14 10-14" fill="#DA4E4F"/><ellipse cx="60" cy="54" rx="20" ry="23" fill="#c68a63"/><path d="M33 50c0-20 12-31 27-31s27 11 27 31c0 6-1 12-3 16H36c-2-4-3-10-3-16z" fill="#2b1d16"/><circle cx="52" cy="55" r="2.6" fill="#2b1d16"/><circle cx="68" cy="55" r="2.6" fill="#2b1d16"/><path d="M53 66c4 3 10 3 14 0" fill="none" stroke="#7a3b2a" stroke-width="2.2"/></svg>';
  }

  global.LabSVG = { DEFS: DEFS, meter: meter, battery: battery, sw: sw, bulb: bulb, exp1: exp1, exp2: exp2, graph: graph, village: village, riya: riya, wireCoil: wireCoil };
})(window);
