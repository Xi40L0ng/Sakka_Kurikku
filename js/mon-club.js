// Mon club · la progression reste séparée des données transitoires du match.
const Centre=(()=>{
 const box=$('centre'),body=$('skBody'),nav=$('skNav'),note=$('skNote');
 const owns=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
 const ids=Object.keys(DB),valid=id=>typeof id==='string'&&owns(DB,id);
 const cleanNum=(x,max=9999999)=>Number.isFinite(x)?clamp(Math.round(x),0,max):0;
 const copy=o=>JSON.parse(JSON.stringify(o));
 const sk=cfg.centre=Object.assign({version:1,plans:{},weather:{},ties:{},stats:{},history:[],scores:{},w:0,d:0,l:0,sessions:0},cfg.centre||{});sk.ties={};
 const names={plan:'Tableau tactique',sky:'Stades et météo',train:'Ateliers',jobs:'Petits boulots',links:'Joueuses',log:'Journal',save:'Sauvegardes',guide:'Commandes'};
 let page='plan',club='ganbare',place='ganbare',slot=1,context='',player='tin',mate='mei',logMode='all',sortKey='g',detail=-1,trial=null,skyFrame=0,gameMode='club',drag=null,feedback=0;
 const audio=()=>{if(!muted)ac()};
 const card=(title,desc,rest='')=>`<div class="skTitle"><div><h2>${title}</h2><p>${desc}</p></div>${rest}</div>`;
 const face=(id,size=48)=>`<img width="${size}" height="${size}" class="skFace" alt="" src="${miniFaceData[id]}">`;
 const pick=(key,choices,selected,aria)=>`<select aria-label="${aria}" data-pick="${key}">${choices.map(([v,label])=>`<option value="${v}" ${v===selected?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
 const playerPick=(key,id,list=ids)=>pick(key,list.map(x=>[x,DB[x].n]).sort((a,b)=>a[1].localeCompare(b[1],'fr')),id,'Choisir une joueuse');
 const button=(k,v,label,on=false,cls='')=>`<button class="${cls}" data-do="${k}" data-val="${v}" aria-pressed="${on}">${label}</button>`;
 function feedbackText(txt,err=false){clearTimeout(feedback);note.textContent=txt;note.classList.toggle('warn',err);feedback=setTimeout(status,4000)}
 function status(){note.classList.toggle('warn',!clubStored);note.textContent=!clubStored?'Stockage indisponible · exporte ta partie':context==='live'&&NET.on?'Le match continue en ligne':'Sauvegarde auto'}
 function commit(msg='Enregistré'){if(save())feedbackText(msg);else status()}
 let onCourtShortcut=false,cupWorkout=null,jobId='videuse',jobPlayer='nao';
 const menus=()=>context==='live'?draftActive()?['plan','links']:['plan']:context==='practice'?['train','jobs']:context==='workout'?[]:context==='end'||NET.on?['log','links']:['links','log','sky','guide','save'];
 function guideView(){
   return card('Commandes et astuces','Sur mobile, utilise les boutons tactiles du terrain. Les raccourcis ci-dessous sont disponibles sur ordinateur.')+'<div id="guideHost"></div>'
 }
 function profileArt(id){
   const f=campusOf(id);
   return `<div class="fullArt"><img src="${portraitData[id]}" alt="${esc(DB[id].n)}"><div><b>${TIER[DB[id].t].n}</b><span>${f?.uni||'Joueuse libre'}</span></div></div>`
 }
 function shortcut(){
   if(!running||S.ended||S.shootout||box.open||!$('mercy').hidden||!$('netov').hidden)return;
   onCourtShortcut=!benchOpen();if(onCourtShortcut)openBench();open('plan')
 }
 function blockView(){
   return `<div class="v8Blocks" aria-label="Hauteur du bloc">${['def','eq','off'].map(k=>button('block',k,k==='eq'?(teamPlan(0)==='draft'?'Équilibrée':'Style du club'):TN[k],cfg.tac===k)).join('')}</div>`
 }


 function open(tab,trigger){
   if(running&&!benchOpen()||!$('miniov').hidden)return;
   context=running?'live':!$('stadium').hidden?(!$('end').hidden?'end':'intro'):'hub';
   if(context==='hub'&&(tab==='train'||tab==='jobs'))context='practice';
   $('skTitle').textContent=context==='practice'?'Entraînement':context==='live'?'En match':'Mon club';

   if(draftActive()&&!draftSession.ids.includes(player)){player=draftSession.ids[1];mate=associates(player)[0]}

   gameMode=trigger?.closest('[data-for]')?.dataset.for||(context==='hub'?cfg.mode:LAST_MODE);
   place=context==='hub'?selectedPitch(gameMode):pitchId;
   club=context!=='hub'?teamPlan(0):gameMode==='run'?'ganbare':gameMode==='draft'&&lineup(cfg.sqs.draft)?'draft':cfg.club;
   if(!CLUB[club]&&club!=='draft')club='ganbare';
   if(!menus().includes(tab))tab=menus()[0];if(context==='practice')club='ganbare';
   if(context==='end'&&tab==='log'){detail=0;logMode='all'}else detail=-1;
   
   slot=1;status();audio();if(!box.open)box.showModal();
   render(tab);$('skClose').focus({preventScroll:true});
 }
 function stashHelp(){if($('guideHost')&&$('help'))$('guide').append($('help'))}
 function reset(){cancelAnimationFrame(skyFrame);stashHelp();drag=null;if(trial){cancelAnimationFrame(trial.raf);trial=null}}
 function close(){if(!box.open)return;
  const report=cupWorkout&&trial?.done&&RUN_OPEN?.done;
  reset();box.close();delete box.dataset.page;
  const career=cupWorkout?.career;
  if(report&&!career){RUN_OPEN=null;renderRun();$('runUI').querySelector('.rn-stage.cur')?.scrollIntoView({block:'nearest'})}
  if(onCourtShortcut){onCourtShortcut=false;if(benchOpen()&&running)closeBench()}if(running&&isManaging()&&benchOpen())renderBench();cupWorkout=null;body.replaceChildren();clearTimeout(feedback);
  if(career)career.closed();
  if(context==='hub')document.querySelectorAll('.grounds[data-for]').forEach(n=>{const b=n.querySelector('.skForecast');if(b)b.textContent=forecast(selectedPitch(n.dataset.for))+' ›'});
 }
 function render(tab=page){
   const scroll=page===tab&&box.dataset.page===tab?body.scrollTop:0;box.dataset.page=tab;
   reset();page=tab;
   nav.setAttribute('aria-label',$('skTitle').textContent);
   nav.innerHTML=menus().map(t=>button('tab',t,t==='links'&&draftActive()?'Affinités':names[t],page===t)).join('');
   nav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
   body.innerHTML=({plan:tacticalView,sky:weatherView,links:profileView,train:trainingView,jobs:jobsView,guide:guideView,log:journalView,save:saveView})[page]();
   if(page==='plan')bindPitch();
   if(page==='sky')skyPreview();if(page==='guide')$('guideHost').append($('help'));
   body.scrollTop=scroll;
 }



// V3 · repères locaux (0–100 sur le demi-terrain), consigne liée à la joueuse.
 const bases={
  'Losange':[[5,50],[38,50],[62,24],[62,76],[84,56]],
  'Carré':[[5,50],[32,29],[32,71],[79,76],[79,24]],
  'Éventail':[[5,50],[29,50],[53,15],[53,85],[87,50]],
  'Bloc bas':[[5,50],[23,50],[43,26],[43,74],[74,50]]
 };
 const actions={
  free:['Libre','Suit le style de son club et la tactique collective.'],
  cover:['Couvrir','Reste en retrait après la passe et ferme l’axe à la perte.'],
  relay:['En soutien','Se propose à courte distance derrière la porteuse.'],
  deep:['En profondeur','Attaque le dos de la défense et poursuit son appel après la passe.'],
  wing:['Sur l’aile','Reste près de la ligne de touche du côté choisi.'],
  press:['Presser','Sort sur la porteuse adverse dès que le ballon est à portée.'],
  line:['Sur sa ligne','Réduit ses sorties pour protéger le but face aux lobs.'],
  sweep:['Anticiper','Sort plus loin sur les ballons libres et les face-à-face.']
 };
 const choices=i=>i?['free','cover','relay','deep','wing','press']:['free','line','sweep'];
 const planFor=c=>sk.plans[c]||{spots:copy(bases.Losange),orders:{}};
 function five(){
   if(context==='intro'||context==='live')return fieldTeam(0).map(p=>p.id);
   if(club==='ganbare'&&gameMode==='run'&&cfg.run&&!cfg.run.over)return runLineup();
   return lineup(cfg.sqs[club]||[])||(CLUB[club]?best5(club):null);
 }
 const clubList=()=>CLUBS.map(c=>[c.id,c.name]).concat([['draft','Draft libre']]);
 function tacticalView(){
  const p=planFor(club),team=five(),style=STYLES[club]||STYLES.draft;
  const selector=blockView();
  const head=card(esc(TEAM[0].name),cfg.tac==='eq'?style.title+' · '+style.hint:cfg.tac==='off'?'Bloc avancé · Plus de soutien devant, plus d’espace dans ton dos.':'Bloc reculé · L’équipe se replie plus près de sa surface.',selector);
  if(!team)return head+'<div class="skPane">Choisis une gardienne et quatre joueuses dans le draft pour préparer leur plan de jeu.</div>';
  const id=team[slot];
  const order=p.orders[id]||'free';
  return head+`<div class="skSplit"><div>
   <div class="skRow skPresets">${Object.entries(bases).map(([k,v])=>button('preset',k,k,JSON.stringify(p.spots)===JSON.stringify(v))).join('')}</div>
   <div id="skPitch" aria-label="Placement sur ta moitié de terrain">
    <svg aria-hidden="true" viewBox="0 0 560 364" preserveAspectRatio="none"><g fill="none" stroke="#e4fff5" stroke-width="2.2" opacity=".77"><path d="M22 18H538V346H22Z M22 90H120V274H22 M22 140H62V224H22 M22 157H10V207H22"/><path d="M120 144 Q158 182 120 220 M538 114A68 68 0 0 0 538 250 M22 33Q37 33 37 18 M22 331Q37 331 37 346"/><circle cx="87" cy="182" r="2" fill="white"/></g></svg>
    ${team.map((pid,i)=>`<button class="skPawn" data-at="${i}" style="left:${p.spots[i][0]}%;top:${p.spots[i][1]}%" aria-label="${esc(DB[pid].n)}" aria-pressed="${slot===i}">${face(pid,64)}<span>${DB[pid].n.split(' ')[0]}</span></button>`).join('')}
   </div>
   <p class="skHelp">Déplace les portraits ou sélectionne une joueuse puis touche la pelouse. Les flèches du clavier permettent d’ajuster sa position. La gardienne reste dans sa cage.</p>
   </div><div class="skPane skInstructions">
    <div class="skRow">${face(id,65)}<div><small>${ROLES[slot]} · Nº ${DB[id].num}</small><h3>${DB[id].n}</h3></div></div>
    <div class="skLabels">${team.map((pid,i)=>button('player',i,`<span>${DB[pid].n.split(' ')[0]}</span><b>${actions[p.orders[pid]||'free'][0]}</b>`,i===slot)).join('')}</div>
    <label>Consigne individuelle ${pick('order',choices(slot).map(k=>[k,actions[k][0]]),order,'Consigne individuelle')}</label><p>${actions[order][1]}</p>
    <div class="skRow">${button('clear','','Réinitialiser')+button('close','','Valider',false,'skGold')}</div>
   </div></div>`;
 }
 function editPlan(change,refresh=true){
  const p=sk.plans[club]=planFor(club);change(p);
  if(context!=='hub'&&S){install(0,p);if(NET.role==='guest')sendPlan()}
  commit('Plan enregistré');paintTac();if(refresh)render();
 }
 const position=(x,y)=>[clamp(Math.round(x),17,90),clamp(Math.round(y),14,83)];
 const fits=(list,i,a)=>list.every((v,n)=>n===i||Math.hypot((a[0]-v[0])*1.47,a[1]-v[1])>=19);
 function moveSlot(i,v){
  if(!i){feedbackText('Position fixe pour la gardienne');return false}
  if(!fits(planFor(club).spots,i,v)){feedbackText('Laisse un peu d’espace entre les joueuses');return false}
  editPlan(p=>p.spots[i]=v,false);return true;
 }
 function bindPitch(){
  const field=$('skPitch');if(!field)return;
  const at=e=>{const r=field.getBoundingClientRect();return position(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)};
  const place=(pawn,v)=>{pawn.style.left=v[0]+'%';pawn.style.top=v[1]+'%'};
  field.onpointerdown=e=>{
   if(e.button!==0||drag)return;e.preventDefault();
   const pawn=e.target.closest('[data-at]');
   if(!pawn){if(moveSlot(slot,at(e)))render();return}
   slot=+pawn.dataset.at;drag={pawn,id:e.pointerId,x:e.clientX,y:e.clientY};field.setPointerCapture(e.pointerId);
   pawn.classList.add('moving')
  };
  field.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||!slot)return;
   if(drag.moved||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){drag.moved=true;place(drag.pawn,at(e))}
  };
  field.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.moved)moveSlot(slot,at(e));drag=null;render()};
  field.onpointercancel=()=>{drag=null;render()};
  field.onkeydown=e=>{
   const i=+e.target.dataset.at,xy={ArrowUp:[0,-2],ArrowDown:[0,2],ArrowRight:[2,0],ArrowLeft:[-2,0]}[e.key];if(!xy||!i)return;
   e.preventDefault();slot=i;const [x,y]=planFor(club).spots[i],v=position(x+xy[0],y+xy[1]);if(moveSlot(i,v)){render();$('skPitch').querySelector('[data-at="'+i+'"]').focus({preventScroll:true})}
  };
  field.onclick=e=>{if(e.detail!==0)return;const b=e.target.closest('[data-at]');if(b){slot=+b.dataset.at;render()}};
 }
 function apply(p,i,plan){
  const [x,y]=plan.spots[i];p.hx=p.team?W-W*x/200:W*x/200;p.hy=H*y/100;
  p.order=plan.orders[p.id]||'free';p.slot=i;
 }
 function install(t,plan){
  S.formations[t]=plan;
  fieldTeam(t).forEach((p,i)=>{apply(p,i,plan);if(S.freeze>0&&p!==S.ball.owner&&!S.sp){p.x=p.hx;p.y=p.hy}});
  S.plan[t]={left:0,att:null};S.blk[t]={left:0,asg:null};
 }
 function sub(t,i,p,out){
  const plan=S.formations[t];if(plan)apply(p,i,plan);
  else{p.hx=out.hx;p.hy=out.hy}
 }
 function prepare(){
   S.formations=[null,null];S.links=[{},{}];S.sky=weather(pitchId);
   install(0,planFor(teamPlan(0)));
 }
 function sendPlan(){
   if(!NET.on||NET.role!=='guest'||!running)return;
   const r=NET.room,n=NET.match,state=S;
   for(const ms of [0,280,750])setTimeout(()=>{if(r&&r===NET.room&&S===state&&running&&NET.match===n)r.emit('formation',{n,plan:planFor(teamPlan(0))}).catch(()=>{})},ms);
 }
 function validatePlan(p){
   if(!Array.isArray(p?.spots)||p.spots.length!==5||!p.orders)return null;
   const spots=[[5,50]],orders={};
   for(const row of p.spots.slice(1)){
    if(!Array.isArray(row)||row.length!==2||!row.every(Number.isFinite))return null;
    const point=position(...row);if(!fits(spots,-1,point))return null;spots.push(point)
   }
   for(const id of ids)if(choices(DB[id].gk?0:1).includes(p.orders[id]))orders[id]=p.orders[id];
   return {spots,orders};
 }
 function away(p){const plan=validatePlan(p);if(plan)install(1,plan)}
 function direct(t,A,o,attack){
  const dir=t?-1:1;
  for(const p of S.P){
   if(p.team!==t||!p.slot||p===o||p.human&&!AUTO)continue;
   const a=A[p.id]||{x:p.hx,y:p.hy},ord=p.order;
   if(!attack&&ord==='press'&&dist(p,o)<280){A[p.id]={press:true};continue}
   if(a.press&&ord!=='cover')continue;
   if(a.press){a.press=false;a.x=p.hx;a.y=p.hy}
   a.x+=(p.hx-(t?W*(1-POS[p.slot][0]):W*POS[p.slot][0]))*.65;
   a.y+=(p.hy-H*POS[p.slot][1])*.64;
   const side=p.hy<H/2?-1:1;
   if(ord==='cover'){a.x=ownGoalX(t)+dir*clamp(Math.abs(o.x-ownGoalX(t))*.55,65,338);a.y=H*.25+p.hy*.3+o.y*.2;a.run=false}
   if(ord==='wing'){a.y=side<0?47:H-47;if(!attack)a.y=.64*a.y+.36*o.y}
   if(attack&&ord==='relay'){if(isManaging())a.k='relais';a.x=o.x-dir*90;a.y=o.y+side*(side* (o.y-H/2)>130?-87:76);a.run=false}
   if(attack&&ord==='deep'){if(isManaging())a.k='profondeur';a.x=o.x+dir*207;a.y=p.hy*.7+o.y*.3;a.run=true}
   a.x=clamp(a.x,28,W-28);a.y=clamp(a.y,32,H-32);A[p.id]=a;
  }
 }
 function follow(p){
   if(p.order==='cover'||p.order==='relay'){p.run=0;return true}
   if(!['deep','wing'].includes(p.order))return false;
   p.run=1.5;p.rx=clamp(p.x+225,30,W-30);p.ry=p.order==='wing'?(p.hy<H/2?48:H-48):p.hy;return true;
 }



// V4 · la simulation du ballon est identique pour les deux camps.
 const skies={
  snow:['Neige','Les passes au sol ralentissent et les longs ballons s’arrêtent vite. Rapproche tes appuis ou passe en cloche.'],
  indoor:['Dôme fermé','Le synthétique accélère les passes au sol. Aucune météo extérieure ne traverse la verrière.'],
  fair:['Temps clair','Trajectoires habituelles. La lumière dépend du stade.'],
  rain:['Pluie','La pelouse humide freine moins les passes au sol. Pense à anticiper les sorties.'],
  wind:['Vent de travers','Les lobs et les centres dévient vers le bas du terrain. Vise légèrement plus haut.'],
  night:['Nocturne','Projecteurs et halos en bord de touche. La physique reste inchangée.']
 };
 const venueNotes={
  yukimori:'Les anciennes fondeuses de Yukimori s’entraînent tout l’hiver sur ce terrain. Les flocons favorisent leur jeu court.',
  minatoya:'La fac de commerce d’Osaka a la tribune la plus bruyante du championnat. Face à Wagashi Kyoto, c’est le derby du Kansai.',
  hagane:'À Nagoya, Tomcook finance le dôme de l’institut. Sur cette pelouse rapide, les Mechas répètent leurs circuits de passes.',
  takamine:'À 1 680 m, les visiteuses se fatiguent plus vite face à Takamine. Garde une remplaçante fraîche pour la fin du match.',ganbare:'La tribune de Shionagi bat le rythme face au couchant.',gourmandes:'Les pétales traversent la pelouse au rythme des chants de Kyoto.',shimokita:'Les lanternes du quartier s’allument au son des tribunes.',orages:'Les éclats bleus et les chants résonnent dans le dôme.'};
 const allowedSky=(id,k)=>owns(skies,k)&&(id==='hagane'?k==='indoor':k!=='indoor');
 const weather=id=>id==='hagane'?'indoor':allowedSky(id,sk.weather[id])?sk.weather[id]:id==='yukimori'?'snow':'fair';
 const forecast=id=>'Météo · '+skies[weather(id)][0]+(id==='takamine'?' · Altitude':'');
 const gust=()=>44+14*Math.sin(S.t*.96);
 function venue(){
  const v=CAMPUS[pitchId],k=weather(pitchId);
  $('venueIntro').textContent=v.ground+'  ·  '+v.place+'  ·  '+(NET.on&&NET.role==='guest'?'Météo de l’hôte':k==='fair'?v.light:skies[k][0]);
 }
 function guestSky(k){if(allowedSky(pitchId,k))S.sky=k}
 function weatherView(){
  const c=CAMPUS[place],w=weather(place);
  return card('Ambiance du stade','Chaque terrain garde sa météo. En ligne, les deux équipes jouent dans les conditions de l’hôte.',context==='intro'?'':pick('place',grounds.map(k=>[k,CAMPUS[k].ground]),place,'Stade à personnaliser'))+`
  <div class="skSplit"><div>
   <div class="skScene"><canvas id="skView" width="1072" height="606" aria-label="Aperçu du stade"></canvas></div>
   <div class="skRow skVenue"><img src="${CLUB[place].logo}" width="60" height="60" alt=""><div><small>${c.uni} · ${c.place}</small><h3>${c.ground}</h3></div></div><p>${venueNotes[place]}</p>
   </div><div class="skPane"><small>Conditions de jeu</small><div class="skWeather">${Object.entries(skies).filter(([v])=>allowedSky(place,v)).map(([v,[s,d]])=>button('weather',v,`<div><b>${({snow:'❄',indoor:'⌂',fair:'☀',rain:'☂',wind:'≋',night:'☾'})[v]} &nbsp;${s}</b><p>${d}</p></div>`,v===w)).join('')}</div>
   ${button('close','','Terminé',false,'skGold')}</div></div>`;
 }
 function skyPreview(){
  const c=$('skView'),g=c.getContext('2d'),img=new Image();img.src=thumbnail(place);
  function paint(now){
   if(!c.isConnected||!box.open)return;
   if(img.naturalWidth){g.drawImage(img,0,0,c.width,c.height);g.save();g.translate(PX,PY);atmosphere(g,now,place,weather(place));g.restore()}
   if(!RM||!img.naturalWidth)skyFrame=requestAnimationFrame(paint)
  }paint(performance.now());
 }
 function atmosphere(g,now,id=pitchId,k=S.sky){
  const t=RM?3:now/1000,X=W+2*PX,Y=H+2*PY;
  const wash=c=>{g.fillStyle=c;g.fillRect(-PX,-PY,X,Y)};
  const glow=(x,y,r,c)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)};
  const dot=(x,y,r,l,h,c)=>{g.beginPath();g.ellipse(x,y,r,l,h,0,Math.PI*2);g.fillStyle=c;g.fill()};
  g.save();
  if(k==='night'){
   wash('#02103d57');
   for(const x of [72,W-72])for(const y of [-12,H+12]){
    glow(x,y,295,'#d7faff50');glow(x,y,51,'#ebffff83');
    for(let i=-2;i<3;i++)dot(x+i*7,y,2.4,3,0,'#efffff');
   }
  }
  if(k==='snow'){
   wash('#d5eeff2a');
   // Trois profondeurs de neige. Flocons plus petits que le ballon.
   for(let i=0;i<174;i++){
    const layer=i%3, r=layer*.55+.78;
    const x=(i*163.84+t*(6+layer*3)+10*Math.sin(i+t*.83)+30)%X-PX;
    const y=(i*321.72+t*(19+layer*14+i%6))%Y-PY;
    dot(x,y,r,r,.1,layer===2?'#ffffffdc':'#f4fcff9a')
   }
   for(let i=0;i<146;i++){
    const u=i*149.7%W,h=1.6+i%4;
    dot(u,i%2?-6:H+6,5+i%13,h,0,'#e1f4ffaf');
   }
  }
  if(k==='indoor'){
   for(let i=0;i<5;i++){glow(82+i*180,-44,160,'#85fff935');glow(82+i*180,H+44,160,'#82e9fc2f')}
  }
  if(k==='rain'){
   wash('#15346140');g.lineWidth=1.35;g.strokeStyle='#d2f3ff78';g.beginPath();
   for(let i=0;i<164;i++){const a=i*277.3+t*(404+i%5*61),x=(i*111.9+Math.floor(a/Y)*37)%X-PX-a%Y*.14+46,y=a%Y-PY;g.moveTo(x,y);g.lineTo(x-1.6,y+9+i%7)}
   g.stroke();g.lineWidth=1;
   for(let i=0;i<18;i++){
    const f=i*4.371+t*1.95,q=f%1;
    g.strokeStyle='rgba(190,232,255,'+(.35*(1-q))+')';g.beginPath();g.ellipse((i*137+Math.floor(f)*93)%W,(i*79+Math.floor(f)*161)%H,2+9*q,1+3*q,0,0,7);g.stroke()
   }
  }
  if(k==='wind'||id==='gourmandes'){
   const wind=k==='wind',petal=id==='gourmandes';
   for(let i=0;i<(wind?37:16);i++){
     const x=(102+i*197+17*t+32*Math.sin(i+1.6*t))%X-PX,y=(i*221+t*(wind?122+i%4*15:21)+8*Math.sin(i+t)+15)%Y-PY;
     dot(x,y,petal?3.6:2.9,1.65,i+t*2.7,petal?'#ffe0edbd':'#f8eca8bd');
     if(wind&&i%5===0){g.strokeStyle='#e3ffff60';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y-8);g.quadraticCurveTo(x-10,y-26,x-5,y-50);g.stroke()}
   }
  }
  if(id==='ganbare'&&k==='fair')glow(-33,5,630,'#ffa94435');
  if(id==='shimokita')for(let i=0;i<8;i++){const x=28+118*i,y=i%2?-15:H+15;glow(x,y,36+3*Math.sin(t+i),'#ff8324a1');dot(x,y,4,6,0,'#ffb24c');dot(x,y,2,4,0,'#fff5b4')}
  if(id==='orages')for(let i=0;i<6;i++)glow(i%2?-68:W+68,45+i*92,22+10*Math.sin(3*t+i),'#91eaffbb');
  g.restore()
 }
 // Les deux couches utilisent le bus du public, y compris pour la coupure du son.
 function weatherAudio(active){
  const w=active?S?.sky:'',need=w==='wind'||w==='rain'||w==='snow';
  if(!mix.climate&&!need)return;
  if(!mix.climate){
   const f=AC.createBiquadFilter(),v=AC.createGain(),src=AC.createBufferSource();
   src.buffer=mix.noise;src.loop=true;f.type='bandpass';f.Q.value=.72;v.gain.value=0;
   src.connect(f);f.connect(v);v.connect(mix.stands);src.start();mix.climate={f,v}
  }
  const {f,v}=mix.climate;
  if(need&&mix.climate.mode!==w){f.frequency.setTargetAtTime(w==='rain'?2600:285,AC.currentTime,.25);mix.climate.mode=w}
  mixSlider(v,!need?0:w==='snow'?.023:w==='rain'?.032:.074+.029*Math.sin(AC.currentTime*.96),.28);
 }


 // Motifs courts, espacés sur les appels du public, sans voix de synthèse.
 function terrace(now){
  if(!mix||!AC||muted||!running||mix.call%3!==0)return;
  const patterns={
   ganbare:[[0,128,.15],[.19,103,.13],[.61,146,.19]],
   orages:[[0,84,.22],[.42,84,.15],[.55,104,.14],[.97,84,.18]],
   gourmandes:[[0,740,.032],[.23,880,.027],[.48,1109,.022],[.9,880,.02]],
   yukimori:[[0,523,.05],[.21,659,.035],[.74,784,.043]],
   minatoya:[[0,118,.2],[.16,128,.15],[.32,118,.2],[.65,157,.18],[.98,118,.19]],
   hagane:[[0,86,.23],[.4,110,.18],[.6,110,.12],[.8,86,.2]],
   takamine:[[0,392,.048],[.19,523,.039],[.57,659,.032],[.92,523,.038]],
   shimokita:[[0,330,.061],[.18,495,.038],[.56,442,.052],[.74,330,.045]]
  };
  for(const [delay,hz,vol] of patterns[pitchId]||[]){
   const drum=hz<200;
   tone(mix.seats,now+.03+delay,drum?.19:.39,drum?'sine':'triangle',drum?hz*1.35:hz,drum?hz*.63:hz*.996,vol,.006,drum?500:2200)
  }
 }



// V6 · les affinités se gagnent sur les transmissions effectivement reçues.
 const traits={
  ...uniStoryMap(a=>a.slice(0,4)),
  roc:['Têtue','Le front éraflé, Kana promet toujours à Fumika de rester au sol. Elle n’a jamais tenu plus de deux minutes.','Au-dessus de moi !','Tu vas encore perdre ton pansement !'],
  sak:['Patiente','Elle répare les clôtures de la ferme universitaire. Sur le terrain aussi, elle est la première à voir une brèche.','Je ferme derrière.','Alors je monte !'],
  yui:['Infatigable','Tous les matins, elle double le car de la fac dans le dernier lacet. Parfois le chauffeur l’attend pour la revanche.','Tu tiens le rythme ?','Jusqu’en haut !'],
  nat:['Malicieuse','Elle fait semblant de souffler dans la montée. C’est le signal pour lancer sa partenaire.','J’ai plus de jambes…','Je te connais, file !'],
  tom:['Discrète','Elle a semé le gazon du stade avec sa promo. Elle sait où la balle fait un faux rebond.','À gauche, ça saute !','Je passe à droite !'],
  fum:['Prévoyante','Quand la brume tombe, elle repère ses défenseuses au bruit de leurs crampons. Elle apporte aussi les pansements de Kana.','Je sors !','Je couvre la ligne !'],
  fif:['Persévérante','On l’a mise dans les cages parce qu’elle était grande. C’est elle qui a décidé d’y rester.','Encore une, je la prends !','Je reste avec toi.'],
  nao:['Prévoyante','Déléguée et première de sa promo. Elle refait le budget du club en silence, ligne par ligne.','Je couvre, vas-y.','Je savais que t’étais là.'],
  suz:['Instinctive','Son père lui a appris à frapper fort. Pour le reste, elle demande aux copines.','Je tente de là ?','Comme avec ton père !'],
  cla:['Appliquée','Elle compte ses passes réussies. Depuis peu, elle compte aussi celles qu’elle ose tenter.','Comme à l’entraînement ?','Oui, fais-toi confiance !'],
  tin:['Impatiente','Sur la piste, elle attendait le départ. Sur le terrain, elle attend surtout la passe de Mei.','Prête pour le relais ?','File, je te la donne !'],
  mei:['Infatigable','Elle a gardé une habitude de l’athlé. Elle revient chercher celles qui finissent derrière.','On se fait un dernier tour ?','Tu disais ça y a deux tours !'],
  mik:['Créative','Elle essaie ses gestes les plus risqués avec les partenaires qui la connaissent bien.','Regarde pas mes pieds !','Je connais le truc !'],
  yun:['Audacieuse','Un petit espace suffit pour qu’elle demande le ballon à trente mètres.','Même de loin ?','Surtout de loin !'],
  sor:['Compétitrice','Son défi du jour est de devancer le ballon sur chaque appel.','La dernière paie le goûter !','Cours toujours !'],
  kae:['Protectrice','Elle se place toujours entre le danger et une partenaire en difficulté.','Passe derrière moi !','Bien reçu, Kaede !'],
  rin:['Rythmée','Elle cale ses feintes sur la musique qui sort des boutiques du quartier.','Un, deux…','Et trois !'],
  nin:['Spontanée','Quand un centre arrive, elle sait déjà comment le reprendre.','En cloche !','Je te la lève !'],
  lil:['Stratège','Elle dessine les appels du prochain match dans la marge de ses cours.','On passe au plan B ?','J’attendais ton signal.'],
  chl:['Malicieuse','Elle sourit toujours avant une passe sans regarder. Ses amies connaissent le signe.','Tu m’as vue ?','Du coin de l’œil !'],
  aka:['Enthousiaste','La première arrivée au stade termine souvent seule à ranger les plots.','Encore de l’énergie ?','À revendre !'],
  emi:['Franche','Quand elle prévient qu’elle va tirer, ses partenaires s’écartent tout de suite.','Décale-toi un peu !','J’ai compris, je file !'],
  ros:['Joueuse','Elle parie un dessert avec la première qui lui prendra le ballon.','Tu veux ta part ?','Garde-moi une fraise !'],
  mae:['Indépendante','Elle adore les espaces ouverts le long de la touche.','Je prends le large !','Envoie une carte !'],
  jad:['Généreuse','Elle cherche la partenaire démarquée avant même de recevoir la balle.','À toi de briller !','Merci, Jade !'],
  ine:['Opportuniste','Elle guette les ballons mal repoussés jusque dans les dernières secondes.','Si ça revient…','C’est pour toi !'],
  han:['Fédératrice','Elle tient autant à partager le ballon que ses brioches après le match.','On partage ?','Moitié-moitié !'],
  lou:['Tenace','Elle reconnaît la course de ses rivales au bruit de leurs crampons.','Je la récupère !','Je pars déjà !'],
  zoe:['Patiente','Elle attend qu’une gardienne sorte un peu trop pour tenter sa chance.','Elle est avancée…','Tu sais quoi faire.'],
  pau:['Solide','Elle plaisante sur ses petits pas mais personne ne la déplace dans un duel.','Je bouge pas !','J’avais remarqué !'],
  shi:['Sereine','Plus les tribunes crient, plus sa voix devient posée.','Respire.','Je suis là.'],
  oce:['Autoritaire','Elle annonce chaque sortie assez fort pour couvrir les supporters.','Pour moi !','Tout le stade a entendu !'],
  rei:['Vive','Pendant un arrêt, elle cherche déjà la première relance.','Tourne-toi !','Déjà partie !'],
  mar:['Espiègle','Elle appelle ses interventions sur la ligne ses neuf vies.','Il m’en reste combien ?','Encore huit !'],
  yuk:['Réservée','Elle parle peu. Un regard lui suffit pour lancer la contre-attaque.','Maintenant.','Vu !'],
  lea:['Attachante','Elle repère ses voisins dans la tribune pour se donner du courage.','Ils chantent mon nom ?','Tout le quartier !']
 };
 const duo=(a,b)=>[a,b].sort().join('-'),ranks=['Premiers pas','Complices','Accordées','Inséparables'],threshold=[0,4,12,24];
 const rank=x=>x>=24?3:x>=12?2:x>=4?1:0;
 const pts=(a,b)=>draftActive()?draftPoints(duo(a,b)):0;
 function link(a,b,n){if(!draftActive()||(!NET.on&&a?.team!==0))return;
   if(!a||!b||a===b||a.team!==b.team)return;
   const side=S.links[+a.k[0]],key=duo(a.id,b.id);side[key]=Math.min(8,(side[key]||0)+n);
 }
 function sent(p,b){const row=pls(p);row.ps=(row.ps||0)+1;b.delivery={p,k:b.kid}}
 function received(p,b,direct=false){
   const f=b.delivery;b.delivery=null;
   if(!f||b.kid!==f.k||f.p!==b.last||p===f.p||p.team!==f.p.team||b.deflected)return;
   const row=pls(f.p);row.ok=(row.ok||0)+1;link(f.p,p,1);if(direct){p.from=f.p;p.fromT=S.t}
 }
 function precision(p,m){
  if(!draftActive()||!running||(!NET.on&&p.team))return 1;
  // La clé de la joueuse reste stable même lorsque la simulation inverse les côtés.
  return 1-.04*rank(draftPoints(duo(p.id,m.id),+p.k[0]))
 }
 function banter(allied){
   const exchanges=[];
   if(!draftActive())return exchanges;
   for(const a of allied)for(const b of allied)if(a!==b&&rank(pts(a.id,b.id))&&traits[a.id]){
    const [,,line,reply]=traits[a.id];exchanges.push([a.id,b.id,line,reply,true]);
   }
   return exchanges;
 }
 const associates=id=>(draftActive()&&draftSession.ids.includes(id)?draftSession.ids:ids).filter(k=>k!==id).sort((a,b)=>pts(id,b)-pts(id,a)||Number(campusOf(b)===campusOf(id))-Number(campusOf(a)===campusOf(id)));
 function profileView(){
  if(!associates(player).includes(mate))mate=associates(player)[0];
  const d=DB[player],x=pts(player,mate),lv=rank(x),tr=traits[player],fr=TRAIT[d.tr];
  const pairs=associates(player),fav=[...new Set([mate,...pairs])].slice(0,5);
  const active=draftActive()&&draftSession.ids.includes(player);
  return card(active?'Affinités de la draft':'Portraits des joueuses',active?'Une passe réussie vaut 1 point. Une passe décisive ajoute 3 points. 8 points maximum par match. Les liens repartent à zéro si tu changes le cinq, quittes le salon ou retournes à l’accueil.':'En draft, les passes réussies rapprochent les joueuses. Les bonus appartiennent à la session en cours.',playerPick('player',player,active?draftSession.ids:ids))+`
   <div class="skSplit skLinks"><div class="skPane">
    <div class="skHero" style="--skHue:${campusOf(player)?.dk||'#204587'}">${face(player,132)}<div><small>${campusOf(player)?.name||'Joueuse libre'}</small><h2>${d.n}</h2><strong>${tr[0]}</strong></div></div>
    <p class="skBio">${tr[1]}</p>
    <blockquote>« ${esc(d.line)} »</blockquote>
    <h3>${fr?fr[0]:d.gk?'Gardienne':'Joueuse de champ'}</h3>
    <p>${fr?fr[1]:'Elle progresse en construisant des automatismes avec ses partenaires.'}</p>
    ${SKILLS[d.id]?`<h3>${SKILLS[d.id].n}</h3><p>${SKILLS[d.id].d}</p>`:''}
    <div class="skMetrics">${(d.gk?GK_SHORT:STAT_SHORT).map((tag,i)=>`<div><small>${tag}</small><b>${d.st[i]}</b></div>`).join('')}</div>

    ${FM.favourite(player,context==='hub')}
    </div><div class="skPane">
    ${active?`<small>Partenaire de draft</small>${playerPick('mate',mate,pairs)}
    <div class="skRow skPair">${face(player,64)}<strong>×</strong>${face(mate,64)}<h3>${ranks[lv]}</h3></div>
    <div class="skBar"><i style="width:${Math.min(x/24*100,100)}%"></i></div>
    <p>${x} pt${x===1?'':'s'} · ${lv===3?'Niveau maximal':'Prochain palier à '+threshold[lv+1]} · ${lv?'−'+lv*4+' % de dispersion en draft':'Bonus dès 4 points'}</p>
    <p>${lv?'Réplique débloquée · « '+tr[2]+' »  « '+tr[3]+' »':'Gagne des répliques de duo et réduis la dispersion de vos passes de 4, 8 puis 12 % en draft.'}</p>
    <div class="skLabels">${fav.map(k=>button('mate',k,face(k,31)+`<span>${DB[k].n}</span><b>${pts(player,k)} pts</b>`,k===mate)).join('')}</div>
`:profileArt(player)}
    </div></div>`;
 }



// V5 · trois ateliers autonomes. Le moteur de poses et les portraits sont ceux du match.
 const drills={
  shoot:['Finition','Vise la cible mobile. Une frappe dans le cœur vaut double.','Touche la cible ou vise avec ↑ ↓ et frappe avec Espace.'],
  pass:['Passe en mouvement','Trouve ta partenaire malgré la défenseuse. Anticipe sa course.','Touche le point de réception ou vise avec ↑ ↓ et passe avec Espace.'],
  weave:['Conduite','Passe entre les plots dans l’ordre indiqué. Enchaîne les tours.','Suis la porte dorée avec le doigt, la souris, les flèches ou ZQSD.']
 };
 const bestScore=(id,k)=>sk.scores[id]?.[k]||0;

 function jobsView(){
  const J=JOBS[jobId],available=ids.filter(id=>DB[id].gk===(J.pick==='gk'));
  if(!available.includes(jobPlayer))jobPlayer=J.pick==='gk'?'fif':'nao';
  const record=sk.jobBests?.[jobId]?.[jobPlayer]||0;
  return card('Les petits boulots','Rejoue les cinq mini-jeux de la Coupe Sakura. Les performances sont comptées en points, sans effet sur la coupe.')+
   `<div class="jobTiles">${Object.entries(JOBS).map(([k,j])=>button('jobPick',k,`<img src="${jobArtSources[k]}" alt=""><b>${j.name}</b>`,k===jobId)).join('')}</div>
    <div class="skPane jobSheet"><div><small>30 SECONDES &nbsp; / &nbsp; RECORD · ${record} PTS</small><h3>${J.name}</h3>
    <p>${esc(J.rules.replaceAll('¥','pts'))}</p><p>${esc(J.controls)}</p></div>
    <div><div class="skRow">${face(jobPlayer,62)}<strong>${DB[jobPlayer].n}</strong></div>
    ${playerPick('worker',jobPlayer,available)}${button('jobStart','','Jouer',false,'skGold')}</div></div>`
 }
 function practiceJob(){
  const id=jobId,who=jobPlayer;
  if(context!=='practice'||MG)return;
  close();clearPitchInput();audio();
  startJob(id,who,res=>{
   clearPitchInput();
   if(res){sk.jobBests??={};const table=sk.jobBests[id]??={};table[who]=Math.max(table[who]||0,res.money);save()}
   open('jobs');
  },true)
 }
 function cupTrain(k,o){
  if(!owns(drills,k)||o.type!=='train'||RUN_OPEN!==o||running||box.open||MG)return;
  context='workout';cupWorkout=o;player=o.who;
  $('skTitle').textContent='Coupe Sakura';nav.replaceChildren();page='train';
  box.dataset.page='workout';audio();box.showModal();
  startTrial(k);note.textContent=DB[player].n;
 }
 // Carrière : même atelier, le résultat part au bureau du club.
 function careerTrain(k,who,done,closed){
  if(!owns(drills,k)||running||box.open||MG)return closed();
  context='workout';cupWorkout={type:'train',who,career:{done,closed}};player=who;
  $('skTitle').textContent='Carrière';nav.replaceChildren();page='train';
  box.dataset.page='workout';audio();box.showModal();
  startTrial(k);note.textContent=DB[player].n;
 }
 const drillStat=(q,i)=>cupWorkout?runEff(q.who,i):DB[q.who].st[i];
 function nextStep(q){
  const t=WORKS[q.kind],n=t.steps.find(v=>v>q.score);
  const gain=gains(q.who,q.kind,q.score).reduce((s,c)=>s+c.n,0);
  return 'Bonus +'+fmt1(gain)+' · '+(n?'Palier à '+n+' pts':'Dernier palier');
 }

 function trainingView(){
  return card('Terrain d’entraînement','Choisis une joueuse pour les ateliers de 30 secondes ou les tirs au but. Ces exercices ne changent pas ton bilan.',playerPick('player',player))+`
   <div class="skRow skCoach">${face(player,67)}<div><small>${campusOf(player)?.name||'Draft libre'}</small><h3>${DB[player].n}</h3></div><b>${traits[player][0]}</b></div>
   <div class="pkCard"><svg viewBox="0 0 104 70" width="78" fill="none" stroke="#fff" aria-hidden="true">
   <path d="M7 56L14 18H87L98 56Z" fill="#287088" stroke="#abedf7" stroke-width="2"/>
   <path d="M8 5H98V56M8 56V5" stroke-width="5"/><path d="M23 18V55M36 18V55M51 18V55M66 18V55M80 18V55M12 30H90M10 43H93" opacity=".54"/>
   <circle cx="42" cy="50" r="15" fill="#fff"/><path d="M40 43L48 46L47 54L39 56L35 49Z M30 42L36 42L38 36 M51 39L52 44L56 46 M31 60L34 56L30 52 M45 64L47 60L53 60" fill="#08213e" stroke="none"/>
   <path d="M73 9V37 M59 23H87" stroke="#ffda54" stroke-width="3"/><circle cx="73" cy="23" r="10" stroke="#ffda54" stroke-width="3"/></svg>
   <div><h3>Tirs au but</h3><p>Alterne entre tir et plongeon. Cinq tirs par équipe, puis mort subite en cas d’égalité.</p></div>${button('penalties','','Jouer',false,'skGold')}</div>
   <div class="skThree">${Object.entries(drills).map(([k,[name,text]],i)=>`<div class="skPane skDrill">
    <div class="skCover" style="background-image:linear-gradient(110deg,#071d42ae,transparent),url(${thumbnail(['ganbare','orages','gourmandes'][i])})">
    <svg viewBox="0 0 170 100" aria-hidden="true">${[
     '<g transform="translate(88 49)" fill="#ff6855" stroke="#fff" stroke-width="7"><circle r="40"/><circle r="23"/><circle r="6"/></g>',
     '<path d="M37 73L134 26" stroke="#fff" stroke-dasharray="9 6" stroke-width="4"/><circle cx="37" cy="73" r="15" fill="#58edce" stroke="#fff" stroke-width="5"/><path d="M103 15L149 19L125 59Z" fill="#ffcf50" stroke="white" stroke-width="4"/>',
     '<path d="M9 85Q150 72 76 47T158 11" fill="none" stroke="#ffffff" stroke-dasharray="8 5" stroke-width="4"/><path fill="#ff9255" stroke="#fff" stroke-width="3" d="M28 66L41 28L54 66Z M120 84L133 46L146 84Z"/>'
    ][i]}</svg></div>
    <h3>${name}</h3><p>${text}</p><small>Record · ${bestScore(player,k)} pts</small>${button('drill',k,'Commencer',false,'skGold')}</div>`).join('')}</div>`;
 }
 const gates=[[211,145],[367,377],[522,155],[685,374],[796,187],[623,88],[420,280],[213,436],[85,255]];
 function startTrial(k){
  if(!owns(drills,k)||(!cupWorkout&&!menus().includes('train')))return;
  reset();audio();
  const who=player,club=campusOf(who)||CLUB.ganbare,id=club.id,friend=club.ids.find(a=>!DB[a].gk&&a!==who);
  const model=(a,x,y,t)=>mgChar({...mgFace(a),x,y,team:t,fx:t?-1:1,fy:.15});
  const q=trial={kind:k,t:-3,P:model(who,k==='weave'?86:136,275,0),friend:model(friend,722,275,0),rival:model(['kae','lou','nao'].find(x=>x!==who&&x!==friend),431,275,1),who,club,score:0,tries:0,hits:0,gate:0,ball:null,ready:0,pt:null,aim:275,down:{},last:0,side:1,flash:'',pulse:0,paused:false};
  for(const p of [q.P,q.friend,q.rival])p.practice=q;
  body.innerHTML=`<div id="skPractice"><div class="skRow skHUD"><strong>${drills[k][0]}</strong><b id="skPoints">0 pt</b><time id="skTime">30 s</time>${cupWorkout?'<span id="v8Step"></span>':''}${button('pauseTrial','','Pause')+button('back','','Quitter')}</div>
  <div class="skArena"><canvas id="skCourt" tabindex="0" aria-label="${drills[k][2]}" width="1320" height="825"></canvas><div id="skResult" hidden></div></div><p>${drills[k][2]}</p></div>`;
  body.scrollTop=0;const c=$('skCourt'),g=c.getContext('2d');g.scale(1.5,1.5);
  q.bg=mgCanvas(ctx=>paintGround(ctx,id,true));
  const xy=e=>{const r=c.getBoundingClientRect();return {x:clamp((e.clientX-r.left)*W/r.width,0,W),y:clamp((e.clientY-r.top)*H/r.height,0,H)}};
  c.onpointermove=e=>{if(q.paused||q.done)return;const pt=xy(e);if(k==='weave')q.pt=pt;else q.aim=clamp(pt.y,35,H-35)};
  c.onpointerdown=e=>{e.preventDefault();if(q.paused||q.done)return;c.setPointerCapture(e.pointerId);c.onpointermove(e);fireTrial(q)};
  c.focus({preventScroll:true});
  function frame(now){
   if(trial!==q||q.done)return;
   const dt=q.last?clamp((now-q.last)/1000,0,.1):0;q.last=now;
   if(!q.paused){
    for(let i=0,steps=Math.ceil(dt*100);i<steps;i++)stepTrial(q,dt/steps);
    $('skTime').textContent=Math.ceil(Math.max(0,30-Math.max(0,q.t)))+' s';$('skPoints').textContent=q.score+' pts';if(cupWorkout&&q.rewardScore!==q.score){q.rewardScore=q.score;$('v8Step').textContent=nextStep(q)}
   }
   drawTrial(g,q);
   if(q.t>=30){finishTrial(q);return}
   q.raf=requestAnimationFrame(frame);
  }
  q.raf=requestAnimationFrame(frame)
 }
 function fireTrial(q){
  if(q.kind==='weave'||q.ball||q.t<0||q.ready>0||q.done||q.paused)return;
  const shot=q.kind==='shoot',p=q.P,x=p.x+24,y=p.y,dx=(shot?765:q.friend.x)-x,dy=q.aim-y,n=Math.hypot(dx,dy),stat=drillStat(q,shot?1:2),speed=shot?920+stat*46:670+stat*28;
  q.ball={x,y,vx:dx*speed/n,vy:dy*speed/n};q.tries++;p.fx=dx/n;p.fy=dy/n;
  chibiKick(p,dx,dy,shot);sfx(shot?'shot':'pass',x);
 }
 function reward(q,points,text){
  q.flash=text;q.pulse=.7;q.score+=points;q.P.reaction=points?'joy':'sad';q.P.reactUntil=q.t+.55;
  if(points)q.hits++;sfx(points?'menu':'tackle',q.ball?.x||q.P.x,.73);q.ball=null;q.ready=points?.26:.48;
 }
 function stepTrial(q,dt){
  const was=q.t;q.t+=dt;if(q.t<0)return;if(was<0)sfx('whistle');
  const p=q.P,d=q.down,dir=(...kk)=>Number(kk.some(i=>d[i]));
  tickPose(p,dt);q.pulse-=dt;q.ready-=dt;
  const dy=dir('s','arrowdown')-dir('z','w','arrowup'),dx=dir('d','arrowright')-dir('q','a','arrowleft');
  if(q.kind==='weave'){
   let ux=dx,uy=dy;if(dx||dy)q.pt=null;
   if(q.pt){ux=q.pt.x-p.x;uy=q.pt.y-p.y;if(Math.hypot(ux,uy)<5)ux=uy=0}
   const speed=221+drillStat(q,0)*9,n=Math.hypot(ux,uy)||1,f=Math.min(1,dt*16);
   p.vx+=(speed*ux/n-p.vx)*f;p.vy+=(speed*uy/n-p.vy)*f;
   p.x=clamp(p.x+dt*p.vx,23,W-23);p.y=clamp(p.y+dt*p.vy,48,H-23);
   if(ux||uy){p.fx=ux/n;p.fy=uy/n}p.ph+=Math.hypot(p.vx,p.vy)*dt*.069;
   const [x,y]=gates[q.gate%gates.length];
   if(Math.abs(p.x-x)<31&&Math.abs(p.y-y)<40){q.gate++;reward(q,10,q.gate%gates.length?'Porte +10':'Tour bouclé ! +10')}
   return;
  }
  q.aim=clamp(q.aim+dy*dt*365,35,H-35);p.fy=clamp((q.aim-p.y)/540,-.55,.55);
  const phase=q.t*(1.12+.008*q.t),f=q.friend,r=q.rival;
  q.target=H/2+147*Math.sin(phase+.5);
  f.y=H/2+155*Math.sin(q.t*.91);f.vy=141.05*Math.cos(q.t*.91);f.ph+=Math.abs(f.vy)*dt*.078;
  r.y=H/2+135*Math.sin(q.t*1.41+1.9);r.vy=190.35*Math.cos(q.t*1.41+1.9);r.ph+=Math.abs(r.vy)*dt*.075;
  const b=q.ball;if(!b)return;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(q.kind==='shoot'&&b.x>=765){
    const err=Math.abs(b.y-q.target);
    return err<18?reward(q,20,'Pleine lucarne ! +20'):err<51?reward(q,10,'Cible ! +10'):reward(q,0,'À côté')
  }
  if(q.kind==='pass'){
    if(dist(b,r)<34)return reward(q,0,'Interceptée');
    if(dist(b,f)<48)return reward(q,10,'Dans la course ! +10');
    if(b.x>f.x+24)return reward(q,0,'Trop loin')
  }
 }
 function drawTrial(g,q){
  const p=q.P,b=q.ball,k=q.kind;
  g.drawImage(q.bg,0,0);g.fillStyle='#061d351c';g.fillRect(0,0,W,H);
  const line=(x,y,X,Y,col,width=3)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=width;g.stroke()};
  const circle=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=col;g.fill()};
  const title=(x,y,s,col,size=23)=>{g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px sans-serif';g.lineWidth=5;g.strokeStyle='#071a35';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y)};
  g.save();
  if(k==='weave'){
   for(let j=2;j>=0;j--){
    const i=(q.gate+j)%gates.length,[x,y]=gates[i];g.globalAlpha=j?.4:1;
    if(j){const [px,py]=gates[(q.gate+j-1)%gates.length];g.setLineDash([6,8]);line(px,py,x,y,'#ffffff');g.setLineDash([])}
    circle(x,y,34,'#ffd65168');circle(x,y,24,'#162f50bd');title(x,y,String(i+1),'#fff');
    for(const a of [-1,1]){const v=y+a*48;line(x-13,v,x+13,v,'#753916',7);line(x-12,v-2,x+12,v-2,'#ffd45b',6);g.beginPath();g.moveTo(x-9,v-4);g.lineTo(x,v-28);g.lineTo(x+9,v-4);g.fillStyle='#ff7528';g.fill();line(x-5,v-13,x+5,v-13,'#fff',5)}
   }
   if(q.pt)circle(q.pt.x,q.pt.y,7,'#ffffff85');
  }else{
   const end=k==='shoot'?765:q.friend.x;
   if(k==='shoot'){
    const y=q.target??H/2+147*Math.sin(.5);line(end,65,end,485,'#17325888',7);
    for(const [r,c] of [[51,'#ffffff'],[45,'#fc5c47'],[32,'#fff3dc'],[18,'#ff453d'],[7,'#ffdc51']])circle(end,y,r,c)
   }else{
    circle(q.friend.x,q.friend.y,48,'#8effdf40');
    mgDrawP(g,q.friend,q.club.col,q.club.dk,'ally');
    mgDrawP(g,q.rival,'#ec4d53','#811641','rival')
   }
   g.setLineDash([12,10]);line(p.x+24,p.y,end,q.aim,'#ffffffad',3);g.setLineDash([]);
   line(end-16,q.aim,end+16,q.aim,'#051c35',6);line(end,q.aim-16,end,q.aim+16,'#051c35',6);
   line(end-16,q.aim,end+16,q.aim,'white');line(end,q.aim-16,end,q.aim+16,'white')
  }
  mgDrawP(g,p,q.club.col,q.club.dk,'active');
  if(b){line(b.x,b.y,b.x-b.vx*.038,b.y-b.vy*.038,'#fffab082',9);mgBall(g,b.x,b.y,10)}
  else if(q.ready<=0||k==='weave')mgBall(g,p.x+23*p.fx,p.y+(k==='weave'?p.fy*17:0),10);
  if(q.pulse>0)title(W/2,36,q.flash,'#ffe07d',26);
  if(q.t<0||q.paused){g.fillStyle='#0a1e4166';g.fillRect(0,0,W,H);title(W/2,H/2,q.paused?'Pause':q.t<-.18?String(Math.ceil(-q.t)):'Go !','#fff',58)}
  g.restore()
 }
 function pauseTrial(force=false){
  if(!trial||trial.done)return;
  trial.paused=force||!trial.paused;trial.down={};trial.pt=null;
  body.querySelector('[data-do="pauseTrial"]').textContent=trial.paused?'Reprendre':'Pause';
 }
 function finishTrial(q){
  if(q.done)return;q.done=true;
  const old=bestScore(q.who,q.kind);(sk.scores[q.who]??={})[q.kind]=Math.max(old,q.score);
  sk.sessions++;logEntry({type:'training',who:q.who,drill:q.kind,score:q.score,hits:q.hits,tries:q.tries});
  commit('Séance enregistrée');sfx('final');body.querySelector('[data-do="pauseTrial"]').hidden=true;
  if(cupWorkout){
   const gain=cupWorkout.career?cupWorkout.career.done(q):finishCupDrill(q,cupWorkout);
   const el=$('skResult');el.hidden=false;
   el.innerHTML=`<div class="skPane">${face(q.who,73)}<small>${DB[q.who].n} · ${WORKS[q.kind].title}</small><h2>${q.score} points</h2><strong>${gain}</strong>${button('cupReturn','',cupWorkout.career?'Retour au bureau':'Retour à la coupe',false,'skGold')}</div>`;
   return;
  }
  const el=$('skResult');el.hidden=false;el.innerHTML=`<div class="skPane">${face(q.who,80)}<small>${q.score>old?'Nouveau record':'Fin de séance'}</small><h2>${q.score} points</h2><p>${q.kind==='weave'?q.hits+' portes franchies':q.hits+' réussites sur '+q.tries} · Record ${Math.max(old,q.score)} pts</p><div class="skRow">${button('drill',q.kind,'Rejouer',false,'skGold')+button('back','','Ateliers')}</div></div>`;
 }



// V7 · uniquement les matchs et les séances terminés. Les cumuls survivent à la rotation du journal.
 const fields={m:'Matchs',g:'Buts',a:'Décisives',sh:'Tirs',tk:'Tacles',sv:'Arrêts',ok:'Réussies',ps:'Passes'};
 const measures=(r,played=0)=>Object.fromEntries(Object.keys(fields).map(k=>[k,k==='m'?played:cleanNum(r?.[k])]));
 const dateText=t=>new Date(t).toLocaleString('fr-FR',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const typeNames={club:'Match rapide',draft:'Draft libre',run:'Coupe Sakura',career:'Carrière',net:'Duel en ligne',cup:'Coupe des amis'};
 const logged=e=>e.type==='training';
 function logEntry(item){sk.history.unshift({at:Date.now(),...item});sk.history.length=Math.min(60,sk.history.length)}
 function syncEnd(d){
   guestSky(d.weather);
   if(Array.isArray(d.played))for(const id of d.played.slice(0,20))if(valid(id)&&!S.used.has('0:'+id))S.used.set('0:'+id,{team:0,k:'0:'+id,id});
   for(const key of Object.keys(d.pairs||{}).slice(0,50)){
    const [a,b]=key.split('-');if(valid(a)&&valid(b)&&key===duo(a,b)&&S.used.has('0:'+a)&&S.used.has('0:'+b))S.links[0][key]=cleanNum(d.pairs[key],8)
   }
 }
 function record(){
  if(!S||S.entered)return;S.entered=true;if(box.open)close();
  const tie=S.shootout?.sc?.slice(),[a,b]=tie||S.score,rows={},pairs=[];
  sk[a>b?'w':a<b?'l':'d']++;
  for(const [k,p] of S.used)if(k.startsWith('0:')){
    const stat=rows[p.id]=measures(S.log.pl[k],1);
    const all=sk.stats[p.id]??=measures();
    for(const f in fields)all[f]+=stat[f]
  }
  if(draftActive()&&NET.role==='host')for(const [key,n] of Object.entries(S.links[1])){
   draftSession.away[key]=Math.min(24,(draftSession.away[key]||0)+n);
  }
   if(draftActive())for(const [key,n] of Object.entries(S.links[0])){
   const old=draftSession.ties[key]||0,add=Math.min(24-old,n);
   if(add>0){draftSession.ties[key]=old+add;pairs.push([key,add,rank(old+add)>rank(old)?rank(old+add):0])}
  }
  const poss=S.log.poss;
  logEntry({type:'match',managed:!!S.manager,intervals:S.manager?.intervals,mode:NET.on?(cupOn()?'cup':'net'):LAST_MODE,names:TEAM.map(c=>c.name),score:[...S.score],tie:tie||null,ground:pitchId,weather:S.sky,rows,pairs,
   shots:[...S.log.shots],on:[...S.log.onT],stops:[...S.log.stops],pos:poss[0]+poss[1]?Math.round(poss[0]*100/(poss[0]+poss[1])):50,
   goals:S.log.scorers.map(v=>[v.team,v.min,v.n,v.how||'']),changes:S.changes[0]});
 }
 const pct=r=>r.ps?Math.round(r.ok*100/r.ps)+' %':'—';
 function statTable(rows){
  const sorted=Object.keys(rows).sort((a,b)=>rows[b][sortKey]-rows[a][sortKey]||rows[b].g-rows[a].g||DB[a].n.localeCompare(DB[b].n));
  if(!sorted.length)return '<p>Termine un match pour voir les statistiques de tes joueuses, remplaçantes comprises.</p>';
  return `<div class="skScroll"><table><thead><tr><th>Joueuse</th>${Object.entries(fields).map(([k,v])=>`<th>${button('sort',k,v+(k===sortKey?' ↓':''),sortKey===k)}</th>`).join('')}<th>Précision</th></tr></thead><tbody>${sorted.map(id=>`<tr><td>${button('profile',id,face(id,32)+DB[id].n)}</td>${Object.keys(fields).map(k=>'<td>'+rows[id][k]+'</td>').join('')}<td>${pct(rows[id])}</td></tr>`).join('')}</tbody></table></div>`
 }
 function statsView(e){
   const sum=Object.values(e.rows).reduce((s,r)=>({ps:s.ps+r.ps,ok:s.ok+r.ok}),{ps:0,ok:0});
   return `<div class="skRow">${button('history','','‹ Journal')}<small>${typeNames[e.mode]}${e.managed?' · Coach':''} · ${dateText(e.at)}</small></div>
   <div class="skVersus"><div>${esc(e.names[0])}</div><b>${e.score.join(' – ')}</b><div>${esc(e.names[1])}</div></div>
   <p class="skCenter">${e.tie?'Tirs au but '+e.tie.join(' – ')+' · ':''}${CAMPUS[e.ground].ground} · ${skies[e.weather][0]}</p>
   <div class="skMetrics">${[['Possession',e.pos+' %'],['Tirs',e.shots.join(' – ')],['Cadrés',e.on.join(' – ')],['Arrêts',e.stops.join(' – ')],['Tes passes',sum.ok+' / '+sum.ps],['Changements',e.changes]].map(([l,v])=>`<div><small>${l}</small><b>${v}</b></div>`).join('')}</div>
   <div class="skRow skGoals">${e.goals.map(([t,m,n,h])=>`<span class="${t?'away':''}">${m}’ · ${esc(n)} ${esc(h)}</span>`).join('')}</div>
   ${coachLog(e)}
   ${statTable(e.rows)}
   ${e.pairs.length?'<h3>Affinités lors de ce match</h3><div class="skRow">'+e.pairs.map(([k,a,l])=>{const [u,v]=k.split('-');return button('duo',k,nm(u)+' × '+nm(v)+' +'+a+(l?' · '+ranks[l]:''),!!l)}).join('')+'</div>':''}`;
 }
 function journalView(){
   if(detail>=0&&sk.history[detail]?.type==='match')return statsView(sk.history[detail]);
   const entries=sk.history.map((e,i)=>[e,i]).filter(([e])=>logMode==='all'||e.type===logMode);
   const count=sk.w+sk.d+sk.l;
   return card('Journal du club','Depuis la V7 · '+count+' matchs, dont '+sk.w+' victoires, '+sk.d+' nuls et '+sk.l+' défaites. '+sk.sessions+' séances terminées.')+
   `<div class="skRow skFilters">${[['all','Tout'],['match','Matchs'],['training','Entraînements'],['stats','Stats par joueuse']].map(([k,v])=>button('filter',k,v,logMode===k)).join('')}</div>`+
   (logMode==='stats'?statTable(sk.stats):`<div class="skFeed">${entries.map(([e,i])=>{
     if(logged(e))return `<div class="skEntry">${face(e.who,48)}<div><small>Atelier · ${dateText(e.at)}</small><b>${DB[e.who].n} · ${drills[e.drill][0]}</b></div><strong>${e.score} pts</strong></div>`;
     const [a,b]=e.tie||e.score;
     return `<button data-do="detail" data-val="${i}" class="skEntry"><i class="${a>b?'win':a===b?'tie':'lose'}">${a>b?'V':a===b?'N':'D'}</i><div><small>${typeNames[e.mode]}${e.managed?' · Coach':''} · ${dateText(e.at)}</small><b>${e.names.map(esc).join('  /  ')}</b><p>${CAMPUS[e.ground].ground} · ${skies[e.weather][0]}${e.tie?' · t.a.b. '+e.tie.join('–'):''}</p></div><strong>${e.score.join(' – ')} ›</strong></button>`;
   }).join('')||'<div class="skPane">Aucun résultat dans cette rubrique. Termine un match ou un atelier pour ouvrir ton journal.</div>'}</div><p class="skHelp">Le journal conserve les 60 derniers résultats. Les totaux par joueuse restent disponibles.</p>`);
 }
 // Les emplacements manuels sont distincts du fichier de progression et ne se recopient pas entre eux.
 const slotName=i=>SAVE_KEY+'-slot-'+i;
 // La carrière a sa propre sauvegarde ; elle voyage dans le même fichier (champ career).
 const snapshot=()=>({format:'sakka-7',at:Date.now(),data:copy(cfg),career:typeof Career!=='undefined'?Career.exportState():null});
 const readSlot=i=>{try{return JSON.parse(localStorage.getItem(slotName(i))||localStorage.getItem('sakka-disquaire-slot-'+i)||'null')}catch{return null}};
 function saveView(){
  const r=cfg.rec;
  return card('Sauvegardes','Progression automatique sur ce navigateur. Exporte ta partie avant de changer de fichier, de navigateur ou d’appareil.')+`
  <div class="skRow skCoach"><img src="${CLUB[cfg.club].logo}" width="62" height="62" alt=""><div><small>Résultats de la sauvegarde</small><h3>${r.v} V · ${r.n} N · ${r.d} D</h3></div><b>${cfg.runWins} Sakura · ${cfg.duels} en ligne</b></div>
  <div class="skThree">${[1,2,3].map(i=>{
   const s=readSlot(i),v=s?.data;
   return `<div class="skPane skSlot"><small>Emplacement 0${i}</small><h3>${v?dateText(s.at):'Libre'}</h3>
    <p>${v?esc(CLUB[v.club]?.name||'Draft')+' · '+cleanNum(v.rec?.v)+' victoires solo'+(v.run&&!v.run.over?'<br>Coupe Sakura en cours':'')+(s.career&&CLUB[s.career.club]&&!s.career.over?'<br>Carrière · '+esc(CLUB[s.career.club].name)+', J'+Math.min(14,(s.career.week|0)+1):''):'Garde une copie de ta progression actuelle.'}</p>
    <div class="skRow">${button('store',i,v?'Remplacer':'Sauvegarder',false,'skGold')+(v?button('load',i,'Charger'):'')}</div></div>`
  }).join('')}</div>
  <div class="skPane skTransfer"><div><h3>Transférer ma partie</h3><p>Équipes, tactiques, météo, coupes, carrière, tenues, disques, records et journal. Les liens de draft restent dans la session en cours. La reprise se fait entre deux matchs.</p></div>
  <div class="skRow">${button('export','','Exporter JSON')+button('import','','Importer')}<input type="file" id="skFile" accept=".json,application/json" hidden></div></div>
  ${readSlot('backup')?button('load','backup','Revenir à la partie précédente'):''}<div id="skAsk" role="alert"></div>`
 }
 function exportSave(){
   const data=JSON.stringify(snapshot()),blob=new Blob([data],{type:'application/json'});
   const el=document.createElement('a');el.href=URL.createObjectURL(blob);el.download='Sakka-Kurikku-'+new Date().toISOString().slice(0,10)+'.json';box.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),5000);
 }
 function validate(file){
  const assert=x=>{if(!x)throw Error('Sauvegarde incompatible ou incomplète')};
  const text=(x,len=120)=>typeof x==='string'&&x.length<=len&&!/[<>]/.test(x);
  const number=(x,max=1e9)=>Number.isFinite(x)&&x>=0&&x<=max;
  const list=(a,test,max=80)=>Array.isArray(a)&&a.length<=max&&a.every(v=>test(v));
  const arr=(v,n=2)=>list(v,x=>number(x),n)&&v.length===n;
  const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const dict=(v,test)=>obj(v)&&Object.entries(v).every(([k,x])=>test(k,x));
  const pair=k=>typeof k==='string'&&k.length===7&&k.split('-').length===2&&k.split('-').every(valid);
  const sheet=(v,a=ids)=>list(v,i=>a.includes(i),30)&&new Set(v).size===v.length;
  const stats=v=>dict(v,(id,r)=>valid(id)&&obj(r)&&Object.keys(fields).every(k=>number(r[k])));
  assert(file?.format==='sakka-7'&&obj(file.data)&&number(file.at,9e12));
  const d=file.data,c=d.centre;
  assert(Object.keys(cfg).every(k=>owns(d,k))&&Object.keys(d).every(k=>owns(cfg,k)));
  assert(isGround(d.club)&&isGround(d.vs)&&['draft','run','club'].includes(d.mode)&&['eq','off','def'].includes(d.tac)&&[d.d,d.runLvl].every(k=>owns(RUN_LVL,k))&&[d.kitMe,d.kitVs].every(k=>['home','away'].includes(k)));
  assert(text(d.nickname,80)&&[d.musicVol,d.standsVol,d.fxVol,d.runWins,d.duels,d.homeLvl,d.bestStyle,d.netGames,d.netWins,d.seenOutfits,d.rec?.v,d.rec?.n,d.rec?.d].every(v=>number(v))&&number(d.len,3600)&&d.len>0&&Number.isInteger(d.outfit)&&!!OUTFITS[d.outfit]&&['all','G','A','B','L','O','free',...grounds].includes(d.f)&&[d.sound,d.replays].every(x=>typeof x==='boolean'));
  assert(sheet(d.sq)&&list(d.reserves,x=>!x||valid(x))&&dict(d.sqs,(k,v)=>(k==='draft'||isGround(k))&&sheet(v,CLUB[k]?.ids))&&dict(d.grounds,(k,v)=>['auto',...grounds].includes(v)));
  assert(c?.version===1&&[c.w,c.d,c.l,c.sessions].every(v=>number(v))&&stats(c.stats)&&dict(c.ties,(k,v)=>pair(k)&&number(v,24))&&dict(c.weather,(k,v)=>isGround(k)&&allowedSky(k,v))&&dict(c.scores,(k,v)=>valid(k)&&dict(v,(name,n)=>owns(drills,name)&&number(n))));
  assert(c.disques==null||(list(c.disques,i=>Number.isInteger(i)&&i>=0&&i<8,8)&&new Set(c.disques).size===c.disques.length&&c.disques.length<=1+d.rec.v+d.rec.n+d.rec.d+d.netGames));
  assert(!c.jobBests||dict(c.jobBests,(name,table)=>owns(JOBS,name)&&dict(table,(id,n)=>valid(id)&&number(n,MG_MAX))));
  assert(dict(c.plans,(k,v)=>(isGround(k)||k==='draft')&&validatePlan(v)));
  for(const key in c.plans)c.plans[key]=validatePlan(c.plans[key]);
  assert(list(c.history,e=>number(e?.at,9e12)&&(e.type==='training'?
   valid(e.who)&&owns(drills,e.drill)&&number(e.score):
   (e.intervals==null||list(e.intervals,r=>Array.isArray(r)&&r.length===7&&number(r[0],90)&&number(r[1],90)&&text(r[2])&&r.slice(3).every(n=>number(n)),200))&&e.type==='match'&&owns(typeNames,e.mode)&&isGround(e.ground)&&owns(skies,e.weather)&&arr(e.score)&&(!e.tie||arr(e.tie))&&list(e.names,x=>text(x),2)&&e.names.length===2&&stats(e.rows)&&[e.shots,e.on,e.stops].every(v=>arr(v))&&number(e.pos,100)&&number(e.changes)&&list(e.goals,v=>Array.isArray(v)&&number(v[0],1)&&number(v[1],99)&&text(v[2])&&text(v[3]),500)&&list(e.pairs,v=>Array.isArray(v)&&pair(v[0])&&number(v[1],8)&&number(v[2],3),500)),60));
  if(d.run!==null){
   const r=d.run,buff=v=>list(v,x=>Number.isFinite(x)&&Math.abs(x)<100,6)&&v.length===6;
   assert(sheet(r.roster)&&lineup(r.roster)&&(!r.xi||sheet(r.xi))&&owns(RUN_LVL,r.lvl)&&[null,'lost','won'].includes(r.over)&&[0,1,2].includes(r.stage)&&[0,1,2].includes(r.step));
   assert(list(r.map,x=>list(x,row=>list(row,z=>owns(NODE,z),2)&&row.length===2,2)&&x.length===2,3)&&r.map.length===3&&list(r.picked,k=>owns(NODE,k))&&list(r.log,s=>text(s,1200))&&list(r.seen,k=>EVENTS.some(e=>e.id===k))&&(!r.jobs||list(r.jobs,k=>owns(JOBS,k))));
   assert(!r.departures||sheet(r.departures)&&r.departures.every(id=>!r.roster.includes(id)));
   assert(!r.pending||pendingSafe(r,r.pending));
   assert([r.morale,r.coh,r.gold].every(Number.isFinite)&&dict(r.bonus,(k,v)=>valid(k)&&buff(v))&&dict(r.fatigue,(k,v)=>valid(k)&&number(v,1))&&buff(r.next.all)&&dict(r.next.by,(k,v)=>valid(k)&&buff(v))&&(!r.lastScore||text(r.lastScore)));
  }
  return d;
 }
 let confirmed=null;
 function ask(msg,fn){
   confirmed=fn;const node=$('skAsk');node.innerHTML=`<div class="skRow"><strong>${msg}</strong>${button('yes','','Confirmer',false,'skGold')+button('no','','Annuler')}</div>`;node.scrollIntoView({block:'nearest'});node.querySelector('[data-do=no]').focus({preventScroll:true})
 }
 function storeSlot(i){
   const write=()=>{try{localStorage.setItem(slotName(i),JSON.stringify(snapshot()));render();feedbackText('Copie enregistrée')}catch{feedbackText('Stockage indisponible · exporte ta partie',true)}};
   if(readSlot(i))ask('Remplacer la copie '+i+' ?',write);else write();
 }
 function restore(file){
   try{
    const candidate=validate(file);
    // Fichier d'avant la carrière : la carrière en cours reste en place.
    const hasCareer=Object.prototype.hasOwnProperty.call(file,'career'),career=hasCareer&&file.career!==null?Career.checkState(file.career):null;
    ask('Charger cette partie et redémarrer le jeu ?',()=>{
      try{localStorage.setItem(slotName('backup'),JSON.stringify(snapshot()));localStorage.setItem(SAVE_KEY,JSON.stringify(candidate));if(hasCareer)Career.writeState(career);location.reload()}
      catch{feedbackText('Impossible de restaurer la partie',true)}
    });
   }catch{feedbackText('Sauvegarde incompatible ou incomplète',true)}
 }



 document.addEventListener('click',e=>{
   const t=e.target.closest('[data-centre]');if(!t||box.open)return;
   open(t.dataset.centre,t)
 });
 box.addEventListener('cancel',e=>{e.preventDefault();close()});
 $('skClose').onclick=close;
 box.addEventListener('change',async e=>{
  const n=e.target,v=n.value;
  switch(n.dataset.pick){
   case 'player':player=v;mate=associates(player)[0];break;
   case 'mate':mate=v;break;
   case 'worker':jobPlayer=v;break;
   case 'order':return editPlan(p=>p.orders[five()[slot]]=v);
   case 'club':club=v;slot=1;break;
   case 'place':place=v;break;
   default:if(n.id==='skFile'&&n.files[0]){
    const f=n.files[0];n.value='';
    try{if(f.size>1500000)throw Error();const o=JSON.parse(await f.text(),(k,x)=>{if(['constructor','prototype','__proto__'].includes(k))throw Error();return x});
    if(box.open&&page==='save')restore(o)}catch{feedbackText('Fichier invalide',true)}
   }return;
  }render()
 });
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  const k=b.dataset.do,v=b.dataset.val;
  switch(k){
    case 'tab':if(menus().includes(v)){detail=-1;render(v)}return;
    case 'close':return close();
    case 'block':setBlock(v);render('plan');return;
    case 'jobPick':jobId=v;render('jobs');return;
    case 'penalties':if(page==='train'&&!cupWorkout){audio();pkPractice(player)}return;
    case 'jobStart':return practiceJob();
    case 'cupReturn':close();return;


    case 'preset':return editPlan(p=>p.spots=copy(bases[v]));
    case 'clear':setBlock('eq');return editPlan(p=>{p.spots=copy(bases.Losange);p.orders={}});
    case 'player':slot=+v;break;
    case 'weather':if(!allowedSky(place,v))break;sk.weather[place]=v;if(context==='intro'){S.sky=v;venue()}commit('Météo enregistrée');break;
    case 'drill':return startTrial(v);
    case 'pauseTrial':pauseTrial();$('skCourt').focus({preventScroll:true});return;
    case 'back':if(cupWorkout)return close();return render('train');
    
    case 'mate':mate=v;break;
    case 'profile':player=v;mate=associates(v)[0];return render('links');
    case 'duo':[player,mate]=v.split('-');return render('links');
    case 'detail':detail=+v;break;
    case 'history':detail=-1;break;
    case 'filter':logMode=v;break;
    case 'sort':sortKey=v;break;
    case 'store':return storeSlot(v);
    case 'load':return restore(readSlot(v));
    case 'export':return exportSave();
    case 'import':return $('skFile').click();
    case 'yes':{const fn=confirmed;confirmed=null;$('skAsk').replaceChildren();fn?.();return}
    case 'no':confirmed=null;$('skAsk').replaceChildren();return;
  }render()
 });
 for(const type of ['keydown','keyup'])box.addEventListener(type,e=>{
   e.stopPropagation();
   if(type==='keydown'&&e.key.toLowerCase()==='t'&&!e.repeat&&context==='live'&&page==='plan'&&e.target.tagName!=='SELECT'){e.preventDefault();close();return}
   if(!trial||trial.done||e.target.tagName==='BUTTON')return;
   const k=e.key.toLowerCase(),on=type==='keydown';
   if(!['arrowleft','arrowright','arrowdown','arrowup','z','q','s','d','w','a',' ','p','enter'].includes(k))return;
   e.preventDefault();trial.down[k]=on;
   if(on&&!e.repeat){if(k==='p')pauseTrial();if(k===' '||k==='enter')fireTrial(trial)}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTrial(true)});
 window.addEventListener('blur',()=>pauseTrial(true));
 return {terrace,open,close,shortcut,cupTrain,careerTrain,prepare,sub,direct,follow,sendPlan,away,forecast,atmosphere,venue,weatherAudio,guestSky,gust,link,sent,received,precision,banter,syncEnd,record};
})();
