/* Practical 3D drying bench. WebGL with a photographic 2D fallback. */
(function(){
const HOME={
 banana:[-0.72,0.46,0.62], mango:[-0.72,0.48,0.62], knife:[-0.08,0.455,0.62],
 tray:[0.42,0.42,0.68], dish:[0.42,0.43,0.68], glove:[1.55,0.42,0.42],
 lemon:[-1.15,0.44,0.62], jar:[1.62,0.48,-0.02], peeler:[-0.42,0.45,0.7]
};
const ZONES={
 sink:[-1.48,0.5,0.12], board:[-0.12,0.48,0.28], tray:[0.42,0.44,0.55],
 scale:[1.18,0.5,0.42], dryer:[1.28,0.78,-0.28], jar:[1.62,0.5,-0.02],
 lemon:[-1.15,0.48,0.55], oven:[1.28,0.78,-0.28]
};
function webgl(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl')))}catch(e){return false}}
function soundOn(){const b=document.querySelector('#snd');return !(b&&b.classList.contains('off'))}
function tone(kind){
 if(!soundOn())return;
 try{
  const ctx=tone.ctx||(tone.ctx=new (window.AudioContext||window.webkitAudioContext)());
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.connect(g);g.connect(ctx.destination);
  const now=ctx.currentTime;
  if(kind==='water'){o.type='sawtooth';o.frequency.value=180;g.gain.value=0.012}
  else if(kind==='bad'){o.type='square';o.frequency.value=140;g.gain.value=0.02}
  else if(kind==='cut'){o.type='triangle';o.frequency.value=520;g.gain.value=0.02}
  else if(kind==='fan'){o.type='sine';o.frequency.value=90;g.gain.value=0.01}
  else{o.type='sine';o.frequency.value=740;g.gain.value=0.018}
  o.start(now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.16);o.stop(now+0.18);
 }catch(e){}
}
function tex(draw,w,h){
 const c=document.createElement('canvas');c.width=w||256;c.height=h||256;
 draw(c.getContext('2d'),c.width,c.height);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 return t;
}
function woodMap(){return tex((g,w,h)=>{
 g.fillStyle='#c4a06c';g.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){g.strokeStyle='rgba(92,58,28,'+(0.05+Math.random()*0.12)+')';g.lineWidth=1+Math.random()*2;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*0.3,y+10,w*0.7,y-12,w,y+4);g.stroke()}
},512,512)}
function steelMap(){return tex((g,w,h)=>{
 const grd=g.createLinearGradient(0,0,w,0);grd.addColorStop(0,'#d5dde2');grd.addColorStop(0.5,'#f4f7f8');grd.addColorStop(1,'#c5d0d6');
 g.fillStyle=grd;g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=2){g.fillStyle='rgba(255,255,255,'+(Math.random()*0.08)+')';g.fillRect(x,0,1,h)}
},256,256)}
function tileMap(){return tex((g,w,h)=>{
 g.fillStyle='#e7ece8';g.fillRect(0,0,w,h);g.strokeStyle='#cfd6d1';g.lineWidth=3;
 for(let x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
},256,256)}
function counterMap(){return tex((g,w,h)=>{
 g.fillStyle='#e6e4df';g.fillRect(0,0,w,h);
 for(let i=0;i<900;i++){g.fillStyle='rgba(120,120,110,'+(Math.random()*0.08)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
},256,256)}
function peelMap(){return tex((g,w,h)=>{
 g.fillStyle='#f0c93a';g.fillRect(0,0,w,h);
 for(let i=0;i<80;i++){g.fillStyle='rgba(120,78,20,'+(0.08+Math.random()*0.2)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*4,1+Math.random()*2,Math.random(),0,6.3);g.fill()}
 g.fillStyle='#6d8a32';g.fillRect(0,0,18,h);g.fillStyle='#5a3a22';g.fillRect(w-16,0,16,h);
},256,128)}
function mangoMap(){return tex((g,w,h)=>{
 const grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#f0b429');grd.addColorStop(0.55,'#e07a2f');grd.addColorStop(1,'#c4452d');
 g.fillStyle=grd;g.fillRect(0,0,w,h);
},128,128)}

function mount2d(host,api,opt){
 const fruit=opt.fruit==='mango'?'mango':'banana';
 host.innerHTML=`<div class="lab2d" role="application" aria-label="Drying bench, flat view">
  <img class="benchphoto" src="img/lab-bench.webp" alt="Lab bench with sink, cutting board, scale and dryer">
  <button type="button" class="hs" data-zone="sink" style="left:2%;top:38%;width:28%;height:42%" aria-label="Sink"></button>
  <button type="button" class="hs" data-zone="board" style="left:30%;top:42%;width:28%;height:36%" aria-label="Cutting board"></button>
  <button type="button" class="hs" data-zone="scale" style="left:58%;top:48%;width:28%;height:36%" aria-label="Scale"></button>
  <button type="button" class="hs" data-zone="dryer" style="left:68%;top:8%;width:28%;height:38%" aria-label="Dryer"></button>
  <button type="button" class="sp fruit" data-item="${fruit}" aria-label="${fruit}"><img src="img/lab-banana.webp" alt=""></button>
  <button type="button" class="sp tray" data-item="tray" hidden aria-label="Tray of slices"><img src="img/lab-slices-fresh.webp" alt=""></button>
  <div class="lcd2" aria-live="polite">0.00 g</div>
  <label class="dial2">Dryer <input id="d2" type="range" min="40" max="80" value="60" aria-label="Dryer temperature"> <b>60 °C</b></label>
  <p class="hint2">Drag the fruit onto the sink, board, scale or dryer. Arrow keys turn the view in the 3D bench.</p>
 </div>`;
 const root=host.querySelector('.lab2d');
 const fruitEl=root.querySelector('.fruit'), trayEl=root.querySelector('.tray');
 api.mode='2d';
 api.setMass=t=>{const n=+String(t).replace(/[^\d.]/g,'')||0;root.querySelector('.lcd2').textContent=n.toFixed(2)+' g';setTimeout(()=>api.onSettled&&api.onSettled(n),280)};
 api.setTemp=t=>{root.querySelector('.dial2 b').textContent=t+' °C';root.querySelector('#d2').value=t};
 api.setSlices=s=>{
  trayEl.hidden=!s||!s.count;
  const img=trayEl.querySelector('img');
  img.src=s&&s.hard?'img/lab-slices-brown.webp':s&&s.wet<0.45?'img/lab-slices-dry.webp':s&&s.brown?'img/lab-slices-brown.webp':'img/lab-slices-fresh.webp';
 };
 api.place=(item,zone)=>{
  const el=item==='tray'||item==='dish'?trayEl:fruitEl;
  if(zone==='hide'){el.hidden=true;return}
  el.hidden=false;
  const pos={sink:['8%','48%'],board:['34%','50%'],scale:['62%','52%'],dryer:['72%','22%'],lemon:['22%','46%'],jar:['78%','58%'],tray:['36%','52%']};
  const p=pos[zone]||pos.board;el.style.left=p[0];el.style.top=p[1];
 };
 api.effect=()=>{};
 api.sound=k=>tone(k);
 api.dispose=()=>{host.innerHTML=''};
 const dial=root.querySelector('#d2');
 dial.oninput=()=>{const t=+dial.value;api.setTemp(t);api.onDial&&api.onDial(t)};
 let drag=null;
 function zoneAt(x,y){
  const r=root.getBoundingClientRect();
  const px=(x-r.left)/r.width, py=(y-r.top)/r.height;
  if(px<0.30&&py>0.36)return 'sink';
  if(px<0.58&&py>0.40)return 'board';
  if(px>0.66&&py<0.46)return 'dryer';
  if(px>0.56&&py>0.46)return 'scale';
  return null;
 }
 root.querySelectorAll('.sp').forEach(el=>{
  el.addEventListener('pointerdown',ev=>{drag=el;el.setPointerCapture(ev.pointerId)});
  el.addEventListener('pointermove',ev=>{if(drag!==el)return;const r=root.getBoundingClientRect();el.style.left=((ev.clientX-r.left)/r.width*100-8)+'%';el.style.top=((ev.clientY-r.top)/r.height*100-8)+'%'});
  el.addEventListener('pointerup',ev=>{if(drag!==el)return;drag=null;const z=zoneAt(ev.clientX,ev.clientY);if(z){api.place(el.dataset.item,z);api.onDrop&&api.onDrop(el.dataset.item==='tray'?'tray':fruit,z)}});
 });
 root.querySelectorAll('.hs').forEach(b=>b.onclick=()=>{});
 return api;
}

function bananaGeo(THREE){
 const curve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.30,0.00,0.00),
  new THREE.Vector3(-0.16,0.07,0.03),
  new THREE.Vector3(0.02,0.09,0.00),
  new THREE.Vector3(0.18,0.05,-0.02),
  new THREE.Vector3(0.30,-0.01,0.00)
 ]);
 const tubular=36, radial=14, geo=new THREE.TubeGeometry(curve,tubular,0.052,radial,false);
 const pos=geo.attributes.position;
 const tmp=new THREE.Vector3(), center=new THREE.Vector3();
 for(let i=0;i<=tubular;i++){
  const t=i/tubular;
  const taper=0.42+0.58*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-0.04)/0.92)));
  curve.getPointAt(t,center);
  for(let j=0;j<=radial;j++){
   const idx=i*(radial+1)+j;
   tmp.fromBufferAttribute(pos,idx).sub(center).multiplyScalar(taper).add(center);
   pos.setXYZ(idx,tmp.x,tmp.y,tmp.z);
  }
 }
 geo.computeVertexNormals();
 return geo;
}

function mount3d(host,api,opt){
 const THREE=window.THREE;
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0xdfe6e2);
 scene.fog=new THREE.Fog(0xdfe6e2,8,16);
 const camera=new THREE.PerspectiveCamera(38,1,0.08,30);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const phone=Math.min(window.innerWidth,window.innerHeight)<700;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,phone?1.15:1.5));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.08;
 host.innerHTML='';
 host.append(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','3D drying bench. Drag empty space to look around. Drag equipment onto the sink, board, scale or dryer.');
 renderer.domElement.tabIndex=0;
 renderer.domElement.style.touchAction='none';

 scene.add(new THREE.HemisphereLight(0xf7f4ee,0x8b938c,0.72));
 const key=new THREE.DirectionalLight(0xfff4e4,1.35);key.position.set(2.4,4.6,2.8);key.castShadow=true;
 key.shadow.mapSize.set(phone?512:1024,phone?512:1024);
 key.shadow.camera.near=0.5;key.shadow.camera.far=12;key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-2;
 key.shadow.bias=-0.0004;scene.add(key);
 const fill=new THREE.DirectionalLight(0xd7e6ff,0.38);fill.position.set(-2.4,2.2,1.2);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffffff,0.22);rim.position.set(0,2,-3);scene.add(rim);

 const wood=woodMap(), steel=steelMap(), tile=tileMap(), counter=counterMap();
 const std=(color,rough,metal,map)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal||0,map:map||null});
 const phys=(color,rough,metal,extra)=>new THREE.MeshPhysicalMaterial(Object.assign({color,roughness:rough,metalness:metal||0},extra||{}));

 const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,8),std(0xcfd6d2,0.9));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(6.2,2.4),std(0xffffff,0.85,0,tile));wall.position.set(0,1.35,-1.15);wall.receiveShadow=true;scene.add(wall);
 const bench=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.1,2.15),std(0xffffff,0.42,0.04,counter));bench.position.set(0,0.31,0.05);bench.receiveShadow=true;bench.castShadow=true;scene.add(bench);
 const lip=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.16,0.08),std(0xd5d2cb,0.5));lip.position.set(0,0.24,1.1);scene.add(lip);
 const cabinet=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.55,2.0),std(0xf3f1ec,0.55));cabinet.position.set(0,0.02,0);cabinet.receiveShadow=true;scene.add(cabinet);

 function add(mesh,x,y,z){mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh}

 const sinkOuter=add(new THREE.Mesh(new THREE.BoxGeometry(0.92,0.08,0.7),phys(0xd5dee3,0.28,0.85,{map:steel})),-1.48,0.38,0.12);
 const basin=add(new THREE.Mesh(new THREE.BoxGeometry(0.7,0.16,0.48),phys(0x9aadb6,0.22,0.9,{map:steel})),-1.48,0.34,0.14);
 const faucet=new THREE.Group();
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.022,0.28,16),phys(0xe6eef1,0.18,0.95));stem.position.y=0.14;faucet.add(stem);
 const neck=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.016,10,18,Math.PI),phys(0xe6eef1,0.18,0.95));neck.rotation.z=Math.PI;neck.position.set(0.09,0.28,0);faucet.add(neck);
 const spout=new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,0.08,12),phys(0xe6eef1,0.18,0.95));spout.position.set(0.18,0.24,0);faucet.add(spout);
 faucet.position.set(-1.48,0.42,-0.16);scene.add(faucet);
 const water=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.02,0.22,10),phys(0x9fd4ef,0.08,0.05,{transparent:true,opacity:0.55,transmission:0.4}));
 water.position.set(-1.30,0.42,0.02);water.visible=false;scene.add(water);

 const board=add(new THREE.Mesh(new THREE.BoxGeometry(0.92,0.045,0.62),std(0xffffff,0.62,0,wood)),-0.12,0.385,0.32);
 const knife=new THREE.Group();knife.userData={drag:'knife',zone:'board'};
 const blade=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.012,0.055),phys(0xe8eef1,0.18,0.92));blade.position.x=0.08;knife.add(blade);
 const handle=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.028,0.04),std(0x1c1c1c,0.45));handle.position.x=-0.16;knife.add(handle);
 knife.position.set(HOME.knife[0],HOME.knife[1],HOME.knife[2]);knife.rotation.y=-0.4;scene.add(knife);

 const scale=new THREE.Group();
 const scaleBody=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.1,0.58),std(0xf7f6f3,0.38,0.08));scaleBody.position.y=0.05;scale.add(scaleBody);
 const pan=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.02,0.46),phys(0xe7eef1,0.25,0.8,{map:steel}));pan.position.y=0.11;scale.add(pan);
 const lcdCanvas=document.createElement('canvas');lcdCanvas.width=256;lcdCanvas.height=72;
 const lcdTex=new THREE.CanvasTexture(lcdCanvas);lcdTex.colorSpace=THREE.SRGBColorSpace;
 const lcd=new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.12),new THREE.MeshBasicMaterial({map:lcdTex}));
 lcd.position.set(0,0.05,0.295);scale.add(lcd);
 scale.position.set(1.18,0.36,0.48);scene.add(scale);
 scale.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});

 const dryer=new THREE.Group();
 const shell=new THREE.Mesh(new THREE.BoxGeometry(0.92,0.86,0.7),std(0xf6f4ef,0.4,0.05));shell.position.y=0.43;dryer.add(shell);
 const cavity=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.52,0.5),std(0x2a3330,0.7));cavity.position.set(0,0.5,-0.02);dryer.add(cavity);
 const rack=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.012,0.42),phys(0xd5dee3,0.3,0.75));rack.position.set(0,0.42,0.02);dryer.add(rack);
 const door=new THREE.Group();
 const glass=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.5,0.02),phys(0xd5eef2,0.05,0.05,{transparent:true,opacity:0.28,transmission:0.65,thickness:0.02}));
 glass.position.set(0.35,0,0);door.add(glass);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.54,0.03),std(0xe7e2da,0.4));frame.position.set(0.35,0,-0.01);door.add(frame);
 door.position.set(-0.35,0.5,0.36);dryer.add(door);
 const dial=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.03,24),std(0xf2a51f,0.35,0.1));
 dial.rotation.x=Math.PI/2;dial.position.set(0.22,0.12,0.36);dial.userData={drag:'dial'};dryer.add(dial);
 const tempCanvas=document.createElement('canvas');tempCanvas.width=128;tempCanvas.height=48;
 const tempTex=new THREE.CanvasTexture(tempCanvas);tempTex.colorSpace=THREE.SRGBColorSpace;
 const tempFace=new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.08),new THREE.MeshBasicMaterial({map:tempTex}));
 tempFace.position.set(-0.16,0.12,0.355);dryer.add(tempFace);
 const fan=new THREE.Group();
 for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.012,0.035),std(0x1d4a3c,0.4));b.rotation.z=i*Math.PI/3;fan.add(b)}
 fan.position.set(0,0.5,-0.18);dryer.add(fan);
 const lamp=new THREE.PointLight(0xffe2b0,0,1.2);lamp.position.set(0,0.62,0.1);dryer.add(lamp);
 dryer.position.set(1.28,0.36,-0.42);scene.add(dryer);
 dryer.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});

 const banana=new THREE.Mesh(bananaGeo(THREE),std(0xffffff,0.48,0.02,peelMap()));
 banana.userData={drag:'banana',zone:'home'};banana.castShadow=true;banana.rotation.y=0.5;
 banana.position.set(HOME.banana[0],HOME.banana[1],HOME.banana[2]);scene.add(banana);

 const mango=new THREE.Mesh(new THREE.SphereGeometry(0.13,20,16),std(0xffffff,0.42,0.02,mangoMap()));
 mango.scale.set(1.15,0.9,1);mango.userData={drag:'mango',zone:'home'};mango.castShadow=true;
 mango.position.set(HOME.mango[0],HOME.mango[1],HOME.mango[2]);mango.visible=opt.fruit==='mango';banana.visible=opt.fruit!=='mango';scene.add(mango);

 const lemon=new THREE.Group();lemon.userData={drag:'lemon',zone:'lemon'};
 const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.08,0.06,20),std(0xf4f1ea,0.4));lemon.add(bowl);
 const half=new THREE.Mesh(new THREE.SphereGeometry(0.055,16,12,0,Math.PI*2,0,Math.PI/2),std(0xf2d24a,0.45));half.position.y=0.02;lemon.add(half);
 lemon.position.set(HOME.lemon[0],HOME.lemon[1],HOME.lemon[2]);scene.add(lemon);

 const glove=new THREE.Mesh(new THREE.SphereGeometry(0.07,12,10),std(0xf2f4f2,0.7));
 glove.scale.set(1.3,0.45,0.8);glove.userData={drag:'glove',zone:'home'};glove.position.set(HOME.glove[0],HOME.glove[1],HOME.glove[2]);glove.castShadow=true;scene.add(glove);

 const jar=new THREE.Group();jar.userData={drag:'jar',zone:'jar'};
 const glassJar=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.09,0.22,20),phys(0xe7f4f6,0.05,0.02,{transparent:true,opacity:0.35,transmission:0.7}));
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.095,0.03,20),std(0xd9dee2,0.3,0.6));lid.position.y=0.12;jar.add(glassJar);jar.add(lid);
 jar.position.set(HOME.jar[0],HOME.jar[1],HOME.jar[2]);scene.add(jar);

 const dish=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.1,0.035,24),phys(0xf7fbff,0.12,0.05,{transparent:true,opacity:0.7}));
 dish.userData={drag:'dish',zone:'scale'};dish.position.set(0.15,0.4,0.7);dish.castShadow=true;scene.add(dish);

 const tray=new THREE.Group();tray.userData={drag:'tray',zone:'home'};
 const steelMat=phys(0xe4ecef,0.28,0.82,{map:steel});
 [[0.7,0.018,0.018,0,0.01,0.24],[0.7,0.018,0.018,0,0.01,-0.24],[0.018,0.018,0.5,-0.34,0.01,0],[0.018,0.018,0.5,0.34,0.01,0]].forEach(a=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],a[2]),steelMat);bar.position.set(a[3],a[4],a[5]);tray.add(bar)});
 for(let i=-2;i<=2;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.006,0.008),steelMat);w.position.set(0,0.012,i*0.09);tray.add(w)}
 for(let i=-3;i<=3;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.006,0.46),steelMat);w.position.set(i*0.09,0.012,0);tray.add(w)}
 const slices=new THREE.Group();tray.add(slices);
 const cover=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.01,0.54),phys(0xd7e7ef,0.08,0.02,{transparent:true,opacity:0.42}));
 cover.position.y=0.09;cover.visible=false;tray.add(cover);
 tray.position.set(HOME.tray[0],HOME.tray[1],HOME.tray[2]);scene.add(tray);
 tray.traverse(o=>{if(o.isMesh)o.castShadow=true});

 const items={banana,mango,knife,tray,dish,glove,lemon,jar,dial};
 let sliceState={mm:6,wet:1,brown:0,hard:0,count:0,fruit:opt.fruit||'banana'};
 function sliceColor(){
  if(sliceState.hard)return 0x6e4524;
  if(sliceState.brown)return 0xa67c52;
  if(sliceState.fruit==='mango')return sliceState.wet>0.45?0xf0b24a:0xd4892a;
  return sliceState.wet>0.55?0xf0d27a:sliceState.wet>0.3?0xe2b85a:0xc9923e;
 }
 function rebuildSlices(){
  while(slices.children.length){const c=slices.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
  if(!sliceState.count)return;
  const shrink=0.72+0.28*sliceState.wet;
  const h=Math.max(0.014,sliceState.mm/160)*shrink;
  const rad=0.105*shrink;
  const flesh=new THREE.MeshStandardMaterial({color:sliceColor(),roughness:0.55});
  const peel=new THREE.MeshStandardMaterial({color:sliceState.fruit==='mango'?0xe0a03a:0xf0c93a,roughness:0.5});
  for(let i=0;i<sliceState.count;i++){
   const g=new THREE.Group();
   const body=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,h,18),flesh);body.castShadow=true;g.add(body);
   if(sliceState.fruit!=='mango'){const ring=new THREE.Mesh(new THREE.TorusGeometry(rad*0.98,0.008,6,18),peel);ring.rotation.x=Math.PI/2;g.add(ring)}
   g.position.set(-0.24+(i%4)*0.16,0.028+h/2,-0.12+Math.floor(i/4)*0.18);
   slices.add(g);
  }
 }
 function drawLcd(text){const g=lcdCanvas.getContext('2d');g.fillStyle='#10241c';g.fillRect(0,0,256,72);g.fillStyle='#d9ffe9';g.font='600 32px sans-serif';g.fillText(text,14,46);lcdTex.needsUpdate=true}
 function drawTemp(t){const g=tempCanvas.getContext('2d');g.fillStyle='#10241c';g.fillRect(0,0,128,48);g.fillStyle=t>=75?'#ffb4a2':'#d9ffe9';g.font='600 26px sans-serif';g.fillText(Math.round(t)+' °C',10,32);tempTex.needsUpdate=true}
 drawLcd('0.00 g');drawTemp(60);

 let theta=0.12,phi=1.05,radius=phone?6.5:6.05,target=new THREE.Vector3(0.02,0.42,0.0);
 function placeCam(){
  phi=Math.min(1.32,Math.max(0.62,phi));
  radius=Math.min(7.4,Math.max(3.6,radius));
  theta=Math.min(0.85,Math.max(-0.7,theta));
  camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(target);
 }
 placeCam();
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
 let drag=null,orbit=false,last=null,running=false,doorOpen=false,alive=true,lift=0;
 function resize(){const w=host.clientWidth||600,h=host.clientHeight||420;camera.aspect=w/Math.max(1,h);camera.fov=w<520?48:42;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function ndc(ev){const r=renderer.domElement.getBoundingClientRect();ptr.x=((ev.clientX-r.left)/r.width)*2-1;ptr.y=-((ev.clientY-r.top)/r.height)*2+1}
 function rootOf(obj){let o=obj;while(o&&!(o.userData&&o.userData.drag)&&o.parent)o=o.parent;return o&&o.userData&&o.userData.drag?o:null}
 function hit(){ray.setFromCamera(ptr,camera);const objs=Object.values(items).filter(o=>o.visible);return ray.intersectObjects(objs,true)[0]}
 renderer.domElement.addEventListener('pointerdown',ev=>{
  renderer.domElement.setPointerCapture(ev.pointerId);ndc(ev);
  const h=hit();const obj=h&&rootOf(h.object);last={x:ev.clientX,y:ev.clientY};
  if(obj){drag=obj;orbit=false;if(obj.userData.drag!=='dial'){lift=obj.position.y;obj.position.y=lift+0.08}}
  else orbit=true;
 });
 renderer.domElement.addEventListener('pointermove',ev=>{
  if(!last)return;const dx=ev.clientX-last.x,dy=ev.clientY-last.y;last={x:ev.clientX,y:ev.clientY};
  if(orbit){theta-=dx*0.005;phi+=dy*0.004;placeCam();return}
  if(!drag)return;
  if(drag.userData.drag==='dial'){
   const temp=Math.max(40,Math.min(80,Math.round((api.temp||60)+dx*0.18)));
   api.temp=temp;dial.rotation.z=-(temp-40)/40*Math.PI*1.4;drawTemp(temp);api.onDial&&api.onDial(temp);return;
  }
  ndc(ev);ray.setFromCamera(ptr,camera);
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-0.52);const p=new THREE.Vector3();
  if(ray.ray.intersectPlane(plane,p)){drag.position.x=Math.max(-2.1,Math.min(2.1,p.x));drag.position.z=Math.max(-0.9,Math.min(0.95,p.z))}
 });
 function nearest(obj){
  let best=null,bd=0.42;
  for(const [name,z] of Object.entries(ZONES)){
   const d=Math.hypot(obj.position.x-z[0],obj.position.z-z[2]);
   if(d<bd){bd=d;best=name}
  }
  return best;
 }
 function endDrag(){
  if(drag&&drag.userData.drag!=='dial'){
   const zone=nearest(drag);
   drag.position.y=lift||drag.position.y;
   if(zone)api.onDrop&&api.onDrop(drag.userData.drag,zone);
   else api.onMiss&&api.onMiss(drag.userData.drag);
  }
  drag=null;orbit=false;last=null;
 }
 renderer.domElement.addEventListener('pointerup',endDrag);
 renderer.domElement.addEventListener('pointercancel',endDrag);
 renderer.domElement.addEventListener('wheel',ev=>{ev.preventDefault();radius+=ev.deltaY*0.002;placeCam()},{passive:false});
 renderer.domElement.addEventListener('keydown',ev=>{
  if(ev.key==='ArrowLeft')theta+=0.08;
  if(ev.key==='ArrowRight')theta-=0.08;
  if(ev.key==='ArrowUp')phi-=0.05;
  if(ev.key==='ArrowDown')phi+=0.05;
  if(ev.key==='+'||ev.key==='=')radius-=0.2;
  if(ev.key==='-')radius+=0.2;
  placeCam();
 });
 let massShown=0,massTarget=0,settle=0,digits=2;
 let cutT=0,doorT=0;
 function tick(){
  if(!alive)return;
  requestAnimationFrame(tick);
  if(running){fan.rotation.z+=0.28;lamp.intensity=0.55}
  else lamp.intensity=0.08;
  if(cutT>0){cutT--;knife.position.y=0.5+Math.sin(cutT/4)*0.04;if(cutT===0)knife.position.set(HOME.knife[0],HOME.knife[1],HOME.knife[2])}
  const want=doorOpen? -1.15:0;
  door.rotation.y+=(want-door.rotation.y)*0.18;
  if(settle>0){
   settle--;
   const noise=(Math.random()-0.5)*0.06*(settle/16);
   massShown+=(massTarget-massShown)*0.22;
   drawLcd((massShown+noise).toFixed(digits)+' g');
   if(settle===0){massShown=massTarget;drawLcd(massTarget.toFixed(digits)+' g');api.onSettled&&api.onSettled(massTarget)}
  }
  renderer.render(scene,camera);
 }
 tick();
 api.mode='3d';
 api.temp=60;
 api.setMass=(g,d)=>{digits=d==null?2:d;massTarget=+String(g).replace(/[^\d.]/g,'')||0;settle=20;massShown=massTarget*0.15};
 api.setTemp=t=>{api.temp=t;dial.rotation.z=-(t-40)/40*Math.PI*1.4;drawTemp(t)};
 api.setSlices=s=>{sliceState=Object.assign(sliceState,s||{});rebuildSlices()};
 api.place=(item,zone)=>{
  const o=items[item];if(!o)return;
  if(zone==='hide'){o.visible=false;return}
  o.visible=true;
  const z=ZONES[zone]||HOME[item];
  if(!z)return;
  o.position.set(z[0],z[1],z[2]);
  o.userData.zone=zone;
 };
 api.effect=(name,on)=>{
  if(name==='water')water.visible=!!on;
  if(name==='fan')running=!!on;
  if(name==='cover')cover.visible=!!on;
  if(name==='door')doorOpen=!!on;
  if(name==='cut'){cutT=16;tone('cut')}
  if(name==='glove')glove.visible=!on;
 };
 api.sound=k=>tone(k);
 api.dispose=()=>{alive=false;ro.disconnect();renderer.dispose();host.innerHTML=''};
 return api;
}

window.FDLab={
 mount(host,opt){const api={host};opt=opt||{};if(window.THREE&&webgl())return mount3d(host,api,opt);return mount2d(host,api,opt)},
 load(){if(window.THREE)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/three.min.js?v=14';s.onload=ok;s.onerror=no;document.head.append(s)})}
};
})();
