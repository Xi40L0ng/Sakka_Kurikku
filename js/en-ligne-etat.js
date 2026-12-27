// ---------- en ligne : état partagé ----------
// L'hôte simule tout le match. Pour faire jouer l'invitée avec le même code que l'humain local,
// on retourne le monde (miroir gauche-droite, équipes échangées) le temps de son tour.
let MIR=false;
const NET={on:false,role:null,room:null,lobby:undefined,code:'',peer:null,me:null,hostPeer:null,mine:null,opp:null,len:180,gtac:'eq',match:0,
  gin:{mouse:{x:W*.25,y:H/2,down:false},keys:{},charge:0,rDown:0,shootReq:false,passReq:false,slideReq:false,containUsed:false,tSprint:false},
  inp:null,seen:{shot:0,pass:0,sl:0,sw:0},pendingSw:false,lastInp:0,
  rec:false,evs:[],evId:0,sendT:0,
  seq:{shot:0,pass:0,sl:0,sw:0},shot:null,pass:null,snaps:[],lastEv:0,off:null,lastSnap:0,inT:0,started:false,
  unsub:[],timers:[],endData:null};
const curTac=()=>MIR&&NET.gtac?NET.gtac:cfg.tac;
const SIDE_KEYS=['buf','lastPass','swT','fire','combo','comboT','ud','style','best','ot','containing','humanSprint'];
function breakCombo(t){const s=t===0?S:S.side1;if(s&&s.combo){s.combo=0;s.fire=0}}
function swapPair(a){if(Array.isArray(a)){const v=a[0];a[0]=a[1];a[1]=v}}
function mirrorState(){
  MIR=!MIR;
  for(const p of S.P){p.team=1-p.team;p.x=W-p.x;p.vx=-p.vx;p.fx=-p.fx;p.hx=W-p.hx;p.rx=W-p.rx;p.dx=-p.dx}
  const b=S.ball;b.x=W-b.x;b.vx=-b.vx;
  for(const t of S.tx)t.x=W-t.x;
  for(const f of S.fx)f.x=W-f.x;
  if(S.headMoment)S.headMoment.x=W-S.headMoment.x;
  if(S.frameHit)S.frameHit.x=W-S.frameHit.x;
  if(S.cut)S.cut.team=1-S.cut.team;
  if(S.sp){S.sp.team=1-S.sp.team;S.sp.x=W-S.sp.x}
  S.next=1-S.next;
  swapPair(S.score);swapPair(S.plan);swapPair(S.blk);swapPair(S.teamSpd);swapPair(S.foulsBy);
  for(const k of['slide','slideWin','poke','pokeWin','shots','saves','poss','onT','stops'])swapPair(S.log[k]);
  [S.aiSprint,S.aiSprint0]=[S.aiSprint0,S.aiSprint];
  const s1=S.side1;for(const k of SIDE_KEYS){const v=S[k];S[k]=s1[k];s1[k]=v}
  const g=NET.gin;
  {const x=mouse.x,y=mouse.y,d=mouse.down;mouse.x=g.mouse.x;mouse.y=g.mouse.y;mouse.down=g.mouse.down;g.mouse.x=x;g.mouse.y=y;g.mouse.down=d}
  {const k={...keys};for(const i in keys)delete keys[i];Object.assign(keys,g.keys);g.keys=k}
  let v;
  v=charge;charge=g.charge;g.charge=v;v=rDown;rDown=g.rDown;g.rDown=v;
  v=shootReq;shootReq=g.shootReq;g.shootReq=v;v=passReq;passReq=g.passReq;g.passReq=v;
  v=slideReq;slideReq=g.slideReq;g.slideReq=v;v=containUsed;containUsed=g.containUsed;g.containUsed=v;
  v=tSprint;tSprint=g.tSprint;g.tSprint=v;
}
function withGuest(fn){mirrorState();try{return fn()}finally{mirrorState()}}
const netIdx=p=>p&&S?(S.P.indexOf(p)+5)%10:-1;
function netEv(k,a,xi=-1){
  if(!NET.rec)return;
  if(xi>=0&&typeof a[xi]==='number')a[xi]=Math.round((MIR?a[xi]:W-a[xi])*10)/10;
  NET.evs.push({i:++NET.evId,k,a,t:performance.now()});
  if(NET.evs.length>40)NET.evs.shift();
}
function applyGuestInput(){
  const i=NET.inp;if(!i||typeof i!=='object')return;const g=NET.gin,num=v=>Number.isFinite(+v)?+v:0;
  g.mouse.x=clamp(num(i.mx),-PX,W+PX);g.mouse.y=clamp(num(i.my),-PY,H+PY);g.mouse.down=!!i.dn;
  const ux=Math.sign(num(i.ux)),uy=Math.sign(num(i.uy));
  g.keys={d:ux>0,q:ux<0,s:uy>0,z:uy<0,shift:!!i.spr,c:!!i.ct};
  if(Array.isArray(i.sh)&&num(i.sh[0])>NET.seen.shot){NET.seen.shot=num(i.sh[0]);g.shootReq=i.sh[1]===2?'touch':true;g.charge=clamp(num(i.sh[2]),0,1)}
  if(Array.isArray(i.pa)&&num(i.pa[0])>NET.seen.pass){NET.seen.pass=num(i.pa[0]);g.passReq=i.pa[1]===2?'lob':'pass'}
  if(num(i.sl)>NET.seen.sl){NET.seen.sl=num(i.sl);g.slideReq=true}
  if(num(i.sw)>NET.seen.sw){NET.seen.sw=num(i.sw);NET.pendingSw=true}
  if(['off','eq','def'].includes(i.tac))NET.gtac=i.tac;
}
const gkp=p=>p.role==='gk';
const sv = p => (gkp(p) ? .68 + p.st[1] * .043 : .60 + p.st[0] * .049)*(1+eff(p,'spd'));
const fp = p => (gkp(p) ? 1 : .64 + p.st[1] * .052)*(1+eff(p,'pow'));
const fa = p => (gkp(p) ? 1 : 2.10 - p.st[1] * .15)*(1-eff(p,'acc'));
const pp = p => (.73 + p.st[2] * .034)*(1+eff(p,'pass'));
const pe = p => 2.06 - p.st[2] * .15;
const tc = p => (gkp(p) ? .75 : .13 + p.st[3] * .071 + (p.tr === 'aspi' ? .12 : 0))+eff(p,'tac');
const tcd = p => gkp(p) ? 1.2 : 1.85 - p.st[3] * .11 - (p.tr === 'aspi' ? .23 : 0);
const cl = p => (gkp(p) ? 9 : p.st[4])+eff(p,'ctl');
const en = p => gkp(p) ? 9 : p.st[5];
const saveP = (p,sp) => .36 + (p.st[0] - 4) * .092 + (p.tr === 'chat' && sp > 700 ? .10 : 0)+eff(p,'save');
const touchWindow = p => .22 + (cl(p) - 4) * .049 + (p.tr === 'magie' ? .14 : 0)+eff(p,'win');
const AIR = {foot: 11, head: 33, max: 63, cross: 45, drag: .85};
const BALL = {kickScale:.76, rollDrag:.50, rollFriction:54, follow:19, rebound:.65};
const PACE = {human:184, ai:170, acceleration:21, braking:16};
const DEFLECTION = {
  block:{turn:1.55,retain:.68,lift:30,angle:.39,label:'Contre !'},
  parry:{turn:1.78,retain:.65,lift:86,angle:.35,label:'Ballon repoussé !'},
  brush:{turn:.71,retain:.76,lift:29,angle:.16,label:'Déviation !'},
  tackle:{turn:1.38,retain:.72,lift:19,angle:.24,label:'Ballon dévié !'}
};
const KEEPER_LIMIT=5;
const FRAME_HEIGHT=34;
const DEFAULT_FIRE={edge:'#ff4b32',hot:'#ff9d29',core:'#fff1ab'};
const SIGNATURE={
  rka:{edge:'#00a6fe',hot:'#17f8df',core:'#e3feff',label:'Rayon plasma'},
  rik:{edge:'#1638cc',hot:'#71e3fa',core:'#f7ffff',label:'Feu polaire'},
  man:{edge:'#ed292a',hot:'#ffbd19',core:'#fff8c2',label:'Patte d’or'},
  ...(HAN_ARC.released?{hse:HAN_ARC.signature}:{}),
  yun:{edge:'#1d76ff',hot:'#58e6ff',core:'#e5fbff',label:'Frappe tonnerre'},
  emi:{edge:'#932cff',hot:'#f36bff',core:'#ffe3ff',label:'Frappe boulet'},
  nin:{edge:'#f87212',hot:'#ffc731',core:'#fff4bd',label:'Volée solaire'}
};
const FINISH = {first:'Reprise', volley:'Volée', header:'Tête'};
