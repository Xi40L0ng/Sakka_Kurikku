// ---------- squad ----------
function lineup(ids){const g=ids.find(id=>DB[id].gk),f=ids.filter(id=>!DB[id].gk).slice(0,4);if(!g||f.length<4)return null;
  const r=[...f].sort((a,b)=>DB[b].st[3]-DB[a].st[3]||DB[a].st[1]-DB[b].st[1]||a.localeCompare(b)),def=r[0],rest=r.slice(1).sort((a,b)=>DB[b].st[1]-DB[a].st[1]||a.localeCompare(b));return[g,def,rest[1],rest[2],rest[0]]}
function aiSquad(bud,excl){const G=KEEP.map(a=>a[0]).filter(i=>!excl.includes(i)),F=FIELD.map(a=>a[0]).filter(i=>!excl.includes(i));let best=null,bc=-1;
  for(let k=0;k<500;k++){const g=G[Math.random()*G.length|0],f=[];while(f.length<4){const i=F[Math.random()*F.length|0];if(!f.includes(i))f.push(i)}
    const c=cost(g)+f.reduce((s,i)=>s+cost(i),0);if(c<=bud&&c>bc){bc=c;best=[g,...f]}}
  // A low budget can leave very few valid draws once the user's card choices are excluded.
  return lineup(best||[G.sort((a,b)=>cost(a)-cost(b))[0],...F.sort((a,b)=>cost(a)-cost(b)).slice(0,4)])}

// ---------- équipes, étoiles, couleurs ----------
const sqKey=()=>cfg.mode==='club'?cfg.club:'draft';
const statSum=id=>DB[id].st.reduce((a,b)=>a+b,0);
const byValue=(a,b)=>cost(b)-cost(a)||statSum(b)-statSum(a);
// Les 5 meilleures d'un effectif : la meilleure gardienne et les 4 meilleures joueuses de champ.
function best5(club){const ids=CLUB[club].ids,g=ids.filter(id=>DB[id].gk).sort(byValue),f=ids.filter(id=>!DB[id].gk).sort(byValue);return lineup([g[0],...f.slice(0,4)])}
// Étoiles = rareté moyenne des 5 titulaires (N 1, R 2, SR 4, SSR 5), à la demi-étoile près.
// Écart d'étoiles à partir duquel on parle d'underdog (bandeau avant-match et phrases de fin).
const UNDERDOG_GAP=2;
const starsOf=ids=>Math.round(ids.reduce((s,id)=>s+cost(id),0)/5*2)/2;
const starTxt=v=>'★'.repeat(Math.floor(v))+(v%1?'½':'');
const clubOfSquad=sq=>CLUBS.find(c=>sq.every(id=>c.ids.includes(id)))||null;
// Problème d'une composition pour un mode donné ('' si elle est valable).
function squadProblem(sq,club){
  const g=sq.filter(id=>DB[id].gk).length,f=sq.length-g,tot=sq.reduce((s,id)=>s+cost(id),0);
  if(g<1)return'Choisis une gardienne.';
  if(f<4)return`Encore ${4-f} joueuse${4-f>1?'s':''} de champ.`;
  if(club){if(!sq.every(id=>CLUB[club].group.includes(id)))return'Joueuse hors effectif.';return''}
  return tot>BUDGET?`Budget dépassé de ${tot-BUDGET} point${tot-BUDGET>1?'s':''}.`:'';
}
// « Les Braises s'imposent » mais « Wagashi Kyoto s'impose » : le verbe suit le nom.
const plur=t=>TEAM[t].name.startsWith('Les ');
const vb=(t,sing,pl)=>plur(t)?pl:sing;
// Maillot domicile ou extérieur d'une équipe (une équipe du mode Équipes, ou Braises / Vagues en draft).
function lookOf(club,side,kit='home'){const c=club&&CLUB[club]?CLUB[club]:LOOK_DEFAULT[side],k=kit==='away'&&c.away?c.away:c;
  return{clubId:c.id||'draft',name:c.name,col:k.col,dk:k.dk,gk:k.gk||c.gk,gkd:k.gkd||c.gkd,kit:kit==='away'&&c.away?'away':'home'}}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// Couleur d'équipe lisible en texte : sur fond clair, un maillot blanc s'écrit avec sa couleur sombre (et l'inverse sur fond sombre).
const lum=h=>{const[r,g,b]=rgb(h);return r*.3+g*.59+b*.11};
const tcol=t=>lum(TEAM[t].col)>200?TEAM[t].dk:TEAM[t].col;
const tcolDark=t=>lum(TEAM[t].col)<60?TEAM[t].dk:TEAM[t].col;
const kitClash=(a,b)=>{const x=rgb(a.col),y=rgb(b.col);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])<140};
// Deux maillots trop proches : le camp 1 (l'IA, ou l'invité en ligne) change de maillot, sinon le camp 0.
function resolveKits(a,b,ca,cb){
  if(!kitClash(a,b))return[a,b,null];
  const b2=lookOf(cb,1,b.kit==='away'?'home':'away');if(!kitClash(a,b2))return[a,b2,1];
  const a2=lookOf(ca,0,a.kit==='away'?'home':'away');if(!kitClash(a2,b))return[a2,b,0];
  return[a2,b2,2];
}
// Couleurs du match : TEAM[0] = mon camp. Même équipe des deux côtés : on garde rouge et bleu pour les distinguer.
// Couleurs du match : TEAM[0] = mon camp. Les maillots se décident sur les camps réels (hôte / invité) pour être les mêmes chez les deux.
let KIT_NOTE='';
function setLooks(myClub,oppClub,mySide=0,myKit='home',oppKit='home'){
  const real=mySide===0?[[myClub,myKit],[oppClub,oppKit]]:[[oppClub,oppKit],[myClub,myKit]];
  const[a,b,changed]=resolveKits(lookOf(real[0][0],0,real[0][1]),lookOf(real[1][0],1,real[1][1]),real[0][0],real[1][0]);
  const L=mySide===0?[a,b]:[b,a];TEAM[0]=L[0];TEAM[1]=L[1];
  const ch=changed===2?null:changed==null?null:(changed===mySide?TEAM[0]:TEAM[1]);
  KIT_NOTE=changed==null?'':changed===2?'Couleurs trop proches : les deux équipes changent de maillot.':`Couleurs trop proches : ${ch===TEAM[0]?'ton équipe joue':"l'adversaire joue"} en maillot ${ch.kit==='away'?'extérieur':'domicile'}.`;
  for(const k in PC)delete PC[k];
  if(typeof paintHudTeams==='function')paintHudTeams();
}

// ---------- players ----------
const POS=[[22,.5],[.19,.5],[.31,.24],[.31,.76],[.42,.56]],ROLE=['gk','def','mid','mid','fwd'],RN={gk:'Gardien',def:'Défenseur',mid:'Milieu',fwd:'Attaquant'};
function mk(t,i,id){const d=DB[id],hx0=i?W*POS[i][0]:POS[i][0],x=t?W-hx0:hx0,y=H*POS[i][1];
  return{team:t,k:t+':'+id,role:ROLE[i],id,n:d.n,st:d.st,tr:d.tr,sk:d.sk,hs:d.hs,hc:d.hc,ey:d.ey,ac:d.ac,acc:d.acc,str:d.str,line:d.line,tier:d.t,hx:x,hy:y,x,y,vx:0,vy:0,fx:t?-1:1,fy:0,cd:0,kc:0,human:false,stam:1,hold:0,th:0,dx:0,dy:0,ph:0,run:0,rx:0,ry:0,sl:0,stun:0,hit:false,missK:-1,missT:0,boost:0,airAnim:0,airGesture:null,skl:{left:0,cd:0},dodge:0,poke:0}}
const busy=p=>p.sl>0||p.stun>0;
function slide(p,tx,ty){if(p.cd>0||busy(p))return;const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1;p.fx=dx/d;p.fy=dy/d;const v=gkp(p)?420:326+p.st[3]*15;p.vx=p.fx*v;p.vy=p.fy*v;p.sl=.34;p.cd=tcd(p);S.log.slide[p.team]++;p.hit=false;if(S.ball.owner===p)S.ball.owner=null;sfx('slide',p.x)}
function pop(p){const b=S.ball;b.owner=null;b.z=0;b.vz=0;b.vx=p.fx*235+(Math.random()-.5)*70;b.vy=p.fy*235+(Math.random()-.5)*70;b.last=p;b.kid++;b.fire=false;b.glow=null;b.finish=null;b.shotBy=null;b.passTo=null;b.deflected=false;sfx('tackle',b.x)}

// Mode coach. Les décisions collectives sont propres au match.
// Le tableau détaillé et la hauteur du bloc restent partagés avec le jeu manuel.
const coachArt='img/coach/coach-banc.webp';
function isManaging(){return !!S?.manager&&!NET.on}
function attackIdentity(t){
 if(t||!isManaging()||S.manager.build==='club')return teamPlan(t);
 return S.manager.build==='short'?'gourmandes':'ganbare'
}
function managerHud(){
 const on=isManaging();
 $('stadium').classList.toggle('managed',on);
 $('dugSpeed').hidden=$('dugout').hidden=!on;
 $('dugSpeed').textContent='×1';
 $('hP').textContent=on?'Tableau':'❚❚';
 $('hP').setAttribute('aria-label',on?'Tableau tactique (T)':'Pause');
 $('hP').title=on?'Formation et consignes individuelles (T)':'Pause (P)';
 $('resume').textContent='Reprendre ▶';
 if(on){
  $('hB').textContent='Coaching';$('hB').title='Arrêter le chrono et donner des consignes (B)';
  if(!$('dugFace').getAttribute('src'))$('dugFace').setAttribute('src',coachArt);
 }
}
function staffAdvice(m,pct){
 const l=S.log,[a,b]=l.shots,[ga,gb]=S.score;
 if(S.shootout)return 'Les tireuses sont classées par qualité de frappe. Le cinq qui a terminé le match reste sur le terrain.';
 if(m.phase==='start')return ({
  ganbare:'Ganbare ferme l’axe et part en contre. Écarte le jeu avec une ailière et garde une joueuse en couverture.',
  orages:'Tenki presse à deux et frappe de loin. Un appel en profondeur peut libérer le milieu.',
  gourmandes:'Wagashi enchaîne les passes courtes. Essaie de couper les relais avant de partir en contre.',
  yukimori:'Yukimori ferme le centre. Écarte le jeu et préfère les petits relais sur la neige.',
  minatoya:'Attention aux rebonds près de Manami. Garde une défenseuse en couverture.',
  hagane:'Le pressing des Mechas libère l’aile opposée. Renverse vite le jeu.',
  takamine:'Takamine cherche Kana sur les centres. Presse dès le contrôle et garde le ballon au sol.',
  shimokita:'Shimokita cherche le duel sur les ailes. Resserre le bloc, puis joue vite dans le dos de leur défense.',
  draft:'Avec cinq joueuses et aucun changement, économise tes sprints. Garde le pressing intense pour les temps forts.'
 })[teamPlan(1)]||STYLES[teamPlan(1)].hint;
 const tired=fieldTeam(0).filter(p=>!gkp(p)).sort((a,b)=>limitOf(a)-limitOf(b))[0];
 if(tired&&limitOf(tired)<.68){
   const sub=S.benches[0].filter(q=>!gkp(q)&&q.stam>limitOf(tired)+.13).sort((a,b)=>b.stam-a.stam)[0];
   if(sub)return tired.n+' ne récupère plus que '+Math.round(limitOf(tired)*100)+' % de son énergie. '+sub.n+' est à '+Math.round(sub.stam*100)+' %.';
   if(m.press==='hunt')return 'Le pressing fatigue '+tired.n+'. Passe en repli pour préserver ses dernières accélérations.';
 }
 if(S.t<matchRules.length*.27&&ga<gb)return m.press==='hunt'?'On doit égaliser. Fais monter le bloc et donne une consigne de profondeur à ton attaquante.':'On est menées. Presse à deux pour récupérer plus haut et provoquer une dernière occasion.';
 if(S.t<matchRules.length*.28&&ga>gb)return 'On tient le score. Garde une joueuse en couverture et un relais court pour sortir du pressing.';
 if(a===0&&b>=4&&m.press==='wait')return 'On n’a pas encore tiré. Laisse ton attaquante en profondeur et sors du repli pour récupérer le ballon plus haut.';
 if(pct>54&&a<=b&&S.elapsed>matchRules.length*.1)return m.build==='direct'?'On a le ballon, mais peu de tirs. Dans le tableau, envoie une joueuse en profondeur.':'On garde le ballon sans assez de tirs. Essaie une construction directe pour attaquer les espaces.';
 if(b>=a+3&&l.onT[1]>l.onT[0])return 'On subit trop de tirs cadrés. Garde une défenseuse en couverture et rapproche tes lignes.';
 if(pct!==null&&pct<41)return 'On touche peu de ballons. Une construction courte et un relais au milieu peuvent aider à ressortir.';
 if(a>=b+3&&ga<=gb)return 'On se crée des occasions. Garde la structure et vérifie la fraîcheur de ta meilleure tireuse.';
 if(m.press==='hunt')return 'Deux joueuses sortent sur la porteuse. Surveille leur énergie et laisse une couverture derrière elles.';
 return 'Le match est ouvert. Observe les appels de tes attaquantes avant de changer de système.';
}
function renderDugout(){
 const m=S.manager,l=S.log,total=l.poss[0]+l.poss[1],pct=total?Math.round(100*l.poss[0]/total):null;
 const atStart=m.phase==='start',half=m.phase==='break';
 const minute=Math.floor((matchRules.length-S.t)*90/matchRules.length);
 $('pauseOverline').textContent='COACH  ·  '+(S.shootout?'TAB':minute+'’')+'   /   '+TEAM[0].name+'  '+S.score.join(' – ')+'  '+TEAM[1].name;
 $('changeTitle').textContent=atStart?'Plan de jeu':half?'Mi-temps':S.shootout?'Tirs au but':'Banc de touche';
 $('resume').textContent=(atStart?'Coup d’envoi':half?'Seconde période':'Reprendre')+'  ▶';
 $('dugOrders').hidden=!!S.shootout;
 $('dugLabel').textContent=atStart?'À surveiller · '+TEAM[1].name:'Le mot du staff';
 $('dugAdvice').textContent=staffAdvice(m,pct);
 $('dugStats').innerHTML=atStart?'':[[pct==null?'—':pct+' %','Possession'],[l.shots.join(' – '),'Tirs'],[l.onT.join(' – '),'Cadrés']].map(([value,label])=>`<span><b>${value}</b>${label}</span>`).join('');
 $('dugHeight').textContent=({def:'Protège ta surface et laisse le milieu.',eq:({ganbare:'Bloc bas et compact.',orages:'Défense haute et agressive.',gourmandes:'Lignes proches pour conserver la balle.',shimokita:'Jeu libre sur toute la largeur.',yukimori:'Bloc compact et appuis proches.',minatoya:'Repli et départs sur les ailes.',hagane:'Pression et fermeture des lignes de passe.',takamine:'Pressing continu et centres vers la pointe.',draft:'Bloc équilibré entre attaque et défense.'})[teamPlan(0)],off:'Rapproche tes lignes du but adverse. Gare aux contres.'})[curTac()];
 $('dugBuild').textContent=({short:'Crée des triangles autour de la porteuse.',club:'Laisse les joueuses construire selon leur style.',direct:'Cherche vite une course derrière la défense.'})[m.build];
 $('dugPress').textContent=({wait:'Reste en place et préserve l’endurance.',club:'Garde le pressing habituel de l’équipe.',hunt:'Presse à deux au prix de plus de fatigue.'})[m.press];
 for(const el of $('dugOrders').querySelectorAll('button')){
  const d=el.dataset;
  if(d.block==='eq'||d.build==='club'||d.press==='club')el.textContent=isDraftMatch()?'Auto':'Club';
  el.setAttribute('aria-pressed',String(d.block===curTac()||d.build===m.build||d.press===m.press))
 }
}
$('dugOrders').addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!btn||!isManaging()||!benchOpen()||S.shootout)return;
 const d=btn.dataset,m=S.manager;
 if(d.block)return setBlock(d.block);
 if(['short','club','direct'].includes(d.build))m.build=d.build;
 if(['wait','club','hunt'].includes(d.press))m.press=d.press;
 S.plan[0].left=S.blk[0].left=0;
 renderDugout();
});
function advanceCoachSpeed(){
 if(!running||!isManaging()||S.paused)return;
 const m=S.manager;m.speed=m.speed===4?1:m.speed*2;
 $('dugSpeed').textContent='×'+m.speed;
}
$('dugSpeed').addEventListener('click',advanceCoachSpeed);
function coachDefence(t,byBall,o,A){
 if(t||!isManaging())return;
 const press=S.manager.press;
 if(press==='wait'&&o.x>W*.46){
   for(const p of byBall){
     const x=p.role==='def'?144:p.role==='fwd'?406:228;
     A[p.id]={x:Math.min(o.x-38,x+clubTilt(0)*.62),y:H/2+(p.hy-H/2)*.75+(o.y-H/2)*.25,k:'bloc'}
   }
 }else if(press==='hunt'){
   const [one,two]=byBall.filter(p=>p.order!=='cover');
   if(one)A[one.id]={press:true};
   if(two)A[two.id]={x:o.x-32,y:o.y+(two.y>=o.y?22:-22),k:'pression'};
 }
}


// Évolution par période de jeu. Aucune entrée tant que le chrono est arrêté.
function coachPeriod(end=false){
 if(!isManaging()||S.shootout)return;
 const m=S.manager,now=clamp(90*S.elapsed/matchRules.length,0,90),p=m.current;
 const label=({off:'Bloc haut',def:'Bloc bas',eq:'Bloc naturel'})[curTac()]+' · '+({club:'Jeu habituel',short:'Jeu court',direct:'Jeu direct'})[m.build]+' · '+({club:'Pressing habituel',hunt:'Pressing intense',wait:'Repli'})[m.press];
 if(p&&p.label===label&&p.half===m.half&&!end)return;
 if(p&&now>p.at+.0001){
  const row=[Math.floor(p.at+.0001),Math.floor(now+.0001),p.label,S.log.shots[0]-p.shots[0],S.log.shots[1]-p.shots[1],S.score[0]-p.score[0],S.score[1]-p.score[1]];
  if((row[0]!==row[1]||row.slice(3).some(Boolean))&&m.intervals.length<200)m.intervals.push(row);
 }
 m.current=end?null:{at:now,half:m.half,shots:[...S.log.shots],score:[...S.score],label};
}
function coachLog(e){
 if(!e.managed||!Array.isArray(e.intervals)||!e.intervals.length)return '';
 const rows=e.intervals.map(([a,b,label,us,them,g,h])=>`<tr><td>${a===b?a+'’':a+'–'+b+'’'}</td><td>${esc(label)}</td><td>${us} – ${them}</td><td>${g} – ${h}</td></tr>`);
 return `<h3>Consignes collectives</h3><div class="skScroll"><table><thead><tr><th>Minutes</th><th>Plan de jeu</th><th>Tirs</th><th>Buts</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}


function coachSummary(){
 const m=S.manager,first=m.halfShots||S.log.shots,half=m.halfScore||S.score;
 const second=S.log.shots.map((n,i)=>n-first[i]);
 const players=fieldTeam(0).filter(p=>!gkp(p)),energy=players.reduce((n,p)=>n+limitOf(p),0)/players.length;
 return [[half.join('–'),'Mi-temps'],[first.join('–'),'Tirs en 1re période'],[second.join('–'),'Tirs en 2e période'],[Math.round(energy*100)+' %','Endurance restante']].map(([value,label])=>`<div><b>${value}</b>${label}</div>`).join('');
}


// Réglage « une seule joueuse » (Match rapide) : emplacement choisi avant le coup d'envoi, ou null.
let SOLO_PICK=null;
function newMatch(manage=false){
  AUTO=manage===true&&!NET.on&&!CUP;
  const mine=NET.on?NET.mine:(MINE||lineup(cfg.sq)),P=[];mine.forEach((id,i)=>P.push(mk(0,i,id)));OPP.forEach((id,i)=>P.push(mk(1,i,id)));
  P[4].human=!AUTO;if(NET.on)P[9].human=true;
  S={P,ball:{x:W/2,y:H/2,z:0,vz:0,vx:0,vy:0,owner:null,last:null,kid:0,fire:false,glow:null,finish:null,shotBy:null,passTo:null,deflected:false},score:[0,0],t:matchRules.length,state:'play',msgT:0,next:0,freeze:0,shake:0,paused:false,swT:0,fx:[],tx:[],buf:null,lastPass:null,
    chatter:makeChatter(),
    mercyAsked:NET.on,askMercy:false,side1:NET.on?{buf:null,lastPass:null,swT:0,fire:0,combo:0,comboT:0,ud:0,style:0,best:0,ot:0,containing:false,humanSprint:null}:null,combo:0,comboT:0,fire:0,style:0,best:0,ud:0,ot:0,sub:'',aiSprint:{runner:null,left:0,cooldown:0},aiSprint0:{runner:null,left:0,cooldown:0},
    log:{slide:[0,0],slideWin:[0,0],poke:[0,0],pokeWin:[0,0],shots:[0,0],saves:[0,0],goals:[],poss:[0,0],onT:[0,0],stops:[0,0],pl:{},scorers:[]},plan:[{left:0,att:null},{left:0,att:null}],blk:[{left:0,asg:null},{left:0,asg:null}],teamSpd:[{v:0,left:0},{v:0,left:0}],cards:{},skillFx:[],sp:null,airLab:null,containing:false};
  if(AUTO){
    S.manager={phase:'start',half:false,speed:1,build:'club',press:'club',intervals:[]};
    // Le budget et le niveau choisis restent en vigueur. Rapprocher les réflexes des deux IA en normal.
    if(diff===DIFF.normal)diff={...diff,pace:.97,think:.27,tk:.186,tackleRange:47,tackleQuality:.94,pressRange:285,sprintRest:1.04,sprintLength:.94,pressSprint:true,shotPower:.95,shotRange:.98,err:.26,signature:true,anticipation:.93,save:.96};

    S.mercyAsked=true;
  }
  // Une seule joueuse : tu ne contrôles qu'elle, l'IA joue les quatre autres.
  S.solo=!AUTO&&!NET.on&&SOLO_PICK!=null&&P[SOLO_PICK]&&!gkp(P[SOLO_PICK])?{slot:SOLO_PICK,call:0,deep:false}:null;
  if(S.solo)for(const p of P)if(p.team===0)p.human=p===P[S.solo.slot];
  $('bSwitch').textContent=$('tSw').textContent=S.solo?'Appel':'Changer';
  if(isDraftMatch())beginDraft(mine);else endDraft();
  initRotation();managerHud();paintTac();Centre.prepare();kickoff(cupOn()&&NET.role==='guest'?1:0);if(!NET.on&&typeof LAST_MODE!=='undefined'&&(LAST_MODE==='run'&&cfg.run||LAST_MODE==='career'&&CAREER_ON)){runApplyMatch();S.mercyAsked=true}hud();
}
function kickoff(t){
  S.ball.delivery=null;for(const p of S.P)p.from=null;
  Object.assign(S,{film:[],reel:null,finisher:null,skipFilm:false,slowLeft:0,slowKid:null,headMoment:null,frameHit:null,humanSprint:null});
  Object.assign(S.aiSprint,{runner:null,left:0,cooldown:0});Object.assign(S.aiSprint0,{runner:null,left:0,cooldown:0});
  S.sp=null;for(const t of[0,1]){S.plan[t].att=null;S.blk[t].asg=null}
  for(const p of S.P){footActions.delete(p);chibiFacing.delete(p);p.x=p.hx;p.y=p.hy;p.vx=p.vy=0;p.kc=0;p.sl=0;p.stun=0;p.cd=.5;p.run=0;p.boost=0;p.airAnim=0;p.fx=p.team?-1:1;p.fy=0;p.stam=Math.min(limitOf(p),Math.max(p.stam,.45))}
  const b=S.ball;b.x=W/2;b.y=H/2;b.vx=b.vy=0;b.z=b.vz=0;b.fire=false;b.glow=null;b.finish=null;b.last=null;b.shotBy=null;b.passTo=null;b.deflected=false;S.buf=null;S.lastPass=null;
  const k=S.P.find(p=>p.team===t&&p.role==='fwd');k.x=W/2+(t?18:-18);k.y=H/2;b.owner=k;k.hold=0;S.freeze=.9;
  setCtrl(S.P.find(p=>p.team===0&&p.role==='fwd'));mouse.x=W/2+(t?-60:60);mouse.y=H/2;
  if(S.side1){S.side1.buf=null;S.side1.lastPass=null;const f=S.P.find(p=>p.team===1&&p.role==='fwd');for(const q of S.P)if(q.team===1)q.human=q===f;const g=NET.gin;g.mouse.x=W/2+(t?60:-60);g.mouse.y=H/2;g.mouse.down=false;g.charge=0}
}
const hum=()=>S.solo?S.P[S.solo.slot]:S.P.find(p=>p.human&&p.team===0);
function setCtrl(p){if(isManaging())return;if(S.solo)p=S.P[S.solo.slot];if(!p.human)S.buf=null;for(const q of S.P)if(q.team===0)q.human=q===p}
function nearestField(target,exclude=null){
  let player=null,best=Infinity;
  for(const p of S.P){
    if(p.team||gkp(p)||busy(p)||p===exclude)continue;
    const distance=dist(p,target);
    if(distance<best){player=p;best=distance}
  }
  return player;
}
function autoSwitch(dt){if(AUTO)return;
  if(S.solo){const me=S.P[S.solo.slot];if(!me.human)setCtrl(me);S.solo.call=Math.max(0,S.solo.call-dt);return}
  S.swT-=dt;const b=S.ball,h=hum();
  if(b.owner&&b.owner.team===0){if(b.owner!==h)setCtrl(b.owner);return}
  if(S.swT>0)return;
  const target=receptionPoint(b)||b;
  const p=nearestField(target);
  if(p&&p!==h&&(gkp(h)||dist(p,target)<dist(h,target)-18)){setCtrl(p);S.swT=.35}}
function switchNext(){
  const p=nearestField(receptionPoint(S.ball)||S.ball,hum());
  if(p){setCtrl(p);S.swT=.8}
}
function manualSwitch(){if(isManaging())return;
  if(NET.role==='guest'){if(running)NET.seq.sw++;return}
  if(!running||S.paused||S.state!=='play'||S.freeze>0)return;
  if(S.solo)return soloCall(hum(),true);
  const current=hum();
  if(S.ball.owner===current)return;
  const field=S.P.filter(p=>p.team===0&&!gkp(p)&&(!busy(p)||p===current));
  if(!field.length)return;
  const next=field[(field.indexOf(current)+1)%field.length];
  if(next===current)return;
  setCtrl(next);
  S.swT=2.2;
  say(next.n,next.x,next.y-45,'#a7ecff');
}
// Appel du ballon en mode une seule joueuse : la coéquipière qui a le ballon te le donne dès que la ligne est libre.
function soloCall(h,deep){
  if(!S.solo||!h||busy(h))return;
  S.solo.call=1.4;S.solo.deep=deep;
  say(deep?'En profondeur !':'Passe !',h.x,h.y-45,'#ffe27a');
}
function soloServe(p){
  const me=hum();if(!S.solo||p.team!==0||S.solo.call<=0||p.hold<.12||!me||me===p||busy(me))return false;
  const ahead={x:clamp(me.x+150,PR,W-PR),y:clamp(me.y,PR,H-PR)};
  if(S.solo.deep&&!gkp(p)&&lane(p,ahead)){throughBall(p,me,ahead.x,ahead.y);S.solo.call=0;return true}
  if(lane(p,me)){pass(p,me);S.solo.call=0;return true}
  return false;
}
const inBox=p=>(p.team?p.x>W-BOX:p.x<BOX)&&Math.abs(p.y-H/2)<BOXH/2;

function move(p,ux,uy,sp,dt){const a=-Math.expm1(-(sp?PACE.acceleration:PACE.braking)*dt);p.vx+=(ux*sp-p.vx)*a;p.vy+=(uy*sp-p.vy)*a;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const m=Math.hypot(p.vx,p.vy);p.ph+=m*dt*.075;if(m>25){p.fx=p.vx/m;p.fy=p.vy/m}p.x=clamp(p.x,PR,W-PR);p.y=clamp(p.y,PR,H-PR)}
function steer(p,tx,ty,sp,dt){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<4)return move(p,0,0,0,dt);const s=Math.min(1,d/21);move(p,dx/d*s,dy/d*s,sp,dt)}
function kick(p, tx, ty, power, error, finish = null, lofted = false, shooting = false) {
  const b = S.ball;
  if(!b.owner&&b.delivery)Centre.received(p,b,true);b.delivery=null;
  const angle = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - .5) * error;
  const aerial = finish === 'header' || finish === 'volley';
  b.owner = null;
  b.z = aerial ? b.z : 0;
  b.vz = aerial ? (finish === 'header' ? -115 : -65) : 0;
  const surface=lofted||aerial||shooting?1:S.sky==='snow'?.92:S.sky==='indoor'?1.085:1;
  const speed = power * (lofted ? 1 : BALL.kickScale) * surface;
  const momentum = lofted ? 0 : .075;
  b.vx = Math.cos(angle) * speed + p.vx * momentum;
  b.vy = Math.sin(angle) * speed + p.vy * momentum;
  b.last = p;
  b.kid++;
  b.fire = false;
  if(!shooting&&!aerial)Centre.sent(p,b);
  b.glow = null;
  b.finish = finish;
  b.shotBy = null;
  b.passTo = null;
  b.deflected = false;
  p.kc = .3;
  chibiKick(p,b.vx,b.vy,shooting);
  if (aerial) {
    p.airAnim = .26;
    p.airGesture = finish;
  }
  const sound=finish==='header'?'header':shooting?'shot':lofted?'lob':'pass';
  sfx(sound,b.x,clamp(speed/700,.55,1.35));
}
function airTravel(time) {
  return Math.expm1(Math.log(AIR.drag) * time) / Math.log(AIR.drag);
}
function airTarget(b, height) {
  const discriminant = b.vz * b.vz + 2 * GR * (b.z - height);
  if (discriminant <= 0) return null;
  const time = (b.vz + Math.sqrt(discriminant)) / GR;
  if (time <= 0) return null;
  const travel = airTravel(time);
  return {x:b.x + b.vx * travel, y:b.y + b.vy * travel, time};
}
function crossingPoint(b) {
  if(b.owner||b.z<=AIR.foot&&b.vz<=0)return null;
  const inHeadingWindow=b.vz<0&&b.z>=AIR.head-5&&b.z<=AIR.cross;
  const point=inHeadingWindow?{x:b.x,y:b.y,time:0}
    : airTarget(b,AIR.cross)||airTarget(b,AIR.head)||airTarget(b,AIR.foot);
  return point && point.x >= PR && point.x <= W-PR && point.y >= PR && point.y <= H-PR
    ? point : null;
}
function receptionPoint(b){
  return b.deflected||!b.shotBy?crossingPoint(b):null;
}
function assistedReception(p,b){
  if(gkp(p)||busy(p))return null;
  const point=receptionPoint(b);
  return point&&dist(p,point)<Math.max(58,38+point.time*PACE.human*sv(p)*1.30)?point:null;
}
function canHead(b){
  return b.z+Math.max(0,b.vz)**2/(2*GR)>=AIR.head;
}
function lob(p, tx, ty, cross = false) {
  const b = S.ball;
  const distance = Math.hypot(tx - b.x, ty - b.y);
  const restart=gkp(p)&&p.team===0;
  const time = clamp(distance / (restart?372:306), cross ? .58 : .46, restart?1.39:1.55);
  const width = (cross ? .054 : .045) * pe(p);
  kick(p, tx, ty, distance / airTravel(time), width, null, true);
  b.z = 1;
  b.vz = GR * time / 2 + ((cross ? AIR.cross : 0) - 1) / time;
  return time;
}

function say(t,x,y,c){netEv('t',[String(t),x,y,c||'#fff'],1);const now=performance.now();S.tx=S.tx.filter(q=>now-q.b<1100);let yy=y;for(let i=0;i<4;i++){if(S.tx.some(q=>Math.abs(q.x-x)<80&&Math.abs(q.y-yy)<18&&now-q.b<800))yy-=20;else break}S.tx.push({t,x,y:yy,c:c||'#fff',b:now});if(S.tx.length>6)S.tx.shift()}
function take(p){const b=S.ball;Centre.received(p,b);b.fromSet=null;const prev=b.last;if(prev&&prev.team===p.team&&prev!==p&&S.state==='play'){p.from=prev;p.fromT=S.t;if(!b.deflected&&!b.shotBy)trig(p,'link')}else if(prev&&prev.team!==p.team)p.from=null;const longR=prev&&prev.team===p.team&&prev!==p&&dist(prev,p)>220;b.owner=p;b.last=p;if(longR)trig(p,'longRecv');if(gkp(p))trig(p,'catch');p.hold=0;p.th=0;b.fire=false;b.glow=null;b.finish=null;b.shotBy=null;b.passTo=null;b.deflected=false;if(p.team===0&&gkp(p))setCtrl(p);if(p.team===1&&S.combo){S.combo=0;S.fire=0}}
function lane(a,m){for(const q of S.P){if(q.team===a.team)continue;const vx=m.x-a.x,vy=m.y-a.y,L=vx*vx+vy*vy||1;const t=clamp(((q.x-a.x)*vx+(q.y-a.y)*vy)/L,0,1);if(Math.hypot(a.x+vx*t-q.x,a.y+vy*t-q.y)<24)return false}return true}
function best(p,far){const dir=p.team?-1:1;let bm=null,bs=-1e9;
  for(const m of S.P){if(m.team!==p.team||m===p||gkp(m))continue;const d=dist(p,m);if(d<55||d>(far?700:510)||!lane(p,m))continue;
    let od=1e9;for(const q of S.P)if(q.team!==p.team)od=Math.min(od,dist(q,m));
    const style=attackIdentity(p.team),short=style==='gourmandes'||style==='yukimori'||style==='hagane',vertical=style==='ganbare'||style==='orages'||style==='minatoya';
    const s=(m.x-p.x)*dir*(far?1.4:vertical?1:short?.39:.7)+Math.min(od,160)-d*(short?.53:.12)+(m.human?70:0);if(s>bs){bs=s;bm=m}}
  return bm}
function pass(p,m){
  const b=S.ball;
  const lead=p.team&&!isManaging()?.35:clamp(dist(m,b)/760,.11,.44);
  const tx=m.x+m.vx*lead,ty=m.y+m.vy*lead;
  const d=Math.hypot(tx-b.x,ty-b.y);
  const extra=isManaging()?(gkp(p)?.31:.15):p.team?0:gkp(p)?.40:.24;
  const pace=1+extra*clamp(d/175,.40,1);
  const power=clamp(d*1.05+170,280,850)*pp(p)*pace;
  kick(p,clamp(tx,PR,W-PR),clamp(ty,PR,H-PR),power,.13*pe(p)*Centre.precision(p,m));
  if(p.team===0||isManaging())b.passTo=m;
}
function nearOpp(p){let nd=1e9;for(const q of S.P){if(q.team===p.team)continue;nd=Math.min(nd,dist(p,q))}return nd}
