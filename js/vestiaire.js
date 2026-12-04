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
  $('fSeg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===f)));$('fSeg').hidden=club}
function renderSquad(){const tot=cfg.sq.reduce((s,id)=>s+cost(id),0),g=cfg.sq.filter(id=>DB[id].gk).length,f=cfg.sq.length-g,ln=lineup(cfg.sq);
  $('bud').textContent=tot;$('budBar').style.width=Math.min(100,tot/BUDGET*100)+'%';$('budget').classList.toggle('over',tot>BUDGET);
  const order=ln||[...cfg.sq.filter(id=>DB[id].gk),...cfg.sq.filter(id=>!DB[id].gk)],lab=ln?['Gardienne','Défenseuse','Milieu','Milieu','Attaquante']:null;
  let html='';for(let i=0;i<5;i++){const id=order[i];html+=id?`<div class="slot full">${miniFace(id)}<div><small>${lab?lab[i]:DB[id].gk?'Gardienne':'Joueuse'} · ${TIER[DB[id].t].n}</small><b>${esc(DB[id].n)}</b></div><button class="x" data-rm="${id}" aria-label="Retirer ${esc(DB[id].n)}">×</button></div>`:`<div class="slot"><small>${i===0&&!g?'Gardienne à choisir':'Place libre'}</small></div>`}
  $('slots').innerHTML=html;
  const why=squadProblem(cfg.sq,cfg.mode==='club'?cfg.club:null);renderMode();
  $('why').textContent=why;$('play').disabled=!!why}
function toggle(id){const d=DB[id],i=cfg.sq.indexOf(id);
  if(i>=0)cfg.sq.splice(i,1);
  else if(d.gk){cfg.sq=cfg.sq.filter(x=>!DB[x].gk);cfg.sq.push(id)}
  else{const f=cfg.sq.filter(x=>!DB[x].gk);if(f.length>=4){cfg.sq.splice(cfg.sq.indexOf(f[f.length-1]),1)}cfg.sq.push(id)}
  cfg.sqs[sqKey()]=[...cfg.sq];save();renderSquad();$('grid').querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',String(cfg.sq.includes(b.dataset.id))))}
let S_STARS=[0,0];
// ----- modes : draft libre / équipes -----
function clubCard(c){const b5=best5(c.id),st=starsOf(b5),on=cfg.club===c.id;
  return `<button class="clubc" data-club="${c.id}" aria-pressed="${on}" style="--cc:${c.col};--cd:${c.dk}"><span class="cn">${esc(c.name)}</span><span class="ct">${esc(c.tag)}</span>
  <span class="cs" title="${String(st).replace('.',',')} étoiles (5 meilleures)">${starTxt(st)}</span><span class="cf">${c.ids.map(id=>miniFace(id)).join('')}</span></button>`}
function renderMode(){
  const club=cfg.mode==='club';
  $('mSeg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===cfg.mode)));
  $('budget').hidden=club;$('starbox').hidden=!club;$('clubs').hidden=!club;$('vsSeg').hidden=!club;
  $('squadNote').textContent=club?`Choisis ton équipe, puis tes 5 titulaires dans son effectif : une gardienne et quatre joueuses. Pas de budget, la force de l'équipe fait le reste.`:'Une gardienne et quatre joueuses de champ. Les postes se placent tout seuls : la meilleure tacleuse en défense, la meilleure frappeuse en pointe.';
  if(club){const ln=lineup(cfg.sq);$('starNow').textContent=ln?starTxt(starsOf(ln)):'—';
    $('clubs').innerHTML=CLUBS.map(clubCard).join('');
    $('vsSeg').innerHTML='<span>Équipe adverse</span>'+CLUBS.map(c=>`<button data-v="${c.id}" aria-pressed="${cfg.vs===c.id}">${esc(c.name)} ${starTxt(starsOf(best5(c.id)))}</button>`).join('')}
}
function switchSquad(fn){cfg.sqs[sqKey()]=[...cfg.sq];fn();cfg.sq=[...(cfg.sqs[sqKey()]||[])];save();renderGrid();renderSquad()}
$('mSeg').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b&&b.dataset.m!==cfg.mode)switchSquad(()=>cfg.mode=b.dataset.m)});
$('clubs').addEventListener('click',e=>{const b=e.target.closest('[data-club]');if(b&&b.dataset.club!==cfg.club)switchSquad(()=>cfg.club=b.dataset.club)});
$('vsSeg').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b){cfg.vs=b.dataset.v;save();renderMode()}});
$('grid').addEventListener('click',e=>{const b=e.target.closest('button.pc');if(b)toggle(b.dataset.id)});
$('slots').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b)toggle(b.dataset.rm)});
$('fSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg.f=b.dataset.f;save();renderGrid()});
function seg(id,attr,key){const el=$(id),paint=()=>el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]==String(cfg[key]))));
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cfg[key]=attr==='l'?+b.dataset.l:b.dataset.d;save();paint()});paint()}
seg('dSeg','d','d');seg('lSeg','l','len');
function recTxt(){const r=cfg.rec,t=`Ton bilan sur ce navigateur : ${r.v} victoire${r.v>1?'s':''}, ${r.n} nul${r.n>1?'s':''}, ${r.d} défaite${r.d>1?'s':''} · record de style ${cfg.bestStyle}`;$('rec').textContent=t;$('rec2').textContent=t}

function showIntro(){
  if(NET.gone)return netGone(NET.goneMsg);
  hideHome();
  if(NET.on){matchRules={difficulty:'mp',length:NET.len};diff=DIFF.mp;OPP=NET.opp;setLooks(NET.myClub,NET.oppClub,NET.role==='guest'?1:0)}
  else{matchRules={difficulty:cfg.d,length:cfg.len};diff=DIFF[matchRules.difficulty]||DIFF.normal;
    if(cfg.mode==='club'){OPP=best5(cfg.vs);setLooks(cfg.club,cfg.vs)}else{OPP=aiSquad(diff.bud,cfg.sq);setLooks(null,null)}}
  const mine=NET.on?NET.mine:lineup(cfg.sq);
  S_STARS=[starsOf(mine),starsOf(OPP)];
  const col=(ids,t)=>`<div><h3 style="color:${TEAM[t].col}">${TEAM[t].name}</h3><p class="vstar" title="${String(S_STARS[t]).replace('.',',')} étoiles sur 5">${starTxt(S_STARS[t])}</p><ol>${ids.map((id,i)=>`<li class="t-${DB[id].t}">${miniFace(id)}<span>${esc(DB[id].n)} <small class="player-role"><span class="rib">${TIER[DB[id].t].n}</span> · ${['G','D','M','M','A'][i]}</small></span></li>`).join('')}</ol></div>`;
  const gap=S_STARS[0]-S_STARS[1],weak=gap<0?0:1;
  $('vs').innerHTML=col(mine,0)+'<span class="v">VS</span>'+col(OPP,1);
  $('udog').hidden=Math.abs(gap)<1;$('udog').textContent=Math.abs(gap)>=1?`Underdog : ${TEAM[weak].name} ${vb(weak,'part','partent')} avec ${String(Math.abs(gap)).replace('.',',')} étoile${Math.abs(gap)>1?'s':''} de retard.`:'';
  $('squad').hidden=true;$('stadium').hidden=false;S=null;resize();newMatch();running=false;updateMatchAudio();['end','pause','mercy','netov'].forEach(i=>$(i).hidden=true);$('intro').hidden=false;if(NET.on)netIntro();else netIntroOff()}
function start(){if(NET.role==='guest'||NET.gone)return;ac();$('intro').hidden=true;charge=0;mouse.down=false;newMatch();running=true;if(NET.role==='host')netStartHost();updateMatchAudio()}
function toSquad(){leaveFull();if(NET.room)netLeave();running=false;hideHome();updateMatchAudio();
  homeView='team';$('squad').dataset.view=homeView;$('squadTitle').textContent='Vestiaire';$('squadNote').hidden=false;if(S)S.paused=false;['end','pause','mercy','intro'].forEach(i=>$(i).hidden=true);$('stadium').hidden=true;$('squad').hidden=false;renderSquad();renderGrid();recTxt()}
$('play').addEventListener('click',()=>{ac();showIntro()});$('kick').addEventListener('click',start);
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
const ARRIVAL_BALL=[52.2, 86.61372954504586, 3.5462990019780616];
const arrivalPosition={
  tunnelIn:{x:28,y:98,size:55},
  tunnelOut:{x:53,y:72,size:27},
  sideline:{x:8,y:96,size:54},
  wait:{x:41.5,y:90.7,size:53},
  pickup:{x:45.1074,y:90.7,size:53}
};
function setArrivalPhase(phase){
  $('home').dataset.phase=phase;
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
  leaveFull();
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
async function enterStadium(){
  if($('home').hidden||$('home').dataset.phase!=='title')return;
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
  stage.dataset.location='field';
  setCoach(arrivalPosition.sideline,WALK_IDLE);
  if(!RM)$('arrivalCoach').animate([{opacity:0},{opacity:1}],{duration:480,easing:'ease-out'});
  sfx('menu',W*.10,.53);
  $('arrivalCaption').textContent='Clique ou appuie sur Échap pour passer';
  await walkArrival(arrivalPosition.sideline,arrivalPosition.wait,3000,ticket);
  if(ticket!==arrivalRun)return;
  showArrivalField();
}
function showArrivalField(){
  arrivedOnce=true;
  const stage=$('arrivalStage');
  stage.dataset.location='field';delete stage.dataset.carry;
  $('titleScreen').hidden=true;$('arrivalScreen').hidden=false;
  $('arrivalBall').style.visibility='';setArrivalBall(...ARRIVAL_BALL);
  setCoach(arrivalPosition.wait,MOTION_ATLASES.walk.count-1);
  setArrivalPhase('field');
  $('arrivalCaption').textContent='Clique sur le ballon pour jouer.';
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
  toSquad();
  window.scrollTo(0,0);
  $('squadTitle').focus({preventScroll:true});
}
function setupHome(){
  $('titleEnter').addEventListener('click',enterStadium);
  $('arrivalPlay').addEventListener('click',pickUpBall);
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
