/* Practical 3D drying bench. WebGL with a photographic 2D fallback. */
(function(){
const HOME={
 banana:[-0.72,0.46,0.62], mango:[-0.72,0.50,0.62], pineapple:[-0.72,0.52,0.62], knife:[-0.08,0.455,0.62],
 tray:[0.42,0.42,0.68], dish:[0.42,0.43,0.68], glove:[1.55,0.42,0.42],
 lemon:[-1.15,0.44,0.62], jar:[1.62,0.48,-0.02], peeler:[-0.42,0.45,0.7]
};
const ZONES={
 sink:[-1.48,0.46,0.12], board:[-0.12,0.48,0.28], tray:[0.42,0.44,0.55],
 scale:[1.18,0.52,0.42], dryer:[1.28,0.72,-0.22], jar:[1.62,0.5,-0.02],
 lemon:[-1.15,0.48,0.55], oven:[1.28,0.72,-0.22]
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
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 return t;
}
function woodMap(){return tex((g,w,h)=>{
 g.fillStyle='#b8884e';g.fillRect(0,0,w,h);
 for(let i=0;i<90;i++){g.strokeStyle='rgba(78,46,18,'+(0.06+Math.random()*0.16)+')';g.lineWidth=1+Math.random()*2.4;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*0.28,y+14,w*0.7,y-16,w,y+6);g.stroke()}
 for(let i=0;i<18;i++){g.strokeStyle='rgba(255,226,180,0.08)';g.lineWidth=6;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.lineTo(w,y+8);g.stroke()}
},512,512)}
function steelMap(){return tex((g,w,h)=>{
 const grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#e7eef1');grd.addColorStop(0.45,'#f7fafb');grd.addColorStop(1,'#c5d0d6');
 g.fillStyle=grd;g.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=2){g.fillStyle='rgba(255,255,255,'+(Math.random()*0.1)+')';g.fillRect(x,0,1,h)}
 for(let i=0;i<40;i++){g.fillStyle='rgba(90,110,120,0.05)';g.fillRect(Math.random()*w,Math.random()*h,18,1)}
},256,256)}
function tileMap(){return tex((g,w,h)=>{
 g.fillStyle='#e4ebe6';g.fillRect(0,0,w,h);
 g.strokeStyle='#9aaba3';g.lineWidth=5;
 for(let x=0;x<=w;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
 for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.fillStyle='rgba(255,255,255,0.35)';
 for(let y=8;y<h;y+=64)for(let x=8;x<w;x+=64)g.fillRect(x,y,18,10);
},512,512)}
function counterMap(){return tex((g,w,h)=>{
 g.fillStyle='#c4a57a';g.fillRect(0,0,w,h);
 for(let i=0;i<1800;i++){g.fillStyle='rgba(92,58,28,'+(0.06+Math.random()*0.14)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
 for(let i=0;i<36;i++){g.strokeStyle='rgba(92,58,28,0.16)';g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.lineTo(w,y+6);g.stroke()}
},256,256)}
function peelMap(){return tex((g,w,h)=>{
 const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#f6d65a');grd.addColorStop(0.5,'#efc43a');grd.addColorStop(1,'#e0b02e');
 g.fillStyle=grd;g.fillRect(0,0,w,h);
 for(let i=0;i<120;i++){g.fillStyle='rgba(120,78,20,'+(0.05+Math.random()*0.16)+')';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*5,1+Math.random()*2,Math.random(),0,6.3);g.fill()}
 g.fillStyle='#6d8a32';g.fillRect(0,0,16,h);g.fillStyle='#5a3a22';g.fillRect(w-14,0,14,h);
},256,128)}
function mangoMap(){return tex((g,w,h)=>{
 const grd=g.createLinearGradient(0,0,w,h);grd.addColorStop(0,'#f2c14a');grd.addColorStop(0.45,'#e08932');grd.addColorStop(1,'#c4452d');
 g.fillStyle=grd;g.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){g.fillStyle='rgba(255,220,140,0.12)';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,8,4,0.4,0,6.3);g.fill()}
},256,256)}
function pineMap(){return tex((g,w,h)=>{
 g.fillStyle='#d7a433';g.fillRect(0,0,w,h);
 g.strokeStyle='#b07d22';g.lineWidth=2;
 for(let y=-20;y<h+20;y+=18)for(let x=-20;x<w+20;x+=22){g.beginPath();g.moveTo(x,y);g.lineTo(x+11,y+9);g.lineTo(x,y+18);g.lineTo(x-11,y+9);g.closePath();g.stroke()}
},256,256)}
function fleshMap(kind){return tex((g,w,h)=>{
 const cx=w/2,cy=h/2;
 if(kind==='mango'){
  const grd=g.createRadialGradient(cx,cy,8,cx,cy,w*0.48);grd.addColorStop(0,'#f6d27a');grd.addColorStop(0.7,'#f0b24a');grd.addColorStop(1,'#e09a32');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  g.fillStyle='#c9842a';g.beginPath();g.ellipse(cx,cy,18,28,0.4,0,6.3);g.fill();
 }else if(kind==='pineapple'){
  g.fillStyle='#f3e2a0';g.fillRect(0,0,w,h);
  g.strokeStyle='#e2c56a';
  for(let i=0;i<16;i++){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(i/16*6.28)*w,cy+Math.sin(i/16*6.28)*h);g.stroke()}
  g.fillStyle='#efe0a8';g.beginPath();g.arc(cx,cy,16,0,6.3);g.fill();
 }else{
  const grd=g.createRadialGradient(cx,cy,6,cx,cy,w*0.46);grd.addColorStop(0,'#fff6d2');grd.addColorStop(0.55,'#f3e2a4');grd.addColorStop(1,'#e7cf86');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  g.fillStyle='#d7c48a';
  for(let i=0;i<3;i++){const a=i/3*6.28;g.beginPath();g.arc(cx+Math.cos(a)*10,cy+Math.sin(a)*10,3,0,6.3);g.fill()}
 }
},128,128)}

function mount2d(host,api,opt){
 const fruit=opt.fruit==='mango'?'mango':opt.fruit==='pineapple'?'pineapple':'banana';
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
  <p class="hint2">Drag the fruit onto the glowing sink, board, scale or dryer.</p>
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
 api.aim=zone=>{root.querySelectorAll('.hs').forEach(b=>b.classList.toggle('aim',b.dataset.zone===zone))};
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
  el.addEventListener('pointermove',ev=>{if(drag!==el)return;const r=root.getBoundingClientRect();el.style.left=((ev.clientX-r.left)/r.width*100-8)+'%';el.style.top=((ev.clientY-r.top)/r.height*100-8)+'%';const z=zoneAt(ev.clientX,ev.clientY);root.querySelectorAll('.hs').forEach(b=>b.classList.toggle('hot',b.dataset.zone===z))});
  el.addEventListener('pointerup',ev=>{if(drag!==el)return;drag=null;root.querySelectorAll('.hs').forEach(b=>b.classList.remove('hot'));const z=zoneAt(ev.clientX,ev.clientY);if(z){api.place(el.dataset.item,z);api.onDrop&&api.onDrop(el.dataset.item==='tray'?'tray':fruit,z)}});
 });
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
 const tubular=42, radial=16, geo=new THREE.TubeGeometry(curve,tubular,0.052,radial,false);
 const pos=geo.attributes.position;
 const tmp=new THREE.Vector3(), center=new THREE.Vector3();
 for(let i=0;i<=tubular;i++){
  const t=i/tubular;
  const taper=0.38+0.62*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-0.03)/0.94)));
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
function mangoGeo(THREE){
 const geo=new THREE.SphereGeometry(0.13,28,20);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
  const k=1+0.08*Math.sin(y*18)+0.04*Math.cos(x*14);
  pos.setXYZ(i,x*1.22*k,y*0.92,z*1.02*k);
 }
 geo.computeVertexNormals();
 return geo;
}
function knifeGroup(THREE,steel,wood){
 const knife=new THREE.Group();
 const shape=new THREE.Shape();
 shape.moveTo(-0.02,-0.012);shape.lineTo(0.26,-0.016);shape.quadraticCurveTo(0.34,-0.004,0.30,0.012);shape.lineTo(0.02,0.016);shape.lineTo(-0.02,0.01);shape.closePath();
 const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:0.006,bevelEnabled:true,bevelThickness:0.0015,bevelSize:0.0015,bevelSegments:1}),steel);
 blade.rotation.x=-Math.PI/2;blade.position.set(0.02,0.004,-0.003);knife.add(blade);
 const handle=new THREE.Mesh(new THREE.CapsuleGeometry(0.016,0.12,4,10),wood);handle.rotation.z=Math.PI/2;handle.position.set(-0.12,0.01,0);knife.add(handle);
 const bolster=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.02,12),steel);bolster.rotation.z=Math.PI/2;bolster.position.set(-0.04,0.01,0);knife.add(bolster);
 return knife;
}
function sinkBasin(THREE,steel){
 const pts=[new THREE.Vector2(0.02,0),new THREE.Vector2(0.26,0.01),new THREE.Vector2(0.30,0.04),new THREE.Vector2(0.31,0.13),new THREE.Vector2(0.34,0.145),new THREE.Vector2(0.40,0.15)];
 const basin=new THREE.Mesh(new THREE.LatheGeometry(pts,36),steel);
 return basin;
}

function mount3d(host,api,opt){
 const THREE=window.THREE;
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0xe7eee8);
 scene.background=new THREE.Color(0xc5cec6);
 const camera=new THREE.PerspectiveCamera(38,1,0.08,30);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const phone=Math.min(window.innerWidth,window.innerHeight)<700;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,phone?1.2:1.6));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=0.86;
 host.innerHTML='';
 host.append(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','3D drying bench. Drag empty space to look around. Drag equipment onto the glowing sink, board, scale or dryer.');
 renderer.domElement.tabIndex=0;
 renderer.domElement.style.touchAction='none';

 try{
  const pmrem=new THREE.PMREMGenerator(renderer);
  const env=new THREE.Scene();
  env.background=new THREE.Color(0xf3f1ea);
  const hemi=new THREE.HemisphereLight(0xfff8ee,0xb7c2ba,1.1);env.add(hemi);
  const box=new THREE.Mesh(new THREE.BoxGeometry(10,6,10),new THREE.MeshBasicMaterial({color:0xf7f4ee,side:THREE.BackSide}));
  env.add(box);
  scene.environment=pmrem.fromScene(env,0.08).texture;
  scene.environmentIntensity=0.35;
  pmrem.dispose();
 }catch(e){}

 scene.add(new THREE.HemisphereLight(0xfff4e6,0x4a4036,0.22));
 const key=new THREE.DirectionalLight(0xffd7a0,2.15);key.position.set(2.6,5.4,2.2);key.castShadow=true;
 key.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);
 key.shadow.camera.near=0.5;key.shadow.camera.far=14;key.shadow.camera.left=-3.2;key.shadow.camera.right=3.2;key.shadow.camera.top=3.2;key.shadow.camera.bottom=-2.2;
 key.shadow.bias=-0.00025;key.shadow.radius=3;scene.add(key);
 const fill=new THREE.DirectionalLight(0xd5e4ff,0.26);fill.position.set(-2.6,2.4,1.4);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffffff,0.22);rim.position.set(0.2,2.2,-3.2);scene.add(rim);
 const windowLight=new THREE.SpotLight(0xfff6e4,0.45,10,0.7,0.45,1);windowLight.position.set(-2.4,2.6,-0.2);windowLight.target.position.set(-1.2,0.4,0.2);scene.add(windowLight);scene.add(windowLight.target);

 const wood=woodMap(), steelTex=steelMap(), tile=tileMap(), counter=counterMap();
 const std=(color,rough,metal,map)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal||0,map:map||null,envMapIntensity:0.7});
 const phys=(color,rough,metal,extra)=>new THREE.MeshPhysicalMaterial(Object.assign({color,roughness:rough,metalness:metal||0,envMapIntensity:1},extra||{}));
 const steel=phys(0xf2f6f8,0.22,0.92,{map:steelTex,clearcoat:0.35,clearcoatRoughness:0.25});
 const chrome=phys(0x8e9aa1,0.18,0.95,{clearcoat:0.45,clearcoatRoughness:0.16});

 const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,10),std(0xb7c0b6,0.94));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(7.2,2.8),std(0xffffff,0.78,0,tile));wall.position.set(0,1.45,-1.22);wall.receiveShadow=true;scene.add(wall);
 const windowPane=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.9),phys(0xd7eef6,0.05,0,{transparent:true,opacity:0.35,transmission:0.4}));
 windowPane.position.set(-2.15,1.7,-1.2);scene.add(windowPane);
 const sill=new THREE.Mesh(new THREE.BoxGeometry(1.42,0.04,0.08),std(0xf7f5f0,0.5));sill.position.set(-2.15,1.22,-1.16);scene.add(sill);
 const shelf=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.03,0.22),std(0xffffff,0.55,0,wood));shelf.position.set(1.7,1.35,-1.05);shelf.castShadow=true;scene.add(shelf);
 const bench=new THREE.Mesh(new THREE.BoxGeometry(4.9,0.08,2.2),phys(0xc9a97c,0.5,0.02,{map:counter,clearcoat:0.08,clearcoatRoughness:0.55}));bench.position.set(0,0.32,0.05);bench.receiveShadow=true;bench.castShadow=true;scene.add(bench);
 const lip=new THREE.Mesh(new THREE.BoxGeometry(4.9,0.14,0.06),std(0xb08958,0.52));lip.position.set(0,0.25,1.12);scene.add(lip);
 const cabinet=new THREE.Mesh(new THREE.BoxGeometry(4.9,0.52,2.05),std(0xcfc4b4,0.58));cabinet.position.set(0,0.02,0);cabinet.receiveShadow=true;scene.add(cabinet);

 function add(mesh,x,y,z){mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh}

 const sinkDeck=add(new THREE.Mesh(new THREE.BoxGeometry(0.98,0.03,0.74),steel),-1.48,0.365,0.12);
 const basin=sinkBasin(THREE,phys(0x9aafb8,0.28,0.88,{map:steelTex}));basin.position.set(-1.48,0.22,0.14);basin.castShadow=true;basin.receiveShadow=true;scene.add(basin);
 const drain=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.01,16),chrome);drain.position.set(-1.48,0.235,0.14);scene.add(drain);
 const faucet=new THREE.Group();
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.022,0.32,18),chrome);stem.position.y=0.16;faucet.add(stem);
 const neck=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.016,12,22,Math.PI),chrome);neck.rotation.z=Math.PI;neck.position.set(0.1,0.32,0);faucet.add(neck);
 const spout=new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.014,0.08,14),chrome);spout.position.set(0.2,0.28,0);faucet.add(spout);
 const lever=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.014,0.02),chrome);lever.position.set(-0.05,0.3,0);faucet.add(lever);
 faucet.position.set(-1.48,0.38,-0.16);faucet.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(faucet);
 const water=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.022,0.26,12),phys(0x7ec8e6,0.08,0.02,{transparent:true,opacity:0.82}));
 water.position.set(-1.28,0.48,0.02);water.visible=false;scene.add(water);
 const pool=new THREE.Mesh(new THREE.CircleGeometry(0.22,28),phys(0x9fd0e4,0.08,0.05,{transparent:true,opacity:0.45,transmission:0.3}));
 pool.rotation.x=-Math.PI/2;pool.position.set(-1.48,0.30,0.14);pool.visible=false;scene.add(pool);
 const drops=[];
 for(let i=0;i<10;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.012,8,6),phys(0xc5ebf8,0.05,0,{transparent:true,opacity:0.7}));d.visible=false;scene.add(d);drops.push(d)}

 const board=add(new THREE.Mesh(new THREE.BoxGeometry(0.96,0.038,0.64),std(0xffffff,0.58,0,wood)),-0.12,0.385,0.32);
 const groove=new THREE.Mesh(new THREE.BoxGeometry(0.82,0.006,0.04),std(0x8d6234,0.7));groove.position.set(-0.12,0.402,0.08);scene.add(groove);
 const knife=knifeGroup(THREE,chrome,std(0x3a2418,0.48));
 knife.userData={drag:'knife',zone:'board'};
 knife.position.set(HOME.knife[0],HOME.knife[1],HOME.knife[2]);knife.rotation.y=-0.35;scene.add(knife);
 knife.traverse(o=>{if(o.isMesh)o.castShadow=true});

 const scale=new THREE.Group();
 const scaleBody=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.08,0.54),std(0xf4f2ec,0.36,0.06));scaleBody.position.y=0.04;scale.add(scaleBody);
 const pan=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.016,36),steel);pan.scale.z=0.78;pan.position.y=0.09;scale.add(pan);
 const lcdCanvas=document.createElement('canvas');lcdCanvas.width=256;lcdCanvas.height=80;
 const lcdTex=new THREE.CanvasTexture(lcdCanvas);lcdTex.colorSpace=THREE.SRGBColorSpace;
 const lcd=new THREE.Mesh(new THREE.PlaneGeometry(0.40,0.12),new THREE.MeshBasicMaterial({map:lcdTex}));
 lcd.position.set(0,0.045,0.272);scale.add(lcd);
 const lcdGlow=new THREE.PointLight(0x7dffc2,0.25,0.4);lcdGlow.position.set(0,0.06,0.32);scale.add(lcdGlow);
 scale.position.set(1.18,0.36,0.48);scene.add(scale);
 scale.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});

 const dryer=new THREE.Group();
 const paint=phys(0xcfc6b8,0.4,0.08,{clearcoat:0.1});
 const shell=new THREE.Mesh(new THREE.BoxGeometry(0.96,0.92,0.74),paint);shell.position.y=0.46;dryer.add(shell);
 const cavity=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.62,0.52),std(0x24302c,0.72));cavity.position.set(0,0.5,-0.02);dryer.add(cavity);
 const meshMat=phys(0xd5dee3,0.28,0.85,{map:steelTex});
 for(let r=0;r<3;r++){
  const trayMesh=new THREE.Group();
  for(let i=-3;i<=3;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.64,0.004,0.006),meshMat);w.position.set(0,0,i*0.06);trayMesh.add(w)}
  for(let i=-4;i<=4;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.006,0.004,0.4),meshMat);w.position.set(i*0.07,0,0);trayMesh.add(w)}
  trayMesh.position.set(0,0.32+r*0.16,0.02);dryer.add(trayMesh);
 }
 const door=new THREE.Group();
 const glass=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.58,0.016),phys(0xd7f1f4,0.04,0.02,{transparent:true,opacity:0.22,transmission:0.78,thickness:0.02,roughness:0.04}));
 glass.position.set(0.36,0,0.01);door.add(glass);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.64,0.028),paint);frame.position.set(0.36,0,-0.012);door.add(frame);
 const handle=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.16,0.03),chrome);handle.position.set(0.68,0,0.03);door.add(handle);
 door.position.set(-0.36,0.52,0.37);dryer.add(door);
 const tempCanvas=document.createElement('canvas');tempCanvas.width=160;tempCanvas.height=56;
 const tempTex=new THREE.CanvasTexture(tempCanvas);tempTex.colorSpace=THREE.SRGBColorSpace;
 const tempFace=new THREE.Mesh(new THREE.PlaneGeometry(0.26,0.09),new THREE.MeshBasicMaterial({map:tempTex}));
 tempFace.position.set(-0.18,0.14,0.372);dryer.add(tempFace);
 const dial=new THREE.Mesh(new THREE.CylinderGeometry(0.048,0.048,0.028,28),std(0xe8a317,0.32,0.15));
 dial.rotation.x=Math.PI/2;dial.position.set(0.24,0.14,0.372);dial.userData={drag:'dial'};dryer.add(dial);
 const fan=new THREE.Group();
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.02,16),std(0x1d4a3c,0.4));hub.rotation.x=Math.PI/2;fan.add(hub);
 for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.01,0.04),std(0x245c4a,0.38,0.1));b.rotation.z=i*Math.PI*2/5;b.position.x=0.02;fan.add(b)}
 fan.position.set(0,0.52,-0.22);dryer.add(fan);
 const lamp=new THREE.PointLight(0xffd7a0,0,1.4);lamp.position.set(0,0.66,0.08);dryer.add(lamp);
 const feet=[[-0.38,-0.28],[0.38,-0.28],[-0.38,0.28],[0.38,0.28]];
 feet.forEach(p=>{const f=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.03,0.04,10),std(0x2a2a2a,0.5));f.position.set(p[0],0.02,p[1]);dryer.add(f)});
 dryer.position.set(1.28,0.36,-0.42);scene.add(dryer);
 dryer.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});

 const air=[];
 for(let i=0;i<28;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(0.012,6,5),new THREE.MeshBasicMaterial({color:0xffe0b0,transparent:true,opacity:0.55}));p.visible=false;p.userData={i};scene.add(p);air.push(p)}
 const vapour=[];
 for(let i=0;i<16;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(0.018,8,6),new THREE.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:0.35}));p.visible=false;p.userData={i};scene.add(p);vapour.push(p)}

 const banana=new THREE.Mesh(bananaGeo(THREE),phys(0xffffff,0.42,0.02,{map:peelMap(),clearcoat:0.25,clearcoatRoughness:0.4}));
 banana.userData={drag:'banana',zone:'home'};banana.castShadow=true;banana.rotation.y=0.5;
 banana.position.set(HOME.banana[0],HOME.banana[1],HOME.banana[2]);scene.add(banana);
 const bananaStem=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.016,0.05,8),std(0x6a4a28,0.7));bananaStem.position.set(-0.32,0.02,0);bananaStem.rotation.z=1.1;banana.add(bananaStem);

 const mango=new THREE.Mesh(mangoGeo(THREE),phys(0xffffff,0.38,0.02,{map:mangoMap(),clearcoat:0.35,clearcoatRoughness:0.35}));
 mango.userData={drag:'mango',zone:'home'};mango.castShadow=true;
 mango.position.set(HOME.mango[0],HOME.mango[1],HOME.mango[2]);scene.add(mango);
 const mangoStem=new THREE.Mesh(new THREE.CylinderGeometry(0.01,0.014,0.05,8),std(0x5c3b1e,0.7));mangoStem.position.set(0,0.13,0);mango.add(mangoStem);

 const pineapple=new THREE.Group();pineapple.userData={drag:'pineapple',zone:'home'};
 const pineBody=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.26,18),phys(0xffffff,0.5,0.02,{map:pineMap()}));pineapple.add(pineBody);
 for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(0.018,0.12,6),std(0x3f7a3a,0.55));const a=i/7*Math.PI*2;leaf.position.set(Math.cos(a)*0.03,0.18,Math.sin(a)*0.03);leaf.rotation.z=Math.cos(a)*0.4;pineapple.add(leaf)}
 pineapple.position.set(HOME.pineapple[0],HOME.pineapple[1],HOME.pineapple[2]);scene.add(pineapple);

 const fruitKind=opt.fruit==='mango'?'mango':opt.fruit==='pineapple'?'pineapple':'banana';
 banana.visible=fruitKind==='banana';mango.visible=fruitKind==='mango';pineapple.visible=fruitKind==='pineapple';

 const lemon=new THREE.Group();lemon.userData={drag:'lemon',zone:'lemon'};
 const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.085,0.05,24),std(0xf7f4ee,0.35));lemon.add(bowl);
 const half=new THREE.Mesh(new THREE.SphereGeometry(0.05,18,12,0,Math.PI*2,0,Math.PI/2),phys(0xf2d24a,0.4,0.02,{clearcoat:0.3}));half.position.y=0.02;lemon.add(half);
 lemon.position.set(HOME.lemon[0],HOME.lemon[1],HOME.lemon[2]);scene.add(lemon);

 const glove=new THREE.Group();glove.userData={drag:'glove',zone:'home'};
 const palm=new THREE.Mesh(new THREE.SphereGeometry(0.055,14,10),std(0xf4f6f4,0.62));palm.scale.set(1.15,0.4,0.85);glove.add(palm);
 glove.position.set(HOME.glove[0],HOME.glove[1],HOME.glove[2]);glove.castShadow=true;scene.add(glove);

 const jar=new THREE.Group();jar.userData={drag:'jar',zone:'jar'};
 const glassJar=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.085,0.22,24),phys(0xe7f4f6,0.04,0.02,{transparent:true,opacity:0.28,transmission:0.82,thickness:0.02}));
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.095,0.028,24),chrome);lid.position.y=0.12;jar.add(glassJar);jar.add(lid);
 jar.position.set(HOME.jar[0],HOME.jar[1],HOME.jar[2]);scene.add(jar);

 const dish=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.1,0.03,28),phys(0xf7fbff,0.08,0.02,{transparent:true,opacity:0.55,transmission:0.45}));
 dish.userData={drag:'dish',zone:'scale'};dish.position.set(0.15,0.4,0.7);dish.castShadow=true;scene.add(dish);

 const tray=new THREE.Group();tray.userData={drag:'tray',zone:'home'};
 const steelMat=phys(0xe4ecef,0.26,0.86,{map:steelTex});
 [[0.7,0.016,0.016,0,0.01,0.24],[0.7,0.016,0.016,0,0.01,-0.24],[0.016,0.016,0.5,-0.34,0.01,0],[0.016,0.016,0.5,0.34,0.01,0]].forEach(a=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],a[2]),steelMat);bar.position.set(a[3],a[4],a[5]);tray.add(bar)});
 for(let i=-2;i<=2;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.005,0.007),steelMat);w.position.set(0,0.012,i*0.09);tray.add(w)}
 for(let i=-3;i<=3;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.007,0.005,0.46),steelMat);w.position.set(i*0.09,0.012,0);tray.add(w)}
 const slices=new THREE.Group();tray.add(slices);
 const cover=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.008,0.54),phys(0xd7e7ef,0.06,0.02,{transparent:true,opacity:0.38,transmission:0.4}));
 cover.position.y=0.09;cover.visible=false;tray.add(cover);
 tray.position.set(HOME.tray[0],HOME.tray[1],HOME.tray[2]);scene.add(tray);
 tray.traverse(o=>{if(o.isMesh)o.castShadow=true});

 const rings={};
 Object.entries(ZONES).forEach(([name,z])=>{
  if(name==='oven'||name==='tray')return;
  const ringY=name==='scale'?0.47:name==='dryer'?0.42:name==='board'?0.42:0.40;
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.16,0.34,40),new THREE.MeshBasicMaterial({color:0xff9a00,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.set(z[0],ringY,z[2]);scene.add(ring);rings[name]=ring;
  const glow=new THREE.Mesh(new THREE.CircleGeometry(0.2,28),new THREE.MeshBasicMaterial({color:0xffc44d,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  glow.rotation.x=-Math.PI/2;glow.position.set(z[0],ringY-0.004,z[2]);scene.add(glow);ring.userData.glow=glow;
 });

 const items={banana,mango,pineapple,knife,tray,dish,glove,lemon,jar,dial};
 const goals={};
 let sliceState={mm:6,wet:1,brown:0,hard:0,count:0,fruit:fruitKind};
 function sliceColor(){
  if(sliceState.hard)return 0x6e4524;
  if(sliceState.brown)return 0xa67c52;
  if(sliceState.wet>0.55)return 0xffffff;
  if(sliceState.wet>0.3)return 0xf0d2a0;
  return 0xd7a56a;
 }
 function rebuildSlices(){
  while(slices.children.length){const c=slices.children.pop();c.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material.map)o.material.map.dispose();if(o.material)o.material.dispose()})}
  if(!sliceState.count)return;
  const shrink=0.7+0.3*sliceState.wet;
  const h=Math.max(0.012,sliceState.mm/170)*shrink;
  const flesh=new THREE.MeshStandardMaterial({color:sliceColor(),roughness:0.48,map:fleshMap(sliceState.fruit),envMapIntensity:0.5});
  const peel=new THREE.MeshStandardMaterial({color:sliceState.fruit==='mango'?0xe0a03a:sliceState.fruit==='pineapple'?0xc8962e:0xf0c93a,roughness:0.46});
  for(let i=0;i<sliceState.count;i++){
   const g=new THREE.Group();
   if(sliceState.fruit==='pineapple'){
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.1*shrink,0.1*shrink,h,22),flesh);body.castShadow=true;g.add(body);
    const hole=new THREE.Mesh(new THREE.CylinderGeometry(0.028*shrink,0.028*shrink,h+0.002,16),std(0xf7f1d8,0.6));g.add(hole);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.098*shrink,0.007,6,20),peel);ring.rotation.x=Math.PI/2;g.add(ring);
   }else if(sliceState.fruit==='mango'){
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.11*shrink,0.11*shrink,h,22),flesh);body.scale.set(1.25,1,0.82);body.castShadow=true;g.add(body);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.1*shrink,0.006,6,20),peel);ring.rotation.x=Math.PI/2;ring.scale.set(1.25,0.82,1);g.add(ring);
   }else{
    const body=new THREE.Mesh(new THREE.CylinderGeometry(0.1*shrink,0.1*shrink,h,22),flesh);body.castShadow=true;g.add(body);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.098*shrink,0.007,6,20),peel);ring.rotation.x=Math.PI/2;g.add(ring);
   }
   g.position.set(-0.24+(i%4)*0.16,0.028+h/2,-0.12+Math.floor(i/4)*0.18);
   slices.add(g);
  }
 }
 function drawLcd(text){const g=lcdCanvas.getContext('2d');g.fillStyle='#07140f';g.fillRect(0,0,256,80);g.fillStyle='#b8ffd8';g.shadowColor='#7dffc2';g.shadowBlur=12;g.font='600 34px sans-serif';g.fillText(text,16,50);lcdTex.needsUpdate=true}
 function drawTemp(t){const g=tempCanvas.getContext('2d');g.fillStyle='#07140f';g.fillRect(0,0,160,56);g.fillStyle=t>=75?'#ffb4a2':'#b8ffd8';g.font='600 28px sans-serif';g.fillText(Math.round(t)+' °C',16,36);tempTex.needsUpdate=true}
 drawLcd('0.00 g');drawTemp(60);

 let theta=0.08,phi=1.02,radius=phone?5.7:5.15,target=new THREE.Vector3(0.08,0.4,0.02);
 function placeCam(){
  phi=Math.min(1.32,Math.max(0.58,phi));
  radius=Math.min(7.4,Math.max(3.6,radius));
  theta=Math.min(0.85,Math.max(-0.7,theta));
  camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(target);
 }
 placeCam();
 const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
 let drag=null,orbit=false,last=null,running=false,doorOpen=false,alive=true,lift=0,aimed=null,hot=null;
 let waterOn=false,cutT=0,dipT=0,pourT=0;
 function resize(){const w=host.clientWidth||600,h=host.clientHeight||420;camera.aspect=w/Math.max(1,h);camera.fov=w<520?46:40;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 const ro=new ResizeObserver(resize);ro.observe(host);resize();
 function ndc(ev){const r=renderer.domElement.getBoundingClientRect();ptr.x=((ev.clientX-r.left)/r.width)*2-1;ptr.y=-((ev.clientY-r.top)/r.height)*2+1}
 function rootOf(obj){let o=obj;while(o&&!(o.userData&&o.userData.drag)&&o.parent)o=o.parent;return o&&o.userData&&o.userData.drag?o:null}
 function hit(){ray.setFromCamera(ptr,camera);const objs=Object.values(items).filter(o=>o.visible);return ray.intersectObjects(objs,true)[0]}
 function showRings(){
  Object.entries(rings).forEach(([name,ring])=>{
   const on=name===hot||name===aimed;
   ring.material.opacity=on?1:0;
   ring.material.color.set(name===hot?0x1f8a5b:0xff9a00);
   if(ring.userData.glow)ring.userData.glow.material.opacity=on?0.55:0;
  });
 }
 renderer.domElement.addEventListener('pointerdown',ev=>{
  renderer.domElement.setPointerCapture(ev.pointerId);ndc(ev);
  const h=hit();const obj=h&&rootOf(h.object);last={x:ev.clientX,y:ev.clientY};
  if(obj){drag=obj;orbit=false;if(obj.userData.drag!=='dial'){lift=obj.position.y;obj.position.y=lift+0.08;delete goals[obj.userData.drag]}}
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
  hot=nearest(drag);showRings();
 });
 function nearest(obj){
  let best=null,bd=0.46;
  for(const [name,z] of Object.entries(ZONES)){
   if(name==='oven')continue;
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
  drag=null;orbit=false;last=null;hot=null;showRings();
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
 function tick(){
  if(!alive)return;
  requestAnimationFrame(tick);
  const now=performance.now()/1000;
  if(aimed&&rings[aimed]){const pulse=0.82+0.18*Math.sin(now*4);rings[aimed].material.opacity=hot===aimed?1:pulse;rings[aimed].scale.setScalar(1+0.1*Math.sin(now*4));if(rings[aimed].userData.glow)rings[aimed].userData.glow.material.opacity=0.42+0.22*Math.sin(now*4)}
  if(running){fan.rotation.z+=0.32;lamp.intensity=0.7}
  else lamp.intensity=0.06;
  air.forEach(p=>{
   p.visible=running;
   if(!running)return;
   const u=(now*0.55+p.userData.i*0.07)%1;
   p.position.set(1.28-0.28+u*0.56,0.62+Math.sin(now*3+p.userData.i)*0.04,-0.28+((p.userData.i%5)-2)*0.05);
  });
  vapour.forEach(p=>{
   p.visible=running;
   if(!running)return;
   const u=(now*0.35+p.userData.i*0.11)%1;
   p.position.set(1.22+(p.userData.i%4)*0.04,0.7+u*0.45,-0.2);
   p.material.opacity=0.4*(1-u);
  });
  if(cutT>0){
   cutT--;
   knife.position.set(-0.28+((16-cutT)/16)*0.36,0.5+Math.abs(Math.sin(cutT/2))*0.03,0.3);
   knife.rotation.z=-0.15;
   if(cutT===0){knife.position.set(HOME.knife[0],HOME.knife[1],HOME.knife[2]);knife.rotation.z=0}
  }
  if(dipT>0){dipT--;lemon.rotation.z=Math.sin(dipT/5)*0.35;lemon.position.y=HOME.lemon[1]+0.04;if(dipT===0){lemon.rotation.z=0}}
  if(pourT>0||waterOn){
   water.visible=true;pool.visible=true;
   drops.forEach((d,i)=>{d.visible=true;const u=(now*1.6+i*0.1)%1;d.position.set(-1.28,0.52-u*0.22,0.02+(i%3)*0.01)});
   if(banana.visible)banana.rotation.z=Math.sin(now*6)*0.08;
  }else{water.visible=false;pool.visible=false;drops.forEach(d=>d.visible=false);if(pourT===0)banana.rotation.z=0}
  if(pourT>0)pourT--;
  const want=doorOpen? -1.2:0;
  door.rotation.y+=(want-door.rotation.y)*0.14;
  Object.keys(goals).forEach(name=>{
   const o=items[name], g=goals[name];if(!o||!g)return;
   o.position.x+=(g[0]-o.position.x)*0.18;
   o.position.y+=(g[1]-o.position.y)*0.18;
   o.position.z+=(g[2]-o.position.z)*0.18;
   if(Math.hypot(o.position.x-g[0],o.position.z-g[2])<0.01){o.position.set(g[0],g[1],g[2]);delete goals[name]}
  });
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
 api.aim=zone=>{aimed=zone;showRings()};
 api.place=(item,zone)=>{
  const o=items[item];if(!o)return;
  if(zone==='hide'){o.visible=false;delete goals[item];return}
  o.visible=true;
  const z=ZONES[zone]||HOME[item];
  if(!z)return;
  goals[item]=[z[0],z[1],z[2]];
  o.userData.zone=zone;
  if(item==='banana'&&zone==='sink'){pourT=28;waterOn=true;setTimeout(()=>{waterOn=false},900)}
  if(item==='lemon'&&zone==='board')dipT=22;
 };
 api.effect=(name,on)=>{
  if(name==='water'){waterOn=!!on;if(on)pourT=24}
  if(name==='fan')running=!!on;
  if(name==='cover')cover.visible=!!on;
  if(name==='door')doorOpen=!!on;
  if(name==='cut'){cutT=18;tone('cut')}
  if(name==='glove')glove.visible=!on;
  if(name==='dip')dipT=22;
 };
 api.sound=k=>tone(k);
 api.dispose=()=>{alive=false;ro.disconnect();renderer.dispose();host.innerHTML=''};
 showRings();
 return api;
}

window.FDLab={
 mount(host,opt){const api={host};opt=opt||{};if(window.THREE&&webgl())return mount3d(host,api,opt);return mount2d(host,api,opt)},
 load(){if(window.THREE)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/three.min.js?v=18';s.onload=ok;s.onerror=no;document.head.append(s)})}
};
})();
