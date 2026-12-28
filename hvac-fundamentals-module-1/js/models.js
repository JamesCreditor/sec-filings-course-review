/* Physics behind the three simulation labs. Used by the screens and by the tests. */
(function (root) {
  'use strict';
  var D = root.HD || (typeof require !== 'undefined' ? root.HD : null);
  function lerpT(tab, x, a, b) { a = a || 0; b = b || 1; var n = tab.length, i = 0; while (i < n - 2 && x > tab[i + 1][a]) i++; var p = tab[i], q = tab[i + 1]; return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); }
  function lnT(tab, T, b) { var n = tab.length, i = 0; while (i < n - 2 && T > tab[i + 1][0]) i++; var p = tab[i], q = tab[i + 1], u = (T - p[0]) / (q[0] - p[0]); return Math.exp(Math.log(p[b]) * (1 - u) + Math.log(q[b]) * u); }
  function rnd(a, b) { return a + (b - a) * Math.random(); }
  var M = { lerpT: lerpT, ATM: 101 };
  /* ---- R-134a ---- */
  M.p134 = function (T) { return lnT(D.r134, T, 1); };
  M.hl134 = function (T) { return lerpT(D.hl, T); };
  M.hv134 = function (T, p) {
    var Ts = D.hvT, Ps = D.hvP, j = 0; while (j < Ps.length - 2 && p > Ps[j + 1]) j++;
    function atP(c) { var pts = []; for (var i = 0; i < Ts.length; i++) if (D.hv[i][c] != null) pts.push([Ts[i], D.hv[i][c]]); return lerpT(pts, T); }
    var a = atP(j), b = atP(j + 1); return a + (b - a) * (p - Ps[j]) / (Ps[j + 1] - Ps[j]);
  };
  M.Tv134 = function (h, p) { var lo = -20, hi = 130; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (M.hv134(m, p) < h) lo = m; else hi = m; } return (lo + hi) / 2; };
  M.lab1 = {
    flows: [0, 40, 65, 95],
    steady: function (o) { // o.v L/s through the evaporator, o.ta room air, o.cond condenser fan on
      var ta = o.ta, C = Math.max(1.2 * o.v, .8), UA = 15 + .34 * o.v, eps = 1 - Math.exp(-UA / C), Tc = 40, Te = 0, Q = 0, W = 0, h1, h2, h4, md, pl, ph;
      for (var k = 0; k < 160; k++) {
        pl = M.p134(Te); ph = M.p134(Tc); h1 = M.hv134(Te + 8, pl); h4 = M.hl134(Tc - 5);
        var rho = pl / (0.0815 * (Te + 8 + 273.15)) * 1.06; md = 3.1e-4 * (0.92 - 0.045 * ph / pl) * rho; // kg/s
        var wS = 1.09 / .09 * 0.0815 * (Te + 281) * (Math.pow(ph / pl, .0826) - 1); h2 = h1 + wS / .52; W = md * (h2 - h1) * 1000 / .94 + 12;
        var Qr = md * (h1 - h4) * 1000, Te2 = ta - Qr / (C * eps); Te += (Te2 - Te) * .15; Te = Math.max(-26, Math.min(15, Te));
        var Tc2 = ta + (Qr + W * .94) / (o.cond ? 54 : 9); Tc += (Math.min(74, Tc2) - Tc) * .15; Q = Qr;
      }
      return { Te: Te, Tc: Tc, W: W, T2: M.Tv134(h2, ph), eps: eps, Q: Q, md: md };
    },
    out: function (s, o) { var pl = M.p134(s.Te), ph = M.p134(s.Tc); return { air: o.v, ain: o.ta, aout: o.v ? o.ta - s.eps * (o.ta - s.Te) : o.ta, lo: pl - 101, hi: ph - 101, t1: s.Te + 8, t2: s.T2, t3: s.Tc - 5, t4: s.Te, w: s.W }; }
  };
  /* ---- moist air, 101.3 kPa ---- */
  function pws(t) { return 0.61094 * Math.exp(17.625 * t / (t + 243.04)); }
  var A = M.air = {
    pws: pws, ws: function (t) { var p = pws(t); return .62198 * p / (101.325 - p); },
    wrh: function (t, rh) { var p = pws(t) * rh; return .62198 * p / (101.325 - p); },
    wwb: function (t, tw) { return ((2501 - 2.326 * tw) * A.ws(tw) - 1.006 * (t - tw)) / (2501 + 1.86 * t - 4.186 * tw); },
    h: function (t, w) { return 1.006 * t + w * (2501 + 1.86 * t); },
    wb: function (t, w) { var lo = -5, hi = t; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (A.wwb(t, m) < w) lo = m; else hi = m; } return (lo + hi) / 2; },
    rh: function (t, w) { var p = w * 101.325 / (.62198 + w); return p / pws(t); }
  };
  M.lab2 = { // air on at 27 C; adp = coil surface, bypass 0.15
    state: function (rh, v, ti) { var t1 = ti || 27 + rnd(-.4, .4), w1 = A.wrh(t1, rh), adp = rh < .6 ? 9 : 12.5, ws = A.ws(adp), t2 = adp + .15 * (t1 - adp), w2 = w1 > ws ? ws + .15 * (w1 - ws) : w1;
      return { t1: t1, w1: w1, t2: t2, w2: w2, wb1: A.wb(t1, w1), wb2: A.wb(t2, w2), v: v, ml10: 1.2 * v / 1000 * (w1 - w2) * 600 * 1000 * .97 }; }
  };
  /* ---- R-410A split, fixed orifice ---- */
  M.p410 = function (T) { return lnT(D.r410, T, 1); };
  M.T410 = function (p) { var tab = D.r410, i = 0; while (i < tab.length - 2 && p > tab[i + 1][1]) i++; var a = tab[i], b = tab[i + 1]; return a[0] + (b[0] - a[0]) * (p - a[1]) / (b[1] - a[1]); };
  M.lab3 = { loads: [14, 16, 18, 20, 22],
    steady: function (iwb, odb, cover) { var f = function (c) { return c * 1.8 + 32; }, sh = Math.max(.6, (3 * f(iwb) - 80 - f(odb)) / 2 / 1.8), Te = 2.2 + (iwb - 14) * .95, Tc = odb + 11.2 + (iwb - 14) * .35, sc = 7.2 - (iwb - 14) * .15;
      return { Te: Te, Tc: Tc, ts: Te + sh + (cover ? 0 : 4.5), tl: Tc - sc, sh: sh, sc: sc }; } };
  /* comfort: predicted mean vote and percentage dissatisfied, ISO 7730 method */
  M.pmv = function (o) {
    var pa = o.rh * 1000 * pws(o.ta), icl = .155 * o.clo, m = o.met * 58.15, mw = m, fcl = icl <= .078 ? 1 + 1.29 * icl : 1.05 + .645 * icl, hcf = 12.1 * Math.sqrt(o.v), taa = o.ta + 273, tra = o.tr + 273, tcla = taa + (35.5 - o.ta) / (3.5 * (6.45 * icl + .1));
    var p1 = icl * fcl, p2 = p1 * 3.96, p3 = p1 * 100, p4 = p1 * taa, p5 = 308.7 - .028 * mw + p2 * Math.pow(tra / 100, 4), xn = tcla / 100, xf = xn * 2, hc = hcf, i = 0;
    while (Math.abs(xn - xf) > .00015 && i++ < 150) { xf = (xf + xn) / 2; var hcn = 2.38 * Math.pow(Math.abs(100 * xf - taa), .25); hc = Math.max(hcf, hcn); xn = (p5 + p4 * hc - p2 * Math.pow(xf, 4)) / (100 + p3 * hc); }
    var tcl = 100 * xn - 273, hl1 = 3.05e-3 * (5733 - 6.99 * mw - pa), hl2 = mw > 58.15 ? .42 * (mw - 58.15) : 0, hl3 = 1.7e-5 * m * (5867 - pa), hl4 = .0014 * m * (34 - o.ta), hl5 = 3.96 * fcl * (Math.pow(xn, 4) - Math.pow(tra / 100, 4)), hl6 = fcl * hc * (tcl - o.ta), ts = .303 * Math.exp(-.036 * m) + .028;
    return ts * (mw - hl1 - hl2 - hl3 - hl4 - hl5 - hl6);
  };
  M.ppd = function (p) { return 100 - 95 * Math.exp(-.03353 * Math.pow(p, 4) - .2179 * p * p); };
  root.MD = M;
})(typeof window !== 'undefined' ? window : globalThis);
