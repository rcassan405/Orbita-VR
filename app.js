'use strict';
const planets = [
  {name:'Sol',type:'ESTRELLA',color:'#f9a442',light:'#fff0a0',radius:1.04,orbit:0,omega:0,angle:0,diameter:'1.392.700 km',period:'—',distance:'0 km',desc:'El corazón del sistema solar, una esfera de plasma que proporciona luz y energía.',fact:'Contiene alrededor del 99,8 % de la masa del sistema solar.'},
  {name:'Mercurio',type:'PLANETA ROCOSO',color:'#a89e91',light:'#dbd1c6',radius:.19,orbit:1.85,omega:.56,angle:.4,diameter:'4.879 km',period:'88 días',distance:'58 millones km',desc:'El planeta más pequeño y cercano al Sol. Su superficie está cubierta de cráteres.',fact:'Un año en Mercurio dura solo 88 días terrestres.'},
  {name:'Venus',type:'PLANETA ROCOSO',color:'#e4ae6a',light:'#fbe8b6',radius:.32,orbit:2.55,omega:.31,angle:2.2,diameter:'12.104 km',period:'225 días',distance:'108 millones km',desc:'Un mundo cubierto de densas nubes y con una atmósfera extremadamente caliente.',fact:'Su rotación es muy lenta y gira en sentido opuesto a la mayoría de los planetas.'},
  {name:'Tierra',type:'PLANETA ROCOSO',color:'#3481dc',light:'#9de0ef',radius:.35,orbit:3.34,omega:.23,angle:4.7,diameter:'12.742 km',period:'365 días',distance:'150 millones km',desc:'Nuestro hogar, un planeta azul con océanos, continentes y una atmósfera protectora.',fact:'Es el único mundo donde sabemos con certeza que existe vida.'},
  {name:'Marte',type:'PLANETA ROCOSO',color:'#c96742',light:'#f6aa73',radius:.26,orbit:4.10,omega:.16,angle:1.8,diameter:'6.779 km',period:'687 días',distance:'228 millones km',desc:'El planeta rojo, con desiertos de óxido de hierro, volcanes y antiguos cauces.',fact:'El Monte Olimpo es uno de los volcanes más grandes del sistema solar.'},
  {name:'Júpiter',type:'GIGANTE GASEOSO',color:'#bd916c',light:'#f4debd',radius:.69,orbit:5.25,omega:.08,angle:3.35,diameter:'139.820 km',period:'11,9 años',distance:'778 millones km',desc:'El mayor planeta del sistema solar, rodeado de nubes en bandas y numerosas lunas.',fact:'Su Gran Mancha Roja es una gigantesca tormenta atmosférica.'},
  {name:'Saturno',type:'GIGANTE GASEOSO',color:'#d2be86',light:'#f8e6bd',radius:.59,orbit:6.72,omega:.052,angle:5.6,diameter:'116.460 km',period:'29,4 años',distance:'1.430 millones km',desc:'Un gigante gaseoso famoso por sus espectaculares anillos de hielo y roca.',fact:'Sus anillos se extienden a enormes distancias, aunque son relativamente delgados.'},
  {name:'Urano',type:'GIGANTE HELADO',color:'#80c9d4',light:'#d7f6f7',radius:.43,orbit:7.95,omega:.031,angle:.64,diameter:'50.724 km',period:'84 años',distance:'2.870 millones km',desc:'Un gigante helado azul verdoso que rota con su eje casi tumbado.',fact:'Su eje está inclinado aproximadamente 98 grados.'},
  {name:'Neptuno',type:'GIGANTE HELADO',color:'#4568da',light:'#97b9ff',radius:.41,orbit:9.12,omega:.022,angle:2.65,diameter:'49.244 km',period:'165 años',distance:'4.500 millones km',desc:'El planeta más lejano, un mundo azul con poderosos vientos atmosféricos.',fact:'Algunos de sus vientos son más rápidos que el sonido en la Tierra.'}
];
const $ = id => document.getElementById(id);
const scene = document.querySelector('a-scene');
const system = $('solar-system');
let running = true, speed = 1, elapsed = 0, selected = 0, last = 0, meshes = [], selectionRing, vrLabels = [], inVR = false;
let audio = null;
const ascii = str => str.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/—/g,'-');
function notify(message){$('message').textContent=message;$('message').hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>$('message').hidden=true,5500);}
function entity(parent,tag,attributes){const e=document.createElement(tag);for(const [k,v] of Object.entries(attributes))e.setAttribute(k,v);parent.appendChild(e);return e;}
function randomSeed(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function texture(p,index){
  const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');const image=ctx.createImageData(c.width,c.height);const base=rgb(p.color);const rand=randomSeed(index+457);
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
    const lon=x/c.width*Math.PI*2, lat=y/c.height*Math.PI;
    const wave=Math.sin(lon*4+Math.cos(lat*7)*1.6)+Math.cos(lon*8-lat*9)*.40+Math.sin(lon*17+lat*16)*.21;
    const noise=(rand()-.5)*18;let col=base, f=1;
    if(index===3){
      const land=wave+Math.sin(lon*2+lat*5)*.8;
      col=land>.42?[70,135,81]:[25,81,161];
      if(lat<.26||lat>2.88)col=[224,235,240];
      else if(Math.sin(lon*9+Math.cos(lat*11))+Math.cos(lat*14-lon*4)>.95)col=col.map(v=>v*.48+125);
      f=.89+Math.sin(lat*13+lon)*.08;
    }else if(index===5||index===6||index===7||index===8){
      f=.92+.13*Math.sin(lat*(index===5?22:14)+Math.sin(lon*3)*.65)+.035*Math.cos(lat*47+lon*9);
      if(index===5&&Math.abs(lat-1.87)<.11&&Math.abs(lon-2.6)<.27)col=[185,95,64];
    }else if(index===0){f=1.05+wave*.11+Math.sin(lon*30+lat*33)*.08;}
    else {f=.91+wave*.12+Math.sin(lon*21-lat*14)*.05;}
    const i=4*(y*c.width+x);for(let n=0;n<3;n++)image.data[i+n]=Math.max(0,Math.min(255,col[n]*f+noise));image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);
  if(index===1||index===4){for(let i=0;i<45;i++){let x=rand()*512,y=rand()*256,r=rand()*7+1;ctx.beginPath();ctx.fillStyle='rgba(25,18,22,.20)';ctx.ellipse(x,y,r,r*.75,0,0,2*Math.PI);ctx.fill();}}
  const map=new AFRAME.THREE.CanvasTexture(c);map.colorSpace=AFRAME.THREE.SRGBColorSpace;return map;
}

const textureFiles=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
const globeAssets=[];
let closeup, closeupLabel, closeupSpin;

const desktopDock='1.05 4.65 7.0', vrDock='1.65 2.45 7.85';
let closeupModel, closeupHint, held=null, manualInspect=false, blockPlanetClickUntil=0, mouseDrag=null;
function dockCloseup(){
  if(!closeup)return;
  closeup.setAttribute('position',inVR?vrDock:desktopDock);
  // A-Frame may skip equal attribute values; directly synchronize the transform too.
  closeup.object3D.position.set(...(inVR?vrDock:desktopDock).split(' ').map(Number));
  closeupModel.object3D.scale.setScalar(1);
  closeupLabel.setAttribute('visible',true);closeupHint.setAttribute('visible',true);
  closeupHint.setAttribute('value',inVR?'Apunta, manten el gatillo y gira la muneca':'Arrastra el planeta para girarlo');
}
function hitPlanet(hand){
  const hits=hand.components.raycaster?.intersectedEls || [];
  const first=hits.find(el=>el.classList.contains('pickable'));
  if(!first)return null;
  if(first===closeupModel)return selected;
  if(first.dataset.planetIndex!==undefined)return Number(first.dataset.planetIndex);
  return null; // A panel button in front takes priority.
}
function beginGrab(hand){
  if(!inVR||held||!closeupModel)return;
  const i=hitPlanet(hand);
  if(i===null||!Number.isInteger(i)||i<0||i>=planets.length)return;
  if(i!==selected)select(i);
  const T=AFRAME.THREE;
  const handQ=hand.object3D.getWorldQuaternion(new T.Quaternion());
  const worldQ=closeupModel.object3D.getWorldQuaternion(new T.Quaternion());
  const offset=handQ.clone().invert().multiply(worldQ);
  held={hand,offset};
  manualInspect=true;
  closeupModel.object3D.scale.setScalar(i===6?.21:.28);
  closeupLabel.setAttribute('visible',false);closeupHint.setAttribute('visible',false);
  updateHeldPlanet();
  const actuator=hand.components['tracked-controls']?.controller?.gamepad?.hapticActuators?.[0];
  try{actuator?.pulse(.25,65)?.catch(()=>{});}catch(e){}
}
function updateHeldPlanet(){
  if(!held)return;
  const T=AFRAME.THREE, hand=held.hand.object3D;
  const handQ=hand.getWorldQuaternion(new T.Quaternion());
  const center=hand.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,0,-.85).applyQuaternion(handQ));
  const parent=closeup.object3D.parent;
  closeup.object3D.position.copy(parent.worldToLocal(center));
  const worldQ=handQ.clone().multiply(held.offset);
  const parentQ=closeupModel.object3D.parent.getWorldQuaternion(new T.Quaternion());
  closeupModel.object3D.quaternion.copy(parentQ.invert().multiply(worldQ));
}
function endGrab(hand){
  if(!held||(hand&&held.hand!==hand))return;
  held=null;
  blockPlanetClickUntil=performance.now()+350;
  dockCloseup();
}
function bindGrabControls(){
  for(const hand of scene.querySelectorAll('[laser-controls]')){
    hand.addEventListener('triggerdown',()=>beginGrab(hand));
    hand.addEventListener('triggerup',()=>endGrab(hand));
    hand.addEventListener('controllerdisconnected',()=>endGrab(hand));
  }
  window.addEventListener('blur',()=>endGrab());
}
function bindDesktopInspect(){
  const canvas=scene.canvas;
  if(!canvas)return;
  const T=AFRAME.THREE, ray=new T.Raycaster(), point=new T.Vector2();
  canvas.addEventListener('pointerdown',e=>{
    if(inVR||e.button!==0||!closeupSpin||mouseDrag)return;
    const rect=canvas.getBoundingClientRect();
    point.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
    ray.setFromCamera(point,scene.camera);
    closeupModel.object3D.updateWorldMatrix(true,true);
    if(!ray.intersectObject(closeupModel.object3D,true).length)return;
    manualInspect=true;mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
    $('camera').setAttribute('look-controls','enabled',false);
    try{canvas.setPointerCapture(e.pointerId);}catch(err){}
    e.preventDefault();e.stopPropagation();
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(!mouseDrag||e.pointerId!==mouseDrag.id)return;
    const dx=e.clientX-mouseDrag.x,dy=e.clientY-mouseDrag.y;
    mouseDrag.x=e.clientX;mouseDrag.y=e.clientY;
    const obj=closeupModel.object3D;
    const cameraQ=scene.camera.getWorldQuaternion(new T.Quaternion());
    const parentQ=obj.parent.getWorldQuaternion(new T.Quaternion()).invert();
    const up=new T.Vector3(0,1,0).applyQuaternion(cameraQ).applyQuaternion(parentQ);
    const right=new T.Vector3(1,0,0).applyQuaternion(cameraQ).applyQuaternion(parentQ);
    obj.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(up,dx*.012))
      .premultiply(new T.Quaternion().setFromAxisAngle(right,dy*.012)).normalize();
    e.preventDefault();
  });
  const stop=e=>{
    if(!mouseDrag||e.pointerId!==mouseDrag.id)return;
    mouseDrag=null;$('camera').setAttribute('look-controls','enabled',true);
    try{canvas.releasePointerCapture(e.pointerId);}catch(err){}
  };
  canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
}

function loadMap(file,onLoad){
  const T=AFRAME.THREE;
  return new T.TextureLoader().load('textures/'+file,onLoad,undefined,()=>console.warn('Textura no disponible:',file));
}
function assetsFor(p,i){
  if(globeAssets[i])return globeAssets[i];
  const T=AFRAME.THREE, fallback=texture(p,i);
  const surface=i===0?new T.MeshBasicMaterial({map:fallback,color:0xffffff}):new T.MeshStandardMaterial({map:fallback,color:0xffffff,roughness:i===3?.66:.94,metalness:0});
  const result={surface};
  globeAssets[i]=result;
  loadMap(textureFiles[i]+'.jpg',map=>{
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,scene.renderer.capabilities.getMaxAnisotropy());surface.map=map;
    if(i===1||i===4){surface.bumpMap=map;surface.bumpScale=.035;}
    surface.needsUpdate=true;
    const icon=document.querySelectorAll('.planet-icon')[i];
    if(icon)icon.style.backgroundImage='radial-gradient(circle at 30% 26%,transparent 25%,#0008 79%,#000c),url("textures/'+textureFiles[i]+'.jpg")';
  });
  if(i===3){
    const cloudMat=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,roughness:1});
    result.cloud=cloudMat;cloudMat.visible=false;
    loadMap('clouds.jpg',map=>{cloudMat.alphaMap=map;cloudMat.visible=true;cloudMat.needsUpdate=true;});
  }
  return result;
}
function halo(radius,color,intensity){
  const T=AFRAME.THREE;
  const mat=new T.ShaderMaterial({
    uniforms:{glowColor:{value:new T.Color(color)},strength:{value:intensity}},
    vertexShader:'varying vec3 vNormal; varying vec3 vEye; void main(){vec4 p=modelViewMatrix*vec4(position,1.);vNormal=normalize(normalMatrix*normal);vEye=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 glowColor; uniform float strength; varying vec3 vNormal; varying vec3 vEye; void main(){float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vEye))),3.2);gl_FragColor=vec4(glowColor,rim*strength);}',
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide
  });
  return new T.Mesh(new T.SphereGeometry(radius,48,32),mat);
}
function ringMesh(){
  const T=AFRAME.THREE,c=document.createElement('canvas');c.width=1024;c.height=1;
  const cx=c.getContext('2d'),rand=randomSeed(21);
  for(let x=0;x<c.width;x++){
    let t=x/(c.width-1),gap=(t>.46&&t<.51)||(t>.84&&t<.85),b=.56+.22*Math.sin(t*90)+.12*Math.sin(t*250)+.09*(rand()-.5);
    let alpha=gap?.035:Math.min(.86,Math.max(.14,b))*(Math.min(1,t*20,(1-t)*22));
    cx.fillStyle='rgba('+Math.round(222*b+45)+','+Math.round(189*b+42)+','+Math.round(153*b+39)+','+alpha+')';cx.fillRect(x,0,1,1);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.RingGeometry(1.27,2.18,160,1),pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let j=0;j<pos.count;j++){const d=Math.hypot(pos.getX(j),pos.getY(j));uv.setXY(j,(d-1.27)/.91,.5);}
  const ring=new T.Mesh(geo,new T.MeshStandardMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:1}));
  ring.rotation.x=Math.PI/2;return ring;
}
function globe(p,i,radius){
  const T=AFRAME.THREE, assets=assetsFor(p,i),group=new T.Group(),axis=new T.Group(),spin=new T.Group();
  group.add(axis);axis.add(spin);axis.rotation.z=[7,0,177,23.4,25.2,3.1,26.7,98,28.3][i]*Math.PI/180;
  const surface=new T.Mesh(new T.SphereGeometry(1,64,40),assets.surface);
  spin.add(surface);
  let clouds;if(assets.cloud){clouds=new T.Mesh(new T.SphereGeometry(1.012,48,32),assets.cloud);axis.add(clouds);}
  const colors={0:'#ff922b',2:'#ffc98a',3:'#56aaff',4:'#c98b62',7:'#7ed7e4',8:'#436aff'};
  if(colors[i])axis.add(halo(i===0?1.13:1.04,colors[i],i===0?1.25:.85));
  if(i===6)axis.add(ringMesh());
  group.scale.setScalar(radius);
  return {group,spin,clouds};
}
function showCloseup(i){
  if(!closeup)return;
  const T=AFRAME.THREE;
  endGrab();manualInspect=false;closeupModel.object3D.quaternion.identity();
  const old=closeupModel.getObject3D('mesh');
  if(old){old.traverse(o=>{if(o.isMesh){o.geometry?.dispose();}});closeupModel.removeObject3D('mesh');}
  const view=globe(planets[i],i,i===6?.82:1.12);
  closeupModel.setObject3D('mesh',view.group);closeupSpin=view;
  scene.querySelectorAll('[raycaster]').forEach(el=>el.components.raycaster?.refreshObjects());
  closeupLabel.setAttribute('value',ascii(planets[i].name).toUpperCase()+' / VISTA DETALLADA');
}
function makeCloseup(){
  closeup=entity(scene,'a-entity',{position:desktopDock});
  closeupModel=entity(closeup,'a-entity',{class:'pickable',id:'inspection-globe'});
  closeupLabel=entity(closeup,'a-text',{value:'',align:'center',color:'#c2b6f9',width:2.8,position:'0 1.48 0'});
  closeupHint=entity(closeup,'a-text',{value:'Arrastra el planeta para girarlo',align:'center',color:'#b8c7e9',width:2.55,position:'0 -1.32 0'});
  // The exhibit uses its own fill light so textures remain readable.
  const T=AFRAME.THREE, light=new T.PointLight(0xffe6c6,12,8,2);
  light.position.set(-2.2,2.2,2.4);closeup.object3D.add(light);
}

function makeStars(){
  const T=AFRAME.THREE, r=randomSeed(876), points=[], colors=[];
  for(let i=0;i<2500;i++){const phi=r()*Math.PI*2, cos=2*r()-1, sin=Math.sqrt(1-cos*cos), rad=42+r()*23;points.push(rad*sin*Math.cos(phi),rad*cos,rad*sin*Math.sin(phi));const b=.35+r()*.65;colors.push(b*.84,b*.91,b);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  $('stars').setObject3D('stars',new T.Points(g,new T.PointsMaterial({size:.11,vertexColors:true,transparent:true,opacity:.9,sizeAttenuation:true,depthWrite:false})));
}
function drawOrbit(p){
  entity(system,'a-ring',{radiusInner:p.orbit-.009,radiusOuter:p.orbit+.009,rotation:'-90 0 0',material:'shader: flat; color: #7881bd; opacity: 0.30; transparent: true; side: double',segmentsTheta:120});
}
function makePlanet(p,i){
  if(p.orbit)drawOrbit(p);
  const holder=entity(system,'a-entity',{});
  const sphere=entity(holder,'a-entity',{class:'pickable','data-planet-index':String(i)});
  const view=globe(p,i,p.radius);
  sphere.setObject3D('mesh',view.group);
  sphere.addEventListener('click',()=>{if(inVR&&(held||performance.now()<blockPlanetClickUntil))return;select(i);});
  if(i===3){const moon=entity(holder,'a-sphere',{radius:.09,position:'.58 .13 .12',material:'color: #c4c5c6; roughness: 1'});moon.setAttribute('animation','property: position; to: -0.5 0.15 -0.3; dur: 7000; dir: alternate; loop: true; easing: easeInOutSine');}
  const label=entity(holder,'a-text',{value:ascii(p.name),align:'center',color:'#d3ddff',width:2.5,position:`0 ${p.radius+.20} 0`,rotation:'0 0 0',side:'double'});
  meshes.push({p,holder,sphere,label,view});
  const btn=document.createElement('button');btn.className='planet-option';btn.setAttribute('aria-label',`Explorar ${p.name}`);btn.innerHTML=`<span class="planet-icon ${i===6?'saturn':''}" style="--color:${p.color};--light:${p.light}"></span><span>${p.name}</span>`;btn.addEventListener('click',()=>select(i));$('planets').appendChild(btn);
}
function updatePositions(){for(let i=0;i<meshes.length;i++){const {p,holder,view}=meshes[i],a=p.angle+elapsed*p.omega;holder.object3D.position.set(Math.cos(a)*p.orbit,0,Math.sin(a)*p.orbit);view.spin.rotation.y=elapsed*(i===0?.12:.35+i*.02);if(view.clouds)view.clouds.rotation.y=elapsed*.49;}}
function select(i){
  if(held)return;
  selected=i;showCloseup(i);const p=planets[i];$('planet-type').textContent=p.type;$('planet-name').textContent=p.name;$('planet-description').textContent=p.desc;$('diameter').textContent=p.diameter;$('period').textContent=p.period;$('distance').textContent=p.distance;$('fact').textContent=p.fact;$('planet-dot').style.background=p.color;$('planet-dot').style.boxShadow=`0 0 14px ${p.color}`;
  document.querySelectorAll('.planet-option').forEach((el,j)=>{el.classList.toggle('active',j===i);el.setAttribute('aria-pressed',j===i?'true':'false');});
  if(selectionRing){selectionRing.parentNode?.removeChild(selectionRing);selectionRing=null;}
  if(meshes[i])selectionRing=entity(meshes[i].holder,'a-ring',{radiusInner:p.radius+.12,radiusOuter:p.radius+.155,rotation:'-90 0 0',material:'shader: flat; color: #cabbff; side: double; opacity: .95'});
  if(vrLabels.length){vrLabels[0].setAttribute('value',ascii(p.name).toUpperCase());vrLabels[1].setAttribute('value',ascii(p.type));vrLabels[2].setAttribute('value',`Diametro: ${ascii(p.diameter)}\nPeriodo: ${ascii(p.period)}\nDistancia: ${ascii(p.distance)}`);vrLabels[3].setAttribute('value',ascii(p.fact));}
}
function setRunning(){running=!running;$('pause').textContent=running?'Ⅱ':'▶';$('pause').setAttribute('aria-label',running?'Pausar órbitas':'Reanudar órbitas');if(vrLabels[4])vrLabels[4].setAttribute('value',running?'PAUSAR':'REANUDAR');}
function setSpeed(n){speed=Math.min(4,Math.max(.25,n));$('speed').value=speed;$('speed-value').textContent=Number(speed).toLocaleString('es-ES')+'×';if(vrLabels[5])vrLabels[5].setAttribute('value',`${speed}x`);}
function reset(){elapsed=0;updatePositions();select(0);setSpeed(1);if(!running)setRunning();const c=$('camera');const look=c.components['look-controls'];if(!inVR&&look){look.pitchObject.rotation.x=-15*Math.PI/180;look.yawObject.rotation.y=0;}notify('Vista reiniciada');}
function buildVRPanel(){
  const panel=$('vr-panel');entity(panel,'a-plane',{width:3.55,height:2.55,color:'#111a35',material:'shader: flat; opacity: .96; transparent: true'});
  const label=(value,pos,width,clr='#e5e9ff')=>entity(panel,'a-text',{value,position:pos,width,color:clr,wrapCount:32,anchor:'left',align:'left'});
  label('ORBITA / EXPLORADOR','-1.58 1.03 .02',2.8,'#bca9ff');
  vrLabels.push(label('SOL','-1.58 .73 .02',5.0),label('ESTRELLA','-1.58 .38 .02',2.4,'#aaaed3'),label('','-1.58 .08 .02',2.95),label('','-1.58 -.48 .02',2.9,'#d7caff'));
  const btn=(labelText,x,w,action)=>{const b=entity(panel,'a-plane',{class:'pickable',width:w,height:.32,color:'#574b85',position:`${x} -1.02 .03`,material:'shader: flat'});b.addEventListener('click',action);b.addEventListener('mouseenter',()=>b.setAttribute('color','#9d83eb'));b.addEventListener('mouseleave',()=>b.setAttribute('color','#574b85'));return entity(b,'a-text',{value:labelText,align:'center',color:'#fff',width:1.55,position:'0 0 .025'});};
  vrLabels.push(btn('PAUSAR',-1.18,.92,setRunning));btn('-',-.45,.36,()=>setSpeed(speed-.25));vrLabels.push(entity(panel,'a-text',{value:'1x',position:'-.05 -1.02 .05',align:'center',width:2,color:'#ffffff'}));btn('+',.36,.36,()=>setSpeed(speed+.25));btn('SIGUIENTE',1.08,.88,()=>select((selected+1)%planets.length));
}
function frame(t){if(!last)last=t;const dt=Math.min(.05,(t-last)/1000);last=t;if(running)elapsed+=dt*speed;updatePositions();if(closeupSpin&&!manualInspect){closeupSpin.spin.rotation.y=elapsed*.23;if(closeupSpin.clouds)closeupSpin.clouds.rotation.y=elapsed*.31;}updateHeldPlanet();requestAnimationFrame(frame);}
async function init(){
  makeStars();planets.forEach(makePlanet);makeCloseup();buildVRPanel();select(0);updatePositions();bindGrabControls();bindDesktopInspect();
  $('pause').addEventListener('click',setRunning);$('speed').addEventListener('input',e=>setSpeed(Number(e.target.value)));$('reset').addEventListener('click',reset);
  $('vr-btn').disabled=false;$('vr-btn').addEventListener('click',async()=>{try{if(!navigator.xr||!await navigator.xr.isSessionSupported('immersive-vr')){notify('Abre este planetario en el navegador de unas gafas compatibles con WebXR, mediante HTTPS.');return;}await scene.enterVR();}catch(e){notify('No se pudo iniciar VR. Comprueba los permisos del navegador y la conexión segura.');}});
  if(navigator.xr){try{if(await navigator.xr.isSessionSupported('immersive-vr')){$('xr-status').innerHTML='<i></i> VR DISPONIBLE';}}catch(e){}}
  scene.addEventListener('enter-vr',()=>{inVR=true;dockCloseup();document.body.classList.add('is-vr');$('vr-panel').setAttribute('visible',true);$('camera').setAttribute('position','0 1.65 0');});
  scene.addEventListener('exit-vr',()=>{inVR=false;endGrab();dockCloseup();document.body.classList.remove('is-vr');$('vr-panel').setAttribute('visible',false);$('camera').setAttribute('position','0 4.3 0');});
  $('loading').style.opacity=0;setTimeout(()=>$('loading').style.display='none',550);requestAnimationFrame(frame);
}
if(window.AFRAME){if(scene.hasLoaded)init();else scene.addEventListener('loaded',init,{once:true});}else{$('loading-note').textContent='No se ha podido cargar el motor 3D. Comprueba internet y vuelve a abrir la página.';}
