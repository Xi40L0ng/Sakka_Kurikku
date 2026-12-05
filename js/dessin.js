// ---------- drawing ----------
let bg=null;
function rnd(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function buildBg(){
  bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const g=bg.getContext('2d'),s=scale*dpr;g.setTransform(s,0,0,s,PX*s,PY*s);
  g.fillStyle='#2e8a1c';g.fillRect(-PX,-PY,W+PX*2,H+PY*2);
  const SKC=['#c9a27e','#8a5a3c','#e8c9a8','#5b3a26','#f0d7b8','#a87452'],SHC=['#e9eef5','#ff5a3c','#3fb6ff','#ffd23f','#202020','#7a5cff'];
  for(const side of[0,1]){const w=PX-50,x0=side?W+50:-PX,r=rnd(11+side*7);g.fillStyle='#1a2442';g.fillRect(x0,-PY,w,H+PY*2);
    for(let y=-PY+5;y<H+PY;y+=8)for(let x=x0+5;x<x0+w-3;x+=8){if(r()<.1)continue;g.fillStyle=SHC[r()*6|0];g.fillRect(x-3,y+1,6,3);g.fillStyle=SKC[r()*6|0];g.beginPath();g.arc(x+(r()-.5)*1.5,y,2.5,0,7);g.fill()}
    g.fillStyle='#dfe4ea';g.fillRect(side?x0:x0+w-3,-PY,3,H+PY*2)}
  const grassRadius=Math.ceil(Math.hypot(W/2,H/2)/38)*38;
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();for(let rr=grassRadius,i=0;rr>0;rr-=38,i++){g.fillStyle=i%2?'#7dce22':'#73c41b';g.beginPath();g.arc(W/2,H/2,rr,0,7);g.fill()}g.restore();
  g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=3;g.strokeRect(0,0,W,H);
  g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.moveTo(W/2+62,H/2);g.arc(W/2,H/2,62,0,7);g.stroke();g.beginPath();g.arc(W/2,H/2,4,0,7);g.fill();
  const A=Math.acos((BOX-84)/62);
  for(const t of[0,1]){g.strokeRect(t?W-BOX:0,H/2-BOXH/2,BOX,BOXH);g.strokeRect(t?W-38:0,H/2-70,38,140);
    const px=t?W-84:84;g.beginPath();t?g.arc(px,H/2,62,Math.PI-A,Math.PI+A):g.arc(px,H/2,62,-A,A);g.stroke();g.beginPath();g.arc(px,H/2,3,0,7);g.fill()}
  for(const t of[0,1]){const x0=t?W:-28;g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x0,GT,28,GH);g.strokeStyle='rgba(40,60,40,.45)';g.lineWidth=1;g.beginPath();
    for(let y=GT;y<=GB;y+=6){g.moveTo(x0,y);g.lineTo(x0+28,y)}for(let x=0;x<=28;x+=6){g.moveTo(x0+x,GT);g.lineTo(x0+x,GB)}g.stroke();
    g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();const lx=t?W:0,bx=t?W+28:-28;g.moveTo(lx,GT);g.lineTo(bx,GT);g.lineTo(bx,GB);g.lineTo(lx,GB);g.stroke()}
}
function seg2(x1,y1,x2,y2){cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}
function star(x,y,r){cx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,l=i%2?r*.38:r;cx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}cx.closePath();cx.fill()}
// Portraits de terrain en trois-quarts. Les têtes statiques sont mises en cache par joueuse.
const fieldHeads = new WeakMap();
function playerHead(p,view){
  let views=fieldHeads.get(p);
  if(!views){views={};fieldHeads.set(p,views)}
  if(views[view])return views[view];
  const canvas=document.createElement('canvas');
  canvas.width=104;canvas.height=96;
  const g=canvas.getContext('2d');
  g.scale(4,4);g.translate(13,11);
  const ink='#393043', hair=p.hc, trim=p.ac, rear=view==='back', side=view==='side';
  const faceX=side?1.6:.3;
  const shape=(d,fill,edge=ink,width=.55)=>{
    const path=new Path2D(d);
    g.fillStyle=fill;g.fill(path);
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.lineJoin='round';g.stroke(path)}
  };
  const oval=(x,y,rx,ry,fill)=>{
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill()
  };
  const tail='M-2 -3 Q-7 -8 -9 -3 Q-10 1 -11 2 Q-9 3 -8 2 Q-9 4 -11 5 Q-5 5 -4 0Z';
  if(['pony','side','twin'].includes(p.hs)){
    shape(tail,hair);
    if(p.hs==='twin'){g.save();g.scale(-1,1);shape(tail,hair);g.restore()}
  }
  if(p.hs==='long'||p.hs==='wavy'){
    shape(p.hs==='long'?'M-4 -5 Q-7 -4 -6 3 L-7 8 Q-2 7 0 4 Q3 7 6 6 L5 -4Z':
      'M-4 -5 Q-7 -3 -6 0 Q-8 2 -6 4 Q-8 7 -5 7 Q-2 8 0 5 Q4 8 6 6 Q7 4 5 2 L5 -4Z',hair);
  }
  if(p.hs==='braid'){
    for(let i=3;i>=0;i--){
      const x=-5-i*.74,y=-1+i*1.9;oval(x,y,2-i*.23,1.9-i*.18,ink);oval(x-.15,y-.2,1.6-i*.2,1.45-i*.13,hair);
    }
    oval(-7.3,5.3,.85,.55,trim);
  }
  if(p.hs==='buns'){
    for(const x of [-4.6,4.6]){oval(x,-4.7,2.4,2.25,ink);oval(x,-4.9,2.05,1.85,hair)}
  }
  g.save();g.translate(faceX,0);
  shape('M-4.9 -2.6 Q-5 -6 0 -6 Q5.1 -6 5.2 -1.6 L5 .8 Q4.7 3.8 1.2 5 Q-.4 5.4 -2.8 4 Q-4.7 2.8 -4.9 .7Z',p.sk);
  if(!rear){
    shape('M-4.8 -.1 Q-3.1 3.9 .8 4.25 Q2.6 4.6 4.3 2.6 Q3.3 4.4 1 4.9 Q-2.6 5.3 -4.5 2Z','#76465032',null);
    oval(-3.9,.55,.88,1.3,p.sk);
    const eyes=side?[.7,4.05]:[-1.85,2.5];
    for(const x of eyes){
      oval(x,.12,.87,.94,'#fff4e7');oval(x+.18,.17,.58,.82,p.ey||ink);oval(x+.28,-.05,.32,.49,ink);
      oval(x+.07,-.24,.19,.19,'#fff');
      g.strokeStyle=ink;g.lineWidth=.48;g.beginPath();g.moveTo(x-.78,-.46);g.quadraticCurveTo(x,-1.02,x+.78,-.62);g.stroke();
    }
    g.strokeStyle='#935e56';g.lineWidth=.38;g.beginPath();g.moveTo(side?2.45:.25,3);g.quadraticCurveTo(side?3.2:1,3.35,side?3.85:1.75,2.9);g.stroke();
  }
  g.restore();
  const back='M-5.8 -.8 Q-6.3 -6.9 -.4 -7.3 Q5.9 -7.1 6 -1.3 Q6.1 2.8 4 4.7 L3.7 3.7 L1.6 5 L.8 4.2 L-1.6 5.1 L-2 4.1 L-4.4 4.4 Q-6 2 -5.8 -.8Z';
  const short='M-5.4 2.4 L-6.5 3.4 L-6 .1 L-7 1 Q-6.4 -3.1 -4.7 -4.1 L-6 -3.8 Q-3.7 -6.4 -.8 -6.3 L-1.8 -7.4 Q.8 -7.5 2 -6.5 Q4 -7 5.3 -6 L4.5 -5.6 Q6.8 -4.4 6.4 -2.7 L5 -3.3 L5.3 -1.6 L3.2 -3.2 Q2.5 -1.3 .1 -.8 L.7 -2.7 Q-.6 -1 -2.5 .2 L-2.1 -1.5Z';
  const fringe='M-5.3 2.9 Q-7.6 -.8 -5.3 -4.5 Q-3.2 -7.8 1 -7 Q6 -6.6 6.6 -2.5 L5.3 -2.9 L5.4 -1.4 L3.3 -3 Q2.1 -1.3 .1 -.8 L.8 -2.7 Q-1 -1.1 -2.8 -.5 Q-3.3 1 -3.5 3.3Z';
  const hairFill=g.createLinearGradient(-3,-7,3,4);
  hairFill.addColorStop(0,hair);hairFill.addColorStop(.52,hair);hairFill.addColorStop(1,ink);
  shape(rear?back:p.hs==='short'?short:fringe,hairFill);
  if(!rear&&p.hs==='bob')shape('M-5.1 -3 Q-6.6 -.6 -5.9 4.5 L-3.1 4 L-3.5 -.2Z',hair);
  shape('M-4.5 -4 Q-2.7 -6.9 1.4 -6 Q-1.1 -5.7 -2 -4.6 L-1.9 -5.2Z','#ffffff59',null);
  if(p.str)shape('M-.7 -6.2 Q2.4 -6 3.8 -3.1 L2 -4.5Z',p.str,null);
  g.save();g.translate(-3.7,-2.8);
  if(p.acc==='clip')shape('M-1 .6 L1.4 -1.1 L1.9 -.5 L-.5 1.2Z',trim,ink,.25);
  if(p.acc==='ribbon'){shape('M0 0 L-2.6 -1.5 L-2.7 1.4Z M0 0 L1.9 -2 L2.4 .6Z',trim,ink,.35)}
  if(p.acc==='star')shape('M0 -2 L.6 -.6 L2 -.4 L1 .5 L1.1 2 L0 1.2 L-1.4 1.8 L-1 .3 L-2 -.7 L-.5 -.7Z',trim,ink,.28);
  if(p.acc==='flower'){for(let i=0;i<5;i++)oval(Math.cos(i*1.257),Math.sin(i*1.257),.87,.87,trim);oval(0,0,.62,.62,'#ffec93')}
  if(p.acc==='band'){g.strokeStyle=trim;g.lineWidth=.85;g.beginPath();g.moveTo(-1.5,1.3);g.quadraticCurveTo(.8,-4.5,6.8,-3.3);g.stroke()}
  g.restore();views[view]=canvas;return canvas;
}

function drawChar(p,asKeeper=false){
  const g=cx,T=TEAM[p.team],away=NET.role==='guest'?1-p.team:p.team,keeper=asKeeper||gkp(p);
  const shirt=keeper?(T.gk||(away?'#ffd23f':'#9b5cff')):T.col;
  const trim=keeper?(T.gkd||(away?'#a8860f':'#5b2fb0')):T.dk;
  const ink='#302d3b', shorts=away?'#253952':'#444557';
  const dx=Math.abs(p.fx),sign=p.fx<0?-1:1,back=p.fy<-.45;
  const view=back?'back':dx>.55?'side':'front';
  const speed=Math.min(1,Math.hypot(p.vx,p.vy)/115);
  const step=RM?0:Math.sin(p.ph)*speed;
  const slide=p.sl>0,volley=p.airAnim>0&&p.airGesture==='volley';
  function limb(ax,ay,bx,by,color,width){
    g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  function ellipse(x,y,rx,ry,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  g.save();g.lineCap='round';g.lineJoin='round';
  ellipse(1.3,4,slide?9:6.5,2.25,'#22283644');
  g.scale(sign,1);
  if(slide){g.translate(0,1.4);g.rotate(keeper?.94:-.72)}
  for(const leg of [-1,1]){
    const hip=leg*1.85, stride=leg*step;
    const kick=(slide||volley)&&leg===1;
    const footX=kick?9:hip+stride*3.1*dx;
    const footY=kick?2:6.1+stride*(1.9*p.fy)-Math.max(0,-stride)*1.6;
    limb(hip,-.4,footX,footY,p.sk,2.65);
    limb((hip+footX)/2,footY-2.2,footX,footY,'#f3ede3',2.45);
    ellipse(footX+.6*dx,footY+.5,1.92,1.02,ink);
    limb(footX-.25,footY+.15,footX+.6,footY+.05,'#bfc4ce',.4);
  }
  g.translate(0,RM?0:-Math.abs(step)*.65);
  for(const arm of [-1,1]){
    const swing=-arm*step, reach=keeper&&slide?4:0;
    const x=arm*5.1+swing*2.35*dx+reach,y=-1+swing*1.5-reach;
    limb(arm*3.2,-4.4,x,y,ink,2.1);limb(arm*3.2,-4.4,x,y,p.sk,1.65);
    if(keeper){ellipse(x,y,1.4,1.3,trim);ellipse(x+.2,y-.4,1.24,1.03,'#fff3da')}
  }
  g.fillStyle=shorts;g.strokeStyle=ink;g.lineWidth=.52;g.beginPath();g.moveTo(-3.2,-1.8);g.lineTo(3.2,-1.8);g.lineTo(3.5,1.9);g.lineTo(.65,2.1);g.lineTo(0,.9);g.lineTo(-.65,2.1);g.lineTo(-3.6,1.7);g.closePath();g.fill();g.stroke();
  g.fillStyle=shirt;g.beginPath();g.moveTo(-1.5,-7);g.quadraticCurveTo(-3.1,-7,-4.4,-5.9);g.lineTo(-5.4,-3.6);g.lineTo(-3.25,-2.8);g.lineTo(-3,-.6);g.quadraticCurveTo(0,.4,3.2,-.55);g.lineTo(3.4,-3);g.lineTo(5.2,-3.55);g.lineTo(4.3,-5.95);g.lineTo(1.6,-7);g.closePath();g.fill();g.stroke();
  g.beginPath();g.moveTo(-3,-4.2);g.quadraticCurveTo(-1.5,-1.7,1.4,-.7);g.lineTo(-2.95,-.8);g.closePath();g.fillStyle='#25294235';g.fill();
  limb(-4.6,-4,-3.55,-3.55,trim,.7);limb(3.65,-3.6,4.7,-4,trim,.7);
  limb(-2.5,-1.1,2.6,-1.1,trim,.48);
  if(!back){limb(.4,-6,1.45,-5.2,trim,.75);ellipse(1.9,-4.35,.67,.72,trim)}
  const head=playerHead(p,view);
  g.drawImage(head,-11.65,-20.3,23.3,21.5);
  g.restore();
}

function drawShotTrail(b,y,r,now){
  const color=b.glow||(b.fire?DEFAULT_FIRE:null);
  const speed=Math.hypot(b.vx,b.vy);
  if(!color||b.owner||speed<140)return;
  const length=clamp(speed*.085,28,106);
  const pulse=RM?1:1+.16*Math.sin(now/34);
  cx.save();cx.translate(b.x,y);cx.rotate(Math.atan2(b.vy-b.vz*.45,b.vx));
  const fade=cx.createLinearGradient(-length,0,r,0);
  fade.addColorStop(0,color.edge+'00');fade.addColorStop(.52,color.edge+'b0');fade.addColorStop(1,color.hot);
  cx.fillStyle=fade;cx.shadowBlur=15;cx.shadowColor=color.hot;
  cx.beginPath();cx.moveTo(r*1.35,0);
  cx.bezierCurveTo(r,-r*2.15*pulse,-length*.48,-r*1.32,-length,-r*.54);
  cx.quadraticCurveTo(-length*.77,r*.35,-length*.94,r*1.03);
  cx.bezierCurveTo(-length*.40,r*.72,r*.5,r*2,r*1.35,0);
  cx.fill();
  cx.shadowBlur=0;cx.fillStyle=color.core;cx.globalAlpha=.78;
  cx.beginPath();cx.ellipse(-r*.64,0,r*2.38,r*.91,0,0,Math.PI*2);cx.fill();cx.restore();
}
function drawBallShadow(b){
  const air=b.z>21;
  const radius=Math.max(9,4.65/scale);
  cx.save();
  if(air){
    cx.strokeStyle='rgba(20,33,49,.46)';cx.lineWidth=1.6;
    cx.setLineDash([3,5]);
    seg2(b.x,b.y-5,b.x,Math.max(-PY+radius+2,b.y-b.z)+radius/2);
    cx.setLineDash([]);
  }
  cx.fillStyle=air?'rgba(13,25,41,.37)':'rgba(13,25,41,.32)';
  cx.beginPath();cx.ellipse(b.x,b.y+2,radius*(air?1:.86),radius*.59,0,0,Math.PI*2);cx.fill();
  if(air){cx.strokeStyle='rgba(255,255,255,.72)';cx.lineWidth=1.35;cx.stroke()}
  cx.restore();
}
function drawBall(b,now){
  const R=Math.max(9.4,4.65/scale)*(1+Math.min(.59,b.z/152));
  const y=Math.max(-PY+R+2,b.y-b.z);
  drawShotTrail(b,y,R,now);
  cx.save();
  if(!b.glow&&!b.fire){
    cx.strokeStyle='rgba(255,244,171,.72)';cx.lineWidth=Math.max(1.7,.58/scale);
    cx.beginPath();cx.arc(b.x,y,R+2.7,0,Math.PI*2);cx.stroke();
  }
  cx.fillStyle='#fffef5';cx.beginPath();cx.arc(b.x,y,R,0,Math.PI*2);cx.fill();
  cx.strokeStyle='#132133';cx.lineWidth=Math.max(2.4,1.3/scale);cx.stroke();
  const turn=(b.x+b.y)/12;
  cx.fillStyle='#172739';cx.beginPath();
  for(let i=0;i<5;i++){
    const a=turn+i*Math.PI*2/5;
    cx.lineTo(b.x+Math.cos(a)*R*.34,y+Math.sin(a)*R*.34);
  }
  cx.closePath();cx.fill();cx.restore();
}
function drawFrameHit(now){
  const hit=S.frameHit;
  if(!hit)return;
  const k=Math.max(0,(now-hit.t)/470);
  if(k>=1)return;
  const x=hit.x+(RM?0:Math.sin(k*24)*5*(1-k)),y=hit.y-hit.z;
  cx.save();cx.globalAlpha=1-k;cx.strokeStyle='#ffdd67';cx.lineWidth=5;
  cx.shadowColor='#fff4a8';cx.shadowBlur=14;
  if(hit.bar)seg2(x,GT-FRAME_HEIGHT,x,GB-FRAME_HEIGHT);
  else seg2(x,hit.y,x,hit.y-FRAME_HEIGHT);
  cx.shadowBlur=0;cx.lineWidth=2;cx.strokeStyle='#fff7bd';cx.fillStyle='#ffd764';
  cx.beginPath();cx.arc(x,y,7+26*(RM?.3:k),0,Math.PI*2);cx.stroke();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,d=12+24*(RM?.3:k);
    star(x+Math.cos(a)*d,y+Math.sin(a)*d,2.4);
  }
  cx.restore();
}
function drawHeader(now){
  const effect=S.headMoment;
  if(!effect)return;
  const k=Math.max(0,(now-effect.t)/600);
  if(k>=1)return;
  const side=effect.x>W-120?-1:1,x=clamp(effect.x+side*70,58,W-58),y=clamp(effect.y-34,57,H-55);
  const pop=RM?1:.8+.48*Math.sin(Math.min(1,k*2.4)*Math.PI/2)-k*.25;
  const size=103*pop;
  cx.save();cx.globalAlpha=Math.min(1,4.6*(1-k));cx.strokeStyle='#b8f5ff';cx.lineWidth=3;
  cx.beginPath();cx.arc(x,y,13+(RM?24:k*57),0,Math.PI*2);cx.stroke();
  if(effect.image.naturalWidth){
    cx.shadowColor='#101933';cx.shadowBlur=9;
    cx.drawImage(effect.image,x-size/2,y-size/2,size,size);
    cx.shadowBlur=0;
  }
  cx.font='italic 900 23px "Russo One",sans-serif';cx.textAlign='center';cx.textBaseline='middle';
  cx.lineJoin='round';cx.lineWidth=6;cx.strokeStyle='#102136';cx.fillStyle='#d5feff';
  cx.strokeText('TÊTE !',x,y+size*.43);cx.fillText('TÊTE !',x,y+size*.43);cx.restore();
}
function drawAirCue(h,b){
  const point=receptionPoint(b);
  const assisted=!!assistedReception(h,b);
  if(point){
    cx.save();
    cx.strokeStyle='#9be8ff';
    cx.fillStyle='rgba(64,196,255,.17)';
    cx.lineWidth=2.5;
    cx.setLineDash(assisted?[]:[4,3]);
    cx.beginPath();
    cx.ellipse(point.x,point.y,16,11,0,0,Math.PI*2);
    cx.fill();cx.stroke();cx.restore();
  }
  if(h.kc>0 || busy(h))return;
  const contact=strikeContact(h,assisted);
  const queued=S.buf?.kind==='shot'&&S.buf.id===h.id&&S.buf.air;
  const label=gkp(h)&&b.owner===h?`RELANCE · ${Math.max(0,KEEPER_LIMIT-h.hold).toFixed(1).replace('.',',')} S`:
    queued?'REPRISE PRÉPARÉE':
    FINISH[contact]?FINISH[contact].toUpperCase()+' · TIR':
    assisted?'PLACEMENT ASSISTÉ':null;
  S.airLab=label;
  if(!label)return;
  cx.save();cx.font='800 13px Inter,sans-serif';cx.textAlign='center';cx.textBaseline='middle';
  const width=cx.measureText(label).width+14;
  const x=clamp(h.x,width/2,W-width/2),y=clamp(h.y-51,11,H-11);
  cx.fillStyle='#102136';cx.beginPath();cx.roundRect(x-width/2,y-10,width,20,7);cx.fill();
  cx.fillStyle=gkp(h)&&b.owner===h&&h.hold>KEEPER_LIMIT-1.4?'#ffbf74':'#a7ecff';cx.fillText(label,x,y);cx.restore();
}
function marker(h,now){const x=h.x,y=h.y;
  if(S.fire>0){cx.strokeStyle=`rgba(255,${120+Math.sin(now/80)*60|0},40,.9)`;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,22+(RM?0:Math.sin(now/90)*2),0,7);cx.stroke()}
  cx.fillStyle='#ffd23f';cx.fillRect(x-8,y-32,16,2);
  cx.fillStyle='#fff';for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,d=20;cx.save();cx.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);cx.rotate(a+Math.PI);cx.beginPath();cx.moveTo(6,0);cx.lineTo(-3,-4.5);cx.lineTo(-3,4.5);cx.closePath();cx.fill();cx.restore()}
  if(S.containing){cx.strokeStyle='#7fd3ff';cx.lineWidth=2.5;cx.setLineDash([3,3]);cx.beginPath();cx.arc(x,y,24,0,7);cx.stroke();cx.setLineDash([])}
  if(!S.airLab){cx.font='700 11px Inter,sans-serif';cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.55)';cx.strokeText(h.n,x,y-36);cx.fillStyle='#fff';cx.fillText(h.n,x,y-36)}
  cx.fillStyle='rgba(0,0,0,.4)';cx.fillRect(x-12,y+23,24,3);cx.fillStyle=h.stam>.25?'#7fd3ff':'#ff5a3c';cx.fillRect(x-12,y+23,24*h.stam,3)}
function comboHud(){if(!S.combo&&!(S.fire>0))return;cx.textAlign='left';cx.textBaseline='top';cx.font='22px "Russo One",sans-serif';cx.lineWidth=5;cx.strokeStyle='rgba(0,0,0,.5)';
  let y=10;if(S.combo){const t=`COMBO x${S.combo}`;cx.strokeText(t,12,y);cx.fillStyle='#ffd23f';cx.fillText(t,12,y);cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(12,y+28,120,4);cx.fillStyle='#ffd23f';cx.fillRect(12,y+28,120*S.comboT/5,4);y+=40}
  if(S.fire>0){cx.font='16px "Russo One",sans-serif';const t='FRAPPE EN FEU';cx.strokeText(t,12,y);cx.fillStyle='#ff8a3c';cx.fillText(t,12,y)}}
function draw(now){
  const s=scale*dpr;cx.setTransform(1,0,0,1,0,0);
  let sx=0,sy=0;if(S.shake>0&&!RM){sx=(Math.random()-.5)*10*S.shake;sy=(Math.random()-.5)*10*S.shake}
  if(!bg||bg.width!==cv.width||bg.height!==cv.height)buildBg();
  cx.fillStyle='#1a2442';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(bg,sx*s,sy*s);
  cx.setTransform(s,0,0,s,(PX+sx)*s,(PY+sy)*s);
  const b=S.ball,h=hum();S.airLab=null;
  if(running&&S.state==='play'&&S.freeze<=0)drawAirCue(h,b);
  if(S.state==='goal'&&(RM||Math.floor(now/180)%2===0)){cx.fillStyle='rgba(230,30,30,.82)';cx.fillRect(S.next===1?W:-28,GT,28,GH)}
  if(running&&charge>0&&(b.owner===h||dist(h,b)<60)&&S.state==='play'){const a=Math.atan2(mouse.y-b.y,mouse.x-b.x),L=40+charge*190;
    cx.setLineDash([7,7]);cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=2.5;seg2(b.x,b.y,b.x+Math.cos(a)*L,b.y+Math.sin(a)*L);cx.setLineDash([])}
  if(typeof drawTouchCue==='function')drawTouchCue();
  if(charge>0){cx.strokeStyle=charge>.85?'#ff5a3c':'#ffd23f';cx.lineWidth=3.5;cx.beginPath();cx.arc(h.x,h.y,25,-Math.PI/2,-Math.PI/2+Math.PI*2*charge);cx.stroke()}
  for(const p of S.P)if(p.boost>0){cx.fillStyle=`rgba(255,226,70,${.18+.12*Math.sin(now/90)})`;cx.beginPath();cx.ellipse(p.x,p.y+3,17,12,0,0,7);cx.fill()}
  cx.save();
  S.fx=S.fx.filter(f=>now-f.t<450);for(const f of S.fx){const k=1-(now-f.t)/450;cx.globalAlpha=k;cx.fillStyle=f.color||'#ffe246';star(f.x,f.y,f.r*(.6+k))}
  cx.restore();
  drawBallShadow(b);
  if(running&&S.state==='play')drawRuns(h);
  drawRings();
  for(const o of [...S.P].sort((a,c)=>a.y-c.y)){
    if(o===S.aiSprint.runner&&!RM&&S.state==='play'&&!busy(o)){
      cx.strokeStyle='rgba(186,239,255,.82)';cx.lineWidth=2;cx.lineCap='round';
      for(const side of [-1,1]){
        const x=o.x-o.fx*17+side*o.fy*6,y=o.y-o.fy*17-side*o.fx*6;
        seg2(x,y,x-o.fx*9,y-o.fy*9);
      }
    }
    if(o.sl>0){cx.fillStyle='rgba(235,245,210,.45)';for(let i=1;i<4;i++){cx.beginPath();cx.arc(o.x-o.fx*i*9,o.y-o.fy*i*9,6-i,0,7);cx.fill()}}
    const air=RM?0:Math.sin(o.airAnim/.26*Math.PI);
    const lift=o.airGesture==='header'?air*18:air*6;
    cx.save();cx.translate(o.x,o.y-lift);cx.scale(1.65,1.65);drawChar(o);cx.restore();
    if(o.stun>0&&!(o.sl>0)){cx.fillStyle='#ffd23f';for(let i=0;i<3;i++){const a=now/150+i*2.1;star(o.x+Math.cos(a)*10,o.y-18+Math.sin(a)*3,3)}}}
  if(running)marker(h,now);
  if(rDown&&now-rDown>300&&running){cx.strokeStyle='#7fd3ff';cx.lineWidth=3.5;cx.beginPath();cx.arc(h.x,h.y,25,0,7);cx.stroke()}
  S.tx=S.tx.filter(t=>now-t.b<1100);for(const t of S.tx){const k=(now-t.b)/1100;cx.globalAlpha=1-k*k;cx.font='17px "Russo One",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=4;cx.strokeStyle='rgba(0,0,0,.55)';cx.strokeText(t.t,t.x,t.y-k*26);cx.fillStyle=t.c;cx.fillText(t.t,t.x,t.y-k*26);cx.globalAlpha=1}
  comboHud();drawSkills(now);if(S.state==='set')drawSet(now);drawCut(now);drawFrameHit(now);drawHeader(now);drawChatter();drawBall(b,now);
  if(S.slowLeft>0&&S.state==='play'){
    cx.save();cx.textAlign='right';cx.textBaseline='top';cx.font='800 16px Inter,sans-serif';
    cx.lineWidth=4;cx.strokeStyle='#102136';cx.fillStyle='#a7ecff';cx.strokeText('RALENTI',W-12,9);cx.fillText('RALENTI',W-12,9);cx.restore();
  }
  cx.textAlign='center';cx.textBaseline='middle';
  if(S.state==='goal'){const word='BUUUT !',n=RM?word.length:Math.min(word.length,Math.floor((3-S.msgT)*12)+1),r=rnd(Math.floor(S.score[0]*7+S.score[1]*13+3));
    for(let i=0;i<26;i++){const x=r()*W,y=r()*H,tw=.5+.5*Math.sin(now/120+i);cx.fillStyle=`rgba(255,255,255,${tw})`;star(x,y,4+r()*5)}
    drawScorer(now);cx.textAlign='center';cx.textBaseline='middle';cx.save();cx.translate(W/2,H*.24);cx.transform(1,0,-.2,1,0,0);cx.font='italic 900 88px "M PLUS Rounded 1c","Russo One",Impact,sans-serif';cx.lineJoin='round';
    const txt=word.slice(0,n);cx.lineWidth=12;cx.strokeStyle='#1b1b1b';cx.strokeText(txt,0,0);cx.fillStyle='#fff';cx.fillText(txt,0,0);cx.restore();
    cx.font='600 22px Inter,sans-serif';cx.lineWidth=5;cx.strokeStyle='rgba(0,0,0,.5)';cx.strokeText(S.sub,W/2,H*.24+60);cx.fillStyle=S.sub.includes('combo')||S.sub.includes('enflamm')?'#ffd23f':'#fff';cx.fillText(S.sub,W/2,H*.24+60)}
  else if(running&&S.freeze>0){cx.font='34px "Russo One",sans-serif';cx.lineWidth=6;cx.strokeStyle='rgba(0,0,0,.45)';cx.strokeText("Coup d'envoi",W/2,H/2-100);cx.fillStyle='#fff';cx.fillText("Coup d'envoi",W/2,H/2-100)}
}
function stepMatch(realDt){
  if(realDt<=0)return;
  const b=S.ball,h=hum(),point=S.state==='play'&&S.freeze<=0&&assistedReception(h,b);
  if(point&&b.kid!==S.slowKid&&b.vz<0&&canHead(b)&&point.time<.21&&dist(h,point)<74){
    S.slowKid=b.kid;
    S.slowLeft=Math.max(S.slowLeft,.52);
  }
  const scale=S.state==='play'&&S.slowLeft>0&&!NET.on?.46:1;
  S.slowLeft=Math.max(0,S.slowLeft-realDt);
  const steps=Math.ceil(realDt*scale*120);
  for(let i=0;i<steps&&running&&!S.paused;i++)update(realDt*scale/steps,realDt/steps);
  if(running&&!S.paused)updateChatter(realDt);
}
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;const tch=typeof touchLayout==='function';if(tch)touchLayout();if(S&&!$('stadium').hidden){if(tch&&TM)touchSync();if(NET.role==='guest'){if(running)guestStep(dt)}else if(running&&!S.paused)stepMatch(dt);if(NET.role==='host')netHostTick();updateMatchAudio();clock();draw(ts)}else if(!$('home').hidden||!$('squad').hidden){updateMatchAudio()}requestAnimationFrame(loop)}

// Marqueurs au sol, dessinés une fois en haute résolution pour les deux modes.
const markerColors = {
  active: ['#ffb833','#fff2ab'],
  ally: ['#329ed5','#a6ecff'],
  rival: ['#df5f65','#ffb3a5'],
  guest: ['#4da681','#b9f4bd']
};
const groundMarkers = new Map();
function groundMarker(role) {
  if (groundMarkers.has(role)) return groundMarkers.get(role);
  const c = document.createElement('canvas');
  c.width = 180;
  c.height = 108;
  const g = c.getContext('2d');
  g.scale(3,3);
  g.translate(30,18);
  const active = role === 'active', rx = active ? 23 : 19, ry = active ? 10 : 8;
  const [base,light] = markerColors[role];
  const rim = g.createLinearGradient(0,-ry,0,ry);
  rim.addColorStop(0,base);
  rim.addColorStop(.64,base);
  rim.addColorStop(1,light);
  g.fillStyle = base + (active ? '26' : '12');
  g.beginPath();
  g.ellipse(0,0,rx,ry,0,0,Math.PI*2);
  g.fill();
  g.lineCap='round';
  g.beginPath();
  // Deux arcs laissent respirer les côtés du marqueur de sélection.
  if(active){
    for(const angle of [0,Math.PI]){
      const start=angle+.21;
      g.moveTo(rx*Math.cos(start),ry*Math.sin(start));
      g.ellipse(0,0,rx,ry,0,start,angle+Math.PI-.21);
    }
  }else{
    g.ellipse(0,0,rx,ry,0,0,Math.PI*2);
  }
  g.strokeStyle='#192532bd';g.lineWidth=active?4:2.9;g.stroke();
  g.strokeStyle=rim;g.lineWidth=active?2.45:1.55;g.stroke();
  if(active){
    g.beginPath();g.moveTo(-4.2,ry+1);g.lineTo(0,ry-1.6);g.lineTo(4.2,ry+1);g.lineTo(0,ry+4.4);g.closePath();
    g.fillStyle=light;g.fill();g.strokeStyle='#72542e';g.lineWidth=.85;g.stroke();
  }
  groundMarkers.set(role,c);
  return c;
}
function drawGroundMarker(g,p,role){
  g.drawImage(groundMarker(role),p.x-30,p.y+7-18,60,36);
}
function drawRings(){
  const mine=NET.role==='guest'?1:0, controlled=hum();
  for(const p of S.P){
    if(p!==controlled||!running)drawGroundMarker(cx,p,p.team===mine?'ally':'rival');
  }
  if(controlled&&running)drawGroundMarker(cx,controlled,'active');
}
