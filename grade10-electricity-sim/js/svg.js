(function (global) {
  var DEFS = '<defs>' +
    '<linearGradient id="cellB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".45" stop-color="#6b6b6b"/><stop offset="1" stop-color="#1e1e1e"/></linearGradient>' +
    '<linearGradient id="cellC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8792f"/><stop offset=".45" stop-color="#f3c47c"/><stop offset="1" stop-color="#7a4b16"/></linearGradient>' +
    "</defs>";

  function phone() {
    return window.innerWidth <= 900 || (window.innerHeight <= 520 && window.innerWidth <= 980);
  }

  function base(name) {
    var svg = (global.BENCH_SVG && global.BENCH_SVG[name]) || "";
    if (svg.indexOf('class="c"') < 0) svg = svg.replace("<svg ", '<svg class="c" ');
    if (svg.indexOf("data-ov=") < 0) svg = svg.replace("<svg ", '<svg data-ov="bench-svg" ');
    return svg;
  }

  function hidePart(svg, key) {
    return svg.replace(new RegExp('data-ov="' + key + '"', "g"), 'data-ov="' + key + '" opacity="0.28"');
  }

  function drop(label, x, y, w, h) {
    return '<g data-slot="' + label + '"><rect class="slot-glow" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="18"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 - 6) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#FFE0E0">Drop here</text>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 16) + '" text-anchor="middle" font-size="14" font-weight="600" fill="#FFC2C2">' + label + "</text></g>";
  }

  function needleLine(val, max) {
    var t = Math.max(0, Math.min(1, Number(val) / max));
    var a = (-60 + t * 120) * Math.PI / 180;
    var x = Math.sin(a) * 54;
    var y = 16 - Math.cos(a) * 54;
    return '<line x1="0" y1="16" x2="' + x + '" y2="' + y + '" stroke="#DA4E4F" stroke-width="2.4" stroke-linecap="round"/>';
  }

  function setMeter(svg, key, val, max, unit) {
    var start = svg.indexOf('data-ov="' + key + '"');
    if (start < 0) return svg;
    var end = svg.indexOf("</g>", start);
    if (end < 0) return svg;
    var group = svg.slice(start, end);
    var shown = unit === "A" ? Number(val).toFixed(2) + " A" : Number(val).toFixed(1) + " V";
    group = group.replace(/letter-spacing="1">[^<]*<\/text>/, 'letter-spacing="1">' + shown + "</text>");
    group = group.replace(/<line x1="0" y1="16" x2="[^"]+" y2="[^"]+" stroke="#DA4E4F" stroke-width="2.4" stroke-linecap="round"\/>/, needleLine(val, max));
    return svg.slice(0, start) + group + svg.slice(end);
  }

  function setFlow(svg, on) {
    if (on) return svg;
    return svg.replace(/<path class="cur-dots"[^>]*\/>/g, "");
  }

  function setBulb(svg, on) {
    if (on) return svg;
    svg = svg.replace(/<circle cx="[^"]+" cy="[^"]+" r="[^"]+" fill="url\(#halo\)"[^/]*\/>/g, "");
    svg = svg.replace(/fill="url\(#glassOn\)"/g, 'fill="url(#glassOff)"');
    svg = svg.replace(/stroke="#ff7a1a"/g, 'stroke="#7d7d7d"');
    return svg;
  }

  function setSwitch(svg, on) {
    if (on) return svg;
    svg = svg.replace('x2="32" y2="-3"', 'x2="18" y2="-34"');
    svg = svg.replace(">Switch on<", ">Switch off<");
    return svg;
  }

  function setBatteryLabel(svg, text) {
    svg = svg.replace(/(data-ov="battery-label"[^>]*>)[^<]*/, "$1" + text);
    svg = svg.replace(/(data-ov="l-bat"[^>]*>)[^<]*/, "$1" + text);
    return svg;
  }

  function exp1(st) {
    var svg = base(phone() ? "exp1-phone" : "exp1");
    var placed = st.placed || {};
    if (!placed.battery) svg = hidePart(svg, "battery");
    if (!placed.switch) svg = hidePart(svg, "switch");
    if (!placed.bulb) svg = hidePart(svg, "bulb");
    if (!placed.ammeter) svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" opacity="0.72"');
    if (!placed.voltmeter) svg = svg.replace('data-ov="voltmeter"', 'data-ov="voltmeter" opacity="0.72"');
    var closed = placed.battery && placed.switch && placed.bulb && placed.ammeter && placed.voltmeter;
    var on = !!(st.switchOn && closed);
    var I = on ? 0.30 : 0;
    var V = on ? 3.0 : 0;
    svg = setMeter(svg, "ammeter", I, 1.5, "A");
    svg = setMeter(svg, "voltmeter", V, 6, "V");
    svg = setFlow(svg, on);
    svg = setBulb(svg, on);
    svg = setSwitch(svg, on);
    svg = setBatteryLabel(svg, placed.battery ? "Battery 3.0 V" : "Battery: drop here");
    if (st.highlight === "ammeter") svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" class="glow"');
    if (st.highlight === "voltmeter") svg = svg.replace('data-ov="voltmeter"', 'data-ov="voltmeter" class="glow"');
    if (phone() && st.active !== "switch" && st.active !== "switchon") {
      svg = svg.replace(/<g data-ov="switch-active">[\s\S]*?<\/g>/, "");
    } else {
      svg = svg.replace('data-ov="switch-active"', 'data-switch-active="1"');
    }
    if (phone() && (st.active === "switch" || st.active === "switchon")) {
      svg = svg.replace('<g transform="translate(60,278) scale(.6)">', '<g data-ov="switch" transform="translate(60,278) scale(.6)">');
    } else if (phone()) {
      svg = svg.replace('<g transform="translate(60,278) scale(.6)">', '<g data-ov="switch" transform="translate(60,278) scale(.6)">');
    }
    var slot = "";
    if (phone()) {
      if (st.active === "battery" && !placed.battery) slot = drop("Battery", 100, 250, 150, 50);
      if (st.active === "switch" && !placed.switch) slot = drop("Switch", 28, 248, 70, 52);
      if (st.active === "bulb" && !placed.bulb) slot = drop("Bulb", 210, 140, 100, 110);
      if (st.active === "ammeter" && !placed.ammeter) slot = drop("Ammeter", 28, 78, 140, 88);
      if (st.active === "voltmeter" && !placed.voltmeter) slot = drop("Voltmeter", 186, 78, 140, 88);
    } else {
      if (st.active === "battery" && !placed.battery) slot = drop("Battery", 290, 388, 240, 86);
      if (st.active === "switch" && !placed.switch) slot = drop("Switch", 124, 396, 120, 72);
      if (st.active === "bulb" && !placed.bulb) slot = drop("Bulb", 630, 180, 140, 160);
      if (st.active === "ammeter" && !placed.ammeter) slot = drop("Ammeter", 314, 22, 176, 150);
      if (st.active === "voltmeter" && !placed.voltmeter) slot = drop("Voltmeter", 614, 36, 176, 150);
    }
    return svg.replace("</svg>", slot + "</svg>");
  }

  function exp2(st) {
    var svg = base("exp2");
    var V = Number(st.voltage || 1.5);
    var I = V / 5;
    var on = st.powered !== false;
    if (!on) { V = 0; I = 0; }
    svg = setMeter(svg, "ammeter", I, 1.5, "A");
    svg = setMeter(svg, "voltmeter", on ? Number(st.voltage || 1.5) : 0, 6, "V");
    svg = setFlow(svg, on && I > 0);
    svg = setBulb(svg, on && I > 0);
    svg = svg.replace(/Battery [0-9.]+ V/g, "Battery " + Number(st.voltage || 1.5).toFixed(1) + " V");
    svg = svg.replace(/(data-ov="battery"[\s\S]*?<text[^>]*>)[0-9.]+ V/, "$1" + Number(st.voltage || 1.5).toFixed(1) + " V");
    [["1.5", "1.5"], ["3.0", "3.0"], ["4.5", "4.5"], ["6.0", "6.0"]].forEach(function (pair) {
      svg = svg.replace(new RegExp('(font-size="11"[^>]*)>' + pair[0] + " V</text>"), '$1 data-dial="' + pair[1] + '">' + pair[0] + " V</text>");
    });
    svg = svg.replace(/<text([^>]*data-dial="([^"]+)"[^>]*)>/g, function (m, attrs, val) {
      var xm = /x="([^"]+)"/.exec(attrs);
      var ym = /y="([^"]+)"/.exec(attrs);
      if (!xm || !ym) return m;
      return '<circle data-dial="' + val + '" cx="' + xm[1] + '" cy="' + (Number(ym[1]) - 4) + '" r="22" fill="transparent"/>' + m;
    });
    if (st.highlight === "ammeter") svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" class="glow"');
    if (st.highlight === "voltmeter") svg = svg.replace('data-ov="voltmeter"', 'data-ov="voltmeter" class="glow"');
    return svg;
  }

  function exp3(st) {
    var svg = base("exp3");
    var I = st.current == null ? 0 : Number(st.current);
    var on = I > 0;
    svg = setMeter(svg, "ammeter", on ? Math.min(I, 1.5) : 0, 1.5, "A");
    svg = setFlow(svg, on);
    if (st.highlight === "ammeter") svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" class="glow"');
    return svg;
  }

  function exp4(st) {
    var svg = base("exp4");
    if (st && st.highlight === "ammeter") svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" class="glow"');
    return svg;
  }
  function exp5(st) {
    var svg = base("exp5");
    if (st && st.highlight === "ammeter") svg = svg.replace('data-ov="ammeter"', 'data-ov="ammeter" class="glow"');
    return svg;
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
        pts.push(X(Number(r.v)) + "," + Y(Number(r.i)));
        s += '<circle cx="' + X(Number(r.v)) + '" cy="' + Y(Number(r.i)) + '" r="6" fill="#050706" stroke="#fff" stroke-width="2"/>';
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

  function meterFace(val, max, unit, label, on) {
    var t = Math.max(0, Math.min(1, Number(val) / max));
    var a = (-60 + t * 120) * Math.PI / 180;
    var x = 46 + Math.sin(a) * 28;
    var y = 40 - Math.cos(a) * 28;
    var shown = unit === "A" ? Number(val).toFixed(2) + " A" : unit === "V" ? Number(val).toFixed(1) + " V" : String(val);
    return '<div class="mtr' + (on ? " on" : "") + '" data-ov="meter-' + label.toLowerCase().replace(/[^a-z0-9]+/g, "-") + '">' +
      '<svg viewBox="0 0 92 58" aria-hidden="true"><path d="M14 46 A32 32 0 0 1 78 46" fill="none" stroke="#d9caca" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="46" y1="46" x2="' + x + '" y2="' + y + '" stroke="#DA4E4F" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="46" cy="46" r="3.2" fill="#050706"/></svg>' +
      "<b>" + shown + "</b><span>" + label + "</span></div>";
  }

  function meterStrip(st) {
    st = st || {};
    var items = st.items || [];
    return '<div class="meterstrip" data-ov="meter-strip">' + items.map(function (it) {
      return meterFace(it.val, it.max || 1, it.unit || "", it.label, !!it.on);
    }).join("") + (st.note ? '<div class="mnote" data-ov="meter-note">' + st.note + "</div>" : "") + "</div>";
  }

  function dryCell() {
    return '<svg viewBox="0 0 420 280" data-ov="cell-art"><rect x="70" y="78" width="250" height="110" rx="18" fill="#3a3a3a"/>' +
      '<rect x="250" y="78" width="70" height="110" fill="#e0a24a"/>' +
      '<rect x="320" y="112" width="28" height="42" rx="6" fill="#c8c8c8"/>' +
      '<text x="175" y="148" text-anchor="middle" font-size="42" font-weight="700" fill="#fff">1.5 V</text>' +
      '<text x="210" y="230" text-anchor="middle" font-size="20" font-weight="600" fill="#fff">A dry cell, like the one in a torch</text></svg>';
  }

  global.LabSVG = {
    DEFS: DEFS,
    exp1: exp1,
    exp2: exp2,
    exp3: exp3,
    exp4: exp4,
    exp5: exp5,
    graph: graph,
    village: village,
    riya: riya,
    dryCell: dryCell,
    meterStrip: meterStrip,
    phone: phone,
    meter: function () { return ""; },
    battery: function () { return ""; },
    sw: function () { return ""; }
  };
})(window);
