(function (global) {
  function line(doc, t, x, y) { doc.text(String(t), x, y); }

  function build(state) {
    var jsPDF = global.jspdf && global.jspdf.jsPDF;
    if (!jsPDF) throw new Error("jsPDF missing");
    var doc = new jsPDF({ unit: "mm", format: "a4" });
    var name = state.name || "Student";
    var cls = state.cls || "10";
    var date = state.date || new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(194, 63, 64);
    doc.setFontSize(11);
    line(doc, "PRACTICAL RECORD", 20, 24);
    doc.setTextColor(5, 7, 6);
    doc.setFontSize(20);
    line(doc, "Virtual Electricity Lab", 20, 36);
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    line(doc, "Class 10 Science · NCERT Chapter 11 Electricity", 20, 44);
    line(doc, "Name: " + name, 20, 58);
    line(doc, "Class: " + cls, 20, 66);
    line(doc, "Date: " + date, 20, 74);
    doc.setFont("helvetica", "bold");
    line(doc, "Index", 20, 90);
    doc.setFont("helvetica", "normal");
    var idx = [
      "1  Circuit with ammeter and voltmeter",
      "2  Ohm's law: V and I",
      "3  What changes resistance",
      "4  Series and parallel",
      "5  Power and the fuse"
    ];
    idx.forEach(function (t, i) { line(doc, t + "    page " + (i + 2), 20, 100 + i * 8); });
    line(doc, "The Class of One · Powered by Edulectual LMS", 20, 280);

    function pageHead(n, title, aim) {
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setTextColor(194, 63, 64);
      doc.setFontSize(11);
      line(doc, "EXPERIMENT " + n, 20, 20);
      doc.setTextColor(5, 7, 6);
      doc.setFontSize(16);
      line(doc, title, 20, 30);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text(doc.splitTextToSize("Aim: " + aim, 170), 20, 40);
    }

    var m = state.manual;
    pageHead(1, "Circuit with ammeter and voltmeter", "To build a circuit and measure current and potential difference.");
    line(doc, "Apparatus: battery 2 x 1.5 V, switch, bulb, ammeter, voltmeter, wires.", 20, 56);
    line(doc, "Observation: V = " + (m.e1.v || "") + " V, I = " + (m.e1.i || "") + " A", 20, 66);
    line(doc, "Calculation: R = V / I = " + (m.e1.v || "3.0") + " / " + (m.e1.i || "0.30") + " = 10 ohm", 20, 76);
    line(doc, "Result: " + (m.e1.result || "The bulb resistance is 10 ohm."), 20, 86);
    line(doc, "Sources of error: " + (m.e1.errors || []).join("; "), 20, 96);

    pageHead(2, "Ohm's law: V and I for a nichrome wire", "To study how current changes with potential difference.");
    line(doc, "S.No.    V (V)    I (A)    V/I (ohm)", 20, 56);
    (m.e2.rows || []).forEach(function (r, i) {
      line(doc, (i + 1) + "        " + (r.v || "") + "      " + (r.i || "") + "     " + (r.r || ""), 20, 64 + i * 8);
    });
    line(doc, "Mean R = 5.0 ohm", 20, 100);
    line(doc, "Result: V/I is constant, so V is proportional to I.", 20, 110);
    line(doc, "Sources of error: " + (m.e2.errors || []).join("; "), 20, 120);
    var rows = m.e2.rows || [];
    doc.setDrawColor(5, 7, 6);
    doc.line(30, 200, 30, 140);
    doc.line(30, 200, 160, 200);
    rows.forEach(function (r) {
      if (r.v == null || r.i == null) return;
      var x = 30 + (Number(r.v) / 6) * 130;
      var y = 200 - (Number(r.i) / 1.5) * 60;
      doc.circle(x, y, 1.2, "F");
    });
    line(doc, "V-I graph from the student's readings", 30, 210);

    pageHead(3, "What changes resistance", "To find how length, thickness and material change resistance.");
    (m.e3.i || []).forEach(function (v, i) {
      line(doc, "Wire " + (i + 1) + " current: " + v + " A", 20, 56 + i * 8);
    });
    line(doc, "Result: " + (m.e3.result || "Longer wire, more resistance."), 20, 96);
    line(doc, "Sources of error: " + (m.e3.errors || []).join("; "), 20, 106);

    pageHead(4, "Series and parallel", "To compare current in series and parallel circuits.");
    line(doc, "Series current: " + (m.e4.series || "") + " A", 20, 56);
    line(doc, "Parallel current: " + (m.e4.parallel || "") + " A", 20, 66);
    line(doc, "Result: " + (m.e4.result || "Parallel bulbs glow brighter."), 20, 76);
    line(doc, "Sources of error: " + (m.e4.errors || []).join("; "), 20, 86);

    pageHead(5, "Power and the fuse", "To calculate current from power and see why a fuse is used.");
    line(doc, "Iron: I = P / V = 1000 / 220 = " + (m.e5.i || "4.5") + " A", 20, 56);
    line(doc, "Iron + heater: about 9.1 A, more than the 5 A fuse.", 20, 66);
    line(doc, "Result: " + (m.e5.result || "The 5 A fuse melts when the heater is added."), 20, 76);
    line(doc, "Sources of error: " + (m.e5.errors || []).join("; "), 20, 86);
    line(doc, "Safety: never open or test mains wiring yourself.", 20, 96);

    return doc;
  }

  global.LabPDF = {
    download: function (state) {
      var doc = build(state);
      doc.save("lab-manual-" + (state.name || "student").replace(/\s+/g, "-") + ".pdf");
    },
    build: build
  };
})(window);
