(function(){
  var tab = (location.hash || "#plan").slice(1);
  fetch("../config.json").then(function(r){return r.json();}).then(function(cfg){
    document.querySelectorAll("[data-course-name]").forEach(function(e){ e.textContent = cfg.courseName; });
    document.querySelectorAll(".mk").forEach(function(e){ e.textContent = cfg.initials; });
    document.title = cfg.courseName + " · Trainer view";
    document.querySelectorAll("[data-footer]").forEach(function(e){ e.textContent = cfg.footer; });
  });
  document.querySelectorAll(".tabs2 a").forEach(function(a){
    if (a.getAttribute("href")==="#"+tab) a.classList.add("on");
  });
  document.querySelectorAll("[data-panel]").forEach(function(p){
    p.hidden = p.getAttribute("data-panel") !== tab;
  });
  window.addEventListener("hashchange", function(){ location.reload(); });

  var printBtn = document.getElementById("print-check");
  if (printBtn) printBtn.onclick = function(){ window.print(); };
  var csvBtn = document.getElementById("csv-check");
  if (csvBtn) csvBtn.onclick = function(){
    var rows = [["Learner","Skill","Can-do","Rating","Note"]];
    document.querySelectorAll("#check-table tbody tr").forEach(function(tr){
      var rating = (tr.querySelector("input:checked")||{}).value || "";
      rows.push([
        document.getElementById("learner-name").value,
        tr.children[0].textContent.trim(),
        tr.children[1].textContent.trim(),
        rating,
        document.getElementById("trainer-note").value
      ]);
    });
    var csv = rows.map(function(r){ return r.map(function(c){ return '"'+String(c).replace(/"/g,'""')+'"'; }).join(","); }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], {type:"text/csv"}));
    a.download = "learner-checklist.csv";
    a.click();
  };

  var dash = document.getElementById("dash-root");
  if (dash) {
    fetch("dashboard.json").then(function(r){return r.json();}).then(function(d){
      dash.innerHTML = '<p><span class="sample">SAMPLE DATA</span> · '+d.cohort+' · Updated '+d.updated+'</p>'+
        '<div class="kpis"><div class="kp"><b>'+d.kpis.completed+'</b>completed the lesson</div><div class="kp"><b>'+d.kpis.passed+'</b>passed the check (80%+)</div><div class="kp"><b>'+d.kpis.average+'</b>average check score</div><div class="kp"><b>'+d.kpis.time+'</b>average time</div><div class="kp"><b>'+d.kpis.speaking+'</b>used speaking practice</div></div>'+
        '<div class="layout"><div class="cardp table-scroll"><div class="lbl">SAMPLE DATA · 8 of 12 learners shown</div><table><thead><tr><th>Learner</th><th>Progress</th><th>Check</th><th>Status</th><th>Speaking</th><th>Passed on</th><th>Phrasebook</th></tr></thead><tbody>'+
        d.learners.map(function(l){ var cls=l.status==="Passed"?"ok":l.status==="Review path"?"wr":"ip"; return '<tr><td><b>'+l.name+'</b></td><td><span style="display:inline-block;width:90px;height:7px;border-radius:4px;background:#EEE9E0;vertical-align:middle"><i style="display:block;height:100%;width:'+l.progress+'%;background:#0F2A4A"></i></span> '+l.progress+'%</td><td>'+l.check+'</td><td><span class="pill '+cls+'">'+l.status+'</span></td><td>'+l.speaking+'</td><td>'+l.passedOn+'</td><td><a href="../index.html">Open</a></td></tr>'; }).join("")+
        '</tbody></table></div><div class="cardp"><div class="lbl">Can-do mastery (Got it)</div>'+
        d.mastery.map(function(m){ return '<p style="margin-top:10px"><b>'+m.label+'</b> '+m.pct+'%<div style="height:9px;background:#EEE9E0;border-radius:5px;margin-top:6px"><i style="display:block;height:100%;width:'+m.pct+'%;background:#1F6F7D"></i></div></p>'; }).join("")+
        '<div class="lbl" style="margin-top:16px">Needs support</div><p>Reem Al-Dosari · missed “Where are you from?” twice → review path in progress</p><p>Lama, Hessa · not finished → reminder sent by the LMS</p><p>Class · most common error: “My name is” given to “Where are you from?”</p></div></div>';
    });
  }
})();
