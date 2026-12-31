/* Do-it labs: the learner works the bench. Readings come from the model, and Next stays shut until the record is complete. */
'use strict';
const HL={};

function hlSave(t,R){S.home[t]=R;save()}
function hlNote(c,msg,ok){$$('.fb',c).forEach(z=>z.remove());el('div','fb'+(ok?' ok':''),msg,c)}
function hlBtn(label,p,alt){const b=el('button','btn'+(alt?' alt':''),label,p);b.type='button';return b}

async function home(t){
 await quick(t+'h');
 Main.className='';
 await LabRuns.doit(t);
}

/* ---------- 1.1 spread: fill, lift, wait, measure, three runs of jam and of jelly ---------- */
HL['1.1']=async()=>{
 panel('Spread test');
 const R=S.home['1.1']&&S.home['1.1'].runs?S.home['1.1']:{runs:{Jam:[],Jelly:[]}};
 const order=['Jam','Jam','Jam','Jelly','Jelly','Jelly'];
 pic('h1');
 await say('ha');
 await next();
 for(let i=0;i<order.length;i++){
  const kind=order[i], run=R.runs[kind].length+1;
  if(R.runs[kind].length>=3) continue;
  await spreadRun(kind,run,R);
 }
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 const range=a=>Math.max(...a)-Math.min(...a);
 R.meanJam=r1(mean(R.runs.Jam),2); R.meanJel=r1(mean(R.runs.Jelly),2);
 R.rangeJam=r1(range(R.runs.Jam),2); R.rangeJel=r1(range(R.runs.Jelly),2);
 hlSave('1.1',R);
 const c=box(`<h3>Your six runs</h3><p>Jam mean ${f1(R.meanJam,2)} cm, range ${f1(R.rangeJam,2)} cm.<br>Jelly mean ${f1(R.meanJel,2)} cm, range ${f1(R.rangeJel,2)} cm.</p>`);
 await ask({t:'Jam mean',p:'Add the three jam means, then divide by 3.',u:'cm',a:R.meanJam,tol:.06,h:'Add the three jam readings, then divide by 3.',w:`Mean = ${f1(R.meanJam,2)} cm.`});
 note('Saved in your lab record.',1);
 await say('hs');
 await next();
};

async function spreadRun(kind,run,R){
 let filled=0, lifted=0, waited=0, w=0, h=0;
 const draw=()=>{
  const blob=lifted? (kind==='Jam'? 150+filled*8 : 78) : 46;
  const col=kind==='Jam'?'#c43b45':'#e7a15a';
  sheet(`<rect width="480" height="270" fill="#f7f1e8"/>
   <ellipse cx="240" cy="168" rx="150" ry="78" fill="#fff" stroke="#d9c3b0" stroke-width="2"/>
   <ellipse cx="240" cy="168" rx="${blob*0.55}" ry="${blob*0.28}" fill="${col}" opacity=".92"/>
   ${lifted?'':`<ellipse cx="240" cy="150" rx="52" ry="22" fill="none" stroke="#8e1b2b" stroke-width="6"/>`}
   ${tx(240,36,kind+' · run '+run,18)}
   ${tx(240,250,lifted?(waited?'Spread settled. Measure both ways.':'Ring lifted. Wait 30 seconds.'):(filled?'Ring filled level.':'Place the ring, then fill it level.'),14,'middle','#3b2327',500)}`);
 };
 draw();
 const c=box(`<h3>${kind}, run ${run}</h3><p>Fill the ring level, lift it, wait, then measure.</p>`);
 const row=el('div','row','',c);
 const bFill=hlBtn('Fill level',row,1), bLift=hlBtn('Lift ring',row,1), bWait=hlBtn('Wait 30 s',row,1);
 bLift.disabled=bWait.disabled=true;
 await P(r=>{
  bFill.onclick=()=>{filled=1;bFill.disabled=true;bLift.disabled=false;draw();hlNote(c,'The ring is full and level.',1)};
  bLift.onclick=()=>{
   if(!filled){hlNote(c,'Fill the ring before you lift it.');return}
   lifted=1;bLift.disabled=true;bWait.disabled=false;draw();
  };
  bWait.onclick=async()=>{
   bWait.disabled=true;hlNote(c,'Thirty seconds…');
   await wait(900);waited=1;draw();
   const base=kind==='Jam'?rnd(7.1,8.4):rnd(4.6,5.6);
   w=r1(base,1); h=r1(base+rnd(-.4,.4),1);
   r();
  };
 });
 const a=await ask({t:'Left to right',u:'cm',a:w,tol:.15,h:'Read the spread from the left edge to the right edge.',w:`This run is ${f1(w)} cm across.`});
 const b=await ask({t:'Front to back',u:'cm',a:h,tol:.15,h:'Read the spread from the near edge to the far edge.',w:`This run is ${f1(h)} cm deep.`});
 const m=r1((a+b)/2,2);
 const got=await ask({t:'Mean of this run',p:`${f1(a)} cm and ${f1(b)} cm`,u:'cm',a:m,tol:.06,h:'Add the two readings, then divide by 2.',w:`(${f1(a)} + ${f1(b)}) ÷ 2 = ${f1(m,2)}`});
 R.runs[kind].push(got); hlSave('1.1',R);
 rec(kind+' run '+run,f1(got,2),' cm');
}

/* ---------- 1.2 yield: weigh, sort, weigh rejects, wash, cut, trim, weigh, three lots ---------- */
HL['1.2']=async()=>{
 panel('Yield test');
 const R=S.home['1.2']&&S.home['1.2'].lots?S.home['1.2']:{lots:[]};
 pic('h2');
 await say('hb');
 await next();
 while(R.lots.length<3) await yieldLot(R.lots.length+1,R);
 const c=box('<h3>Three lots</h3><p>'+R.lots.map((L,i)=>`Lot ${i+1}: yield ${f1(L.y,1)}%`).join('<br>')+'</p>');
 note('The three yields are in your lab record.',1);
 await next();
};

async function yieldLot(n,R){
 const fruit=[
  {id:1,g:168,bad:0,why:''},{id:2,g:154,bad:1,why:'mould'},{id:3,g:181,bad:0,why:''},
  {id:4,g:149,bad:1,why:'bruise'},{id:5,g:173,bad:0,why:''},{id:6,g:160,bad:1,why:'hard and green'}
 ];
 /* each lot shifts the weights a little so the three yields are not copies */
 fruit.forEach(f=>f.g=f.g+n*3);
 let weighed=0, sorted=0, rejW=0, washed=0, cut=0, trimmed=0, trimW=0;
 const whole=fruit.reduce((s,f)=>s+f.g,0);
 const badG=fruit.filter(f=>f.bad).reduce((s,f)=>s+f.g,0);
 const goodG=whole-badG;
 const draw=(grams,msg)=>{
  pic('bal_bare');
  lcd(D.spots.balBare||D.spots.bal, grams==null?'—':f1(grams,0)+' g');
  const lab=el('div','cnt',msg,Lay);
  lab.style.fontSize='16px';
 };
 draw(null,'Lot '+n);
 const c=box(`<h3>Lot ${n} of 3</h3><p>Weigh the fruit, sort out rejects, then trim and weigh again.</p>`);
 const row=el('div','row','',c);
 const steps=[
  ['Weigh all fruit',()=>{weighed=1;draw(whole,'Whole '+whole+' g');hlNote(c,'Whole fruit: '+whole+' g.',1)}],
  ['Sort rejects',()=>{
   if(!weighed){hlNote(c,'Weigh the fruit before you sort it.');return}
   sorted=1;draw(whole,'Sorted');
   hlNote(c,'Reject mould, dark bruises and hard green fruit. Three fruits are out.',1);
  }],
  ['Weigh rejects',()=>{
   if(!sorted){hlNote(c,'Sort the fruit before you weigh the rejects.');return}
   rejW=badG;draw(rejW,'Rejects '+rejW+' g');hlNote(c,'Rejected fruit: '+rejW+' g.',1);
  }],
  ['Wash good fruit',()=>{
   if(!rejW){hlNote(c,'Weigh the rejects first.');return}
   washed=1;hlNote(c,'Good fruit washed. Cut away from your fingers.',1);
  }],
  ['Trim and weigh',()=>{
   if(!washed){hlNote(c,'Wash the good fruit before you cut it.');return}
   cut=1;trimmed=1;
   trimW=Math.round(goodG*(0.76+n*0.01));
   draw(trimW,'Trimmed '+trimW+' g');
   hlNote(c,'Trimmed flesh: '+trimW+' g. Seeds and damaged parts are out.',1);
  }]
 ];
 const buttons=steps.map(([label])=>hlBtn(label,row,1));
 await P(r=>{
  let i=0;
  const arm=()=>buttons.forEach((b,j)=>b.disabled=j!==i);
  arm();
  buttons.forEach((b,j)=>b.onclick=()=>{
   if(j!==i)return;
   steps[j][1]();
   if((j===0&&!weighed)||(j===1&&!sorted)||(j===2&&!rejW)||(j===3&&!washed)||(j===4&&!trimmed))return;
   b.disabled=true;i++;
   if(i===steps.length)r(); else arm();
  });
 });
 const y=r1(trimW/goodG*100,1);
 const typed=await ask({t:'Yield of lot '+n,p:`${trimW} g trimmed from ${goodG} g of good fruit`,u:'%',a:y,tol:.6,h:'Trimmed weight ÷ good fruit weight × 100.',w:`${trimW} ÷ ${goodG} × 100 = ${f1(y)}`});
 R.lots.push({n,whole,rej:badG,good:goodG,trim:trimW,y:typed});
 hlSave('1.2',R);
 rec('Lot '+n+' yield',f1(typed,1),' %');
}

/* ---------- 1.3 flow: chill, dose, tilt, time, three runs of three spreads ---------- */
HL['1.3']=async()=>{
 panel('Flow test');
 const R=S.home['1.3']&&S.home['1.3'].runs?S.home['1.3']:{runs:{A:[],B:[],C:[]},chill:0};
 const names={A:'Firm jelly',B:'Soft jam',C:'Thin syrup'};
 pic('h3');
 await say('hc');
 await next();
 if(!R.chill){
  const c=box('<h3>Chill</h3><p>The jars and plates need one hour in the fridge. This bench uses a short chill clock.</p>');
  const b=hlBtn('Start the chill',c);
  await P(r=>b.onclick=async()=>{b.disabled=true;hlNote(c,'Chilling…');await wait(800);R.chill=1;hlSave('1.3',R);hlNote(c,'Jars and plates are cold.',1);r()});
 }
 for(const k of ['A','B','C']){
  while(R.runs[k].length<3) await flowRun(k,names[k],R);
 }
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
 R.mean={A:r1(mean(R.runs.A),1),B:r1(mean(R.runs.B),1),C:r1(mean(R.runs.C),1)};
 hlSave('1.3',R);
 box(`<h3>Mean flow time</h3><p>Firm jelly ${f1(R.mean.A,1)} s<br>Soft jam ${f1(R.mean.B,1)} s<br>Thin syrup ${f1(R.mean.C,1)} s</p><small>A spread that never reaches the line is recorded as 60 s.</small>`);
 note('Saved in your lab record.',1);
 await next();
};

async function flowRun(k,name,R){
 const run=R.runs[k].length+1;
 /* firm jelly stops short; jam is slow; syrup is quick. Small run noise, capped at 60. */
 const raw=k==='A'?rnd(60,60):k==='B'?rnd(18,26):rnd(6,9);
 const secs=Math.min(60,r1(raw+(run-2)*0.3,1));
 let dosed=0, tilted=0;
 const draw=(p)=>{
  const y=40+p*150;
  sheet(`<rect width="480" height="270" fill="#f4efe8"/>
   <rect x="150" y="28" width="180" height="214" rx="8" fill="#fff" stroke="#d9c3b0"/>
   <path d="M170 190 H310" stroke="#b3202e" stroke-width="2"/>
   ${tx(318,194,'5 cm',12,'start','#b3202e')}
   <circle cx="240" cy="${tilted?y:48}" r="16" fill="${k==='A'?'#e7a15a':k==='B'?'#c43b45':'#e07a3a'}"/>
   ${tx(240,18,name+' · run '+run,16)}`);
 };
 draw(0);
 const c=box(`<h3>${name}, run ${run}</h3><p>Place one teaspoon, tilt the plate, and time the flow to the 5 cm line.</p>`);
 const row=el('div','row','',c);
 const bDose=hlBtn('Place teaspoon',row,1), bTilt=hlBtn('Tilt and time',row);
 bTilt.disabled=true;
 await P(r=>{
  bDose.onclick=()=>{dosed=1;bDose.disabled=true;bTilt.disabled=false;draw(0);hlNote(c,'Teaspoon placed at the top.',1)};
  bTilt.onclick=async()=>{
   if(!dosed){hlNote(c,'Place the teaspoon first.');return}
   bTilt.disabled=true;tilted=1;
   const reach=secs>=60?0.72:1;
   for(let p=0;p<=reach;p+=0.08){draw(p);await wait(40)}
   hlNote(c,secs>=60?'The jelly never reached the line. Record 60 s.':'The spread reached the line.',secs<60);
   r();
  };
 });
 const typed=await ask({t:'Time to the line',p:secs>=60?'It did not arrive.':'Read the clock.',u:'s',a:secs,tol:.15,h:secs>=60?'If it never reaches the line, write 60.':'Type the seconds on the clock.',w:`Record ${f1(secs,1)} s.`});
 R.runs[k].push(typed); hlSave('1.3',R);
 rec(name+' run '+run,f1(typed,1),' s');
}
