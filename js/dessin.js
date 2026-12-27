// ---------- drawing ----------
let bg=null;
function rnd(s){return()=>(s=(s*16807)%2147483647)/2147483647}
// Plan de jeu statique mis en cache. Les vignettes et les matchs partagent les mêmes tracés.
function buildBg(){
 bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;
 const g=bg.getContext('2d'),s=scale*dpr;g.setTransform(s,0,0,s,PX*s,PY*s);paintGround(g,pitchId,false);
}

// Stade des Embruns, en vue de dessus. Le dessin statique est mis en cache par buildBg.
// Les dimensions des lignes et des cages utilisent les mêmes unités que la physique.
function shionagiSeats(level,each){
  const rand=rnd(1635);
  for(let block=0;block<2;block++){
    for(let i=0;i<14;i++){
      const n=block*14+i;
      for(let j=0;j<4;j++){
        const token=rand(),occ=rand()<[.23,.61,.94][level];
        each(61+j*9,120+block*179+i*10,token,occ,n*4+j);
      }
    }
  }
}
function shionagiStadium(g,small){
 const level=fieldLevel(),rng=rnd(8172),pi=Math.PI;
 const f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()};
 const stroke=(x,y,u,v,t,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=t;g.stroke()};
 const grad=(x,y,X,Y,...colors)=>{
  const t=g.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>t.addColorStop(i/(colors.length-1),v));return t
 };
 const glow=(x,y,r,t)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,t);a.addColorStop(1,t.slice(0,7)+'00');f(x-r,y-r,2*r,2*r,a)};
 const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const cap=(p,c)=>{g.fillStyle=c;g.fill(p)};
 const rail=(p,t,c)=>{g.strokeStyle=c;g.lineWidth=t;g.stroke(p)};
 // Courbes tangentes. Chaque couloir forme une boucle continue à l'extérieur des cages.
 const track=offset=>{
   const x=9,y=162,rx=x+34+offset,ry=y+6.8+offset;
   const p=new Path2D();p.moveTo(x,y-ry);p.lineTo(W-x,y-ry);
   p.ellipse(W-x,y,rx,ry,0,-pi/2,0);
   p.lineTo(W-x+rx,H-y);p.ellipse(W-x,H-y,rx,ry,0,0,pi/2);
   p.lineTo(x,H-y+ry);p.ellipse(x,H-y,rx,ry,0,pi/2,pi);
   p.lineTo(x-rx,y);p.ellipse(x,y,rx,ry,0,pi,1.5*pi);
   p.closePath();return p
 };
 const pathWidth=4.8;
 const pitch=track(0);
 g.save();
 f(-PX-1,-PY-1,W+PX*2+2,H+PY*2+2,grad(-110,-90,W,H,'#413e46','#bf9574','#ad7c60','#514249'));
 // Dalles et bordures à la jonction de la piste et des gradins.
 if(!small){
  for(const z of [0,1]){
    for(let y=-26;y<H+30;y+=9)stroke(z?W:-PX,y,z?W+PX:0,y,.7,'#271d3145');
    for(let x=0;x<PX;x+=14)f(z?W+x:-x,-PY,1,H+2*PY,'#43324237')
  }
 }
 rail(track(19.2),5,'#402638a6');
 rail(track(19.2),2.8,'#e6b38d');
 cap(track(19.2),grad(0,H,W,0,'#7c3d49','#b34e47','#cd634b','#da7956'));
 for(let k=4;k>=1;k--){
   rail(track(pathWidth*(k-.5)),pathWidth,k%2?'#74263420':'#f493681a')
 }
 if(!small){
   g.save();g.clip(track(19.2));
   for(let i=0;i<5800;i++){
    const a=!!(i%2),b=i%4<2;
    const x=a?rng()*(W+100)-50:b?rng()*55-55:W+55*rng();
    const y=a?(b?-PY:H)+rng()*28:rng()*H;
    f(x,y,.9,.8,rng()<.5?'#ffcd835a':'#410d2854')
   }
   g.restore();
 }
 for(let k=0;k<=4;k++)rail(track(pathWidth*k),k%4?.68:1.04,k%4?'#ffe9c8b0':'#ffedcced');
 for(const edge of [0,1]){
   g.save();if(edge){g.translate(W,H);g.rotate(pi)}
   // Départs décalés et repères de relais.
   for(let i=0;i<4;i++){
     const y=-6.8-i*pathWidth;
     stroke(311-i*16,y,311-i*16,y-pathWidth,.83,'#fff2dcce');
     stroke(568+i*16,y,568+i*16,y-pathWidth,.83,'#fff2dcce');
     for(const x of [193,741]){
       g.fillStyle='#ffda65';g.beginPath();g.moveTo(x,y-.8);g.lineTo(x+4,y-2.44);g.lineTo(x,y-4);g.fill();
     }
   }
   for(const x of [52,820]){
    stroke(x,-26,x,-7,1.15,'#fff4d8eb');
    stroke(x+3,-26,x+3,-7,.6,'#ffe9bfbb')
   }
   g.restore()
 }
 // Gazon : la tonte et les ombres se prolongent sur la zone verte autour du terrain.
 g.save();g.clip(pitch);
 const lawn=grad(85,H*1.14,W*.46,-26,'#2c714b','#518a42','#74a63e','#8eb541');
 cap(pitch,lawn);
 const cut=W/12;
 for(let k=-1;k<=12;k++)if((k+2)%2)f(k*cut,-12,cut,H+24,'#edffad18');
 // Nuances irrégulières dans le gazon pour éviter les aplats unis.
 if(!small){
  for(let i=0;i<100;i++){
   glow(rng()*W,rng()*H,20+115*rng(),i%2?'#c5c9440e':'#143a390d')
  }
  for(const ink of ['#fffcad28','#eff7832b','#153d3526','#0d492923']){
    g.fillStyle=ink;
    for(let i=0;i<5500;i++){
     const x=rng()*(W+68)-34,y=rng()*(H+11)-6;
     g.fillRect(x,y,rng()*2.2+.65,.32+rng()*.75)
    }
  }
 }
 const hue=g.createLinearGradient(0,H*.5,W,H*.38);
 hue.addColorStop(0,'#26134448');hue.addColorStop(.31,'#15163608');hue.addColorStop(.78,'#ffc4501a');hue.addColorStop(1,'#37123f2e');
 cap(pitch,hue);
 glow(622,-62,365,'#ffd27e4a');
 // Légère usure des six mètres et du rond central.
 for(const x of [4,W-4]){
   g.save();g.translate(x,H/2);g.scale(.52,1);
   glow(0,0,89,'#bb964d57');glow(0,0,58,'#cb9e6654');
   g.restore()
 }
 glow(W/2,H/2,51,'#dfba6a2a');
 const lightfall=g.createRadialGradient(W/2,H*.48,135,W/2,H*.48,550);
 lightfall.addColorStop(0,'#14283d00');lightfall.addColorStop(.73,'#14153805');lightfall.addColorStop(1,'#18153167');
 cap(pitch,lightfall);
 // Ombre du feuillage. Le dégradé l'estompe avant les surfaces de réparation.
 for(const side of [0,1])for(const end of [0,1]){
   g.save();g.translate(side?W+16:-16,end?H+6:-6);g.scale(side?-1:1,end?-1:1);
   const branches=new Path2D(),leaves=new Path2D(),specks=new Path2D();
   const dab=(p,x,y,n)=>{
     p.moveTo(x+n,y);p.arc(x,y,n,0,pi*2);p.closePath()
   };
   for(let j=0;j<12;j++){
     const x=-20+88*rng(),y=rng()*(111-Math.max(0,x)*.64);
     branches.moveTo(-2,10);branches.lineTo(x+2,y);branches.lineTo(x-1,y+1);branches.lineTo(-8,24);
     for(let k=0;k<8;k++){
       const a=x-17+rng()*32,b=y-14+rng()*23;
       dab(leaves,a,b,3+rng()*6);
       if(!small)for(let i=0;i<11;i++){
         const u=rng()*2*pi,r=rng()*15;
         dab(i%3?leaves:specks,a+r*Math.cos(u),b+r*.8*Math.sin(u),.88+rng()*2.9)
       }
     }
   }
   const sh=g.createRadialGradient(0,0,12,0,0,125);
   sh.addColorStop(0,'#1a123557');sh.addColorStop(.64,'#20163226');sh.addColorStop(1,'#150c3000');
   cap(branches,'#1813300d');cap(leaves,sh);cap(specks,sh);g.restore()
 }

 g.restore();
 // Le bas des filets reste sur l'herbe.
 for(const z of [0,1]){
   g.save();if(z){g.translate(W,0);g.scale(-1,1)}
   f(-31,GT+1,31,GH+3,'#20193457');
   f(-32,GT+2,4,GH+4,'#1c173549');
   g.restore()
 }
 // Unique tribune de Ganbare, côté droit du terrain.
 const dark='#292238',yellow='#ffbd48';
 const shirts=['#fff2ce','#f7a932','#302840','#f9d487','#fff7ef','#ffffe4','#44405a'];
 const faces=['#f7ad72','#d37952','#ab603f','#85402c','#faced0'];
 const hair=['#291932','#624155','#63352f','#43202d','#1b192a','#51372d','#79432d'];
 {
   g.save();g.translate(W,0);g.scale(-1,1);
   f(-PX,103,41,H-206,'#554559');
   for(let j=0;j<4;j++){
    const x=-66-9*j;
    f(x,104,9,H-208,grad(x,0,x+9,0,'#766071','#635166','#423a52'));
    f(x+1.4,110,1.1,H-220,'#c6a188');
    for(let i=0;i<2;i++){
      const y=113+179*i;
      f(x+2,y,4,140,'#624441');
      f(x+2,y,1.1,140,'#e0ad74');
      f(x+5,y,2,140,'#b67e58')
    }
    for(let yy of [106,265,430]){
      f(x,yy,9,10,'#b2988d');f(x+1,yy,1,10,'#e7c4a0');f(x+6,yy,1.3,10,'#6e5362')
    }
   }
   shionagiSeats(level,(x,y,a,seated,n)=>{
     x=-x;
     if(!seated)return;
     const c=shirts[Math.floor(a*shirts.length)],sk=faces[(n*9+1)%faces.length];
     dot(x-1,y+1,4.35,'#130f256b');
     box(x-2.8,y-3.85,5.6,7.7,1.6,c);
     dot(x+.5,y-3.65,1,sk);dot(x+1,y+3.65,1,sk);
     dot(x+1,y-.2,2.52,sk);dot(x,y,2.65,hair[n*13%7]);
     if(a<.22){f(x-.5,y-2.6,1.5,5.2,'#efb950');f(x+.85,y-3,1.4,6,'#ffe9ab')}
     else f(x-.9,y-2,1.7,.65,'#efb47a85');
   });
   f(-57,103,2.5,H-206,'#252035');
   f(-56,103,.95,H-206,'#e9c398');
   for(let y=107;y<445;y+=22)f(-58,y,4,1.8,'#ffdea4');
   // Écussons à l'entrée de la tribune. Préserver le ratio du blason Ganbare.
   g.save();g.translate(-75.5,H*.5);g.scale(-1,1);
   box(-18,-18,36,36,4,'#1b142a');box(-17,-17,34,34,3,'#ecb059');box(-15.9,-15.9,31.8,31.8,3,'#231c30');
   // Une vignette exportée depuis file:// ne peut pas contenir d’image externe.
   if(badgeGU.naturalWidth&&!(small&&location.protocol==='file:')){
    const sc=28/Math.max(badgeGU.naturalWidth,badgeGU.naturalHeight);
    const w=sc*badgeGU.naturalWidth,h=sc*badgeGU.naturalHeight;
    g.drawImage(badgeGU,-w/2,-h/2,w,h)
   }
   g.restore();
   g.restore()
 }


 // Érables, allées des virages et matrices de projecteurs au couchant.
 const shadeLeaves=['#132234','#20303b','#253f43','#2f4944','#45533d','#616e42','#8a8840','#bf973f','#face6f'];
 function canopy(x,y,r){
  dot(x-3,y+5,r,'#23153263');
  dot(x,y,r,shadeLeaves[1]);
  for(let k=0;k<52;k++){
    const theta=rng()*2*pi,d=Math.sqrt(rng()),a=x+Math.sin(theta)*d*r,b=y+Math.cos(theta)*d*r;
    const l=clamp(Math.floor(2+(a-x-b+y)/r*2+rng()*2),0,6);
    dot(a,b,r*(.11+.17*rng()),shadeLeaves[l]);
    if(!small){
      for(let j=0;j<4;j++)dot(a-2+5*rng(),b-3+4*rng(),.36+1.6*rng(),shadeLeaves[l+(j%3)])
    }
  }
 }

 // Côté vestiaire, le chemin du local longe le grillage derrière la cage.
 g.save();
 g.beginPath();g.rect(-PX,94,PX-54,H-188);g.clip();
 f(-PX,94,42,H-188,grad(-94,162,-57,315,'#664d52','#c38661','#dd9669','#91605a'));
 for(let y=95;y<453;y+=12){
   stroke(-PX,y,-54,y,.72,'#3a22264f');
   stroke(-PX,y+.72,-54,y+.72,.6,'#ffe4b956')
 }
 f(-85,95,1,362,'#4e34347d');f(-70,95,1,362,'#4e34347d');
 f(-PX,95,21,362,'#475038');f(-PX,95,19,362,'#253730');
 for(let i=0;i<36;i++)canopy(-91+5*rng(),95+10*i,8+7*rng());
 // Le filet pare-ballons suit la bordure extérieure de la piste.
 f(-60,95,5,362,'#3328404f');
 for(const [a,b] of [[95,229],[259,456]]){
   f(-57,a,2,b-a,'#163234');
   for(let y=a;y<b;y+=5)stroke(-59,y+4,-55,y,.75,'#dfcba86e');
   f(-56,a,.85,b-a,'#c9b894');
   for(let y=a;y<=b;y+=22){
     stroke(-56,y,-70,y+6,1.3,'#451d3b44');
     box(-58,y-1.6,4,3.2,.7,'#182437');f(-56,y-1,1.65,1.3,'#ffdea4')
   }
 }
 // Toit de tôle bleu canard, chariot de ballons et plots de l'abri.
 box(-100,190,34,81,2,'#24173077');
 box(-99,185,31,76,2,'#1d1b2c');
 f(-98,187,27,73,grad(-98,0,-71,0,'#1a3033','#345d5f','#497777','#79958a'));
 for(let y=189;y<258;y+=5){
   f(-98,y,27,1.3,'#0e273777');
   f(-98,y+1.4,27,.64,'#ffd3a270')
 }
 f(-86,186,2,74,'#29494b');f(-85.5,186,.7,74,'#90a68e');
 f(-70.8,186,1.5,74,'#ffdda4');f(-70,208,2,27,'#563c3b');
 f(-70,235,2,21,'#ffb653');glow(-68,245,21,'#ffb54881');
 box(-84,267,13,20,1.5,'#3f2a32');box(-83,267,12,18,1,'#191a28');
 for(let j=0;j<6;j++){
   const x=-80+j%2*5.45,y=270+Math.floor(j/2)*5.45;
   dot(x,y,2.52,'#f8e9c3');dot(x,y,.99,'#251d36');dot(x-1,y+1.9,.56,'#332635')
 }
 for(const y of [216,222,228]){
   box(-66,y-2.2,4.6,4.6,.45,'#ad482b');dot(-64,y,1.8,'#ff8629');dot(-63.55,y-.5,.76,'#fff0c1')
 }
 g.restore();


 for(const sx of [0,1])for(const sy of [0,1]){
  const X=x=>sx?W+x:-x,Y=y=>sy?H-y:y;
  for(let k=0;k<12;k++)canopy(X(40+59*rng()),Y(-26+40*rng()),10+10*rng());
  for(let k=0;k<10;k++)canopy(X(77+23*rng()),Y(5+k*8),10+7*rng());
  const x=X(66),y=Y(37);
  g.save();g.translate(x,y);
  g.rotate((sx===sy?-1:1)*.43);
  box(-17,-11,34,24,3,'#151426');box(-15.9,-9.6,31.8,20.4,1,'#725042');
  f(-16,-11,32,1,'#ffd286');
  for(let h=-2;h<=2;h++)for(let k=-1;k<=1;k++){
    dot(6*h,6*k,2.52,'#f99e53');dot(6*h,6*k,1.9,'#fffae6')
  }
  g.restore();
  glow(x,y,50,'#ffae46ab');glow(x,y,30,'#ffcf6a8c');
  for(let h=-2;h<=2;h++)for(let k=-1;k<=1;k++){
    const a=(sx===sy?-1:1)*.43;
    dot(x+6*(Math.cos(a)*h-Math.sin(a)*k),y+6*(Math.sin(a)*h+Math.cos(a)*k),1.37,'#fffada')
  }
  // Fanions de virage
  g.save();g.translate(X(75),Y(81));
  g.rotate(sx?pi/2:-pi/2);
  box(-23,-13,46,26,2,dark);f(-23,-12,46,1.8,yellow);f(-23,10,46,1.8,yellow);
  for(let j=-1;j<2;j++){
    const u=j*12;
    g.beginPath();g.moveTo(u-4,-6);g.lineTo(u+3,-2);g.lineTo(u+3,4);g.lineTo(u-4,0);g.closePath();g.fillStyle=j?'#f8e3b3':yellow;g.fill()
  }
  g.restore()
 }
 // Repères d'entraînement et plots hors du terrain.
 for(const x of [70,84,98,782,796,810]){
   stroke(x-.4,-3.3,x-5,-2.1,2.3,'#3b1a385c');
   dot(x,-3.6,2.03,'#a93b1a');dot(x,-4,1.74,'#ff7325');dot(x+.4,-4.5,.87,'#fff0af')
 }
 g.restore()
}
function shionagiNets(g){
 const ink='#373146';
 for(let i=0;i<2;i++){
   g.save();if(i){g.translate(W,0);g.scale(-1,1)}
   g.translate(0,GT);
   const p=new Path2D();p.moveTo(0,0);p.lineTo(-26,0);
   p.quadraticCurveTo(-30,GH/2,-26,GH);p.lineTo(0,GH);
   g.lineJoin='round';g.lineCap='round';
   g.fillStyle='#ced0c937';g.fill(p);
   g.strokeStyle=ink;g.lineWidth=4.5;g.stroke(p);
   g.save();g.clip(p);
   for(let j=-7;j<GH/5+9;j++){
     g.beginPath();g.moveTo(-29,j*5-15);g.lineTo(1,j*5+13);g.moveTo(1,j*5-15);g.lineTo(-29,j*5+13);
     g.strokeStyle='#fff7e69d';g.lineWidth=.62;g.stroke()
   }
   g.restore();
   g.strokeStyle='#cfbaba';g.lineWidth=3.35;g.stroke(p);
   g.strokeStyle='#fff9e6';g.lineWidth=1.65;g.stroke(p);
   for(const y of [0,GH]){
     g.strokeStyle='#fff';g.lineWidth=4.7;g.beginPath();g.moveTo(-5,y);g.lineTo(0,y);g.stroke()
   }
   g.restore()
 }
}


function paintGround(g,id,small){
 const v=CAMPUS[id],r=rnd(179+grounds.indexOf(id)*804),pi=Math.PI,mid=W/2,cy=H/2;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const dot=(x,y,n,c)=>{g.beginPath();g.arc(x,y,n,0,pi*2);g.fillStyle=c;g.fill()};
 const line=(x,y,x2,y2,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
 const grad=(x,y,a,b,c1,c2)=>{const l=g.createLinearGradient(x,y,a,b);l.addColorStop(0,c1);l.addColorStop(1,c2);return l};
 const glow=(x,y,size,col)=>{const l=g.createRadialGradient(x,y,0,x,y,size);l.addColorStop(0,col);l.addColorStop(1,col.slice(0,7)+'00');rect(x-size,y-size,size*2,size*2,l)};
 if(id==='ganbare')shionagiStadium(g,small);
 else{
 rect(-PX,-PY,W+2*PX,H+2*PY,v.dark);
 rect(-49,-PY,W+98,H+PY*2,v.border);
 for(let t=0;t<2;t++){
  g.save();if(t){g.translate(W,H);g.rotate(pi)}
  // Gradins, passages, rambardes et bord de piste
  for(let i=0;i<5;i++){
   const x=-PX+i*9;
   rect(x,-PY,9,H+2*PY,i%2?'#09112c87':'#12112f44');
   for(let j=0;j<68;j++){
    const y=j*9-24;
    if((j+2)%17<2){rect(x,y-2,8,7,'#c6cce74d');continue}
    if(r()<.11)continue;
    const c=v.stands[r()*3|0],skin=['#fbc598','#efaf88','#d78c59','#895438'][r()*4|0];
    rect(x+.5,y-3,7,7,'#08122599');rect(x+1,y-2,6,6,c);
    const a=x+4+r(),b=y+r();dot(a,b,3,skin);dot(a-1,b-.35,2.4,['#211a2b','#493043','#81452f','#221d30',c][r()*5|0]);
    if(r()>.65){rect(x+1,y-3,7,1.3,v.trim);rect(x+1,y+3,7,1.3,v.trim)}
   }
  }
  rect(-52,-PY,4,H+2*PY,'#e5e9f8');rect(-49,-PY,4,H+2*PY,'#10173577');
  rect(-47,-PY,36,H+2*PY,grad(-47,0,-9,0,'#00000060','#00000000'));
  if(id==='takamine'){
   // Petits sapins et fanions en bois le long des deux lignes de but.
   for(let y=1;y<H+20;y+=32){
    g.save();g.translate(-31+r()*5,y);if(t)g.rotate(pi);g.translate(31,-y);
    const x=-31;
    dot(x+3,y+3,11,'#172a2373');
    rect(x-1,y,3,11,'#d59b52');
    for(let i=2;i>=0;i--){
     const top=y-14+i*5,w=6+i*2;
     g.beginPath();g.moveTo(x,top);g.lineTo(x+w,top+12);g.lineTo(x-w,top+12);g.closePath();
     g.fillStyle=['#86bc68','#2e9263','#164d3f'][i];g.fill();
     line(x,top,x-w,top+12,'#ffec9944',1.7)
    }
    g.restore()
   }
  }else if(id==='shimokita'){
   for(let y=5;y<H;y+=28){glow(-34,y,17,'#ffb93478');rect(-37,y-7,6,14,'#291737');dot(-34,y,5.6,'#ed7952');rect(-38,y-3,8,6,'#ffb456');line(-38,y,-30,y,'#b94657')}
  }else if(id==='yukimori'){
   for(let y=4;y<H+20;y+=32){
    const x=-32;dot(x,y,11,'#1c5084');
    for(let i=0;i<6;i++){const a=i*pi/3;line(x,y,x+8*Math.cos(a),y+8*Math.sin(a),'#e5faff',2)}
    dot(x,y,2.4,'#ff9945')
   }
  }else if(id==='minatoya'){
   for(let y=4;y<H+20;y+=34){
    const x=-32;dot(x,y,11,'#a52c22');dot(x,y,8,'#ffce42');dot(x,y+2,4.2,'#b52522');
    for(let i=-1;i<2;i++)dot(x+i*4.4,y-4+Math.abs(i)*1.5,1.8,'#b52522')
   }
  }else if(id==='hagane'){
   for(let y=-16;y<H+30;y+=24){
    rect(-40,y,16,19,'#101f38');line(-38,y+3,-26,y+3,'#40e6f4',2);line(-38,y+9,-26,y+9,'#94feff',2);glow(-32,y+4,18,'#0cffff55')
   }
  }else if(id==='orages'){
   for(let y=-20;y<H+30;y+=24){line(-45,y,-32,y+9,v.trim,3);line(-32,y+9,-20,y,v.trim,3)}
  }else{
   for(let y=4;y<H+10;y+=28){
    const x=-32+Math.sin(y)*3;
    for(let i=0;i<5;i++)dot(x+Math.cos(i*1.257)*5,y+Math.sin(i*1.257)*5,3.8,'#ffc8dcee');
    dot(x,y,2.6,'#ffef9f');
   }
  }
  for(const yy of [16,H-119]){
   g.save();g.translate(-73,yy+51);g.rotate(-pi/2);
   rect(-53,-11,106,22,v.dark);rect(-53,-11,106,2,v.trim);rect(-53,9,106,2,v.trim);
   g.textAlign='center';g.fillStyle=v.trim;g.font='italic 900 12px sans-serif';g.fillText(v.mark,0,4);g.restore();
  }
  rect(-14,-PY,14,H+PY*2,'#184f48');rect(-14,-13,W+28,13,'#184f48');
  rect(-15,-27,W+30,14,v.dark);rect(-14,-15,W+28,2,v.trim);
  for(let i=0;i<8;i++){
   const x=55+i*110;g.fillStyle=i%2?v.trim:'#ffffff';g.font='italic 900 9px sans-serif';g.textAlign='center';
   g.fillText(i%2?v.mark:'SAKKĀ  KURIKKU',x,-17);
   for(let j=0;j<3;j++)line(x-52+j*3,-18,x-49+j*3,-24,v.trim,1.5);
  }
  g.restore();
 }

 g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
 rect(0,0,W,H,grad(0,0,W*.35,H,v.turf[0],v.turf[1]));
 if(v.cut==='mecha'){
  for(let i=0;i<19;i++)for(let j=0;j<12;j++){
   const x=i*54,y=j*62+(i%2)*31;
   g.beginPath();for(let n=0;n<6;n++)g.lineTo(x+36*Math.cos(n*pi/3),y+36*Math.sin(n*pi/3));
   g.closePath();g.strokeStyle='#8effff12';g.lineWidth=1;g.stroke()
  }
  for(let i=0;i<W;i+=150)rect(i,0,75,H,'#a8feff0f');
 }else if(v.cut==='snow'){
  for(let i=-H;i<W;i+=110)line(i,0,i+H*.72,H,'#d7f4ff13',45);
  for(let i=0;i<370;i++)dot(r()*W,r()*H,.5+2*r(),'#edfaff35');
  glow(W*.25,-90,590,'#c8f1ff33')
 }else if(v.cut==='coins'){
  for(let x=0;x<W;x+=144)rect(x,0,72,H,'#fff99118');
  for(const x of [0,W])for(let n=1;n<9;n++){g.beginPath();g.arc(x,cy,n*62,0,pi*2);g.strokeStyle='#fffab611';g.lineWidth=23;g.stroke()}
 }else if(v.cut==='peaks'){
  // Chevrons de tonte en miroir. Les lignes de jeu restent dégagées.
  for(let y=-118;y<H+80;y+=112){
    g.beginPath();g.moveTo(0,y+77);g.lineTo(mid,y);g.lineTo(W,y+77);
    g.strokeStyle='#ecffbf17';g.lineWidth=54;g.stroke()
  }
  glow(mid,-85,525,'#fff09a36');
 }else if(v.cut==='rings'){
  for(let k=13;k>=1;k--){g.beginPath();g.arc(mid,cy,k*40,0,pi*2);g.lineWidth=39.9;g.strokeStyle=k%2?'#ffffdd12':'#004e430b';g.stroke()}
 }else if(v.cut==='diamonds'){
  g.save();g.translate(mid,cy);g.rotate(pi/4);
  for(let k=-660;k<660;k+=125){rect(k,-660,62.5,1320,'#c4f9ff16');rect(-660,k,1320,62.5,'#c4f9ff14')}
  g.restore();
 }else for(let i=0;i<12;i++){
  if(v.cut==='checks'){for(let j=0;j<8;j++)if((i+j)%2)rect(i*W/12,j*H/8,W/12,H/8,'#d7ffe61c')}
  else if(i%2)rect(i*W/12,0,W/12,H,'#ffffcd1c');
 }
 if(!small){
  for(let i=0;i<13100;i++){
   const x=r()*W,y=r()*H;rect(x,y,r()*2+.3,r()*1.25+.3,r()<.5?'#fbffd81c':'#06383418');
  }
 }
 if(id==='gourmandes'){
  glow(mid,-4,600,'#ffedde39');
  for(let i=0;i<122;i++){const x=r()*W,y=r()**3*44;rect(x,i%2?y:H-y,2.7,1.6,'#ffd7e0ac')}
 }else if(id==='shimokita')glow(W,20,390,'#ffab7636');
 else for(const x of [126,W-126])for(const y of [0,H])glow(x,y,260,'#c4eeff34');
 const shade=g.createRadialGradient(mid,cy,130,mid,cy,526);shade.addColorStop(0,'#00183400');shade.addColorStop(1,'#00142d35');rect(0,0,W,H,shade);
 g.restore();
 }
 for(const x of [0,W])for(const y of [0,H]){
  g.beginPath();const start=(x?1:0)+(y?(x?1:3):0);g.arc(x,y,13,start*pi/2,(start+1)*pi/2);g.lineWidth=2;g.strokeStyle='#ffffffd9';g.stroke();
  const dx=x?1:-1,dy=y?1:-1;
  line(x+dx*3,y+dy*3,x+dx*3,y+dy*15,'#ffffe9',1.8);
  rect(x+dx*3,y+dy*15,dx*7,-dy*5,'#ff7340');
 }
 for(const x of [-61,W+61])for(const y of [150,400]){
  if(id==='ganbare')continue;
  const c=id==='orages'?'#d8fbff':id==='gourmandes'?'#ffe9ee':'#ffe6ad';
  rect(x-9,y-14,18,28,'#192642');glow(x,y,60,c+'8e');
  for(let u=-1;u<=1;u++)for(let j=-2;j<=2;j++)dot(x+u*5,y+j*5,2,c);
 }
 g.strokeStyle='#ffffffea';g.fillStyle='#fff';g.lineWidth=2.8;g.strokeRect(0,0,W,H);









  g.beginPath();g.moveTo(W/2,0);g.lineTo(W/2,H);g.moveTo(W/2+62,H/2);g.arc(W/2,H/2,62,0,7);g.stroke();g.beginPath();g.arc(W/2,H/2,4,0,7);g.fill();
  const A=Math.acos((BOX-84)/62);
  for(const t of[0,1]){g.strokeRect(t?W-BOX:0,H/2-BOXH/2,BOX,BOXH);g.strokeRect(t?W-38:0,H/2-70,38,140);
    const px=t?W-84:84;g.beginPath();t?g.arc(px,H/2,62,Math.PI-A,Math.PI+A):g.arc(px,H/2,62,-A,A);g.stroke();g.beginPath();g.arc(px,H/2,3,0,7);g.fill()}
  if(id==='ganbare'){shionagiNets(g);return}
  for(const t of[0,1]){const x0=t?W:-28;g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x0,GT,28,GH);g.strokeStyle='rgba(40,60,40,.45)';g.lineWidth=1;g.beginPath();
    for(let y=GT;y<=GB;y+=6){g.moveTo(x0,y);g.lineTo(x0+28,y)}for(let x=0;x<=28;x+=6){g.moveTo(x0+x,GT);g.lineTo(x0+x,GB)}g.stroke();
    g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();const lx=t?W:0,bx=t?W+28:-28;g.moveTo(lx,GT);g.lineTo(bx,GT);g.lineTo(bx,GB);g.lineTo(lx,GB);g.stroke()}
}
function seg2(x1,y1,x2,y2){cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}
function star(x,y,r){cx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,l=i%2?r*.38:r;cx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}cx.closePath();cx.fill()}
// Les figurants ont leur propre identité visuelle. Aucune entrée dans l'effectif,
// aucun numéro de maillot, mais les mêmes expressions que les joueuses.
const jobLooks=[
  ['#583751','#9965a1','#ffdbbf','#ff9869'],['#cf7044','#538069','#ffddce','#9df1da'],
  ['#694752','#6c5286','#ce795a','#f7a9ce'],['#7f74be','#4977ac','#ffddce','#ffe8a0'],
  ['#337f92','#44867a','#f9b388','#ffa2a9'],['#df849d','#993a68','#ffddce','#a4f5ff'],
  ['#555088','#568cc1','#f5a37b','#ffd25a'],['#e3a04d','#688184','#ffddce','#ab90ef'],
  ['#934460','#734070','#f7b685','#9cead4'],['#443447','#975a50','#ffddce','#ffc766'],
  ['#895346','#457f78','#ed986f','#abceff'],['#5d85bc','#505ca6','#ffdbbf','#fca1a5']
].map(([hc,ey,sk,ac],i)=>({hc,ey,sk,ac,i}));
function mgGuest(kind,people=[]){
  const pool=jobLooks.filter(l=>!people.some(p=>p.look===l));
  const look=kind==='seller'?jobLooks[1]:pick(pool.length?pool:jobLooks);
  return {costume:kind,look,sk:look.sk}
}
const extraHeads=new Map();
function extraHead(p,view,mood){
  const kind=p.costume||'standIn',l=p.look||{...jobLooks[0],hc:p.hc||'#674147',ey:p.ey||'#605574',sk:p.sk||'#ffddce'};
  const key=[kind,p.id||l.i,view,view==='back'?'':mood].join('/');
  if(extraHeads.has(key))return extraHeads.get(key);
  const c=chibiTile(),g=c.getContext('2d'),[path,oval]=chibiInk(g);
  const hood=kind==='hood',bike=kind==='bike',kid=kind==='kid',seller=kind==='seller',back=view==='back',side=view==='side';
  const i=l.i,style=hood||bike?0:seller?3:kid?(i%2?2:1):i%4;
  const hair=l.hc,ink=shade(hair,-.66),deep=shade(hair,-.34),glint=shade(hair,.48);
  const center=side?92:82,shift=side?7:0;
  const blend=(a,b,colors)=>{
    const gr=g.createLinearGradient(0,a,0,b);
    colors.forEach((v,j)=>gr.addColorStop(j/(colors.length-1),v));return gr
  };
  const hairTone=blend(22,126,[deep,hair,shade(hair,.16),hair,deep,ink]);
  // Les mèches latérales, les chignons et la capuche passent derrière les joues.
  if(hood){
    path('M17 71Q9 40 17 10Q19 3 48 25Q79 12 111 25Q143 2 145 12Q151 37 143 70Z','#312b45','#18162d',4);
    path('M23 45L21 18L42 34Z M120 33L140 18L137 45Z','#e25b65');
    oval(80,76,68,62,blend(12,134,['#655879','#363147','#222036']),'#14142a',4);
    oval(80+shift,85,56,50,'#191628','#ef6175',4);
    path('M42 37Q64 18 98 27',null,'#b9abc674',4);
  }
  g.save();
  if(hood){g.beginPath();g.ellipse(80+shift,85,55,49,0,0,7);g.clip()}
  for(const s of [-1,1]){
    g.save();g.translate(80,0);g.scale(s,1);
    if(style===2){
      path('M42 54Q72 40 74 79Q72 108 79 116Q65 114 61 103Q63 115 56 122Q46 105 49 90Q50 78 39 73Z',hairTone,ink,2.4);
      path('M53 62Q72 64 68 90 M57 84Q53 103 58 110',null,hair,3);
      oval(49,62,7,9,l.ac,ink,1.8);
    }else if(style===3){
      oval(47,44,23,22,hairTone,ink,2.3);
      path('M36 31Q56 25 61 43',null,glint,2.5);
    }
    g.restore()
  }
  if(style===1)path('M29 73Q25 124 17 125Q30 133 46 125Q44 131 42 134Q75 141 113 128Q127 134 144 124Q132 110 133 76Z',hairTone,ink,2);
  oval(80,76,55,53,hairTone,ink,2.3);
  if(!back){
    g.save();g.translate(shift,0);
    oval(37,98,10,11,l.sk,'#844157',1.8);
    oval(38,99,5,6,'#ba534e70');
    path('M36 76Q34 51 84 47Q131 51 129 88L127 106Q125 128 86 134Q52 133 41 114Q35 105 36 76Z',blend(70,132,[shade(l.sk,-.18),l.sk,l.sk,shade(l.sk,.06)]),'#773948',1.9);
    path('M39 98L45 74Q57 85 72 92L68 83L101 90L100 82L127 94L128 64L43 59Z','#c6646748');
    oval(54,111,10,4,'#f9757a66');oval(118,109,8,4,'#f9757a66');
    g.restore();
    // Les mêmes repères et le même dessin des yeux servent au terrain et aux petits boulots.
    const rig=[center-20,100,center+20,99,center+2,119,134,80,hair,1];
    chibiExpression(g,null,view,mood,{...l,rig});
    if(mood==='joy'){
      for(const x of [center-20,center+20])path('M'+(x-9)+' 102q7 -12 18 -1',null,'#352136',3.7);
      path('M'+(center-7)+' 115q8 3 16 0q-1 11 -8 10q-6 0 -8 -10Z','#90314b','#642337',1.5);
      oval(center+1,122,4.2,2.6,'#ff9992')
    }
    g.save();g.translate(shift*.65,0);
    path('M36 101Q15 84 30 55Q44 21 80 23Q127 22 134 67L131 89Q124 80 119 72Q119 80 121 84Q102 80 94 61Q94 77 103 84Q85 81 77 68Q78 77 83 87Q67 84 57 70Q55 82 44 89Q45 109 52 117Q33 111 36 87Z',hairTone,ink,2);
    if(i%3===0)path('M95 38Q95 74 53 89L56 81L37 93Q54 70 52 51',hairTone,ink,1.4);
    else if(i%3===1)path('M51 46Q53 71 94 86L89 78Q103 85 114 83Q89 62 94 49',hairTone,ink,1.4);
    path('M36 79Q30 49 69 29 M77 33Q66 44 70 59 M88 29Q113 37 119 63 M48 62Q41 75 40 90',null,'#31173745',1.7);
    g.restore()
  }else{
    path('M30 73Q16 101 40 123L38 114Q52 135 73 135L66 130Q89 139 108 125L106 131Q138 117 131 76',hairTone,ink,2);
    path('M49 49Q30 87 56 114 M75 41Q57 83 73 123 M99 37Q123 77 107 109',null,deep,2)
  }
  path('M39 63Q44 48 66 44L61 49L81 46L75 53L57 56L55 52Z M95 46L113 50L120 59L97 53Z',glint);
  path('M44 58L53 52 M68 48L73 47',null,'#fff6eea0',2.4);
  g.restore();
  if(bike){
    const helmet=['#ef5945','#2a8ece','#e9a626','#31957d'][i%4];
    path('M20 78Q11 19 75 15Q128 11 143 60L152 65L147 72Q88 62 48 84L40 93Z',blend(13,91,['#fffde5',helmet,shade(helmet,-.22)]),'#202840',3.2);
    path('M19 70Q57 39 135 48L139 58Q65 52 23 81Z','#fffcdf');
    path('M35 48L53 37M66 33L84 30M99 32L112 36',null,'#25324d',6);
    path('M44 82Q74 58 147 69',null,'#25324d',5);
    path('M47 85Q50 117 73 129',null,'#282742',4);
    oval(45,83,5,5,'#fff7dd','#282742',2);
  }else if(seller){
    path('M34 61Q-4 35 17 28Q33 24 42 52Q54 32 64 38L44 65Z','#fdf8ed','#5f3d54',2);
    path('M25 67Q69 26 132 55L136 70Q75 46 27 83Z','#fffbea','#6a485c',2.2);
    for(let j=0;j<6;j++)oval(40+j*16,55+(j-3.5)**2,3.8,3.8,'#ec5655');
    oval(32,64,10,9,'#fffbea','#6a485c',2);
  }else if(!hood&&!back){
    g.save();g.translate(39,70);g.rotate(-.25);
    if(kid||i%2){
      path('M0 -15L5 -5L16 -4L8 4L10 15L0 9L-10 15L-8 4L-16 -4L-5 -5Z',kid?'#ffde65':l.ac,ink,2.2);
      oval(-3,-4,3,2,'#fffbd9')
    }else{
      path('M-10 -1L8 -10 M-5 8L12 -2',null,ink,7);
      path('M-10 -1L8 -10 M-5 8L12 -2',null,l.ac,4.5)
    }
    g.restore()
  }
  if(extraHeads.size>=160)extraHeads.delete(extraHeads.keys().next().value);
  extraHeads.set(key,c);return c
}
function drawExtraHead(g,p,view,mood,size,pixels){
  g.drawImage(pitchTexture(extraHead(p,view,mood),pixels*size),-size*.5,-size*134/160,size,size)
}


// Les repères sont dans l'espace des mini-faces (160 × 160). Deux yeux, bouche,
// bas du menton, axe de la tête, reflets des cheveux, sens du portrait d'origine.
const chibiRig={
  ...Object.fromEntries(UNI_ROSTER.map(id=>[id,[...UNI_RIG[id],DB[id].hc,1]])),
  roc:[99,91,130,89,121,107,123,101,'#73423f',1],
  sak:[51,93,82,85,65,103,119,76,'#33514a',-1],
  yui:[80,88,117,86,104,102,119,90,'#e5793f',1],
  nat:[59,94,93,81,81,106,126,79,'#286086',-1],
  tom:[82,92,115,82,109,102,122,89,'#dfac72',1],
  fum:[100,85,132,81,122,99,121,103,'#bba6c9',1],
  mik:[83,98,119,102,101,118,131,89,'#ef89a8',1],
  yun:[87,105,124,107,106,122,135,92,'#edb573',1],
  lil:[51,100,94,92,75,114,131,82,'#bc8ad7',-1],
  sor:[92,101,132,100,113,120,131,98,'#8ba8ed',1],
  rin:[92,94,129,89,114,107,124,96,'#803959',1],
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
function chibiExpression(g,id,view,mood,look=null){
  // Les six portraits de la série de Takamine ont déjà une expression de jeu.
  if(mood==='joy'||(mood==='play'&&!look&&CLUB.takamine.ids.includes(id)))return;
  const [lx,ly,rx,ry,mx,my,chin,axis,hair,facing]=look?.rig||chibiRig[id],p=look||DB[id];
  const [path,oval]=chibiInk(g),tilt=Math.atan2(ry-ly,rx-lx);
  const skin=look?.sk||(UNI_ROSTER.includes(id)&&(({sno:'#f7bb99',eri:'#fcd3be',aya:'#f8b99a',sum:'#f8a77c',ior:'#fcb797',jun:'#e99276',fay:'#d98165',ran:'#f49c7d',fuk:'#ffc0a1'})[id]||p.sk))||({roc:'#e8a076',nat:'#ea9b7d',rin:'#ee9d77',tin:'#f39c79',fif:'#f9ae83',nao:'#db8063',lou:'#f6ae86',oce:'#f7b28d',pau:'#fbc1a5'})[id]||'#ffddce';
  const shadow=({roc:'#b85b40',nat:'#be5b48',rin:'#c56552',tin:'#e06e57',nao:'#b74f4d',fif:'#e27959',lou:'#e47c5d',oce:'#e17e60',pau:'#e89479'})[id]||'#f09a91';
  const sad=mood==='sad'||mood==='shock',hurt=mood==='hurt',strike=mood==='shot',ready=mood==='focus',blink=mood==='blink',side=view==='side';
  const ink='#341e35',dark=shade(p.ey,-.64);
  // Fond de teint en dégradé, à l'intérieur des joues et des franges.
  function blush(x,y,w,h,color,soft=.72){
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(w,h);
    const b=g.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,color);b.addColorStop(soft,color);b.addColorStop(1,color+'00');
    oval(0,0,1,1,b);g.restore()
  }
  blush(mx,my-1,15,Math.min(13.5,chin-my+1),skin,.83);
  const mountain=!look&&(CLUB.takamine.ids.includes(id)||UNI_ROSTER.includes(id));
  for(const [x,y] of [[lx,ly],[rx,ry]])blush(x,y+1,mountain?17.5:16,mountain?10.3:8,skin,.84);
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
  const loose=['long','bob','wavy'].includes(p.hs),band=['kae','mae','lou','oce','nat'].includes(id);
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
    const c=({nat:'#fff7de',kae:'#bc3642',mae:'#f8effd',lou:'#ffd466',oce:'#ffda7c'})[id];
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
  const inMatch=!job&&!!S,goal=inMatch&&!projecting&&S.state==='goal';
  const won=goal&&p.team!==S.next,down=!!(p.down||p.stun>0),slide=p.sl>0&&!goal;
  const time=job?(p.practice||MG).t:goal?3-S.msgT:inMatch?matchRules.length-S.t:0;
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
  const wind=RM||a||goal||slide||down?0:job?((p.practice||MG).P===p&&(p.practice||MG).charging?(p.practice||MG).charge:0):
    p.human&&p.team===0&&S.ball.owner===p?charge:0;
  const intent=inMatch?(S.ball.owner===p||S.sp?.taker===p||Math.hypot(S.ball.x-p.x,S.ball.y-p.y)<62):job&&(p.practice||MG).P===p&&(p.practice||MG).charging;
  const stride=goal||RM||down||slide?0:Math.min(1,Math.hypot(p.vx,p.vy)/156);
  const phase=p.ph||0,seed=(p.look?p.look.i+1:DB[p.id]?.num||0)*1.79+p.team*1.11;
  const blink=!RM&&(time+seed+8)%4.4<.094;
  const loss=gkp(p)?'shock':p.role==='def'?'hurt':'sad';
  const lapse=performance.now()-(p.rattle||-2000),miss=inMatch&&!goal&&!projecting&&lapse<970&&!intent;
  const mood=won?'joy':goal?loss:miss?(p.id==='suz'&&lapse<300?'joy':lapse<620?'shock':'sad'):down&&!slide?'hurt':shot||header||volley?'shot':
    job&&time<p.reactUntil?p.reaction:job&&p.st==='flee'?'shock':
    intent||slide||stride>.94?'focus':blink?'blink':p.costume==='hood'?'focus':
    job&&(p.small||p.costume==='seller'||p.costume==='guest')&&(time+seed)%4<1.6?'joy':'play';
  const kick=a&&!header?Math.sin(Math.PI*Math.pow(Math.max(0,1-a.left/a.span),.64))*(shot?1:.73):0;
  const cheer=won&&!RM?Math.max(0,Math.sin(time*(p.id==='tin'?15:p.id==='rin'?10:8.6)+seed*.5))**2:0;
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
  const sk=({rin:'#ed986e',nao:'#ce795a',tin:'#ee926c',fif:'#f8a673',lou:'#f7b487',oce:'#f8ac86'})[p.id]||p.sk;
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
  if(won&&p===S.scorer&&!RM){
    const t=pose.time;
    if(p.id==='tin'||p.id==='sor')g.rotate(Math.sin(t*15)*.21);
    else if(p.id==='rin'||p.id==='mik'){g.translate(Math.sin(t*10)*3,0);g.rotate(Math.sin(t*10)*.17)}
    else if(p.id==='suz'||p.id==='yun')g.translate(0,-cheer*3.4);
    else if(p.id==='nao'||p.id==='lil')g.rotate(Math.sin(t*6)*.12);
  }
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
    const swing=-run*s;
    const early=!job&&!goal&&!projecting&&p.id==='suz'&&pose.mood==='joy'&&performance.now()-p.rattle<300;
    const up=early?1:!won?0:RM?.94:p.id==='rin'?.56+s*Math.sin(pose.time*10)*.43:
      ['suz','emi','yun'].includes(p.id)?(s===1?1.12:.17):
      ['lil','nao','rei'].includes(p.id)?.47+cheer*.16:
      ['tin','sor'].includes(p.id)?.68:1;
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
    const scaleH=(job?24:18.85)/160;
    const angle=Math.atan2(rig[3]-rig[1],rig[2]-rig[0])*facing;
    g.translate(side?.53:0,-6.02+droop*.4-motion*.15);
    g.rotate((side?.02:0)-angle*(rear?0:.74)+motion*.034+droop*.19+air*(header?.23:-.12)-kick*.1+cheer*.09);
    g.scale(facing*scaleH*(side?.957:1),scaleH);
    g.translate(-axis-(view==='front'?rig[4]-axis:0)*.62,-chin);
    for(const l of locks){
      const sway=RM?0:((l.x<axis?1:-1)*(.081*motion-.052*cheer)+facing*(.065*drive*stride-.073*air-.044*kick));
      g.save();g.translate(l.x,l.y);g.rotate(sway);g.drawImage(pitchTexture(l.piece,pixels*(job?42:31)),-l.x,-l.y,160,160);g.restore()
    }
    g.drawImage(pitchTexture(head,pixels*(job?42:31)),0,0,160,160)
  }else{
    const motion=RM?0:Math.sin(phase*2-.8)*stride;
    g.translate(side?.53:0,-6.02+droop*.4-motion*.15);
    g.rotate((side?.02:0)+motion*.034+droop*.19+air*(header?.23:-.12)-kick*.1+cheer*.09);
    drawExtraHead(g,p,view,mood,job?(p.small?26:24):18.85,pixels*(p.small?1.35:1.65))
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
  if(k>=1||S.shootout)return;
  const side=effect.x>W/2?-1:1,x=NET.on?(effect.x>W/2?W+70:-70):clamp(effect.x+side*74,58,W-58),y=clamp(effect.y-34,57,H-55);
  const pop=RM?1:.8+.48*Math.sin(Math.min(1,k*2.4)*Math.PI/2)-k*.25;
  const size=(NET.on?39:73)*pop;
  cx.save();cx.globalAlpha=Math.min(1,4.6*(1-k));cx.strokeStyle='#b8f5ff';cx.lineWidth=3;
  cx.beginPath();cx.arc(x,y,NET.on?19:13+(RM?24:k*46),0,Math.PI*2);cx.stroke();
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
  cx.font=NET.on?'italic 900 12px sans-serif':'italic 900 20px "Russo One",sans-serif';cx.textAlign='center';cx.textBaseline='middle';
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
    aerialSkill(h)&&!b.owner&&canHead(b)&&assisted&&headAvailable(h,b)?
      (queued?'TÊTE DURE · PRÊTE':defensiveHead(h,b)?'DÉGAGER · TIR':'TÊTE DURE · TIR'):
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
  cx.fillStyle='rgba(0,0,0,.4)';cx.fillRect(x-12,y+23,24,3);cx.fillStyle=h.stam>.25?'#7fd3ff':'#ff5a3c';cx.fillRect(x-12,y+23,24*h.stam,3);if(limitOf(h)<.96){cx.fillStyle='#ffe29f';cx.fillRect(x-12+24*limitOf(h),y+22,1,5)}}
function comboHud(){
  if(S.state!=='play'||S.freeze>0)return;
  const text=[S.combo?'×'+S.combo:'',S.fire>0?'EN FEU':''].filter(Boolean).join('   ');
  if(text)ribbon(text,85,-15,157);
}
let projecting=false;
function rememberPlay(now){
 if(!cfg.replays||RM||S.shootout||!running||S.paused)return;
 if(S.state!=='play'||S.freeze>0){
   if(S.state!=='goal'){S.film=[];S.reel=null;S.skipFilm=false;S.finisher=null}
   return;
 }
 if(!S.film||S.reel){S.film=[];S.reel=null;S.skipFilm=false}
 if(now-(S.film.at(-1)?.t??-100)<32)return;
 const b=S.ball;
 const players=S.P.map(p=>({id:p.id,x:p.x,y:p.y,fx:p.fx,fy:p.fy,ph:p.ph,sl:p.sl,stun:p.stun,vx:p.vx,vy:p.vy,airAnim:p.airAnim,airGesture:p.airGesture,foot:footActions.get(p)?{...footActions.get(p)}:null}));
 S.film.push({t:now,players,ball:{x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,fire:b.fire,glow:b.glow,finish:b.finish}});
 while(S.film.length>34||now-S.film[0].t>1040)S.film.shift();
}
function replayFrame(now,s){
 if(!cfg.replays||RM||S.state!=='goal'||S.skipFilm||S.msgT<=1.53||S.shootout||!(S.film?.length>3))return false;
 if(!S.reel){
   const b=S.ball,tail=S.film.at(-1),tally=S.score[0]+S.score[1],sc=S.scorer;
   const best=b.glow||b.fire||b.deflected||b.finish||tail.ball.finish||tail.ball.glow||
      (sc&&Math.abs(goalX(sc.team)-sc.x)>226)||tally===1||S.t<18;
   if(!best||now-tail.t>340){S.skipFilm=true;return false}
   const edge=S.next?W:0,back=S.film.findLast?.(f=>Math.abs(f.ball.x-edge)>27)||tail;
   const to={...tail.ball,x:edge+(S.next?6:-6),y:clamp(b.y,GT+3,GB-3),z:clamp(b.z,0,FRAME_HEIGHT)};
   const dt=Math.max(18,now-tail.t);
   S.reel=[...S.film,{t:tail.t+dt,players:tail.players,ball:to}];
   S.finisher=SIGNATURE[sc?.id]&&(back.ball.glow||tail.ball.glow||b.glow)?SIGNATURE[sc.id]:null;
 }
 const list=S.reel,k=clamp((3-S.msgT)/1.42,0,1),t=list[0].t+(list.at(-1).t-list[0].t)*k;
 const j=Math.max(1,list.findIndex(q=>q.t>=t)),a=list[j-1],z=list[j];
 const mix=(l,r)=>l+(r-l)*clamp((t-a.t)/(z.t-a.t||1),0,1);
 const lerp=(l,r)=>({...l,x:mix(l.x,r.x),y:mix(l.y,r.y)});
 const b=lerp(a.ball,z.ball);b.z=mix(a.ball.z,z.ball.z);
 const zoom=1.28+.32*(k*k*(3-2*k)),w=(W+2*PX)/zoom,h=(H+2*PY)/zoom;
 const x=clamp(b.x*.71+(S.next?W:0)*.29,w/2-PX,W+PX-w/2),y=clamp(b.y-b.z*.46,h/2-PY,H+PY-h/2);
 cx.save();projecting=true;
 try{
  cx.setTransform(s*zoom,0,0,s*zoom,cv.width/2-s*x*zoom,cv.height/2-s*y*zoom);
  cx.drawImage(bg,-PX,-PY,W+2*PX,H+2*PY);
  // Le ralenti garde la météo du match (pluie, vent, nuit).
  Centre.atmosphere(cx,now);drawBallShadow(b);
  const cast=a.players.map((p,i)=>{
    const other=z.players[i],q={...S.P[i],...DB[p.id],...lerp(p,other),ph:mix(p.ph,other.ph),airAnim:mix(p.airAnim,other.airAnim),human:false,kc:0};
    if(q.foot)footActions.set(q,q.foot);return q;
  });
  for(const p of cast.sort((l,r)=>l.y-r.y)){
    const lift=Math.sin(p.airAnim/.26*Math.PI)*(p.airGesture==='header'?18:6);
    cx.save();cx.translate(p.x,p.y-lift);cx.scale(1.65,1.65);drawChar(p);cx.restore();
  }
  drawBall(b,t);
 }finally{projecting=false;cx.restore()}
 ribbon('▶   RALENTI',60,16,134);ribbon('Passer   ·   Espace / toucher',W-107,16,245,'white');
 cx.fillStyle='#ffdd83';cx.fillRect(-PX,H+PY-4,(W+PX*2)*k,4);return true;
}
function skipLocalReplay(e){
 if(!running||S?.state!=='goal'||S.paused||benchOpen()||!S.reel||S.skipFilm||S.msgT<=1.53)return;
 e.preventDefault();e.stopImmediatePropagation();S.skipFilm=true;charge=0;mouse.down=false;
}
cv.addEventListener('pointerdown',skipLocalReplay,true);
$('tpad').addEventListener('pointerdown',skipLocalReplay,true);
addEventListener('keydown',e=>{if(e.code==='Space')skipLocalReplay(e)},true);
function drawBleachers(now){
 const b=S.ball,t=b.owner?.team??b.shotBy?.team??(b.vx>0?0:1);
 const near=!S.shootout&&Math.abs(goalX(t)-b.x)<196&&Math.abs(b.y-H/2)<162;
 const scored=S.state==='goal',active=scored?1-S.next:near?t:-1;
 if(!RM&&active!==-1){
   cx.save();cx.lineCap='round';
   const colors=CAMPUS[pitchId].stands;
   if(pitchId==='ganbare'){
      shionagiSeats(fieldLevel(),(off,y,a,seated,j)=>{
        if(!seated||a>.67)return;
        const x=W+off;
        const lift=Math.max(0,Math.sin(now*.009+j*.8))*(scored?3.2:1.75);
        cx.strokeStyle=colors[j%3];cx.lineWidth=1.65;
        seg2(x-2.9,y-lift-2,x-1,y+1);seg2(x+2.9,y-lift-2,x+1,y+1);
        cx.fillStyle='#372036';cx.beginPath();cx.arc(x,y-lift,2.52,0,7);cx.fill()
      });
   }else for(const side of [0,1]){
    for(let i=0;i<42;i++){

     const x=side?W+55+(i%4)*9:-55-(i%4)*9,y=146+(i*37%254);
     const lift=Math.max(0,Math.sin(now*.009+i*.55))*(scored?5:3);
     cx.strokeStyle=colors[i%3];cx.lineWidth=2.5;
     seg2(x-3,y-lift-2,x,y);seg2(x+3,y-lift-2,x,y);
     cx.fillStyle='#342645';cx.beginPath();cx.arc(x,y-lift,2.7,0,7);cx.fill();
    }
   }
   cx.restore();
 }
 for(const i of [0,1]){
  const bench=S.benches?.[i]?.length?S.benches[i]:S.support?.[i];if(!bench?.length)continue;
  const wave=active===i,base=i?W-128:128;
  cx.save();cx.fillStyle='#111e3ce0';cx.beginPath();cx.roundRect(base-53,H+2,106,25,6);cx.fill();
  cx.fillStyle=TEAM[i].col;cx.fillRect(base-48,H+24,96,2);
  const n=Math.min(3,bench.length);
  for(let j=0;j<n;j++){
    const p=bench[j],mood=wave?'joy':scored?'shock':'play',tile=chibiHead(p.id,'front',mood);
    const x=base+(j-(n-1)/2)*29,y=H+16-(wave&&!RM?3*Math.abs(Math.sin(now*.009+j)):0);
    if(tile){
      cx.fillStyle=TEAM[i].col;cx.fillRect(x-6,y+5,12,4);
      for(const lock of chibiParts.get(p.id)?.locks||[])cx.drawImage(lock.piece,x-12,y-13,24,24);
      cx.drawImage(tile,x-12,y-13,24,24)
    }
  }
  cx.restore();
 }
}
function draw(now){
  if(pkMatch()){drawChatter(now);pkDraw(cx,S.sp.pk,TEAM,S.shootout,S.shootout?.sc||S.score);return}
  const s=scale*dpr;cx.setTransform(1,0,0,1,0,0);
  let sx=0,sy=0;if(S.shake>0&&!RM){sx=(Math.random()-.5)*10*S.shake;sy=(Math.random()-.5)*10*S.shake}
  if(!bg||bg.width!==cv.width||bg.height!==cv.height)buildBg();
  cx.fillStyle='#1a2442';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(bg,sx*s,sy*s);
  cx.setTransform(s,0,0,s,(PX+sx)*s,(PY+sy)*s);
  const b=S.ball,h=hum();S.airLab=null;
  drawChatter(now);
  rememberPlay(now);
  if(replayFrame(now,s))return;
  drawBleachers(now);
  Centre.atmosphere(cx,now);
  if(!isManaging()&&!S.shootout&&running&&S.state==='play'&&S.freeze<=0)drawAirCue(h,b);
  if(S.state==='goal'&&(RM||Math.floor(now/180)%2===0)){cx.fillStyle='rgba(230,30,30,.82)';cx.fillRect(S.next===1?W:-28,GT,28,GH)}
  if(running&&charge>0&&(b.owner===h||dist(h,b)<60)&&S.state==='play'){const a=Math.atan2(mouse.y-b.y,mouse.x-b.x),L=40+charge*190;
    cx.setLineDash([7,7]);cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=2.5;seg2(b.x,b.y,b.x+Math.cos(a)*L,b.y+Math.sin(a)*L);cx.setLineDash([])}
  if(!isManaging()&&typeof drawTouchCue==='function')drawTouchCue();
  if(charge>0){cx.strokeStyle=charge>.85?'#ff5a3c':'#ffd23f';cx.lineWidth=3.5;cx.beginPath();cx.arc(h.x,h.y,25,-Math.PI/2,-Math.PI/2+Math.PI*2*charge);cx.stroke()}
  for(const p of S.P)if(p.boost>0){cx.fillStyle=`rgba(255,226,70,${.18+.12*Math.sin(now/90)})`;cx.beginPath();cx.ellipse(p.x,p.y+3,17,12,0,0,7);cx.fill()}
  cx.save();
  S.fx=S.fx.filter(f=>now-f.t<450);for(const f of S.fx){const k=1-(now-f.t)/450;cx.globalAlpha=k;cx.fillStyle=f.color||'#ffe246';star(f.x,f.y,f.r*(.6+k))}
  cx.restore();
  drawBallShadow(b);
  if(!isManaging()&&!NET.on&&running&&S.state==='play')drawRuns(h);
  drawRings();
  for(const o of [...S.P].sort((a,c)=>a.y-c.y)){
    if((o===S.aiSprint.runner||o===S.aiSprint0.runner)&&!RM&&S.state==='play'&&!busy(o)){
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
  if(!isManaging()&&!S.shootout&&running&&S.state!=='goal')marker(h,now);
  if(rDown&&now-rDown>300&&running){cx.strokeStyle='#7fd3ff';cx.lineWidth=3.5;cx.beginPath();cx.arc(h.x,h.y,25,0,7);cx.stroke()}
  S.tx=S.tx.filter(t=>now-t.b<1100);
  if(S.state==='play'){comboHud();drawSkills(now);drawCut(now);drawFrameHit(now);drawHeader(now)}
  if(S.state==='set')drawSet(now);drawBall(b,now);
  if(!NET.on&&S.slowLeft>0&&S.state==='play'){
    cx.save();cx.textAlign='right';cx.textBaseline='top';cx.font='800 16px Inter,sans-serif';
    cx.lineWidth=4;cx.strokeStyle='#102136';cx.fillStyle='#a7ecff';cx.strokeText('RALENTI',W-12,9);cx.fillText('RALENTI',W-12,9);cx.restore();
  }
  cx.textAlign='center';cx.textBaseline='middle';
  if(S.state==='goal'){const word='BUUUT !',n=RM?word.length:Math.min(word.length,Math.floor((3-S.msgT)*12)+1),r=rnd(Math.floor(S.score[0]*7+S.score[1]*13+3));
    for(let i=0;i<26;i++){const x=r()*W,y=r()*H,tw=.5+.5*Math.sin(now/120+i);cx.fillStyle=`rgba(255,255,255,${tw})`;star(x,y,4+r()*5)}
    signatureFinish(now);
    drawScorer(now);cx.textAlign='center';cx.textBaseline='middle';cx.save();cx.translate(W/2,H*.24);cx.transform(1,0,-.2,1,0,0);cx.font='italic 900 88px "M PLUS Rounded 1c","Russo One",Impact,sans-serif';cx.lineJoin='round';
    const txt=word.slice(0,n);cx.lineWidth=12;cx.strokeStyle='#1b1b1b';cx.strokeText(txt,0,0);cx.fillStyle='#fff';cx.fillText(txt,0,0);cx.restore();
    cx.font='600 22px Inter,sans-serif';cx.lineWidth=5;cx.strokeStyle='rgba(0,0,0,.5)';cx.strokeText(S.sub,W/2,H*.24+60);cx.fillStyle=S.sub.includes('combo')||S.sub.includes('enflamm')?'#ffd23f':'#fff';cx.fillText(S.sub,W/2,H*.24+60)}
  else if(running&&S.freeze>0){cx.font='34px "Russo One",sans-serif';cx.lineWidth=6;cx.strokeStyle='rgba(0,0,0,.45)';cx.strokeText("Coup d'envoi",W/2,H/2-100);cx.fillStyle='#fff';cx.fillText("Coup d'envoi",W/2,H/2-100)}
}
function stepMatch(realDt){
  if(realDt<=0)return;
  const b=S.ball,h=hum(),point=!isManaging()&&S.state==='play'&&S.freeze<=0&&assistedReception(h,b);
  if(point&&b.kid!==S.slowKid&&b.vz<0&&canHead(b)&&point.time<.21&&dist(h,point)<74){
    S.slowKid=b.kid;
    S.slowLeft=Math.max(S.slowLeft,.52);
  }
  const scale=(S.state==='play'&&S.slowLeft>0&&!NET.on?.46:1)*(isManaging()&&S.state!=='goal'?S.manager.speed:1);
  S.slowLeft=Math.max(0,S.slowLeft-realDt);
  const steps=Math.ceil(realDt*scale*120);
  for(let i=0;i<steps&&running&&!S.paused;i++)update(realDt*scale/steps,realDt/steps)
  if(running&&!S.paused)updateChatter(realDt);
}
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;const tch=typeof touchLayout==='function';if(tch)touchLayout();if(S&&!$('stadium').hidden){if(tch&&TM)touchSync();if(NET.role==='guest'){if(running){guestStep(dt);if(running&&!S.paused)updateChatter(dt)}}else if(running&&!S.paused)stepMatch(dt);if(NET.role==='host')netHostTick();updateMatchAudio();clock();refreshBenchClock(ts);draw(ts)}else if(!$('home').hidden||!$('squad').hidden){updateMatchAudio()}requestAnimationFrame(loop)}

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
