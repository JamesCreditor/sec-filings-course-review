/* Compact Arabic reshaper: maps letters to presentation forms and reverses for PDF RTL. */
(function (global) {
  var isol = {
    "\u0621":"\uFE80","\u0622":"\uFE81","\u0623":"\uFE83","\u0624":"\uFE85","\u0625":"\uFE87","\u0626":"\uFE89",
    "\u0627":"\uFE8D","\u0628":"\uFE8F","\u0629":"\uFE93","\u062A":"\uFE95","\u062B":"\uFE99","\u062C":"\uFE9D",
    "\u062D":"\uFEA1","\u062E":"\uFEA5","\u062F":"\uFEA9","\u0630":"\uFEAB","\u0631":"\uFEAD","\u0632":"\uFEAF",
    "\u0633":"\uFEB1","\u0634":"\uFEB5","\u0635":"\uFEB9","\u0636":"\uFEBD","\u0637":"\uFEC1","\u0638":"\uFEC5",
    "\u0639":"\uFEC9","\u063A":"\uFECD","\u0640":"\u0640","\u0641":"\uFED1","\u0642":"\uFED5","\u0643":"\uFED9",
    "\u0644":"\uFEDD","\u0645":"\uFEE1","\u0646":"\uFEE5","\u0647":"\uFEE9","\u0648":"\uFEED","\u0649":"\uFEEF",
    "\u064A":"\uFEF1","\u067E":"\uFB56","\u0686":"\uFB7A","\u0698":"\uFB8A","\u06A9":"\uFB8E","\u06AF":"\uFB92",
    "\u06CC":"\uFBFC"
  };
  var fin = {
    "\u0622":"\uFE82","\u0623":"\uFE84","\u0624":"\uFE86","\u0625":"\uFE88","\u0626":"\uFE8A","\u0627":"\uFE8E",
    "\u0628":"\uFE90","\u0629":"\uFE94","\u062A":"\uFE96","\u062B":"\uFE9A","\u062C":"\uFE9E","\u062D":"\uFEA2",
    "\u062E":"\uFEA6","\u062F":"\uFEAA","\u0630":"\uFEAC","\u0631":"\uFEAE","\u0632":"\uFEB0","\u0633":"\uFEB2",
    "\u0634":"\uFEB6","\u0635":"\uFEBA","\u0636":"\uFEBE","\u0637":"\uFEC2","\u0638":"\uFEC6","\u0639":"\uFECA",
    "\u063A":"\uFECE","\u0641":"\uFED2","\u0642":"\uFED6","\u0643":"\uFEDA","\u0644":"\uFEDE","\u0645":"\uFEE2",
    "\u0646":"\uFEE6","\u0647":"\uFEEA","\u0648":"\uFEEE","\u0649":"\uFEF0","\u064A":"\uFEF2"
  };
  var init = {
    "\u0626":"\uFE8B","\u0628":"\uFE91","\u062A":"\uFE97","\u062B":"\uFE9B","\u062C":"\uFE9F","\u062D":"\uFEA3",
    "\u062E":"\uFEA7","\u0633":"\uFEB3","\u0634":"\uFEB7","\u0635":"\uFEBB","\u0636":"\uFEBF","\u0637":"\uFEC3",
    "\u0638":"\uFEC7","\u0639":"\uFECB","\u063A":"\uFECF","\u0641":"\uFED3","\u0642":"\uFED7","\u0643":"\uFEDB",
    "\u0644":"\uFEDF","\u0645":"\uFEE3","\u0646":"\uFEE7","\u0647":"\uFEEB","\u064A":"\uFEF3"
  };
  var medi = {
    "\u0626":"\uFE8C","\u0628":"\uFE92","\u062A":"\uFE98","\u062B":"\uFE9C","\u062C":"\uFEA0","\u062D":"\uFEA4",
    "\u062E":"\uFEA8","\u0633":"\uFEB4","\u0634":"\uFEB8","\u0635":"\uFEBC","\u0636":"\uFEC0","\u0637":"\uFEC4",
    "\u0638":"\uFEC8","\u0639":"\uFECC","\u063A":"\uFED0","\u0641":"\uFED4","\u0642":"\uFED8","\u0643":"\uFEDC",
    "\u0644":"\uFEE0","\u0645":"\uFEE4","\u0646":"\uFEE8","\u0647":"\uFEEC","\u064A":"\uFEF4"
  };
  var dual = "\u0626\u0628\u062A\u062B\u062C\u062D\u062E\u0633\u0634\u0635\u0636\u0637\u0638\u0639\u063A\u0641\u0642\u0643\u0644\u0645\u0646\u0647\u064A\u067E\u0686\u06A9\u06AF\u06CC";
  var right = "\u0622\u0623\u0624\u0625\u0627\u0629\u062F\u0630\u0631\u0632\u0648\u0649\u0621";
  function isJoin(ch){ return isol[ch]; }
  function joinsPrev(ch){ return dual.indexOf(ch) >= 0 || right.indexOf(ch) >= 0; }
  function joinsNext(ch){ return dual.indexOf(ch) >= 0; }
  function reshape(input){
    var s = String(input || "");
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (!isJoin(ch) || ch === "\u0640") { out += isol[ch] || ch; continue; }
      var prev = i > 0 ? s[i-1] : "";
      var next = i < s.length-1 ? s[i+1] : "";
      var p = isJoin(prev) && joinsNext(prev);
      var n = isJoin(next) && joinsPrev(next);
      if (p && n && medi[ch]) out += medi[ch];
      else if (p && fin[ch]) out += fin[ch];
      else if (n && init[ch]) out += init[ch];
      else out += isol[ch] || ch;
    }
    return out;
  }
  function toPdfRtl(input){
    return reshape(input).split("").reverse().join("");
  }
  global.Arabic = { reshape: reshape, toPdfRtl: toPdfRtl };
})(window);
