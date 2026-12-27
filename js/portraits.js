// ---------- portraits anime ----------
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function starP(g,x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,l=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)}g.closePath();g.fill()}
function bust(g,d,team,ex){
  const T=TEAM[team||0],sk=d.sk,hc=d.hc,hl=shade(hc,.55),hd=shade(hc,-.28),ey=d.ey,hs=d.hs;
  const jer=d.gk?(team?'#ffd23f':'#9b5cff'):T.col,jdk=d.gk?(team?'#b8900f':'#5b2fb0'):T.dk;
  g.save();g.lineJoin='round';g.lineCap='round';
  const P=(...pts)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
  g.fillStyle=hd;
  if(hs==='long'||hs==='wavy'){g.beginPath();g.moveTo(32,46);g.bezierCurveTo(21,80,23,104,29,118);g.lineTo(91,118);g.bezierCurveTo(97,104,99,80,88,46);g.closePath();g.fill();
    if(hs==='wavy')for(let i=0;i<6;i++){g.beginPath();g.arc(32+i*11.2,116,6.5,0,7);g.fill()}}
  if(hs==='bob'){g.beginPath();g.moveTo(33,46);g.bezierCurveTo(27,70,29,86,36,90);g.lineTo(84,90);g.bezierCurveTo(91,86,93,70,87,46);g.closePath();g.fill()}
  if(hs==='twin')for(const s of[-1,1]){g.beginPath();g.moveTo(60+s*22,34);g.bezierCurveTo(60+s*52,42,60+s*54,86,60+s*40,116);g.bezierCurveTo(60+s*44,88,60+s*38,60,60+s*20,46);g.closePath();g.fill()}
  if(hs==='pony'){g.beginPath();g.moveTo(72,28);g.bezierCurveTo(106,32,106,72,96,104);g.bezierCurveTo(94,78,88,52,68,40);g.closePath();g.fill()}
  if(hs==='side'){g.beginPath();g.moveTo(38,36);g.bezierCurveTo(10,52,14,92,28,112);g.bezierCurveTo(26,88,28,62,44,48);g.closePath();g.fill()}
  if(hs==='braid')for(let i=0;i<6;i++){g.beginPath();g.ellipse(82+i*1.5,72+i*8,5.6-i*.3,4.6,0,0,7);g.fill()}
  if(hs==='buns')for(const s of[-1,1]){g.beginPath();g.arc(60+s*19,23,10.5,0,7);g.fill()}
  if(hs==='short'){g.beginPath();g.moveTo(34,46);g.bezierCurveTo(31,64,34,74,38,78);g.lineTo(82,78);g.bezierCurveTo(86,74,89,64,86,46);g.closePath();g.fill()}
  // maillot
  g.fillStyle=jer;g.beginPath();g.moveTo(10,124);g.bezierCurveTo(14,100,32,94,46,92);g.lineTo(74,92);g.bezierCurveTo(88,94,106,100,110,124);g.closePath();g.fill();
  g.fillStyle=jdk;g.beginPath();g.moveTo(10,124);g.bezierCurveTo(13,108,20,100,28,97);g.lineTo(31,124);g.closePath();g.fill();g.beginPath();g.moveTo(110,124);g.bezierCurveTo(107,108,100,100,92,97);g.lineTo(89,124);g.closePath();g.fill();
  g.fillStyle=shade(sk,-.16);P(53,76,67,76,68,94,52,94);
  g.fillStyle=shade(sk,-.06);P(48,92,60,106,72,92);
  g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(46,91);g.lineTo(60,107);g.lineTo(74,91);g.stroke();
  g.fillStyle='#fff';g.font='800 13px "M PLUS Rounded 1c",Inter,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(d.num,84,117);
  g.fillStyle='#ffd23f';starP(g,37,112,4.5);
  // visage
  g.fillStyle=sk;g.beginPath();g.moveTo(37,52);g.bezierCurveTo(37,72,48,84,60,85);g.bezierCurveTo(72,84,83,72,83,52);g.bezierCurveTo(83,28,37,28,37,52);g.fill();
  g.fillStyle='rgba(255,110,150,.32)';g.beginPath();g.ellipse(45,72,7,3.6,0,0,7);g.ellipse(75,72,7,3.6,0,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1;for(const s of[-1,1])for(let i=0;i<3;i++){const x=60+s*(13+i*2.5);g.beginPath();g.moveTo(x,70.5);g.lineTo(x-1.2,73.5);g.stroke()}
  for(const s of[-1,1]){const x=60+s*11.5,y=63;
    if(ex==='joy'){g.strokeStyle='#2a1a1e';g.lineWidth=3;g.beginPath();g.moveTo(x-6.5,y+2);g.quadraticCurveTo(x,y-7,x+6.5,y+2);g.stroke();continue}
    const gr=g.createLinearGradient(0,y-8,0,y+9);gr.addColorStop(0,shade(ey,-.55));gr.addColorStop(.55,ey);gr.addColorStop(1,shade(ey,.55));
    g.fillStyle=gr;g.beginPath();g.ellipse(x,y+1,6.4,8.3,0,0,7);g.fill();
    g.fillStyle=shade(ey,-.7);g.beginPath();g.ellipse(x,y+2,2.8,3.9,0,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.ellipse(x-s*2.2,y-2.6,2.5,3,0,0,7);g.fill();g.beginPath();g.arc(x+s*2.1,y+4.5,1.2,0,7);g.fill();
    g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x+s*.8,y-4.5,.9,0,7);g.fill();
    g.strokeStyle='#2a1a1e';g.lineWidth=3;g.beginPath();g.moveTo(x-7.6,y-4);g.quadraticCurveTo(x,y-10.8,x+7.6,y-4.4);g.stroke();
    g.lineWidth=2;g.beginPath();g.moveTo(x+s*7.4,y-4.4);g.lineTo(x+s*9.6,y-6.6);g.stroke();
    g.lineWidth=1;g.beginPath();g.moveTo(x-3.6,y+9.6);g.quadraticCurveTo(x,y+10.8,x+3.6,y+9.6);g.stroke()}
  if(ex==='joy'){g.fillStyle='#9a2f3a';g.beginPath();g.moveTo(53.5,75);g.quadraticCurveTo(60,73.5,66.5,75);g.quadraticCurveTo(65.5,84,60,84.5);g.quadraticCurveTo(54.5,84,53.5,75);g.fill();g.fillStyle='#ff8a9a';g.beginPath();g.ellipse(60,81.6,3.4,1.8,0,0,7);g.fill()}
  else{g.strokeStyle='#a0404a';g.lineWidth=1.7;g.beginPath();g.moveTo(56,77.5);g.quadraticCurveTo(58,79.5,60,77.8);g.quadraticCurveTo(62,79.5,64,77.5);g.stroke()}
  // frange et mèches
  g.fillStyle=hc;g.beginPath();g.moveTo(35,58);g.bezierCurveTo(29,20,91,20,85,58);
  for(const[x,y]of[[80,44],[76,55],[70,40],[64,53],[58,39],[52,52],[46,41],[42,55],[38,46],[35,58]])g.lineTo(x,y);g.closePath();g.fill();
  for(const s of[-1,1]){g.beginPath();g.moveTo(60+s*23,42);g.quadraticCurveTo(60+s*27.5,66,60+s*(hs==='short'?24:25),hs==='short'?74:88);g.lineTo(60+s*20,hs==='short'?68:80);g.quadraticCurveTo(60+s*21,62,60+s*18,48);g.closePath();g.fill()}
  if(d.str){g.fillStyle=d.str;g.beginPath();g.moveTo(57,26);g.quadraticCurveTo(51,34,52,52);g.lineTo(58,39);g.quadraticCurveTo(61,31,64,27);g.closePath();g.fill()}
  g.strokeStyle=hl;g.globalAlpha=.85;g.lineWidth=3.2;g.beginPath();g.arc(60,46,19,Math.PI*1.15,Math.PI*1.42);g.stroke();g.beginPath();g.arc(60,46,19,Math.PI*1.55,Math.PI*1.82);g.stroke();g.globalAlpha=1;
  if(hs==='twin'){g.fillStyle=d.ac;for(const s of[-1,1]){g.beginPath();g.arc(60+s*23,37,3.4,0,7);g.fill()}}
  g.fillStyle=d.ac;g.strokeStyle=d.ac;
  if(d.acc==='ribbon'){P(80,34,92,26,91,40);P(80,34,70,26,71,40);g.fillStyle=shade(d.ac[0]==='#'&&d.ac.length===7?d.ac:'#ffffff',-.2);g.beginPath();g.arc(80.5,34,3,0,7);g.fill()}
  if(d.acc==='star')starP(g,80,35,6.5);
  if(d.acc==='flower'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;g.beginPath();g.arc(80+Math.cos(a)*3.6,36+Math.sin(a)*3.6,3,0,7);g.fill()}g.fillStyle='#ffd23f';g.beginPath();g.arc(80,36,2.2,0,7);g.fill()}
  if(d.acc==='band'){g.lineWidth=4.5;g.beginPath();g.arc(60,52,25,Math.PI*1.12,Math.PI*1.88);g.stroke()}
  if(d.acc==='clip'){g.save();g.translate(41,42);g.rotate(-.5);g.fillRect(-5,-1.4,10,2.8);g.fillRect(-4,3,10,2.8);g.restore()}
  g.restore()}
const portraitData = {
 ...Object.fromEntries(UNI_ROSTER.map(id=>[id,'img/portraits/'+id+'.webp'])),
"mik": "img/portraits/mik.webp",
"yun": "img/portraits/yun.webp",
"lil": "img/portraits/lil.webp",
"sor": "img/portraits/sor.webp",
"rin":"img/portraits/rin.webp",
"kae": "img/portraits/kae.webp",
"roc": "img/portraits/roc.webp",
"sak": "img/portraits/sak.webp",
"yui": "img/portraits/yui.webp",
"nat": "img/portraits/nat.webp",
"tom": "img/portraits/tom.webp",
"fum": "img/portraits/fum.webp",
"nin": "img/portraits/nin.webp",
"chl": "img/portraits/chl.webp",
"aka": "img/portraits/aka.webp",
"emi": "img/portraits/emi.webp",
"ros": "img/portraits/ros.webp",
"mae": "img/portraits/mae.webp",
"jad": "img/portraits/jad.webp",
"ine": "img/portraits/ine.webp",
"han": "img/portraits/han.webp",
"lou": "img/portraits/lou.webp",
"zoe": "img/portraits/zoe.webp",
"mei": "img/portraits/mei.webp",
"cla": "img/portraits/cla.webp",
"pau": "img/portraits/pau.webp",
"suz": "img/portraits/suz.webp",
"tin": "img/portraits/tin.webp",
"nao": "img/portraits/nao.webp",
"shi": "img/portraits/shi.webp",
"oce": "img/portraits/oce.webp",
"rei": "img/portraits/rei.webp",
"mar": "img/portraits/mar.webp",
"yuk": "img/portraits/yuk.webp",
"lea": "img/portraits/lea.webp",
"fif": "img/portraits/fif.webp",
"lea-joy": "img/portraits/lea-joy.webp",
"fif-joy": "img/portraits/fif-joy.webp"
};
const miniFaceData = {
 ...Object.fromEntries(UNI_ROSTER.map(id=>[id,'img/visages/'+id+'.webp'])),
"mik": "img/visages/mik.webp",
"yun": "img/visages/yun.webp",
"lil": "img/visages/lil.webp",
"sor": "img/visages/sor.webp",
"rin":"img/visages/rin.webp",
"kae": "img/visages/kae.webp",
"roc": "img/visages/roc.webp",
"sak": "img/visages/sak.webp",
"yui": "img/visages/yui.webp",
"nat": "img/visages/nat.webp",
"tom": "img/visages/tom.webp",
"fum": "img/visages/fum.webp",
"nin": "img/visages/nin.webp",
"chl": "img/visages/chl.webp",
"aka": "img/visages/aka.webp",
"emi": "img/visages/emi.webp",
"ros": "img/visages/ros.webp",
"mae": "img/visages/mae.webp",
"jad": "img/visages/jad.webp",
"ine": "img/visages/ine.webp",
"han": "img/visages/han.webp",
"lou": "img/visages/lou.webp",
"zoe": "img/visages/zoe.webp",
"mei": "img/visages/mei.webp",
"cla": "img/visages/cla.webp",
"pau": "img/visages/pau.webp",
"suz": "img/visages/suz.webp",
"tin": "img/visages/tin.webp",
"nao": "img/visages/nao.webp",
"shi": "img/visages/shi.webp",
"oce": "img/visages/oce.webp",
"rei": "img/visages/rei.webp",
"mar": "img/visages/mar.webp",
"yuk": "img/visages/yuk.webp",
"lea": "img/visages/lea.webp",
"fif": "img/visages/fif.webp"
};
const headArt=new Map();
function headImage(id){
  if(!headArt.has(id)){
    const img=new Image();
    img.src=miniFaceData[id];
    headArt.set(id,img);
  }
  return headArt.get(id);
}
// Décoder les portraits indépendamment de la première apparition en match.
for(const id of Object.keys(chibiRig))headImage(id);
const portraitArt = new Map(Object.entries(portraitData).map(([id, data]) => {
  const img = new Image();
  img.addEventListener('load', () => {
    document.querySelectorAll(`canvas[data-p="${id}"]`).forEach(canvas => {
      paintP(canvas, id);
    });
  });
  img.src = data;
  return [id, img];
}));
const PC={};
function pimg(id,team,ex){
  const variant = ex === 'joy' ? portraitArt.get(id + '-joy') : null;
  if (variant?.naturalWidth) return variant;
  const portrait = portraitArt.get(id);
  if (portrait?.naturalWidth) return portrait;
  const k=id+(team||0)+(ex||'');if(!PC[k]){const c=document.createElement('canvas');c.width=c.height=240;const g=c.getContext('2d');g.scale(2,2);bust(g,DB[id],team,ex);PC[k]=c}return PC[k]}
function paintP(canvas, id) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  const portrait = pimg(id, 0);
  if (!portrait.naturalWidth) {
    const size = Math.min(canvas.width, canvas.height);
    context.drawImage(portrait, (canvas.width - size) / 2, canvas.height - size, size, size);
    return;
  }

  const size = portrait.naturalWidth;
  const cropWidth = size * Math.min(1, width / height);
  const cropHeight = size * Math.min(1, height / width);
  const top = (size - cropHeight) * 0.14;
  context.imageSmoothingQuality = 'high';
  context.drawImage(portrait, (size - cropWidth) / 2, top,
    cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
}
const cardPortraitResize = new ResizeObserver(entries => {
  for (const { target } of entries) {
    paintP(target, target.dataset.p);
  }
});
const grade=v=>v>=10?'S':v>=9?'A':v>=8?'B':v>=7?'C':v>=6?'D':v>=5?'E':v>=4?'F':'G';
const GC={S:'#f2b705',A:'#ff8a2a',B:'#ff5fa2',C:'#5cc23a',D:'#2fb8c9',E:'#b06ad8',F:'#4a9be0',G:'#9a98b4'};
function cut(p,txt){S.cut={id:p.id,team:p.team,n:p.n,txt,t:performance.now()}}
function drawCut(now){
  if(S.cut&&now-S.cut.t>900)S.cut=null;
  if(S.state!=='play'||S.freeze>0)return;
  const fx=S.skillFx.at(-1),q=S.tx.at(-1),u=S.cut;
  const text=fx?.s.on==='duelAir'?'Kana Roc   ·   Tête dure':u?u.txt+'   ·   '+u.n:q&&now-q.b<830&&!q.t.startsWith('Une-deux')?q.t:fx?fx.p.n.split(' ')[0]+'   ·   '+fx.s.n:'';
  if(text)ribbon(text,W/2,-15,350,u?'#ffe599':'#f1f8ff');
}
function signatureFinish(now){
  const sc=S.scorer,sig=S.finisher||(S.ball.glow&&SIGNATURE[sc?.id]);
  if(!sc||!sig)return;
  const x0=RM?0:-310*Math.max(0,1-(S.reel&&!S.skipFilm?1.53-S.msgT:3-S.msgT)*5);
  cx.save();cx.translate(x0,H*.57);cx.beginPath();cx.moveTo(-PX,5);cx.lineTo(291,-18);cx.lineTo(233,86);cx.lineTo(-PX,105);cx.closePath();
  cx.fillStyle=sig.edge;cx.fill();cx.lineWidth=6;cx.strokeStyle=sig.hot;cx.stroke();cx.clip();
  const img=pimg(sc.id,sc.team,'joy'),eyeLine={yun:182,nin:120,emi:96};
  cx.drawImage(img,-PX-21,-(eyeLine[sc.id]||130),400,400);
  cx.fillStyle='#1a1944d9';cx.fillRect(-PX,61,370,50);cx.font='italic 900 19px sans-serif';cx.fillStyle=sig.core;
  cx.textAlign='left';cx.textBaseline='middle';cx.fillText(sig.label.toUpperCase(),-PX+23,77,265);cx.restore();
}
function drawScorer(now){const sc=S.scorer;if(!sc)return;const t=3-S.msgT;if(t<.2)return;
  const k=Math.min(1,(t-.2)/.45),e=RM?1:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2),sz=250,x=W-sz-20+(1-e)*(sz+80),y=H-sz-14+(RM?0:Math.sin(t*5)*4);
  cx.save();cx.translate(x+sz/2,y+sz/2);
  if(!RM)cx.rotate(t*.6);for(let i=0;i<14;i++){cx.fillStyle=i%2?'rgba(255,255,255,.55)':TEAM[sc.team].col;cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,sz*.62,i*Math.PI/7,(i+1)*Math.PI/7);cx.closePath();cx.globalAlpha=.55*k;cx.fill()}
  cx.restore();cx.globalAlpha=1;
  cx.save();cx.beginPath();cx.arc(x+sz/2,y+sz/2,sz*.44,0,7);cx.fillStyle='#fff';cx.fill();cx.lineWidth=6;cx.strokeStyle=TEAM[sc.team].col;cx.stroke();cx.clip();
  cx.fillStyle='#bfe6ff';cx.fillRect(x,y,sz,sz);cx.drawImage(pimg(sc.id,sc.team,'joy'),x+8,y+10,sz-16,sz-16);cx.restore();
  for(let i=0;i<6;i++){const a=now/300+i,r=sz*.5;cx.fillStyle='#fff';star(x+sz/2+Math.cos(a)*r,y+sz/2+Math.sin(a)*r*.8,5+2*Math.sin(now/100+i))}
  cx.font='800 20px "M PLUS Rounded 1c",Inter,sans-serif';cx.textAlign='center';cx.textBaseline='middle';const nw=cx.measureText(sc.n).width+28;
  {const T=TEAM[sc.team],light=lum(T.col)>200;cx.fillStyle=T.col;cx.beginPath();cx.roundRect(x+sz/2-nw/2,y+sz-30,nw,30,15);cx.fill();if(light){cx.lineWidth=2.5;cx.strokeStyle=T.dk;cx.stroke()}cx.fillStyle=light?T.dk:'#fff';cx.fillText(sc.n,x+sz/2,y+sz-15)}
  if(t>.6){const line=`« ${sc.line} »`;cx.font='700 17px "M PLUS Rounded 1c",Inter,sans-serif';const lw=Math.min(300,cx.measureText(line).width+26),bx=x-lw-6,by=y+60;
    cx.fillStyle='#fff';cx.beginPath();cx.roundRect(bx,by,lw,40,14);cx.fill();cx.beginPath();cx.moveTo(bx+lw-4,by+12);cx.lineTo(bx+lw+16,by+20);cx.lineTo(bx+lw-4,by+28);cx.fill();
    cx.fillStyle='#3b3f55';cx.fillText(line,bx+lw/2,by+20,lw-16)}}
