/* player: one instruction at a time, one voice at a time, every button waits for the voice */
'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const el=(t,c,h,p)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;if(p)p.appendChild(e);return e};
const App=$('#app'),Main=$('#main'),Pic=$('#pic'),Pan=$('#pan'),Cap=$('#cap'),Nx=$('#next'),Ttl=$('#ttl'),Steps=$('#steps');
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[ri(0,a.length-1)],r1=(v,d=1)=>+v.toFixed(d),f1=(v,d=1)=>(+v).toFixed(d);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a},esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* saved work */
const K='jj1';let S={done:{},rec:{},home:{},snd:1};try{S=Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
/* size */
let mode='';
function fit(){const w=innerWidth,h=innerHeight;let k;App.classList.remove('port','sm');if(w<h*.85){k=Math.min(w/400,h/720);mode='port'}else if(h<520){k=Math.min(w/760,h/372);mode='sm'}else{k=Math.min(w/1280,h/700);mode=''}if(mode)App.classList.add(mode);App.style.width=w/k+'px';App.style.height=h/k+'px';App.style.transform=`scale(${k})`}
addEventListener('resize',fit);if(window.visualViewport)visualViewport.addEventListener('resize',fit);fit();
/* one screen at a time: a new screen drops everything the old one was waiting for */
let tok=0;const P=f=>{const t=tok;return new Promise(r=>f(v=>{if(t===tok)r(v)}))},wait=ms=>P(r=>setTimeout(r,ms));
const A=new Audio();let stopA=null;
function hush(){if(stopA)stopA();stopA=null;try{A.pause()}catch(e){}}
function cap(t){Cap.style.opacity=0;const q=tok;setTimeout(()=>{if(q!==tok)return;Cap.textContent=t;Cap.classList.toggle('lg',t.length>135);Cap.style.opacity=1},160)}
function say(id){hush();const t=D.l[id];cap(t);lock();return P(r=>{let ok=0,tm;const end=()=>{if(ok)return;ok=1;clearTimeout(tm);A.onended=A.onerror=null;stopA=null;setTimeout(r,220)};stopA=()=>{ok=1;clearTimeout(tm);A.onended=A.onerror=null};const read=()=>{clearTimeout(tm);tm=setTimeout(end,Math.max(1500,t.length*52))};
 if(!S.snd)return read();A.onended=end;A.onerror=read;A.src=`a/${id}.mp3`;tm=setTimeout(end,t.length*120+5000);const p=A.play();if(p&&p.catch)p.catch(()=>{if(!ok)read()})})}
const lock=()=>{Nx.disabled=true};
const next=(l='Next')=>P(r=>{Nx.textContent=l;Nx.classList.remove('hid');Nx.disabled=false;Nx.onclick=()=>{Nx.disabled=true;Nx.onclick=null;r()}});
$('#snd').onclick=()=>{S.snd=S.snd?0:1;save();sndI();if(!S.snd){const e=A.onended;try{A.pause()}catch(x){}if(e)setTimeout(e,1200)}};const sndI=()=>$('#snd').classList.toggle('off',!S.snd);sndI();
const REVIEW=new URLSearchParams(location.search).get('review')==='1';
$('#home').onclick=()=>go(map);
function go(f,...a){tok++;hush();if(window.Lab3D)Lab3D.close();Nx.onclick=null;lock();Nx.textContent='Next';Nx.classList.remove('hid');Main.className='';Pan.innerHTML='';const badge=$('.mediabadge',Pic);if(badge)badge.remove();const t=tok;Promise.resolve().then(()=>{if(t===tok)return f(...a)}).catch(e=>{console.error(e)})}
/* pictures and clips */
let Lay=null;
function layer(h='',c=''){const o=Lay;Lay=el('div','lay '+c,h,Pic);const n=Lay;requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add('on')));if(o){o.classList.add('old');setTimeout(()=>o.remove(),750)}return n}
const im=n=>D.png.includes(n)?`img/${n}.webp`:`img/${n}.jpg`;
const pic=(n,x='')=>layer(`<img class="bg" alt="" src="${im(n)}"${x}>`);
const ov=(h,p=Lay)=>{const e=el('div','ov',`<svg class="cht" viewBox="0 0 480 270">${h}</svg>`,p);e.style.pointerEvents='none';return e};
/* plays a clip and rests on its last frame; the still picture stands in if video cannot play */
function clip(n,o={}){const l=o.keep?Lay:pic(n+'_a'),v=el('video');v.muted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.preload='auto';v.loop=!!o.loop;v.src=`v/${n}.mp4`;const bg=$('img.bg',l);if(bg)bg.after(v);else l.appendChild(v);l.vid=v;
 return P(r=>{let ok=0;const end=()=>{if(ok)return;ok=1;r(l)},still=()=>{if(ok)return;const i=$('img.bg',l);if(i){v.remove();i.src=im(n+'_b')}setTimeout(end,900)};v.onended=end;v.onerror=still;if(o.loop)setTimeout(end,600);else setTimeout(end,(o.max||13)*1000);const p=v.play();if(p&&p.catch)p.catch(still)})}
/* tap: glowing points in the picture, one of them ends the wait */
const tap=(L,o={})=>P(r=>{const p=o.on||Lay;L=Array.isArray(L)?L:[L];const B=L.map((h,i)=>{const b=el('button','hot'+(o.sm?' sm':''),'',p);b.style.left=h.x+'%';b.style.top=h.y+'%';b.setAttribute('aria-label',h.l||'Tap here');b.onclick=()=>{if(!o.many)B.forEach(z=>z.remove());r(i)};return b})});
/* the panel */
let Rec=null,W=null;
function panel(t){Pan.innerHTML='';const c=el('div','card','',Pan);c.innerHTML=`<h3>${t}</h3><table class="rec"></table>`;Rec=$('.rec',c);Rec.L=[];W=el('div','','',Pan);return W}
const rowsMax=()=>mode==="sm"?2:mode==="port"?3:7;
function rec(l,v,u=''){Rec.L.push([l,v,u]);Rec.innerHTML=Rec.L.slice(-rowsMax()).map(x=>`<tr><td>${x[0]}</td><td>${x[1]}${x[2]}</td></tr>`).join('')}
/* a full panel drops its oldest rows, so nothing runs off the screen */
const trim=()=>{const fit2=()=>{for(const c of Pan.children)c.style.zoom='';for(const z of[.94,.88,.82,.76]){if(Pan.scrollHeight<=Pan.clientHeight+1)break;for(const c of Pan.children)c.style.zoom=z}};if(!Rec||!Rec.isConnected)return fit2();const R=$$('tr',Rec);R.forEach(r=>r.style.display='');for(const r of R){if(Pan.scrollHeight<=Pan.clientHeight+1)break;r.style.display='none'}fit2()};if(window.MutationObserver)new MutationObserver(()=>{trim()}).observe(Pan,{childList:true,subtree:true});
const box=h=>{W.innerHTML='';return el('div','card',h,W)};
const btns=(L,p)=>P(r=>{const d=el('div','row','',p||box(''));L.forEach((t,i)=>{const b=el('button','btn'+(t[0]==='~'?' alt':''),t.replace('~',''),d);b.onclick=()=>{d.remove();r(i)}})});
const num=s=>{s=String(s).trim().replace(',','.').replace(/[^0-9.\-]/g,'');return s===''||isNaN(+s)?null:+s};
/* a reading or a sum that the learner types. First miss: a hint. Second miss: the working. */
async function ask(o){Pan.classList.remove('q');const c=box(`<h3>${o.t||''}</h3>${o.p?`<p>${o.p}</p>`:''}`);if(!o.t)$('h3',c).remove();const d=el('div','ask',`<input inputmode="decimal" autocomplete="off" aria-label="${esc(o.t||'Reading')}" disabled><span>${o.u||''}</span><button class="btn" disabled>Check</button>`,c),i=$('input',d),b=$('button',d);if(o.src)el('small','',o.src,c);
 if(o.s)await say(o.s);i.disabled=b.disabled=false;let n=0,fb;
 return P(r=>{const chk=()=>{const v=num(i.value);if(v==null){i.focus();return}if(Math.abs(v-o.a)<=o.tol+1e-9){i.disabled=b.disabled=true;if(fb)fb.remove();r(v);return}n++;if(fb)fb.remove();fb=el('div','fb',n===1?o.h:(o.w||o.h),c)};b.onclick=chk;i.onkeydown=e=>{if(e.key==='Enter')chk()}})}
/* choose one: wrong answers say why and stay open for another try */
async function mcq(o){Pan.classList.add('q');const c=box(`${o.t?`<h3>${o.t}</h3>`:''}${o.p||''}`),L=(o.keep?o.o.map((x,i)=>i):shuf(o.o.map((x,i)=>i))),B=L.map(i=>{const b=el('button','op',o.o[i][0],c);b.disabled=true;return b});if(o.s)await say(o.s);B.forEach(b=>b.disabled=false);let n=0,fb;
 return P(r=>B.forEach((b,j)=>b.onclick=()=>{const i=L[j];if(o.free){B.forEach(z=>z.disabled=true);b.classList.add('y');return r(i)}if(fb)fb.remove();if(i===o.a){B.forEach(z=>{z.disabled=true;if(z!==b)z.style.display='none'});b.classList.add('y');if(o.o[i][1])fb=el('div','fb ok',o.o[i][1],c);r(n)}else{n++;b.disabled=true;b.classList.add('n');if(o.o[i][1])fb=el('div','fb',o.o[i][1],c)}}))}
const note=(t,ok)=>{const c=box('');el('div','fb'+(ok?' ok':''),t,c).style.marginTop=0;return c};
/* films: each shot has one picture and one voice line; the next shot starts when both end */
async function film(id){Main.className='full film';const f=D.films[id];lock();
 for(const s of f){let p;if(s.c)p=clip(s.c);else{pic(s.p);p=wait(300)}if(s.leg)el('div','lgd',s.leg.map(x=>`<span><i style="background:${x[0]}"></i>${x[1]}</span>`).join(''),Lay);if(s.svg)ov(s.svg());const n=Lay;if(s.big)s.big.forEach((b,i)=>{const e=el('div','big',b,n);if(i)e.classList.add('b2');e.style.opacity=0;setTimeout(()=>{e.style.transition='opacity .6s';e.style.opacity=1},900+i*2600)});await Promise.all([p,say(s.s)]);await wait(250)}
 const b=el('button','btn alt arb','Watch again',Lay);b.onclick=()=>go(step,id,0);await next()}
/* map and the way through a topic */
const T={safe:{t:'Safety start',s:[['Start',()=>safety()]]},
 '1.1':{t:'Jam versus jelly characteristics',n:'1.1'},'1.2':{t:'Fruit selection and preparation',n:'1.2'},'1.3':{t:'Pectin and gel formation',n:'1.3'}},SN=['See it','Explore it','Practise it','Do it','Show it'];
const isD=(t,i)=>!!(S.done[t]||[])[i],mark=(t,i)=>{(S.done[t]=S.done[t]||[])[i]=1;save()},all=t=>t==='safe'?isD('safe',0):[0,1,2,3,4].every(i=>isD(t,i));
function topicOpen(t){if(REVIEW)return true;if(t==='1.1')return all('safe');if(t==='1.2')return all('1.1');if(t==='1.3')return all('1.2');return false}
function testOpen(){return REVIEW||(all('1.1')&&all('1.2')&&all('1.3'))}
function stepOpen(t,i){if(REVIEW)return true;if(!topicOpen(t))return false;return i===0||isD(t,i)||isD(t,i-1)}
function lockWhy(t){if(t==='1.1')return 'Finish Safety start before Topic 1.1.';if(t==='1.2')return 'Finish Topic 1.1 before Topic 1.2.';if(t==='1.3')return 'Finish Topic 1.2 before Topic 1.3.';if(t==='test')return 'Finish Topics 1.1, 1.2 and 1.3 before the module test.';return 'Finish Safety start before you open this.'}
function filmCount(t){return (D.films[t]||[]).filter(s=>s.c).length}
function xrKind(t){return t==='1.2'?'VR':'AR'}
function rail(t,i){Steps.innerHTML='';if(!t)return;SN.forEach((n,j)=>{const open=stepOpen(t,j),badge=j===0?'3D':j===1?xrKind(t):'',label=badge?n+' · '+badge:n,b=el('button',(j===i?'on':'')+(isD(t,j)?' dn':'')+(open?'':' lk'),`<i>${j+1}</i><span>${label}</span>${badge?'<em class="xb">'+badge+'</em>':''}`,Steps);b.setAttribute('aria-label',open?label:label+', locked');b.onclick=()=>{if(!stepOpen(t,j)){cap('Finish the step before this one first.');return}go(step,t,j)}})}
function mediaNote(t,i){const old=$('.mediabadge',Pic);if(old)old.remove();if(i>1)return;const n=filmCount(t),text=i===0?n+' films · 3D':xrKind(t)+' activity';const box=el('div','mediabadge','',Pic);box.innerHTML='<b>'+text+'</b><span>3D</span><span>'+xrKind(t)+'</span>'}
async function step(t,i){if(!stepOpen(t,i)){go(map);return}S.at=[t,i];save();Ttl.textContent=`${t}  ${T[t].t}`;rail(t,i);const run=[()=>film(t),()=>XR[t](),()=>lab(t),()=>home(t),()=>check(t)][i]();mediaNote(t,i);await run;mark(t,i);if(i<4)go(step,t,i+1);else go(map)}
function recd(){if(!all('safe'))return'safe';for(const t of['1.1','1.2','1.3'])if(!all(t))return t;return S.pass?'m2':'test'}
async function map(){Main.className='full';Ttl.textContent='Jam & Jelly Processing';rail();Nx.classList.add('hid');const g=recd(),L=layer('','cmap');L.style.opacity=1;const m=el('div','course','',L);
 const first=t=>{const i=[0,1,2,3,4].findIndex(i=>!isD(t,i));return i<0?0:i};
 const tell=msg=>{const old=$('.lockmsg',m);if(old)old.remove();el('p','lockmsg',msg,m);cap(msg)};
 el('div','intro','<small>Course map</small><h2>Jam &amp; Jelly Processing</h2><p>Five modules take a batch from the fruit to a costed jar. Module 1 is open. Modules 2 to 5 are planned.</p><p>By the end of Module 1 you can tell jam from jelly, choose and prepare fruit, and explain how pectin, acid and sugar make a gel. You also work safely with hot sugar and glass.</p><p>The three topics use 14 films. Topic 1.1 and Topic 1.3 each have an AR activity. Topic 1.2 has a VR activity. If 3D is not available, the same activity continues with pictures.</p><p class="rv">For review. A food technologist has not checked this content yet.</p>',m);
 const mods=[['1','Product Fundamentals','Weeks 1–2','Ready'],['2','Formulation','Weeks 3–4','Planned'],['3','Processing','Weeks 5–7','Planned'],['4','Packaging and Quality','Weeks 8–9','Planned'],['5','Costing and Small-scale Production','Weeks 10–11','Planned']];
 const row=el('div','mods','',m);mods.forEach(([n,name,wk,st])=>{const b=el('button','mod'+(n==='1'?' on':''),`<small>Module ${n} · ${wk}</small><b>${name}</b><em>${st}</em>`,row);if(n!=='1')b.onclick=()=>tell('Module '+n+' is planned. Module 1 is the module you can open now.')});
 const objs=el('ol','objs','',m);[['1.1','Tell jam from jelly by the fruit, the clarity and the spread.'],['1.2','Take a fair sample, reject damaged fruit, and work out the usable yield.'],['1.3','Show that a high methoxyl gel needs acid, sugar and pectin.']].forEach(([n,t])=>el('li','',`<b>${n}</b> ${t}`,objs));
 const grid=el('div','map','',m);
 const card=(t,p)=>{const open=topicOpen(t),wrap=el('div','topic','',grid),b=el('button','mc'+(g===t?' go':'')+(open?'':' lk'),`<img alt="" src="${im(p)}"><div><small>Topic ${t}${open?'':' · Locked'}</small><b>${T[t].t}</b><span class="badges"><i>3D · ${filmCount(t)} films</i><i>${xrKind(t)}</i></span></div><em>${[0,1,2,3,4].map(i=>`<i class="${isD(t,i)?'d':''}"></i>`).join('')}</em>`,wrap);b.onclick=()=>{if(!topicOpen(t)){tell(lockWhy(t));return}go(step,t,first(t))};const link=el('button','xrgo',t==='1.2'?'Open VR activity':'Open AR activity',wrap);link.onclick=()=>{if(!topicOpen(t)){tell(lockWhy(t));return}if(!stepOpen(t,1)){tell('Finish See it before the '+(t==='1.2'?'VR':'AR')+' activity.');return}go(step,t,1)};return wrap};
 const small=(id,a,b,f,lk)=>{const e=el('button','ms'+(g===id?' go':'')+(lk?' lk':''),`<small>${a}</small><b>${b}</b>`,grid);e.onclick=()=>{if(lk){tell(lockWhy(id==='test'?'test':id));return}f()};return e};
 card('1.1','f11_hero_b');card('1.2','f12_ripen_b');card('1.3','f13_net_b');
 small('safe','Before you start','Safety start',()=>go(safety),false);
 small('rep','Your readings','Lab report',()=>go(report),!REVIEW&&!all('safe'));
 small('test',S.pass?'Passed':'Ten questions','Module test',()=>go(test),!testOpen());
 small('pdf','Read and fill in','Interactive PDF',()=>go(book,0),!REVIEW&&!all('safe'));
 small('man','Actual lab','Lab manual',()=>go(book,1),!REVIEW&&!all('safe'));
 const path=el('p','path','',m);path.innerHTML='<a href="pathway/">Watch the course pathway</a>';
 await say(g==='m2'?'map3':S.ms?'map2':'map');S.ms=1;save()}
async function cover(){Main.className='full';Ttl.textContent='Agro-Processing & Food 2.6';rail();Nx.classList.add('hid');pic('f11_hero_b');const c=el('div','cov','<small>Module 1: Product Fundamentals</small><h1>Jam & Jelly Processing</h1><p>Films, AR and VR, lab work and a test.</p><p class="rv">For review. A food technologist has not checked this content yet.</p>',Lay),b=el('button','btn','Start',c);b.onclick=()=>{A.muted=false;go(map)}}
/* safety start */
async function safety(){Ttl.textContent='Safety start';rail();Main.className='full';pic('s_tools');await say('s1');await next();clip('l3_boil',{loop:1});await say('s2');await next();pic('s_crack');await say('s3');await next();pic('s_mould');await say('s4');await next();
 Main.className='';panel('Find six hazards');const H=[['pan','Hot pan','Turn the handle in, so nobody can knock it.'],['cloth','Cloth by the heat','Keep cloths and paper away from the hot plate.'],['crack','Cracked jar','Throw it away. Hot jam can break it.'],['mould','Mould','Throw the whole jar away.'],['knife','Knife at the edge','Put it flat, away from the edge.'],['spill','Water on the bench','Wipe it now, so nobody slips.']],q=D.spots.s_bench;pic('s_bench');const l=Lay,c=el('div','cnt','0 of 6',l);await say('s5');
 await P(r=>{let n=0;H.forEach(([k,a,b])=>{const e=el('button','hot sm','',l);e.style.left=Math.min(95,q[k][0])+'%';e.style.top=q[k][1]+'%';e.setAttribute('aria-label','Part of the bench');e.onclick=()=>{e.remove();const t=el('i','tick','✓',l);t.style.left=Math.min(95,q[k][0])+'%';t.style.top=q[k][1]+'%';c.textContent=++n+' of 6';note(`<b>${a}.</b> ${b}`,1);if(n===6)setTimeout(r,1400)}})});await say('s6');await next();mark('safe',0);go(map)}
/* quick safety question before every lab */
async function quick(k){const q=D.safety[k];Main.className='';pic(q.p);Pan.innerHTML='';W=el('div','','',Pan);await mcq({s:'q0',t:q.q,o:q.o,a:q.a==null?0:q.a});await next()}
