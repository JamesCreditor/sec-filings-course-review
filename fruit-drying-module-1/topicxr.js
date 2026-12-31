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
function loadThree(){if(window.THREE)return Promise.resolve();return loadScript('vendor/three.min.js?v=18')}

function fleshTex(THREE,kind){
 const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');
 const cx=64,cy=64;
 if(kind==='mango'){const grd=g.createRadialGradient(cx,cy,6,cx,cy,60);grd.addColorStop(0,'#f7d48a');grd.addColorStop(1,'#e8a43a');g.fillStyle=grd;g.fillRect(0,0,128,128);g.fillStyle='#c9842a';g.beginPath();g.ellipse(64,64,12,20,0.3,0,6.3);g.fill()}
 else if(kind==='pineapple'){g.fillStyle='#f4e4a4';g.fillRect(0,0,128,128);g.fillStyle='#efe6b8';g.beginPath();g.arc(64,64,14,0,6.3);g.fill()}
 else{const grd=g.createRadialGradient(cx,cy,4,cx,cy,58);grd.addColorStop(0,'#fff8dc');grd.addColorStop(1,'#ead79a');g.fillStyle=grd;g.fillRect(0,0,128,128)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

function buildScene(THREE,topic,vr){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(vr?0x1a2420:0xe7eee8);
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xfff8ee,0x8a938c,0.7));
 const key=new THREE.DirectionalLight(0xfff4e4,1.45);key.position.set(2.2,4.2,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
 const fill=new THREE.DirectionalLight(0xd7e6ff,0.35);fill.position.set(-2,2,1.5);scene.add(fill);
 const mat=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.48:r,metalness:m||0.04});
 const phys=(c,r,extra)=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:0.02},extra||{}));
 const labels=[];
 function label(text,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#10241c';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='600 28px sans-serif';g.fillText(text,12,42);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.position.set(x,y,z);s.scale.set(0.36,0.09,1);root.add(s);labels.push(s);return s}
 function callout(text,ax,ay,az,lx,ly,lz){
  const c=document.createElement('canvas');c.width=160;c.height=40;const g=c.getContext('2d');
  g.fillStyle='rgba(255,252,246,0.94)';g.fillRect(0,0,160,40);g.strokeStyle='#1d4a3c';g.lineWidth=2;g.strokeRect(1,1,158,38);
  g.fillStyle='#14352c';g.font='600 20px sans-serif';g.fillText(text,10,26);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
  s.position.set(lx,ly,lz);s.scale.set(0.28,0.07,1);root.add(s);labels.push(s);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(ax,ay,az),new THREE.Vector3(lx,ly,lz)]),new THREE.LineBasicMaterial({color:0x1d4a3c}));
  root.add(line);labels.push(line);
 }
 const water=[];const parts={};const slices=[];const air=[];const vapour=[];
 if(topic===1){
  const slice=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.55,0.08,40),new THREE.MeshStandardMaterial({map:fleshTex(THREE,'banana'),roughness:0.46}));slice.rotation.x=Math.PI/2;slice.castShadow=true;root.add(slice);parts.Flesh=slice;
  const peel=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.038,12,40),mat(0xf0c93a,0.42));root.add(peel);parts.Peel=peel;
  for(let i=0;i<22;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.03,12,10),phys(0x6eb7dc,0.12,{transparent:true,opacity:0.85}));const a=i/22*Math.PI*2;d.position.set(Math.cos(a)*0.22,Math.sin(a)*0.22,0.06);d.userData={a,r:0.16+(i%3)*0.07};root.add(d);water.push(d)}
  label('Peel',0.62,0.22,0);label('Flesh',0,-0.02,0.22);label('Water',-0.58,0.18,0);
 }else if(topic===2){
  const banana=new THREE.Group();banana.position.set(-0.72,0.02,0);
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-0.28,0,0),new THREE.Vector3(-0.1,0.06,0.02),new THREE.Vector3(0.1,0.05,0),new THREE.Vector3(0.28,-0.01,0)]);
  const body=new THREE.Mesh(new THREE.TubeGeometry(curve,28,0.07,14,false),phys(0xf0c93a,0.42,{clearcoat:0.25}));banana.add(body);
  const tip=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.016,0.05,8),mat(0x6b4a22,0.6));tip.rotation.z=1.1;tip.position.set(-0.3,0.02,0);banana.add(tip);
  root.add(banana);parts.Banana=banana;
  const mango=new THREE.Group();
  const mangoBody=new THREE.Mesh(new THREE.SphereGeometry(0.26,28,20),phys(0xe08a32,0.38,{clearcoat:0.3}));mangoBody.scale.set(1.22,0.9,1);mango.add(mangoBody);
  const blush=new THREE.Mesh(new THREE.SphereGeometry(0.14,16,12),mat(0xc4522a,0.46));blush.position.set(0.12,0.03,0.16);blush.scale.set(1,0.75,0.35);mango.add(blush);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.02,0.07,8),mat(0x5c3b1e,0.7));stem.position.set(0,0.24,0);mango.add(stem);
  root.add(mango);parts['Mango skin']=mangoBody;
  const pine=new THREE.Group();pine.position.set(0.78,0,0);
  const pineBody=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.21,0.38,20),mat(0xd7a433,0.5));pine.add(pineBody);
  for(let i=0;i<8;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(0.03,0.2,6),mat(0x3f7a3a,0.55));const a=i/8*Math.PI*2;leaf.position.set(Math.cos(a)*0.05,0.27,Math.sin(a)*0.05);leaf.rotation.z=Math.cos(a)*0.45;leaf.rotation.x=-Math.sin(a)*0.45;pine.add(leaf)}
  root.add(pine);parts.Pineapple=pineBody;
  const cuts=[['banana',-0.72,-0.28],['mango',0,-0.32],['pineapple',0.78,-0.3]];
  cuts.forEach(([kind,x,y])=>{
   const g=new THREE.Group();g.position.set(x,y,0.28);
   const disc=new THREE.Mesh(new THREE.CylinderGeometry(kind==='mango'?0.13:0.11,kind==='mango'?0.13:0.11,0.035,24),new THREE.MeshStandardMaterial({map:fleshTex(THREE,kind),roughness:0.45}));
   if(kind==='mango')disc.scale.set(1.2,1,0.8);
   disc.rotation.x=Math.PI/2;g.add(disc);
   if(kind==='pineapple'){const hole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.04,14),mat(0xf7f1d8,0.6));hole.rotation.x=Math.PI/2;g.add(hole)}
   root.add(g);
  });
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.026,8,6),phys(0x6eb7dc,0.15,{transparent:true,opacity:0.8}));d.position.set(-0.72,0.2,0);d.userData={home:-0.72,speed:0.55};root.add(d);water.push(d)}
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.026,8,6),phys(0x6eb7dc,0.15,{transparent:true,opacity:0.8}));d.position.set(0,0.28,0);d.userData={home:0,speed:0.28};root.add(d);water.push(d)}
  for(let i=0;i<8;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(0.026,8,6),phys(0x6eb7dc,0.15,{transparent:true,opacity:0.8}));d.position.set(0.78,0.28,0);d.userData={home:0.78,speed:0.16};root.add(d);water.push(d)}
  label('Banana',-0.62,-0.08,0.2);label('Mango',0,-0.16,0.2);label('Pineapple',0.62,-0.1,0.2);
 }else{
  const paint=phys(0x9c9184,0.38,{clearcoat:0.12});
  const back=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.02,0.05),mat(0x1c2824,0.72));back.position.set(0,0.12,-0.34);root.add(back);
  const left=new THREE.Mesh(new THREE.BoxGeometry(0.05,1.02,0.74),paint);left.position.set(-0.58,0.12,0);root.add(left);
  const right=left.clone();right.position.x=0.58;root.add(right);
  const top=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.05,0.74),paint);top.position.set(0,0.62,0);root.add(top);
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.07,0.74),paint);base.position.set(0,-0.38,0);root.add(base);
  const steel=new THREE.MeshPhysicalMaterial({color:0xe4ecef,roughness:0.25,metalness:0.85});
  for(let r=0;r<3;r++){
   const tray=new THREE.Group();
   for(let i=-3;i<=3;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.006,0.008),steel);w.position.set(0,0,i*0.07);tray.add(w)}
   for(let i=-5;i<=5;i++){const w=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.006,0.46),steel);w.position.set(i*0.08,0,0);tray.add(w)}
   tray.position.set(0,-0.16+r*0.22,0.02);root.add(tray);
  }
  for(let i=0;i<6;i++){
   const s=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.028,22),new THREE.MeshStandardMaterial({map:fleshTex(THREE,'banana'),roughness:0.46,color:0xffffff}));
   s.position.set(-0.26+(i%3)*0.26,0.08,-0.08+Math.floor(i/3)*0.2);s.rotation.x=Math.PI/2;root.add(s);slices.push(s);if(i===0)parts.Slices=s;
  }
  const door=new THREE.Mesh(new THREE.BoxGeometry(0.96,0.7,0.016),phys(0xd5eef2,0.04,{transparent:true,opacity:0.18,transmission:0.72}));
  door.position.set(0,0.1,0.38);root.add(door);
  const frameMat=mat(0x3e4a46,0.35);
  [[1.08,0.045,0,0.48],[1.08,0.045,0,-0.28],[0.045,0.8,-0.52,0.1],[0.045,0.8,0.52,0.1]].forEach(a=>{const bar=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],0.03),frameMat);bar.position.set(a[2],a[3],0.39);root.add(bar)});
  const dial=new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.035,22),mat(0xf2a51f,0.32));dial.rotation.x=Math.PI/2;dial.position.set(0.3,-0.26,0.38);root.add(dial);parts['Heat dial']=dial;
  const vent=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.045,0.05),mat(0x1d4a3c,0.4));vent.position.set(-0.22,0.54,0.3);root.add(vent);parts['Air vent']=vent;
  const fan=new THREE.Group();
  const fanRing=new THREE.Mesh(new THREE.TorusGeometry(0.16,0.012,8,24),mat(0xd5ddd8,0.3));fan.add(fanRing);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.028,0.028,0.03,12),mat(0xe8eee9,0.35));hub.rotation.x=Math.PI/2;fan.add(hub);
  for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.016,0.04),mat(0xf2f6f3,0.32));b.rotation.z=i*Math.PI*2/5;b.position.x=0.02;fan.add(b)}
  fan.position.set(0,0.18,-0.22);root.add(fan);parts.fan=fan;
  const face=document.createElement('canvas');face.width=128;face.height=48;const fg=face.getContext('2d');fg.fillStyle='#07140f';fg.fillRect(0,0,128,48);fg.fillStyle='#b8ffd8';fg.font='600 26px sans-serif';fg.fillText('60 °C',18,32);
  const display=new THREE.Mesh(new THREE.PlaneGeometry(0.24,0.09),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(face)}));
  display.position.set(-0.22,-0.26,0.38);root.add(display);
  for(let i=0;i<22;i++){const a=new THREE.Mesh(new THREE.SphereGeometry(0.028,8,6),new THREE.MeshBasicMaterial({color:0xffb15a,transparent:true,opacity:0.9}));a.userData={air:1,i};root.add(a);air.push(a);water.push(a)}
  for(let i=0;i<12;i++){const v=new THREE.Mesh(new THREE.SphereGeometry(0.036,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.75}));v.userData={vap:1,i};root.add(v);vapour.push(v)}
  callout('Heat',0.3,-0.26,0.4,0.62,-0.34,0.5);
  callout('Air',-0.22,0.54,0.32,-0.26,0.4,0.52);
  callout('Slices',0.18,0.1,0.16,0.62,0.32,0.5);
 }
 const floor=new THREE.Mesh(new THREE.CircleGeometry(vr?4:1.7,40),mat(0xd5ddd6,0.9));floor.rotation.x=-Math.PI/2;floor.position.y=-0.55;floor.receiveShadow=true;scene.add(floor);
 return {scene,root,labels,water,parts,slices,air,vapour};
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
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=0.95;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 try{const pmrem=new THREE.PMREMGenerator(renderer);const env=new THREE.Scene();env.background=new THREE.Color(0xe7eee8);built.scene.environment=pmrem.fromScene(env,0.08).texture;built.scene.environmentIntensity=0.3;pmrem.dispose()}catch(e){}
 built.scene.background=new THREE.Color(opts.vr?0x1a2420:0xd5ddd8);
 host.innerHTML='';host.append(renderer.domElement);
 renderer.domElement.tabIndex=0;
 renderer.domElement.setAttribute('aria-label',spec.title+'. Drag to look around.');
 let theta=0.38,phi=1.08,radius=opts.vr?0.01:(topic===2?3.35:topic===3?2.55:2.2),yaw=0,pitch=0;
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
   const dry=Math.min(1,step/2*0.55+(api.playing?Math.min(0.45,t*0.04):0));
   built.slices.forEach(s=>{
    const k=1-dry*0.28;
    s.scale.set(k,k,1-dry*0.35);
    s.material.color.setRGB(1-dry*0.28,1-dry*0.38,1-dry*0.55);
   });
   if(built.parts.fan)built.parts.fan.rotation.z+=step>=1?0.25:0.04;
   built.air.forEach(a=>{
    a.visible=step>=1;
    a.position.x=-0.48+((t*0.55+a.userData.i*0.07)%1)*0.96;
    a.position.y=0.02+((a.userData.i%3)-1)*0.12;
    a.position.z=0.12;
   });
   built.vapour.forEach(v=>{
    const u=(t*0.4+v.userData.i*0.12)%1;
    v.visible=step>=0;
    v.position.set(-0.1+(v.userData.i%4)*0.08,0.12+u*0.5,0.05);
    v.material.opacity=0.45*(1-u);
   });
   if(api.onCurve)api.onCurve(71-dry*46,t);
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
  ${topic===3?'<canvas class="mcurve" id="mcurve" width="320" height="118" aria-label="Moisture against drying hours"></canvas>':''}
  <div class="xrbar" role="toolbar" aria-label="Animation controls">
   <button type="button" id="play" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg></button>
   <button type="button" id="prev" aria-label="Step back"><svg viewBox="0 0 24 24"><path d="M15 6 9 12l6 6"/></svg></button>
   <button type="button" id="nexts" aria-label="Step"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>
   <label class="xrscrub"><span class="sr">Scrub</span><input id="scrub" type="range" min="0" max="${spec.steps.length-1}" value="0" aria-label="Scrub"></label>
   <button type="button" id="labs" aria-label="Hide labels"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h10M4 17h13"/></svg></button>
   <button type="button" id="exp" aria-label="Exploded view"><svg viewBox="0 0 24 24"><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/></svg></button>
  </div>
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
 const curve=e.querySelector('#mcurve');
 const moistAt=h=>22+(71-22)*Math.exp(-0.22*h);
 const drawCurve=(hour,moist)=>{
  if(!curve)return;
  const g=curve.getContext('2d'),w=curve.width,h=curve.height;
  const X=hr=>36+hr/8*(w-48), Y=m=>12+(71-m)/51*(h-36);
  g.fillStyle='#f7faf7';g.fillRect(0,0,w,h);
  g.strokeStyle='#c5d0c8';g.beginPath();g.moveTo(36,10);g.lineTo(36,h-22);g.lineTo(w-8,h-22);g.stroke();
  g.fillStyle='#3e4f48';g.font='11px sans-serif';
  g.fillText('71',8,Y(71)+4);g.fillText('20',8,Y(20)+4);
  g.fillText('0',X(0)-3,h-8);g.fillText('4',X(4)-3,h-8);g.fillText('8 h',X(8)-16,h-8);
  g.save();g.translate(11,h/2);g.rotate(-Math.PI/2);g.fillText('% moisture',-28,0);g.restore();
  g.strokeStyle='#b7c4bc';g.lineWidth=1.5;g.beginPath();
  for(let hr=0;hr<=8;hr+=0.25){const x=X(hr),y=Y(moistAt(hr));hr?g.lineTo(x,y):g.moveTo(x,y)}
  g.stroke();
  const now=Math.max(0,Math.min(8,hour));
  g.strokeStyle='#14503f';g.lineWidth=2.2;g.beginPath();
  for(let hr=0;hr<=now;hr+=0.2){const x=X(hr),y=Y(moistAt(hr));hr?g.lineTo(x,y):g.moveTo(x,y)}
  g.lineTo(X(now),Y(moistAt(now)));g.stroke();
  g.fillStyle='#c2571a';g.beginPath();g.arc(X(now),Y(moist),5,0,Math.PI*2);g.fill();
  g.fillStyle='#14352c';g.fillText(Math.round(moist)+'%  '+now.toFixed(1)+' h',X(now)+8,Y(moist)-6);
 };
 view.onCurve=(moist,t)=>drawCurve(Math.min(8,t),moist);
 if(curve)drawCurve(0,71);
 const playBtn=e.querySelector('#play');
 const setPlayIcon=()=>{playBtn.setAttribute('aria-label',view.playing?'Pause':'Play');playBtn.innerHTML=view.playing?'<svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zm7 0h3v14h-3z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>'};
 const show=n=>{view.setStep&&view.setStep(n);e.querySelector('#scrub').value=n;fb.textContent=spec.steps[n][1];const key=spec.steps[n][2];if(key)ctx.say(key,ctx.r).catch(()=>{})};
 playBtn.onclick=()=>{view.playing=!view.playing;setPlayIcon()};
 e.querySelector('#nexts').onclick=()=>show(Math.min(spec.steps.length-1,(+e.querySelector('#scrub').value)+1));
 e.querySelector('#prev').onclick=()=>show(Math.max(0,(+e.querySelector('#scrub').value)-1));
 e.querySelector('#scrub').oninput=()=>show(+e.querySelector('#scrub').value);
 e.querySelector('#labs').onclick=()=>{view.labels=!view.labels;e.querySelector('#labs').setAttribute('aria-label',view.labels?'Hide labels':'Show labels')};
 e.querySelector('#exp').onclick=()=>{view.exploded=!view.exploded;e.querySelector('#exp').setAttribute('aria-pressed',view.exploded?'true':'false')};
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
