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

// Les repères sont dans l'espace des mini-faces (160 × 160). Deux yeux, bouche,
// bas du menton, axe de la tête, reflets des cheveux, sens du portrait d'origine.
const chibiRig={
  mik:[83,98,119,102,101,118,131,89,'#ef89a8',1],
  yun:[87,105,124,107,106,122,135,92,'#edb573',1],
  lil:[51,100,94,92,75,114,131,82,'#bc8ad7',-1],
  sor:[92,101,132,100,113,120,131,98,'#8ba8ed',1],
  kae:[74,92,116,96,95,112,123,84,'#c4714f',1],
  nin:[89,90,129,85,113,105,123,97,'#ed8c46',1],
  chl:[92,92,130,89,114,108,124,98,'#9b6150',1],
  aka:[63,94,108,89,88,111,127,82,'#f3c477',1],
  emi:[52,104,91,94,73,118,134,79,'#50394e',-1],
  ros:[75,96,115,91,97,111,124,87,'#e98b9c',1],
  mae:[90,100,126,97,111,115,127,95,'#9ab5a0',1],
  jad:[75,103,115,97,99,118,131,89,'#767a48',1],
  ine:[81,96,120,91,104,112,124,89,'#c13c57',1],
  han:[77,94,117,91,100,111,123,91,'#d99b69',1],
  lou:[72,111,115,108,96,128,140,84,'#433c90',1],
  zoe:[86,93,125,86,109,107,120,94,'#9055aa',1],
  mei:[84,100,126,96,108,115,128,93,'#5ca9b9',1],
  cla:[89,92,127,87,111,107,121,96,'#965547',1],
  pau:[60,112,105,109,83,129,142,80,'#da9e7e',1],
  suz:[65,106,107,102,88,123,139,82,'#f5793a',1],
  tin:[55,111,98,104,80,127,143,80,'#e34d7d',-1],
  nao:[81,89,120,89,102,107,122,87,'#442432',1],
  shi:[80,92,120,89,103,108,123,89,'#cec1d2',1],
  oce:[89,91,126,92,108,109,124,94,'#38316a',1],
  rei:[75,99,114,99,95,118,132,87,'#382c44',1],
  mar:[65,96,107,93,87,112,128,84,'#ef7a40',1],
  yuk:[75,97,116,99,97,117,132,89,'#e3d7df',1],
  lea:[75,94,111,102,91,115,129,86,'#904c37',1],
  fif:[55,106,96,95,80,119,134,80,'#b52e58',-1]
};
// Articulations des queues, couettes, tresses et mèches longues.
// Le contour suit la raie de chaque coiffure. La racine passe sous le crâne.
const chibiLocks={
  mik:[[45,46,'M0 10H43Q41 58 47 66Q32 92 62 151L0 155Z'],[130,44,'M160 4H127L149 78L133 140L115 152H160Z']],
  yun:[[53,46,'M0 0H63L50 44Q51 76 41 93L52 154H0Z']],
  sor:[[60,39,'M0 0H70Q44 48 53 73L62 157H0Z']],
  kae:[[39,49,'M0 10L47 20L33 71L39 153H0Z']],
  nin:[[51,35,'M0 0H70L42 49L45 103L36 155H0Z']],
  chl:[[51,41,'M0 0H64L46 58Q34 95 64 155H0Z']],
  mae:[[52,39,'M0 0H68L42 64L54 154H0Z']],
  ine:[[39,47,'M0 0H40L33 73L37 153H0Z'],[134,43,'M160 10H134L148 93L131 153H160Z']],
  zoe:[[41,77,'M0 92L51 75L48 119L80 157H0Z']],
  mei:[[53,35,'M0 0H66L44 55Q38 93 51 115L50 154H0Z']],
  cla:[[52,42,'M0 0H55L45 50L56 93L57 154H0Z']],
  nao:[[46,60,'M0 49L53 64L39 151H0Z']],
  shi:[[43,49,'M0 10H43L48 92L43 156H0Z']],
  oce:[[48,36,'M0 0H66L42 65L49 153H0Z']],
  mar:[[34,41,'M0 0H40L29 69L42 153H0Z'],[129,40,'M160 0H119L135 75L122 153H160Z']]
};
const chibiParts=new Map(),chibiHeads=new Map();
function chibiTile(w=160,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function chibiInk(g){
  g.lineJoin='round';g.lineCap='round';
  function paint(d,fill,edge,width=1.5){
    const path=typeof d==='string'?new Path2D(d):d;
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(path)}
  }
  function oval(x,y,rx,ry,c,edge,width){
    const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);paint(p,c,edge,width)
  }
  return [paint,oval]
}
function chibiLayers(id){
  if(chibiParts.has(id))return chibiParts.get(id);
  const img=headImage(id);
  if(!img.complete||!img.naturalWidth)return null;
  const base=chibiTile(),g=base.getContext('2d'),locks=[];
  // La planche originale contient quelques brins isolés à sa périphérie.
  const left=({kae:12,aka:10,yuk:10,yun:8})[id]||0;
  const w=(({kae:150,rei:149})[id]||160)-left;
  g.drawImage(img,left,0,w,150,left,0,w,150);
  if(id==='aka')g.clearRect(0,75,12,7);
  for(const [x,y,d] of chibiLocks[id]||[]){
    const piece=chibiTile(),q=piece.getContext('2d'),mask=new Path2D(d);
    q.save();q.clip(mask);q.drawImage(base,0,0);q.restore();
    // Recouvrement interne de la racine pour ne jamais laisser de jour en course.
    g.save();g.globalCompositeOperation='destination-out';g.clip(mask);g.fillRect(0,0,160,160);g.restore();
    g.save();g.clip(mask);g.lineWidth=11;g.strokeStyle=g.createPattern(img,'no-repeat');g.stroke(mask);g.restore();
    locks.push({piece,x,y});
  }
  if(left)g.clearRect(0,0,left,160);
  const layers={base,locks};chibiParts.set(id,layers);return layers
}
function chibiExpression(g,id,view,mood){
  if(mood==='joy')return;
  const [lx,ly,rx,ry,mx,my,chin,axis,hair,facing]=chibiRig[id],p=DB[id];
  const [path,oval]=chibiInk(g),tilt=Math.atan2(ry-ly,rx-lx);
  const skin=({tin:'#f39c79',fif:'#f9ae83',nao:'#db8063',lou:'#f6ae86',oce:'#f7b28d',pau:'#fbc1a5'})[id]||'#ffddce';
  const shadow=({tin:'#e06e57',nao:'#b74f4d',fif:'#e27959',lou:'#e47c5d',oce:'#e17e60',pau:'#e89479'})[id]||'#f09a91';
  const sad=mood==='sad'||mood==='shock',hurt=mood==='hurt',strike=mood==='shot',ready=mood==='focus',blink=mood==='blink',side=view==='side';
  const ink='#341e35',dark=shade(p.ey,-.64);
  // Fond de teint en dégradé, à l'intérieur des joues et des franges.
  function blush(x,y,w,h,color,soft=.72){
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(w,h);
    const b=g.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,color);b.addColorStop(soft,color);b.addColorStop(1,color+'00');
    oval(0,0,1,1,b);g.restore()
  }
  blush(mx,my-1,15,Math.min(13.5,chin-my+1),skin,.83);
  for(const [x,y] of [[lx,ly],[rx,ry]])blush(x,y+1,16,8,skin,.84);
  // En trois quarts, l'œil éloigné se resserre et les pupilles suivent la course.
  for(const [x,y,dir] of [[lx,ly,-1],[rx,ry,1]]){
    const far=dir===facing, shift=side?1.9:-1.6;
    g.save();g.translate(x+facing*shift,y+1);g.rotate(tilt);g.scale(dir*(side?(far?.78:1.04):.95),1);
    blush(1,8,10,5,shadow,0);
    path('M-3 9l2 -3 M1 9l2 -3 M5 9l2 -3',null,'#b740585c',.85);
    if(hurt){
      path('M9 -6L-7 0L8 4',null,ink,3.8);
      oval(8,5,2.4,1.7,'#efffff');
    }else if(blink){
      path('M-8 0Q0 5 10 0L12 -2',null,ink,2.9);
    }else{
      const angry=strike||ready,sh=angry?(strike?4:2):0;
      const shape=new Path2D('M-10 '+(-5+sh)+' Q-1 -12 9 -7 Q13 1 7 6 Q-2 11 -9 5Z');
      path(shape,'#fffcf5');
      g.save();g.clip(shape);
      const look=(side?3.2:.25)*facing*dir;
      if(sad)g.translate(0,2);
      const iris=g.createLinearGradient(0,-8,0,8);iris.addColorStop(0,dark);iris.addColorStop(.52,p.ey);iris.addColorStop(1,shade(p.ey,.66));
      oval(look,-1,7.8,9,iris,ink,1.1);oval(look,-2,4.2,6,dark);
      oval(look-2.9,-4,2.55,2.4,'#fff');oval(look+3,3,1.45,1.25,'#fffde4');
      g.restore();
      path('M-10 '+(-3+sh)+' Q0 -11 9 -5 L13 -9 L10 -8 L12 -12 Q9 -10 6 -11 Q-3 -12 -10 '+(-5+sh)+'Z',ink,ink,1.1);
      path('M-6 7Q0 9 5 7',null,dark,1.2);
      if(sad){
        path('M-8 -14 Q-1 -9 7 -10',null,shade(hair,-.61),1.9);
        oval(4,6,4,1.9,'#defaff','#649fcc',.8);
        oval(5,6,1.4,.74,'#fff')
      }
      if(angry)path('M-8 '+(-8+sh)+'Q-2 -10 6 -14',null,shade(hair,-.64),2.25)
    }
    g.restore()
  }
  g.save();g.translate(mx+facing*(side?1.3:-1.2),my-2);g.rotate(tilt);
  if(strike){
    path('M-9 -4 Q-3 -6 9 -4 Q9 7 0 7 Q-7 7 -9 -4Z','#8a2942','#5a2430',1.8);
    path('M-6 3 Q0 -1 6 3 Q0 9 -6 3Z','#ff8a86');
    path('M-7 -4 Q0 -5 7 -4L6 -2H-6Z','#fffdf3')
  }else if(hurt){
    path('M-8 2L-5 -2L-2 0L2 -3L5 0L8 -2',null,'#742b39',2.4)
  }else if(mood==='shock'){
    oval(0,0,4.5,5.6,'#903346','#5f2334',1.45);oval(0,2.1,2.9,1.7,'#ffb1b1')
  }else if(sad)path('M-6 2Q0 -4 6 2',null,'#742b39',2.3);
  else if(ready)path('M-5 0Q0 -2 5 0',null,'#692d3b',2.2);
  else path('M-5 -1Q0 3 6 -2',null,'#743140',2);
  g.restore()
}
function chibiBack(g,id){
  const rig=chibiRig[id],p=DB[id],hair=rig[8],x=rig[7],chin=rig[6];
  const [path,oval]=chibiInk(g),ink=shade(hair,-.61),low=shade(hair,-.27),hi=shade(hair,.34);
  const loose=['long','bob','wavy'].includes(p.hs),band=['kae','mae','lou','oce'].includes(id);
  // Les mèches latérales proviennent de la même coiffure. Les volumes de la nuque
  // sont tracés par-dessus le visage, en gardant les contours de la mini-face.
  g.save();g.translate(x,chin);g.scale(1,(chin-20)/110);
  const tone=g.createLinearGradient(-5,-105,8,2);
  tone.addColorStop(0,low);tone.addColorStop(.21,hair);tone.addColorStop(.37,hi);
  tone.addColorStop(.51,hair);tone.addColorStop(.88,low);tone.addColorStop(1,ink);
  const cap='M-53 -52Q-58 -99 -9 -106 Q27 -112 49 -82 Q68 -59 53 -22 Q47 -4 12 1 Q-47 8 -53 -52Z';
  path(cap,tone,ink,1.45);
  const random=rnd(13*id.charCodeAt(0)+id.charCodeAt(2));
  // Différencier les plis tirés vers une attache, les mèches courtes et les cheveux libres.
  const pony=['pony','side'].includes(p.hs)||id==='yun'||id==='chl';
  const fringe=p.hs==='short',wave=p.hs==='wavy';
  g.save();g.clip(new Path2D(cap));
  for(let j=0;j<20;j++){
    const a=2*Math.PI*j/20,ex=65*Math.cos(a)-1,ey=-52+68*Math.sin(a);
    const sx=pony?-23:p.hs==='twin'?(ex>0?49:-49):p.hs==='buns'?(ex>0?38:-38):-8;
    const sy=pony?-59:p.hs==='twin'?-63:p.hs==='buns'?-82:-104;
    const bend=(ex-sx)*.48+sx+(ey-sy)*.19,by=(ey-sy)*.44+sy-(ex-sx)*.18;
    const s='M'+sx+' '+sy+' Q'+bend+' '+by+' '+ex+' '+ey;
    g.globalAlpha=.35+random()*.23;
    path(s+' Q'+(bend-7*Math.sin(a))+' '+(by+8*Math.cos(a))+' '+sx+' '+sy+'Z',low);
    path(s,null,ink,.94);
  }
  g.globalAlpha=.55;
  path('M-51 -66 Q-20 -85 4 -80 L-4 -74 L25 -81 L22 -77 Q39 -75 48 -68 L35 -71 L39 -66 L13 -71 L10 -68 L3 -69 L8 -73 L-28 -65 L-24 -71 Z','#fff4e5');
  g.restore();
  if(!pony&&id!=='nao'){
    for(let j=-4;j<=4;j++){
      const u=j/4,b=u*41,tip=(loose?(id==='shi'||id==='zoe'?15:7):1)+random()*8-18*u*u;
      const curl=u*(fringe?16:wave?10:4)+(random()-.5)*8;
      const root=b*.56-10,mid=b*1.39-6;
      const arc='M'+root+' -89 Q'+mid+' -68 '+(b-8)+' -23 Q'+(b-8)+' '+(tip-5)+' '+(b+curl)+' '+tip;
      path(arc+' Q'+(b+5+curl)+' '+(tip-4)+' '+(b+6)+' -19 Q'+(mid+8)+' -53 '+root+' -89Z',tone);
      path(arc,null,ink,1.05);
      g.save();g.globalAlpha=.4;
      path('M'+(b-5)+' -29 Q'+(b-7)+' -10 '+(b+curl)+' '+(tip-2),null,hair,2);
      path('M'+(b-6)+' '+(-73+u*u*10)+' l4 -4 l2 8 l4 -5 l1 7 l-11 3 Z','#fff5dc');g.restore()
    }
  }
  if(band){
    const c=({kae:'#bc3642',mae:'#f8effd',lou:'#ffd466',oce:'#ffda7c'})[id];
    path('M-54 -54 Q-28 -108 22 -99 Q49 -93 55 -64 Q23 -118 -54 -45 Z',c,ink,1.4)
  }
  if(pony){
    path('M-19 -66Q-49 -101 -61 -65Q-72 -50 -60 -26Q-67 -50 -49 -53Q-56 -37 -46 -12Q-44 -52 -20 -53Z',tone,ink,1.5);
    path('M-55 -62Q-43 -79 -24 -62 M-57 -50Q-46 -64 -34 -63',null,hi,2.4);
    if(p.acc==='ribbon'||id==='chl'){
      const a=id==='yun'||id==='chl'?'#373577':p.ac;
      path('M-32 -67Q-24 -82 -17 -57 Q-9 -78 1 -73 L-2 -57 L3 -49 Q-9 -47 -17 -55 Q-29 -44 -33 -52 Z',a,ink,1.8);
      oval(-17,-58,6,6,a,ink);oval(-18,-60,2,1.7,'#fff7dd')
    }else{
      path('M-25 -69 Q-16 -64 -25 -50',null,ink,7);
      path('M-25 -69 Q-16 -64 -25 -50',null,p.ac,4.6)
    }
  }
  if(id==='nao'){
    for(let i=0;i<8;i++){
      const tx=(i-3.5)*13;
      for(let j=0;j<10;j++){
        const ty=-97+j*10+Math.abs(tx)*.18,xx=tx*(.42+.62*Math.sin((j+1)*.245))+(j%2?2:-2);
        oval(xx,ty,8,8,low,ink,1.1);path('M'+(xx-5)+' '+ty+'q2 -6 8 -5',null,hair,2);
      }
    }
  }
  g.restore()
}
// Les tuiles d'expression sont partagées entre les deux camps, le tournoi et les petits boulots.
function chibiHead(id,view,mood){
  const key=id+':'+view+':'+(view==='back'?'':mood);
  if(chibiHeads.has(key))return chibiHeads.get(key);
  const layers=chibiLayers(id);if(!layers)return null;
  const tile=chibiTile(),g=tile.getContext('2d');
  g.drawImage(layers.base,0,0);
  if(view==='back')chibiBack(g,id);
  else chibiExpression(g,id,view,mood);
  if(chibiHeads.size>=200)chibiHeads.delete(chibiHeads.keys().next().value);
  chibiHeads.set(key,tile);return tile
}

// Filtrage à deux niveaux pour que les yeux ne scintillent pas en petit format.
const chibiMips=new WeakMap();
function pitchTexture(tile,size){
  if(size>85)return tile;
  let cache=chibiMips.get(tile);
  if(!cache){cache=[];chibiMips.set(tile,cache)}
  for(let i=0;i<2;i++){
    if(!cache[i]){
      const c=chibiTile(tile.width/2,tile.height/2),q=c.getContext('2d');
      q.imageSmoothingQuality='high';q.drawImage(tile,0,0,c.width,c.height);cache[i]=c
    }
    tile=cache[i];
    if(size>43)break
  }
  return tile
}
// Les poses restent purement visuelles. Le moteur conserve ses collisions et ses temps de jeu.
const footActions=new WeakMap(),chibiFacing=new WeakMap();
function chibiKick(p,dx,dy,shot){
  const n=Math.hypot(dx,dy)||1;
  footActions.set(p,{x:dx/n*(MIR?-1:1),y:dy/n,shot,span:shot?.33:.23,left:shot?.33:.23})
}
function tickPose(p,dt){
  const a=footActions.get(p);
  if(a&&(a.left-=dt)<=0)footActions.delete(p)
}
function fieldPose(p,job){
  const inMatch=!job&&!!S,goal=inMatch&&S.state==='goal';
  const won=goal&&p.team!==S.next,down=!!(p.down||p.stun>0),slide=p.sl>0&&!goal;
  const time=job?MG.t:goal?3-S.msgT:inMatch?matchRules.length-S.t:0;
  let a=footActions.get(p);
  if(inMatch&&NET.role==='guest'&&p.kc>0&&S.ball.last===p&&!S.ball.owner){
    const b=S.ball,n=Math.hypot(b.vx,b.vy)||1;
    a={x:b.vx/n,y:b.vy/n,shot:b.shotBy===p,span:.3,left:Math.min(.3,p.kc)}
  }
  if(goal||down||slide)a=null;
  const shot=a?.shot,header=!goal&&p.airAnim>0&&p.airGesture==='header';
  const volley=!goal&&p.airAnim>0&&p.airGesture==='volley';
  const fx=a?a.x:p.fx,fy=a?a.y:p.fy,dx=Math.abs(fx);
  const old=chibiFacing.get(p);
  const sign=dx>.52?(fx<0?-1:1):(old?.sign||(p.team?-1:1));
  let view=fy<(old?.view==='back'?-.55:-.66)?'back':dx>(old?.view==='side'?.48:.6)?'side':'front';
  if(goal||down&&!slide)view='front';
  if(!old||old.sign!==sign||old.view!==view)chibiFacing.set(p,{sign,view});
  const wind=RM||a||goal||slide||down?0:job?(MG.P===p&&MG.charging?MG.charge:0):
    p.human&&p.team===0&&S.ball.owner===p?charge:0;
  const intent=inMatch?(S.ball.owner===p||S.sp?.taker===p||Math.hypot(S.ball.x-p.x,S.ball.y-p.y)<62):job&&MG.charging;
  const stride=goal||RM||down||slide?0:Math.min(1,Math.hypot(p.vx,p.vy)/156);
  const phase=p.ph||0,seed=(DB[p.id]?.num||0)*1.79+p.team*1.11;
  const blink=!RM&&(time+seed+8)%4.4<.094;
  const loss=gkp(p)?'shock':p.role==='def'?'hurt':'sad';
  const mood=won?'joy':goal?loss:down&&!slide?'hurt':shot||header||volley?'shot':
    intent||slide||stride>.94?'focus':blink?'blink':'play';
  const kick=a&&!header?Math.sin(Math.PI*Math.pow(Math.max(0,1-a.left/a.span),.64))*(shot?1:.73):0;
  const cheer=won&&!RM?Math.max(0,Math.sin(time*8.6+seed*.5))**2:0;
  const bounce=RM?0:stride*(.35+.46*Math.cos(phase*2))+.13*Math.sin(time*3+seed)*(1-stride);
  return {sign,view,mood,dx,fy,stride,phase,bounce,wind,slide,header,volley,kick,cheer,goal,won,down,time}
}
const shirtTiles=new Map();
function chibiShirt(p,shirt,trim,view,keeper,sign){
  const back=view==='back',side=view==='side',number=DB[p.id]?.num;
  const key=[shirt,trim,view,keeper,back?number:'',back?sign:''].join('/');
  if(shirtTiles.has(key))return shirtTiles.get(key);
  const c=chibiTile(120,100),g=c.getContext('2d');g.scale(10,10);g.translate(6,8);
  const [path,oval]=chibiInk(g),ink='#262139',light=lum(shirt)>185?'#29263f':'#fff6df';
  const color=g.createLinearGradient(-3.9,-4,3.8,-2);
  color.addColorStop(0,shade(shirt,-.33));color.addColorStop(.33,shirt);color.addColorStop(.72,shade(shirt,.12));color.addColorStop(1,shade(shirt,-.12));
  path('M-3.5 -6 Q-2.9 -7 -1.5 -7.3 L1.6 -7.3 Q3.3 -7 3.8 -5.8 L3.2 -1.4 L3.55 -.4 Q.3 .71 -3.58 -.2L-3.23 -1.1Z',color,ink,.5);
  path('M-3.4 -6.2 Q-2 -4.8 2.4 -5.6 Q1.6 -5.1 -.7 -4.6 L-2 -3.3 L-1 -1.8L-2.7 -2.6 L-2.2 -.8 L-3.2 -.6Z','#21153338');
  path('M-2.8 -1.7L-.2 -1.2L2.6 -1.9 L1.2 -.95L-1.6 -.9Z','#1b163128');
  path('M-2 -7L.25 -5.42L2 -7.2',null,trim,.82);
  path('M-1.8 -6.96L.25 -5.74L1.86 -7.15',null,'#fff9e6',.3);
  path('M-3.05 -.67Q-.2 .06 3.15 -.86',null,trim,.46);
  path('M-2.95 -3.63L-2.66 -1.1 M2.91 -3.5L2.7 -1.1',null,light,.32);
  if(keeper)path('M-3 -4.2L.15 -3L3 -4.2L3 -3.3L.15 -2.3L-3 -3.3Z',trim);
  if(back&&number){
    g.save();g.scale(sign,1);g.font='900 4.7px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=.39;g.strokeStyle=lum(shirt)>185?'#fff':'#201734';g.fillStyle=light;
    g.strokeText(number,0,-2.93,4.85);g.fillText(number,0,-2.93,4.85);g.restore()
  }else if(!back){
    g.save();g.translate(side?.7:0,0);
    path('M.88 -4.8 Q1.55 -5.16 2.2 -4.8 L2.1 -3.76 L1.5 -3.35 L.94 -3.77Z',light,ink,.14);
    oval(1.52,-4.29,.34,.36,'#ffb11a');
    path('M-1.95 -4.14L-.72 -4.47',null,light,.46);g.restore()
  }
  if(shirtTiles.size>=112)shirtTiles.delete(shirtTiles.keys().next().value);
  shirtTiles.set(key,c);return c
}
function drawChar(p,asKeeper=false,job=false){
  const g=cx,T=TEAM[p.team],away=NET.role==='guest'?1-p.team:p.team,keeper=asKeeper||gkp(p);
  const shirt=keeper?(T.gk||(away?'#ffd23f':'#9b5cff')):T.col;
  const trim=keeper?(T.gkd||(away?'#a8860f':'#5b2fb0')):T.dk;
  const pose=fieldPose(p,job);
  const {sign,view,mood,dx,fy,stride,phase,bounce,wind,slide,header,volley,kick,cheer,goal,won,down}=pose;
  const ink='#282335',shorts=away?'#202844':'#313145',sock=lum(shirt)>188?'#f7f5eb':shirt;
  const sk=({nao:'#ce795a',tin:'#ee926c',fif:'#f8a673',lou:'#f7b487',oce:'#f8ac86'})[p.id]||p.sk;
  const side=view==='side',rear=view==='back';
  const run=Math.sin(phase)*stride*(1-kick*.8),drive=side?dx:dx*.55,air=RM||goal?0:Math.sin((p.airAnim||0)/.26*Math.PI);
  const slideSpan=slide?(RM?1:Math.min(1,p.sl*16,(.36-p.sl)*15)):0;
  const dive=keeper?slideSpan:0,tackle=keeper?0:slideSpan;
  const droop=(down&&!slide||goal&&!won)?1:0;
  const lean=drive*(stride*.91+air*.52)-kick*.63+.52*droop+.8*wind;
  g.save();
  const [path,oval]=chibiInk(g);
  function stroke(x,y,xx,yy,w,c){
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke()
  }
  // L'ombre reste sur la pelouse même pendant un saut.
  const lift=header?air*18:air*6;
  oval(.7,6.6+lift/1.65,slide?9:6.7-air*1.6,2.1,'#19223e38');
  oval(.5,6.68+lift/1.65,slide?7.4:5.2-air,1.33,'#20293036');
  g.scale(sign,1);
  g.translate(0,-cheer*(S?.scorer===p?4.7:2.55)+droop*.75);
  if(slide){g.translate(0,2.5*slideSpan);g.rotate(dive*1.19-tackle*.92)}
  function leg(s){
    // Pendant l'appui, la semelle suit la pelouse. Le talon remonte au retour.
    const swing=run*s,raise=Math.max(0,-s*Math.cos(phase))*stride;
    const hx=s*(2.0-drive*.69),hy=.86-bounce*.54;
    const shoot=s===-1?Math.max(kick,volley?air:0):0;
    let x=s*(2.47-1.15*drive)+swing*4.12*drive-raise*1.14*drive;
    let y=6.38-raise*2.83+swing*fy*1.35;
    if(s===-1){x-=wind*2.35*drive;y-=wind*1.25}
    x+=shoot*(drive*9.18)+tackle*(s===1?1.6:-1.6);
    y-=shoot*(3.25+(volley?3.5:0)-fy*1.4)+(header?air*(s===1?2.45:.9):0)+cheer*(s===1?1.5:.3)+tackle*(s===1?.7:3.7);
    const kx=(hx+x)*.5+(1.45*raise+.49*stride+.17)*drive+.4*shoot,ky=(hy+y)*.53-.36*raise-.74*shoot;
    stroke(hx,hy,kx,ky,3.1,ink);stroke(kx,ky,x,y,2.84,ink);
    stroke(hx,hy,kx,ky,2.25,sk);stroke(kx,ky,x,y,2.1,sock);
    stroke(kx,ky,kx+(x-kx)*.21,ky+(y-ky)*.21,2.2,trim);
    stroke(kx+.22,ky+.51,x+.17,y,.89,'#fff6ea66');
    g.save();g.translate(x,y);
    if(!side&&s===-1)g.scale(-1,1);
    g.rotate((side?raise*.64:0)-shoot*.68-tackle*.45);
    path('M-1.16 -.3Q-.6 -1.1 .65 -.65Q1 -.2 2.22 .02 Q2.9 .88 1.77 1.2L-1.21 1.1 Q-1.53 .42 -1.16 -.3Z',ink,ink,.35);
    path('M-1 .84L1.85 .9 M.04 -.32L.86 .28',null,'#f8f2d9',.33);
    oval(-.45,.07,.45,.28,trim);g.restore()
  }
  leg(1);leg(-1);
  g.translate(0,-bounce);
  path('M-3.18 -1.42L3.23 -1.43L3.85 1.78L.59 2.22L0 1.56L-.61 2.22L-3.79 1.82Z',shorts,ink,.5);
  path('M-2.95 -.84L-3.25 1.25L-1.77 1.48 M3 -.82L3.32 1.31L1.91 1.53',null,shirt,.5);
  path('M-2.26 .1L.44 -.35L1.46 1.31L.08 .55L-1.51 1.65Z','#130d204d');
  g.translate(lean*.37,0);g.rotate(lean*.11);
  function arm(s){
    const swing=-run*s,up=won?1:0;
    const sx=s*(3.35-drive*.38),sy=-5.58;
    const ex=s*(4.7-drive*.85)+swing*1.7*drive+s*(up*1.37+kick*1.05),ey=-2.6-4.1*up-1.6*kick-3.5*dive;
    const x=s*(4.86-drive*1.45)+swing*3.1*drive+.95*stride*drive+s*(up*5.25+wind*1.55+kick*2.44+header*1.55*air+keeper*.88);
    const y=-.44-1.52*stride-.89*swing-9.2*up-3.8*kick-1.81*air-8*dive+cheer*.57;
    stroke(sx,sy,ex,ey,2.65,ink);stroke(ex,ey,x,y,2.5,ink);
    stroke(ex,ey,x,y,1.7,keeper?shirt:sk);
    stroke(sx,sy,ex,ey,2.03,shirt);
    stroke(ex,ey,(ex*3+sx)/4,(ey*3+sy)/4,2.06,trim);
    stroke(sx-.19,sy-.2,(sx+ex)/2-.2,(sy+ey)/2,.46,'#fff3db');
    oval(x,y,keeper?1.62:1.04,keeper?1.57:1.08,keeper?'#fff6e3':sk,ink,.42);
    if(keeper)stroke(x-.8,y+.41,x+.8,y+.41,.7,trim);
    else oval(x+.42,y-.37,.46,.39,sk)
  }
  arm(1);
  const pixels=job?g.canvas.width/W:scale*dpr;
  g.drawImage(pitchTexture(chibiShirt(p,shirt,trim,view,keeper,sign),pixels*21),-6,-8,12,10);
  arm(-1);
  // Menton calé au col, quel que soit le cadrage du portrait.
  const rig=chibiRig[p.id],head=rig&&chibiHead(p.id,view,mood);
  if(head){
    const locks=chibiParts.get(p.id).locks;
    const axis=rig[7],chin=rig[6],facing=rig[9];
    const motion=RM?0:Math.sin(phase*2-.8)*stride;
    const scaleH=18.85/160;
    const angle=Math.atan2(rig[3]-rig[1],rig[2]-rig[0])*facing;
    g.translate(side?.53:0,-6.02+droop*.4-motion*.15);
    g.rotate((side?.02:0)-angle*(rear?0:.74)+motion*.034+droop*.19+air*(header?.23:-.12)-kick*.1+cheer*.09);
    g.scale(facing*scaleH*(side?.957:1),scaleH);
    g.translate(-axis-(view==='front'?rig[4]-axis:0)*.62,-chin);
    for(const l of locks){
      const sway=RM?0:((l.x<axis?1:-1)*(.081*motion-.052*cheer)+facing*(.065*drive*stride-.073*air-.044*kick));
      g.save();g.translate(l.x,l.y);g.rotate(sway);g.drawImage(pitchTexture(l.piece,pixels*31),-l.x,-l.y,160,160);g.restore()
    }
    g.drawImage(pitchTexture(head,pixels*31),0,0,160,160)
  }else{
    // Passants du tournoi et premier rendu en attendant le décodage du portrait.
    g.drawImage(playerHead(p,view),-11.65,-20.3,23.3,21.5)
  }
  g.restore()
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
    const tile=chibiHead(effect.id,'front','shot');
    const parts=chibiParts.get(effect.id);
    if(tile&&parts){
      for(const lock of parts.locks)cx.drawImage(lock.piece,x-size/2,y-size/2,size,size)
    }
    cx.drawImage(tile||effect.image,x-size/2,y-size/2,size,size);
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
  const x=clamp(h.x,width/2,W-width/2),y=h.y<68?h.y+45:Math.max(11,h.y-55);
  cx.fillStyle='#102136';cx.beginPath();cx.roundRect(x-width/2,y-10,width,20,7);cx.fill();
  cx.fillStyle=gkp(h)&&b.owner===h&&h.hold>KEEPER_LIMIT-1.4?'#ffbf74':'#a7ecff';cx.fillText(label,x,y);cx.restore();
}
function marker(h,now){const x=h.x,y=h.y;
  const airLift=RM?0:Math.sin(h.airAnim/.26*Math.PI)*(h.airGesture==='header'?18:6);
  const markerY=y-39-airLift;
  const labelY=markerY-4<-PY+11?y+38:markerY-4;
  if(S.fire>0){cx.strokeStyle=`rgba(255,${120+Math.sin(now/80)*60|0},40,.9)`;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,22+(RM?0:Math.sin(now/90)*2),0,7);cx.stroke()}
  cx.fillStyle='#ffd23f';cx.fillRect(x-8,markerY,16,2);
  cx.fillStyle='#fff';for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,d=20;cx.save();cx.translate(x+Math.cos(a)*d*1.35,y+Math.sin(a)*d);cx.rotate(a+Math.PI);cx.beginPath();cx.moveTo(6,0);cx.lineTo(-3,-4.5);cx.lineTo(-3,4.5);cx.closePath();cx.fill();cx.restore()}
  if(S.containing){cx.strokeStyle='#7fd3ff';cx.lineWidth=2.5;cx.setLineDash([3,3]);cx.beginPath();cx.arc(x,y,24,0,7);cx.stroke();cx.setLineDash([])}
  if(!S.airLab){cx.font='700 11px Inter,sans-serif';cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.55)';cx.strokeText(h.n,x,labelY);cx.fillStyle='#fff';cx.fillText(h.n,x,labelY)}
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
    if(o.stun>0&&!(o.sl>0)){cx.fillStyle='#ffd23f';for(let i=0;i<3;i++){const a=now/150+i*2.1;star(o.x+Math.cos(a)*10,o.y-37+Math.sin(a)*3,3)}}}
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
