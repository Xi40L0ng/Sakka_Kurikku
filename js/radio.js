// Shionagi FM. Les instrumentaux sont embarqués et décodés à la demande.
// En match, aucune source musicale n'est laissée tourner en arrière-plan.
const FM=(()=>{
 const songs=[{"name": "Terrain au crépuscule", "jp": "夕焼けのグラウンド", "genre": "Guitar pop", "bpm": 112, "duration": 80, "src": "audio/radio/01.mp3"}, {"name": "Jusqu’au dernier train", "jp": "終電まで", "genre": "J-pop", "bpm": 148, "duration": 67, "src": "audio/radio/02.mp3"}, {"name": "Départ lancé", "jp": "フライングスタート", "genre": "Pop punk", "bpm": 168, "duration": 68, "src": "audio/radio/03.mp3"}, {"name": "Néons de Shimokita", "jp": "下北のネオン", "genre": "City pop", "bpm": 104, "duration": 90, "src": "audio/radio/04.mp3"}, {"name": "Un pétale sur le maillot", "jp": "ユニフォームの花びら", "genre": "Pop symphonique", "bpm": 128, "duration": 74, "src": "audio/radio/05.mp3"}, {"name": "La ligne bleue", "jp": "青いライン", "genre": "Pop estivale", "bpm": 116, "duration": 73, "src": "audio/radio/06.mp3"}, {"name": "Pause bentō", "jp": "お弁当タイム", "genre": "New wave 8-bit", "bpm": 132, "duration": 61, "src": "audio/radio/07.mp3"}, {"name": "Après la pluie", "jp": "雨上がり", "genre": "Ballade électrique", "bpm": 86, "duration": 92, "src": "audio/radio/08.mp3"}, {"name": "Virage de nuit", "jp": "夜のカーブ", "genre": "Disco synthé", "bpm": 122, "duration": 77, "src": "audio/radio/09.mp3"}, {"name": "Encore un printemps", "jp": "もう一度、春", "genre": "Hymne de Ganbare", "bpm": 142, "duration": 74, "src": "audio/radio/10.mp3"},{"name":"La face B de l’été","jp":"夏のB面","genre":"City pop","bpm":109,"duration":86,"src":"audio/radio/11.mp3"}],face=['mei','yun','tin','rin','nao','sor','ros','fif','lil','cla','suz'];
 const colors=['#ff9b72 #743676','#5be2e4 #2c57a2','#f9a05f #be2156','#cd84f2 #38279b','#ffb5cc #994579','#65efcf #09559d','#ffcd42 #f35e7f','#90a9e3 #253866','#84bdf9 #7441de','#ffe47b #f34d42'];
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const serial=i=>String(i+1).padStart(2,'0');
 const buttons=['homeRadio','headerRadio','fmMixer'].map($);
 const dialog=$('skRadio'),list=$('fmList'),seek=$('fmSeek'),vol=$('fmVolume');
 const title=i=>songs[i].name;
 const gate=i=>i===8&&cfg.rec.v+cfg.netWins<3?'Gagne 3 matchs pour débloquer ce titre.':i===9&&!(cfg.runWins||cfg.duels)?'Remporte la Coupe Sakura ou la Coupe des amis.':i===10&&rec.length<3?'Choisis trois disques chez Rin.':'';
 const pool=()=>songs.map((s,i)=>i).filter(i=>!gate(i));
 const failed=new Set(),places=new Map(),history=[],ahead=[];
 const badge='<svg viewBox="0 0 20 22" aria-hidden="true"><rect x="3" y="9" width="14" height="11" rx="3"/><path d="M6 9V6a4 4 0 0 1 8 0v3M10 13v3"/></svg>';
 // Les bons sont calculés à partir des résultats de la partie. On sauvegarde uniquement les achats.
 const rec=cfg.centre.disques=Array.from(new Set((Array.isArray(cfg.centre.disques)?cfg.centre.disques:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<8)));
 const rsEarned=()=>Math.min(8,1+Math.floor(cfg.rec.v+cfg.rec.n+cfg.rec.d+cfg.netGames));
 const rsBudget=()=>Math.max(0,rsEarned()-rec.length);
 const rsOwn=i=>i<8?rec.includes(i):!gate(i);
 const covers=["img/radio/pochette-01.webp", "img/radio/pochette-02.webp", "img/radio/pochette-03.webp", "img/radio/pochette-04.webp", "img/radio/pochette-05.webp", "img/radio/pochette-06.webp", "img/radio/pochette-07.webp", "img/radio/pochette-08.webp", "img/radio/pochette-09.webp", "img/radio/pochette-10.webp", "img/radio/pochette-11.webp"];
 const sleeve=[{"artist":"Soda Kite","year":1994},{"artist":"HARU SIGNAL","year":1997},{"artist":"MINT RIOT!","year":1998},{"artist":"Reina Natsume","year":1983},{"artist":"MIOKA","year":1995},{"artist":"RUI AOBA","year":1985},{"artist":"PICO PANIC","year":1988},{"artist":"Soda Kite","year":1996},{"artist":"Reina Natsume","year":1986},{"artist":"HARU SIGNAL","year":2001},{"artist":"Reina Natsume","year":1984}];
 const shopArt='img/radio/disquaire.webp';
 const inserts=[
  'Tina, le jour où tu trouveras ce mot, je serai au bout de la piste. Je t’ai gardé l’écouteur gauche.',
  'J’ai glissé mon billet dans le livret. L’encre a disparu, mais je me rappelle encore qui m’attendait à la gare.',
  'Mei, je sais que tu ralentis pour rentrer avec moi. Demain, c’est moi qui t’attends. Enfin… j’essaie.',
  'Le 17, après la fermeture, on pousse les bacs et on danse. Tape deux fois au carreau, je t’ouvrirai.',
  'Au dos de cette feuille, j’avais calculé le prix de six billets de train. Regarde bien. Le sixième, je l’ai rajouté au stylo.',
  'J’ai noté mon record ici. Pas le cent mètres. Le nombre de ricochets. Sept, si tu veux essayer.',
  'La petite tache en haut, c’est de la confiture. Hana dit que ça fait de celui-ci un exemplaire unique.',
  'J’avais écrit tous les buts que j’avais pris dans le livret. Clara a retourné la page et commencé la liste de mes arrêts.',
  'Rin, pour une fois, tu avais raison. La basse part une mesure avant le clavier. Garde ce mot pour toi.',
  'J’avais préparé un discours pour la finale. Quand la tribune a commencé à chanter, j’ai oublié mon prénom.',
  'À la fin de la cassette, on entend papa crier « Du cou-de-pied, Suzie ! ». C’est le seul bout que je n’ai jamais rembobiné trop vite.'
 ];
 // La piste inédite reste hors du répertoire, même lorsque tous les disques sont acquis.
 if(HAN_ARC.released){
  songs.push(HAN_ARC.record);face.push('hse');covers.push(HAN_ARC.cover);
  sleeve.push(HAN_ARC.sleeve);colors.push(HAN_ARC.ink);inserts.push(HAN_ARC.insert)
 }
 const tastes={
  ...uniStoryMap(a=>a.slice(6)),
  roc:[2,'Sur le dernier refrain, Yui frappe le plafond du car. Moi aussi, mais avec le front.'],
  sak:[4,'Le morceau dure exactement le temps du trajet de la serre au vestiaire.'],
  yui:[0,'Le car passe au deuxième couplet. Si je le vois avant, je suis en retard.'],
  nat:[3,'Je coupe un écouteur pour entendre Yui chanter faux. Ça me donne le sourire.'],
  tom:[5,'Je l’ai fait écouter aux semis. Cette année on a gagné deux semaines.'],
  fum:[1,'Quand le brouillard cache la pelouse, je mets ça dans les haut-parleurs pour guider les filles.'],
  mei:[0,'Avec Tina, on devait rentrer avant la fin du morceau. Elle a découvert que je le remettais au début.'],
  yun:[1,'Je le mets quand je rate le dernier train. Oui, je l’ai déjà raté exprès.'],
  tin:[2,'Sur la piste, la batterie tombait pile au virage. Maintenant, c’est là que Mei me fait la passe.'],
  rin:[3,'Le petit carillon avant le refrain ? C’était la porte du magasin. On l’a toujours.'],
  nao:[4,'Le jour où on nous a coupé les vivres, j’ai rangé le budget et je l’ai écouté trois fois. Après, j’ai repris mon crayon.'],
  sor:[5,'Quand j’arrive à la mer avant le refrain, je m’offre une glace au retour.'],
  ros:[6,'À la pause, je mets le son à fond. Comme ça, personne n’entend mon ventre gargouiller.'],
  fif:[7,'Le soir où j’en ai pris six, les filles m’ont attendue sous l’abri. On a laissé passer trois bus.'],
  lil:[8,'Rin écoute la basse, moi le clavier. On n’a jamais placé le virage au même endroit.'],
  cla:[9,'La première fois, j’étais en tribune. Cette année, j’ai entendu le refrain depuis la pelouse.'],
  suz:[10,'Papa me faisait rembobiner sa cassette avec un crayon. J’avais droit à un tir à chaque refrain.'],
  mik:[6,'J’ai inventé une roulette sur les trois petits bips. Sur le dernier, je tombe encore un peu.'],
  kae:[7,'Je garde un écouteur libre. Il y a toujours quelqu’un qui a besoin de parler sur le chemin du retour.'],
  nin:[2,'Si le ballon retombe en même temps que la caisse claire, j’essaie la volée. Même de très loin.'],
  chl:[3,'Au deuxième couplet, tout le monde regarde Rin danser. C’est le moment de partir dans le dos.'],
  aka:[0,'C’est ma chanson pour ranger les plots. Personne n’a encore entendu la fin avec moi.'],
  emi:[2,'La sono du vestiaire grésille depuis un de mes tirs. Franchement, ce morceau y gagne.'],
  mae:[5,'Je descends deux arrêts trop tôt pour marcher le long de la plage avec ce disque.'],
  jad:[4,'J’ai offert mon exemplaire à ma sœur. Elle m’envoie un pétale chaque printemps.'],
  ine:[6,'Rosa saute toujours la dernière note. Je la chante à sa place et je récupère son dessert.'],
  han:[0,'La première fournée est prête quand le solo commence. Ça sent bon jusque dans la rue.'],
  lou:[1,'J’entends la basse même quand le train passe sur le pont. Ça me donne envie d’accélérer.'],
  zoe:[8,'Il faut attendre le dernier refrain pour entendre mon passage préféré. Évidemment.'],
  pau:[6,'J’ai essayé de le danser avec Rosa. On a renversé deux plateaux et fondé un groupe.'],
  shi:[7,'Je baisse le volume jusqu’à entendre la pluie sur le toit. Là, le tempo est parfait.'],
  oce:[1,'Une seule règle dans mon car. Au refrain, tout le monde chante. Même le coach adjoint.'],
  rei:[3,'J’ai appris à relancer en rythme. Une touche pour bloquer, la suivante pour lancer.'],
  mar:[6,'À chaque petit bip, le chat du voisin se retourne. Je lui ai fait une copie.'],
  yuk:[5,'Je la passe quand il neige. La mer a exactement la même couleur que dans mon souvenir.'],
  lea:[3,'Quand je passe devant la boutique avec mes gants, Rin ouvre la porte pour que j’entende la suite.']
 };
 const shop=$('rsCrate'), switcher=$('rsSwitch'),deck=dialog.querySelector('.fmContent'),zoom=$('rsZoom');
 let inspecting=0,previousButton=null,rsPlaying='',chipIndex=-1,chipTimer=0;
 $('rsHero').style.backgroundImage='url("'+shopArt+'")';
 for(const b of buttons){
  const pic=document.createElement('img');pic.alt='';pic.className='rsChip';pic.src=covers[0];b.prepend(pic)
 }
 function showLabel(){
  if(chipIndex===now)return;
  chipIndex=now;
  for(const b of buttons){b.querySelector('img.rsChip').src=covers[now];b.querySelector('small').textContent='SHIONAGI FM'}
  if(dialog.open||!wanted||running||!$('miniov').hidden||$('v8Meet').open||$('centre').open)return;
  clearTimeout(chipTimer);
  for(const b of buttons){
   b.querySelector('small').textContent=sleeve[now].artist;
   if(!RM)b.querySelector('.rsChip').animate?.([{opacity:0,transform:'rotate(-10deg) scale(.8)'},{opacity:1,transform:'none'}],{duration:420});
  }
  chipTimer=setTimeout(()=>buttons.forEach(b=>b.querySelector('small').textContent='SHIONAGI FM'),4100);
 }
 function favourite(id,link){
  const [i,quote]=tastes[id]||[];if(i==null)return '';
  const row='<img width="48" height="48" alt="" src="'+covers[i]+'"><span><small>Son titre préféré · '+sleeve[i].artist+'</small><b>'+songs[i].name+'</b></span>';
  return '<div class="rsFave">'+(link?'<button type="button" data-fave="'+i+'">'+row+'<em aria-hidden="true">›</em></button>':'<div>'+row+'</div>')+'<p>« '+esc(quote)+' »</p></div>'
 }
 $('centre').addEventListener('click',e=>{
  const b=e.target.closest('[data-fave]');if(!b||running)return;
  const i=+b.dataset.fave;open();
  if(gate(i))showShop(true,i);else choose(i)
 });
 function syncStorePlay(){
  const blocked=gate(inspecting),on=inspecting===now&&wanted&&(live||work);
  const label=blocked?'Verrouillé':on?'Ⅱ  Pause':'▶  Écouter';
  if(rsPlaying!==label){$('rsPlay').textContent=label;rsPlaying=label}
  $('rsPlay').disabled=!!blocked;
  $('rsDisc').classList.toggle('spin',!!on&&!RM);
 }
 function stock(){
  const left=rsBudget(),have=songs.filter((_,i)=>rsOwn(i)).length;
  $('rsIntro').textContent=!rec.length?'Ton premier disque, je te l’offre ! Ensuite, tu gagnes un bon par match terminé.':rec.length===8?'Tu as vidé les bacs ! Tu me laisses choisir le prochain disque ?':'Un bon par match terminé, même si tu perds. Chaque disque cache un mot de la joueuse.';
  $('rsTickets').textContent=rec.length===8?'Collection de base complète':left?left+' bon'+(left>1?'s':'')+' disponible'+(left>1?'s':''):'Prochain bon après le match';
  $('rsTotal').textContent=have+' / '+songs.length+' en collection';
  $('rsBCount').textContent=gate(10)?rec.length+' / 3 pour la face B':'Face B débloquée';
  for(let i=0;i<songs.length;i++){
   let b=shop.querySelector('[data-sleeve="'+i+'"]');
   if(!b){
    b=document.createElement('button');b.type='button';b.dataset.sleeve=i;
    b.innerHTML='<img alt="" src="'+covers[i]+'"><span></span>';
    $(i<8?'rsStock':'rsRare').append(b)
   }
   const own=rsOwn(i),tag=gate(i)?'Verrouillé':own?'Dans ta collection':'1 bon';
   b.setAttribute('aria-label',songs[i].name+' · '+tag);b.title=songs[i].name+' · '+tag;
   b.classList.toggle('rsLocked',!!gate(i));b.classList.toggle('owned',own);
   b.setAttribute('aria-pressed',String(inspecting===i));b.lastElementChild.innerHTML=own?'✓':gate(i)?badge:'';
  }
  $('rsSwitch').classList.toggle('new',left>0)
 }
 function inspect(i,just=false,special=false){
  if(!songs[i])return;
  inspecting=i;stock();
  const me=face[i],owned=rsOwn(i),note=$('rsTalk'),take=$('rsTake');
  $('rsPic').src=covers[i];$('rsPic').alt=songs[i].name;
  $('rsTitle').textContent=songs[i].name;$('rsName').textContent=sleeve[i].artist+' · '+sleeve[i].year;
  $('rsSerial').textContent=i===10?'FACE B  /  SUZIE':i>7?'COLLECTOR  /  '+serial(i):'SFM–0'+serial(i)+'  /  '+songs[i].genre;
  take.hidden=i>=8;take.disabled=owned||!rsBudget();
  take.textContent=owned?'✓ Dans ta collection':rsBudget()?'Prendre · 1 bon':'Aucun bon';
  let text=owned?inserts[i]:gate(i)||'Un petit mot de '+DB[me].n+' t’attend dans la pochette.';
  if(!owned&&!gate(i)&&!rsBudget())text='Termine un match pour gagner un bon et découvrir le mot de '+DB[me].n+'.';
  const who=owned?me:'rin';
  note.innerHTML='<img src="'+miniFaceData[who]+'" alt=""><div><b>'+DB[who].n+'</b> '+(just?' · '+(clubStored?'Disque ajouté !':'Sauvegarde locale indisponible'):'')+'<p>'+esc(text)+'</p></div>';
  $('rsSurprise').hidden=!special;
  syncStorePlay();
  if(!RM&&just)$('rsJacket').animate?.([{transform:'scale(.87) rotate(-8deg)'},{transform:'scale(1.055) rotate(2deg)',offset:.55},{transform:'none'}],{duration:540,easing:'ease-out'});
 }
 function showShop(yes,i=now){
  zoom.hidden=true;shop.hidden=!yes;deck.hidden=yes;
  switcher.querySelector('span').textContent=yes?'← Radio':'Disquaire';
  switcher.setAttribute('aria-expanded',String(yes));dialog.classList.toggle('shopping',yes);
  if(yes)inspect(i);else draw(true);
  dialog.scrollTop=0
 }
 function showZoom(i,trigger){
  previousButton=trigger;$('rsFull').src=covers[i];$('rsFull').alt=songs[i].name+' · '+sleeve[i].artist;
  zoom.hidden=false;dialog.classList.add('zoomed');dialog.scrollTop=0;$('rsReturn').focus({preventScroll:true})
 }
 function closeZoom(){
  zoom.hidden=true;dialog.classList.remove('zoomed');previousButton?.focus({preventScroll:true})
 }
 $('rsTake').onclick=()=>{
  const i=inspecting;if(i>=8||rsOwn(i)||!rsBudget())return;
  rec.push(i);save();sfx('menu',W*.5,.65);unlocks=poolSize();populate();draw(true);inspect(i,true,rec.length===3);
  if(rec.length===3)$('rsSurprise').focus({preventScroll:true})
 };
 $('rsSurprise').onclick=()=>{inspect(10);choose(10)};
 $('rsPlay').onclick=()=>{if(inspecting===now&&!gate(now))$('fmToggle').click();else choose(inspecting);syncStorePlay()};
 shop.onclick=e=>{const b=e.target.closest('[data-sleeve]');if(b){inspect(+b.dataset.sleeve);if(innerWidth<=640&&dialog.scrollTop>90)dialog.scrollTo({top:Math.max(0,$('rsHero').offsetHeight-6),behavior:RM?'instant':'smooth'})}};
 switcher.onclick=()=>showShop(shop.hidden);
 $('fmArt').onclick=()=>showZoom(now,$('fmArt'));
 $('rsBig').onclick=()=>showZoom(inspecting,$('rsBig'));
 $('rsSmall').onclick=$('rsReturn').onclick=closeZoom;
 dialog.addEventListener('cancel',e=>{
  if(!zoom.hidden){e.preventDefault();closeZoom()}
  else if(!shop.hidden){e.preventDefault();showShop(false);switcher.focus()}
 });
 dialog.addEventListener('close',()=>{dialog.classList.remove('zoomed','shopping');shop.hidden=zoom.hidden=true;deck.hidden=false;switcher.querySelector('span').textContent='Disquaire';switcher.setAttribute('aria-expanded','false')});

 let now=0,zone='',automatic=true,held=false,live=null,offset=0,work=null,warm=null;
 let level=0,dragging=false,stamp=-1,cycle=[],wanted=false,unlocks=pool().length,volume=-1;
 let lastState='',lastSong=-1;
 function area(){
  if(!$('miniov').hidden)return 'work';
  if($('v8Meet').open)return 'story';
  if($('centre').open){
   const tab=$('centre').dataset.page;
   if(tab==='jobs')return 'work';
   if(tab==='train'||tab==='workout')return 'training';
   return 'locker';
  }
  if(!$('home').hidden)return $('wardrobe').hidden?'home':'locker';
  if(!$('squad').hidden){
   if(cfg.mode==='run'&&cfg.run?.over==='won')return 'won';
   if(cfg.mode==='run'&&RUN_OPEN?.type==='merc')return 'locker';
   if(duelPage)return 'duel';
   return cfg.mode;
  }
  return zone||'home'
 }
 const station={home:0,club:1,draft:2,locker:3,run:4,training:5,work:6,story:7,duel:8,won:9};
 const pick=z=>gate(station[z])?(z==='won'?4:1):(station[z]??0);
 function duration(){return live?.duration||(warm?.id===now?warm.buffer.duration:songs[now].duration)}
 function position(){return live?.file?live.src.currentTime:live?Math.min(live.duration,Math.max(0,AC.currentTime-live.start)):offset}
 function stop(fade=.23){
  if(!live)return;
  offset=position();const {src,g,file}=live;live=null;src.onended=null;
  if(file){src.onerror=src.onloadedmetadata=null;src.pause();src.removeAttribute('src');src.load();return}
  const t=AC.currentTime;
  g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);
  g.gain.linearRampToValueAtTime(0,t+fade);
  try{src.stop(t+fade+.02)}catch{}
 }
 function repeatAllowed(){
  return pool().filter(i=>!failed.has(i));
 }
 function another(){
  const allowed=repeatAllowed();
  cycle=cycle.filter(i=>i!==now&&allowed.includes(i));
  if(!cycle.length){
   cycle=allowed.filter(i=>i!==now);
   for(let i=cycle.length-1;i>0;i--){const j=Math.floor(atmRand()*(i+1));[cycle[i],cycle[j]]=[cycle[j],cycle[i]]}
  }
  return cycle.pop()??allowed[0]??now
 }
 function move(i,at=0,remember=true){
  if(!songs[i]||gate(i))return;
  if(remember&&i!==now){history.push(now);if(history.length>40)history.shift();ahead.length=0}
  stop(i===now?.035:.48);now=i;offset=at;stamp=-1;dragging=false;
  if(warm&&warm.id!==i)warm=null;
  draw(true);drive()
 }
 function advance(){
  const future=ahead.pop();
  move(future??another(),0,future==null)
 }
 function play(buffer){
  if(live||!wanted||!AC||AC.state!=='running')return;
  const src=AC.createBufferSource(),g=AC.createGain(),t=AC.currentTime;
  if(offset>=buffer.duration-.035)offset=0;
  src.buffer=buffer;g.gain.value=0;src.connect(g).connect(mix.score);
  g.gain.setTargetAtTime(level,t,.108);
  live={src,g,duration:buffer.duration,start:t-offset,volume:level};
  src.onended=()=>{
   if(live?.src!==src)return;
   live=null;offset=0;
   if(wanted)advance()
  };
  src.start(t,offset);
  draw(true)
 }
 // En ouverture directe, les navigateurs refusent fetch(file://). Le lecteur
 // natif lit le MP3 sans dupliquer tous les titres dans le dossier du jeu.
 function playFile(i){
  const src=new Audio(),item={src,file:true,duration:songs[i].duration};
  live=item;
  src.volume=clamp(level*.78*volumeRatio('musicVol'),0,1);
  src.onloadedmetadata=()=>{
   if(live!==item)return;
   if(Number.isFinite(src.duration))item.duration=src.duration;
   src.currentTime=offset<item.duration-.04?offset:0
  };
  src.onended=()=>{if(live===item){live=null;offset=0;if(wanted)advance()}};
  const failure=e=>{
   if(live!==item)return;
   live=null;
   if(e?.name==='NotAllowedError'){held=true;wanted=false}
   else{failed.add(i);if(wanted&&repeatAllowed().length)move(another())}
   draw(true)
  };
  src.onerror=failure;src.src=songs[i].src;
  src.play().catch(failure);draw(true)
 }
 function drive(){
  if(!wanted||!AC||AC.state!=='running'||live||work||failed.has(now))return;
  if(location.protocol==='file:'){playFile(now);return}
  if(warm?.id===now){play(warm.buffer);return}
  const i=now;work={i};
  // Les morceaux sont des fichiers à part : seul celui qu'on écoute est téléchargé.
  fetch(songs[i].src).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(data=>AC.decodeAudioData(data)).then(buffer=>{
   if(now===i)warm={id:i,buffer};
  }).catch(()=>{
   failed.add(i);
   if(i===now&&repeatAllowed().length)move(another())
  }).finally(()=>{work=null;drive();draw(true)})
 }
 function selectArea(z){
  const before=zone;
  if(before===z)return;
  if(before&&automatic)places.set(before,[now,position()]);
  zone=z;
  if(!automatic)return;
  const previous=places.get(z),i=previous?.[0]??pick(z);
  if(before&&now===i)return;
  move(i,previous?.[1]??0,false)
 }
 function update(scene){
  const ok=['menu','field','tunnel','intro'].includes(scene)&&!running;
  const z=ok?area():zone;
  level=scene==='intro'?.34:z==='story'?.265:z==='work'||z==='training'?.38:scene==='tunnel'?.39:scene==='field'?.51:.60;
  const canPlay=!!(ok&&!held&&!muted&&cfg.musicVol>0&&!document.hidden);
  const changed=canPlay!==wanted||volume!==cfg.musicVol||lastState!==scene;
  lastState=scene;wanted=canPlay;volume=cfg.musicVol;
  if(!wanted&&live)stop(scene==='paused'||scene==='match'?.07:.105);
  if(ok&&(zone!==z||!zone))selectArea(z);
  if(ok&&poolSize()!==unlocks){
   const old=unlocks;unlocks=poolSize();
   if(automatic&&unlocks>old&&z!=='story'&&z!=='work')move((cfg.runWins||cfg.duels)?9:8);
   if(gate(now))move(pick(z));
   if(dialog.open)populate()
  }
  if(live?.file){
   const gain=clamp(level*.78*volumeRatio('musicVol'),0,1);
   if(live.volume!==gain){live.volume=gain;live.src.volume=gain}
  }else if(live&&live.volume!==level){live.volume=level;live.g.gain.setTargetAtTime(level,AC.currentTime,.17)}
  if(wanted&&!live)drive();
  if(changed)draw(true);else if(dialog.open)progress()
 }
 function poolSize(){return pool().length}
 function progress(force=false){
  if(!dialog.open)return;
  const current=position(),len=duration(),tick=Math.floor(current*5);
  if(tick===stamp&&!force)return;
  stamp=tick;
  if(!dragging){
   seek.max=len;seek.value=current;
   $('fmNow').textContent=clock(current);
   seek.setAttribute('aria-valuetext',clock(current)+' sur '+clock(len))
  }
  $('fmDur').textContent=clock(Math.round(len));
 }
 function draw(force=false){
  const active=!!live&&wanted;
  showLabel();if(!shop.hidden)syncStorePlay();
  const msg=muted?'Son coupé':!cfg.musicVol?'Volume à zéro':held?'En pause':title(now);
  for(const b of buttons){
   b.classList.toggle('playing',active);
   if(b.dataset.fm!==msg){
    b.dataset.fm=msg;b.querySelector('b').textContent=msg;
    b.setAttribute('aria-label','Ouvrir Shionagi FM · '+msg);b.title='Shionagi FM · '+msg;
    if(!RM&&active)b.querySelector('.fmTag').animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380})
   }
  }
  if(!dialog.open)return;
  const song=songs[now];
  if(lastSong!==now){
   $('fmFace').src=covers[now];$('fmFace').alt=song.name+' · '+sleeve[now].artist;
   $('fmName').textContent=song.name;$('fmBy').innerHTML='<strong>'+sleeve[now].artist+'</strong> · '+sleeve[now].year+' · '+song.bpm+' BPM';
   if(!RM)$('fmFace').animate?.([{opacity:.3,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:250});
   lastSong=now
  }
  const action=active?'Mettre en pause':muted?'Réactiver le son et écouter':'Écouter';
  $('fmToggle').title=action;$('fmToggle').setAttribute('aria-label',action);
  $('fmPlayIcon').setAttribute('d',active?'M6 4h4v16H6zm8 0h4v16h-4z':'M6 3l14 9-14 9z');
  $('fmAuto').setAttribute('aria-pressed',String(automatic));
  $('fmAuto').title=automatic?'Garder le morceau en changeant de menu':'Adapter la musique à chaque menu';
  $('fmNote').textContent=failed.has(now)?'Ce navigateur n’a pas pu lire le morceau.':muted?'Le bouton de lecture réactive le son du jeu.':!cfg.musicVol?'Le volume de la musique est à zéro.':held?'Musique en pause. Les bruitages restent actifs.':automatic?'La musique suit les menus et s’arrête au coup d’envoi.':'Lecture libre en continu dans les menus. Le match garde son ambiance.';
  for(const b of list.querySelectorAll('button')){
   const i=+b.dataset.track;
   b.setAttribute('aria-current',String(i===now));b.querySelector('.fmRank').textContent=active&&i===now?'▶':serial(i);
  }
  vol.value=cfg.musicVol;$('fmPct').value=cfg.musicVol+' %';progress(force)
 }
 function populate(){
  $('fmCount').textContent=poolSize()+' / '+songs.length;
  list.innerHTML=songs.map((s,i)=>`<button type="button" class="fmTrack" data-track="${i}" ${gate(i)?'disabled':''}><span class="fmRank">${serial(i)}</span><img src="${covers[i]}" alt=""><span><strong>${s.name}</strong><small>${gate(i)||sleeve[i].artist+' · '+s.genre}</small></span>${gate(i)?badge:'<time>'+clock(s.duration)+'</time>'}</button>`).join('');
 }
 function loudness(value){
  cfg.musicVol=Number(value);$('musicVol').value=value;$('musicVol').nextElementSibling.value=value;
  updateSliders();updateMatchAudio();draw(true)
 }
 function listen(){
  held=false;
  if(!$('home').hidden)homeAudio=true;
  if(muted)toggleSound();else ac();
  if(!cfg.musicVol){loudness(60);save()}
  updateMatchAudio()
 }
 function open(){
  if(running||dialog.open)return;
  panelOpen(false);if(!muted)ac();
  if(!zone)selectArea(area());
  switcher.classList.toggle('new',rsBudget()>0);populate();dialog.showModal();lastSong=-1;draw(true);dialog.scrollTop=0;$('fmClose').focus({preventScroll:true})
 }
 function choose(i){
  if(!songs[i]||gate(i))return;
  failed.delete(i);automatic=false;ahead.length=0;move(i);listen()
 }
 buttons.forEach(b=>b.addEventListener('click',open));
 $('fmClose').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 });
 dialog.addEventListener('keydown',e=>{e.stopPropagation()});
 dialog.addEventListener('close',()=>{dragging=false;lastSong=-1});
 list.onclick=e=>{const btn=e.target.closest('[data-track]');if(btn&&!btn.disabled)choose(+btn.dataset.track)};
 $('fmToggle').onclick=()=>{
  if(wanted&&(live||work)){held=true;updateMatchAudio()}
  else{failed.delete(now);listen()}
  draw(true)
 };
 $('fmAuto').onclick=()=>{
  automatic=!automatic;
  if(automatic){places.clear();move(pick(zone))}
  draw(true)
 };
 $('fmBack').onclick=()=>{
  const past=history.pop(),p=pool(),i=past??p[(p.indexOf(now)+p.length-1)%p.length];
  if(i!==now)ahead.push(now);
  automatic=false;move(i,0,false);listen()
 };
 $('fmNext').onclick=()=>{
  automatic=false;
  if(ahead.length){history.push(now);move(ahead.pop(),0,false)}else{const p=pool();move(p[(p.indexOf(now)+1)%p.length])}
  listen()
 };
 seek.oninput=()=>{dragging=true;$('fmNow').textContent=clock(Number(seek.value))};
 seek.onchange=()=>{dragging=false;move(now,Math.min(+seek.value,duration()-.06),false)};
 seek.addEventListener('pointercancel',()=>{dragging=false;progress(true)});
 vol.oninput=()=>loudness(vol.value);vol.onchange=()=>save();
 return {update,favourite}
})();


restoreSakura();
setupHome();renderGrid();renderSquad();recTxt();requestAnimationFrame(loop);
if(inviteCode){arrivedOnce=true;openFieldMode('duel')}
