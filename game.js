import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const ui = Object.fromEntries(['game','minimap','big-map','loading','error-panel','toast','mission-title','mission-copy','mission-label','mission-step','mission-bar','distance','objective-marker','district','hero-name','hero-suit','character-avatar','health-fill','health-text','power-fill','power-label','power-note','activity-name','activity-count','combat-banner','enemy-count','interaction-prompt','dialogue','speaker','dialogue-text','dialogue-next','pause-screen','menu-screen','map-screen','controls-hint','touch-controls','next-chapter'].map(id => [id, $(id)]));

let renderer, scene, camera, clock;

function init() {
  const openingThumbnail = $('opening-thumbnail');
  const intro = $('sony-intro');
  setTimeout(() => openingThumbnail?.classList.add('done'), 1100);
  setTimeout(() => openingThumbnail?.remove(), 1500);
  setTimeout(() => intro?.classList.add('done'), 2300);
  setTimeout(() => intro?.remove(), 2700);

  renderer = new THREE.WebGLRenderer({ canvas: ui.game, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9ab3bb);
  scene.fog = new THREE.Fog(0x9ab3bb, 125, 390);
  camera = new THREE.PerspectiveCamera(57, innerWidth / innerHeight, .1, 600);
  clock = new THREE.Clock();

  setTimeout(() => {
    createLighting(); buildCity(); createHero(); createActors(); createSandmanBackground(); createPickups(); bindUI(); resize();
    camera.position.set(-5,9,-15);camera.lookAt(-5,8,0);cameraYaw=Math.PI;game.direction.set(0,0,1);setObjective(0);
    ui.loading.classList.add('done');
    window.addEventListener('resize', resize);
    requestAnimationFrame(loop);
  }, 3000);
}

const world = { buildings: [], cars: [], people: [], enemies: [], pickups: [], landmarks: [], roads: [], park: null, sandmanBackdrop: null, sandmanTanks: [] };
const game = { started:false, paused:false, heroIndex:0, bundleIndex:0, health:100, focus:72, swinging:false, anchor:null, webLine:null, velocity:new THREE.Vector3(), grounded:true, climb:false, jumpTime:0, combat:false, crimeCount:0, collectibles:0, objective:0, dialogueIndex:0, dialogueLines:[], dialogueNextObjective:null, storyCinematic:null, toastTimer:0, attackCooldown:0, dodgeTime:0, specialCooldown:0, acrobaticsCooldown:0, acrobaticsTime:0, chapterTrophies:new Set(), achievementUnlocked:false, replayScene:null, time:0, input:{}, joy:{x:0,y:0}, missionComplete:false, metMiles:false, partnerWebLine:null, greenGoblin:null, school:false, villainSequence:false, villainFightStarted:null, villainFightDuration:0, villainFinale:false, sandmanRevealRemaining:0, sandmanRevealPlayed:false, sandmanFightStarted:null, sandmanFightDuration:180, sandmanFinale:false, sandmanFinaleTime:0, introCinematic:false, introElapsed:0, introSign:null };
const modeState={active:null,tutorialStep:0,peter:100,miles:100,evading:false,finished:false};
const tutorialSteps=[
  {id:'move',label:'Move with WASD or the arrow keys.'},
  {id:'jump',label:'Jump with SPACE.'},
  {id:'punch',label:'Land a punch with J or the PUNCH button.'},
  {id:'dodge',label:'Dodge with SHIFT or the DODGE button.'},
  {id:'power',label:'Use your power with X or the POWER button.'}
];
const heroes = [
  {name:'PETER PARKER', suit:'ADVANCED SUIT', initials:'PP', color:0xb33133, dark:0x19365b, web:0xf0f0eb, power:'FOCUS'},
  {name:'MILES MORALES', suit:'BLACK SUIT', initials:'MM', color:0xa40d1b, dark:0x090a0c, web:0x151515, power:'VENOM'}
];
const bundles = [
  {name:'KRAVEN BUNDLE', suit:'HUNTER’S TROPHY'},
  {name:'VENOM BUNDLE', suit:'SYMBIOTE SURGE'},
  {name:'GREEN GOBLIN BUNDLE', suit:'GLIDER ARMOR'}
];
const CITY = 300, GRID = 46, ROAD = 13;
const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
function meshBox(w,h,d,material,x=0,y=0,z=0) { const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; return m; }
function createLighting() {
  scene.add(new THREE.HemisphereLight(0xe4f0ef, 0x45535b, 1.7));
  const sun=new THREE.DirectionalLight(0xffe1b4,3.1); sun.position.set(-80,145,75); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-180; sun.shadow.camera.right=180; sun.shadow.camera.top=180; sun.shadow.camera.bottom=-180; sun.shadow.bias=-.00015; scene.add(sun);
  const fill=new THREE.DirectionalLight(0xb4d5e5,.65); fill.position.set(100,50,-100); scene.add(fill);
}
function facadeTexture(seed) {
  const c=document.createElement('canvas'); c.width=256; c.height=512; const x=c.getContext('2d');
  const hue=seed%360; x.fillStyle=`hsl(${hue},12%,${29+seed%9}%)`; x.fillRect(0,0,256,512);
  x.fillStyle='rgba(15,22,25,.75)'; for(let y=16;y<512;y+=28){x.fillRect(0,y,256,3);}
  for(let col=0;col<6;col++) for(let row=0;row<17;row++) { const xx=13+col*41, yy=8+row*29; x.fillStyle=((row*13+col*7+seed)%11===0)?'rgba(246,190,115,.8)':'rgba(105,158,174,.58)'; x.fillRect(xx,yy,24,17); x.fillStyle='rgba(215,228,224,.35)';x.fillRect(xx,yy,24,2); x.fillStyle='rgba(12,21,26,.8)';x.fillRect(xx+11,yy,2,17); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t;
}
function building(x,z,w,d,h,seed=1, landmark='') {
  const tex=facadeTexture(seed), base=new THREE.MeshStandardMaterial({map:tex,roughness:.72,metalness:.1});
  const b=new THREE.Group(); b.position.set(x,0,z); const body=meshBox(w,h,d,base,0,h/2,0); b.add(body);
  const roof=meshBox(w+1.4,1,d+1.4,mat(0x39464a),0,h+.5,0); b.add(roof);
  const top=(h>28)?meshBox(w*.55,Math.max(3,h*.09),d*.58,mat(seed%2?0x4c5a5d:0x343f43),0,h+1.8,0):null; if(top)b.add(top);

  // Rooftop water tanks are selectable 3D props and give tall buildings vertical landmarks.
  const nearSandman=Math.hypot(x+78,z-100)<55;
  if((h>34 && seed%3!==1)||nearSandman){
    const tankX=(seed%2?1:-1)*Math.max(3,w*.38), tankZ=(seed%5<3?1:-1)*Math.max(3,d*.38);
    const legsMat=mat(0x2f3a3c,.7,.22), tankMat=mat(0x59625f,.72,.12);
    for(const lx of [-1,1])for(const lz of [-1,1]){
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(.10,.10,2.8,8),legsMat);
      leg.position.set(tankX+lx*.75,h+2.5,tankZ+lz*.75);b.add(leg);
    }
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,2.2,18),tankMat);
    tank.position.set(tankX,h+4.35,tankZ);tank.castShadow=true;tank.receiveShadow=true;b.add(tank);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(1.33,1.33,.12,18),mat(0x30393a,.65,.18));rim.position.set(tankX,h+5.48,tankZ);b.add(rim);
  }

  if(landmark){const sign=meshBox(w*.8,1.3,.25,mat(0x11232a),0,Math.min(h-2,14),d/2+.18);b.add(sign);}
  scene.add(b); world.buildings.push({x,z,w,d,h,group:b,landmark});
}
function createCityTextureGround() {
  const ground=meshBox(CITY*2,.4,CITY*2,mat(0x56605e),0,-.3,0); ground.receiveShadow=true; scene.add(ground);
  const roadMat=mat(0x252d31,.96), sideMat=mat(0x8b9089), lineMat=mat(0xb3a47e);
  for(let g=-6;g<=6;g++) {
    const p=g*GRID;
    const roadA=meshBox(ROAD,.08,CITY*2,roadMat,p,.01,0), roadB=meshBox(CITY*2,.08,ROAD,roadMat,0,.01,p); roadA.castShadow=roadB.castShadow=false; scene.add(roadA,roadB);
    for(const side of [-1,1]) {const s1=meshBox(3,.12,CITY*2,sideMat,p+side*(ROAD/2+1.5),.03,0);const s2=meshBox(CITY*2,.12,3,sideMat,0,.03,p+side*(ROAD/2+1.5));s1.castShadow=s2.castShadow=false;scene.add(s1,s2);}
    for(let n=-4;n<=4;n++){const dash=meshBox(.18,.03,4.2,lineMat,p,.08,n*18);const dash2=meshBox(4.2,.03,.18,lineMat,n*18,.08,p);dash.castShadow=dash2.castShadow=false;scene.add(dash,dash2);}
  }
  // Central Park: a quiet green pocket inside the grid.
  const park=meshBox(72,.3,92,mat(0x65745f),91,-.02,-46); park.castShadow=false;scene.add(park);world.park={x:91,z:-46,w:72,d:92};
  for(let i=0;i<78;i++){const x=54+Math.random()*74,z=-92+Math.random()*92; if(Math.abs(x-91)>35||Math.abs(z+46)>45)continue; tree(x,z,.8+Math.random()*.7);}
  // Raised avenue medians and block architecture.
  for(let gx=-5;gx<=5;gx++) for(let gz=-5;gz<=5;gz++) {
    const cx=gx*GRID+GRID/2, cz=gz*GRID+GRID/2;
    if(Math.abs(cx-91)<39&&Math.abs(cz+46)<49) continue;
    const count=Math.random()>.35?2:1;
    for(let k=0;k<count;k++) {
      const x=cx+(k?10:-10)+(Math.random()-.5)*5,z=cz+(Math.random()-.5)*14;
      const h=14+Math.pow(Math.random(),.64)*54,w=12+Math.random()*7,d=13+Math.random()*7;
      const isTimes=Math.abs(x+55)<48&&Math.abs(z-70)<38, isWaterfront=Math.abs(x)>190;
      const landmark=isTimes?'TIMES SQUARE':(h>57?'MIDTOWN TOWER':''); building(x,z,w,d,isWaterfront?h*.65:h,Math.floor(Math.random()*350),landmark);
    }
  }
  // Times Square's illuminated vertical marquees.
  for(let i=0;i<12;i++){const x=-87+(i%4)*19,z=47+Math.floor(i/4)*17;const panel=meshBox(4,8,.35,new THREE.MeshStandardMaterial({color:[0x1596a1,0xd66a48,0xbca44f,0x405e9a][i%4],emissive:[0x075258,0x64261b,0x55420e,0x172b61][i%4],emissiveIntensity:1.2}),x,12,z+8);scene.add(panel);}
  // Hot-dog-and-gravy street stand: a warm, readable Midtown landmark.
  createFoodStand(-18,46,'HOT DOGS + GRAVY');
  createFoodStand(28,-96,'MIDTOWN DELI');
  createSchool(128,-46);

  // Waterfront promenade and bridges.
  const water=new THREE.Mesh(new THREE.PlaneGeometry(45,CITY*2),new THREE.MeshStandardMaterial({color:0x477987,roughness:.26,metalness:.45}));water.rotation.x=-Math.PI/2;water.position.set(-CITY-18,.05,0);scene.add(water);
  for(let z of [-138,12,150]){const bridge=meshBox(34,1.4,11,mat(0x555e5d),-CITY+2,4,z);scene.add(bridge);for(let p=-1;p<=1;p++){const post=meshBox(1,13,1,mat(0x737c79),-CITY+2+p*12,10,z);scene.add(post);}}
  // Street lamps add rhythm and pools of warm light.
  for(let gx=-4;gx<=4;gx+=2)for(let gz=-4;gz<=4;gz+=2){const x=gx*GRID+8,z=gz*GRID+8;if(Math.abs(x-91)<42&&Math.abs(z+46)<53)continue;lamp(x,z);}
}
function tree(x,z,s=1){const g=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,2.4*s,7),mat(0x55463c));trunk.position.y=1.2*s;const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35*s,1),mat([0x52654f,0x586b52,0x657559][Math.floor(Math.random()*3)]));crown.position.y=3*s;g.add(trunk,crown);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(g);}
function lamp(x,z){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.08,.12,5,7),mat(0x343c3e));pole.position.set(x,2.5,z);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshStandardMaterial({color:0xffe1a3,emissive:0xffbd63,emissiveIntensity:1.5}));bulb.position.set(x,5,z);scene.add(pole,bulb);}

function createFoodStand(x,z,name='HOT DOGS + GRAVY'){
  const stand=new THREE.Group();stand.position.set(x,0,z);
  const cartMat=mat(0x4e6570,.62,.20), trimMat=mat(0xd3a44c,.45,.12), redMat=mat(0x9f3d32,.5,.08);
  const cart=meshBox(5.8,2.2,3.0,cartMat,0,1.1,0);stand.add(cart);
  const hood=meshBox(6.4,.55,3.35,mat(0x26383d,.55,.25),0,2.55,0);stand.add(hood);
  const stripe=meshBox(6.45,.22,.12,trimMat,0,1.85,1.55);stand.add(stripe);
  const panel=meshBox(5.1,1.05,.12,redMat,0,1.18,1.56);stand.add(panel);
  for(const side of [-1,1]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.18,14),mat(0x202527,.8,.15));wheel.rotation.z=Math.PI/2;wheel.position.set(side*2.15,.48,1.28);stand.add(wheel);}
  // Glowing menu sign makes the stand easy to recognize and provides a clear hotspot.
  const signMat=new THREE.MeshStandardMaterial({color:0xf0c45b,emissive:0xa66b20,emissiveIntensity:.8,roughness:.38});
  const sign=meshBox(4.4,.72,.10,signMat,0,3.15,.10);stand.add(sign);
  const awning=meshBox(6.5,.18,3.7,mat(0xcdb28a,.8),0,3.55,0);stand.add(awning);
  for(let i=-2;i<=2;i++){const light=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshStandardMaterial({color:0xffe69a,emissive:0xffb84d,emissiveIntensity:2}));light.position.set(i*.72,3.25,.75);stand.add(light);}
  stand.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(stand);
  const foodStand={x,z,position:new THREE.Vector3(x,0,z),name};
  world.foodStand=world.foodStand||foodStand;
  world.foodStands=world.foodStands||[];world.foodStands.push(foodStand);
}
function createSchool(x,z){
  const school=new THREE.Group();school.position.set(x,0,z);
  const stone=mat(0xb7aa8e,.88),brick=mat(0x8e5142,.9),dark=mat(0x243b4b,.45),glass=mat(0x79a9b5,.32,.1);
  school.add(meshBox(24,12,17,stone,0,6,0));
  school.add(meshBox(27,1.3,19,brick,0,12.65,0));
  school.add(meshBox(7,5,.3,dark,0,8.5,8.7));
  for(let side of [-1,1])for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    const window=meshBox(2.5,2,.25,glass,side*7+(col?1.7:-1.7),4.4+row*4,8.72);school.add(window);
  }
  school.add(meshBox(3.2,5,.4,dark,0,2.5,8.9));
  const sign=meshBox(8,1.25,.25,mat(0xe4c56f,.6),0,11.1,8.9);school.add(sign);
  school.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(school);
  world.school={position:new THREE.Vector3(x,0,z),name:'MIDTOWN HIGH',mesh:school};
}
function buildCity(){createCityTextureGround();}

function makeHumanoid(isHero, heroIndex=0, enemy=false, bundleIndex=0, schoolClothes=false){
  const data=heroes[heroIndex]||heroes[0], group=new THREE.Group();
  const spider=isHero&&!schoolClothes;
  const slim=isHero;
  if(slim)group.scale.x=.82;

  const bundle=isHero?bundleIndex:0;
  const civilian=(!isHero&&!enemy)||schoolClothes;
  const civilianPalette=[0x3d5667,0x786f58,0x7a4540,0x4f5e48,0x5d4c68,0x8a7a64,0x33474c,0x65584b];
  const civilianColor=schoolClothes?(heroIndex===1?0x49624d:0x344b66):(civilian?civilianPalette[Math.floor(Math.random()*civilianPalette.length)]:0x19365b);
  const civilianAccent=schoolClothes?(heroIndex===1?0x30383a:0x9a5147):(civilian?0x5a4a3d:0x19365b);
  const suitColor=enemy?(Math.random()>.5?0x493c35:0x343b40):civilian?civilianColor:bundle===1?0x514b3d:bundle===2?0x07090c:bundle===3?0x9b8052:(heroIndex===1?0x090a0c:0x19365b);
  const accent=enemy?0xa64a35:civilian?civilianAccent:bundle===1?0x78623f:bundle===2?0x15191e:bundle===3?0xc2a36a:(heroIndex===1?0x090a0c:0xb33133);
  const spiderRed=enemy?0xa64a35:civilian?civilianColor:bundle===1?0x937847:bundle===2?0xe5e4df:bundle===3?0xd4b982:0xa40d1b;
  const webColor=spider?(bundle===1?0x2a2922:bundle===2?0xe5e4df:bundle===3?0x866d46:(heroIndex===1?0x252629:0xf0f0eb)):0x7b6d62;

  // Torso: segmented under-suit, shaped chest and waist.
  const pelvis=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.36:.43,.30,5,10),mat(suitColor,.58,.08));
  pelvis.scale.set(.92,.72,.72);pelvis.position.y=.98;group.add(pelvis);
  const hips=new THREE.Mesh(new THREE.SphereGeometry(slim?.42:.50,16,10),mat(suitColor,.58,.08));hips.scale.set(1.08,.50,.82);hips.position.y=.78;group.add(hips);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.43:.53,.72,6,12),mat(suitColor,.52,.12));torso.scale.set(.92,1,.58);torso.position.y=1.48;group.add(torso);
  const chest=new THREE.Mesh(new THREE.SphereGeometry(slim?.43:.51,14,12),mat(accent,.48,.12));chest.scale.set(.96,.82,.62);chest.position.set(0,1.58,.055);group.add(chest);
  const waist=new THREE.Mesh(new THREE.CylinderGeometry(slim?.31:.38,slim?.35:.43,.16,12),mat(heroIndex===1?0x060708:0x102844,.55,.12));waist.position.y=1.02;waist.scale.z=.72;group.add(waist);

  // Peter's classic red/blue and Miles's black/red spider suits.
  if(spider){
    const sideRed=new THREE.Mesh(new THREE.BoxGeometry(.10,.82,.055),mat(spiderRed,.5,.12));sideRed.position.set(-.34,1.50,.31);sideRed.scale.z=.8;group.add(sideRed);
    const opposite=sideRed.clone();opposite.position.x=-sideRed.position.x;group.add(opposite);
    const logoColor=bundle===1?0xd3bd83:bundle===2?0xf0f0ed:bundle===3?0x725b39:(heroIndex===1?0xd51a2b:0xe9e9dc);
    const emblem=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.18,4,8),mat(logoColor,.4,.1));emblem.position.set(0,1.59,.43);group.add(emblem);
    // A small raised spider silhouette makes each suit recognizable at gameplay distance.
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.014,.13,3,5),mat(logoColor,.42,.08));
      leg.position.set(side*(.045+i*.018),1.65-i*.065,.425);leg.rotation.z=side*(.8+i*.18);group.add(leg);
    }

  }

  if(spider&&bundle===1){
    const fur=new THREE.Mesh(new THREE.TorusGeometry(.36,.12,7,14),mat(0x75613f,.95));fur.position.set(0,1.96,0);fur.rotation.x=Math.PI/2;group.add(fur);
    const strap=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.76,4,7),mat(0x30291d,.9));strap.position.set(.13,1.48,.36);strap.rotation.z=-.42;group.add(strap);
    const buckle=new THREE.Mesh(new THREE.BoxGeometry(.20,.15,.06),mat(0xc3a866,.4,.35));buckle.position.set(.15,1.13,.39);group.add(buckle);
  }
  if(spider&&bundle===2){
    // Broad white symbiote emblem and subtle raised tendrils distinguish the Venom look.
    const armsMat=mat(0xe5e4df,.38,.08);
    for(const side of [-1,1]){
      const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.55,4,7),armsMat);leg.position.set(side*.24,1.48,.37);leg.rotation.z=side*.58;group.add(leg);
      const backTendril=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(side*.24,1.75,-.18),new THREE.Vector3(side*.50,1.92,-.28),new THREE.Vector3(side*.43,2.18,-.25)]),10,.035,6,false),armsMat);group.add(backTendril);
    }
  }
  if(spider&&bundle===3){
    // Chunky sandy plates and a rough, weathered chest mark.
    const sandMat=mat(0xc8a970,1,0);
    for(const [x,y,z,s] of [[-.43,1.86,.02,.22],[.43,1.86,.02,.22],[-.28,.72,.10,.17],[.31,.72,.10,.19],[-.49,1.2,.02,.14],[.49,1.2,.02,.14]]){
      const shard=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),sandMat);shard.position.set(x,y,z);shard.rotation.set(x*2,y, z*3);group.add(shard);
    }
  }

  // Masked head with face shell, eye lenses, jaw, and nose bridge.
  const head=new THREE.Mesh(new THREE.SphereGeometry(.30,18,14),mat(suitColor,.48,.05));head.scale.set(.82,1.06,.82);head.position.y=2.30;group.add(head);
  const maskSide=new THREE.Mesh(new THREE.SphereGeometry(.306,18,14),mat(accent,.48,.10));maskSide.scale.set(.84,1.07,.84);maskSide.position.y=2.30;group.add(maskSide);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.294,18,14),mat(accent,.48,.10));face.scale.set(.84,1.07,.84);face.position.y=2.30;group.add(face);
  // Lens-like white eyes, with an angular Spider-Man silhouette.
  for(const side of [-1,1]){
    const eyeShape=new THREE.Shape();eyeShape.moveTo(side*-.02,-.065);eyeShape.lineTo(side*.11,-.045);eyeShape.lineTo(side*.095,.075);eyeShape.lineTo(side*-.018,.052);eyeShape.closePath();
    const eye=new THREE.Mesh(new THREE.ShapeGeometry(eyeShape),new THREE.MeshStandardMaterial({color:0xeef5ef,emissive:0x7eaaad,emissiveIntensity:.18,side:THREE.DoubleSide,roughness:.22}));eye.position.set(side*.105,2.35,.267);eye.scale.set(1.15,1.05,1);eye.rotation.z=side*.10;group.add(eye);
  }
  const jaw=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.10,4,8),mat(accent,.48,.08));jaw.scale.set(.95,.55,.60);jaw.position.set(0,2.03,.22);group.add(jaw);

  // Fine web lines on the head and shoulders.
  if(spider){
    for(let i=-2;i<=2;i++){const line=new THREE.Mesh(new THREE.CapsuleGeometry(.008,.38,3,5),mat(webColor,.35));line.position.set(i*.055,2.30,.282);line.rotation.z=i*.16;line.scale.z=.15;group.add(line);}
  }

  for(const side of [-1,1]){
    // Full arm: shoulder, upper arm, elbow, forearm and glove.
    const arm=new THREE.Group();arm.position.set(side*(slim?.49:.57),1.88,0);group.add(arm);
    const shoulder=new THREE.Mesh(new THREE.SphereGeometry(slim?.18:.21,10,8),mat(spider?spiderRed:accent,.48,.10));shoulder.scale.set(1,.90,.82);shoulder.position.set(side*.015,-.04,0);arm.add(shoulder);
    const upper=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.145:.18,.38,5,8),mat(suitColor,.55,.08));upper.position.y=-.34;arm.add(upper);
    const elbow=new THREE.Mesh(new THREE.SphereGeometry(slim?.14:.17,8,7),mat(accent,.52,.08));elbow.position.y=-.57;arm.add(elbow);
    const forearm=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.13:.16,.35,5,8),mat(spider?spiderRed:accent,.52,.08));forearm.position.y=-.78;forearm.scale.z=.82;arm.add(forearm);
    const wrist=new THREE.Mesh(new THREE.CylinderGeometry(slim?.12:.15,slim?.13:.16,.09,8),mat(heroIndex===1?0x050607:0xe62d35));wrist.position.y=-1.03;arm.add(wrist);
    const palm=new THREE.Mesh(new THREE.SphereGeometry(slim?.145:.17,10,8),mat(accent,.48,.05));palm.scale.set(.86,.72,.65);palm.position.y=-1.16;arm.add(palm);
    for(let f=-2;f<=2;f++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.028,.12,3,5),mat(accent,.50,.05));finger.position.set(f*.037,-1.26,.025);finger.rotation.z=f*.025;arm.add(finger);}

    // Full leg: hip, thigh, knee, shin, ankle and sculpted boot/foot.
    const leg=new THREE.Group();leg.position.set(side*(slim?.20:.23),.94,0);group.add(leg);
    const hip=new THREE.Mesh(new THREE.SphereGeometry(slim?.19:.23,10,8),mat(suitColor,.55,.06));hip.position.y=.03;leg.add(hip);
    const thigh=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.17:.21,.50,5,9),mat(suitColor,.55,.08));thigh.position.y=-.32;leg.add(thigh);
    const knee=new THREE.Mesh(new THREE.SphereGeometry(slim?.145:.18,9,8),mat(accent,.48,.10));knee.scale.set(1,.82,.78);knee.position.set(0,-.60,.02);leg.add(knee);
    const shin=new THREE.Mesh(new THREE.CapsuleGeometry(slim?.145:.18,.42,5,9),mat(suitColor,.55,.08));shin.position.y=-.88;leg.add(shin);
    const ankle=new THREE.Mesh(new THREE.CylinderGeometry(slim?.12:.15,slim?.12:.15,.11,8),mat(spider?spiderRed:accent,.55,.05));ankle.position.y=-1.16;leg.add(ankle);
    const bootColor=spider?(heroIndex===1?0x090a0c:0x19365b):accent;
    const boot=new THREE.Mesh(new THREE.BoxGeometry(slim?.27:.32,.18,.48),mat(bootColor,.48,.12));boot.position.set(0,-1.27,.11);boot.geometry.translate(0,0,.04);leg.add(boot);
    const sole=new THREE.Mesh(new THREE.BoxGeometry(slim?.27:.32,.055,.52),mat(heroIndex===1?0x050607:0x102844,.48));sole.position.set(0,-1.38,.12);leg.add(sole);

    if(side<0){group.userData.leftArm=arm;group.userData.leftLeg=leg;}else{group.userData.rightArm=arm;group.userData.rightLeg=leg;}
  }

  group.userData.torso=torso;group.userData.enemy=enemy;group.userData.isHero=isHero;return group;
}
function createHero(){
  game.hero=makeHumanoid(true,0,false,game.bundleIndex);game.hero.position.set(-5,0,0);game.hero.rotation.y=0;scene.add(game.hero);
  createIntroSign();game.introCinematic=true;
  game.marker=new THREE.Group();game.marker.position.set(-55,0,70);scene.add(game.marker);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.12,8,28),new THREE.MeshBasicMaterial({color:0xf0b961}));ring.rotation.x=Math.PI/2;ring.position.y=.2;game.marker.add(ring);
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.03,.38,16,12,1,true),new THREE.MeshBasicMaterial({color:0xe8b664,transparent:true,opacity:.22,side:THREE.DoubleSide}));beam.position.y=9;game.marker.add(beam);
  const glyph=new THREE.Mesh(new THREE.OctahedronGeometry(.7),new THREE.MeshStandardMaterial({color:0xffe5ad,emissive:0xe79a3d,emissiveIntensity:1.5}));glyph.position.y=17;game.marker.add(glyph);game.marker.userData.glyph=glyph;
  game.webLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xf4eee1,linewidth:2}));scene.add(game.webLine);game.webLine.visible=false;
}
function createIntroSign(){
  const sign=new THREE.Group();sign.position.set(-1.6,0,15);game.introSign=sign;
  const postMat=mat(0x454a48,.72,.24),frameMat=mat(0x26373a,.42,.4);
  for(const x of [-1.65,1.65])sign.add(meshBox(.16,3.8,.18,postMat,x,1.9,0));
  const board=new THREE.Group();board.position.y=4.05;sign.add(board);
  board.add(meshBox(4.15,1.9,.26,frameMat,0,0,0));
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=352;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#15313a';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle='#e7b45f';ctx.lineWidth=12;ctx.strokeRect(12,12,canvas.width-24,canvas.height-24);
  ctx.fillStyle='#f6ead0';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 76px Arial';ctx.fillText('MANHATTAN',canvas.width/2,120);
  ctx.fillStyle='#f1bd67';ctx.font='700 54px Arial';ctx.fillText('IS YOURS',canvas.width/2,235);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(3.92,1.68),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));face.position.z=.145;board.add(face);
  const cap=meshBox(4.5,.16,.42,mat(0xdaa953,.42,.28),0,1.02,0);board.add(cap);
  sign.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});scene.add(sign);
}
function createSandmanBackground(){
  // Sandman is a distant Chapter 1 set piece, not an active combat enemy.
  const sandman=new THREE.Group(),sand=mat(0xb79258,.96,.02),highlight=mat(0xd0ad70,.98,0),shadow=mat(0x80613b,.98,0);
  function sandPart(geometry,material,x,y,z,sx=1,sy=1,sz=1,rz=0){
    const part=new THREE.Mesh(geometry,material);part.position.set(x,y,z);part.scale.set(sx,sy,sz);part.rotation.z=rz;part.castShadow=true;part.receiveShadow=true;sandman.add(part);return part;
  }
  sandPart(new THREE.CapsuleGeometry(1.05,2.1,5,10),sand,0,6.1,0,1.35,1.45,.95);
  sandPart(new THREE.SphereGeometry(1.05,14,10),highlight,0,9.25,0,1.12,1.06,.9);
  sandPart(new THREE.CapsuleGeometry(.56,2.0,5,9),sand,-2.05,6.65,0,1.15,1.6,1.1,-.72);
  sandPart(new THREE.CapsuleGeometry(.56,2.0,5,9),sand,2.05,6.65,0,1.15,1.6,1.1,.72);
  sandPart(new THREE.CapsuleGeometry(.62,2.25,5,9),shadow,-.78,2.45,0,1,1.4,1);
  sandPart(new THREE.CapsuleGeometry(.62,2.25,5,9),sand,.78,2.45,0,1,1.4,1);
  for(const [x,y,z,size] of [[-2.8,4.7,.1,.72],[2.75,4.8,.1,.68],[-1.3,7.8,.65,.58],[1.35,7.5,.55,.72],[-.65,10.1,.1,.55],[.8,5.6,-.65,.8]]){
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(size,1),Math.random()>.45?highlight:shadow);
    rock.position.set(x,y,z);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;sandman.add(rock);
  }
  const dust=new THREE.Mesh(new THREE.TorusGeometry(4.1,.42,8,24),new THREE.MeshStandardMaterial({color:0xb79258,transparent:true,opacity:.6,roughness:1}));
  dust.rotation.x=Math.PI/2;dust.position.y=.35;sandman.add(dust);
  sandman.position.set(-78,0,100);sandman.scale.setScalar(1.25);sandman.rotation.y=-.28;
  sandman.userData.backgroundCharacter='sandman';sandman.visible=false;scene.add(sandman);world.sandmanBackdrop=sandman;
}
function createSandmanTanks(center){
  for(const tank of world.sandmanTanks)scene.remove(tank.group);
  world.sandmanTanks=[];
  const distanceToCenter=building=>Math.hypot(building.x-center.x,building.z-center.z);
  const nearby=world.buildings.filter(building=>building.h>=12&&distanceToCenter(building)<58).sort((a,b)=>distanceToCenter(a)-distanceToCenter(b));
  const rooftops=[];
  for(const building of nearby){
    if(rooftops.every(chosen=>Math.hypot(chosen.x-building.x,chosen.z-building.z)>8))rooftops.push(building);
    if(rooftops.length===3)break;
  }
  // In sparse areas, extend the rooftop search before using a ground-level fallback.
  for(const building of world.buildings.filter(building=>building.h>=8).sort((a,b)=>distanceToCenter(a)-distanceToCenter(b))){
    if(rooftops.length===3)break;
    if(!rooftops.includes(building))rooftops.push(building);
  }
  const offsets=[[-.34,.34],[.34,.34],[-.34,-.34]];
  const positions=rooftops.slice(0,3).map((building,index)=>({x:building.x+building.w*offsets[index][0],y:building.h+1,z:building.z+building.d*offsets[index][1]}));
  const fallback=[[-12,0,0],[12,0,0],[0,0,-13]];
  for(let index=0;index<3;index++){
    const point=positions[index]||(positions[index]={x:center.x+fallback[index][0],y:0,z:center.z+fallback[index][2]});
    const group=new THREE.Group(),metal=mat(0x59625f,.72,.18),dark=mat(0x303b3b,.75,.22);
    group.position.set(point.x,point.y,point.z);
    for(const x of [-.72,.72])for(const z of [-.72,.72]){
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(.11,.14,1.9,8),dark);
      leg.position.set(x,1,z);group.add(leg);
    }
    const barrel=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,1.8,16),metal);
    barrel.position.y=2.05;barrel.castShadow=true;group.add(barrel);
    const lid=new THREE.Mesh(new THREE.CylinderGeometry(1.14,1.14,.16,16),dark);
    lid.position.y=3;group.add(lid);
    const stripe=new THREE.Mesh(new THREE.TorusGeometry(1.08,.12,8,20),new THREE.MeshStandardMaterial({color:0x42d8f2,emissive:0x16859a,emissiveIntensity:1.6}));
    stripe.position.y=2.05;stripe.rotation.x=Math.PI/2;group.add(stripe);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(2.15,.09,8,24),new THREE.MeshStandardMaterial({color:0x45d9ee,emissive:0x16859a,emissiveIntensity:1.25,transparent:true,opacity:.85}));
    ring.rotation.x=Math.PI/2;ring.position.y=.2;group.add(ring);
    const marker=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshStandardMaterial({color:0xb8f7ff,emissive:0x20b8d2,emissiveIntensity:1.5}));
    marker.position.set(0,4.05,0);group.add(marker);
    group.traverse(object=>{if(object.isMesh)object.castShadow=true;});
    scene.add(group);world.sandmanTanks.push({group,index:index+1,hit:false,rooftop:true,y:point.y});
  }
}
function startSandmanFight(){
  if(game.sandmanFightStarted!==null||!world.sandmanBackdrop)return;
  const mission=getStoryMission(game.objective);
  if(mission.chapter!==1||mission.type!=='boss')return;
  const sandman=world.sandmanBackdrop;
  sandman.visible=true;
  game.sandmanFightStarted=game.time;
  game.sandmanFightDuration=180;
  game.sandmanArenaCenter=sandman.position.clone();
  game.sandmanFinale=false;
  createSandmanTanks(game.sandmanArenaCenter);
  world.enemies.push({mesh:sandman,hp:1000,attack:6,stun:0,story:false,boss:'sandman'});
  game.combat=true;
  $('combat-banner').classList.add('show');
  $('activity-name').textContent='SANDMAN • 3 MINUTES';
  $('enemy-count').textContent='SANDMAN • 3:00';
  showToast('SANDMAN ATTACKS • WEB-SHOOT THE GLOWING WATER TANKS TO WEAR HIM DOWN');
}
function beginSandmanFinale(){
  if(game.sandmanFinale)return;
  game.sandmanFinale=true;
  game.sandmanFinaleTime=0;
  game.swinging=false;game.anchor=null;game.climb=false;game.velocity.set(0,0,0);
  const center=game.sandmanArenaCenter||world.sandmanBackdrop.position;
  const peter=game.heroIndex===0?game.hero:game.partner;
  const miles=game.heroIndex===1?game.hero:game.partner;
  const other=game.partner;
  if(other?.parent)game.sandmanPartnerPrevious={position:other.position.clone(),rotation:other.rotation.y,visible:other.visible};
  if(peter?.parent){peter.position.set(center.x-3,0,center.z+2);peter.rotation.y=Math.atan2(center.x-peter.position.x,center.z-peter.position.z);game.sandmanHeroStage=peter.position.clone();}
  if(miles?.parent){miles.visible=true;miles.position.set(center.x+3,0,center.z+2);miles.rotation.y=Math.atan2(center.x-miles.position.x,center.z-miles.position.z);game.sandmanPartnerStage=miles.position.clone();}
  showToast('BOTH SPIDER-MEN • FINAL KICK');
}
function finishSandmanEncounter(){
  world.enemies=world.enemies.filter(enemy=>enemy.boss!=='sandman');
  for(const tank of world.sandmanTanks)scene.remove(tank.group);
  world.sandmanTanks=[];
  if(world.sandmanBackdrop)world.sandmanBackdrop.visible=false;
  if(game.partner&&game.sandmanPartnerPrevious){game.partner.position.copy(game.sandmanPartnerPrevious.position);game.partner.rotation.y=game.sandmanPartnerPrevious.rotation;game.partner.visible=game.sandmanPartnerPrevious.visible;}
  game.sandmanPartnerPrevious=null;game.sandmanHeroStage=null;game.sandmanPartnerStage=null;
  game.sandmanFightStarted=null;game.sandmanFinale=false;game.combat=false;
  $('combat-banner').classList.remove('show');$('enemy-count').textContent='SANDMAN VANISHED';$('activity-name').textContent='CITY PATROL';
  showToast('SANDMAN DISAPPEARS INTO THE DUST');
  const finishedObjective=game.objective;
  if(getStoryMission(finishedObjective).type==='boss')setTimeout(()=>{if(game.objective===finishedObjective)setObjective(finishedObjective+1);},1100);
}
function createActors(){
  // Companion at the opening story signal.
  const companion=makeHumanoid(true,1);companion.position.set(-50,0,68);companion.rotation.y=-.5;scene.add(companion);world.people.push({mesh:companion,kind:'companion',phase:Math.random()*7,home:companion.position.clone(),speed:0});game.partner=companion;
  game.partnerWebLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0x151515,linewidth:2}));scene.add(game.partnerWebLine);game.partnerWebLine.visible=false;
  // Keep the crowd lighter for performance while spacing civilians along the
  // sidewalk/street grid instead of clustering them together.
  let pedestrianCount=0;
  const pedestrianHomes=[];
  for(let i=0;i<200;i++){
    let x=0,z=0,vertical=false,placed=false;
    for(let attempt=0;attempt<100&&!placed;attempt++){
      const cross=Math.floor((Math.random()*9)-4)*GRID;
      const sidewalk=ROAD/2+4+(Math.random()-.5)*5;
      vertical=Math.random()<.5;
      if(vertical){
        x=cross+(Math.random()>.5?sidewalk:-sidewalk);
        z=(Math.random()-.5)*380;
      }else{
        x=(Math.random()-.5)*380;
        z=cross+(Math.random()>.5?sidewalk:-sidewalk);
      }
      const tooClose=pedestrianHomes.some(home=>Math.abs(home.x-x)<5&&Math.abs(home.z-z)<5);
      if(!tooClose&&!((Math.abs(x-91)<38&&Math.abs(z+46)<49)||(Math.abs(x+50)<8&&Math.abs(z-68)<8)))placed=true;
    }

    // If random placement is overcrowded, use a deterministic sidewalk slot.
    if(!placed){
      const slot=i%18;
      vertical=i%2===0;
      const cross=(slot%9-4)*GRID;
      if(vertical){x=cross+(i%4===0?ROAD/2+6:-ROAD/2-6);z=((i*37)%360)-180;}
      else{z=cross+(i%4===0?ROAD/2+6:-ROAD/2-6);x=((i*43)%360)-180;}
    }

    const p=makeHumanoid(false,Math.random()>.5?1:0);
    p.scale.setScalar(.74+Math.random()*.26);
    p.position.set(x,0,z);
    p.rotation.y=vertical?0:Math.PI/2;
    scene.add(p);
    world.people.push({mesh:p,kind:'pedestrian',phase:Math.random()*10,home:p.position.clone(),speed:.35+Math.random()*.9,dir:vertical?(Math.random()>.5?0:Math.PI):(Math.random()>.5?Math.PI/2:-Math.PI/2)});
    pedestrianHomes.push({x,z});pedestrianCount++;
  }
  console.info(`[WEBLINE] Spawned exactly ${pedestrianCount} pedestrians`);
  const carColors=[0x495c69,0xb7b5a7,0x793c35,0x2a343a,0x9b835d];
  for(let i=0;i<16;i++){
    const vertical=Math.random()>.5, lane=(Math.floor(Math.random()*9)-4)*GRID+(Math.random()>.5?4:-4), car=new THREE.Group();
    const body=meshBox(vertical?2.15:4.2,.9,vertical?4.2:2.15,mat(carColors[i%carColors.length],.5,.18),0,.8,0);car.add(body);
    const cabin=meshBox(vertical?1.7:.58,.7,vertical?.59:1.55,mat(0x26373e,.32,.5),0,1.45,-.1);car.add(cabin);
    const wheelMat=mat(0x161b1d);for(let s of [-1,1])for(let f of [-1,1]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,10),wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(vertical?s*1.05:.95*f,.38,vertical?.95*f:s*1.05);car.add(wh);}
    car.position.set(vertical?lane:(Math.random()-.5)*380,.15,vertical?(Math.random()-.5)*380:lane);car.userData={vertical,dir:Math.random()>.5?1:-1,lane,speed:5+Math.random()*5};scene.add(car);world.cars.push(car);
  }
}
function createPickups(){
  const spots=[[-155,-160],[-12,140],[148,112],[180,-120],[-95,-95],[35,176],[-182,36],[115,68]];
  spots.forEach((s,i)=>{const g=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.09,8,22),new THREE.MeshStandardMaterial({color:0xe7bd72,emissive:0x7d4d19,emissiveIntensity:.8}));ring.rotation.x=Math.PI/2;g.add(ring);const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.36),mat(0xece3c8,.3,.2));crystal.position.y=.5;g.add(crystal);g.position.set(s[0],1.2,s[1]);scene.add(g);world.pickups.push({mesh:g,active:true,index:i});});
}
function showToast(message){ui.toast.textContent=message;ui.toast.classList.add('show');game.toastTimer=2.7;}
const storyMissions=[
  {chapter:1,type:'meet',title:'A CITY THAT<br>NEVER SLEEPS',copy:'Head to the signal and check in with Miles.',label:'MEET MILES',location:[-50,68]},
  {chapter:1,type:'crime',title:'A DISTURBANCE<br>IN THE GRID',copy:'Stop the crew causing trouble near Times Square.',label:'AREA CLEAR',location:[-72,85]},
  {chapter:1,type:'relay',title:'FOLLOW THE<br>STRANGE SIGNAL',copy:'Recover the signal relay in Central Park.',label:'FIND RELAY',location:[91,-46]},
  {chapter:1,type:'scan',title:'TRACE THE<br>ROOFTOP PING',copy:'Scan the transmitter above the west side of Times Square.',label:'SCAN TRANSMITTER',location:[-145,70]},
  {chapter:1,type:'evidence',title:'A SECOND<br>FRAGMENT',copy:'Recover the signal fragment near the northern waterfront.',label:'RECOVER FRAGMENT',location:[190,-190]},
  {chapter:1,type:'scan',title:'A SIGNAL<br>UNDER THE PARK',copy:'Scan a buried relay and confirm the transmission is spreading.',label:'SCAN PARK RELAY',location:[35,155]},
  {chapter:1,type:'evidence',title:'THE LAST<br>COORDINATES',copy:'Recover the final set of coordinates before the signal goes dark.',label:'RECOVER DATA',location:[-185,-115]},
  {chapter:1,type:'boss',title:'SAND IN THE<br>STREETS',copy:'A giant Sandman is bearing down on Manhattan. Reach him and hold the line for three minutes.',label:'FACE SANDMAN',location:[-78,100]},
  {chapter:1,type:'cinematic',scene:'aftermath',title:'DUST AND<br>DEBRIEF',copy:'Check in with Miles after the Sandman encounter.',label:'TALK TO MILES',location:[-50,68]},
  {chapter:1,type:'cinematic',scene:'witness',title:'THE PEOPLE<br>WE PROTECT',copy:'Hear from a Manhattan resident who witnessed the attack.',label:'CHECK ON A WITNESS',location:[-72,85]},
  {chapter:1,type:'cinematic',scene:'signal',title:'A QUIETER<br>FREQUENCY',copy:'Review the recovered signal fragments with Miles.',label:'REVIEW THE SIGNAL',location:[91,-46]},
  {chapter:1,type:'complete',title:'THE CITY IS<br>IN GOOD HANDS',copy:'Explore freely, stop crimes, and find the hidden relays.'},
  {chapter:2,type:'signal',title:'THE SIGNAL<br>RETURNS',copy:'Track the unexplained transmission to the Financial District.',label:'TRACE SIGNAL',location:[145,-132]},
  {chapter:2,type:'crime',title:'STATIC IN THE<br>STREETS',copy:'Stop the crew disrupting the signal near the waterfront.',label:'STOP THE CREW',location:[190,-180]},
  {chapter:2,type:'device',title:'SILENCE THE<br>BEACON',copy:'Locate the hidden beacon and identify who activated it.',label:'DISABLE BEACON',location:[190,-90]},
  {chapter:2,type:'scan',title:'A FALSE<br>TRAIL',copy:'Scan the decoy relay and separate its signal from the real transmission.',label:'SCAN DECOY',location:[65,-155]},
  {chapter:2,type:'evidence',title:'WHO LEFT<br>THE BEACON?',copy:'Recover the beacon logs and identify the next lead.',label:'RECOVER LOGS',location:[-70,185]},
  {chapter:2,type:'cinematic',scene:'analyst',title:'READING THE<br>ENCRYPTION',copy:'Join Miles for a closer look at the beacon logs.',label:'MEET MILES',location:[-50,68]},
  {chapter:2,type:'cinematic',scene:'informant',title:'A FRIENDLY<br>TIP',copy:'A local shopkeeper noticed someone carrying relay parts.',label:'ASK AROUND',location:[-95,-95]},
  {chapter:2,type:'cinematic',scene:'resolve',title:'A LEAD TAKES<br>SHAPE',copy:'Compare notes with Miles and decide where to look next.',label:'COMPARE NOTES',location:[145,-132]},
  {chapter:2,type:'complete',title:'A NEW THREAD<br>TO FOLLOW',copy:'The signal is moving again. The city still needs you.'}
];
const futureStoryBeats=[
  {type:'signal',title:'THE NEXT<br>LEAD',copy:'A new signal has appeared. Reach it to continue the story.',label:'NEW LEAD',location:[-145,-132]},
  {type:'crime',title:'A CITYWIDE<br>DISTRACTION',copy:'Stop the crew taking advantage of the strange transmission.',label:'STOP THE CREW',location:[-190,175]},
  {type:'evidence',title:'FOLLOW THE<br>TRAIL',copy:'Recover the evidence and find out where the signal leads.',label:'RECOVER EVIDENCE',location:[130,180]},
  {type:'scan',title:'A SECOND<br>FREQUENCY',copy:'Scan a nearby relay to pinpoint the transmission’s source.',label:'SCAN RELAY',location:[35,-155]},
  {type:'evidence',title:'SECURE THE<br>DATA',copy:'Recover the final data packet and pass it to Miles for analysis.',label:'SECURE DATA',location:[175,70]},
  {type:'cinematic',scene:'street',title:'STREET-LEVEL<br>STORIES',copy:'Pause for a moment and hear how the signal is affecting the neighborhood.',label:'CHECK ON LOCALS',location:[-72,85]},
  {type:'cinematic',scene:'debrief',title:'TWO HEROES,<br>ONE CITY',copy:'Talk through the next move with your partner.',label:'REGROUP',location:[-50,68]},
  {type:'cinematic',scene:'reveal',title:'A NEW PIECE<br>OF THE PUZZLE',copy:'The latest scan reveals a clue hidden in the transmission.',label:'REVIEW THE CLUE',location:[91,-46]},
  {type:'complete',title:'THE STORY<br>CONTINUES',copy:'Explore freely, stop crimes, and follow the next lead.'}
];
function getStoryMission(index){
  if(storyMissions[index])return {...storyMissions[index],index};
  const offset=index-storyMissions.length,chapter=3+Math.floor(offset/futureStoryBeats.length),beatIndex=offset%futureStoryBeats.length;
  const beat={...futureStoryBeats[beatIndex]};
  const villainBeats={
    4:{
      1:{type:'villain',title:'SYMBIOTE IN THE<br>SHADOWS',copy:'Venom has appeared in the district. Reach the marker and stop him.',label:'FIGHT VENOM',location:[-115,92],villain:'venom'},
      3:{type:'villain',title:'TENTACLES IN THE<br>FINANCIAL DISTRICT',copy:'Doctor Octopus is tearing through the district. Take him down.',label:'FIGHT DOC OCK',location:[190,-90],villain:'doc-ock'}
    },
    5:{
      1:{type:'villain',title:'VENOM RETURNS<br>TO MANHATTAN',copy:'Venom is back. Find him before he reaches the waterfront.',label:'STOP VENOM',location:[145,-132],villain:'venom'},
      3:{type:'villain',title:'THE DOCTOR<br>IS IN',copy:'Doctor Octopus is waiting near the old laboratory. Stop his attack.',label:'FIGHT DOC OCK',location:[-145,-132],villain:'doc-ock'}
    },
    7:{
      4:{type:'villainFinale',title:'THE LAST<br>STAND',copy:'Face Venom in a final battle. He will not let either Spider-Man leave standing.',label:'FACE VENOM',location:[-190,175],villain:'venom-final'}
    }
  };
  return {...beat,...(villainBeats[chapter]?.[beatIndex]||{}),chapter,beatIndex,index};
}
function isGreenGoblinGate(mission){return mission.type==='signal'&&(mission.chapter===6||mission.chapter===15);}
function setObjective(index){
  const previousMission=getStoryMission(game.objective),mission=getStoryMission(index),chapter=String(mission.chapter).padStart(2,'0'),complete=mission.type==='complete';
  game.objective=index;game.missionComplete=complete;game.combat=false;
  if(world.sandmanBackdrop&&mission.chapter!==1&&game.sandmanFightStarted!==null)finishSandmanEncounter();
  const chapterMissions=storyMissions.filter(item=>item.chapter===mission.chapter&&!['complete'].includes(item.type));
  const step=mission.chapter<3?chapterMissions.findIndex(item=>storyMissions.indexOf(item)===index)+1:mission.beatIndex+1;
  const total=mission.chapter<3?chapterMissions.length:futureStoryBeats.filter(item=>item.type!=='complete').length;
  ui['mission-bar'].style.width=(complete?100:Math.round((step-1)/total*100))+'%';
  ui['mission-step'].textContent=complete?'CHAPTER COMPLETE':`OBJECTIVE ${String(step).padStart(2,'0')} / ${String(total).padStart(2,'0')}`;
  ui['mission-label'].textContent=`STORY • CHAPTER ${chapter}${complete?' COMPLETE':''}`;
  ui['mission-title'].innerHTML=mission.title;ui['mission-copy'].textContent=mission.copy;
  ui['objective-marker'].style.display=complete?'none':'block';game.marker.visible=!complete;
  if(!complete){game.marker.position.set(mission.location[0],0,mission.location[1]);game.marker.userData.kind=mission.type;}
  const goblinGate=isGreenGoblinGate(mission);
  ui['next-chapter'].classList.toggle('show',complete);
  $('get-ready').classList.toggle('show',goblinGate);
  $('get-ready').innerHTML=goblinGate?'FACE GREEN GOBLIN <span>↗</span>':'GET READY <span>↗</span>';
  ui['next-chapter'].innerHTML=`CHAPTER ${String(mission.chapter+1).padStart(2,'0')} <span>→</span>`;
  if(mission.type==='crime')startCrime(mission.location[0],mission.location[1],true);
  if(mission.chapter>1&&mission.index===storyMissions.findIndex(item=>item.chapter===mission.chapter))showToast(`CHAPTER ${chapter} • NEW LEAD`);
  else if(complete){
    game.chapterTrophies.add(mission.chapter);
    if(game.chapterTrophies.size>=16&&!game.achievementUnlocked){game.achievementUnlocked=true;showToast('ACHIEVEMENT UNLOCKED • MANHATTAN, TOGETHER');}
    else showToast(mission.chapter===1?'CHAPTER COMPLETE • FREE ROAM UNLOCKED':`CHAPTER ${chapter} COMPLETE • TROPHY EARNED`);
  }
  updatePauseStats();
  updateModeLocks();
  const chapterThreeLastObjective=previousMission.chapter===3&&mission.chapter===4;
  if(chapterThreeLastObjective)startChapterFourSchoolScene();
}
function createSchoolPresentationRoom(position){
  const room=new THREE.Group();room.position.copy(position);
  const wall=mat(0xc8c3b4,.92),floor=mat(0x756b5a,.86),trim=mat(0x39464a,.68),desk=mat(0x72583f,.72),metal=mat(0x394348,.58,.18),screenFrame=mat(0x26373a,.55),screenMat=new THREE.MeshBasicMaterial({map:(()=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const ctx=canvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,1024,512);grad.addColorStop(0,'#e7e4d7');grad.addColorStop(1,'#c7d5d0');ctx.fillStyle=grad;ctx.fillRect(0,0,1024,512);ctx.fillStyle='#294a4d';ctx.font='700 54px Arial';ctx.fillText('MIDTOWN HIGH  •  SCIENCE SEMINAR',52,100);ctx.fillStyle='#253b4b';ctx.font='700 76px Arial';ctx.fillText('THE CITY IN MOTION',52,230);ctx.fillStyle='#49655f';ctx.font='38px Arial';ctx.fillText('How people, streets & green spaces shape urban heat',52,310);ctx.strokeStyle='#c18942';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(52,360);ctx.lineTo(620,360);ctx.stroke();const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;})(),roughness:1});
  const box=(w,h,d,material,x,y,z)=>{const mesh=meshBox(w,h,d,material,x,y,z);room.add(mesh);return mesh;};
  box(22,.25,23,floor,0,-.08,0);
  box(22,8,.35,wall,0,4,-11.3);box(.35,8,22,wall,-11,4,0);box(.35,8,22,wall,11,4,0);
  box(22,.25,.35,trim,0,7.8,-11.15);
  box(10.2,5.25,.25,screenFrame,0,4.35,-11.05);
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(9.7,4.75),screenMat);screen.position.set(0,4.4,-10.88);room.add(screen);
  // Tall classroom windows, ceiling lights, and rows of desks make the scene read as an occupied school interior.
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){const pane=box(.08,2.7,3.8,new THREE.MeshStandardMaterial({color:0x8db5bd,emissive:0x233d43,emissiveIntensity:.18,transparent:true,opacity:.72}),side*10.77,4.6,-6+i*6);}
    for(const z of [-5,1,7]){
      box(2.4,.16,1.15,desk,side*6.4,2.1,z);box(2.15,.12,1,desk,side*6.4,1.54,z);
      for(const dx of [-.95,.95])for(const dz of [-.4,.4])box(.09,.62,.09,metal,side*6.4+dx,1.78,z+dz);
      box(1.2,.12,.55,trim,side*6.4,1.15,z+1.15);
      for(const dx of [-.48,.48])box(.07,.55,.07,metal,side*6.4+dx, .84,z+1.15);
    }
  }
  for(const x of [-6,-2,2,6]){box(3.2,.12,1.15,new THREE.MeshStandardMaterial({color:0xf4f0dc,emissive:0xe9d49b,emissiveIntensity:.5}),x,7.82,-2);}
  box(4.5,.9,1.1,desk,0,.48,-6.8);box(4.7,.12,1.25,trim,0,.95,-6.8);
  room.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});scene.add(room);return room;
}
function startChapterFourSchoolScene(){
  const overlay=$('school-cinematic'),school=world.school;
  if(!overlay||!school||game.chapterFourScene)return;
  const activeIndex=game.heroIndex,partnerIndex=1-activeIndex;
  const activePosition=game.hero.position.clone(),partnerPosition=game.partner?.position.clone();
  const activeRotation=game.hero.rotation.y,partnerRotation=game.partner?.rotation.y||0;
  const room=createSchoolPresentationRoom(school.position);if(school.mesh)school.mesh.visible=false;
  scene.remove(game.hero);game.hero=makeHumanoid(true,activeIndex,false,0,true);scene.add(game.hero);
  let partner=game.partner;
  if(partner){scene.remove(partner);partner=makeHumanoid(true,partnerIndex,false,0,true);scene.add(partner);game.partner=partner;}
  game.chapterFourScene={elapsed:0,activeIndex,partnerIndex,activePosition,partnerPosition,activeRotation,partnerRotation,room,fade:0};game.paused=true;
  const active=game.hero;active.position.set(school.position.x-1.45,0,school.position.z+1.2);active.rotation.y=-.12;
  if(partner){partner.position.set(school.position.x+1.45,0,school.position.z+.4);partner.rotation.y=.12;partner.visible=true;}
  game.velocity.set(0,0,0);game.swinging=false;game.climb=false;game.grounded=true;
  $('school-cinematic-title').textContent='MIDTOWN HIGH · PRESENTATION';
  $('school-cinematic-copy').textContent='Peter: Ready? Miles: Let’s show them what we found.';
  $('school-cinematic-time').textContent='03:00';overlay.classList.add('show');
  showToast('CHAPTER 04 • FIRST PERIOD');
}
function updateChapterFourSchoolScene(dt){
  const state=game.chapterFourScene;if(!state)return;
  state.elapsed=Math.min(180,state.elapsed+dt);
  const elapsed=state.elapsed,active=game.hero,partner=game.partner;
  const conversations=[
    ['PRESENTATION • MIDTOWN HIGH','Peter: Our project looks at how the city changes its temperature from block to block.'],
    ['THE URBAN HEAT ISLAND','Miles: Dark rooftops hold heat. Trees and shade can make a real difference.'],
    ['A QUESTION FROM THE CLASS','Peter: Great question. We compared the readings from the park and the avenue.'],
    ['TWO DIFFERENT PERSPECTIVES','Miles: The numbers tell one story. The people who live here tell us the rest.'],
    ['WORKING TOGETHER','Peter: We built the map together. Miles: And checked every reading twice.'],
    ['BACK TO THE CLASS','Miles: Thanks. We’ll share the map with the neighborhood after class.']
  ];
  const beat=Math.min(conversations.length-1,Math.floor(elapsed/30));
  $('school-cinematic-title').textContent=conversations[beat][0];$('school-cinematic-copy').textContent=conversations[beat][1];
  const speakerIsMiles=beat===1||beat===3||beat===5;
  for(const [actor,isSpeaker,phase] of [[active,!speakerIsMiles,0],[partner,speakerIsMiles,1]]){
    if(!actor)continue;
    animateActor(actor,game.time+elapsed,.08);
    actor.rotation.y=(actor===active?-.12:.12)+Math.sin(elapsed*.42+phase)*.07;
    actor.position.y=Math.abs(Math.sin(elapsed*1.7+phase))*.018;
    if(actor.userData.leftArm)actor.userData.leftArm.rotation.x=isSpeaker?-.55+Math.sin(elapsed*2.1+phase)*.22:-.08;
    if(actor.userData.rightArm)actor.userData.rightArm.rotation.x=isSpeaker?-1.0+Math.sin(elapsed*2.1+phase)*.32:-.08;
    if(actor.userData.leftLeg)actor.userData.leftLeg.rotation.x=0;if(actor.userData.rightLeg)actor.userData.rightLeg.rotation.x=0;
  }
  const cameraTarget=new THREE.Vector3(game.hero.position.x*.5+(partner?.position.x||0)*.5,4.5,world.school.position.z+13.8);
  camera.position.lerp(cameraTarget,1-Math.pow(.004,dt));camera.lookAt(world.school.position.x,2.6,world.school.position.z-1.2);
  const remaining=Math.ceil(180-elapsed);$('school-cinematic-time').textContent=`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;
  state.fade=elapsed<1.5?Math.min(1,elapsed/1.5):elapsed>178.5?Math.max(0,(180-elapsed)/1.5):1;
  const fade=$('chapter-fade');if(fade)fade.style.opacity=String(state.fade<1?.18*(1-state.fade):0);
  if(elapsed>=180){
    scene.remove(state.room);if(world.school?.mesh)world.school.mesh.visible=true;
    scene.remove(game.hero);game.hero=makeHumanoid(true,state.activeIndex,false,game.bundleIndex);game.hero.position.copy(state.activePosition);game.hero.rotation.y=state.activeRotation;scene.add(game.hero);
    if(game.partner){scene.remove(game.partner);game.partner=makeHumanoid(true,state.partnerIndex,false,0);game.partner.position.copy(state.partnerPosition||state.activePosition);game.partner.rotation.y=state.partnerRotation;scene.add(game.partner);}
    game.chapterFourScene=null;game.paused=false;$('school-cinematic').classList.remove('show');showToast('PRESENTATION COMPLETE • CHAPTER 04 CONTINUES');
  }
}
function advanceChapter(){if(game.paused||!game.missionComplete)return;setObjective(game.objective+1);}
function startCrime(x,z,story=false){
  if(game.combat)return;game.combat=true;game.crimeStory=story;ui['combat-banner'].classList.add('show');ui['activity-name'].textContent='ACTIVE CRIME';
  const activeMobs=world.enemies.filter(enemy=>!enemy.boss).length;
  const mobsToSpawn=Math.max(0,3-activeMobs);
  for(let i=0;i<mobsToSpawn;i++){const m=makeHumanoid(false,0,true);m.position.set(x+(Math.random()-.5)*8,0,z+(Math.random()-.5)*8);scene.add(m);world.enemies.push({mesh:m,hp:3,attack:1+Math.random()*1.5,stun:0,story});}
  const mobCount=world.enemies.filter(enemy=>!enemy.boss).length;
  ui['enemy-count'].textContent=`${mobCount} HOSTILES`;showToast('CRIME REPORTED • STOP THE HOSTILES');
}
function damageEnemy(enemy,amount=1){
  if(enemy.stun>0)return;
  const damage=enemy.boss==='green-goblin'?amount*16:enemy.villain?amount*12:amount;
  enemy.hp-=damage;enemy.stun=.65;
  if(enemy.villain==='venom-final')enemy.hp=Math.max(1,enemy.hp);
  const away=enemy.mesh.position.clone().sub(game.hero.position).setY(0).normalize();
  if(enemy.boss!=='sandman')enemy.mesh.position.addScaledVector(away,enemy.boss==='green-goblin'?.45:2.1);
  if(enemy.boss==='green-goblin'&&enemy.hp>0){$('enemy-count').textContent=`GREEN GOBLIN • ${Math.ceil(enemy.hp)} HP`;}
  if(enemy.boss==='sandman'){enemy.hp=Math.max(1,enemy.hp);showToast('SANDMAN STAGGERS');}
  if(enemy.hp<=0){
    scene.remove(enemy.mesh);world.enemies=world.enemies.filter(e=>e!==enemy);
    if(enemy.boss==='green-goblin'){finishGreenGoblinFight();return;}
    if(enemy.villain){finishVillain(enemy.villain);}
  }
  ui['enemy-count'].textContent=world.enemies.length?`${world.enemies.length} HOSTILES`:'THREAT NEUTRALIZED';
  if(game.combat&&world.enemies.length===0){game.combat=false;ui['combat-banner'].classList.remove('show');game.crimeCount++;$('crimes-stopped').textContent=game.crimeCount;ui['activity-name'].textContent='CITY PATROL';showToast('THREAT NEUTRALIZED • +120 XP');if(game.crimeStory){game.crimeStory=false;setTimeout(()=>setObjective(game.objective+1),900);} }
}
function speakDialogue(text,speaker){
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined')return;
  const line=String(text).replace(/^[^:]+:\\s*/,'').replace(/<[^>]*>/g,'');
  const voice=new SpeechSynthesisUtterance(line);
  voice.rate=.96;voice.pitch=speaker?.includes('MILES')?.88:1;
  speechSynthesis.cancel();speechSynthesis.speak(voice);
}
function dialogue(lines,speaker='PETER'){game.dialogueLines=Array.isArray(lines)?lines:[lines];game.dialogueIndex=0;ui.speaker.textContent=speaker;ui['dialogue-text'].textContent=game.dialogueLines[0];speakDialogue(game.dialogueLines[0],speaker);ui.dialogue.classList.add('visible');game.paused=true;}
function advanceDialogue(){game.dialogueIndex++;if(game.dialogueIndex>=game.dialogueLines.length){ui.dialogue.classList.remove('visible');game.paused=false;if('speechSynthesis'in window)speechSynthesis.cancel();const next=game.dialogueNextObjective;if(game.objective===0&&getStoryMission(game.objective).type==='meet'&&next===1){game.metMiles=true;switchHero(false);showToast('MILES JOINED YOU • YOU ARE NOW PLAYING AS MILES');}game.dialogueNextObjective=null;if(Number.isInteger(next))setObjective(next);return;}ui['dialogue-text'].textContent=game.dialogueLines[game.dialogueIndex];speakDialogue(game.dialogueLines[game.dialogueIndex],ui.speaker.textContent);}
function nearestAnchor(from=game.hero.position,requireAbove=true){let best=null,bestD=88;for(const b of world.buildings){const x=THREE.MathUtils.clamp(from.x,b.x-b.w*.48,b.x+b.w*.48),z=THREE.MathUtils.clamp(from.z,b.z-b.d*.48,b.z+b.d*.48),pt=new THREE.Vector3(x,b.h+1,z),d=pt.distanceTo(from);if(d<bestD&&(!requireAbove||pt.y>from.y+2)){best=pt;bestD=d;}}return best;}
function beginSwing(){if(game.paused||game.chapterFourScene||game.swinging)return;const anchor=nearestAnchor();if(!anchor){showToast('NO BUILDING IN WEB RANGE');return;}game.swinging=true;game.anchor=anchor;game.ropeLength=THREE.MathUtils.clamp(anchor.distanceTo(game.hero.position),15,31);game.grounded=false;game.velocity.y=Math.max(game.velocity.y,2);}
function endSwing(){game.swinging=false;game.anchor=null;ui['power-note'].textContent='READY';}
function webZip(){const anchor=nearestAnchor();if(!anchor)return showToast('NO WEB ANCHOR IN RANGE');const d=anchor.clone().sub(game.hero.position).normalize();game.velocity.addScaledVector(d,27);game.velocity.y+=5;game.grounded=false;game.focus=Math.max(0,game.focus-8);showToast('WEB ZIP');}
function nearestSandmanTank(maxDistance){
  if(game.sandmanFightStarted===null||game.sandmanFinale)return null;
  let nearest=null,distance=maxDistance;
  for(const tank of world.sandmanTanks){if(tank.hit)continue;const d=tank.group.position.distanceTo(game.hero.position);if(d<distance){nearest=tank;distance=d;}}
  return nearest;
}
function showTankWeb(tank){
  const hand=game.hero.localToWorld(new THREE.Vector3(.82,3.2,.15));
  const target=tank.group.position.clone().add(new THREE.Vector3(0,3.2,0));
  game.webLine.visible=true;game.webLine.geometry.setFromPoints([hand,target]);game.webLine.userData.timer=.36;
  game.hero.userData.attackTime=.36;game.hero.userData.rightArm.rotation.z=2.2;game.hero.userData.leftArm.rotation.z=-2.2;
  hitSandmanTank(tank);
}
function hitSandmanTank(tank){
  if(!tank||tank.hit)return false;
  tank.hit=true;tank.group.visible=false;
  game.sandmanFightStarted-=20;
  const sandman=world.enemies.find(enemy=>enemy.boss==='sandman');
  if(sandman)sandman.stun=Math.max(sandman.stun,.9);
  const broken=world.sandmanTanks.filter(item=>item.hit).length;
  showToast(`WATER TANK ${tank.index}/3 SMASHED • SANDMAN WEAKENED • 20s OFF THE FIGHT`);
  $('activity-name').textContent=`SANDMAN • ${broken}/3 TANKS`;return true;
}
function attack(){
  if(game.attackCooldown>0||game.paused)return;game.attackCooldown=.36;
  const tank=nearestSandmanTank(5.2);
  if(tank){hitSandmanTank(tank);game.focus=Math.min(100,game.focus+8);return;}
  const p=game.hero.position;let target=null,dist=5.2;
  for(const e of world.enemies){const d=e.mesh.position.distanceTo(p);if(d<dist){dist=d;target=e;}}
  if(target){damageEnemy(target,1);game.focus=Math.min(100,game.focus+8);showToast('WEB STRIKE');}else{game.hero.userData.attackTime=.22;}
}
function webShoot(){
  if(game.attackCooldown>0||game.paused)return;
  if(game.focus<12){showToast('NOT ENOUGH FOCUS TO WEB SHOOT');return;}
  const tank=nearestSandmanTank(24);
  if(tank){game.focus=Math.max(0,game.focus-12);game.attackCooldown=.55;showTankWeb(tank);return;}
  let target=null,dist=18;
  for(const e of world.enemies){const d=e.mesh.position.distanceTo(game.hero.position);if(d<dist){dist=d;target=e;}}
  if(!target){showToast('NO OPPONENT IN WEB RANGE');return;}
  game.focus=Math.max(0,game.focus-12);game.attackCooldown=.55;game.hero.userData.attackTime=.32;
  game.hero.userData.rightArm.rotation.x=-2.35;
  game.hero.userData.leftArm.rotation.x=-1.8;
  const hand=game.hero.localToWorld(new THREE.Vector3(.82,3.2,.15));
  const targetPoint=target.mesh.position.clone().add(new THREE.Vector3(0,target.boss==='sandman'?6:2.6,0));
  game.webLine.visible=true;
  game.webLine.geometry.setFromPoints([hand,targetPoint]);
  game.webLine.userData.timer=.28;
  target.mesh.position.addScaledVector(game.hero.position.clone().sub(target.mesh.position).setY(0).normalize(),-.12);
  damageEnemy(target,target.boss==='sandman'||target.boss==='green-goblin'?2:1);
  target.stun=Math.max(target.stun,2.4);
  showToast(`WEB SHOT • ${target.boss||'OPPONENT'} STUNNED`);
}
function special(){if(game.specialCooldown>0||game.focus<35)return;game.focus-=35;game.specialCooldown=5;const hero=heroes[game.heroIndex];if(game.heroIndex===1){game.hero.userData.venomTime=1.1;for(const e of [...world.enemies])if(e.mesh.position.distanceTo(game.hero.position)<12)damageEnemy(e,2);showToast('VENOM BURST • SHOCKWAVE');}else{for(const e of [...world.enemies])if(e.mesh.position.distanceTo(game.hero.position)<9)damageEnemy(e,1);game.velocity.y+=8;showToast('FOCUS BURST • ENEMIES WEBBED');}}
function acrobatics(){
  if(game.acrobaticsCooldown>0||game.paused)return;
  if(game.focus<100){showToast(`ACROBATICS NEEDS 100 FOCUS • ${Math.floor(game.focus)}/100`);return;}
  game.focus-=100;game.acrobaticsCooldown=8;game.acrobaticsTime=.9;game.velocity.y=13;game.grounded=false;
  for(const e of [...world.enemies])if(e.mesh.position.distanceTo(game.hero.position)<14)damageEnemy(e,2);
  showToast('ACROBATICS • FULL-FOCUS AERIAL STRIKE');
}
function dodge(){if(game.dodgeTime>0||game.paused)return;game.dodgeTime=.42;const f=game.direction.clone();game.velocity.addScaledVector(f,12);game.velocity.y+=1.4;game.grounded=false;}
function updateActiveHeroUI(){const h=heroes[game.heroIndex];ui['hero-name'].textContent=h.name;ui['hero-suit'].textContent=game.bundleIndex?bundles[game.bundleIndex-1].suit:h.suit;ui['character-avatar'].classList.toggle('miles',game.heroIndex===1);ui['character-avatar'].firstElementChild.textContent=h.initials;ui['power-label'].textContent=h.power;}
function equipBundle(index){game.bundleIndex=index;const old=game.hero,position=old.position.clone(),rotation=old.rotation.y;scene.remove(old);game.hero=makeHumanoid(true,game.heroIndex,false,index);game.hero.position.copy(position);game.hero.rotation.y=rotation;scene.add(game.hero);updateActiveHeroUI();document.querySelectorAll('.bundle-card').forEach(button=>{const selected=Number(button.dataset.bundle)===index;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));});showToast(index?`${bundles[index-1].name} EQUIPPED`:'DEFAULT SUIT EQUIPPED');}
function switchHero(showMessage=true){
  if(game.paused||game.chapterFourScene)return;
  if(!game.metMiles){showToast('MEET MILES BEFORE YOU CAN SWITCH HEROES');return;}
  if(game.heroIndex===0){
    const peter=game.hero, miles=game.partner;
    const position=peter.position.clone(), rotation=peter.rotation.y;
    peter.position.copy(miles.position);peter.rotation.y=miles.rotation.y;
    game.hero=miles;game.partner=peter;
    game.hero.position.copy(position);game.hero.rotation.y=rotation;
  }else{
    const miles=game.hero,peter=game.partner;
    const position=miles.position.clone(),rotation=miles.rotation.y;
    miles.position.copy(peter.position);miles.rotation.y=peter.rotation.y;
    game.hero=peter;game.partner=miles;
    game.hero.position.copy(position);game.hero.rotation.y=rotation;
  }
  game.heroIndex=1-game.heroIndex;updateActiveHeroUI();if(showMessage)showToast(`${heroes[game.heroIndex].name} • SUIT UP`);
}
function interact(){
  if(game.paused||game.chapterFourScene)return;
  const mission=getStoryMission(game.objective),p=game.hero.position;
  const foodStand=(world.foodStands||[]).find(stand=>p.distanceTo(stand.position)<5.2);
  if(foodStand){
    game.focus=Math.min(100,game.focus+18);game.health=Math.min(100,game.health+12);updateHeroUI();
    dialogue([
      `Vendor: Welcome to ${foodStand.name}. Fresh off the cart — what can I get you?`,
      `${heroes[game.heroIndex].name}: Something quick. Manhattan is keeping us busy.`,
      'Vendor: On the house, heroes. Stay safe out there.'
    ],foodStand.name);
    showToast('MEAL ORDERED • FOCUS +18 / HEALTH +12');return;
  }
  if(world.school&&p.distanceTo(world.school.position)<15){
    dialogue(['Miles: Midtown High. Hard to believe we used to worry about pop quizzes.','Peter: Some things are scarier than supervillains. How are your friends doing?','Miles: Good. They are holding down the fort — this is our patrol, not a school-day detour.'],'MIDTOWN HIGH');
    return;
  }
  const nearbyPedestrian=(world.people||[]).find(person=>person.kind==='pedestrian'&&person.mesh.visible&&p.distanceTo(person.mesh.position)<4.2);
  const atMission=!!mission.location&&p.distanceTo(game.marker.position)<10;
  if(mission.type==='crime'&&atMission){showToast(world.enemies.length?'STOP THE HOSTILES FIRST':'AREA CLEAR');return;}
  if(mission.type==='boss'&&atMission){if(game.sandmanFightStarted===null)startSandmanFight();return;}
  if((mission.type==='villain'||mission.type==='villainFinale')&&atMission){startVillainFight(mission);return;}
  if(!atMission){
    if(nearbyPedestrian){
      dialogue(['Resident: Spider-Man! People are talking about how quickly you protect this block.','Resident: The streets feel safer when you are swinging overhead.','Resident: Stay sharp out there — and save a web for the next emergency.'],'MANHATTAN CIVILIAN');
      return;
    }
    showToast('NOTHING TO INTERACT WITH HERE');return;
  }
  const lines={
    meet:['Miles: You made it. The signal bounced off every tower between here and the park.','Peter: Then we start with the source. Keep your comms open.','Miles: Always. And hey — try not to swing through the food carts this time.'],
    relay:['Peter: Relay is secure. This signal is not from any city network.','Miles: Copy that. I will trace it from my end. Whatever it is, we will handle it together.'],
    scan:['Peter: Transmitter scanned. The signal is piggybacking on a much older network.','Miles: I am seeing another fragment up north. Let us grab it before the trail goes cold.'],
    evidence:['Miles: Fragment recovered. It matches the rooftop transmitter, but the encryption is changing.','Peter: Someone is adapting in real time. We need to stay ahead of it.'],
    signal:['Miles: I have the signal. It is coming from a relay near the Financial District.','Peter: That is too far for a local transmitter. Someone wants us to follow it.'],
    device:['Peter: Beacon disabled. It was built to imitate the original signal.','Miles: So this was a decoy. I found another trace — the search is not over.'],
    aftermath:['Witness: The sky went quiet after the attack. Everyone here remembers who shielded the block.','Miles: You do not always need a speech to show people the city is still standing.','Peter: That is exactly why we keep moving.','Witness: Then you have more than neighbors watching your backs.']
  };
  const cinematicLines={
    aftermath:['Witness: We saw the attack from the corner. Then the two Spider-Men climbed up and drew the danger away.','Peter: Is everyone all right?','Witness: Shaken, but safe. This block is still here because you were.','Miles: That is the part we came back to remember.'],
    witness:['Witness: I filmed the rooftops during the attack. The figures moved like they were listening to the city.','Miles: Did you see anything fall toward the park?','Witness: A bright shard. It blinked once near the trees, then vanished into the signal.','Peter: That gives us a place to start.'],
    signal:['Miles: The recovered fragments are repeating a pattern in the old radio band.','Peter: Listen there — three pulses, then a pause.','Miles: It is deliberate. Someone is pointing us toward the next district.','Peter: Then we follow the frequency together.'],
    analyst:['Miles: These logs contain an identity mask hidden under the relay traffic.','Peter: It is not random: the beacon operator used the same cadence at every scene.','Miles: I can separate the mask with one more pass.','Peter: Work fast. If it is a trap, we walk in prepared.'],
    informant:['Shopkeeper: Someone asked for compact relay parts late last night.','Miles: Did they leave a name or a direction?','Shopkeeper: No name. But they carried a red insignia and headed toward the waterfront.','Peter: That narrows the trail. Thanks for speaking up.'],
    resolve:['Miles: The evidence lines up. The trail is moving toward the waterfront.','Peter: Then we divide the search and keep civilians clear.','Miles: And if it is another decoy?','Peter: We meet it on our terms.'],
    street:['Resident: Since the signal arrived, nobody in the neighborhood has slept much.','Peter: Stay indoors after dark and keep to the busy streets.','Miles: We are checking every relay, block by block.','Resident: Good. The people here know help arrives in masks.'],
    debrief:['Miles: We have been through worse, but this feels different.','Peter: It is more coordinated. Every clue is designed to pull us somewhere.','Miles: Then we stop chasing and make them explain the next move.','Peter: One city. One plan.'],
    reveal:['Miles: The latest scan exposed a second marker inside the transmission.','Peter: It is not a city address — it is a villain’s signature.','Miles: Which means the signal was never the whole story.','Peter: And whoever built it knew we would find the clue.']
  };
  game.dialogueNextObjective=game.objective+1;
  if(mission.type==='cinematic')dialogue(cinematicLines[mission.scene]||['Miles: This moment matters. We will carry what we learned into the next objective.','Peter: Stay focused. The city is counting on us.'],'MILES & PETER');
  else if(mission.type==='meet')dialogue(lines.meet);
  else dialogue(lines[mission.type]||['Signal data secured. We have a new lead to follow.'],'MILES & PETER');
}
function updateHeroUI(){const h=heroes[game.heroIndex];ui['health-fill'].style.width=game.health+'%';ui['health-text'].textContent=Math.round(game.health);ui['power-fill'].style.width=game.focus+'%';ui['power-note'].textContent=game.specialCooldown>0?'CHARGING':'READY';}
function updatePauseStats(){
  $('pause-progress').textContent=Math.min(100,Math.round(game.objective/Math.max(1,getStoryMission(game.objective).index)*100))+'%';
  if($('trophy-count'))$('trophy-count').textContent=`${game.chapterTrophies.size} / 16`;
  if($('achievement-status'))$('achievement-status').textContent=game.achievementUnlocked?'UNLOCKED':'LOCKED';
  updateModeLocks();
}
function isChapter19Unlocked(){return getStoryMission(game.objective).chapter>=19;}
function updateModeLocks(){
  const unlocked=isChapter19Unlocked();
  for(const [buttonId,labelId] of [['tutorial-btn','tutorial-lock'],['one-v-one-btn','one-v-one-lock']]){
    const button=$(buttonId),label=$(labelId);if(!button||!label)continue;
    button.disabled=!unlocked;button.setAttribute('aria-disabled',String(!unlocked));
    label.textContent=unlocked?'UNLOCKED':'LOCKED • CHAPTER 19';
  }
}
function openMode(mode){
  if(!isChapter19Unlocked()){showToast('MODE LOCKED • REACH CHAPTER 19');return;}
  modeState.active=mode;game.paused=true;game.joy.x=game.joy.y=0;
  ui['pause-screen'].classList.add('hidden');$('mode-screen').classList.remove('hidden');
  $('mode-kicker').textContent='CHAPTER 19 • TRAINING GROUNDS';
  if(mode==='tutorial'){
    modeState.tutorialStep=0;$('mode-title').textContent='TUTORIAL';
    $('mode-arena').classList.add('tutorial-arena');$('mode-actions').classList.remove('hidden');
    $('peter-score').textContent='YOU';$('miles-score').textContent='GUIDE';
    $('mode-copy').textContent=`STEP 1 / ${tutorialSteps.length} — ${tutorialSteps[0].label}`;
  }else{
    modeState.peter=100;modeState.miles=100;modeState.evading=false;modeState.finished=false;
    $('mode-title').textContent='1V1 DUEL';$('mode-arena').classList.remove('tutorial-arena');$('mode-actions').classList.remove('hidden');
    updateDuelDisplay('Peter vs. Miles. Punch to attack, dodge to evade the next counter, and power to hit hard.');
  }
}
function closeMode(){
  if(!modeState.active)return;
  modeState.active=null;$('mode-screen').classList.add('hidden');
  if(game.started&&!ui['pause-screen'].classList.contains('hidden'))game.paused=true;
  else{ui['pause-screen'].classList.remove('hidden');game.paused=true;updatePauseStats();}
}
function completeTutorialAction(action){
  if(modeState.active!=='tutorial')return;
  const step=tutorialSteps[modeState.tutorialStep];if(!step||step.id!==action)return;
  modeState.tutorialStep++;
  if(modeState.tutorialStep>=tutorialSteps.length){$('mode-copy').textContent='TRAINING COMPLETE — movement and combat basics mastered.';showToast('TUTORIAL COMPLETE');return;}
  const next=tutorialSteps[modeState.tutorialStep];$('mode-copy').textContent=`STEP ${modeState.tutorialStep+1} / ${tutorialSteps.length} — ${next.label}`;
}
function tutorialKeyAction(code){
  if(modeState.active!=='tutorial')return false;
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))completeTutorialAction('move');
  else if(code==='Space')completeTutorialAction('jump');
  else if(code==='KeyJ')completeTutorialAction('punch');
  else if(code==='ShiftLeft'||code==='ShiftRight')completeTutorialAction('dodge');
  else if(code==='KeyX')completeTutorialAction('power');
  return true;
}
function modeAction(action){
  if(modeState.active==='tutorial'){
    if(action==='punch'||action==='dodge'||action==='power')completeTutorialAction(action);
    else showToast('FOLLOW THE CURRENT TRAINING STEP');
    return;
  }
  if(modeState.active!=='duel'||modeState.finished)return;
  if(action==='dodge')modeState.evading=true;
  else if(action==='punch')modeState.miles=Math.max(0,modeState.miles-12);
  else if(action==='power')modeState.miles=Math.max(0,modeState.miles-28);
  if(modeState.miles===0){modeState.finished=true;updateDuelDisplay('PETER WINS — DUEL COMPLETE.');return;}
  if(modeState.evading){modeState.evading=false;updateDuelDisplay(`Miles countered, but you dodged! Peter ${modeState.peter} · Miles ${modeState.miles}.`);}
  else{modeState.peter=Math.max(0,modeState.peter-10);if(modeState.peter===0){modeState.finished=true;updateDuelDisplay('MILES WINS — CLOSE MATCH.');return;}updateDuelDisplay(`Miles countered. Peter ${modeState.peter} · Miles ${modeState.miles}.`);}
}
function updateDuelDisplay(message){
  $('peter-score').textContent=String(modeState.peter);$('miles-score').textContent=String(modeState.miles);$('mode-copy').textContent=message;
}
function replayChapterScene(sceneName){
  if(!sceneName)return;
  closeMap();
  if(!ui['pause-screen'].classList.contains('hidden'))togglePause();
  game.replayScene=sceneName;
  game.dialogueNextObjective=null;
  const lines={
    aftermath:['Witness: We saw the attack from the corner. Then the two Spider-Men climbed up and drew the danger away.','Peter: Is everyone all right?','Witness: Shaken, but safe. This block is still here because you were.','Miles: That is the part we came back to remember.'],
    witness:['Witness: I filmed the rooftops during the attack. The figures moved like they were listening to the city.','Miles: Did you see anything fall toward the park?','Witness: A bright shard. It blinked once near the trees, then vanished into the signal.','Peter: That gives us a place to start.'],
    signal:['Miles: The recovered fragments are repeating a pattern in the old radio band.','Peter: Listen there — three pulses, then a pause.','Miles: It is deliberate. Someone is pointing us toward the next district.','Peter: Then we follow the frequency together.'],
    analyst:['Miles: These logs contain an identity mask hidden under the relay traffic.','Peter: It is not random: the beacon operator used the same cadence at every scene.','Miles: I can separate the mask with one more pass.','Peter: Work fast. If it is a trap, we walk in prepared.'],
    informant:['Shopkeeper: Someone asked for compact relay parts late last night.','Miles: Did they leave a name or a direction?','Shopkeeper: No name. But they carried a red insignia and headed toward the waterfront.','Peter: That narrows the trail. Thanks for speaking up.'],
    resolve:['Miles: The evidence lines up. The trail is moving toward the waterfront.','Peter: Then we divide the search and keep civilians clear.','Miles: And if it is another decoy?','Peter: We meet it on our terms.'],
    street:['Resident: Since the signal arrived, nobody in the neighborhood has slept much.','Peter: Stay indoors after dark and keep to the busy streets.','Miles: We are checking every relay, block by block.','Resident: Good. The people here know help arrives in masks.'],
    debrief:['Miles: We have been through worse, but this feels different.','Peter: It is more coordinated. Every clue is designed to pull us somewhere.','Miles: Then we stop chasing and make them explain the next move.','Peter: One city. One plan.'],
    reveal:['Miles: The latest scan exposed a second marker inside the transmission.','Peter: It is not a city address — it is a villain’s signature.','Miles: Which means the signal was never the whole story.','Peter: And whoever built it knew we would find the clue.']
  }[sceneName]||['Miles: Replay saved.','Peter: Remember every detail before the next move.'];
  dialogue(lines,'CHAPTER SCENE');
}
function renderChapterReplayList(){
  const list=$('chapter-replay-list');if(!list)return;
  const scenes=storyMissions.filter(item=>item.type==='cinematic');
  list.innerHTML=scenes.map((item,i)=>`<button type="button" data-replay="${item.scene}">CHAPTER ${String(item.chapter).padStart(2,'0')} · ${item.title.replace(/<br>/g,' ')} <b>▶</b></button>`).join('');
  list.querySelectorAll('[data-replay]').forEach(button=>button.addEventListener('click',()=>replayChapterScene(button.dataset.replay)));
}
function triggerAction(action,down=true){if(!game.started||game.paused)return;if(action==='web'){if(down)beginSwing();else endSwing();}else if(down){if(action==='jump')jump();if(action==='climb')climb();if(action==='attack')attack();if(action==='webshoot')webShoot();if(action==='dodge')dodge();if(action==='special')special();if(action==='acrobatics')acrobatics();if(action==='switch')switchHero();if(action==='camera')flipCameraView();}}
function jump(){if(game.grounded){game.velocity.y=9.5;game.grounded=false;game.jumpTime=0;}else if(game.swinging){endSwing();game.velocity.y=Math.max(game.velocity.y,9);game.velocity.addScaledVector(game.direction,4);}}
function climb(){
  const hero=game.hero;
  let wall=null,wallDistance=1.15;
  for(const b of world.buildings){
    const dx=Math.abs(hero.position.x-b.x)-b.w/2;
    const dz=Math.abs(hero.position.z-b.z)-b.d/2;
    const besideFace=(dx>=-1&&dx<wallDistance)&&Math.abs(hero.position.z-b.z)<=b.d/2+.9;
    const endFace=(dz>=-1&&dz<wallDistance)&&Math.abs(hero.position.x-b.x)<=b.w/2+.9;
    if((besideFace||endFace)&&hero.position.y<b.h){wall=b;break;}
  }
  if(!wall){showToast('MOVE AGAINST A WALL TO CLIMB');game.climb=false;return;}
  game.climb=!game.climb;
  if(game.climb){game.grounded=false;game.swinging=false;showToast('WALL CLIMB ACTIVE • USE W/S');}
  else showToast('WALL CLIMB RELEASED');
}

let cameraYaw=0,cameraPitch=.12,dragging=false,lastPointer={x:0,y:0};game.direction=new THREE.Vector3(0,0,-1);let minimapTick=0;
function flipCameraView(){
  cameraYaw=Math.atan2(Math.sin(cameraYaw+Math.PI),Math.cos(cameraYaw+Math.PI));
  const hero=game.hero;camera.position.set(hero.position.x-Math.sin(cameraYaw)*7.8,hero.position.y+4+cameraPitch*10,hero.position.z+Math.cos(cameraYaw)*7.8);
  camera.lookAt(hero.position.x,hero.position.y+1.5,hero.position.z);showToast('CAMERA TURNED AROUND • PRESS V TO SWITCH BACK');
}
function makeGreenGoblin(position){
  const goblin=makeHumanoid(false,0,false,3);
  goblin.scale.set(1.18,1.55,1.18);
  goblin.position.copy(position);
  goblin.traverse(o=>{if(o.isMesh&&o.material)o.material.color?.setHex(0x6a9a39);});
  const armorMat=mat(0x7e1e42,.82,.08);
  if(goblin.userData.torso){goblin.userData.torso.material=armorMat;goblin.userData.torso.scale.set(1.12,1.05,.82);}
  const maskMat=mat(0xd9b45d,.9,.04);
  const mask=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),maskMat);
  mask.name='green-goblin-mask';mask.position.set(0,2.52,.02);mask.scale.set(1.08,.82,.9);goblin.add(mask);
  for(const side of [-1,1]){const fin=new THREE.Mesh(new THREE.ConeGeometry(.11,.52,7),armorMat);fin.position.set(side*.24,2.78,.02);fin.rotation.z=side*.22;goblin.add(fin);}
  goblin.userData.goblinHp=400;goblin.userData.speed=26;
  goblin.userData.glideCooldown=5;goblin.userData.glideTime=0;
  scene.add(goblin);world.enemies.push({mesh:goblin,hp:400,attack:10,stun:0,story:false,boss:'green-goblin'});
  game.greenGoblin=goblin;return goblin;
}
function startGreenGoblinFight(){
  if(game.greenGoblin?.parent||game.paused)return;
  if(!game.metMiles){showToast('MEET MILES FIRST');return;}
  const mission=getStoryMission(game.objective);
  if(!isGreenGoblinGate(mission)){showToast('GREEN GOBLIN IS NOT ACTIVE HERE');return;}
  game.goblinFightChapter=mission.chapter;
  const p=game.hero.position.clone();
  const facing=new THREE.Vector3(Math.sin(game.hero.rotation.y),0,Math.cos(game.hero.rotation.y));
  const backgroundPosition=p.clone().addScaledVector(facing,22);
  makeGreenGoblin(backgroundPosition);
  game.combat=true;game.crimeStory=false;game.villainSequence=true;
  game.goblinArenaCenter=backgroundPosition.clone();
  game.goblinFightStarted=game.time;
  game.goblinFightDuration=600;
  game.milesKnockedOut=false;
  $('combat-banner').classList.add('show');$('activity-name').textContent='GREEN GOBLIN • 10 MINUTES';$('enemy-count').textContent='GREEN GOBLIN • 400 HP';
  if(game.partner)game.partner.userData.attackTime=.35;
  dialogue(['Peter: Green Goblin! Miles, take the rooftops!','Miles: I’ve got his escape routes. Stay close!','Green Goblin: Spider-Men… the city will watch you fall.'],'PETER & MILES');
}
function knockOutMiles(){
  if(game.milesKnockedOut)return;
  game.milesKnockedOut=true;
  if(game.heroIndex===1)switchHero(false);
  if(game.partner){
    game.partner.userData.knockedOut=true;
    game.partner.rotation.z=Math.PI*.5;
    game.partner.position.add(new THREE.Vector3(0,-.25,0));
  }
  showToast('MILES IS DOWN • PETER HAS TO FINISH THE FIGHT');
  dialogue(['Miles: Gah—Peter…!','Peter: Miles! Stay down. I’ve got this.','Green Goblin: One Spider-Man is still one too many.'],'PETER & MILES');
}
function finishGreenGoblinFight(){
  game.greenGoblin=null;game.combat=false;game.villainSequence=false;
  game.goblinFightStarted=null;game.goblinFightDuration=0;
  $('combat-banner').classList.remove('show');$('enemy-count').textContent='ENCOUNTER COMPLETE';$('activity-name').textContent='CITY PATROL';
  showToast('GREEN GOBLIN ESCAPES INTO THE SKY');
  game.goblinFightChapter=null;
  dialogue(['Peter: He is gone—for now. Miles, can you hear me?','Miles: I’m still with you. We need to be ready for the next attack.'],'PETER & MILES');
}
function createVillain(villainId,position){
  const isVenom=villainId.startsWith('venom');
  const boss=makeHumanoid(false,0,false,isVenom?2:3);
  boss.scale.set(isVenom?1.38:1.2,isVenom?1.62:1.34,isVenom?1.32:1.2);
  boss.position.copy(position);
  boss.traverse(object=>{if(!object.isMesh)return;object.castShadow=true;if(object.material?.color)object.material.color.setHex(isVenom?0x080a0e:0x26433d);});
  const torso=boss.userData.torso;
  if(torso)torso.material=mat(isVenom?0x07090d:0x28483e,.46,.12);
  const accent=mat(isVenom?0xe7e6dd:0x8dbb45,.36,.12);
  if(isVenom){
    const grin=new THREE.Mesh(new THREE.BoxGeometry(.4,.1,.035),accent);grin.position.set(0,2.13,.275);boss.add(grin);
    for(let i=-2;i<=2;i++){const tooth=new THREE.Mesh(new THREE.ConeGeometry(.035,.1,5),mat(0xf5f2dc,.3));tooth.position.set(i*.07,2.12,.3);tooth.rotation.z=Math.PI;boss.add(tooth);}
    for(const side of [-1,1]){
      const tendril=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.72,4,7),mat(0x15191e,.5));tendril.position.set(side*.68,1.63,-.18);tendril.rotation.z=side*.65;boss.add(tendril);
    }
  }else{
    const harness=mat(0x171d1e,.48,.52);
    const tentacles=[];
    for(let i=0;i<4;i++){
      const side=i%2===0?-1:1,high=i<2?1.9:1.45;
      const pivot=new THREE.Group();pivot.position.set(side*.48,high,-.12);boss.add(pivot);
      const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.95,5,8),harness);upper.position.set(side*.47,.45,-.03);upper.rotation.z=side*-.58;pivot.add(upper);
      const lower=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.9,5,8),harness);lower.position.set(side*.78,.95,-.03);lower.rotation.z=side*.38;pivot.add(lower);
      const claw=new THREE.Mesh(new THREE.ConeGeometry(.15,.43,6),accent);claw.position.set(side*.96,1.48,-.03);claw.rotation.z=side*.7;pivot.add(claw);
      tentacles.push(pivot);
    }
    boss.userData.tentacles=tentacles;
    const visor=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.04),accent);visor.position.set(0,2.37,.27);boss.add(visor);
  }
  scene.add(boss);
  const hp=villainId==='venom-final'?9999:360;
  const enemy={mesh:boss,hp,attack:3.2,stun:0,villain:villainId,attackWindup:0,attackCooldown:2.4,baseY:0};
  world.enemies.push(enemy);return enemy;
}
function startVillainFight(mission){
  if(game.villainSequence||!mission?.villain)return;
  if(!game.metMiles){showToast('MEET MILES FIRST');return;}
  game.villainSequence=true;game.villainFinale=mission.type==='villainFinale';
  game.villainFightStarted=game.time;game.villainFightDuration=game.villainFinale?48:0;
  game.villainMission=mission;
  const center=new THREE.Vector3(mission.location[0],0,mission.location[1]);
  const toward=game.hero.position.clone().sub(center).setY(0).normalize();
  if(toward.lengthSq()<.01)toward.set(0,0,1);
  const spawn=center.addScaledVector(toward,12);
  const enemy=createVillain(mission.villain,spawn);
  enemy.mesh.rotation.y=Math.atan2(game.hero.position.x-spawn.x,game.hero.position.z-spawn.z);
  game.villainArenaCenter=spawn.clone();game.combat=true;game.crimeStory=false;
  ui['combat-banner'].classList.add('show');
  $('activity-name').textContent=game.villainFinale?'VENOM • HOLD YOUR GROUND':mission.villain==='doc-ock'?'DOCTOR OCTOPUS':'VENOM';
  $('enemy-count').textContent=game.villainFinale?'VENOM • FINAL ENCOUNTER':'VILLAIN • 360 HP';
  const opening=mission.villain==='doc-ock'
    ?['Peter: Otto! This ends now.','Doctor Octopus: You still think this is about you, Spider-Man?','Miles: We can take him together.']
    :game.villainFinale
      ?['Peter: Venom. This is the last time you hurt anyone.','Venom: Both Spider-Men. Both mine.','Miles: Peter—watch the tendrils! Survive this!']
      :['Peter: Venom! Get away from the city.','Venom: We are right where we belong.','Miles: Keep moving—those tendrils can reach across the whole street!'];
  dialogue(opening,'PETER & MILES');
  showToast(game.villainFinale?'FINAL BATTLE • SURVIVE VENOM’S ONSLAUGHT':'VILLAIN ENCOUNTER • FIGHT AND DODGE');
}
function finishVillain(villainId){
  if(!game.villainSequence)return;
  const finale=game.villainFinale;
  world.enemies=world.enemies.filter(enemy=>{
    if(enemy.villain!==villainId)return true;
    if(enemy.mesh?.parent)scene.remove(enemy.mesh);
    return false;
  });
  game.combat=false;game.villainSequence=false;game.villainFinale=false;
  game.villainFightStarted=null;game.villainFightDuration=0;game.villainMission=null;
  ui['combat-banner'].classList.remove('show');$('activity-name').textContent='CITY PATROL';
  if(finale){
    const active=game.hero,partner=game.partner;
    active.userData.knockedOut=true;active.rotation.z=Math.PI*.48;
    if(partner?.parent){partner.visible=true;partner.userData.knockedOut=true;partner.rotation.z=-Math.PI*.48;}
    game.health=Math.max(1,game.health);$('enemy-count').textContent='BOTH SPIDER-MEN DOWN';
    showToast('VENOM DEFEATS BOTH SPIDER-MEN');
    dialogue(['Venom: The city is ours. You both should have stayed down.','Peter: Miles… we have to get back up.','Miles: Together. We always get back up.'],'PETER & MILES');
  }else{
    $('enemy-count').textContent='VILLAIN DEFEATED';showToast(`${villainId==='doc-ock'?'DOCTOR OCTOPUS':'VENOM'} DEFEATED`);
    dialogue(villainId==='doc-ock'
      ?['Peter: Otto, it is over.','Doctor Octopus: You have no idea what comes next.','Miles: He is contained. Let’s keep moving.']
      :['Peter: Venom is down. Check the area for anyone hurt.','Miles: I’m on it. We make a good team.'],'PETER & MILES');
    const finished=game.objective;
    game.dialogueNextObjective=finished+1;
  }
}
function bindUI(){
  $('start-btn').addEventListener('click',()=>{if(game.introCinematic)return;game.started=true;ui['menu-screen'].classList.add('dismiss');setTimeout(()=>ui['menu-screen'].classList.add('hidden'),650);showToast('WELCOME TO MANHATTAN • YOUR CITY IS OPEN');});
  $('fake-price-btn').addEventListener('click',()=>showToast('AHH I GOT YOU BOY 😝'));
  document.querySelectorAll('.bundle-card').forEach(button=>button.addEventListener('click',()=>equipBundle(Number(button.dataset.bundle))));
  $('web-shoot-btn').addEventListener('click',webShoot);
  $('pause-btn').addEventListener('click',togglePause);$('resume-btn').addEventListener('click',togglePause);$('map-toggle').addEventListener('click',openMap);$('map-close').addEventListener('click',closeMap);$('replay-scenes-btn')?.addEventListener('click',()=>{togglePause();openMap();renderChapterReplayList();});$('switch-btn').addEventListener('click',switchHero);$('dialogue-next').addEventListener('click',advanceDialogue);ui['interaction-prompt'].addEventListener('click',interact);ui['next-chapter'].addEventListener('click',advanceChapter);$('get-ready').addEventListener('click',()=>{startGreenGoblinFight();});
  $('tutorial-btn')?.addEventListener('click',()=>openMode('tutorial'));
  $('one-v-one-btn')?.addEventListener('click',()=>openMode('duel'));
  $('mode-close')?.addEventListener('click',closeMode);
  $('mode-punch')?.addEventListener('click',()=>modeAction('punch'));
  $('mode-dodge')?.addEventListener('click',()=>modeAction('dodge'));
  $('mode-power')?.addEventListener('click',()=>modeAction('power'));
  window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();game.input[e.code]=true;if(e.repeat)return;
    if(e.code==='Escape'){if(modeState.active){closeMode();return;}if(!ui['map-screen'].classList.contains('hidden'))closeMap();else togglePause();return;}
    if(modeState.active){tutorialKeyAction(e.code);return;}
    if(game.paused||game.chapterFourScene)return;
    if(e.code==='KeyE')interact();if(e.code==='KeyQ')switchHero();if(e.code==='KeyF')webZip();if(e.code==='KeyG')webShoot();if(e.code==='KeyJ')attack();if(e.code==='KeyX')special();if(e.code==='KeyK')acrobatics();if(e.code==='KeyV')flipCameraView();if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();if(e.code==='Space')jump();if(e.code==='KeyC')climb();
  });
  window.addEventListener('keyup',e=>{game.input[e.code]=false;if(e.code==='KeyR')endSwing();});
  ui.game.addEventListener('pointerdown',e=>{if(e.button===0&&game.started){beginSwing();ui.game.setPointerCapture?.(e.pointerId);}if(e.button===2){dragging=true;lastPointer={x:e.clientX,y:e.clientY};}});
  window.addEventListener('pointerup',e=>{if(e.button===0)endSwing();if(e.button===2)dragging=false;});
  window.addEventListener('pointermove',e=>{if(dragging){cameraYaw-= (e.clientX-lastPointer.x)*.004;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-lastPointer.y)*.002,-.15,.42);lastPointer={x:e.clientX,y:e.clientY};}});
  window.addEventListener('contextmenu',e=>e.preventDefault());
  document.querySelectorAll('.touch-actions button').forEach(button=>{const action=button.dataset.action;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);triggerAction(action,true);});button.addEventListener('pointerup',e=>{e.preventDefault();if(action==='web')triggerAction(action,false);});button.addEventListener('pointercancel',()=>{if(action==='web')triggerAction(action,false);});});
  const joy=$('joystick'),knob=$('joy-knob');let joyPointer=null;
  joy.addEventListener('pointerdown',e=>{if(joyPointer!==null)return;e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture?.(joyPointer);moveJoy(e);});
  window.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveJoy(e);},{passive:false});
  function endJoy(e){if(e.pointerId!==joyPointer)return;joyPointer=null;game.joy.x=game.joy.y=0;knob.style.transform='translate(-50%,-50%)';}
  window.addEventListener('pointerup',endJoy);window.addEventListener('pointercancel',endJoy);joy.addEventListener('lostpointercapture',e=>endJoy(e));
  function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.min(35,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);game.joy.x=Math.cos(a)*len/35;game.joy.y=-Math.sin(a)*len/35;knob.style.transform=`translate(calc(-50% + ${game.joy.x*30}px),calc(-50% - ${game.joy.y*30}px))`;}
}
function togglePause(){if(!game.started||game.chapterFourScene)return;if(ui.dialogue.classList.contains('visible'))return;game.paused=!game.paused;ui['pause-screen'].classList.toggle('hidden',!game.paused);updatePauseStats();}
function openMap(){if(!game.started||game.chapterFourScene)return;game.mapWasPaused=game.paused;game.paused=true;ui['map-screen'].classList.remove('hidden');drawMap($('big-map'),true);}
function closeMap(){ui['map-screen'].classList.add('hidden');if(!ui['pause-screen'].classList.contains('hidden'))game.paused=true;else game.paused=!!game.mapWasPaused;}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
function inputVector(){let x=(game.input.KeyD?1:0)-(game.input.KeyA?1:0)+game.joy.x,z=(game.input.KeyS?1:0)-(game.input.KeyW?1:0)+game.joy.y;const v=new THREE.Vector3(x,0,z);if(v.length()>1)v.normalize();return v;}
function updateHero(dt){
  const hero=game.hero,prev=hero.position.clone(),raw=game.sandmanFinale?new THREE.Vector3():inputVector();const forward=new THREE.Vector3(Math.sin(cameraYaw),0,-Math.cos(cameraYaw)),right=new THREE.Vector3(Math.cos(cameraYaw),0,Math.sin(cameraYaw));const move=right.multiplyScalar(raw.x).addScaledVector(forward,-raw.z);if(move.lengthSq()>0)move.normalize();
  if(move.lengthSq()>.01){game.direction.lerp(move,.18).normalize();hero.rotation.y=Math.atan2(game.direction.x,game.direction.z);}
  const sprint=game.input.ShiftLeft||game.input.ShiftRight;const topSpeed=game.swinging?29:(sprint?15:8.5);
  if(game.swinging&&game.anchor){game.velocity.y-=17*dt;game.velocity.addScaledVector(game.direction,(10+(raw.length()?8:0))*dt);game.velocity.x*=.997;game.velocity.z*=.997;const rope=game.anchor.clone().sub(hero.position),dist=rope.length(),ropeLen=Math.max(15,Math.min(31,game.ropeLength||dist));if(dist>ropeLen){const n=rope.normalize(),out=game.velocity.dot(n);if(out<0)game.velocity.addScaledVector(n,-out);hero.position.addScaledVector(n,dist-ropeLen);}
    hero.position.addScaledVector(game.velocity,dt);if(hero.position.y<1.6){hero.position.y=1.6;game.velocity.y=Math.max(2,Math.abs(game.velocity.y)*.65);}if(game.anchor.distanceTo(hero.position)>75)endSwing();
  }else{
    if(game.climb){
      const climbInput=(game.input.KeyW||raw.z<-.2?-1:0)+(game.input.KeyS||raw.z>.2?1:0);
      hero.position.y=THREE.MathUtils.clamp(hero.position.y-climbInput*dt*4.5,0,115);
      game.velocity.set(0,0,0);game.grounded=false;

      let climbedWall=null;
      for(const b of world.buildings){
        const dx=Math.abs(hero.position.x-b.x)-b.w/2;
        const dz=Math.abs(hero.position.z-b.z)-b.d/2;
        const besideFace=(dx>=-1&&dx<1.15)&&Math.abs(hero.position.z-b.z)<=b.d/2+.9;
        const endFace=(dz>=-1&&dz<1.15)&&Math.abs(hero.position.x-b.x)<=b.w/2+.9;
        if(besideFace||endFace){climbedWall=b;break;}
      }
      if(climbedWall){
        if(hero.position.y>=climbedWall.h-.8){
          hero.position.y=climbedWall.h+1;
          game.climb=false;game.grounded=true;game.velocity.set(0,0,0);
          showToast('ROOFTOP REACHED');
        }else if(hero.position.y<=.15){
          game.climb=false;game.grounded=true;
        }
      }else{
        game.climb=false;showToast('WALL CLIMB RELEASED');
      }
    }else{
      game.velocity.x*=Math.pow(.08,dt);game.velocity.z*=Math.pow(.08,dt);game.velocity.addScaledVector(move,(sprint?31:23)*dt);const horizontal=Math.hypot(game.velocity.x,game.velocity.z);if(horizontal>topSpeed){game.velocity.x*=topSpeed/horizontal;game.velocity.z*=topSpeed/horizontal;}
    }
    const previousY=hero.position.y;
    game.velocity.y-=24*dt;
    hero.position.addScaledVector(game.velocity,dt);
    let landingY=0;
    if(game.velocity.y<=0){
      for(const b of world.buildings){
        const roofY=b.h+1;
        const onRoof=Math.abs(hero.position.x-b.x)<=b.w/2+.7&&Math.abs(hero.position.z-b.z)<=b.d/2+.7;
        const crossedRoof=previousY>=roofY-.12&&hero.position.y<=roofY;
        const stayedOnRoof=game.grounded&&Math.abs(previousY-roofY)<.16&&hero.position.y<=roofY+.08;
        if(onRoof&&(crossedRoof||stayedOnRoof))landingY=Math.max(landingY,roofY);
      }
    }
    if(hero.position.y<=landingY){hero.position.y=landingY;game.velocity.y=0;game.grounded=true;}else game.grounded=false;
  }
  hero.position.x=THREE.MathUtils.clamp(hero.position.x,-CITY+5,CITY+3);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-CITY+5,CITY-5);
  for(const b of world.buildings){
    if(hero.position.y>b.h-1)continue;
    const collides=(x,z)=>Math.abs(x-b.x)<b.w/2+.6&&Math.abs(z-b.z)<b.d/2+.6;
    if(!collides(hero.position.x,hero.position.z))continue;

    // Resolve X and Z separately so the hero can slide along a building face.
    hero.position.copy(prev);
    const proposedX=prev.x+game.velocity.x*dt;
    if(!collides(proposedX,prev.z))hero.position.x=proposedX;
    else game.velocity.x*=-.22;

    const proposedZ=prev.z+game.velocity.z*dt;
    if(!collides(hero.position.x,proposedZ))hero.position.z=proposedZ;
    else game.velocity.z*=-.22;
    break;
  }
  if(game.sandmanFinale&&game.sandmanHeroStage){hero.position.copy(game.sandmanHeroStage);game.velocity.set(0,0,0);game.grounded=true;}
  if(hero.position.y>115){hero.position.y=115;game.velocity.y=0;}
  animateHero(dt,raw.length()>0||game.swinging);
  if(game.attackCooldown>0)game.attackCooldown-=dt;if(game.specialCooldown>0)game.specialCooldown-=dt;if(game.dodgeTime>0)game.dodgeTime-=dt;
  const target=new THREE.Vector3(hero.position.x-Math.sin(cameraYaw)*7.8,hero.position.y+4.0+cameraPitch*10,hero.position.z+Math.cos(cameraYaw)*7.8);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(hero.position.x,hero.position.y+1.5,hero.position.z);
}
function animateHero(dt,moving){const h=game.hero;h.userData.anim=(h.userData.anim||0)+dt*(moving?9:2.1);const t=h.userData.anim,amp=moving?.55:.035;
  h.rotation.z*=.88;
  for(const [limb,phase] of [[h.userData.leftArm,Math.PI],[h.userData.rightArm,0],[h.userData.leftLeg,0],[h.userData.rightLeg,Math.PI]])if(limb){limb.rotation.x=moving?Math.sin(t+phase)*amp:0;limb.rotation.z*=.88;}
  if(game.swinging){h.userData.leftArm.rotation.x=-2.2;h.userData.rightArm.rotation.x=-2.2;}
  if(h.userData.attackTime>0){h.userData.attackTime-=dt;h.userData.rightArm.rotation.x=-2.35;h.userData.leftArm.rotation.x=-1.8;}
  if(game.dodgeTime>0){const progress=Math.min(1,(.42-game.dodgeTime)/.42);h.rotation.z=Math.sin(progress*Math.PI)*-1.25;h.userData.leftArm.rotation.x=-2.15;h.userData.rightArm.rotation.x=-2.15;h.userData.leftLeg.rotation.x=.75;h.userData.rightLeg.rotation.x=-.75;}
  else if(!game.grounded&&!game.swinging&&game.jumpTime<.9){game.jumpTime+=dt;const flip=Math.sin(Math.min(game.jumpTime/.9,1)*Math.PI*2);h.rotation.z+=flip*.035;h.userData.leftArm.rotation.x=-2.05;h.userData.rightArm.rotation.x=-2.05;h.userData.leftLeg.rotation.x=.35;h.userData.rightLeg.rotation.x=-.35;}
  if(h.userData.venomTime>0){h.userData.venomTime-=dt;h.traverse(o=>{if(o.isMesh&&o.material.emissive)o.material.emissive.setHex(0x291008);});}
}
function updatePartnerMovement(partner,follow,dt){
  const gap=follow.distanceTo(partner.position);
  if(gap>3){const to=follow.sub(partner.position).setY(0);if(to.length()>0){to.normalize();partner.position.addScaledVector(to,Math.min(gap-1.8,dt*7));partner.rotation.y=Math.atan2(to.x,to.z);}}
  animateActor(partner,game.time,1);
}
function updatePartnerSwing(partner,dt){
  const travel=new THREE.Vector3(game.velocity.x,0,game.velocity.z);
  if(travel.lengthSq()<.5)travel.set(Math.sin(game.hero.rotation.y),0,Math.cos(game.hero.rotation.y));
  travel.normalize();
  const target=game.hero.position.clone().addScaledVector(travel,7.5);
  target.y+=2.2+Math.sin(game.time*5)*.35;
  target.x=THREE.MathUtils.clamp(target.x,-CITY+5,CITY+3);
  target.z=THREE.MathUtils.clamp(target.z,-CITY+5,CITY-5);
  partner.position.lerp(target,1-Math.pow(.002,dt));
  partner.rotation.y=Math.atan2(travel.x,travel.z);
  animateActor(partner,game.time,1.8);
  if(partner.userData.leftArm)partner.userData.leftArm.rotation.x=-2.2;
  if(partner.userData.rightArm)partner.userData.rightArm.rotation.x=-2.2;
  if(partner.userData.leftLeg)partner.userData.leftLeg.rotation.x=.45;
  if(partner.userData.rightLeg)partner.userData.rightLeg.rotation.x=-.45;
  const anchor=nearestAnchor(partner.position,false);
  if(anchor){game.partnerWebLine.visible=true;game.partnerWebLine.geometry.setFromPoints([partner.position.clone().add(new THREE.Vector3(0,2.1,0)),anchor]);}
  else game.partnerWebLine.visible=false;
}
function updateWorld(dt){
  game.time+=dt;
  if(game.sandmanRevealRemaining>0){game.sandmanRevealRemaining=Math.max(0,game.sandmanRevealRemaining-dt);if(game.sandmanRevealRemaining===0&&world.sandmanBackdrop)world.sandmanBackdrop.visible=false;}
  if(game.villainSequence&&game.villainFinale&&Number.isFinite(game.villainFightStarted)){
    const elapsed=Math.max(0,game.time-game.villainFightStarted);
    const remaining=Math.max(0,game.villainFightDuration-elapsed);
    $('enemy-count').textContent=`VENOM • SURVIVE ${Math.ceil(remaining)}s`;
    if(remaining<=0){finishVillain('venom-final');}
  }
  if(game.sandmanFightStarted!==null&&!game.sandmanFinale){
    const elapsed=Math.max(0,game.time-game.sandmanFightStarted),remaining=Math.max(0,game.sandmanFightDuration-elapsed);
    $('enemy-count').textContent=`SANDMAN • ${Math.floor(remaining/60)}:${String(Math.floor(remaining%60)).padStart(2,'0')}`;
    if(remaining<=0)beginSandmanFinale();
  }
  game.marker.userData.glyph.rotation.y+=dt*1.1;game.marker.userData.glyph.position.y=17+Math.sin(game.time*2)*.5;
  const partner=game.partner;
  if(partner?.parent&&game.metMiles&&!game.milesKnockedOut&&!game.sandmanFinale){
    if(!game.swinging){
      game.partnerWebLine.visible=false;
      const sideOffset=new THREE.Vector3(Math.cos(game.hero.rotation.y)*2.4,0,-Math.sin(game.hero.rotation.y)*2.4);
      const follow=game.hero.position.clone().add(sideOffset);
      updatePartnerMovement(partner,follow,dt);
    }
    if(world.enemies.length){
      let nearest=null,best=9;
      for(const e of world.enemies){const d=e.mesh.position.distanceTo(partner.position);if(d<best){best=d;nearest=e;}}
      if(nearest){partner.rotation.y=Math.atan2(nearest.mesh.position.x-partner.position.x,nearest.mesh.position.z-partner.position.z);partner.userData.attackTime=.12;if(!partner.userData.partnerCooldown||partner.userData.partnerCooldown<=0){partner.userData.partnerCooldown=1.05;damageEnemy(nearest,1);partner.userData.rightArm.rotation.x=-2.2;}}
    }
    if(partner.userData.partnerCooldown>0)partner.userData.partnerCooldown-=dt;
    partner.userData.rightArm.rotation.x*=partner.userData.partnerCooldown>0?1:.9;
    if(game.swinging)updatePartnerSwing(partner,dt);
  }
  for(const p of world.people){if(p.kind==='companion'){continue;}p.phase+=dt*p.speed*.22;
    const spread=p.kind==='pedestrian'?2.8:1.8;
    const previousX=p.mesh.position.x,previousZ=p.mesh.position.z;
    let wanderX=p.home.x+Math.sin(p.phase)*spread;
    let wanderZ=p.home.z+Math.cos(p.phase)*spread;
    if(world.sandmanBackdrop?.visible&&p.kind==='pedestrian'){
      const sandman=world.sandmanBackdrop.position;
      const dx=p.mesh.position.x-sandman.x,dz=p.mesh.position.z-sandman.z;
      const danger=Math.hypot(dx,dz);
      if(danger<34&&danger>.1){
        const flee=34/danger;
        wanderX=p.mesh.position.x+(dx/danger)*dt*13*flee;
        wanderZ=p.mesh.position.z+(dz/danger)*dt*13*flee;
        p.mesh.rotation.y=Math.atan2(dx,dz);
        p.fleeing=true;
      }else p.fleeing=false;
    }else p.fleeing=false;
    p.mesh.position.x=THREE.MathUtils.clamp(wanderX,-CITY+4,CITY-4);
    p.mesh.position.z=THREE.MathUtils.clamp(wanderZ,-CITY+4,CITY-4);
    const facingX=p.mesh.position.x-previousX,facingZ=p.mesh.position.z-previousZ;
    if(Math.hypot(facingX,facingZ)>.0001)p.mesh.rotation.y=Math.atan2(facingX,facingZ);
    animateActor(p.mesh,game.time,p.fleeing?3:p.speed);
  }
  for(const c of world.cars){const d=c.userData.dir*c.userData.speed*dt;if(c.userData.vertical)c.position.z+=d;else c.position.x+=d;if(Math.abs(c.userData.vertical?c.position.z:c.position.x)>CITY-8)c.userData.dir*=-1;}
  for(const e of [...world.enemies]){if(!e||!e.mesh||!e.mesh.parent)continue;e.stun=Math.max(0,e.stun-dt);
    if(e.boss==='green-goblin'){
      const goblin=e.mesh;
      const center=game.goblinArenaCenter||goblin.position;
      const orbit=Math.sin(game.time*.22)*9;
      const side=new THREE.Vector3(Math.cos(goblin.rotation.y),0,-Math.sin(goblin.rotation.y));
      const target=center.clone().addScaledVector(side,orbit);
      const toward=target.sub(goblin.position);toward.y=0;
      if(toward.length()>1)toward.normalize();goblin.position.addScaledVector(toward,dt*5);
      goblin.rotation.y=Math.atan2(game.hero.position.x-goblin.position.x,game.hero.position.z-goblin.position.z);
      goblin.userData.glideCooldown-=dt;
      if(goblin.userData.glideCooldown<=0&&!goblin.userData.glideTime){
        goblin.userData.glideTime=.8;e.attack=.8;
        goblin.userData.glideCooldown=7;showToast('GREEN GOBLIN GLIDER ATTACK • DODGE NOW');
      }
      if(goblin.userData.glideTime>0){
        goblin.userData.glideTime-=dt;
        const attackDistance=goblin.position.distanceTo(game.hero.position);
        if(goblin.userData.glideTime<=.45&&goblin.userData.glideTime>.38&&attackDistance<11&&!goblin.userData.hitThisGlide){
          game.health=Math.max(0,game.health-10);goblin.userData.hitThisGlide=true;
          const away=game.hero.position.clone().sub(goblin.position).setY(0).normalize();
          game.velocity.addScaledVector(away,8);game.grounded=false;
          showToast('GREEN GOBLIN GLIDER HIT');
        }
        if(goblin.userData.glideTime<=0){goblin.userData.glideTime=0;goblin.userData.hitThisGlide=false;}
      }
    }else if(e.villain){
      const villain=e.mesh,isVenom=e.villain.startsWith('venom'),isFinal=e.villain==='venom-final';
      const to=game.hero.position.clone().sub(villain.position);to.y=0;const dist=to.length();
      villain.rotation.y=Math.atan2(to.x,to.z);
      if(villain.userData.tentacles){
        villain.userData.tentacles.forEach((pivot,index)=>{
          const windup=e.attackWindup>0?Math.sin((.7-e.attackWindup)*Math.PI/.7):0;
          pivot.rotation.z=Math.sin(game.time*3+index*1.7)*.18+(windup*(index%2?-.72:.72));
        });
      }
      if(e.stun<=0){
        const preferredRange=isVenom?5.8:7.2;
        if(dist>preferredRange){
          const step=Math.min(dist-preferredRange,dt*(isVenom?4.7:3.3));
          const direction=to.normalize();
          villain.position.addScaledVector(direction,step);
          if(game.villainArenaCenter){const leash=villain.position.distanceTo(game.villainArenaCenter);if(leash>18)villain.position.lerp(game.villainArenaCenter,.04);}
        }
        e.attackCooldown=Math.max(0,e.attackCooldown-dt);
        if(e.attackWindup>0){
          e.attackWindup=Math.max(0,e.attackWindup-dt);
          if(e.attackWindup===0){
            const strikeRange=isVenom?7.2:9;
            if(villain.position.distanceTo(game.hero.position)<strikeRange){
              const damage=isFinal?15:isVenom?12:10;
              game.health=Math.max(0,game.health-damage);
              const away=game.hero.position.clone().sub(villain.position).setY(0).normalize();
              game.velocity.addScaledVector(away,isVenom?10:7);game.velocity.y+=isVenom?3:1.5;game.grounded=false;
              showToast(isVenom?'VENOM TENDRIL STRIKE • DODGE':'DOC OCK TENTACLE SWIPE • DODGE');
              if(game.health<=0){game.health=72;game.hero.position.set(-5,0,0);game.velocity.set(0,0,0);showToast('RECOVERED • KEEP FIGHTING');}
            }
            e.attackCooldown=isFinal?2.8:isVenom?4.1:3.4;
          }
        }else if(e.attackCooldown<=0){
          e.attackWindup=isFinal ? .48 : isVenom ? .62 : .82;
          showToast(isVenom?'VENOM WINDS UP • DODGE NOW':'DOC OCK WINDS UP A TENTACLE SWIPE');
        }
      }
      if(!game.villainFinale)$('enemy-count').textContent=`${isVenom?'VENOM':'DOCTOR OCTOPUS'} • ${Math.ceil(e.hp)} HP`;
    }else if(e.boss==='sandman'){
      const sandman=e.mesh,to=game.hero.position.clone().sub(sandman.position);to.y=0;const dist=to.length();
      if(!game.sandmanFinale){
        if(dist>15&&game.sandmanArenaCenter){to.normalize();const next=sandman.position.clone().addScaledVector(to,dt*1.35);if(next.distanceTo(game.sandmanArenaCenter)<34)sandman.position.copy(next);}
        sandman.rotation.y=Math.atan2(to.x,to.z);
        e.attack-=dt;
        if(dist<15&&e.attack<=0&&e.stun<=0){e.attack=6;game.health=Math.max(0,game.health-9);const away=game.hero.position.clone().sub(sandman.position).setY(0).normalize();game.velocity.addScaledVector(away,7);showToast('SANDMAN GROUND SLAM • DODGE');if(game.health<=0){game.health=72;game.hero.position.set(-5,0,0);game.velocity.set(0,0,0);showToast('RECOVERED • KEEP FIGHTING');}}
      }else{
        game.sandmanFinaleTime+=dt;
        sandman.rotation.y=Math.atan2(game.sandmanArenaCenter.x-sandman.position.x,game.sandmanArenaCenter.z-sandman.position.z);
        const peter=game.heroIndex===0?game.hero:game.partner,miles=game.heroIndex===1?game.hero:game.partner;
        for(const actor of [peter,miles])if(actor?.parent){
          actor.rotation.y=Math.atan2(sandman.position.x-actor.position.x,sandman.position.z-actor.position.z);
          const kickPhase=Math.min(1,game.sandmanFinaleTime/1.15);
          const kick=Math.sin(Math.min(1,kickPhase)*Math.PI*.5);
          const extend=THREE.MathUtils.smoothstep(game.sandmanFinaleTime,1.15,2.2);
          actor.position.lerp(sandman.position.clone().add(actor===peter?new THREE.Vector3(-2.4,0,1.8):new THREE.Vector3(2.4,0,1.8)),dt*(1.8+extend*2.4));
          actor.userData.rightArm.rotation.x=-1.7-kick*.35;
          actor.userData.leftArm.rotation.x=-1.3-kick*.35;
          actor.userData.rightLeg.rotation.x=-.35-kick*1.35;
          actor.userData.leftLeg.rotation.x=.25-kick*.55;
        }
        if(game.sandmanFinaleTime>=1.05&&game.sandmanFinaleTime<1.12){showToast('DUAL FINISHER • DOUBLE KICK');}
        if(game.sandmanFinaleTime>=3.2)finishSandmanEncounter();
      }
    }else{
      const to=game.hero.position.clone().sub(e.mesh.position);to.y=0;const dist=to.length();const speed=2.7;if(dist>2.5&&e.stun<=0){to.normalize();e.mesh.position.addScaledVector(to,dt*speed);e.mesh.rotation.y=Math.atan2(to.x,to.z);}else if(dist<3.2&&e.stun<=0){e.attack-=dt;if(e.attack<=0){e.attack=1.8;game.health=Math.max(0,game.health-7);showToast('HIT TAKEN • DODGE TO AVOID');if(game.health<=0){game.health=72;game.hero.position.set(-5,0,0);game.velocity.set(0,0,0);showToast('RECOVERED • TRY ANOTHER APPROACH');}}}
    }
    if(e.stun>0) e.mesh.rotation.z=Math.sin(game.time*18)*.08;
    if(e.boss!=='sandman')animateActor(e.mesh,game.time,1);
  }
  if(game.webLine.userData.timer>0){game.webLine.userData.timer-=dt;if(game.webLine.userData.timer<=0)game.webLine.visible=false;}
  if(game.swinging&&game.anchor){ui['power-note'].textContent='SWING';game.webLine.visible=true;game.webLine.geometry.setFromPoints([game.hero.position.clone().add(new THREE.Vector3(0,2.1,0)),game.anchor]);}else if(!game.webLine.userData.timer||game.webLine.userData.timer<=0){game.webLine.visible=false;}
  for(const item of world.pickups){if(item.active){item.mesh.rotation.y+=dt;item.mesh.position.y=1.2+Math.sin(game.time*2+item.index)*.2;if(item.mesh.position.distanceTo(game.hero.position)<2.5){item.active=false;item.mesh.visible=false;game.collectibles++;$('collectible-count').textContent=`${game.collectibles} / 8`;game.focus=Math.min(100,game.focus+14);showToast('SIGNAL RELAY FOUND • +14 FOCUS');}}}
  if(game.objective===0)world.people.filter(p=>p.kind==='companion').forEach(p=>p.mesh.visible=true);
  const mission=getStoryMission(game.objective);
  let target=game.marker.position, targetLabel=mission.label||mission.title.replace(/<br>/g,' ');
  if(world.enemies.length){
    let nearest=world.enemies[0],best=Infinity;
    for(const enemy of world.enemies){const distance=enemy.mesh.position.distanceTo(game.hero.position);if(distance<best){best=distance;nearest=enemy;}}
    target=nearest.mesh.position;targetLabel='CRIMINAL';
  }
  const d=game.hero.position.distanceTo(target);ui.distance.textContent=Math.round(d);
  const proj=target.clone().add(new THREE.Vector3(0,18,0)).project(camera);
  let screenX=proj.x,screenY=proj.y;
  if(proj.z>1){screenX=-screenX;screenY=-screenY;if(Math.abs(screenX)+Math.abs(screenY)<.01)screenY=-1;}
  screenX=THREE.MathUtils.clamp((screenX*.5+.5)*innerWidth,48,innerWidth-48);
  screenY=THREE.MathUtils.clamp((-screenY*.5+.5)*innerHeight,94,innerHeight-62);
  ui['objective-marker'].style.left=screenX+'px';ui['objective-marker'].style.top=screenY+'px';ui['objective-marker'].style.opacity='1';
  ui['objective-marker'].querySelector('.marker-label').textContent=targetLabel;
  ui['objective-marker'].classList.toggle('criminal-marker',world.enemies.length>0);
  const nearbyStand=(world.foodStands||[]).find(stand=>game.hero.position.distanceTo(stand.position)<5.2);
  const atSchool=!!world.school&&game.hero.position.distanceTo(world.school.position)<15;
  const nearbyPedestrian=(world.people||[]).find(person=>person.kind==='pedestrian'&&person.mesh.visible&&game.hero.position.distanceTo(person.mesh.position)<4.2);
  const atMission=!!mission.location&&game.hero.position.distanceTo(game.marker.position)<10;
  const missionInteraction=atMission&&!['crime','complete'].includes(mission.type);
  const canInteract=!!nearbyStand||atSchool||missionInteraction||(!atMission&&!!nearbyPedestrian);
  ui['interaction-prompt'].classList.toggle('show',canInteract);
  ui['interaction-prompt'].lastElementChild.textContent=nearbyStand?`ORDER AT ${nearbyStand.name}`:atSchool?'VISIT MIDTOWN HIGH':missionInteraction?(mission.label||'INTERACT'):nearbyPedestrian&&!atMission?'TALK TO CIVILIAN':(mission.label||'INTERACT');
  const block=Math.round(game.hero.position.x/GRID),district=game.hero.position.x>45&&game.hero.position.x<135?'CENTRAL PARK':Math.abs(game.hero.position.x+55)<48&&Math.abs(game.hero.position.z-70)<38?'TIMES SQUARE':Math.abs(game.hero.position.x)>155?'WATERFRONT':Math.abs(game.hero.position.z)>150?'UPPER MANHATTAN':Math.abs(block)<2?'MIDTOWN':'CHELSEA';ui.district.textContent=district;
  if(game.greenGoblin&&Number.isFinite(game.goblinFightStarted)){
    const elapsed=Math.max(0,game.time-game.goblinFightStarted);
    if(elapsed>=540&&!game.milesKnockedOut)knockOutMiles();
    const remaining=Math.max(0,game.goblinFightDuration-elapsed);
    const minutes=Math.floor(remaining/60),seconds=Math.floor(remaining%60);
    $('enemy-count').textContent=`GREEN GOBLIN • ${Math.ceil(game.greenGoblin.hp)} HP • ${minutes}:${String(seconds).padStart(2,'0')}`;
  }
  if(game.toastTimer>0){game.toastTimer-=dt;if(game.toastTimer<=0)ui.toast.classList.remove('show');}
  updateHeroUI();minimapTick-=dt;if(minimapTick<=0){minimapTick=.25;drawMap(ui.minimap,false);if(!ui['map-screen'].classList.contains('hidden'))drawMap($('big-map'),true);}
}
function updateIntroCinematic(dt){
  const hero=game.hero,sign=game.introSign;if(!hero)return;
  const t=game.introElapsed+=dt;
  const run=THREE.MathUtils.smoothstep(t,0,1.18);
  hero.position.set(THREE.MathUtils.lerp(-5,-1.6,run),0,THREE.MathUtils.lerp(0,10.5,run));
  const running=t<1.22;
  if(running){
    const stride=Math.sin(t*15)*.58;
    hero.userData.leftLeg.rotation.x=stride;hero.userData.rightLeg.rotation.x=-stride;
    hero.userData.leftArm.rotation.x=-stride*.7;hero.userData.rightArm.rotation.x=stride*.7;
    hero.userData.torso.rotation.x=-.08;
  }else{
    const punchIn=THREE.MathUtils.smoothstep(t,1.18,1.36),punchOut=1-THREE.MathUtils.smoothstep(t,1.52,1.76);
    const punch=punchIn*punchOut;
    hero.userData.rightArm.rotation.x=-2.05*punch;hero.userData.leftArm.rotation.x=-.15;
    hero.userData.torso.rotation.x=-.1*punch;
    hero.userData.leftLeg.rotation.x=0;hero.userData.rightLeg.rotation.x=0;
  }
  const turn=THREE.MathUtils.smoothstep(t,1.62,2.35);
  hero.rotation.y=THREE.MathUtils.lerp(0,.38,turn);
  if(t>1.32&&sign){
    const impactAge=t-1.32;
    sign.rotation.z=Math.sin(impactAge*38)*.055*Math.exp(-impactAge*5);
  }
  if(t>2.2){
    hero.userData.torso.rotation.x=0;
    hero.userData.leftArm.rotation.x=-.18;hero.userData.rightArm.rotation.x=-.18;
    hero.userData.leftArm.rotation.z=.62;hero.userData.rightArm.rotation.z=-.62;
  }
  const behind=new THREE.Vector3(hero.position.x,hero.position.y+5.2,hero.position.z-10.5);
  const front=new THREE.Vector3(hero.position.x+7,hero.position.y+6.2,hero.position.z+14);
  const cameraMix=THREE.MathUtils.smoothstep(t,1.62,2.48);
  camera.position.copy(behind.lerp(front,cameraMix));
  camera.lookAt(hero.position.x,hero.position.y+2.6,hero.position.z+cameraMix*1.5);
  if(t>=2.7)game.introCinematic=false;
}
function animateActor(m,t,speed){if(!m.userData.anim){m.userData.anim=0;}m.userData.anim+=.016*speed*5;for(const [limb,phase]of[[m.userData.leftArm,0],[m.userData.rightArm,Math.PI],[m.userData.leftLeg,Math.PI],[m.userData.rightLeg,0]])if(limb)limb.rotation.x=Math.sin(m.userData.anim+phase)*.24;}
function loop(){requestAnimationFrame(loop);const dt=Math.min(.04,clock.getDelta());if(game.started){if(game.chapterFourScene)updateChapterFourSchoolScene(dt);else if(!game.paused){updateHero(dt);updateWorld(dt);}}else if(game.introCinematic)updateIntroCinematic(dt);renderer.render(scene,camera);}
function drawMap(canvas,large){if(!canvas)return;const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#18272b';ctx.fillRect(0,0,w,h);
  const center=large?new THREE.Vector3(0,0,0):game.hero.position,range=large?CITY:92;
  const point=(x,z)=>[(x-center.x)/(range*2)*w+w/2,(z-center.z)/(range*2)*h+h/2];
  ctx.fillStyle='#303b3c';for(let g=-5;g<=5;g++){let a=point(g*GRID,-CITY),b=point(g*GRID,CITY);ctx.fillRect(a[0]-2,0,4,h);a=point(-CITY,g*GRID);b=point(CITY,g*GRID);ctx.fillRect(0,a[1]-2,w,4);}
  if(world.park){const a=point(world.park.x-world.park.w/2,world.park.z-world.park.d/2),b=point(world.park.x+world.park.w/2,world.park.z+world.park.d/2);ctx.fillStyle='#526c55';ctx.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);}
  ctx.fillStyle='#66716e';for(const b of world.buildings){const a=point(b.x-b.w/2,b.z-b.d/2),q=point(b.x+b.w/2,b.z+b.d/2);if(q[0]<0||q[1]<0||a[0]>w||a[1]>h)continue;ctx.fillRect(a[0],a[1],Math.max(1,q[0]-a[0]),Math.max(1,q[1]-a[1]));}
  if(game.objective<3||game.objective===4||game.objective>=6&&game.objective%2===0){const p=point(game.marker.position.x,game.marker.position.z);ctx.beginPath();ctx.fillStyle='#efb963';ctx.arc(p[0],p[1],large?6:4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffe2ad';ctx.lineWidth=1;ctx.stroke();}
  for(const e of world.enemies){const p=point(e.mesh.position.x,e.mesh.position.z);ctx.fillStyle='#ea6758';ctx.beginPath();ctx.arc(p[0],p[1],large?4:2.5,0,Math.PI*2);ctx.fill();}
  for(const item of world.pickups)if(item.active){const p=point(item.mesh.position.x,item.mesh.position.z);ctx.fillStyle='#f0eee3';ctx.fillRect(p[0]-1,p[1]-1,2,2);}
  const p=point(game.hero.position.x,game.hero.position.z);ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(-game.hero.rotation.y);ctx.fillStyle='#71d9e3';ctx.strokeStyle='#e7ffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-(large?7:5));ctx.lineTo(5,5);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}

try { init(); } catch (error) { console.error(error); ui['error-panel'].classList.remove('hidden'); }
