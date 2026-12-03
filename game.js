import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10232b);
scene.fog = new THREE.FogExp2(0x10232b, 0.011);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const ui = {
  start: document.querySelector('#start-screen'), pause: document.querySelector('#pause-screen'), end: document.querySelector('#end-screen'),
  player: document.querySelector('#player-score'), bot: document.querySelector('#bot-score'), clock: document.querySelector('#clock'),
  shotClock: document.querySelector('#shot-clock'), fill: document.querySelector('#power-fill'), power: document.querySelector('#power-value'),
  toast: document.querySelector('#toast'), state: document.querySelector('#player-state'), aim: document.querySelector('#aim-copy'),
  crosshair: document.querySelector('#crosshair'), lockHint: document.querySelector('#lock-hint'),
};
const clock = new THREE.Clock();
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const rnd = (a, b) => a + Math.random() * (b - a);
const mats = {};
let running = false, paused = false, gameOver = false, pointerLocked = false, soundOn = true;
let playerScore = 0, botScore = 0, timeLeft = 90, shotClock = 24, power = 0, charging = false;
let botThink = 5, botCooldown = 0, stealCooldown = 0, toastTimer = 0, ballReturn = 0, stamina = 1;
let yaw = 0, pitch = -0.075, touchLook = false, lastTouch = null;
const keys = new Set();
const player = { x: 0, z: 4.4, vx: 0, vz: 0, bob: 0 };
const court = { width: 20, length: 28, hoopZ: -10.25, hoopY: 3.05 };
const basketballs = [];
let audioContext = null;

function makeMaterial(color, roughness = 0.8, metalness = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
function box(parent, name, size, pos, material, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.name = name; mesh.position.set(...pos); mesh.castShadow = cast; mesh.receiveShadow = receive; parent.add(mesh); return mesh;
}
function line(points, color, width = 0.035, parent = scene) {
  const geo = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), Math.max(12, points.length * 3), width, 5, false), makeMaterial(color, .55, .1, { emissive: color, emissiveIntensity: .12 }));
  parent.add(mesh); return mesh;
}

// A warm, graphic night-court with a hand-built timber texture.
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b77b49'; ctx.fillRect(0, 0, 1024, 1024);
  const colors = ['#c58a56', '#b77a48', '#bd8350', '#ad7143', '#c18a57', '#b77b49'];
  for (let y = 0; y < 1024; y += 86) {
    for (let x = 0; x < 1024; x += 256) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      ctx.fillStyle = color; ctx.fillRect(x, y, 255, 85);
      ctx.fillStyle = 'rgba(255,235,195,.13)'; ctx.fillRect(x + 2, y + 3, 250, 1);
      ctx.fillStyle = 'rgba(52,30,18,.24)'; ctx.fillRect(x, y + 83, 255, 2); ctx.fillRect(x + 254, y, 2, 85);
      for (let k = 0; k < 18; k++) { ctx.strokeStyle = `rgba(70,43,24,${Math.random() * .11})`; ctx.lineWidth = rnd(.5, 2); ctx.beginPath(); const yy = y + rnd(8, 77); ctx.moveTo(x + rnd(2, 40), yy); ctx.bezierCurveTo(x + 80, yy - 3, x + 170, yy + 3, x + rnd(210, 250), yy); ctx.stroke(); }
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2.2, 2.2); tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex;
}
function ballTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(170, 140, 10, 270, 275, 300); grad.addColorStop(0, '#ffb255'); grad.addColorStop(.55, '#f17926'); grad.addColorStop(1, '#bb4216'); ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#512512'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(0, 256); ctx.bezierCurveTo(120, 195, 392, 317, 512, 256); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(256, 0); ctx.bezierCurveTo(196, 120, 316, 390, 256, 512); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(256, 256, 105, 256, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 1800; i++) { ctx.fillStyle = `rgba(54,24,9,${Math.random() * .13})`; ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
const ballMat = new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: .8 });
const ballGeo = new THREE.SphereGeometry(.24, 28, 22);

function createWorld() {
  mats.floor = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: .67 });
  mats.white = makeMaterial(0xf5ebd8, .55, 0, { emissive: 0x17130e, emissiveIntensity: .12 });
  mats.dark = makeMaterial(0x14252a, .86);
  mats.orange = makeMaterial(0xff713d, .55, .05, { emissive: 0xff4016, emissiveIntensity: .13 });
  mats.teal = makeMaterial(0x54c5d3, .53, .05, { emissive: 0x0b5660, emissiveIntensity: .12 });
  mats.metal = makeMaterial(0x58666a, .34, .72);
  mats.jersey = makeMaterial(0x36b8c5, .62, .05);
  mats.skin = makeMaterial(0x966347, .8);
  mats.shoe = makeMaterial(0xeee9da, .53);
  const hemi = new THREE.HemisphereLight(0xb9e8ea, 0x493122, 1.15); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xb7e5ef, 2.3); moon.position.set(-7, 15, 5); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.camera.left = -17; moon.shadow.camera.right = 17; moon.shadow.camera.top = 18; moon.shadow.camera.bottom = -18; moon.shadow.bias = -.0005; scene.add(moon);
  const warm = new THREE.PointLight(0xffa557, 38, 35, 2); warm.position.set(0, 8, -3); scene.add(warm);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(court.width, court.length), mats.floor); floor.rotation.x = -Math.PI / 2; floor.position.y = -.03; floor.receiveShadow = true; scene.add(floor);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), makeMaterial(0x172b2e, 1)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.14; ground.receiveShadow = true; scene.add(ground);
  drawCourt(); buildHoop(); buildArena(); buildOpponent(); buildPlayerBall();
}
function drawCourt() {
  const white = 0xf3e7d2, orange = 0xf37a47;
  const mark = (pts, color = white, radius = .026) => line(pts.map(p => [p[0], .015, p[1]]), color, radius);
  mark([[-9.65,-13.65],[9.65,-13.65],[9.65,13.65],[-9.65,13.65],[-9.65,-13.65]], white, .035);
  mark([[-9.65,0],[9.65,0]], white, .026);
  const circle = (cx, cz, r, color, start = 0, end = Math.PI * 2) => { const pts=[]; for(let i=0;i<=72;i++){const a=start+(end-start)*i/72;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r]);} mark(pts,color,.026); };
  circle(0,0,1.8,white);
  const key = (side) => { const z0 = side < 0 ? -13.6 : 5.2, z1 = side < 0 ? -5.2 : 13.6; mark([[-4.8,z0],[4.8,z0],[4.8,z1],[-4.8,z1],[-4.8,z0]],white); circle(0, side < 0 ? -5.2 : 5.2, 1.8,white, side < 0 ? 0 : Math.PI, side < 0 ? Math.PI : Math.PI*2); };
  key(-1); key(1);
  circle(0,-10.25,6.6,orange,Math.PI*.14,Math.PI*.86); circle(0,10.25,6.6,orange,Math.PI*1.14,Math.PI*1.86);
  for (const x of [-7.3,7.3]) { const c = new THREE.Mesh(new THREE.CircleGeometry(.11,16), mats.orange); c.rotation.x=-Math.PI/2;c.position.set(x,.025,-10.25);scene.add(c); }
  // subtle central logo
  const logo = new THREE.Mesh(new THREE.CircleGeometry(1.05, 48), makeMaterial(0x8c4e32,.8,{ })); logo.rotation.x=-Math.PI/2; logo.position.set(0,.006,0); logo.material.transparent=true;logo.material.opacity=.2;scene.add(logo);
}
function buildHoop() {
  const z = -12.4, y = 3.84;
  // cantilever support, backboard and crisp target square
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,4.7,12), mats.metal); pole.position.set(0,2.1,z-.18); pole.castShadow=true;scene.add(pole);
  box(scene,'hoop-brace',[.16,.16,2.15],[0,4.05,z+.85],mats.metal);
  box(scene,'backboard-shadow',[2.08,1.22,.13],[0,y,z],mats.dark);
  box(scene,'backboard',[1.92,1.08,.085],[0,y,z+.08],makeMaterial(0xd6e8df,.36,.1,{transparent:true,opacity:.88}));
  // board outlines and rectangle
  line([[-.95,y-.53,z+.14],[.95,y-.53,z+.14],[.95,y+.53,z+.14],[-.95,y+.53,z+.14],[-.95,y-.53,z+.14]],0xf4f0e2,.025);
  line([[-.32,y-.22,z+.145],[.32,y-.22,z+.145],[.32,y+.14,z+.145],[-.32,y+.14,z+.145],[-.32,y-.22,z+.145]],0xff713d,.023);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.47,.032,10,48), mats.orange); ring.rotation.x=Math.PI/2; ring.position.set(0,court.hoopY,z+2.25);ring.castShadow=true;scene.add(ring);
  // net cords
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const a2=(i+.48)/12*Math.PI*2;line([[Math.cos(a)*.45,court.hoopY-.015,z+2.25+Math.sin(a)*.45],[Math.cos(a2)*.34,2.53,z+2.25+Math.sin(a2)*.34],[Math.cos(a)*.31,2.48,z+2.25+Math.sin(a)*.31]],0xf3ead9,.009);}
  // warm pool of light and a far-side faint practice hoop silhouette
  const glow = new THREE.PointLight(0xff9a60,18,11,2);glow.position.set(0,5.3,-9.6);scene.add(glow);
}
function buildArena() {
  // low city-wall boundary and dark bleacher architecture
  box(scene,'north-wall',[24,5,.65],[0,2.1,-15],makeMaterial(0x183139,.88));
  box(scene,'left-wall',[.5,3.8,31],[-10.6,1.7,0],makeMaterial(0x162d34,.82));
  box(scene,'right-wall',[.5,3.8,31],[10.6,1.7,0],makeMaterial(0x162d34,.82));
  for(let row=0;row<5;row++){
    const y=.5+row*.43, z=-14.45+row*.42;
    box(scene,`bleacher-${row}`,[21,.25,.58],[0,y,z],makeMaterial(row%2?0x253a3e:0x1d3137,.9));
    box(scene,`glow-seat-${row}`,[20,.026,.035],[0,y+.14,z-.23],makeMaterial(row%2?0x41676a:0x654636,.6,0,{emissive:row%2?0x163537:0x381e14,emissiveIntensity:.3}),false,false);
  }
  // perimeter boards with neon trims
  for (const side of [-1,1]) {
    const x=side*9.9;
    box(scene,'sideline-ad',[.13,.72,14],[x,.55,-1],makeMaterial(side<0?0x163d45:0x422a27,.6,0,{emissive:side<0?0x0b4548:0x55241c,emissiveIntensity:.4}));
    box(scene,'ad-top',[.16,.035,14],[x,.93,-1],side<0?mats.teal:mats.orange,false,false);
  }
  // distant mesh fence
  for(let i=-12;i<=12;i++){
    const x=i*.82;
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,3.2,6),mats.metal);post.position.set(x,1.65,-15.65);scene.add(post);
  }
  for(let y=.4;y<3.2;y+=.42) line([[-10,y,-15.65],[10,y,-15.65]],0x557078,.008);
  // industrial light poles and soft pools
  for(const x of [-10.8,10.8]) for(const z of [-8,7]) {
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,8,8),mats.metal);pole.position.set(x,4,z);pole.castShadow=true;scene.add(pole);
    const arm=box(scene,'lamp-arm',[1.3,.09,.12],[x*.91,7.7,z],mats.metal);
    const lamp=box(scene,'lamp',[.62,.12,.42],[x*.86,7.62,z],makeMaterial(0xffd69a,.35,.1,{emissive:0xffae51,emissiveIntensity:2}),false,false);
    const light=new THREE.SpotLight(0xffc987,28,21,Math.PI/4,.48,1.4);light.position.set(x*.86,7.5,z);light.target.position.set(x*.52,0,z);scene.add(light,light.target);
  }
  // angular skyline silhouettes behind the fence
  for(let i=0;i<15;i++){
    const x=-14+i*2, h=rnd(5,11), w=rnd(1,2.4);
    const building=box(scene,'city-block',[w,h,.55],[x,h/2-1,-21-rnd(0,2)],makeMaterial(i%2?0x152b31:0x1b3439,.95),false,false);
    for(let n=0;n<Math.floor(h*1.7);n++){
      const wx=x+(Math.random()-.5)*(w-.25), wy=-1+Math.random()*h;
      const win=box(scene,'window',[.055,.09,.025],[wx,wy,-20.71],makeMaterial(0xffbc69,.5,0,{emissive:0xff9d43,emissiveIntensity:rnd(.25,1.2)}),false,false);
    }
  }
  // scattered amber bollards
  for(const x of [-9.7,9.7]) for(const z of [-7,0,7]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.68,10),mats.orange);p.position.set(x,.33,z);scene.add(p);}
}

const bot = { group: null, x: 3.2, z: .2, targetX: 3, targetZ: .4, stun: 0, anim: 0, ball: null };
function makeHumanoid(isBot = true) {
  const g = new THREE.Group();
  const jersey = isBot ? mats.jersey : mats.orange;
  const pants = makeMaterial(isBot ? 0x182b36 : 0x29323a, .72);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.34,.55,5,10),jersey);torso.position.y=1.38;torso.castShadow=true;g.add(torso);
  const shorts = new THREE.Mesh(new THREE.BoxGeometry(.61,.32,.38),pants);shorts.position.set(0,.92,0);shorts.castShadow=true;g.add(shorts);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.245,18,14),mats.skin);head.position.set(0,2.1,0);head.castShadow=true;g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.252,18,10,0,Math.PI*2,0,Math.PI*.48),makeMaterial(isBot?0x211c1a:0x34221c,.9));hair.position.set(0,2.15,0);g.add(hair);
  const armGeo = new THREE.CapsuleGeometry(.095,.46,4,8);
  const arms=[];
  for(const side of [-1,1]){
    const pivot=new THREE.Group();pivot.position.set(side*.39,1.63,0);g.add(pivot);
    const arm=new THREE.Mesh(armGeo,mats.skin);arm.rotation.z=side*-.3;arm.position.set(side*.02,-.31,0);arm.castShadow=true;pivot.add(arm);arms.push(pivot);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.47,4,8),pants);leg.position.set(side*.17,.48,0);leg.castShadow=true;g.add(leg);
    const shoe=new THREE.Mesh(new THREE.BoxGeometry(.25,.13,.4),mats.shoe);shoe.position.set(side*.17,.18,-.045);shoe.castShadow=true;g.add(shoe);
  }
  // jersey piping and number
  const stripe=box(g,'jersey-stripe',[.045,.69,.012],[-.2,1.4,.344],makeMaterial(isBot?0xc8f05c:0xf7dfc0,.6),false,false);
  const number=makeTextSprite(isBot?'ACE':'01',isBot?'#10313a':'#2e241a');number.position.set(0,1.43,.36);number.scale.set(.36,.34,1);g.add(number);
  g.userData.arms=arms;g.userData.legs=g.children.filter(c=>c.geometry?.type==='CapsuleGeometry'&&c.position.y<.6);return g;
}
function makeTextSprite(text, color) {
  const c=document.createElement('canvas');c.width=128;c.height=128;const ctx=c.getContext('2d');ctx.clearRect(0,0,128,128);ctx.fillStyle=color;ctx.font='900 72px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,64,68);
  const tex=new THREE.CanvasTexture(c);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));return sprite;
}
function buildOpponent(){bot.group=makeHumanoid(true);bot.group.position.set(bot.x,0,bot.z);scene.add(bot.group);}
const viewBall = new THREE.Mesh(ballGeo,ballMat);
function buildPlayerBall(){
  camera.position.set(player.x,1.7,player.z);
  camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);
  viewBall.position.set(.43,-.34,-.83);viewBall.scale.setScalar(.78);viewBall.castShadow=true;camera.add(viewBall);scene.add(camera);
  bot.ball=new THREE.Mesh(ballGeo,ballMat);bot.ball.scale.setScalar(.88);bot.ball.visible=true;scene.add(bot.ball);
}
function newProjectile(owner, start, velocity) {
  const mesh=new THREE.Mesh(ballGeo,ballMat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.position.copy(start);scene.add(mesh);
  const p={mesh,owner,velocity:velocity.clone(),active:true,scored:false,age:0,spin:rnd(3,8),bounced:false};basketballs.push(p);return p;
}
function makeAudio(){if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();}
function tone(freq,duration,type='sine',volume=.035,slide=0){if(!soundOn)return;try{makeAudio();const o=audioContext.createOscillator(),g=audioContext.createGain();o.type=type;o.frequency.setValueAtTime(freq,audioContext.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),audioContext.currentTime+duration);g.gain.setValueAtTime(volume,audioContext.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+duration);}catch{}}
function showToast(text,color=''){ui.toast.textContent=text;ui.toast.style.color=color||'';ui.toast.classList.add('show');toastTimer=1.55;}
function startGame(){
  if(running)return;running=true;paused=false;ui.start.classList.add('hidden');ui.pause.classList.add('hidden');ui.lockHint.classList.add('hidden');
  makeAudio();canvas.requestPointerLock?.();toastTimer=0;showToast('CHECK BALL. LET’S PLAY.');botThink=6;
}
function pauseGame(){if(!running||gameOver)return;paused=true;charging=false;power=0;ui.pause.classList.remove('hidden');if(document.pointerLockElement)document.exitPointerLock();}
function resumeGame(){if(gameOver)return;paused=false;ui.pause.classList.add('hidden');canvas.requestPointerLock?.();}
function finishGame(){gameOver=true;running=false;charging=false;ui.end.classList.remove('hidden');document.querySelector('#end-title').innerHTML=playerScore>botScore?'W GAME<span>.</span>':playerScore<botScore?'L GAME<span>.</span>':'TIE GAME<span>.</span>';document.querySelector('#end-copy').textContent=playerScore>botScore?'The court belongs to you. Go make them remember it.':playerScore<botScore?'Ace got this one. The rematch is yours to call.':'Nobody left the court with the last word.';if(document.pointerLockElement)document.exitPointerLock();}
function resetGame(){playerScore=botScore=0;timeLeft=90;shotClock=24;botThink=5;botCooldown=0;gameOver=false;running=false;paused=false;player.x=0;player.z=4.4;player.vx=player.vz=0;bot.x=3.2;bot.z=.2;bot.stun=0;ui.player.textContent='00';ui.bot.textContent='00';ui.end.classList.add('hidden');ui.start.classList.remove('hidden');viewBall.visible=true;for(const p of basketballs){scene.remove(p.mesh);p.active=false;}basketballs.length=0;}
function chargeStart(){if(!running||paused||gameOver||charging)return;charging=true;power=0;viewBall.visible=true;ui.crosshair.classList.add('aiming');tone(160,.05,'sine',.02,25);}
function chargeRelease(){if(!charging)return;charging=false;ui.crosshair.classList.remove('aiming');if(!running||paused||gameOver)return;shootPlayer();}
function shootPlayer(){
  const charge=clamp(power,0,1), sweet=charge>.68&&charge<.84;
  const direction=new THREE.Vector3();camera.getWorldDirection(direction);direction.y=0;direction.normalize();
  const right=new THREE.Vector3(direction.z,0,-direction.x);
  const start=new THREE.Vector3(player.x,1.48+Math.sin(player.bob)*.018,player.z).addScaledVector(right,.34).addScaledVector(direction,-.18);
  const targetZ=court.hoopZ+2.25;const speed=13.2+charge*4.6;let t=(targetZ-start.z)/direction.z;
  if(t<.2||direction.z>-.08)t=2.2;
  const xAim=start.x+direction.x*speed*t;
  const vx=direction.x*speed, vz=direction.z*speed;
  const vy=(3.47-start.y+4.9*t*t)/t;
  const velocity=new THREE.Vector3(vx,vy,vz);
  const shot=newProjectile('player',start,velocity);shot.aimError=Math.abs(xAim);
  viewBall.visible=false;ballReturn=1.65;shotClock=24;ui.state.textContent='SHOT IN THE AIR';ui.aim.textContent='FOLLOW YOUR SHOT';
  const perfect=sweet&&Math.abs(xAim)<.5;tone(perfect?680:440,.13,'triangle',.04,220);tone(260,.16,'sine',.025,-160);
  if(!sweet)showToast(charge<.68?'SHORT RELEASE':'OVERPOWERED',charge<.68?'#ff9b67':'#ff713d');
}
function botShoot(){
  botCooldown=9+rnd(1,4);botThink=botCooldown;bot.group.userData.shooting=0.9;
  const start=new THREE.Vector3(bot.x,1.55,bot.z-.18);
  const target=new THREE.Vector3(rnd(-.3,.3),court.hoopY+1.9,court.hoopZ+2.25);
  const dir=target.clone().sub(start);const horizontal=Math.hypot(dir.x,dir.z);const speed=13.2;const t=horizontal/speed;
  const vx=dir.x/horizontal*speed+rnd(-.75,.75),vz=dir.z/horizontal*speed+rnd(-.3,.3),vy=(target.y-start.y+4.9*t*t)/t+rnd(-.65,.45);
  const b=newProjectile('bot',start,new THREE.Vector3(vx,vy,vz));b.botWillScore=Math.random()<.54;
  tone(300,.09,'triangle',.025,80);
}
function attemptSteal(){
  if(!running||paused||gameOver||stealCooldown>0)return;
  const distance=Math.hypot(player.x-bot.x,player.z-bot.z);
  stealCooldown=1.4;
  if(distance<3.3){bot.stun=1.7;bot.targetZ=-.5;showToast('CLEAN PICKPOCKET!','var(--lime)');tone(760,.15,'triangle',.05,300);shotClock=Math.max(shotClock,13);}
  else {showToast('GET CLOSER TO STEAL','#f3f0e5');tone(180,.09,'sine',.025,-45);}
}

function awardScore(owner, x, z) {
  const points=Math.hypot(x,z-court.hoopZ)>6.6?3:2;
  if(owner==='player'){
    playerScore+=points;ui.player.textContent=String(playerScore).padStart(2,'0');
    const perfect=Math.abs(x)<.16;showToast(perfect?'PURE SWISH!':`BUCKET! +${points}`,perfect?'#c8f05c':'#f3f0e5');
    tone(perfect?920:700,.22,'sine',.06,180);tone(120,.32,'triangle',.04,-30);
  } else {
    botScore+=points;ui.bot.textContent=String(botScore).padStart(2,'0');showToast(`ACE SCORES +${points}`,'#73d6df');tone(420,.18,'triangle',.04,-100);
  }
  shotClock=24;
  if(playerScore>=11||botScore>=11)finishGame();
}
function updateBall(dt) {
  for(const p of basketballs){
    if(!p.active)continue;p.age+=dt;p.velocity.y-=9.8*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.rotation.x+=dt*p.spin;p.mesh.rotation.z+=dt*p.spin*.7;
    const plane=court.hoopZ+2.25;
    if(!p.scored&&p.velocity.z<0&&p.mesh.position.z<=plane&&p.mesh.position.z-p.velocity.z*dt>plane){
      const a=(plane-(p.mesh.position.z-p.velocity.z*dt))/(p.velocity.z*dt);
      const y=lerp(p.mesh.position.y-p.velocity.y*dt,y=p.mesh.position.y,a);
      const x=lerp(p.mesh.position.x-p.velocity.x*dt,p.mesh.position.x,a);
      const xTolerance=p.owner==='player'?.52:.53;
      if(Math.abs(x)<xTolerance&&y>2.76&&y<3.86){p.scored=true;awardScore(p.owner,x,plane);}
    }
    if(p.mesh.position.y<.25&&p.velocity.y<0){p.mesh.position.y=.25;p.velocity.y*=-.48;p.velocity.x*=.76;p.velocity.z*=.76;if(!p.bounced){tone(110,.09,'triangle',.025,-45);p.bounced=true;}if(Math.abs(p.velocity.y)<1.1){p.velocity.y=0;p.velocity.x*=.9;p.velocity.z*=.9;}}
    if(p.age>7||p.mesh.position.z<-18||Math.abs(p.mesh.position.x)>18){p.active=false;scene.remove(p.mesh);}
  }
  for(let i=basketballs.length-1;i>=0;i--)if(!basketballs[i].active)basketballs.splice(i,1);
}
function updateBot(dt) {
  bot.anim+=dt;bot.stun=Math.max(0,bot.stun-dt);botCooldown=Math.max(0,botCooldown-dt);botThink-=dt;
  if(bot.stun<=0){
    const offset=player.x>bot.x? -2.05:2.05;
    bot.targetX=clamp(player.x+offset,-4.5,4.5);bot.targetZ=clamp(player.z-2.65,-1.7,3.8);
    bot.x=lerp(bot.x,bot.targetX,1-Math.exp(-dt*.85));bot.z=lerp(bot.z,bot.targetZ,1-Math.exp(-dt*.7));
  }
  bot.group.position.set(bot.x,Math.abs(Math.sin(bot.anim*6))*.035,bot.z);
  const faceX=player.x-bot.x,faceZ=player.z-bot.z;bot.group.rotation.y=Math.atan2(faceX,faceZ);
  const moving=Math.hypot(bot.targetX-bot.x,bot.targetZ-bot.z)>.15;
  bot.group.userData.arms.forEach((arm,i)=>{arm.rotation.x=Math.sin(bot.anim*(moving?7:2)+(i*Math.PI))*(moving?.65:.12);arm.rotation.z=(i===0?-.3:.3)+(bot.stun>0?Math.sin(bot.anim*20)*.4:0);});
  if(bot.group.userData.shooting>0){bot.group.userData.shooting-=dt;bot.group.userData.arms[0].rotation.x=-2.2*(1-Math.max(0,bot.group.userData.shooting)/.9);}
  bot.ball.visible=bot.stun<=0&&!basketballs.some(p=>p.owner==='bot'&&p.active);
  bot.ball.position.set(bot.x+.42,1.08+Math.abs(Math.sin(bot.anim*5))*.22,bot.z+.05);
  bot.ball.rotation.x+=dt*2.2;
  if(botThink<=0&&botCooldown<=0&&running&&!paused){botShoot();}
}
function updatePlayer(dt) {
  if(charging){power=Math.min(1,power+dt*.88);ui.fill.style.width=`${power*100}%`;ui.power.textContent=`${Math.round(power*100)}%`;}
  else {ui.fill.style.width='0%';ui.power.textContent='0%';}
  const forward=(keys.has('KeyW')||keys.has('ArrowUp')?-1:0)+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)+stickY;
  const side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)+(keys.has('KeyA')||keys.has('ArrowLeft')?-1:0)+stickX;
  const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');
  stamina=clamp(stamina+(sprint&&Math.abs(forward)+Math.abs(side)>.1?-dt*.24:dt*.16),.15,1);
  const speed=(sprint&&stamina>.18?6.4:4.15);const length=Math.hypot(side,forward)||1;const sn=side/length,fn=forward/length;
  const sin=Math.sin(yaw),cos=Math.cos(yaw);
  const desiredX=(sn*cos+fn*sin)*speed, desiredZ=(sn*-sin+fn*cos)*speed;
  player.vx=lerp(player.vx,desiredX,1-Math.exp(-dt*11));player.vz=lerp(player.vz,desiredZ,1-Math.exp(-dt*11));
  player.x=clamp(player.x+player.vx*dt,-8.7,8.7);player.z=clamp(player.z+player.vz*dt,-12.1,11.9);
  player.bob+=dt*(Math.hypot(player.vx,player.vz)>.4?11:2.2);
  camera.position.set(player.x,1.68+(Math.hypot(player.vx,player.vz)>.4?Math.sin(player.bob)*.035:0),player.z);
  camera.rotation.set(pitch,yaw,0);
  // Ball-held view model stays in the player's peripheral vision.
  viewBall.position.x=.43+Math.sin(player.bob*.5)*.012;viewBall.position.y=-.34+Math.sin(player.bob)*.018;viewBall.rotation.x=player.bob*.1;
  const target=new THREE.Vector3(0,court.hoopY+1,court.hoopZ+2.25).sub(camera.position).normalize();const look=new THREE.Vector3();camera.getWorldDirection(look);
  const aimError=look.angleTo(target);const onTarget=aimError<.055;
  ui.aim.textContent=onTarget?'RIM IN SIGHT':'AIM FOR THE RIM';ui.crosshair.classList.toggle('on-target',onTarget);
  ui.shotClock.textContent=String(Math.ceil(shotClock)).padStart(2,'0');
  ui.state.textContent=charging?'CHARGING UP':ballReturn>0?'SHOT IN THE AIR':'READY TO SHOOT';
  for(let i=0;i<6;i++)document.querySelectorAll('.stamina i')[i].style.opacity=i<Math.ceil(stamina*6)?'.85':'.18';
}
let stickX=0,stickY=0;
function update(dt){
  updateBot(dt);updateBall(dt);
  if(running&&!paused&&!gameOver){
    timeLeft-=dt;shotClock-=dt;stealCooldown=Math.max(0,stealCooldown-dt);ballReturn=Math.max(0,ballReturn-dt);
    if(ballReturn<=0&&basketballs.every(p=>!p.active||p.owner!=='player'))viewBall.visible=true;
    updatePlayer(dt);
    if(timeLeft<=0){timeLeft=0;finishGame();}
    if(shotClock<=0){shotClock=24;showToast('SHOT CLOCK VIOLATION','#ff713d');}
    const mins=Math.floor(timeLeft/60),secs=Math.floor(timeLeft%60);ui.clock.textContent=`${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
  } else if(!running){
    updatePlayerIdle(dt);
  }
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show');}
  renderer.render(scene,camera);
}
function updatePlayerIdle(dt){
  camera.position.set(player.x,1.68,player.z);camera.rotation.set(pitch,yaw,0);
  const d=1-Math.exp(-dt*.6);yaw=lerp(yaw,0,d);pitch=lerp(pitch,-.075,d);camera.rotation.set(pitch,yaw,0);
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);}

createWorld();
// Aim to the center of the rim from the opening possession.
yaw=0;pitch=-Math.atan2(court.hoopY+1-1.68,Math.abs(court.hoopZ+2.25-player.z));camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);

function look(dx,dy){yaw-=dx*.0023;pitch=clamp(pitch-dy*.0019,-.72,.42);}
document.addEventListener('pointerlockchange',()=>{
  pointerLocked=document.pointerLockElement===canvas;
  if(running&&!paused&&!gameOver)ui.lockHint.classList.toggle('hidden',pointerLocked);
});
document.addEventListener('mousemove',e=>{if(pointerLocked&&running&&!paused)look(e.movementX,e.movementY);});
canvas.addEventListener('mousedown',e=>{
  if(e.button!==0)return;
  if(!pointerLocked){if(running&&!paused)canvas.requestPointerLock?.();return;}
  chargeStart();
});
document.addEventListener('mouseup',e=>{if(e.button===0)chargeRelease();});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){
    if(e.clientX>innerWidth*.42){touchLook=true;lastTouch={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}
  }
});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&touchLook&&lastTouch){look(e.clientX-lastTouch.x,e.clientY-lastTouch.y);lastTouch={x:e.clientX,y:e.clientY};}});
canvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){touchLook=false;lastTouch=null;}});
window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys.add(e.code);
  if(e.code==='Escape'&&running&&!paused){pauseGame();return;}
  if((e.code==='KeyF'||e.code==='KeyE')&&!e.repeat)attemptSteal();
  if(e.code==='Space'&&!e.repeat)chargeStart();
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')chargeRelease();});
window.addEventListener('blur',()=>{keys.clear();if(charging)chargeRelease();});
document.querySelector('#start-button').addEventListener('click',startGame);
document.querySelector('#resume-button').addEventListener('click',resumeGame);
document.querySelector('#rematch-button').addEventListener('click',resetGame);
document.querySelector('#sound-toggle').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.querySelector('span:last-child').textContent=soundOn?'SOUND ON':'SOUND OFF';e.currentTarget.querySelector('.sound-icon').textContent=soundOn?'♫':'♪';if(soundOn)tone(560,.08,'sine',.03);});
document.querySelector('#mobile-shoot').addEventListener('pointerdown',e=>{e.preventDefault();chargeStart();});
document.querySelector('#mobile-shoot').addEventListener('pointerup',e=>{e.preventDefault();chargeRelease();});
document.querySelector('#mobile-shoot').addEventListener('pointercancel',chargeRelease);
document.querySelector('#mobile-steal').addEventListener('click',attemptSteal);
const stickEl=document.querySelector('#stick'), stickZone=document.querySelector('.stick-zone');let stickPointer=null;
stickZone.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickZone.setPointerCapture(e.pointerId);moveStick(e);});
stickZone.addEventListener('pointermove',e=>{if(stickPointer===e.pointerId)moveStick(e);});
function moveStick(e){const r=stickZone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=Math.min(40,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);stickX=Math.cos(a)*m/40;stickY=Math.sin(a)*m/40;stickEl.style.left=`calc(50% + ${Math.cos(a)*m}px)`;stickEl.style.top=`calc(50% + ${Math.sin(a)*m}px)`;}
function releaseStick(){stickPointer=null;stickX=stickY=0;stickEl.style.left='50%';stickEl.style.top='50%';}
stickZone.addEventListener('pointerup',releaseStick);stickZone.addEventListener('pointercancel',releaseStick);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
animate();
