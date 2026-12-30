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
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 1.5));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  this.renderer=renderer;
  const scene=new T.Scene();
  scene.background=new T.Color('#efe4d6');
  this.scene=scene;
  const camera=new T.PerspectiveCamera(42, 1.6, 0.1, 40);
  camera.position.set(0.2, 3.6, 5.2);
  this.camera=camera;
  this.orbit={yaw:0.0, pitch:0.68, dist:5.4};
  scene.add(new T.HemisphereLight('#fff6ea','#8a6a55', 0.85));
  const sun=new T.DirectionalLight('#fff4e4', 1.15);
  sun.position.set(3.2, 7, 4);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.near=1; sun.shadow.camera.far=18;
  sun.shadow.camera.left=-6; sun.shadow.camera.right=6;
  sun.shadow.camera.top=6; sun.shadow.camera.bottom=-6;
  scene.add(sun);
  const bench=new T.Mesh(new T.BoxGeometry(9.2, 0.18, 5.2), new T.MeshStandardMaterial({color:'#c4a27a', roughness:0.72, metalness:0.04}));
  bench.position.y=-0.09; bench.receiveShadow=true; scene.add(bench);
  const back=new T.Mesh(new T.BoxGeometry(9.2, 3.2, 0.12), new T.MeshStandardMaterial({color:'#f3e6d6', roughness:0.9}));
  back.position.set(0, 1.5, -2.6); scene.add(back);
  this.ray=new T.Raycaster();
  this.pointer=new T.Vector2();
  this.dragPlane=new T.Plane(new T.Vector3(0,1,0), -0.35);
  this.bindPointer(canvas);
  this.makeKit();
};

Bench.prototype.mat=function(color, rough, metal){
  return new THREE.MeshStandardMaterial({color, roughness:rough==null?0.55:rough, metalness:metal||0.05});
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
  /* zones on the bench, in world units and in 2D percent */
  const Z=(id,x,y,z,px,py)=>{ this.zones[id]={id,x,y,z,px,py}; };
  Z('bench', 0, 0.2, 1.4, 50, 72);
  Z('scale', -2.6, 0.28, 0.6, 22, 62);
  Z('board', 0.1, 0.16, 0.8, 48, 64);
  Z('prism', 1.85, 0.32, 0.15, 68, 58);
  Z('phcup', 2.4, 0.3, 1.3, 76, 74);
  Z('pan', -0.2, 0.35, -0.6, 46, 42);
  Z('plate', -2.4, 0.14, -1.1, 24, 38);
  Z('jar', 1.6, 0.28, -1.2, 68, 36);
  Z('reject', -3.3, 0.2, -1.3, 14, 36);
  Z('sink', 2.7, 0.2, -1.15, 78, 36);

  if(kit.includes('scale')){
    this.mesh(new T.BoxGeometry(1.3,0.16,1.0), this.mat('#d9dde2',0.35,0.4), -2.6, 0.08, 0.6);
    this.mesh(new T.CylinderGeometry(0.42,0.42,0.04,24), this.mat('#f4f6f8',0.3,0.2), -2.6, 0.18, 0.6);
  }
  if(kit.includes('board')){
    this.mesh(new T.BoxGeometry(1.8,0.08,1.2), this.mat('#e7d3b0',0.8), 0.1, 0.04, 0.8);
  }
  if(kit.includes('knife')){
    const k=this.mesh(new T.BoxGeometry(0.08,0.04,0.9), this.mat('#cfd5da',0.25,0.7), 0.9, 0.12, 1.3);
    add('knife', k, 'bench');
  }
  if(kit.includes('fruit')){
    (this.spec.fruit||[]).forEach((f,i)=>{
      const col=f.bad? (f.why==='mould'?'#6b7a3a':'#c4a15a') : '#e2b15a';
      const m=this.mesh(new T.SphereGeometry(0.22, 18, 14), this.mat(col, 0.62), -1.35+(i%3)*0.52, 0.28, 0.85+Math.floor(i/3)*0.5);
      m.scale.y=0.9;
      add(f.id, m, 'bench');
      this.items[f.id].meta=f;
    });
  }
  if(kit.includes('refract')){
    this.mesh(new T.BoxGeometry(0.85,0.22,1.15), this.mat('#243e5c',0.38,0.25), 1.85, 0.12, 0.15);
    this.mesh(new T.BoxGeometry(0.7,0.08,0.55), this.mat('#d5e4f2',0.18,0.05), 1.85, 0.26, -0.05);
    const flap=this.mesh(new T.BoxGeometry(0.66,0.04,0.48), this.mat('#9ec4e0',0.15,0.08), 1.85, 0.34, -0.05);
    flap.userData.grab='flap';
    this.items.flap={id:'flap', obj:flap, zone:'prism', open:true};
    this.mesh(new T.CylinderGeometry(0.16,0.16,0.08,16), this.mat('#1a2836',0.3,0.4), 1.85, 0.28, 0.48);
  }
  if(kit.includes('dropper')){
    const d=this.mesh(new T.CylinderGeometry(0.045,0.06,0.62,12), this.mat('#f4efe8',0.35), 2.55, 0.42, 0.95);
    add('dropper', d, 'bench');
  }
  if(kit.includes('ph')){
    this.mesh(new T.BoxGeometry(0.55,0.72,0.22), this.mat('#f2f4f6',0.45), 1.55, 0.4, 0.55);
    const probe=this.mesh(new T.CylinderGeometry(0.045,0.045,0.7,10), this.mat('#d7dde3',0.3,0.3), 1.7, 0.55, 1.05);
    add('probe', probe, 'bench');
    this.mesh(new T.CylinderGeometry(0.2,0.16,0.32,16), this.mat('#d5e7f2',0.2), 1.7, 0.18, 1.05);
  }
  if(kit.includes('pan')){
    const pan=this.mesh(new T.CylinderGeometry(0.7,0.62,0.42,24), this.mat('#b9c0c6',0.28,0.65), -0.2, 0.28, -0.6);
    pan.userData.grab='pan';
    this.mesh(new T.CylinderGeometry(0.78,0.78,0.08,24), this.mat('#3a3a3a',0.5,0.3), -0.2, 0.04, -0.6);
    this.syrup=this.mesh(new T.CylinderGeometry(0.58,0.58,0.08,24), this.mat('#e0a15a',0.35), -0.2, 0.22, -0.6);
  }
  if(kit.includes('burner')){
    const dial=this.mesh(new T.CylinderGeometry(0.16,0.16,0.08,16), this.mat('#b3202e',0.4), -0.2, 0.1, 0.15);
    dial.userData.grab='dial';
    this.items.dial={id:'dial', obj:dial, zone:'bench', heat:0};
  }
  if(kit.includes('spoon')){
    const s=this.mesh(new T.BoxGeometry(0.08,0.03,0.7), this.mat('#e8edf1',0.25,0.6), 0.6, 0.1, -0.2);
    add('spoon', s, 'bench');
  }
  if(kit.includes('jars')){
    for(let i=0;i<2;i++){
      const j=this.mesh(new T.CylinderGeometry(0.24,0.22,0.52,20), this.mat(i?'#f3c7a4':'#e7a0a4',0.22), 1.15+i*0.62, 0.3, -1.15);
      add('jar'+i, j, 'bench');
      this.mesh(new T.CylinderGeometry(0.26,0.26,0.07,20), this.mat('#c4a15a',0.35,0.45), 1.15+i*0.62, 0.58, -1.15);
    }
  }
  if(kit.includes('ring')){
    const r=this.mesh(new T.TorusGeometry(0.32,0.04,10,28), this.mat('#8e1b2b',0.35,0.25), -2.15, 0.16, -0.85);
    r.rotation.x=Math.PI/2;
    add('ring', r, 'bench');
    this.mesh(new T.CylinderGeometry(0.78,0.78,0.035,28), this.mat('#f7f4ef',0.55), -2.15, 0.02, -0.85);
  }
  if(kit.includes('plate')){
    this.mesh(new T.BoxGeometry(1.3,0.05,1.6), this.mat('#f4f1ea',0.5), -2.3, 0.03, -0.9);
  }
  if(kit.includes('ruler')){
    const r=this.mesh(new T.BoxGeometry(1.5,0.025,0.14), this.mat('#f0d48a',0.55), -2.05, 0.06, -0.15);
    add('ruler', r, 'bench');
  }
  if(kit.includes('bowls')){
    this.mesh(new T.CylinderGeometry(0.38,0.3,0.28,18), this.mat('#f7f4ef',0.45), -3.3, 0.16, -1.3);
    this.mesh(new T.CylinderGeometry(0.38,0.3,0.28,18), this.mat('#d5e7f2',0.3), 2.7, 0.16, -1.15);
  }
  if(kit.includes('jugs')){
    const colors={sugar:'#f4f0e6', pectin:'#efe2b0', acid:'#f3d36a', juice:'#e7b15a'};
    (this.spec.jugs||['juice','sugar','pectin','acid']).forEach((n,i)=>{
      const j=this.mesh(new T.CylinderGeometry(0.16,0.18,0.42,14), this.mat(colors[n]||'#eee',0.4), -1.6+i*0.42, 0.24, -1.7);
      add(n, j, 'bench');
    });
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
    const hit=this.ray.intersectObjects(grabs, false)[0];
    if(hit){
      this.held=hit.object.userData.grab;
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
    this.orbit.dist=Math.max(4.2, Math.min(7.4, this.orbit.dist+e.deltaY*0.004));
    this.applyOrbit();
  }, {passive:false});
};

Bench.prototype.applyOrbit=function(){
  if(!this.camera) return;
  const o=this.orbit;
  this.camera.position.set(Math.sin(o.yaw)*o.dist, 0.9+Math.sin(o.pitch)*o.dist*0.62, Math.cos(o.yaw)*o.dist*0.78);
  this.camera.lookAt(0, 0.15, 0.1);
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
