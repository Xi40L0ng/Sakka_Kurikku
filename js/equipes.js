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
function newMatch(){
  const mine=NET.on?NET.mine:(MINE||lineup(cfg.sq)),P=[];mine.forEach((id,i)=>P.push(mk(0,i,id)));OPP.forEach((id,i)=>P.push(mk(1,i,id)));
  P[4].human=true;if(NET.on)P[9].human=true;
  S={P,ball:{x:W/2,y:H/2,z:0,vz:0,vx:0,vy:0,owner:null,last:null,kid:0,fire:false,glow:null,finish:null,shotBy:null,passTo:null,deflected:false},score:[0,0],t:matchRules.length,state:'play',msgT:0,next:0,freeze:0,shake:0,paused:false,swT:0,fx:[],tx:[],buf:null,lastPass:null,
    chatter:makeChatter(),
    mercyAsked:NET.on,askMercy:false,side1:NET.on?{buf:null,lastPass:null,swT:0,fire:0,combo:0,comboT:0,ud:0,style:0,best:0,ot:0,containing:false,humanSprint:null}:null,combo:0,comboT:0,fire:0,style:0,best:0,ud:0,ot:0,sub:'',aiSprint:{runner:null,left:0,cooldown:0},aiSprint0:{runner:null,left:0,cooldown:0},
    log:{slide:[0,0],slideWin:[0,0],poke:[0,0],pokeWin:[0,0],shots:[0,0],saves:[0,0],goals:[],poss:[0,0],onT:[0,0],stops:[0,0],pl:{},scorers:[]},plan:[{left:0,att:null},{left:0,att:null}],blk:[{left:0,asg:null},{left:0,asg:null}],teamSpd:[{v:0,left:0},{v:0,left:0}],cards:{},skillFx:[],sp:null,airLab:null,containing:false};
  initRotation();kickoff(cupOn()&&NET.role==='guest'?1:0);if(!NET.on&&typeof LAST_MODE!=='undefined'&&LAST_MODE==='run'&&cfg.run){runApplyMatch();S.mercyAsked=true}hud();
}
function kickoff(t){
  Object.assign(S,{film:[],reel:null,finisher:null,skipFilm:false,slowLeft:0,slowKid:null,headMoment:null,frameHit:null,humanSprint:null});
  Object.assign(S.aiSprint,{runner:null,left:0,cooldown:0});Object.assign(S.aiSprint0,{runner:null,left:0,cooldown:0});
  S.sp=null;for(const t of[0,1]){S.plan[t].att=null;S.blk[t].asg=null}
  for(const p of S.P){footActions.delete(p);chibiFacing.delete(p);p.x=p.hx;p.y=p.hy;p.vx=p.vy=0;p.kc=0;p.sl=0;p.stun=0;p.cd=.5;p.run=0;p.boost=0;p.airAnim=0;p.fx=p.team?-1:1;p.fy=0;p.stam=Math.max(p.stam,.6)}
  const b=S.ball;b.x=W/2;b.y=H/2;b.vx=b.vy=0;b.z=b.vz=0;b.fire=false;b.glow=null;b.finish=null;b.last=null;b.shotBy=null;b.passTo=null;b.deflected=false;b.penOutcome=null;S.buf=null;S.lastPass=null;
  const k=S.P.find(p=>p.team===t&&p.role==='fwd');k.x=W/2+(t?18:-18);k.y=H/2;b.owner=k;k.hold=0;S.freeze=.9;
  setCtrl(S.P.find(p=>p.team===0&&p.role==='fwd'));mouse.x=W/2+(t?-60:60);mouse.y=H/2;
  if(S.side1){S.side1.buf=null;S.side1.lastPass=null;const f=S.P.find(p=>p.team===1&&p.role==='fwd');for(const q of S.P)if(q.team===1)q.human=q===f;const g=NET.gin;g.mouse.x=W/2+(t?60:-60);g.mouse.y=H/2;g.mouse.down=false;g.charge=0}
}
const hum=()=>S.P.find(p=>p.human&&p.team===0);
function setCtrl(p){if(!p.human)S.buf=null;for(const q of S.P)if(q.team===0)q.human=q===p}
function nearestField(target,exclude=null){
  let player=null,best=Infinity;
  for(const p of S.P){
    if(p.team||gkp(p)||busy(p)||p===exclude)continue;
    const distance=dist(p,target);
    if(distance<best){player=p;best=distance}
  }
  return player;
}
function autoSwitch(dt){if(AUTO)return;S.swT-=dt;const b=S.ball,h=hum();
  if(b.owner&&b.owner.team===0){if(b.owner!==h)setCtrl(b.owner);return}
  if(S.swT>0)return;
  const target=receptionPoint(b)||b;
  const p=nearestField(target);
  if(p&&p!==h&&(gkp(h)||dist(p,target)<dist(h,target)-18)){setCtrl(p);S.swT=.35}}
function switchNext(){
  const p=nearestField(receptionPoint(S.ball)||S.ball,hum());
  if(p){setCtrl(p);S.swT=.8}
}
function manualSwitch(){
  if(NET.role==='guest'){if(running)NET.seq.sw++;return}
  if(!running||S.paused||S.state!=='play'||S.freeze>0)return;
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
const inBox=p=>(p.team?p.x>W-BOX:p.x<BOX)&&Math.abs(p.y-H/2)<BOXH/2;

function move(p,ux,uy,sp,dt){const a=-Math.expm1(-(sp?PACE.acceleration:PACE.braking)*dt);p.vx+=(ux*sp-p.vx)*a;p.vy+=(uy*sp-p.vy)*a;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const m=Math.hypot(p.vx,p.vy);p.ph+=m*dt*.075;if(m>25){p.fx=p.vx/m;p.fy=p.vy/m}p.x=clamp(p.x,PR,W-PR);p.y=clamp(p.y,PR,H-PR)}
function steer(p,tx,ty,sp,dt){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<4)return move(p,0,0,0,dt);const s=Math.min(1,d/21);move(p,dx/d*s,dy/d*s,sp,dt)}
function kick(p, tx, ty, power, error, finish = null, lofted = false, shooting = false) {
  const b = S.ball;
  const angle = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - .5) * error;
  const aerial = finish === 'header' || finish === 'volley';
  b.owner = null;
  b.z = aerial ? b.z : 0;
  b.vz = aerial ? (finish === 'header' ? -115 : -65) : 0;
  const speed = power * (lofted ? 1 : BALL.kickScale);
  const momentum = lofted ? 0 : .075;
  b.vx = Math.cos(angle) * speed + p.vx * momentum;
  b.vy = Math.sin(angle) * speed + p.vy * momentum;
  b.last = p;
  b.kid++;
  b.fire = false;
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
function take(p){const b=S.ball;b.fromSet=null;const prev=b.last;if(prev&&prev.team===p.team&&prev!==p&&S.state==='play'){p.from=prev;p.fromT=S.t}else if(prev&&prev.team!==p.team)p.from=null;const longR=prev&&prev.team===p.team&&prev!==p&&dist(prev,p)>220;b.penOutcome=null;b.owner=p;b.last=p;if(longR)trig(p,'longRecv');if(gkp(p))trig(p,'catch');p.hold=0;p.th=0;b.fire=false;b.glow=null;b.finish=null;b.shotBy=null;b.passTo=null;b.deflected=false;if(p.team===0&&gkp(p))setCtrl(p);if(p.team===1&&S.combo){S.combo=0;S.fire=0}}
function lane(a,m){for(const q of S.P){if(q.team===a.team)continue;const vx=m.x-a.x,vy=m.y-a.y,L=vx*vx+vy*vy||1;const t=clamp(((q.x-a.x)*vx+(q.y-a.y)*vy)/L,0,1);if(Math.hypot(a.x+vx*t-q.x,a.y+vy*t-q.y)<24)return false}return true}
function best(p,far){const dir=p.team?-1:1;let bm=null,bs=-1e9;
  for(const m of S.P){if(m.team!==p.team||m===p||gkp(m))continue;const d=dist(p,m);if(d<55||d>(far?700:510)||!lane(p,m))continue;
    let od=1e9;for(const q of S.P)if(q.team!==p.team)od=Math.min(od,dist(q,m));
    const style=teamPlan(p.team),short=style==='gourmandes',vertical=style==='ganbare'||style==='orages';
    const s=(m.x-p.x)*dir*(far?1.4:vertical?1:short?.39:.7)+Math.min(od,160)-d*(short?.53:.12)+(m.human?70:0);if(s>bs){bs=s;bm=m}}
  return bm}
function pass(p,m){
  const b=S.ball;
  const lead=p.team?.35:clamp(dist(m,b)/760,.11,.44);
  const tx=m.x+m.vx*lead,ty=m.y+m.vy*lead;
  const d=Math.hypot(tx-b.x,ty-b.y);
  const extra=p.team?0:gkp(p)?.40:.24;
  const pace=1+extra*clamp(d/175,.40,1);
  const power=clamp(d*1.05+170,280,850)*pp(p)*pace;
  kick(p,clamp(tx,PR,W-PR),clamp(ty,PR,H-PR),power,.13*pe(p));
  if(p.team===0)b.passTo=m;
}
function nearOpp(p){let nd=1e9;for(const q of S.P){if(q.team===p.team)continue;nd=Math.min(nd,dist(p,q))}return nd}
