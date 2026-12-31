/* Practical drying labs. The learner does each step on the bench. */
(function(){
const KX={'50,4':[1.21e-4,.1266],'50,6':[7.94e-5,.1439],'50,8':[4.99e-5,.0858],'60,4':[1.42e-4,.0934],'60,6':[1.05e-4,.1136],'60,8':[7.60e-5,.1369],'70,4':[2.06e-4,.1126],'70,6':[1.31e-4,.1112],'70,8':[9.28e-5,.0956]};
function lerp(a,b,t){return a+(b-a)*t}
function curve(temp,mm){
 const ts=[50,60,70], ms=[4,6,8];
 const t=Math.max(40,Math.min(80,temp)), m=Math.max(3,Math.min(15,mm));
 const t0=t<=50?50:t>=70?70:t<60?50:60, t1=t<=50?50:t>=70?70:t<60?60:70;
 const m0=m<=4?4:m>=8?8:m<6?4:6, m1=m<=4?4:m>=8?8:m<6?6:8;
 const ft=t1===t0?0:(Math.min(70,Math.max(50,t))-t0)/(t1-t0);
 const fm=m1===m0?0:(Math.min(8,Math.max(4,m))-m0)/(m1-m0);
 const a=KX[t0+','+m0], b=KX[t0+','+m1], c=KX[t1+','+m0], d=KX[t1+','+m1];
 let k=lerp(lerp(a[0],b[0],fm),lerp(c[0],d[0],fm),ft);
 let e=lerp(lerp(a[1],b[1],fm),lerp(c[1],d[1],fm),ft);
 if(t<50)k*=0.72; if(t>70)k*=1.12;
 if(m>8)k*=8/m; if(m<4)k*=1.15;
 return [k,e];
}
function Xat(temp,mm,h){const [k,e]=curve(temp,mm);return e+(2.45-e)*Math.exp(-k*3600*h)}
function awOf(x){const ISO=[[.011,.069],[.018,.112],[.045,.223],[.063,.324],[.099,.439],[.129,.526],[.223,.635],[.327,.756],[.737,.835],[1.734,.9],[2.45,.98]];for(let i=1;i<ISO.length;i++)if(x<=ISO[i][0]){const[a,p]=ISO[i-1],[b,q]=ISO[i];return p+(q-p)*(x-a)/(b-a)}return .98}

function panel(title,steps){
 return `<em>Practical lab</em><h2>${title}</h2>
 <p class="fb" id="fb" role="status">Drag the equipment onto the glowing target on the bench. The keys do the same step.</p>
 <div class="livegrid"><div><span>Scale</span><b id="rd">0.00 g</b></div><div><span>Dryer</span><b id="tp">off</b></div><div><span>Moisture</span><b id="mc">—</b></div></div>
 <div class="keys" id="keys"></div>
 <div class="btns"><button class="big alt" id="hint" type="button">Hint</button></div>
 <ol class="chk">${steps.map((s,i)=>`<li data-s="${i}"><b>${i+1}</b><span>${s}</span></li>`).join('')}</ol>
 <div class="cb0" id="ch"></div>
 <table class="log" id="log"><thead><tr><th>Time</th><th>Reading</th><th>Note</th></tr></thead><tbody></tbody></table>
 <label class="nu">Observation<textarea id="obs" rows="2" placeholder="What did you see, smell or feel?"></textarea></label>
 <p class="nt">For review: a subject expert has not checked the drying curve, the water-activity estimate, the slice-thickness timing, or the endpoint.</p>`}
function markStep(e,i){[...e.querySelectorAll('.chk li')].forEach((li,n)=>{li.classList.toggle('on',n<i);li.classList.toggle('now',n===i)})}
function log(e,time,reading,note){e.querySelector('#log tbody').insertAdjacentHTML('beforeend',`<tr><td>${time}</td><td>${reading}</td><td>${note||''}</td></tr>`)}
function chart(pts){
 if(!pts.length)return '<p class="sm">The drying curve appears when you record a mass.</p>';
 const w=280,h=110,mx=Math.max(4,pts[pts.length-1][0]),my=520;
 const X=v=>32+v/mx*(w-42), Y=v=>10+(1-v/my)*(h-28);
 const line=pts.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
 return `<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tray mass against drying time"><path d="M28 ${Y(174)}" stroke="#8f5200" stroke-dasharray="4 3" fill="none"/><text x="32" y="${Y(174)-3}" fill="#8f5200" font-size="10">174 g</text><polyline points="${line}" fill="none" stroke="#14503f" stroke-width="2"/></svg>`;
}
function sayFb(e,text,kind){const fb=e.querySelector('#fb');fb.className='fb'+(kind?' '+kind:'');fb.textContent=text}
function keys(e,list){e.querySelector('#keys').innerHTML=list.map(k=>`<button type="button" data-k="${k[0]}">${k[1]}</button>`).join('')}
function hideAll(lab,keep){['banana','mango','knife','tray','dish','glove','lemon','jar'].forEach(n=>{if(!keep.includes(n))lab.place(n,'hide')})}
function waitSettle(lab,fallback){return new Promise(ok=>{let done=0;const fin=g=>{if(done)return;done=1;ok(g)};lab.onSettled=fin;setTimeout(()=>fin(fallback||0),1600)})}

async function boot(ctx,opt){
 await FDLab.load().catch(()=>{});
 const host=ctx.pic('bench','');
 const lab=FDLab.mount(host,opt||{});
 return lab;
}

function report(e,rec,score,lines,pass,onPrint){
 const obs=(e.querySelector('#obs')&&e.querySelector('#obs').value.trim())||rec.obs||'No observation written.';
 rec.obs=obs;
 e.innerHTML=`<em>Lab report</em><h2>Performance ${score} / 100</h2>
 <p>${lines}</p>
 <div class="cb0">${chart(rec.pts||[])}</div>
 <table class="log"><thead><tr><th>Time</th><th>Reading</th><th>Note</th></tr></thead><tbody>${(rec.rows||[]).map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]||''}</td></tr>`).join('')}</tbody></table>
 <p>${obs}</p>
 <p class="fb ${pass?'good':'bad'}">${pass?'Batch accepted.':'This batch needs another run. Read the weak steps, then repeat the lab.'}</p>
 <div class="btns"><button class="big" id="pr" type="button">Print lab report</button></div>
 <p class="nt">For review: a subject expert has not checked this endpoint, the drying model, or the water-activity estimate.</p>`;
 e.querySelector('#pr').onclick=()=>onPrint(obs,score);
}

async function fruit(ctx,opt){
 opt=opt||{};
 const lab=await boot(ctx,{fruit:'banana'});
 hideAll(lab,['banana','knife','tray','glove','lemon','jar']);
 lab.place('banana','home');lab.place('knife','board');lab.place('tray','home');lab.place('lemon','lemon');lab.place('glove','home');lab.place('jar','jar');
 lab.setSlices({count:0});lab.setTemp(60);lab.setMass(0);
 const steps=['Wash hands and fruit','Pre-treat the cut fruit','Set thickness and slice','Load the tray','Weigh the fresh tray','Set the dryer safely','Dry, weigh and log','Decide the endpoint','Condition and pack'];
 const e=ctx.add('le',panel(opt.credit==='lab'?'Dry, condition and pack a tray':'Prepare and dry a banana tray',steps));
 const rec={step:0,washed:0,treated:0,skipped:0,mm:6,temp:60,hours:0,fresh:0,mass:0,brown:0,hard:0,glove:0,door:0,pts:[],rows:[],obs:'',fails:0};
 markStep(e,0);
 const thick=document.createElement('label');thick.className='moist';thick.innerHTML='Slice thickness <input id="mm" type="range" min="4" max="10" step="1" value="6"> <b id="mmv">6 mm</b>';
 e.querySelector('.livegrid').before(thick);
 thick.querySelector('#mm').oninput=()=>{rec.mm=+thick.querySelector('#mm').value;thick.querySelector('#mmv').textContent=rec.mm+' mm'};
 keys(e,[['sink','Place fruit in the sink'],['lemon','Dip in lemon'],['board','Put fruit on the board'],['cut','Cut the slices'],['load','Load the tray'],['scale','Weigh the tray'],['glove','Put on the glove'],['dryer','Put tray in the dryer'],['hour','Run 1 hour'],['pack','Condition and pack']]);
 const refresh=()=>{markStep(e,rec.step);e.querySelector('#tp').textContent=rec.hours||rec.step>=5?rec.temp+' °C':'off';lab.aim&&lab.aim(['sink','lemon','board','board','scale','dryer','dryer','scale','jar'][rec.step]||'sink')};
 lab.onDial=t=>{rec.temp=t;e.querySelector('#tp').textContent=t+' °C';lab.setTemp(t)};
 function bad(msg){rec.fails++;lab.sound('bad');sayFb(e,msg,'bad')}
 async function weigh(note){
  lab.place('tray','scale');
  e.querySelector('#rd').textContent='settling…';
  const pending=waitSettle(lab,rec.mass);lab.setMass(rec.mass,1);
  const g=await pending;
  e.querySelector('#rd').textContent=g.toFixed(1)+' g';
  const wet=rec.mass?Math.max(0,(rec.mass-145)/rec.mass):0;
  e.querySelector('#mc').textContent=rec.fresh?Math.round(wet*100)+'% water':'—';
  log(e,rec.hours?rec.hours+' h':'Fresh',g.toFixed(1)+' g',note);
  rec.rows.push([rec.hours?rec.hours+' h':'Fresh',g.toFixed(1)+' g',note]);
  rec.pts.push([rec.hours,g]);
  e.querySelector('#ch').innerHTML=chart(rec.pts);
  return g;
 }
 async function cut(){
  if(!rec.washed){bad('Wash the fruit before you cut it. Soil stays on the cut face.');return}
  if(rec.step<2){bad('Pre-treat or make the browning choice before you slice.');return}
  lab.effect('cut',1);lab.sound('cut');
  lab.place('banana','hide');
  if(!rec.treated){rec.brown=1}
  lab.setSlices({count:8,mm:rec.mm,wet:1,brown:rec.brown,hard:0,fruit:'banana'});
  lab.place('tray','board');
  sayFb(e,rec.brown?'No pre-treatment. The cut faces are browning. You can dry them, but the colour will be poor.':'Slices cut at '+rec.mm+' mm. Load the tray, then weigh it.',rec.brown?'bad':'good');
  rec.step=3;refresh();
 }
 async function runHour(){
  if(rec.step<6){bad('Set the dryer and load the tray before you run it.');return}
  if(!rec.glove){bad('The dryer is hot. Put the glove on before you open the door.');return}
  lab.effect('door',1);lab.place('tray','dryer');lab.effect('door',0);lab.effect('fan',1);lab.sound('fan');
  rec.hours++;
  const x=Xat(rec.temp,rec.mm,rec.hours);
  rec.mass=Math.round(145*(1+x)*10)/10;
  const wet=Math.max(0.12,(rec.mass-145)/rec.mass);
  if(rec.temp>=75)rec.hard=1;
  lab.setSlices({wet,hard:rec.hard,brown:rec.brown,mm:rec.mm,count:8,fruit:'banana'});
  e.querySelector('#tp').textContent=rec.temp+' °C';
  if(rec.hard){
   lab.effect('fan',0);lab.effect('door',1);lab.place('tray','board');
   lab.setSlices({wet:0.7,hard:1,count:8,mm:rec.mm});
   bad('Case hardening: at '+rec.temp+' °C the outside dried hard and trapped water. This tray cannot be packed. Start a fresh tray at 55 to 65 °C.');
   rec.hours=0;rec.pts=[];rec.mass=0;rec.fresh=0;rec.hard=0;rec.step=2;refresh();
   lab.setSlices({count:0});lab.place('banana','board');
   return;
  }
  sayFb(e,'Hour '+rec.hours+' is done. Open the dryer with the glove, take the tray to the scale, and record the mass.');
  rec.step=6;refresh();
 }
 lab.onDrop=async(item,zone)=>{
  if(item==='banana'&&zone==='sink'){
   lab.place('banana','sink');lab.effect('water',1);lab.sound('water');
   rec.washed=1;sayFb(e,'Fruit washed under running water. Pre-treat next, or the cut face will brown.','good');
   rec.step=1;refresh();setTimeout(()=>lab.effect('water',0),900);return;
  }
  if(item==='lemon'&&(zone==='board'||zone==='sink'||zone==='lemon')){
   if(!rec.washed){bad('Wash the fruit before the lemon dip.');lab.place('lemon','lemon');return}
   rec.treated=1;rec.skipped=0;lab.place('lemon','board');
   sayFb(e,'Short lemon dip done. Set the slice thickness, put the fruit on the board, and cut.','good');
   rec.step=2;refresh();return;
  }
  if(item==='banana'&&zone==='board'){lab.place('banana','board');if(rec.step>=2)await cut();else bad('Wash and pre-treat before slicing.');return}
  if(item==='knife'&&zone==='board'){await cut();return}
  if(item==='tray'&&zone==='board'&&rec.step===3){lab.place('tray','board');sayFb(e,'Tray loaded with even slices. Weigh it before drying.','good');rec.step=4;refresh();return}
  if(item==='tray'&&zone==='scale'){
   if(!rec.fresh&&rec.step<4){bad('Load the tray before the first weighing.');return}
   if(!rec.fresh){rec.mass=500;rec.fresh=500;await weigh('Fresh tray');sayFb(e,'Scale settled at 500.0 g. Put on the glove, set the dryer near 60 °C, then load the tray.','good');rec.step=5;refresh();return}
   await weigh('After drying');
   sayFb(e,'Recorded '+rec.mass.toFixed(1)+' g. If the tray is near 174 g, decide the endpoint. If it is heavier, dry another hour.');
   rec.step=7;refresh();return;
  }
  if(item==='glove'&&(zone==='dryer'||zone==='scale'||zone==='board')){rec.glove=1;lab.effect('glove',1);lab.sound('ok');sayFb(e,'Glove on. You can open the hot dryer.','good');return}
  if(item==='tray'&&zone==='dryer'){
   if(rec.step<5){bad('Weigh the fresh tray before it goes in the dryer.');lab.place('tray','scale');return}
   if(!rec.glove){bad('Put the glove on before you load the hot dryer.');return}
   if(rec.temp>=75){bad('That heat will case-harden the fruit. Turn the dial down to about 60 °C.');return}
   if(rec.temp<50){sayFb(e,'The dryer is only '+rec.temp+' °C. Drying will be slow, and the fruit can spoil before it is dry.','bad')}
   lab.effect('door',1);lab.place('tray','dryer');lab.effect('door',0);lab.effect('fan',1);
   sayFb(e,'Tray is in the dryer at '+rec.temp+' °C. Run one hour, then weigh again.');
   rec.step=6;refresh();return;
  }
  if(item==='tray'&&zone==='jar'){await pack();return}
  lab.place(item,zone==='sink'?'sink':zone);
 };
 async function pack(){
  if(rec.step<8){bad('Decide the endpoint before you pack.');return}
  if(rec.mass>182){bad('Still '+rec.mass.toFixed(1)+' g. Under-dried fruit can spoil in the jar. Dry another hour.');rec.step=6;refresh();return}
  lab.place('tray','jar');lab.sound('ok');
  rec.obs=(e.querySelector('#obs').value||'').trim();
  const y=rec.fresh?rec.mass/rec.fresh*100:0;
  let score=0;
  score+=rec.washed?10:0;score+=rec.treated?10:rec.brown?4:0;score+=rec.mm>=5&&rec.mm<=7?10:6;
  score+=rec.fresh?10:0;score+=rec.glove?10:0;score+=rec.temp>=55&&rec.temp<=65?10:4;
  score+=rec.rows.length>=3?10:4;score+=rec.mass&&rec.mass<=182?15:0;score+=rec.obs?5:0;score+=10;
  score=Math.max(0,Math.min(100,score-rec.fails*2));
  const pass=score>=70&&rec.mass<=182&&!rec.hard;
  const lines=`Fresh ${rec.fresh.toFixed(1)} g. Dried ${rec.mass.toFixed(1)} g. Yield ${y.toFixed(1)}%. Slices ${rec.mm} mm. Heat ${rec.temp} °C. Hours ${rec.hours}. Water activity about ${awOf(rec.mass/145-1).toFixed(2)}.`;
  report(e,rec,score,lines,pass,(obs,sc)=>{
   const w=window.open('','_blank');if(!w)return;
   w.document.write(`<title>Fruit drying lab report</title><h1>Fruit drying lab report</h1><p>${lines}</p><p>${obs}</p><p>Score ${sc}/100</p>${chart(rec.pts)}<table border="1" cellpadding="6"><tr><th>Time</th><th>Reading</th><th>Note</th></tr>${rec.rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><p>Expert check still needed for the drying model and endpoint.</p>`);
   w.print();
  });
  if(pass){if(opt.credit==='lab')ctx.mark('lab');ctx.nx.disabled=false}
 }
 e.querySelector('#hint').onclick=()=>{
  const hints=['Drag the banana to the sink and wash it.','Drag the lemon bowl onto the fruit, or accept browning and slice anyway.','Set 6 mm, put the fruit on the board, and cut.','The slices are on the tray. Leave the tray loaded.','Drag the tray onto the scale and wait until the reading settles.','Put on the glove. Turn the dryer dial to about 60 °C.','Put the tray in the dryer, run one hour, then weigh it again.','Stop near 174 g. Above 182 g the fruit is still too wet.','Rest the tray, then pack the fruit in the jar.'];
  sayFb(e,hints[Math.min(rec.step,8)]);
 };
 e.querySelector('#keys').onclick=async ev=>{
  const k=ev.target.dataset.k;if(!k)return;
  if(k==='sink')lab.onDrop('banana','sink');
  if(k==='lemon'){if(!rec.washed){bad('Wash first.');return}rec.treated=1;lab.onDrop('lemon','board')}
  if(k==='board'){lab.place('banana','board');if(rec.step>=2)await cut()}
  if(k==='cut')await cut();
  if(k==='load'){if(rec.step<3){bad('Slice the fruit first.');return}lab.place('tray','board');sayFb(e,'Tray loaded. Weigh it before drying.','good');rec.step=4;refresh()}
  if(k==='scale')lab.onDrop('tray','scale');
  if(k==='glove')lab.onDrop('glove','dryer');
  if(k==='dryer')lab.onDrop('tray','dryer');
  if(k==='hour')await runHour();
  if(k==='pack'){if(rec.step<7){bad('Weigh the tray and decide the endpoint first.');return}if(rec.mass>182){bad('Still too wet to pack. Dry another hour.');return}rec.step=8;refresh();await pack()}
 };
 refresh();
 await ctx.say(opt.credit==='lab'?'b2':'b1',ctx.r);
 return ()=>lab.dispose();
}

async function moisture(ctx){
 const lab=await boot(ctx,{fruit:'banana'});
 hideAll(lab,['dish','banana']);
 lab.place('dish','scale');lab.place('banana','board');lab.setMass(0,2);lab.aim&&lab.aim('scale');
 const steps=['Place the empty dish','Add the fresh sample','Dry toward constant mass','Weigh the dry dish','Calculate wet-basis moisture'];
 const e=ctx.add('le',panel('Measure moisture on a wet basis',steps));
 let step=0, dish=0;
 markStep(e,0);
 keys(e,[['dish','Place the dish on the scale'],['sample','Add the banana'],['dry','Dry the sample'],['again','Weigh again']]);
 async function read(mass,label,note){
  lab.place('dish','scale');e.querySelector('#rd').textContent='settling…';
  const pending=waitSettle(lab,mass);lab.setMass(mass,2);
  const g=await pending;e.querySelector('#rd').textContent=g.toFixed(2)+' g';
  log(e,label,g.toFixed(2)+' g',note);step++;markStep(e,step);return g;
 }
 e.querySelector('#hint').onclick=()=>sayFb(e,['Put the empty dish on the scale.','Add the banana and weigh again.','Dry the sample, then weigh it.','Weigh again. Constant mass means the reading has stopped falling.','Water lost divided by fresh fruit, times 100.'][Math.min(step,4)]);
 async function act(k){
  if(k==='dish'&&step===0){await read(20,'Dish','Empty dish');sayFb(e,'Empty dish: 20.00 g. Add the banana sample.');return}
  if(k==='sample'&&step===1){lab.place('banana','scale');await read(30,'Dish and fresh','Fresh sample');sayFb(e,'Dish and fresh banana: 30.00 g. Fresh fruit is 10.00 g. Dry the sample.');return}
  if(k==='dry'&&step===2){lab.effect('fan',1);lab.setTemp(105);e.querySelector('#tp').textContent='105 °C';await read(22.92,'First dry mass','Still falling');sayFb(e,'22.92 g. The mass is still falling, so dry and weigh again.');return}
  if(k==='again'&&step===3){lab.effect('fan',0);await read(22.90,'Constant mass','Two readings agree within 0.02 g');
   e.insertAdjacentHTML('beforeend','<label class="nu">Moisture, wet basis (%)<input id="nu" inputmode="decimal"></label><button class="big" id="ck" type="button">Check the calculation</button>');
   sayFb(e,'Constant mass: 22.90 g. Calculate moisture on a wet basis.');
   e.querySelector('#ck').onclick=()=>{
    const v=ctx.calc(e.querySelector('#nu').value);
    if(Math.abs(v-71)<=0.6){sayFb(e,'71%. Water was 7.10 g and fresh fruit was 10.00 g. A typical banana is about 75% water; this sample measured 71%.','good');ctx.mark('measure');ctx.nx.disabled=false;markStep(e,5)}
    else sayFb(e,'Not yet. Water = 30.00 − 22.90. Fresh fruit = 30.00 − 20.00. Wet basis uses the fresh mass.','bad');
   };
   return}
  sayFb(e,'That step is not next. Follow the checklist.','bad');
 }
 lab.onDrop=(item,zone)=>{
  if(item==='dish'&&zone==='scale')act('dish');
  else if(item==='banana'&&zone==='scale')act('sample');
  else sayFb(e,'Use the scale for this moisture test.','bad');
 };
 e.querySelector('#keys').onclick=ev=>{const k=ev.target.dataset.k;if(k)act(k)};
 await ctx.say('w1',ctx.r);
 return ()=>lab.dispose();
}

async function dryer(ctx){
 const lab=await boot(ctx,{fruit:'banana'});
 hideAll(lab,['tray','glove','knife']);
 lab.place('tray','board');lab.place('glove','home');lab.setSlices({count:8,mm:6,wet:1,fruit:'banana'});lab.setTemp(60);lab.setMass(500,1);lab.aim&&lab.aim('dryer');
 const steps=['Load the weighed tray','Set heat and slice size','Dry and weigh each hour','Stop at the endpoint'];
 const e=ctx.add('le',panel('Set the dryer and follow the drying curve',steps));
 let mm=6,temp=60,h=0,mass=500,pts=[[0,500]],rows=[['0 h','500.0 g','Fresh tray']],glove=0,hard=0;
 const thick=document.createElement('label');thick.className='moist';thick.innerHTML='Slice thickness <input id="mm" type="range" min="4" max="8" step="2" value="6"> <b>6 mm</b>';
 e.querySelector('.livegrid').before(thick);
 thick.querySelector('input').oninput=()=>{mm=+thick.querySelector('input').value;thick.querySelector('b').textContent=mm+' mm';lab.setSlices({mm,count:8,wet:1})};
 keys(e,[['glove','Put on the glove'],['dryer','Load the dryer'],['hour','Run 1 hour'],['scale','Weigh the tray'],['stop','Stop and check']]);
 lab.onDial=t=>{temp=t;lab.setTemp(t);e.querySelector('#tp').textContent=t+' °C'};
 e.querySelector('#tp').textContent='60 °C';e.querySelector('#rd').textContent='500.0 g';
 markStep(e,0);
 e.querySelector('#hint').onclick=()=>sayFb(e,'Turn the dial to about 60 °C. Wear the glove. Weigh after each hour. Stop near 174 g.');
 async function weigh(){
  lab.effect('fan',0);lab.place('tray','scale');e.querySelector('#rd').textContent='settling…';
  const pending=waitSettle(lab,mass);lab.setMass(mass,1);
  const g=await pending;e.querySelector('#rd').textContent=g.toFixed(1)+' g';
  const x=mass/145-1;e.querySelector('#mc').textContent=Math.round((mass-145)/mass*100)+'% water · aw '+awOf(x).toFixed(2);
  log(e,h+' h',g.toFixed(1)+' g','Weighed');rows.push([h+' h',g.toFixed(1)+' g','Weighed']);pts.push([h,g]);e.querySelector('#ch').innerHTML=chart(pts);
 }
 e.querySelector('#keys').onclick=async ev=>{
  const k=ev.target.dataset.k;if(!k)return;
  if(k==='glove'){glove=1;lab.effect('glove',1);sayFb(e,'Glove on.','good');return}
  if(k==='dryer'){if(!glove){sayFb(e,'Put the glove on before you load the dryer.','bad');return}lab.place('tray','dryer');lab.effect('fan',1);markStep(e,1);sayFb(e,'Tray loaded. Set the heat, then run one hour.');return}
  if(k==='hour'){
   if(!glove){sayFb(e,'Put the glove on first.','bad');return}
   h++;const x=Xat(temp,mm,h);mass=Math.round(145*(1+x)*10)/10;
   if(temp>=70)hard=1;
   lab.setSlices({wet:Math.max(0.15,(mass-145)/mass),hard,mm,count:8});lab.effect('fan',1);lab.place('tray','dryer');
   markStep(e,2);sayFb(e,hard?'The outside is hardening. Lower the heat.':'Hour '+h+' done. Weigh the tray.',hard?'bad':'');
   return;
  }
  if(k==='scale'){if(!h){sayFb(e,'Dry the tray first.','bad');return}await weigh();markStep(e,3);return}
  if(k==='stop'){
   if(!h){sayFb(e,'Dry the tray first.','bad');return}
   const x=mass/145-1;
   if(x>0.236){sayFb(e,'Still too wet. Water activity is about '+awOf(x).toFixed(2)+'. Mould can grow. Dry longer.','bad');return}
   if(hard||temp>=70){sayFb(e,'Case hardening. The outside is hard and the inside stayed wet. Lower the heat and dry a fresh tray.','bad');h=0;mass=500;hard=0;pts=[[0,500]];lab.setSlices({wet:1,hard:0,count:8,mm});return}
   sayFb(e,'Stopped at '+mass.toFixed(1)+' g. Water activity about '+awOf(x).toFixed(2)+'.','good');
   ctx.mark('sim1');ctx.nx.disabled=false;markStep(e,4);
  }
 };
 lab.onDrop=(item,zone)=>{if(item==='glove')e.querySelector('[data-k="glove"]').click();if(item==='tray'&&zone==='dryer')e.querySelector('[data-k="dryer"]').click();if(item==='tray'&&zone==='scale')e.querySelector('[data-k="scale"]').click()};
 e.querySelector('#ch').innerHTML=chart(pts);
 await ctx.say('x1',ctx.r);
 return ()=>lab.dispose();
}

async function mango(ctx){
 const lab=await boot(ctx,{fruit:'mango'});
 hideAll(lab,['mango','knife','tray','glove']);
 lab.place('mango','home');lab.place('tray','board');lab.place('glove','home');lab.setTemp(50);lab.setMass(500,0);lab.aim&&lab.aim('board');
 const steps=['Peel and slice the mango','Set air and heat','Dry and weigh','Take the tray out when ready'];
 const e=ctx.add('le',panel('Prepare and dry a mango tray',steps));
 e.querySelector('#rd').textContent='500 g';e.querySelector('#tp').textContent='50 °C';
 let peel=0,h=0,wet=0.83,mass=500,temp=50,air=1,mm=8,glove=0,pts=[],rows=[];
 const ctl=document.createElement('div');
 ctl.innerHTML='<label class="moist">Slice thickness <input id="mm" type="range" min="4" max="15" value="8"> <b>8 mm</b></label><label class="moist">Moving air <input id="ar" type="range" min="0" max="1" value="1"> <b>Moving</b></label>';
 e.querySelector('.livegrid').before(ctl);
 ctl.querySelector('#mm').oninput=()=>{mm=+ctl.querySelector('#mm').value;ctl.querySelector('#mm+b')||0;ctl.querySelectorAll('b')[0].textContent=mm+' mm'};
 ctl.querySelector('#ar').oninput=()=>{air=+ctl.querySelector('#ar').value;ctl.querySelectorAll('b')[1].textContent=air?'Moving':'Still'};
 keys(e,[['peel','Peel and slice'],['glove','Put on the glove'],['dryer','Load the dryer'],['hour','Run 1 hour'],['scale','Weigh the tray'],['stop','Take it out']]);
 lab.onDial=t=>{temp=t;lab.setTemp(t);e.querySelector('#tp').textContent=t+' °C'};
 markStep(e,0);
 const rate=()=>{let k=0.28;if(!peel)k*=0.25;if(!air)k*=0.45;if(temp<50)k*=0.6;if(temp>70)k*=1.15;k*=6/mm;return k};
 e.querySelector('#hint').onclick=()=>sayFb(e,'Skin keeps water in. Peel first. Keep the heat near 60 °C and the air moving.');
 e.querySelector('#keys').onclick=async ev=>{
  const k=ev.target.dataset.k;if(!k)return;
  if(k==='peel'){peel=1;lab.place('mango','hide');lab.setSlices({count:8,mm,wet:1,fruit:'mango'});lab.place('tray','board');markStep(e,1);sayFb(e,'Peeled and sliced. Skin is off, so the water can leave. Set the dial, then dry.','good');return}
  if(k==='glove'){glove=1;lab.effect('glove',1);sayFb(e,'Glove on.','good');return}
  if(k==='dryer'){if(!peel){sayFb(e,'Peel and slice before drying.','bad');return}if(!glove){sayFb(e,'Put the glove on before the hot dryer.','bad');return}lab.place('tray','dryer');lab.effect('fan',!!air);markStep(e,2);sayFb(e,'Tray loaded at '+temp+' °C.');return}
  if(k==='hour'){
   if(!peel){sayFb(e,'Peel and slice before drying.','bad');return}
   h++;wet=0.17+(wet-0.17)*Math.exp(-rate());mass=Math.round(500*(0.17/(1-wet)));
   lab.effect('fan',!!air);lab.setSlices({wet,count:8,mm,hard:temp>72?1:0,fruit:'mango'});lab.place('tray','dryer');
   sayFb(e,temp>72?'Too hot. A hard crust can trap water.':'Hour '+h+' done. Weigh the tray.',temp>72?'bad':'');return;
  }
  if(k==='scale'){
   if(!h){sayFb(e,'Dry for at least one hour.','bad');return}
   lab.place('tray','scale');const pending=waitSettle(lab,mass);lab.setMass(mass,0);const g=await pending;
   e.querySelector('#rd').textContent=g.toFixed(0)+' g';e.querySelector('#mc').textContent=Math.round(wet*100)+'% water';
   log(e,h+' h',g.toFixed(0)+' g',Math.round(wet*100)+'% water');pts.push([h,g]);rows.push([h+' h',g.toFixed(0)+' g','']);e.querySelector('#ch').innerHTML=chart(pts);
   markStep(e,3);sayFb(e,'Hour '+h+': '+mass+' g, '+Math.round(wet*100)+'% water.');return;
  }
  if(k==='stop'){
   if(wet>0.22){sayFb(e,'Still too wet to store. Keep drying.','bad');return}
   if(temp>72){sayFb(e,'Case hardening. Start a fresh tray at a lower heat.','bad');h=0;wet=0.83;mass=500;lab.setSlices({count:8,mm,wet:1,fruit:'mango'});return}
   sayFb(e,'Mango stopped at '+mass+' g and '+Math.round(wet*100)+'% water.','good');ctx.mark('sim');ctx.nx.disabled=false;markStep(e,4);
  }
 };
 lab.onDrop=(item,zone)=>{if(item==='mango'&&zone==='board')e.querySelector('[data-k="peel"]').click();if(item==='tray'&&zone==='dryer')e.querySelector('[data-k="dryer"]').click();if(item==='tray'&&zone==='scale')e.querySelector('[data-k="scale"]').click()};
 await ctx.say('si1',ctx.r);
 return ()=>lab.dispose();
}

async function fix(ctx){
 const lab=await boot(ctx,{fruit:'banana'});
 hideAll(lab,['tray','glove']);
 lab.place('tray','board');lab.setTemp(40);lab.setSlices({count:6,mm:15,wet:1,fruit:'banana'});lab.effect('fan',0);lab.effect('cover',1);lab.effect('door',1);lab.setMass(500,1);lab.aim&&lab.aim('dryer');
 const steps=['Read the fault on the tray','Change heat, air or slice size','Dry and check the time'];
 const e=ctx.add('le',panel('Fix the slow tray',steps));
 let heat=40,mm=15,air=0,hours=28;
 const ctl=document.createElement('div');
 ctl.innerHTML='<label class="moist">Air moving <input id="ar" type="range" min="0" max="1" value="0"> <b>Covered</b></label><label class="moist">Slice size <input id="sz" type="range" min="5" max="15" value="15"> <b>15 mm</b></label>';
 e.querySelector('.livegrid').before(ctl);
 keys(e,[['look','Look at the tray'],['dry','Dry this tray']]);
 function model(){
  heat=lab.temp||heat;air=+ctl.querySelector('#ar').value;mm=+ctl.querySelector('#sz').value;
  ctl.querySelectorAll('b')[0].textContent=air?'Moving':'Covered';ctl.querySelectorAll('b')[1].textContent=mm+' mm';
  let t=8;if(heat<50)t*=1.8;else if(heat>68)t*=0.7;if(!air)t*=2;t*=mm/5;hours=Math.round(t);
  lab.setTemp(heat);lab.setSlices({count:mm>10?6:8,mm,wet:1});lab.effect('fan',!!air);lab.effect('cover',!air);
  e.querySelector('#tp').textContent=heat+' °C';
  sayFb(e,heat>68?'Too hot. The outside will go hard and trap water.':hours+' hours with these settings.',heat>68?'bad':'');
 }
 lab.onDial=t=>{heat=t;model()};
 ctl.oninput=model;
 markStep(e,0);
 e.querySelector('#rd').textContent='500.0 g';e.querySelector('#tp').textContent='40 °C';
 sayFb(e,'Too cool, covered, and thick. About 28 hours.');
 e.querySelector('#hint').onclick=()=>sayFb(e,'Turn the dial toward 60 °C, open the air, and use thinner slices. Change one thing at a time if you can.');
 e.querySelector('#keys').onclick=ev=>{
  const k=ev.target.dataset.k;if(!k)return;
  if(k==='look'){markStep(e,1);sayFb(e,'The tray is at 40 °C, the cover is on, and the slices are 15 mm. That is why it is slow.');return}
  if(k==='dry'){
   model();
   if(heat>68){sayFb(e,'Too hot: hard outside, wet inside. Lower the heat.','bad');lab.setSlices({hard:1,count:8,mm,wet:0.6});return}
   if(hours<=10&&air&&mm<=6&&heat>=55&&heat<=65){sayFb(e,hours+' hours. Warm heat, moving air and thin slices.','good');ctx.nx.disabled=false;markStep(e,3);lab.effect('fan',1);lab.setSlices({wet:0.25,count:8,mm,hard:0})}
   else sayFb(e,'Still '+hours+' hours. Change one thing and watch the time.','bad');
  }
 };
 lab.onDrop=(item,zone)=>{if(item==='tray'&&zone==='dryer')e.querySelector('[data-k="look"]').click()};
 await ctx.say('tt1',ctx.r);
 return ()=>lab.dispose();
}

window.FDLabs={fruit,moisture,dryer,mango,fix,Xat};
})();
