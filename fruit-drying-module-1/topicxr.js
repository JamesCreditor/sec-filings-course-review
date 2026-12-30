/* Topic 3D animation, AR launch, and VR magic window. Falls back to a step lesson without WebGL. */
(function(){
const TOPICS={
 1:{title:'How water leaves a slice',steps:[
  ['Heat','Warm air heats the slice.','v3'],
  ['Rise','Water moves from the wet middle to the surface.','v4'],
  ['Vapour','At the surface, water turns into vapour.','v5'],
  ['Away','Moving air carries the vapour away.','v6']
 ],parts:['Peel','Flesh','Water'],task:['Tap the peel.','Tap the flesh.','Tap the water in the slice.'],model:'topic1'},
 2:{title:'Why one fruit dries first',steps:[
  ['Water','Banana has less water, so it dries first.','mm1'],
  ['Sugar','Sugar holds the last water, so sweet fruit finishes slowly.','mm2'],
  ['Skin','Skin keeps water in. Peel and cut the fruit.','mm3']
 ],parts:['Banana','Mango skin','Pineapple'],task:['Tap the banana. It has the least water.','Tap the mango skin.','Tap the pineapple.'],model:'topic2'},
 3:{title:'Heat, air and slice size',steps:[
  ['Heat','Warm heat, about 55 to 60 °C, moves the water. Too hot makes a hard crust.',''],
  ['Air','Moving air carries damp air away from the tray.',''],
  ['Slice size','Thin, even slices dry faster and finish together.','']
 ],parts:['Heat dial','Air vent','Slices'],task:['Tap the heat dial.','Tap the air vent.','Tap the slices.'],model:'topic3'}
};
function webgl(){try{const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}}
function loadScript(src,mod){return new Promise((ok,no)=>{if([...document.scripts].some(s=>s.src.includes(src.split('?')[0])))return ok();const s=document.createElement('script');if(mod)s.type='module';s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)})}
function loadThree(){if(window.THREE)return Promise.resolve();return loadScript('vendor/three.min.js?v=14')}

function buildScene(THREE,topic,vr){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(vr?0x1a2420:0xe7eee8);
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xffffff,0x8a938c,0.9));
 const key=new THREE.DirectionalLight(0xfff6ea,1.2);key.position.set(2,4,3);scene.add(key);
 const mat=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.5:r,metalness:0.05});
 const labels=[];
 function label(text,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#10241c';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='600 28px sans-serif';g.fillText(text,12,42);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.position.set(x,y,z);s.scale.set(0.52,0.13,1);root.add(s);labels.push(s);return s}
 const water=[];const parts={};
 if(topic===1){
  const slice=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.12,32),mat(0xf3e2a8,0.55));slice.rotation.x=Math.PI/2;root.add(slice);parts.Flesh=slice;
  const peel=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.045,10,32),mat(0xf0c93a,0.45));root.add(peel);parts.Peel=peel;
  for(let i=0;i<18;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8),mat(0x5eb0d6,0.2));const a=i/18*Math.PI*2;d.position.set(Math.cos(a)*0.22,Math.sin(a)*0.22,0.08);d.userData={a,r:0.18+(i%3)*0.06};root.add(d);water.push(d)}
  label('Peel',0.62,0.22,0);label('Flesh',0,-0.02,0.22);label('Water',-0.58,0.18,0);
 }else if(topic===2){
  const banana=new THREE.Group();banana.position.set(-0.7,0,0);
  for(let i=0;i<7;i++){const seg=new THREE.Mesh(new THREE.SphereGeometry(0.11,12,10),mat(0xf0c93a,0.48));const t=(i-3)/3;seg.position.set(t*0.28,0.08*t*t-0.04,0);seg.scale.set(1.15,0.85,0.9);banana.add(seg)}
  const tip=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.08,8),mat(0x6b4a22,0.6));tip.rotation.z=-0.8;tip.position.set(-0.4,0.06,0);banana.add(tip);
  root.add(banana);parts.Banana=banana;
  const mango=new THREE.Group();
  const mangoBody=new THREE.Mesh(new THREE.SphereGeometry(0.28,20,16),mat(0xe08a32,0.45));mangoBody.scale.set(1.2,0.92,1);mango.add(mangoBody);
  const blush=new THREE.Mesh(new THREE.SphereGeometry(0.16,14,12),mat(0xc4522a,0.5));blush.position.set(0.12,0.04,0.16);blush.scale.set(1,0.8,0.4);mango.add(blush);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.022,0.08,8),mat(0x5c3b1e,0.7));stem.position.set(0,0.28,0);mango.add(stem);
  root.add(mango);parts['Mango skin']=mangoBody;
  const pine=new THREE.Group();pine.position.set(0.75,0,0);
  const pineBody=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.23,0.4,16),mat(0xe0b43a,0.5));pine.add(pineBody);
  for(let i=0;i<8;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.22,6),mat(0x3f7a3a,0.55));const a=i/8*Math.PI*2;leaf.position.set(Math.cos(a)*0.06,0.28,Math.sin(a)*0.06);leaf.rotation.z=Math.cos(a)*0.45;leaf.rotation.x=-Math.sin(a)*0.45;pine.add(leaf)}
  root.add(pine);parts.Pineapple=pineBody;
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6),mat(0x5eb0d6,0.2));d.position.set(-0.7,0.2,0);d.userData={home:-0.7,speed:0.55};root.add(d);water.push(d)}
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6),mat(0x5eb0d6,0.2));d.position.set(0,0.28,0);d.userData={home:0,speed:0.28};root.add(d);water.push(d)}
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6),mat(0x5eb0d6,0.2));d.position.set(0.75,0.28,0);d.userData={home:0.75,speed:0.16};root.add(d);water.push(d)}
  label('Banana',-0.62,-0.28,0.2);label('Mango',0,-0.38,0.2);label('Pineapple',0.62,-0.32,0.2);
 }else{
  const shell=mat(0xf4f1ea,0.42);
  const back=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.95,0.06),shell);back.position.set(0,0.12,-0.32);root.add(back);
  const left=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.95,0.7),shell);left.position.set(-0.55,0.12,0);root.add(left);
  const right=left.clone();right.position.x=0.55;root.add(right);
  const top=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.06,0.7),shell);top.position.set(0,0.58,0);root.add(top);
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.15,0.08,0.7),shell);base.position.set(0,-0.34,0);root.add(base);
  const tray=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.025,0.48),mat(0xc5d0d6,0.28));tray.position.set(0,-0.02,0.02);root.add(tray);
  for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.035,16),mat(0xf0d48a,0.5));s.position.set(-0.26+(i%3)*0.26,0.02,-0.08+Math.floor(i/3)*0.2);root.add(s);if(i===0)parts.Slices=s;water.push(s)}
  const dial=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.04,18),mat(0xf2a51f,0.35));dial.rotation.x=Math.PI/2;dial.position.set(0.28,-0.22,0.36);root.add(dial);parts['Heat dial']=dial;
  const vent=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.05,0.06),mat(0x1d4a3c,0.4));vent.position.set(-0.22,0.5,0.28);root.add(vent);parts['Air vent']=vent;
  for(let i=0;i<8;i++){const a=new THREE.Mesh(new THREE.SphereGeometry(0.022,8,6),mat(0x8ec6e6,0.25));a.position.set(-0.3+i*0.08,0.22,0.18);a.userData={air:1,i};root.add(a);water.push(a)}
  label('Heat',0.42,-0.08,0.42);label('Air',-0.08,0.36,0.34);label('Slices',0.02,0.16,0.28);
 }
 const floor=new THREE.Mesh(new THREE.CircleGeometry(vr?4:1.6,32),mat(0xd5ddd6,0.9));floor.rotation.x=-Math.PI/2;floor.position.y=-0.55;scene.add(floor);
 return {scene,root,labels,water,parts};
}

function mountView(host,topic,opts){
 opts=opts||{};
 const spec=TOPICS[topic];
 const api={dispose(){host.innerHTML=''},step:0,playing:true,labels:true,exploded:false};
 if(!window.THREE||!webgl()){
  host.innerHTML=`<div class="xrfall"><p>${spec.title}</p><ol>${spec.steps.map(s=>`<li><b>${s[0]}.</b> ${s[1]}</li>`).join('')}</ol><p>This device cannot show the 3D view. The steps above are the full lesson.</p></div>`;
  api.mode='fallback';return api;
 }
 const THREE=window.THREE;
 const built=buildScene(THREE,topic,!!opts.vr);
 const camera=new THREE.PerspectiveCamera(opts.vr?70:42,1,0.05,40);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.4));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 host.innerHTML='';host.append(renderer.domElement);
 renderer.domElement.tabIndex=0;
 renderer.domElement.setAttribute('aria-label',spec.title+'. Drag to look around.');
 let theta=0.35,phi=1.12,radius=opts.vr?0.01:3.15,yaw=0,pitch=0;
 const target=new THREE.Vector3(0,0,0);
 function place(){
  if(opts.vr){camera.position.set(0,0.15,opts.vr?1.7:2.4);camera.rotation.set(pitch,yaw,0,'YXZ')}
  else{camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(target)}
 }
 place();
 function resize(){const w=host.clientWidth||600,h=host.clientHeight||420;camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 let drag=null,alive=true,t=0,last=performance.now();
 renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(opts.vr){yaw-=dx*0.005;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*0.005))}else{theta-=dx*0.005;phi=Math.max(0.4,Math.min(1.4,phi+dy*0.005))}place()});
 renderer.domElement.addEventListener('pointerup',()=>{drag=null});
 renderer.domElement.addEventListener('wheel',e=>{if(opts.vr)return;e.preventDefault();radius=Math.max(1.4,Math.min(4.2,radius+e.deltaY*0.002));place()},{passive:false});
 const ray=new THREE.Raycaster();
 function gazeHit(){
  camera.updateMatrixWorld();ray.setFromCamera({x:0,y:0},camera);
  const hits=ray.intersectObjects(Object.values(built.parts),true);
  return hits[0]?hits[0].object:null;
 }
 api.pick=()=>{
  const obj=gazeHit();if(!obj)return '';
  const name=Object.keys(built.parts).find(k=>built.parts[k]===obj||built.parts[k]===obj.parent)||'';
  if(opts.onPick)opts.onPick(name);
  return name;
 };
 renderer.domElement.addEventListener('click',()=>{if(opts.vr)api.pick()});
 if(opts.vr){
  const ret=document.createElement('div');ret.className='gaze';ret.setAttribute('aria-hidden','true');host.append(ret);
  api.enterVR=async()=>{
   if(!navigator.xr||!renderer.xr)return false;
   try{
    const ok=await navigator.xr.isSessionSupported('immersive-vr');
    if(!ok)return false;
    const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
    renderer.xr.enabled=true;await renderer.xr.setSession(session);api.mode='vr';return true;
   }catch(e){return false}
  };
 }
 function tick(now){
  if(!alive)return;
  const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(api.playing)t+=dt;
  const step=api.step;
  built.labels.forEach(s=>s.visible=api.labels);
  built.root.position.y=api.exploded?0.15:0;
  if(topic===1){
   built.water.forEach((d,i)=>{
    const u=built.parts.Peel;u.position.y=api.exploded?0.28:0;
    const rise=step>=1?Math.min(1,(t*0.25+i*0.03)%1):0;
    const out=step>=2?rise:0;
    d.position.x=Math.cos(d.userData.a)*(d.userData.r+rise*0.35);
    d.position.y=Math.sin(d.userData.a)*(d.userData.r+rise*0.2)+(step>=2?out*0.45:0);
    d.position.z=0.08+(step>=3?((t*0.4+i*0.1)%1)*0.8:0);
    d.visible=step<3||((t+i)%1)<0.7;
   });
  }else if(topic===2){
   built.water.forEach((d,i)=>{
    const peeled=step>=2;
    const speed=d.userData.speed*(peeled||d.userData.home!==0?1:0.25);
    d.position.y=0.12+((t*speed+i*0.1)%1)*0.32;
    d.position.x=d.userData.home;
    d.visible=step>=0;
   });
   if(built.parts['Mango skin'])built.parts['Mango skin'].scale.set(step>=2?1.35:1.15,step>=2?1.05:0.9,1);
  }else{
   built.water.forEach(s=>{
    if(s.userData.air){s.position.x=-0.45+((t*0.4+s.userData.i*0.08)%1)*0.9;s.visible=step>=1}
    else{const dry=step>=2?0.7:1;s.scale.setScalar(dry);s.material.color.set(step>=0&&api.step===0?0xf0d48a:0xe0b15a)}
   });
  }
  if(renderer.xr.isPresenting)renderer.render(built.scene,camera);
  else renderer.render(built.scene,camera);
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
 api.mode=opts.vr?'magic':'3d';
 api.setStep=n=>{api.step=Math.max(0,Math.min(spec.steps.length-1,n));t=0};
 api.dispose=()=>{alive=false;ro.disconnect();renderer.dispose();host.innerHTML=''};
 return api;
}

function panel(topic,kind){
 const spec=TOPICS[topic];
 if(kind==='anim')return `<em>3D animation</em><h2>${spec.title}</h2>
  <p class="fb" id="fb">${spec.steps[0][1]}</p>
  <div class="btns xrbtns"><button class="big" id="play" type="button">Pause</button><button class="big alt" id="prev" type="button">Step back</button><button class="big alt" id="nexts" type="button">Step</button></div>
  <label class="moist">Scrub <input id="scrub" type="range" min="0" max="${spec.steps.length-1}" value="0"></label>
  <div class="btns"><button class="big alt" id="labs" type="button">Hide labels</button><button class="big alt" id="exp" type="button">Exploded view</button></div>
  <p class="nt">Drag the scene to look around. Scroll or pinch to zoom. This view is optional. The topic film and lessons still teach the same steps.</p>`;
 if(kind==='vr')return `<em>VR</em><h2>${spec.title}</h2>
  <p class="fb" id="fb">Look around with a drag or the arrow keys. Tap the centre dot to select a part. A headset can enter VR when the browser allows it.</p>
  <div class="btns"><button class="big" id="entervr" type="button">Enter VR</button><button class="big alt" id="gaze" type="button">Select with gaze</button></div>
  <p class="nt" id="vrnote">Magic-window mode is on. No headset is required.</p>`;
 return '';
}

async function anim(ctx,topic){
 await loadThree().catch(()=>{});
 const host=ctx.pic('bench','');
 const view=mountView(host,topic,{});
 const spec=TOPICS[topic];
 const e=ctx.add('le',panel(topic,'anim'));
 const fb=e.querySelector('#fb');
 const show=n=>{view.setStep&&view.setStep(n);e.querySelector('#scrub').value=n;fb.textContent=spec.steps[n][1];const key=spec.steps[n][2];if(key)ctx.say(key,ctx.r).catch(()=>{})};
 e.querySelector('#play').onclick=()=>{view.playing=!view.playing;e.querySelector('#play').textContent=view.playing?'Pause':'Play'};
 e.querySelector('#nexts').onclick=()=>show(Math.min(spec.steps.length-1,(+e.querySelector('#scrub').value)+1));
 e.querySelector('#prev').onclick=()=>show(Math.max(0,(+e.querySelector('#scrub').value)-1));
 e.querySelector('#scrub').oninput=()=>show(+e.querySelector('#scrub').value);
 e.querySelector('#labs').onclick=()=>{view.labels=!view.labels;e.querySelector('#labs').textContent=view.labels?'Hide labels':'Show labels'};
 e.querySelector('#exp').onclick=()=>{view.exploded=!view.exploded;e.querySelector('#exp').textContent=view.exploded?'Close exploded view':'Exploded view'};
 show(0);
 return ()=>view.dispose();
}

async function vr(ctx,topic){
 await loadThree().catch(()=>{});
 const host=ctx.pic('bench','');
 const e=ctx.add('le',panel(topic,'vr'));
 const view=mountView(host,topic,{vr:true,onPick:name=>{e.querySelector('#fb').textContent=name?'Selected: '+name+'.':'No part under the centre dot. Look at a labelled part and select again.'}});
 e.querySelector('#gaze').onclick=()=>view.pick&&view.pick();
 e.querySelector('#entervr').onclick=async()=>{
  const ok=view.enterVR&&await view.enterVR();
  e.querySelector('#vrnote').textContent=ok?'VR session started.':'This browser cannot start a headset session. Magic-window mode stays on.';
 };
 host.addEventListener('keydown',ev=>{if(ev.key==='Enter')view.pick&&view.pick()});
 return ()=>view.dispose();
}

function qr(el,text){
 if(!window.qrcode){el.textContent=text;return}
 const q=qrcode(0,'M');q.addData(text);q.make();
 el.innerHTML=q.createSvgTag(4,2);
}

async function ar(ctx,topic){
 const spec=TOPICS[topic];
 const host=ctx.pic('bench','');
 const e=ctx.add('le',`<em>AR</em><h2>${spec.title}</h2>
  <p class="fb" id="fb">${spec.task[0]}</p>
  <ol class="chk" id="artask">${spec.task.map((s,i)=>`<li data-s="${i}"><b>${i+1}</b><span>${s}</span></li>`).join('')}</ol>
  <div class="qrbox"><div id="qr" aria-label="QR code to open this AR activity on a phone"></div><p>On a phone, scan this code or open the same page, then tap View in AR.</p></div>
  <p class="nt">AR is optional. If the phone cannot place the model, use the 3D view on this page and still do the tap task.</p>`);
 let n=0;
 const mark=()=>{[...e.querySelectorAll('#artask li')].forEach((li,i)=>{li.classList.toggle('on',i<n);li.classList.toggle('now',i===n)})};
 mark();
 const url=location.origin+location.pathname+'?review=1#ar.'+topic;
 try{await loadScript('vendor/qrcode.js?v=14');qr(e.querySelector('#qr'),url)}catch(err){e.querySelector('#qr').textContent=url}
 try{
  await loadScript('vendor/model-viewer.min.js?v=14',true);
  for(let i=0;i<40&&!customElements.get('model-viewer');i++)await new Promise(r=>setTimeout(r,50));
  if(!customElements.get('model-viewer'))throw new Error('viewer');
  host.innerHTML=`<model-viewer src="models/${spec.model}.glb" ios-src="models/${spec.model}.usdz" ar ar-modes="webxr scene-viewer quick-look" camera-controls touch-action="pan-y" shadow-intensity="1" exposure="1.05" alt="${spec.title}" style="width:100%;height:100%;background:#e7eee8"></model-viewer>`;
  const mv=host.querySelector('model-viewer');
  mv.addEventListener('click',()=>{
   if(n>=spec.parts.length)return;
   e.querySelector('#fb').textContent='Look at the model, then tap the part named in the task. '+spec.task[n];
  });
 }catch(err){
  host.innerHTML=`<div class="xrfall"><p>The 3D model could not load. Use this task list with the topic lesson.</p></div>`;
 }
 const keys=document.createElement('div');keys.className='keys';
 keys.innerHTML=spec.parts.map(p=>`<button type="button" data-p="${p}">Tap ${p}</button>`).join('');
 e.append(keys);
 keys.onclick=ev=>{
  const p=ev.target.dataset.p;if(!p)return;
  if(p===spec.parts[n]){n++;mark();e.querySelector('#fb').className='fb good';e.querySelector('#fb').textContent=n>=spec.parts.length?'Task complete. You found each part.':spec.task[n];if(n>=spec.parts.length)ctx.nx.disabled=false}
  else{e.querySelector('#fb').className='fb bad';e.querySelector('#fb').textContent='Not that part. '+spec.task[Math.min(n,spec.task.length-1)]}
 };
 return ()=>{host.innerHTML=''};
}

window.FDTopic={anim,ar,vr,TOPICS};
})();
