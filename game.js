import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const chapters = [
['A Night at the Movies','The Tragedy','Park Row · Monarch Theatre','Young Bruce walks with his parents toward the Monarch Theatre, excited for a night at the movies and still holding his ice cream.','Martha Wayne','We’re nearly at the theatre, Bruce. Don’t drop your ice cream.'],
['Walking Through Gotham','The Tragedy','Park Row · Crime Alley','A young Bruce retraces the path that changed his life, searching for an answer in the city’s shadows.','Bruce','Why does everyone look away when they pass this alley?'],
['The Tragedy','The Tragedy','Crime Alley · The Moment','A single gunshot shatters a family. Bruce makes a promise no child should have to make.','Thomas Wayne','Bruce... don’t be afraid.'],
['The Funeral','The Tragedy','Gotham Cemetery · Wayne Plot','Rain falls over the Wayne family plot. Alfred stays beside the boy as the city carries on.','Alfred','You will never have to face the world alone, Master Bruce.'],
['An Empty Mansion','The Tragedy','Wayne Manor · East Wing','A grand home becomes a quiet prison. Find the keepsake Bruce left behind in his parents’ room.','Alfred','The house is very large, sir. It need not feel empty.'],
['Growing Up Without Parents','The Young Bruce Wayne','Wayne Manor · The Library','Years pass. Bruce studies history, medicine and the city’s long record of injustice.','Alfred','Knowledge is a tool, sir. What matters is how one chooses to use it.'],
["Alfred's Promise",'The Young Bruce Wayne','Wayne Manor · Conservatory','Alfred remembers the promise he made to the Waynes—and the one he makes to Bruce.','Alfred','I promised your parents I would protect you. I intend to keep it.'],
['Questions About Gotham','The Young Bruce Wayne','Gotham · Narrows District','Bruce slips into the Narrows to learn how the forgotten half of Gotham survives.','Street Medic','The city’s not short on heroes, kid. It’s short on people who stay.'],
['The Decision','The Young Bruce Wayne','Gotham · Riverside','A chance encounter forces Bruce to choose: look away, or finally act.','Bruce','I can’t change what happened. But I can choose what happens next.'],
['Leaving Home','The Young Bruce Wayne','Gotham · The Docks','Bruce leaves Gotham with little more than his name and a question: how do criminals think?','Alfred','Wherever you go, sir, remember who you are.'],
['The Road Begins','The Journey Begins','Far Country · Mountain Pass','Bruce’s search takes him far from Gotham. The first lesson is simple: survive the cold.','Guide','The mountain doesn’t care what your name is. Keep moving.'],
['Learning to Fight','The Journey Begins','Dojo · Stone Courtyard','A demanding teacher tests Bruce’s discipline in a sparring trial.','Instructor','A fight is won long before the first blow.'],
['The Detective','The Journey Begins','City Abroad · Old Quarter','Bruce studies a staged crime and learns to read the details everyone else misses.','Detective','Look at the things that don’t belong. That’s where a story starts.'],
['Facing Fear','The Journey Begins','Mountain · Cavern','In the dark, Bruce confronts the fear that has followed him since childhood.','Bruce','I’m not afraid of the dark. I’m afraid of what I might become.'],
['Returning Home','The Journey Begins','Gotham · Wayne Manor','Bruce returns to a city that has changed—and discovers how little has improved.','Alfred','Welcome home, sir. Gotham has not been resting.'],
['Wayne Manor','The Batcave','Wayne Manor · Grounds','The old home holds secrets. Search the grounds for the strange marks Bruce remembers.','Alfred','Your father had a rather adventurous streak, Master Bruce.'],
['The Hidden Cave','The Batcave','Wayne Estate · Underground','A hidden entrance opens into a vast cavern beneath the manor.','Bruce','A place to start over. A place to become something else.'],
["Alfred's Warning",'The Batcave','The Batcave · Workshop','Alfred sees the danger in Bruce’s plan. Bruce sees no other way.','Alfred','Fear is a powerful tool, sir. It can cut both ways.'],
['Building the Equipment','The Batcave','The Batcave · Armory','Prototype a utility belt and test its tools around the cave workshop.','Alfred','If you insist on jumping off rooftops, at least take a grapnel.'],
['The First Batsuit','The Batcave','The Batcave · Suit Gallery','A symbol takes shape. The final fitting begins the night Gotham gets a new legend.','Bruce','They need something to fear. Something they don’t understand.'],
['The First Night','The Dark Knight Rises','Gotham · East End Rooftops','Batman steps into the city. Stop an armed robbery and leave the criminals a warning.','Thug','You saw nothing! Get out of here!'],
["Gotham's Criminals",'The Dark Knight Rises','Gotham · Dixon Docks','A smuggling route points to a network that thinks the city belongs to them.','Dockworker','They’ve got the whole waterfront paid off. Almost the whole thing.'],
['The First Investigation','The Dark Knight Rises','Gotham · Crime Scene','Reconstruct a crime from a shell casing, a torn glove and one impossible footprint.','Gordon','You’re not police. But you’re asking the right questions.'],
['A Symbol of Fear','The Dark Knight Rises','Gotham · Abandoned Foundry','A new silhouette appears in a gang hideout. Make sure the rumor travels faster than the truth.','Gang lookout','What was that? Who’s there?'],
['The Batman','The Dark Knight Rises','Gotham · Cathedral Heights','The city finally has a name for its shadow. Batman follows a trail to a rooftop rendezvous.','Bruce','I am the night. I am Batman.'],
['Commissioner Gordon','Gotham’s Enemies','GCPD · Rooftop','A weary lieutenant risks his career to share a lead with a masked stranger.','Gordon','I don’t know what you are. But Gotham needs what you’re doing.'],
['The Penguin','Gotham’s Enemies','Gotham · Iceberg Lounge','A trail of counterfeit currency leads to Oswald Cobblepot’s glittering den.','Penguin','You can’t just waltz into my club, old chum.'],
['The Riddler','Gotham’s Enemies','Gotham · Municipal Archives','A taunting puzzle hides evidence of a city contract. Solve the trail before it disappears.','Riddler','What has keys but opens no locks? The answer is right in front of you.'],
['Two-Face','Gotham’s Enemies','Gotham · Courthouse','Harvey Dent’s past and present collide in a courthouse under siege.','Two-Face','Heads, I walk away. Tails, you do. Fair enough?'],
['The Joker','Gotham’s Enemies','Gotham · Grand Avenue','A calling card and a laugh echo through the city. The Joker wants an audience.','Joker','Why so serious, Gotham? The show’s just getting started!'],
['The Cat Burglar','Gotham’s Enemies','Gotham · Museum District','A nimble thief slips through a museum after closing. Follow the broken laser grid.','Museum Guard','Whatever she took, she left this behind.'],
['Meeting Catwoman','Gotham’s Enemies','Gotham · Rooftop Gardens','Batman meets the thief behind the trail. Neither is quite sure whether to trust the other.','Catwoman','Try to keep up, bat. I don’t wait around.'],
['A New Partner','Gotham’s Enemies','Wayne Manor · Study','A new face uncovers Bruce’s secret and insists on helping.','Dick Grayson','You can’t make me sit this out. I know what it’s like to lose everything.'],
['Robin','Gotham’s Enemies','Gotham · Training Rooftop','Bruce tests Dick’s agility and judgment before he ever takes to the streets.','Bruce','The point isn’t to be fearless. It’s to know what you’re fighting for.'],
['The Dynamic Duo','Gotham’s Enemies','Gotham · East End','Batman and Robin work together to dismantle a gang’s weapons exchange.','Robin','I thought you said this was a quiet stakeout.'],
['A City in Danger','The Final Threat','Gotham · Power Station','The city grid is failing. Trace the sabotage before entire neighborhoods go dark.','Gordon','The whole east side is on backup power. We’re running out of time.'],
["The Joker's Plan",'The Final Threat','Gotham · Amusement Mile','A series of clues reveals the Joker’s plan at the abandoned amusement park.','Joker','I left you a trail. Surely you can follow a few little breadcrumbs.'],
['Gotham Under Threat','The Final Threat','Gotham · Clock Tower','A citywide broadcast sets the clock ticking. Disable the transmitter and protect the people below.','Alfred','Sir, the signal is coming from the clock tower. Please be careful.'],
['The Final Confrontation','The Final Threat','Gotham · Monarch Theatre','The final confrontation returns to the place where it all began. Stop the Joker and end the night.','Joker','Back where it started, Bats. Isn’t that poetic?'],
['The Legend of Batman','The Final Threat','Gotham · Sunrise Over the Narrows','Dawn breaks over Gotham. The city has a guardian now, and the story is only beginning.','Alfred','The city is safer tonight, sir. That is a beginning.']
];
const arcs=['THE TRAGEDY','THE YOUNG BRUCE WAYNE','THE JOURNEY BEGINS','THE BATCAVE','THE DARK KNIGHT RISES','GOTHAM’S ENEMIES','THE DYNAMIC DUO','THE FINAL THREAT'];
const arcIndex=i=>i<5?0:i<10?1:i<15?2:i<20?3:i<25?4:i<30?5:i<35?6:7;
const $=s=>document.querySelector(s), canvas=$('#world');
let scene,camera,renderer,clock,player,playerModel,childModel,parents=[],parkedCars=[],pedestrians=[],clue,trophy,exitMarker,landmarks=[],rain=[],cityGroup,groundPlane,scanMode=false,interactTarget=null,dialogueQueue=[],dialogueBusy=false,gameActive=false;
let cameraOrbit=0,draggingCamera=false,lastPointerX=0,lastPointerY=0,cameraHeight=4.4;
let current=0, completed=new Set(), collected=new Set(), objectivesDone={clue:false,trophy:false};
try{const saved=JSON.parse(localStorage.getItem('batmanBeginning40')||'{}');current=Math.min(chapters.length-1,Math.max(0,saved.current||0));completed=new Set(saved.completed||[]);collected=new Set(saved.collected||[])}catch(e){}
const keys={};
function save(){localStorage.setItem('batmanBeginning40',JSON.stringify({current,completed:[...completed],collected:[...collected]}))}
function mat(color,rough=.8,metal=0,emissive=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive:color,emissiveIntensity:emissive})}
function box(parent,x,y,z,w,h,d,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m}
function sphere(parent,x,y,z,r,material){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),material);m.position.set(x,y,z);parent.add(m);return m}
function setup(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x09131f);scene.fog=new THREE.FogExp2(0x09131f,.012);
 camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,240);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 scene.add(new THREE.HemisphereLight(0x9abed1,0x151622,2.0));const moon=new THREE.DirectionalLight(0xc0e1ec,2.3);moon.position.set(-20,36,16);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
 groundPlane=new THREE.Mesh(new THREE.PlaneGeometry(240,240),mat(0x111921,.43,.28));groundPlane.rotation.x=-Math.PI/2;groundPlane.receiveShadow=true;scene.add(groundPlane);
 buildCity();buildPlayer();buildRain();
 player.position.set(0,0,9);camera.position.set(0,5,17);clock=new THREE.Clock();window.addEventListener('resize',resize);animate();
}
function buildCity(){
 cityGroup=new THREE.Group();scene.add(cityGroup);
  const road=mat(0x111821,.48,.18), sidewalk=mat(0x29323a,.8), buildingMats=[0x202c38,0x26323b,0x1b2832,0x2a3036,0x202a34].map(c=>mat(c,.75,.12));
 box(cityGroup,0,-.17,0,240,.3,240,road);
 // Four avenues, curbs and reflective lane marks
 for(const axis of ['x','z'])for(const n of [-18,18]){let curb=box(cityGroup,axis==='x'?0:.1,.005,axis==='x'?n:.1,axis==='x'?240:11,.04,axis==='x'?11:240,sidewalk);}
 const lineMat=new THREE.MeshBasicMaterial({color:0x647780,transparent:true,opacity:.35});
 for(let x=-110;x<110;x+=7)for(let z of [-18,18])box(cityGroup,x,.012,z,3,.015,.1,lineMat);
 // Tower blocks on a loose city grid, leaving wide streets around the player.
 for(let gx=-4;gx<=4;gx++)for(let gz=-4;gz<=4;gz++){
  if(Math.abs(gx)<=1&&Math.abs(gz)<=1)continue;
  const cx=gx*26+(Math.random()-.5)*3,cz=gz*26+(Math.random()-.5)*3,w=12+Math.random()*7,d=12+Math.random()*7,h=12+Math.random()*42;
  const b=box(cityGroup,cx,h/2-.2,cz,w,h,d,buildingMats[Math.floor(Math.random()*buildingMats.length)]);b.castShadow=true;b.receiveShadow=true;
  const roof=box(cityGroup,cx,h+.0,cz,w+.2,.22,d+.2,mat(0x33404a));
  // lit windows on both street-facing sides
  const windowMat=new THREE.MeshBasicMaterial({color:0xffd18a,transparent:true,opacity:.68});
  for(let yy=3;yy<h-2;yy+=3.8){for(let xx=-w/2+1.6;xx<w/2-1;xx+=3.2){if(Math.random()<.58)continue;const win=box(cityGroup,cx+xx,yy,cz+d/2+.015,1.05,1.45,.04,windowMat);win.material=windowMat; if(Math.random()<.35)win.visible=false;}}
  // Rooftop antenna
  if(Math.random()<.68){const mast=box(cityGroup,cx,h+1.1,cz,.12,2.2,.12,mat(0x56636a,.35,.55));sphere(cityGroup,cx,h+2.35,cz,.18,mat(0x77d8d1,.25,.1,.7));}
 }
 // Distinct Gotham landmark tower
 // The skyline is deliberately varied; no single tower anchors every chapter.


 // Street lamps with glowing heads
 for(let x=-46;x<=46;x+=23)for(let z of [-24,24]){const pole=box(cityGroup,x,3,z,.14,6,.14,mat(0x4c5961,.5,.5));box(cityGroup,x,6,z,.9,.13,.5,mat(0x52636c,.45,.4));const glow=new THREE.PointLight(0x9acdd0,11,13,2);glow.position.set(x,5.7,z);cityGroup.add(glow);}
}
function buildPlayer(){
 player=new THREE.Group();scene.add(player);playerModel=new THREE.Group();player.add(playerModel);
 const suit=mat(0x101822,.48,.25), capeMat=new THREE.MeshStandardMaterial({color:0x080d15,roughness:.7,side:THREE.DoubleSide}), skin=mat(0x9c765f);
 const torso= new THREE.Mesh(new THREE.CapsuleGeometry(.43,.88,5,8),suit);torso.position.y=1.22;torso.castShadow=true;playerModel.add(torso);
 // Face details point along local +Z and inherit the player’s movement heading.
 const headGroup=new THREE.Group();headGroup.position.y=2.12;playerModel.add(headGroup);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,14),skin);head.castShadow=true;headGroup.add(head);
  // Wrap the cowl over the back of the head as well as the face.
  const backCowl=new THREE.Mesh(new THREE.SphereGeometry(.325,18,14,0,Math.PI*2,0,Math.PI*.72),suit);backCowl.position.z=-.04;backCowl.scale.set(1.02,1.04,.96);backCowl.rotation.x=Math.PI*.02;backCowl.castShadow=true;headGroup.add(backCowl);
 const mask=new THREE.Mesh(new THREE.SphereGeometry(.31,18,14),suit);mask.position.z=.09;mask.scale.set(1.03,1.05,.82);mask.castShadow=true;headGroup.add(mask);
 const brow=new THREE.Mesh(new THREE.BoxGeometry(.50,.075,.035),suit);brow.position.set(0,.17,.35);brow.castShadow=true;headGroup.add(brow);
 // Put the eye sockets in front of the cowl shell so the openings remain visible.
 const socketMat=new THREE.MeshBasicMaterial({color:0x03070b});
 const eyeMat=new THREE.MeshBasicMaterial({color:0xeafcff});
 for(const x of [-.105,.105]){
  const socket=new THREE.Mesh(new THREE.BoxGeometry(.155,.072,.022),socketMat);socket.position.set(x,.10,.35);socket.rotation.z=x<0?.12:-.12;headGroup.add(socket);
  const eye=new THREE.Mesh(new THREE.BoxGeometry(.105,.026,.018),eyeMat);eye.position.set(x,.10,.369);eye.rotation.z=x<0?.12:-.12;headGroup.add(eye);
 }
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.055,.14,5),suit);nose.position.set(0,.01,.36);nose.rotation.x=Math.PI/2;nose.castShadow=true;headGroup.add(nose);
 const cowl=new THREE.Mesh(new THREE.ConeGeometry(.14,.48,5),suit);cowl.position.set(-.19,.36,0);cowl.rotation.z=-.12;headGroup.add(cowl);const cowl2=cowl.clone();cowl2.position.x=.19;headGroup.add(cowl2);
 // Cape hangs from the back (local -Z), clear of the face and chest.
 const cape=new THREE.Mesh(new THREE.ConeGeometry(.76,1.75,10,2,true),capeMat);
 cape.position.set(0,1.05,-.42);
 cape.rotation.x=Math.PI;
 cape.scale.set(1.12,.92,.52);
 cape.castShadow=true;
 playerModel.add(cape);
 for(const x of [-.24,.24]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.7,4,6),suit);leg.position.set(x,.35,0);leg.castShadow=true;playerModel.add(leg);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.65,4,6),suit);arm.position.set(x*2,1.35,0);arm.rotation.z=x<0?.12:-.12;playerModel.add(arm);}
 // Child Bruce is about eight years old in the opening chapters; keep him distinct from Batman.
 childModel=new THREE.Group();player.add(childModel);
 const coat=mat(0x26374a,.85),pants=mat(0x554b43,.9),shirt=mat(0xc5c0b4,.9),hair=mat(0x241d1a,.9),childSkin=mat(0xc99578,.9),shoe=mat(0x17191b,.8),scarf=mat(0x7d2c2c,.85);
 const childTorso=new THREE.Mesh(new THREE.BoxGeometry(.48,.58,.32),coat);childTorso.position.y=.79;childTorso.castShadow=true;childModel.add(childTorso);
 const collar=new THREE.Mesh(new THREE.BoxGeometry(.23,.12,.34),shirt);collar.position.set(0,1.04,.015);childModel.add(collar);
 const scarfPiece=new THREE.Mesh(new THREE.BoxGeometry(.28,.11,.35),scarf);scarfPiece.position.set(0,1.10,.025);childModel.add(scarfPiece);
 const childHead=new THREE.Mesh(new THREE.SphereGeometry(.235,16,12),childSkin);childHead.position.set(0,1.34,.015);childHead.castShadow=true;childModel.add(childHead);
 const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.242,16,12,0,Math.PI*2,0,Math.PI*.62),hair);hairCap.position.set(0,1.39,-.025);hairCap.castShadow=true;childModel.add(hairCap);
 const childEyeMat=new THREE.MeshBasicMaterial({color:0x201916});
 for(const x of [-.075,.075]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),childEyeMat);eye.position.set(x,1.37,.23);childModel.add(eye);}
 for(const x of [-.13,.13]){
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.32,4,6),pants);leg.position.set(x,.31,0);leg.castShadow=true;childModel.add(leg);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.17,.11,.27),shoe);boot.position.set(x,.075,.045);boot.castShadow=true;childModel.add(boot);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.35,4,6),coat);arm.position.set(x*2,.81,.015);arm.rotation.z=x<0?.18:-.18;arm.castShadow=true;childModel.add(arm);
 }
 sphere(childModel,.46,.59,.04,.085,childSkin);
 const iceCream=new THREE.Group();iceCream.position.set(.49,.68,.08);childModel.add(iceCream);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.085,.25,8),mat(0xc58a4d,.9));cone.rotation.z=Math.PI;cone.position.y=.015;cone.castShadow=true;iceCream.add(cone);
 const scoop=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),mat(0xf0c6c2,.72));scoop.position.y=.17;scoop.scale.set(1,.88,1);scoop.castShadow=true;iceCream.add(scoop);
 childModel.userData.iceCream=iceCream;
  buildParents();
}
function buildParents(){
 const makeParent=(coatColor,pantsColor,hairColor,skinColor,shirtColor,isMartha)=>{
  const group=new THREE.Group(),arms=[],legs=[];player.add(group);
  const coat=mat(coatColor,.84),pants=mat(pantsColor,.9),hair=mat(hairColor,.88),skin=mat(skinColor,.9),shirt=mat(shirtColor,.9),shoe=mat(0x171719,.8);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.72,4,8),coat);torso.position.y=1.12;torso.castShadow=true;group.add(torso);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.17,8),skin);neck.position.y=1.62;group.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.255,14,12),skin);head.position.set(0,1.88,.015);head.castShadow=true;group.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.27,14,10),hair);hairCap.position.set(0,1.98,-.045);hairCap.scale.set(1.02,.68,1.02);hairCap.castShadow=true;group.add(hairCap);
  if(isMartha){for(const x of [-.22,.22]){const lock=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.35,4,8),hair);lock.position.set(x,1.8,-.005);lock.castShadow=true;group.add(lock);}}
  else{const part=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),hair);part.position.set(-.1,2.08,.025);part.scale.set(1,.34,.8);group.add(part);}
  const eyes=new THREE.MeshBasicMaterial({color:0x211916});for(const x of [-.075,.075]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),eyes);eye.position.set(x,1.91,.245);group.add(eye);}
  const lapel=new THREE.Mesh(new THREE.ConeGeometry(.12,.34,4),shirt);lapel.position.set(0,1.43,.285);group.add(lapel);
  if(isMartha){const scarf=new THREE.Mesh(new THREE.BoxGeometry(.35,.12,.34),mat(0x9a675d,.85));scarf.position.set(0,1.54,.04);group.add(scarf);}
  else{const tie=new THREE.Mesh(new THREE.BoxGeometry(.07,.34,.035),mat(0x773b3b,.7));tie.position.set(0,1.25,.306);group.add(tie);}
  for(const x of [-.15,.15]){const pivot=new THREE.Group();pivot.position.set(x,.69,0);group.add(pivot);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.47,4,7),pants);leg.position.y=-.31;leg.castShadow=true;pivot.add(leg);const foot=new THREE.Mesh(new THREE.BoxGeometry(.19,.1,.3),shoe);foot.position.set(0,-.59,.055);pivot.add(foot);legs.push(pivot);}
  for(const x of [-.39,.39]){const pivot=new THREE.Group();pivot.position.set(x,1.45,0);group.add(pivot);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.09,.48,4,7),coat);arm.position.y=-.27;arm.castShadow=true;pivot.add(arm);arms.push(pivot);}
  group.position.set(isMartha?-1.18:1.18,0,isMartha?.18:-.18);
  return {group,arms,legs};
 };
 parents=[makeParent(0x563c3b,0x292a32,0x39251f,0xd1a083,0xcac1b2,true),makeParent(0x303b49,0x282b30,0x332822,0xb98265,0xd0c8b7,false)];
}
function buildRain(){const geo=new THREE.BufferGeometry(),pos=[];for(let i=0;i<420;i++)pos.push((Math.random()-.5)*100,Math.random()*35,(Math.random()-.5)*100);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const rainmat=new THREE.PointsMaterial({color:0xa8d8dd,size:.075,transparent:true,opacity:.48});const p=new THREE.Points(geo,rainmat);scene.add(p);rain.push(p);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
const missionGroup=new THREE.Group();scene?.add(missionGroup);
function clearGroup(g){while(g.children.length){const o=g.children.pop();o.parent=null;if(o.geometry)o.geometry.dispose();}}
function makeMarker(x,z,color){const group=new THREE.Group();group.position.set(x,0,z);missionGroup.add(group);const ring=new THREE.Mesh(new THREE.TorusGeometry(.68,.045,8,32),new THREE.MeshBasicMaterial({color}));ring.rotation.x=Math.PI/2;ring.position.y=.12;group.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.025,.35,2.4,14,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.18,side:THREE.DoubleSide}));beam.position.y=1.3;group.add(beam);const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.25,1),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:2,metalness:.3,roughness:.2}));orb.position.y=1.15;group.add(orb);const light=new THREE.PointLight(color,2.4,5);light.position.y=1;group.add(light);return group;}
function isIndoorScene(location){return /East Wing|Library|Conservatory|Underground|Batcave|Workshop|Armory|Suit Gallery|Cavern|Iceberg Lounge|Municipal Archives|Courthouse|Museum District|Abandoned Foundry|Study/.test(location);}
function buildTheatre(parent){
 const stone=mat(0x493a3a,.82),trim=mat(0xc29a56,.48,.28),glass=mat(0x172b37,.24,.35,.5),glow=new THREE.MeshBasicMaterial({color:0xffbd62});
 box(parent,0,4.2,-25,18,8.4,2.2,stone);
 box(parent,0,8.55,-25,19,.35,2.6,trim);
 box(parent,0,6.35,-23.82,11,1.35,.2,mat(0x251d25,.5));
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;const ctx=signCanvas.getContext('2d');
 ctx.fillStyle='#241921';ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#e6bb73';ctx.lineWidth=12;ctx.strokeRect(12,12,1000,232);
 ctx.textAlign='center';ctx.fillStyle='#ffe0a2';ctx.font='bold 112px Georgia';ctx.fillText('MONARCH',512,133);ctx.fillStyle='#fff0cc';ctx.font='bold 42px Arial';ctx.fillText('PICTURE PALACE',512,202);
 const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(10.5,1.15),new THREE.MeshBasicMaterial({map:signTexture}));sign.position.set(0,6.35,-23.68);parent.add(sign);
 box(parent,0,5.25,-23.65,12,.18,.42,trim);
 for(let x=-5.4;x<=5.4;x+=1.2){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),glow);bulb.position.set(x,5.23,-23.38);parent.add(bulb);}
 for(const x of [-7,7]){box(parent,x,4.2,-23.72,1.7,5.7,.3,trim);box(parent,x,4.2,-23.52,1.15,4.9,.12,glass);box(parent,x,7.35,-23.45,2.2,.22,.48,trim);}
 for(const x of [-2.25,2.25]){box(parent,x,2.05,-23.75,2.15,3.8,.22,mat(0x18202b,.72));box(parent,x,2.05,-23.58,1.78,3.4,.1,mat(x<0?0x761f35:0x15516a,.5,.1,.7));}
 // Bright film posters and a ticket booth make the facade read clearly as a cinema.
 for(const [x,accent,label] of [[-5.2,'#d6493e','TONIGHT'],[5.2,'#377b9c','COMING SOON']]){
  const posterCanvas=document.createElement('canvas');posterCanvas.width=256;posterCanvas.height=384;const pctx=posterCanvas.getContext('2d');
  const gradient=pctx.createLinearGradient(0,0,0,384);gradient.addColorStop(0,accent);gradient.addColorStop(1,'#111923');pctx.fillStyle=gradient;pctx.fillRect(0,0,256,384);
  pctx.fillStyle='#f7d991';pctx.beginPath();pctx.arc(128,142,66,0,Math.PI*2);pctx.fill();pctx.fillStyle='#18202a';pctx.beginPath();pctx.moveTo(60,270);pctx.lineTo(128,145);pctx.lineTo(196,270);pctx.fill();
  pctx.fillStyle='#fff0ce';pctx.textAlign='center';pctx.font='bold 30px Georgia';pctx.fillText('THE',128,315);pctx.font='bold 24px Georgia';pctx.fillText(label,128,350);
  const posterTexture=new THREE.CanvasTexture(posterCanvas);posterTexture.colorSpace=THREE.SRGBColorSpace;
  const poster=new THREE.Mesh(new THREE.PlaneGeometry(1.35,2.05),new THREE.MeshBasicMaterial({map:posterTexture}));poster.position.set(x,3.1,-23.48);parent.add(poster);
  const frame=box(parent,x,3.1,-23.56,1.5,2.2,.09,trim);frame.position.z=-23.57;
 }
 box(parent,0,1.5,-23.72,2.4,3,.35,mat(0x181720,.54));
 box(parent,-4.45,1.75,-23.62,1.55,1.6,.24,mat(0x20272c,.45));box(parent,-4.45,2,-23.47,1.12,.62,.06,glass);
 box(parent,-4.45,2.65,-23.44,1.8,.13,.36,trim);
 for(const x of [-1.25,1.25]){const column=box(parent,x,3.1,-23.35,.28,5.8,.35,trim);column.castShadow=true;}
 const canopy=box(parent,0,4.55,-22.95,13,.28,1.4,mat(0x8c2635,.52,.1));canopy.castShadow=true;
}
function buildParkedCars(parent){
 parkedCars=[];
 const spots=[[-12,-10,0,0x633039],[12,-13,Math.PI,0x385d78],[-12,-23,0,0x514f43],[12,-25,Math.PI,0x80663b],[-6.8,4,Math.PI*.5,0x304b64],[6.8,4,Math.PI*.5,0x69363a]];
 for(const [x,z,rotation,color] of spots){
  const group=new THREE.Group();group.position.set(x,.05,z);group.rotation.y=rotation;parent.add(group);
  const paint=mat(color,.62,.18),dark=mat(0x10151a,.38,.35),glass=mat(0x1b3540,.18,.3,.12);
  const body=box(group,0,.55,0,1.8,.62,3.6,paint);body.castShadow=true;body.receiveShadow=true;
  box(group,0,1.05,-.05,1.55,.72,2.05,dark).castShadow=true;
  box(group,0,1.03,.92,1.42,.58,.08,glass);box(group,0,1.03,-1.02,1.42,.58,.08,glass);
  box(group,0,.48,1.72,.08,.18,.12,mat(0xe9d69a,.25,.1,.9));box(group,0,.48,-1.72,.08,.18,.12,mat(0xd84a35,.25,.1,.7));
  const tireMat=mat(0x090b0d,.72);
  for(const wx of [-.96,.96])for(const wz of [-1.15,1.15]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.18,10),tireMat);tire.position.set(wx,.34,wz);tire.rotation.z=Math.PI/2;tire.castShadow=true;group.add(tire);}
  parkedCars.push(group);
 }
}
function buildPedestrians(parent){
 pedestrians=[];
 const palette=[[0x4f3a32,0x6c6a5d],[0x26394a,0x5d4a3b],[0x752f3b,0x343e46],[0x39453a,0x8a7461],[0x262d38,0x67584b],[0x6a5536,0x30363d]];
 const starts=[[-10,-2],[10,-5],[-6,-10],[7,-13],[-12,-16],[12,-19]];
 starts.forEach((p,i)=>{
  const [px,pz]=p;const [coatColor,pantsColor]=palette[i%palette.length];
  const group=new THREE.Group();group.position.set(px,0,pz);group.rotation.y=Math.PI;parent.add(group);
  const coat=mat(coatColor,.85),pants=mat(pantsColor,.9),skin=mat([0xc99578,0xb77f61,0x7f5a46][i%3],.9),shoe=mat(0x17191b,.8);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.58,4,7),coat);torso.position.y=.92;torso.castShadow=true;group.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),skin);head.position.y=1.51;head.castShadow=true;group.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.196,12,8,0,Math.PI*2,0,Math.PI*.58),mat(0x30231f,.9));hair.position.set(0,1.57,-.02);group.add(hair);
  const legs=[],arms=[];
  for(const x of [-.11,.11]){const leg=new THREE.Group();leg.position.set(x,.48,0);group.add(leg);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(.072,.32,4,6),pants);mesh.position.y=-.21;mesh.castShadow=true;leg.add(mesh);const foot=new THREE.Mesh(new THREE.BoxGeometry(.12,.07,.22),shoe);foot.position.set(0,-.42,.035);leg.add(foot);legs.push(leg);}
  for(const x of [-.29,.29]){const arm=new THREE.Group();arm.position.set(x,1.18,0);group.add(arm);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.38,4,6),coat);mesh.position.y=-.21;mesh.castShadow=true;arm.add(mesh);arms.push(arm);}
  pedestrians.push({group,legs,arms,baseX:px,speed:.42+.08*(i%3),phase:i*.9});
 });
}
function buildBatcave(parent,location){
  const rock=mat(0x202a30,.96),stone=mat(0x34434a,.88),dark=mat(0x101a20,.72,.2),metal=mat(0x53636a,.42,.65),cyan=mat(0x38c6d0,.25,.25,1.15),warm=mat(0xe4a64d,.35,.15,.65);
  const roof=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),rock);roof.position.set(0,8,-2);roof.scale.set(23,5.5,31);parent.add(roof);
  // Jagged cavern walls and hanging stalactites establish a deep underground space.
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2,x=Math.cos(a)*20,z=Math.sin(a)*24-2;const boulder=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*2,1),i%3?rock:stone);boulder.position.set(x,2+Math.random()*2,z);boulder.scale.y=1.15;boulder.castShadow=true;parent.add(boulder);if(i%2===0){const spike=new THREE.Mesh(new THREE.ConeGeometry(.45+Math.random()*.55,2+Math.random()*2,7),rock);spike.position.set(x*.78,6.1,z*.78);spike.rotation.z=Math.PI;parent.add(spike);}}
  // A monumental natural arch frames the cave mouth rather than a city facade.
  for(const x of [-7,7]){const pillar=box(parent,x,4,-24,2.1,8,2.4,stone);pillar.rotation.z=x<0?-.12:.12;}
  const arch=new THREE.Mesh(new THREE.TorusGeometry(6.6,.9,8,24,Math.PI),stone);arch.position.set(0,4,-24);arch.rotation.z=Math.PI;parent.add(arch);
  const dais=box(parent,0,.2,-1,10,.4,7,dark);dais.castShadow=true;
  for(const x of [-4,4]){const light=new THREE.PointLight(0x3bc8d4,34,19,2);light.position.set(x,4,0);parent.add(light);}
  // Reflective underground pools and a narrow waterfall give the chamber depth.
  const water=new THREE.Mesh(new THREE.CircleGeometry(5,32),new THREE.MeshStandardMaterial({color:0x12363e,roughness:.18,metalness:.5,emissive:0x06252c,emissiveIntensity:.8}));water.rotation.x=-Math.PI/2;water.position.set(-12,.025,-8);parent.add(water);
  box(parent,-19,4,-17,.16,7,.35,mat(0x398b95,.22,.35,.45));
  if(/Workshop|Armory/.test(location)){
    box(parent,-8,1.15,4,7,.32,2,dark);for(let x=-10.7;x<=-5.3;x+=1.8){box(parent,x,.55,4,.16,1.1,.16,metal);box(parent,x,1.65,4,.16,.75,.16,metal);}
    for(let x=8;x<=12;x+=2){box(parent,x,2,-10,1.2,4,.6,dark);for(let y=.8;y<3.6;y+=1.15)box(parent,x,y,-9.65,1.05,.08,.08,metal);}
    for(let i=0;i<3;i++){const monitor=box(parent,-8+i*2.5,2.4,2,.95,.72,.08,mat(0x14313b,.25,.25,.8));monitor.rotation.y=.18;}
    for(let x of [-11,11]){const lamp=new THREE.PointLight(0xffa64f,12,10,2);lamp.position.set(x,3,3);parent.add(lamp);}
  }
  if(/Suit Gallery/.test(location)){
    for(let x of [-8,0,8]){const plinth=box(parent,x,.55,-7,2.5,1.1,2.5,dark);const suit=new THREE.Group();suit.position.set(x,1.1,-7);parent.add(suit);box(suit,0,1.25,0,.9,1.35,.42,mat(0x121820,.48,.35));sphere(suit,0,2.15,0,.34,mat(0x121820,.42,.4));for(let side of [-1,1]){box(suit,side*.57,1.18,0,.24,.9,.28,mat(0x121820,.48,.35));box(suit,side*.22,.35,0,.27,.85,.3,mat(0x121820,.48,.35));}const spot=new THREE.SpotLight(0x7bdce0,26,13,.42,.5,1.4);spot.position.set(x,7,-4);spot.target.position.set(x,1.5,-7);parent.add(spot,spot.target);}
  }
  if(/Underground/.test(location)){for(let i=0;i<5;i++){const crystal=new THREE.Mesh(new THREE.ConeGeometry(.55,2.2,6),cyan);crystal.position.set(-5+i*2.5,.9,-11-Math.sin(i)*2);parent.add(crystal);}}
}
function buildDistinctLocation(parent,location){
  const wall=mat(0x35404a,.88),brick=mat(0x3b3030,.93),trim=mat(0x66747a,.62,.35),glow=mat(0x46c9d1,.3,.2,.9);
  if(/Cemetery|Grave/.test(location)){for(let x=-8;x<=8;x+=3.2){const g=box(parent,x,.65,-22,.9,1.3,.28,mat(0x788184,.9));box(parent,x,.7,-22,.08,1.4,.34,mat(0x343b40));box(parent,x,.8,-22,.3,.08,.35,mat(0x343b40));}return;}
  if(/Docks|Riverside|Waterfront/.test(location)){for(let x=-10;x<=10;x+=4){box(parent,x,.55,-22,3.3,1.1,3.6,mat(x%2?0x5c4336:0x40525c,.9));box(parent,x,1.15,-22,3.5,.12,3.8,trim);}for(let x of [-12,12])box(parent,x,.6,-22,.25,1.2,.25,trim);return;}
  if(/Mountain|Pass/.test(location)){for(let i=0;i<12;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*3,0),i%2?wall:mat(0x293d3b,.95));rock.position.set(-17+i*3.1,Math.random()*1.4,-22-Math.random()*5);rock.castShadow=true;parent.add(rock);}for(let x of [-13,13]){const trunk=box(parent,x,2,-17,.28,4,.28,mat(0x49372b));const pine=new THREE.Mesh(new THREE.ConeGeometry(2,5,7),mat(0x20382c));pine.position.set(x,5,-17);parent.add(pine);}return;}
  if(/Dojo|Courtyard/.test(location)){box(parent,0,3,-23,18,6,.8,brick);for(let x of [-8,8]){box(parent,x,2,-21,.6,4,.6,trim);box(parent,x,4.2,-21,4,.3,1.2,mat(0x28272a));}for(let x=-6;x<=6;x+=3)box(parent,x,1,-22,1.2,2,.08,mat(0x17232b,.4,.1,.4));return;}
  if(/Wayne Manor|Manor · Grounds|East Wing|Study/.test(location)){box(parent,0,3,-25,16,6,9,mat(0x33343a,.8));for(let x of [-5,0,5])box(parent,x,3,-20.4,1.4,2.2,.08,mat(0x8bcbd0,.3,.2,.3));for(let x of [-6,6]){const wing=box(parent,x,2.3,-25,4,4.6,8,wall);box(parent,x,4.8,-25,4.4,.35,8.4,mat(0x20252d));}box(parent,0,6.2,-25,17,.4,10,mat(0x20252d));return;}
  if(/Rooftop|Heights|Cathedral/.test(location)){for(let x of [-12,12])box(parent,x,1,-20,.5,2,.5,trim);for(let x=-11;x<=11;x+=2)box(parent,x,.25,-20,1.8,.5,.5,wall);box(parent,-8,1.2,-13,3,2.4,2,wall);const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,2.6,12),trim);tank.position.set(8,1.3,-15);parent.add(tank);return;}
  if(/Crime Alley|Narrows|Crime Scene|East End|Grand Avenue/.test(location)){for(let x of [-13,13]){box(parent,x,5,-19,2,10,26,brick);for(let y=1;y<9;y+=2)for(let w=-1;w<=1;w+=1.2)box(parent,x<0?x+1.02:x-1.02,y,-22+w, .08,1,.65,mat(0xffc56e,.3,.1,.35));}for(let x of [-8,8]){box(parent,x,2,-18,2,1.2,1.2,mat(0x253139));box(parent,x,4,-22,.3,4,.3,trim);}return;}
  if(/Library|Archives/.test(location)){for(let x of [-8,-4,0,4,8]){box(parent,x,2.2,-22,2.4,4.4,.35,wall);for(let y=.8;y<4;y+=.85)box(parent,x,y,-21.75,2.1,.08,.08,trim);}return;}
  if(/Power Station|Foundry/.test(location)){for(let x of [-8,-4,0,4,8]){const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,7,10),trim);pipe.position.set(x,3.5,-22);parent.add(pipe);box(parent,x,1,-22,1.8,.25,1.8,darkMetal());}const glowBar=box(parent,0,4,-20,13,.2,.2,glow);return;}
  if(/Iceberg Lounge|Museum|Courthouse/.test(location)){const color=/Lounge/.test(location)?0x6a344b:/Museum/.test(location)?0x9a8457:0x6b7378;for(let x of [-8,-4,0,4,8]){const c=box(parent,x,3,-23,1.1,6,1.1,mat(color,.55,.25));c.castShadow=true;}box(parent,0,6.2,-23,19,.35,2,trim);return;}
  // Alley, park and neighborhood scenes get street furniture—not a generic gateway.
  for(let x of [-11,11]){box(parent,x,3,-22,1.3,6,1.3,brick);box(parent,x,6.2,-22,2,.3,2,trim);}box(parent,-7,.6,-15,2.8,1.2,1.1,wall);box(parent,8,.8,-18,1.4,1.6,1.2,trim);
}
function darkMetal(){return mat(0x18232a,.65,.5);}
function showBlackThen(cb,hold=520){
 const fade=$('#screen-fade');
 if(!fade){cb();return;}
 fade.classList.add('active');
 setTimeout(()=>{
   cb();
   setTimeout(()=>fade.classList.remove('active'),hold);
 },480);
}
function enterChapter(n){
 showBlackThen(()=>{
   $('#chapter-complete').classList.add('hidden');
   $('#chapter-menu').classList.add('hidden');
   $('#intro').classList.add('hidden');
   prepareChapter(n,true);
   gameActive=false;
 });
}
function prepareChapter(n,showCard=true){
 current=Math.max(0,Math.min(chapters.length-1,n));const data=chapters[current];objectivesDone={clue:false,trophy:collected.has(current)};
 if(missionGroup.parent)missionGroup.parent.remove(missionGroup);clearGroup(missionGroup);scene.add(missionGroup);parkedCars=[];pedestrians=[];
 const childEra=current<5;playerModel.visible=!childEra;childModel.visible=childEra;parents.forEach(parent=>parent.group.visible=current===0);childModel.userData.iceCream.visible=current<=1;
 const sceneLocation=chapters[current][2];const batcave=/(Batcave|Underground|Cavern)/.test(sceneLocation);
  let spawn=[0,0,9],cameraOffset=[0,4.4,16];
  if(batcave){spawn=[0,0,10];cameraOffset=[0,5.2,17];}
  else if(/Cemetery|Wayne Manor|East Wing|Study|Conservatory/.test(sceneLocation)){spawn=[-3,0,11];cameraOffset=[-3,4.2,18];}
  else if(/Docks|Riverside|Waterfront|Power Station|Foundry/.test(sceneLocation)){spawn=[0,0,12];cameraOffset=[0,4.8,19];}
  else if(/Rooftop|Cathedral|Heights|Gardens|Training/.test(sceneLocation)){spawn=[0,0,7];cameraOffset=[0,5.5,14];}
  else if(/Mountain|Pass|Dojo|Old Quarter/.test(sceneLocation)){spawn=[3,0,10];cameraOffset=[3,4.7,17];}
  else if(/Crime Alley|Narrows|East End|Grand Avenue|Amusement|Museum|Courthouse|Iceberg|Archives/.test(sceneLocation)){spawn=[-2,0,10];cameraOffset=[-2,4.5,17];}
  cameraOrbit=0;cameraHeight=cameraOffset[1];player.position.set(spawn[0],spawn[1],spawn[2]);player.rotation.y=current===0?Math.PI:0;camera.position.set(cameraOffset[0],cameraOffset[1],cameraOffset[2]);camera.lookAt(player.position.x,childEra?0.9:1.25,player.position.z);
 clue=makeMarker(8,-7,0x68e4d8);trophy=collected.has(current)?null:makeMarker(-8,-6,0xf5c777);exitMarker=makeMarker(0,-18,0xa6c9d8);exitMarker.visible=false;
 // A small scene-specific landmark anchors each mission and gives the district its own silhouette.
  const outdoor=!isIndoorScene(sceneLocation);
  scene.background=new THREE.Color(outdoor?0x09131f:0x070d14);scene.fog=new THREE.FogExp2(outdoor?0x09131f:0x070d14,outdoor?.012:.008);
  if(outdoor){for(const x of [-10,10]){const trunk=box(missionGroup,x,1.35,-25,.25,2.7,.25,mat(0x3b3028,.95));trunk.castShadow=true;const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),mat(0x1d3229,.9));crown.position.set(x,3,-25);crown.castShadow=true;missionGroup.add(crown);}box(missionGroup,-12,.7,-16,1.8,.18,.55,mat(0x40515a,.7));box(missionGroup,12,.7,-16,1.8,.18,.55,mat(0x40515a,.7));}
 if(outdoor)buildParkedCars(missionGroup);
 if(/Theatre|Theater|Monarch|Cinema|Amusement/.test(sceneLocation))buildPedestrians(missionGroup);
 if(batcave){
  buildBatcave(missionGroup,sceneLocation);
 }else if(/Theatre|Theater|Monarch|Cinema|Amusement/.test(sceneLocation)){
  buildTheatre(missionGroup);
 }else{
  buildDistinctLocation(missionGroup,sceneLocation);
 }
 $('#chapter-label').innerHTML=`CHAPTER ${String(current+1).padStart(2,'0')} <i>·</i> ${data[0].toUpperCase()}`;
 $('#arc-label').textContent=`ARC ${arcIndex(current)+1} · ${arcs[arcIndex(current)]}`;
 $('#mission-title').textContent=data[0];$('#mission-description').textContent=`${data[2]} — ${data[3].slice(0,84)}${data[3].length>84?'…':''}`;
 $('#objectives').innerHTML=`<div class="objective ${objectivesDone.clue?'done':''}" id="obj-clue">Investigate the scene</div><div class="objective ${objectivesDone.trophy?'done':''}" id="obj-trophy">Find this chapter’s Riddler trophy</div><div class="objective" id="obj-exit">Reach the extraction point</div>`;
 $('#trophy-count').textContent=String(collected.size).padStart(2,'0');$('#progress-fill').style.width=`${completed.size/chapters.length*100}%`;
 $('#map-player').style.left='47px';$('#map-player').style.top='45px';
 if(showCard){$('#card-arc').textContent=`ARC ${arcIndex(current)+1} · ${arcs[arcIndex(current)]}`;$('#card-number').textContent=String(current+1).padStart(2,'0');$('#card-title').textContent=data[0];$('#card-subtitle').textContent=data[2].toUpperCase();$('#chapter-card').classList.remove('hidden');}
 save();updateObjectives();
}
function updateObjectives(){
 const clueEl=$('#obj-clue'),trophyEl=$('#obj-trophy'),exitEl=$('#obj-exit');if(clueEl)clueEl.classList.toggle('done',objectivesDone.clue);if(trophyEl)trophyEl.classList.toggle('done',objectivesDone.trophy);
 if(exitMarker)exitMarker.visible=objectivesDone.clue&&objectivesDone.trophy;if(exitEl)exitEl.classList.toggle('done',completed.has(current));
}
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2100);}
function startDialogue(lines){dialogueQueue=lines.map(line=>Array.isArray(line)?line:[chapters[current][4],line]);dialogueBusy=dialogueQueue.length>0;if(dialogueBusy)nextDialogue();}
function nextDialogue(){if(!dialogueQueue.length){dialogueBusy=false;$('#dialogue').classList.add('hidden');return;}const [speaker,line]=dialogueQueue.shift();$('#speaker').textContent=speaker.toUpperCase();$('#dialogue-text').textContent=line;$('#dialogue').classList.remove('hidden');}
function doInteract(){if(!gameActive||dialogueBusy)return;if(!interactTarget){showToast('Nothing to interact with nearby.');return;}
 if(interactTarget==='clue'){
  if(objectivesDone.clue){showToast('You have already examined the evidence.');return;}objectivesDone.clue=true;updateObjectives();showToast('EVIDENCE LOGGED · '+chapters[current][2].split(' · ')[0].toUpperCase());const d=chapters[current];startDialogue([[d[4],d[5]],['BATCOMPUTER','The evidence points to a larger story. Keep looking.']]);
 }else if(interactTarget==='trophy'){
  if(objectivesDone.trophy){showToast('This trophy has already been secured.');return;}objectivesDone.trophy=true;collected.add(current);if(trophy){missionGroup.remove(trophy);trophy=null;}updateObjectives();$('#trophy-count').textContent=String(collected.size).padStart(2,'0');showToast('RIDDLER TROPHY SECURED · '+String(collected.size).padStart(2,'0')+'/'+chapters.length);startDialogue([['RIDDLER','A little souvenir for the world’s greatest detective. How thoughtful of me.']]);save();
 }else if(interactTarget==='exit'){
  if(!objectivesDone.clue||!objectivesDone.trophy){showToast('Investigate the scene and secure the Riddler trophy first.');return;}completeChapter();
 }
}
function completeChapter(){completed.add(current);save();const isFinalChapter=current===chapters.length-1;$('#complete-title').textContent=isFinalChapter?'The Legend of Batman':(current===4?'A Promise Kept':'The Story Continues');$('#complete-copy').textContent=isFinalChapter?'Gotham has a guardian. But every ending is another beginning.':'Evidence secured. Another piece of Gotham’s story falls into place.';$('#complete-stats').textContent=`CHAPTER ${String(current+1).padStart(2,'0')} OF ${chapters.length}  ·  ${collected.size} / ${chapters.length} RIDDLER TROPHIES`;$('#next-button').innerHTML=isFinalChapter?'PLAY AGAIN <span>↻</span>':'NEXT CHAPTER <span>→</span>';$('#chapter-complete').classList.remove('hidden');gameActive=false;}
function nextChapter(){if(current===chapters.length-1){current=0;completed.clear();collected.clear();save();}else current++;enterChapter(current);}
function beginPlay(){if($('#chapter-card').classList.contains('hidden'))return;$('#chapter-card').classList.add('hidden');gameActive=true;const d=chapters[current];const introLines=current===0?[
 ['Martha Wayne','We’re nearly at the theatre, Bruce. Don’t drop your ice cream.'],
 ['BATCOMPUTER','CHAPTER 01 // A NIGHT AT THE MOVIES\nLOCATION: PARK ROW · MONARCH THEATRE\nSTATUS: ARRIVAL IN PROGRESS'],
 ['BATCOMPUTER','Objective: investigate the scene, secure the Riddler trophy, and reach the extraction point.']
]:[[d[4],d[5]],['BATCOMPUTER','Detective mode can reveal the evidence trail. Find the clue and the trophy, then head to the extraction marker.']];startDialogue(introLines);}
function scan(){if(!gameActive)return;scanMode=!scanMode;scene.fog.density=scanMode?.006:.012;if(clue)clue.visible=true;if(trophy)trophy.visible=true;showToast(scanMode?'DETECTIVE MODE · EVIDENCE HIGHLIGHTED':'DETECTIVE MODE OFF');}
function strike(){if(!gameActive||dialogueBusy)return;playerModel.rotation.x=-.14;setTimeout(()=>{if(playerModel)playerModel.rotation.x=0},160);showToast('CAPE STRIKE');}
function setKey(k,on){keys[k]=on;}
function bind(){
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;draggingCamera=true;lastPointerX=e.clientX;lastPointerY=e.clientY;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!draggingCamera)return;cameraOrbit+=(e.clientX-lastPointerX)*.004;cameraHeight=THREE.MathUtils.clamp(cameraHeight+(e.clientY-lastPointerY)*.018,2.2,7.5);lastPointerX=e.clientX;lastPointerY=e.clientY;});
 canvas.addEventListener('pointerup',()=>{draggingCamera=false;});
 canvas.addEventListener('pointercancel',()=>{draggingCamera=false;});
 window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(!keys[k]){if(k==='e')doInteract();if(k==='q')scan();if(k===' '||k==='f')strike();if(k==='enter'){if(!$('#chapter-card').classList.contains('hidden'))beginPlay();else if(dialogueBusy)nextDialogue();}}setKey(k,true);});
 window.addEventListener('keyup',e=>setKey(e.key.toLowerCase(),false));
 $('#start-button').addEventListener('click',()=>{const startButton=$('#start-button');startButton.textContent='LOADING CHAPTER 01';startButton.disabled=true;enterChapter(current);if(current===0){setTimeout(()=>{if($('#chapter-card').classList.contains('hidden'))return;$('#card-arc').textContent='ARC 1 · THE TRAGEDY';$('#card-number').textContent='01';$('#card-title').textContent='A Night at the Movies';$('#card-subtitle').textContent='PARK ROW · MONARCH THEATRE';},520);}startButton.textContent='BEGIN THE STORY';startButton.disabled=false;});
 $('#dialogue-next').addEventListener('click',nextDialogue);$('#dialogue').addEventListener('click',e=>{if(e.target.id!=='dialogue-next')nextDialogue();});$('#chapter-card').addEventListener('click',beginPlay);
 $('#next-button').addEventListener('click',nextChapter);$('#menu-button').addEventListener('click',openMenu);$('#close-menu').addEventListener('click',()=>$('#chapter-menu').classList.add('hidden'));
 document.querySelectorAll('.mobile-controls [data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();setKey(k,true)});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,e=>{e.preventDefault();setKey(k,false)});});
 document.querySelectorAll('.mobile-controls [data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const a=b.dataset.action;if(a==='scan')scan();if(a==='interact')doInteract();if(a==='strike')strike();}));
}
function openMenu(){const list=$('#chapter-list');list.innerHTML='';chapters.forEach((c,i)=>{const b=document.createElement('button');b.className='chapter-item'+(current===i?' active':'');b.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b><span>${c[0]}<small>${c[2].toUpperCase()}</small></span>`;b.addEventListener('click',()=>{enterChapter(i);});list.appendChild(b);});$('#chapter-menu').classList.remove('hidden');}
function getNearest(){const p=player.position;let nearest=null,dist=2.25;for(const [id,obj] of [['clue',clue],['trophy',trophy],['exit',exitMarker]]){if(!obj||!obj.visible)continue;const d=p.distanceTo(obj.position);if(d<dist){dist=d;nearest=id;}}return nearest;}
function animate(){requestAnimationFrame(animate);if(!scene||!renderer)return;const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 if(gameActive&&!dialogueBusy){let strafe=0,forward=0;if(keys.w||keys.arrowup)forward+=1;if(keys.s||keys.arrowdown)forward-=1;if(keys.a||keys.arrowleft)strafe-=1;if(keys.d||keys.arrowright)strafe+=1;const len=Math.hypot(strafe,forward)||1;strafe/=len;forward/=len;
  // WASD is relative to the camera, not the fixed world axes.
  const cameraForward=new THREE.Vector3(-Math.sin(cameraOrbit),0,-Math.cos(cameraOrbit));
  const cameraRight=new THREE.Vector3(Math.cos(cameraOrbit),0,-Math.sin(cameraOrbit));
  const dx=cameraRight.x*strafe+cameraForward.x*forward;
  const dz=cameraRight.z*strafe+cameraForward.z*forward;
  const speed=(keys.shift?8:4.7);if(dx||dz){player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;player.position.x=THREE.MathUtils.clamp(player.position.x,-48,48);player.position.z=THREE.MathUtils.clamp(player.position.z,-48,48);player.rotation.y=Math.atan2(dx,dz);playerModel.position.y=Math.sin(t*12)*.035;childModel.position.y=Math.sin(t*12)*.035;for(const parent of parents){parent.group.position.y=Math.abs(Math.sin(t*12))*.035;parent.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(t*12+i*Math.PI)*.42);parent.arms.forEach((arm,i)=>arm.rotation.x=Math.sin(t*12+i*Math.PI+Math.PI)*.28);}}}
 for(const person of pedestrians){
   person.group.position.z-=person.speed*dt;
   if(person.group.position.z<-21)person.group.position.z=11;
   person.group.position.x=person.baseX+Math.sin(t*.45+person.phase)*.18;
   person.group.position.y=Math.abs(Math.sin(t*8+person.phase))*.025;
   person.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(t*8+person.phase+i*Math.PI)*.48);
   person.arms.forEach((arm,i)=>arm.rotation.x=Math.sin(t*8+person.phase+i*Math.PI+Math.PI)*.34);
  }
 const cameraYaw=cameraOrbit;
 // Camera orbit is independent; the head inherits the player’s movement-facing rotation.
 // Thumb or mouse dragging smoothly orbits around Batman and adjusts camera height.

 const desired=new THREE.Vector3(player.position.x+Math.sin(cameraYaw)*7,player.position.y+cameraHeight,player.position.z+Math.cos(cameraYaw)*7);
 camera.position.lerp(desired,1-Math.pow(.001,dt));
 camera.lookAt(player.position.x,player.position.y+1.25,player.position.z);
 for(const obj of [clue,trophy,exitMarker])if(obj&&obj.visible){obj.rotation.y+=dt*.7;obj.position.y=Math.sin(t*2.2)*.1;const beam=obj.children[1];if(beam)beam.material.opacity=.12+Math.sin(t*3)*.07;}
 interactTarget=getNearest();$('#interact-hint').classList.toggle('show',!!interactTarget&&gameActive&&!dialogueBusy);if(interactTarget){const label=interactTarget==='clue'?'[ E ] INVESTIGATE':interactTarget==='trophy'?'[ E ] COLLECT TROPHY':'[ E ] EXTRACT';$('#interact-hint').textContent=label;}
 const mp=$('#map-player');mp.style.left=`${THREE.MathUtils.clamp(47+player.position.x*.48,8,86)}px`;mp.style.top=`${THREE.MathUtils.clamp(45+player.position.z*.48,8,86)}px`;
 for(const points of rain){const a=points.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*18;if(y<0)y=35;a.setY(i,y);}a.needsUpdate=true;}
 if(scanMode){if(clue)clue.visible=true;if(trophy)trophy.visible=true;}
 renderer.render(scene,camera);
}
setup();bind();prepareChapter(current,false);$('#trophy-count').textContent=String(collected.size).padStart(2,'0');$('#loading').classList.add('done');setTimeout(()=>$('#loading').remove(),600);
