'use strict';
(()=>{
const V=window.vinyl,$=id=>document.getElementById(id);
let scene,rig,camera,room,deck,discHost,armPivot,rack,vrStatus,vrTitle,vrPage,vrPlay,platter,held=null,page=0,spin=0,prev=0,immersive=false,ready=false,recordKey='',lastDrop=0;
let T;
const artCache=new Map(), slots=[];
const add=(parent,tag,attrs={})=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);parent.appendChild(el);return el;};
const pos=(x,y,z)=>[x,y,z].join(' ');
function txt(parent,value,x,y,z,width=.8,color='#e8ca9e'){return add(parent,'a-text',{value,position:pos(x,y,z),align:'center',anchor:'center',width,color,wrapCount:27,side:'double'});}
function box(parent,w,h,d,x,y,z,color,extra={}){return add(parent,'a-box',{width:w,height:h,depth:d,position:pos(x,y,z),material:'color: '+color+'; roughness: .88; metalness: .03',...extra});}
function cylinder(parent,r,h,x,y,z,color,extra={}){return add(parent,'a-cylinder',{radius:r,height:h,position:pos(x,y,z),segmentsRadial:64,material:'color: '+color+'; roughness: .65; metalness: .2',...extra});}
function mesh(parent,geometry,mat,x=0,y=0,z=0){const e=add(parent,'a-entity',{position:pos(x,y,z)});e.setObject3D('mesh',new T.Mesh(geometry,mat));return e;}
function mat(color,roughness=.8,metalness=0){return new T.MeshStandardMaterial({color,roughness,metalness});}
function canvasTexture(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,scene.renderer?.capabilities?.getMaxAnisotropy?.() || 1);return t;}
function wood(){const c=document.createElement('canvas');c.width=1024;c.height=512;const cx=c.getContext('2d');const grad=cx.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#6d3920');grad.addColorStop(.4,'#a6653b');grad.addColorStop(1,'#563019');cx.fillStyle=grad;cx.fillRect(0,0,1024,512);let r=271;const rand=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296};for(let k=0;k<950;k++){const y=rand()*512,a=rand()*.45;cx.strokeStyle=rand()>.42?'rgba(33,14,7,'+a+')':'rgba(230,161,99,'+a*.55+')';cx.lineWidth=.4+rand()*1.8;cx.beginPath();cx.moveTo(0,y);for(let x=0;x<=1024;x+=32)cx.lineTo(x,y+Math.sin(x*.013+k)*3+Math.sin(x*.004+k)*5);cx.stroke();}return new T.MeshStandardMaterial({map:canvasTexture(c),roughness:.72,metalness:0});}
function coverTexture(r){if(artCache.has(r.id))return artCache.get(r.id);const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),[a,b,d]=r.colors;const g=ctx.createLinearGradient(0,0,512,512);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,512,512);ctx.globalAlpha=.7;ctx.fillStyle=d;ctx.beginPath();ctx.arc(168,155,83,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.22;ctx.strokeStyle='#fff5de';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(365,270,120+i*30,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;ctx.font='bold 54px sans-serif';ctx.fillStyle='#ffefda';let text=r.title,lines=[],line='';for(const word of text.split(' ')){if(ctx.measureText(line+' '+word).width>444&&line){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);let y=370-(Math.min(3,lines.length)-1)*58;for(const l of lines.slice(0,3)){ctx.fillText(l.slice(0,25),30,y,452);y+=58;}ctx.font='18px sans-serif';ctx.fillText(r.notes?'VINYL ROOM / ORIGINAL':'COLECCION LOCAL',30,478);ctx.strokeStyle='#f9dec380';ctx.strokeRect(12,12,488,488);const t=canvasTexture(c);artCache.set(r.id,t);return t;}
function vinylTexture(r){const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(512,512,80,512,512,512);g.addColorStop(0,'#1c1c1f');g.addColorStop(.24,'#1c1c20');g.addColorStop(.58,'#26262b');g.addColorStop(1,'#111114');ctx.fillStyle=g;ctx.fillRect(0,0,1024,1024);for(let k=151;k<506;k+=2.6){ctx.beginPath();ctx.arc(512,512,k,0,Math.PI*2);ctx.strokeStyle=k%5<2?'#414149':'#101014';ctx.lineWidth=.9;ctx.stroke();}const [a,b,d]=r.colors;ctx.beginPath();ctx.arc(512,512,147,0,Math.PI*2);ctx.fillStyle=b;ctx.fill();ctx.beginPath();ctx.arc(512,512,136,0,Math.PI*2);ctx.strokeStyle=d;ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fef3df';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(r.title.slice(0,22),512,483,252);ctx.font='18px sans-serif';ctx.fillText('VINYL ROOM',512,539);ctx.beginPath();ctx.arc(512,512,12,0,Math.PI*2);ctx.fillStyle='#101014';ctx.fill();return canvasTexture(c);}
function recordModel(r,radius=.31){const group=new T.Group();const rim=new T.Mesh(new T.CylinderGeometry(radius,radius,.012,96),mat('#101015',.37,.1));group.add(rim);const topMat=new T.MeshStandardMaterial({map:vinylTexture(r),roughness:.46,metalness:.12});const top=new T.Mesh(new T.CircleGeometry(radius*.998,96),topMat);top.rotation.x=-Math.PI/2;top.position.y=.0066;group.add(top);const back=new T.Mesh(new T.CircleGeometry(radius*.998,96),topMat);back.rotation.x=Math.PI/2;back.position.y=-.0066;group.add(back);return group;}
function removeMesh(el){const old=el.getObject3D('mesh');if(!old)return;const mats=new Set();old.traverse(o=>{if(o.isMesh){o.geometry?.dispose();mats.add(o.material);}});for(const m of mats){m.map?.dispose();m.dispose?.();}el.removeObject3D('mesh');}
function createRoom(){
const walnut=wood(), black=mat('#252323',.8,.03),metal=mat('#9f9689',.33,.75);
room=add(scene,'a-entity');
mesh(room,new T.BoxGeometry(10,.12,10),walnut,0,-.06,0);
box(room,10,4.5,.12,0,2.25,-3.3,'#554332');
box(room,.12,4.5,8,-4.95,2.25,.7,'#47382f');
box(room,.12,4.5,8,4.95,2.25,.7,'#47382f');
box(room,10,4.5,.12,0,2.25,4.7,'#45352f');
for(let i=-9;i<=9;i++)box(room,.045,2.95,.055,i*.24,1.65,-3.19,'#755842');
box(room,3.8,.07,2.35,0,.03,.35,'#382b22');
for(const x of [-1.4,1.4])for(const z of [-.6,.6])mesh(room,new T.BoxGeometry(.14,.86,.14),walnut,x,.43,z);
mesh(room,new T.BoxGeometry(3.1,.12,1.42),walnut,0,.92,0);
box(room,3.0,.07,1.35,0,1.0,0,'#6a4328');
// Bookshelf and speakers.
for(const x of [-1.14,1.14]){
const sp=add(room,'a-entity',{position:pos(x,1.35,-.32)});
mesh(sp,new T.BoxGeometry(.34,.61,.32),walnut);
box(sp,.305,.565,.025,0,0,.17,'#181616');
for(const [r,y] of [[.102,-.13],[.052,.17]]){const cone=cylinder(sp,r,.029,0,y,.19,'#4e4a42',{rotation:'90 0 0'});cylinder(sp,r*.73,.03,0,y,.208,'#25272a',{rotation:'90 0 0'});cylinder(sp,r*.26,.03,0,y,.225,'#655342',{rotation:'90 0 0'});}
}
const shelf=add(room,'a-entity',{position:'0 2.45 -3.08'});
mesh(shelf,new T.BoxGeometry(3.65,.09,.43),walnut);
for(let i=0;i<14;i++){const colors=['#49362c','#b68c64','#8b4936','#3e5356','#c3a06f','#6b4c42'];box(shelf,.085,.38,.32,-1.62+i*.115,.24,0,colors[i%colors.length],{rotation:'0 0 '+(i%4-2)*2});}
for(let i=0;i<8;i++){const col=['#354b51','#80705b','#c4a36a','#86614b'][i%4];box(shelf,.095,.35,.30,.6+i*.12,.22,0,col);}
const lamp=add(room,'a-entity',{position:'2.08 0 -.70'});cylinder(lamp,.24,.055,0,.03,0,'#43332a');cylinder(lamp,.023,1.9,0,1,0,'#7c5e42');const shade=new T.Mesh(new T.ConeGeometry(.38,.47,48,1,true),new T.MeshStandardMaterial({color:'#dbc099',emissive:'#d6a36a',emissiveIntensity:.28,side:T.DoubleSide,roughness:.9}));shade.position.y=2.06;lamp.object3D.add(shade);add(lamp,'a-entity',{position:'0 1.93 0',light:'type: point; color: #ffc184; intensity: 1.7; distance: 5; decay: 1.4'});
txt(room,'VINYL ROOM',0,2.98,-3.17,4.7,'#c7a17c');
deck=add(room,'a-entity',{position:'0 1.04 .05'});
mesh(deck,new T.BoxGeometry(1.52,.17,1.03),walnut,0,.08,0);box(deck,1.46,.025,.97,0,.179,0,'#252322');
for(const x of [-.63,.63])for(const z of [-.42,.42])cylinder(deck,.075,.045,x,-.01,z,'#171514');
const platterX=-.23,platterY=.225,platterZ=-.03;
platter=cylinder(deck,.375,.047,platterX,platterY,platterZ,'#77736d',{class:'pickable','data-platter':'1'});
cylinder(deck,.355,.02,platterX,platterY+.033,platterZ,'#19191c');
const dots=add(deck,'a-entity',{position:pos(platterX,platterY,platterZ)});for(let i=0;i<48;i++){let a=i/48*Math.PI*2;cylinder(dots,.008,.013,Math.cos(a)*.372,.001,Math.sin(a)*.372,'#b1aa9c',{segmentsRadial:6});}
discHost=add(deck,'a-entity',{position:pos(platterX,platterY+.051,platterZ)});
cylinder(deck,.011,.1,platterX,platterY+.059,platterZ,'#c7c3ba');
cylinder(deck,.077,.07,.555,.24,-.31,'#706c65');
armPivot=add(deck,'a-entity',{position:'.55 .32 -.31'});
const arm=new T.Group();
const rod=new T.Mesh(new T.CylinderGeometry(.012,.012,.48,16),metal);rod.rotation.x=Math.PI/2;rod.position.z=.24;arm.add(rod);
const head=new T.Mesh(new T.BoxGeometry(.049,.04,.075),black);head.position.set(0,-.017,.50);arm.add(head);
const pointer=new T.Mesh(new T.BoxGeometry(.009,.025,.01),mat('#d1a26d'));pointer.position.set(0,-.043,.522);arm.add(pointer);
const counter=new T.Mesh(new T.CylinderGeometry(.035,.035,.075,24),metal);counter.rotation.x=Math.PI/2;counter.position.z=-.064;arm.add(counter);
armPivot.setObject3D('mesh',arm);
cylinder(deck,.044,.035,.57,.204,.31,'#c39b73',{class:'pickable','data-control':'play'});
txt(deck,'START / STOP',.57,.196,.41,.42,'#dbc7ab').setAttribute('rotation','-90 0 0');
const screen=add(room,'a-entity',{position:'0 1.58 -.65'});
box(screen,1.5,.38,.025,0,0,0,'#241c16');
vrTitle=txt(screen,'',0,.09,.02,1.25,'#fff0d9');
vrStatus=txt(screen,'',0,-.075,.02,1.0,'#d7aa83');
const panel=add(room,'a-entity',{position:'0 .95 .78',rotation:'-13 0 0'});
function control(label,x,w,fn){const b=add(panel,'a-plane',{width:w,height:.17,position:pos(x,0,0),material:'color: #584035; shader: flat; side: double',class:'pickable','data-control':'1'});b.addEventListener('click',()=>{if(!held&&performance.now()-lastDrop>250)fn()});txt(b,label,0,0,.007,w*1.6,'#ffe7ca');return b;}
control('ANT.',-.64,.30,()=>V.step(-1));vrPlay=control('PLAY',-.19,.44,()=>V.toggle()).querySelector('a-text');control('SIG.',.26,.30,()=>V.step(1));control('−',.60,.19,()=>V.setVolume(V.volume-.1));control('+',.86,.19,()=>V.setVolume(V.volume+.1));control('EJECT',-1.07,.42,()=>V.eject());
platter.addEventListener('click',()=>{if(!held&&performance.now()-lastDrop>250)V.toggle()});deck.querySelector('[data-control="play"]').addEventListener('click',()=>{if(!held)V.toggle()});
rack=add(room,'a-entity',{position:'-2.12 .85 -.1',rotation:'0 20 0'});
mesh(rack,new T.BoxGeometry(1.06,.08,.51),walnut,0,0,0);mesh(rack,new T.BoxGeometry(1.06,.63,.055),walnut,0,.3,-.24);
box(rack,.065,.63,.49,-.53,.3,0,'#815234');box(rack,.065,.63,.49,.53,.3,0,'#815234');box(rack,1.06,.12,.045,0,.06,.25,'#946541');
txt(rack,'COLECCION',0,.87,-.1,1.45,'#f3d9b8');
for(let i=0;i<3;i++){const card=add(rack,'a-entity',{position:pos(-.35+i*.35,.40,.02),rotation:'-10 0 0',class:'pickable'});const body=new T.Mesh(new T.BoxGeometry(.31,.38,.035),mat('#422a1b'));card.setObject3D('mesh',body);const cover=new T.Mesh(new T.PlaneGeometry(.31,.38),new T.MeshStandardMaterial({color:'#fff',roughness:1}));cover.position.z=.019;body.add(cover);slots.push({card,cover});card.addEventListener('click',()=>{if(!immersive&&card.dataset.record)V.mount(card.dataset.record,true)});}
function rackButton(s,x,fn){const b=add(rack,'a-plane',{width:.30,height:.14,position:pos(x,-.11,.29),material:'shader: flat; color: #664a36',class:'pickable','data-control':'1'});txt(b,s,0,0,.01,.46);b.addEventListener('click',()=>{if(!held&&performance.now()-lastDrop>250)fn()});}
rackButton('ANT.',-.36,()=>{page=Math.max(0,page-1);updateRack()});rackButton('SIG.',.36,()=>{page=Math.min(Math.ceil(V.records.length/3)-1,page+1);updateRack()});vrPage=txt(rack,'1 / 1',0,-.11,.30,.48);
txt(room,'Apunta al disco. Manten el gatillo. Suelta sobre el plato.',0,2.10,-.66,2.55,'#dcb88f');
}
function updateRack(){if(!rack)return;page=Math.max(0,Math.min(page,Math.ceil(V.records.length/3)-1));const current=V.records.slice(page*3,page*3+3);slots.forEach(({card,cover},i)=>{const r=current[i];card.setAttribute('visible',Boolean(r));if(r){card.dataset.record=r.id;cover.material.map=coverTexture(r);cover.material.needsUpdate=true;}else delete card.dataset.record;});vrPage.setAttribute('value',(page+1)+' / '+Math.max(1,Math.ceil(V.records.length/3)));refreshRays();}
function refreshRays(){for(const el of scene.querySelectorAll('[raycaster]'))el.components.raycaster?.refreshObjects?.();}
function sync(){if(!ready)return;const r=V.mounted;if(recordKey!==r?.id){removeMesh(discHost);recordKey=r?.id;if(r)discHost.setObject3D('mesh',recordModel(r,.349));spin=0;}
vrTitle.setAttribute('value',r?r.title.slice(0,35):'SIN VINILO');vrStatus.setAttribute('value',r?(V.playing?'REPRODUCIENDO':'EN PAUSA')+'  |  VOL '+Math.round(V.volume*100)+'%':'Coloca un disco');vrPlay.setAttribute('value',V.playing?'PAUSA':'PLAY');updateRack();}
function handHit(hand){return (hand.components.raycaster?.intersectedEls||[]).find(e=>e.getAttribute('visible')!==false);}
function beginGrab(hand){if(!immersive||held||performance.now()-lastDrop<180)return;const hit=handHit(hand);if(!hit?.dataset.record)return;const rec=V.records.find(r=>r.id===hit.dataset.record);if(!rec)return;const e=add(scene,'a-entity');e.setObject3D('mesh',recordModel(rec,.235));held={hand,e,rec};moveGrab();vrStatus.setAttribute('value','SUELTA SOBRE EL PLATO');}
function moveGrab(){if(!held)return;const hand=held.hand.object3D;const q=hand.getWorldQuaternion(new T.Quaternion());const p=hand.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,0,-.48).applyQuaternion(q));held.e.object3D.position.copy(scene.object3D.worldToLocal(p));held.e.object3D.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2));}
function drop(hand,force=false){if(!held||held.hand!==hand)return;const {e,rec}=held;const hit=handHit(hand);let target=platter.object3D.getWorldPosition(new T.Vector3());const near=e.object3D.getWorldPosition(new T.Vector3()).distanceTo(target)<.72;const aimed=hit===platter;held=null;removeMesh(e);e.remove();lastDrop=performance.now();if(!force&&(near||aimed)){V.mount(rec.id,true);}else sync();}
function frame(t){if(!ready)return;const dt=Math.min(.05,(t-(prev||t))/1000);prev=t;if(V.playing)spin+=dt*3.49;discHost.object3D.rotation.y=spin;const desired=V.playing?-0.95:.04;armPivot.object3D.rotation.y+=(desired-armPivot.object3D.rotation.y)*Math.min(1,dt*6);moveGrab();requestAnimationFrame(frame);}
function resetView(){if(!ready)return;rig.object3D.position.set(0,0,immersive?1.75:3.85);camera.setAttribute('position',immersive?'0 1.62 0':'0 2.47 0');const look=camera.components['look-controls'];if(!immersive&&look){look.pitchObject.rotation.x=-18*Math.PI/180;look.yawObject.rotation.y=0;} }
function startScene(){T=AFRAME.THREE;createRoom();ready=true;sync();resetView();$('fallback').hidden=true;$('scene-status').textContent='ESTUDIO 3D';$('enter-vr').disabled=false;
for(const hand of scene.querySelectorAll('[laser-controls]')){hand.addEventListener('triggerdown',()=>beginGrab(hand));hand.addEventListener('triggerup',()=>drop(hand));hand.addEventListener('controllerdisconnected',()=>drop(hand,true));}
scene.addEventListener('enter-vr',()=>{immersive=true;document.body.classList.add('xr');resetView();});
scene.addEventListener('exit-vr',()=>{if(held)drop(held.hand,true);immersive=false;document.body.classList.remove('xr');resetView();});
document.addEventListener('vinyl-change',sync);window.addEventListener('blur',()=>{if(held)drop(held.hand,true)});
requestAnimationFrame(frame);
}
function getWebGL(){try{const c=document.createElement('canvas'),gl=c.getContext('webgl2');if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true;}catch{return false;}}
$('view-reset').onclick=resetView;
if(!window.AFRAME||!getWebGL()){$('scene-status').textContent='VISTA PREVIA · SIN WEBGL';$('enter-vr').disabled=true;$('enter-vr').title='Abre la app en Meta Quest Browser con WebXR';$('stage-tip').textContent='Selecciona un vinilo para escucharlo. Abre en tus Quest para la experiencia 3D.';return;}
scene=add($('scene-wrap'),'a-scene',{embedded:'',renderer:'antialias: true; colorManagement: true; sortObjects: true; physicallyCorrectLights: false','vr-mode-ui':'enabled: false','loading-screen':'enabled: false',background:'color: #3a2a20',cursor:'rayOrigin: mouse',raycaster:'objects: .pickable'});
add(scene,'a-entity',{light:'type: ambient; color: #f0cfa6; intensity: 1.3'});
add(scene,'a-entity',{position:'1.4 4 2.2',light:'type: directional; color: #ffe2ba; intensity: 2.3'});
add(scene,'a-entity',{position:'-3 2 1',light:'type: point; color: #d7b6ff; intensity: 2.6; distance: 9; decay: 1.5'});
rig=add(scene,'a-entity',{position:'0 0 3.85'});
camera=add(rig,'a-camera',{position:'0 2.47 0',rotation:'-18 0 0','look-controls':'pointerLockEnabled: false','wasd-controls':'enabled: false'});
for(const hand of ['left','right'])add(rig,'a-entity',{'laser-controls':'hand: '+hand,raycaster:'objects: .pickable; far: 12; lineColor: #eeb777',line:'color: #eeb777; opacity: .8'});
if(scene.hasLoaded)startScene();else scene.addEventListener('loaded',startScene,{once:true});
$('enter-vr').onclick=async()=>{try{if(!navigator.xr||!await navigator.xr.isSessionSupported('immersive-vr')){V.toast('Abre Vinyl Room en el navegador de tus Meta Quest 3S.');return;}await scene.enterVR();}catch(e){V.toast('No se pudo iniciar VR. Comprueba los permisos del navegador.');}};
setTimeout(()=>{if(!ready){$('scene-status').textContent='VISTA PREVIA';$('stage-tip').textContent='El motor 3D no está disponible en este navegador.';}},12000);
})();
