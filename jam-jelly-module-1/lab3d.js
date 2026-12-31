/* 3D bench for the Module 1 labs. Falls back to a 2D bench when WebGL is missing. */
'use strict';
(function(){
const Lab3D = {active:null};
window.Lab3D = Lab3D;

function webgl(){
  try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}
  catch(e){return false;}
}

let THREE=null;
async function loadThree(){
  if(THREE) return THREE;
  THREE = await import('./lib/three.module.min.js');
  return THREE;
}

function sfx(kind){
  if(!S.snd) return;
  try{
    const ctx = sfx.ctx || (sfx.ctx = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(), g=ctx.createGain();
    o.type = kind==='boil'?'sawtooth':'sine';
    o.frequency.value = kind==='drop'?420:kind==='bad'?140:kind==='ok'?660:280;
    g.gain.value = kind==='boil'?0.015:0.04;
    o.connect(g); g.connect(ctx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+0.18);
    o.stop(ctx.currentTime+0.2);
  }catch(e){}
}

Lab3D.close=function(){
  if(Lab3D.active){ Lab3D.active.dispose(); Lab3D.active=null; }
};

Lab3D.open=async function(spec){
  Lab3D.close();
  const bench = new Bench(spec);
  Lab3D.active = bench;
  await bench.mount();
  return bench;
};

function Bench(spec){
  this.spec=spec;
  this.rows=[];
  this.chart=[];
  this.notes='';
  this.mistakes=0;
  this.steps=spec.steps.slice();
  this.stepIx=0;
  this.items={};
  this.zones={};
  this.alive=true;
  this.mode2d=false;
  this.held=null;
  this.listeners=[];
  this.raf=0;
  this.clock=0;
  this.displays={};
}

Bench.prototype.mount=async function(){
  Main.className='labmode';
  panel(this.spec.title);
  Pic.innerHTML='';
  const root=el('div','bench','',Pic);
  this.root=root;
  this.hud=el('div','bhud','',Pan);
  this.hud.innerHTML='<div class="bsteps"></div><div class="bread"></div><canvas class="bchart" width="320" height="90" aria-label="Live chart"></canvas><label class="bnote">Observation<textarea rows="2" aria-label="Observation"></textarea></label><div class="bacts"></div><p class="bflag">Drag the equipment on the bench, or use the buttons. For review: a food technologist has not checked this bench model.</p>';
  this.stage=el('div','bstage','',root);
  this.stage.tabIndex=0;
  this.stage.setAttribute('aria-label','Lab bench. Drag equipment, or use the action buttons.');
  $('textarea',this.hud).oninput=e=>{this.notes=e.target.value;};
  this.drawSteps();
  const ok = webgl();
  if(ok){
    try{ await loadThree(); this.build3d(); }
    catch(e){ console.error(e); this.build2d(); }
  } else this.build2d();
  this.loop();
  this.resize();
  const onR=()=>this.resize();
  addEventListener('resize', onR);
  this.listeners.push(()=>removeEventListener('resize', onR));
};

Bench.prototype.drawSteps=function(){
  const box=$('.bsteps',this.hud);
  box.innerHTML='<h3>'+esc(this.spec.title)+'</h3><ol>'+this.steps.map((s,i)=>'<li class="'+(i<this.stepIx?'dn':i===this.stepIx?'on':'')+'">'+esc(s)+'</li>').join('')+'</ol>';
};

Bench.prototype.step=function(i){ this.stepIx=i; this.drawSteps(); };

Bench.prototype.actions=function(list){
  const box=$('.bacts',this.hud);
  box.innerHTML='';
  list.forEach(a=>{
    const b=el('button','btn alt',a.label,box);
    b.type='button';
    b.onclick=()=>a.run();
  });
};

Bench.prototype.sayLine=async function(text){
  cap(text);
  if(S.snd){
    /* New bench lines are captioned. Existing topic voice stays on the narrated steps. */
  }
  await wait(Math.min(4200, Math.max(1400, text.length*28)));
};

Bench.prototype.log=function(name, value, unit){
  this.rows.push([name, value, unit||'']);
  const side=$('.bread',this.hud);
  side.innerHTML='<table class="rec">'+this.rows.slice(-8).map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+(r[2]||'')+'</td></tr>').join('')+'</table>';
  if(typeof value==='number') this.chart.push(value);
  this.drawChart();
};

Bench.prototype.drawChart=function(){
  const c=$('.bchart',this.hud); if(!c) return;
  const g=c.getContext('2d');
  g.clearRect(0,0,c.width,c.height);
  g.fillStyle='#fffaf3'; g.fillRect(0,0,c.width,c.height);
  const v=this.chart; if(v.length<1) return;
  const max=Math.max(1, ...v), min=Math.min(0, ...v);
  g.strokeStyle='#b3202e'; g.lineWidth=2; g.beginPath();
  v.forEach((n,i)=>{
    const x=8+i*(c.width-16)/Math.max(1,v.length-1);
    const y=c.height-8-(n-min)/(max-min||1)*(c.height-16);
    if(i) g.lineTo(x,y); else g.moveTo(x,y);
  });
  g.stroke();
};

Bench.prototype.show=function(name, text){
  this.displays[name]=text;
  let d=$('.bd-'+name, this.stage);
  if(!d){ d=el('div','bdisp bd-'+name,'',this.stage); }
  d.textContent=text;
  if(name==='brix') this.eye(parseFloat(text));
  if(name==='ph') this.paintFace(this.phFace, text, '#d7f0c8', '#16301c');
  if(name==='scale') this.paintFace(this.scaleFace, text, '#1b2420', '#d7ffe4');
  if(name==='temp') this.setThermo(parseFloat(text));
};
Bench.prototype.paintFace=function(face, text, bg, fg){
  if(!face) return;
  const g=face.canvas.getContext('2d');
  g.fillStyle=bg; g.fillRect(0,0,face.canvas.width, face.canvas.height);
  g.fillStyle=fg; g.font='bold 28px sans-serif'; g.textAlign='center';
  g.fillText(String(text).replace(' °Brix',''), face.canvas.width/2, 40);
  face.tex.needsUpdate=true;
};
Bench.prototype.setThermo=function(temp){
  if(!this.thermoCol || !isFinite(temp)) return;
  const h=Math.max(0.04, Math.min(0.46, (temp-20)/90*0.46));
  this.thermoCol.scale.y=h/0.22;
  this.thermoCol.position.y=0.08+h/2;
};
Bench.prototype.eye=function(brix){
  if(!isFinite(brix)) return;
  let box=$('.beye', this.stage);
  if(!box){
    box=el('div','beye','',this.stage);
    const c=document.createElement('canvas');
    c.width=360; c.height=360; c.setAttribute('aria-label','Refractometer eyepiece');
    box.appendChild(c);
    el('span','', 'Eyepiece', box);
  }
  const c=box.querySelector('canvas'), g=c.getContext('2d');
  const cx=180, cy=180, r=158;
  const lo=brix<25?0:45, hi=brix<25?25:75;
  const yOf=v=> cy + r*0.72 - ((v-lo)/(hi-lo))*r*1.44;
  g.clearRect(0,0,360,360);
  g.save();
  g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.clip();
  const y=yOf(brix);
  g.fillStyle='#f4f8fc'; g.fillRect(0,0,360,360);
  g.fillStyle='#3d86c6'; g.fillRect(0,0,360,Math.max(0,Math.min(360,y)));
  g.strokeStyle='#f7fbff'; g.lineWidth=2;
  g.beginPath(); g.moveTo(18,y); g.lineTo(342,y); g.stroke();
  g.strokeStyle='#12324c'; g.fillStyle='#12324c'; g.lineWidth=1.4;
  g.font='bold 16px sans-serif'; g.textAlign='left';
  for(let v=lo; v<=hi; v++){
    const yy=yOf(v);
    const major=v%5===0;
    g.beginPath(); g.moveTo(cx-58, yy); g.lineTo(cx-58+(major?28:14), yy); g.stroke();
    if(major) g.fillText(String(v), cx-22, yy+5);
  }
  g.fillStyle='#12324c'; g.font='bold 15px sans-serif'; g.fillText('°Brix', cx+36, 36);
  g.restore();
  g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.strokeStyle='#1a2228'; g.lineWidth=14; g.stroke();
  g.beginPath(); g.arc(cx,cy,r-10,0,Math.PI*2); g.strokeStyle='#8ea0ad'; g.lineWidth=2; g.stroke();
  box.querySelector('span').textContent='Boundary '+brix.toFixed(1)+' °Brix';
};
Bench.prototype.drip=function(){
  if(!this.scene || !THREE) return;
  const z=this.zones.prism||{x:1.4,z:0.2};
  const drop=this.mesh(new THREE.SphereGeometry(0.028,12,10), new THREE.MeshPhysicalMaterial({color:'#f7fcff', transmission:0.75, roughness:0.04, thickness:0.15, transparent:true}), z.x-0.02, 0.62, z.z);
  const start=performance.now();
  const fall=()=>{
    if(!this.alive) return;
    const t=Math.min(1,(performance.now()-start)/480);
    drop.position.y=0.62-t*0.28;
    drop.scale.set(1, 1+t*0.4, 1);
    if(t<1) requestAnimationFrame(fall);
    else {
      this.scene.remove(drop); drop.geometry.dispose(); drop.material.dispose();
      if(this.prismFilm) this.prismFilm.visible=true;
    }
  };
  fall();
};
Bench.prototype.pour=function(id){
  if(!this.scene || !THREE) return;
  const from=this.items[id] && this.items[id].obj;
  const pan=this.zones.pan; if(!from || !pan) return;
  const col=id==='sugar'?'#f7f3ea':id==='pectin'?'#efe0a4':id==='acid'?'#f0d56a':'#e2a24a';
  const stream=this.mesh(new THREE.CylinderGeometry(0.025,0.018,0.55,10), this.mat(col,0.35), (from.position.x+pan.x)/2, 0.62, (from.position.z+pan.z)/2);
  stream.rotation.z=0.7;
  const start=performance.now();
  const run=()=>{
    if(!this.alive) return;
    const t=Math.min(1,(performance.now()-start)/700);
    stream.scale.y=1-t*0.15;
    stream.material.opacity=1-t; stream.material.transparent=true;
    if(this.syrup) this.syrup.scale.y=Math.min(1.8, 0.7+t*0.6);
    if(t<1) requestAnimationFrame(run);
    else { this.scene.remove(stream); stream.geometry.dispose(); stream.material.dispose(); }
  };
  run();
};

Bench.prototype.consequence=async function(title, text){
  this.mistakes++;
  sfx('bad');
  const old=$('.bfail',this.root); if(old) old.remove();
  const box=el('div','bfail','<h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>',this.root);
  const b=el('button','btn','Try this step again',box);
  await new Promise(r=>{ b.onclick=()=>{ box.remove(); r(); }; b.focus(); });
};

Bench.prototype.wait=function(test){
  if(test()) return Promise.resolve();
  return new Promise(resolve=>{
    this.waiter=()=>{ if(test()){ this.waiter=null; resolve(); } };
  });
};
Bench.prototype.ping=function(){ if(this.waiter) this.waiter(); };

Bench.prototype.place=function(id, zone){
  const it=this.items[id]; if(!it) return;
  it.zone=zone;
  const z=this.zones[zone];
  if(z && it.obj){
    it.obj.position.set(z.x, z.y, z.z);
  }
  if(id==='dropper' && zone==='prism') this.drip();
  if((id==='juice'||id==='sugar'||id==='pectin'||id==='acid') && zone==='pan') this.pour(id);
  if(it.el && z){
    it.el.style.left=z.px+'%';
    it.el.style.top=z.py+'%';
  }
  sfx('drop');
  if(this.waiter) this.waiter();
};

Bench.prototype.build3d=function(){
  this.mode2d=false;
  const T=THREE;
  const canvas=document.createElement('canvas');
  canvas.className='bgl';
  this.stage.appendChild(canvas);
  this.canvas=canvas;
  const renderer=new T.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 1.25));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=0.82;
  this.renderer=renderer;
  const scene=new T.Scene();
  scene.background=new T.Color('#d5e0e6');
  this.scene=scene;
  const camera=new T.PerspectiveCamera(36, 1.6, 0.1, 40);
  this.camera=camera;
  this.orbit={yaw:0.12, pitch:0.5, dist:4.2};
  this.look=new T.Vector3(0.05, 0.22, 0.05);
  const pmrem=new T.PMREMGenerator(renderer);
  const envC=document.createElement('canvas'); envC.width=512; envC.height=256;
  const eg=envC.getContext('2d');
  const sky=eg.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#d5e6f2'); sky.addColorStop(0.42,'#f4efe6'); sky.addColorStop(1,'#b7c0c6');
  eg.fillStyle=sky; eg.fillRect(0,0,512,256);
  eg.fillStyle='#fff8ee'; eg.fillRect(40,30,90,50);
  const envTex=new T.CanvasTexture(envC);
  envTex.mapping=T.EquirectangularReflectionMapping;
  scene.environment=pmrem.fromEquirectangular(envTex).texture;
  scene.add(new T.HemisphereLight('#f7fbff','#8d8174', 0.55));
  const sun=new T.DirectionalLight('#fff7ee', 1.35);
  sun.position.set(2.4, 6.2, 3.4);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.radius=4;
  sun.shadow.bias=-0.0008;
  sun.intensity=1.55;
  sun.shadow.camera.near=1; sun.shadow.camera.far=18;
  sun.shadow.camera.left=-6; sun.shadow.camera.right=6;
  sun.shadow.camera.top=6; sun.shadow.camera.bottom=-6;
  scene.add(sun);
  const fill=new T.DirectionalLight('#d7e7f5', 0.35);
  fill.position.set(-3, 3, 2); scene.add(fill);
  const steel=document.createElement('canvas'); steel.width=512; steel.height=256;
  const sg=steel.getContext('2d');
  sg.fillStyle='#b7c2c8'; sg.fillRect(0,0,512,256);
  for(let i=0;i<1400;i++){ sg.fillStyle='rgba(255,255,255,'+(0.03+Math.random()*0.07)+')'; sg.fillRect(Math.random()*512, Math.random()*256, 28, 1); }
  for(let i=0;i<400;i++){ sg.fillStyle='rgba(40,50,58,'+(Math.random()*0.05)+')'; sg.fillRect(Math.random()*512, Math.random()*256, 16, 1); }
  const steelTex=new T.CanvasTexture(steel); steelTex.wrapS=steelTex.wrapT=T.RepeatWrapping; steelTex.repeat.set(3,2);
  const bench=new T.Mesh(new T.BoxGeometry(8.4, 0.1, 4.6), new T.MeshStandardMaterial({map:steelTex, color:'#9aa6ad', roughness:0.34, metalness:0.82}));
  bench.position.y=-0.05; bench.receiveShadow=true; bench.userData.room=true; scene.add(bench);
  const lip=new T.Mesh(new T.BoxGeometry(8.4, 0.16, 0.08), new T.MeshStandardMaterial({color:'#8d989f', roughness:0.3, metalness:0.8}));
  lip.position.set(0, -0.08, 2.28); lip.userData.room=true; scene.add(lip);
  const carcass=new T.Mesh(new T.BoxGeometry(8.2, 0.72, 4.3), new T.MeshStandardMaterial({color:'#e7dccb', roughness:0.62}));
  carcass.position.set(0, -0.48, 0.05); carcass.userData.room=true; scene.add(carcass);
  const tile=document.createElement('canvas'); tile.width=128; tile.height=128;
  const tg=tile.getContext('2d');
  tg.fillStyle='#eef3f5'; tg.fillRect(0,0,128,128);
  tg.fillStyle='#f7fbfc'; tg.fillRect(4,4,120,120);
  tg.strokeStyle='#c5d0d6'; tg.lineWidth=3; tg.strokeRect(2,2,124,124);
  const tileTex=new T.CanvasTexture(tile); tileTex.wrapS=tileTex.wrapT=T.RepeatWrapping; tileTex.repeat.set(12,5);
  const back=new T.Mesh(new T.BoxGeometry(8.4, 2.6, 0.06), new T.MeshStandardMaterial({map:tileTex, roughness:0.42}));
  back.position.set(0, 1.25, -2.32); back.userData.room=true; scene.add(back);
  const cabinet=new T.Mesh(new T.BoxGeometry(4.6, 0.7, 0.36), new T.MeshStandardMaterial({color:'#b08968', roughness:0.58}));
  cabinet.position.set(1.15, 1.28, -2.1); cabinet.userData.room=true; scene.add(cabinet);
  for(let i=0;i<=2;i++){
    const door=new T.Mesh(new T.BoxGeometry(1.28, 0.54, 0.04), new T.MeshStandardMaterial({color:'#c9a27c', roughness:0.52}));
    door.position.set(0.05+i*1.35, 1.28, -1.9); door.userData.room=true; scene.add(door);
    const knob=new T.Mesh(new T.SphereGeometry(0.028,10,8), new T.MeshStandardMaterial({color:'#e8eef1', metalness:0.8, roughness:0.25}));
    knob.position.set(0.48+i*1.35, 1.28, -1.86); knob.userData.room=true; scene.add(knob);
  }
  const skyC=document.createElement('canvas'); skyC.width=256; skyC.height=160;
  const sk=skyC.getContext('2d');
  const grd=sk.createLinearGradient(0,0,0,160); grd.addColorStop(0,'#4f8fb8'); grd.addColorStop(0.55,'#9ec4dc'); grd.addColorStop(1,'#e7d7b8');
  sk.fillStyle=grd; sk.fillRect(0,0,256,160);
  sk.fillStyle='rgba(255,255,255,.7)'; sk.beginPath(); sk.arc(70,48,22,0,Math.PI*2); sk.arc(96,52,16,0,Math.PI*2); sk.fill();
  const windowPane=new T.Mesh(new T.PlaneGeometry(1.7, 1.05), new T.MeshBasicMaterial({map:new T.CanvasTexture(skyC)}));
  windowPane.position.set(-1.55, 1.18, -2.26); windowPane.userData.room=true; scene.add(windowPane);
  const frame=new T.Mesh(new T.BoxGeometry(1.92, 1.24, 0.06), new T.MeshStandardMaterial({color:'#8d6a4a', roughness:0.5}));
  frame.position.set(-1.55, 1.18, -2.3); frame.userData.room=true; scene.add(frame);
  const mull=new T.Mesh(new T.BoxGeometry(0.045, 1.05, 0.03), new T.MeshStandardMaterial({color:'#8d6a4a'}));
  mull.position.set(-1.55, 1.18, -2.24); mull.userData.room=true; scene.add(mull);
  const sill=new T.Mesh(new T.BoxGeometry(2.05, 0.06, 0.16), new T.MeshStandardMaterial({color:'#8d6a4a', roughness:0.5}));
  sill.position.set(-1.55, 0.54, -2.18); sill.userData.room=true; scene.add(sill);
  const under=new T.PointLight('#ffe6c4', 0.7, 4.5);
  under.position.set(0.2, 1.45, -1.6); scene.add(under);
  const sink=new T.Mesh(new T.BoxGeometry(0.85, 0.08, 0.62), new T.MeshStandardMaterial({color:'#c5ced4', metalness:0.85, roughness:0.22}));
  sink.position.set(2.85, 0.01, -1.15); sink.receiveShadow=true; scene.add(sink);
  const basin=new T.Mesh(new T.BoxGeometry(0.68, 0.1, 0.46), new T.MeshStandardMaterial({color:'#9aa7b0', metalness:0.7, roughness:0.28}));
  basin.position.set(2.85, -0.02, -1.15); scene.add(basin);
  const tap=new T.Mesh(new T.CylinderGeometry(0.025,0.025,0.28,10), new T.MeshStandardMaterial({color:'#d5dde2', metalness:0.9, roughness:0.18}));
  tap.position.set(2.85, 0.2, -1.42); scene.add(tap);
  const spout=new T.Mesh(new T.CylinderGeometry(0.02,0.02,0.22,10), new T.MeshStandardMaterial({color:'#d5dde2', metalness:0.9, roughness:0.18}));
  spout.rotation.x=Math.PI/2; spout.position.set(2.85, 0.32, -1.3); scene.add(spout);
  this.ray=new T.Raycaster();
  this.pointer=new T.Vector2();
  this.dragPlane=new T.Plane(new T.Vector3(0,1,0), -0.35);
  this.bindPointer(canvas);
  this.makeKit();
};

Bench.prototype.mat=function(color, rough, metal){
  return new THREE.MeshStandardMaterial({color, roughness:rough==null?0.55:rough, metalness:metal||0.05});
};
Bench.prototype.glass=function(color){
  return new THREE.MeshPhysicalMaterial({color:color||'#f7fcff', roughness:0.04, metalness:0, transmission:0.92, thickness:0.28, transparent:true, ior:1.5, envMapIntensity:1.15});
};
Bench.prototype.label=function(text, w){
  const c=document.createElement('canvas'); c.width=256; c.height=128;
  const g=c.getContext('2d');
  g.fillStyle='#f7f1e6'; g.fillRect(0,0,256,128);
  g.strokeStyle='#c4b39a'; g.strokeRect(8,8,240,112);
  g.fillStyle='#3b2327'; g.font='bold 36px sans-serif'; g.textAlign='center'; g.fillText(text, 128, 74);
  const tex=new THREE.CanvasTexture(c);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w||0.28, (w||0.28)*0.5), new THREE.MeshStandardMaterial({map:tex, roughness:0.7}));
  m.castShadow=false; return m;
};

Bench.prototype.mesh=function(geo, mat, x,y,z){
  const m=new THREE.Mesh(geo, mat);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true;
  this.scene.add(m); return m;
};

Bench.prototype.makeKit=function(){
  const T=THREE;
  const kit=this.spec.kit||[];
  const add=(id, obj, zone)=>{
    obj.userData.grab=id;
    this.items[id]={id, obj, zone:zone||'bench', home:obj.position.clone()};
  };
  const grp=(x,y,z)=>{ const g=new T.Group(); g.position.set(x,y,z); this.scene.add(g); return g; };
  const part=(parent, geo, mat, x,y,z, rx, ry, rz)=>{
    const m=new T.Mesh(geo, mat);
    m.position.set(x||0,y||0,z||0);
    if(rx) m.rotation.x=rx; if(ry) m.rotation.y=ry; if(rz) m.rotation.z=rz;
    m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
  };
  const steel=this.mat('#d5dee4', 0.22, 0.88);
  const rubber=this.mat('#1b242c', 0.62, 0.08);
  const cook=kit.includes('pan');
  const show=kit.includes('jars')&&kit.includes('refract')&&!kit.includes('fruit')&&!cook;
  const Z=(id,x,y,z,px,py)=>{ this.zones[id]={id,x,y,z,px,py}; };
  Z('bench', 0.15, 0.2, 0.75, 50, 68);
  Z('scale', cook?-1.55:-1.85, 0.28, 0.45, 22, 62);
  Z('board', 0.05, 0.16, 0.85, 48, 64);
  Z('prism', cook?0.08:show?-0.72:0.78, 0.36, cook?1.05:show?0.12:0.22, 52, 62);
  Z('phcup', cook?2.15:2.15, 0.3, cook?0.7:1.15, 78, 64);
  Z('pan', -0.35, 0.38, -0.15, 46, 48);
  Z('plate', show?-1.15:-1.85, 0.14, cook?1.05:show?0.95:-0.85, 24, cook?68:40);
  Z('jar', cook?2.05:show?1.35:1.55, 0.28, show?0.05:-1.2, 74, 36);
  Z('reject', -2.75, 0.22, -1.15, 14, 36);
  Z('sink', 2.55, 0.22, -1.05, 82, 36);

  if(kit.includes('scale')){
    const sc=grp(cook?-1.55:-1.85, 0, 0.45);
    part(sc, new T.BoxGeometry(1.15, 0.1, 0.9), this.mat('#e8eef1', 0.35, 0.35), 0, 0.05, 0);
    part(sc, new T.CylinderGeometry(0.4, 0.4, 0.035, 28), steel, 0, 0.12, 0.02);
    const faceC=document.createElement('canvas'); faceC.width=128; faceC.height=64;
    const faceTex=new T.CanvasTexture(faceC);
    this.scaleFace={canvas:faceC, tex:faceTex};
    this.paintFace(this.scaleFace, '0 g', '#1b2420', '#d7ffe4');
    part(sc, new T.PlaneGeometry(0.42, 0.18), new T.MeshStandardMaterial({map:faceTex, roughness:0.4}), 0, 0.08, 0.46);
  }
  if(kit.includes('board')){
    const wood=document.createElement('canvas'); wood.width=256; wood.height=128;
    const wg=wood.getContext('2d'); wg.fillStyle='#d7b48a'; wg.fillRect(0,0,256,128);
    for(let i=0;i<18;i++){ wg.strokeStyle='rgba(120,78,42,'+(0.08+Math.random()*0.12)+')'; wg.beginPath(); wg.moveTo(0, i*8); wg.bezierCurveTo(80, i*8+4, 160, i*8-3, 256, i*8+2); wg.stroke(); }
    const board=this.mesh(new T.BoxGeometry(1.7, 0.06, 1.15), new T.MeshStandardMaterial({map:new T.CanvasTexture(wood), roughness:0.72}), 0.05, 0.03, 0.85);
    board.receiveShadow=true;
  }
  if(kit.includes('knife')){
    const k=grp(0.72, 0.1, 1.05);
    part(k, new T.BoxGeometry(0.045, 0.012, 0.72), steel, 0, 0.01, -0.12);
    part(k, new T.BoxGeometry(0.07, 0.05, 0.28), this.mat('#3a2a24', 0.55), 0, 0, 0.38);
    add('knife', k, 'bench');
  }
  if(kit.includes('fruit')){
    (this.spec.fruit||[]).forEach((f,i)=>{
      const col=f.bad? (f.why==='mould'?'#6d7340':f.why==='green'?'#6f9a3c':'#c9a15c') : '#e0b15a';
      const g=grp(-1.15+(i%3)*0.46, 0.22, 0.78+Math.floor(i/3)*0.46);
      const body=part(g, new T.SphereGeometry(0.2, 28, 20), this.mat(col, 0.42), 0, 0, 0);
      body.scale.set(1, 0.88, 0.96);
      part(g, new T.CylinderGeometry(0.012, 0.018, 0.07, 8), this.mat('#6a4a2c', 0.7), 0, 0.18, 0);
      part(g, new T.SphereGeometry(0.035, 8, 6), this.mat('#5d7a32', 0.6), 0.02, 0.16, 0.01);
      if(f.why==='mould') part(g, new T.SphereGeometry(0.06, 8, 6), this.mat('#dfe6c8', 0.8), 0.1, 0.06, 0.08);
      if(f.why==='bruise') part(g, new T.SphereGeometry(0.07, 8, 6), this.mat('#8a5a32', 0.7), -0.1, 0.02, 0.1);
      add(f.id, g, 'bench');
      this.items[f.id].meta=f;
    });
  }
  if(kit.includes('refract')){
    const rf=grp(cook?0.85:show?0.08:1.55, 0.18, cook?1.05:show?0.12:0.22);
    rf.scale.setScalar(1.28);
    const body=part(rf, new T.CylinderGeometry(0.115, 0.13, 1.05, 28), rubber, 0, 0, 0, 0, 0, Math.PI/2);
    part(rf, new T.CylinderGeometry(0.122, 0.122, 0.08, 24), steel, 0.18, 0, 0, 0, 0, Math.PI/2);
    part(rf, new T.CylinderGeometry(0.122, 0.122, 0.05, 24), steel, -0.22, 0, 0, 0, 0, Math.PI/2);
    const housing=part(rf, new T.BoxGeometry(0.36, 0.18, 0.38), steel, -0.64, 0.02, 0);
    const prism=part(rf, new T.BoxGeometry(0.28, 0.04, 0.3), new T.MeshPhysicalMaterial({color:'#d7f1ff', roughness:0.05, metalness:0.05, transmission:0.55, thickness:0.2, transparent:true}), -0.64, 0.13, 0);
    part(rf, new T.BoxGeometry(0.3, 0.012, 0.32), steel, -0.64, 0.1, 0);
    this.prismFilm=part(rf, new T.CylinderGeometry(0.07, 0.07, 0.012, 16), this.glass('#f4fbff'), -0.62, 0.145, 0);
    this.prismFilm.visible=false;
    const lid=part(rf, new T.BoxGeometry(0.32, 0.02, 0.34), new T.MeshPhysicalMaterial({color:'#f4fbff', roughness:0.08, transmission:0.45, thickness:0.12, transparent:true, opacity:0.85}), -0.64, 0.3, -0.16);
    lid.rotation.x=-1.05;
    part(rf, new T.BoxGeometry(0.32, 0.03, 0.04), steel, -0.64, 0.16, -0.18);
    lid.userData.grab='flap';
    this.items.flap={id:'flap', obj:lid, zone:'prism', open:true};
    part(rf, new T.CylinderGeometry(0.1, 0.12, 0.18, 22), rubber, 0.62, 0, 0, 0, 0, Math.PI/2);
    part(rf, new T.TorusGeometry(0.105, 0.016, 8, 22), steel, 0.5, 0, 0, 0, Math.PI/2, 0);
    part(rf, new T.CylinderGeometry(0.07, 0.07, 0.03, 18), this.mat('#0c1216', 0.2, 0.3), 0.72, 0, 0, 0, 0, Math.PI/2);
    const tag=this.label('0–80 °Brix', 0.34);
    tag.position.set(0.05, 0.14, 0.14); rf.add(tag);
    housing.userData.prism=true;
  }
  if(kit.includes('dropper')){
    const d=grp(cook?0.85:show?0.62:2.05, 0.38, cook?1.15:show?0.95:0.9);
    part(d, new T.CylinderGeometry(0.034, 0.048, 0.5, 16), this.glass('#f7fcff'), 0, 0, 0);
    part(d, new T.CylinderGeometry(0.05, 0.05, 0.04, 14), this.mat('#8e1b2b', 0.4), 0, 0.26, 0);
    part(d, new T.SphereGeometry(0.078, 16, 12), this.mat('#b42332', 0.38), 0, 0.34, 0);
    part(d, new T.CylinderGeometry(0.012, 0.02, 0.08, 10), this.glass('#f7fcff'), 0, -0.28, 0);
    add('dropper', d, 'bench');
  }
  if(kit.includes('ph')){
    const meter=grp(cook?1.85:1.55, 0, cook?0.55:1.05);
    part(meter, new T.BoxGeometry(0.34, 0.58, 0.12), this.mat('#f4f7f8', 0.38), 0, 0.32, 0);
    part(meter, new T.BoxGeometry(0.36, 0.16, 0.13), this.mat('#2c3a44', 0.45), 0, 0.08, 0);
    const phC=document.createElement('canvas'); phC.width=128; phC.height=64;
    const phTex=new T.CanvasTexture(phC);
    this.phFace={canvas:phC, tex:phTex};
    this.paintFace(this.phFace, 'pH', '#d7f0c8', '#16301c');
    part(meter, new T.PlaneGeometry(0.24, 0.12), new T.MeshStandardMaterial({map:phTex, roughness:0.35}), 0, 0.42, 0.065);
    part(meter, new T.CylinderGeometry(0.025, 0.025, 0.02, 12), this.mat('#c5ced4', 0.3, 0.6), -0.08, 0.22, 0.07, Math.PI/2);
    part(meter, new T.CylinderGeometry(0.025, 0.025, 0.02, 12), this.mat('#c5ced4', 0.3, 0.6), 0.08, 0.22, 0.07, Math.PI/2);
    const probe=grp(cook?2.15:2.15, 0.4, cook?0.7:1.15);
    part(probe, new T.CylinderGeometry(0.028, 0.028, 0.55, 14), this.mat('#e8eef2', 0.3, 0.2), 0, 0.08, 0);
    part(probe, new T.SphereGeometry(0.04, 12, 10), this.glass('#eef8ff'), 0, -0.22, 0);
    add('probe', probe, 'bench');
    const cup=grp(cook?2.15:2.15, 0, cook?0.7:1.15);
    part(cup, new T.CylinderGeometry(0.15, 0.13, 0.26, 22), this.glass('#f4fbff'), 0, 0.14, 0);
    part(cup, new T.CylinderGeometry(0.12, 0.11, 0.12, 18), this.mat('#f0d7a0', 0.25), 0, 0.1, 0);
  }
  if(kit.includes('pan')){
    const pan=grp(-0.35, 0, -0.15);
    const pts=[new T.Vector2(0.02,0), new T.Vector2(0.42,0), new T.Vector2(0.46,0.04), new T.Vector2(0.5,0.4), new T.Vector2(0.54,0.44), new T.Vector2(0.48,0.44), new T.Vector2(0.44,0.08)];
    part(pan, new T.LatheGeometry(pts, 32), steel, 0, 0.04, 0);
    part(pan, new T.TorusGeometry(0.13, 0.02, 8, 18), steel, 0.58, 0.36, 0, 0, Math.PI/2, 0);
    this.syrup=part(pan, new T.CylinderGeometry(0.4, 0.38, 0.1, 24), this.mat('#e0a15a', 0.22), 0, 0.16, 0);
    this.bubbles=[];
    for(let i=0;i<7;i++){
      const b=part(pan, new T.SphereGeometry(0.025, 8, 6), this.mat('#f6e2c4', 0.3), (i%4-1.5)*0.12, 0.2, (i%3-1)*0.1);
      b.visible=false; this.bubbles.push(b);
    }
    const thermo=grp(0.22, 0, 0.22);
    thermo.rotation.z=-0.55;
    part(thermo, new T.CylinderGeometry(0.028, 0.028, 0.78, 12), this.glass('#f8fcff'), 0, 0.52, 0);
    part(thermo, new T.SphereGeometry(0.04, 10, 8), this.mat('#c4232e', 0.3), 0, 0.12, 0);
    this.thermoCol=part(thermo, new T.CylinderGeometry(0.012, 0.012, 0.32, 8), this.mat('#d12632', 0.35), 0, 0.3, 0);
    const tc=document.createElement('canvas'); tc.width=32; tc.height=128;
    const tg=tc.getContext('2d'); tg.fillStyle='#f7f1e4'; tg.fillRect(0,0,32,128); tg.fillStyle='#3b2327'; tg.font='10px sans-serif';
    for(let i=0;i<6;i++){ tg.fillRect(18, 10+i*20, 10, 1); tg.fillText(String(120-i*20), 1, 14+i*20); }
    part(thermo, new T.PlaneGeometry(0.09, 0.46), new T.MeshStandardMaterial({map:new T.CanvasTexture(tc)}), 0.035, 0.48, 0.024);
  }
  if(kit.includes('burner')){
    const hob=grp(-0.35, 0, -0.15);
    part(hob, new T.CylinderGeometry(0.62, 0.62, 0.04, 32), this.mat('#1a1e22', 0.28, 0.45), 0, 0.02, 0);
    part(hob, new T.TorusGeometry(0.28, 0.012, 8, 28), this.mat('#8a3030', 0.4, 0.2), 0, 0.045, 0, Math.PI/2);
    const dial=this.mesh(new T.CylinderGeometry(0.09, 0.09, 0.05, 18), this.mat('#b3202e', 0.32, 0.2), 0.4, 0.05, 0.45);
    dial.userData.grab='dial';
    this.items.dial={id:'dial', obj:dial, zone:'bench', heat:0};
  }
  if(kit.includes('spoon')){
    const s=grp(cook?0.55:0.7, 0.06, cook?0.85:0.15);
    part(s, new T.CylinderGeometry(0.016, 0.016, 0.55, 10), steel, 0, 0, 0, Math.PI/2);
    const bowl=part(s, new T.SphereGeometry(0.07, 14, 10), steel, 0, 0, 0.3);
    bowl.scale.set(1, 0.32, 1.15);
    add('spoon', s, 'bench');
  }
  if(kit.includes('jars')){
    for(let i=0;i<2;i++){
      const g=grp(show?(i?-1.28:1.22):(cook?1.35:0.7)+i*0.62, 0.28, show?0.02:-1.25);
      const pts=[new T.Vector2(0.01, -0.26), new T.Vector2(0.17, -0.26), new T.Vector2(0.19, -0.22), new T.Vector2(0.2, 0.08), new T.Vector2(0.16, 0.16), new T.Vector2(0.13, 0.2), new T.Vector2(0.135, 0.26)];
      part(g, new T.LatheGeometry(pts, 28), this.glass('#f7fcff'), 0, 0, 0);
      part(g, new T.CylinderGeometry(0.155, 0.15, 0.28, 22), this.mat(i?'#f0b27a':'#c9444c', 0.28), 0, -0.06, 0);
      if(!i){
        for(let k=0;k<8;k++) part(g, new T.SphereGeometry(0.028, 8, 6), this.mat('#8e2430', 0.45), Math.cos(k)*0.08, -0.08+(k%3)*0.05, Math.sin(k)*0.08);
      }
      part(g, new T.CylinderGeometry(0.15, 0.15, 0.05, 22), this.mat('#c6a15a', 0.28, 0.7), 0, 0.28, 0);
      part(g, new T.TorusGeometry(0.145, 0.012, 8, 20), this.mat('#a8843e', 0.3, 0.65), 0, 0.24, 0, Math.PI/2);
      const lab=this.label(i?'JELLY':'JAM', 0.24);
      lab.position.set(0, -0.02, 0.2); g.add(lab);
      add('jar'+i, g, 'bench');
    }
  }
  if(kit.includes('ring')){
    const r=this.mesh(new T.TorusGeometry(0.28, 0.028, 12, 36), this.mat('#8e1b2b', 0.28, 0.4), show?-1.15:-1.85, 0.1, cook?0.95:show?0.95:-0.85);
    r.rotation.x=Math.PI/2;
    add('ring', r, 'bench');
  }
  if(kit.includes('plate') || kit.includes('ring')){
    const px=cook?-1.85:show?-1.15:-1.85, pz=cook?1.05:show?0.95:-0.85;
    const plate=this.mesh(new T.CylinderGeometry(0.68, 0.62, 0.045, 36), this.mat('#f8f5f0', 0.28), px, 0.025, pz);
    plate.receiveShadow=true;
    const rim=this.mesh(new T.TorusGeometry(0.64, 0.022, 8, 36), this.mat('#efe6da', 0.35), px, 0.05, pz);
    const well=this.mesh(new T.CylinderGeometry(0.5, 0.5, 0.012, 32), this.mat('#fffdf9', 0.22), px, 0.05, pz);
    well.receiveShadow=true;
    rim.rotation.x=Math.PI/2;
  }
  if(kit.includes('ruler')){
    const rc=document.createElement('canvas'); rc.width=512; rc.height=64;
    const rg=rc.getContext('2d'); rg.fillStyle='#f4e2b4'; rg.fillRect(0,0,512,64);
    rg.strokeStyle='#4a3520'; rg.fillStyle='#4a3520'; rg.font='14px sans-serif';
    for(let i=0;i<=10;i++){ const x=16+i*48; rg.beginPath(); rg.moveTo(x,8); rg.lineTo(x, i%5===0?36:24); rg.stroke(); if(i%5===0) rg.fillText(String(i), x-4, 52); }
    const r=new T.Mesh(new T.BoxGeometry(1.45, 0.018, 0.14), new T.MeshStandardMaterial({map:new T.CanvasTexture(rc), roughness:0.5}));
    r.position.set(cook?-2.05:show?-1.05:-1.7, 0.04, cook?1.55:show?1.4:-0.15); r.castShadow=true; this.scene.add(r);
    add('ruler', r, 'bench');
  }
  if(kit.includes('bowls')){
    const rej=grp(-2.75, 0, -1.15);
    part(rej, new T.CylinderGeometry(0.34, 0.26, 0.24, 22), this.mat('#f7f4ef', 0.4), 0, 0.13, 0);
    const lab=this.label('REJECT', 0.28); lab.position.set(0, 0.16, 0.28); rej.add(lab);
  }
  if(kit.includes('jugs')){
    const colors={sugar:'#f7f3ea', pectin:'#efe2b0', acid:'#f3d36a', juice:'#e7b15a'};
    (this.spec.jugs||['juice','sugar','pectin','acid']).forEach((n,i)=>{
      const g=grp(-1.85+i*0.38, 0.24, -1.45);
      part(g, new T.CylinderGeometry(0.14, 0.16, 0.4, 18), new T.MeshStandardMaterial({color:'#f4fbff', roughness:0.12, metalness:0.05, transparent:true, opacity:0.38}), 0, 0, 0);
      part(g, new T.CylinderGeometry(0.12, 0.13, 0.26, 16), this.mat(colors[n]||'#eee', 0.35), 0, -0.04, 0);
      part(g, new T.TorusGeometry(0.08, 0.016, 8, 14), this.glass('#f7fcff'), 0.16, 0.04, 0, 0, Math.PI/2);
      const lab=this.label(n.toUpperCase(), 0.2); lab.position.set(0, 0.02, 0.15); g.add(lab);
      add(n, g, 'bench');
    });
  }
  this.scene.updateMatrixWorld(true);
  const box=new T.Box3();
  this.scene.traverse(o=>{ if(o.isMesh && !o.userData.room) box.expandByObject(o); });
  if(!box.isEmpty()){
    const c=box.getCenter(new T.Vector3());
    const s=box.getSize(new T.Vector3());
    this.look.set(c.x, 0.34, c.z);
    this.orbit.dist=Math.max(4.2, Math.min(cook?6.1:5.5, Math.max(s.x*0.82, s.z)+2.15));
    if(show) this.orbit.dist=6.05;
  }
  this.applyOrbit();
};

Bench.prototype.build2d=function(){
  this.mode2d=true;
  this.stage.classList.add('flat');
  const note=el('p','b2d','This browser has no WebGL, so the bench is shown flat. The same steps, readings and records still apply.', this.stage);
  note.style.cssText='position:absolute;left:8px;top:8px;right:8px;font-size:13px;color:#5a4038';
  const kit=this.spec.kit||[];
  const Z=(id,px,py)=>{ this.zones[id]={id,px,py,x:0,y:0,z:0}; };
  Z('bench',50,70); Z('scale',22,60); Z('board',48,62); Z('prism',74,56); Z('phcup',76,74);
  Z('pan',46,40); Z('plate',24,36); Z('jar',68,34); Z('reject',14,34); Z('sink',86,34);
  const mark=(id,label,px,py,grab)=>{
    const b=el('button','bitem',label,this.stage);
    b.style.left=px+'%'; b.style.top=py+'%';
    b.setAttribute('aria-label', label);
    if(grab){
      this.items[id]={id, el:b, zone:'bench'};
      this.bindDrag2d(b, id);
    }
    return b;
  };
  if(kit.includes('scale')) mark('scale','Scale',22,60,false);
  if(kit.includes('board')) mark('board','Board',48,62,false);
  if(kit.includes('knife')) mark('knife','Knife',62,78,true);
  (this.spec.fruit||[]).forEach((f,i)=>mark(f.id, f.bad?f.why:'Guava', 18+(i%5)*12, 78+Math.floor(i/5)*8, true));
  if(kit.includes('refract')) mark('refract','Refractometer',74,56,false);
  if(kit.includes('dropper')) mark('dropper','Dropper',86,70,true);
  if(kit.includes('ph')){ mark('meter','pH meter',88,48,false); mark('probe','Probe',70,78,true); }
  if(kit.includes('pan')) mark('pan','Pan',46,40,false);
  if(kit.includes('burner')) mark('dial','Burner dial',46,52,true);
  if(kit.includes('spoon')) mark('spoon','Spoon',58,48,true);
  if(kit.includes('jars')){ mark('jar0','Jar',64,32,true); mark('jar1','Jar',76,32,true); }
  if(kit.includes('ring')) mark('ring','Ring',24,36,true);
  if(kit.includes('ruler')) mark('ruler','Ruler',30,48,true);
  if(kit.includes('jugs')) (this.spec.jugs||['juice','sugar','pectin','acid']).forEach((n,i)=>mark(n, n, 36+i*10, 28, true));
};

Bench.prototype.bindDrag2d=function(node, id){
  let drag=null;
  node.addEventListener('pointerdown', e=>{
    drag={x:e.clientX,y:e.clientY}; node.setPointerCapture(e.pointerId); node.classList.add('held');
  });
  node.addEventListener('pointermove', e=>{
    if(!drag) return;
    const r=this.stage.getBoundingClientRect();
    node.style.left=((e.clientX-r.left)/r.width*100)+'%';
    node.style.top=((e.clientY-r.top)/r.height*100)+'%';
  });
  node.addEventListener('pointerup', e=>{
    if(!drag) return; drag=null; node.classList.remove('held');
    const r=this.stage.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width*100, py=(e.clientY-r.top)/r.height*100;
    let best=null, bd=14;
    Object.values(this.zones).forEach(z=>{
      const d=Math.hypot(z.px-px, z.py-py);
      if(d<bd){ bd=d; best=z; }
    });
    if(best) this.place(id, best.id);
    if(this.onDrop) this.onDrop(id, best?best.id:null);
  });
};

Bench.prototype.bindPointer=function(canvas){
  let down=null, orbiting=false;
  const pos=e=>{
    const r=canvas.getBoundingClientRect();
    this.pointer.x=((e.clientX-r.left)/r.width)*2-1;
    this.pointer.y=-((e.clientY-r.top)/r.height)*2+1;
  };
  canvas.addEventListener('pointerdown', e=>{
    pos(e); canvas.setPointerCapture(e.pointerId);
    this.ray.setFromCamera(this.pointer, this.camera);
    const grabs=Object.values(this.items).map(it=>it.obj).filter(Boolean);
    const hit=this.ray.intersectObjects(grabs, true)[0];
    let grab=null;
    if(hit){
      let o=hit.object;
      while(o && !o.userData.grab) o=o.parent;
      if(o && this.items[o.userData.grab]) grab=o.userData.grab;
    }
    if(grab){
      this.held=grab;
      down={x:e.clientX,y:e.clientY};
    } else {
      orbiting=true; down={x:e.clientX,y:e.clientY,yaw:this.orbit.yaw,pitch:this.orbit.pitch};
    }
  });
  canvas.addEventListener('pointermove', e=>{
    if(!down) return;
    if(orbiting){
      this.orbit.yaw=down.yaw-(e.clientX-down.x)*0.005;
      this.orbit.pitch=Math.max(0.28, Math.min(1.05, down.pitch+(e.clientY-down.y)*0.004));
      this.orbit.yaw=Math.max(-0.7, Math.min(0.7, this.orbit.yaw));
      this.applyOrbit();
      return;
    }
    if(!this.held) return;
    pos(e);
    this.ray.setFromCamera(this.pointer, this.camera);
    const pt=new THREE.Vector3();
    if(this.ray.ray.intersectPlane(this.dragPlane, pt)){
      const obj=this.items[this.held].obj;
      obj.position.x=Math.max(-4, Math.min(4, pt.x));
      obj.position.z=Math.max(-2.1, Math.min(2.1, pt.z));
      obj.position.y=0.45;
    }
  });
  const up=e=>{
    if(this.held){
      const obj=this.items[this.held].obj;
      let best=null, bd=0.85;
      Object.values(this.zones).forEach(z=>{
        const d=Math.hypot(obj.position.x-z.x, obj.position.z-z.z);
        if(d<bd){ bd=d; best=z; }
      });
      const id=this.held;
      if(best) this.place(id, best.id);
      else { obj.position.copy(this.items[id].home); obj.position.y=this.items[id].home.y; }
      if(this.onDrop) this.onDrop(id, best?best.id:null);
      this.held=null;
    }
    orbiting=false; down=null;
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointerleave', up);
  canvas.addEventListener('wheel', e=>{
    e.preventDefault();
    this.orbit.dist=Math.max(3.1, Math.min(6.2, this.orbit.dist+e.deltaY*0.004));
    this.applyOrbit();
  }, {passive:false});
};

Bench.prototype.applyOrbit=function(){
  if(!this.camera) return;
  const o=this.orbit;
  this.camera.position.set(Math.sin(o.yaw)*o.dist, 0.9+Math.sin(o.pitch)*o.dist*0.62, Math.cos(o.yaw)*o.dist*0.78);
  const look=this.look||{x:0,y:0.2,z:0.1};
  this.camera.lookAt(look.x, look.y, look.z);
};

Bench.prototype.resize=function(){
  if(!this.renderer || !this.canvas) return;
  const w=this.stage.clientWidth||640, h=this.stage.clientHeight||360;
  this.renderer.setSize(w, h, false);
  this.camera.aspect=w/Math.max(1,h);
  this.camera.updateProjectionMatrix();
};

Bench.prototype.loop=function(){
  const tick=()=>{
    if(!this.alive) return;
    this.raf=requestAnimationFrame(tick);
    if(this.renderer) this.renderer.render(this.scene, this.camera);
    if(this.bubbles && this.items.dial){
      const heat=this.items.dial.heat||0;
      this.bubbles.forEach((b,i)=>{
        b.visible=heat>0;
        if(heat>0){ b.position.y=0.34+((this.clock*0.4+i*0.07)%0.16); b.scale.setScalar(0.6+heat*0.15); }
      });
    }
    this.clock+=0.016;
    if(this.onFrame) this.onFrame();
  };
  tick();
};

Bench.prototype.dispose=function(){
  this.alive=false;
  cancelAnimationFrame(this.raf);
  this.listeners.forEach(f=>f());
  if(this.renderer){ this.renderer.dispose(); }
  if(this.scene){
    this.scene.traverse(o=>{
      if(o.geometry) o.geometry.dispose();
      if(o.material) o.material.dispose();
    });
  }
  if(this.hud) this.hud.remove();
  if(this.root) this.root.remove();
};

Bench.prototype.report=function(title){
  const rows=this.rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+(r[2]||'')+'</td></tr>').join('');
  const chart=$('.bchart',this.hud);
  const img=chart?chart.toDataURL('image/png'):'';
  const score=Math.max(0, 100-this.mistakes*8);
  const html='<!doctype html><title>'+esc(title)+'</title><body style="font-family:Georgia,serif;padding:24px"><h1>'+esc(title)+'</h1><p>Score '+score+' / 100. Mistakes noted: '+this.mistakes+'.</p><table border="1" cellpadding="6">'+rows+'</table>'+(img?'<p><img alt="Chart of the logged readings" src="'+img+'"></p>':'')+'<h2>Observation</h2><p>'+esc(this.notes||'None written.')+'</p><p>For review: a food technologist has not checked this bench model.</p><script>print()<\/script></body>';
  const w=window.open('', '_blank');
  if(w){ w.document.write(html); w.document.close(); }
  return {rows:this.rows, notes:this.notes, mistakes:this.mistakes, score, chart:this.chart.slice()};
};

Lab3D.sfx=sfx;
})();
