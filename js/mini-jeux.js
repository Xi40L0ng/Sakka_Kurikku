// ---------- Mini-jeux des petits boulots (case 💼 du tournoi) ----------
// Un moteur commun (fenêtre, boucle, souris / clavier / tactile, textes flottants, fin de partie)
// et cinq boulots. Chaque boulot dure 30 s, rapporte jusqu'à 450 ¥ et utilise les stats de la joueuse.
const MG_LEN=30,MG_MAX=450;
const MG_COLS=[['#ff8fb1','#c2456f'],['#7fd3ff','#2d7fb0'],['#ffd23f','#b38a0b'],['#9be37a','#4d8f2e'],['#c59bff','#6b3fb8'],['#ffb26b','#b9621c']];
let MG=null;
const mgSt=i=>MG.practice?DB[MG.who].st[i]:runEff(MG.who,i);
const mgRand=(a,b)=>a+Math.random()*(b-a);
function mgFace(id){const d=DB[id];return{id,sk:d.sk,hs:d.hs,hc:d.hc,ey:d.ey,ac:d.ac,acc:d.acc,str:d.str}}
function mgChar(o){return Object.assign({team:0,role:'f',x:0,y:0,vx:0,vy:0,fx:1,fy:0,ph:0,sl:0,stun:0,cd:0},o)}
function mgSay(t,x,y,c){
  const w=Math.min(W/2,Math.max(34,t.length*4.8));
  MG.fx.push({t,x:clamp(x,w,W-w),y:clamp(y<22?y+89:y,36,H-12),c,b:performance.now()})
}
function mgPay(v,t,x,y){
  MG.P.reactUntil=MG.t+.62;MG.P.reaction=v>0?'joy':'sad';
  MG.cash+=v;mgSay(t+(v?` ${v>0?'+':''}${v}`:''),x,y,v>0?'#7dffa0':v<0?'#ff8a7a':'#bfe8ff')}
const mgMoney=()=>clamp(Math.round(MG.cash/10)*10,0,MG_MAX);
// Dessine une joueuse (ou une passante) avec le moteur du match, sur le canevas du mini-jeu.
function mgDrawP(g,p,col,dk,ring,gk){
  if(ring)drawGroundMarker(g,p,ring);
  const old=cx,s0=TEAM[p.team];TEAM[p.team]={...s0,col,dk,gk:col,gkd:dk};cx=g;
  try{g.save();g.translate(p.x,p.y);
    const top=p.small?34:43;
    if(p.y<top){const factor=.55+.45*p.y/top;g.translate(0,top*factor-p.y);g.scale(factor,factor)}
    const body=p.small?1.35:p===(p.practice||MG)?.P?1.8:1.65;g.scale(body,body);if(p.down)g.globalAlpha=.85;drawChar(p,gk,true);g.restore()}finally{cx=old;TEAM[p.team]=s0}
  if(p.down||p.stun>.3){g.fillStyle='#ffd23f';const now=performance.now();for(let i=0;i<3;i++){const a=now/150+i*2.1;g.beginPath();g.arc(p.x+Math.cos(a)*10,p.y-49+Math.sin(a)*3,2.2,0,7);g.fill()}}
}
// Déplacement de la joueuse : clavier, sinon vers le curseur (souris) ou le doigt (tactile).
function mgMove(P,spd,dt,box,lockX){
  let ux=(keys.d||keys.arrowright?1:0)-(keys.q||keys.a||keys.arrowleft?1:0),uy=(keys.s||keys.arrowdown?1:0)-(keys.z||keys.w||keys.arrowup?1:0);if(lockX)ux=0;
  const um=Math.hypot(ux,uy);let vx=0,vy=0;
  if(um){vx=ux/um*spd;vy=uy/um*spd;MG.goal=null}
  else if(MG.goal&&!MG.charging){const dx=lockX?0:MG.goal.x-P.x,dy=MG.goal.y-P.y,dd=Math.hypot(dx,dy);if(dd>8){const s=spd*Math.min(1,dd/50);vx=dx/dd*s;vy=dy/dd*s}else if(MG.goal.once)MG.goal=null}
  const k=Math.min(1,dt*12);P.vx+=(vx-P.vx)*k;P.vy+=(vy-P.vy)*k;P.x+=P.vx*dt;P.y+=P.vy*dt;
  if(box){P.x=clamp(P.x,box[0],box[2]);P.y=clamp(P.y,box[1],box[3])}
  const m=Math.hypot(P.vx,P.vy);if(m>20&&!MG.charging){P.fx=P.vx/m;P.fy=P.vy/m}P.ph+=m*dt*.075;
}
function mgAim(P){const p=MG.ptr&&(MG.ptr.mouse||MG.charging)?MG.ptr:{x:P.x+P.fx*80,y:P.y+P.fy*80},dx=p.x-P.x,dy=p.y-P.y,d=Math.hypot(dx,dy)||1;return{x:dx/d,y:dy/d,px:p.x,py:p.y}}
function mgChargeBar(g,P){if(!MG.charging||MG.charge<=0)return;g.strokeStyle=MG.charge>.9?'#ff5a3c':'#ffd23f';g.lineWidth=3.5;g.beginPath();g.arc(P.x,P.y,24,.12,.12+(Math.PI-.24)*MG.charge);g.stroke();
  const a=mgAim(P);g.setLineDash([7,7]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.beginPath();const gap=a.y<-.53?42:17,dist=Math.max(gap+8,40+MG.charge*170);g.moveTo(P.x+a.x*gap,P.y+a.y*gap);g.lineTo(P.x+a.x*dist,P.y+a.y*dist);g.stroke();g.setLineDash([])}
function mgBall(g,x,y,r=6){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x+2,y+3,r,r*.6,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=1;g.stroke();g.fillStyle='#222';g.beginPath();g.arc(x,y,r*.38,0,7);g.fill()}
function mgCanvas(draw){const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'));return c}
function mgGlow(g,x,y,r,col){const gr=g.createRadialGradient(x,y,4,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}

const jobArtSources={"videuse":"img/jobs/videuse.webp","livreuse":"img/jobs/livreuse.webp","marche":"img/jobs/marche.webp","serveuse":"img/jobs/serveuse.webp","foraine":"img/jobs/foraine.webp"};
const jobArtCache = new Map();
function jobBackdrop(job, fallback) {
  const bg = fallback();
  let ready = jobArtCache.get(job);
  if (!ready) {
    const img = new Image();
    img.src = jobArtSources[job];
    ready = img.decode().then(() => img);
    jobArtCache.set(job, ready);
  }
  ready.then(img => {
    const g = bg.getContext('2d');
    g.save();
    g.drawImage(img, 0, 0, W, H);
    drawJobFixtures(g, job);
    g.restore();
  }).catch(() => jobArtCache.delete(job));
  return bg;
}

function jobOval(g,x,y,rx,ry,fill) {
  g.fillStyle=fill;
  g.beginPath();
  g.ellipse(x,y,rx,ry,0,0,2*Math.PI);
  g.fill();
}

function drawJobFixtures(g,job) {
  if(job==='serveuse'){
    for(const [x,y] of SV_T){
      for(const angle of [0,2.1,4.2]){
        const sx=x+Math.cos(angle)*49, sy=y+Math.sin(angle)*49;
        jobOval(g,sx+2,sy+4,12,10,'#61402f60');
        jobOval(g,sx,sy,12,10,'#733e37');
        jobOval(g,sx,sy-2,10,8,'#ce878c');
      }
      const marble=g.createLinearGradient(x-30,y-32,x+31,y+33);
      marble.addColorStop(0,'#fffae9'); marble.addColorStop(.55,'#efddbd'); marble.addColorStop(1,'#c7a781');
      jobOval(g,x+3,y+6,40,38,'#452e2d55');
      jobOval(g,x,y+2,39,38,'#80543c');
      jobOval(g,x,y-1,38,37,marble);
      g.strokeStyle='#bd9676';g.lineWidth=1;g.beginPath();g.arc(x,y-1,32,0,Math.PI*2);g.stroke();
      for(let i=0;i<5;i++){
        const a=i*Math.PI*2/5;
        jobOval(g,x+Math.cos(a)*4,y+Math.sin(a)*4,3.8,3.8,'#c98387');
      }
      jobOval(g,x,y,2,2,'#be9250');
    }
  } else if(job==='foraine'){
    g.fillStyle='#13223080';g.fillRect(FR_GX,FR_GT,60,FR_GB-FR_GT);
    g.save();g.beginPath();g.rect(FR_GX,FR_GT,60,FR_GB-FR_GT);g.clip();
    g.strokeStyle='#fff0c752';g.lineWidth=1;g.beginPath();
    for(let y=FR_GT-60;y<FR_GB+60;y+=13){
      g.moveTo(FR_GX,y);g.lineTo(FR_GX+60,y+49);
      g.moveTo(FR_GX,y);g.lineTo(FR_GX+60,y-49);
    }
    g.stroke();g.restore();
    g.strokeStyle='#f8ead2';g.lineWidth=4;g.beginPath();g.moveTo(FR_GX,FR_GT);g.lineTo(FR_GX+60,FR_GT);g.lineTo(FR_GX+60,FR_GB);g.lineTo(FR_GX,FR_GB);g.stroke();
    jobOval(g,FR_SPOT.x,FR_SPOT.y,5,4,'#fff2d6');
  } else if(job==='marche'){
    g.strokeStyle='#ffedbd9c';g.lineWidth=2;g.setLineDash([9,7]);g.beginPath();g.moveTo(MK_X-26,0);g.lineTo(MK_X-26,H);g.stroke();g.setLineDash([]);
  } else if(job==='videuse'){
    g.fillStyle='#782c55';g.fillRect(VD.x,VD.y0, W-VD.x,VD.y1-VD.y0);
    g.strokeStyle='#ffdfa3';g.lineWidth=2;g.strokeRect(VD.x+4,VD.y0+3,W-VD.x-5,VD.y1-VD.y0-6);
    g.save();g.translate(VD.x+32,H/2);g.rotate(-Math.PI/2);g.font='800 16px system-ui';g.textAlign='center';g.fillStyle='#ffe2bd';g.fillText('NEKO',0,5);g.restore();
    for(const [y,dir] of [[VD.y0,-1],[VD.y1,1]]){
      const bx=VD.x-57,by=y+dir*27;
      g.strokeStyle='#a94966';g.lineWidth=4;g.beginPath();g.moveTo(bx,by);g.quadraticCurveTo(bx+20,by+10,VD.x,y);g.stroke();
      jobOval(g,bx,by,4,4,'#fad287');jobOval(g,VD.x,y,4,4,'#fad287');
    }
  }
}

function jobLantern(g,t) {
  const {x,y,r}=t;
  g.save();g.translate(x,y);
  const paper=g.createRadialGradient(-r*.25,-r*.2,1,0,0,r);
  paper.addColorStop(0,'#fff3c0');paper.addColorStop(.42,t.c);paper.addColorStop(1,t.v===80?'#ad6926':'#65364a');
  jobOval(g,1,2,r*.91,r,'#392c3488');jobOval(g,0,0,r*.88,r,paper);
  for(const band of [-.54,-.27,.28,.54]){
    const width=r*.88*Math.sqrt(1-band*band);
    g.strokeStyle='#773f4866';g.lineWidth=1;g.beginPath();g.moveTo(-width,r*band);g.quadraticCurveTo(0,r*band+3,width,r*band);g.stroke();
  }
  g.fillStyle='#4b3544';g.fillRect(-r*.4,-r-1,r*.8,3);g.fillRect(-r*.4,r-2,r*.8,3);
  g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.max(11,r*.69)+'px system-ui';g.lineWidth=2.6;g.strokeStyle='#523643';g.strokeText(t.v,0,0);g.fillStyle='#fff8e4';g.fillText(t.v,0,0);
  g.restore();
}

function jobParcel(g,x,y) {
  g.save();g.translate(x,y);
  jobOval(g,2,4,12,5,'#35212965');
  g.fillStyle='#955b40';g.fillRect(-9,-7,18,14);g.fillStyle='#e7b878';g.fillRect(-9,-8,18,11);
  g.fillStyle='#fff0bc';g.fillRect(-2,-8,4,14);g.fillStyle='#b84843';g.fillRect(3,-6,4,3);
  g.restore();
}
function jobBike(g,k) {
  g.save();g.translate(k.x,k.y);g.scale(Math.sign(k.vx),1);
  jobOval(g,0,6,20,5,'#18262f64');
  for(const x of [-12,13]){
    jobOval(g,x,0,8,8,'#25313d');jobOval(g,x,0,5.8,5.8,'#cad7cf');jobOval(g,x,0,4.4,4.4,'#586777');
  }
  g.lineJoin='round';g.lineWidth=2.8;g.strokeStyle='#ff9975';g.beginPath();g.moveTo(-12,0);g.lineTo(-5,-10);g.lineTo(1,0);g.closePath();g.moveTo(1,0);g.lineTo(8,-10);g.lineTo(13,0);g.stroke();
  g.strokeStyle='#283649';g.lineWidth=4;g.beginPath();g.moveTo(-4,-13);g.lineTo(1,-8);g.lineTo(-1,0);g.stroke();
  const [ink,oval]=chibiInk(g);
  ink('M8 -10L10 -15L14 -15',null,'#272441',2);
  oval(-2,-15,6,7,'#547fa1','#29283f',1.2);
  ink('M-3 -18L3 -12L10 -15',null,'#272441',4.6);
  ink('M-3 -18L3 -12L10 -15',null,'#8bd9f8',2.8);
  oval(10,-15,1.9,1.9,k.sk,'#272441',.8);
  g.translate(2,-19+(RM?0:Math.sin(k.x*.12)*.48));g.rotate(.085);
  drawExtraHead(g,k,'side',!RM&&(MG.t+k.look.i*1.73)%3.9<.1?'blink':'play',34,g.canvas.width/W);
  g.restore();
}
function jobHud(g,G){
  g.save();g.textBaseline='middle';g.font='800 16px system-ui';g.textAlign='left';
  const time=Math.ceil(G.left),urgent=time<=5;
  let x=10;
  if(G.P.x<355&&G.P.y<93)g.translate(W-375,0);
  for(const [label,color] of [[time+' s',urgent?'#ff9b88':'#d7f0ff'],[mgMoney()+(G.practice?' pts':' ¥'),'#ffe09b'],[G.J.hud(G),'#fff2dc']]){
    const width=Math.ceil(g.measureText(label).width)+22;
    g.fillStyle='#192531eb';g.beginPath();g.roundRect(x,9,width,28,8);g.fill();
    g.fillStyle=color;g.fillText(label,x+11,23);x+=width+4;
  }
  g.restore();
}
function jobDish(g,icon,x,y){
  g.save();g.translate(x,y);
  g.lineWidth=1.5;g.strokeStyle='#664739';
  if(icon==='🍙'){
    g.fillStyle='#fffbec';g.beginPath();g.moveTo(-11,7);g.quadraticCurveTo(-13,4,-3,-9);g.quadraticCurveTo(0,-13,3,-9);g.lineTo(11,4);g.quadraticCurveTo(13,9,7,9);g.lineTo(-8,9);g.closePath();g.fill();g.stroke();
    g.fillStyle='#334a44';g.fillRect(-4,1,8,8);
  }else if(icon==='🍰'){
    g.fillStyle='#f0bd89';g.fillRect(-10,-4,20,13);g.fillStyle='#fff5dc';g.fillRect(-10,-4,20,4);g.fillRect(-10,4,20,2);jobOval(g,2,-6,4,4,'#c24c53');
  }else{
    const tea=icon==='🍵';g.fillStyle=tea?'#799f89':'#af5453';g.beginPath();g.moveTo(-11,-4);g.quadraticCurveTo(-10,12,0,10);g.quadraticCurveTo(10,11,11,-4);g.fill();
    jobOval(g,0,-4,11,4,'#fff3dc');jobOval(g,0,-4,9,2.7,tea?'#78944b':'#d99a52');
    if(!tea){jobOval(g,3,-5,2.8,2,'#ede2c9');g.strokeStyle='#614333';g.beginPath();g.moveTo(2,-5);g.lineTo(10,-12);g.stroke()}
  }
  g.restore();
}

// ================= 1. Videuse au Karaoké Neko =================
const VD={x:W-64,y0:H/2-62,y1:H/2+62};
const JOB_VIDEUSE={name:'Videuse au Karaoké Neko',stats:[0,3],pick:'tac',
  story:w=>`Le Karaoké Neko cherche quelqu'un pour tenir la porte ce soir. ${w}, la meilleure tacleuse de l'équipe, enfile le blouson.`,
  rules:'Fauche les intrus à capuche (anneau rouge) avant qu\'ils n\'entrent : +40 ¥. Laisse passer les clientes au ticket jaune : +10 ¥. Faucher une cliente : −60 ¥. Un intrus qui entre : −30 ¥.',
  controls:'Souris : ta joueuse suit le curseur, clic = tacle glissé · Clavier : flèches/ZQSD + Espace · Téléphone : doigt appuyé pour courir, touche brève pour tacler.',
  bg:()=>mgCanvas(g=>{g.fillStyle='#262b38';g.fillRect(0,0,W,H);g.fillStyle='#2f3545';for(let x=0;x<W-120;x+=44)g.fillRect(x,0,1,H);
    g.fillStyle='#3a4050';g.fillRect(W-150,0,90,H);g.fillStyle='rgba(255,255,255,.07)';for(let y=20;y<H;y+=46)g.fillRect(40,y,90,22);
    for(const [x,y] of [[220,70],[480,H-60],[300,H-140],[620,90]])mgGlow(g,x,y,120,'rgba(255,214,140,.22)');
    g.fillStyle='#3b2450';g.fillRect(W-60,0,60,H);const dg=g.createLinearGradient(W-60,0,W,0);dg.addColorStop(0,'#ffcf7a');dg.addColorStop(1,'#ff9f5a');g.fillStyle=dg;g.fillRect(W-60,VD.y0,60,VD.y1-VD.y0);
    mgGlow(g,W-60,H/2,170,'rgba(255,190,110,.35)');
    g.save();g.translate(W-30,H/2);g.rotate(-Math.PI/2);g.font='900 22px "M PLUS Rounded 1c",sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff4fa3';g.shadowBlur=14;g.fillStyle='#ffd0ea';g.fillText('KARAOKÉ',-170,0);g.fillText('NEKO',165,0);g.restore();
    for(const y of [VD.y0-6,VD.y1+6]){const y2=y+(y<H/2?-70:70);g.strokeStyle='#b3122f';g.lineWidth=4;g.beginPath();g.moveTo(W-150,y2);g.quadraticCurveTo(W-110,y+(y<H/2?-28:28),W-64,y);g.stroke();for(const [px,py] of [[W-150,y2],[W-64,y]]){g.fillStyle='#f2c14e';g.beginPath();g.arc(px,py,5,0,7);g.fill()}}}),
  init(G){G.P=mgChar({x:W-210,y:H/2,fx:-1,...mgFace(G.who)});G.ppl=[];G.spawn=.6;G.n={out:0,inn:0,hit:0,miss:0};
    G.spd=150+mgSt(0)*12;G.slv=330+mgSt(3)*18;G.slcd=Math.max(.45,1.05-mgSt(3)*.06);G.reach=22+mgSt(3)*.8},
  press(G,p){const P=G.P;if(P.sl>0||P.cd>0)return;let dx=p.x-P.x,dy=p.y-P.y,dd=Math.hypot(dx,dy);if(dd<4){dx=P.fx;dy=P.fy;dd=1}
    P.fx=dx/dd;P.fy=dy/dd;P.vx=P.fx*G.slv;P.vy=P.fy*G.slv;P.sl=.34;P.cd=G.slcd;sfx('slide',P.x)},
  step(G,dt){const P=G.P;G.spawn-=dt;
    if(G.spawn<=0){const k=1-G.left/MG_LEN;G.spawn=1.5-.8*k+Math.random()*.4;const bad=Math.random()<.42+.1*k,c=pick(MG_COLS);
      G.ppl.push(mgChar({team:1,kind:bad?'bad':'ok',x:-24,y:mgRand(50,H-50),...mgGuest(bad?'hood':'guest',G.ppl),col:bad?'#2a2d38':c[0],dk:bad?'#0e0f14':c[1],spd:bad?mgRand(68,94):mgRand(50,74),wob:Math.random()*6,ty:mgRand(VD.y0+12,VD.y1-12),st:'walk'}))}
    P.cd-=dt;
    if(P.sl>0){P.sl-=dt;const f=Math.pow(.25,dt);P.x+=P.vx*dt;P.y+=P.vy*dt;P.vx*=f;P.vy*=f;if(P.sl<=0)P.stun=.18}
    else if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt);
    P.x=clamp(P.x,14,W-72);P.y=clamp(P.y,14,H-14);
    for(const p of G.ppl){
      if(p.st==='down'){p.stun-=dt;p.sl=Math.max(0,p.sl-dt);if(p.stun<=0){p.st=p.kind==='bad'?'flee':'walk';p.down=false;p.sl=0}continue}
      if(p.st==='flee'){p.vx=-150;p.vy=0;p.fx=-1;p.fy=0}
      else{const dB=Math.hypot(p.x-P.x,p.y-P.y)||1;let dx=VD.x-p.x,dy=p.ty-p.y;const dd=Math.hypot(dx,dy)||1;dx/=dd;dy/=dd;let s=p.spd;
        if(p.kind==='bad'){p.wob+=dt*3;dy+=Math.sin(p.wob)*.35;if(dB<130&&P.sl<=0){dy+=(p.y-P.y)/dB*.9;dx+=Math.max(0,(p.x-P.x)/dB)*.3;s*=1.7}}
        const m=Math.hypot(dx,dy)||1;p.vx=dx/m*s;p.vy=dy/m*s;p.fx=p.vx/s;p.fy=p.vy/s}
      p.x+=p.vx*dt;p.y=clamp(p.y+p.vy*dt,14,H-14);p.ph+=Math.hypot(p.vx,p.vy)*dt*.075;
      if(p.st==='walk'&&P.sl<=0){const dx=p.x-P.x,dy=p.y-P.y,dd=Math.hypot(dx,dy);if(dd<24&&dd>0){p.x=P.x+dx/dd*24;p.y=P.y+dy/dd*24}}
      if(P.sl>0&&p.st==='walk'&&Math.hypot(p.x-P.x,p.y-P.y)<G.reach){p.st='down';p.down=true;p.stun=1;p.sl=.34;sfx('tackle',p.x);
        if(p.kind==='bad'){G.n.out++;mgPay(40,'Dehors !',p.x,p.y-49)}else{G.n.hit++;mgPay(-60,'Pardon !!',p.x,p.y-49)}}
      if(p.st==='walk'&&p.x>=VD.x-6&&p.y>VD.y0&&p.y<VD.y1){p.st='gone';if(p.kind==='bad'){G.n.miss++;mgPay(-30,'Intrus entré',p.x-30,p.y-24)}else{G.n.inn++;mgPay(10,'Bienvenue',p.x-30,p.y-24)}}
      if(p.x<-40)p.st='gone';if(p.st==='walk'&&p.x>VD.x-6)p.x=VD.x-6}
    G.ppl=G.ppl.filter(p=>p.st!=='gone')},
  draw(g,G){for(const p of [...G.ppl,G.P].sort((a,b)=>a.y-b.y)){
      if(p===G.P){mgDrawP(g,p,CLUB.ganbare.col,CLUB.ganbare.dk,'active');continue}
      const bad=p.kind==='bad';mgDrawP(g,p,p.col,p.dk,bad?'rival':'guest');
    }
    const used=[],all=[G.P,...G.ppl];
    const hudRight=G.P.x<355&&G.P.y<93;
    for(const p of G.ppl){
      if(p.st!=='walk')continue;
      // Un ticket ne traverse ni un autre indicateur ni un visage.
      const blocked=(x,y)=>x<10||x>W-10||y<10||y>H-10||
        y<46&&(hudRight?x>W-390:x<360)||
        used.some(([u,v])=>Math.abs(u-x)<20&&Math.abs(v-y)<16)||
        all.some(q=>Math.abs(q.x-x)<23&&Math.abs(q.y-24-y)<22);
      let x=p.x,y=p.y-51;
      if(blocked(x,y)){
        for(const [dx,dy] of [[25,-27],[-25,-27],[0,-68],[25,-51],[-25,-51],[0,24],[28,0],[-28,0]]){
          const tx=p.x+dx,ty=p.y+dy;
          if(!blocked(tx,ty)){x=tx;y=ty;break}
        }
      }
      used.push([x,y]);g.save();g.translate(x,y);
      const [path,oval]=chibiInk(g);
      if(p.kind==='bad'){
        oval(0,0,7.6,7.6,'#ed465c','#ffe6cf',1.5);
        path('M-4 0H4',null,'white',2.5);
      }else{
        g.rotate(-.16);
        path('M-9 -5H9V-2Q5 0 9 2V5H-9V2Q-5 0 -9 -2Z','#ffd54d','#693655',1.5);
        path('M3 -3V3M-4 -1H0M-4 2H-1',null,'#8c5325',1.2)
      }
      g.restore()
    }
    const P=G.P;if(P.cd>0&&P.sl<=0){g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y,22,.12, .12+(Math.PI-.24)*(1-P.cd/G.slcd));g.stroke()}},
  hud:G=>`🚫 ${G.n.out} dehors`,
  sum:G=>`${G.n.out} intrus mis dehors · ${G.n.miss} entré${G.n.miss>1?'s':''} · ${G.n.inn} cliente${G.n.inn>1?'s':''} accueillie${G.n.inn>1?'s':''} · ${G.n.hit} fauchée${G.n.hit>1?'s':''} par erreur`,
  log:(G,w,m)=>`${w} a tenu la porte du Karaoké Neko : ${G.n.out} intrus dehors${G.n.hit?`, ${G.n.hit} cliente${G.n.hit>1?'s':''} fauchée${G.n.hit>1?'s':''} par erreur`:''}. +${m} ¥.`};

// ================= 2. Livreuse pour Onigiri Express =================
// Les colis se livrent au pied, comme une passe : il faut les poser en douceur sur le paillasson qui s'allume.
const LV_X=[130,330,550,760],LV_TOP=112,LV_BOT=H-112;
const JOB_LIVREUSE={name:'Livreuse pour Onigiri Express',stats:[1,2],pick:'liv',
  story:w=>`Onigiri Express manque de bras pour la tournée du soir. ${w} prend le sac de colis : les livraisons se font… au pied.`,
  rules:'Envoie le colis sur le paillasson qui brille. Il doit arriver en douceur : trop fort, il rebondit. Livraison : +30 ¥ (+15 si rapide). Mauvaise adresse : −10 ¥. Commande expirée : −10 ¥. Attention aux vélos.',
  controls:'Souris : ta joueuse suit le curseur, maintiens le clic pour doser puis relâche pour envoyer · Clavier : flèches/ZQSD, Espace maintenu puis relâché · Téléphone : touche brève pour te déplacer, doigt appuyé pour doser.',
  charge:true,
  bg:()=>mgCanvas(g=>{g.fillStyle='#3a4150';g.fillRect(0,0,W,H);
    for(const [y0,y1] of [[0,92],[H-92,H]]){g.fillStyle='#5a4a62';g.fillRect(0,y0,W,y1-y0)}
    g.fillStyle='#8d8f99';g.fillRect(0,92,W,26);g.fillRect(0,H-118,W,26);
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=3;g.setLineDash([26,22]);g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();g.setLineDash([]);
    const roofs=['#c0504d','#4f81bd','#9bbb59','#8064a2','#f79646','#4bacc6','#c0504d','#9bbb59'];
    LV_X.forEach((x,i)=>{for(const top of [1,0]){g.fillStyle=roofs[i*2+top];g.fillRect(x-70,top?0:H-92,140,top?66:66+26-26);g.fillStyle='#e9dfc8';g.fillRect(x-56,top?40:H-92,112,52);
      g.fillStyle='#6b4a2e';g.fillRect(x-14,top?62:H-92,28,30);g.fillStyle='#ffe9a8';g.fillRect(x+24,top?52:H-82,18,14);g.fillRect(x-42,top?52:H-82,18,14)}});
    for(const x of [60,240,440,650,840])mgGlow(g,x,H/2,110,'rgba(255,220,150,.12)')}),
  init(G){G.P=mgChar({x:W/2,y:H/2,...mgFace(G.who)});G.par={x:0,y:0,vx:0,vy:0,own:true,wait:0};G.n={ok:0,bad:0,late:0};
    G.doors=[];for(const x of LV_X){G.doors.push({x,y:LV_TOP,t:0});G.doors.push({x,y:LV_BOT,t:0})}G.bikes=[];G.bt=1.5;
    G.spd=150+mgSt(0)*11;G.pow=.75+mgSt(1)*.05;G.err=Math.max(.03,.42-mgSt(2)*.04);G.newOrder=()=>{const free=G.doors.filter(d=>!d.t);const d=pick(free);d.t=9;d.max=9};G.newOrder();G.newOrder()},
  release(G,c){const P=G.P,b=G.par;if(!b.own)return;const a=mgAim(P),e=(Math.random()-.5)*G.err*(c>.92?2.5:1),ang=Math.atan2(a.y,a.x)+e,v=(170+c*430)*G.pow;
    b.own=false;b.vx=Math.cos(ang)*v;b.vy=Math.sin(ang)*v;b.x=P.x+P.fx*14;b.y=P.y+P.fy*14;chibiKick(P,b.vx,b.vy,false);sfx('pass',P.x)},
  step(G,dt){const P=G.P,b=G.par;
    if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt,[20,142,W-20,H-142]);
    for(const d of G.doors)if(d.t){d.t-=dt;if(d.t<=0){d.t=0;G.n.late++;mgPay(-10,'Trop tard',d.x,d.y+(d.y<H/2?34:-34));G.newOrder()}}
    G.bt-=dt;if(G.bt<=0){G.bt=mgRand(1.8,3.2);const l=Math.random()<.5;G.bikes.push({...mgGuest('bike',G.bikes),x:l?-30:W+30,y:mgRand(170,H-170),vx:(l?1:-1)*mgRand(120,180)})}
    for(const k of G.bikes){k.x+=k.vx*dt;if(Math.hypot(k.x-P.x,k.y-P.y)<24&&P.stun<=0){P.stun=.6;P.vx=P.vy=0;sfx('tackle',P.x);mgSay('Aïe !',P.x,P.y-54,'#ffb86b')}
      if(!b.own&&Math.hypot(k.x-b.x,k.y-b.y)<18){b.vx=-b.vx*.4+k.vx*.3;b.vy=-b.vy*.4}}
    G.bikes=G.bikes.filter(k=>k.x>-60&&k.x<W+60);
    if(b.own){if(b.wait>0){b.wait-=dt;return}b.x=P.x+P.fx*14;b.y=P.y+P.fy*14;return}
    const f=Math.pow(.32,dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=f;b.vy*=f;const sp=Math.hypot(b.vx,b.vy);
    if(b.x<6||b.x>W-6){b.vx=-b.vx*.5;b.x=clamp(b.x,6,W-6)}
    for(const d of G.doors){if(Math.hypot(b.x-d.x,b.y-d.y)<26){
      if(sp>240){b.vy=-b.vy*.45;b.vx*=.6;b.y=d.y+(d.y<H/2?27:-27);mgSay('Trop fort !',d.x,d.y+(d.y<H/2?40:-40),'#ffb86b');continue}
      if(d.t){const quick=d.t>d.max*.55;G.n.ok++;mgPay(quick?45:30,quick?'Livré vite !':'Livré !',d.x,d.y+(d.y<H/2?40:-40));d.t=0;G.newOrder();sfx('menu',d.x)}
      else{G.n.bad++;mgPay(-10,'Mauvaise adresse',d.x,d.y+(d.y<H/2?40:-40))}
      b.own=true;b.wait=.35;return}}
    if(b.y<LV_TOP-30||b.y>LV_BOT+30){b.vy=-b.vy*.4;b.y=clamp(b.y,LV_TOP-30,LV_BOT+30)}
    if(sp<14){mgSay('Raté',b.x,b.y-18,'#bfe8ff');b.own=true;b.wait=.5}},
  draw(g,G){const now=performance.now();
    for(const d of G.doors){g.save();g.translate(d.x,d.y);g.fillStyle=d.t?'#ffd477':'#a47b5d';g.strokeStyle=d.t?'#593e33':'#634d43';g.lineWidth=2;g.beginPath();g.roundRect(-23,-10,46,20,5);g.fill();g.stroke();
      g.strokeStyle=d.t?'#fff3c4':'#c6a385';g.lineWidth=1;g.strokeRect(-19,-7,38,14);
      if(d.t){g.fillStyle='#88532d';g.beginPath();g.moveTo(-5,3);g.lineTo(0,-4);g.lineTo(5,3);g.closePath();g.fill();}
      if(d.t){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,26+Math.sin(now/120)*3,16+Math.sin(now/120)*2,0,0,7);g.stroke();
        g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-22,d.y<H/2?20:-26,44,5);g.fillStyle=d.t>d.max*.55?'#7dffa0':d.t>3?'#ffd23f':'#ff6a5a';g.fillRect(-22,d.y<H/2?20:-26,44*d.t/d.max,5)}g.restore()}
    for(const k of G.bikes)jobBike(g,k);
    mgDrawP(g,G.P,CLUB.ganbare.col,CLUB.ganbare.dk,'active');
    const b=G.par;if(!(b.own&&b.wait>0)){const overlap=b.own&&b.y<G.P.y-6;jobParcel(g,overlap?G.P.x+(G.P.fx<0?-20:20):b.x,overlap?G.P.y-4:b.y)}
    mgChargeBar(g,G.P)},
  hud:G=>`📦 ${G.n.ok} livrés`,
  sum:G=>`${G.n.ok} colis livrés · ${G.n.bad} mauvaise${G.n.bad>1?'s':''} adresse${G.n.bad>1?'s':''} · ${G.n.late} commande${G.n.late>1?'s':''} expirée${G.n.late>1?'s':''}`,
  log:(G,w,m)=>`${w} a fait la tournée d'Onigiri Express : ${G.n.ok} colis livrés au pied. +${m} ¥.`};

// ================= 3. Serveuse au Café Sakura =================
const SV_T=[[300,120],[300,H-120],[540,180],[540,H-180],[780,120],[780,H-120]],SV_ICON=['🍙','🍵','🍰','🍜'];
const JOB_SERVEUSE={name:'Serveuse au Café Sakura',stats:[0,4],pick:'srv',
  story:w=>`Le Café Sakura est plein à craquer. ${w} attrape un tablier : il faut servir vite sans rien renverser.`,
  rules:'Passe au comptoir (à gauche) pour prendre une assiette, puis apporte-la à une table qui attend : +30 ¥, et jusqu\'à +20 ¥ de pourboire si c\'est rapide. Percuter un enfant peut faire tomber le plateau : −15 ¥ par assiette. Client parti : −15 ¥.',
  controls:'Souris : ta joueuse suit le curseur · Clavier : flèches/ZQSD · Téléphone : garde le doigt appuyé pour courir.',
  bg:()=>mgCanvas(g=>{g.fillStyle='#f3e3cf';g.fillRect(0,0,W,H);g.strokeStyle='rgba(150,110,80,.18)';g.lineWidth=1;for(let x=0;x<W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.fillStyle='#8a5a3c';g.fillRect(0,0,92,H);g.fillStyle='#b77a52';g.fillRect(80,0,14,H);g.fillStyle='#fff6e8';for(const y of [H/2-90,H/2,H/2+90]){g.beginPath();g.ellipse(46,y,22,15,0,0,7);g.fill()}
    g.save();g.translate(30,H/2);g.rotate(-Math.PI/2);g.font='900 18px "M PLUS Rounded 1c",sans-serif';g.textAlign='center';g.fillStyle='#ffe0ea';g.fillText('CAFÉ SAKURA · COMPTOIR',0,6);g.restore();
    for(const [x,y] of SV_T){g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(x+3,y+5,40,40,0,0,7);g.fill();g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,38,0,7);g.fill();g.strokeStyle='#e7b7c8';g.lineWidth=4;g.stroke();
      g.fillStyle='#d98ba6';for(const a of [0,2.1,4.2]){g.beginPath();g.arc(x+Math.cos(a)*54,y+Math.sin(a)*54,11,0,7);g.fill()}}}),
  init(G){G.P=mgChar({x:140,y:H/2,...mgFace(G.who)});G.carry=0;G.cap=mgSt(4)>=7?2:1;G.orders=[];G.ot=.8;G.n={ok:0,drop:0,gone:0};
    G.kids=[];for(let i=0;i<3;i++)G.kids.push(mgChar({team:1,small:true,x:mgRand(250,800),y:mgRand(60,H-60),...mgGuest('kid',G.kids),col:pick(MG_COLS)[0],dk:'#555',ang:Math.random()*7,sp:mgRand(70,105)}));
    G.spd=140+mgSt(0)*13;G.dropP=clamp(.95-mgSt(4)*.08,.15,.85)},
  step(G,dt){const P=G.P;if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt,[104,24,W-24,H-24]);
    for(const [x,y] of SV_T){const dx=P.x-x,dy=P.y-y,d=Math.hypot(dx,dy);if(d<52&&d>0){P.x=x+dx/d*52;P.y=y+dy/d*52}}
    if(P.x<122&&G.carry<G.cap){G.carry=G.cap;sfx('menu',P.x);mgSay(G.cap>1?'Deux assiettes !':'Assiette prête',P.x+20,P.y-54,'#bfe8ff')}
    G.ot-=dt;if(G.ot<=0){G.ot=mgRand(1.4,2.6)*(G.left>15?1:.8);const free=SV_T.map((_,i)=>i).filter(i=>!G.orders.some(o=>o.i===i));if(free.length&&G.orders.length<4){const i=pick(free);G.orders.push({i,t:11,max:11,ic:pick(SV_ICON)})}}
    for(const o of G.orders){o.t-=dt;const [x,y]=SV_T[o.i];
      if(G.carry&&Math.hypot(P.x-x,P.y-y)<64){G.carry--;G.n.ok++;o.done=true;mgPay(30+Math.round(20*o.t/o.max),'Servi !',x,y-50)}
      else if(o.t<=0){o.done=true;G.n.gone++;mgPay(-15,'Client parti',x,y-50)}}
    G.orders=G.orders.filter(o=>!o.done);
    for(const k of G.kids){k.ang+=mgRand(-2,2)*dt;k.vx=Math.cos(k.ang)*k.sp;k.vy=Math.sin(k.ang)*k.sp;k.x+=k.vx*dt;k.y+=k.vy*dt;k.fx=Math.cos(k.ang);k.fy=Math.sin(k.ang);k.ph+=k.sp*dt*.09;
      if(k.x<120||k.x>W-20)k.ang=Math.PI-k.ang;if(k.y<20||k.y>H-20)k.ang=-k.ang;k.x=clamp(k.x,120,W-20);k.y=clamp(k.y,20,H-20);
      if(Math.hypot(k.x-P.x,k.y-P.y)<26&&P.stun<=0){const dx=k.x-P.x,dy=k.y-P.y,d=Math.hypot(dx,dy)||1;k.x=P.x+dx/d*28;k.y=P.y+dy/d*28;k.ang=Math.atan2(dy,dx);
        if(G.carry&&Math.random()<G.dropP){G.n.drop+=G.carry;mgPay(-15*G.carry,'Patatras !',P.x,P.y-54);G.carry=0;P.stun=.5;P.vx=P.vy=0;sfx('tackle',P.x)}
        else if(G.carry)mgSay('Ouf !',P.x,P.y-54,'#bfe8ff')}}},
  draw(g,G){const now=performance.now();g.textAlign='center';g.textBaseline='middle';
    for(const o of G.orders){const [x,y]=SV_T[o.i];g.fillStyle='#fff';g.strokeStyle='#d98ba6';g.lineWidth=2;g.beginPath();g.arc(x,y-4,20+Math.sin(now/150)*1.5,0,7);g.fill();g.stroke();jobDish(g,o.ic,x,y-4);
      g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-26,y+26,52,6);g.fillStyle=o.t>o.max*.5?'#5fc24a':o.t>3?'#f2b705':'#e0485a';g.fillRect(x-26,y+26,52*o.t/o.max,6)}
    for(const p of [...G.kids,G.P].sort((a,b)=>a.y-b.y))p===G.P?mgDrawP(g,p,'#fff','#d98ba6','active'):mgDrawP(g,p,p.col,p.dk);
    if(G.carry){
      const P=G.P,dir=P.x>W-38||P.fx<-.4?-1:1;
      g.save();g.translate(P.x+dir*21,P.y-7);const [ink,oval]=chibiInk(g);
      ink('M-11 0Q0 3 11 0',null,'#713849',3);
      for(let i=0;i<G.carry;i++){
        oval(0,-2-i*7,10,3.8,'#fffaf3','#865768',1.4);
        oval(0,-4-i*7,5,3.3,'#ffb949','#b77342',.9);
        oval(-1,-5-i*7,2,1,'#fff6b8')
      }
      g.restore()
    }},
  hud:G=>`🍙 ${G.n.ok} servis`,
  sum:G=>`${G.n.ok} commandes servies · ${G.n.drop} assiette${G.n.drop>1?'s':''} cassée${G.n.drop>1?'s':''} · ${G.n.gone} client${G.n.gone>1?'s':''} parti${G.n.gone>1?'s':''}`,
  log:(G,w,m)=>`${w} a fait le service au Café Sakura : ${G.n.ok} commandes servies${G.n.drop?`, ${G.n.drop} assiette${G.n.drop>1?'s':''} cassée${G.n.drop>1?'s':''}`:''}. +${m} ¥.`};

// ================= 4. Marché de Nishiki (pour la gardienne) =================
const MK_X=112,MK_KINDS=[{n:'carotte',c:'#f28c28',l:'#4caf50'},{n:'chou',c:'#8bc34a',l:'#4c8a2a'},{n:'tomate',c:'#e53935',l:'#2e7d32'},{n:'aubergine',c:'#6a3d9a',l:'#2e7d32'}];
const JOB_MARCHE={name:'Marché de Nishiki',stats:[0,1],pick:'gk',
  story:w=>`Au marché, la maraîchère lance ses légumes par-dessus l'allée. ${w}, les gants aux mains, doit tout attraper avant que ça tombe.`,
  rules:'Attrape les légumes frais : +15 ¥. Évite les légumes pourris (bruns, avec des mouches) : −25 ¥ si tu les attrapes. Un légume frais qui tombe : −5 ¥. Ça accélère en fin de séance.',
  controls:'Souris : ta gardienne suit le curseur (de haut en bas), clic = plongeon · Clavier : flèches haut/bas, Espace = plongeon · Téléphone : doigt appuyé pour bouger, touche brève pour plonger.',
  bg:()=>mgCanvas(g=>{g.fillStyle='#d9c7a3';g.fillRect(0,0,W,H);g.fillStyle='rgba(120,90,50,.1)';for(let y=0;y<H;y+=28)g.fillRect(0,y,W,2);
    g.fillStyle='#8d6e4a';g.fillRect(0,0,62,H);g.fillStyle='#b8925f';for(let y=10;y<H;y+=62){g.fillRect(8,y,46,50)}
    g.fillStyle='#e3d5b4';g.fillRect(W-130,0,130,H);for(let i=0;i<8;i++){g.fillStyle=i%2?'#d64541':'#f5f1e6';g.fillRect(W-130+i*16.25,0,16.25,46)}
    g.fillStyle='#7a5a3a';g.fillRect(W-120,60,110,H-120);for(let i=0;i<10;i++){const k=MK_KINDS[i%4];g.fillStyle=k.c;g.beginPath();g.arc(W-100+(i%3)*30,90+Math.floor(i/3)*36,11,0,7);g.fill()}
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;g.setLineDash([10,8]);g.beginPath();g.moveTo(MK_X-26,0);g.lineTo(MK_X-26,H);g.stroke();g.setLineDash([])}),
  init(G){G.P=mgChar({x:MK_X,y:H/2,fx:1,...mgFace(G.who)});G.v=[];G.vt=.5;G.n={ok:0,rot:0,fall:0};
    G.spd=200+mgSt(0)*18;G.reach=24+mgSt(1)*2.4;G.dvs=360+mgSt(0)*22;G.seller=mgChar({team:1,x:W-150,y:H/2,fx:-1,...mgGuest('seller')})},
  press(G,p){const P=G.P;if(P.sl>0||P.cd>0)return;const dy=p.y-P.y;P.vy=Math.sign(dy||1)*G.dvs;P.vx=0;P.sl=.3;P.cd=.7;sfx('slide',P.x)},
  step(G,dt){const P=G.P,k=1-G.left/MG_LEN;P.cd-=dt;
    if(P.sl>0){P.sl-=dt;P.y+=P.vy*dt;P.vy*=Math.pow(.3,dt);if(P.sl<=0)P.stun=.15}else if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt,null,true);
    P.x=MK_X;P.y=clamp(P.y,26,H-26);P.fx=1;P.fy=0;
    G.vt-=dt;
    if(G.vt<=0){G.vt=mgRand(.9,1.4)*(1-.35*k);const ty=mgRand(40,H-40),sy=mgRand(80,H-80),t=mgRand(1.7,2.2)*(1-.3*k);G.seller.y=sy;
      G.v.push({x:W-150,y:sy,vx:(MK_X-(W-150))/t,vy:(ty-sy)/t,t:0,T:t,rot:Math.random()<.27+.1*k,k:pick(MK_KINDS),spin:Math.random()*7})}
    for(const v of G.v){v.t+=dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.spin+=dt*6;
      if(v.x<=MK_X+14&&!v.done){if(Math.abs(v.y-P.y)<G.reach+(P.sl>0?10:0)){v.done=true;if(v.rot){G.n.rot++;mgPay(-25,'Beurk !',P.x+40,P.y-20)}else{G.n.ok++;mgPay(15,'Attrapé',P.x+40,P.y-20)}sfx('tackle',P.x)}
        else if(v.x<MK_X-30){v.done=true;if(!v.rot){G.n.fall++;mgPay(-5,'Écrasé',MK_X-10,clamp(v.y,30,H-30))}}}}
    G.v=G.v.filter(v=>!v.done)},
  draw(g,G){for(const v of G.v){const h=Math.sin(Math.PI*clamp(v.t/v.T,0,1))*26;
      g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(v.x,v.y+6,10,5,0,0,7);g.fill();
      g.save();g.translate(v.x,v.y-h);g.rotate(v.spin);g.fillStyle=v.rot?'#6b5a2e':v.k.c;g.beginPath();v.k.n==='carotte'?(g.moveTo(-5,-12),g.lineTo(5,-12),g.lineTo(0,12),g.closePath()):v.k.n==='aubergine'?g.ellipse(0,0,7,12,0,0,7):g.arc(0,0,10,0,7);g.fill();
      g.fillStyle=v.rot?'#3d3a1c':v.k.l;g.beginPath();g.arc(0,v.k.n==='carotte'?-13:-9,4,0,7);g.fill();
      if(v.rot){
        g.strokeStyle='#ffebae';g.lineWidth=1.6;g.beginPath();g.moveTo(-3,-3);g.lineTo(3,3);g.moveTo(3,-3);g.lineTo(-3,3);g.stroke();
      }else{
        jobOval(g,-2,-2,1.6,3,'#ffffffaa');
        g.strokeStyle='#36563b';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-8);g.quadraticCurveTo(2,-14,5,-14);g.stroke();
      }
      g.restore();
      if(v.rot){g.fillStyle='#111';const now=performance.now();for(let i=0;i<3;i++){const a=now/90+i*2;g.beginPath();g.arc(v.x+Math.cos(a)*15,v.y-h-6+Math.sin(a*1.3)*9,2.1,0,7);g.fill()}}}
    mgDrawP(g,G.seller,'#2f7d4a','#1d4d2d');
    mgDrawP(g,G.P,CLUB.ganbare.gk||'#ffd23f',CLUB.ganbare.gkd||'#a8860f','active',true);
    const P=G.P;g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.moveTo(P.x+16,P.y-G.reach);g.lineTo(P.x+16,P.y+G.reach);g.stroke()},
  hud:G=>`🥕 ${G.n.ok} attrapés`,
  sum:G=>`${G.n.ok} légumes attrapés · ${G.n.rot} pourri${G.n.rot>1?'s':''} en pleine figure · ${G.n.fall} tombé${G.n.fall>1?'s':''}`,
  log:(G,w,m)=>`${w} a aidé au marché de Nishiki : ${G.n.ok} légumes rattrapés${G.n.rot?`, ${G.n.rot} pourri${G.n.rot>1?'s':''} en pleine figure`:''}. +${m} ¥.`};

// ================= 5. Stand de tir au but de la fête foraine =================
const FR_GX=W-96,FR_GT=H/2-160,FR_GB=H/2+160,FR_SPOT={x:250,y:H/2};
const JOB_FORAINE={name:'Stand de tir au but',stats:[1,4],pick:'fra',
  story:w=>`À la fête foraine, le stand de tir au but paie celles qui font le show. ${w} se place devant les cibles en papier.`,
  rules:'Vise les lanternes qui bougent dans le but : grande +20 ¥, petite +40 ¥, dorée +80 ¥. Un tir chargé à fond part plus vite mais moins précis. Un tir raté ne coûte rien.',
  controls:'Souris : vise avec le curseur, maintiens le clic pour charger, relâche pour tirer · Clavier : Espace maintenu puis relâché (vise avec la souris) · Téléphone : pose le doigt sur la cible, garde-le pour charger, relâche.',
  charge:true,noTapMove:true,
  bg:()=>mgCanvas(g=>{g.fillStyle='#1b1430';g.fillRect(0,0,W,H);for(let i=0;i<60;i++){g.fillStyle=`hsla(${i*37%360},90%,70%,.7)`;g.beginPath();g.arc((i*97)%W,(i*53)%H,1.6,0,7);g.fill()}
    g.fillStyle='#2f6b3a';g.fillRect(150,40,W-150,H-80);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;g.strokeRect(150,40,W-150,H-80);
    g.fillStyle='rgba(255,255,255,.12)';g.fillRect(FR_GX,FR_GT,60,FR_GB-FR_GT);g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(FR_GX,FR_GT);g.lineTo(FR_GX+60,FR_GT);g.lineTo(FR_GX+60,FR_GB);g.lineTo(FR_GX,FR_GB);g.stroke();
    g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1;for(let y=FR_GT;y<FR_GB;y+=10){g.beginPath();g.moveTo(FR_GX,y);g.lineTo(FR_GX+60,y);g.stroke()}
    for(let i=0;i<14;i++){g.fillStyle=i%2?'#e84a5f':'#fff3d6';g.fillRect(i*W/14,0,W/14,28)}
    for(let i=0;i<14;i++){mgGlow(g,i*W/14+W/28,30,40,'rgba(255,220,120,.35)')}
    g.fillStyle='#fff';g.beginPath();g.arc(FR_SPOT.x,FR_SPOT.y,4,0,7);g.fill()}),
  init(G){G.P=mgChar({x:FR_SPOT.x-18,y:FR_SPOT.y,...mgFace(G.who)});G.ball=null;G.reload=0;G.n={hit:0,shots:0,gold:0};
    G.tg=[{r:24,v:20,c:'#ff6a5a'},{r:24,v:20,c:'#5fb0ff'},{r:15,v:40,c:'#b06ad8'}].map(t=>({...t,x:FR_GX+16,y:mgRand(FR_GT+40,FR_GB-40),vy:mgRand(60,120)*(Math.random()<.5?-1:1),dead:0}));G.gold=null;G.gt=6;
    G.pow=.8+mgSt(1)*.04;G.err=Math.max(.025,.2-mgSt(4)*.017)},
  release(G,c){if(G.ball||G.reload>0)return;const P=G.P,a=mgAim({...P,x:FR_SPOT.x,y:FR_SPOT.y}),e=(Math.random()-.5)*G.err*(c>.92?3:1)*(1.2-c*.4),ang=Math.atan2(a.y,a.x)+e,v=(330+c*520)*G.pow;
    G.ball={x:FR_SPOT.x,y:FR_SPOT.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v};G.n.shots++;P.fx=Math.cos(ang);P.fy=Math.sin(ang);chibiKick(P,P.fx,P.fy,true);sfx('shot',P.x)},
  step(G,dt){const P=G.P;P.x=FR_SPOT.x-P.fx*18;P.y=FR_SPOT.y-P.fy*18;if(MG.charging&&MG.ptr){const dx=MG.ptr.x-FR_SPOT.x,dy=MG.ptr.y-FR_SPOT.y,d=Math.hypot(dx,dy)||1;P.fx=dx/d;P.fy=dy/d}
    G.reload-=dt;const k=1-G.left/MG_LEN;
    const all=[...G.tg,...(G.gold?[G.gold]:[])];
    for(const t of all){if(t.dead>0){t.dead-=dt;if(t.dead<=0)t.y=mgRand(FR_GT+40,FR_GB-40);continue}t.y+=t.vy*(1+k*.6)*dt;if(t.y<FR_GT+t.r||t.y>FR_GB-t.r){t.vy=-t.vy;t.y=clamp(t.y,FR_GT+t.r,FR_GB-t.r)}}
    G.gt-=dt;if(G.gt<=0&&!G.gold){G.gold={r:11,v:80,c:'#ffd23f',x:FR_GX+16,y:mgRand(FR_GT+30,FR_GB-30),vy:200*(Math.random()<.5?-1:1),dead:0,life:3.5}}
    if(G.gold){G.gold.life-=dt;if(G.gold.life<=0){G.gold=null;G.gt=mgRand(5,8)}}
    const b=G.ball;if(!b)return;b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const t of all){if(t.dead<=0&&Math.hypot(b.x-t.x,b.y-t.y)<t.r+6){G.n.hit++;if(t===G.gold){G.n.gold++;G.gold=null;G.gt=mgRand(5,8)}else t.dead=.8;mgPay(t.v,'Touché !',t.x-50,t.y);sfx('post',t.x);G.ball=null;G.reload=.6;return}}
    if(b.x>FR_GX+60||b.y<10||b.y>H-10||b.x>W){mgSay(b.x>=FR_GX&&b.y>FR_GT&&b.y<FR_GB?'Dans le filet':'À côté',clamp(b.x,60,W-60)-40,clamp(b.y,30,H-30),'#bfe8ff');G.ball=null;G.reload=.6}},
  draw(g,G){for(const t of [...G.tg,...(G.gold?[G.gold]:[])])if(t.dead<=0)jobLantern(g,t);
    if(G.ball){
      const b=G.ball;g.save();g.lineWidth=3.5;g.strokeStyle='#fff4c59c';g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.028,b.y-b.vy*.028);g.stroke();g.restore();
    }
    mgDrawP(g,G.P,CLUB.ganbare.col,CLUB.ganbare.dk,'active');
    if(G.ball)mgBall(g,G.ball.x,G.ball.y);else if(G.reload<=0)mgBall(g,FR_SPOT.x,FR_SPOT.y);
    if(MG.charging){const P=G.P;mgChargeBar(g,{...P,x:FR_SPOT.x,y:FR_SPOT.y})}},
  hud:G=>`🎯 ${G.n.hit}/${G.n.shots}`,
  sum:G=>`${G.n.hit} cibles touchées sur ${G.n.shots} tirs${G.n.gold?` · ${G.n.gold} lanterne${G.n.gold>1?'s':''} dorée${G.n.gold>1?'s':''}`:''}`,
  log:(G,w,m)=>`${w} a fait le show au stand de tir au but : ${G.n.hit} cibles touchées. +${m} ¥.`};

const JOBS={videuse:JOB_VIDEUSE,livreuse:JOB_LIVREUSE,serveuse:JOB_SERVEUSE,marche:JOB_MARCHE,foraine:JOB_FORAINE};
// Qui fait le boulot : la plus adaptée de l'effectif selon les stats utiles.
function jobWorker(job,roster){const f=roster.filter(id=>!DB[id].gk),g=roster.filter(id=>DB[id].gk),by=fn=>(a,b)=>fn(b)-fn(a);
  const k=JOBS[job].pick;
  if(k==='gk')return[...g].sort(by(id=>runEff(id,0)+runEff(id,1)))[0]||f[0];
  const sc={tac:id=>runEff(id,3),liv:id=>runEff(id,1)+runEff(id,2),srv:id=>runEff(id,0)+runEff(id,4),fra:id=>runEff(id,1)+runEff(id,4)}[k];
  return[...f].sort(by(sc))[0]}

// ----- moteur commun -----
function startJob(job,who,done,practice=false){
  const J=JOBS[job],d=DB[who],L=d.gk?GL:SL;
  MG={J,job,who,done,practice,t:-3,left:MG_LEN,fx:[],cash:0,ptr:null,goal:null,hold:false,charging:false,charge:0,downAt:0,last:performance.now(),ended:false};
  J.init(MG);MG.bg=jobBackdrop(job,J.bg);
  $('mgTitle').textContent='💼 '+J.name;
  $('mgWho').innerHTML='<canvas id="mgPortrait" class="mini-face" aria-hidden="true" width="160" height="160"></canvas>'+`<span><b>${esc(d.n)}</b><span class="mgStats">${J.stats.map(i=>`${L[i]} ${fmt1(mgSt(i))}`).join(' · ')}</span></span>`;
  $('jobLeave').hidden=!practice;$('mgOk').textContent=practice?'Retour aux petits boulots':'Retour au tournoi';
  $('mgRules').textContent=J.controls;
  $('mgEnd').hidden=true;$('miniov').hidden=false;mgResize();MG.frame=requestAnimationFrame(mgLoop);
}
// Compatibilité : l'ancien point d'entrée de la videuse.
function startBouncer(who,done){startJob('videuse',who,done)}
function mgResize(){
  const c=$('mc'),r=clamp(c.clientWidth/W*(devicePixelRatio||1),1.5,2);
  c.width=Math.round(W*r);c.height=Math.round(H*r)
}
addEventListener('resize',()=>{if(MG&&!$('miniov').hidden){mgResize();mgDraw()}});
function mgPt(e){const r=$('mc').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
const mgLive=()=>MG&&MG.t>=0&&!MG.ended;
function mgStep(dt){tickPose(MG.P,dt);MG.t+=dt;if(MG.t<0)return;MG.left-=dt;if(MG.left<=0){MG.left=0;return mgFinish()}
  if(MG.charging)MG.charge=Math.min(1,MG.charge+dt/.8);MG.J.step(MG,dt)}
function mgPortrait(G){
  const c=$('mgPortrait');
  const mood=G.P.stun>0?'hurt':G.P.sl>0||G.charging?'focus':
    G.t<G.P.reactUntil?G.P.reaction:G.t<0?'joy':!RM&&G.t%4.2<.12?'blink':'play';
  if(c.dataset.face===mood)return;
  const h=chibiHead(G.who,'front',mood);
  if(!h)return;
  const q=c.getContext('2d');q.clearRect(0,0,160,160);
  for(const lock of chibiParts.get(G.who).locks)q.drawImage(lock.piece,0,0);
  q.drawImage(h,0,0);c.dataset.face=mood
}
function mgDraw(){
  mgPortrait(MG);
  const c=$('mc'),g=c.getContext('2d'),s=c.width/W;g.setTransform(s,0,0,c.height/H,0,0);g.drawImage(MG.bg,0,0);
  MG.J.draw(g,MG);
  const now=performance.now();MG.fx=MG.fx.filter(f=>now-f.b<1000);g.textAlign='center';g.textBaseline='middle';
  for(const f of MG.fx){const k=(now-f.b)/1000;g.globalAlpha=1-k*k;g.font='800 16px Inter,sans-serif';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(f.t,f.x,f.y-k*24);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y-k*24)}
  g.globalAlpha=1;g.font='800 18px Inter,sans-serif';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#101521';
  jobHud(g,MG);
  if(MG.t<0){g.textAlign='center';g.font='900 64px "M PLUS Rounded 1c",sans-serif';g.lineWidth=8;const n=String(Math.ceil(-MG.t));g.strokeText(n,W/2,H/2);g.fillStyle='#ffd23f';g.fillText(n,W/2,H/2)}
}
function mgLoop(){if(!MG||$('miniov').hidden)return;const now=performance.now(),dt=Math.min(.033,(now-MG.last)/1000);MG.last=now;if(!MG.ended)mgStep(dt);mgDraw();if(!MG.ended)MG.frame=requestAnimationFrame(mgLoop)}
function mgFinish(){if(MG.ended)return;MG.ended=true;MG.charging=false;sfx('whistle');
  $('mgRes').innerHTML=miniFace(MG.who)+`<span>${esc(DB[MG.who].n)}</span><b>Fin du service · ${mgMoney()} ${MG.practice?'pts':'¥'}</b>${MG.J.sum(MG)}`;$('mgEnd').hidden=false;$('mgOk').focus({preventScroll:true});mgDraw()}
function mgClose(){if(!MG)return;cancelAnimationFrame(MG.frame);const m=MG,money=m.ended?mgMoney():null;$('miniov').hidden=true;MG=null;m.done(m.ended?{money,n:m.n,log:m.J.log(m,nm(m.who),money)}:null)}
(function(){
  const c=$('mc');
  c.addEventListener('pointermove',e=>{if(!MG)return;const p=mgPt(e),mouse=e.pointerType==='mouse';MG.ptr={...p,mouse};
    if(mouse||(MG.hold&&!MG.J.charge))MG.goal={...p}});
  c.addEventListener('pointerdown',e=>{if(!MG)return;e.preventDefault();const p=mgPt(e),mouse=e.pointerType==='mouse';MG.ptr={...p,mouse};MG.downAt=performance.now();MG.down=true;
    if(MG.J.charge){if(mgLive()){MG.charging=true;MG.charge=0}return}
    if(mouse){if(mgLive()&&MG.J.press)MG.J.press(MG,p)}else{MG.hold=true;MG.goal={...p}}});
  addEventListener('pointerup',e=>{if(!MG||!MG.down)return;MG.down=false;const mouse=e.pointerType==='mouse',dur=performance.now()-MG.downAt;
    if(MG.J.charge){const c=MG.charge;MG.charging=false;MG.charge=0;if(!mgLive())return;
      if(!mouse&&dur<180&&!MG.J.noTapMove){MG.goal={...MG.ptr,once:true};return}MG.J.release(MG,c);return}
    if(!mouse){MG.hold=false;MG.goal=null;if(dur<220&&mgLive()&&MG.J.press&&MG.ptr)MG.J.press(MG,MG.ptr)}});
  addEventListener('keydown',e=>{if(!MG||$('miniov').hidden)return;const k=e.key.toLowerCase();
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
    if(k!==' '||e.repeat||!mgLive())return;
    if(MG.J.charge){MG.charging=true;MG.charge=0;MG.spaceCharge=true;return}
    const P=MG.P,p=MG.ptr&&MG.ptr.mouse?MG.ptr:{x:P.x+P.fx*60,y:P.y+P.fy*60};if(MG.J.press)MG.J.press(MG,p)});
  addEventListener('keyup',e=>{if(!MG||e.key!==' '||!MG.spaceCharge)return;MG.spaceCharge=false;const c=MG.charge;MG.charging=false;MG.charge=0;if(mgLive())MG.J.release(MG,c)});
  $('jobLeave').addEventListener('click',()=>{if(MG?.practice)mgClose()});
  addEventListener('keydown',e=>{if(MG?.practice&&e.key==='Escape'){e.stopImmediatePropagation();mgClose()}},true);
  $('mgOk').addEventListener('click',mgClose);
})();
// Sakkā Kurikku • Saison universitaire. Un identifiant de club par campus.
// Les clés historiques des clubs sont conservées pour les sauvegardes.
const CAMPUS={
 ...UNI_CAMPUS,
 ganbare:{uni:'Université de Shionagi',ground:'Stade des Embruns',place:'Île de Shionagi',light:'Soleil couchant',mark:'GANBARE',turf:['#adc359','#507738'],border:'#b75955',trim:'#ffe6ad',dark:'#392d4f',stands:['#fff6dc','#f99f48','#222e42'],cut:'lines'},
 shimokita:{uni:'Université de Shimokita',ground:'Parc des Lanternes',place:'Tokyo',light:'Crépuscule',mark:'SHIMOKITA',turf:['#60bc89','#226659'],border:'#543f7b',trim:'#ffc870',dark:'#30264f',stands:['#ffd087','#b089ff','#fff2de'],cut:'checks'},
 gourmandes:{uni:'Université de Hanamiyako',ground:'Jardin Sakura',place:'Kyoto',light:'Matin de printemps',mark:'HANAMIYAKO',turf:['#9fcb60','#478c59'],border:'#b85480',trim:'#ffe0eb',dark:'#762c4e',stands:['#ff92bd','#fff1d6','#f35688'],cut:'rings'},
 orages:{uni:'Université de Seiran',ground:'Dôme du Tonnerre',place:'Yokohama',light:'Sous les projecteurs',mark:'SEIRAN',turf:['#40ad8e','#16547a'],border:'#2655a9',trim:'#79eaff',dark:'#0e2956',stands:['#5090ff','#99efff','#f4f9ff'],cut:'diamonds'},
 takamine:{uni:'Université agricole de Takamine',ground:'Stade des Cimes',place:'Alpes japonaises',light:'Altitude · 1 680 m',mark:'TAKAMINE',turf:['#87be67','#247353'],border:'#795539',trim:'#ffdb78',dark:'#073e36',stands:['#ffce5c','#fff0cb','#1ca078'],cut:'peaks'}
};
const grounds=Object.keys(CAMPUS),isGround=id=>grounds.includes(id);
for(const c of CLUBS)Object.assign(c,CAMPUS[c.id]);
const campusOf=id=>CLUBS.find(c=>c.ids.includes(id));
const affiliation=id=>campusOf(id)?.uni||'Joueuse libre';
const uniFor=t=>CLUBS.find(c=>c.name===TEAM[t].name)?.uni||'Sélection libre';

let pitchId='ganbare';
function selectedPitch(mode=cfg.mode){
 const pref=cfg.grounds[mode];
 if(isGround(pref))return pref;
 if(mode==='club')return cfg.club;
 if(mode==='career'&&CAREER_ON)return Career.venue();
 if(mode==='run'&&cfg.run&&!cfg.run.over)return RUN_STAGES[cfg.run.stage]?.club||'ganbare';
 return 'ganbare';
}
const groundPreviews={};
let standPreview=-1;
function thumbnail(id){
 if(id==='ganbare'&&standPreview!==fieldLevel()){delete groundPreviews.ganbare;standPreview=fieldLevel()}
 if(!groundPreviews[id]){
 const c=document.createElement('canvas'),s=.5;c.width=(W+2*PX)*s;c.height=(H+2*PY)*s;
 const g=c.getContext('2d');g.setTransform(s,0,0,s,PX*s,PY*s);paintGround(g,id,true);groundPreviews[id]=c.toDataURL('image/png');
 }
 return groundPreviews[id];
}
function groundChooser(mode){
 const id=selectedPitch(mode),auto=!isGround(cfg.grounds[mode]),c=CAMPUS[id];
 const desc=mode==='club'?'Chez toi':mode==='run'?'Chez l’adversaire':'À Shionagi';
 return `<section class="grounds" data-for="${mode}" aria-label="Choix du stade">
 <div class="groundTitle"><h3>Stade</h3><span>${esc(c.ground)} <i>·</i> ${esc(c.light)}</span>
 <button type="button" class="autoGround" data-ground="auto" aria-pressed="${auto}" title="Revenir au stade par défaut">Auto · ${desc}</button></div>
 <button type="button" data-centre="sky" class="skForecast">${Centre.forecast(id)} ›</button><div class="groundRow">${grounds.map(k=>{const a=CAMPUS[k];return `<button type="button" data-ground="${k}" aria-pressed="${k===id}" style="--trim:${a.trim};--night:${a.dark}" title="${a.uni} · ${a.light}">
 <img src="${thumbnail(k)}" alt=""><span><b>${a.ground}</b><small>${a.place}</small></span><i aria-hidden="true">${k===id?'✓':''}</i></button>`}).join('')}</div></section>`;
}
$('squad').addEventListener('click',e=>{
 const b=e.target.closest('[data-ground]');if(!b)return;
 const box=b.closest('.grounds'),mode=box.dataset.for,key=b.dataset.ground;
 cfg.grounds[mode]=key;save();box.outerHTML=groundChooser(mode);
 $('squad').querySelector('[data-for="'+mode+'"] [data-ground="'+key+'"]')?.focus({preventScroll:true});
 sfx('menu');
});
const priceOf=ids=>ids.reduce((n,id)=>n+cost(id),0);
// Changements volants à cinq. Les minutes, compétences et statistiques suivent la joueuse.
// Le ballon, le poste, la position et le contrôle restent sur l'emplacement du terrain.
let pickedOut=null,pickedIn=null,benchMessage='',benchPending=null;
const fieldTeam=t=>S.P.slice(5*t,5*t+5);
const benchOpen=()=>!$('pause').hidden;
const isCup=()=>!NET.on&&((LAST_MODE==='run'&&!!cfg.run)||(LAST_MODE==='career'&&CAREER_ON));
const isDraftMatch=()=>NET.on?NET.mode==='draft':LAST_MODE==='draft';
// Une session de draft vit en mémoire et ne fait jamais partie d'une sauvegarde.
let draftSession=null;
function endDraft(){draftSession=null}
function beginDraft(ids){
 const key=ids.slice().sort().join('/'),room=NET.on?NET.room:null;
 if(!draftSession||draftSession.key!==key||draftSession.room!==room)
  draftSession={ids:ids.slice(),key,room,ties:Object.create(null),away:Object.create(null)};
}
function draftActive(){return !!draftSession&&isDraftMatch()&&draftSession.room===(NET.on?NET.room:null)&&cfg.mode==='draft'}
function draftPoints(key,side=0){
 const earned=running&&!S?.entered?S?.links?.[side]?.[key]||0:0;
 const prior=side?draftSession.away:draftSession.ties;
 return Math.min(24,(prior[key]||0)+earned)
}
function draftSummary(){
 const best=Object.entries(draftSession.ties).sort((a,b)=>b[1]-a[1])[0];
 return `<div class="v8Draft"><span>${best?'Duo en tête · '+best[0].split('-').map(nm).join(' × ')+' · '+best[1]+' pts':'Draft en cours · cinq titulaires'}</span><button type="button" class="ghost" data-centre="links">Affinités</button></div>`
}


function reservesFor(t,xi){
 if(isDraftMatch())return [];
 if(isCup()&&!t)return RUN().roster.filter(id=>!xi.includes(id));
 if(NET.on){
  const c=t?NET.oppClub:NET.myClub;
  if(NET.mode==='club'&&CLUB[c])return CLUB[c].group.filter(id=>!xi.includes(id));
  return [];
 }
 if(t)return [];
 return LAST_MODE==='club'?CLUB[cfg.club].group.filter(id=>!xi.includes(id)):[];
}
function cupCondition(p){
 const r=RUN();
 p.st=DB[p.id].st.map((v,i)=>clamp(runEff(p.id,i)+(DB[p.id].gk?0:(i===0||i===1?r.morale*.1:i===2||i===4?r.coh*.06:0)),0,STAT_MAX));
 p.cap=p.stam=clamp(1-(r.fatigue[p.id]||0),.4,1);
}
function initRotation(){
 $('hB').textContent=isDraftMatch()?'Équipe':'⇄ Banc';$('hB').title=isDraftMatch()?'Énergie et tactique (B)':'Remplacements et tactique (B)';
 $('pause').classList.toggle('noBench',isDraftMatch());$('changeTitle').textContent=isDraftMatch()?'Énergie du cinq':'Remplacements';

 $('subNotice').hidden=true;
 S.used=new Map(S.P.map(p=>[p.k,p]));S.minutes={};S.changes=[0,0];S.elapsed=0;S.benches=[0,1].map(t=>reservesFor(t,fieldTeam(t).map(p=>p.id)).map(id=>{
   const p=mk(t,DB[id].gk?0:2,id);if(!t&&isCup())cupCondition(p);return p;
 }));
 S.support=[[],[]];
 if(!NET.on&&CLUB[teamPlan(1)])S.support[1]=CLUB[teamPlan(1)].ids.filter(id=>!fieldTeam(1).some(p=>p.id===id)).map(id=>DB[id]);
 pickedOut=pickedIn=benchPending=null;benchMessage='';$('pause').hidden=true;$('hB').disabled=false;
}
function tickRotation(dt){
 S.elapsed+=dt;
 if(isCup())for(let i=0;i<5;i++){const id=S.P[i].id;S.minutes[id]=(S.minutes[id]||0)+dt}
 for(const side of S.benches)for(const p of side)if(p.resting){
  p.stam=Math.min(limitOf(p),p.stam+dt*(.11+.012*en(p)));p.skl.cd=Math.max(0,p.skl.cd-dt);
  if(p.skl.left<900)p.skl.left=Math.max(0,p.skl.left-dt);
 }
}
function swapReason(t,a,b){
 if(isDraftMatch())return 'La draft se joue sans banc.';
 if(!S||!running||S.ended||S.shootout)return 'Changements fermés pendant les tirs au but.';
 if(S.sp?.pk)return 'Attends la fin du penalty pour faire un changement.';
 const out=fieldTeam(t).find(p=>p.id===a),sub=S.benches[t].find(p=>p.id===b);
 if(!out||!sub)return 'Choisis une titulaire et une remplaçante.';
 if(DB[a].gk!==DB[b].gk)return 'Seule une gardienne peut remplacer une gardienne.';
 
 return '';
}
function makeChange(t,a,b){
 if(swapReason(t,a,b))return false;
 const idx=S.P.findIndex(p=>p.team===t&&p.id===a),seat=S.benches[t].findIndex(p=>p.id===b);
 const out=S.P[idx],sub=S.benches[t][seat],p=mk(t,idx%5,b);
 p.st=sub.st;p.stam=sub.stam;p.cap=limitOf(sub);p.skl={...sub.skl,spr:0};p.dodge=sub.dodge;
 for(const k of ['x','y','vx','vy','fx','fy','ph','human','kc','cd','stun','sl','hold','th','hit','missK','missT','dx','dy','rx','ry','airAnim','airGesture'])p[k]=out[k];
 S.P[idx]=p;out.resting=true;Centre.sub(t,idx%5,p,out);out.human=false;S.benches[t][seat]=out;
 S.used.set(p.k,p);S.changes[t]++;
 const ball=S.ball;
 if(ball.owner===out){ball.owner=p;if(ball.last===out)ball.last=p}
 if(ball.passTo===out)ball.passTo=p;
 if(ball.owner===p&&out.from){p.from=out.from;p.fromT=out.fromT}
 if(S.sp?.taker===out)S.sp.taker=p;
 const state=t?S.side1:S;
 if(state){if(state.humanSprint===out)state.humanSprint=null;if(state.buf?.id===a)state.buf=null}
 for(const ai of [S.aiSprint,S.aiSprint0])if(ai.runner===out){ai.runner=null;ai.left=0}
 for(let i=0;i<2;i++){S.plan[i]={left:0,att:null};S.blk[i]={left:0,asg:null}}
 S.skillFx=S.skillFx.filter(f=>f.p!==out);
 if(S.chatter?.bubble?.player===out||S.chatter?.reply?.player===out){S.chatter.bubble=S.chatter.reply=null;S.chatter.left=3}
 return true;
}
function clearPitchInput(){
 for(const k in keys)keys[k]=false;
 for(const id of ['tPass','tShot','tSlide','tSw'])$(id).classList.remove('on');
 mouse.down=false;charge=rDown=0;shootReq=passReq=slideReq=tSprint=containUsed=false;aimTouch=null;
 stick.id=null;stick.x=stick.y=0;tAct.held=false;tAct.kind=null;tAct.until=0;
 $('tpad').classList.remove('stick');$('bShot').classList.remove('on');$('bSpr').classList.remove('on');
}
function openBench(){
 if(!S||!running||S.ended||!$('mercy').hidden||!$('netov').hidden)return;
 if(benchOpen()){closeBench();return}
 clearPitchInput();S.paused=!NET.on;
 pickedOut=pickedIn=null;benchMessage='';$('pause').hidden=false;renderBench();if(isManaging())$('pause').querySelector('.board').scrollTop=0;updateMatchAudio();
 $('resume').focus({preventScroll:true});
}
function closeBench(){if(isManaging()){coachPeriod();S.manager.phase='live'}
 $('pause').hidden=true;clearPitchInput();if(S)S.paused=false;
 $('resume').blur();notifySub();updateMatchAudio();
}
function swapCard(p,i,active){
 const id=p.id,d=DB[id],pct=Math.round(p.stam*100),sel=(active?pickedOut:pickedIn)===id;
 const ok=active?S.benches[0].some(q=>DB[q.id].gk===d.gk):true;
 const label=active?ROLES[i]:d.gk?'Gardienne':'Champ';
 const blocked=!!(active?pickedIn:pickedOut)&&!!swapReason(0,active?id:pickedOut,active?pickedIn:id);
 return `<button type="button" class="swapCard ${blocked?'blocked':''}" data-${active?'out':'in'}="${id}" aria-pressed="${sel}" ${ok&&!S.shootout&&!benchPending?'':'disabled'} style="--limit:${Math.round(100*limitOf(p))}%;--pct:${pct}%;--meter:${pct<30?'#ff846f':pct<60?'#ffcc66':'#5ee4c0'}">
 ${miniFace(id)}<span><small>${label} · ${TIER[d.t].n}${isDraftMatch()?' · '+cost(id)+' pt':''}</small><b>${esc(d.n)}</b><i></i></span><strong title="Énergie actuelle / plafond">${energyText(p)}</strong></button>`;
}
function renderBench(){
 const field=fieldTeam(0),bench=S.benches[0],a=field.find(p=>p.id===pickedOut),b=bench.find(p=>p.id===pickedIn);
 const issue=swapReason(0,pickedOut,pickedIn);
 $('pauseOverline').textContent=(NET.on?'En ligne · Le chrono tourne':'Match en pause')+'  /  '+TEAM[0].name+'  '+S.score.join(' – ')+'  '+TEAM[1].name;
 $('budgetLive').textContent=isDraftMatch()?priceOf(field.map(p=>p.id))+' / 14 pts':'Énergie / plafond en %';
 $('onPitch').innerHTML=field.map((p,i)=>swapCard(p,i,true)).join('');
 $('offPitch').innerHTML=isDraftMatch()?'':bench.map((p,i)=>swapCard(p,i,false)).join('')||'<p>Aucune remplaçante disponible.</p>';
 $('swapConfirm').disabled=!!issue||!!benchPending;
 $('swapNotice').textContent=S.shootout?issue:benchPending?'Changement envoyé…':benchMessage||(a&&b?(issue||a.n+' → '+b.n):a?'Qui remplace '+a.n+' ?':b?'Qui cède sa place à '+b.n+' ?':'Choisis une titulaire et sa remplaçante. Les sorties sont réversibles.');
 if(isDraftMatch())$('swapNotice').textContent='Cinq titulaires sans remplacement. Le repère indique la récupération maximale.';
 const sample=a||b;
 $('swapCompare').innerHTML=sample?`<div class="compare">${(DB[sample.id].gk?GK_SHORT:STAT_SHORT).map((tag,i)=>`<span>${tag}<b>${a?fmt1(a.st[i]):''}${a&&b&&DB[a.id].gk===DB[b.id].gk?` <em class="${b.st[i]>a.st[i]?'up':b.st[i]<a.st[i]?'down':''}">→ ${fmt1(b.st[i])}</em>`:!a?fmt1(b.st[i]):''}</b></span>`).join('')}</div>`:'<div class="pitchTip">Les joueuses sorties récupèrent sur le banc. Une gardienne remplace uniquement une gardienne.</div>';
 if(isManaging())renderDugout();
}
$('pause').addEventListener('click',e=>{
 const card=e.target.closest('[data-out],[data-in]');if(!card||card.disabled)return;
 const id=card.dataset.out||card.dataset.in;benchMessage='';
 if(card.dataset.out){pickedOut=pickedOut===id?null:id;if(pickedIn&&DB[id].gk!==DB[pickedIn].gk)pickedIn=null}
 else{pickedIn=pickedIn===id?null:id;if(pickedOut&&DB[id].gk!==DB[pickedOut].gk)pickedOut=null}
 renderBench();$('pause').querySelector('[data-'+(card.dataset.out?'out':'in')+'="'+id+'"]')?.focus({preventScroll:true});
});
function changeDone(a,b,done){
 if(done){S.notice=[a,b];if(!benchOpen())notifySub()}
 benchPending=null;pickedOut=pickedIn=null;benchMessage=done?DB[b].n+' remplace '+DB[a].n+'.':'Changement impossible. Réessaie.';
 if(benchOpen())renderBench();
}
$('swapConfirm').addEventListener('click',()=>{
 const a=pickedOut,b=pickedIn;if(benchPending||swapReason(0,a,b))return;
 if(NET.on&&NET.role==='guest'){
  const pending=benchPending={a,b,n:NET.match};renderBench();
  const fail=()=>{if(benchPending===pending)changeDone(a,b,false)};
  NET.room.emit('substitution',pending).catch(fail);setTimeout(fail,3500);
 }else changeDone(a,b,makeChange(0,a,b));
});
$('hB').addEventListener('click',openBench);
$('benchQuit').addEventListener('click',toSquad);
$('pause').addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 const buttons=Array.from($('pause').querySelectorAll('button:not(:disabled)')),first=buttons[0],last=buttons[buttons.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
// L'hôte arbitre chaque demande. Les instantanés répètent les identités pour résister aux pertes de paquets.
function syncGuestPlayers(packet){
 let changed=false;
 for(let t=0;t<2;t++){
  const ids=packet.pl.slice(t*5,t*5+5).map(row=>row?.[16]),all=[...fieldTeam(t),...S.benches[t]];
  if(new Set(ids).size!==5||!ids.every((id,i)=>all.some(p=>p.id===id)&&DB[id].gk===(i===0)))continue;
  if(fieldTeam(t).every((p,i)=>p.id===ids[i]))continue;
  const before=fieldTeam(t);
  S.benches[t]=all.filter(p=>!ids.includes(p.id));
  ids.forEach((id,i)=>{const p=mk(t,i,id);S.P[5*t+i]=p;Centre.sub(t,i,p,before[i]);S.used.set(p.k,p)});
  S.changes[t]+=before.filter(p=>!ids.includes(p.id)).length;changed=true;
 }
 if(Array.isArray(packet.rest))for(const row of packet.rest){
  const p=S.benches[0].find(x=>x.id===row?.[0]);if(p){p.stam=okNum(row[1],0,1,1);p.cap=okNum(row[2],.30,1,1)}
 }
 if(benchPending&&fieldTeam(0).some(p=>p.id===benchPending.b))changeDone(benchPending.a,benchPending.b,true);
 else if(changed&&benchOpen())renderBench();
}
// Rester informé si le banc reste ouvert pendant un match en ligne.
let boardTick=0;
function refreshBenchClock(now){
 if(!benchOpen()||!NET.on||!running||now-boardTick<300)return;
 boardTick=now;
 $('pauseOverline').textContent='En ligne · '+$('clk').textContent+'  /  '+TEAM[0].name+'  '+S.score.join(' – ')+'  '+TEAM[1].name;
 const group=[...fieldTeam(0),...S.benches[0]];
 for(const el of $('pause').querySelectorAll('.swapCard')){
  const p=group.find(x=>x.id===(el.dataset.in||el.dataset.out));if(!p)continue;
  const n=Math.round(100*p.stam);
  el.style.setProperty('--pct',n+'%');el.style.setProperty('--meter',n<30?'#ff846f':n<60?'#ffcc66':'#5ee4c0');
  el.style.setProperty('--limit',100*limitOf(p)+'%');el.querySelector('strong').textContent=energyText(p);
 }
}
let noticeTimer;
function notifySub(){
 if(!S?.notice||S.ended||!running)return;
 const [a,b]=S.notice;S.notice=null;const el=$('subNotice');
 el.innerHTML=`<span>↓ ${esc(DB[a].n)}</span><b>↑ ${esc(DB[b].n)}</b>`;
 clearTimeout(noticeTimer);el.hidden=false;noticeTimer=setTimeout(()=>el.hidden=true,2250);
}
function detailsFor(id){
 const p=DB[id];
 return `<span class="values">${(p.gk?GK_SHORT:STAT_SHORT).map((tag,i)=>`<span>${tag}<strong>${p.st[i]}</strong></span>`).join('')}</span>`;
}
