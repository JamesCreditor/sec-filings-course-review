const $=i=>document.getElementById(i),STOP={},WHO={N:['',''],B:['Omar','a_omar'],H:['Office','']};
let run=0,cur=0,paused=false,now=null,done={},scr=null;const FAST=window.__fast||1;
const img=(n,s,a)=>'<img src="img/'+n+'" style="'+(s||'')+'" alt="'+(a||'')+'">';
const el=(h,p)=>{const d=document.createElement('div');d.innerHTML=h.trim();const e=d.firstChild;(p||scr).appendChild(e);return e};
const ck=r=>{if(r!==run)throw STOP};
const tick=ms=>new Promise(r=>setTimeout(r,ms/FAST));
async function wait(ms){const r=run;let left=ms;while(left>0){const s=Math.min(60,left),t=Date.now();await tick(s);ck(r);if(!paused)left-=Math.max(s,Math.min(250,(Date.now()-t)*FAST))}}
/* SOUND. Every voice is its own small file (v/<name>.js) and plays through one sound channel, which is opened by the
   press on "Press to start". Nothing here may stop the story: if a voice or the sound of the phone fails, the words
   stay on the screen for as long as the voice would take, and the story goes on. */
let AC=null,HA=null,MUTE=false;const BUF={},loops=new Set,FILE={};let LOST=0;
const raw=k=>{const b=atob(VO[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const within=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('slow')),ms);p.then(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
function openSound(){try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch(e){}
 try{const C=window.AudioContext||window.webkitAudioContext;if(AC&&AC.state==='closed')AC=null;if(C&&!AC)AC=new C();if(AC){const p=AC.resume&&AC.resume();p&&p.catch&&p.catch(()=>{});const s=AC.createBufferSource();s.buffer=AC.createBuffer(1,1,22050);s.connect(AC.destination);s.start(0)}}catch(e){AC=null}
 if(!AC&&VO.fx_pop){HA=HA||new Audio();HA.src='data:audio/mpeg;base64,'+VO.fx_pop;const p=HA.play();p&&p.catch&&p.catch(()=>{})}}
function buf(k){if(!BUF[k])BUF[k]=new Promise((ok,no)=>{try{const p=AC.decodeAudioData(raw(k),ok,no);p&&p.catch&&p.catch(()=>{})}catch(e){no(e)}});return BUF[k]}
function fx(k,v){if(!AC||paused||MUTE||!VO['fx_'+k])return;buf('fx_'+k).then(b=>{const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=v||.5;s.buffer=b;s.connect(g);g.connect(AC.destination);s.onended=()=>loops.delete(s);loops.add(s);s.start()}).catch(()=>{})}
const off=s=>{try{s.onended=null;s.stop?s.stop():s.pause()}catch(e){}};
function hush(){if(now){off(now);now=null}loops.forEach(off);loops.clear()}
// the sound must be running before a line starts. If the phone has stopped it, ask for one press. If one press does not help, go on with the words
async function alive(r){if(!AC||MUTE||AC.state==='running')return;for(let i=0;i<14&&AC.state!=='running';i++){try{const p=AC.resume();p&&p.catch&&p.catch(()=>{})}catch(e){}await tick(60);ck(r);while(paused){await tick(80);ck(r)}}
 if(AC.state==='running')return;await askSound(r);for(let i=0;i<20&&AC&&AC.state!=='running';i++){await tick(60);ck(r)}
 if(!AC||AC.state!=='running'){try{AC&&AC.close()}catch(e){}AC=null;MUTE=true}}
function askSound(r){return new Promise((ok,no)=>{const u=$('un');u.textContent='Press to hear';u.className='on';const iv=setInterval(()=>{if(r!==run){clearInterval(iv);u.className='';no(STOP)}},100);u.onclick=()=>{clearInterval(iv);u.className='';openSound();setTimeout(ok,120)}})}
// files: a voice that does not come is asked for again, four times in all
const FT={};function need(k){if(VO[k])return Promise.resolve();if(!FILE[k]){FT[k]=Date.now();FILE[k]=new Promise((ok,no)=>{let n=0;const go1=()=>{const e=document.createElement('script');let end=false;const bad=()=>{if(end)return;end=true;clearTimeout(t);e.remove();if(VO[k])return ok();++n<4?setTimeout(go1,500*n):(FILE[k]=null,no(Error('voice '+k)))},t=setTimeout(bad,5000);e.onload=()=>{VO[k]?(end=true,clearTimeout(t),ok()):bad()};e.onerror=bad;e.fetchPriority='high';e.src='v/'+k+'.js'+(n?'?r='+n:'');document.head.appendChild(e)};go1()})}return FILE[k]}
const PICS={},KEEP={};function getPic(n){return PICS[n]||(PICS[n]=new Promise(ok=>{const m=KEEP[n]=new Image(),t=setTimeout(ok,20000);m.onload=()=>{clearTimeout(t);ok()};m.onerror=()=>{clearTimeout(t);PICS[n]=null;ok()};m.src='img/'+n+'.webp'}))}
// a picture that did not come is asked for again, three times
document.addEventListener('error',e=>{const m=e.target;if(m.tagName!=='IMG')return;const n=+(m.dataset.n||0);if(n<3){m.dataset.n=n+1;setTimeout(()=>{m.src=m.getAttribute('src')},900*(n+1))}},true);
// FILES. Nothing big is needed to start: a part begins with its first picture, its people and its first voice, and never waits more than 5 seconds for them.
// All other files come quietly, four at a time, in the order the story uses them, always ahead from the part that is open
const LIST=USE.map(s=>s.replace('|',' ').split(' ')),FIRST=USE.map(s=>s.split('|')[0].split(' ')),ASKED={};
const get=k=>{ASKED[k]=1;return(LN[k]||k.slice(0,3)==='fx_'?need(k):getPic(k)).catch(()=>{})};
let busy=0;function pump(){while(busy<4){let k=null;for(let n=0;n<LIST.length&&!k;n++)k=LIST[(cur+n)%LIST.length].find(x=>!ASKED[x]);if(!k)return;busy++;get(k).then(()=>{busy--;pump()})}}
async function soon(p,ms,r){let end=false;p.then(()=>{end=true});await Promise.resolve();await Promise.resolve();for(let s=Date.now();!end&&Date.now()-s<ms;){if(Date.now()-s>900)$('ld0').className='on';await new Promise(k=>setTimeout(k,40));if(r!==run)throw STOP}$('ld0').className=''}
const load=i=>soon(Promise.all(FIRST[i].map(get)),5000,run);
// a long line shows in two or three short captions, in step with the voice; the last one holds the instruction and stays
function parts(t){if(t.length<=84)return[t];const s=t.replace(/([.?!]) /g,'$1\n').split('\n'),o=[];for(let i=s.length-1;i>=0;i--){if(o.length&&(s[i]+' '+o[0]).length<=80)o[0]=s[i]+' '+o[0];else o.unshift(s[i])}return o}
function cap(k,todo,pt){const w=LN[k][0],P=parts(LN[k][1]),t=P[pt==null?P.length-1:pt],[n,f]=WHO[w];$('cap').className='on'+(todo?' do':'');$('cap').innerHTML='<div class="'+(f?'':'n')+(t.length>84?' sm':'')+'">'+(f?img(f+'.webp','',n):'')+(n?'<b>'+n+':</b>':'')+t+'</div>'}
function nocap(){$('cap').className=''}
// one voice at a time: the next line starts only when this one has ended
async function say(k,todo){const r=run;if(now){off(now);now=null}let b=null;
 if(!MUTE&&!VO[k]){const l=setTimeout(()=>{if(r===run){$('ld0').className='on'}},900);try{await within(need(k),LOST>1?1500:Math.max(1500,7000-Date.now()+(FT[k]||Date.now())));LOST=0}catch(e){LOST++}clearTimeout(l);if(r===run)$('ld0').className='';ck(r)}
 if(AC&&!MUTE&&VO[k])try{b=await within(buf(k),5000)}catch(e){b=null;delete BUF[k]}ck(r);while(paused){await tick(60);ck(r)}await alive(r);ck(r);if(MUTE)b=null;cap(k,todo,0);const P=parts(LN[k][1]),TT=LN[k][1].length;let pt=0,ends=P.map((x,i)=>P.slice(0,i+1).join(' ').length/TT);(window.__say||(()=>{}))(k);
 let end=false;const len=(b?b.duration:LN[k][2])*1000;
 if(b){const s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.onended=()=>{end=true};s.start();now=s}
 else if(!MUTE&&!AC&&VO[k]){HA=HA||new Audio();const a=HA;for(let n=0;n<2&&now!==a;n++){a.onended=()=>{end=true};a.src='data:audio/mpeg;base64,'+VO[k];try{await within(a.play(),3000);now=a}catch(e){ck(r);if(n)MUTE=true;else await askSound(r)}ck(r)}if(now!==a)end=false}
 let t=0;while(!end&&t<len+400){if(pt<P.length-1&&t>len*ends[pt]){cap(k,todo,++pt)}const s=Date.now();await tick(40);ck(r);if(!paused&&AC&&b&&!MUTE&&AC.state!=='running'){await alive(r);continue}if(!paused)t+=Math.max(40,Math.min(250,(Date.now()-s)*FAST))}
 now=null;ck(r);pt<P.length-1&&cap(k,todo);await wait(230)}
function mv(e,tr,ms,ease){e.style.transition=ms?'transform '+ms+'ms '+(ease||'cubic-bezier(.4,.1,.3,1)'):'none';if(!ms||ms)void e.offsetWidth;e.style.transform=tr}
function hand(e,dx,dy){const h=$('hand');if(!e){h.className='';return}const b=place(e);h.style.transform='translate('+(b[0]+(dx==null?b[2]*.62:dx))+'px,'+(b[1]+(dy==null?b[3]*.6:dy))+'px)';h.className='on'}
function place(e){if(e.dataset&&e.dataset.at){return e.dataset.at.split(',').map(Number)}const s=$('st').getBoundingClientRect(),b=e.getBoundingClientRect(),k=VW.k;return VW.turn?[(b.top-s.top)/k,(s.right-b.right)/k,b.height/k,b.width/k]:[(b.left-s.left)/k,(b.top-s.top)/k,b.width/k,b.height/k]}
// where the finger is, in module units, also when the module lies on its side on an upright phone
const VW={k:1,turn:false},at=e=>VW.turn?[e.clientY/VW.k,-e.clientX/VW.k]:[e.clientX/VW.k,e.clientY/VW.k];
function press(list){const r=run;return new Promise((ok,no)=>{const iv=setInterval(()=>{if(r!==run){clearInterval(iv);no(STOP)}},100);list.forEach(b=>{b.disabled=false;b.onclick=()=>{if(r!==run||paused)return;clearInterval(iv);list.forEach(x=>{x.disabled=true;x.onclick=null;x.classList.remove('hot')});hand();fx('pop',.5);ok(b)}});list.length===1&&list[0].classList.add('hot');hand(list[0],+list[0].dataset.hx||null,+list[0].dataset.hy||null);try{list[0].focus({preventScroll:true})}catch(e){}})}
const shot=(h,c)=>el('<div class="sh '+(c||'')+'">'+h+'</div>');
// the next picture shows only when it is here, or after 3 seconds
const here=m=>m.complete?0:new Promise(ok=>{m.addEventListener('load',ok,{once:true});m.addEventListener('error',ok,{once:true})});
async function cut(a,b){const r=run,L=[...b.querySelectorAll('img')].filter(m=>!m.complete);if(L.length)await soon(Promise.all(L.map(here)),3000,r);b.classList.add('on');if(a)setTimeout(()=>a.classList.remove('on'),250/FAST)}
const person=(n,s,a)=>'<div class="p" style="'+s+'">'+'<img class="br" src="img/'+n+'.webp" style="width:100%;display:block" alt="'+(a||'')+'"></div>';

function choose(list,help){const r=run;return new Promise((ok,no)=>{const iv=setInterval(()=>{if(r!==run){clearInterval(iv);no(STOP)}},100);const h=help?[help]:list;h.forEach(b=>{const x=document.createElement('span');x.className='hh c';x.innerHTML=$('hand').innerHTML;b.appendChild(x);help&&b.classList.add('hot')});list.forEach(b=>{b.disabled=false;b.onclick=()=>{if(paused||r!==run)return;clearInterval(iv);list.forEach(x=>{const q=x.querySelector('.hh');q&&q.remove();x.disabled=true;x.onclick=null;x.classList.remove('hot')});fx('pop',.4);ok(b)}})})}
const later=(f,ms)=>{const r=run;setTimeout(()=>{if(r===run)try{f()}catch(e){}},ms/FAST)};
// a set of answers: a wrong one shakes and is explained; after two wrong ones the hand points at the right one
async function quiz(list,good,prompt,wrong,o){let n=0;o=o||{};window.__good=good;for(;;){const b=await choose(list,n>1?good:null);nocap();if(b===good){b.classList.add('yes');fx('ok',.35);return n}n++;fx('no',.4);b.classList.add('no','bad');o.bad&&await o.bad(b);await say(wrong);b.classList.remove('no','bad');o.undo&&o.undo(b);cap(prompt,1)}}
const op=(id,x,y,w,h,inner,label)=>'<button class="op pop" id="'+id+'" disabled data-at="'+[x,y,w,h]+'" aria-label="'+label+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+inner+'</button>';
async function show(ids,gap){for(const i of ids){$(i).classList.add('in');fx('pop',.3);await wait(gap||220)}}
const lab=(t,h,s)=>'<span class="ol" style="height:'+h+'px;line-height:'+h+'px;'+(s||'')+'">'+t+'</span>';
async function conf(p){el('<div class="cf">'+Array.from({length:26},(_,i)=>'<i style="left:'+(i*61+20)%1600+'px;background:'+['#F97316','#1b7f4d','#1577c9','#FDBA74'][i%4]+';animation-delay:'+(i%7)*.12+'s"></i>').join('')+'</div>',p);await wait(500)}

/* PICTURES AND SMALL PARTS */
const w3=(n,s,a)=>img(n+'.webp','position:absolute;'+s,a);
const SOFT=n=>'<div class="l">'+w3(n,'left:0;top:0;width:1600px;height:833px','')+'</div>';
const TRK=a=>'<div class="far"></div><div id="trk">'+w3('truck','left:0;top:0;width:1600px;height:833px',a)+'</div>';
const man=(id,n,x,y,w,o)=>'<div class="p man" id="'+id+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;'+((o||{}).s||'')+'"><div style="'+((o||{}).f?'transform:scaleX(-1)':'')+'"><img class="br" src="img/omar_'+n+'.webp" style="width:100%;display:block" alt="Omar"></div></div>';
const svg=(w,h,v,b,s)=>'<svg width="'+w+'" height="'+h+'" viewBox="'+v+'" style="'+(s||'')+'">'+b+'</svg>';
const LN5='fill="none" stroke="#14141c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
const IC={
 lamp:svg(140,100,'0 0 140 100','<g '+LN5+'><path d="M62 22c-34 0-46 14-46 28s12 28 46 28c10-14 10-42 0-56z"/></g><path d="M84 28h38M86 50h38M84 72h38" stroke="#D4480C" stroke-width="7" stroke-linecap="round"/>'),
 tyre:svg(100,100,'0 0 100 100','<g '+LN5+'><circle cx="50" cy="50" r="36" stroke-width="16"/><circle cx="50" cy="50" r="13"/><path d="M50 21v16M50 63v16M21 50h16M63 50h16"/></g>'),
 oil:svg(110,100,'0 0 110 100','<path d="M55 10c16 22 24 32 24 44a24 24 0 01-48 0c0-12 8-22 24-44z" fill="#14141c"/><path d="M14 90h82" stroke="#14141c" stroke-width="8" stroke-linecap="round"/>'),
 slow:svg(150,100,'0 0 150 100','<g '+LN5+'><path d="M10 26h78v46H10zM88 40h28l18 18v14H88"/><circle cx="36" cy="78" r="11" fill="#fff"/><circle cx="110" cy="78" r="11" fill="#fff"/></g>'),
 tel:svg(120,100,'0 0 120 100','<g '+LN5+'><rect x="16" y="6" width="46" height="88" rx="9"/><path d="M32 82h14M78 32c10 10 10 26 0 36M92 20c18 18 18 42 0 60"/></g>'),
 moon:svg(110,100,'0 0 110 100','<path d="M66 10a42 42 0 100 80 34 34 0 010-80z" fill="#14141c"/><path d="M88 20v14M81 27h14M96 52v10M91 57h10" stroke="#D4480C" stroke-width="5" stroke-linecap="round"/>'),
 list:svg(110,100,'0 0 110 100','<g '+LN5+'><path d="M20 8h52v84H20zM34 30h24M34 48h24M34 66h12"/><path d="M58 78l4-16 32-32 12 12-32 32z" fill="#fff"/></g>'),
 send:svg(120,100,'0 0 120 100','<g '+LN5+'><path d="M10 46L108 10 80 90 54 60z"/><path d="M108 10L54 60v28"/></g>'),
 fix:svg(110,100,'0 0 110 100','<path d="M92 20L74 38l-10-10L82 10a26 26 0 00-34 32L16 74a11 11 0 0016 16l32-32a26 26 0 0028-38z" '+LN5+'/>'),
 ok:svg(120,100,'0 0 120 100','<circle cx="60" cy="50" r="42" fill="#1b7f4d"/><path d="M40 52l14 14 28-30" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')};
const box=(ic,t)=>'<span class="oc">'+ic+'<span>'+t+'</span></span>';
const pho=(n,a)=>'<img src="img/'+n+'.webp" alt="'+a+'" style="width:100%;height:100%;object-fit:cover;border-radius:20px;display:block">';
const CROSS='<svg class="cx" width="52" height="52" viewBox="0 0 52 52"><path d="M10 12l32 29M41 10L11 42" stroke="#c62828" stroke-width="9" stroke-linecap="round"/></svg>',TICK='<svg class="ck" width="58" height="52" viewBox="0 0 58 52"><path d="M7 28l15 15L51 9" fill="none" stroke="#1b7f4d" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// the check list Omar fills in: n lines are marked already
const CL=(x,n)=>'<div class="card pop" id="cl" style="left:'+x+'px"><h3>Check list</h3>'+['Lights','Tyres','Under truck'].map((t,i)=>'<p class="ln'+(i<n?' on':'')+'">'+t+CROSS+'</p>').join('')+'</div>';
const mark=i=>{$('cl').querySelectorAll('.ln')[i].classList.add('on');fx('pop',.5)};
const pose=(e,n)=>{e.querySelector('img').src=n};
async function walk(e,x,y,s,ms){e.classList.add('wlk');mv(e,'translate('+x+'px,'+y+'px) scale('+s+')',ms,'linear');await wait(ms);e.classList.remove('wlk')}
async function come(e){void e.offsetWidth;e.classList.add('in')}
// Omar comes in with his check list and marks line i
async function note(a,x,xl,i,key){const o=el(man('om3','side',x,60,330,{f:xl>x?1:0,s:'opacity:0;transition:opacity .4s'}),a);await wait(60);o.style.opacity=1;const c=el(CL(xl,i),a);come(c);fx('pop',.3);await wait(450);later(()=>mark(i),1500);await say(key);await wait(500)}

/* 1. MORNING */
async function s1(){
 const a=shot('<div class="still">'+TRK('A white fuel truck')+'</div><div class="mor"></div>'+man('om','front',20,60,350,{s:'transform:translateX(-430px)'}));
 await cut(null,a);await wait(300);const o=$('om');pose(o,'img/omar_walk.webp');await walk(o,0,0,1,1200);pose(o,'img/omar_front.webp');await say('a1');await say('a2');await say('a3');
 const t=el('<button class="op bare" id="tb" disabled data-at="560,120,800,560" data-hx="470" data-hy="330" aria-label="The truck" style="left:400px;top:130px;width:1060px;height:660px;border-radius:40px"></button>',a);
 await say('a4',1);await press([t]);nocap();t.classList.add('yes');fx('ok',.35);later(()=>t.remove(),900);pose(o,'img/omar_happy.webp');
 el('<div class="veil"></div>',a);[['t1',IC.lamp,'Lights'],['t2',IC.tyre,'Tyres'],['t3',IC.oil,'Under<br>the truck']].forEach((x,i)=>el('<div class="card pop tile" id="'+x[0]+'" style="left:'+(430+i*380)+'px">'+box(x[1],x[2])+'</div>',a));
 await say('a5');await show(['t1']);later(()=>show(['t2']).catch(()=>{}),1100);later(()=>show(['t3']).catch(()=>{}),2300);await say('a6');await wait(500)}

/* 2. THE LIGHTS */
async function s2(){
 const a=shot('<div class="still">'+TRK('A white fuel truck')+'</div><div class="mor"></div>'+man('om','walk',20,60,350));
 await cut(null,a);await say('b1');walk($('om'),1130,0,1,3600).catch(()=>{});await say('b2');await wait(500);
 const b=shot(SOFT('soft')+'<div class="nite"></div>');el(op('o1',90,140,640,436,pho('lampoff','A dark back light'),'The left light'),b);el(op('o2',870,140,640,436,pho('lampon','A bright red back light'),'The right light'),b);
 await cut(a,b);await show(['o1','o2']);await say('b3',1);await quiz([$('o1'),$('o2')],$('o1'),'b3','b4');await say('b5');
 $('o2').classList.remove('in');b.querySelector('.nite').classList.add('on');$('o1').classList.add('dim');await say('b6');b.querySelector('.nite').classList.remove('on');$('o1').classList.remove('dim');
 await note(b,790,1150,0,'b7')}

/* 3. THE TYRES */
async function s3(){
 const b=shot(SOFT('soft'));el(op('o1',90,140,640,436,pho('tyreok','A tyre with deep lines'),'The left tyre'),b);el(op('o2',870,140,640,436,pho('tyrebad','An old tyre with cuts'),'The right tyre'),b);
 await cut(null,b);await wait(300);await say('c1');await show(['o1','o2']);await say('c2',1);await quiz([$('o1'),$('o2')],$('o2'),'c2','c3');
 const r=el('<div class="cuts"><i style="left:1238px;top:195px"></i><i style="left:1132px;top:330px"></i><i style="left:1194px;top:420px"></i></div>',b);later(()=>r.classList.add('on'),900);await say('c4');$('o1').classList.remove('in');await say('c5');r.remove();
 await note(b,470,40,1,'c6')}

/* 4. UNDER THE TRUCK */
const OIL='<div id="oil"><svg width="430" height="150" viewBox="0 0 430 150"><defs><linearGradient id="og" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#2b2620"/><stop offset=".45" stop-color="#0d0b0a"/><stop offset=".7" stop-color="#3a2c1c"/><stop offset="1" stop-color="#0d0b0a"/></linearGradient><filter id="ob"><feGaussianBlur stdDeviation="2.6"/></filter></defs><g filter="url(#ob)"><path d="M96 22c70-18 200-14 262 4 46 14 60 34 30 52-20 12 10 26-30 40-60 20-120 4-176 14-60 10-140 8-160-20-10-16 14-24 6-40-10-20 20-40 68-50z" fill="url(#og)" opacity=".93"/><path d="M120 40c60-14 150-12 200-2M96 96c30 14 70 14 110 8" fill="none" stroke="#d9dde2" stroke-width="5" opacity=".5" stroke-linecap="round"/></g></svg></div><i class="drop"></i><i class="drop d2"></i>';
async function s4(){
 const b=shot('<div class="l" id="wo" style="transform-origin:830px 833px">'+w3('under','left:0;top:0;width:1600px;height:833px','The wheels, the plate and the ground under the truck')+OIL+'</div>');
 await cut(null,b);await wait(400);await say('d1');
 const ring=(id,x,y,w,h,n)=>el('<button class="op bare pop rgn" id="'+id+'" disabled aria-label="'+n+'" data-at="'+[x,y,w,h]+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"><i></i></button>',b);
 ring('p1',590,520,490,200,'On the ground');ring('p2',345,320,250,240,'The wheel');ring('p3',1050,240,310,220,'The plate');
 await show(['p2','p3','p1']);await say('d2',1);const P={p2:'d3',p3:'d4'};let n=0;window.__good=$('p1');
 for(;;){const x=await choose(['p1','p2','p3'].map($),n>1?$('p1'):null);nocap();if(x.id==='p1'){x.classList.add('yes');fx('ok',.35);break}n++;fx('no',.4);x.classList.add('no','bad');await say(P[x.id]);x.classList.remove('no','bad');cap('d2',1)}
 ['p2','p3','p1'].forEach(i=>$(i).classList.remove('in'));mv($('wo'),'scale(1.7)',1500);await say('d5');await say('d6');mv($('wo'),'none',900);await wait(700);
 await note(b,30,1150,2,'d7')}

/* 5. DRIVE OR STOP */
async function s5(){
 const a=shot(SOFT('soft')+man('om','front',40,50,370));
 await cut(null,a);const k=el('<div class="card pop" id="clk"><svg width="300" height="300" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#fff" stroke="#14141c" stroke-width="5"/><path d="M50 13v6M50 81v6M13 50h6M81 50h6" stroke="#14141c" stroke-width="4" stroke-linecap="round"/><path d="M50 50V32" stroke="#14141c" stroke-width="6" stroke-linecap="round" class="hh1"/><path d="M50 50V22" stroke="#D4480C" stroke-width="4" stroke-linecap="round" class="hh2"/></svg></div>',a);come(k);fx('pop',.3);await say('e1');k.classList.remove('in');await wait(250);
 [['o1',430,IC.slow,'Drive slowly'],['o2',810,IC.tel,'Tell the office<br>now'],['o3',1190,IC.moon,'Tell them<br>tonight']].forEach(x=>el(op(x[0],x[1],340,350,250,box(x[2],x[3]),x[3].replace('<br>',' ')),a));
 await show(['o1','o2','o3']);await say('e2',1);const P={o1:'e4',o3:'e5'};let n=0;window.__good=$('o2');
 for(;;){const x=await choose(['o1','o2','o3'].map($),n>1?$('o2'):null);nocap();if(x.id==='o2'){x.classList.add('yes');fx('ok',.35);break}n++;fx('no',.4);x.classList.add('no','bad');await say(P[x.id]);x.classList.remove('no','bad');cap('e2',1)}
 ['o1','o3'].forEach(i=>$(i).classList.remove('in'));await say('e3');$('o2').classList.remove('in');await wait(300);
 const t=el('<div id="tel" class="tin"><div id="scn"><div id="cal"><b>Office</b><div class="sw">'+'<i></i>'.repeat(9)+'</div></div></div></div>',a);void t.offsetWidth;t.classList.remove('tin');const c=el(CL(610,3),a);come(c);await wait(600);
 t.classList.add('rg2');fx('ring',.35);await wait(1700);t.classList.remove('rg2');const talk=v=>$('cal').classList.toggle('tlk',v);talk(1);await say('e6');talk(0);await say('e7');talk(1);await say('e8');talk(0);await wait(300)}

/* 6. THE REPORT */
async function s6(){
 const b=shot(SOFT('soft')+'<div class="card pop" id="mec" style="left:60px;top:80px;width:880px;height:600px;padding:12px">'+pho('mech','A mechanic works on a wheel')+'</div><div class="card pop" id="rep"><h3>Report</h3>'+['Light','Tyre','Oil leak'].map(t=>'<p class="ln">'+t+TICK+'</p>').join('')+'<b id="sta">Open</b></div>');
 await cut(null,b);come($('mec'));fx('pop',.3);await wait(300);await say('f0');come($('rep'));fx('pop',.3);await wait(300);$('sta').classList.add('pu');await say('f1');$('sta').classList.remove('pu');
 $('mec').classList.remove('in');const l=el(op('lt',60,80,880,600,pho('lampoff','The back light'),'The light'),b);await show(['lt']);await say('f2',1);await press([l]);nocap();l.querySelector('img').src='img/lampfix.webp';l.classList.add('yes');fx('ok',.4);
 const R=$('rep').querySelectorAll('.ln');[500,1700,3000].forEach((t,i)=>later(()=>{R[i].classList.add('on');fx('pop',.4)},t));await say('f3');await wait(300);$('sta').textContent='Closed';$('sta').classList.add('cd');fx('title',.3);await say('f4');await wait(300);
 const a=shot(SOFT('soft')+man('om','happy',30,30,380)),S=[['k1',IC.list,'Find it,<br>write it down','f6'],['k2',IC.send,'Send the<br>report','f7'],['k3',IC.fix,'The mechanic<br>fixes it','f8'],['k4',IC.ok,'Check again,<br>close the report','f9']],X=[450,1010],Y=[70,390],pos=[3,1,0,2];
 S.forEach((s,i)=>el(op(s[0],X[pos[i]%2],Y[pos[i]/2|0],520,280,box(s[1],s[2])+'<b class="nb"></b>',s[2].replace('<br>',' ')),a));
 await cut(b,a);await wait(300);await show(['k1','k2','k3','k4'].sort((x,y)=>pos[+x[1]-1]-pos[+y[1]-1]));await say('f5',1);
 for(let i=0,left=S.map(s=>$(s[0]));i<4;i++){let n=0;const g=$(S[i][0]);window.__good=g;for(;;){const b=await choose(left,n>1?g:null);nocap();if(b===g){g.classList.add('yes','got');g.querySelector('.nb').textContent=i+1;fx('ok',.35);break}n++;fx('no',.4);b.classList.add('no','bad');await say('fa');b.classList.remove('no','bad');cap('f5',1)}left=left.filter(x=>x!==g);await say(S[i][3]);i<3&&cap('f5',1)}
 S.forEach((s,i)=>{const e=$(s[0]);mv(e,'translate('+(X[i%2]-X[pos[i]%2])+'px,'+(Y[i/2|0]-Y[pos[i]/2|0])+'px)',900)});await wait(1500);
 const c=shot('<div class="str"></div>'+TRK('The truck drives on a desert road')+man('om2','happy',20,60,350));await cut(a,c);fx('title',.4);conf(c);await say('fb');await say('fc')}

const SC=[s1,s2,s3,s4,s5,s6];
const CH=[['1','Morning','Start the check'],['2','The lights','Find the bad light'],['3','The tyres','Find the bad tyre'],['4','Under the truck','Find the problem'],['5','Drive or stop?','Pick what to do'],['6','The report','Test, close and remember']];
/* saving: in the browser, and in the LMS (SCORM 1.2) when there is one */
let API=null;(function(){try{let w=window,n=0;while(w&&!w.API&&w.parent&&w.parent!==w&&n++<8)w=w.parent;API=w&&w.API||null}catch(e){API=null}try{const v=API?(API.LMSInitialize(''),API.LMSGetValue('cmi.suspend_data')):localStorage.getItem('jfkc-tc');(v||'').split(',').forEach(i=>{if(i!==''&&SC[+i])done[+i]=1})}catch(e){}})();
function save(){const v=Object.keys(done).join(',');try{if(API){API.LMSSetValue('cmi.suspend_data',v);API.LMSSetValue('cmi.core.lesson_location',String(cur));API.LMSSetValue('cmi.core.lesson_status',SC.every((_,i)=>done[i])?'completed':'incomplete');API.LMSCommit('')}else localStorage.setItem('jfkc-tc',v)}catch(e){}}
addEventListener('pagehide',()=>{if(API)try{API.LMSFinish('')}catch(e){}});
function dots(){$('dots').innerHTML=SC.map((_,i)=>'<i style="left:'+i*56+'px" class="'+(i===cur?'on':done[i]?'dn':'')+'"></i>').join('');$('dots').setAttribute('aria-label','Part '+(cur+1)+' of '+SC.length)}
function next(on){const b=$('nx');b.disabled=!on;b.className=on?'go':'lock';b.innerHTML=on?(cur===SC.length-1?'Start again':'Next &#9654;'):'<svg width="26" height="30" viewBox="0 0 26 30" style="vertical-align:-4px;margin-right:10px"><rect x="2" y="13" width="22" height="16" rx="4" fill="#6b655e"/><path d="M7 13V9a6 6 0 0112 0v4" fill="none" stroke="#6b655e" stroke-width="4"/></svg>Next'}
async function go(i){run++;hush();hand();nocap();$('un').className='';$('ld0').className='';if(paused)pz(false);cur=i;dots();next(false);$('bk').disabled=i===0;$('bk').className=i?'':'off';const r=run;Object.keys(BUF).forEach(k=>{if(k.slice(0,3)!=='fx_')delete BUF[k]});
 try{// the last picture stays until the new part is ready, so there is never an empty page
  await load(i);ck(r);pump();const old=scr;scr=document.createElement('div');scr.className='scr';$('film').insertBefore(scr,old||null);scr.style.zIndex=2;void scr.offsetWidth;scr.className='scr on';if(old){old.style.zIndex=1;setTimeout(()=>old.remove(),700/FAST)}$('ov').className='gone';
  await SC[i]();ck(r);done[i]=1;save();next(true);dots();hand($('nx'),110,30);(window.__done||(()=>{}))(i)}catch(e){if(e!==STOP){console.error(e);window.__err&&window.__err(e);if(r===run)next(true)}}}
function pz(v){paused=v;$('ps').textContent=v?'Play':'Pause';$('st').classList.toggle('paused',v);$('cn').className=v&&$('plan').className!=='on'?'on':'';if(AC){try{v?AC.suspend():AC.resume()}catch(e){}}else if(now&&now.play){v?now.pause():(()=>{const p=now.play();p&&p.catch&&p.catch(()=>{})})()}}
$('nx').onclick=()=>{if($('nx').disabled)return;go(cur<SC.length-1?cur+1:0)};
$('bk').onclick=()=>cur&&go(cur-1);$('rp').onclick=()=>go(cur);$('ps').onclick=()=>{paused&&openSound();pz(!paused)};$('cn').onclick=()=>{openSound();pz(false)};$('pl').onclick=()=>plan(true);
let was=false;function plan(v){if(v){was=paused;if(!paused)pz(true);$('cn').className=''}else if(!was)pz(false);$('plan').className=v?'on':'';if(!v&&was)$('cn').className='on';if(v){draw();try{$('plx').focus()}catch(e){}}}
function draw(){let top=0;while(done[top])top++;$('plan').innerHTML='<h2>Omar checks his truck</h2><button id="plx">Close</button>'+CH.map((r,i)=>{const o=done[i]||i<=Math.max(top,cur);return'<button class="mn'+(i===cur?' nw':'')+(o?'':' lk')+'" id="mn'+i+'" '+(o?'':'disabled ')+'style="left:'+(60+(i%2)*750)+'px;top:'+(120+(i/2|0)*140)+'px"><b>'+r[0]+'</b><span>'+r[1]+'</span><em>'+r[2]+'</em></button>'}).join('')+'<div style="position:absolute;left:60px;top:848px;font-size:18px;line-height:26px">Voices: Kyutai Pocket TTS and CSTR VCTK Corpus, CC BY 4.0, changed for this story. Photos: Pexels. The people and the problems are examples.</div>';$('plx').onclick=()=>plan(false);CH.forEach((_,i)=>{const b=$('mn'+i);b.onclick=()=>{if(b.disabled)return;was=false;$('plan').className='';pz(false);go(i)}})}
// the module fills the window. On an upright phone it lies on its side, so it is big when the phone is turned, even when the phone's own turning is switched off
const touch=()=>window.__touch||matchMedia('(pointer:coarse)').matches;
function fit(){const w=innerWidth,h=innerHeight,t=VW.turn=h>w*1.05&&touch(),k=VW.k=t?Math.min(h/1600,w/900):(Math.abs(w/1600-h/900)<.003?Math.max:Math.min)(w/1600,h/900);$('st').style.transform=t?'translate('+(w+900*k)/2+'px,'+(h-1600*k)/2+'px) rotate(90deg) scale('+k+')':'translate('+(w-1600*k)/2+'px,'+(h-900*k)/2+'px) scale('+k+')';document.body.classList.toggle('up',t);if(!t&&$('tn').className)turned()}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));fit();dots();if(document.readyState==='complete')pump();else addEventListener('load',pump);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&$('ov').className==='gone')pz(true)});
let turned=()=>{};
// one press starts everything. On an upright phone a card first asks the person to turn it
function begin(){if(began)return;began=1;openSound();$('go').textContent='Starting...';const s=()=>{$('uv').className='gone';go(0)};if(!VW.turn)return s();$('uv').className='gone';$('tn').className='on';turned=()=>{clearTimeout(t);turned=()=>{};$('tn').className='';s()};const t=setTimeout(()=>turned(),4200);$('tn').onclick=()=>turned()}
let began=0;['go','ug'].forEach(i=>{const b=$(i);b.textContent='Press to start';b.className='rd';b.onclick=begin});window.__up=1;if(window.__early)begin();

