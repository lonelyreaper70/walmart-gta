import * as THREE from 'three';
import './style.css';

const root = document.querySelector<HTMLDivElement>('#game-root')!;
const menu = document.querySelector<HTMLElement>('#menu-screen')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const loading = document.querySelector<HTMLElement>('#loading-screen')!;
const settingsPanel = document.querySelector<HTMLElement>('#settings-panel')!;
const creditsPanel = document.querySelector<HTMLElement>('#credits-panel')!;
const pausePanel = document.querySelector<HTMLElement>('#pause-panel')!;
const moneyValue = document.querySelector<HTMLElement>('#money-value')!;
const speedValue = document.querySelector<HTMLElement>('#speed-value')!;
const districtValue = document.querySelector<HTMLElement>('#district-value')!;
const toast = document.querySelector<HTMLElement>('#toast')!;
const objectiveText = document.querySelector<HTMLElement>('#objective-text')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9b9a91);
scene.fog = new THREE.FogExp2(0x9b9a91, 0.0065);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 700);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe7e6dc, 0x55534c, 2.1));
const sun = new THREE.DirectionalLight(0xffe1b8, 3.2);
sun.position.set(-65, 110, 55);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -130; sun.shadow.camera.right = 130;
sun.shadow.camera.top = 130; sun.shadow.camera.bottom = -130;
scene.add(sun);

const mat = (color: number, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const groundMat = mat(0x77786f);
const roadMat = mat(0x292c2e);
const sidewalkMat = mat(0xa5a094);
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xe5dfca, roughness: 0.8 });
const yellowMat = new THREE.MeshStandardMaterial({ color: 0xd7a64c, emissive: 0x5b3108, roughness: 0.5 });
const city = new THREE.Group();
scene.add(city);
const buildingColliders: Array<{x:number;z:number;halfW:number;halfD:number}> = [];
let crashCooldown = 0;

function box(parent: THREE.Object3D, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function makeBuilding(x: number, z: number, w: number, d: number, h: number, seed: number) {
  const palette = [0x77736b,0x8b8276,0x646b6b,0x9b8b79,0x66656a,0xaaa08c];
  const body = new THREE.Group(); body.position.set(x, 0, z); city.add(body);
  buildingColliders.push({x,z,halfW:w/2+1.5,halfD:d/2+1.5});
  const base = mat(palette[seed % palette.length]);
  box(body,w,h,d,base,0,h/2,0);
  box(body,w+0.5,0.7,d+0.5,mat(0x48494a),0,h+0.35,0);
  const floors = Math.max(2,Math.floor(h/3.3));
  for(let floor=0;floor<floors;floor++){
    const y=2+floor*3.1;
    for(let col=0;col<Math.max(2,Math.floor(w/2.8));col++){
      const wx=-w/2+1.3+col*((w-2.2)/Math.max(1,Math.floor(w/2.8)-1));
      const windowMat = new THREE.MeshStandardMaterial({color:seed%3===0?0x9ba7a2:0x34434a,emissive:seed%3===0?0x282319:0x101719,roughness:.3,metalness:.2});
      box(body,0.85,1.35,0.08,windowMat,wx,y,d/2+0.045);
      box(body,0.85,1.35,0.08,windowMat,wx,y,-d/2-0.045);
    }
  }
  if(seed%4===0){box(body,w*.65,1.2,.25,mat(0xd5a36b),0,2,d/2+.15);}
}
function makeTree(x:number,z:number){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.5,7),mat(0x594333));trunk.position.set(x,1.25,z);trunk.castShadow=true;city.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),mat(0x526b4d));crown.position.set(x,3.1,z);crown.castShadow=true;city.add(crown);
}
function makeRoads(){
  box(city,360,.2,360,groundMat,0,-.18,0);
  for(let i=-2;i<=2;i++){
    box(city,15,.12,360,roadMat,i*48,.02,0);
    box(city,360,.12,15,roadMat,0,.02,i*48);
    for(let k=-8;k<=8;k++){
      box(city,.22,.025,3.5,yellowMat,i*48,.1,k*21);
      box(city,3.5,.025,.22,yellowMat,k*21,.1,i*48);
    }
    box(city,2,.2,360,sidewalkMat,i*48-9,.15,0);
    box(city,2,.2,360,sidewalkMat,i*48+9,.15,0);
    box(city,360,.2,2,sidewalkMat,0,.15,i*48-9);
    box(city,360,.2,2,sidewalkMat,0,.15,i*48+9);
  }
}
makeRoads();
let seed=1;
for(let x=-2;x<=2;x++) for(let z=-2;z<=2;z++){
  if(x===0||z===0) continue;
  const bx=x*48+(x>0?-13:13), bz=z*48+(z>0?-13:13);
  makeBuilding(bx,bz,18+(seed%3)*3,18+((seed+1)%3)*3,14+(seed%5)*5,seed++);
  makeTree(x*48+(x>0?-7:7),z*48+(z>0?-7:7));
}
for(let i=0;i<22;i++){
  const x=(Math.random()-.5)*310,z=(Math.random()-.5)*310;
  if(Math.abs(x%48)<12||Math.abs(z%48)<12) continue;
  makeTree(x,z);
}

// A simple original arcade car: all geometry is generated locally.
const car = new THREE.Group();
const carPaint = new THREE.MeshStandardMaterial({color:0xb65b37,metalness:.48,roughness:.34});
const glass = new THREE.MeshStandardMaterial({color:0x24343b,metalness:.25,roughness:.18});
box(car,2.25,.72,4.25,carPaint,0,.8,0);
box(car,1.7,.85,2.05,glass,0,1.55,-.25);
box(car,2.2,.18,1.05,carPaint,0,1.12,1.35);
const wheelGeo=new THREE.CylinderGeometry(.43,.43,.28,16);
const wheelMat=mat(0x17191a);
const wheels:THREE.Mesh[]=[];
for(const x of [-1.12,1.12]) for(const z of [-1.35,1.35]){
  const wheel=new THREE.Mesh(wheelGeo,wheelMat);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,z);wheel.castShadow=true;car.add(wheel);wheels.push(wheel);
}
for(const x of [-.72,.72]){
  const head=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.08),new THREE.MeshStandardMaterial({color:0xffe9bd,emissive:0xffc66b,emissiveIntensity:1.5}));head.position.set(x,.83,2.16);car.add(head);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.08),new THREE.MeshStandardMaterial({color:0xd62d22,emissive:0x5d0804}));tail.position.set(x,.83,-2.16);car.add(tail);
}
car.position.set(0,0,8);scene.add(car);

type Pickup={mesh:THREE.Group;active:boolean};
const pickups:Pickup[]=[];
const pickupMat=new THREE.MeshStandardMaterial({color:0x9ee56d,emissive:0x477b1d,emissiveIntensity:1.8,metalness:.25,roughness:.25});
for(let i=0;i<14;i++){
  const p=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(.85,.12,8,24),pickupMat);ring.rotation.x=Math.PI/2;p.add(ring);
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.38),pickupMat);gem.position.y=.2;p.add(gem);
  const roadIndex = (i % 5) - 2;
  const lane = i % 2 === 0;
  const along = -135 + i * 20;
  p.position.set(lane ? roadIndex * 48 : along, .9, lane ? along : roadIndex * 48);
  scene.add(p);pickups.push({mesh:p,active:true});
}

const keys=new Set<string>();
let running=false,paused=false,money=250,speed=0,heading=0;
let cameraSensitivity=0.005;
let lastTime=performance.now();
let elapsed=0;
let toastTimeout=0;
function showToast(message:string){toast.textContent=message;toast.classList.remove('hidden');window.clearTimeout(toastTimeout);toastTimeout=window.setTimeout(()=>toast.classList.add('hidden'),2200);}
function openPanel(panel:HTMLElement){panel.classList.remove('hidden');}
function closePanels(){settingsPanel.classList.add('hidden');creditsPanel.classList.add('hidden');pausePanel.classList.add('hidden');}
function startGame(){
  menu.classList.add('hidden');closePanels();loading.classList.remove('hidden');
  window.setTimeout(()=>{loading.classList.add('hidden');hud.classList.remove('hidden');running=true;paused=false;lastTime=performance.now();showToast('WELCOME TO THE WRONG SIDE OF TOWN.');},650);
}
function quitGame(){running=false;paused=false;speed=0;car.position.set(0,0,8);heading=0;cameraYaw=0;money=250;moneyValue.textContent='$ 250';pickups.forEach(p=>{if(!p.active){p.active=true;scene.add(p.mesh);}});objectiveText.textContent='Find the glowing cash drops.';hud.classList.add('hidden');pausePanel.classList.add('hidden');menu.classList.remove('hidden');}
document.querySelector('#play-button')!.addEventListener('click',startGame);
document.querySelector('#settings-button')!.addEventListener('click',()=>openPanel(settingsPanel));
document.querySelector('#credits-button')!.addEventListener('click',()=>openPanel(creditsPanel));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closePanels()));
document.querySelector('#resume-button')!.addEventListener('click',()=>{paused=false;pausePanel.classList.add('hidden');lastTime=performance.now();});
document.querySelector('#quit-button')!.addEventListener('click',quitGame);
document.querySelector('#sensitivity')!.addEventListener('input',e=>{cameraSensitivity=Number((e.target as HTMLInputElement).value)*.001;});
document.querySelector('#sound-toggle')!.addEventListener('change',()=>showToast('SOUND SETTING UPDATED'));
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Escape'&&running){paused=!paused;pausePanel.classList.toggle('hidden',!paused);lastTime=performance.now();}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('click',()=>{if(running&&!paused)renderer.domElement.requestPointerLock?.();});
let cameraYaw = 0;
let cameraDistance = 10;
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement&&running&&!paused)cameraYaw-=e.movementX*cameraSensitivity;});
addEventListener('wheel',e=>{if(running&&!paused)cameraDistance=THREE.MathUtils.clamp(cameraDistance+Math.sign(e.deltaY)*.8,6,17);},{passive:true});

function update(dt:number){
  if(!running||paused)return;
  const accelerating=keys.has('KeyW')||keys.has('ArrowUp');
  const reversing=keys.has('KeyS')||keys.has('ArrowDown');
  const steering=(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)-(keys.has('KeyD')||keys.has('ArrowRight')?1:0);
  const boosting=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const braking=keys.has('Space');
  const maxSpeed=boosting?37:25;
  if(accelerating)speed=Math.min(maxSpeed,speed+dt*(boosting?22:15));
  else if(reversing)speed=Math.max(-9,speed-dt*10);
  else speed*=Math.pow(.965,dt*60);
  if(braking)speed*=Math.pow(.82,dt*60);
  heading+=steering*dt*(.8+Math.min(Math.abs(speed)/18,1.4))*(speed<0?-1:1);
  car.rotation.y=heading;
  const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));
  const previousPosition = car.position.clone();
  car.position.addScaledVector(forward,speed*dt);
  car.position.x=THREE.MathUtils.clamp(car.position.x,-170,170);
  car.position.z=THREE.MathUtils.clamp(car.position.z,-170,170);
  const hit = buildingColliders.some(b => Math.abs(car.position.x-b.x) < b.halfW && Math.abs(car.position.z-b.z) < b.halfD);
  if(hit){
    car.position.copy(previousPosition);
    if(Math.abs(speed)>3 && crashCooldown<=0){showToast('THUNK. WATCH THE ROAD.');crashCooldown=.8;}
    speed *= -.16;
  }
  crashCooldown=Math.max(0,crashCooldown-dt);
  wheels.forEach(w=>{w.rotation.x+=speed*dt*1.9;});
  elapsed+=dt;
  pickups.forEach(p=>{
    if(!p.active)return;
    p.mesh.rotation.y+=dt*1.2;p.mesh.position.y=.9+Math.sin(elapsed*2+p.mesh.position.x)*.18;
    if(p.mesh.position.distanceTo(car.position)<3.2){p.active=false;scene.remove(p.mesh);money+=100;moneyValue.textContent='$ '+money.toLocaleString('en-US');objectiveText.textContent='Nice. Find another green drop.';showToast('+$100  —  POCKETED.');}
  });
  const cameraAngle = heading + cameraYaw;
  const desired=new THREE.Vector3(car.position.x-Math.sin(cameraAngle)*cameraDistance,car.position.y+cameraDistance*.58,car.position.z-Math.cos(cameraAngle)*cameraDistance);
  camera.position.lerp(desired,1-Math.pow(.001,dt));
  camera.lookAt(car.position.x,car.position.y+1.15,car.position.z);
  speedValue.textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(3,'0');
  const block=Math.round(car.position.x/48),blockZ=Math.round(car.position.z/48);
  districtValue.textContent=(Math.abs(block)+Math.abs(blockZ)>3)?'THE OUTSKIRTS':(Math.abs(block)+Math.abs(blockZ)>1?'EAST MARKET':'DOWNTOWN');
}

camera.position.set(0,7,-10);camera.lookAt(car.position);
function animate(now:number){
  requestAnimationFrame(animate);
  const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
  update(dt);
  if(!running){camera.position.lerp(new THREE.Vector3(65,42,75),.006);camera.lookAt(0,0,0);city.rotation.y=Math.sin(now*.00004)*.025;}
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
