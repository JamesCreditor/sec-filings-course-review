(function (global) {
  function loadFont(url) {
    return fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      var bytes = new Uint8Array(buf);
      var bin = "";
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    });
  }
  function qrDataUrl(text) {
    var qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createDataURL(4, 2);
  }
  function arabicImage(text, color) {
    var px = 64, font = px + 'px "Noto Kufi Arabic", Inter, Poppins, sans-serif';
    var ready = document.fonts && document.fonts.load ? Promise.all([
      document.fonts.load(px + 'px "Noto Kufi Arabic"', text),
      document.fonts.load(px + "px Inter", text),
      document.fonts.load(px + "px Poppins", text)
    ]) : Promise.resolve();
    return ready.then(function () {
      var c = document.createElement("canvas"), x = c.getContext("2d");
      x.font = font;
      var w = Math.ceil(x.measureText(text).width) + 16, h = Math.ceil(px * 1.9);
      c.width = w; c.height = h;
      x = c.getContext("2d"); x.font = font; x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "middle";
      x.fillStyle = color || "#1F6F7D"; x.fillText(text, w - 8, h / 2);
      return { url: c.toDataURL("image/png"), ratio: w / h };
    });
  }
  function liveBase() {
    return "https://jamescreditor.github.io/sec-filings-course-review/english-a1/";
  }
  async function phrasebook(opts) {
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit:"mm", format:"a4" });
    var kufi = await loadFont("fonts/NotoKufiArabic-Regular.ttf");
    var pop = await loadFont("fonts/Poppins-Regular.ttf");
    doc.addFileToVFS("NotoKufiArabic-Regular.ttf", kufi);
    doc.addFont("NotoKufiArabic-Regular.ttf", "NotoKufi", "normal");
    doc.addFileToVFS("Poppins-Regular.ttf", pop);
    doc.addFont("Poppins-Regular.ttf", "Poppins", "normal");
    doc.setFillColor(15, 42, 74);
    doc.rect(0, 0, 210, 22, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("Poppins", "normal");
    doc.setFontSize(14);
    doc.text((opts.courseName || "") + "  ·  My Phrasebook", 12, 14);
    doc.setTextColor(19, 35, 58);
    doc.setFontSize(10);
    doc.text("Learner: " + (opts.learner || "Learner"), 12, 30);
    doc.text("Date: " + (opts.date || ""), 140, 30);
    var y = 38;
    doc.setFontSize(8);
    doc.setTextColor(91, 107, 128);
    doc.text("QR", 12, y);
    doc.text("Phrase", 28, y);
    doc.text("Arabic meaning", 120, y);
    y += 4;
    var rows = opts.rows || [];
    for (var i = 0; i < rows.length && y < 275; i++) {
      var row = rows[i];
      var url = liveBase() + "media/audio/phrases/normal/" + row.id + ".mp3";
      try { doc.addImage(qrDataUrl(url), "PNG", 12, y, 12, 12); } catch (e) {}
      doc.setFont("Poppins", "normal");
      doc.setFontSize(11);
      doc.setTextColor(15, 42, 74);
      doc.text(row.text, 28, y + 8);
      if (row.ar) {
        var img = await arabicImage(row.ar, "#1F6F7D");
        var ih = 7, iw = ih * img.ratio;
        doc.addImage(img.url, "PNG", 198 - iw, y + 8 - ih * 0.62, iw, ih);
      }
      y += 16;
    }
    doc.setFont("Poppins", "normal");
    doc.setFontSize(8);
    doc.setTextColor(127, 136, 150);
    doc.text(opts.footer || "Sample built on Edulectual LMS", 12, 290);
    doc.save("my-phrasebook.pdf");
    return doc;
  }
  async function certificate(opts) {
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit:"mm", format:"a4", orientation:"landscape" });
    var pop = await loadFont("fonts/Poppins-SemiBold.ttf");
    doc.addFileToVFS("Poppins-SemiBold.ttf", pop);
    doc.addFont("Poppins-SemiBold.ttf", "Poppins", "normal");
    doc.setDrawColor(227, 162, 59);
    doc.setLineWidth(1.2);
    doc.rect(10, 10, 277, 190);
    doc.setFillColor(15, 42, 74);
    doc.circle(148, 38, 16, "F");
    doc.setTextColor(243, 217, 168);
    doc.setFont("Poppins", "normal");
    doc.setFontSize(9);
    doc.text("CEFR", 148, 34, { align:"center" });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("A1", 148, 42, { align:"center" });
    doc.setTextColor(15, 42, 74);
    doc.setFontSize(12);
    doc.text((opts.courseName || "") + "  ·  Beginner English", 148, 64, { align:"center" });
    doc.setFontSize(22);
    doc.text("Can-do Certificate", 148, 76, { align:"center" });
    doc.setFontSize(11);
    doc.setTextColor(91, 107, 128);
    doc.text("This certifies that", 148, 88, { align:"center" });
    doc.setTextColor(15, 42, 74);
    doc.setFontSize(20);
    doc.text(opts.learner || "Learner", 148, 100, { align:"center" });
    doc.setFontSize(12);
    doc.setTextColor(51, 66, 87);
    var line = "can greet people, say " + (opts.pronoun || "their") + " name and say where " + (opts.pronoun === "his" ? "he is" : opts.pronoun === "her" ? "she is" : "they are") + " from in English, and ask others the same questions.";
    doc.text(line, 148, 114, { align:"center", maxWidth: 230 });
    doc.setDrawColor(185, 195, 207);
    doc.line(50, 150, 120, 150);
    doc.line(176, 150, 246, 150);
    doc.setFontSize(9);
    doc.setTextColor(91, 107, 128);
    doc.text("Trainer signature", 85, 156, { align:"center" });
    doc.text("Verification ID  ·  " + (opts.verify || ""), 211, 156, { align:"center" });
    doc.setTextColor(15, 42, 74);
    doc.text("Lesson: Unit 1 · Lesson 1", 40, 176);
    doc.text("Level: CEFR A1", 110, 176);
    doc.text("Date: " + (opts.date || ""), 165, 176);
    doc.text("Check score: " + (opts.score || ""), 220, 176);
    doc.setFontSize(8);
    doc.setTextColor(127, 136, 150);
    doc.text(opts.footer || "Sample built on Edulectual LMS", 148, 192, { align:"center" });
    doc.save("can-do-certificate.pdf");
    return doc;
  }
  global.PdfKit = { phrasebook: phrasebook, certificate: certificate, liveBase: liveBase };
})(window);
