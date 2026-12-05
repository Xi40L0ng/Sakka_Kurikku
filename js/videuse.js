// ---------- Mini-jeu « La videuse » (case Petit boulot du tournoi) ----------
// Une joueuse garde l'entrée du Karaoké Neko pendant 30 s : elle fauche les intrus à capuche
// avec le tacle glissé du match et laisse passer les clientes au ticket jaune.
// Sa vitesse et son tacle (stats du tournoi) comptent.
const MG_LEN=30,MG_MAX=450,MG_DOOR={x:W-64,y0:H/2-62,y1:H/2+62};
const MG_PAY={out:40,inn:10,hit:-60,miss:-30};
const MG_COLS=[['#ff8fb1','#c2456f'],['#7fd3ff','#2d7fb0'],['#ffd23f','#b38a0b'],['#9be37a','#4d8f2e'],['#c59bff','#6b3fb8'],['#ffb26b','#b9621c']];
const MG_HAIR=['#2b2220','#6b3b22','#d9a14a','#e8607d','#3a5cc8','#f2efe8','#8b4bb8','#1f6f5a'];
let MG=null;
function mgPerson(kind){
  const d=pick(Object.values(DB)),bad=kind==='bad',c=pick(MG_COLS),y=50+Math.random()*(H-100);
  return{kind,team:1,role:'f',x:-24,y,vx:0,vy:0,fx:1,fy:0,ph:Math.random()*6,sl:0,stun:0,state:'walk',
    sk:d.sk,hs:bad?'bob':d.hs,hc:bad?'#1d1f27':pick(MG_HAIR),ac:d.ac,acc:bad?'none':d.acc,str:bad?'':d.str,
    col:bad?'#2a2d38':c[0],dk:bad?'#0e0f14':c[1],spd:bad?68+Math.random()*26:50+Math.random()*24,wob:Math.random()*6,ty:MG_DOOR.y0+12+Math.random()*(MG_DOOR.y1-MG_DOOR.y0-24)};
}
function mgBg(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#262b38';g.fillRect(0,0,W,H);
  g.fillStyle='#2f3545';for(let x=0;x<W-120;x+=44)g.fillRect(x,0,1,H);
  g.fillStyle='#3a4050';g.fillRect(W-150,0,90,H);
  g.fillStyle='rgba(255,255,255,.07)';for(let y=20;y<H;y+=46)g.fillRect(40,y,90,22);
  for(const [x,y] of [[220,70],[480,H-60],[300,H-140],[620,90]]){const r=g.createRadialGradient(x,y,4,x,y,120);r.addColorStop(0,'rgba(255,214,140,.22)');r.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=r;g.fillRect(x-120,y-120,240,240)}
  g.fillStyle='#3b2450';g.fillRect(W-60,0,60,H);
  const dg=g.createLinearGradient(W-60,0,W,0);dg.addColorStop(0,'#ffcf7a');dg.addColorStop(1,'#ff9f5a');g.fillStyle=dg;g.fillRect(W-60,MG_DOOR.y0,60,MG_DOOR.y1-MG_DOOR.y0);
  const glow=g.createRadialGradient(W-60,H/2,10,W-60,H/2,170);glow.addColorStop(0,'rgba(255,190,110,.35)');glow.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=glow;g.fillRect(W-240,H/2-170,180,340);
  g.save();g.translate(W-30,H/2);g.rotate(-Math.PI/2);g.font='900 22px "M PLUS Rounded 1c",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.shadowColor='#ff4fa3';g.shadowBlur=14;g.fillStyle='#ffd0ea';g.fillText('KARAOKÉ',-170,0);g.fillText('NEKO',165,0);g.restore();
  for(const y of [MG_DOOR.y0-6,MG_DOOR.y1+6]){g.strokeStyle='#b3122f';g.lineWidth=4;g.beginPath();g.moveTo(W-150,y+(y<H/2?-70:70));g.quadraticCurveTo(W-110,y+(y<H/2?-28:28),W-64,y);g.stroke();
    for(const [px,py] of [[W-150,y+(y<H/2?-70:70)],[W-64,y]]){g.fillStyle='#f2c14e';g.beginPath();g.arc(px,py,5,0,7);g.fill()}}
  return c;
}
function startBouncer(who,done){
  const d=DB[who],st=i=>runEff(who,i);
  MG={who,done,t:-3,left:MG_LEN,spawn:.6,ppl:[],fx:[],n:{out:0,inn:0,hit:0,miss:0},
    B:{team:0,role:'f',x:W-210,y:H/2,vx:0,vy:0,fx:-1,fy:0,ph:0,sl:0,stun:0,cd:0,sk:d.sk,hs:d.hs,hc:d.hc,ac:d.ac,acc:d.acc,str:d.str},
    spd:150+st(0)*12,slv:330+st(3)*18,slcd:Math.max(.45,1.05-st(3)*.06),reach:22+st(3)*.8,
    ptr:null,hold:false,downAt:0,bg:mgBg(),last:performance.now(),ended:false};
  $('mgWho').textContent=`${d.n} · Vitesse ${fmt1(st(0))} · Tacle ${fmt1(st(3))}`;
  $('mgEnd').hidden=true;$('miniov').hidden=false;mgResize();requestAnimationFrame(mgLoop);
}
function mgResize(){const c=$('mc'),r=Math.min(2,devicePixelRatio||1);c.width=W*r;c.height=H*r}
function mgPt(e){const r=$('mc').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
function mgSlide(tx,ty){const B=MG.B;if(!MG||MG.t<0||MG.ended||B.sl>0||B.cd>0)return;
  let dx=tx-B.x,dy=ty-B.y,dd=Math.hypot(dx,dy);if(dd<4){dx=B.fx;dy=B.fy;dd=1}
  B.fx=dx/dd;B.fy=dy/dd;B.vx=B.fx*MG.slv;B.vy=B.fy*MG.slv;B.sl=.34;B.cd=MG.slcd;sfx('slide',B.x)}
function mgSay(t,x,y,c){MG.fx.push({t,x,y,c,b:performance.now()})}
function mgStep(dt){
  const B=MG.B;MG.t+=dt;if(MG.t<0)return;
  MG.left-=dt;if(MG.left<=0){MG.left=0;return mgFinish()}
  MG.spawn-=dt;if(MG.spawn<=0){const k=1-MG.left/MG_LEN;MG.spawn=1.5-.8*k+Math.random()*.4;MG.ppl.push(mgPerson(Math.random()<.42+.1*k?'bad':'ok'))}
  B.cd-=dt;
  if(B.sl>0){B.sl-=dt;const f=Math.pow(.25,dt);B.x+=B.vx*dt;B.y+=B.vy*dt;B.vx*=f;B.vy*=f;if(B.sl<=0)B.stun=.18}
  else if(B.stun>0)B.stun-=dt;
  else{let ux=(keys.d||keys.arrowright?1:0)-(keys.q||keys.a||keys.arrowleft?1:0),uy=(keys.s||keys.arrowdown?1:0)-(keys.z||keys.w||keys.arrowup?1:0),um=Math.hypot(ux,uy);
    let vx=0,vy=0;
    if(um){vx=ux/um*MG.spd;vy=uy/um*MG.spd}
    else if(MG.ptr&&(MG.ptr.mouse||MG.hold)){const dx=MG.ptr.x-B.x,dy=MG.ptr.y-B.y,dd=Math.hypot(dx,dy);if(dd>10){const s=MG.spd*Math.min(1,dd/60);vx=dx/dd*s;vy=dy/dd*s}}
    B.vx+=(vx-B.vx)*Math.min(1,dt*12);B.vy+=(vy-B.vy)*Math.min(1,dt*12);B.x+=B.vx*dt;B.y+=B.vy*dt;
    const m=Math.hypot(B.vx,B.vy);if(m>20){B.fx=B.vx/m;B.fy=B.vy/m}B.ph+=m*dt*.075}
  B.x=clamp(B.x,14,W-72);B.y=clamp(B.y,14,H-14);
  for(const p of MG.ppl){
    if(p.state==='down'){p.stun-=dt;p.sl=Math.max(0,p.sl-dt);if(p.stun<=0){p.state=p.kind==='bad'?'flee':'walk';p.sl=0}continue}
    if(p.state==='flee'){p.vx=-150;p.vy=0;p.fx=-1;p.fy=0}
    else{const dB=Math.hypot(p.x-B.x,p.y-B.y),tx=MG_DOOR.x,ty=p.ty;let dx=tx-p.x,dy=ty-p.y;const dd=Math.hypot(dx,dy)||1;dx/=dd;dy/=dd;
      let s=p.spd;
      if(p.kind==='bad'){p.wob+=dt*3;dy+=Math.sin(p.wob)*.35;if(dB<130&&B.sl<=0){const ax=(p.x-B.x)/dB,ay=(p.y-B.y)/dB;dy+=ay*.9;dx+=Math.max(0,ax)*.3;s*=1.7}}
      const m=Math.hypot(dx,dy)||1;p.vx=dx/m*s;p.vy=dy/m*s;p.fx=p.vx/s;p.fy=p.vy/s}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.y=clamp(p.y,14,H-14);p.ph+=Math.hypot(p.vx,p.vy)*dt*.075;
    if(p.state==='walk'&&B.sl<=0){const dx=p.x-B.x,dy=p.y-B.y,dd=Math.hypot(dx,dy);if(dd<24&&dd>0){p.x=B.x+dx/dd*24;p.y=B.y+dy/dd*24}}
    if(B.sl>0&&p.state==='walk'&&Math.hypot(p.x-B.x,p.y-B.y)<MG.reach){p.state='down';p.stun=1;p.sl=.34;p.vx=B.vx*.4;p.vy=B.vy*.4;sfx('tackle',p.x);
      if(p.kind==='bad'){MG.n.out++;mgSay(`Dehors ! +${MG_PAY.out}`,p.x,p.y-26,'#7dffa0')}else{MG.n.hit++;mgSay(`Pardon !! ${MG_PAY.hit}`,p.x,p.y-26,'#ff8a7a')}}
    if(p.state==='walk'&&p.x>=MG_DOOR.x-6&&p.y>MG_DOOR.y0&&p.y<MG_DOOR.y1){p.state='gone';
      if(p.kind==='bad'){MG.n.miss++;mgSay(`Intrus entré ${MG_PAY.miss}`,p.x-30,p.y-24,'#ffb86b')}else{MG.n.inn++;mgSay(`Bienvenue +${MG_PAY.inn}`,p.x-30,p.y-24,'#bfe8ff')}}
    if(p.x<-40)p.state='gone';
    if(p.state==='walk'&&p.x>MG_DOOR.x-6)p.x=MG_DOOR.x-6;
  }
  MG.ppl=MG.ppl.filter(p=>p.state!=='gone');
}
const mgMoney=()=>{const n=MG.n,v=n.out*MG_PAY.out+n.inn*MG_PAY.inn+n.hit*MG_PAY.hit+n.miss*MG_PAY.miss;return clamp(Math.round(v/10)*10,0,MG_MAX)};
function mgDraw(){
  const c=$('mc'),g=c.getContext('2d'),s=c.width/W,old=cx,save=[TEAM[0],TEAM[1]];
  g.setTransform(s,0,0,s,0,0);g.drawImage(MG.bg,0,0);
  cx=g;
  try{
    const all=[...MG.ppl,MG.B].sort((a,b)=>a.y-b.y);
    for(const p of all){const me=p===MG.B,bad=p.kind==='bad';
      g.save();g.translate(p.x,p.y+9);g.fillStyle=me?'rgba(255,210,63,.3)':bad?'rgba(255,80,70,.18)':'rgba(120,230,140,.18)';g.strokeStyle=me?'#ffd23f':bad?'rgba(255,95,80,.85)':'rgba(120,230,140,.85)';
      g.lineWidth=me?3:2.2;g.beginPath();g.ellipse(0,0,me?25:21,me?13.5:11.5,0,0,7);g.fill();g.stroke();g.restore();
      TEAM[0]={...save[0],col:CLUB.ganbare.col,dk:CLUB.ganbare.dk};TEAM[1]={...save[1],col:p.col||'#888',dk:p.dk||'#444'};
      g.save();g.translate(p.x,p.y);g.scale(1.65,1.65);if(p.state==='down')g.globalAlpha=.85;drawChar(p);g.restore();
      if(!me&&!bad&&p.state==='walk'){g.fillStyle='#ffd23f';g.strokeStyle='#7a5a00';g.lineWidth=1;g.fillRect(p.x-6,p.y-26,12,7);g.strokeRect(p.x-6,p.y-26,12,7)}
      if(p.state==='down'){g.fillStyle='#ffd23f';for(let i=0;i<3;i++){const a=performance.now()/150+i*2.1;star(p.x+Math.cos(a)*10,p.y-18+Math.sin(a)*3,3)}}
    }
  }finally{cx=old;TEAM[0]=save[0];TEAM[1]=save[1]}
  const B=MG.B;if(B.cd>0&&B.sl<=0){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.arc(B.x,B.y,22,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-B.cd/MG.slcd));g.stroke()}
  const now=performance.now();MG.fx=MG.fx.filter(f=>now-f.b<1000);
  g.textAlign='center';g.textBaseline='middle';
  for(const f of MG.fx){const k=(now-f.b)/1000;g.globalAlpha=1-k*k;g.font='800 16px Inter,sans-serif';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(f.t,f.x,f.y-k*24);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y-k*24)}
  g.globalAlpha=1;g.font='800 18px Inter,sans-serif';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#101521';
  const hud=`⏱ ${Math.ceil(MG.left)} s    💴 ${mgMoney()} ¥    🚫 ${MG.n.out} dehors`;g.strokeText(hud,14,22);g.fillStyle='#fff';g.fillText(hud,14,22);
  if(MG.t<0){g.textAlign='center';g.font='900 64px "M PLUS Rounded 1c",sans-serif';g.lineWidth=8;const n=String(Math.ceil(-MG.t));g.strokeText(n,W/2-60,H/2);g.fillStyle='#ffd23f';g.fillText(n,W/2-60,H/2)}
}
function mgLoop(ts){if(!MG||$('miniov').hidden)return;const now=performance.now(),dt=Math.min(.033,(now-MG.last)/1000);MG.last=now;if(!MG.ended)mgStep(dt);mgDraw();if(!MG.ended)requestAnimationFrame(mgLoop)}
function mgFinish(){if(MG.ended)return;MG.ended=true;sfx('whistle');const n=MG.n,money=mgMoney();
  $('mgRes').innerHTML=`<b>Soirée terminée : +${money} ¥</b><br>${n.out} intrus mis dehors · ${n.miss} entré${n.miss>1?'s':''} · ${n.inn} cliente${n.inn>1?'s':''} accueillie${n.inn>1?'s':''} · ${n.hit} fauchée${n.hit>1?'s':''} par erreur`;
  $('mgEnd').hidden=false;$('mgOk').focus({preventScroll:true});mgDraw()}
function mgClose(){if(!MG)return;const m=MG,money=m.ended?mgMoney():null;$('miniov').hidden=true;MG=null;m.done(m.ended?{money,n:m.n}:null)}
(function(){
  const c=$('mc');
  c.addEventListener('pointermove',e=>{if(!MG)return;const p=mgPt(e);MG.ptr={...p,mouse:e.pointerType==='mouse'}});
  c.addEventListener('pointerdown',e=>{if(!MG)return;e.preventDefault();const p=mgPt(e);MG.ptr={...p,mouse:e.pointerType==='mouse'};
    if(e.pointerType==='mouse')mgSlide(p.x,p.y);else{MG.hold=true;MG.downAt=performance.now()}});
  addEventListener('pointerup',e=>{if(!MG||e.pointerType==='mouse'||!MG.hold)return;MG.hold=false;if(performance.now()-MG.downAt<220&&MG.ptr)mgSlide(MG.ptr.x,MG.ptr.y)});
  addEventListener('keydown',e=>{if(!MG||$('miniov').hidden)return;const k=e.key.toLowerCase();
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
    if(k===' '&&!e.repeat){const B=MG.B,p=MG.ptr&&MG.ptr.mouse?MG.ptr:{x:B.x+B.fx*60,y:B.y+B.fy*60};mgSlide(p.x,p.y)}});
  $('mgOk').addEventListener('click',mgClose);
})();
