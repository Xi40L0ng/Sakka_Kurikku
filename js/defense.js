// ---------- défense ----------
function poke(p,o){
  if(p.cd>0||busy(p))return false;
  p.cd=.55;S.log.poke[p.team]++;const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy)||1;p.fx=dx/d;p.fy=dy/d;p.vx+=p.fx*170;p.vy+=p.fy*170;p.poke=.18;
  if(d>PR*2+16){sfx('slide',p.x,.5);return true}
  let c=tc(p)*.62+(p.human?.1:p.team?diff.tk*.25:0)-(cl(o)-5)*.03-(o.tr==='mur'?.15:0)-eff(o,'dodgeTac');
  if(o.dodge>0){o.dodge=0;c=0;say('Esquive !',o.x,o.y-34,'#ffd9a8')}
  if(Math.random()<clamp(c,.03,.9)){
    const b=S.ball;b.owner=null;b.z=0;b.vz=0;b.vx=p.fx*150+(Math.random()-.5)*140;b.vy=p.fy*150+(Math.random()-.5)*140;b.last=p;b.kid++;b.fire=false;b.glow=null;b.finish=null;b.shotBy=null;b.passTo=null;b.deflected=false;
    o.kc=.45;p.kc=.12;S.log.pokeWin[p.team]++;pls(p).tk++;sfx('tackle',b.x,.7);say('Ballon piqué !',p.x,p.y-34,'#a7ecff');
    breakCombo(o.team)
  }else{p.stun=.14;sfx('slide',p.x,.45)}
  return true;
}
function foul(p,o,behind){
  if(S.state!=='play')return;
  S.foulsBy=S.foulsBy||[0,0];S.foulsBy[p.team]++;
  S.cards[p.k]=(S.cards[p.k]||0)+(behind&&Math.random()<.55?1:0);
  const card=behind&&S.cards[p.k]>0?(S.cards[p.k]>=2?'Carton rouge… elle est sonnée !':'Carton jaune'):'';
  if(card&&S.cards[p.k]>=2){p.stun=4;S.cards[p.k]=0}
  say('Faute !',o.x,o.y-36,'#ffffff');
  if(card)say(card,p.x,p.y-56,S.cards[p.k]>=2?'#ff6a5a':'#ffd23f');
  const pen=inBox({team:p.team,x:o.x,y:o.y});
  setPiece(pen?'pen':'fk',o.team,o.x,o.y);
}
function setPiece(type,team,x,y,force){
  const b=S.ball,dir=team?-1:1,gx=goalX(team);
  if(type==='pen'){x=gx-dir*84;y=H/2}
  x=clamp(x,34,W-34);y=clamp(y,24,H-24);
  S.state='set';S.sp={type,team,x,y,t:0,auto:type==='pen'?7:8,dive:null};S.buf=null;charge=0;mouse.down=false;
  Object.assign(b,{owner:null,vx:0,vy:0,vz:0,z:0,x,y,fire:false,glow:null,finish:null,shotBy:null,passTo:null,deflected:false,penOutcome:null});
  breakCombo(1-team);if(S.side1){S.side1.buf=null;NET.gin.charge=0}
  const mates=S.P.filter(p=>p.team===team&&!gkp(p)),foes=S.P.filter(p=>p.team!==team&&!gkp(p));
  const taker=force?force:type==='pen'?mates.reduce((a,c)=>c.st[1]>a.st[1]?c:a):mates.reduce((a,c)=>Math.hypot(c.x-x,c.y-y)<Math.hypot(a.x-x,a.y-y)?c:a);
  for(const p of S.P){footActions.delete(p);p.vx=p.vy=0;p.sl=0;p.run=0;p.poke=0}
  if(type==='pen'){
    let i=0;for(const p of[...mates,...foes]){if(p===taker)continue;p.x=gx-dir*(BOX+26+(i%2)*34);p.y=H/2+(i-3)*44;i++}
    const k=S.P.find(p=>p.team!==team&&gkp(p));k.x=gx-dir*8;k.y=H/2;k.fx=-dir;k.fy=0;
  }else{
    const ang=Math.atan2(H/2-y,gx-x),px=-Math.sin(ang),py=Math.cos(ang),close=Math.hypot(gx-x,H/2-y)<330;
    [...foes].sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y)).forEach((p,i)=>{
      if(close&&i<2){p.x=x+Math.cos(ang)*62+px*(i?13:-13);p.y=y+Math.sin(ang)*62+py*(i?13:-13);p.fx=-Math.cos(ang);p.fy=-Math.sin(ang)}
      else if(Math.hypot(p.x-x,p.y-y)<80){const a2=Math.atan2(p.y-y,p.x-x);p.x=x+Math.cos(a2)*85;p.y=y+Math.sin(a2)*85}
      p.x=clamp(p.x,PR,W-PR);p.y=clamp(p.y,PR,H-PR)});
    for(const p of mates)if(p!==taker&&Math.hypot(p.x-x,p.y-y)<40){p.x=clamp(p.x+dir*50,PR,W-PR)}
  }
  taker.x=clamp(x-dir*16,PR,W-PR);taker.y=y;taker.fx=dir;taker.fy=0;taker.stun=0;taker.hold=0;
  b.owner=taker;S.sp.taker=taker;
  if(team===0)setCtrl(taker);else setCtrl(nearestField({x,y})||hum());
  if(NET.on&&team===0)withGuest(()=>setCtrl(nearestField({x:S.sp.x,y:S.sp.y})||hum()));
  sfx('whistle');
}
function endSet(){if(S.state==='set'){S.state='play';S.sp=null}}
function penKick(p,c,tx,ty){
  const dir=p.team?-1:1,gx=goalX(p.team),k=S.P.find(q=>q.team!==p.team&&gkp(q));
  const side=ty<H/2-18?-1:ty>H/2+18?1:0;
  let guess=S.sp.dive;
  if(guess==null)guess=(k.team===0||NET.on)&&!S.sp.humanDive?0:[-1,0,1][Math.random()*3|0];
  if(p.team===0&&!NET.on)guess=[-1,0,1][Math.random()*3|0];
  const base=saveP(k,700)*(k.team?diff.save:1);
  const saved=guess===side?Math.random()<clamp(.25+base*.55+(c<.35?.2:0),.15,.9):Math.random()<.04;
  launchShot(p,tx,ty,(560+c*420)*fp(p),(.05+.08*c)*fa(p),null,c,false);
  S.ball.penOutcome=saved?'save':'goal';if(S.shootout)soRecord(p,!saved);
  if(guess){k.vx=0;k.vy=guess*390;k.sl=.32;k.cd=1}
  endSet();
}
function updateSet(dt){
  const sp=S.sp,tk=sp.taker,b=S.ball;sp.t+=dt;
  for(const p of S.P){p.vx*=.8;p.vy*=.8}
  ballPhys(dt,false);
  if(NET.on){
    if(S.state!=='set')return;
    const take=()=>{const sp=S.sp,tk=sp.taker,b=S.ball;
    if(!tk.human)setCtrl(tk);
    const pen=sp.type==='pen',ax=(pen?goalX(0):mouse.x)-tk.x,ay=(pen?clamp(mouse.y,GT+6,GB-6):mouse.y)-tk.y,am=Math.hypot(ax,ay);if(am>8){tk.fx=ax/am;tk.fy=ay/am}
    if(shootReq){shootReq=false;const c=charge;charge=0;
      if(sp.type==='pen')penKick(tk,c,goalX(0),clamp(mouse.y,GT+6,GB-6));
      else{doShot(tk,c,null,mouse.x,mouse.y);endSet()}}
    else if(passReq){const k=passReq;passReq=false;if(sp.type!=='pen'){(k==='lob'?doLob:doPass)(tk,false);if(!b.owner)endSet()}}
    else if(sp.t>sp.auto){if(sp.type==='pen')penKick(tk,.6,W,H/2+(Math.random()-.5)*90);else{const m=best(tk);if(m)pass(tk,m);else doShot(tk,.5,null,W,H/2);endSet()}}
    };
    const defend=()=>{passReq=false;const sp=S.sp;if(sp&&sp.type==='pen'&&shootReq&&sp.dive==null){charge=0;sp.dive=mouse.y<H/2-30?-1:mouse.y>H/2+30?1:0;sp.humanDive=true}shootReq=false};
    if(sp.team===0){take();if(S.sp)withGuest(defend)}else{withGuest(take);if(S.sp)defend()}
    return}
  if(sp.team===0&&AUTO){if(sp.t>1.3){if(sp.type==='pen')penKick(tk,.6,W,H/2+[-1,0,1][Math.random()*3|0]*(GH/2-16));else{const dg=Math.hypot(W-tk.x,H/2-tk.y);if(dg<300)launchShot(tk,W,H/2+(Math.random()-.5)*(GH-30),(800+Math.random()*120)*fp(tk),.24*fa(tk),null,.7,false);else{const m=best(tk,true);if(m)pass(tk,m);else kick(tk,W*.7,tk.y,700,.15)}endSet()}}}
  else if(sp.team===0){
    if(!tk.human)setCtrl(tk);
    const pen=sp.type==='pen',ax=(pen?goalX(0):mouse.x)-tk.x,ay=(pen?clamp(mouse.y,GT+6,GB-6):mouse.y)-tk.y,am=Math.hypot(ax,ay);if(am>8){tk.fx=ax/am;tk.fy=ay/am}
    if(shootReq){shootReq=false;const c=charge;charge=0;
      if(sp.type==='pen')penKick(tk,c,goalX(0),clamp(mouse.y,GT+6,GB-6));
      else{doShot(tk,c,null,mouse.x,mouse.y);endSet()}}
    else if(passReq){const k=passReq;passReq=false;if(sp.type!=='pen'){(k==='lob'?doLob:doPass)(tk,false);if(!b.owner)endSet()}}
    else if(sp.t>sp.auto){if(sp.type==='pen')penKick(tk,.6,W,H/2+(Math.random()-.5)*90);else{const m=best(tk);if(m)pass(tk,m);else doShot(tk,.5,null,W,H/2);endSet()}}
  }else{
    passReq=false;
    if(sp.type==='pen'){
      if(AUTO&&sp.dive==null)sp.dive=[-1,0,1][Math.random()*3|0];
      if(shootReq&&sp.dive==null){shootReq=false;charge=0;sp.dive=mouse.y<H/2-30?-1:mouse.y>H/2+30?1:0;sp.humanDive=true}
      shootReq=false;
      if(sp.t>1.8){const side=[-1,0,1][Math.random()*3|0];penKick(tk,.5+Math.random()*.4,0,H/2+side*(GH/2-16))}
    }else{
      shootReq=false;
      if(sp.t>1.3){const dg=Math.hypot(tk.x,H/2-tk.y);
        if(dg<300){launchShot(tk,0,H/2+(Math.random()-.5)*(GH-30),(800+Math.random()*120)*fp(tk),diff.err*fa(tk),null,.7,false)}
        else{const m=best(tk,true);if(m)pass(tk,m);else kick(tk,W*.3,tk.y,700,.15)}
        endSet()}
    }
  }
}
function drawSet(now){
  const sp=S.sp;if(!sp)return;
  const title=sp.type==='pen'?'PENALTY':'COUP FRANC';
  const help=sp.team===0?(sp.type==='pen'?'Vise dans le but et clique (maintiens pour la puissance)':'Clic gauche : tirer · clic droit : passer ou centrer'):
    (sp.type==='pen'?(sp.dive==null?'Clique en haut, au centre ou en bas du but pour plonger':'Plongeon choisi !'):'Coup franc adverse…');
  cx.save();cx.textAlign='center';cx.textBaseline='middle';
  cx.font='italic 900 40px "M PLUS Rounded 1c","Russo One",sans-serif';cx.lineJoin='round';cx.lineWidth=8;cx.strokeStyle='#14213a';
  cx.strokeText(title,W/2,44);cx.fillStyle=sp.team===0?'#ffd23f':'#a7ecff';cx.fillText(title,W/2,44);
  cx.font='700 15px Inter,sans-serif';const w=cx.measureText(help).width+24;cx.fillStyle='rgba(16,33,54,.85)';cx.beginPath();cx.roundRect(W/2-w/2,72,w,28,10);cx.fill();
  cx.fillStyle='#fff';cx.fillText(help,W/2,86);
  if(sp.type==='pen'&&sp.team===1){const gx=W;cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=1.5;cx.setLineDash([4,4]);
    for(const yy of[GT+GH/3,GT+2*GH/3])seg2(0,yy,BOX*.5,yy);cx.setLineDash([])}
  cx.restore()}

// ---------- compétences ----------
const SKILLS={
 mik:{n:"Pluie d'étoiles",d:'Après un geste en une touche : passes directes plus vives et fenêtre de une touche élargie pendant 6 s.',on:'touch',eff:{win:.25,pass:.15},dur:6,cd:14},
 yun:{n:'Tonnerre final',d:'Dans le dernier quart du match : frappes 12 % plus puissantes.',on:'late',eff:{pow:.12}},
 lil:{n:'Partition parfaite',d:"Quand le combo atteint x3 : toute l'équipe court 8 % plus vite pendant 6 s.",on:'combo3',eff:{teamSpd:.08},dur:6,cd:20},
 sor:{n:'Éclair bleu',d:'Quand elle reçoit une longue passe : +20 % de vitesse pendant 3 s.',on:'longRecv',eff:{spd:.2},dur:3,cd:12},
 kae:{n:'Muraille',d:'Quand une adversaire entre dans sa moitié avec le ballon près d\'elle : tacles plus sûrs pendant 5 s.',on:'defend',eff:{tac:.2},dur:5,cd:15},
 nin:{n:'Soleil couchant',d:'Quand un centre arrive près d\'elle : volées et têtes plus puissantes et plus précises pendant 3 s.',on:'cross',eff:{pow:.15,acc:.35},dur:3,cd:10},
 chl:{n:'Feinte caramel',d:'Avec le ballon et une adversaire au contact : esquive le prochain tacle.',on:'pressed',eff:{dodge:1},dur:4,cd:12},
 aka:{n:'Second souffle',d:'Quand son endurance passe sous 30 % : remonte d\'un coup à 85 %.',on:'tired',eff:{refill:.85},dur:.3,cd:40},
 emi:{n:'Boulet de canon',d:'Avec le ballon dans la surface : frappes 15 % plus puissantes pendant 4 s.',on:'inBox',eff:{pow:.15},dur:4,cd:18},
 ros:{n:'Bonbon collant',d:"Quand l'équipe est menée : contrôle +2 et très dure à tacler.",on:'behind',eff:{ctl:2,dodgeTac:.15}},
 mae:{n:'Vent arrière',d:'Après 1,5 s de sprint : +12 % de vitesse pendant 4 s.',on:'sprint',eff:{spd:.12},dur:4,cd:16},
 shi:{n:'Miroir de glace',d:"Quand l'équipe est menée ou en fin de match : arrêts 12 % plus fréquents.",on:'lateOrBehind',eff:{save:.12}},
 oce:{n:'Mur de filet',d:'Quand une adversaire tire depuis la surface : chances d\'arrêt +15 % sur ce tir.',on:'boxShot',eff:{save:.15},dur:1.6,cd:12},
 rei:{n:'Contre éclair',d:"Quand elle capte le ballon : toute l'équipe +10 % de vitesse pendant 4 s.",on:'catch',eff:{teamSpd:.1},dur:4,cd:15}
};
const STATE_SKILL={late:1,behind:1,lateOrBehind:1};
function eff(p,k){
  if(!p||!p.skl||!S)return 0;
  const s=SKILLS[p.id];let v=0;
  if(s&&p.skl.left>0&&s.eff[k])v+=s.eff[k];
  if(k==='spd'){const ts=S.teamSpd?.[p.team];if(ts&&ts.left>0)v+=ts.v}
  return v}
function announce(p,s){netEv('k',[netIdx(p)]);S.skillFx.push({p,s,t:performance.now()});sfx('skill',p.x)}
function trig(p,on){
  const s=SKILLS[p.id];if(!s||s.on!==on||p.skl.cd>0||S.state!=='play')return;
  p.skl.left=s.dur;p.skl.cd=s.cd;announce(p,s);
  if(s.eff.refill)p.stam=Math.max(p.stam,s.eff.refill);
  if(s.eff.teamSpd)S.teamSpd[p.team]={v:s.eff.teamSpd,left:s.dur};
  if(s.eff.dodge)p.dodge=1;
}
function updateSkills(dt){
  const b=S.ball,late=S.t<matchRules.length*.25;
  for(const t of[0,1])S.teamSpd[t].left-=dt;
  for(const p of S.P){
    const sk=p.skl,s=SKILLS[p.id];sk.cd-=dt;if(sk.left<900)sk.left-=dt;if(sk.left<=0&&p.dodge&&s?.on==='pressed')p.dodge=0;
    if(!s)continue;
    if(STATE_SKILL[s.on]){
      const behind=S.score[p.team]<S.score[1-p.team];
      const on=s.on==='late'?late:s.on==='behind'?behind:late||behind;
      if(on&&sk.left<=0){sk.left=999;announce(p,s)}else if(!on&&sk.left>0)sk.left=0;
      continue}
    const o=b.owner;
    if(s.on==='defend'&&o&&o.team!==p.team&&(p.team?o.x>W/2:o.x<W/2)&&dist(o,p)<120)trig(p,'defend');
    if(s.on==='inBox'&&o===p&&inBox({team:1-p.team,x:p.x,y:p.y}))trig(p,'inBox');
    if(s.on==='pressed'&&o===p&&nearOpp(p)<34)trig(p,'pressed');
    if(s.on==='tired'&&p.stam<.3)trig(p,'tired');
    if(s.on==='sprint'){const running=p.human?S.humanSprint===p||S.side1?.humanSprint===p:S.aiSprint.runner===p;sk.spr=running?(sk.spr||0)+dt:0;if(sk.spr>1.5)trig(p,'sprint')}
    if(s.on==='cross'&&!o&&b.z>AIR.foot&&b.last&&b.last.team===p.team&&b.last!==p){const pt=receptionPoint(b)||b;if(dist(p,pt)<95)trig(p,'cross')}
  }
}
function drawSkills(now){
  for(const p of S.P){const s=SKILLS[p.id];if(!s||!(p.skl.left>0))continue;
    cx.save();cx.globalAlpha=.55+.25*Math.sin(now/120+p.x);cx.strokeStyle=`hsl(${(now/6+p.x)%360},90%,70%)`;cx.lineWidth=2.2;
    cx.beginPath();cx.ellipse(p.x,p.y+4,19,13,0,0,7);cx.stroke();cx.restore()}
  S.skillFx=S.skillFx.filter(f=>now-f.t<2000);
  S.skillFx.forEach((f,i)=>{const k=Math.max(0,(now-f.t)/2000),slide=RM?0:Math.max(0,1-k*6)*-40,alpha=k>.8?(1-k)/.2:1;
    const T=TEAM[f.p.team],label=`${f.s.n}`,sub=f.p.n;
    cx.save();cx.globalAlpha=alpha;cx.font='800 17px "M PLUS Rounded 1c",Inter,sans-serif';
    const w=Math.max(cx.measureText(label).width,110)+86,x=f.p.team?W-w-12:12,y=H-60-i*58+slide*-1;
    const yy=y;cx.fillStyle='rgba(255,255,255,.95)';cx.beginPath();cx.roundRect(x,yy,w,50,14);cx.fill();
    cx.fillStyle=T.col;cx.beginPath();cx.roundRect(x,yy,8,50,[14,0,0,14]);cx.fill();
    const img=headImage(f.p.id);if(img.naturalWidth)cx.drawImage(img,x+12,yy+3,44,44);
    cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle='#7a4ad8';cx.font='800 11px Inter,sans-serif';cx.fillText('COMPÉTENCE · '+sub.toUpperCase(),x+62,yy+15);
    cx.fillStyle='#2a2f45';cx.font='800 17px "M PLUS Rounded 1c",Inter,sans-serif';cx.fillText(label,x+62,yy+33);
    cx.restore()})}

function pls(p){return S.log.pl[p.k]||(S.log.pl[p.k]={g:0,a:0,sh:0,tk:0,sv:0})}
function keeperStop(k){const sh=1-k.team;S.log.stops[k.team]++;S.log.onT[sh]++;pls(k).sv++}
// Petites phrases de fin de match, du point de vue de mon camp (équipe 0).
function endBadges(r){
  const L=S.log,[a,c]=S.score,m=a-c,[ms,os]=S_STARS,ev=[...L.scorers].sort((x,y)=>x.min-y.min);
  let s0=0,s1=0,trailed=0,led=0;for(const g of ev){g.team===0?s0++:s1++;trailed=Math.max(trailed,s1-s0);led=Math.max(led,s0-s1)}
  const dec=r==='v'?ev.filter(g=>g.team===0)[c]?.min:r==='d'?ev.filter(g=>g.team===1)[a]?.min:null;
  const under=os-ms>=UNDERDOG_GAP,fav=ms-os>=UNDERDOG_GAP,out=[];
  if(r==='v'){
    if(under)out.push(['⚡',"Exploit d'underdog !"]);
    if(m>=5)out.push(['🎆','Démonstration !']);else if(m>=3)out.push(['💥','Victoire explosive !']);
    if(trailed>=2)out.push(['🔄','Remontada !']);else if(trailed>=1)out.push(['🔄','Match retourné !']);
    if(m===1&&dec>=80)out.push(['⏱️','Au bout du suspense !']);
    if(c===0)out.push(['🧤',a===1?'Courte mais précieuse':'Cage inviolée']);
  }else if(r==='n'){
    if(a===0)out.push(['🔒','Match verrouillé']);else if(a>=3)out.push(['🎉','Festival de buts']);
    if(trailed>=2)out.push(['🔄','Retour arraché']);else if(led>=2)out.push(['😬','Avance envolée']);
    if(under)out.push(['🛡️','Le petit a tenu tête']);
  }else{
    if(fav)out.push(['🪤',"Piégées par l'underdog"]);
    if(-m>=3)out.push(['🌧️','Soirée à oublier']);
    if(led>=1)out.push(['💔','Victoire envolée']);else if(-m===1)out.push([dec>=80?'🗡️':'🤏',dec>=80?'Crucifiées au bout':'Si près…']);
  }
  const by=new Map();for(const g of ev)if(g.team===0&&g.how!=='csc')by.set(g.n,(by.get(g.n)||0)+1);
  for(const[n,k]of by)if(k>=3)out.push(['⚽',`${k>=4?'Quadruplé':'Triplé'} ${/^[aeiouyàâéèêëîïôöûüh]/i.test(n)?"d'":'de '}${n} !`]);
  return out.slice(0,3);
}
function renderEnd(r,record){
  const L=S.log,[a,c]=S.score,tot=(L.poss[0]+L.poss[1])||1,pos=Math.round(L.poss[0]/tot*100);
  const val=p=>{const s=L.pl[p.k]||{};return(s.g||0)*3+(s.a||0)*2+(s.tk||0)*.7+(s.sv||0)*.9+(s.sh||0)*.25};
  const mvp=S.P.filter(p=>p.team===0).sort((x,y)=>val(y)-val(x))[0];
  const ms=L.pl[mvp.k]||{g:0,a:0,sh:0,tk:0,sv:0},img=portraitData[mvp.id+'-joy']||portraitData[mvp.id];
  const plural=(n,w,ws)=>`${n} ${n>1?ws:w}`;
  const chips=[ms.g&&plural(ms.g,'but','buts'),ms.a&&plural(ms.a,'passe décisive','passes décisives'),ms.sv&&plural(ms.sv,'arrêt','arrêts'),ms.tk&&plural(ms.tk,'tacle réussi','tacles réussis'),ms.sh&&!ms.g&&plural(ms.sh,'tir','tirs')].filter(Boolean);
  const scorers=t=>{const by=new Map(),as=new Map();for(const s of L.scorers.filter(s=>s.team===t)){if(!by.has(s.n))by.set(s.n,[]);by.get(s.n).push(`${s.min}'${s.how?`<i>${s.how}</i>`:''}`);if(s.as)as.set(s.as,(as.get(s.as)||0)+1)}
    const li=[...by].map(([n,m])=>`<li>${esc(n)} <b>${m.join(' ')}</b></li>`).join('')||'<li class="none">Pas de but</li>';
    return li};
  const rows=[['Possession',pos,100-pos,'%'],['Tirs',L.shots[0],L.shots[1]],['Tirs cadrés',L.onT[0],L.onT[1]],['Arrêts',L.stops[0],L.stops[1]],
    ['Tacles réussis',L.slideWin[0]+L.pokeWin[0],L.slideWin[1]+L.pokeWin[1]],['Fautes',(S.foulsBy||[0,0])[0],(S.foulsBy||[0,0])[1]]];
  const bars=rows.map(([l,x,y,u=''])=>{const t2=(x+y)||1;return`<div class="sr"><b>${x}${u}</b><span>${l}</span><b>${y}${u}</b><i><u style="width:${x/t2*100}%;background:${tcol(0)}"></u><u style="width:${y/t2*100}%;background:${tcol(1)}"></u></i></div>`}).join('');
  if(S.shootout){const[x,y]=S.shootout.sc;r=x>y?'v':'d'}
  const title={v:'VICTOIRE !',n:'MATCH NUL',d:'DÉFAITE'}[r],badges=endBadges(r);
  if(S.shootout)badges.unshift(['🥅',`${r==='v'?'Victoire':'Défaite'} aux tirs au but ${S.shootout.sc[0]}-${S.shootout.sc[1]}`]);
  const sub=NET.on?{v:'Victoire en ligne, bien joué !',n:'Égalité parfaite, revanche ?',d:'Ton adversaire a été plus réaliste cette fois.'}[r]:{v:`${TEAM[0].name} ${vb(0,"s'impose","s'imposent")} face ${plur(1)?'aux '+TEAM[1].name.slice(4):'à '+TEAM[1].name} (niveau ${matchRules.difficulty}).`,n:'Rien n\'est joué, à la revanche !',d:`${TEAM[1].name} ${vb(1,'a été plus réaliste','ont été plus réalistes')} cette fois.`}[r];
  const conf=r==='v'&&!RM?Array.from({length:42},(_,i)=>`<span style="left:${(i*37)%100}%;background:${['#ffd23f','#ff5a3c','#3fb6ff','#7ddf5a','#ff8fc0','#b89cf0'][i%6]};animation-delay:${(i%14)*.12}s;animation-duration:${2.4+(i%5)*.35}s"></span>`).join(''):'';
  $('endBody').innerHTML=`<div class="conf" aria-hidden="true">${conf}</div>
  <div class="eh r-${r}"><h2>${title}</h2>${badges.length?`<div class="ebadge">${badges.map(([i,t])=>`<span><i aria-hidden="true">${i}</i>${esc(t)}</span>`).join('')}</div>`:''}<p>${sub}</p></div>
  <div class="esc"><div class="et"><h3 style="color:${tcol(0)}">${TEAM[0].name}</h3><ul>${scorers(0)}</ul></div><div class="es">${a}<em>–</em>${c}</div><div class="et r"><h3 style="color:${tcol(1)}">${TEAM[1].name}</h3><ul>${scorers(1)}</ul></div></div>
  <div class="eb">
    <div class="mvp"><span class="lab">Joueuse du match</span><div class="ph" style="border-color:${tcol(0)}"><img alt="" src="${img}"></div><h3>${esc(mvp.n)}</h3><q>${esc(mvp.line)}</q>
      <div class="mc">${(chips.length?chips:['Partout sur le terrain']).map(t=>`<span>${t}</span>`).join('')}</div></div>
    <div class="stt"><h4><span style="color:${tcol(0)}">${TEAM[0].name}</span><span style="color:${tcol(1)}">${TEAM[1].name}</span></h4>${bars}
      <div class="sty"><div><b>${S.style}</b>Points de style${record?'<em>Record !</em>':''}</div><div><b>x${S.best}</b>Meilleur combo</div><div><b>${S.ud}</b>Une-deux</div><div><b>${S.ot}</b>Gestes en une touche</div></div></div>
  </div>`}
