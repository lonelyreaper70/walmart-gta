import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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

// Blender-authored assets are exported as GLB and loaded into the live Three.js scene.
// The file is optional while the art pipeline is being built; missing files leave the
// procedural city running normally.
const blenderAssetLoader = new GLTFLoader();
async function loadBlenderCityKit(){
  const assetUrl='/models/blender/city-kit.glb';
  try {
    const response=await fetch(assetUrl,{method:'HEAD'});
    if(!response.ok) return;
    const gltf=await blenderAssetLoader.loadAsync(assetUrl);
    const assetRoot=gltf.scene;
    assetRoot.name='BlenderCityKit';
    assetRoot.traverse(object=>{
      if(object instanceof THREE.Mesh){
        object.castShadow=true;
        object.receiveShadow=true;
      }
    });
    city.add(assetRoot);
    console.info('[Walmart GTA] Blender city kit loaded.');
  } catch(error) {
    console.warn('[Walmart GTA] Blender asset could not be loaded; using procedural fallback.',error);
  }
}
void loadBlenderCityKit();
const buildingColliders: Array<{x:number;z:number;halfW:number;halfD:number}> = [];
let crashCooldown = 0;

function box(parent: THREE.Object3D, w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function makeBuilding(x: number, z: number, w: number, d: number, h: number, seed: number, district: string) {
  const palettes: Record<string, number[]> = {
    downtown: [0x666d70,0x777b7b,0x8c877e,0x5c666d,0x9b9589],
    market: [0xb28c68,0x9b7559,0xc0a17a,0x81766a,0xa98a69],
    residential: [0x9b9588,0xb0a28c,0x777f78,0x8d8b80,0xc0b39d],
    industrial: [0x666c69,0x77766c,0x8c8373,0x596367,0x9a8c79],
    civic: [0xaaa99d,0x8c9690,0xb8ad9a,0x777f7c]
  };
  const palette = palettes[district] ?? palettes.market;
  const body = new THREE.Group(); body.position.set(x, 0, z); city.add(body);
  buildingColliders.push({x,z,halfW:w/2+1.25,halfD:d/2+1.25});
  const base = mat(palette[seed % palette.length]);
  box(body,w,h,d,base,0,h/2,0);
  const roofMat = mat(district === 'industrial' ? 0x454b49 : 0x494b4b);
  box(body,w+0.35,0.55,d+0.35,roofMat,0,h+0.28,0);
  // A visible plinth and facade bands break up the plain-box silhouette.
  box(body,w+0.12,0.55,d+0.12,mat(0x4a4b48),0,0.3,0);
  const floors = Math.max(1,Math.floor((h-2.5)/3.2));
  const cols = Math.max(2,Math.floor(w/2.8));
  const windowMaterial = new THREE.MeshStandardMaterial({
    color: seed%4===0 ? 0x9caeae : 0x34434a,
    emissive: seed%4===0 ? 0x30291d : 0x101719,
    roughness:.28, metalness:.22
  });
  for(let floor=0;floor<floors;floor++){
    const y=2.0+floor*3.15;
    for(let col=0;col<cols;col++){
      const wx=-w/2+1.2+col*((w-2.4)/Math.max(1,cols-1));
      box(body,Math.min(1.0,w/cols*.55),1.35,.075,windowMaterial,wx,y,d/2+.045);
      box(body,Math.min(1.0,w/cols*.55),1.35,.075,windowMaterial,wx,y,-d/2-.045);
    }
    const sideCols=Math.max(1,Math.floor(d/3.2));
    for(let col=0;col<sideCols;col++){
      const wz=-d/2+1.2+col*((d-2.4)/Math.max(1,sideCols-1));
      box(body,.075,1.35,Math.min(1.0,d/sideCols*.55),windowMaterial,w/2+.045,y,wz);
      box(body,.075,1.35,Math.min(1.0,d/sideCols*.55),windowMaterial,-w/2-.045,y,wz);
    }
  }
  if(district==='market' || district==='civic'){
    const awning = new THREE.MeshStandardMaterial({color:seed%2?0xb95e43:0xd1aa6d,roughness:.8});
    box(body,w*.78,.32,.9,awning,0,2.5,d/2+.42);
    box(body,w*.78,.22,.9,mat(0x403b35),0,1.95,d/2+.42);
  }
  if(district==='industrial'){
    box(body,w*.7,.8,d*.65,mat(0x454b4a),0,h+.7,0);
    for(let i=0;i<3;i++) box(body,.35,1.2,.35,mat(0x77766e),-w*.28+i*w*.28,h+1.5,0);
  } else if(seed%3===0){
    box(body,w*.42,1.0,d*.38,mat(0x62635f),0,h+.75,0);
  }
  if(seed%5===0){
    const signMat=new THREE.MeshStandardMaterial({color:0xe0b66f,emissive:0x5a3212,emissiveIntensity:.25});
    box(body,w*.5,.48,.12,signMat,0,3.35,d/2+.12);
  }
}
function makeTree(x:number,z:number){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.5,7),mat(0x594333));trunk.position.set(x,1.25,z);trunk.castShadow=true;city.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),mat(0x526b4d));crown.position.set(x,3.1,z);crown.castShadow=true;city.add(crown);
}
function makeRoads(){
  box(city,380,.22,380,groundMat,0,-.2,0);

  // Subtle procedural asphalt grain: enough texture to stop the streets reading as flat black slabs.
  const asphaltCanvas=document.createElement('canvas');
  asphaltCanvas.width=asphaltCanvas.height=256;
  const ctx=asphaltCanvas.getContext('2d')!;
  ctx.fillStyle='#292c2d';ctx.fillRect(0,0,256,256);
  let noise=9187;
  for(let i=0;i<5200;i++){
    noise=(noise*1664525+1013904223)>>>0;
    const x=noise&255;
    noise=(noise*1664525+1013904223)>>>0;
    const y=noise&255;
    const v=32+(noise%35);
    ctx.fillStyle='rgba('+v+','+v+','+v+',0.16)';
    ctx.fillRect(x,y,1+(noise%2),1);
  }
  const asphaltTexture=new THREE.CanvasTexture(asphaltCanvas);
  asphaltTexture.wrapS=asphaltTexture.wrapT=THREE.RepeatWrapping;
  asphaltTexture.repeat.set(5,5);
  asphaltTexture.colorSpace=THREE.SRGBColorSpace;
  const asphalt=new THREE.MeshStandardMaterial({color:0xffffff,map:asphaltTexture,roughness:.96});
  const curbMat=mat(0x77766f), pavementMat=mat(0xaaa69b), edgeLine=new THREE.MeshStandardMaterial({color:0xc9c8bd,roughness:.8});
  const centerYellow=new THREE.MeshStandardMaterial({color:0xe0b64f,roughness:.75});
  const dashMat=new THREE.MeshStandardMaterial({color:0xe8e5d9,roughness:.8});

  // Seven avenues, now narrower and calmer, with a consistent two-way street profile.
  for(let i=-3;i<=3;i++){
    const p=i*48;
    box(city,12,.16,380,asphalt,p,.02,0);
    box(city,380,.16,12,asphalt,0,.02,p);

    // Continuous sidewalks and raised curbs.
    box(city,2.6,.24,380,pavementMat,p-7.45,.17,0);
    box(city,2.6,.24,380,pavementMat,p+7.45,.17,0);
    box(city,380,.24,2.6,pavementMat,0,.17,p-7.45);
    box(city,380,.24,2.6,pavementMat,0,.17,p+7.45);
    box(city,.32,.34,380,curbMat,p-6.12,.23,0);
    box(city,.32,.34,380,curbMat,p+6.12,.23,0);
    box(city,380,.34,.32,curbMat,0,.23,p-6.12);
    box(city,380,.34,.32,curbMat,0,.23,p+6.12);

    // Proper centre separation and restrained edge lines; no confusing extra lane stripes.
    box(city,.13,.028,380,centerYellow,p-.14,.115,0);
    box(city,.13,.028,380,centerYellow,p+.14,.115,0);
    box(city,380,.028,.13,centerYellow,0,.115,p-.14);
    box(city,380,.028,.13,centerYellow,0,.115,p+.14);
    box(city,.10,.025,380,edgeLine,p-5.55,.115,0);
    box(city,.10,.025,380,edgeLine,p+5.55,.115,0);
    box(city,380,.025,.10,edgeLine,0,.115,p-5.55);
    box(city,380,.025,.10,edgeLine,0,.115,p+5.55);

    // Short broken lane guidance marks, kept well away from intersections.
    for(let k=-18;k<=18;k++){
      const along=k*10;
      if(Math.abs(along%48)<12) continue;
      box(city,.09,.022,2.1,dashMat,p-3.0,.12,along);
      box(city,.09,.022,2.1,dashMat,p+3.0,.12,along);
      box(city,2.1,.022,.09,dashMat,along,.12,p-3.0);
      box(city,2.1,.022,.09,dashMat,along,.12,p+3.0);
    }
  }

  // Clean intersection geometry: zebra crossings, stop bars and corner curb returns.
  for(let ix=-3;ix<=3;ix++) for(let iz=-3;iz<=3;iz++){
    const cx=ix*48,cz=iz*48;
    for(let n=-3;n<=3;n++){
      const offset=n*1.55;
      box(city,.95,.025,.32,dashMat,cx+offset,.13,cz-7.0);
      box(city,.95,.025,.32,dashMat,cx+offset,.13,cz+7.0);
      box(city,.32,.025,.95,dashMat,cx-7.0,.13,cz+offset);
      box(city,.32,.025,.95,dashMat,cx+7.0,.13,cz+offset);
    }
    box(city,11.4,.025,.22,edgeLine,cx,.13,cz-9.0);
    box(city,11.4,.025,.22,edgeLine,cx,.13,cz+9.0);
    box(city,.22,.025,11.4,edgeLine,cx-9.0,.13,cz);
    box(city,.22,.025,11.4,edgeLine,cx+9.0,.13,cz);
  }
}
makeRoads();
let seed=1;
function hash(a:number,b:number,c:number){const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);}
function makeStreetTree(x:number,z:number,scale=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*scale,.23*scale,2.0*scale,7),mat(0x594333));
  trunk.position.set(x,1.0*scale,z);trunk.castShadow=true;city.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15*scale,1),mat(0x526b4d));
  crown.position.set(x,2.55*scale,z);crown.castShadow=true;city.add(crown);
}
function makeLamp(x:number,z:number,rot=0){
  const pole=mat(0x343a3b), glow=new THREE.MeshStandardMaterial({color:0xffe2ad,emissive:0xffc477,emissiveIntensity:1.1});
  const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=rot;city.add(p);
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5.2,7),pole);shaft.position.y=2.6;p.add(shaft);
  const arm=box(p,1.0,.12,.12,pole,.45,5.05,0);arm.rotation.z=-.12;
  const head=box(p,.55,.18,.35,glow,.88,4.98,0);head.castShadow=false;
}
for(let bx=-3;bx<=2;bx++) for(let bz=-3;bz<=2;bz++){
  const cx=bx*48+24, cz=bz*48+24;
  const dist=Math.hypot(cx,cz);
  let district='market';
  if(dist<72) district='downtown';
  else if(cx>45 && bz<1) district='industrial';
  else if(cz>55) district='residential';
  else if(cx<-50 && cz<0) district='civic';
  // A few carefully composed buildings per block, with courtyards and irregular footprints.
  const count=district==='downtown'?3:(district==='industrial'?2:2+(Math.floor(hash(bx,bz,3)*2)));
  for(let n=0;n<count;n++){
    const w=district==='downtown'?10+hash(bx,bz,n+1)*5:10+hash(bx,bz,n+1)*7;
    const d=district==='industrial'?13+hash(bx,bz,n+8)*6:10+hash(bx,bz,n+8)*7;
    const h=district==='downtown'?27+hash(bx,bz,n+15)*28:
      district==='industrial'?9+hash(bx,bz,n+15)*8:
      district==='residential'?8+hash(bx,bz,n+15)*8:11+hash(bx,bz,n+15)*13;
    const offsetX=(n===0?-8:n===1?8:0)+(hash(bx,bz,n+22)-.5)*3;
    const offsetZ=(n===0?0:n===1?1:9)+(hash(bx,bz,n+30)-.5)*3;
    makeBuilding(cx+offsetX,cz+offsetZ,w,d,h,seed++,district);
  }
  // Give each block its own street-level identity: alleys, parking, loading bays and pocket plazas.
  makeStreetTree(cx-15,cz-15,.85); makeStreetTree(cx+15,cz+15,.85);
  if(hash(bx,bz,44)>.35) makeLamp(cx-17,cz+14,0);

  const detailRoll=hash(bx,bz,61);
  if(district==='market' && detailRoll>.28){
    // Small pedestrian forecourt with paving bands and a central feature.
    const plaza=new THREE.Group(); plaza.position.set(cx+13,0,cz-12); city.add(plaza);
    box(plaza,10,.12,9,mat(0xb8ad99),0,.18,0);
    for(let q=-3;q<=3;q+=2) box(plaza,.09,.025,8,whiteMat,q,.26,0);
    const planter=box(plaza,2.4,.55,2.4,mat(0x536d4e),0,.48,0);
    makeStreetTree(cx+13,cz-12,.62);
  } else if(district==='residential' && detailRoll>.2){
    // A small parking court, marked stalls and low perimeter hedge.
    box(city,11,.12,8,mat(0x414747),cx+12,.13,cz+12);
    for(let q=0;q<4;q++){
      const px=cx+8+q*2.55;
      box(city,.07,.035,6.2,whiteMat,px,.22,cz+12);
    }
    box(city,11,.65,.45,mat(0x526b4d),cx+12,.48,cz+7.7);
  } else if(district==='industrial'){
    // Loading apron and striped safety zone beside warehouses.
    box(city,12,.12,8,mat(0x555b58),cx+12,.13,cz-12);
    for(let q=0;q<5;q++){
      const stripe=box(city,.22,.035,7,yellowMat,cx+7+q*2.3,.22,cz-12);
      stripe.rotation.y=.28;
    }
    box(city,5,.65,1.0,mat(0x777b75),cx+12,.5,cz-7.3);
  }
  // Bollards and bins make sidewalks feel occupied, not like empty model scenery.
  if(hash(bx,bz,73)>.45){
    for(let q=0;q<3;q++){
      const bollard=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.8,8),mat(0x555956));
      bollard.position.set(cx-17+q*1.1,.55,cz-16); bollard.castShadow=true; city.add(bollard);
    }
  }
}
// A large central green with paths, planted islands and a small civic pavilion.
const park=new THREE.Group();park.position.set(-120,0,-72);city.add(park);
box(park,30,.18,30,mat(0x4f694d),0,.05,0);
for(let i=-1;i<=1;i++){
  box(park,2.2,.06,30,mat(0xb8ad94),i*9,.18,0);
  box(park,30,.06,2.2,mat(0xb8ad94),0,.19,i*9);
}
for(const [x,z] of [[-11,-11],[11,-11],[-11,11],[11,11],[0,0]] as number[][]) makeStreetTree(-120+x,-72+z,1.05);
const pavilion=box(park,7,3.2,6,mat(0xb9a98d),0,1.8,0);
box(park,8,.35,7,mat(0x454a45),0,3.55,0);
// Industrial loading yard and tanks create a district silhouette distinct from downtown.
for(let i=0;i<3;i++){
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,7,12),mat(0x7c8580));
  tank.position.set(115+i*13,3.5,-112);tank.castShadow=true;city.add(tank);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(3.25,3.25,.45,12),mat(0x505b58));
  cap.position.set(115+i*13,7.15,-112);city.add(cap);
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
