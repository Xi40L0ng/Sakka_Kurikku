// ---------- vestiaire UI ----------
const SL=['Vitesse','Frappe','Passe','Tacle','Contrôle','Endur.'],GL=['Réflexes','Placement','Relance'];
function miniFace(id) {
  return `<img class="mini-face" alt="" width="160" height="160" src="${miniFaceData[id]}">`;
}
function cardHTML(d){const on=cfg.sq.includes(d.id),L=d.gk?GL:SL,tr=TRAIT[d.tr],c=cost(d.id),signature=SIGNATURE[d.id];
  const tag=homeView==='collection'?'article':'button';
  return `<${tag} class="pc t-${d.t}" data-id="${d.id}"${tag==='button'?` aria-pressed="${on}"`:''}><span class="pv"><canvas data-p="${d.id}" aria-hidden="true"></canvas>${miniFace(d.id)}<span class="rib">${TIER[d.t].n}</span><span class="cost"><b>${c}</b><small>pt${c>1?'s':''}</small></span></span>
  <span class="nmb"><i>${d.gk?'Gardienne':'Joueuse'}</i><span>${esc(d.n)}</span></span>
  <span class="aff">${esc(affiliation(d.id))}</span><span class="st">${d.st.map((v,i)=>`<span class="sb"><em${i===1&&signature?` title="${signature.label}" style="--shot-accent:linear-gradient(140deg,${signature.edge},#392549)"`:''}>${L[i]}</em><div><strong style="color:${GC[grade(v)]}">${grade(v)}</strong><small>${v*100}</small></div></span>`).join('')}</span>
  <span class="tr">${tr?`<b>${tr[0]}</b>${tr[1]}`:SKILLS[d.id]?'':'Pas de capacité spéciale, mais plein de bonne volonté.'}</span>${SKILLS[d.id]?`<span class="skl"><b>${SKILLS[d.id].n}</b>${SKILLS[d.id].d}</span>`:''}<span class="qt">« ${esc(d.line)} »</span></${tag}>`}
for(const c of CLUBS)$('fUniversity').add(new Option(c.name,c.id));
$('fUniversity').addEventListener('change',e=>{cfg.f=e.target.value;save();renderGrid()});
function renderGrid(){
  const f=cfg.f,club=cfg.mode==='club',group=club?CLUB[cfg.club]:CLUBS.find(c=>c.id===f);
  $('fUniversity').value=group?.id||'all';
  const list=(group?group.ids.map(id=>DB[id]):Object.values(DB).filter(d=>
    f==='all'||(f==='free'?!campusOf(d.id):f==='G'?d.gk:!d.gk&&d.t===f)
  )).sort((a,b)=>cost(b.id)-cost(a.id)||(a.gk-b.gk));
  cardPortraitResize.disconnect();
  $('grid').innerHTML=list.map(cardHTML).join('');
  $('grid').querySelectorAll('canvas[data-p]').forEach(canvas => {
    paintP(canvas, canvas.dataset.p);
    cardPortraitResize.observe(canvas);
  });
  $('fSeg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f)));$('fSeg').hidden=cfg.mode!=='draft'}
function renderSquad(){if(cfg.mode==='club')ensureStarters();const tot=cfg.sq.reduce((s,id)=>s+cost(id),0),g=cfg.sq.filter(id=>DB[id].gk).length,f=cfg.sq.length-g,ln=lineup(cfg.sq);
  $('bud').textContent=tot;$('budBar').style.width=Math.min(100,tot/BUDGET*100)+'%';$('budget').classList.toggle('over',tot>BUDGET);
  const order=ln||[...cfg.sq.filter(id=>DB[id].gk),...cfg.sq.filter(id=>!DB[id].gk)],lab=ln?['Gardienne','Défenseuse','Milieu','Milieu','Attaquante']:null;
  let html='';for(let i=0;i<5;i++){const id=order[i];html+=id?`<div class="slot full">${miniFace(id)}<div><small>${lab?lab[i]:DB[id].gk?'Gardienne':'Joueuse'} · ${TIER[DB[id].t].n}</small><b>${esc(DB[id].n)}</b></div><button class="x" data-rm="${id}" aria-label="Retirer ${esc(DB[id].n)}">×</button></div>`:`<div class="slot"><small>${i===0&&!g?'Gardienne à choisir':'Place libre'}</small></div>`}
  $('slots').innerHTML=html;
  const why=squadProblem(cfg.sq,cfg.mode==='club'?cfg.club:null);renderMode();
  $('why').textContent=why;const club=cfg.mode==='club';$('play').hidden=club;$('playClub').hidden=!club||duelPage;
  $('play').disabled=!!squadProblem(cfg.sqs.draft||[],null);$('playClub').disabled=!!squadProblem(cfg.sqs[cfg.club]||[],cfg.club)}
function toggle(id){const d=DB[id],i=cfg.sq.indexOf(id);
  if(i>=0)cfg.sq.splice(i,1);
  else if(d.gk){cfg.sq=cfg.sq.filter(x=>!DB[x].gk);cfg.sq.push(id)}
  else{const f=cfg.sq.filter(x=>!DB[x].gk);if(f.length>=4){cfg.sq.splice(cfg.sq.indexOf(f[f.length-1]),1)}cfg.sq.push(id)}
  if(cfg.mode==='draft')endDraft();
  cfg.sqs[sqKey()]=[...cfg.sq];save();renderSquad();$('grid').querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',String(cfg.sq.includes(b.dataset.id))))}
let S_STARS=[0,0];
// ----- modes : draft libre / équipes -----
// Mode Équipes, comme un « match amical » de jeu de foot : 1) on choisit son équipe et l'adversaire, 2) on ajuste ses titulaires.
let clubStep='teams',swapSel=null;
const r99=v=>Math.max(1,Math.min(99,Math.round(v*10)));
// Notes ATT / MIL / DÉF des 5 meilleures (statistiques sur 10 ramenées sur 99).
function clubRatings(id,xi=best5(id)){const[g,d,m1,m2,a]=xi.map(x=>DB[x].st);
  return{att:r99((a[1]+a[0]+a[4])/3*.6+(m1[1]+m2[1])/2*.4),mil:r99((m1[2]+m1[4]+m1[5]+m2[2]+m2[4]+m2[5])/6),def:r99((d[3]+d[0]+d[5])/3*.6+(g[0]+g[1])/2*.4)}}
const initials=n=>n.split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase();
// Écusson maison (aucun logo réel) aux couleurs de l'équipe.
const crest=c=>c.logo?`<img class="crest logo" src="${c.logo}" alt="">`:`<svg class="crest" viewBox="0 0 100 116" aria-hidden="true"><path d="M50 3 92 16v38c0 30-19 50-42 59C27 104 8 84 8 54V16Z" fill="${c.col}" stroke="${c.ink||'#fff'}" stroke-width="5"/>
  <path d="M8 44h84v18H8z" fill="${c.dk}" opacity=".85"/><text x="50" y="58" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="M PLUS Rounded 1c,sans-serif">${initials(c.name)}</text>
  <text x="50" y="36" text-anchor="middle" font-size="22" fill="#fff">${c.emb||'★'}</text><text x="50" y="92" text-anchor="middle" font-size="18" fill="${c.ink||'#fff'}" opacity=".9">${c.emb2||''}</text></svg>`;
// Les deux clubs gardent la même taille de texte, même après chargement des polices.
function fitTeamNames(){
  const names=[...document.querySelectorAll('#clubUI .tn')];
  if(!names.length)return;
  for(const name of names)name.style.fontSize='';
  if(!names[0].clientWidth)return;
  let size=parseFloat(getComputedStyle(names[0]).fontSize);
  while(size>12&&names.some(name=>name.scrollWidth>name.clientWidth)){
    size=Math.max(12,size-0.5);
    for(const name of names)name.style.fontSize=size+'px'
  }
}
document.fonts?.addEventListener('loadingdone',fitTeamNames);
addEventListener('resize',()=>{if(!$('clubUI').hidden)fitTeamNames()});
function teamCard(side){const id=side==='me'?cfg.club:cfg.vs,c=CLUB[id],xi=side==="me"?(lineup(cfg.sq)||best5(id)):best5(id),st=starsOf(xi),rt=clubRatings(id,xi);
  return `<div class="tpanel"><h4>${side==='me'?'Ton équipe':'Adversaire · IA'}<span>${esc(c.place)}</span></h4>
  <div class="tcard${c.ink?' light':''}" data-club="${id}" style="--cc:${c.cg?c.cg[0]:c.col};--cd:${c.cg?c.cg[1]:c.dk};color:${c.ink||'#fff'}"><button class="tarr" data-side="${side}" data-dir="-1" aria-label="Équipe précédente">‹</button>
  <div class="tbody"><span class="university">${esc(c.uni)}</span><span class="tn">${esc(c.name)}</span>${crest(c)}<span class="ts" title="${String(st).replace('.',',')} étoiles">${starTxt(st)}<i>${'★'.repeat(5-Math.ceil(st))}</i></span>
  <span class="tr3"><span><small>ATT</small>${rt.att}</span><span><small>MIL</small>${rt.mil}</span><span><small>DÉF</small>${rt.def}</span></span>
  <span class="kits">${['home','away'].map(k=>{const L=lookOf(id,0,k);return `<button class="kit" data-side="${side}" data-kit="${k}" aria-pressed="${(side==='me'?cfg.kitMe:cfg.kitVs)===k}" style="--k:${L.col};--kd:${L.dk}"><i></i>${k==='home'?'Domicile':'Extérieur'}</button>`}).join('')}</span></div>
  <button class="tarr" data-side="${side}" data-dir="1" aria-label="Équipe suivante">›</button></div><p class="tt" title="${STYLES[id].hint}">${STYLES[id].title}</p></div>`}
const ROLES=['Gardienne','Défenseuse','Milieu','Milieu','Attaquante'];
function pCard(id,role,sel){const d=DB[id];return `<button class="pick t-${d.t}${sel?' sel':''}" data-pid="${id}">${miniFace(id)}<span><small>${role} · ${TIER[d.t].n}</small><b>${esc(d.n)}</b></span>${cfg.mode==='club'?detailsFor(id):''}</button>`}
function renderClub(){
  const c=CLUB[cfg.club],ln=lineup(cfg.sq)||best5(cfg.club),bench=c.group.filter(id=>!ln.includes(id));
  if(clubStep==='teams'){$('clubUI').innerHTML=`<div class="tsel">${teamCard('me')}${duelPage?'<div class="duelInfo"><small>ÉLIMINATION DIRECTE</small><strong>Qui soulèvera la coupe ?</strong><span>De 2 à 8 amis. Un tirage au sort, des matchs en 1 contre 1, une seule coupe.</span><span>Crée le salon puis partage son code, ou rejoins celui de tes amis.</span></div>':'<span class="tvs">VS</span>'+teamCard('vs')}</div>
    <p class="kitprev">${duelPage?'':(()=>{const r=resolveKits(lookOf(cfg.club,0,cfg.kitMe),lookOf(cfg.vs,1,cfg.kitVs),cfg.club,cfg.vs);return r[2]==null?'':r[2]===2?'Couleurs trop proches : les deux équipes changeront de maillot.':`Couleurs trop proches : ${r[2]===0?'tu joueras':"l'adversaire jouera"} en maillot ${(r[2]===0?r[0]:r[1]).kit==='away'?'extérieur':'domicile'}.`})()}</p>
    <div class="tact"><button class="ghost tplayers" id="toPlayers" type="button">Modifier les titulaires</button></div>`;fitTeamNames();return}
  $('clubUI').innerHTML=`<div class="pstep" style="--cc:${c.ink?c.dk:c.col};--cd:${c.dk}"><div class="ph"><button class="ghost" id="backTeams" type="button">← Équipes</button>
    <h3>${crest(c)}<span>${esc(c.name)}<small class="aff">${esc(c.uni)}</small><em>${starTxt(starsOf(ln))}</em></span></h3></div>
    <p class="hint">Choisis une titulaire puis sa remplaçante. Tu pourras aussi faire des changements en match avec le bouton Banc.</p>
    <h4>Titulaires</h4><div class="pstart">${ln.map((id,i)=>pCard(id,ROLES[i],swapSel===id)).join('')}</div>
    <h4>Remplaçantes</h4><div class="pbench">${bench.length?bench.map(id=>pCard(id,DB[id].gk?'Gardienne':'Joueuse',swapSel===id)).join(''):'<p class="hint">Personne sur le banc.</p>'}</div></div>`}
// Titulaires par défaut : les 5 meilleures, gardées ensuite pour chaque équipe.
function ensureStarters(){if(squadProblem(cfg.sq,cfg.club)){cfg.sq=[...best5(cfg.club)];cfg.sqs[cfg.club]=[...cfg.sq];save()}}
let duelPage=false;
const modeNames={club:'Match rapide',draft:'Draft libre',run:'Coupes'};
function renderMode(){
  const club=cfg.mode==='club',players=club&&clubStep==='players',run=cfg.mode==='run';
  $('runUI').hidden=!run;
  $('budget').hidden=club;$('clubUI').hidden=!club;$('slots').hidden=club;$('grid').hidden=club;if(club)$('fSeg').hidden=true;$('opts').hidden=false;
  $('squadNote').textContent=run?'Coupe Sakura · Ganbare United':!club?'Cinq titulaires, sans banc. Les affinités durent le temps de la draft, revanches comprises.':players?'Les postes de départ sont attribués selon les points forts de chacune.':'Choisis les deux équipes, leurs maillots et le stade.';
  $('groundSlot').innerHTML=run?'':groundChooser(cfg.mode);
  $('reserves').hidden=club||run||!draftActive();
  $('reserves').innerHTML=$('reserves').hidden?'':draftSummary();
  $('squad').dataset.mode=cfg.mode;

  cupScreen();if(club){renderClub()}
  if(run){$('budget').hidden=true;$('slots').hidden=true;$('grid').hidden=true;$('fSeg').hidden=true;$('opts').hidden=true;$('clubUI').hidden=true;
    $('squadNote').textContent='Coupe Sakura · Ganbare United · Université de Shionagi';if(typeof renderRun==='function')renderRun()}
}
function switchSquad(fn){if(cfg.mode!=='run')cfg.sqs[sqKey()]=[...cfg.sq];fn();cfg.sq=[...(cfg.sqs[sqKey()]||[])];if(cfg.mode==='club')ensureStarters();swapSel=null;save();renderGrid();renderSquad()}
$('clubUI').addEventListener('click',e=>{
  const kb=e.target.closest('.kit');if(kb){cfg[kb.dataset.side==='me'?'kitMe':'kitVs']=kb.dataset.kit;save();renderClub();return}
  const arr=e.target.closest('.tarr');
  if(arr){const key=arr.dataset.side==='me'?'club':'vs',i=CLUBS.findIndex(c=>c.id===cfg[key]),n=CLUBS[(i+ +arr.dataset.dir+CLUBS.length)%CLUBS.length].id;
    if(key==='club')switchSquad(()=>cfg.club=n);else{cfg.vs=n;save();renderMode()}return}
  if(e.target.closest('#toPlayers')){clubStep='players';swapSel=null;renderSquad();$('clubUI').scrollIntoView({block:'nearest'});return}
  if(e.target.closest('#backTeams')){clubStep='teams';swapSel=null;renderSquad();return}
  const pk=e.target.closest('.pick');if(!pk)return;const id=pk.dataset.pid;
  if(!swapSel||swapSel===id||DB[swapSel].gk!==DB[id].gk||cfg.sq.includes(swapSel)===cfg.sq.includes(id)){swapSel=swapSel===id?null:id;renderClub();return}
  const out=cfg.sq.includes(id)?id:swapSel,inn=out===id?swapSel:id;cfg.sq=cfg.sq.map(x=>x===out?inn:x);swapSel=null;cfg.sqs[cfg.club]=[...cfg.sq];save();renderSquad();
});
$('grid').addEventListener('click',e=>{const b=e.target.closest('button.pc');if(b)toggle(b.dataset.id)});
$('slots').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b)toggle(b.dataset.rm)});
$('fSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg.f=b.dataset.f;save();renderGrid()});
function seg(id,attr,key){const el=$(id),paint=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]==String(cfg[key]))));
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg[key]=attr==='l'?+b.dataset.l:b.dataset.d;save();paint()});paint()}
seg('dSeg','d','d');seg('lSeg','l','len');
function recTxt(){$('rec2').textContent=''}

// Le mode est donné par le bouton : « Au match » du draft et « Au match » des équipes ne partagent rien.
let LAST_MODE='draft',MINE=null;
$('cupTabs').addEventListener('click',e=>{
 const el=e.target.closest('[data-cup]');if(!el)return;
 openFieldMode(el.dataset.cup);
});
function cupScreen(){
 const multi=duelPage&&cfg.mode==='club',run=cfg.mode==='run';
 $('cupTabs').hidden=!multi&&!run;
 for(const el of $('cupTabs').children)el.setAttribute('aria-pressed',String(multi?el.dataset.cup==='duel':run&&el.dataset.cup!=='duel'));
 $('squad').classList.toggle('duelPage',multi);
 $('squadTitle').textContent=multi?'Coupe des amis':modeNames[cfg.mode];
 $('mpOpen').textContent=multi?(inviteCode?'Rejoindre · '+inviteCode:'Créer ou rejoindre un salon'):'En ligne';
 $('dSeg').hidden=multi;
 if(multi)$('squadNote').textContent='Choisis ton club. L’hôte fixe le stade et la durée. Tirs au but en cas de nul.';
}

$('filmToggle').addEventListener('change',e=>{cfg.replays=e.target.checked;save()});
function showIntro(mode=LAST_MODE){
  if(NET.gone)return netGone(NET.goneMsg);
  if(NET.on)mode=NET.mode;
  LAST_MODE=mode;
  if($('skRadio').open)$('skRadio').close();
  $('asCoach').hidden=$('coachHint').hidden=NET.on||!!CUP;
  SOLO_PICK=null;$('soloPick').hidden=true;$('asSolo').setAttribute('aria-expanded','false');
  $('asSolo').hidden=NET.on||!!CUP||mode==='run'||mode==='career';
  $('coachHint').textContent=mode==='draft'?'En mode coach, gère les consignes et l’énergie de ton cinq. La draft se joue sans banc.':'En mode coach, les joueuses gèrent le terrain. À toi les consignes et les changements.';
  $('kick').textContent=NET.on?"Coup d’envoi":"Jouer";
  $('filmToggle').checked=cfg.replays&&!RM;$('filmToggle').parentElement.hidden=RM;
  pitchId=NET.on&&isGround(NET.pitch)?NET.pitch:selectedPitch(mode);bg=null;
  const venue=CAMPUS[pitchId];$('matchGround').textContent=venue.ground;
  $('venueIntro').textContent=venue.ground+'  ·  '+venue.place+'  ·  '+venue.light;Centre.venue();
  window.scrollTo(0,0);
  hideHome();
  if(NET.on){matchRules={difficulty:'mp',length:NET.len};diff=DIFF.mp;OPP=NET.opp;MINE=NET.mine;setLooks(NET.myClub,NET.oppClub,NET.role==='guest'?1:0,NET.myKit,NET.oppKit)}
  else{matchRules={difficulty:cfg.d,length:cfg.len};diff=DIFF[matchRules.difficulty]||DIFF.normal;
    if(mode==='career'&&CAREER_ON){const m=Career.matchSetup();matchRules.difficulty=m.diff;diff=DIFF[m.diff]||DIFF.normal;MINE=runLineup();OPP=m.ids;setLooks(m.club,m.opp,0,m.home?'home':'away',m.home?'away':'home')}
    else if(mode==='run'&&cfg.run){const st=RUN_STAGES[cfg.run.stage];matchRules.difficulty=runDiff();diff=DIFF[runDiff()];MINE=runLineup();OPP=st.ids();setLooks('ganbare',st.club,0,'home','home')}
    else if(mode==='club'){MINE=lineup(cfg.sqs[cfg.club]||[])||best5(cfg.club);OPP=best5(cfg.vs);setLooks(cfg.club,cfg.vs,0,cfg.kitMe,cfg.kitVs)}
    else{MINE=lineup(cfg.sqs.draft||[]);OPP=aiSquad(diff.bud,MINE);setLooks(null,null)}}
  const mine=MINE;paintTac();
  S_STARS=[starsOf(mine),starsOf(OPP)];
  const logoOf=t=>{const c=CLUBS.find(x=>x.name===TEAM[t].name);return c&&c.logo?`<img class="vslogo" src="${c.logo}" alt="">`:''};
  const col=(ids,t)=>`<div>${logoOf(t)}<h3 style="color:${tcolDark(t)}">${TEAM[t].name}</h3><div class="uniIntro">${esc(uniFor(t))}<b class="tacIntro">${STYLES[teamPlan(t)].title}</b></div><p class="vstar" title="${String(S_STARS[t]).replace('.',',')} étoiles sur 5">${starTxt(S_STARS[t])}</p><ol>${ids.map((id,i)=>`<li class="t-${DB[id].t}">${miniFace(id)}<span>${esc(DB[id].n)} <small class="player-role"><span class="rib">${TIER[DB[id].t].n}</span> · ${['G','D','M','M','A'][i]}</small></span></li>`).join('')}</ol></div>`;
  const gap=S_STARS[0]-S_STARS[1],weak=gap<0?0:1;
  $('vs').innerHTML=col(mine,0)+'<span class="v">VS</span>'+col(OPP,1);
  $('kitNote').hidden=!KIT_NOTE;$('kitNote').textContent=KIT_NOTE;
  $('udog').hidden=Math.abs(gap)<UNDERDOG_GAP;$('udog').textContent=Math.abs(gap)>=UNDERDOG_GAP?`Underdog : ${TEAM[weak].name} ${vb(weak,'part','partent')} avec ${String(Math.abs(gap)).replace('.',',')} étoile${Math.abs(gap)>1?'s':''} de retard.`:'';
  $('squad').hidden=true;$('stadium').hidden=false;S=null;resize();newMatch();clock();draw(performance.now());running=false;updateMatchAudio();['end','pause','mercy','netov'].forEach(i=>$(i).hidden=true);$('intro').hidden=false;if(NET.on)netIntro();else netIntroOff();
  if([teamPlan(0),teamPlan(1)].sort().join('/')==='gourmandes/minatoya')$('introTitle').textContent='Derby du Kansai · Osaka × Kyoto';
  if(mode==='run'&&cfg.run){$('introTitle').textContent='Coupe Sakura · '+RUN_STAGES[cfg.run.stage].name;$('toSquad').textContent='Retour au tournoi'}
  if(mode==='career'&&CAREER_ON){$('introTitle').textContent=Career.matchSetup().title;$('toSquad').textContent='Retour au bureau'}}
function start(asCoach=false){if(NET.role==='guest'||NET.gone||running)return;clearPitchInput();ac();$('intro').hidden=true;charge=0;mouse.down=false;newMatch(asCoach===true);running=true;if(NET.role==='host')netStartHost();updateMatchAudio();if(isManaging())openBench()}
function toSquad(){AUTO=false;if(CUP)return cupReturn();if(CAREER_ON&&LAST_MODE==='career'){clearPitchInput();running=false;if(S)S.paused=false;return Career.open()}clearPitchInput();if(NET.room)netLeave();running=false;hideHome();updateMatchAudio();
  homeView='team';$('squad').dataset.view=homeView;$('squadTitle').textContent=modeNames[cfg.mode];$('squadNote').hidden=false;if(S)S.paused=false;['end','pause','mercy','intro'].forEach(i=>$(i).hidden=true);$('stadium').hidden=true;window.scrollTo(0,0);$('squad').hidden=false;renderSquad();renderGrid();recTxt()}
$('play').addEventListener('click',()=>{ac();showIntro('draft')});$('playClub').addEventListener('click',()=>{ac();showIntro('club')});$('kick').addEventListener('click',start);
$('asSolo').addEventListener('click',()=>{
  if(NET.on||CUP||$('intro').hidden)return;
  const box=$('soloPick'),open=box.hidden;box.hidden=!open;$('asSolo').setAttribute('aria-expanded',String(open));
  if(!open)return;
  const list=$('soloList');list.textContent='';
  MINE.forEach((id,i)=>{if(!i||DB[id].gk)return;
    const b=document.createElement('button');b.type='button';b.dataset.slot=i;
    b.innerHTML=`<b>${esc(DB[id].n)}</b><small>${ROLES[i]}</small>`;
    b.setAttribute('aria-pressed',String(cfg.soloSlot===i));
    b.addEventListener('click',()=>{cfg.soloSlot=i;save();SOLO_PICK=i;start()});
    list.append(b)});
  (list.querySelector('[aria-pressed=true]')||list.firstChild)?.focus();
});
$('asCoach').addEventListener('click',()=>{if(!NET.on&&!CUP&&!$('intro').hidden){start(true);goFull()}});
$('again').addEventListener('click',()=>{if(cupOn())return;if(NET.role==='guest')return;showIntro()});$('toSquad').addEventListener('click',toSquad);
$('resume').addEventListener('click',()=>closeBench());
const bp=$('bPass');bp.addEventListener('pointerdown',e=>{rDown=performance.now();e.preventDefault()});['pointerup','pointercancel'].forEach(t=>bp.addEventListener(t,relP));
const bt=$('bShot');bt.addEventListener('pointerdown',e=>{if(!running)return;mouse.down=true;charge=0;bt.classList.add('on');e.preventDefault()});
['pointerup','pointercancel','pointerleave'].forEach(t=>bt.addEventListener(t,()=>{if(mouse.down){mouse.down=false;shootReq=running&&t==='pointerup'?'touch':false;if(!shootReq)charge=0}bt.classList.remove('on')}));
$('bSwitch').addEventListener('click',manualSwitch);
const spb=$('bSpr');spb.addEventListener('pointerdown',e=>{tSprint=true;spb.classList.add('on');e.preventDefault()});
['pointerup','pointercancel','pointerleave'].forEach(t=>spb.addEventListener(t,()=>{tSprint=false;spb.classList.remove('on')}));
const FORM={off:[[10,10],[19,5],[19,15],[25,10]],eq:[[7,10],[14,5],[14,15],[21,10]],def:[[5,10],[10,5],[10,15],[17,10]]};
function setBlock(mode){
 if(!Object.hasOwn(TS,mode)||!running||S.ended||S.shootout)return;
 cfg.tac=mode;save();paintTac();
 if(S){S.plan[0].left=0;S.blk[0].left=0}if(isManaging()&&benchOpen())renderDugout();else if(isManaging())coachPeriod()
}
function paintTac(){$('tac').title=STYLES[teamPlan(0)].hint+' Clique pour changer la hauteur du bloc. T ouvre le tableau tactique.';const id=teamPlan(0),native=cfg.tac==='eq'&&id!=='draft';
  $('tacN').textContent=native?({ganbare:'Contre',orages:'Pressing',gourmandes:'Jeu court',shimokita:'Jeu libre',yukimori:'Bloc serré',minatoya:'Contres',hagane:'Pression',takamine:'Jeu aérien'})[id]:TN[cfg.tac];
  if(isManaging()){$('tacN').textContent=({off:'Bloc haut',eq:'Bloc naturel',def:'Bloc bas'})[cfg.tac];$('tac').title='Changer la hauteur du bloc. B ouvre le coaching, T ouvre le tableau tactique.'}
  const shapes={yukimori:[[7,10],[13,7],[13,13],[20,10]],minatoya:[[6,10],[12,4],[12,16],[24,9]],hagane:[[10,10],[16,5],[19,15],[24,9]],takamine:[[7,10],[14,4],[14,16],[24,10]],ganbare:[[5,10],[9,6],[9,14],[21,10]],orages:[[11,10],[21,6],[21,14],[25,10]],gourmandes:[[9,10],[15,6],[15,14],[20,10]],shimokita:[[8,10],[15,3],[15,17],[23,10]]};
  const spots=cfg.centre?.plans?.[id]?.spots;
  const mini=spots?spots.slice(1).map(([x,y])=>[clamp(x*.235+TS[cfg.tac]/18,3,25),y*.18+1]):native?shapes[id]:FORM[cfg.tac];
  $('tacDots').innerHTML=mini.map(([x,y])=>`<circle cx="${x+2}" cy="${y}" r="1.8"/>`).join('')+'<circle cx="2.5" cy="10" r="1.8" fill="#9b5cff"/>'}
$('tac').addEventListener('click',()=>{const o=['off','eq','def'];setBlock(o[(o.indexOf(cfg.tac)+1)%3])});paintTac();
$('hP').addEventListener('click',()=>{if(running){if(isManaging()&&!S.shootout)Centre.shortcut();else togglePause()}});
const MOTION_ATLASES={"walk":{"width":448,"height":536,"cols":4,"sheetSize":16,"count":25,"sheets":[{"x":172,"y":28,"w":166,"h":508,"src":"img/coach/walk-1.webp"},{"x":159,"y":28,"w":187,"h":508,"src":"img/coach/walk-2.webp"}]},"step":{"width":448,"height":536,"cols":4,"sheetSize":16,"count":46,"sheets":[{"x":185,"y":30,"w":135,"h":497,"src":"img/coach/step-1.webp"},{"x":186,"y":29,"w":136,"h":498,"src":"img/coach/step-2.webp"},{"x":186,"y":30,"w":135,"h":497,"src":"img/coach/step-3.webp"}]},"pickup":{"width":448,"height":536,"cols":4,"sheetSize":16,"count":121,"sheets":[{"x":21,"y":30,"w":427,"h":505,"src":"img/coach/pickup-1.webp"},{"x":161,"y":69,"w":223,"h":458,"src":"img/coach/pickup-2.webp"},{"x":153,"y":122,"w":232,"h":406,"src":"img/coach/pickup-3.webp"},{"x":14,"y":22,"w":434,"h":514,"src":"img/coach/pickup-4.webp"},{"x":33,"y":23,"w":415,"h":506,"src":"img/coach/pickup-5.webp"},{"x":10,"y":22,"w":438,"h":508,"src":"img/coach/pickup-6.webp"},{"x":6,"y":38,"w":442,"h":491,"src":"img/coach/pickup-7.webp"},{"x":3,"y":22,"w":445,"h":507,"src":"img/coach/pickup-8.webp"}]}};
const renderedMotion=new WeakMap();
const motionReady=Promise.all(Object.values(MOTION_ATLASES).flatMap(atlas=>
  atlas.sheets.map(async sheet=>{
    const image=new Image();
    image.src=sheet.src;
    sheet.image=image;
    try {
      await image.decode();
      if(typeof createImageBitmap==='function')sheet.image=await createImageBitmap(image);
    } catch (error) {
      // The decoded image is also a valid canvas source when bitmap creation fails.
    }
  })
));
motionReady.then(()=>window.bootDone?.('motion'));
let homeAudio=false,homeView='team',arrivalRun=0,arrivedOnce=false;
const OUTFITS=[
 {name:'Shionagi',desc:'Survêtement du club',sw:'#789ed2',ready:()=>true},
 {name:'Brise marine',desc:'Short et baskets turquoise',sw:'#4ad0c7',ready:()=>cfg.rec.n+cfg.rec.d+cfg.rec.v+cfg.netGames>=1,need:'Terminer un match'},
 {name:'Crépuscule',desc:'Trench et bottes en cuir',sw:'#e6ab77',ready:()=>cfg.rec.v+cfg.netWins>=3,need:'Remporter 3 matchs'},
 {name:'Floraison',desc:'Haori, jupe et mocassins',sw:'#ffa2bb',ready:()=>cfg.runWins>0,need:'Gagner la Coupe Sakura'},
 {name:'Or du quartier',desc:'Blouson, jean et montantes',sw:'#f7c053',ready:()=>cfg.duels>0,need:'Gagner la Coupe des amis'}
];
if(!OUTFITS[cfg.outfit]?.ready())cfg.outfit=0;
const outfitBits=()=>OUTFITS.reduce((bits,v,i)=>bits|(v.ready()?1<<i:0),0);
function refreshOutfitBadge(){
 const count=OUTFITS.filter((v,i)=>v.ready()&&!(cfg.seenOutfits&(1<<i))).length;
 $('wardrobeToggle').classList.toggle('hasNew',count>0);
 $('wardrobeToggle').setAttribute('aria-label',count?'Vestiaire, nouvelles tenues disponibles':'Vestiaire de l’entraîneuse');
}
let fitting=null;
const closet=$('wardrobe'),closetCards=[];
const checkMark='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
const padlock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v4"/></svg>';
function closetIcon(j){
 if(!closetCards[j]){
   const src=makeCloth(448,536),small=makeCloth(124,144);
   drawCoachFrame(src,'walk',WALK_IDLE,j);
   const g=small.getContext('2d');g.imageSmoothingQuality='high';
   g.drawImage(src,111,12,270,314,0,0,124,144);
   small.className='clothIcon';small.setAttribute('aria-hidden','true');
   closetCards[j]=small;
 }
 return closetCards[j];
}
function closetState(preview){
 if(closet.hidden)return;
 fitting=preview;
 const active=preview??cfg.outfit;
 const sample=OUTFITS[active];
 for(const row of closet.querySelectorAll('[data-outfit]')){
   const j=+row.dataset.outfit,v=OUTFITS[j],on=j===+cfg.outfit;
   row.classList.toggle('fitting',j===+active);
   row.setAttribute('aria-pressed',String(on));
   row.querySelector('.clothState').innerHTML=on?checkMark:v.ready()?'<span>›</span>':padlock;
   row.querySelector('.clothLabel').textContent=on?'Portée':v.ready()?v.desc:v.need
 }
 $('tryHint').textContent=active===cfg.outfit?'Sélectionne une tenue pour l’essayer.':sample.ready()?'Sélectionne pour porter cette tenue.':'Aperçu · '+sample.desc;
 drawCoachFrame($('arrivalCoach'),'walk',WALK_IDLE,active);
}
function room(open){
 const wasOpen=!closet.hidden;
 closet.hidden=!open;$('wardrobeToggle').setAttribute('aria-expanded',String(open));
 if(!open){
   if(wasOpen)$('arrivalCoach').style.transform=coachTransform(arrivalPosition.wait);
   if(wasOpen&&fitting!=null&&fitting!==cfg.outfit)drawCoachFrame($('arrivalCoach'),'walk',WALK_IDLE,cfg.outfit);
   fitting=null;refreshOutfitBadge();return
 }
 const fresh=outfitBits()&~cfg.seenOutfits;
 if(fresh){cfg.seenOutfits|=fresh;save();refreshOutfitBadge()}
 closet.innerHTML=`<h3>Vestiaire <small>${OUTFITS.filter(v=>v.ready()).length} / ${OUTFITS.length}</small><button type="button" id="closeRoom" aria-label="Fermer le vestiaire">×</button></h3>`+
 OUTFITS.map((v,i)=>`<button type="button" class="clothRow" data-outfit="${i}" style="--tone:${v.sw}" aria-label="${v.name}, ${v.desc}. ${v.ready()?'Porter cette tenue':'Essayer. '+v.need}" title="${v.desc}"><span class="clothThumb"></span><span class="clothInfo"><b>${v.name}</b>${fresh&(1<<i)?'<em>NOUV.</em>':''}<small class="clothLabel"></small></span><span class="clothState" aria-hidden="true"></span></button>`).join('')+'<p id="tryHint" aria-live="polite"></p>';
 closet.querySelectorAll('.clothThumb').forEach((el,j)=>el.appendChild(closetIcon(j)));
 $('arrivalCoach').style.transform=coachTransform({...arrivalPosition.wait,size:innerWidth<781?77:62});
 closetState(null)
}
$('wardrobeToggle').onclick=()=>{
 if($('home').dataset.phase!=='field')return;
 room(closet.hidden);sfx('menu',W*.18,.55);
 if(!closet.hidden)closet.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
};
function closeCloset(){room(false);$('wardrobeToggle').focus({preventScroll:true})}
closet.onclick=e=>{
 if(e.target.closest('#closeRoom'))return closeCloset();
 const row=e.target.closest('button[data-outfit]');if(!row)return;
 const i=+row.dataset.outfit;
 row.focus({preventScroll:true});
 if(!OUTFITS[i].ready()){closetState(i);return}
 if(cfg.outfit!==i){
   releaseUniform();cfg.outfit=i;save();sfx('menu');
   closet.querySelectorAll('em').forEach(el=>el.remove());
 }
 closetState(null);
};
closet.addEventListener('pointerover',e=>{
 const row=e.target.closest('[data-outfit]');
 if(e.pointerType==='mouse'&&row&&!row.contains(e.relatedTarget))closetState(+row.dataset.outfit);
});
closet.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&fitting!=null)closetState(null)});
closet.addEventListener('focusin',e=>{if(e.target.matches('[data-outfit]'))closetState(+e.target.dataset.outfit)});
closet.addEventListener('keydown',e=>{
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
 const items=[...closet.querySelectorAll('[data-outfit]')],i=items.indexOf(e.target);
 items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
});
document.addEventListener('pointerdown',e=>{if(!closet.hidden&&!e.target.closest('#coachRoom,#wardrobeToggle'))room(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!closet.hidden)closeCloset()});


// Les trois animations partagent un patron articulé, en coordonnées du canevas 448 × 536.
// Repères de la prise de balle : tête, nuque, bassin, épaule, coude, manche, angle du poignet, genou.
const grabKeys=[
 [0,257,32,0,253,106,251,248,283,143,286,201,294,235,.24,276,371],
 [4,272,39,.2,257,108,243,250,284,147,293,209,302,246,.23,277,369],
 [8,282,46,.37,262,109,234,251,286,151,296,216,306,254,.22,280,367],
 [12,294,59,.49,269,116,227,252,293,156,297,224,309,265,.19,285,367],
 [18,303,77,.53,277,135,220,263,301,174,303,241,312,282,.23,288,370],
 [24,307,98,.54,281,157,216,279,305,197,311,262,319,301,.24,297,373],
 [30,312,116,.55,286,174,217,292,310,217,318,280,325,321,.24,302,373],
 [36,316,136,.55,290,194,214,309,313,233,324,298,332,340,.25,306,377],
 [42,319,161,.54,293,218,211,328,316,263,329,328,338,368,.28,310,382],
 [46,322,180,.54,296,237,208,339,317,277,330,348,340,386,.27,310,370],
 [49,325,195,.54,297,251,206,348,317,288,331,362,342,401,.29,303,361],
 [54,329,216,.54,300,269,201,366,321,308,334,381,345,423,.31,304,378],
 [59,326,204,.53,298,264,203,361,318,303,333,369,344,409,.35,306,372],
 [63,323,193,.54,295,251,209,349,315,291,326,352,337,388,.42,306,376],
 [66,321,186,.53,294,244,211,346,314,285,324,349,336,386,.43,308,382],
 [72,316,161,.53,290,221,212,330,312,263,321,338,333,376,.43,307,380],
 [76,313,144,.53,287,202,214,313,309,241,318,309,332,343,.52,306,377],
 [81,309,123,.53,283,185,217,298,306,224,304,291,319,323,.64,298,376],
 [87,304,98,.51,279,160,222,279,303,200,299,264,313,301,.64,294,373],
 [93,292,79,.47,271,146,224,268,298,184,294,243,309,280,.67,291,373],
 [99,280,62,.41,264,128,227,258,291,164,286,231,304,260,.81,288,372],
 [105,268,45,.33,256,115,233,252,286,151,280,222,300,245,.87,284,370],
 [111,260,39,.21,252,110,239,250,281,145,275,212,297,236,1.02,279,370],
 [116,255,39,.12,248,109,247,251,278,142,274,207,294,228,1.12,275,370],
 [120,250,36,.03,245,107,253,251,276,141,272,205,294,221,1.23,277,370]
];
function coatPose(clip,f){
 const walking=clip==='walk'&&f!==WALK_IDLE,step=clip==='step';
 const phase=walking?f*Math.PI/12:0,turn=walking?-Math.sin(phase):0;
 const sway=step?Math.sin(f*Math.PI/45):0;
 const bob=walking?-3*Math.cos(phase*2):0;
 let a;
 if(clip==='pickup'){
   const k=Math.max(1,grabKeys.findIndex(v=>v[0]>=f));
   const u=grabKeys[k-1],v=grabKeys[k];
   a=u.map((x,i)=>x+(v[i]-x)*(f-u[0])/(v[0]-u[0]));
 }else a=[0,257,32+bob,0,253,106+bob,251+sway,248+bob,283,143+bob,286+sway,201+bob,294+2*sway,235+bob,.24,276+12*turn,370+bob];
 const [,hx,hy,tilt,nx,ny,x,y,sx,sy,ex,ey,cx,cy,angle,kx,ky]=a;
 const lean=Math.max(0,Math.min(1,(nx-x-3)/94));
 const swing=walking?Math.sin(phase-.65)*8:0;
 const drift=walking?Math.sin(2*phase-.7)*3:0;
 const pick=clip==='pickup'?f:0;
 return {hx,hy,tilt,nx,ny,x,y,sx,sy,ex,ey,cx,cy,angle,kx,ky,lean,swing,drift,turn,pick,clip,stepIndex:f};
}
const uniformCache=new Map();
let cuffLayer=null;
function releaseUniform(){
 if(cuffLayer)cuffLayer.width=cuffLayer.height=0;
 uniformCache.clear();cuffLayer=null;
}
function makeCloth(w,h){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;
}

// Coordonnées en pixels de l'animation 448 × 536. Les plantes des pieds restent
// aux mêmes appuis pour les quatre styles, y compris au fond de la flexion.
function strideLegs(p){
 const {stepIndex:i,clip,pick,x,y}=p;
 const sit=clamp((y-247)/118,0,1);
 function joint(far){
   let X=far?204:268,Y=far?515:520;
   let kx=far?222:277,ky=far?365:370,roll=0;
   if(clip==='pickup'){
     const bend=Math.sin(Math.PI*clamp(pick/120,0,1));
     kx=far?222+25*sit+3*bend:277+31*Math.sin(Math.PI*clamp(pick/117,0,1))**1.19;
     ky+=sit*9;
   }else if(clip==='walk'&&i!==WALK_IDLE){
     const u=(i+6+(far?12:0))%24;
     // Au sol, le recul de la chaussure annule le déplacement du canevas.
     const swing=clamp((u-12)/12,0,1),lift=Math.sin(swing*Math.PI);
     const z=u<=12?30-u*5:-30+60*swing-9.4*Math.sin(swing*2*Math.PI);
     X+=z;
     Y-=lift*(15+6*Math.cos(swing*Math.PI));
     roll=lift*(.12+.18*Math.cos(swing*Math.PI));
     kx+=z*.42+13*lift;
     ky-=lift*8+3*Math.cos(i*Math.PI/6)
   }else if(clip==='step'){
     const t=Math.sin(i*Math.PI/45)**2;
     X+=(far?18:-16)*t;
     Y-=t*(far?5:1);
     kx+=(far?5:-4)*t;
     ky-=t*2
   }
   return {far,kx,ky,ax:X,ay:Y-29,roll,hx:x+(far?-25:22)+sit*(far?21:1),hy:y+19}
 }
 return [joint(true),joint(false)]
}

// Coordonnées communes aux deux mains et à la prise de balle de carryFrame.
function gripPoint(f){
 const keys=[[0,352,479],[46,352,479],[56,354,478],[64,351,414],[70,348,412],[81,341,342],[88,336,318],[91,332,313],[103,316,251],[120,315,212]];
 let i=1;while(i<keys.length-1&&keys[i][0]<f)i++;
 const [a,b,c]=keys[i-1],[u,v,k]=keys[i];
 let t=(f-a)/(u-a);if(a===56||a===70||a===91)t=t*t*(3-2*t);
 return [b+(v-b)*t,c+(k-c)*t]
}
function clothBase(g,p){
 const {cx,cy,pick:f}=p;
 const pickup=p.clip==='pickup',reach=pickup&&f<46,grip=pickup&&!reach;
 const [bx,by]=gripPoint(f);
 const start=Math.floor(p.y-23),w=288,H=536-start;
 const tex=g.getImageData(116,start,w,H),pix=tex.data;
 for(let j=3;j<pix.length;j+=4){
   if(!pix[j])continue;
   const x=(j>>2)%w+116,y=start+Math.floor(j/(w*4));
   if(grip){
     const u=x-bx,v=y-by;
     if(v<=(f>56&&f<60?33:39)&&v>-46&&(u> -24&&u<47||u*u+v*v<35*35))continue;
     if(y>=cy-10&&y<by+25&&x>=cx-13&&x<cx+58&&x>p.x+38)continue
   }else if(!pickup&&x>=cx-11&&x<cx+40&&y>=cy-8&&y<cy+75){
     const r=pix[j-3],b=pix[j-1],a=pix[j-2];
     if(r>a+14&&a>b+7&&r>=73)continue
   }
   pix[j]=0
 }
 g.putImageData(tex,116,start);
 if(reach){
   // La balle reste au sol jusqu'au contact, même entre deux poses du bras.
   const {image,x,y}=MOTION_ATLASES.pickup.sheets[0];
   g.drawImage(image,319-x,445-y,66,69,319,445,66,69);
   return null
 }
 const ax=Math.round(p.cx)-16,ay=Math.round(p.cy)-4,ww=78,h=86;
 if(!cuffLayer)cuffLayer=makeCloth(ww,h);
 const hand=g.getImageData(ax,ay,ww,h),v=hand.data;
 for(let i=0;i<v.length;i+=4){
   if(!v[i+3])continue;
   const r=v[i],a=v[i+1],b=v[i+2],x=(i>>2)%ww-16,y=Math.floor(i/(4*ww))-4;
   if(r<a+13||a<b+7||r<80||a<31||x< -12||y< -x*Math.tan(Math.min(p.angle,1.17))-5||
       grip&&(y+cy>by+37||y>38&&x<0||y>55&&x<5||x+y*.6<0))v[i+3]=0
 }
 cuffLayer.getContext('2d').putImageData(hand,0,0);
 return ()=>{g.save();g.shadowColor='#2b1425d9';g.shadowBlur=1.35;g.shadowOffsetX=-.65;g.drawImage(cuffLayer,ax,ay);g.restore()}
}


function costume(g,p,mode){
 const {hx,hy,tilt,nx,ny,x,y,sx,sy,ex,ey,cx,cy,angle,kx,ky,lean:q,swing,drift,turn,pick}=p;
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,ink='#2e2133',sun='#ffd18b',rim='#ffedbe',white='#fff4d9';
 const rgba=(v,a)=>v+Math.round(a*255).toString(16).padStart(2,'0');
 const shade='#160e305c',shadow='#140f2a96',light='#ffefcf54';
 const fade=(a,b,c,d,stops)=>{
   const f=g.createLinearGradient(a,b,c,d);stops.forEach((v,i)=>f.addColorStop(i/(stops.length-1),v));return f
 };
 const flat=(x,y)=>[x,y];
 function style(path,c,edge,width){
   if(c){g.fillStyle=c;g.fill(path)}
   if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(path)}
 }
 // Les patrons sont exprimés dans le repère du dos, d'une manche ou du bassin.
 function pen(map){
   return (d,c=null,edge=null,w=1.7)=>{
     const curve=new Path2D();
     let op='M',pts=[];
     for(const token of d.match(/[MLQCZ]|-?(?:\d*\.)?\d+/g)){
       if(/[MLQCZ]/.test(token)){op=token;if(op==='Z')curve.closePath();continue}
       pts.push(+token);
       if(pts.length===(op==='C'?6:op==='Q'?4:2)){
         const coords=map(pts[0],pts[1]);if(pts.length>2)coords.push(...map(pts[2],pts[3]));if(pts.length>4)coords.push(...map(pts[4],pts[5]));
         curve[{M:'moveTo',L:'lineTo',C:'bezierCurveTo',Q:'quadraticCurveTo'}[op]](...coords);
         if(op==='M')op='L';pts=[];
       }
     }
     style(curve,c,edge,w);return curve
   }
 }
 function dot(x,y,r,c,edge=null,lw=1){
   const path=new Path2D();path.arc(x,y,r,0,2*pi);style(path,c,edge,lw)
 }
 function local(pt,rot,k,fn){g.save();g.translate(...pt);g.rotate(rot);g.scale(k,k);fn();g.restore()}
 const draw=pen(flat);
 function blossom(point,r,rot=0,c='#ffdfdf'){
   local(point,rot,r/10,()=>{
     for(let i=0;i<5;i++){
       draw('M0 1 Q-7-5-2-10 L0-8.6 2-10 Q7-5 0 1Z',c,'#9b4866',.55);
       draw('M0 0 L-1-6 1-4Z','#e95c8b');g.rotate(pi*2/5);
     }
     dot(0,0,2.1,'#ffb052','#b9524c',.4);dot(-.4,-.4,1,'#fff5b5');
   })
 }
 const restoreHand=clothBase(g,p);
 const theta=Math.atan2(nx-x,y-ny);
 const back=(u,v)=>{
   const t=v/142,arc=Math.sin(pi*t),angle=theta*(1-.82*t);
   return [nx+(x-nx)*t+u*cos(angle)*(1-.065*q)-q*arc*5,ny+(y-ny)*t+u*sin(angle)];
 };
 const B=pen(back);
 const trim=mode===1?'#ffc654':mode===2?'#724333':mode===3?'#ffe599':'#f5c055';
 const cloth=[
   null,['#128b91','#0d515f','#073542','#65d4c9','#adf0db'],
   ['#c59563','#926146','#573241','#edc28a','#fff3c1'],
   ['#dc6388','#a33c67','#67254f','#ffacc0','#ffe2d6'],
   ['#28273e','#19172b','#100d20','#4b465a','#ffe3a1']
 ][mode];
 const [mid,dark,deep,high,shine]=cloth;
 g.lineJoin=g.lineCap='round';
 const hem=mode===1?150:mode===2?125:mode===3?116:145;
 const band=mode===3?'#77214f':mode===4?'#222037':mode===1?'#123454':'#673540';
 const sleeveTone=mode===4?['#ecb355','#a76431','#633543','#ffdf94','#fff4d0']:cloth;
 function sleeve(a,b,c,end,far=false){
   const [u,v]=a,[j,k]=b,[m,n]=c;
   const ang=Math.atan2(j-u,k-v),tip=Math.atan2(m-j,n-k);
   const sleeveMap=(h,l)=>{
     let t=l/71,rot=ang,px,py;
     if(t<=1){px=u+(j-u)*t;py=v+(k-v)*t;rot=ang+(tip-ang)*Math.max(0,t-.65)*1.3}
     else {t=(l-71)/31;px=j+(m-j)*t;py=k+(n-k)*t;rot=ang+(tip-ang)*.5+(end-(ang+tip)*.5)*t}
     return [px+h*cos(rot),py-h*sin(rot)];
   };
   const P=pen(sleeveMap);
   const [base,d,dd,hi,lt]=sleeveTone;
   const wide=mode===3;
   const outline=wide?'M-14-6 Q-9-23 6-16 Q23-10 23 14 L22 41 Q29 67 31 98 Q14 113-28 107 L-27 79-21 56-20 23Z':
     'M-14-7 Q-7-22 8-15 Q22-8 22 17 L20 37 23 48 20 57 23 65 Q26 72 21 75 L23 84 Q25 90 18 95 L-16 96-20 89-21 78-24 71-21 61-19 48-21 27Z';
   const clip=P(outline,fade(u-25,v,u+27,v,[dd,d,base,hi,base]),ink,2.1);
   g.save();g.clip(clip);
   P('M-25 2 L-9-7 Q-12 15-6 36 L-1 48 11 44-5 55-18 25-16 58 Q-6 73 15 60 L-8 73 5 79-17 84-3 100-30 114Z',d);
   P('M-23 26 L-12 48-3 55 18 46 2 58-12 63-18 57-10 69 14 67-8 77-3 81 15 77-10 90-26 83Z',shade);
   P('M4-12 Q21 2 16 24 L16 36 8 45 15 29 9 10 5 18Z',light);
   P('M7-11 Q22-4 19 24 L18 35 15 42',null,lt,2.3);
   P('M9 65 L18 58 16 52 21 49 19 62 8 68Z',hi);
   P('M-15 76 L-5 84 11 79-1 87-10 87Z',dd);
   if(mode===1){
     P('M-24 21 L27 11 26 44-14 56Z',white,ink,1);
     P('M-23 36 L26 25 26 33-14 43Z','#6eabb0');
     P('M-25 47 L26 35 26 41-15 53Z',trim);
     P('M-18 23 L-5 52-28 56Z',shade);
   }
   if(mode===2){
     P('M-29 55 L25 51 24 61-19 69Z',d,ink,1);
     P('M-19 58 L14 53 24 58 9 65-19 67Z',base,ink,1.4);
     P('M-17 59 L13 55 23 58',null,lt,1);dot(...sleeveMap(8,59),3,'#432637',lt,.75)
   }
   if(wide){
     P('M-32 58 Q-9 85 34 68 L36 108-35 116Z','#a73562');
     P('M-26 22 Q-21 73-3 85 L-12 111-28 110Z',shade);
     P('M-28 91 Q6 97 36 85 L35 97 Q0 110-31 102Z',band);
     P('M-28 93 Q6 99 36 87',null,'#ffcd85',2);
     P('M-27 102 Q3 109 34 97',null,'#ffd3ac',2);
     if(!far){blossom(sleeveMap(-4,73),10,.2);blossom(sleeveMap(10,65),6,-.3);blossom(sleeveMap(7,84),5)}
   }
   if(mode===4){
     local(sleeveMap(5,26),-.1,.84,()=>{
       draw('M-12-10 L0-14 12-10 12 2 Q10 12 0 17 Q-10 12-12 2Z','#211e34','#ffefc3',2);
       draw('M-6 1 L-2 2 1-7 4 2 8-1 5 7-6 7Z','#ffde79');
     });
   }
   if(far)P('M-40-26 L45-24 45 130-40 130Z','#180f3744');
   g.restore();
   P('M4-16 Q23-10 22 14 L21 32',null,sun,1.7);
   if(!wide){
     P('M-18 90 Q-4 96 18 89 L16 103 Q0 109-15 104Z',mode===2?base:band,ink,1.9);
     P('M-13 104 Q0 109 15 103',null,dd,1);
     P('M-14 94 Q-3 99 17 93',null,mode===4?trim:hi,1.9);
     if(mode===4||mode===1)P('M-14 99 Q-3 104 17 98',null,trim,2)
   }
 }



 const legs=strideLegs(p);
 const sit=clamp((y-247)/118,0,1);
 function drawFoot(l){
   const {ax,ay,roll,far}=l;
   g.save();g.translate(ax,ay);g.rotate(roll);g.scale(far?.78:1,1);
   const bone='#ffefd6',leather='#673534',midsole='#bb9b8b';
   if(mode===2){
     // Bottes de cuir à semelle crantée et petit talon.
     draw('M-16 13 Q-15 3-13-6 Q0-3 12-10 L17 1 32 10 Q44 12 45 19 L41 23 14 23 4 18-13 20Z',fade(-16,0,34,8,['#442336','#924931','#542838','#aa5e39']),ink,2.1);
     draw('M-15 16 L0 16 Q12 19 17 20 L42 19 45 17 46 23 Q34 29 15 27 L3 22-1 22-1 28-16 28Z','#311e2e',ink,1.8);
     draw('M-14 19 L-2 19 M16 23 Q34 25 43 21',null,'#c68653',1.45);
     draw('M-12 12 L-9-3 4-2-6 2Z M17 6 L28 11 19 11 9 5Z','#c37e4b');
     draw('M-12-2 L9 1 14-1 M17 2 L26 9 40 14',null,'#f3bf85',1.24);
     draw('M-14-6 L13-10 15-3-14 0Z',leather,ink,1.35);
     draw('M-4-7 L2-8 3-3-3-2Z',null,'#ffd57f',1.5)
   }else if(mode===3){
     // Socquettes ivoire et mocassins vernis de couleur prune.
     draw('M-12-9 L10-9 Q11 5 24 11 L9 19-14 9Z',bone,ink,1.7);
     draw('M-12-6 L-4 3 12 10-10 8Z','#bf9f9e');
     draw('M-14 0 Q-8 8 6 8 L14 3 29 10 Q43 11 44 21 L40 24 1 21-14 20Z',fade(-10,6,26,21,['#632a45','#29182d','#803851','#321831']),ink,2);
     draw('M-15 16 Q14 22 42 17 L44 23 Q28 31 11 26 L1 22 1 28-15 28Z','#301b2d',ink,1.8);
     draw('M-14 20 L-1 22 M20 24 L40 21',null,'#b7675f',1.44);
     draw('M3 9 Q11 8 15 3 L22 6 16 15 8 14Z','#9a425a',ink,1.22);
     draw('M8 11 L15 12 17 9 12 6Z','#f4bd6f','#ffe0a2',1);
     draw('M-10 7 L-4 11-2 14-10 11Z M24 13 L34 12 39 15 27 15Z','#f3aba8')
   }else{
     const varsity=mode===4,colour=varsity?'#ffb535':'#16a4a6',under=varsity?'#bd632a':'#0a5468',blue=varsity?'#302432':'#16304b';
     if(varsity){
       draw('M-15-17 L10-19 17 1 14 11-17 8Z',blue,ink,2);
       draw('M-14-15 Q0-9 12-15 L14-11 0-5-14-8Z',colour);
       draw('M-14-7 Q-4-11 12-6 L14-1-16 0Z',bone);
     }
     draw('M-16 0 L-11-3 Q-4 5 6 4 L14-6 20-2 Q30 8 36 9 L45 12 Q50 16 48 21 L31 26 1 23-16 20Z',fade(-11,20,1,-1,[midsole,'#efcfac',bone]),ink,2);
     draw('M-16 1 Q-5 5-5 11 L-2 18-17 19Z',under);
     draw('M-14 4 Q0 9 6 7 L19 2 28 7 15 17-11 16Z',colour,blue,1.45);
     draw('M-6 5 L2 10 18 2 14 9 3 16Z',bone);
     draw('M-10 13 L1 17 22 7 13 19-11 19Z',blue);
     draw('M-17 16 L-7 14 4 17 Q18 18 26 15 L37 17 48 15 Q51 18 48 23 L33 28 12 27 4 25-16 27Z',bone,ink,1.96);
     draw('M-16 22 L6 21 12 23 36 23 48 19 48 23 Q28 30 9 26 L1 25-16 27Z',blue);
     draw('M-11 22 L-2 22 M22 25 L34 25',null,colour,1.6);
     draw('M14-1 L23 6 18 11 28 12 M32 15 L36 11',null,under,1.5);
     draw('M13 1 L22 0 M17 5 L26 4 M22 8 L30 7',null,bone,1.6);
     if(varsity)dot(-6,-3,3.8,colour,blue,1.2)
   }
   g.restore();
 }
 function drawLeg(l){
   const {hx,hy,kx,ky,ax,ay,far}=l;
   const denim=mode===4,tights=mode===2,ivory=mode===3;
   const ramp=denim?['#1a263e','#244367','#41618a','#7196b6','#466387']:
     tights?['#342031','#543543','#654653','#826059','#664759']:
     ivory?['#8c6271','#bb92a0','#f2d4cb','#fff2dc','#fff1d2']:
     ['#9a4e42','#c6785d','#ec9e73','#ffc492','#ffdaa3'];
   const contour=denim?'#141c37':tights?'#392433':ivory?'#50354e':'#672f35';
   // La cuisse tourne sur le bassin tandis que la cheville reste liée au pied.
   g.save();g.translate(hx,hy);g.rotate(Math.atan2(hx-kx,ky-hy));
   g.scale(denim?1.12:1,Math.hypot(ky-hy,kx-hx)/100);
   const thigh=draw('M-20-19 Q-32-3-24 34 L-18 74 Q-16 90-14 103 Q-6 115 10 111 Q18 106 16 89 Q22 55 24 21 L21-17Z',fade(-24,0,22,0,ramp),contour,1.85);
   g.save();g.clip(thigh);
   draw('M-27 21 L24 24 21 68-22 81Z',shadow);
   if(denim){
     draw('M-26 14 Q-11 20 20 10 L-22 32-19 56-3 70-18 65-10 85-22 96Z','#182947');
     draw('M10 40 L18 35 15 52 16 74 9 64Z','#6882a5');
     draw('M-21 56 L-10 75 4 81-13 78 7 90-18 86Z','#14213b');
     draw('M17 9 L14 42 M14 43 L10 82',null,'#f0ab62',1);
   }else{
     draw('M-20 62 L-13 75-7 94 0 98-10 102-20 96Z',shade);
     draw('M7 68 Q12 81 8 86 L4 91 8 93 13 92 14 69Z','#fff2d652')
   }
   if(far)draw('M-35-23 L34-23 32 120-30 120Z','#27193442');
   g.restore();g.restore();
   g.save();g.translate(kx,ky);g.rotate(Math.atan2(kx-ax,ay-ky));
   g.scale(1,Math.hypot(ay-ky,ax-kx)/118);
   const shape=denim?'M-15-9 Q-20 2-17 21 L-15 95-14 109 15 109 16 61 19 22 Q21 0 13-9':
    'M-14-4 Q-14 7-16 17 Q-20 34-13 59 Q-8 92-10 112 L-11 126 11 126 Q10 83 14 60 L15 31 Q18 10 15-5';
   const lower=draw(shape,fade(-18,10,16,10,ramp),contour,1.85);
   g.save();g.clip(lower);
   if(denim){
     draw('M-20 1 L3 3-10 10 8 19-11 17-5 23-11 56-7 96-20 103Z','#1b2b48');
     draw('M-11-12 L-3-3 14-6-4 4-16-3Z M-18 72 L-7 81-18 86Z','#243653');
     draw('M-5 26 Q8 39 4 65 L-3 89-3 46Z','#87abc358');
     draw('M11 5 Q15 50 10 104',null,'#d09960',1.1);
     draw('M14 4 L13 48 11 104',null,'#253145',1.3);
   }else{
     draw('M-18 6 Q-9 9-5 5 L-9 18 Q-16 36-8 64 L-2 89-6 113-19 119Z','#7127434a');
     draw('M13 6 Q18 37 10 74 L9 49 Q15 25 9 8Z','#fff4c95c');
     draw('M-10 3 Q-4-1 3 4',null,ivory?'#b1838c':'#833e3a79',1.36);
   }
   if(far)draw('M-22-10 L30-10 30 130-22 130Z','#24163832');
   g.restore();
   if(mode===1){
     draw('M-12 78 Q1 83 13 78 L12 124-13 124Z',fade(-12,0,11,0,['#a1909d','#ddd0c5','#fff5dc','#f9d5a5']),ink,1.6);
     draw('M-11 82 Q1 86 13 82 M-11 89 Q2 93 12 89',null,'#157078',3.3);
     draw('M-12 106 Q-7 109 4 105 L-7 112 4 117-13 121Z','#81687469');
   }
   if(mode===2){
     draw('M-17 27 Q-3 30 18 27 Q16 65 14 98 L15 122-15 122-12 104 Q-18 69-17 27Z',fade(-16,0,16,0,['#422235','#733839','#944938','#b86e42','#854130']),ink,2);
     draw('M-17 36 L-6 41-6 83 7 103-12 98-13 107 4 110-16 118-23 67Z','#371b3077');
     draw('M-1 43 L5 40 3 77 9 100-1 85Z','#e7a9607f');
     draw('M-18 27 Q-2 31 19 26 L18 38 Q0 42-18 38Z','#653035',ink,1.7);
     draw('M10 39 L9 86 12 104 M-15 32 Q0 36 17 31',null,'#edb372',1.23);
     draw('M-6 31 L1 31 1 37-6 37Z',null,'#ffc471',1.63)
   }
   if(mode===3){
     draw('M-15 29 Q0 34 15 29 M-15 35 Q0 40 14 35',null,'#8b476a',2);
     draw('M-10 102 L-3 110 6 105 M-8 114 L-2 115',null,'#b47a85',1.2)
   }
   if(denim){
     draw('M-17 93 Q1 98 18 94 L18 108 Q2 111-17 107Z','#7e9ebb',ink,2);
     draw('M-15 101 L9 104 18 101 17 107-16 107Z','#517196');
     draw('M-15 96 Q5 100 16 97',null,'#dde0c3',1.1);
     draw('M11 97 L11 108',null,'#f0bb83',1.38)
   }
   g.restore();
   drawFoot(l)
 }

 // Main ouverte pendant la descente. Le poignet suit le bord de la manche.
 function reachHand(){
   const extension=clamp((pick-27)/18,0,1);
   local([cx,cy],-angle,1,()=>{
     const edge='#5c3032';
     const D=pen((r,h)=>[r-Math.max(0,h-31)*.17,h*(1+.11*extension)]);
     D('M-10-8 L10-7 9 23 Q13 34 12 41 L10 54 Q8 59 6 55 L4 60 Q1 64-1 60 Q-4 63-6 59 L-7 56 Q-10 57-10 53 L-11 38 -14 46 Q-18 47-17 42 L-16 34-10 23Z',fade(-11,7,10,7,['#b86845','#d88855','#f6ac6c','#ffcc8f']),edge,1.7);
     D('M-10-5 L-3 5-6 20-6 28-14 40-12 30-10 22Z M-10 39 L-7 44-1 51 9 46 7 53 5 56 1 59-4 58-8 54Z','#833f383d');
     D('M-11 40 L-9 37 M-6 57 L-7 45 M-1 60 L-1 46 M6 56 L6 45',null,edge,1.3);
     D('M6 4 L5 23 10 34 M-2 37 L3 36',null,'#ffe19f',1.45)
   })
 }
 // Le bras gauche passe derrière le genou en se rapprochant du ballon.
 if(pick>9&&pick<107){
   const t=clamp((pick-9)/44,0,1),[bx,by]=gripPoint(pick);
   const v=t*t*(3-2*t);
   const a=back(-32,33),b=[(x-10)*(1-v)+(bx-74)*v,(ny+94)*(1-v)+(by-114)*v];
   const u=(x-25)*(1-v)+(bx-56)*v,h=(y+1)*(1-v)+(by-61)*v;
   const tip=[u+27*v,h+47-3*v],rot=Math.atan2(tip[0]-u,tip[1]-h);
   g.save();g.globalCompositeOperation='destination-over';
   local([u,h],-rot,1,()=>{
     draw('M-10-4 L10-3 4 9-6 12-5 25-10 26Z',shade);
     draw('M-6 57 L-5 50 M0 62 L1 50 M5 61 L6 49 M8 39 L7 45',null,'#803e37',1.4);
     draw('M-11-7 L10-8 8 25 Q8 30 13 40 L15 44 Q13 50 9 44 L11 55 Q11 62 5 61 Q3 66 0 62 Q-6 64-6 57 Q-9 59-10 53 L-11 41-9 28Z',fade(-12,0,11,0,['#a05540','#d48653','#eeaa74']),'#6b3b38',1.9);
   });
   
   local([u,h],-rot,1,()=>{
     draw('M-16-3 Q0 3 16-3 L17-13 Q0-7-16-13Z',band,ink,1.5);
     draw('M-13-4 L-17-24-9-17-7-3Z',shade);
   });
   sleeve(a,b,[u,h],rot,true);g.restore()
 }

 drawLeg(legs[0]); drawLeg(legs[1]);
 if(mode===4){
   // Jean droit taille haute, poches plaquées avec surpiqûres.
   const waist=pen((r,v)=>[x+r*(1-.12*sit)+sit*v*.53,y+v*(1-.27*sit)-r*.052*sit]);
   waist('M-45-21 Q-57 14-47 41 L-26 59-4 56 7 44 26 58 48 46 Q51 22 44-14Z',fade(x-56,y,x+42,y,['#1c2948','#395678','#41648a','#243650']),ink,1.8);
   waist('M-10-2 L-9 36-20 54 2 43 5 24 2-3Z','#203653');
   waist('M-42 9 L-19 14-22 36-35 40-45 30Z M1 14 L30 9 33 32 20 40 4 35Z','#344d71','#162138',1.35);
   waist('M-40 17 L-31 25-20 19 M4 19 L16 24 30 15 M-9 1 L-9 35',null,'#efbc7c',1.38);
 }


 // Bras éloigné, puis vêtement de taille. Le bras droit repasse par-dessus à la fin.
 const side=pick>0?Math.min(1,pick/14,(120-pick)/14):0;
 if(side<.97){
   const f=1-Math.max(0,side),off=pick>110?(pick-110)*2.1:0;
   sleeve(back(-36,39),[x-44*f,y-48],[x-43*f+off,y-9-off],.09,true)
 }
 const hip=(u,v)=>{
   const l=v/160;
   return [x+u*(1+q*.17*l)+l*(q*14+swing*.54),y+v*(1-q*.40)+u*.15*q+drift*l];
 };
 if(mode===1){
   // L'entrejambe et la ceinture restent solidaires quand les genoux remontent.
   const t=Math.max(0,Math.min(1,(y-246)/106));
   const shift=12*turn;
   const mixPen=(straight,crouched,face,line=null,w=1.5)=>{
     const re=/-?(?:\d*\.)?\d+/g,values=crouched.match(re).map(Number);
     let i=0;
     const d=straight.replace(re,z=>{
       const u=(+z*(1-t)+values[i++]*t).toFixed(2);
       return ' '+u+' '
     });
     if(values.length!==i)throw new Error('Repères de couture');
     return pen((r,v)=>[x+r+Math.sign(r+.1)*shift*Math.max(0,v)/138,y+v])(d,face,line,w)
   };
   mixPen('M-42 -12 Q-51 9-52 48 L-53 81 Q-28 92-1 88 L11 27 3-10Z',
    'M-42 -12 Q-59 13-43 45 L-12 60 Q9 63 44 61 L28 24 6-7Z','#19314d',ink,2.1);
   mixPen('M-51 67 Q-33 78-1 75 L-1 88 Q-32 92-53 81Z',
     'M-18 50 Q8 54 41 48 L44 61 Q10 66-12 60Z','#0a969f');
   mixPen('M-52 78 Q-32 88-1 85','M-12 58 Q9 63 45 58',null,white,2.2);
   mixPen('M-40 6 Q-21 39-2 36 L-13 45-36 37-41 64-49 57Z',
     'M-46 6 Q-23 23 0 25 L-9 37-38 28-23 52-41 38Z','#0c233b');
   const front=mixPen('M-12-11 L41-12 Q51 18 51 49 L55 79 Q36 92 3 90 L-6 55 Q-6 30-12-11Z',
     'M-45-14 L45-3 Q59-3 72-5 L81 49 Q59 57 9 66 L-21 66 Q-72 60-45-14Z','#29466a',ink,2.2);
   g.save();g.clip(front);
   mixPen('M-11 0 Q7 31 37 23 L22 32 1 32 23 57 44 44 5 78-16 51Z',
     'M-56 2 Q-32 27 38 16 L19 26-9 30 20 47 50 31 15 73-58 66Z','#182f51');
   mixPen('M3 52 L17 66 44 59 12 78Z','M-29 40 L-6 51 46 37-3 61Z','#395d7e');
   mixPen('M28-8 Q45 41 51 82 L43 85 Q33 38 16-6Z',
     'M12 0 Q33 1 75 1 L75 14 Q40 17-17 8Z',white,ink,1.3);
   mixPen('M22-5 Q38 41 47 84','M5 5 Q40 12 77 7',null,trim,2.5);
   mixPen('M-8 77 Q24 85 55 65 L61 83 3 98Z','M58-7 Q69 30 61 61 L82 58 81-10Z','#0e909c');
   mixPen('M4 86 Q27 89 56 74','M70-5 Q81 21 75 51',null,white,2.8);
   g.restore();

 }else if(mode===2||mode===3){
   // Plis et ourlet du manteau ou du hakama. Le pan remonte sur le genou fléchi.
   const isCoat=mode===2;
   const lower=(u,v)=>{
     const l=Math.max(0,v/175),w=(u+74)/148,rise=q*(.45+.53*Math.max(0,w));
     const knee=Math.max(0,(y-248)/118)*Math.max(0,u/52)*Math.sin(Math.max(0,Math.min(1,v/170))*pi);
     return [x+u+q*(36*w-10)*l+17*knee+l*(swing-4*q)+5*Math.abs(turn)*l*(w-.6),
       y+v*(1-.63*rise)+u*.14*q-14*knee+drift*l-.09*u*l*turn-9*q*l*l];
   };
   const P=pen(lower);
   const whole=isCoat?
     'M-42-34 Q-54 1-56 37 L-62 85-82 168 Q-64 178-29 175 L-11 96-9 174 Q16 182 54 172 L80 163 Q56 61 46-27Z':
     'M-40-35 L40-29 53 24 65 84 89 167 72 176 59 174 48 183 32 181 20 186 7 181-10 185-30 179-41 181-58 175-69 175-94 168-74 104-64 44Z';
   if(isCoat){
     // Soufflet sous la fente du dos, solidaire des deux pans.
     P('M-34 166 L-10 89 0 170 Q-14 175-34 172Z','#714141',ink,1.35);
     P('M-27 171 L-12 104-17 172Z','#aa6e4a');
     P('M-20 169 L-11 110-12 171Z','#945335');
   }
   const clip=P(whole,isCoat?fade(x-77,y,x+72,y,[dark,mid,high,mid,dark]):fade(x-85,y,x+86,y,['#2d2043','#514067','#74628a','#513653','#231935']),ink,2.25);
   g.save();g.clip(clip);
   if(isCoat){
     P('M-42-32 L38-12 26 21-4 34 12 23-38 19-24 34-51 26-55 54-45 67-70 170-88 168Z',dark);
     P('M-41 3 Q-18 17 10 14 L-5 23-31 22Z',deep);
     P('M-68 166 L-33 42-47 169Z M-18 36 L-9 44-12 103-34 180Z M8 44 Q22 86 31 164 L18 177Z M39 26 L88 157 66 169Z',shade);
     P('M-33 30 L-41 101-26 72-19 35Z M-6 39 Q2 81-3 167 L9 144Z M22 23 Q34 124 47 164 L55 161Z',light);
     P('M33 8 L42 5 54 36 42 39Z',mid,deep,1.3);
     P('M-22 8 Q-9 30-19 107 L-26 170 M43 4 L62 174',null,deep,1.2);
     P('M-85 163 Q-60 171-32 169 M-12 170 Q42 174 80 157',null,high,2);
   }else{
     for(let i=0;i<9;i++){
       let u=-88+i*20,w=u*.48;
       const pleat=pen((r,v)=>lower(w+(u-w)*(v+13)/196+r*(.55+v/410),v));
       pleat('M-3-15 L-7 95-9 196 6 194 1 107 4 25Z','#2e1b40d9');
       pleat('M3 19 L14 181 8 182Z','#b694b055');
       pleat('M4 20 L2 74 7 174',null,'#241738',1);
     }
     P('M-106 144 Q-16 162 95 145 L100 156 Q4 173-99 154Z','#c25a80');
     P('M-105 140 Q5 163 100 141 M-93 158 Q-6 181 93 158',null,'#fece8b',1.5);
     for(const [u,v,r] of [[-60,129,7],[-46,140,4],[-69,110,4],[37,137,6],[52,128,4],[60,106,7]])blossom(lower(u,v),r,.45)
   }
   g.restore();
   P(isCoat?'M-41-22 Q-50 0-58 49 L-65 99-81 167':'M-42-18 Q-52 0-63 46 L-75 104-93 166',null,sun,2);
 }
 // Volume du dos, couture de propreté, ombres de plis et reflets du couchant.
 const shell='M-24-5 L20-4 30 8 Q53 17 49 48 L42 85 51 115 45 136 42 147 Q7 151-44 146 L-48 141-47 131-52 126-51 116-56 101-52 90-54 79-55 52 Q-56 22-38 13Z';
 const silhouette=B(shell,fade(nx-62,ny,nx+33,ny+120,[high,mid,mid,dark]),ink,2);
 g.save();g.clip(silhouette);
 B('M-53 34 Q-40 20-30 18 L14 8 27 15-26 31-41 54-40 34-47 96-16 119-42 106-54 87Z',high);
 B('M32 17 Q16 32 16 70 L-5 44 14 88-19 62 1 94-24 108-2 106 18 99 5 118-23 120-46 105-34 124-50 129-42 157 66 163 64 19Z',dark);
 B('M38 31 Q18 64 25 81 L-5 59 21 93 3 107 27 102 17 126-17 127 4 135 41 142 51 74Z',deep);
 B('M-36 45 Q-48 76-40 97 L-26 109-35 91-25 99-32 74Z M-29 81 L-27 90-7 102Z M-7 12 L-24 61-19 39 4 19Z M-41 111 L-29 122-6 127-24 119Z',shade);
 B('M-38 44 Q-47 57-46 77 L-42 68-40 97-38 81-30 102-34 83-36 59Z M-43 112 L-21 126-36 124-47 119Z M-13 107 L-5 108 7 105 3 110-24 115Z',light);
 B('M-32 103 L-41 95-42 62 M-2 94 L-16 74 M-46 129 Q-17 138 21 129',null,shade,1.1);
 if(mode===1){
   B('M-57 43 L0 67 47 39 49 72 4 94-51 72Z',white,ink,1.1);
   B('M-56 55 L1 82 44 57 44 62 1 87-57 63Z','#ffb438');
   B('M-57 69 L2 96 40 77 41 88 1 107-57 81Z','#153357');
   B('M-40 51 L-42 67-32 91-27 95-35 56Z M-10 65 L6 92 19 87 12 70Z',shade);
   B('M-27 95 L-9 105-18 103-20 108Z',white);
   B('M-52 117 Q-35 133-2 130 Q28 130 40 110 L39 127 Q3 144-49 133Z',deep);
 }else if(mode===2){
   B('M-56 4 L38 3 45 65 15 74-11 83-56 71Z',deep,ink,1.6);
   B('M-56 2 L38 3 44 60 11 67-10 76-54 65Z',fade(nx-45,ny,nx+27,ny+49,[high,mid,dark]),ink,1.7);
   B('M-54 63 L-10 73 37 59',null,high,1.25);
   B('M-49 46 L-36 30-27 24-37 47-46 58Z M-32 12 L18 24-10 44Z',light);
   dot(...back(-10,67),3.7,deep,high,1);
   B('M-6 79 L-8 119 M-17 86 L-15 115',null,dark,1.2);
 }else if(mode===3){
   B('M-56 25 Q-25 43 2 28 L31 15 42 67-4 109-54 78Z',rgba('#ffd0b6',.18));
   B('M-19 0 Q-6 31 5 73 L9 108 M-49 59 Q-32 62-26 75',null,shade,1.1);
   B('M-52 92 Q-34 82-25 61 L-21 33-21 56 Q-9 41 0 42 L-16 55-32 86-47 98Z','#79354b');
   B('M-27 72 L-36 58-43 53 M-24 62 L-4 65 8 59',null,'#81344b',1.7);
   for(const [u,v,r] of [[-17,48,9],[-8,67,13],[-33,65,8],[-29,79,6],[-38,53,4],[5,46,5],[2,87,6]])blossom(back(u,v),r,u*.11);
   B('M-26 7 L-9 10-17 19-37 23Z','#ffe4cd');
 }else{
   B('M-55 10 Q-29 28-36 53 L-44 95-56 78Z','#e7ba6a');
   B('M-33 28 Q-38 57-35 77 M14 19 Q8 45 20 66',null,'#cf9664',1.5);
   local(back(-10,68),theta*.6,.98-q*.12,()=>{
     g.save();g.scale(.93,1);g.font='900 11px Inter,sans-serif';g.textAlign='center';g.fillStyle='#ffda7c';
     for(const [i,t] of [...'GANBARE'].entries()){
       g.save();g.rotate((i-3)*.204);g.fillText(t,0,-33);g.restore()
     }
     if(badgeGU.naturalWidth)g.drawImage(badgeGU,-30,-30,60,60);
     draw('M-25 27 L-8 31-18 33Z M25 27 L8 31 18 33Z','#ffda7c');
     draw('M0 26 L2 30 7 31 3 34 4 39 0 36-4 39-3 34-7 31-2 30Z','#ffd275');
     g.restore()
   });
 }
 g.restore();
 B('M-54 65 Q-58 25-38 13 L-18-1',null,sun,2.3);
 B('M-43 18 L-22 6-16 6-28 12Z',rim);


 if(mode===1||mode===4){
   B('M-51 123 Q-36 131-21 130 L17 131 44 120 47 140 38 151 Q6 157-45 150Z',band,ink,2);
   B('M-45 137 Q-4 144 41 136 M-44 143 Q-1 150 41 143',null,trim,mode===4?2.6:1.55);
   B('M-35 133 L-33 150-39 149Z',shadow);
 }else if(mode===2){
   B('M-48 109 Q-19 118 46 107 L46 124 Q-5 134-48 124Z',dark,ink,1.8);
   B('M-44 113 Q4 120 42 110',null,high,1.8);
   B('M-36 108 L-29 110-30 129-36 128Z M9 112 L16 112 18 129 10 131Z',mid,ink,1.5);
   B('M-44 103 Q-41 74 13 3 L22 6 Q-25 64-35 110Z','#593334',ink,2);
   B('M-39 96 Q-29 62 17 6',null,'#f3bf85',1.45);
   local(back(-42,131),theta*.5-.16,.95,()=>{
     draw('M-16-16 Q-15-26-8-26 L16-24 Q23-23 23-19 L21 10 Q22 19 14 19 L-12 17 Q-19 16-18 10Z','#663939',ink,2.1);
     draw('M-18-17 Q-18-25-10-25 L17-23 Q24-23 23-15 L21-4 Q1 2-17-3Z','#985239',ink,1.5);
     draw('M-14-6 Q0-3 18-6 M-14-21 L16-20',null,'#ed9357',1.4);
     draw('M-3-10 L5-9 5 4-3 3Z','#532630','#edb955',1);dot(1,-4,2.4,'#ffe4a0')
   })
 }else{
   B('M-50 97 Q-14 102 46 95 L46 138 Q8 148-47 140Z',band,ink,2);
   B('M-47 106 Q-19 109 40 104 M-46 136 Q-3 141 35 135',null,'#ffb678',2.2);
   B('M-49 116 Q-15 123 40 112 L40 122 Q-6 129-49 122Z','#eb9456');
   B('M-46 121 L31 118',null,'#ffe6a1',2);
   local(back(-14,120),theta*.32,1,()=>{
     draw('M-15-3 L-42-9-33 5-49 32-27 28-17 42-9 3 6 1 4 41 17 29 32 29 18-5Z','#8a194a',ink,2);
     draw('M-7 1 L-30 22-18-2 M4-3 L22 23 13-9Z','#ea6583');
     draw('M0-6 Q-28-34-41-20 L-41 13 Q-20 19 0 4 Q10 15 26 11 L30-24 Q16-29 0-6Z','#d7486b',ink,2);
     draw('M-36-14 Q-15-11-3-3 L-30-6-4 3-37 8-29 0Z M2 2 L23-14 15-3 24 6Z','#862251');
     draw('M-39-18 Q-24-25-7-8 M8-11 L27-22 26-9',null,'#ffbe95',2);
     blossom([-2,-1],10,-.1,'#ffebad')
   })
 }
 if(mode===1){
   // Capuche doublée et cordon.
   B('M-23-8 Q-61-4-55 27 L-47 47 Q-29 61-16 56 L12 39 33 12 23-5 9-7Z',deep,ink,2);
   B('M-26-10 Q-50-8-57 13 Q-61 24-44 42 L-21 51 9 35 32 11 Q30-7 20-9Z',fade(nx,ny-10,nx-10,ny+42,[shine,mid,mid,dark]),ink,2);
   B('M-40 1 Q-53 8-36 14 L-2 17 18 10 3 23-32 19 Q-11 30 9 26 L-11 39-41 25-53 27-51 16Z',dark);
   B('M-49 8 Q-25 17 10 9 L19 5 13-1 Q-25 0-35-9Z',deep);
   B('M-49 3 Q-19 10 15-1',null,trim,2.2);
   B('M-53 16 Q-44 36-25 42 L-19 49-41 41Z',high);
   B('M-55 6 Q-43-14-19-9',null,sun,2);
 }else if(mode===2){
   const wind=drift*.85;
   local(back(-22,1),theta*.35,1,()=>{
     draw(`M-6 0 Q-38 4-47 31 Q-56 49-${76+wind} ${51+wind} L-62 70 Q-36 60-29 39 Q-26 24 7 11Z`,'#922f43',ink,1.9);
     draw('M-14 13 Q-33 18-44 47 L-32 30-7 17Z','#e95c48');
     draw('M-64 45 L-53 63 M-57 41 L-45 57',null,'#ffb974',2.2)
   });
   B('M-32-14 Q-8-4 25-12 L34-1 31 16 22 17 Q-24 27-39 11Z','#88243f',ink,2);
   B('M-31-12 Q-12 1 28-9 L14 1-13 6 22 6 7 12-32 5Z','#cc3c44');
   B('M-30-10 Q-13 5 22-7 M-29 4 Q-20 13 10 12',null,'#ff9361',1.8);
 }else{
   B('M-24-12 Q2-7 24-11 L29 6 Q4 12-26 3Z',band,ink,1.7);
   B('M-24-8 Q-3-3 24-7 M-25-3 Q-7 3 24-2',null,trim,2);
 }
 if(restoreHand)restoreHand();else reachHand();
 sleeve([sx,sy],[ex,ey],[cx,cy],angle);
 // Accessoires attachés au crâne, y compris au point le plus bas.
 local([hx,hy+32],tilt,1,()=>{
   if(mode===4){
     draw('M-30-6 Q-31-36-7-37 Q22-39 29-20 L31-9 20-6-27 2Z','#211e33',ink,2);
     draw('M-27-5 Q-21-40 1-36 L11-34 Q-4-29-3-8Z','#494359');
     draw('M1-36 Q-15-31-16-6 M5-36 Q18-29 17-11',null,'#aa7853',1.3);
     draw('M-29-3 Q-5-12 30-12 L31-7-29 2Z','#e29139',ink,1.3);
     draw('M-24-3 L30-10',null,'#ffde84',1.45);
     draw('M8-7 Q25-18 48-5 Q54-2 47 0 L28 1Z','#ffc34b',ink,1.8);
     draw('M14-7 Q33-7 48-1 Q43 2 28 1Z','#aa5427');
     dot(1,-37,3,'#f8cb70',ink);
     draw('M19-24 L24-27 28-24 27-18 24-15 20-18Z','#ffe398','#60402b',1.1)
   }else if(mode===3){
     draw('M-20-10 Q-30-31-50-23 L-39-2-45 12-21-4Z','#b62752',ink,1.8);
     draw('M-27-9 L-45-21-39-8Z','#fa927e');
     draw('M-29-7 Q-47 13-41 32 M-27-8 Q-42 10-35 26',null,'#efaa52',1.8);
     dot(-41,32,3.8,'#fee484',ink,1);blossom([-24,-8],12,.22,'#fff2e5');blossom([-35,0],6,-.3)
   }else if(mode===1){
     draw('M-32-12 L-23-10-28-1-36-2Z',mid,ink,1.4);
     draw('M-29-8 L-36-24-42-20-37-4-47 12-40 9Z',trim,ink,1.3)
   }
 })
}

// Plusieurs images de transition du fichier d'origine superposent deux ballons.
// Entre deux prises nettes, déplacer le ballon et les doigts d'un seul bloc.
// Le bord haut de la découpe reste solidaire des manches et du coude.
function carryFrame(g,f,atlas){
 const spans=[
    // début, fin, bord gauche et haut, centre de la prise au début et à la fin
    [42,49,302,385,352,479,352,479],
    [56,64,304,371,354,477,345,414],
    [70,81,288,301,344,412,335,342],
    [91,103,269,198,328,318,319,254]
 ];
 const band=spans.find(([a,b])=>f>a&&f<b);
 if(!band)return;
 const [i,j,x,y,bx,by,ex,ey]=band;
 const t=(f-i)/(j-i),s=t*t*(3-2*t);
 const useLast=t>=(i===42 ? .57 : .42),d=useLast?j:i;
 const atlasTile=atlas.sheets[Math.floor(d/atlas.sheetSize)];
 const {image,w,h,x:tx,y:ty}=atlasTile,cell=d%atlas.sheetSize;
 if(!image?.width)return;
 const dx=(ex-bx)*(s-Number(useLast)),dy=(ey-by)*(s-Number(useLast));
 const cut=useLast?ey-39:by-39;
 const to=cut+dy;
 // Interpoler la hauteur du poignet, conserver le diamètre du ballon.
 g.save();
 g.globalCompositeOperation='source-over';
 g.beginPath();g.moveTo(x,y);
 if(i===70)g.lineTo(329,y);else if(i===56)g.lineTo(326,y);
 g.lineTo(412,y);g.lineTo(412,534);g.lineTo(i<70?315:x+10,534);
 if(i===91){g.lineTo(306,355);g.lineTo(284,312);g.lineTo(269,280)}
 else if(i===70){g.lineTo(319,412);g.lineTo(303,357)}
 else{g.lineTo(300,445);g.lineTo(315,385)}
 g.closePath();g.clip();g.beginPath();g.rect(246,y,160,(i===91?363:i===70?457:525)-y);g.clip();g.clearRect(246,y,160,536-y);
 const left=(cell%atlas.cols)*w,top=Math.floor(cell/atlas.cols)*h;
 const height=Math.min((useLast?ey:by)+42,ty+h)-cut;
 g.drawImage(image,left,top+cut-ty,w,height,tx+dx,to,w,height);
 if(cut>y&&to>y)g.drawImage(image,left,top+y-ty,w,cut-y,tx+dx,y,w,to-y+.12);
 g.restore()
}


function drawCoachFrame(canvas,clip,index,look){
 const atlas=MOTION_ATLASES[clip],f=atlas.order?atlas.order[index]:index;
 const {image,w,h,x,y}=atlas.sheets[Math.floor(f/atlas.sheetSize)];
 if(!image?.width)return;
 const key=look+':'+clip+':'+index;
 if(renderedMotion.get(canvas)===key)return;
 const cell=f%atlas.sheetSize,src=[image,(cell%atlas.cols)*w,Math.floor(cell/atlas.cols)*h,w,h,x,y,w,h];
 const target=canvas.getContext('2d',{willReadFrequently:true});target.globalCompositeOperation='copy';
 if(!look){target.drawImage(...src);if(clip==='pickup')carryFrame(target,f,atlas)}
 else{
   let tile=uniformCache.get(key);
   if(!tile){
     
     const g=target;
     g.save();g.globalCompositeOperation='copy';g.drawImage(...src);g.globalCompositeOperation='source-over';
     if(clip==='pickup')carryFrame(g,f,atlas);
     costume(g,coatPose(clip,index),look);g.restore();
     if(clip==='walk'&&canvas===$('arrivalCoach')){
       tile=g.getImageData(132,0,234,536);
       uniformCache.set(key,tile)
     }
   }
   else{target.clearRect(0,0,448,536);target.putImageData(tile,132,0)}
 }
 renderedMotion.set(canvas,key)
}
function paintMotion(canvas,clip,index){drawCoachFrame(canvas,clip,index,cfg.outfit)}


let matchRules={difficulty:cfg.d,length:cfg.len};
// Entraîneuse et ballon décalés à droite pour ne plus masquer Mei sur le banc.
const ARRIVAL_BALL=[64.2, 86.61372954504586, 3.5462990019780616];
const arrivalPosition={
  tunnelIn:{x:28,y:98,size:55},
  tunnelOut:{x:53,y:72,size:27},
  sideline:{x:8,y:96,size:54},
  wait:{x:52,y:90.7,size:53},
  pickup:{x:57.1074,y:90.7,size:53}
};
function setArrivalPhase(phase){room(false);panelOpen(false);
  $('home').dataset.phase=phase;
  for(const id of ['arrivalBoard','arrivalCup','wardrobeToggle'])$(id).disabled=phase!=='field';
}
function coachTransform(position,facing){
  const shift = `translate3d(${position.x}cqw,${position.y*.5625}cqw,0)`;
  const size = position.size/53;
  return `${shift} translate(-50%,-97.014925%) scale(${size*facing},${size})`;
}
function setCoach(position,frame=0,facing=1,clip='walk'){
  const canvas = $('arrivalCoach');
  canvas.style.transform = coachTransform(position,facing);
  paintMotion(canvas,clip,frame);
}
function setArrivalBall(x,y,size){
  const stage=$('arrivalStage');
  $('arrivalBall').style.transform='';
  stage.style.setProperty('--ball-x',x+'%');
  stage.style.setProperty('--ball-y',y+'%');
  stage.style.setProperty('--ball-size',size+'%');
}
function pauseArrival(ms){
  return new Promise(resolve=>window.setTimeout(resolve,ms));
}
function animateArrival(duration,ticket,drawFrame){
  if(RM){if(ticket===arrivalRun)drawFrame(1,0);return Promise.resolve()}
  return new Promise(resolve=>{
    let started;
    const frame=now=>{
      if(ticket!==arrivalRun){resolve();return}
      started??=now;
      const elapsed=now-started;
      const progress=Math.min(1,elapsed/duration);
      drawFrame(progress,elapsed);
      if(progress<1)requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}
function arrivalEase(progress){
  const ramp=.16;
  if(progress<ramp)return progress*progress/(2*ramp*(1-ramp));
  if(progress>1-ramp){
    const remaining=1-progress;
    return 1-remaining*remaining/(2*ramp*(1-ramp));
  }
  return (progress-ramp/2)/(1-ramp);
}
const WALK_FRAMES=24,WALK_IDLE=24,WALK_STRIDE=120; // un cycle = deux pas = 120 unités du canevas du coach
function walkArrival(from,to,duration,ticket,clip='walk'){
  if(clip==='walk'){
    const canvas=$('arrivalCoach'),stage=$('arrivalStage');
    let phase=0,prev=null,steps=0;
    return animateArrival(duration,ticket,progress=>{
      const d=arrivalEase(progress);
      const x=from.x+(to.x-from.x)*d,y=from.y+(to.y-from.y)*d,size=from.size+(to.size-from.size)*d;
      if(prev){
        const sw=stage.clientWidth||1,px=Math.hypot((x-prev.x)*sw/100,(y-prev.y)*sw*.5625/100);
        const ch=canvas.getBoundingClientRect().height||1;
        phase+=px*(536/ch)/WALK_STRIDE;
      }
      prev={x,y};
      const frame=progress>=1?WALK_IDLE:Math.floor(phase*WALK_FRAMES)%WALK_FRAMES;
      setCoach({x,y,size},frame,1,'walk');
      const contact=Math.floor(phase*2+.5);
      if(!RM&&contact>steps&&progress<1){steps=contact;sfx('footstep',W*x/100,.77)}
    });
  }
  let foot=0;
  const frames=MOTION_ATLASES[clip].count-1;
  return animateArrival(duration,ticket,progress=>{
    const distance=arrivalEase(progress);
    const x=from.x+(to.x-from.x)*distance;
    const y=from.y+(to.y-from.y)*distance;
    const size=from.size+(to.size-from.size)*distance;
    setCoach({x,y,size},Math.round(distance*frames),1,clip);
    const beat=Math.floor(distance*1.5);
    if(!RM&&beat>foot){foot=beat;sfx('footstep',W*x/100,.77)}
  });
}
function showHome(){AUTO=false;
 endDraft();
 if(typeof Career!=='undefined')Career.hideForHome();
  if(CUP)return cupReturn();
  if(NET.room)netLeave();
  arrivalRun++;
  running=false;
  if(S)S.paused=false;
  ['stadium','squad','gameHeader','guide','pause','mercy','intro','end'].forEach(id=>$(id).hidden=true);
  $('home').hidden=false;
  document.body.classList.add('home-open');
  window.scrollTo(0,0);
  if(arrivedOnce){motionReady.then(()=>{if(!$('home').hidden)showArrivalField()});updateMatchAudio();return}
  $('titleScreen').hidden=false;
  $('arrivalScreen').hidden=true;
  $('arrivalPlay').hidden=true;
  setArrivalPhase('title');
  $('titleEnter').focus({preventScroll:true});
  updateMatchAudio();
}
function hideHome(){panelOpen(false);
  room(false);releaseUniform();
  arrivalRun++;
  $('home').hidden=true;
  document.body.classList.remove('home-open');
  $('gameHeader').hidden=false;
  $('guide').hidden=true;
  updateMatchAudio();
}
function syncFullBtn(){const on=!!document.fullscreenElement;for(const b of document.querySelectorAll('.full-btn')){b.textContent=on?'⤡':'⛶';b.title=b.ariaLabel=on?'Quitter le plein écran':'Plein écran'}}
document.addEventListener('fullscreenchange',syncFullBtn);
// Plein écran : demandé en entrant dans le stade et gardé ensuite dans tous les modes (Échap ou le bouton ⛶ pour en sortir).
function homeFull(on=!document.fullscreenElement){const d=document.documentElement;
  try{if(on){if(document.fullscreenElement)return;const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?.();Promise.resolve(p).catch(()=>{})}else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
async function enterStadium(){
  if($('home').hidden||$('home').dataset.phase!=='title')return;
  if(!muted){homeAudio=true;ac()}
  homeFull(true);
  const ticket=++arrivalRun;
  setArrivalPhase('loading');
  updateMatchAudio();
  sfx('menu');
  await motionReady;
  if(ticket!==arrivalRun)return;
  const stage=$('arrivalStage');
  stage.dataset.location='entrance';
  delete stage.dataset.carry;
  $('arrivalCaption').textContent='';
  $('arrivalBall').style.visibility='';
  setArrivalBall(...ARRIVAL_BALL);
  setCoach(arrivalPosition.tunnelIn,WALK_IDLE);
  $('titleScreen').hidden=true;
  $('arrivalScreen').hidden=false;
  setArrivalPhase('entrance');
  $('arrivalCaption').textContent='Clique ou appuie sur Échap pour passer';
  await animateArrival(RM?0:45,ticket,()=>{stage.dataset.location='tunnel'});
  await walkArrival(arrivalPosition.tunnelIn,arrivalPosition.tunnelOut,2850,ticket);
  if(ticket!==arrivalRun)return;
  fieldBackdrop();
  stage.dataset.location='field';
  setCoach(arrivalPosition.sideline,WALK_IDLE);
  if(!RM)$('arrivalCoach').animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-out'});
  sfx('menu',W*.10,.53);
  $('arrivalCaption').textContent='Clique ou appuie sur Échap pour passer';
  await walkArrival(arrivalPosition.sideline,arrivalPosition.wait,3000,ticket);
  if(ticket!==arrivalRun)return;
  showArrivalField();
}
// Le terrain d'accueil évolue avec les résultats : tribune vide, puis des supportrices (5 victoires), puis les bannières de la Coupe Sakura (1 coupe gagnée).
const FIELD_IMG=[document.querySelector('img.intro-field').getAttribute('src'),'img/intro/terrain-public.webp','img/intro/terrain-coupe.webp'],FIELD_WINS=5;
const fieldLevel=()=>(cfg.runWins||0)+cfg.duels>=1?2:(cfg.rec?.v||0)+cfg.netWins>=FIELD_WINS?1:0;
const badgeGU=new Image();
function paintCampus(){
 const fg=$('campusArt').getContext('2d'),tun=$('tunnelArt').getContext('2d'),level=fieldLevel();
 fg.clearRect(0,0,1670,941);tun.clearRect(0,0,tun.canvas.width,tun.canvas.height);

 if(level===2&&badgeGU.naturalWidth)patch(fg,1382,550,31,34,.02,.02,.2);

 if(!badgeGU.naturalWidth)return;
 function patch(g,x,y,w,h,a=0,skew=0,shade=.15){
  g.save();g.translate(x,y);g.rotate(a);g.transform(1,0,skew,1,0,0);
  g.shadowColor='#161022af';g.shadowBlur=w*.046;g.shadowOffsetY=w*.035;
  g.drawImage(badgeGU,-w/2,-h/2,w,h);g.shadowColor='transparent';
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(156,65,21,'+shade+')';g.fillRect(-w/2-1,-h/2-1,w+2,h+2);g.restore();
 }
 // Écussons cousus sur les trois maillots du banc.
 patch(fg,423,653,13,15,.22,.21,.23);patch(fg,534,633,14,16,.07,.17,.22);patch(fg,682,669,13,16,-.14,-.27,.23);
 // Fanion sur le mur du tunnel et fanion de l'abri.
 function pennant(g,x,y,w,h,ang){
  g.save();g.translate(x,y);g.transform(1,ang,0,1,0,0);
  g.shadowBlur=6;g.shadowOffsetX=4;g.shadowOffsetY=5;g.shadowColor='#130e17aa';
  g.beginPath();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(w/2,h*.85);g.lineTo(0,h);g.lineTo(-w/2,h*.85);g.closePath();
  const f=g.createLinearGradient(-w/2,0,w/2,0);f.addColorStop(0,'#26202a');f.addColorStop(.28,'#4e3940');f.addColorStop(.58,'#27212b');f.addColorStop(1,'#513a39');
  g.fillStyle=f;g.fill();g.shadowColor='transparent';g.strokeStyle='#c89148';g.lineWidth=2;g.stroke();
  g.fillStyle='#a57138';g.fillRect(-w*.6,-2,w*1.2,5);
  patch(g,0,h*.45,w*.82,w*.92,0,0,.24);g.restore();
 }
 pennant(tun,301,257,76,117,-.21);
 if(level===2){
  // Les fanions et banderoles de championnes sont déjà accrochés à leur support.
  for(const [x,y] of [[140,391],[186,399],[226,405]])patch(fg,x,y,32,36,.04,0,.23);
  patch(fg,1580,549,33,36,.03,-.05,.2);
 }else pennant(fg,159,366,68,99,.17);
}
// Le blason peut arriver avant que mini-jeux.js soit chargé : l'aperçu n'existe pas encore.
badgeGU.onload=()=>{paintCampus();bg=null;if(typeof groundPreviews!=='undefined')delete groundPreviews.ganbare};
badgeGU.src=CLUB.ganbare.logo;

paintCampus();
function fieldBackdrop(){const img=document.querySelector('img.intro-field'),src=FIELD_IMG[fieldLevel()];if(img&&img.getAttribute('src')!==src)img.setAttribute('src',src);paintCampus()}
function fieldNews(){const l=fieldLevel(),seen=cfg.homeLvl||0;if(l<=seen)return null;cfg.homeLvl=l;save();
  return l===2?'La coupe est à vous ! Le club a sorti les bannières.':'Les victoires attirent du monde, la tribune se remplit !'}
function showArrivalField(){
  fieldBackdrop();
  arrivedOnce=true;
  document.querySelector('.chalk-route').style.strokeDashoffset='';
  document.querySelector('.trophy-metal').removeAttribute('style');
  const stage=$('arrivalStage');
  stage.dataset.location='field';delete stage.dataset.carry;
  $('titleScreen').hidden=true;$('arrivalScreen').hidden=false;
  $('arrivalBall').style.visibility='';setArrivalBall(...ARRIVAL_BALL);
  setCoach(arrivalPosition.wait,MOTION_ATLASES.walk.count-1);
  setArrivalPhase('field');
  $('arrivalCaption').textContent=fieldNews()||'Choisis un mode ou ouvre le vestiaire pour changer de tenue.';
  $('arrivalPlay').hidden=false;
  $('arrivalPlay').focus({preventScroll:true});
}
function skipArrival(){
  if($('home').dataset.phase!=='entrance')return;
  arrivalRun++;
  $('arrivalCoach').getAnimations?.().forEach(a=>a.finish());
  showArrivalField();
}
async function pickUpBall(){
  if($('home').dataset.phase!=='field')return;
  const ticket=++arrivalRun;
  setArrivalPhase('pickup');
  $('arrivalPlay').hidden=true;
  $('arrivalCaption').textContent='';
  await walkArrival(arrivalPosition.wait,arrivalPosition.pickup,360,ticket,'step');
  if(ticket!==arrivalRun)return;
  const stage=$('arrivalStage'),canvas=$('arrivalCoach'),ball=$('arrivalBall');
  const frames=MOTION_ATLASES.pickup.count-1;
  ball.style.visibility='hidden';
  let grabbed=false;
  await animateArrival(1300,ticket,progress=>{
    paintMotion(canvas,'pickup',Math.round(progress*frames));
    if(!grabbed && progress>=0.45){
      grabbed=true;
      stage.dataset.carry='true';
      sfx('pick-up',W*ARRIVAL_BALL[0]/100);
    }
  });
  await pauseArrival(RM?110:200);
  if(ticket!==arrivalRun)return;
  openFieldMode('club');
}
function openFieldMode(mode){
  endDraft();
  duelPage=mode==='duel';if(duelPage)mode='club';
  clubStep='teams';
  swapSel=null;
  if(cfg.mode!==mode)switchSquad(()=>{cfg.mode=mode});
  toSquad();
  window.scrollTo(0,0);
  $('squadTitle').focus({preventScroll:true});
}
async function visitFieldProp(mode){
  if($('home').hidden||$('home').dataset.phase!=='field')return;
  const ticket=++arrivalRun;
  const board=mode==='draft';
  const position=board?{x:65,y:78,size:43}:{x:80,y:87,size:48};
  const detail=document.querySelector(board?'.chalk-route':'.trophy-metal');
  setArrivalPhase('visit');
  $('arrivalPlay').hidden=true;
  $('arrivalCaption').textContent=board?'L’entraîneuse prépare la composition.':'L’entraîneuse rejoint les coupes.';
  await walkArrival(arrivalPosition.wait,position,board?1620:2370,ticket);
  if(ticket!==arrivalRun)return;
  sfx('menu',W*position.x/100,.65);
  await animateArrival(board?840:900,ticket,p=>{
    if(board)detail.style.strokeDashoffset=String(1-p);
    else{
      const lift=Math.sin(Math.PI*p);
      detail.style.transform='translateY('+(-9*lift)+'px) rotate('+(-4*lift)+'deg)';
      detail.style.filter='brightness('+(1+.32*lift)+')';
    }
  });
  if(ticket!==arrivalRun)return;
  openFieldMode(mode);
}
function setupHome(){
  $('titleEnter').addEventListener('click',enterStadium);
  for(const b of document.querySelectorAll('.full-btn'))b.addEventListener('click',()=>homeFull());
  $('arrivalPlay').addEventListener('click',pickUpBall);
  $('arrivalBoard').addEventListener('click',()=>visitFieldProp('draft'));
  $('arrivalCup').addEventListener('click',()=>visitFieldProp('run'));
  $('arrivalCareer').addEventListener('click',()=>{if($('home').dataset.phase!=='field')return;sfx('menu');Career.open()});
  $('arrivalStage').addEventListener('click',e=>{if(e.target.closest('#arrivalPlay'))return;skipArrival()});
  $('gameHome').addEventListener('click',showHome);
  addEventListener('keydown',event=>{
    if($('home').hidden||event.repeat)return;
    const phase=$('home').dataset.phase;
    if(event.key==='Enter'&&phase==='title'){
      event.preventDefault();enterStadium();
    }else if(event.key==='Escape'&&phase==='entrance'){
      event.preventDefault();skipArrival();
    }
  });
  document.body.classList.add('home-open');
}


function endAudition(){
 if(mix)mix.preview=0;
 $('audition').textContent='Écouter les tribunes';$('audition').setAttribute('aria-pressed','false')
}
function panelOpen(open){
 if(open)room(false);
 $('soundPanel').hidden=!open;
 $('soundDesk').setAttribute('aria-expanded',String(open));
 if(!open&&mix?.preview){endAudition();updateMatchAudio()}
}
$('soundDesk').onclick=()=>panelOpen($('soundPanel').hidden);
$('mixClose').onclick=()=>{panelOpen(false);$('soundDesk').focus({preventScroll:true})};
$('mixMute').onclick=toggleSound;
$('audition').onclick=()=>{
 if(mix?.preview){endAudition();updateMatchAudio();return}
 if(muted)return;
 ac();if(!mix)return;
 mix.preview=AC.currentTime+7.5;
 $('audition').textContent='Arrêter l’écoute';$('audition').setAttribute('aria-pressed','true');
 updateMatchAudio()
};
for(const id of ['musicVol','standsVol','fxVol']){
 const input=$(id);
 input.value=Math.round(volumeRatio(id)*80);
 input.nextElementSibling.value=input.value;
 input.oninput=()=>{
   cfg[id]=Number(input.value);
   input.nextElementSibling.value=input.value;
   updateSliders()
 };
 input.onchange=()=>{save();if(id==='fxVol')sfx('pass',W*.5,.85)}
}
document.addEventListener('pointerdown',e=>{
 if(!$('soundPanel').hidden&&!e.target.closest('#soundPanel,#soundDesk'))panelOpen(false)
});
document.addEventListener('keydown',e=>{
 if(!$('soundPanel').hidden&&e.key==='Escape'){panelOpen(false);$('soundDesk').focus({preventScroll:true})}
});
function paintS(){
  const button=$('hS');
  $('soundDesk').classList.toggle('muted',muted);
  $('mixMute').textContent=muted?'Réactiver le son':'Couper le son';
  $('mixMute').setAttribute('aria-pressed',String(muted));
  $('audition').disabled=muted;
  button.setAttribute('aria-pressed',String(muted));
  button.title=muted?'Rétablir le son (M)':'Couper le son (M)';
}
function toggleSound(){
  muted=!muted;cfg.sound=!muted;save();
  if(!muted){if(!$('home').hidden)homeAudio=true;ac()}
  if(mix)mixSlider(mix.master,muted||document.hidden?0:.78,.022);
  paintS();updateMatchAudio();
}
$('hS').addEventListener('click',toggleSound);paintS();
$('hQ').addEventListener('click',toSquad);
$('mStop').addEventListener('click',()=>{$('mercy').hidden=true;S.paused=false;endMatch()});
$('mGo').addEventListener('click',()=>{$('mercy').hidden=true;S.paused=false});
