// ---------- bonus ----------
function combo(n,txt,x,y){S.combo+=n;if(S.combo>=3)for(const q of S.P)if(q.team===0)trig(q,'combo3');S.comboT=5;S.best=Math.max(S.best,S.combo);S.style+=40*n*S.combo;S.ot++;say(`${txt} x${S.combo}`,x,y,'#ffd23f')}
function mateAt(h){let m=null,md=1e9;for(const q of S.P){if(q.team||q===h||gkp(q))continue;const d=Math.hypot(q.x-mouse.x,q.y-mouse.y);if(d<md&&dist(q,h)>40){md=d;m=q}}return[m,md]}
function runAfter(h){if(Centre.follow(h))return;h.run=1.3;h.rx=clamp(h.x+170,30,W-30);h.ry=clamp(h.y+(H/2-h.y)*.3,30,H-30)}
// Une priorité ne vaut que pour la balle jouable, à portée, avec une intention de la reprendre.
// En miroir, les commandes de l’autre camp sont conservées dans side1.
const aerialSkill=p=>SKILLS[p.id]?.on==='duelAir'?SKILLS[p.id]:null;
const headingReach=(p,assisted)=>PR+BR+3+cl(p)*.83+(p.tr==='volee'?3:0)+(assisted?10:0);
function defensiveHead(p,b){
  return b.last&&b.last.team!==p.team&&Math.abs(p.x-ownGoalX(p.team))<W/2;
}
function headAvailable(p,b){
  return aerialSkill(p)&&!gkp(p)&&!busy(p)&&p.kc<=0&&p.skl.cd<=0&&b.last!==p&&
    !b.owner&&(!b.shotBy||b.deflected)&&b.finish!=='header'&&S.state==='play';
}
function wantsHeader(p,b){
  if(!headAvailable(p,b)||b.vz>=0||b.z<AIR.head-5||b.z>AIR.max+8)return false;
  const manual=p.human&&!AUTO,buf=(p.team?S.side1:S)?.buf;
  if(manual&&!(buf?.kind==='shot'&&buf.id===p.id)&&!(p.team?NET.on&&NET.gin.shootReq:shootReq))return false;
  if(!manual&&!defensiveHead(p,b)){
    if(!p.team&&!AUTO&&!S.solo)return false;
    if(Math.abs(p.x-goalX(p.team))>=280||!(b.deflected||b.last?.team===p.team))return false;
  }
  return dist(p,b)<=headingReach(p,true);
}
function headMoment(p){
  S.headMoment={id:p.id,image:headImage(p.id),x:p.x,y:p.y,t:performance.now()};
  S.slowLeft=Math.max(S.slowLeft,.30);
}
function strikeContact(p, assisted=false) {
  const b = S.ball;
  if (b.owner || b.z > AIR.max + (assisted?8:0)) return null;
  const reach = headingReach(p,assisted);
  if (dist(p,b) > reach) return null;
  if(b.z>=AIR.head-5){
    // Le premier tour de simulation ne doit ni voler le duel ni reprendre le même coup de tête.
    if(b.finish==='header'&&b.last&&aerialSkill(b.last)&&!b.deflected)return null;
    if(b.vz<0&&S.P.some(q=>q.team!==p.team&&wantsHeader(q,b)&&
       (!wantsHeader(p,b)||dist(q,b)<dist(p,b))))return null;
    if(b.z>=AIR.head-(assisted?5:0))return 'header';
  }
  if (b.z > AIR.foot) return 'volley';
  return Math.hypot(b.vx,b.vy) > 85 ? 'first' : 'ground';
}
function launchShot(p,x,y,power,error,finish,charge,fire){
  const signature=SIGNATURE[p.id];
  const special=signature&&(!p.team?(isManaging()?Math.random()<.52:true):diff.signature&&Math.random()<.4)&&(p.id==='nin'?finish==='volley':charge>=.62);
  kick(p,x,y,power*1.22*(p.team?diff.shotPower:1)*(special?1.27:1),error,finish,false,true);
  const b=S.ball;
  b.shotBy=p;if(!S.shootout||!isManaging()){S.log.shots[p.team]++;pls(p).sh++}b.fromSet=S.state==='set'?S.sp.type:null;
  if(inBox({team:1-p.team,x:p.x,y:p.y})){const gk=S.P.find(q=>q.team!==p.team&&gkp(q));if(gk)trig(gk,'boxShot')}
  b.fire=!!fire;
  b.glow=special?signature:fire?DEFAULT_FIRE:null;
  if(b.glow)sfx('fire',b.x);
  if(special&&p.human)say(signature.label+' !',p.x,p.y-52,signature.hot);
  if(finish==='header')headMoment(p);
}
function keeperClearance(p,charge,tx,ty,forced=false){
  const angle=Math.atan2(ty-S.ball.y,tx-S.ball.x);
  const range=225+charge*340;
  const x=clamp(S.ball.x+Math.max(.35,Math.cos(angle))*range,p.x+80,W-PR);
  const y=clamp(S.ball.y+Math.sin(angle)*range,PR,H-PR);
  const flight=lob(p,x,y);
  releaseKeeper(x,y,flight);
  say(forced?'Relance forcée !':'Dégagement !',p.x,p.y-34);
}
function doShot(p, charge, contact = null, tx = mouse.x, ty = mouse.y) {
  if(gkp(p)&&p.human&&S.ball.owner===p){
    keeperClearance(p,charge,tx,ty);
    return;
  }
  const isHeader = contact === 'header';
  const hard=isHeader&&headAvailable(p,S.ball);
  if(hard){
    trig(p,'duelAir');
    if(defensiveHead(p,S.ball)){
      // Le dégagement reste un ballon libre. Aucune frappe au compteur, aucun tir en feu.
      const b=S.ball,dir=p.team?-1:1;
      kick(p,p.x+dir*425,p.y<H/2?H*.14:H*.86,800,.27,'header');
      b.vz=227;b.fromSet=null;headMoment(p);
      if(p.human)S.swT=.25;
      return;
    }
  }
  const isVolley = contact === 'volley';
  const finish = FINISH[contact] ? contact : null;
  const goalX = p.team ? 0 : W;
  const goalDistance = Math.hypot(goalX - p.x, H/2 - p.y);
  const power = isHeader ? 490 + 180 * charge : isVolley ? 645 + 270 * charge : 310 + charge * 655;
  const volleyBonus = p.tr === 'volee' && isVolley ? 140 : 0;
  let speed = power * fp(p) + volleyBonus + (finish === 'first' ? 65 : 0);
  if(hard)speed*=1+aerialSkill(p).eff.header;
  let error = (.10 + .11 * charge + (finish ? .045 : 0)) * fa(p);
  if (finish) error *= 1.25 - cl(p) * .047;
  if (p.tr === 'canon' && goalDistance > 220) error *= .56;
  if (p.human && finish) {combo(1, hard?'Tête dure !':FINISH[finish]+' !', p.x, p.y-34);trig(p,'touch')}
  const fire = p.human && (S.fire > 0 || (finish && S.combo >= 3));
  if (fire) {speed *= 1.2;error *= .5}
  launchShot(p,tx,ty,speed,error,finish,charge,fire);
  if (p.human) S.swT = .25;
  if(fire){
    S.fire=0;
    if(!isHeader&&!S.ball.glow?.label)say('Frappe en feu !',p.x,p.y-52,DEFAULT_FIRE.hot);
  }
}

function doPass(h,one){let[m]=mateAt(h);const lp=S.lastPass;if(one&&lp&&lp.from!==h&&!gkp(lp.from)&&performance.now()-lp.t<2600&&Math.hypot(lp.from.x-mouse.x,lp.from.y-mouse.y)<140)m=lp.from;if(!m)return;const n=performance.now(),ud=one&&S.lastPass&&S.lastPass.from===m&&n-S.lastPass.t<2600;
  pass(h,m);if(one){const k=h.tr==='magie'?1.25:1.12;S.ball.vx*=k;S.ball.vy*=k}S.lastPass={from:h,t:n};setCtrl(m);S.swT=clamp(dist(h,m)/335,.7,1.52);if(!gkp(h))runAfter(h);
  if(one)trig(h,'touch');
  if(ud){const dbl=h.tr==='chef'||m.tr==='chef'?2:1;S.ud++;combo(2,'Une-deux !',h.x,h.y-34);m.boost=3*dbl;S.fire=5*dbl;cut(h,'UNE-DEUX !')}
  else if(one){combo(1,'1 touche !',h.x,h.y-34);m.boost=2.2}}
function releaseKeeper(x,y,flight){
  const outfield=nearestField(receptionPoint(S.ball)||{x,y});
  if(outfield)setCtrl(outfield);
  S.swT=outfield?flight+.23:0;
}
function doLob(h,one){
  const [m,md] = mateAt(h);
  const cross = m && md < 120;
  if (cross) {
    const lead = Math.min(.38,dist(h,m)/650);
    const flight=lob(h,clamp(m.x + m.vx*lead, PR, W-PR),clamp(m.y + m.vy*lead, PR, H-PR),true);
    setCtrl(m);
    S.swT = flight+.23;
    S.lastPass = {from:h,t:performance.now()};
    if (one) m.boost=2.2;
  } else {
    const x=clamp(mouse.x,PR,W-PR),y=clamp(mouse.y,PR,H-PR);
    const flight=lob(h,x,y);
    if(gkp(h))releaseKeeper(x,y,flight);
  }
  if(!gkp(h))runAfter(h);
  if (one) combo(1,'Lob en une touche !',h.x,h.y-34);
  else say(cross?'Centre !':'Lob !',h.x,h.y-34);
}
function playBuffered(h) {
  const input = S.buf, b = S.ball;
  if (!input || input.id !== h.id || h.kc > 0 || busy(h) || S.state !== 'play') return;
  const assisted=input.air===true&&receptionPoint(b)!==null;
  const contact = strikeContact(h,assisted);
  if (b.owner !== h && (!contact || (input.kind !== 'shot' && b.z > AIR.foot))) return;
  if(input.head&&contact!=='header'&&b.vz>0)return;
  S.buf = null;
  if (input.kind === 'shot') doShot(h,input.charge,contact,input.x,input.y);
  else (input.kind === 'lob' ? doLob : doPass)(h,contact === 'first');
}

function update(dt,realDt=dt){
  const b=S.ball;
  for(const p of S.P){tickPose(p,dt);p.cd-=dt;p.kc-=dt;p.missT-=dt;p.airAnim=Math.max(0,p.airAnim-dt);p.boost=Math.max(0,p.boost-dt);
    if(p.sl>0){p.sl-=dt;p.x=clamp(p.x+p.vx*dt,PR,W-PR);p.y=clamp(p.y+p.vy*dt,PR,H-PR);const f=Math.pow(.2,dt);p.vx*=f;p.vy*=f;if(p.sl<=0)p.stun=.35}
    else if(p.stun>0){p.stun-=dt;if(S.freeze<=0&&S.state==='play')move(p,0,0,0,dt)}}
  S.shake=Math.max(0,S.shake-dt);S.fire=Math.max(0,S.fire-dt);if(S.combo){S.comboT-=dt;if(S.comboT<=0)S.combo=0}
  if(S.side1){const s=S.side1;s.fire=Math.max(0,s.fire-dt);if(s.combo){s.comboT-=dt;if(s.comboT<=0)s.combo=0}if(NET.role==='host')applyGuestInput()}
  if(mouse.down)charge=Math.min(1,charge+dt/.8);
  if(S.state==='goal'){S.msgT-=dt;ballPhys(dt,true);if(S.msgT<=0){S.state='play';kickoff(S.next);if(S.askMercy){S.askMercy=false;S.paused=true;$('mercyP').textContent=`Tu mènes ${S.score[0]} à ${S.score[1]}. Tu peux arrêter et empocher la victoire, ou continuer pour soigner la différence de buts et tes points de style.`;$('mercy').hidden=false}}return}
  if(S.freeze>0){S.freeze-=dt;if(S.freeze<=0)sfx('whistle');shootReq=passReq=slideReq=false;if(NET.on){const g=NET.gin;g.shootReq=g.passReq=g.slideReq=false;NET.pendingSw=false}return}
  if(S.state==='set'){updateSet(dt);return}
  if(S.shootout)return;
  if(isManaging()&&!S.manager.half&&S.t-dt<=matchRules.length*.5){
    const mid=matchRules.length*.5;tickRotation(Math.max(0,S.t-mid));S.t=mid;
    S.manager.halfShots=[...S.log.shots];S.manager.halfScore=[...S.score];S.manager.half=true;S.manager.phase='break';kickoff(1);clock();sfx('whistle');openBench();return;
  }
  tickRotation(Math.min(S.t,dt));S.t-=dt;if(S.t<=0){S.t=0;hud();if((LAST_MODE==='run'&&!NET.on||cupOn()||LAST_MODE==='career'&&CAREER_ON&&Career.knockout())&&S.score[0]===S.score[1]&&!S.shootout)return startShootout();return endMatch()}
  humanStep(dt,realDt);if(NET.on)withGuest(()=>humanStep(dt,realDt));

  if(b.owner)S.log.poss[b.owner.team]+=dt;
  if(NET.on){planAttack(0,dt);planDefense(0,dt);withGuest(()=>{planAttack(0,dt);planDefense(0,dt)});updateSkills(dt);
    aiLoop(dt,[chaser(0),null],0);withGuest(()=>aiLoop(dt,[chaser(0),null],0))}
  else{planAttack(0,dt);planAttack(1,dt);planDefense(0,dt);planDefense(1,dt);updateSkills(dt);
  const ch=[chaser(0),chaser(1)];
  updateAISprint(ch[1],dt);if(AUTO)updateAISprint(ch[0],dt,0);
  aiLoop(dt,ch,null)}
  separate();keepBoxClear();tackles();if(S.state!=='play')return;ballPhys(dt,false);if(!AUTO)playBuffered(hum());if(NET.on)withGuest(()=>playBuffered(hum()));pickup();
}
// Relance de la gardienne : tant qu'elle a le ballon dans sa surface, les adversaires n'ont pas le droit d'y entrer.
function keepBoxClear(){
  const k=S.ball.owner;if(!k||!gkp(k)||!inBox(k)){S.boxNote=null;return}
  const t=k.team,x0=t?W-BOX:0,x1=t?W:BOX,y0=H/2-BOXH/2,y1=H/2+BOXH/2,m=PR+2;
  for(const p of S.P){if(p.team===t)continue;
    if(p.x<x0-m||p.x>x1+m||p.y<y0-m||p.y>y1+m)continue;
    const front=t?x0-m:x1+m,dFront=Math.abs(p.x-front),dTop=Math.abs(p.y-(y0-m)),dBot=Math.abs(p.y-(y1+m)),dm=Math.min(dFront,dTop,dBot);
    if(dm===dFront){p.x=front;p.vx=t?Math.min(0,p.vx):Math.max(0,p.vx)}else if(dm===dTop){p.y=y0-m;p.vy=Math.min(0,p.vy)}else{p.y=y1+m;p.vy=Math.max(0,p.vy)}
    if(p.human&&S.boxNote!==S.ball.kid){S.boxNote=S.ball.kid;say('Relance : surface interdite',p.x,p.y-34,'#ffd9a8')}}
}
function humanStep(dt,realDt){if(isManaging())return;const b=S.ball;
  if(MIR&&NET.pendingSw){NET.pendingSw=false;manualSwitch()}
  autoSwitch(dt);const h=hum();
  if(!AUTO){
  let ux=(keys.d||keys.arrowright?1:0)-(keys.q||keys.a||keys.arrowleft?1:0),uy=(keys.s||keys.arrowdown?1:0)-(keys.z||keys.w||keys.arrowup?1:0);
  const um=Math.hypot(ux,uy);if(um>1){ux/=um;uy/=um}
  const spr=(keys.shift||tSprint)&&!busy(h)&&h.stam>.05&&Math.hypot(h.vx,h.vy)>40;
  S.humanSprint=spr?h:null;
  stamina(h,spr,dt);
  const spd=PACE.human*sv(h)*(spr?sprintBoost(h):1)*(b.owner===h?.75+cl(h)*.019:1)*(.88+.12*h.stam)*(mouse.down&&b.owner===h?.85:1)*(h.boost>0?1.18:1);
  const receiving=assistedReception(h,b);
  const restarting=gkp(h)&&b.owner===h;
  const opp=b.owner&&b.owner.team!==0&&!gkp(b.owner)?b.owner:null;
  const containing=!!opp&&!busy(h)&&(keys.c||(rDown&&performance.now()-rDown>200));
  if(containing&&rDown)containUsed=true;
  S.containing=containing;
  if(!busy(h)){
    if(um>0){
      move(h,ux,uy,spd,dt);
    }else if(restarting){
      if(mouse.x>=PR&&mouse.x<=BOX-PR&&Math.abs(mouse.y-H/2)<=BOXH/2-PR)steer(h,mouse.x,mouse.y,spd,dt);
      else move(h,0,0,0,dt);
    }else if(containing){const ang=Math.atan2(H/2-opp.y,-opp.x);steer(h,opp.x+Math.cos(ang)*30,opp.y+Math.sin(ang)*30,spd*1.05,dt);const dx=opp.x-h.x,dy=opp.y-h.y,dd=Math.hypot(dx,dy)||1;h.fx=dx/dd;h.fy=dy/dd;
    }else if(receiving)steer(h,receiving.x,receiving.y,Math.max(spd,PACE.human*sv(h)*1.27),dt);
    else steer(h,mouse.x,mouse.y,spd,dt);
  }
  if(restarting){
    h.x=Math.min(h.x,BOX-PR);
    h.y=clamp(h.y,H/2-BOXH/2+PR,H/2+BOXH/2-PR);
    h.hold+=realDt;
  }
  if(slideReq){slideReq=false;if(b.owner!==h)slide(h,mouse.x,mouse.y)}
  if(b.owner===h&&Math.hypot(h.vx,h.vy)<30){const ax=mouse.x-h.x,ay=mouse.y-h.y,am=Math.hypot(ax,ay);if(am>8){h.fx+=(ax/am-h.fx)*.15;h.fy+=(ay/am-h.fy)*.15;const fm=Math.hypot(h.fx,h.fy)||1;h.fx/=fm;h.fy/=fm}}
  if (S.buf && (S.buf.t-=dt) <= 0) S.buf=null;
  if (shootReq) {
    const closeAim=(shootReq==='touch'||receiving)&&Math.hypot(mouse.x-h.x,mouse.y-h.y)<100;
    const aimX=closeAim?W:mouse.x,aimY=closeAim?H/2:mouse.y;
    shootReq=false;
    const c=charge;
    charge=0;
    S.buf=null;
    if (!busy(h)) {
      if (b.owner===h) doShot(h,c,null,aimX,aimY);
      else if (!b.owner && (receiving||dist(h,b)<155)){
        const t=receiving?Math.max(touchWindow(h),receiving.time+.34):touchWindow(h);
        S.buf={kind:'shot',id:h.id,charge:c,x:aimX,y:aimY,t,air:!!receiving,head:!!receiving&&canHead(b)};
      }
      else if(opp&&dist(h,opp)<46)poke(h,opp);
      else slide(h,mouse.x,mouse.y);
    }
  }
  if (passReq) {
    const kind=passReq;
    passReq=false;
    S.buf=null;
    if (!busy(h)) {
      if (b.owner===h) (kind==='lob'?doLob:doPass)(h,false);
      else if (!b.owner && dist(h,b)<170) S.buf={kind,id:h.id,t:touchWindow(h)};
      else if (S.solo) soloCall(h,false);
      else switchNext();
    }
  }
  playBuffered(h);
  if(restarting&&b.owner===h&&h.hold>=KEEPER_LIMIT)keeperClearance(h,.57,W,H/2,true);
  }

}
function aiLoop(dt,ch,only){const b=S.ball;
  for(const p of S.P){if(only!=null&&p.team!==only)continue;if(p.human&&!AUTO)continue;stamina(p,S.aiSprint.runner===p||S.aiSprint0.runner===p,dt);if(busy(p))continue;if(b.owner===p){aiOwner(p,dt);continue}
    if(!b.owner&&wantsHeader(p,b)&&strikeContact(p,true)==='header'){
      doShot(p,.54,'header',goalX(p.team),H/2+(Math.random()-.5)*68);continue;
    }
    if (!b.owner && (p.team||AUTO) && !gkp(p) && p.kc<=0 && (b.deflected || b.last?.team===p.team) && b.last!==p &&
      (p.team?p.x<240:p.x>W-240) && b.vz<0 && b.z>AIR.foot && Math.random()<dt*(p.team?(diff.tk*8+1.4)*diff.shotPower:2.3)) {
      const contact=strikeContact(p);
      if (contact) {doShot(p,.36,contact,goalX(p.team),H/2+(Math.random()-.5)*68);continue}
    }
    // Gardienne au contact d'une attaquante dans sa surface : elle plonge dans les pieds. Un seul essai ;
    // si elle le rate, elle reste au sol un instant et l'attaquante l'a dribblée.
    if(gkp(p)&&b.owner&&b.owner.team!==p.team&&!gkp(b.owner)&&inBox({team:p.team,x:b.owner.x,y:b.owner.y})&&p.cd<=0&&p.stun<=0&&dist(p,b.owner)<PR*2+16){const o=b.owner;
      const ch=clamp((.35+saveP(p,0)*.6-(o.st[4]-5)*.03)*(p.team?diff.save:1),.3,.95);
      if(Math.random()<ch){take(p);o.stun=.35;o.vx*=.3;o.vy*=.3;S.log.saves[p.team]++;say('Dans les pieds !',p.x,p.y-30,'#9fe8ff');sfx('tackle',p.x);continue}
      p.cd=1.1;p.stun=.5;p.vx=p.vy=0;say('Dribblée !',p.x,p.y-30,'#ffd23f');continue}
    const o=b.owner,rate=(p.team?diff.tk*8:isManaging()?1.49:.9)*(gkp(p)?1:.6+p.st[3]*.08);
    if(o&&o.team!==p.team&&!gkp(o)&&p.cd<=0&&!gkp(p)&&dist(p,o)<(p.team?diff.tackleRange:50)+22&&Math.random()<rate*dt){const dd=dist(p,o)||1,back=((o.x-p.x)*o.fx+(o.y-p.y)*o.fy)/dd>.35;
      if(dd<34&&Math.random()<.55){poke(p,o);continue}
      if(!back||Math.random()<(inBox(p)?.02:.06)){slide(p,o.x+o.vx*.15,o.y+o.vy*.15);continue}
      if(dd<40){poke(p,o);continue}}
    aiOff(p,dt,ch[p.team])}
}

function hud(){$('sA').textContent=S.score[0];$('sB').textContent=S.score[1]}
function clock(){if(S.shootout){const s=`TAB ${S.shootout.sc[0]}-${S.shootout.sc[1]}`;if(s!==lastClk){lastClk=s;$('clk').textContent=s}return}const t=Math.floor((matchRules.length-S.t)/matchRules.length*5400),s=`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;if(s!==lastClk){lastClk=s;$('clk').textContent=s}}
