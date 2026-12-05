// ---------- Mini-jeux des petits boulots (case 💼 du tournoi) ----------
// Un moteur commun (fenêtre, boucle, souris / clavier / tactile, textes flottants, fin de partie)
// et cinq boulots. Chaque boulot dure 30 s, rapporte jusqu'à 450 ¥ et utilise les stats de la joueuse.
const MG_LEN=30,MG_MAX=450;
const MG_COLS=[['#ff8fb1','#c2456f'],['#7fd3ff','#2d7fb0'],['#ffd23f','#b38a0b'],['#9be37a','#4d8f2e'],['#c59bff','#6b3fb8'],['#ffb26b','#b9621c']];
const MG_HAIR=['#2b2220','#6b3b22','#d9a14a','#e8607d','#3a5cc8','#f2efe8','#8b4bb8','#1f6f5a'];
let MG=null;
const mgSt=i=>runEff(MG.who,i);
const mgRand=(a,b)=>a+Math.random()*(b-a);
function mgFace(id){const d=DB[id];return{sk:d.sk,hs:d.hs,hc:d.hc,ac:d.ac,acc:d.acc,str:d.str}}
function mgRandFace(){const d=pick(Object.values(DB));return{sk:d.sk,hs:d.hs,hc:pick(MG_HAIR),ac:d.ac,acc:d.acc,str:d.str}}
function mgChar(o){return Object.assign({team:0,role:'f',x:0,y:0,vx:0,vy:0,fx:1,fy:0,ph:0,sl:0,stun:0,cd:0},o)}
function mgSay(t,x,y,c){MG.fx.push({t,x,y,c,b:performance.now()})}
function mgPay(v,t,x,y){MG.cash+=v;mgSay(t+(v?` ${v>0?'+':''}${v}`:''),x,y,v>0?'#7dffa0':v<0?'#ff8a7a':'#bfe8ff')}
const mgMoney=()=>clamp(Math.round(MG.cash/10)*10,0,MG_MAX);
// Dessine une joueuse (ou une passante) avec le moteur du match, sur le canevas du mini-jeu.
function mgDrawP(g,p,col,dk,ring,gk){
  if(ring){g.save();g.translate(p.x,p.y+9);g.fillStyle=ring[0];g.strokeStyle=ring[1];g.lineWidth=ring[2]?3:2.2;g.beginPath();g.ellipse(0,0,ring[2]?25:21,ring[2]?13.5:11.5,0,0,7);g.fill();g.stroke();g.restore()}
  const old=cx,s0=TEAM[p.team];TEAM[p.team]={...s0,col,dk,gk:col,gkd:dk};cx=g;
  try{g.save();g.translate(p.x,p.y);g.scale(p.small?1.2:1.65,p.small?1.2:1.65);if(p.down)g.globalAlpha=.85;drawChar(gk?{...p,role:'gk'}:p);g.restore()}finally{cx=old;TEAM[p.team]=s0}
  if(p.down||p.stun>.3){g.fillStyle='#ffd23f';const now=performance.now();for(let i=0;i<3;i++){const a=now/150+i*2.1;g.beginPath();g.arc(p.x+Math.cos(a)*10,p.y-18+Math.sin(a)*3,2.2,0,7);g.fill()}}
}
const ME_RING=['rgba(255,210,63,.3)','#ffd23f',1];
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
function mgChargeBar(g,P){if(!MG.charging||MG.charge<=0)return;g.strokeStyle=MG.charge>.9?'#ff5a3c':'#ffd23f';g.lineWidth=3.5;g.beginPath();g.arc(P.x,P.y,25,-Math.PI/2,-Math.PI/2+Math.PI*2*MG.charge);g.stroke();
  const a=mgAim(P);g.setLineDash([7,7]);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.5;g.beginPath();g.moveTo(P.x,P.y);g.lineTo(P.x+a.x*(40+MG.charge*170),P.y+a.y*(40+MG.charge*170));g.stroke();g.setLineDash([])}
function mgBall(g,x,y,r=6){g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x+2,y+3,r,r*.6,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=1;g.stroke();g.fillStyle='#222';g.beginPath();g.arc(x,y,r*.38,0,7);g.fill()}
function mgCanvas(draw){const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'));return c}
function mgGlow(g,x,y,r,col){const gr=g.createRadialGradient(x,y,4,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}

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
      G.ppl.push(mgChar({team:1,kind:bad?'bad':'ok',x:-24,y:mgRand(50,H-50),...mgRandFace(),...(bad?{hs:'bob',hc:'#1d1f27',acc:'none',str:''}:{}),col:bad?'#2a2d38':c[0],dk:bad?'#0e0f14':c[1],spd:bad?mgRand(68,94):mgRand(50,74),wob:Math.random()*6,ty:mgRand(VD.y0+12,VD.y1-12),st:'walk'}))}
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
        if(p.kind==='bad'){G.n.out++;mgPay(40,'Dehors !',p.x,p.y-26)}else{G.n.hit++;mgPay(-60,'Pardon !!',p.x,p.y-26)}}
      if(p.st==='walk'&&p.x>=VD.x-6&&p.y>VD.y0&&p.y<VD.y1){p.st='gone';if(p.kind==='bad'){G.n.miss++;mgPay(-30,'Intrus entré',p.x-30,p.y-24)}else{G.n.inn++;mgPay(10,'Bienvenue',p.x-30,p.y-24)}}
      if(p.x<-40)p.st='gone';if(p.st==='walk'&&p.x>VD.x-6)p.x=VD.x-6}
    G.ppl=G.ppl.filter(p=>p.st!=='gone')},
  draw(g,G){for(const p of [...G.ppl,G.P].sort((a,b)=>a.y-b.y)){
      if(p===G.P){mgDrawP(g,p,CLUB.ganbare.col,CLUB.ganbare.dk,ME_RING);continue}
      const bad=p.kind==='bad';mgDrawP(g,p,p.col,p.dk,bad?['rgba(255,80,70,.18)','rgba(255,95,80,.85)']:['rgba(120,230,140,.18)','rgba(120,230,140,.85)']);
      if(!bad&&p.st==='walk'){g.fillStyle='#ffd23f';g.strokeStyle='#7a5a00';g.lineWidth=1;g.fillRect(p.x-6,p.y-26,12,7);g.strokeRect(p.x-6,p.y-26,12,7)}}
    const P=G.P;if(P.cd>0&&P.sl<=0){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.arc(P.x,P.y,22,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-P.cd/G.slcd));g.stroke()}},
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
    b.own=false;b.vx=Math.cos(ang)*v;b.vy=Math.sin(ang)*v;b.x=P.x+P.fx*14;b.y=P.y+P.fy*14;sfx('pass',P.x)},
  step(G,dt){const P=G.P,b=G.par;
    if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt,[20,142,W-20,H-142]);
    for(const d of G.doors)if(d.t){d.t-=dt;if(d.t<=0){d.t=0;G.n.late++;mgPay(-10,'Trop tard',d.x,d.y+(d.y<H/2?34:-34));G.newOrder()}}
    G.bt-=dt;if(G.bt<=0){G.bt=mgRand(1.8,3.2);const l=Math.random()<.5;G.bikes.push({x:l?-30:W+30,y:mgRand(170,H-170),vx:(l?1:-1)*mgRand(120,180)})}
    for(const k of G.bikes){k.x+=k.vx*dt;if(Math.hypot(k.x-P.x,k.y-P.y)<24&&P.stun<=0){P.stun=.6;P.vx=P.vy=0;sfx('tackle',P.x);mgSay('Aïe !',P.x,P.y-30,'#ffb86b')}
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
    for(const d of G.doors){g.save();g.translate(d.x,d.y);g.fillStyle=d.t?'#ffd23f':'#7b6a4f';g.globalAlpha=d.t?.9:.6;g.beginPath();g.ellipse(0,0,26,16,0,0,7);g.fill();g.globalAlpha=1;
      if(d.t){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,26+Math.sin(now/120)*3,16+Math.sin(now/120)*2,0,0,7);g.stroke();
        g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-22,d.y<H/2?20:-26,44,5);g.fillStyle=d.t>d.max*.55?'#7dffa0':d.t>3?'#ffd23f':'#ff6a5a';g.fillRect(-22,d.y<H/2?20:-26,44*d.t/d.max,5)}g.restore()}
    for(const k of G.bikes){g.save();g.translate(k.x,k.y);g.scale(Math.sign(k.vx),1);g.strokeStyle='#1b1b22';g.lineWidth=3;g.beginPath();g.arc(-12,0,7,0,7);g.arc(12,0,7,0,7);g.stroke();g.fillStyle='#e04f5f';g.fillRect(-12,-4,24,5);g.fillStyle='#ffd9b3';g.beginPath();g.arc(2,-8,6,0,7);g.fill();g.restore()}
    mgDrawP(g,G.P,CLUB.ganbare.col,CLUB.ganbare.dk,ME_RING);
    const b=G.par;if(!(b.own&&b.wait>0)){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(b.x-7,b.y-2,16,9);g.fillStyle='#c98a4b';g.fillRect(b.x-8,b.y-7,16,12);g.strokeStyle='#7a4f24';g.lineWidth=1.5;g.strokeRect(b.x-8,b.y-7,16,12);g.beginPath();g.moveTo(b.x,b.y-7);g.lineTo(b.x,b.y+5);g.stroke()}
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
    G.kids=[0,1,2].map(i=>mgChar({team:1,small:true,x:mgRand(250,800),y:mgRand(60,H-60),...mgRandFace(),col:pick(MG_COLS)[0],dk:'#555',ang:Math.random()*7,sp:mgRand(70,105)}));
    G.spd=140+mgSt(0)*13;G.dropP=clamp(.95-mgSt(4)*.08,.15,.85)},
  step(G,dt){const P=G.P;if(P.stun>0)P.stun-=dt;else mgMove(P,G.spd,dt,[104,24,W-24,H-24]);
    for(const [x,y] of SV_T){const dx=P.x-x,dy=P.y-y,d=Math.hypot(dx,dy);if(d<52&&d>0){P.x=x+dx/d*52;P.y=y+dy/d*52}}
    if(P.x<122&&G.carry<G.cap){G.carry=G.cap;sfx('menu',P.x);mgSay(G.cap>1?'Deux assiettes !':'Assiette prête',P.x+20,P.y-30,'#bfe8ff')}
    G.ot-=dt;if(G.ot<=0){G.ot=mgRand(1.4,2.6)*(G.left>15?1:.8);const free=SV_T.map((_,i)=>i).filter(i=>!G.orders.some(o=>o.i===i));if(free.length&&G.orders.length<4){const i=pick(free);G.orders.push({i,t:11,max:11,ic:pick(SV_ICON)})}}
    for(const o of G.orders){o.t-=dt;const [x,y]=SV_T[o.i];
      if(G.carry&&Math.hypot(P.x-x,P.y-y)<64){G.carry--;G.n.ok++;o.done=true;mgPay(30+Math.round(20*o.t/o.max),'Servi !',x,y-50)}
      else if(o.t<=0){o.done=true;G.n.gone++;mgPay(-15,'Client parti',x,y-50)}}
    G.orders=G.orders.filter(o=>!o.done);
    for(const k of G.kids){k.ang+=mgRand(-2,2)*dt;k.vx=Math.cos(k.ang)*k.sp;k.vy=Math.sin(k.ang)*k.sp;k.x+=k.vx*dt;k.y+=k.vy*dt;k.fx=Math.cos(k.ang);k.fy=Math.sin(k.ang);k.ph+=k.sp*dt*.09;
      if(k.x<120||k.x>W-20)k.ang=Math.PI-k.ang;if(k.y<20||k.y>H-20)k.ang=-k.ang;k.x=clamp(k.x,120,W-20);k.y=clamp(k.y,20,H-20);
      if(Math.hypot(k.x-P.x,k.y-P.y)<26&&P.stun<=0){const dx=k.x-P.x,dy=k.y-P.y,d=Math.hypot(dx,dy)||1;k.x=P.x+dx/d*28;k.y=P.y+dy/d*28;k.ang=Math.atan2(dy,dx);
        if(G.carry&&Math.random()<G.dropP){G.n.drop+=G.carry;mgPay(-15*G.carry,'Patatras !',P.x,P.y-32);G.carry=0;P.stun=.5;P.vx=P.vy=0;sfx('tackle',P.x)}
        else if(G.carry)mgSay('Ouf !',P.x,P.y-30,'#bfe8ff')}}},
  draw(g,G){const now=performance.now();g.textAlign='center';g.textBaseline='middle';
    for(const o of G.orders){const [x,y]=SV_T[o.i];g.fillStyle='#fff';g.strokeStyle='#d98ba6';g.lineWidth=2;g.beginPath();g.arc(x,y-4,20+Math.sin(now/150)*1.5,0,7);g.fill();g.stroke();g.font='22px sans-serif';g.fillStyle='#000';g.fillText(o.ic,x,y-3);
      g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-26,y+26,52,6);g.fillStyle=o.t>o.max*.5?'#5fc24a':o.t>3?'#f2b705':'#e0485a';g.fillRect(x-26,y+26,52*o.t/o.max,6)}
    for(const p of [...G.kids,G.P].sort((a,b)=>a.y-b.y))p===G.P?mgDrawP(g,p,'#fff','#d98ba6',ME_RING):mgDrawP(g,p,p.col,p.dk);
    const P=G.P;for(let i=0;i<G.carry;i++){g.fillStyle='#fff';g.strokeStyle='#999';g.lineWidth=1;g.beginPath();g.ellipse(P.x+14,P.y-22-i*7,11,5,0,0,7);g.fill();g.stroke();g.fillStyle='#f2a65a';g.beginPath();g.arc(P.x+14,P.y-24-i*7,4,0,7);g.fill()}},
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
    G.spd=200+mgSt(0)*18;G.reach=24+mgSt(1)*2.4;G.dvs=360+mgSt(0)*22;G.seller=mgChar({team:1,x:W-150,y:H/2,fx:-1,...mgRandFace(),hs:'buns'})},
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
      g.fillStyle=v.rot?'#3d3a1c':v.k.l;g.beginPath();g.arc(0,v.k.n==='carotte'?-13:-9,4,0,7);g.fill();g.restore();
      if(v.rot){g.fillStyle='#111';const now=performance.now();for(let i=0;i<3;i++){const a=now/90+i*2;g.beginPath();g.arc(v.x+Math.cos(a)*15,v.y-h-6+Math.sin(a*1.3)*9,1.8,0,7);g.fill()}}}
    mgDrawP(g,G.seller,'#2f7d4a','#1d4d2d');
    mgDrawP(g,G.P,CLUB.ganbare.gk||'#ffd23f',CLUB.ganbare.gkd||'#a8860f',ME_RING,true);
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
    G.ball={x:FR_SPOT.x,y:FR_SPOT.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v};G.n.shots++;P.fx=Math.cos(ang);P.fy=Math.sin(ang);sfx('shot',P.x)},
  step(G,dt){const P=G.P;P.x=FR_SPOT.x-P.fx*18;P.y=FR_SPOT.y-P.fy*18;if(MG.charging&&MG.ptr){const dx=MG.ptr.x-FR_SPOT.x,dy=MG.ptr.y-FR_SPOT.y,d=Math.hypot(dx,dy)||1;P.fx=dx/d;P.fy=dy/d}
    G.reload-=dt;const k=1-G.left/MG_LEN;
    const all=[...G.tg,...(G.gold?[G.gold]:[])];
    for(const t of all){if(t.dead>0){t.dead-=dt;if(t.dead<=0)t.y=mgRand(FR_GT+40,FR_GB-40);continue}t.y+=t.vy*(1+k*.6)*dt;if(t.y<FR_GT+t.r||t.y>FR_GB-t.r){t.vy=-t.vy;t.y=clamp(t.y,FR_GT+t.r,FR_GB-t.r)}}
    G.gt-=dt;if(G.gt<=0&&!G.gold){G.gold={r:11,v:80,c:'#ffd23f',x:FR_GX+16,y:mgRand(FR_GT+30,FR_GB-30),vy:200*(Math.random()<.5?-1:1),dead:0,life:3.5}}
    if(G.gold){G.gold.life-=dt;if(G.gold.life<=0){G.gold=null;G.gt=mgRand(5,8)}}
    const b=G.ball;if(!b)return;b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const t of all){if(t.dead<=0&&Math.hypot(b.x-t.x,b.y-t.y)<t.r+6){G.n.hit++;if(t===G.gold){G.n.gold++;G.gold=null;G.gt=mgRand(5,8)}else t.dead=.8;mgPay(t.v,'Touché !',t.x-50,t.y);sfx('post',t.x);G.ball=null;G.reload=.6;return}}
    if(b.x>FR_GX+60||b.y<10||b.y>H-10||b.x>W){mgSay(b.x>=FR_GX&&b.y>FR_GT&&b.y<FR_GB?'Dans le filet':'À côté',clamp(b.x,60,W-60)-40,clamp(b.y,30,H-30),'#bfe8ff');G.ball=null;G.reload=.6}},
  draw(g,G){for(const t of [...G.tg,...(G.gold?[G.gold]:[])]){if(t.dead>0)continue;g.fillStyle=t.c;g.beginPath();g.ellipse(t.x,t.y,t.r*.85,t.r,0,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=1.5;g.stroke();
      g.fillStyle='rgba(255,255,255,.35)';g.fillRect(t.x-t.r*.85,t.y-2,t.r*1.7,4);g.fillStyle='#fff';g.font='800 11px Inter,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t.v,t.x,t.y+t.r+9)}
    mgDrawP(g,G.P,CLUB.ganbare.col,CLUB.ganbare.dk,ME_RING);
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
function startJob(job,who,done){
  const J=JOBS[job],d=DB[who],L=d.gk?GL:SL;
  MG={J,job,who,done,t:-3,left:MG_LEN,fx:[],cash:0,ptr:null,goal:null,hold:false,charging:false,charge:0,downAt:0,last:performance.now(),ended:false};
  J.init(MG);MG.bg=J.bg();
  $('mgTitle').textContent='💼 '+J.name;
  $('mgWho').textContent=`${d.n} · `+J.stats.map(i=>`${L[i]} ${fmt1(runEff(who,i))}`).join(' · ');
  $('mgRules').textContent=J.controls;
  $('mgEnd').hidden=true;$('miniov').hidden=false;mgResize();requestAnimationFrame(mgLoop);
}
// Compatibilité : l'ancien point d'entrée de la videuse.
function startBouncer(who,done){startJob('videuse',who,done)}
function mgResize(){const c=$('mc'),r=Math.min(2,devicePixelRatio||1);c.width=W*r;c.height=H*r}
function mgPt(e){const r=$('mc').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
const mgLive=()=>MG&&MG.t>=0&&!MG.ended;
function mgStep(dt){MG.t+=dt;if(MG.t<0)return;MG.left-=dt;if(MG.left<=0){MG.left=0;return mgFinish()}
  if(MG.charging)MG.charge=Math.min(1,MG.charge+dt/.8);MG.J.step(MG,dt)}
function mgDraw(){
  const c=$('mc'),g=c.getContext('2d'),s=c.width/W;g.setTransform(s,0,0,s,0,0);g.drawImage(MG.bg,0,0);
  MG.J.draw(g,MG);
  const now=performance.now();MG.fx=MG.fx.filter(f=>now-f.b<1000);g.textAlign='center';g.textBaseline='middle';
  for(const f of MG.fx){const k=(now-f.b)/1000;g.globalAlpha=1-k*k;g.font='800 16px Inter,sans-serif';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.6)';g.strokeText(f.t,f.x,f.y-k*24);g.fillStyle=f.c;g.fillText(f.t,f.x,f.y-k*24)}
  g.globalAlpha=1;g.font='800 18px Inter,sans-serif';g.textAlign='left';g.lineWidth=4;g.strokeStyle='#101521';
  const hud=`⏱ ${Math.ceil(MG.left)} s    💴 ${mgMoney()} ¥    ${MG.J.hud(MG)}`;g.strokeText(hud,14,22);g.fillStyle='#fff';g.fillText(hud,14,22);
  if(MG.t<0){g.textAlign='center';g.font='900 64px "M PLUS Rounded 1c",sans-serif';g.lineWidth=8;const n=String(Math.ceil(-MG.t));g.strokeText(n,W/2,H/2);g.fillStyle='#ffd23f';g.fillText(n,W/2,H/2)}
}
function mgLoop(){if(!MG||$('miniov').hidden)return;const now=performance.now(),dt=Math.min(.033,(now-MG.last)/1000);MG.last=now;if(!MG.ended)mgStep(dt);mgDraw();if(!MG.ended)requestAnimationFrame(mgLoop)}
function mgFinish(){if(MG.ended)return;MG.ended=true;MG.charging=false;sfx('whistle');
  $('mgRes').innerHTML=`<b>Fin du service : +${mgMoney()} ¥</b><br>${MG.J.sum(MG)}`;$('mgEnd').hidden=false;$('mgOk').focus({preventScroll:true});mgDraw()}
function mgClose(){if(!MG)return;const m=MG,money=m.ended?mgMoney():null;$('miniov').hidden=true;MG=null;m.done(m.ended?{money,n:m.n,log:m.J.log(m,nm(m.who),money)}:null)}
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
  $('mgOk').addEventListener('click',mgClose);
})();
