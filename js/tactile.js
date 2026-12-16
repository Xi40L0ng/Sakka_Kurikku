// ---------- téléphone et tablette : plein écran paysage, joystick, boutons, visée assistée ----------
const TOUCH=matchMedia('(pointer: coarse)').matches;
let TM=false;
const stick={id:null,ox:0,oy:0,x:0,y:0};
const tAct={kind:null,held:false,until:0};
const STICK_R=58;
const tz=$('tZone'),tBase=$('tBase'),tKnob=$('tKnob');
function stickDraw(){
  tBase.style.transform=`translate(${stick.ox-STICK_R}px,${stick.oy-STICK_R}px)`;
  tKnob.style.transform=`translate(${stick.ox+stick.x*STICK_R-26}px,${stick.oy+stick.y*STICK_R-26}px)`;
}
function stickAt(e){
  const r=$('tpad').getBoundingClientRect();let dx=e.clientX-r.left-stick.ox,dy=e.clientY-r.top-stick.oy;
  const m=Math.hypot(dx,dy);
  if(m>STICK_R){stick.ox+=dx/m*(m-STICK_R);stick.oy+=dy/m*(m-STICK_R);dx=dx/m*STICK_R;dy=dy/m*STICK_R}
  stick.x=dx/STICK_R;stick.y=dy/STICK_R;stickDraw();
}
tz.addEventListener('pointerdown',e=>{
  if(stick.id!=null)return;const r=$('tpad').getBoundingClientRect();
  stick.id=e.pointerId;stick.ox=e.clientX-r.left;stick.oy=e.clientY-r.top;stick.x=stick.y=0;
  $('tpad').classList.add('stick');stickDraw();try{tz.setPointerCapture(e.pointerId)}catch(err){}e.preventDefault();
});
tz.addEventListener('pointermove',e=>{if(e.pointerId===stick.id){stickAt(e);e.preventDefault()}});
const stickUp=e=>{if(e.pointerId!==stick.id)return;stick.id=null;stick.x=stick.y=0;$('tpad').classList.remove('stick')};
['pointerup','pointercancel','lostpointercapture'].forEach(t=>tz.addEventListener(t,stickUp));
function tButton(id,down,upFn){
  const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(err){}el.classList.add('on');down()});
  const end=e=>{if(!el.classList.contains('on'))return;el.classList.remove('on');upFn&&upFn(e.type==='pointerup')};
  ['pointerup','pointercancel'].forEach(t=>el.addEventListener(t,end));
  el.addEventListener('contextmenu',e=>e.preventDefault());
}
tButton('tShot',()=>{if(!running)return;tAct.kind='shot';tAct.held=true;mouse.down=true;charge=0},
  ok=>{tAct.held=false;tAct.until=performance.now()+700;if(mouse.down){mouse.down=false;shootReq=running&&ok?'touch':false;if(!shootReq)charge=0}});
tButton('tPass',()=>{tAct.kind='pass';tAct.held=true;rDown=performance.now()},
  ()=>{tAct.held=false;tAct.until=performance.now()+700;relP()});
tButton('tSlide',()=>{if(!running)return;tAct.kind='slide';tAct.held=false;tAct.until=performance.now()+180;slideReq=true});
tButton('tSw',()=>manualSwitch());
// Ce que la joueuse vise : le joystick dit où aller ; pendant un tir, le but ; pendant une passe, la direction du pouce.
function touchSync(){
  if(pkMatch()||!S||!running||benchOpen())return;
  const h=hum();if(!h)return;
  const b=S.ball,now=performance.now(),m=Math.min(1,Math.hypot(stick.x,stick.y)),on=m>.18,dx=on?stick.x/m:0,dy=on?stick.y/m:0;
  tSprint=m>.93;
  const act=tAct.held||now<tAct.until?tAct.kind:null,goalY=sy=>H/2+clamp(sy,-1,1)*((GB-GT)/2-10);
  if(S.state==='set'&&S.sp){
    if(S.sp.team===0){if(act==='pass'){mouse.x=h.x+(on?dx:1)*230;mouse.y=h.y+(on?dy:0)*230}else{mouse.x=W;mouse.y=goalY(stick.y)}}
    else{mouse.x=0;mouse.y=H/2+clamp(stick.y,-1,1)*70}
    return;
  }
  if(act==='shot'){
    if(on&&dx<-.55){mouse.x=h.x+dx*220;mouse.y=h.y+dy*220}
    else{mouse.x=W-2;mouse.y=goalY(on?dy*1.2:0)}
  }else if(act==='pass'){mouse.x=h.x+(on?dx:1)*230;mouse.y=h.y+(on?dy:0)*230}
  else if(act==='slide'&&!on){mouse.x=b.x;mouse.y=b.y}
  else if(on){mouse.x=h.x+dx*(50+100*m);mouse.y=h.y+dy*(50+100*m)}
  else{mouse.x=h.x;mouse.y=h.y}
  mouse.x=clamp(mouse.x,-PX,W+PX);mouse.y=clamp(mouse.y,-PY,H+PY);
}
// La coéquipière qui recevra la passe, entourée pendant que Passe est maintenu.
function drawTouchCue(){
  if(!TM||!running||!S||S.state==='goal')return;
  const h=hum();if(!h)return;
  if(tAct.held&&tAct.kind==='pass'){const[m]=mateAt(h);if(m){cx.strokeStyle='rgba(120,220,255,.95)';cx.lineWidth=3;cx.setLineDash([6,5]);cx.beginPath();cx.arc(m.x,m.y,22,0,7);cx.stroke();cx.setLineDash([])}}
}
function touchLayout(){
  document.documentElement.classList.toggle('pkLive',!!pkMatch());
  const want=TOUCH&&!$('stadium').hidden;
  if(want!==TM){TM=want;document.documentElement.classList.toggle('tm',TM);resize()}
  document.documentElement.classList.toggle('tplay',TM&&running&&!pkMatch()&&!isManaging()&&!benchOpen()&&!S?.paused&&S?.state!=='goal');
}
function goFull(){
  if(!TOUCH)return;const d=document.documentElement;
  try{const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?.();
    Promise.resolve(p).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(e){}
}
function leaveFull(){try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}
const portraitQ=matchMedia('(orientation: portrait)');
portraitQ.addEventListener?.('change',()=>{if(TM&&portraitQ.matches&&running&&!NET.on&&S&&!S.paused)togglePause()});
$('kick').addEventListener('click',goFull);
$('again').addEventListener('click',goFull);
$('mpJoin').addEventListener('click',goFull);
$('mpCreate').addEventListener('click',goFull);
