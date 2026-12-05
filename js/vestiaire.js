// ---------- vestiaire UI ----------
const SL=['Vitesse','Frappe','Passe','Tacle','Contrôle','Endur.'],GL=['Réflexes','Placement','Relance'];
function miniFace(id) {
  return `<img class="mini-face" alt="" width="160" height="160" src="${miniFaceData[id]}">`;
}
function cardHTML(d){const on=cfg.sq.includes(d.id),L=d.gk?GL:SL,tr=TRAIT[d.tr],c=cost(d.id),signature=SIGNATURE[d.id];
  const tag=homeView==='collection'?'article':'button';
  return `<${tag} class="pc t-${d.t}" data-id="${d.id}"${tag==='button'?` aria-pressed="${on}"`:''}><span class="pv"><canvas data-p="${d.id}" aria-hidden="true"></canvas>${miniFace(d.id)}<span class="rib">${TIER[d.t].n}</span><span class="cost"><b>${c}</b><small>pt${c>1?'s':''}</small></span></span>
  <span class="nmb"><i>${d.gk?'Gardienne':'Joueuse'}</i><span>${esc(d.n)}</span></span>
  <span class="st">${d.st.map((v,i)=>`<span class="sb"><em${i===1&&signature?` title="${signature.label}" style="--shot-accent:linear-gradient(140deg,${signature.edge},#392549)"`:''}>${L[i]}</em><div><strong style="color:${GC[grade(v)]}">${grade(v)}</strong><small>${v*100}</small></div></span>`).join('')}</span>
  <span class="tr">${tr?`<b>${tr[0]}</b>${tr[1]}`:'Pas de capacité spéciale, mais plein de bonne volonté.'}</span>${SKILLS[d.id]?`<span class="skl"><b>${SKILLS[d.id].n}</b>${SKILLS[d.id].d}</span>`:''}<span class="qt">« ${esc(d.line)} »</span></${tag}>`}
function renderGrid(){const f=cfg.f,club=cfg.mode==='club',list=(club?CLUB[cfg.club].ids.map(id=>DB[id]):Object.values(DB).filter(d=>f==='all'||(f==='G'?d.gk:!d.gk&&d.t===f))).sort((a,b)=>cost(b.id)-cost(a.id)||(a.gk-b.gk));
  cardPortraitResize.disconnect();
  $('grid').innerHTML=list.map(cardHTML).join('');
  $('grid').querySelectorAll('canvas[data-p]').forEach(canvas => {
    paintP(canvas, canvas.dataset.p);
    cardPortraitResize.observe(canvas);
  });
  $('fSeg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f)));$('fSeg').hidden=cfg.mode!=='draft'}
function renderSquad(){const tot=cfg.sq.reduce((s,id)=>s+cost(id),0),g=cfg.sq.filter(id=>DB[id].gk).length,f=cfg.sq.length-g,ln=lineup(cfg.sq);
  $('bud').textContent=tot;$('budBar').style.width=Math.min(100,tot/BUDGET*100)+'%';$('budget').classList.toggle('over',tot>BUDGET);
  const order=ln||[...cfg.sq.filter(id=>DB[id].gk),...cfg.sq.filter(id=>!DB[id].gk)],lab=ln?['Gardienne','Défenseuse','Milieu','Milieu','Attaquante']:null;
  let html='';for(let i=0;i<5;i++){const id=order[i];html+=id?`<div class="slot full">${miniFace(id)}<div><small>${lab?lab[i]:DB[id].gk?'Gardienne':'Joueuse'} · ${TIER[DB[id].t].n}</small><b>${esc(DB[id].n)}</b></div><button class="x" data-rm="${id}" aria-label="Retirer ${esc(DB[id].n)}">×</button></div>`:`<div class="slot"><small>${i===0&&!g?'Gardienne à choisir':'Place libre'}</small></div>`}
  $('slots').innerHTML=html;
  const why=squadProblem(cfg.sq,cfg.mode==='club'?cfg.club:null);renderMode();
  $('why').textContent=why;const club=cfg.mode==='club';$('play').hidden=club;$('playClub').hidden=!club;
  $('play').disabled=!!squadProblem(cfg.sqs.draft||[],null);$('playClub').disabled=!!squadProblem(cfg.sqs[cfg.club]||[],cfg.club)}
function toggle(id){const d=DB[id],i=cfg.sq.indexOf(id);
  if(i>=0)cfg.sq.splice(i,1);
  else if(d.gk){cfg.sq=cfg.sq.filter(x=>!DB[x].gk);cfg.sq.push(id)}
  else{const f=cfg.sq.filter(x=>!DB[x].gk);if(f.length>=4){cfg.sq.splice(cfg.sq.indexOf(f[f.length-1]),1)}cfg.sq.push(id)}
  cfg.sqs[sqKey()]=[...cfg.sq];save();renderSquad();$('grid').querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',String(cfg.sq.includes(b.dataset.id))))}
let S_STARS=[0,0];
// ----- modes : draft libre / équipes -----
// Mode Équipes, comme un « match amical » de jeu de foot : 1) on choisit son équipe et l'adversaire, 2) on ajuste ses titulaires.
let clubStep='teams',swapSel=null;
const r99=v=>Math.max(1,Math.min(99,Math.round(v*10)));
// Notes ATT / MIL / DÉF des 5 meilleures (statistiques sur 10 ramenées sur 99).
function clubRatings(id){const[g,d,m1,m2,a]=best5(id).map(x=>DB[x].st);
  return{att:r99((a[1]+a[0]+a[4])/3*.6+(m1[1]+m2[1])/2*.4),mil:r99((m1[2]+m1[4]+m1[5]+m2[2]+m2[4]+m2[5])/6),def:r99((d[3]+d[0]+d[5])/3*.6+(g[0]+g[1])/2*.4)}}
const initials=n=>n.split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase();
// Écusson maison (aucun logo réel) aux couleurs de l'équipe.
const crest=c=>c.logo?`<img class="crest logo" src="${c.logo}" alt="">`:`<svg class="crest" viewBox="0 0 100 116" aria-hidden="true"><path d="M50 3 92 16v38c0 30-19 50-42 59C27 104 8 84 8 54V16Z" fill="${c.col}" stroke="${c.ink||'#fff'}" stroke-width="5"/>
  <path d="M8 44h84v18H8z" fill="${c.dk}" opacity=".85"/><text x="50" y="58" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="M PLUS Rounded 1c,sans-serif">${initials(c.name)}</text>
  <text x="50" y="36" text-anchor="middle" font-size="22" fill="#fff">${c.emb||'★'}</text><text x="50" y="92" text-anchor="middle" font-size="18" fill="${c.ink||'#fff'}" opacity=".9">${c.emb2||''}</text></svg>`;
// Réduit la police d'un nom de club trop long pour qu'il tienne sur une ligne.
function fitTeamNames(){for(const el of document.querySelectorAll('#clubUI .tn')){el.style.fontSize='';let f=parseFloat(getComputedStyle(el).fontSize);while(el.scrollWidth>el.clientWidth+1&&f>12){f-=1;el.style.fontSize=f+'px'}}}
addEventListener('resize',()=>{if(!$('clubUI').hidden)fitTeamNames()});
function teamCard(side){const id=side==='me'?cfg.club:cfg.vs,c=CLUB[id],st=starsOf(best5(id)),rt=clubRatings(id);
  return `<div class="tpanel"><h4>${side==='me'?'Toi':'Adversaire · IA'}</h4>
  <div class="tcard${c.ink?' light':''}" style="--cc:${c.cg?c.cg[0]:c.col};--cd:${c.cg?c.cg[1]:c.dk};color:${c.ink||'#fff'}"><button class="tarr" data-side="${side}" data-dir="-1" aria-label="Équipe précédente">◀</button>
  <div class="tbody"><span class="tn">${esc(c.name)}</span>${crest(c)}<span class="ts" title="${String(st).replace('.',',')} étoiles">${starTxt(st)}<i>${'★'.repeat(5-Math.ceil(st))}</i></span>
  <span class="tr3"><span><small>ATT</small>${rt.att}</span><span><small>MIL</small>${rt.mil}</span><span><small>DÉF</small>${rt.def}</span></span>
  <span class="kits">${['home','away'].map(k=>{const L=lookOf(id,0,k);return `<button class="kit" data-side="${side}" data-kit="${k}" aria-pressed="${(side==='me'?cfg.kitMe:cfg.kitVs)===k}" style="--k:${L.col};--kd:${L.dk}"><i></i>${k==='home'?'Domicile':'Extérieur'}</button>`}).join('')}</span></div>
  <button class="tarr" data-side="${side}" data-dir="1" aria-label="Équipe suivante">▶</button></div><p class="tt">${esc(c.tag)} · ${c.ids.length} joueuses</p></div>`}
const ROLES=['Gardienne','Défenseuse','Milieu','Milieu','Attaquante'];
function pCard(id,role,sel){const d=DB[id];return `<button class="pick t-${d.t}${sel?' sel':''}" data-pid="${id}">${miniFace(id)}<span><small>${role} · ${TIER[d.t].n}</small><b>${esc(d.n)}</b></span></button>`}
function renderClub(){
  const c=CLUB[cfg.club],ln=lineup(cfg.sq)||best5(cfg.club),bench=c.ids.filter(id=>!ln.includes(id));
  if(clubStep==='teams'){$('clubUI').innerHTML=`<div class="tsel">${teamCard('me')}<span class="tvs">VS</span>${teamCard('vs')}</div>
    <p class="kitprev">${(()=>{const r=resolveKits(lookOf(cfg.club,0,cfg.kitMe),lookOf(cfg.vs,1,cfg.kitVs),cfg.club,cfg.vs);return r[2]==null?'':r[2]===2?'Couleurs trop proches : les deux équipes changeront de maillot.':`Couleurs trop proches : ${r[2]===0?'tu joueras':"l'adversaire jouera"} en maillot ${(r[2]===0?r[0]:r[1]).kit==='away'?'extérieur':'domicile'}.`})()}</p>
    <div class="tact"><button class="ghost tplayers" id="toPlayers" type="button">Modifier les titulaires</button></div>`;fitTeamNames();return}
  $('clubUI').innerHTML=`<div class="pstep" style="--cc:${c.ink?c.dk:c.col};--cd:${c.dk}"><div class="ph"><button class="ghost" id="backTeams" type="button">← Équipes</button>
    <h3>${crest(c)}<span>${esc(c.name)}<em>${starTxt(starsOf(ln))}</em></span></h3></div>
    <p class="hint">Tes titulaires sont prêtes. Pour changer, touche une titulaire puis une remplaçante (gardienne avec gardienne).</p>
    <h4>Titulaires</h4><div class="pstart">${ln.map((id,i)=>pCard(id,ROLES[i],swapSel===id)).join('')}</div>
    <h4>Remplaçantes</h4><div class="pbench">${bench.length?bench.map(id=>pCard(id,DB[id].gk?'Gardienne':'Joueuse',swapSel===id)).join(''):'<p class="hint">Personne sur le banc.</p>'}</div></div>`}
// Titulaires par défaut : les 5 meilleures, gardées ensuite pour chaque équipe.
function ensureStarters(){if(squadProblem(cfg.sq,cfg.club)){cfg.sq=[...best5(cfg.club)];cfg.sqs[cfg.club]=[...cfg.sq];save()}}
const modeNames={club:'Match rapide',draft:'Draft libre',run:'Tournoi'};
function renderMode(){
  const club=cfg.mode==='club',players=club&&clubStep==='players',run=cfg.mode==='run';
  $('runUI').hidden=!run;
  $('budget').hidden=club;$('clubUI').hidden=!club;$('slots').hidden=club;$('grid').hidden=club;if(club)$('fSeg').hidden=true;$('opts').hidden=false;
  $('squadNote').textContent=!club?'Une gardienne et quatre joueuses de champ. Les postes se placent tout seuls : la meilleure tacleuse en défense, la meilleure frappeuse en pointe.':
    players?'Les postes se placent tout seuls selon les qualités de chacune.':"Choisis ton équipe et celle d'en face avec les flèches, puis lance le match : les 5 meilleures sont titulaires. La force est notée sur ces 5 joueuses.";
  if(club){if(squadProblem(cfg.sq,cfg.club))ensureStarters();renderClub()}
  if(run){$('budget').hidden=true;$('slots').hidden=true;$('grid').hidden=true;$('fSeg').hidden=true;$('opts').hidden=true;$('clubUI').hidden=true;
    $('squadNote').textContent='Mode tournoi : emmène Ganbare United le plus loin possible. Une défaite et la partie s\'arrête.';if(typeof renderRun==='function')renderRun()}
}
function switchSquad(fn){cfg.sqs[sqKey()]=[...cfg.sq];fn();cfg.sq=[...(cfg.sqs[sqKey()]||[])];if(cfg.mode==='club')ensureStarters();swapSel=null;save();renderGrid();renderSquad()}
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
function recTxt(){const r=cfg.rec,t=`Ton bilan sur ce navigateur : ${r.v} victoire${r.v>1?'s':''}, ${r.n} nul${r.n>1?'s':''}, ${r.d} défaite${r.d>1?'s':''} · record de style ${cfg.bestStyle}`;$('rec').textContent=t;$('rec2').textContent=t}

// Le mode est donné par le bouton : « Au match » du draft et « Au match » des équipes ne partagent rien.
let LAST_MODE='draft',MINE=null;
function showIntro(mode=LAST_MODE){
  if(NET.gone)return netGone(NET.goneMsg);
  LAST_MODE=mode;
  hideHome();
  if(NET.on){matchRules={difficulty:'mp',length:NET.len};diff=DIFF.mp;OPP=NET.opp;MINE=NET.mine;setLooks(NET.myClub,NET.oppClub,NET.role==='guest'?1:0,NET.myKit,NET.oppKit)}
  else{matchRules={difficulty:cfg.d,length:cfg.len};diff=DIFF[matchRules.difficulty]||DIFF.normal;
    if(mode==='run'&&cfg.run){const st=RUN_STAGES[cfg.run.stage];matchRules.difficulty=runDiff();diff=DIFF[runDiff()];MINE=runLineup();OPP=st.ids();setLooks('ganbare',st.club,0,'home','home')}
    else if(mode==='club'){MINE=lineup(cfg.sqs[cfg.club]||[])||best5(cfg.club);OPP=best5(cfg.vs);setLooks(cfg.club,cfg.vs,0,cfg.kitMe,cfg.kitVs)}
    else{MINE=lineup(cfg.sqs.draft||[]);OPP=aiSquad(diff.bud,cfg.sqs.draft||[]);setLooks(null,null)}}
  const mine=MINE;
  S_STARS=[starsOf(mine),starsOf(OPP)];
  const logoOf=t=>{const c=CLUBS.find(x=>x.name===TEAM[t].name);return c&&c.logo?`<img class="vslogo" src="${c.logo}" alt="">`:''};
  const col=(ids,t)=>`<div>${logoOf(t)}<h3 style="color:${tcolDark(t)}">${TEAM[t].name}</h3><p class="vstar" title="${String(S_STARS[t]).replace('.',',')} étoiles sur 5">${starTxt(S_STARS[t])}</p><ol>${ids.map((id,i)=>`<li class="t-${DB[id].t}">${miniFace(id)}<span>${esc(DB[id].n)} <small class="player-role"><span class="rib">${TIER[DB[id].t].n}</span> · ${['G','D','M','M','A'][i]}</small></span></li>`).join('')}</ol></div>`;
  const gap=S_STARS[0]-S_STARS[1],weak=gap<0?0:1;
  $('vs').innerHTML=col(mine,0)+'<span class="v">VS</span>'+col(OPP,1);
  $('kitNote').hidden=!KIT_NOTE;$('kitNote').textContent=KIT_NOTE;
  $('udog').hidden=Math.abs(gap)<UNDERDOG_GAP;$('udog').textContent=Math.abs(gap)>=UNDERDOG_GAP?`Underdog : ${TEAM[weak].name} ${vb(weak,'part','partent')} avec ${String(Math.abs(gap)).replace('.',',')} étoile${Math.abs(gap)>1?'s':''} de retard.`:'';
  $('squad').hidden=true;$('stadium').hidden=false;S=null;resize();newMatch();running=false;updateMatchAudio();['end','pause','mercy','netov'].forEach(i=>$(i).hidden=true);$('intro').hidden=false;if(NET.on)netIntro();else netIntroOff();if(mode==='run'&&cfg.run){$('introTitle').textContent='Coupe Sakura · '+RUN_STAGES[cfg.run.stage].name;$('toSquad').textContent='Retour au tournoi'}}
function start(){if(NET.role==='guest'||NET.gone)return;ac();$('intro').hidden=true;charge=0;mouse.down=false;newMatch();running=true;if(NET.role==='host')netStartHost();updateMatchAudio()}
function toSquad(){if(NET.room)netLeave();running=false;hideHome();updateMatchAudio();
  homeView='team';$('squad').dataset.view=homeView;$('squadTitle').textContent=modeNames[cfg.mode];$('squadNote').hidden=false;if(S)S.paused=false;['end','pause','mercy','intro'].forEach(i=>$(i).hidden=true);$('stadium').hidden=true;$('squad').hidden=false;renderSquad();renderGrid();recTxt()}
$('play').addEventListener('click',()=>{ac();showIntro('draft')});$('playClub').addEventListener('click',()=>{ac();showIntro('club')});$('kick').addEventListener('click',start);
$('again').addEventListener('click',()=>{if(NET.role==='guest')return;showIntro()});$('toSquad').addEventListener('click',toSquad);
$('resume').addEventListener('click',togglePause);
const bp=$('bPass');bp.addEventListener('pointerdown',e=>{rDown=performance.now();e.preventDefault()});['pointerup','pointercancel'].forEach(t=>bp.addEventListener(t,relP));
const bt=$('bShot');bt.addEventListener('pointerdown',e=>{if(!running)return;mouse.down=true;charge=0;bt.classList.add('on');e.preventDefault()});
['pointerup','pointercancel','pointerleave'].forEach(t=>bt.addEventListener(t,()=>{if(mouse.down){mouse.down=false;shootReq=running&&t==='pointerup'?'touch':false;if(!shootReq)charge=0}bt.classList.remove('on')}));
$('bSwitch').addEventListener('click',manualSwitch);
const spb=$('bSpr');spb.addEventListener('pointerdown',e=>{tSprint=true;spb.classList.add('on');e.preventDefault()});
['pointerup','pointercancel','pointerleave'].forEach(t=>spb.addEventListener(t,()=>{tSprint=false;spb.classList.remove('on')}));
const FORM={off:[[10,10],[19,5],[19,15],[25,10]],eq:[[7,10],[14,5],[14,15],[21,10]],def:[[5,10],[10,5],[10,15],[17,10]]};
function paintTac(){$('tacN').textContent=TN[cfg.tac];$('tacDots').innerHTML=FORM[cfg.tac].map(([x,y])=>`<circle cx="${x+2}" cy="${y}" r="1.8"/>`).join('')+'<circle cx="2.5" cy="10" r="1.8" fill="#9b5cff"/>'}
$('tac').addEventListener('click',()=>{const o=['off','eq','def'];cfg.tac=o[(o.indexOf(cfg.tac)+1)%3];save();paintTac()});paintTac();
$('hP').addEventListener('click',()=>{if(running)togglePause()});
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
let homeAudio=false,homeView='team',arrivalRun=0,arrivedOnce=false;
function paintMotion(canvas,name,frame){
  const atlas=MOTION_ATLASES[name];
  if(atlas.order)frame=atlas.order[frame];
  const key=name+':'+frame;
  if(renderedMotion.get(canvas)===key)return;
  const {width,height,cols,sheetSize,sheets}=atlas;
  const tile=sheets[Math.floor(frame/sheetSize)];
  const {image,w,h,x,y}=tile;
  if(!image?.width)return;
  const cell=frame%sheetSize;
  const context=canvas.getContext('2d');
  context.globalCompositeOperation='copy';
  context.drawImage(image,(cell%cols)*w,Math.floor(cell/cols)*h,w,h,x,y,w,h);
  renderedMotion.set(canvas,key);
}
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
function setArrivalPhase(phase){
  $('home').dataset.phase=phase;
  for(const id of ['arrivalBoard','arrivalCup'])$(id).disabled=phase!=='field';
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
function showHome(){
  if(NET.room)netLeave();
  arrivalRun++;
  running=false;
  if(S)S.paused=false;
  ['stadium','squad','gameHeader','help','pause','mercy','intro','end'].forEach(id=>$(id).hidden=true);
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
function hideHome(){
  arrivalRun++;
  $('home').hidden=true;
  document.body.classList.remove('home-open');
  $('gameHeader').hidden=false;
  $('help').hidden=false;
  updateMatchAudio();
}
function syncFullBtn(){const on=!!document.fullscreenElement;for(const b of document.querySelectorAll('.full-btn')){b.textContent=on?'⤡':'⛶';b.title=b.ariaLabel=on?'Quitter le plein écran':'Plein écran'}}
document.addEventListener('fullscreenchange',syncFullBtn);
// Plein écran : demandé en entrant dans le stade et gardé ensuite dans tous les modes (Échap ou le bouton ⛶ pour en sortir).
function homeFull(on=!document.fullscreenElement){const d=document.documentElement;
  try{if(on){if(document.fullscreenElement)return;const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?.();Promise.resolve(p).catch(()=>{})}else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
async function enterStadium(){
  if($('home').hidden||$('home').dataset.phase!=='title')return;
  homeFull(true);
  const ticket=++arrivalRun;
  setArrivalPhase('loading');
  if(!muted){homeAudio=true;ac();updateMatchAudio()}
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
// Le terrain d'accueil évolue avec les résultats : tribunes vides, puis des supportrices (5 victoires), puis les bannières de la Coupe Sakura (1 coupe gagnée).
const FIELD_IMG=['img/intro/terrain.webp','img/intro/terrain-public.webp','img/intro/terrain-coupe.webp'],FIELD_WINS=5;
const fieldLevel=()=>(cfg.runWins||0)>=1?2:(cfg.rec?.v||0)>=FIELD_WINS?1:0;
function fieldBackdrop(){const img=document.querySelector('.intro-field'),src=FIELD_IMG[fieldLevel()];if(img&&img.getAttribute('src')!==src)img.setAttribute('src',src)}
function fieldNews(){const l=fieldLevel(),seen=cfg.homeLvl||0;if(l<=seen)return null;cfg.homeLvl=l;save();
  return l===2?'La Coupe Sakura est à vous : le club a sorti les bannières !':'Les victoires attirent du monde : les tribunes se remplissent !'}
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
  $('arrivalCaption').textContent=fieldNews()||'Choisis ton mode sur le terrain.';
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
  $('arrivalCaption').textContent=board?'L’entraîneuse prépare la composition.':'L’entraîneuse rejoint la Coupe Sakura.';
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

function paintS(){
  const button=$('hS');
  button.setAttribute('aria-pressed',String(muted));
  button.title=muted?'Rétablir le son (M)':'Couper le son (M)';
}
function toggleSound(){
  muted=!muted;cfg.sound=!muted;save();
  if(!muted){if(!$('home').hidden)homeAudio=true;ac()}
  if(mix)mix.master.gain.setTargetAtTime(muted?0:.78,AC.currentTime,.028);
  paintS();updateMatchAudio();
}
$('hS').addEventListener('click',toggleSound);paintS();
$('hQ').addEventListener('click',toSquad);
$('mStop').addEventListener('click',()=>{$('mercy').hidden=true;S.paused=false;endMatch()});
$('mGo').addEventListener('click',()=>{$('mercy').hidden=true;S.paused=false});
