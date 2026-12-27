import * as THREE from 'three';
import './style.css';

const viewport = document.querySelector('#viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c6e8);
scene.fog = new THREE.Fog(0x91c6e8, 85, 260);
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 500);
camera.position.set(0, 5.4, 11.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
viewport.prepend(renderer.domElement);
renderer.domElement.id = 'gameCanvas';

scene.add(new THREE.HemisphereLight(0xd9efff, 0x52613e, 2.0));
const sun = new THREE.DirectionalLight(0xffefcf, 3.2);
sun.position.set(-25, 38, 18); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -45; sun.shadow.camera.right = 45; sun.shadow.camera.top = 55; sun.shadow.camera.bottom = -55;
scene.add(sun);

const mat = (color, roughness=0.85, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const roadMat = mat(0x353d45), lineMat = mat(0xf5f1df), grassMat = mat(0x5c914f), redMat = mat(0xd94a3d);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), grassMat); ground.rotation.x = -Math.PI/2; ground.position.y = -0.12; ground.receiveShadow = true; scene.add(ground);

// Winding road ribbon made from sampled curve points.
const roadCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,0,25), new THREE.Vector3(1.2,0,-8), new THREE.Vector3(-3,0,-42),
  new THREE.Vector3(-12,1,-78), new THREE.Vector3(-4,2,-116), new THREE.Vector3(10,3,-155),
  new THREE.Vector3(2,4,-205), new THREE.Vector3(-10,5,-250)
]);
const roadPoints = roadCurve.getPoints(180), roadVerts=[], roadIdx=[], edgeVerts=[], edgeIdx=[];
for(let i=0;i<roadPoints.length;i++){
  const p=roadPoints[i], tangent=roadCurve.getTangent(i/(roadPoints.length-1));
  const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
  for(const w of [-5.2,5.2]) roadVerts.push(p.x+side.x*w,p.y+0.02,p.z+side.z*w);
  if(i<roadPoints.length-1){const a=i*2;roadIdx.push(a,a+1,a+2,a+1,a+3,a+2);}
  for(const w of [-5.55,-5.2,5.2,5.55]) edgeVerts.push(p.x+side.x*w,p.y+0.035,p.z+side.z*w);
}
const roadGeo=new THREE.BufferGeometry(); roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(roadVerts,3)); roadGeo.setIndex(roadIdx); roadGeo.computeVertexNormals();
const road=new THREE.Mesh(roadGeo,roadMat); road.receiveShadow=true; scene.add(road);
// Painted road shoulders and dashed centre markings.
for(const sideSign of [-1,1]){
  const pts=[]; roadPoints.forEach((p,i)=>{const t=roadCurve.getTangent(i/(roadPoints.length-1));const s=new THREE.Vector3(-t.z,0,t.x).normalize();pts.push(new THREE.Vector3(p.x+s.x*sideSign*5.36,p.y+.07,p.z+s.z*sideSign*5.36));});
  const curve=new THREE.CatmullRomCurve3(pts); const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,180,.11,5,false),redMat); scene.add(mesh);
}
for(let i=0;i<150;i+=3){const p=roadCurve.getPoint(i/180),t=roadCurve.getTangent(i/180),s=new THREE.Vector3(-t.z,0,t.x).normalize();const dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.045,1.5),lineMat);dash.position.set(p.x,p.y+.08,p.z);dash.rotation.y=Math.atan2(t.x,t.z);scene.add(dash);}

// Mountain silhouettes.
function mountain(x,z,sx,sy,sz,color){const g=new THREE.ConeGeometry(1,1,7);const m=new THREE.Mesh(g,mat(color));m.scale.set(sx,sy,sz);m.position.set(x,sy*.45-0.2,z);m.rotation.y=.3;scene.add(m);}
for(let i=0;i<24;i++){const z=-35-i*10;mountain(-38-(i%3)*7,z,17,15+(i%5)*4,20, i%2?0x789a9a:0x91aaa2);mountain(39+(i%4)*5,z-4,18,16+(i%4)*5,22,i%2?0x789a9a:0x9ab0a4);}

function makeTree(x,z,scale=1){const group=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.23*scale,2.1*scale,7),mat(0x67452b));trunk.position.y=1.05*scale;trunk.castShadow=true;group.add(trunk);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.25-j*.15)*scale,2.2*scale,8),mat(j===0?0x246b42:0x2f8050));crown.position.y=(2.1+j*.58)*scale;crown.castShadow=true;group.add(crown);}group.position.set(x,0,z);scene.add(group);}
for(let i=0;i<90;i++){const z=18-i*3.15;const p=roadCurve.getPoint(Math.max(0,Math.min(1,(18-z)/270)));const t=roadCurve.getTangent(Math.max(0,Math.min(1,(18-z)/270)));const s=new THREE.Vector3(-t.z,0,t.x).normalize();for(const sign of [-1,1]){if(i%4!==1)makeTree(p.x+s.x*sign*(9+Math.random()*12),z+Math.random()*4,.75+Math.random()*.7);}}

function bike(color, isPlayer=false){
 const g=new THREE.Group(), frame=mat(color,.38,.55), black=mat(0x171b20,.5,.25), rubber=mat(0x101317,.8), skin=mat(0xe5b38d), jersey=mat(color,.75), helmet=mat(isPlayer?0xe8edf3:0xf2f2e8,.45);
 const tube=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(B,A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;g.add(o);};
 const rear=[0,.62,.8],front=[0,.62,-.85],bb=[0,.58,.1],seat=[0,1.2,.45],head=[0,1.18,-.55],handle=[0,1.22,-.86];
 for(const c of [rear,front]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.58,.045,8,24),rubber);wheel.position.set(...c);wheel.rotation.y=Math.PI/2;wheel.castShadow=true;g.add(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.13,10),black);hub.position.set(...c);hub.rotation.z=Math.PI/2;g.add(hub);}
 tube(rear,bb,.045,frame);tube(bb,front,.045,frame);tube(rear,seat,.045,frame);tube(seat,head,.045,frame);tube(head,front,.045,frame);tube(seat,bb,.04,frame);tube(head,handle,.035,black);tube([0,1.18,-.7],[0,1.22,-1.02],.035,black);
 tube([0,.94,.35],[0,1.46,.0],.13,jersey); // rider torso
 const headMesh=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),skin);headMesh.position.set(0,1.68,-.1);g.add(headMesh);
 const helmetMesh=new THREE.Mesh(new THREE.SphereGeometry(.205,12,8),helmet);helmetMesh.scale.set(1,.62,1.1);helmetMesh.position.set(0,1.78,-.12);g.add(helmetMesh);
 tube([-.1,1.38,-.02],[-.28,1.2,-.63],.065,jersey);tube([.1,1.38,-.02],[.28,1.2,-.63],.065,jersey);tube([-.28,1.2,-.63],[0,1.16,-.82],.04,skin);tube([.28,1.2,-.63],[0,1.16,-.82],.04,skin);
 tube([-.08,.98,.35],[-.16,.67,.05],.075,black);tube([.08,.98,.35],[.16,.67,.05],.075,black);tube([-.16,.67,.05],[0,.64,.1],.055,black);tube([.16,.67,.05],[0,.64,.1],.055,black);
 const pedal=new THREE.Group();pedal.position.set(0,.58,.1);g.add(pedal);tube([-.35,0,0],[.35,0,0],.025,black);
 g.userData.pedal=pedal;return g;
}
const palette=[0x1688d4,0xd84b65,0x2eaa91,0xe4a13a,0x8b70c7,0x4b9d62,0xd5d8df];
const player=bike(0xd72e38,true);player.position.set(0,0,7);scene.add(player);
const rivals=[];for(let i=0;i<7;i++){const r=bike(palette[i]);r.position.set((i-3)*2.15,0,-8-(i%3)*7);r.userData.baseX=r.position.x;r.userData.phase=i*1.7;scene.add(r);rivals.push(r);}

let running=false,finished=false,elapsed=0,distance=0,stamina=100,speed=0,lane=0,sprint=false,brake=false,left=false,right=false,last=performance.now();
const $=s=>document.querySelector(s);const startPanel=$('#startPanel'),finishPanel=$('#finishPanel');
function setHeld(id,which){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();which(true);b.classList.add('active');});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{which(false);b.classList.remove('active');});}
setHeld('#left',v=>left=v);setHeld('#right',v=>right=v);setHeld('#sprint',v=>sprint=v);
$('#start').onclick=()=>{startPanel.hidden=true;running=true;finished=false;elapsed=0;distance=0;stamina=100;speed=20;$('#message').textContent='GO!';$('#message').classList.add('show');setTimeout(()=>$('#message').classList.remove('show'),850);};
$('#again').onclick=()=>{finishPanel.hidden=true;startPanel.hidden=false;};
$('#sound').onclick=()=>{$('#sound').textContent=$('#sound').textContent.includes('on')?'Sound: off':'Sound: on';};
window.addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))left=true;if(['ArrowRight','d','D'].includes(e.key))right=true;if(e.code==='Space'||e.key==='Shift')sprint=true;if(['ArrowDown','s','S'].includes(e.key))brake=true;});
window.addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))left=false;if(['ArrowRight','d','D'].includes(e.key))right=false;if(e.code==='Space'||e.key==='Shift')sprint=false;if(['ArrowDown','s','S'].includes(e.key))brake=false;});
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(viewport);resize();
function fmt(t){const m=Math.floor(t/60),s=(t%60).toFixed(1).padStart(4,'0');return `${m}:${s}`;}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 if(running&&!finished){elapsed+=dt;if(left)lane-=dt*4.1;if(right)lane+=dt*4.1;lane=THREE.MathUtils.clamp(lane,-4.1,4.1);const drafting=rivals.some(r=>Math.abs(r.position.x-lane)<1.8&&r.position.z>player.position.z-13&&r.position.z<player.position.z-3);if(sprint&&stamina>0){speed=THREE.MathUtils.lerp(speed,47,dt*1.7);stamina=Math.max(0,stamina-23*dt);}else{speed=THREE.MathUtils.lerp(speed,brake?12:(drafting?34:27),dt*1.2);stamina=Math.min(100,stamina+(drafting?17:12)*dt);}distance+=speed/3.6*dt;player.position.x=THREE.MathUtils.lerp(player.position.x,lane,dt*7);player.rotation.z=THREE.MathUtils.lerp(player.rotation.z,(right?-.12:left?.12:0),dt*5);player.userData.pedal.rotation.x+=dt*(speed*.35);rivals.forEach((r,i)=>{r.userData.pedal.rotation.x+=dt*(5+i*.22);r.position.z+=dt*(speed/3.6-(22+i%3*2)/3.6)*.65;if(r.position.z>player.position.z+14)r.position.z=-70-Math.random()*35;r.position.x=r.userData.baseX+Math.sin(elapsed*.8+r.userData.phase)*.55;});camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.55,dt*2);camera.lookAt(player.position.x*.22,1.5,-12);$('#speed').textContent=Math.round(speed);$('#timer').textContent=fmt(elapsed);$('#staminaFill').style.width=stamina+'%';$('#draft').hidden=!drafting;$('#progress').style.width=Math.min(100,distance/900*100)+'%';const rank=1+rivals.filter(r=>r.position.z>player.position.z).length;$('#position').textContent=rank;if(distance>=900){running=false;finished=true;$('#finishPlace').textContent=rank===1?'1st PLACE':rank===2?'2nd PLACE':rank===3?'3rd PLACE':`${rank}th PLACE`;$('#finishTime').textContent=`Your time: ${fmt(elapsed)}`;finishPanel.hidden=false;}}
 renderer.render(scene,camera);
}requestAnimationFrame(animate);
