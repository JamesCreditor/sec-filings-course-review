'use strict';
(()=>{
const $=q=>document.querySelector(q),st=$('#stage'),cam=$('#cam'),ui=$('#ui'),cap=$('#cap'),nx=$('#next'),bk=$('#back'),M=D.modules;
const REVIEW=new URLSearchParams(location.search).get('review')==='1';
const KEY='fd-m1';
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(16)};
const I={lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',tick:'<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>'};
let cur=null,lockWhy='';
const box=$('#fit');let ph=false,ls=false,VW=0,VH=0,hp=0,kind='pic',vw=null,capn=0,after=[];
const HP={cover:.43,goals:.5,path:.46,mod:.33,topic:.5,gate:.30,task:.33,about:.52,les:.46,l2:.42,l3:.46,ws:.46,test:.32,map:.2,locked:.28,anim:.66,ar:.46,vr:.64};
const capPx=()=>{const w=(ls?VW*.42-48:VW-40);return capn?Math.ceil(capn*8/w)*21:0};
const lay=()=>{if(!ph)return;const c=capPx();st.style.setProperty('--hp',hp+'px');st.style.setProperty('--cap',c+'px');st.style.setProperty('--fb',(kind==='cover'?16:ls?70:76+(c?c+10:0))+'px');vw&&vw();after.forEach(f=>f())};
const fitp=()=>{if(!ph||ls||(kind!=='pic'&&kind!=='cover'))return;const e=[...ui.children].find(x=>x.classList.contains('pan')&&!x.classList.contains('out'));if(!e)return;const o=e.scrollHeight-e.clientHeight;const hero=cur&&(cur.startsWith('anim')||cur.startsWith('vr'));const floor=hero?Math.round(VH*0.60):(document.querySelector('.pc.bench')?260:72);if(o>0&&hp>floor){hp=Math.max(floor,hp-o);lay()}};
const mode=(k,nm)=>{if(!ph)return;kind=k;st.dataset.k=k;hp=Math.round(VH*(HP[nm]||.36));lay()};
const fit=()=>{const w=box.clientWidth||innerWidth,h=box.clientHeight||innerHeight;if(!w||!h){setTimeout(fit,120);return}
 const p=(w<h&&w<900)||w<700||h<450,was=ph;VW=w;VH=h;ph=p;const l=p&&w>h,wl=ls;ls=l;document.body.classList.toggle('ph',p);document.body.classList.toggle('ls',l);document.body.classList.toggle('short',p&&h<600);
 if(p){st.style.width=w+'px';st.style.height=h+'px';st.style.transform='none';st.style.left=st.style.top='0'}
 else{st.style.width='1280px';st.style.height='720px';st.style.left=(w-1280)/2+'px';st.style.top=(h-720)/2+'px';st.style.transform=`scale(${Math.min(w/1280,h/720)})`}
 if(cur&&(was!==p||wl!==l))show(cur);else if(p&&cur){mode(kind,cur.split('.')[0]);fitp()}};
const mk=(c,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;return e};
const box4=(e,x,y,w,h)=>Object.assign(e.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
const PL=()=>ph?(ls?[0,0,VW*.42,VH]:[0,0,VW,hp]):[0,64,600,568];
const isl={},gate={},hit={};let arr=['strip',0];
const SP=n=>[40+202*(n-1),278-27*(n-1),190,330+27*(n-1)];
for(let n=1;n<=6;n++){const e=mk('isl off',`<img src="img/i${n}.webp" alt="" draggable="false"><span class="lb"><b>${n<6?n:I.lock}</b><i>${n<6?M[n-1].name:'Final assignment'}</i></span>`);cam.append(e);isl[n]=e;
 if(n<5){const g=mk('gate',I.lock);cam.append(g);gate[n]=g}
 const b=document.createElement('button');b.className='hit';b.disabled=true;b.setAttribute('aria-label',n<6?`Module ${n}: ${M[n-1].name}`:'Final assignment');box4(b,...SP(n));b.onclick=()=>hit.on&&hit.on(n);hit[n]=b;cam.append(b)}
const place=()=>{const[x,y,w,h]=PL(),[t,k]=arr;cam.dataset.a=t;for(let n=1;n<=6;n++){const e=isl[n];
  if(t==='strip')box4(e,...SP(n));else if(t==='row')n===k?box4(e,56*(k-1),y,520,h):box4(e,n<k?56*(n-1):1280-56*(7-n),y,54,h);
  else if(n===k)box4(e,x,y,w,h);e.classList.toggle('mx',t!=='strip'&&n===k)}
 for(let n=1;n<5;n++){const g=gate[n];const[a,b2,c]=SP(n);g.style.left=a+c+6+'px';g.style.top='470px'}};
const set=(t,k)=>{arr=[t,k];vw=place;place()};
const world=(o={})=>{for(let n=1;n<=6;n++){isl[n].classList.toggle('off',!(o.lit||[1]).includes(n));isl[n].classList.toggle('gone',!!o.only&&!o.only.includes(n));hit[n].disabled=true}hit.on=null;cam.style.opacity=o.hide?0:1};
const cl=$('#close'),ci=cl.querySelectorAll('img');let cw=0;
const pre={};const load=s=>pre[s]||(pre[s]=new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>r();i.src=s}));
const close=async k=>{if(!k){cl.classList.remove('on');return}const s=`img/c${k}.webp`;await Promise.race([load(s),new Promise(r=>setTimeout(r,2500))]);cw^=1;ci[cw].src=s;ci[cw].classList.add('on');ci[1-cw].classList.remove('on');cl.classList.add('on')};
const au=new Audio;au.preload='auto';let run=0,snd=true;
const wait=(ms,r)=>new Promise((ok,no)=>setTimeout(()=>r===run?ok():no('x'),ms));
const VV='18',AB={};
const get=k=>AB[k]||(AB[k]=fetch(`a/${k}.mp3?v=${VV}`).then(q=>{if(!q.ok)throw 0;return q.blob()}).then(b=>URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete AB[k];throw e}));
const unlockAudio=()=>{removeEventListener('click',unlockAudio,true);removeEventListener('keydown',unlockAudio,true);if(au.src)return;au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';const p=au.play();p&&p.catch(()=>{})};
addEventListener('click',unlockAudio,true);addEventListener('keydown',unlockAudio,true);
const say=(k,r)=>new Promise(async(ok,no)=>{if(!D.a[k]){ok();return}const[d,t]=D.a[k];if(r!==run)return no('x');au.onended=au.onerror=null;au.pause();cap.innerHTML=`<span>${t}</span>`;capn=t.length;if(ph)lay();
 const late=new Promise(q=>setTimeout(q,12000)),u=await Promise.race([get(k).catch(()=>0),late]);if(r!==run)return no('x');
 let done=0;const fin=()=>{if(done)return;done=1;r===run?setTimeout(()=>r===run?ok():no('x'),180):no('x')};
 au.muted=!snd;au.onended=fin;au.onerror=()=>setTimeout(fin,Math.min(4000,d*1000));au.src=u||`a/${k}.mp3?v=${VV}`;const p=au.play();p&&p.catch(()=>setTimeout(fin,Math.min(3500,d*1000)));setTimeout(()=>{if(!done&&au.paused)fin()},Math.max(2500,d*1000+800))});
const hush=()=>{run++;au.onended=au.onerror=null;au.pause();cap.innerHTML=''};
$('#snd').onclick=()=>{snd=!snd;au.muted=!snd;const lv=$('#lv');if(lv)lv.muted=!snd;const b=$('#snd');b.classList.toggle('off',!snd);b.setAttribute('aria-label',snd?'Sound on':'Sound off')};
const blank=()=>({t1:0,t2:0,t3:0,wb:0,sim:0,lab:0,test:0,seen:[]});
let prog=blank();
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object')prog=Object.assign(blank(),s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
const mark=(k)=>{prog[k]=1;if(!prog.seen.includes(k))prog.seen.push(k);save()};
const topicOpen=n=>REVIEW||n===1||(n===2&&prog.t1)||(n===3&&prog.t2);
const afterTopics=()=>REVIEW||prog.t3;
function gateFor(id){
 if(REVIEW||!id)return '';
 const [k,a,b]=id.split('.');
 if((k==='topic'&&+a===1&&+b===2)||k==='l2'||((k==='anim'||k==='ar'||k==='vr')&&+a===2))return prog.t1?'':'Topic 2 opens after you finish Topic 1.';
 if((k==='topic'&&+a===1&&+b===3)||k==='l3'||((k==='anim'||k==='ar'||k==='vr')&&+a===3))return prog.t2?'':'Topic 3 opens after you finish Topic 2.';
 if(k==='ws'||k==='steps')return prog.t3?'':'The workbook, simulation and lab open after all three topics.';
 if(k==='test'||k==='gate')return prog.t3?'':'The module test opens after all three topics are finished.';
 if(k==='mod'&&+a>1)return 'This module is not open yet. Finish Module 1 first.';
 return '';
}
const add=(c,h)=>{const pan=/\b(cov|mo|gl|mi|pn|tp|gp|two|mt|vm|sl|le|mapv|lockv)\b/.test(c);const e=mk(c+(pan?' pan':'')+' in',h);ui.append(e);if(ph&&pan){fitp();requestAnimationFrame(fitp)}return e};
const clear=()=>{[...ui.children].forEach(e=>{e.classList.remove('in');e.classList.add('out');setTimeout(()=>e.remove(),280)})};
const crumb=(...a)=>{$('#crumb').innerHTML=a.map((x,i)=>i<a.length-1?`<span>${x}</span><s>›</s>`:`<b>${x}</b>`).join('')};
const next=t=>{nx.firstElementChild.textContent=t};
const S={};
const pic=(c,h='')=>{const e=mk('pc '+c,h);ui.append(e);const f=()=>{const[x,y,w,h]=PL();box4(e,x,y,w,h)};f();after.push(f);return e};
function nav(id){
 const [k,a,b]=id.split('.'),n=+a,t=+b;
 if(id==='locked')return['map','map','Course map'];
 if(k==='les')return[n===1?'topic.1.1':`les.${n-1}`,n<6?`les.${n+1}`:'topic.1.2',n<6?'Next':'Topic 2'];
 if(k==='l2'||k==='l3'){const q=+k[1];return[n===1?`topic.1.${q}`:`${k}.${n-1}`,n<5?`${k}.${n+1}`:q<3?'topic.1.3':'steps.1',n<5?'Next':q<3?'Topic 3':'All steps']}
 if(k==='ws')return[n===1?'steps.1':`ws.${n-1}`,n<3?`ws.${n+1}`:'test.1',['','Simulation','Lab','Module test'][n]];
 if(k==='test')return['ws.3','gate.1','The gate'];
 switch(k){
  case'cover':return[null,null];case'about':return['cover','goals'];case'goals':return['about','path','The path'];case'path':return['goals','map','Course map'];
  case'mod':return['map',n===1?'topic.1.1':'map',n===1?'Topic 1':'Course map'];
  case'topic':return[`mod.${n}`,n===1&&t===1?'les.1':n===1&&t===2?'l2.1':'l3.1',`Start Topic ${t}`];
  case'anim':case'ar':case'vr':return[`topic.1.${n}`,`topic.1.${n}`,'Back to topic'];
  case'steps':return['l3.5','ws.1','Workbook'];
  case'gate':return['test.1','map','Course map'];case'task':return['map',null];case'end':return['map',null];case'map':return[null,null];
  default:return['map',null]}
}
const HOLD=new Set(['les.2','les.3','les.5','l2.2','l2.3','l2.4','l3.2','l3.3','l3.4','ws.2','ws.3','test.1']);
let drop=null;
async function show(id){
 after=[];capn=0;hush();if(drop){try{drop()}catch(e){}drop=null}const r=run;const why=gateFor(id);lockWhy=why;if(why)id='locked';
 cur=id;clear();const flow=nav(id);nx.disabled=HOLD.has(id);nx.style.visibility=flow[1]?'':'hidden';bk.style.visibility=flow[0]?'':'hidden';next(flow[2]||'Next');
 const cover=id==='cover';$('#bar').style.opacity=cover?0:1;$('#bar').style.pointerEvents=cover?'none':'';$('#foot').style.opacity=cover?0:1;$('#foot').style.pointerEvents=cover?'none':'';
 if(!['goals','topic'].includes(id.split('.')[0]))close(null);st.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});
 st.dataset.s=id;mode({map:'list',steps:'list',end:'list',cover:'cover',locked:'list'}[id.split('.')[0]]||'pic',id.split('.')[0]);
 try{const ret=await (S[id.split('.')[0]]||S.locked)(r,+id.split('.')[1],+id.split('.')[2]);if(typeof ret==='function')drop=ret}catch(e){if(e!=='x')console.error(e)}
}
nx.onclick=()=>{const f=nav(cur);f[1]&&show(f[1])};bk.onclick=()=>{const f=nav(cur);f[0]&&show(f[0])};$('#home').onclick=()=>show('map');
const sheet=(u,t)=>{const o=mk('shv',`<div class="shb"><b>${t}</b><button class="big" id="shx">Close</button></div><iframe src="${u}" title="${t}"></iframe>`);document.body.append(o);o.querySelector('#shx').onclick=()=>o.remove();return o};
const guide=()=>sheet('Course_Guide.html','Course guide');
function shuffle(a){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
async function ask(r,q,head){
 const opts=shuffle(q.o);const e=add('le',`<em>${head}</em><h2>${q.q}</h2><div class="op">${opts.map((t,j)=>`<button data-j="${j}"><i>${'ABC'[j]}</i>${t}</button>`).join('')}</div><p class="fb" role="status"></p>`);
 const bt=[...e.querySelectorAll('button')],fb=e.querySelector('.fb');
 await new Promise(ok=>bt.forEach(b=>b.onclick=()=>{if(r!==run)return;const right=hash(b.textContent.replace(/^[ABC]/,''))===q.k||hash(opts[+b.dataset.j])===q.k;
  if(right){bt.forEach(x=>x.disabled=true);b.classList.add('ok');fb.className='fb good';fb.textContent=q.y||'Yes, that is right.';fitp();ok()}
  else{b.classList.add('no');fb.className='fb bad';fb.textContent='Hint: '+(q.h||'Look at the fruit and the air again.');fitp()}}));
 await wait(900,r);return e;
}
const X0=2.45,SOL=145,TGT=174;
const KX={'50,4':[1.21e-4,.1266],'50,6':[7.94e-5,.1439],'50,8':[4.99e-5,.0858],'60,4':[1.42e-4,.0934],'60,6':[1.05e-4,.1136],'60,8':[7.60e-5,.1369],'70,4':[2.06e-4,.1126],'70,6':[1.31e-4,.1112],'70,8':[9.28e-5,.0956]};
const Xat=(t,mm,h)=>{const key=t+','+mm;const row=KX[key]||KX['60,6'];const[k,e]=row;return e+(X0-e)*Math.exp(-k*3600*h)};
const ISO=[[.011,.069],[.018,.112],[.045,.223],[.063,.324],[.099,.439],[.129,.526],[.223,.635],[.327,.756],[.737,.835],[1.734,.9],[2.45,.98]];
const aw=x=>{for(let i=1;i<ISO.length;i++)if(x<=ISO[i][0]){const[a,p]=ISO[i-1],[b,q]=ISO[i];return p+(q-p)*(x-a)/(b-a)}return .98};
const calc=s=>{s=String(s).replace(/,/g,'.').replace(/[×x]/g,'*').replace(/÷/g,'/').replace(/[^0-9.+\-*/()]/g,'');let i=0;const at=()=>{if(s[i]==='('){i++;const v=ex();if(s[i]===')')i++;return v}if(s[i]==='-'){i++;return-at()}let j=i;while(/[0-9.]/.test(s[i]||''))i++;return i>j?parseFloat(s.slice(j,i)):NaN},te=()=>{let v=at();while(s[i]==='*'||s[i]==='/'){const o=s[i++],w=at();v=o==='*'?v*w:v/w}return v},ex=()=>{let v=te();while(s[i]==='+'||s[i]==='-'){const o=s[i++],w=te();v=o==='+'?v+w:v-w}return v};const v=ex();return i===s.length?v:NaN};
function chart(runs,mx){const w=ph?(ls?VW*.5:VW-36):540,h=ph?140:210,L=42,B=28,T=16,R=12,my=500,X=v=>L+(w-L-R)*v/mx,Y=v=>T+(h-T-B)*(1-v/my);
 let s=`<svg class="ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="Drying curve, tray mass against time">`;
 [0,250,500].forEach(v=>s+=`<path d="M${L} ${Y(v)}H${w-R}" stroke="#e3e9e4"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" fill="#55625c" font-size="12">${v}</text>`);
 s+=`<path d="M${L} ${Y(TGT)}H${w-R}" stroke="#8f5200" stroke-dasharray="6 4"/><text x="${L+6}" y="${Y(TGT)-4}" fill="#8f5200" font-size="12">Target ${TGT} g</text>`;
 runs.forEach(rn=>{const p=rn.p.map(([a,b])=>X(a).toFixed(1)+' '+Y(b).toFixed(1));s+=`<path d="M${p.join('L')}" fill="none" stroke="${rn.c}" stroke-width="3"/>`});
 return s+'</svg>'}
function bench(kind){
 const e=pic('bench','');
 e.innerHTML=`<div class="labscene" data-kind="${kind}">
  <svg viewBox="0 0 600 568" role="img" aria-label="Virtual drying bench">
   <rect width="600" height="568" fill="#e7eee8"/>
   <rect x="0" y="390" width="600" height="178" fill="#d5c2a4"/>
   <g class="dryer"><rect x="330" y="70" width="230" height="250" rx="16" fill="#f7f4ee" stroke="#14503f" stroke-width="4"/><rect class="door" x="348" y="92" width="194" height="170" rx="8" fill="#d7ebe3"/><circle class="dial" cx="445" cy="292" r="16" fill="#f2a51f"/><text x="445" y="150" text-anchor="middle" font-size="22" fill="#14503f" class="dtemp">60 °C</text><g class="fan" opacity=".85"><path d="M430 188c18-16 36 8 18 22-22 8-36-12-18-22z" fill="#14503f"/></g></g>
   <g class="scale"><rect x="36" y="300" width="250" height="150" rx="14" fill="#f4f6f4" stroke="#9fb3a8"/><ellipse cx="161" cy="318" rx="78" ry="16" fill="#cfd8d2"/><rect x="78" y="392" width="166" height="36" rx="6" fill="#10201a"/><text class="lcd" x="161" y="417" text-anchor="middle" fill="#d7ffe8" font-size="22">0.00 g</text></g>
   <g class="trayg"><rect x="70" y="150" width="220" height="120" rx="8" fill="#c5d0c8"/><g class="slices"></g></g>
   <g class="steam" opacity="0"><path d="M150 140c0-18 16-18 16-36" stroke="#fff" stroke-width="4" fill="none"/><path d="M190 140c0-18 16-18 16-36" stroke="#fff" stroke-width="4" fill="none"/></g>
  </svg>
  <p class="live" aria-live="polite"></p>
 </div>`;
 const root=e.querySelector('.labscene'),slices=root.querySelector('.slices');
 const drawSlices=(n,wet)=>{slices.innerHTML='';for(let i=0;i<n;i++){const x=86+(i%5)*38,y=168+Math.floor(i/5)*36;slices.insertAdjacentHTML('beforeend',`<ellipse cx="${x}" cy="${y}" rx="16" ry="12" fill="${wet?'#f0d27a':'#c9842a'}"/>`)}};
 drawSlices(10,1);
 return {root,setMass(t){root.querySelector('.lcd').textContent=t},setTemp(t){root.querySelector('.dtemp').textContent=t+' °C'},steam(on){root.querySelector('.steam').style.opacity=on?1:0},dryLook(f){drawSlices(10,f)},say(t){root.querySelector('.live').textContent=t}}
}
S.cover=async r=>{world({hide:1});const tr=mk('film in',`<video src="img/film.mp4?v=${VV}" poster="img/film.webp" muted loop playsinline autoplay preload="auto" aria-label="Banana slices drying on a tray in the sun"><track kind="captions" src="img/film.vtt" srclang="en" label="English" default></video><i class="pl">Fruit drying in the sun</i>`);ui.append(tr);const v=tr.querySelector('video');v.muted=true;v.play&&v.play().catch(()=>{});if(ph){const f=()=>{const[x,y,w,h]=PL();box4(tr,x,y,w,h)};f();after.push(f)}
 const e=add('cov',`<small>${D.course.tag}</small><h1>Fruit Drying &amp; Dehydration</h1><p>${D.course.length}</p><label class="moist">Water left in the slice <input id="mw" type="range" min="15" max="85" value="75" aria-valuetext="75 percent water"></label><p class="keep" id="keep">Fresh fruit: 75% water. It will not keep.</p><div class="cb"><button class="big pulse">Open the course map</button><button class="big alt">Read the course guide</button></div>`);
 const rng=e.querySelector('#mw'),keep=e.querySelector('#keep');
 const paint=()=>{const w=+rng.value;rng.setAttribute('aria-valuetext',w+' percent water');keep.textContent=w>40?`Still ${w}% water. Mould can grow, so the fruit will not keep.`:`${w}% water. Most of the free water is gone, so the fruit can keep.`;};
 rng.oninput=paint;paint();
 e.querySelectorAll('button')[0].onclick=()=>show('map');e.querySelector('button.alt').onclick=guide};
S.about=async r=>{crumb('About the course');world({hide:1});close('11');
 const e=add('le',`<em>About the course</em><h2>Take the water out, and fruit keeps</h2><p class="sm">Drag the water drops out of the slice. Fresh fruit is mostly water. Drying removes that water so mould cannot grow.</p><div class="drops" id="drops">${'<button class="drop" aria-label="Water drop">●</button>'.repeat(8)}</div><p class="fb" id="df">8 drops still in the slice.</p>`);
 let left=8;e.querySelectorAll('.drop').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;b.classList.add('gone');left--;e.querySelector('#df').textContent=left?`${left} drops still in the slice.`:'The slice is dry enough to keep.';fitp()});
 await say('a1',r)};
S.goals=async r=>{crumb('What you will be able to do');world({hide:1});
 const e=add('le',`<em>Learning objectives</em><h2>Five things you will be able to do</h2><div class="goals">${M.map((m,i)=>`<button class="goal" data-i="${i}"><b>${i+1}</b><span>${m.can}</span></button>`).join('')}</div><p class="fb" id="gf">Tap an objective to see what it means.</p>`);
 e.querySelectorAll('.goal').forEach(b=>b.onclick=()=>{const m=M[+b.dataset.i];e.querySelector('#gf').textContent=m.obj+'. '+m.learn;b.classList.add('ok')});
 await say('o0',r)};
S.path=async r=>{show('map')};
S.map=async r=>{crumb('Course map');world({hide:1});close(null);
 const pct=Math.round((['t1','t2','t3','wb','sim','lab','test'].filter(k=>prog[k]).length/7)*100);
 const topic=(n,name,go,img,mins)=>{const open=topicOpen(n),done=prog['t'+n];return `<button class="mapcard ${open?'':'lock'}" data-go="${go}" ${open?'':'disabled'}><img src="${img}" alt=""><span><b>Topic ${n}</b>${name}<small>${mins} · ${done?'Finished':open?'Open':'Locked'}</small><i class="badges"><em>3D</em><em>VR</em></i></span></button>`};
 const assess=(label,go,need,done)=>`<button class="maprow ${need?'':'lock'}" data-go="${go}" ${need?'':'disabled'}><span>${label}<small>${done?'Finished':need?'Open':'Locked'}</small></span>${need?'':I.lock}</button>`;
 const e=add('mapv le',`<em>Module 1 · Fundamentals of Fruit Dehydration</em><h2>Course map</h2>
 <p class="intro">This course shows how to dry fruit so it keeps. Module 1 has three topics, a mango tray simulation, a fruit lab and a module test. Topics open in order.</p>
 <div class="prog" role="img" aria-label="Module progress ${pct} percent"><i style="width:${pct}%"></i></div><p class="sm">${pct}% of Module 1 finished.</p>
 <h3>Learning objectives</h3><ul class="obj"><li>Calculate moisture content and use a drying curve to decide when a batch is ready.</li><li>Predict which fruit will dry faster, and say why.</li><li>Choose the heat, air and slice size for a tray.</li></ul>
 <h3>Topics</h3><div class="mapcards">${topic(1,M[0].topics[0].name,'topic.1.1','img/pc1.webp','About 25 min')}${topic(2,M[0].topics[1].name,'topic.1.2','img/tt0.webp','About 20 min')}${topic(3,M[0].topics[2].name,'topic.1.3','img/pc3.webp','About 20 min')}</div>
 <h3>Assessments and practice</h3>${assess('Workbook','ws.1',afterTopics(),prog.wb)}${assess('Mango tray simulation','ws.2',afterTopics(),prog.sim)}${assess('Fruit lab','ws.3',afterTopics(),prog.lab)}${assess('Module test','test.1',afterTopics(),prog.test)}
 ${prog.test?'<p class="badge">Module 1 completion badge earned</p>':''}
 <h3>Resources</h3><div class="btns"><button class="big alt" id="gd">Course guide</button><a class="big alt pdf" href="Module_1_Workbook.pdf" target="_blank" rel="noopener">Workbook PDF</a><a class="big alt pdf" href="Topic_1_Lab_Sheet.html" target="_blank" rel="noopener">Lab sheet</a></div>
 ${REVIEW?'<p class="note">Reviewer bypass is on. Learners open topics in order.</p><p class="note">For review: a subject expert has not checked the water-activity estimate, the slice-thickness timing, or the typical fruit figures.</p>':''}
 <p class="note">Photos: Pexels. Farm photo: InOldNews, Jessica Callender, CC BY 2.0.</p>`);
 e.querySelector('#gd').onclick=guide;
 e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
 if(REVIEW){const msg='Reviewer mode is on. Every topic is open.';cap.innerHTML=`<span>${msg}</span>`;capn=msg.length;if(ph)lay()}};
S.anim=async(r,n)=>{world({hide:1});crumb('Module 1','Topic '+n,'3D');if(window.FDTopic)return FDTopic.anim(labCtx(r),n)};
S.ar=async(r,n)=>{world({hide:1});crumb('Module 1','Topic '+n,'3D');if(window.FDTopic)return FDTopic.anim(labCtx(r),n)};
S.vr=async(r,n)=>{world({hide:1});crumb('Module 1','Topic '+n,'VR');if(window.FDTopic)return FDTopic.vr(labCtx(r),n)};
S.locked=async r=>{crumb('Locked');world({hide:1});
 add('lockv le',`<em>Locked</em><h2>This step is not open yet</h2><p class="sm">${lockWhy||'Finish the step before this one.'}</p><div class="btns"><button class="big" id="tomap">Open the course map</button></div>`);
 $('#tomap')&&($('#tomap').onclick=()=>show('map'));
 nx.disabled=true};
S.mod=async(r,n)=>{if(n!==1){lockWhy='This module is not open yet. Finish Module 1 first.';return S.locked(r)}
 crumb('Course','Module 1');world({hide:1});close('11');
 const e=add('le',`<em>Module 1</em><h2>${M[0].name}</h2><p class="sm">${M[0].learn}</p><div class="goals">${M[0].topics.map((t,i)=>`<button class="goal" data-go="${i===0?'topic.1.1':i===1?'topic.1.2':'topic.1.3'}" ${topicOpen(i+1)?'':'disabled'}><b>${i+1}</b><span>${t.name}<small>${prog['t'+(i+1)]?'Finished':topicOpen(i+1)?'Open':'Locked'}</small></span></button>`).join('')}</div>`);
 e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));await say('m1',r)};
S.topic=async(r,n,t)=>{const q=M[0].topics[t-1];crumb('Module 1',`Topic ${t}`);world({hide:1});close('1'+t);
 const e=add('le',`<em>${q.name}</em><h2>${q.q}</h2><p class="can"><span>You will be able to</span>${q.out}</p><p class="sm">Watch the film, or open the 3D and VR views of the same idea. Then practise and show what you know.</p><div class="xrnav"><button class="big alt" data-go="anim.${t}">3D animation</button><button class="big alt" data-go="vr.${t}">VR</button></div><div class="btns"><button class="big" id="st">Start Topic ${t}</button></div>`);
 e.querySelector('#st').onclick=()=>show(t===1?'les.1':t===2?'l2.1':'l3.1');
 e.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
 e.querySelector('h2').onclick=()=>{e.querySelector('.sm').textContent=q.do};};
S.steps=async r=>{crumb('Module 1','All steps');world({hide:1});
 const rows=[['Topics',prog.t1&&prog.t2&&prog.t3],['Workbook',prog.wb],['Simulation',prog.sim],['Lab',prog.lab],['Test',prog.test]];
 add('le',`<h2>Module 1 steps</h2><ol class="sl4">${rows.map((x,i)=>`<li class="${x[1]?'on':''}"><b>${i+1}</b><span>${x[0]} · ${x[1]?'done':'to do'}</span></li>`).join('')}</ol>`)};
S.task=async r=>{crumb('Final assignment');add('le','<h2>Final assignment</h2><p>This opens after later modules. Module 1 is the work in this review.</p>')};
S.end=async r=>{show('map')};
S.gate=async r=>{crumb('The gate');const all=prog.t1&&prog.t2&&prog.t3&&prog.wb&&prog.sim&&prog.lab&&prog.test;
 add('le',`<h2>${all?'Module 1 is complete':'Finish every Module 1 step'}</h2><p class="sm">${all?'You passed the topics, the lab and the test.':'The gate opens when the three topics, workbook, simulation, lab and test are done.'}</p><div class="btns"><button class="big" id="tomap">Course map</button></div>`);
 $('#tomap').onclick=()=>show('map');if(all)mark('gate')};
async function playFilm(r,vn,K,id){
 capn=70;if(ph)lay();
 const w=mk('vd in',`<video id="lv" src="img/${vn}.mp4?v=${VV}" poster="img/${vn}.webp" playsinline preload="auto"><track kind="captions" src="img/${vn}.vtt" srclang="en" label="English"></video><button class="pb pulse" aria-label="Play the video"><svg viewBox="0 0 24 24"><path d="M8 5.500v13l10.500-6.500z"/></svg></button><i class="vb0"><b></b></i>`);ui.append(w);
 const f=()=>ph?ls?box4(w,0,Math.max(0,(VH-VW*.42*.5625)/2),VW*.42,VW*.42*.5625):box4(w,0,64,VW,VW*.5625):box4(w,0,64,1010,568);f();after.push(f);
 const e=mk('sg in',K.st.map((x,i)=>`<button type="button" data-s="${i+1}"><b>${i+1}</b><span>${x[0]}</span></button>`).join(''));e.style.setProperty('--n',K.st.length);ui.append(e);
 const v=w.querySelector('video'),b=w.querySelector('.pb'),bar=w.querySelector('.vb0 b');v.muted=!snd;
 const open=K.open||'';
 if(open){const card=document.createElement('p');card.className='filmopen';card.textContent=open;w.append(card)}
 cap.innerHTML='<span>Tap play and watch. Tap a step to jump to that part of the film.</span>';
 let lc=-1;const tick=()=>{const t=v.currentTime,d=v.duration||K.dur;bar.style.width=Math.min(100,t/d*100)+'%';let k=0;K.vt.forEach((x,i)=>{if(t>=x[0]-.05)k=i});if(k!==lc){lc=k;cap.innerHTML=`<span>${K.vt[k][1]}</span>`;const s=K.vt[k][2];[...e.children].forEach((x,i)=>{x.classList.toggle('on',s===9||i+1<=s);x.classList.toggle('now',i+1===s)})}const card=w.querySelector('.filmopen');if(card)card.hidden=t>3.4};
 v.ontimeupdate=tick;const pl=()=>{if(v.ended)v.currentTime=0;v.play().catch(()=>{})};
 b.onclick=ev=>{ev.stopPropagation();pl()};v.onclick=()=>v.paused?pl():v.pause();v.onplay=()=>{w.classList.add('go');b.classList.remove('pulse')};v.onpause=()=>w.classList.remove('go');
 [...e.children].forEach(btn=>btn.onclick=()=>{const step=+btn.dataset.s;const hit=K.vt.find(x=>x[2]===step);if(hit){v.currentTime=hit[0];pl()}});
 await new Promise((ok,no)=>{v.onended=()=>{r===run?ok():no('x')};v.onerror=()=>{r===run?ok():no('x')}})}
const LN=['Watch','Measure','Simulate','Apply','Lab','Done'];
const lcr=(n,tp,L)=>{$('#crumb').innerHTML=`<b>Topic ${tp}: ${L[n-1]||''}</b>`};
S.les=async(r,n)=>{world({hide:1});lcr(n,1,LN);await[, 
 async r=>{await playFilm(r,'t1',D.les,'les.1')},
 measureLab, drySim, applyQs, homePrep, done1][n](r)};
const labCtx=r=>({r,add,pic,say,mark,nx,Xat,SOL,aw,calc});
async function measureLab(r){if(window.FDLabs)return FDLabs.moisture(labCtx(r));
 const g=bench('measure');g.setMass('0.00 g');
 const e=add('le',`<em>Lab · moisture</em><h2>Weigh, dry, calculate</h2><p class="sm">Do each step on the bench. The balance shows a live reading.</p><div class="rds"><div><span>Dish</span><b id="r0">?</b></div><div><span>Dish + fresh</span><b id="r1">?</b></div><div><span>Dish + dry</span><b id="r2">?</b></div></div><div class="btns"><button class="big" id="b1">Place the dish</button></div><p class="fb" id="fb"></p>`);
 const fb=e.querySelector('#fb');
 const step=(btn,fn)=>new Promise(ok=>{btn.onclick=()=>{fn();ok()}});
 await say('w1',r);
 await step(e.querySelector('#b1'),()=>{g.setMass('20.00 g');e.querySelector('#r0').textContent='20.00 g';fb.textContent='Empty dish: 20.00 g.'});
 e.querySelector('.btns').innerHTML='<button class="big" id="b2">Add the banana</button>';
 await say('w2',r);await step(e.querySelector('#b2'),()=>{g.setMass('30.00 g');g.dryLook(1);e.querySelector('#r1').textContent='30.00 g';fb.textContent='Dish and fresh banana: 30.00 g. Fresh fruit = 10.00 g.'});
 e.querySelector('.btns').innerHTML='<button class="big" id="b3">Dry in the oven</button>';
 await say('w3',r);await step(e.querySelector('#b3'),()=>{g.setTemp(105);g.steam(1);g.setMass('22.90 g');g.dryLook(0);e.querySelector('#r2').textContent='22.90 g';fb.textContent='After drying to constant mass: 22.90 g.'});
 e.insertAdjacentHTML('beforeend',`<label class="nu">Moisture, wet basis (%)<input id="nu" inputmode="decimal"></label><button class="big" id="ck">Check</button>`);
 await say('w4',r);
 await new Promise(ok=>{e.querySelector('#ck').onclick=()=>{const v=calc(e.querySelector('#nu').value);if(Math.abs(v-71)<=0.6){fb.className='fb good';fb.textContent='71%. Water was 7.10 g and fresh fruit was 10.00 g. A typical banana is about 75% water; this sample measured 71%.';ok()}else{fb.className='fb bad';fb.textContent='Hint: water = 30.00 − 22.90. Fresh fruit = 30.00 − 20.00.'}}});
 mark('measure');nx.disabled=false}
async function drySim(r){if(window.FDLabs)return FDLabs.dryer(labCtx(r));
 const g=bench('dry');let mm=6,temp=60,h=0,pts=[[0,500]];
 const e=add('le',`<em>Simulation</em><h2>Set the dryer and weigh the tray</h2>
  <label class="moist">Slice thickness <input id="mm" type="range" min="4" max="8" step="2" value="6"> <b id="mmv">6 mm</b></label>
  <label class="moist">Air temperature <input id="tp" type="range" min="50" max="70" step="10" value="60"> <b id="tpv">60 °C</b></label>
  <div class="cb0" id="ch"></div>
  <div class="rds"><div><span>Time</span><b id="hh">0 h</b></div><div><span>Mass</span><b id="ms">500 g</b></div><div><span>Water activity</span><b id="aw">0.98</b></div></div>
  <div class="btns"><button class="big" id="go">Dry 1 hour</button><button class="big alt" id="stop">Stop and check</button></div><p class="fb" id="fb"></p>
  <p class="nt">Tray starts at 500 g of this banana sample. Target 174 g, where X = 0.20. The model follows published banana drying curves.</p>`);
 const sync=()=>{mm=+e.querySelector('#mm').value;temp=+e.querySelector('#tp').value;e.querySelector('#mmv').textContent=mm+' mm';e.querySelector('#tpv').textContent=temp+' °C';g.setTemp(temp)};
 e.querySelector('#mm').oninput=sync;e.querySelector('#tp').oninput=sync;sync();
 const draw=()=>{const x=Xat(temp,mm,h),m=Math.round(SOL*(1+x));e.querySelector('#hh').textContent=h+' h';e.querySelector('#ms').textContent=m+' g';e.querySelector('#aw').textContent=aw(x).toFixed(2);e.querySelector('#ch').innerHTML=chart([{p:pts,c:'#14503f'}],Math.max(12,h));g.setMass(m+' g');g.dryLook(Math.max(0,1-h/12));g.steam(h>0&&h<12)};
 draw();
 await say('x1',r);
 await new Promise(ok=>{e.querySelector('#go').onclick=()=>{if(h>=24)return;h++;const x=Xat(temp,mm,h);pts.push([h,Math.round(SOL*(1+x))]);draw()};
  e.querySelector('#stop').onclick=()=>{const x=Xat(temp,mm,h),fb=e.querySelector('#fb');if(!h){fb.textContent='Dry the tray first.';return}
   if(x>0.236){fb.className='fb bad';fb.textContent=`Still too wet. Water activity is about ${aw(x).toFixed(2)}. Mould can grow above about 0.65.`;return}
   if(temp>=70){fb.className='fb bad';fb.textContent='The outside dried too fast and went hard, while the inside stayed wet. Lower the heat and dry again.';h=0;pts=[[0,500]];draw();return}
   fb.className='fb good';fb.textContent=`Stopped at ${Math.round(SOL*(1+x))} g. Water activity about ${aw(x).toFixed(2)}.`;mark('sim1');nx.disabled=false;ok()}})}
async function applyQs(r){pic('tr','<img src="img/pine.webp" alt="Pineapple, whole and sliced" class="on">');
 for(let i=0;i<D.les.q.length;i++){const e=await ask(r,D.les.q[i],`Question ${i+1} of ${D.les.q.length}`);e.remove()}
 nx.disabled=false}
async function homePrep(r){if(window.FDLabs)return FDLabs.fruit(labCtx(r),{credit:'topic'});await fruitLab(r,'topic')}
async function done1(r){mark('t1');add('le',`<h2>Topic 1 done</h2><p class="big1">You measured moisture, dried a tray and decided when to stop.</p><p class="badge">Badge: Moisture reader</p>`);await say('z4',r)}
S.l2=async(r,n)=>{world({hide:1});lcr(n,2,['Watch','Compare','Order','Show','Done']);
 if(n===1)return playFilm(r,'t2',D.l2,'l2.1');
 if(n===2)return compareFruit(r);
 if(n===3)return orderFruit(r,D.l2.f.map(x=>x[1]),['Banana','Mango','Pineapple'],'Tap from fast to slow. Banana has the least water of these three.');
 if(n===4)return show2(r);
 mark('t2');add('le','<h2>Topic 2 done</h2><p class="big1">Less water, and no skin, dries first.</p><p class="badge">Badge: Fruit comparer</p>');await say('z2',r)};
async function compareFruit(r){
 const fruits=[['Banana','75% water','about 12% sugar','Peeled'],['Mango','83% water','about 14% sugar','Skin on in this test'],['Pineapple','86% water','about 10% sugar','Peeled']];
 const e=add('le',`<em>Compare</em><h2>Open each fruit</h2><p class="sm">Tap a fruit to read its water, sugar and skin. Typical figures, for peeled fruit unless the card says otherwise.</p><div class="goals">${fruits.map((f,i)=>`<button class="goal" data-i="${i}"><b>${i+1}</b><span>${f[0]}</span></button>`).join('')}</div><p class="fb" id="fb">Topic 1 used a measured banana sample at 71% water. These cards use typical figures: banana about 75%.</p>`);
 pic('g4 g3',fruits.map(f=>`<div class="fruitcard"><b>${f[0]}</b></div>`).join(''));
 e.querySelectorAll('.goal').forEach(b=>b.onclick=()=>{const f=fruits[+b.dataset.i];e.querySelector('#fb').textContent=`${f[0]}: ${f[1]}, ${f[2]}, ${f[3]}.`;b.classList.add('ok')});
 await say('mm1',r);
 const q=D.l2.p[0];
 await ask(r,{q:q.q,o:D.l2.f.map(x=>x[1]),k:q.k,y:'Banana has the least water of the three.',h:'Look at the water figures.'},'Check');nx.disabled=false}
async function orderFruit(r,names,order,hint){
 pic('tr','<img src="img/tt0.webp" alt="Three fruits drying on trays" class="on">');
 const e=add('le',`<h2>Which dries first?</h2><p class="sm">${hint}</p><div class="op">${shuffle(names).map((t,j)=>`<button data-n="${t}"><i>${j+1}</i>${t}</button>`).join('')}</div><p class="fb" id="fb"></p>`);
 let k=0;await new Promise(ok=>e.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(b.dataset.n===order[k]){b.disabled=true;b.classList.add('ok');k++;if(k===order.length)ok()}else{e.querySelector('#fb').className='fb bad';e.querySelector('#fb').textContent='Not yet. Start with the fruit that has the least water, or the one with no skin.'}}));
 e.querySelector('#fb').className='fb good';e.querySelector('#fb').textContent=order.join(', then ')+'.';nx.disabled=false}
async function show2(r){await orderFruit(r,D.l2.n.map(x=>x[1]),['Plantain','Papaya','Guava'],'Plantain slices have the least water. Papaya slices are next. Whole guava keeps its skin.');
 for(let i=0;i<D.l2.q.length;i++){const e=await ask(r,D.l2.q[i],`Question ${i+1}`);e.remove()}nx.disabled=false}
S.l3=async(r,n)=>{world({hide:1});lcr(n,3,['Watch','Find the fault','Fix the tray','Show','Done']);
 if(n===1)return playFilm(r,'t3',D.l3,'l3.1');
 if(n===2)return faults(r);
 if(n===3)return fixTray(r);
 if(n===4){for(let i=0;i<D.l3.q.length;i++){const e=await ask(r,D.l3.q[i],`Question ${i+1}`);e.remove()}nx.disabled=false;return}
 mark('t3');add('le','<h2>Topic 3 done</h2><p class="big1">Warm air, moving air, thin even slices.</p><p class="badge">Badge: Tray setter</p>');await say('z3',r)};
async function faults(r){
 for(let i=0;i<D.l3.p.length;i++){const p=D.l3.p[i];pic('tr',`<img src="img/${p.i}.webp" alt="A slow drying tray" class="on">`);
  const e=await ask(r,{q:'Why is this tray slow?',o:D.l3.o,k:p.k,y:p.y,h:'Read the heat, the air and the slice size.'},`Tray ${i+1} of 3`);e.remove()}nx.disabled=false}
async function fixTray(r){if(window.FDLabs)return FDLabs.fix(labCtx(r));
 const g=bench('fix');let heat=40,air='covered',mm=15,hours=28;
 const e=add('le',`<h2>Fix the slow tray</h2><p class="sm">Change the controls. The tray and the time update at once. Goal: dry in 10 hours or less, without a hard crust.</p>
 <label class="moist">Heat <input id="ht" type="range" min="40" max="80" step="1" value="40"> <b id="hv">40 °C</b></label>
 <label class="moist">Air moving <input id="ar" type="range" min="0" max="1" step="1" value="0"> <b id="av">Covered</b></label>
 <label class="moist">Slice size <input id="sz" type="range" min="5" max="15" step="1" value="15"> <b id="sv">15 mm</b></label>
 <p class="fb" id="fb">Too cool, covered, and thick. About 28 hours.</p>
 <div class="btns"><button class="big" id="dry">Dry this tray</button></div>`);
 const model=()=>{heat=+e.querySelector('#ht').value;air=+e.querySelector('#ar').value?'moving':'covered';mm=+e.querySelector('#sz').value;
  e.querySelector('#hv').textContent=heat+' °C';e.querySelector('#av').textContent=air==='moving'?'Moving':'Covered';e.querySelector('#sv').textContent=mm+' mm';
  let t=8;if(heat<50)t*=1.8;else if(heat>68)t*=0.7;if(air!=='moving')t*=2;t*=mm/5;hours=Math.round(t);g.setTemp(heat);g.steam(air==='moving');
  e.querySelector('#fb').textContent=heat>68?'Too hot. The outside will go hard and trap water.':`${hours} hours with these settings.`};
 e.querySelectorAll('input').forEach(i=>i.oninput=model);model();
 await say('tt1',r);
 await new Promise(ok=>{e.querySelector('#dry').onclick=()=>{const fb=e.querySelector('#fb');if(heat>68){fb.className='fb bad';fb.textContent='Too hot: hard outside, wet inside. Lower the heat.';return}if(hours<=10&&air==='moving'&&mm<=6&&heat>=55&&heat<=65){fb.className='fb good';fb.textContent=`${hours} hours. Warm heat, moving air and thin slices.`;nx.disabled=false;ok()}else{fb.className='fb bad';fb.textContent=`Still ${hours} hours. Change one thing and watch the time.`}}})}
S.ws=async(r,n)=>{world({hide:1});crumb(['','Workbook','Simulation','Lab'][n]);await[,workbook,mangoLab,fruitLab][n](r)};
async function workbook(r){
 const e=add('le',`<h2>Your Module 1 workbook</h2><p class="sm">Write one note, then open the workbook. The note stays on this device.</p><label class="nu">What makes drying fast?<textarea id="note" rows="3"></textarea></label><div class="btns"><button class="big" id="sv">Save note</button><a class="big alt pdf" href="Module_1_Workbook.pdf" target="_blank" rel="noopener">Open workbook PDF</a></div><p class="fb" id="fb"></p>`);
 try{e.querySelector('#note').value=localStorage.getItem('fd-note')||''}catch(err){}
 e.querySelector('#sv').onclick=()=>{try{localStorage.setItem('fd-note',e.querySelector('#note').value)}catch(err){}e.querySelector('#fb').textContent='Note saved.';if(e.querySelector('#note').value.trim())mark('wb')};
 e.querySelector('a.pdf').onclick=()=>mark('wb');
 await say('pd1',r)}
async function mangoLab(r){if(window.FDLabs)return FDLabs.mango(labCtx(r));
 const g=bench('mango');let peel=false,mm=8,air=0,temp=50,h=0,mass=500,wet=0.83;
 const e=add('le',`<em>Mango tray</em><h2>Prepare and dry the mango</h2>
 <div class="btns"><button class="big alt" id="peel">Peel and slice</button></div>
 <label class="moist">Slice thickness <input id="mm" type="range" min="4" max="15" value="8"> <b id="mmv">8 mm</b></label>
 <label class="moist">Moving air <input id="ar" type="range" min="0" max="1" value="0"> <b id="av">Still</b></label>
 <label class="moist">Heat <input id="tp" type="range" min="40" max="80" value="50"> <b id="tv">50 °C</b></label>
 <div class="rds"><div><span>Mass</span><b id="ms">500 g</b></div><div><span>Water</span><b id="wt">83%</b></div><div><span>Hours</span><b id="hh">0</b></div></div>
 <div class="btns"><button class="big" id="go">Dry 1 hour</button><button class="big alt" id="stop">Take it out</button></div><p class="fb" id="fb">Peel the mango first. Skin keeps the water in.</p>`);
 const sync=()=>{mm=+e.querySelector('#mm').value;air=+e.querySelector('#ar').value;temp=+e.querySelector('#tp').value;e.querySelector('#mmv').textContent=mm+' mm';e.querySelector('#av').textContent=air?'Moving':'Still';e.querySelector('#tv').textContent=temp+' °C';g.setTemp(temp)};
 e.querySelectorAll('input').forEach(i=>i.oninput=sync);sync();
 e.querySelector('#peel').onclick=()=>{peel=true;e.querySelector('#fb').textContent='Peeled and sliced. Now set air and heat, then dry.'};
 const rate=()=>{let k=0.28;if(!peel)k*=0.25;if(!air)k*=0.45;if(temp<50)k*=0.6;if(temp>70)k*=1.15;k*=6/mm;return k};
 await new Promise(ok=>{e.querySelector('#go').onclick=()=>{if(!peel){e.querySelector('#fb').textContent='Peel and slice before drying.';return}h++;wet=0.17+(wet-0.17)*Math.exp(-rate());mass=Math.round(500*(0.17/(1-wet)));e.querySelector('#ms').textContent=mass+' g';e.querySelector('#wt').textContent=Math.round(wet*100)+'%';e.querySelector('#hh').textContent=h;g.setMass(mass+' g');g.steam(1);g.dryLook(wet>0.3);
   if(temp>72)e.querySelector('#fb').textContent='The surface is drying too fast. A hard crust can trap water inside.';
   else e.querySelector('#fb').textContent=`Hour ${h}: ${mass} g, ${Math.round(wet*100)}% water.`};
  e.querySelector('#stop').onclick=()=>{const fb=e.querySelector('#fb');if(wet>0.22){fb.className='fb bad';fb.textContent='Still too wet to store. Keep drying.';return}if(temp>72){fb.className='fb bad';fb.textContent='Case hardening: hard outside, wetter inside. Lower the heat and dry a fresh tray.';h=0;wet=0.83;mass=500;return}fb.className='fb good';fb.textContent=`Mango stopped at ${mass} g and ${Math.round(wet*100)}% water.`;mark('sim');nx.disabled=false;ok()}})}
async function fruitLab(r){if(window.FDLabs)return FDLabs.fruit(labCtx(r),{credit:'lab'});
 const g=bench('home');const rec={washed:0,mm:6,fresh:0,dry:0,hours:0,temp:60,notes:[]};
 const e=add('le',`<em>Fruit lab</em><h2>Dry a tray yourself</h2><p class="sm">Wash, slice, weigh, dry and weigh again. The report uses your readings.</p>
 <div class="btns"><button class="big" id="wash">Wash hands and fruit</button></div>
 <label class="moist">Slice thickness <input id="mm" type="range" min="3" max="15" value="6"> <b id="mmv">6 mm</b></label>
 <label class="moist">Dryer heat <input id="tp" type="range" min="40" max="80" value="60"> <b id="tv">60 °C</b></label>
 <div class="rds"><div><span>Fresh</span><b id="fr">?</b></div><div><span>Now</span><b id="nw">?</b></div><div><span>Yield</span><b id="yd">?</b></div></div>
 <div class="btns"><button class="big" id="weigh">Weigh the fresh tray</button><button class="big alt" id="dry">Dry 1 hour</button><button class="big alt" id="again">Weigh again</button></div>
 <label class="nu">Your yield (%)<input id="yin" inputmode="decimal"></label><button class="big" id="chk">Check yield</button>
 <p class="fb" id="fb">Start by washing.</p><div class="btns"><button class="big alt" id="dl" disabled>Download lab report</button><button class="big alt" id="labsheet">Open the home lab sheet</button></div>`);
 e.querySelector('#mm').oninput=()=>{rec.mm=+e.querySelector('#mm').value;e.querySelector('#mmv').textContent=rec.mm+' mm'};
 e.querySelector('#tp').oninput=()=>{rec.temp=+e.querySelector('#tp').value;e.querySelector('#tv').textContent=rec.temp+' °C';g.setTemp(rec.temp)};
 e.querySelector('#wash').onclick=()=>{rec.washed=1;e.querySelector('#fb').textContent='Washed. Set the slice thickness, then weigh.'};
 e.querySelector('#weigh').onclick=()=>{if(!rec.washed){e.querySelector('#fb').textContent='Wash first.';return}rec.fresh=500;e.querySelector('#fr').textContent='500 g';e.querySelector('#nw').textContent='500 g';g.setMass('500 g');e.querySelector('#fb').textContent='Fresh tray: 500 g.'};
 e.querySelector('#dry').onclick=()=>{if(!rec.fresh){e.querySelector('#fb').textContent='Weigh the fresh tray first.';return}rec.hours++;const x=Xat(Math.min(70,Math.max(50,rec.temp)),rec.mm<=4?4:rec.mm>=8?8:6,rec.hours);rec.now=Math.round(SOL*(1+x));if(rec.temp>=75)rec.case=1;e.querySelector('#nw').textContent=rec.now+' g';g.setMass(rec.now+' g');g.steam(1);g.dryLook(rec.hours<8);e.querySelector('#fb').textContent=rec.case?'Too hot. The slices are hard outside.':`After ${rec.hours} h the tray is ${rec.now} g.`};
 e.querySelector('#again').onclick=()=>{if(!rec.now){e.querySelector('#fb').textContent='Dry for at least one hour, then weigh.';return}rec.dry=rec.now;const y=rec.dry/rec.fresh*100;e.querySelector('#yd').textContent=y.toFixed(1)+'%';e.querySelector('#fb').textContent=`Weighed again: ${rec.dry} g. Yield = dried mass ÷ fresh mass × 100.`};
 e.querySelector('#chk').onclick=()=>{if(!rec.dry){e.querySelector('#fb').textContent='Weigh the dried tray first.';return}const y=rec.dry/rec.fresh*100;const v=calc(e.querySelector('#yin').value);const fb=e.querySelector('#fb');
  if(Math.abs(v-y)>0.6){fb.className='fb bad';fb.textContent='Check the yield: dried mass ÷ fresh mass × 100.';return}
  if(rec.case){fb.className='fb bad';fb.textContent='Yield is right, but the high heat case-hardened the fruit. Dry a new tray near 60 °C.';return}
  if(rec.dry>TGT+8){fb.className='fb bad';fb.textContent='The tray is still heavy. Dry longer, then weigh again.';return}
  fb.className='fb good';fb.textContent=`Yield ${y.toFixed(1)}%. Record saved.`;mark('lab');nx.disabled=false;e.querySelector('#dl').disabled=false};
 e.querySelector('#dl').onclick=()=>{const y=rec.dry&&rec.fresh?(rec.dry/rec.fresh*100).toFixed(1):'?';const text=`Fruit drying lab report\nFresh mass: ${rec.fresh} g\nDried mass: ${rec.dry} g\nYield: ${y}%\nSlices: ${rec.mm} mm\nHeat: ${rec.temp} C\nHours: ${rec.hours}\n`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='fruit-drying-lab-report.txt';a.click()};
 e.querySelector('#labsheet').onclick=()=>sheet('Topic_1_Lab_Sheet.html','Topic 1 lab sheet');
 await say('b2',r)}
S.test=async r=>{world({hide:1});crumb('Module test');
 let e=add('le',`<h2>Module 1 test</h2><p>Ten questions. You need eight right. Choose one answer for each question. The test does not show which answers are right until the end, and it does not name the right option.</p><div class="btns"><button class="big" id="st">Start the test</button></div>`);
 await new Promise(ok=>e.querySelector('#st').onclick=ok);e.remove();
 let score=0;
 for(let i=0;i<D.test.length;i++){const q=D.test[i];const opts=shuffle(q.o);
  e=add('le',`<em>Question ${i+1} of 10</em><h2>${q.q}</h2><div class="op">${opts.map((t,j)=>`<button data-j="${j}"><i>${'ABC'[j]}</i>${t}</button>`).join('')}</div>`);
  const j=await new Promise(ok=>e.querySelectorAll('button').forEach(b=>b.onclick=()=>ok(+b.dataset.j)));
  if(hash(opts[j])===q.k)score++;
  e.remove()}
 const pass=score>=8;if(pass)mark('test');nx.disabled=false;
 e=add('le',`<em>Your score</em><h2>${score} out of 10</h2><p class="fb ${pass?'good':'bad'}">${pass?'Passed.':'Not yet. You need 8. Go over the topics, then try again.'}</p><div class="btns"><button class="big" id="map">Course map</button>${pass?'':'<button class="big alt" id="ag">Try again</button>'}</div>`);
 e.querySelector('#map').onclick=()=>show('map');const ag=e.querySelector('#ag');if(ag)ag.onclick=()=>show('test.1');
 if(pass)e.insertAdjacentHTML('beforeend','<p class="badge">Badge: Module 1 passed</p>')};
addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&!nx.disabled)nx.click();if(e.key==='ArrowLeft')bk.click()});
window.__fd={show,get cur(){return cur},get prog(){return prog},review:REVIEW};
set('strip');fit();addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));
const start=location.hash.replace('#','');show(start||'cover');
if(REVIEW)document.body.classList.add('review');
})();
