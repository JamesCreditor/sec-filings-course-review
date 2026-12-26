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
const sign=(n,s)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#fff"/><circle cx="50" cy="50" r="41" fill="#fff" stroke="#d3202a" stroke-width="11"/><text x="50" y="64" text-anchor="middle" font-size="40" font-weight="700" fill="#14141c">'+n+'</text></svg>';
const IC={
 map:svg(120,100,'0 0 120 100','<g '+LN5+'><path d="M8 22l34-12 36 12 34-12v68L78 90 42 78 8 90z"/><path d="M42 10v68M78 22v68" stroke-width="4"/></g><path d="M20 68c14-22 30 4 44-16s20-14 34-20" fill="none" stroke="#D4480C" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 13"/>'),
 lamp:svg(140,100,'0 0 140 100','<g '+LN5+'><path d="M62 22c-34 0-46 14-46 28s12 28 46 28c10-14 10-42 0-56z"/></g><path d="M84 28h38M86 50h38M84 72h38" stroke="#D4480C" stroke-width="7" stroke-linecap="round"/>'),
 moon:svg(110,100,'0 0 110 100','<path d="M66 10a42 42 0 100 80 34 34 0 010-80z" fill="#14141c"/><path d="M88 20v14M81 27h14M96 52v10M91 57h10" stroke="#D4480C" stroke-width="5" stroke-linecap="round"/>'),
 horn:svg(130,100,'0 0 130 100','<g '+LN5+'><path d="M12 38h22l36-24v72L34 62H12z"/></g><path d="M86 34c8 9 8 23 0 32M102 22c14 16 14 40 0 56" fill="none" stroke="#D4480C" stroke-width="7" stroke-linecap="round"/>'),
 wait:svg(100,100,'0 0 100 100','<path d="M32 6h36l26 26v36L68 94H32L6 68V32z" fill="#d3202a"/><path d="M36 32v36M64 32v36" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'),
 pass:svg(120,100,'0 0 120 100','<path d="M34 92V62c0-22 42-12 42-36V20" fill="none" stroke="#D4480C" stroke-width="10" stroke-linecap="round"/><path d="M60 28L76 10l16 18" fill="none" stroke="#D4480C" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="22" y="22" width="22" height="26" rx="5" fill="#14141c"/>'),
 note:svg(110,100,'0 0 110 100','<g '+LN5+'><path d="M40 76V20l46-10v56" stroke-width="8"/><ellipse cx="28" cy="78" rx="13" ry="10" fill="#14141c"/><ellipse cx="74" cy="68" rx="13" ry="10" fill="#14141c"/></g>'),
 road:svg(120,100,'0 0 120 100','<path d="M44 8h32l36 84H8z" fill="#14141c"/><path d="M60 16v12M60 40v16M60 68v18" stroke="#FDBA74" stroke-width="7" stroke-linecap="round"/>'),
 brake:svg(130,110,'0 0 130 110','<path d="M96 4L74 46" stroke="#14141c" stroke-width="12" stroke-linecap="round"/><rect x="18" y="42" width="88" height="56" rx="12" fill="#14141c"/><path d="M34 58h56M34 70h56M34 82h56" stroke="#FDBA74" stroke-width="6" stroke-linecap="round"/>')};
const box=(ic,t)=>'<span class="oc">'+ic+'<span>'+t+'</span></span>';
const pho=(n,a)=>'<img src="img/'+n+'.webp" alt="'+a+'" style="width:100%;height:100%;object-fit:cover;border-radius:20px;display:block">';
// answers in a column on the right, and a real picture on the left
const col=(id,i,ic,t)=>op(id,860,60+i*214,680,190,'<span class="oc rw">'+ic+'<span>'+t+'</span></span>',t.replace('<br>',' '));
const side=(n,a)=>'<div class="card pop" id="pc" style="left:60px;top:60px;width:750px;height:618px;padding:12px">'+pho(n,a)+'</div>';
async function pick(ids,good,key,P){let n=0;window.__good=$(good);for(;;){const x=await choose(ids.map($),n>1?$(good):null);nocap();if(x.id===good){x.classList.add('yes');fx('ok',.35);return}n++;fx('no',.4);x.classList.add('no','bad');await say(P[x.id]);x.classList.remove('no','bad');cap(key,1)}}
const pose=(e,n)=>{e.querySelector('img').src=n};
async function walk(e,x,y,s,ms){e.classList.add('wlk');mv(e,'translate('+x+'px,'+y+'px) scale('+s+')',ms,'linear');await wait(ms);e.classList.remove('wlk')}
async function come(e){void e.offsetWidth;e.classList.add('in')}

/* 1. PLAN THE ROAD */
const bl=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10" fill="#e6dccd"/>';
const MAP='<div class="card" id="map"><svg width="1480" height="640" viewBox="0 0 1480 640"><rect width="1480" height="640" fill="#f6f0e6"/><path d="M1180 0c30 60 90 70 120 130s110 60 180 90V0z" fill="#bfe0f2"/><path d="M0 560c160-40 300 10 460 30s200-20 330 50H0z" fill="#dcead0"/>'
+[[60,40,150,110],[240,40,210,110],[480,40,150,110],[660,40,220,110],[910,40,200,110],[60,190,150,90],[1210,250,200,70],[60,400,150,110],[300,440,190,90],[520,440,200,90],[750,440,170,90],[950,440,190,90],[300,200,150,80],[960,200,170,80],[1210,440,210,120]].map(b=>bl(...b)).join('')
+'<path d="M255 345H1185M255 345V575H1185V345" fill="none" stroke="#fff" stroke-width="40" stroke-linejoin="round"/><path id="rd1" d="M255 345H1185" fill="none" stroke="#D4480C" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" class="rt"/><path id="rd2" d="M255 345V575H1185V345" fill="none" stroke="#1b7f4d" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" class="rt g"/>'
+'<g transform="translate(610,186)"><rect x="0" y="34" width="180" height="86" rx="6" fill="#fff" stroke="#14141c" stroke-width="5"/><path d="M-8 36L90-14l98 50z" fill="#D4480C" stroke="#14141c" stroke-width="5" stroke-linejoin="round"/><path d="M76 120V82h28v38M24 58h28v22H24zM128 58h28v22h-28z" fill="none" stroke="#14141c" stroke-width="5"/><path d="M90-14v-44h36l-9 11 9 11H90" fill="#1577c9" stroke="#14141c" stroke-width="4"/></g>'
+'<circle cx="255" cy="345" r="26" fill="#14141c"/><circle cx="255" cy="345" r="11" fill="#fff"/><circle cx="1185" cy="345" r="26" fill="#14141c"/><circle cx="1185" cy="345" r="11" fill="#fff"/></svg><b class="pl" style="left:166px;top:246px">Start</b><b class="pl" style="left:1106px;top:246px">Home</b><b class="pl sc" style="left:830px;top:236px">School</b><div id="tk"><svg width="96" height="56" viewBox="0 0 96 56"><rect x="2" y="6" width="58" height="34" rx="14" fill="#fff" stroke="#14141c" stroke-width="5"/><path d="M62 14h16l14 14v14H62z" fill="#F97316" stroke="#14141c" stroke-width="5" stroke-linejoin="round"/><circle cx="20" cy="44" r="9" fill="#14141c"/><circle cx="74" cy="44" r="9" fill="#14141c"/></svg></div></div>';
async function s1(){
 const a=shot('<div class="still">'+TRK('A white fuel truck')+'</div><div class="mor"></div>'+man('om','front',20,60,350,{s:'transform:translateX(-430px)'}));
 await cut(null,a);await wait(300);const o=$('om');pose(o,'img/omar_walk.webp');await walk(o,0,0,1,1200);pose(o,'img/omar_front.webp');await say('a1');await say('a2');
 const b=shot(SOFT('soft')+MAP);await cut(a,b);await say('a3');$('rd1').classList.add('on');await say('a4');$('rd2').classList.add('on');await say('a5');
 el(op('o1',540,372,300,96,'<span class="rn o">1</span>Road one','Road one'),b);el(op('o2',540,582,300,96,'<span class="rn gr">2</span>Road two','Road two'),b);await show(['o1','o2']);await say('a6',1);await quiz([$('o1'),$('o2')],$('o2'),'a6','a8');
 $('o1').classList.remove('in');$('rd1').classList.remove('on');$('tk').classList.add('go');await say('a7');await wait(1500)}

/* 2. DANGER ON THE ROAD */
async function s2(){
 const a=shot(TRK('The fuel truck drives on a desert road')+'<div class="str"></div>');await cut(null,a);await say('b1');await wait(500);
 const b=shot('<div class="l">'+w3('camels','left:0;top:0;width:1600px;height:833px','Camels walk from the desert onto the road')+'</div>');
 const ring=(id,x,y,w,h,n)=>el('<button class="op bare pop rgn" id="'+id+'" disabled aria-label="'+n+'" data-at="'+[x,y,w,h]+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px"><i></i></button>',b);
 ring('p1',10,170,510,480,'Near the left side');ring('p2',960,560,400,140,'The road');ring('p3',860,62,330,120,'The hills');
 await cut(a,b);await wait(300);await show(['p3','p2','p1']);await say('b2',1);await pick(['p1','p2','p3'],'p1','b2',{p2:'b3',p3:'b3'});
 ['p2','p3'].forEach(i=>$(i).classList.remove('in'));await say('b4');
 const c=shot(SOFT('soft')+side('camels','Camels on the road'));[['o1',IC.horn,'Use the horn'],['o2',IC.wait,'Slow down and wait'],['o3',IC.pass,'Go around them fast']].forEach((x,i)=>el(col(x[0],i,x[1],x[2]),c));
 await cut(b,c);await show(['pc','o1','o2','o3']);await say('b5',1);await pick(['o1','o2','o3'],'o2','b5',{o1:'b7',o3:'b8'});['o1','o3'].forEach(i=>$(i).classList.remove('in'));await say('b6');await wait(300);
 const d=shot('<div class="l zin">'+w3('road2','left:0;top:0;width:1600px;height:833px','The empty road')+'</div>'+man('om2','happy',30,60,350));await cut(c,d);await say('b9');await wait(300)}

/* 3. SPEED */
async function s3(){
 const b=shot('<div class="l zin2">'+w3('road60','left:0;top:0;width:1600px;height:833px','A desert road with a sign that says 60')+'<i id="sr"></i></div><div class="pop" id="bs">'+sign(60,240)+'</div><div class="card pop" id="spd"><svg width="330" height="250" viewBox="0 0 330 250"><path d="M45 215A128 128 0 11285 215" fill="none" stroke="#e6dfd6" stroke-width="26" stroke-linecap="round"/><path d="M45 215A128 128 0 01218 49" fill="none" stroke="#1b7f4d" stroke-width="26" stroke-linecap="round"/><path d="M218 49A128 128 0 01285 215" fill="none" stroke="#c62828" stroke-width="26" stroke-linecap="round"/><g id="nd"><path d="M165 170V66" stroke="#14141c" stroke-width="10" stroke-linecap="round"/></g><circle cx="165" cy="170" r="16" fill="#14141c"/></svg><b id="nm">80</b></div>');
 await cut(null,b);await wait(300);$('sr').classList.add('on');await say('c1');await show(['bs']);come($('spd'));fx('pop',.3);await wait(300);later(()=>$('spd').classList.add('hi'),1700);await say('c2');
 const k=el(op('bk1',1190,330,330,300,box(IC.brake,'Brake'),'The brake'),b);k.dataset.hx=240;await show(['bk1']);await say('c3',1);await press([k]);nocap();k.classList.add('dn1');fx('thud',.3);$('spd').classList.add('lo');for(let v=79;v>=60;v--){$('nm').textContent=v;await wait(85)}k.classList.remove('dn1');k.classList.add('yes');$('spd').classList.remove('hi');$('spd').classList.add('ok2');fx('ok',.35);await say('c4');await wait(300);
 const c=shot(SOFT('soft')+man('om','front',60,30,380));[40,60,80].forEach((n,i)=>el('<div class="pop sgn" id="g'+i+'" style="left:'+(560+i*330)+'px">'+sign(n,270)+'</div>',c));await cut(b,c);await show(['g0','g1','g2'],380);await say('c5');pose($('om'),'img/omar_happy.webp');await say('c6');await wait(300)}

/* 4. NIGHT */
const NIGHT=a=>w3('nightoff','left:0;top:0;width:1600px;height:833px',a)+'<div id="lon">'+w3('nighton','left:0;top:0;width:1600px;height:833px','')+'</div>';
async function s4(){
 const b=shot('<div class="l zin">'+NIGHT('A dark road at night')+'</div>');await cut(null,b);await wait(300);await say('d1');await say('d2');
 const k=el(op('sw1',1150,330,350,300,box(IC.lamp,'Lights'),'The switch for the lights'),b);k.dataset.hx=250;await show(['sw1']);await say('d3',1);await press([k]);nocap();k.classList.add('yes');$('lon').classList.add('on');fx('ok',.35);await say('d4');k.classList.remove('in');await say('d5');
 const c=shot(SOFT('soft')+'<div class="nit2"></div>');el(op('o1',90,140,640,436,pho('near1','A truck very near, in front'),'The left picture'),c);el(op('o2',870,140,640,436,pho('far1','A truck far in front'),'The right picture'),c);
 await cut(b,c);await show(['o1','o2']);await say('d6',1);await quiz([$('o1'),$('o2')],$('o2'),'d6','d8');$('o1').classList.remove('in');await say('d7');await wait(300)}

/* 5. TIRED */
async function s5(){
 const b=shot('<div class="l zin" id="dr">'+w3('nighton','left:0;top:0;width:1600px;height:833px','The road at night')+'</div><i class="eye"></i>');await cut(null,b);b.classList.add('zz');await say('e1');await say('e2');
 const c=shot(SOFT('soft')+side('nighton','The dark road').replace('<img','<img class="mid"'));[['o1',IC.note,'Play loud music'],['o2',IC.road,'Drive home fast'],['o3',IC.moon,'Stop and rest']].forEach((x,i)=>el(col(x[0],i,x[1],x[2]),c));
 await cut(b,c);await show(['pc','o1','o2','o3']);await say('e3',1);await pick(['o1','o2','o3'],'o3','e3',{o1:'e5',o2:'e6'});['o1','o2'].forEach(i=>$(i).classList.remove('in'));
 const d=shot('<div class="l zin">'+w3('parked','left:0;top:0;width:1600px;height:833px','Trucks stand at a safe rest place')+'</div>');await cut(c,d);await say('e4');
 const a=shot('<div class="l">'+w3('parked','left:0;top:0;width:1600px;height:833px;filter:blur(9px) brightness(1.15)','')+'</div>'+man('om','front',330,40,380));el('<div id="tel" class="tin"><div id="scn"><div id="cal"><b>Office</b><div class="sw">'+'<i></i>'.repeat(9)+'</div></div></div></div>',a);
 await cut(d,a);$('tel').classList.remove('tin');await wait(600);$('tel').classList.add('rg2');fx('ring',.35);await wait(1500);$('tel').classList.remove('rg2');await say('e7');$('cal').classList.add('tlk');await say('e8');$('cal').classList.remove('tlk');await wait(200);
 const m=shot(TRK('The truck drives in the morning')+'<div class="str"></div><div class="mor"></div>');await cut(a,m);await say('e9');await wait(300)}

/* 6. REMEMBER */
async function s6(){
 const a=shot(SOFT('soft')+man('om','happy',30,30,380)),S=[['k1',IC.map,'Plan the<br>safe road','f2'],['k2',sign(60,100),'Look at the<br>speed sign','f3'],['k3',IC.lamp,'Turn on<br>the lights','f4'],['k4',IC.moon,'Stop<br>and rest','f5']],X=[450,1010],Y=[70,390],pos=[3,1,0,2];
 S.forEach((s,i)=>el(op(s[0],X[pos[i]%2],Y[pos[i]/2|0],520,280,box(s[1],s[2])+'<b class="nb"></b>',s[2].replace('<br>',' ')),a));
 await cut(null,a);await wait(300);await show(['k1','k2','k3','k4'].sort((x,y)=>pos[+x[1]-1]-pos[+y[1]-1]));await say('f1',1);
 for(let i=0,left=S.map(s=>$(s[0]));i<4;i++){let n=0;const g=$(S[i][0]);window.__good=g;for(;;){const b=await choose(left,n>1?g:null);nocap();if(b===g){g.classList.add('yes','got');g.querySelector('.nb').textContent=i+1;fx('ok',.35);break}n++;fx('no',.4);b.classList.add('no','bad');await say('fa');b.classList.remove('no','bad');cap('f1',1)}left=left.filter(x=>x!==g);await say(S[i][3]);i<3&&cap('f1',1)}
 S.forEach((s,i)=>{const e=$(s[0]);mv(e,'translate('+(X[i%2]-X[pos[i]%2])+'px,'+(Y[i/2|0]-Y[pos[i]/2|0])+'px)',900)});await wait(1500);
 const c=shot('<div class="still">'+TRK('The truck is home')+'</div><div class="mor"></div>'+man('om2','happy',20,60,350));await cut(a,c);fx('title',.4);conf(c);await say('fb');await say('fc')}

const SC=[s1,s2,s3,s4,s5,s6];
const CH=[['1','Plan the road','Pick the safe road'],['2','Danger','Find the danger'],['3','Speed','Look at the sign'],['4','Night','Lights and space'],['5','Tired','Pick what to do'],['6','Remember','Put the steps in order']];
/* saving: in the browser, and in the LMS (SCORM 1.2) when there is one */
let API=null;(function(){try{let w=window,n=0;while(w&&!w.API&&w.parent&&w.parent!==w&&n++<8)w=w.parent;API=w&&w.API||null}catch(e){API=null}try{const v=API?(API.LMSInitialize(''),API.LMSGetValue('cmi.suspend_data')):localStorage.getItem('jfkc-sj');(v||'').split(',').forEach(i=>{if(i!==''&&SC[+i])done[+i]=1})}catch(e){}})();
function save(){const v=Object.keys(done).join(',');try{if(API){API.LMSSetValue('cmi.suspend_data',v);API.LMSSetValue('cmi.core.lesson_location',String(cur));API.LMSSetValue('cmi.core.lesson_status',SC.every((_,i)=>done[i])?'completed':'incomplete');API.LMSCommit('')}else localStorage.setItem('jfkc-sj',v)}catch(e){}}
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
function draw(){let top=0;while(done[top])top++;$('plan').innerHTML='<h2>Omar drives home safely</h2><button id="plx">Close</button>'+CH.map((r,i)=>{const o=done[i]||i<=Math.max(top,cur);return'<button class="mn'+(i===cur?' nw':'')+(o?'':' lk')+'" id="mn'+i+'" '+(o?'':'disabled ')+'style="left:'+(60+(i%2)*750)+'px;top:'+(120+(i/2|0)*140)+'px"><b>'+r[0]+'</b><span>'+r[1]+'</span><em>'+r[2]+'</em></button>'}).join('')+'<div style="position:absolute;left:60px;top:848px;font-size:18px;line-height:26px">Voices: Kyutai Pocket TTS and CSTR VCTK Corpus, CC BY 4.0, changed for this story. Photos: Pexels. The people, the map and the speed numbers are examples.</div>';$('plx').onclick=()=>plan(false);CH.forEach((_,i)=>{const b=$('mn'+i);b.onclick=()=>{if(b.disabled)return;was=false;$('plan').className='';pz(false);go(i)}})}
// the module fills the window. On an upright phone it lies on its side, so it is big when the phone is turned, even when the phone's own turning is switched off
const touch=()=>window.__touch||matchMedia('(pointer:coarse)').matches;
function fit(){const w=innerWidth,h=innerHeight,t=VW.turn=h>w*1.05&&touch(),k=VW.k=t?Math.min(h/1600,w/900):(Math.abs(w/1600-h/900)<.003?Math.max:Math.min)(w/1600,h/900);$('st').style.transform=t?'translate('+(w+900*k)/2+'px,'+(h-1600*k)/2+'px) rotate(90deg) scale('+k+')':'translate('+(w-1600*k)/2+'px,'+(h-900*k)/2+'px) scale('+k+')';document.body.classList.toggle('up',t);if(!t&&$('tn').className)turned()}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));fit();dots();if(document.readyState==='complete')pump();else addEventListener('load',pump);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&$('ov').className==='gone')pz(true)});
let turned=()=>{};
// one press starts everything. On an upright phone a card first asks the person to turn it
function begin(){if(began)return;began=1;openSound();$('go').textContent='Starting...';const s=()=>{$('uv').className='gone';go(0)};if(!VW.turn)return s();$('uv').className='gone';$('tn').className='on';turned=()=>{clearTimeout(t);turned=()=>{};$('tn').className='';s()};const t=setTimeout(()=>turned(),4200);$('tn').onclick=()=>turned()}
let began=0;['go','ug'].forEach(i=>{const b=$(i);b.textContent='Press to start';b.className='rd';b.onclick=begin});window.__up=1;if(window.__early)begin();

addEventListener('scroll',e=>{const t=e.target===document?document.scrollingElement:e.target;t.scrollTop=0;t.scrollLeft=0},true); // the page never moves
