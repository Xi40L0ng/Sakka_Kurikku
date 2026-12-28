// ---------- AI ----------
const sprintBoost = p => p.tr==='fusee'?1.68:1.55;
// Le plafond baisse avec les minutes et l'effort. Il reste acquis sur le banc.
const limitOf=p=>p.cap??1;
const energyText=p=>Math.round(p.stam*100)+' / '+Math.round(limitOf(p)*100);
function stamina(p,sprinting,dt){
 const endurance=clamp(en(p),0,10),r=endurance/10;
 const effort=clamp(Math.hypot(p.vx,p.vy)/180,0,1.35);
 const minutes=dt/Math.max(1,matchRules.length);
 const load=gkp(p)?.22:.58+.52*effort+(sprinting?1.38:0);
 const defensiveLoad=isManaging()&&!p.team&&!gkp(p)&&S.ball.owner?.team===1?(S.manager.press==='hunt'?1.7:S.manager.press==='wait'?.72:1):1;
 // Altitude uniquement face au club résident. Sur terrain neutre, même règle pour les deux camps.
 const visiting=pitchId==='takamine'&&!gkp(p)&&teamPlan(p.team)!=='takamine'&&teamPlan(1-p.team)==='takamine';
 const loss=minutes*(visiting?1.22:1)*(.64-.42*r)*load*defensiveLoad*(p.tr==='moteur'?.80:1);
 p.cap=Math.max(Math.min(.34,limitOf(p)),limitOf(p)-loss);
 const rate=sprinting?-(.69-endurance*.043)*(visiting?1.15:1)*(p.tr==='moteur'?.48:1):.075+endurance*.017;
 p.stam=clamp(p.stam+rate*dt,0,p.cap);
}

function updateAISprint(chase,dt,t=1){
  const sprint=t?S.aiSprint:S.aiSprint0,b=S.ball,pressing=!t&&isManaging()?S.manager.press:'club',cfgS=t?diff:{sprintRest:pressing==='hunt'?.58:.77,sprintLength:1,pressSprint:pressing!=='wait'};
  const carrier=b.owner?.team===t&&!gkp(b.owner)&&!busy(b.owner)?b.owner:null;
  const candidate=carrier||(!b.owner||cfgS.pressSprint?chase:null);
  const gap=candidate?dist(candidate,b):0;
  if(sprint.runner){
    sprint.left-=dt;
    if(sprint.runner!==candidate||sprint.left<=0||sprint.runner.stam<=.12||(!carrier&&gap<24)){
      sprint.runner=null;
      sprint.cooldown=cfgS.sprintRest;
    }
    return;
  }
  sprint.cooldown=Math.max(0,sprint.cooldown-dt);
  if(sprint.cooldown>0||!candidate||candidate.stam<.42)return;
  const room=carrier?(t?carrier.x>150:carrier.x<W-150)&&nearOpp(carrier)>26:gap>56&&gap<245&&b.z<100;
  if(room){
    sprint.runner=candidate;
    sprint.left=(.66+en(candidate)*.048)*cfgS.sprintLength;
  }
}
function aiPace(p){
  return PACE.ai*sv(p)*(.88+.12*p.stam)*(p.team?diff.pace:1)*(S.aiSprint.runner===p||S.aiSprint0.runner===p?sprintBoost(p):1)*(p.boost>0?1.18:1);
}
function aiOwner(p,dt){
  const gx=p.team?0:W,dir=p.team?-1:1,club=attackIdentity(p.team),plan=STYLES[club];p.hold+=dt;
  if(soloServe(p))return;
  if(gkp(p)){move(p,0,0,0,dt);if(p.hold>.7){const m=best(p,club==='ganbare'||p.tr==='relance'&&club!=='gourmandes');if(m)pass(p,m);else kick(p,W/2,p.y+(Math.random()-.5)*300,720,.1)}return}
  p.th-=dt;
  if(p.th<=0){p.th=plan.delay*(p.team?diff.think:.22)*(.7+Math.random()*.6);
    const dg=Math.hypot(gx-p.x,H/2-p.y),pr=nearOpp(p),rg=(isManaging()?.48+.52*STYLES[teamPlan(p.team)].shoot:plan.shoot)*(p.tr==='canon'?370:isManaging()?277:250)*(p.team?diff.shotRange:1);
    if(dg<rg&&Math.random()<.5+(rg-dg)/450){const ty=H/2+(Math.random()<.5?-1:1)*Math.random()*(GH/2-20);
      launchShot(p,gx,ty,(820+Math.random()*130)*fp(p),(p.team?diff.err:.22)*fa(p)*(p.tr==='canon'&&dg>190?.5:1),null,.75,false);return}
    if(club==='takamine'&&dg>105&&p.hold>.12){
      const pivot=S.P.find(q=>q.team===p.team&&q!==p&&!busy(q)&&q.tr==='pivot');
      if(pivot){
        const ahead=(pivot.x-p.x)*dir,gap=dist(p,pivot);
        const cross=Math.abs(p.y-H/2)>90&&Math.abs(gx-pivot.x)<215&&ahead>-65;
        if(gap>100&&gap<490&&(cross||ahead>152)&&Math.random()<(cross?.86:.54)){
          const x=clamp(pivot.x+dir*Math.min(55,Math.max(0,ahead)*.22),61,W-61);
          lob(p,x,pivot.y+(H/2-pivot.y)*.32,true);
          return;
        }
      }
    }
    const pl=S.plan[p.team].att;
    if(pl&&(!isManaging()||p.hold>.14||pr<57)&&Math.random()<plan.through){for(const q of S.P){const a=pl[q.id];if(q.team===p.team&&a&&a.k==='profondeur'&&(a.x-p.x)*dir>60&&(!isManaging()||dist(q,a)<173&&dist(p,a)<495)&&lane(p,a)){throughBall(p,q,a.x+dir*10,a.y);return}}}
    if (dg < 340 && Math.abs(p.y - H/2) > 102 && Math.random() < .4) {
      const receiver = S.P.find(q => q.team === p.team && q.role === 'fwd' && q !== p);
      if (receiver && dist(p,receiver) > 90 && Math.abs(gx - receiver.x) < 225) {
        lob(p, receiver.x, receiver.y, true);
        return;
      }
    }
    if(pr<(isManaging()?72:60)&&Math.random()<plan.evade){const m=best(p);if(m){pass(p,m);return}}
    if(p.hold>(isManaging()?.34:.15)&&Math.random()<plan.relay){const m=best(p);if(m&&(m.x-p.x)*dir>(club==='gourmandes'?(isManaging()&&pr>64?12:-45):40)){pass(p,m);return}}
    let ax=gx-p.x,ay=H/2-p.y;const n=Math.hypot(ax,ay)||1;ax/=n;ay/=n;
    for(const q of S.P){if(q.team===p.team)continue;const d=dist(p,q);if(d<85&&d>0){ax+=(p.x-q.x)/d*(85-d)/55;ay+=(p.y-q.y)/d*(85-d)/55}}
    if(teamPlan(p.team)==='shimokita'&&pr<110&&dg>95){
      const rival=S.P.find(q=>q.team!==p.team&&dist(p,q)<pr+1);
      if(rival){if(!p.feint||p.hold>p.feint.until)p.feint={until:p.hold+.6,side:p.y<80?1:p.y>H-80?-1:rival.y>=p.y?-1:1};
        ay+=p.feint.side*(110-pr)/58;ax+=dir*.34}
    }else p.feint=null;
    p.dx=ax;p.dy=ay}
  const n=Math.hypot(p.dx,p.dy)||1;move(p,(p.dx||dir)/n,p.dy/n,aiPace(p),dt);
}
function aiOff(p,dt,ch){
  const b=S.ball,dir=p.team?-1:1,sp=aiPace(p);
  if(gkp(p)){const gl=p.team?W-26:26,db=Math.abs(b.x-gl),anticipation=(p.team?diff.anticipation:1)*(p.order==='sweep'?1.32:p.order==='line'?.58:1),rc=(p.tr==='sortie'?155:115)*anticipation;
    const own=b.owner;if(own&&own.team!==p.team&&!gkp(own)){const dg=Math.hypot(own.x-gl,own.y-H/2)||1;
      // Attaquante lancée vers le but : la gardienne sort réduire l'angle sur la ligne ballon-but.
      if(dg<240){const out=Math.min(Math.max(dg-30,0),(p.tr==='sortie'?115:85)*anticipation+20);return steer(p,gl+(own.x-gl)/dg*out,H/2+(own.y-H/2)/dg*out,sp*1.15,dt)}}
    let tx=gl+dir*(db<170?Math.min(40,(170-db)*.4):0),ty=clamp(H/2+(b.y-H/2)*.55,GT+12,GB-12);
    if(!b.owner&&b.vx*dir<-200){const t=(gl-b.x)/b.vx;if(t>0&&t<1.2)ty+=(clamp(b.y+b.vy*t,GT-8,GB+8)-ty)*anticipation}
    else if(!b.owner&&db<rc&&Math.abs(b.y-H/2)<140&&Math.hypot(b.vx,b.vy)<400){tx=b.x;ty=b.y}
    return steer(p,tx,ty,sp*1.05,dt)}
  if(!b.owner&&aerialSkill(p)&&b.last!==p&&canHead(b)){
    const drop=receptionPoint(b);
    if(drop&&dist(p,drop)<48+drop.time*sp*1.12)return steer(p,drop.x,drop.y,sp*1.06,dt);
  }
  if(isManaging()&&!b.owner&&b.passTo===p&&!b.deflected){
    const t=clamp(((p.x-b.x)*b.vx+(p.y-b.y)*b.vy)/(b.vx*b.vx+b.vy*b.vy||1),.01,.36);
    return steer(p,clamp(b.x+b.vx*t,PR,W-PR),clamp(b.y+b.vy*t,PR,H-PR),sp*1.03,dt)
  }
  if(p.run>0&&S.aiSprint.runner!==p){p.run-=dt;return steer(p,p.rx,p.ry,sp*1.12,dt)}
  const att=S.plan[p.team].att?.[p.id];
  if(att)return steer(p,att.x,att.y,sp*(att.run?1.08:.95),dt);
  const dfd=S.blk[p.team].asg?.[p.id];
  if(dfd&&!dfd.press){const tight=p.team?diff.anticipation:1,sh0=p.team?0:TS[curTac()]||0;
    const fx=p.hx+(b.x-W/2)*.55-dir*30+sh0,fy=p.hy*.7+b.y*.3;
    return steer(p,clamp(fx+(dfd.x-fx)*tight,PR,W-PR),clamp(fy+(dfd.y-fy)*tight,PR,H-PR),sp*.95,dt)}
  if(dfd&&dfd.press&&b.owner){const o=b.owner;
    if(dist(p,o)>(p.team?diff.pressRange:Infinity)){const ang=Math.atan2(H/2-o.y,ownGoalX(p.team)-o.x);return steer(p,o.x+Math.cos(ang)*70,o.y+Math.sin(ang)*70,sp*.9,dt)}
    return steer(p,o.x+o.vx*.15,o.y+o.vy*.15,sp*1.03,dt)}
  if (p === ch) {
    const target = crossingPoint(b);
    return steer(p, target?.x ?? b.x + b.vx*.15, target?.y ?? b.y + b.vy*.15, sp*1.03,dt);
  }
  const own=b.owner&&b.owner.team===p.team,sh=p.team?0:TS[curTac()]||0;
  let tx=p.hx+(b.x-W/2)*.55+(own?dir*110:-dir*30)+sh,ty=p.hy*.7+b.y*.3;
  if(p.role==='def'){tx=p.hx+(b.x-W/2)*.4+sh*.6;tx=p.team?Math.max(tx,W*.45):Math.min(tx,W*.55)}
  steer(p,clamp(tx,40,W-40),ty,sp*.85,dt);
}
function chaser(t){const b=S.ball;if(b.owner&&(b.owner.team===t||gkp(b.owner)))return null;const target=b.deflected?(crossingPoint(b)||b):b;let bp=null,bd=t&&b.owner?diff.pressRange:Infinity;for(const p of S.P){if(p.team!==t||gkp(p)||(p.human&&!AUTO)||busy(p))continue;const d=dist(p,target);if(d<bd){bd=d;bp=p}}return bp}
function separate(){const P=S.P;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],c=P[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<PR*2){const o=(PR*2-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;c.x+=ux*o;c.y+=uy*o}}}
function ballImpact(p,b){
  const rvx=b.vx-p.vx,rvy=b.vy-p.vy;
  const speed=Math.hypot(rvx,rvy);
  const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy);
  const nx=d>.1?dx/d:(speed?-rvx/speed:p.fx);
  const ny=d>.1?dy/d:(speed?-rvy/speed:p.fy);
  return {rvx,rvy,nx,ny,speed,closing:Math.max(0,-(rvx*nx+rvy*ny))};
}
function deflect(p,contact,kind){
  const b=S.ball, response=DEFLECTION[kind];
  const {rvx,rvy,nx,ny,speed,closing}=contact;
  const impulse=closing*response.turn;
  b.owner=null;
  b.vx=(rvx+impulse*nx)*response.retain+p.vx*.66;
  b.vy=(rvy+impulse*ny)*response.retain+p.vy*.66;
  // Keep the contact height and let the existing flight and bounce physics take over.
  b.vz=clamp(b.vz*.28+response.lift+closing*response.angle+speed*.075,0,320);
  b.last=p;
  b.kid++;
  b.fire=false;
  b.glow=null;
  b.finish=null;
  b.passTo=null;
  b.deflected=true;
  p.kc=.34;
  say(response.label,p.x,p.y-32,'#a7ecff');
  sfx(kind==='parry'||gkp(p)?'save':kind==='tackle'?'tackle':'block',b.x,clamp(closing/420,.62,1.30));
}
function tackles(){const b=S.ball;
  for(const p of S.P){if(!(p.sl>0)||p.hit)continue;const o=b.owner;
    if(o&&o.team!==p.team&&!gkp(o)&&dist(p,o)<PR*2+9){p.hit=true;
      const base=tc(p)+(p.human?.1:p.team?diff.tk*.3:0);
      let c=base*(p.team?diff.tackleQuality:1)-(cl(o)-5)*.025-(o.tr==='mur'?.2:0)-eff(o,'dodgeTac');
      if(o.dodge>0){o.dodge=0;say('Esquive !',o.x,o.y-34,'#ffd9a8');continue}
      const behind=p.fx*o.fx+p.fy*o.fy>.55,ok=Math.random()<clamp(c,.04,.96);
      // Arbitre plus clément, surtout dans la surface (moins de penaltys sifflés pour des contacts légers).
      const box=inBox({team:p.team,x:o.x,y:o.y});
      if(Math.random()<(ok?(behind?.08:.01):(behind?.22:.04))*(box?.5:1)){o.stun=.45;foul(p,o,behind);return}
      if(ok){S.log.slideWin[p.team]++;pls(p).tk++;o.stun=.45;o.kc=.6;pop(p);breakCombo(o.team)}}
    else if(!o&&b.z<10&&dist(p,b)<PR+BR+8){
      const impact=ballImpact(p,b);
      if(impact.closing>40){p.hit=true;deflect(p,impact,'tackle')}
    }}}
function pickup(){const b=S.ball;if(b.owner||S.state!=='play'||b.deflected&&b.vz>95&&b.z<=AIR.foot)return;const sp=Math.hypot(b.vx,b.vy);
  for(const p of S.P){if(p.kc>0||busy(p)||(p.missK===b.kid&&p.missT>0))continue;const g=gkp(p)&&inBox(p);if(b.z>(g?34:AIR.foot))continue;
    const intended=b.passTo===p;
    if(dist(p,b)<(g?PR+BR+12+(p.st[0]-5)*1.4:PR+BR+3+(intended?2:0))){
      const aerial=b.finish==='volley'||b.finish==='header';
      if(g&&sp>(aerial?270:380)&&b.last&&b.last.team!==p.team){
        const impact=ballImpact(p,b);
        if(impact.closing<12)continue;
        const reaction=p.team?diff.save:1;
        const stop=clamp(saveP(p,sp)*reaction*(b.fire?.58:b.glow?.71:1)*(aerial?.86:1),.05,.95);
        const roll=Math.random();
        if(roll<stop){
          if(sp<470||roll<stop*.47){S.log.saves[p.team]++;keeperStop(p);take(p);sfx('save',p.x);say('Arrêt !',p.x,p.y-30)}
          else{keeperStop(p);deflect(p,impact,'parry')}
        }else if(roll<stop+.17*reaction)deflect(p,impact,'brush');
        else p.kc=.38;
        return;
      }
      const impact=ballImpact(p,b);
      if(!g&&b.shotBy&&b.shotBy.team!==p.team&&sp>330&&impact.closing>sp*.48){
        deflect(p,impact,'block');
        return;
      }
      const control = cl(p);
      const softTouch=156+control*12+(intended?105:0);
      const ch = g ? 1 : clamp(1 - Math.max(0,sp-softTouch) / (180 + control * 42), .035 + control * .014, 1);
      if(Math.random()<ch){
        if(g&&b.shotBy&&b.shotBy.team!==p.team)sfx('save',p.x,.75);
        take(p);return;
      }
      p.missK=b.kid;p.missT=.4;
      if(sp>245&&impact.closing>95){deflect(p,impact,'brush');return}
    }}}
function rollBall(b,dt){
  const speed=Math.hypot(b.vx,b.vy);
  if(speed===0)return;
  // Le terme constant immobilise les passes qui s’enfoncent dans la neige.
  // Le freinage ne commence qu’au retour au sol. Même loi pour les deux camps.
  const k=S?.sky, snow=k==='snow', dome=k==='indoor';
  // D’abord légère, la résistance augmente avec la neige accumulée.
  // Une passe courte reste viable. Un nouveau contact repart à zéro.
  if(snow&&b.snowTouch!==b.kid){b.snowTouch=b.kid;b.snowRun=0}
  const packed=snow?clamp(((b.snowRun||0)-92)/122,0,1):0;
  const scale=snow?1.12+.66*packed:dome?.85:k==='rain'?.86:1;
  const drag=BALL.rollDrag*scale, offset=BALL.rollFriction*(snow?1.27+1.94*packed:scale)/drag;
  const time=Math.min(dt,Math.log1p(speed/offset)/drag);
  const loss=-Math.expm1(-drag*time);
  const distance=(speed+offset)*loss/drag-offset*time;
  if(snow)b.snowRun=(b.snowRun||0)+distance;
  const nextSpeed=time<dt?0:Math.max(0,speed-(speed+offset)*loss);
  b.x+=b.vx*distance/speed;
  b.y+=b.vy*distance/speed;
  b.vx*=nextSpeed/speed;
  b.vy*=nextSpeed/speed;
}
function reboundOffFrame(b,oldX,oldY,oldZ){
  if(b.vx===0)return;
  const dir=Math.sign(b.vx),face=dir>0?W-BR:BR;
  if((oldX-face)*dir>0||(b.x-face)*dir<0||b.x===oldX)return;
  const part=(face-oldX)/(b.x-oldX);
  const y=oldY+(b.y-oldY)*part,z=oldZ+(b.z-oldZ)*part;
  const post=Math.abs(y-GT)<Math.abs(y-GB)?GT:GB;
  const isPost=Math.abs(y-post)<=BR+2&&z<FRAME_HEIGHT+BR;
  const isBar=!isPost&&y>GT&&y<GB&&Math.abs(z-FRAME_HEIGHT)<=BR+1;
  if(!isPost&&!isBar)return;
  const speed=Math.hypot(b.vx,b.vy);
  b.x=face-2*dir;b.y=y;b.z=Math.max(0,z);
  b.vx*=-.67;
  if(isPost){b.vy=b.vy*.74+(y-post)*15;b.vz=Math.max(b.vz,105+Math.min(speed*.13,115))}
  else{b.vy*=.79;b.vz=(z>FRAME_HEIGHT?1:-1)*Math.max(76,Math.abs(b.vz)*.76)}
  b.deflected=true;b.fire=false;b.glow=null;b.finish=null;b.passTo=null;b.kid++;
  if(b.shotBy){b.shotBy.rattle=performance.now();netEv('miss',[netIdx(b.shotBy)])}
  S.frameHit={x:dir>0?W:0,y:isPost?post:y,z:isBar?FRAME_HEIGHT:z,bar:isBar,t:performance.now()};
  S.shake=Math.max(S.shake,.32);
  say(isBar?'Barre !':'Poteau !',face,y-z-20,'#fff2a1');
  sfx(isBar?'bar':'post',b.x);
}
function ballPhys(dt,ig){const b=S.ball;
  if(b.owner){
    const o=b.owner,previousX=b.x,previousY=b.y,follow=-Math.expm1(-BALL.follow*dt);
    b.z=b.vz=0;
    b.x+=(o.x+o.fx*17+o.vx*.038-b.x)*follow;
    b.y+=(o.y+o.fy*17+o.vy*.038-b.y)*follow;
    if(gkp(o)||!(b.y>GT+BR&&b.y<GB-BR))b.x=clamp(b.x,BR,W-BR);
    b.y=clamp(b.y,BR,H-BR);
    b.vx=(b.x-previousX)/dt;b.vy=(b.y-previousY)/dt;
  }else{
    const oldX=b.x,oldY=b.y,oldZ=b.z;
    if(b.z>0||b.vz>0){
      const travel=airTravel(dt),loss=Math.pow(AIR.drag,dt);
      b.x+=b.vx*travel;b.y+=b.vy*travel;
      if(S.sky==='wind'&&b.z>4)b.vy+=Centre.gust()*dt;
      b.z+=(b.vz-GR*dt/2)*dt;b.vz-=GR*dt;
      b.vx*=loss;b.vy*=loss;
      if(b.z<=0){
        b.z=0;
        if(b.vz<-125){sfx('bounce',b.x,clamp(-b.vz/430,.35,.85));b.vz=-b.vz*.31}else b.vz=0;
        b.vx*=.87;b.vy*=.87;
      }
    }else rollBall(b,dt);
    if(!ig)reboundOffFrame(b,oldX,oldY,oldZ);
    if(b.y<BR){b.y=BR;b.vy=Math.abs(b.vy)*BALL.rebound}if(b.y>H-BR){b.y=H-BR;b.vy=-Math.abs(b.vy)*BALL.rebound}
    if(ig){if(b.x<-24){b.x=-24;b.vx=Math.abs(b.vx)*.2}if(b.x>W+24){b.x=W+24;b.vx=-Math.abs(b.vx)*.2}if(b.x<0||b.x>W)b.y=clamp(b.y,GT+BR,GB-BR)}
    else if(!(b.y>GT&&b.y<GB&&b.z<FRAME_HEIGHT)){if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx)*BALL.rebound}if(b.x>W-BR){b.x=W-BR;b.vx=-Math.abs(b.vx)*BALL.rebound}}}
  if(!ig){if(b.x<-3)goal(1);else if(b.x>W+3)goal(0)}
  const bs=Math.hypot(b.vx,b.vy),colored=b.glow||(b.fire?DEFAULT_FIRE:null);
  if(!b.owner&&(bs>495||colored&&bs>165)){
    const n=performance.now();
    S.fx.push({x:b.x+(Math.random()-.5)*11,y:b.y-b.z+(Math.random()-.5)*11,t:n,r:2+Math.random()*(colored?4.7:2.5),color:colored?.hot});
  }
}
function goal(t,alreadyHeard=false){if(S.state!=='play'||S.shootout)return;const b=S.ball;S.log.goals.push({t,type:b.fromSet==='pen'&&b.shotBy?'pen':b.fromSet&&b.shotBy?'cf':b.fire||b.glow?'feu':b.finish||(b.shotBy?(Math.hypot(goalX(t)-b.shotBy.x,H/2-b.shotBy.y)>260?'loin':'normal'):'autre'),tier:b.shotBy?.tier||b.last?.tier||'?'});S.score[t]++;S.state='goal';S.msgT=3;
  S.chatter.bubble=null;
  S.scorer=b.shotBy?.team===t?b.shotBy:b.last?.team===t?b.last:null;
  {const sc=S.scorer,min=Math.min(90,Math.floor((matchRules.length-S.t)/matchRules.length*90)+1);let as=null;
   if(sc){pls(sc).g++;if(sc.from&&sc.from!==sc&&sc.fromT-S.t<8){as=sc.from;pls(as).a++;Centre.link(as,sc,3)}}
   S.log.onT[t]++;
   const how=b.fromSet==='pen'?'pen.':b.finish==='header'?'tête':b.finish==='volley'?'volée':'';
   S.log.scorers.push(sc?{team:t,id:sc.id,n:sc.n,min,how,as:as?.n}:{team:t,n:'Contre son camp',min,how:'csc'})}
  S.sub=!S.scorer&&b.last?'But contre son camp':b.deflected&&b.shotBy?.team===t?'But sur une frappe déviée !':b.finish==='header'?'But de la tête !':b.finish==='volley'?'But sur une volée !':b.finish==='first'?'But en reprise !':TEAM[t].name+vb(t,' marque',' marquent');
  if(t===0){const n=S.combo;if(b.fire||n>=2){S.style+=300*Math.max(1,n);S.sub=b.fire?`But enflammé${n>=2?' · combo x'+n:''} !`:`But combo x${n} !`}else S.style+=100;
    if(S.score[0]-S.score[1]>=3&&!S.mercyAsked){S.mercyAsked=true;S.askMercy=true}}
  S.combo=0;S.fire=0;if(S.side1){S.side1.combo=0;S.side1.fire=0}S.cut=null;S.sp=null;S.next=1-t;b.owner=null;S.shake=.5;hud();if(!alreadyHeard)sfxGoal(t===0)}
function endMatch(){if(S.ended)return;if(NET.on)return netEnd();coachPeriod(true);S.ended=true;running=false;sfx('final');updateMatchAudio();const[a,c]=S.score,r=S.shootout?(S.shootout.sc[0]>S.shootout.sc[1]?'v':'d'):a>c?'v':a<c?'d':'n',prevBest=cfg.bestStyle;Centre.record();cfg.rec[r]++;cfg.bestStyle=Math.max(cfg.bestStyle,S.style);save();
  renderEnd(r,S.style>0&&S.style>prevBest);
  recTxt();$('end').hidden=false;
  if(LAST_MODE==='run'&&cfg.run){const so=S.shootout,won=so?so.sc[0]>so.sc[1]:a>c,sc=`${a}-${c}${so?`, ${so.sc[0]}-${so.sc[1]} aux tirs au but`:''}`;
    runAfterMatch(won,sc);$('again').hidden=true;$('toSquad').textContent=cfg.run.over?'Voir la fin du tournoi':'Continuer le tournoi';
    $('rec2').textContent=won?(cfg.run.over==='won'?'🏆 Coupe Sakura remportée !':'Qualifiées pour le tour suivant · +'+(cfg.run.stage===1?300:400)+' ¥.'):'Éliminées. Le tournoi s\'arrête là.'}
  if(LAST_MODE==='career'&&CAREER_ON){Career.afterMatch(a,c,S.shootout);$('again').hidden=true;$('toSquad').textContent='Retour au bureau';$('rec2').textContent=Career.endLine()}}

// ---------- plan collectif ----------
const goalX=t=>t?0:W,ownGoalX=t=>t?W:0;
function planAttack(t,dt){
  const pl=S.plan[t];pl.left-=dt;
  const b=S.ball,o=b.owner;
  if(!o||o.team!==t||gkp(o)||S.state!=='play'){pl.att=null;pl.carrier=null;return}
  if(pl.att&&pl.left>0&&pl.carrier===o)return;
  pl.left=.45;pl.carrier=o;
  const dir=t?-1:1,mates=S.P.filter(p=>p.team===t&&p!==o&&!gkp(p)&&!(p.human&&!AUTO));
  const opp=S.P.filter(q=>q.team!==t&&!gkp(q));
  if(!mates.length||!opp.length){pl.att=null;return}
  const lineX=t?Math.min(...opp.map(q=>q.x)):Math.max(...opp.map(q=>q.x));
  const A={};
  const sup=[...mates].sort((a,c)=>dist(a,o)-dist(c,o))[0];
  const rest=mates.filter(p=>p!==sup).sort((a,c)=>(c.x-a.x)*dir);
  const wing=Math.abs(o.y-H/2)>105,final=(o.x-W/2)*dir>W*.14;
  const side=o.y<H/2?1:-1;
  A[sup.id]={x:clamp(o.x-dir*55,30,W-30),y:clamp(o.y+side*88,30,H-30),k:'soutien'};
  if(wing&&final){
    const gx=goalX(t)-dir*64;
    rest.forEach((p,i)=>{A[p.id]=i===0?{x:gx,y:H/2+side*52,k:'poteau',run:true}:{x:goalX(t)-dir*112,y:H/2-side*18,k:'axe',run:true}});
  }else if(rest.length){
    const deep=rest[0];
    let ty=deep.y;
    const near=opp.reduce((m,q)=>!m||Math.abs(q.y-deep.y)<Math.abs(m.y-deep.y)?q:m,null);
    if(near&&Math.abs(near.y-deep.y)<60)ty=deep.y+(deep.y>near.y?55:-55);
    const tx=clamp(lineX+dir*58,70,W-70);
    if((tx-o.x)*dir>30)A[deep.id]={x:tx,y:clamp(ty,45,H-45),k:'profondeur',run:true};
    if(rest[1]){const r2=rest[1];A[r2.id]={x:clamp(o.x+dir*90,40,W-40),y:clamp(H/2-side*70,45,H-45),k:'relais'}}
  }
  const club=attackIdentity(t),tilt=clubTilt(t);
  if(!wing||!final){
    if(club==='gourmandes'){
      // Deux relais proches, de part et d’autre de la porteuse.
      const offset=o.y<115?1:o.y>H-115?-1:side;
      A[sup.id]={x:o.x-dir*36,y:o.y+offset*81,k:'soutien'};
      if(rest[0])A[rest[0].id]={x:o.x+dir*112,y:o.y+offset*50,k:'relais',run:true};
      if(rest[1])A[rest[1].id]={x:o.x+dir*41,y:o.y-offset*102,k:'relais'};
    }else if(club==='ganbare'){
      const safety=rest[1];if(safety)A[safety.id]={x:ownGoalX(t)+dir*clamp(Math.abs(o.x-ownGoalX(t))*.65,128,418),y:H/2-side*64,k:'couverture'};
      if(rest[0])A[rest[0].id]={x:lineX+dir*76,y:H/2+side*105,k:'profondeur',run:true};
    }else if(club==='orages'){
      A[sup.id]={x:o.x+dir*66,y:o.y+side*115,k:'relais',run:true};
      if(rest[1])A[rest[1].id]={x:o.x+dir*175,y:H/2-side*130,k:'profondeur',run:true};
    }else if(club==='yukimori'){
      A[sup.id]={x:o.x-dir*52,y:o.y+side*72,k:'soutien'};
      if(rest[0])A[rest[0].id]={x:o.x+dir*148,y:o.y+side*55,k:'relais',run:true};
      if(rest[1])A[rest[1].id]={x:o.x+dir*68,y:o.y-side*83,k:'relais'};
    }else if(club==='minatoya'){
      const wide=rest.find(q=>q.id==='mom')||rest[1]||sup;
      const nine=mates.find(q=>q.id==='man'&&q!==wide)||rest.find(q=>q!==wide);
      A[wide.id]={x:o.x+dir*185,y:H/2+side*158,k:'profondeur',run:true};
      if(nine)A[nine.id]={x:lineX+dir*60,y:H/2-side*50,k:'profondeur',run:true};
    }else if(club==='hagane'){
      A[sup.id]={x:o.x-dir*28,y:o.y+side*96,k:'soutien'};
      if(rest[0])A[rest[0].id]={x:o.x+dir*165,y:o.y+side*37,k:'profondeur',run:true};
      if(rest[1])A[rest[1].id]={x:o.x+dir*90,y:o.y-side*94,k:'relais'};
    }else if(club==='shimokita'){
      A[sup.id]={x:o.x-dir*74,y:o.y+side*144,k:'soutien'};
      if(rest[1])A[rest[1].id]={x:o.x+dir*95,y:H/2-side*184,k:'écart'};
      if(rest[0])A[rest[0].id]={x:o.x+dir*(165+Math.sin(S.t*1.6)*55),y:H/2+side*151,k:'profondeur',run:true};
    }
  }
  if(club==='takamine'){
    const pivot=mates.find(q=>q.tr==='pivot');
    if(pivot){
      A[pivot.id]={x:clamp(o.x+dir*(wing&&final?128:254),74,W-74),y:H/2+side*(wing?30:48),k:'pivot',run:true};
      const wide=mates.find(q=>q!==pivot&&q.role==='mid');
      if(wide&&!wing)A[wide.id]={x:o.x+dir*94,y:H/2+side*167,k:'écart',run:true};
    }
  }
  for(const a of Object.values(A)){a.x=clamp(a.x+tilt*.46,30,W-30);a.y=clamp(a.y,36,H-36)}
  Centre.direct(t,A,o,true);
  pl.att=A;
}
function planDefense(t,dt){
  const bl=S.blk[t];bl.left-=dt;const b=S.ball,o=b.owner;
  if(!o||o.team===t||gkp(o)||S.state!=='play'){bl.asg=null;return}
  if(bl.asg&&bl.left>0&&bl.carrier===o)return;
  bl.left=.3;bl.carrier=o;
  const own=ownGoalX(t),field=S.P.filter(p=>p.team===t&&!gkp(p)&&!busy(p));
  const byBall=[...field].sort((a,c)=>dist(a,o)-dist(c,o));
  const A={},presser=byBall[0],rest=byBall.slice(1);
  if(presser&&!(presser.human&&!AUTO))A[presser.id]={press:true};
  const cover=rest[0];
  if(cover){const ang=Math.atan2(H/2-o.y,own-o.x);A[cover.id]={x:o.x+Math.cos(ang)*78,y:o.y+Math.sin(ang)*78,k:'cover'}}
  const free=rest.slice(1).filter(p=>!(p.human&&!AUTO));
  const marks=S.P.filter(q=>q.team!==t&&!gkp(q)&&q!==o).sort((a,c)=>Math.abs(a.x-own)-Math.abs(c.x-own));
  for(const m of marks){
    if(!free.length)break;
    const p=free.reduce((a,c)=>dist(c,m)<dist(a,m)?c:a);free.splice(free.indexOf(p),1);
    const dg=Math.hypot(own-m.x,H/2-m.y)||1;
    A[p.id]={x:m.x+(own-m.x)/dg*26+(o.x-m.x)*.18,y:m.y+(H/2-m.y)/dg*26+(o.y-m.y)*.18,k:'mark'};
  }
  const club=teamPlan(t),dir=t?-1:1,dep=Math.abs(o.x-own),tilt=clubTilt(t);
  if(club==='ganbare'&&dep>205){
    // L’attaquante attend au milieu, trois joueuses resserrent les lignes devant la surface.
    for(const [i,p] of byBall.entries())if(!p.human||AUTO){
      if(!i&&dep<420)continue;
      A[p.id]={x:own+dir*Math.min(dep*.76,(p.role==='def'?134:p.role==='fwd'?355:217)),
        y:H/2+(p.hy-H/2)*.52+(o.y-H/2)*.3,k:'bloc'};
    }
  }else if(club==='hagane'&&cover&&(!cover.human||AUTO)){
    const options=S.P.filter(q=>q.team===o.team&&q!==o&&!gkp(q)&&!busy(q));
    const outlet=options.sort((a,b)=>dist(a,o)-dist(b,o))[0];
    if(outlet)A[cover.id]={x:o.x*.59+outlet.x*.41,y:o.y*.59+outlet.y*.41,k:'pression'};
    bl.left=.17;
  }else if(club==='yukimori'){
    for(const a of Object.values(A))if(!a.press){a.y=.48*a.y+.27*o.y+.25*H/2;a.x-=dir*13}
  }else if(club==='minatoya'&&dep>250){
    const runner=field.find(q=>q.role==='fwd'&&q!==presser&&q!==cover&&(!q.human||AUTO));
    if(runner)A[runner.id]={x:own+dir*W*.55,y:H/2+(o.y<H/2?84:-84),k:'contre'};
  }else if(club==='takamine'&&cover&&(!cover.human||AUTO)){
    // Première joueuse sur le ballon, la deuxième ferme la sortie vers l’axe.
    A[cover.id]={x:o.x-dir*49,y:o.y+(o.y<H/2?42:-42),k:'pression'};
    const pivot=field.find(p=>aerialSkill(p)&&p!==presser&&p!==cover&&(!p.human||AUTO));
    if(pivot&&dep<270&&Math.abs(o.y-H/2)>86)A[pivot.id]={x:own+dir*98,y:H/2+(o.y-H/2)*.12,k:'couverture'};
  }else if(club==='orages'&&cover&&dep>250&&(!cover.human||AUTO)){
    A[cover.id]={x:o.x-dir*38,y:o.y+(o.y<H/2?37:-37),k:'pression'};
  }
  for(const a of Object.values(A))if(!a.press){
    a.x=clamp(a.x+tilt*.65+dir*(club==='orages'&&dep>310&&a.k==='mark'?51:club==='ganbare'?-14:0),24,W-24);
    if(club==='gourmandes')a.y=a.y*.78+o.y*.22;
    if(club==='shimokita'&&a.k==='mark')a.y+=a.y<H/2?-26:26;
  }
  coachDefence(t,byBall,o,A);
  Centre.direct(t,A,o,false);
  bl.asg=A;
}
function throughBall(p,m,tx,ty){
  const b=S.ball,d=Math.hypot(tx-b.x,ty-b.y);
  kick(p,clamp(tx,PR,W-PR),clamp(ty,PR,H-PR),clamp(d*1.05+170,280,850)*pp(p),.12*pe(p)*Centre.precision(p,m));
  b.passTo=m;
}
function drawRuns(h){
  const pl=S.plan[0];if(!pl.att||S.ball.owner!==h)return;
  cx.save();cx.lineWidth=2;cx.setLineDash([5,5]);cx.strokeStyle='rgba(167,236,255,.75)';cx.fillStyle='rgba(167,236,255,.9)';
  for(const p of S.P){const a=pl.att[p.id];if(!p.team&&a&&a.run&&dist(p,a)>30){
    seg2(p.x,p.y,a.x,a.y);const an=Math.atan2(a.y-p.y,a.x-p.x);
    cx.setLineDash([]);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(a.x-Math.cos(an-.45)*9,a.y-Math.sin(an-.45)*9);cx.lineTo(a.x-Math.cos(an+.45)*9,a.y-Math.sin(an+.45)*9);cx.closePath();cx.fill();cx.setLineDash([5,5])}}
  cx.restore()}
