const $ = id => document.getElementById(id);
const phaseNames = ['PHASE ONE', 'PHASE TWO', 'PHASE THREE', 'THE MULTIVERSE SAGA'];
const chapters = [
  {title:'Iron Man', subtitle:'The First Armor', phase:0, year:2008, hero:'Iron Man', color:'#d85a42', location:'Gulmira, Afghanistan', threat:'The Ten Rings', team:false, recruit:'Iron Man', quote:'Sometimes you have to run before you can walk.', speaker:'TONY STARK', summary:'Captured in the mountains, inventor Tony Stark builds a suit that changes the course of his life—and the world.', missions:[['Escape the cave','Destroy the weapons convoy'],['Test the armor','Stop the Ten Rings'],['Return to Stark Industries','Confront the Iron Monger']]},
  {title:'The Incredible Hulk', subtitle:'The Monster Within', phase:0, year:2008, hero:'Hulk', color:'#63a84d', location:'Rio de Janeiro, Brazil', threat:'Emil Blonsky', team:false, recruit:'Hulk', quote:'That’s my secret, Captain. I’m always angry.', speaker:'BRUCE BANNER', summary:'On the run and searching for a cure, Bruce Banner must face the weapon his pursuers create to capture him.', missions:[['Evade the military','Cross the favela'],['Recover the research','Escape Culver University'],['Defend Harlem','Stop the Abomination']]},
  {title:'Iron Man 2', subtitle:'The Legacy of Iron', phase:0, year:2010, hero:'Iron Man', color:'#d85a42', location:'Monaco & New York', threat:'Ivan Vanko', team:false, recruit:'War Machine', quote:'You can take away my house, all my tricks and toys. One thing you can’t take away—I am Iron Man.', speaker:'TONY STARK', summary:'With his technology targeted and his health failing, Tony races to uncover the next generation of his father’s work.', missions:[['Survive the Monaco attack','Track the new threat'],['Infiltrate Hammer Expo','Disable the drones'],['Protect the expo','Defeat Whiplash']]},
  {title:'Thor', subtitle:'The God of Thunder', phase:0, year:2011, hero:'Thor', color:'#6f9bc1', location:'Puente Antiguo, New Mexico', threat:'The Destroyer', team:false, recruit:'Thor', quote:'I have much to learn. I know that now.', speaker:'THOR', summary:'Cast out to Earth, Thor learns humility and discovers what it means to be worthy of his power.', missions:[['Find the fallen Asgardian','Protect the town'],['Recover Mjolnir','Stop the Destroyer'],['Defend Earth','Face Loki’s scheme']]},
  {title:'Captain America: The First Avenger', subtitle:'The First Avenger', phase:0, year:2011, hero:'Captain America', color:'#538bc4', location:'Europe, 1943', threat:'Red Skull & HYDRA', team:false, recruit:'Captain America', quote:'I can do this all day.', speaker:'STEVE ROGERS', summary:'A determined volunteer becomes a symbol of hope and leads a daring mission against HYDRA’s superweapon.', missions:[['Rescue the prisoners','Raid the HYDRA camp'],['Infiltrate the fortress','Disable the Valkyrie'],['Board the aircraft','Stop the Red Skull']]},
  {title:'The Avengers', subtitle:'Earth’s Mightiest Heroes', phase:0, year:2012, hero:'Iron Man', color:'#bd473f', location:'New York City', threat:'Loki & the Chitauri', team:true, recruit:'Black Widow', quote:'If we can’t protect the Earth, you can be damn sure we’ll avenge it.', speaker:'TONY STARK', summary:'An unlikely team must set aside their differences when Loki opens a portal above Manhattan.', missions:[['Secure Stark Tower','Defend the city streets'],['Rally the Avengers','Stop the Chitauri invasion'],['Close the portal','Confront Loki']]},
  {title:'Iron Man 3', subtitle:'A Man, Not a Suit', phase:1, year:2013, hero:'Iron Man', color:'#d85a42', location:'Tennessee & Miami', threat:'The Mandarin', team:false, recruit:'Iron Man', quote:'You can take away my house, all my tricks and toys. One thing you can’t take away—I am Iron Man.', speaker:'TONY STARK', summary:'After a devastating attack, Tony is stranded far from home with only his ingenuity to rely on.', missions:[['Investigate the attack','Find a safe house'],['Infiltrate the mansion','Rescue the hostages'],['Protect the airfield','Stop the Extremis threat']]},
  {title:'Thor: The Dark World', subtitle:'A Realm in Peril', phase:1, year:2013, hero:'Thor', color:'#78939b', location:'Asgard & Greenwich', threat:'Malekith', team:false, recruit:'Thor', quote:'I choose to run toward my problems, and not away from them.', speaker:'THOR', summary:'An ancient enemy returns as the Convergence draws the Nine Realms into danger.', missions:[['Defend Asgard','Escape the dungeons'],['Protect Jane','Reach the Convergence'],['Save the Nine Realms','Defeat Malekith']]},
  {title:'Captain America: The Winter Soldier', subtitle:'Trust No One', phase:1, year:2014, hero:'Captain America', color:'#426a8c', location:'Washington, D.C.', threat:'HYDRA & the Winter Soldier', team:true, recruit:'Winter Soldier', quote:'The price of freedom is high. It always has been.', speaker:'STEVE ROGERS', summary:'A conspiracy inside S.H.I.E.L.D. forces Steve Rogers and Natasha Romanoff to question every ally.', missions:[['Escape the ambush','Uncover the files'],['Protect the carrier','Disable the targeting systems'],['Reach the launch deck','Face the Winter Soldier']]},
  {title:'Guardians of the Galaxy', subtitle:'A Cosmic Misfit Crew', phase:1, year:2014, hero:'Star-Lord', color:'#9b673b', location:'Xandar & Knowhere', threat:'Ronan the Accuser', team:true, recruit:'Star-Lord', quote:'We are Groot.', speaker:'GROOT', summary:'A band of outlaws becomes the galaxy’s last line of defense when an Infinity Stone changes hands.', missions:[['Escape the Kyln','Recover the Orb'],['Outrun the Ravagers','Defend Knowhere'],['Protect Xandar','Defeat Ronan']]},
  {title:'Avengers: Age of Ultron', subtitle:'A New Age Begins', phase:1, year:2015, hero:'Iron Man', color:'#9d473b', location:'Sokovia', threat:'Ultron', team:true, recruit:'Scarlet Witch', quote:'There are no strings on me.', speaker:'ULTRON', summary:'A peacekeeping experiment goes wrong, bringing the Avengers together against a machine bent on extinction.', missions:[['Recover the scepter','Stop the HYDRA raid'],['Defend the cradle','Evacuate Sokovia'],['Hold the city','Defeat Ultron']]},
  {title:'Ant-Man', subtitle:'Small Hero, Big Heist', phase:1, year:2015, hero:'Ant-Man', color:'#a78a4c', location:'San Francisco', threat:'Yellowjacket', team:false, recruit:'Ant-Man', quote:'I think our first move should be calling the Avengers.', speaker:'SCOTT LANG', summary:'A reformed thief learns to shrink to astonishing scale and must pull off one impossible heist.', missions:[['Master the suit','Train with the ants'],['Infiltrate Pym Technologies','Steal the regulator'],['Protect the city','Face Yellowjacket']]},
  {title:'Captain America: Civil War', subtitle:'Divided We Fall', phase:2, year:2016, hero:'Captain America', color:'#53798e', location:'Leipzig & Siberia', threat:'The Winter Soldier', team:true, recruit:'Black Panther', quote:'We may not be perfect, but the safest hands are still our own.', speaker:'STEVE ROGERS', summary:'The Avengers split over accountability, while a hidden adversary turns their conflict into a personal reckoning.', missions:[['Investigate the bombing','Protect Bucky'],['Survive the airport clash','Choose your side'],['Reach the Siberian facility','Confront the truth']]},
  {title:'Doctor Strange', subtitle:'The Mystic Arts', phase:2, year:2016, hero:'Doctor Strange', color:'#8e5446', location:'New York & Kamar-Taj', threat:'Kaecilius & Dormammu', team:false, recruit:'Doctor Strange', quote:'We never lose our demons, Mordo. We only learn to live above them.', speaker:'STEPHEN STRANGE', summary:'A gifted surgeon finds a new purpose in the mystic arts and protects reality from an extra-dimensional threat.', missions:[['Explore Kamar-Taj','Learn the mystic arts'],['Defend the New York Sanctum','Recover the relic'],['Enter the Dark Dimension','Confront Dormammu']]},
  {title:'Guardians of the Galaxy Vol. 2', subtitle:'Family Is a Choice', phase:2, year:2017, hero:'Star-Lord', color:'#8d6850', location:'Ego’s Planet', threat:'Ego the Living Planet', team:true, recruit:'Mantis', quote:'He may have been your father, boy, but he wasn’t your daddy.', speaker:'YONDU', summary:'The Guardians uncover Peter Quill’s past and discover that family is more than blood.', missions:[['Protect the Sovereign','Escape the crash'],['Explore Ego’s world','Rescue the Guardians'],['Stop the expansion','Face Ego']]},
  {title:'Spider-Man: Homecoming', subtitle:'Your Friendly Neighborhood Hero', phase:2, year:2017, hero:'Spider-Man', color:'#b44542', location:'Queens, New York', threat:'The Vulture', team:false, recruit:'Spider-Man', quote:'If you’re nothing without the suit, then you shouldn’t have it.', speaker:'TONY STARK', summary:'Peter Parker balances high school and heroism while tracking a dangerous weapons operation in his neighborhood.', missions:[['Track the weapons','Protect the ferry'],['Investigate the warehouse','Rescue the neighborhood'],['Stop the plane','Face the Vulture']]},
  {title:'Thor: Ragnarok', subtitle:'The End of Asgard', phase:2, year:2017, hero:'Thor', color:'#8c5866', location:'Sakaar & Asgard', threat:'Hela', team:true, recruit:'Valkyrie', quote:'Asgard is not a place. Never was. This could be Asgard.', speaker:'THOR', summary:'Thor reunites with old friends on Sakaar and races to save his people from Hela.', missions:[['Escape the arena','Find the Hulk'],['Return to Asgard','Free the people'],['Defend the bridge','Confront Hela']]},
  {title:'Black Panther', subtitle:'The Heart of Wakanda', phase:2, year:2018, hero:'Black Panther', color:'#694b86', location:'Wakanda', threat:'Erik Killmonger', team:false, recruit:'Black Panther', quote:'In times of crisis, the wise build bridges while the foolish build barriers.', speaker:'T’CHALLA', summary:'After his father’s passing, T’Challa returns home to claim the throne and define Wakanda’s future. Explore the Golden City, the Warrior Falls, and the vibranium mines before facing Killmonger.', missions:[['Explore the Golden City','Visit the Wakandan market'],['Complete the Warrior Falls trial','Defend the vibranium mines'],['Protect the throne','Confront Killmonger']]},
  {title:'Avengers: Infinity War', subtitle:'The Mad Titan', phase:2, year:2018, hero:'Iron Man', color:'#98604b', location:'Wakanda & Titan', threat:'Thanos & the Black Order', team:true, recruit:'Captain Marvel', quote:'Dread it. Run from it. Destiny arrives all the same.', speaker:'THANOS', summary:'The Avengers and their allies race across the universe to stop Thanos from collecting the Infinity Stones.', missions:[['Defend the Statesman','Protect Vision'],['Rally Wakanda’s defenders','Hold the shield line'],['Face the Mad Titan','Protect the Mind Stone']]},
  {title:'Ant-Man and the Wasp', subtitle:'Quantum Rescue', phase:2, year:2018, hero:'Ant-Man', color:'#8f794b', location:'San Francisco', threat:'Ghost', team:true, recruit:'Wasp', quote:'We’re going to bring her home.', speaker:'HOPE VAN DYNE', summary:'Scott and Hope race to rescue Janet from the Quantum Realm while staying one step ahead of their pursuers.', missions:[['Escape the lab','Recover the quantum lab'],['Protect the tunnel','Outmaneuver Ghost'],['Enter the Quantum Realm','Bring Janet home']]},
  {title:'Avengers: Endgame', subtitle:'Whatever It Takes', phase:2, year:2019, hero:'Captain America', color:'#9c744b', location:'Earth & the Quantum Realm', threat:'Thanos', team:true, recruit:'Hawkeye', quote:'Avengers... assemble.', speaker:'STEVE ROGERS', summary:'After an unimaginable loss, the remaining heroes take one last chance to bring everyone home.', missions:[['Find a way back','Retrieve the Stones'],['Defend the compound','Protect the gauntlet'],['Rally the heroes','Face Thanos']]},
  {title:'Spider-Man: Far From Home', subtitle:'A World Beyond Home', phase:3, year:2019, hero:'Spider-Man', color:'#3a7291', location:'Venice, Prague & London', threat:'Mysterio', team:false, recruit:'Spider-Man', quote:'People need to believe. And nowadays, they’ll believe anything.', speaker:'MYSTERIO', summary:'A school trip abroad becomes a new test for Peter when elemental threats appear across Europe.', missions:[['Protect Venice','Investigate the drones'],['See through the illusions','Rescue the class'],['Defend London','Face Mysterio']]},
  {title:'Shang-Chi and the Legend of the Ten Rings', subtitle:'The Rings Awaken', phase:3, year:2021, hero:'Shang-Chi', color:'#9a563c', location:'San Francisco & Ta Lo', threat:'The Dweller in Darkness', team:true, recruit:'Shang-Chi', quote:'You are a product of all who came before you.', speaker:'YING NAN', summary:'Shang-Chi confronts the legacy of the Ten Rings and discovers a hidden world in need of a protector.', missions:[['Escape the bus attack','Reach Macau'],['Enter Ta Lo','Defend the village'],['Protect the Great Protector','Face the Dweller']]},
  {title:'Eternals', subtitle:'Ancient Protectors', phase:3, year:2021, hero:'Thena', color:'#a07c4e', location:'London & the Indian Ocean', threat:'The Emergence', team:true, recruit:'Thena', quote:'When you love something, you protect it.', speaker:'THENA', summary:'A hidden group of ancient protectors reunites to stop a cosmic event that could reshape Earth.', missions:[['Find the scattered Eternals','Investigate the tremors'],['Protect the village','Uncover the Emergence'],['Unite the team','Stop the Celestial']]},
  {title:'Doctor Strange in the Multiverse of Madness', subtitle:'Worlds Without End', phase:3, year:2022, hero:'Doctor Strange', color:'#6d4c86', location:'New York & the Multiverse', threat:'A multiversal pursuit', team:true, recruit:'America Chavez', quote:'Just because someone stumbles and loses their path, doesn’t mean they’re lost forever.', speaker:'CHARLES XAVIER', summary:'A journey across realities pushes Stephen Strange to face the consequences of power and choice.', missions:[['Protect America','Escape the pursuit'],['Navigate another universe','Find the Book of Vishanti'],['Defend the multiverse','Confront the threat']]},
  {title:'Black Panther: Wakanda Forever', subtitle:'A Nation’s Strength', phase:3, year:2022, hero:'Black Panther', color:'#49728b', location:'Wakanda & Talokan', threat:'Namor and Talokan', team:true, recruit:'Shuri', quote:'Show them who we are.', speaker:'SHURI', summary:'Wakanda mourns, adapts, and protects its people as a new power emerges from beneath the sea.', missions:[['Protect the border','Investigate the attack'],['Defend the capital','Reach the open water'],['Protect Wakanda','Confront Namor']]}
];

const heroes = [
  {name:'Iron Man',symbol:'◈',color:'#d85a42',chapter:0},{name:'Hulk',symbol:'✊',color:'#63a84d',chapter:1},{name:'War Machine',symbol:'◈',color:'#68798d',chapter:2},{name:'Thor',symbol:'ϟ',color:'#6f9bc1',chapter:3},{name:'Captain America',symbol:'✦',color:'#538bc4',chapter:4},{name:'Black Widow',symbol:'⌁',color:'#b34b50',chapter:5},{name:'Winter Soldier',symbol:'✣',color:'#74828b',chapter:8},{name:'Star-Lord',symbol:'♬',color:'#9b673b',chapter:9},{name:'Scarlet Witch',symbol:'✧',color:'#bf3b55',chapter:10},{name:'Ant-Man',symbol:'◉',color:'#a78a4c',chapter:11},{name:'Black Panther',symbol:'♛',color:'#694b86',chapter:12},{name:'Doctor Strange',symbol:'◉',color:'#8e5446',chapter:13},{name:'Spider-Man',symbol:'✣',color:'#b44542',chapter:15},{name:'Captain Marvel',symbol:'✦',color:'#7a91b2',chapter:18},{name:'Shang-Chi',symbol:'◉',color:'#9a563c',chapter:21},{name:'Thena',symbol:'✧',color:'#a07c4e',chapter:22},{name:'America Chavez',symbol:'✦',color:'#d67951',chapter:23}
];
const storage = {unlocked:'mcu_unlocked',completed:'mcu_completed',heroes:'mcu_heroes',active:'mcu_active'};
function readJSON(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return value??fallback}catch{return fallback}}
let unlocked=Math.max(1,Math.min(chapters.length,Number(localStorage.getItem(storage.unlocked))||1));
let completed=readJSON(storage.completed,[]).filter(n=>Number.isInteger(n)&&n>=0&&n<chapters.length);
let unlockedHeroes=readJSON(storage.heroes,['Iron Man']).filter(n=>heroes.some(h=>h.name===n));
if(!unlockedHeroes.includes('Iron Man'))unlockedHeroes.unshift('Iron Man');
let activeHero=localStorage.getItem(storage.active)||'Iron Man';if(!unlockedHeroes.includes(activeHero))activeHero='Iron Man';
let selected=0,phaseFilter=0,missionIndex=0,game=null,frameId=0,lastFrame=0,keys={};
const canvas=$('gameCanvas'),ctx=canvas.getContext('2d');
const escapeHTML = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function saveProgress(){localStorage.setItem(storage.unlocked,String(unlocked));localStorage.setItem(storage.completed,JSON.stringify(completed));localStorage.setItem(storage.heroes,JSON.stringify(unlockedHeroes));localStorage.setItem(storage.active,activeHero)}
function chapterArt(chapter){return `--card-a:${chapter.color};--card-b:#10151d`}

const phaseLabels = ['PHASE ONE','PHASE TWO','PHASE THREE','THE MULTIVERSE SAGA'];
const heroByName = name => heroes.find(hero => hero.name===name);
const phaseCount = chapters.reduce((counts,chapter)=>{counts[chapter.phase]=(counts[chapter.phase]||0)+1;return counts},[]);
const phaseOffsets = phaseCount.map((_,index)=>phaseCount.slice(0,index).reduce((sum,n)=>sum+n,0));
function phaseName(index){return phaseNames[chapters[index]?.phase??0]||phaseNames[0]}
function showToast(message){const toast=$('toast');toast.textContent=message;toast.classList.remove('hidden');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.add('hidden'),2400)}
function renderHome(){
  const activeIndex=Math.min(unlocked-1,chapters.length-1), featured=chapters[activeIndex];
  $('eraLabel').textContent=phaseName(activeIndex);
  $('bannerKicker').textContent=activeIndex===0?'THE BEGINNING':`CHAPTER ${String(activeIndex+1).padStart(2,'0')} · ${featured.year}`;
  $('bannerTitle').innerHTML=activeIndex===0?'A WORLD<br><em>AWAKENS.</em>':`${escapeHTML(featured.title.split(':')[0]).toUpperCase()}<br><em>AWAKENS.</em>`;
  $('bannerDesc').textContent=activeIndex===0?'One hero. One impossible choice. The story starts here.':featured.summary;
  $('bannerMeta').textContent=featured.subtitle.toUpperCase();
  document.querySelector('.banner-index').innerHTML=`${String(activeIndex+1).padStart(2,'0')} <span>—</span> ${String(chapters.length).padStart(2,'0')}`;
  $('heroBanner').style.setProperty('--art-color',featured.color);$('heroSilhouette').style.filter=`drop-shadow(0 0 30px ${featured.color})`;
  const isNewGame=completed.length===0&&unlocked===1&&activeIndex===0;
  $('continueBtn').innerHTML=`<span>▶</span> ${isNewGame?'NEW GAME':activeIndex>=chapters.length-1&&completed.includes(activeIndex)?'REPLAY FINAL CHAPTER':'CONTINUE STORY'}`;
  $('progressText').textContent=`${String(completed.length).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')} CHAPTERS`;
  $('progressFill').style.width=`${Math.round(completed.length/chapters.length*100)}%`;
  $('phaseTabs').innerHTML=phaseLabels.map((label,index)=>`<button class="phase-tab ${phaseFilter===index?'active':''}" data-phase="${index}">${label}<span>${String(phaseCount[index]||0).padStart(2,'0')}</span></button>`).join('');
  $('chapterGrid').innerHTML=chapters.map((chapter,index)=>{
    const locked=index>=unlocked&&!completed.includes(index),done=completed.includes(index),current=index===activeIndex;
    if(chapter.phase!==phaseFilter)return '';
    const symbol=heroByName(chapter.hero)?.symbol||'✦';
    return `<button class="chapter-card ${locked?'locked':''} ${done?'done':''} ${current?'selected':''}" data-chapter="${index}" style="${chapterArt(chapter)}" aria-label="${escapeHTML(chapter.title)}${locked?', locked':''}"><span class="chapter-node">${done?'✓':locked?'▣':String(index+1).padStart(2,'0')}</span><span class="chapter-thumb"><span class="thumb-symbol">${symbol}</span><span class="chapter-stamp">${chapter.year}</span></span><span class="chapter-copy"><b class="chapter-name">${escapeHTML(chapter.title)}</b><span class="chapter-label">${locked?'LOCKED':done?'COMPLETE':current?'CURRENT CHAPTER':phaseName(index)}</span></span></button>`
  }).join('');
  const roster=heroes.filter(hero=>unlockedHeroes.includes(hero.name));
  $('rosterCount').textContent=String(roster.length).padStart(2,'0');
  $('rosterGrid').innerHTML=roster.map(hero=>`<button class="roster-card ${activeHero===hero.name?'selected':''}" data-hero="${escapeHTML(hero.name)}" style="--hero-color:${hero.color}"><span class="roster-portrait"><i>${hero.symbol}</i></span><b class="roster-name">${escapeHTML(hero.name)}</b><span class="roster-role">${activeHero===hero.name?'ACTIVE OPERATIVE':'SELECT OPERATIVE'}</span></button>`).join('');
}
function renderDetail(){
  const chapter=chapters[selected],locked=selected>=unlocked&&!completed.includes(selected),done=completed.includes(selected);
  $('detailPhase').textContent=`${phaseName(selected)} · ${chapter.year}`;$('detailTitle').textContent=chapter.title.toUpperCase();$('detailSubtitle').textContent=chapter.subtitle.toUpperCase();
  $('detailSummary').textContent=chapter.summary;$('detailLocation').textContent=chapter.location;$('detailThreat').textContent=chapter.threat;$('detailMissions').textContent=`${chapter.missions.length} MISSIONS`;
  $('detailBackdrop').style.setProperty('--art-color',chapter.color);$('detailFigure').style.background=`linear-gradient(100deg,#181c24,${chapter.color},#292c35)`;
  $('missionCounter').textContent=`${String(chapter.missions.length).padStart(2,'0')} OBJECTIVES`;
  $('missionList').innerHTML=chapter.missions.map((mission,index)=>`<div class="mission-item"><span class="mission-number">${String(index+1).padStart(2,'0')}</span><div class="mission-copy"><b>${escapeHTML(mission[0])}</b><span>${escapeHTML(mission[1])}</span></div></div>`).join('');
  $('detailQuote').textContent=`“${chapter.quote}”`;$('detailSpeaker').textContent=chapter.speaker;
  $('chapterPosition').textContent=`${String(selected+1).padStart(2,'0')} / ${String(chapters.length).padStart(2,'0')}`;
  $('prevChapter').disabled=selected===0;$('nextChapter').disabled=selected>=Math.min(unlocked,chapters.length-1);
  $('chapterStatus').textContent=locked?'CLASSIFIED · COMPLETE THE PREVIOUS CHAPTER':done?'CHAPTER COMPLETE':`CHAPTER ${String(selected+1).padStart(2,'0')} · READY`;
  $('playChapterBtn').disabled=locked;$('playChapterBtn').innerHTML=locked?'<span>▣</span> CHAPTER LOCKED':`<span>▶</span> ${done?'REPLAY CHAPTER':'PLAY CHAPTER'}`;
}
function openDetail(index){selected=Math.max(0,Math.min(index,chapters.length-1));renderDetail();$('homeScreen').classList.add('hidden');$('gameScreen').classList.add('hidden');$('detailScreen').classList.remove('hidden');window.scrollTo(0,0)}
function showHome(){stopGame();$('detailScreen').classList.add('hidden');$('gameScreen').classList.add('hidden');$('homeScreen').classList.remove('hidden');renderHome();window.scrollTo(0,0)}

// A lightweight side-scrolling brawler: each briefing objective is a combat encounter.
const FLOOR=538, WORLD_W=1200, WORLD_H=650;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
function heroStyle(name){const h=heroByName(name)||heroes[0];return h}
function startChapter(index){
  if(index>=unlocked&&!completed.includes(index)){showToast('Complete the previous chapter to unlock this mission.');return}
  selected=index;missionIndex=0;const chapter=chapters[index],chosen=unlockedHeroes.includes(activeHero)?activeHero:chapter.hero;
  game={chapterIndex:index,hero:chosen,x:180,y:FLOOR-74,vx:0,vy:0,health:100,facing:1,grounded:true,attack:0,power:0,invulnerable:0,flash:0,enemies:[],allies:[],effects:[],elapsed:0,suitUpTimer:index===0&&chosen==='Iron Man'?5.2:0,paused:false,won:false,enemyTimer:0,toastTimer:0};
  if(!unlockedHeroes.includes(chapter.hero)){game.hero=chapter.hero}
  $('detailScreen').classList.add('hidden');$('homeScreen').classList.add('hidden');$('gameScreen').classList.remove('hidden');$('winOverlay').classList.add('hidden');
  $('gameChapter').textContent=`${String(index+1).padStart(2,'0')} · ${chapter.title.toUpperCase()}`;$('threatLevel').textContent=String(missionIndex+1).padStart(2,'0');
  $('bossBanner').classList.add('hidden');$('teamLink').textContent=chapter.team?'LINKED':'SOLO';$('gameTip').textContent=chapter.team?'Allies provide covering fire. Switch operatives with TAB.':'Defeat enemies to secure the area.';
  setGameHero(game.hero);setObjective();spawnWave();if(game.suitUpTimer){$('missionToast').classList.remove('show')}else showMissionToast(chapter.missions[0][0]);lastFrame=performance.now();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop);window.scrollTo(0,0);
}
function setGameHero(name){game.hero=name;const h=heroStyle(name);$('playerName').textContent=name.toUpperCase();$('abilityIcon').textContent=h.symbol;$('abilityType').textContent=({ 'Iron Man':'ARC BLAST','War Machine':'REPULSOR CANNON','Hulk':'THUNDER CLAP','Thor':'LIGHTNING STRIKE','Captain America':'SHIELD THROW','Black Widow':'WIDOW’S BITE','Winter Soldier':'METAL ARM','Star-Lord':'ELEMENT BLAST','Scarlet Witch':'CHAOS MAGIC','Ant-Man':'PÝM PULSE','Black Panther':'KINETIC SURGE','Doctor Strange':'MYSTIC BOLTS','Spider-Man':'WEB BURST','Captain Marvel':'PHOTON BLAST','Shang-Chi':'TEN RINGS','Thena':'COSMIC BLADE','America Chavez':'STAR PUNCH'})[name]||'POWER ATTACK';const fly=document.querySelector('[data-control="fly"]');if(fly)fly.classList.toggle('control-hidden',!['Iron Man','War Machine','Captain Marvel'].includes(name));renderTeamHud()}
function renderTeamHud(){const chapter=chapters[game.chapterIndex],available=unlockedHeroes.filter(name=>name!==game.hero);const team=chapter.team?available.slice(0,3):[];$('teamHud').innerHTML=team.map(name=>`<span class="team-chip">${escapeHTML(name)}</span>`).join('')||`<span class="team-chip active">${escapeHTML(game.hero)}</span>`}
function setObjective(){const objective=chapters[game.chapterIndex].missions[missionIndex];$('objectiveText').textContent=`${objective[0].toUpperCase()} · ${objective[1].toUpperCase()}`;$('threatLevel').textContent=String(missionIndex+1).padStart(2,'0')}
function showMissionToast(text){$('toastText').textContent=text;$('missionToast').classList.add('show');game.toastTimer=1.8}
function spawnWave(){
  const chapter=chapters[game.chapterIndex],boss=missionIndex===chapter.missions.length-1;
  $('bossBanner').classList.toggle('hidden',!boss);if(boss)$('bossName').textContent=chapter.threat.toUpperCase();
  const count=boss?1:2+missionIndex;
  game.enemies=Array.from({length:count},(_,i)=>({x:760+i*115,y:FLOOR-(boss?68:60),width:boss?65:38,height:boss?68:60,hp:boss?10+missionIndex*2:3+missionIndex,maxHp:boss?10+missionIndex*2:3+missionIndex,color:boss?'#b93c43':'#566475',boss,attack:Math.random()*1.3,stun:0,dead:false}));
  game.allies=chapters[game.chapterIndex].team?unlockedHeroes.filter(name=>name!==game.hero).slice(0,2).map((name,i)=>({name,x:80-i*50,y:FLOOR-69,shot:0.6+i*.6})):[];
}
function hitEnemies(x,y,radius,damage,power=false){
  if(!game)return;let hit=false;
  for(const enemy of game.enemies){if(enemy.dead)continue;const dx=enemy.x+enemy.width/2-x,dy=enemy.y+enemy.height/2-y;if(Math.hypot(dx,dy)<radius){enemy.hp-=damage;enemy.stun=.22;enemy.x=clamp(enemy.x+Math.sign(dx||1)*(power?45:16),560,WORLD_W-60);game.effects.push({x:enemy.x+enemy.width/2,y:enemy.y+20,life:.32,color:power?'#f4cb70':'#f3f5f8',radius:power?25:11});hit=true;if(enemy.hp<=0){enemy.dead=true;game.effects.push({x:enemy.x+enemy.width/2,y:enemy.y+25,life:.7,color:enemy.boss?'#f3b95d':'#bb3540',radius:enemy.boss?65:34})}}
  }
  if(hit){game.enemies=game.enemies.filter(enemy=>!enemy.dead);if(!game.enemies.length)finishEncounter()}
}
function attack(power=false){if(!game||game.won)return;if(power){if(game.power>0)return;game.power=3.1;game.effects.push({x:game.x+35,y:game.y+40,life:.42,color:heroStyle(game.hero).color,radius:180});hitEnemies(game.x+game.facing*90,game.y+35,240,heroStyle(game.hero).name==='Hulk'?5:4,true)}else{if(game.attack>0)return;game.attack=.34;hitEnemies(game.x+game.facing*55,game.y+34,108,2,false)}}
function finishEncounter(){if(!game||game.won)return;game.won=true;$('winOverlay').classList.remove('hidden');const final=missionIndex===chapters[game.chapterIndex].missions.length-1;$('winTitle').innerHTML=final?'CHAPTER COMPLETE':'OBJECTIVE SECURED <button type="button" class="objective-arrow" aria-label="Skip to next objective" title="Skip to next objective">→</button>';$('winCopy').textContent=final?`${chapters[game.chapterIndex].title} is complete. Your alliance grows stronger.`:'Area secured. Prepare for the next field objective.';$('winProgress').textContent=`${String(missionIndex+1).padStart(2,'0')} / ${String(chapters[game.chapterIndex].missions.length).padStart(2,'0')}`;$('winContinue').innerHTML=final?'RETURN TO STORY <span class="win-arrow">→</span>':'NEXT OBJECTIVE <span class="win-arrow">→</span>';const skip=$('winSkip');if(skip)skip.classList.toggle('hidden',game.chapterIndex!==0||missionIndex!==0||game.chapterIndex>=chapters.length-1);if(final)completeChapter(game.chapterIndex)}
function completeChapter(index){if(!completed.includes(index))completed.push(index);unlocked=Math.max(unlocked,Math.min(chapters.length,index+2));const recruit=chapters[index].recruit;if(recruit&&!unlockedHeroes.includes(recruit))unlockedHeroes.push(recruit);const nextHero=chapters[index+1]?.hero;if(nextHero&&!unlockedHeroes.includes(nextHero))unlockedHeroes.push(nextHero);saveProgress();renderHome()}
function advanceEncounter(){if(!game)return;const chapter=chapters[game.chapterIndex];if(missionIndex>=chapter.missions.length-1){skipToNextChapter();return}missionIndex++;game.won=false;game.health=Math.min(100,game.health+14);game.enemies=[];$('winOverlay').classList.add('hidden');$('bossBanner').classList.add('hidden');setObjective();spawnWave();showMissionToast(chapter.missions[missionIndex][0]);updateHealth()}
function skipToNextChapter(){if(!game)return;const current=game.chapterIndex;if(current!==0||missionIndex!==0||!game.won)return;const next=Math.min(current+1,chapters.length-1);completeChapter(current);stopGame();$('winOverlay').classList.add('hidden');if(next===current){showHome();showToast('All chapters complete.');return}startChapter(next);showToast(`Skipped to ${chapters[next].title}.`) }
function updateHealth(){if(!game)return;$('healthNum').textContent=String(Math.ceil(game.health));$('healthBar').style.width=`${game.health}%`;if(game.health<30)$('healthBar').style.background='#e62429'}
function switchHero(){if(!game)return;const choices=unlockedHeroes;if(choices.length<2){showToast('Complete more chapters to unlock operatives.');return}const index=choices.indexOf(game.hero);setGameHero(choices[(index+1)%choices.length]);showMissionToast(`${game.hero.toUpperCase()} · OPERATIVE ACTIVE`)}
function stopGame(){if(frameId)cancelAnimationFrame(frameId);frameId=0;game=null;keys={}}
function loop(timestamp){if(!game)return;const dt=Math.min(.034,Math.max(0,(timestamp-lastFrame)/1000));lastFrame=timestamp;if(!game.won)updateGame(dt);drawGame();frameId=requestAnimationFrame(loop)}
function updateGame(dt){
  const g=game;g.elapsed+=dt;g.attack=Math.max(0,g.attack-dt);g.power=Math.max(0,g.power-dt);g.invulnerable=Math.max(0,g.invulnerable-dt);g.flash=Math.max(0,g.flash-dt);g.toastTimer=Math.max(0,g.toastTimer-dt);if(g.toastTimer===0)$('missionToast').classList.remove('show');
  const left=keys.ArrowLeft||keys.KeyA||keys.touchLeft,right=keys.ArrowRight||keys.KeyD||keys.touchRight;
  g.vx=(right?1:0)-(left?1:0);if(g.vx)g.facing=Math.sign(g.vx);
  if(g.suitUpTimer>0){g.suitUpTimer-=dt;g.vx=0;if(g.suitUpTimer<=0){g.suitUpTimer=0;showMissionToast(chapters[g.chapterIndex].missions[0][0])}}
  g.x=clamp(g.x+g.vx*260*dt,35,1100);
  if(g.suitUpTimer>0)return;
  if((keys.ArrowUp||keys.KeyW||keys.touchJump)&&g.grounded){g.vy=-500;g.grounded=false}
  const ironFlying=(g.hero==='Iron Man'||g.hero==='War Machine'||g.hero==='Captain Marvel')&&(keys.KeyF||keys.touchFly)&&g.elapsed>0;
  g.flying=ironFlying;
  if(ironFlying){g.vy=Math.max(-230,g.vy-650*dt);g.grounded=false}else g.vy+=1250*dt;
  g.y+=g.vy*dt;if(g.y+74>=FLOOR){g.y=FLOOR-74;g.vy=0;g.grounded=true}
  if(g.y<85)g.y=85;
  if(keys.KeyJ||keys.touchAttack){attack(false);keys.touchAttack=false}
  if(keys.KeyK||keys.touchPower){attack(true);keys.touchPower=false}
  for(const ally of g.allies){ally.shot-=dt;if(ally.shot<=0&&g.enemies.length){const target=g.enemies[0];target.hp-=1;target.stun=.12;g.effects.push({x:target.x,y:target.y+25,life:.18,color:'#8ddce5',radius:8});ally.shot=1.6;if(target.hp<=0){target.dead=true;g.enemies=g.enemies.filter(e=>!e.dead);if(!g.enemies.length)finishEncounter()}}}
  for(const enemy of g.enemies){if(enemy.dead)continue;enemy.attack-=dt;enemy.stun=Math.max(0,enemy.stun-dt);if(enemy.stun>0)continue;const dx=(g.x+28)-(enemy.x+enemy.width/2);if(Math.abs(dx)>74)enemy.x+=Math.sign(dx)*Math.min(Math.abs(dx)-74,(enemy.boss?58:42)*dt);else if(enemy.attack<=0&&g.invulnerable<=0){g.health=Math.max(0,g.health-(enemy.boss?13:7));g.invulnerable=.8;g.flash=.23;enemy.attack=1.05;updateHealth();if(g.health<=0){g.x=155;g.health=70;g.invulnerable=2;showToast('Regrouping — keep fighting!');updateHealth()}}}
  for(const effect of g.effects)effect.life-=dt;g.effects=g.effects.filter(effect=>effect.life>0);if(g.attack>0&&Math.random()<.3)g.effects.push({x:g.x+g.facing*70,y:g.y+32,life:.12,color:'#fff',radius:16});
}
function drawFighter(c,hero,g,x,y){
  const name=hero.name,iron=name==='Iron Man',war=name==='War Machine',captain=name==='Captain Marvel';
  const armor=iron?'#a9342f':war?'#536272':captain?'#263c68':hero.color;
  const gold=iron||captain?'#e7b94f':war?'#aab8c5':'#d5dbe2';
  const punch= g.attack>0 ? Math.sin(Math.min(1,(.34-g.attack)/.34)*Math.PI) : 0;
  const reach= punch*43;
  const hover=g.flying?Math.sin(g.elapsed*11)*2:0;
  c.save();c.translate(x,y-hover);
  // Boots and legs, drawn with rounded joints so the little fighter reads clearly at game scale.
  c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=iron||war||captain?armor:'#20252d';c.lineWidth=11;
  c.beginPath();c.moveTo(18,53);c.lineTo(16,68);c.lineTo(11,70);c.moveTo(32,53);c.lineTo(35,67);c.lineTo(41,69);c.stroke();
  c.fillStyle=gold;c.fillRect(7,68,10,4);c.fillRect(35,67,10,4);
  // Back arm, shoulder and torso.
  c.strokeStyle=armor;c.lineWidth=10;c.beginPath();c.moveTo(14,32);c.lineTo(7,43);c.lineTo(11,51);c.stroke();
  c.fillStyle=armor;c.beginPath();c.roundRect(8,25,34,32,8);c.fill();
  if(iron){
    c.fillStyle='#71191b';c.beginPath();c.moveTo(8,27);c.lineTo(15,23);c.lineTo(18,31);c.lineTo(14,38);c.closePath();c.fill();c.beginPath();c.moveTo(42,27);c.lineTo(35,23);c.lineTo(32,31);c.lineTo(36,38);c.closePath();c.fill();
    c.fillStyle='#d44a3a';c.beginPath();c.moveTo(17,26);c.lineTo(25,22);c.lineTo(33,26);c.lineTo(36,39);c.lineTo(25,43);c.lineTo(14,39);c.closePath();c.fill();
    c.fillStyle='#e8b95c';c.beginPath();c.moveTo(18,27);c.lineTo(25,24);c.lineTo(32,27);c.lineTo(29,34);c.lineTo(21,34);c.closePath();c.fill();
  }else{
    c.fillStyle=gold;c.fillRect(10,38,4,11);c.fillRect(36,38,4,11);
  }
  if(iron||war||captain){
    c.fillStyle=gold;c.beginPath();c.moveTo(14,29);c.lineTo(25,34);c.lineTo(36,29);c.lineTo(33,39);c.lineTo(25,42);c.lineTo(17,39);c.closePath();c.fill();
    c.fillStyle=iron?'#bdf9ff':war?'#9ceaff':'#f2d579';c.shadowColor=c.fillStyle;c.shadowBlur=9;c.beginPath();c.arc(25,44,4.2,0,Math.PI*2);c.fill();c.shadowBlur=0;
    c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.moveTo(11,31);c.lineTo(17,28);c.moveTo(33,28);c.lineTo(40,31);c.stroke();
  }else{
    c.fillStyle='rgba(255,255,255,.35)';c.fillRect(13,31,23,3);
    if(name==='Captain America'){c.fillStyle='#eee';c.beginPath();c.arc(25,43,5,0,Math.PI*2);c.fill();c.fillStyle='#d84a46';c.fillRect(12,48,26,3)}
    if(name==='Spider-Man'){c.strokeStyle='#e7e7e7';c.lineWidth=1;c.beginPath();c.moveTo(25,34);c.lineTo(14,51);c.moveTo(25,34);c.lineTo(36,51);c.stroke()}
  }
  // Helmet/head: movie-style Iron Man faceplate with segmented red/gold plating and tapered jaw.
  if(iron||war||captain){
    c.fillStyle=armor;c.beginPath();c.moveTo(13,8);c.quadraticCurveTo(16,1,25,0);c.quadraticCurveTo(34,1,38,8);c.lineTo(37,18);c.lineTo(32,24);c.lineTo(18,24);c.lineTo(13,18);c.closePath();c.fill();
    if(iron){
      c.fillStyle='#e4b85c';c.beginPath();c.moveTo(17,8);c.lineTo(34,8);c.lineTo(35,14);c.lineTo(31,19);c.lineTo(25,22);c.lineTo(19,19);c.lineTo(16,14);c.closePath();c.fill();
      c.fillStyle='#a9342f';c.beginPath();c.moveTo(13,8);c.lineTo(18,6);c.lineTo(17,14);c.lineTo(19,19);c.lineTo(18,24);c.lineTo(13,18);c.closePath();c.fill();c.beginPath();c.moveTo(38,8);c.lineTo(33,6);c.lineTo(34,14);c.lineTo(31,19);c.lineTo(33,24);c.lineTo(38,18);c.closePath();c.fill();
      c.fillStyle='#ffb21c';c.shadowColor='#ffdf73';c.shadowBlur=5;c.beginPath();c.arc(25,15,2.2,0,Math.PI*2);c.fill();c.shadowBlur=0;
      c.fillStyle='#dffcff';c.shadowColor='#74efff';c.shadowBlur=7;c.fillRect(17,12,7,2.3);c.fillRect(27,12,7,2.3);c.shadowBlur=0;
      c.strokeStyle='#7d1718';c.lineWidth=1;c.beginPath();c.moveTo(25,0);c.lineTo(25,8);c.moveTo(19,19);c.lineTo(25,20);c.lineTo(31,19);c.stroke();
    }else{
      c.fillStyle=gold;c.beginPath();c.moveTo(16,8);c.lineTo(35,8);c.lineTo(33,19);c.lineTo(25,23);c.lineTo(17,19);c.closePath();c.fill();
      c.fillStyle='#c9faff';c.shadowColor='#65eaff';c.shadowBlur=6;c.fillRect(17,12,6,2);c.fillRect(28,12,6,2);c.shadowBlur=0;
    }
  }else{
    c.fillStyle='#d9b795';c.beginPath();c.arc(25,14,12,0,Math.PI*2);c.fill();
    c.fillStyle=name==='Thor'?'#d8dfe8':'#171a20';c.beginPath();c.arc(25,11,12,Math.PI,Math.PI*2);c.fill();
    c.fillStyle='#f6f7fb';c.fillRect(29,13,4,2);
  }
  // A bent leading arm rotates forward before the clean, bright-fist extension.
  const shoulderX=35,shoulderY=33;
  const windup=punch>.72?-Math.sin((punch-.72)/.28*Math.PI)*7:0;
  c.strokeStyle=armor;c.lineWidth=10;c.beginPath();c.moveTo(shoulderX,shoulderY);c.quadraticCurveTo(39+windup,43-windup*.15,43+reach*.35,36);c.lineTo(50+reach,34);c.stroke();
  c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.moveTo(43+reach*.35,36);c.lineTo(50+reach,34);c.stroke();
  c.fillStyle=gold;c.beginPath();c.arc(50+reach,34,6.2,0,Math.PI*2);c.fill();
  if(punch>.1){
    c.strokeStyle='rgba(255,244,197,.8)';c.lineWidth=2;c.beginPath();c.moveTo(52+reach,27);c.lineTo(59+reach,25);c.moveTo(53+reach,41);c.lineTo(61+reach,43);c.stroke();
    c.fillStyle='#fff4c5';c.shadowColor='#ffe28a';c.shadowBlur=10;c.beginPath();c.arc(50+reach,34,2.4,0,Math.PI*2);c.fill();c.shadowBlur=0;
  }
  // Repulsor flames and a soft vertical exhaust plume while powered heroes are airborne.
  if(g.flying&&(iron||war||captain)){
    const flame=c.createLinearGradient(0,68,0,91);flame.addColorStop(0,'#e9ffff');flame.addColorStop(.35,iron?'#5cecff':'#83dfff');flame.addColorStop(1,'rgba(63,143,255,0)');
    c.fillStyle=flame;c.shadowColor='#63dfff';c.shadowBlur=13;c.beginPath();c.moveTo(8,70);c.lineTo(18,70);c.lineTo(15,91+Math.sin(g.elapsed*35)*4);c.lineTo(6,84);c.closePath();c.fill();c.beginPath();c.moveTo(34,69);c.lineTo(44,69);c.lineTo(47,84);c.lineTo(38,91+Math.sin(g.elapsed*35+1)*4);c.closePath();c.fill();c.shadowBlur=0;
  }
  c.restore();
}
function drawGame(){
  if(!game)return;const c=ctx,w=canvas.width,h=canvas.height,chapter=chapters[game.chapterIndex],accent=chapter.color;
  c.clearRect(0,0,w,h);const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#111a27');sky.addColorStop(.58,'#283545');sky.addColorStop(1,'#10151d');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.globalAlpha=.35;c.fillStyle=accent;c.beginPath();c.arc(920,165,125,0,Math.PI*2);c.fill();c.globalAlpha=1;
  for(let i=0;i<18;i++){const x=i*76-15,buildingH=95+(i*47%160);c.fillStyle=i%2?'#17212d':'#1c2734';c.fillRect(x,FLOOR-buildingH,58,buildingH);c.fillStyle='#d5b978';for(let j=0;j<4;j++)for(let k=0;k<2;k++){if((i+j+k)%3)c.fillRect(x+10+k*23,FLOOR-buildingH+14+j*21,5,7)}}
  c.fillStyle='#20262e';c.fillRect(0,FLOOR,w,h-FLOOR);c.fillStyle='#8c969c';c.fillRect(0,FLOOR,w,4);c.globalAlpha=.15;c.fillStyle=accent;c.fillRect(0,FLOOR+4,w,5);c.globalAlpha=1;
  // Mission-specific glowing landmark.
  c.fillStyle=accent;c.globalAlpha=.16;c.fillRect(890,238,215,300);c.globalAlpha=1;c.strokeStyle=`${accent}66`;c.lineWidth=4;c.strokeRect(890,238,215,300);
  for(const effect of game.effects){c.globalAlpha=Math.min(1,effect.life*2.7);c.strokeStyle=effect.color;c.fillStyle=`${effect.color}22`;c.lineWidth=5;c.beginPath();c.arc(effect.x,effect.y,effect.radius*(1.15-effect.life),0,Math.PI*2);c.fill();c.stroke()}c.globalAlpha=1;
  for(const ally of game.allies){c.fillStyle='#557d8e';c.fillRect(ally.x,ally.y+14,25,48);c.fillStyle='#c89c72';c.beginPath();c.arc(ally.x+12,ally.y+6,11,0,Math.PI*2);c.fill();c.fillStyle='#d9edf0';c.font='11px Arial';c.fillText(ally.name,ally.x-10,ally.y-7)}
  for(const enemy of game.enemies){
    const ex=enemy.x,ey=enemy.y,w=enemy.width,h=enemy.height,center=ex+w/2;
    const attack=enemy.attack<.28?Math.sin(enemy.attack/.28*Math.PI):0;
    c.lineCap='round';c.lineJoin='round';
    // Slender torso, narrow legs, and a slightly oversized head keep normal criminals small and readable.
    c.strokeStyle='#171c23';c.lineWidth=enemy.boss?10:6;c.beginPath();c.moveTo(center-4,ey+h*.68);c.lineTo(center-7,ey+h);c.moveTo(center+4,ey+h*.68);c.lineTo(center+7,ey+h);c.stroke();
    c.fillStyle=enemy.boss?'#4d2028':'#303a47';c.beginPath();c.moveTo(center-w*.22,ey+h*.28);c.lineTo(center+w*.22,ey+h*.28);c.lineTo(center+w*.18,ey+h*.73);c.lineTo(center-w*.18,ey+h*.73);c.closePath();c.fill();
    c.fillStyle=enemy.color;c.beginPath();c.arc(center,ey+10,enemy.boss?18:10,0,Math.PI*2);c.fill();
    c.fillStyle='#d0a783';c.fillRect(center-(enemy.boss?9:6),ey+14,enemy.boss?18:12,3);
    c.fillStyle='#e7e9ed';c.fillRect(center-(enemy.boss?10:6),ey+7,enemy.boss?5:3,2);c.fillRect(center+(enemy.boss?5:3),ey+7,enemy.boss?5:3,2);
    // Visible relaxed and striking arms, with a bent forearm and a clear fist.
    c.strokeStyle=enemy.boss?'#4d2028':'#303a47';c.lineWidth=enemy.boss?9:5;
    c.beginPath();c.moveTo(center-w*.20,ey+h*.34);c.lineTo(center-w*.43,ey+h*.55);c.lineTo(center-w*.36-attack*5,ey+h*.65+attack*2);c.stroke();
    c.beginPath();c.moveTo(center+w*.20,ey+h*.34);c.lineTo(center+w*.40,ey+h*.49+attack*4);c.lineTo(center+w*.43+attack*(enemy.boss?24:18),ey+h*.54-attack*8);c.stroke();
    c.fillStyle='#d0a783';c.beginPath();c.arc(center+w*.43+attack*(enemy.boss?24:18),ey+h*.54-attack*8,enemy.boss?6:4,0,Math.PI*2);c.fill();
    c.fillStyle='#11151b';c.fillRect(ex,ey-13,w,5);c.fillStyle=enemy.boss?'#e34949':'#d7ad60';c.fillRect(ex,ey-13,w*(enemy.hp/enemy.maxHp),5);
    c.fillStyle=accent;c.globalAlpha=.28;c.beginPath();c.moveTo(center,ey+h);c.lineTo(center-24,FLOOR);c.lineTo(center+24,FLOOR);c.fill();c.globalAlpha=1;
  }
  const hero=heroStyle(game.hero),hx=game.x,hy=game.y;c.save();if(game.facing<0){c.translate(hx+50,0);c.scale(-1,1);c.translate(-hx,0)}if(game.flash>0)c.globalAlpha=.5;
  c.fillStyle='#07090c66';c.beginPath();c.ellipse(hx+25,FLOOR+3,31,7,0,0,Math.PI*2);c.fill();
  if(game.suitUpTimer>0&&game.hero==='Iron Man'){
    const progress=clamp(1-game.suitUpTimer/5.2,0,1);c.save();c.translate(hx,hy);c.globalCompositeOperation='source-over';
    c.strokeStyle='#88dbe4';c.fillStyle='#8dc4c9';c.lineWidth=3;c.globalAlpha=.85;
    if(progress>.12){c.beginPath();c.moveTo(18,54);c.lineTo(16,68);c.lineTo(11,70);c.moveTo(32,54);c.lineTo(35,67);c.lineTo(41,69);c.stroke();}
    if(progress>.25){c.fillStyle='#9aaab1';c.fillRect(8,26,34,32)}
    if(progress>.42){c.fillStyle='#c8a85d';c.beginPath();c.arc(25,14,12,0,Math.PI*2);c.fill();c.fillStyle='#a9342f';c.fillRect(13,8,24,11)}
    if(progress>.58){c.strokeStyle='#9aaab1';c.lineWidth=9;c.beginPath();c.moveTo(14,32);c.lineTo(7,43);c.lineTo(11,51);c.moveTo(36,33);c.lineTo(43,36);c.lineTo(50,34);c.stroke();}
    c.restore();
  }else drawFighter(c,hero,game,hx,hy);
  if(game.power>2.65){c.strokeStyle=hero.color;c.lineWidth=8;c.beginPath();c.arc(hx+25,hy+37,55,0,Math.PI*2);c.stroke()}c.restore();
  c.fillStyle='#c2ccd5';c.font='700 13px Arial';c.fillText(chapter.location.toUpperCase(),24,625);c.textAlign='right';c.fillText(game.hero.toUpperCase(),1174,625);c.textAlign='left';
}

// Input and navigation
$('continueBtn').addEventListener('click',()=>startChapter(Math.min(unlocked-1,chapters.length-1)));
$('newGameBtn').addEventListener('click',()=>{
  if(!confirm('Start a new game? This will erase your chapter progress and hero roster.'))return;
  unlocked=1;completed=[];unlockedHeroes=['Iron Man'];activeHero='Iron Man';selected=0;phaseFilter=0;
  saveProgress();stopGame();showHome();startChapter(0);showToast('New game started — the Iron Man story begins.');
});
$('phaseTabs').addEventListener('click',event=>{const tab=event.target.closest('[data-phase]');if(!tab)return;phaseFilter=Number(tab.dataset.phase);renderHome()});
$('chapterGrid').addEventListener('click',event=>{const card=event.target.closest('[data-chapter]');if(card)openDetail(Number(card.dataset.chapter))});
$('rosterGrid').addEventListener('click',event=>{const card=event.target.closest('[data-hero]');if(!card)return;activeHero=card.dataset.hero;saveProgress();renderHome();showToast(`${activeHero} selected as active operative.`)});
$('backBtn').addEventListener('click',showHome);$('playChapterBtn').addEventListener('click',()=>startChapter(selected));
$('prevChapter').addEventListener('click',()=>openDetail(selected-1));$('nextChapter').addEventListener('click',()=>openDetail(Math.min(unlocked-1,selected+1)));
$('exitGame').addEventListener('click',()=>{stopGame();$('gameScreen').classList.add('hidden');$('detailScreen').classList.remove('hidden');renderDetail()});
$('winContinue').addEventListener('click',advanceEncounter);
$('winSkip').addEventListener('click',skipToNextChapter);
$('winTitle').addEventListener('click',event=>{const arrow=event.target.closest('.objective-arrow');if(arrow&&game&&!game.chapterIndex!==0&&missionIndex<chapters[game.chapterIndex].missions.length-1)advanceEncounter();});
window.addEventListener('keydown',event=>{if(['ArrowLeft','ArrowRight','ArrowUp','Space','KeyF','Tab'].includes(event.code))event.preventDefault();if(event.code==='Tab'&&!event.repeat){switchHero();return}if(event.code==='KeyJ'&&!event.repeat){attack(false);return}if(event.code==='KeyK'&&!event.repeat){attack(true);return}keys[event.code]=true});
window.addEventListener('keyup',event=>{keys[event.code]=false});window.addEventListener('blur',()=>{keys={}});
document.querySelectorAll('[data-control]').forEach(button=>{const control=button.dataset.control,map={left:'touchLeft',right:'touchRight',jump:'touchJump',fly:'touchFly',attack:'touchAttack',power:'touchPower'},key=map[control];button.addEventListener('pointerdown',event=>{event.preventDefault();button.setPointerCapture?.(event.pointerId);keys[key]=true;if(control==='attack'){attack(false);keys[key]=false}if(control==='power'){attack(true);keys[key]=false}});const release=()=>{keys[key]=false};button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release)});
window.addEventListener('resize',()=>{if(game)drawGame()});
renderHome();
