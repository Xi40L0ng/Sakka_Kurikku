// ---------- input ----------
function resize(){let w=wrap.clientWidth;if(!w)return;dpr=Math.min(2,devicePixelRatio||1);scale=w/(W+PX*2);
  if(typeof TM!=='undefined'&&TM){const hh=wrap.clientHeight;if(hh)scale=Math.min(scale,hh/(H+PY*2));w=(W+PX*2)*scale;cv.style.width=w+'px'}else cv.style.width='';
  const cw=Math.round(w*dpr),ch=Math.round((H+PY*2)*scale*dpr);
  cv.style.height=(H+PY*2)*scale+"px";
  if(cw!==cv.width||ch!==cv.height){cv.width=cw;cv.height=ch;bg=null;if(S&&!$('stadium').hidden)draw(performance.now())}}
const ro=new ResizeObserver(resize);ro.observe(wrap);
const toW=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/scale-PX,y:(e.clientY-r.top)/scale-PY}};
cv.addEventListener('pointerdown',e=>{if(pkMatch()){pkPointer(e,S.sp.pk,true);return}if(isManaging())return;if(TM&&e.pointerType!=='mouse')return;const p=toW(e);mouse.x=p.x;mouse.y=p.y;
  if(e.pointerType==='mouse'){if(e.button===2)rDown=performance.now();else if(e.button===0){mouse.down=true;charge=0}}else if(aimTouch==null)aimTouch=e.pointerId;
  try{cv.setPointerCapture(e.pointerId)}catch(err){}e.preventDefault()});
cv.addEventListener('pointermove',e=>{if(pkMatch()){pkPointer(e,S.sp.pk);return}if(isManaging())return;if(e.pointerType==='mouse'||e.pointerId===aimTouch){const p=toW(e);mouse.x=p.x;mouse.y=p.y}});
const relP=()=>{if(!rDown)return;if(containUsed){containUsed=false;rDown=0;return}const k=performance.now()-rDown>300?'lob':'pass';rDown=0;if(running)passReq=k};
const up=e=>{if(isManaging()||pkMatch())return;if(e.pointerType==='mouse'){if(e.button===0&&mouse.down){mouse.down=false;shootReq=running}if(e.button===2)relP()}else if(e.pointerId===aimTouch)aimTouch=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(running&&k==='t'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();Centre.shortcut();return}if(running&&(k==='b'||k==='escape'||k==='p')){
    if(!e.repeat){if(benchOpen())closeBench();else if(k==='b'&&!S.shootout)openBench();else if(!NET.on)togglePause()}
    return;
  }
  if(k==='m'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.matches?.('input:not([type=range]),textarea,[contenteditable=true]')){toggleSound();return}
  if(running&&(benchOpen()||S.paused))return;
  if(pkMatch()&&!isManaging()){if(!e.target?.matches?.('button:focus-visible'))pkKeys(e,S.sp.pk);return}
  if(running&&isManaging()){if(k==='v'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)advanceCoachSpeed();return}
  keys[k]=true;
  if(running&&['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='tab'&&running&&!S.paused&&S.state==='play'&&S.ball.owner!==hum()){
    e.preventDefault();if(!e.repeat)manualSwitch();
  }
  if(k==='e'&&running&&!e.repeat)rDown=performance.now();
  if(k===' '&&running)slideReq=true;

  });
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==='e')relP()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(running&&!S.paused)togglePause()});
function togglePause(){if(!running||!$('mercy').hidden||NET.on)return;openBench()}

const CLUB_AUDIO={"bank":"audio/bank.mp3"};

// Les sons courts sont indexés en secondes dans le même enregistrement stéréo.
// Chaque marge de boucle contient l'autre extrémité pour les décodeurs MP3 sans gapless.
const SOUND_MARKS={"terrace": [0.128, 15.6], "ole": [15.984, 5.7610625], "la": [22.001062, 5.735875], "echo": [27.992938, 5.11], "drum": [33.358938, 1.0], "hands": [34.614938, 0.68], "rise": [35.550938, 1.11], "groan": [36.916938, 2.16], "ovation": [39.332937, 2.42], "roar": [42.008938, 4.23], "dusk": [46.494937, 11.32], "bird": [58.070937, 1.59], "reply": [59.916938, 1.59], "training": [61.762937, 2.43]};
const clubTracks={};
const atmRand=rnd((Date.now()%2147483645)+1);
const soundRange=(a,b)=>a+(b-a)*atmRand();
const ambiencePresets={
 yukimori:{room:.16,tempo:.482,first:'echo',tune:.97},
 minatoya:{room:.27,tempo:.339,first:'ole',tune:1.09},
 hagane:{room:.38,tempo:.394,first:'la',tune:.95},
 takamine:{room:.29,tempo:.467,first:'echo',tune:1.02},
 ganbare:{room:.14,tempo:.431,first:'ole',tune:1.04},
 shimokita:{room:.23,tempo:.364,first:'echo',tune:1.08},
 gourmandes:{room:.12,tempo:.496,first:'la',tune:1.11},
 orages:{room:.67,tempo:.411,first:'ole',tune:.92}
};
const QUIET=.0001;
function volumeRatio(k){
 const n=Number(cfg[k]);return (Number.isFinite(n)?clamp(n,0,100):80)/80
}
function mixSlider(output,level,ramp=.065){
 if(output._aim!=null&&Math.abs(output._aim-level)<.005&&!!level===!!output._aim)return;
 output._aim=level;
 output.gain.setTargetAtTime(level,AC.currentTime,ramp)
}
function updateSliders(){
 if(!mix)return;
 mixSlider(mix.score,volumeRatio('musicVol'),.035);
 mixSlider(mix.effects,.89*volumeRatio('fxVol'),.035);
 mixSlider(mix.ambience,volumeRatio('standsVol'),.035)
}
function readStands(path){
 if(location.protocol!=='file:')return fetch(path).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()});
 // La banque contient de courts extraits synchronisés. On conserve ici le même
 // AudioBuffer pour la spatialisation et les départs précis dans le public.
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  el.src='audio/tribunes-local.js';
  el.onload=()=>{
   const base64=el.bank;el.remove();delete el.bank;
   try{resolve(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)).buffer)}catch(e){reject(e)}
  };
  el.onerror=()=>{el.remove();reject(new Error('Tribunes indisponibles'))};
  document.head.appendChild(el)
 })
}
function prepareClubAudio(){
 for(const [key,data] of Object.entries(CLUB_AUDIO)){
   const song=clubTracks[key]={buffer:null};
   readStands(data).then(b=>AC.decodeAudioData(b)).then(buffer=>{
     song.buffer=buffer;
     if(key==='bank')song.shift=clamp((buffer.duration-64.320937)*.5,0,.044);
     updateMatchAudio()
   }).catch(()=>{song.failed=true})
 }
}
function soundMark(name){
 const data=clubTracks.bank;
 if(!data?.buffer)return null;
 const [start,duration]=SOUND_MARKS[name];return [data.buffer,start+data.shift,duration];
}
function bed(key,output,level,ease=.18){
 let track=mix.beds[key];
 if(!track){
   if(level<=0)return;
   const data=soundMark(key);
   if(!data)return;
   const [buffer,at,len]=data,trim=AC.createGain(),src=AC.createBufferSource();
   src.buffer=buffer;src.loop=true;src.loopStart=at;src.loopEnd=at+len;
   trim.gain.value=0;src.connect(trim).connect(output);
   src.start(AC.currentTime,at+len*atmRand());
   track=mix.beds[key]={src,trim};
 }
 mixSlider(track.trim,level,ease)
}
function spot(key,level,pan=0,rate=1,delay=0,group='play'){
 const cue=soundMark(key);
 if(!cue||!mix||document.hidden||muted)return;
 const [buffer,start,duration]=cue,t=AC.currentTime+delay+.007;
 const src=AC.createBufferSource(),trim=AC.createGain();
 const output=group==='home'?mix.field:group==='outro'?mix.ambience:mix.stands;
 src.buffer=buffer;src.playbackRate.value=rate;
 trim.gain.value=level;
 const dst=audioPan(output,pan);
 src.connect(trim).connect(dst);
 const job={src,trim,group,key};
 mix.plays.add(job);
 src.onended=()=>{
   mix?.plays.delete(job);src.disconnect();trim.disconnect();if(dst!==output)dst.disconnect()
 };
 src.start(t,start,duration);
}
function releaseSounds(when,ease=.032){
 const now=AC.currentTime;
 for(const j of mix.plays){
   const end=now+ease*5+.005;
   if((!j.stopping||end<j.stopping)&&when(j)){
     j.stopping=end;j.trim.gain.setTargetAtTime(0,now,ease);
     j.src.stop(end)
   }
 }
}
function ac(){
 if(!AC){
   try{
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    AC=new Context();
    const master=AC.createGain(),effects=AC.createGain(),stands=AC.createGain(),score=AC.createGain();
    const ambience=AC.createGain(),field=AC.createGain(),seats=AC.createGain(),hall=AC.createGain();
    const compressor=AC.createDynamicsCompressor();
    compressor.threshold.value=-12;compressor.knee.value=12;compressor.ratio.value=5;
    compressor.attack.value=.004;compressor.release.value=.15;
    master.gain.value=muted||document.hidden?0:.78;
    score.gain.value=volumeRatio('musicVol');effects.gain.value=.89*volumeRatio('fxVol');ambience.gain.value=volumeRatio('standsVol');
    stands.gain.value=field.gain.value=hall.gain.value=0;
    score.connect(master);effects.connect(master);ambience.connect(master);
    seats.connect(stands);stands.connect(ambience);field.connect(ambience);
    for(const [s,vol,p] of [[.072,.26,-.46],[.138,.19,.54],[.203,.082,-.21]]){
     const echo=AC.createDelay(.3),gate=AC.createGain(),filter=AC.createBiquadFilter();
     echo.delayTime.value=s;gate.gain.value=vol;
     filter.type='lowpass';filter.frequency.value=2650;
     stands.connect(echo).connect(filter).connect(gate).connect(audioPan(hall,p));
    }
    hall.connect(ambience);
    master.connect(compressor).connect(AC.destination);
    const noise=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);
    const data=noise.getChannelData(0),random=rnd(29273);
    for(let i=0;i<data.length;i++)data[i]=random()*2-1;
    mix={master,effects,stands,seats,field,hall,ambience,score,noise,live:false,sample:0,
     plays:new Set(),beds:{},stage:'',eventAt:0,finishAt:0,calmUntil:0,chantEnd:0,preview:0,
     lastCue:new Map(),runners:[null,null],sprintAt:[0,0]};
    mix.positions=Array.from({length:9},(_,i)=>audioPan(effects,(i-4)*.17));
    prepareClubAudio();
    AC.addEventListener('statechange',updateMatchAudio);
   }catch(error){AC=null;mix=null;return}
 }
 if(AC.state==='suspended'||AC.state==='interrupted')AC.resume().catch(()=>{});
}
function audioPan(output,pan){
  if(!pan||!AC.createStereoPanner)return output;
  const node=AC.createStereoPanner();
  node.pan.value=pan;node.connect(output);
  return node;
}

function envelope(gain,start,duration,level,attack){
  gain.setValueAtTime(QUIET,start);
  gain.exponentialRampToValueAtTime(Math.max(QUIET*2,level),start+attack);
  gain.exponentialRampToValueAtTime(QUIET,start+duration);
}
function tone(output,start,duration,type,from,to,level,attack=.007,lowpass=0){
  const source=AC.createOscillator(),gain=AC.createGain();
  source.type=type;
  source.frequency.setValueAtTime(from,start);
  source.frequency.exponentialRampToValueAtTime(to,start+duration);
  source.connect(gain);
  if(lowpass){
    const filter=AC.createBiquadFilter();
    filter.type='lowpass';filter.frequency.value=lowpass;filter.Q.value=.5;
    gain.connect(filter).connect(output);
  }else gain.connect(output);
  envelope(gain.gain,start,duration,level,attack);
  source.start(start);source.stop(start+duration+.01);
}
function texture(output,start,duration,from,to,q,level,attack=.008){
  const source=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
  source.buffer=mix.noise;
  filter.type='bandpass';filter.Q.value=q;
  filter.frequency.setValueAtTime(from,start);
  filter.frequency.exponentialRampToValueAtTime(to,start+duration);
  source.connect(filter).connect(gain).connect(output);
  envelope(gain.gain,start,duration,level,attack);
  const offset=(mix.sample++*.173)%(mix.noise.duration-duration-.012);
  source.start(start,offset,duration+.01);
}
function whistle(output,start,long=false){
  const duration=long?.29:.135;
  tone(output,start,duration*1.4,'sine',2230,2055,.137,.013);
  tone(output,start+.008,duration*.86,'sine',2960,2610,.047,.015);
  texture(output,start+.01,duration*.78,2700,2300,2.1,.084,.013);
}
function sfx(kind,x=W/2,force=1){
  netEv('s',[kind,x,force],1);if(MIR)x=W-x;
  if(!mix||AC.state!=='running'||muted)return;
  const t=AC.currentTime+.006;
  const prior=mix.lastCue.get(kind)??-Infinity;
  if(t-prior<.042)return;
  mix.lastCue.set(kind,t);
  terraceEvent(kind,x,force);
  const out=mix.positions[Math.round(clamp(x/W,0,1)*8)];
  const note=(type,from,to,time,level,delay=0)=>tone(out,t+delay,time,type,from,to,level*force);
  const noise=(from,to,q,time,level,delay=0,attack=.006)=>texture(out,t+delay,time,from,to,q,level*force,attack);
  switch(kind){
    case 'pass':
      note('sine',138,68,.087,.23);
      noise(1220,670,.76,.062,.33);
      break;
    case 'lob':
      note('triangle',167,83,.109,.19);
      noise(870,1760,.85,.132,.29,0,.014);
      break;
    case 'shot':
      note('sine',147,49,.16,.47);
      note('triangle',349,110,.074,.11);
      noise(1680,580,.68,.107,.52);
      noise(650,1740,.92,.17,.22,.025,.025);
      break;
    case 'header':
      note('sine',209,102,.134,.33);
      note('triangle',448,261,.08,.14);
      noise(792,465,1.3,.085,.38);
      break;
    case 'slide':
      noise(1560,490,.84,.19,.22,0,.027);
      break;
    case 'tackle':
      note('triangle',115,43,.16,.33);
      noise(2050,595,.71,.16,.49);
      noise(537,307,.85,.13,.26,.037);
      break;
    case 'save':
      note('sine',123,61,.111,.27);
      noise(570,296,.71,.118,.41);
      noise(1270,602,.96,.064,.26,.012);
      note('triangle',195,118,.14,.118,.043);
      noise(2590,1063,1,.142,.27,.021,.004);
      break;
    case 'block':
      note('triangle',216,88,.10,.26);
      noise(1100,476,.78,.10,.37);
      break;
    case 'bounce':
      note('sine',152,78,.061,.17);
      noise(1240,670,.8,.046,.16);
      break;
    case 'fire':
      noise(690,3000,1.18,.21,.23,0,.027);
      note('sine',350,886,.15,.13,.023);
      break;
    case 'sprint':
      noise(500,2820,.76,.24,.31,0,.058);
      noise(1700,690,.82,.16,.18,.098,.027);
      break;
    case 'post':
    case 'bar': {
      const base=kind==='post'?733:516;
      note('sine',base,base*.991,.87,.338);
      note('sine',base*1.613,base*1.60,.58,.164);
      note('triangle',base*2.39,base*2.37,.19,.10);
      noise(2900,930,1.4,.052,.42);
      break;
    }
    case 'whistle':
      whistle(out,t,true);
      break;
    case 'skill':
      note('sine',660,990,.18,.16);
      note('triangle',990,1320,.14,.08,.06);
      break;
    case 'footstep':
      note('sine',112,53,.086,.10);
      noise(960,570,.92,.075,.09,0,.009);
      break;
    case 'pick-up':
      note('triangle',212,94,.12,.19);
      noise(720,440,.85,.105,.17);
      break;
    case 'menu':
      note('sine',390,530,.105,.07);
      note('triangle',570,620,.07,.034,.032);
      break;
    case 'final':
      whistle(out,t);
      whistle(out,t+.23);
      whistle(out,t+.47,true);
      break;
  }
}

// Les chants et les percussions suivent l'action sans utiliser le hasard de la simulation.
function nextKop(now,profile){
 Centre.terrace(now);
 const calls=['ole','la','echo'];
 const n=mix.call;
 let name=n===0?profile.first:calls[(calls.indexOf(mix.lastCall)+1+(atmRand()<.44?1:0))%3];
 mix.lastCall=name;mix.call++;
 const side=pitchId==='ganbare'?soundRange(.59,.87):(mix.side*=-1);
 const pace=profile.tempo*soundRange(.975,1.035);
 const rate=soundRange(.96,1.035)*(.61+.39*profile.tune);
 const rhythm=[[0,2,3,6,8,10,11],[0,1,2,5,6,9,10],[0,2,4,5,8,9,10]][n%3];
 const beatOnly=n%4===2;
 if(!beatOnly)spot(name,.46,side*.37,rate,0,'kop');
 const hand=beatOnly?.18:.12;
 for(const i of rhythm){
   const start=Math.max(0,i*pace+soundRange(-.017,.017));
   if(i%4===0||i===6)spot('drum',i===0?.37:.265,side*.25,profile.tune*soundRange(.93,1.04),start,'kop');
   if(i>0||beatOnly)spot('hands',hand*soundRange(.87,1.13),pitchId==='ganbare'?.16:-.48*side,soundRange(.9,1.15),start+.035,'kop')
 }
 mix.chantEnd=now+(beatOnly?11*pace:SOUND_MARKS[name][1]/rate);
 mix.nextCall=mix.chantEnd+soundRange(6.6,13)
}
function terraceEvent(kind,x,force=1){
 const now=AC.currentTime;
 if(kind==='final'&&mix.live){
   spot('ovation',.51,.02,.94,.33,'outro');return
 }
 if(!running||!S||S.paused||S.ended||S.state==='goal'||!mix.live||document.hidden)return;
 const side=clamp(x/W-.5,-.5,.5);
 if(kind==='shot'||kind==='header'){
   if(now<mix.eventAt||now<mix.finishAt||kind==='header'&&Math.abs(side)<.16)return;
   mix.eventAt=now+.58;
   spot('rise',kind==='shot'?clamp(.24*force,.14,.35):.20,side,soundRange(.93,1.13),.075,'breath');
 }else if(kind==='post'||kind==='bar'||kind==='save'){
   const frame=kind!=='save';
   if(now<mix.finishAt-(frame?.56:0))return;
   mix.finishAt=now+(frame?1.14:.93);
   releaseSounds(j=>j.group==='breath'||j.group==='play'||j.group==='kop',.11);
   mix.nextCall=Math.max(mix.nextCall,now+3.45);mix.calmUntil=now+1.23;
   spot(frame?'groan':'ovation',frame?.45:.365,side*.68,soundRange(.91,1.12),frame?.113:.145);
   if(frame)spot('hands',.105,-side,.86,1.13);
 }else if(kind==='tackle'&&force>=.9&&now>mix.eventAt&&now>mix.finishAt&&atmRand()<.29){
   mix.eventAt=now+1.45;
   spot('hands',.142,side,.9,.13,'breath');spot('hands',.096,side,.97,.45,'breath')
 }
}
function celebrate(mine,penalty=false){
 if(!mix||AC.state!=='running'||muted||document.hidden||(!pkLab&&(!running||S?.paused)))return;
 const t=AC.currentTime;
 if(t<(mix.scoredAt??-1)+.52)return;
 mix.scoredAt=t;mix.finishAt=t+1.31;mix.chantEnd=t;
 mix.calmUntil=t+(penalty?1.39:3.64);
 mix.nextCall=mix.calmUntil+soundRange(2.4,5);
 releaseSounds(j=>j.group!=='home'&&j.group!=='outro',.047);
 const side=mine?-.21:.25;
 spot('roar',penalty?.48:mine?.61:.56,side,soundRange(.96,1.09)*(penalty?1.22:1),.067,'goal');
 if(!penalty){
   spot('drum',.47,side*.71,.86,.053,'goal');
   spot('ovation',.143,-side*1.6,soundRange(.98,1.1),.78,'goal')
 }
 if(mine){
   const out=mix.positions[3];
   const notes=penalty?[659.25,987.77]:[392,493.88,587.33,783.99];
   notes.forEach((f,i)=>{
     const at=t+.18+i*.122;
     const beat=i===notes.length-1;
     const duration=beat?.56:.26;
     for(const [harm,vol] of [[1,.174],[2,.074],[3,.023],[.5,.067]]){
       const osc=AC.createOscillator(),v=AC.createGain(),p=v.gain;
       osc.frequency.value=f*harm;
       osc.connect(v).connect(out);
       p.setValueAtTime(.0001,at);p.linearRampToValueAtTime(vol,at+.009);
       p.exponentialRampToValueAtTime(vol*.68,at+.078);
       p.exponentialRampToValueAtTime(.0001,at+duration);
       osc.start(at);osc.stop(at+duration+.01)
     }
   })
 }
}
function sfxGoal(mine){
 netEv('g',[MIR?!!mine:!mine]);
 celebrate(mine,!!S?.shootout)
}
function startScene(scene,now){
 const prev=mix.stage;
 mix.stage=scene;mix.live=scene==='match';mix.runners=[null,null];mix.hush=false;
 releaseSounds(j=>j.group!=='outro'||scene!=='rest'||muted||document.hidden);
 if(scene==='match'||scene==='test'){
   const profile=ambiencePresets[pitchId]||ambiencePresets.ganbare;
   mixSlider(mix.hall,profile.room);
   mix.call=0;mix.side=atmRand()<.5?1:-1;mix.nextCall=now+(scene==='test'?.38:2.26);
   mix.calmUntil=mix.chantEnd=mix.finishAt=mix.eventAt=0;mix.scoredAt=-10;
   if(prev!=='paused'&&scene==='match'&&S?.freeze>0)spot('ovation',.27,pitchId==='ganbare'?.24:-.28,1.05,.17,'kop')
 }
 if(scene==='field'||scene==='tunnel'){
   mix.nextBird=now+(scene==='tunnel'?.70:prev==='tunnel'?soundRange(5.4,8.5):1.47);
   mix.nextPractice=now+2.46;mix.birdSide=1
 }
}
function updateMatchAudio(){
 if(!mix||AC.state!=='running')return;
 const now=AC.currentTime,audible=!muted&&!document.hidden;
 const home=!$('home').hidden&&homeAudio,phase=$('home').dataset.phase;
 const campus=home&&['entrance','field','visit','pickup'].includes(phase);
 const menu=home||!$('squad').hidden,preGame=!$('intro').hidden;
 const live=running&&S&&!S.ended;
 if(mix.preview&&(now>=mix.preview||!audible||!campus||$('soundPanel').hidden))endAudition();
 const scene=!audible?'silent':live?(S.paused?'paused':'match'):mix.preview||pkLab?'test':campus?(phase==='entrance'?'tunnel':'field'):preGame?'intro':menu?'menu':'rest';
 if(scene!==mix.stage)startScene(scene,now);
 const field=scene==='field',tunnel=scene==='tunnel',test=scene==='test';
 const intro=scene==='intro';
 FM.update(scene);
 const inMatch=mix.live||test;
 Centre.weatherAudio(inMatch&&!test&&audible&&!S?.paused);
 mixSlider(mix.field,field?1:tunnel?.52:0,.14);
 bed('dusk',mix.field,(field||tunnel)?.205:0,.42);
 if((field||tunnel)&&clubTracks.bank?.buffer){
   if(mix.nextBird<=now){
     const dir=mix.birdSide*=-1;
     spot(atmRand()<.55?'bird':'reply',tunnel?.127:.157,dir*soundRange(.32,.68),soundRange(.87,1.16),0,'home');
     mix.nextBird=now+soundRange(7.7,16)
   }
   if(mix.nextPractice<=now&&field){
     spot('training',.37,soundRange(-.44,.55),soundRange(.87,1.16),0,'home');
     if(fieldLevel()>0)spot('hands',fieldLevel()===2?.095:.043,.43,1.1,1.02,'home');
     mix.nextPractice=now+soundRange(6.1,11.3);
   }
 }
 mixSlider(mix.stands,inMatch||intro?1:0,inMatch||intro?.12:.035);
 if(!inMatch){bed('terrace',mix.seats,intro?.224:0,intro?.31:.09);return}
 const profile=ambiencePresets[pitchId]||ambiencePresets.ganbare;
 const pens=!!pkLab||!test&&(S.shootout||S.sp?.type==='pen');
 const b=test?null:S.ball;
 const danger=b?clamp(1-Math.min(b.x,W-b.x)/273,0,1)*clamp(1.38-Math.abs(b.y-H*.5)/(H*.5),0,1):.16;
 const late=!test&&S.t<25&&Math.abs(S.score[0]-S.score[1])<=1;
 const tense=pens&&(pkLab?!pkLab.p?.done:!!S.sp&&!S.sp.pk?.done);
 if(tense&&!mix.hush)releaseSounds(j=>j.group==='kop'||j.group==='goal',.091);
 mix.hush=!!tense;
 const scale=pitchId==='ganbare'?[.85,.94,1.03][fieldLevel()]:pitchId==='minatoya'?1.36:pitchId==='orages'?1.09:1;
 if(!pens&&now>=mix.nextCall&&now>mix.calmUntil&&clubTracks.bank?.buffer)nextKop(now,profile);
 const volume=tense?.097:now<mix.calmUntil?.18:(.368+.237*danger+(late?.067:0))*(mix.chantEnd>now?.70:1);
 bed('terrace',mix.seats,volume*scale,tense?.13:.245);
 if(test)return;
 const runners=S.state==='play'&&S.freeze<=0?[S.humanSprint,S.aiSprint?.runner]:[null,null];
 for(let i=0;i<runners.length;i++){
   const runner=runners[i];
   if(runner&&mix.runners[i]!==runner&&now>=mix.sprintAt[i]){
     sfx('sprint',runner.x,i===0?1:.73);mix.sprintAt[i]=now+.56
   }
   mix.runners[i]=runner
 }
}
document.addEventListener('visibilitychange',()=>{
 if(!mix)return;
 if(!document.hidden&&!muted)ac();
 mixSlider(mix.master,muted||document.hidden?0:.78,.019);
 updateMatchAudio()
});


// Sur mobile, une interruption audio du système peut exiger un nouveau geste.
function resumeStands(){
 if(AC&&!muted&&!document.hidden&&AC.state!=='running')ac()
}
window.addEventListener('pointerdown',resumeStands,{passive:true});
window.addEventListener('keydown',resumeStands);
const TOUCHLINE_LINES={
  ...uniStoryMap(a=>[a[2],a[4],a[5]]),
  roc:['Haut, encore plus haut !','Le premier poteau est à moi !','Même pas mal !','Je saute, tu suis !'],
  sak:['On tient la ligne.','Je prends celle du fond.','On joue simple, les filles.'],
  yui:['Allez, dernier lacet !','Elles ralentissent, on y va !','Encore une montée !'],
  nat:['Tu verras, elles vont craquer.','On se retrouve en haut !','Décale, j’arrive !'],
  tom:['Ça rebondit mal par ici !','On peut encore le faire !','Je suis libre sur l’aile.'],
  fum:['Si je crie, vous baissez la tête !','Surveille le deuxième poteau !','J’ai la cage, monte !'],
  mik:["On rallume les étoiles !","Allez, une passe qui brille !","On a encore de la lumière !","Encouragez-moi, j’aime bien !","La prochaine fait des étincelles."],
  yun:["Donne-la-moi dans l’axe !","La prochaine, je la prends.","Ils vont entendre mon tir.","Un but et ça repart.","Laissez-moi un mètre, ça suffit."],
  lil:["On les attire, puis on change d’aile.","J’ai vu l’espace à droite.","Patience, ça va s’ouvrir.","Deux passes et on sort.","Une à la fois, on a le temps."],
  sor:["Laisse-moi la longueur !","Dans ma course, dans ma course !","Je pars sur l’aile !","Je les fais courir, suis-moi !","Passe devant, je la rattrape."],
  rin:["Un, deux… et je passe !","Tourne, je te suis.","Hé, on joue comme au parc !","Laisse-moi la ruelle !","T’as le rythme, là !"],
  kae:["Je ferme l’axe.","Restez serrées derrière moi.","Personne toute seule en défense.","Je couvre, avancez.","La prochaine, on la récupère ensemble."],
  nin:["Un centre et je m’occupe du reste !","Je me mets au deuxième poteau !","Fais-la monter, pour voir !","Encore un centre, je le sens bien.","Je la veux en l’air !"],
  chl:["Et si on passait de l’autre côté ?","Chut, j’ai une petite idée.","On va leur faire une feinte.","Laisse-les croire que je tire.","Je leur garde une surprise."],
  aka:["Plus qu’un effort, allez !","Encore un aller-retour !","On s’encourage, les filles !","On reprend toutes ensemble !","Ça va repartir, je le sens !"],
  emi:["Ouvre-moi l’angle, je frappe.","Je veux la prochaine au pied.","On y va franchement.","J’ai encore de la force.","Écartez-vous, je tente ma chance."],
  ros:["Je peux la garder une seconde.","Viens me la demander tout près.","Doucement, elle est bien chez moi.","Pas de panique, je protège.","Tourne autour de moi, je te vois."],
  mae:["À gauche, j’ai du champ !","J’accélère dès que tu lèves la tête.","Fais-moi courir !","Je prends l’extérieur.","Je repars, prépare ta passe !"],
  jad:["On se rapproche pour s’aider ?","Je suis là si tu veux ressortir.","Une petite passe et on respire.","On peut construire doucement.","J’ai vu ton appel !"],
  ine:["Mets-la un peu trop haute, pour rire !","Je vais la reprendre sans la laisser tomber.","Et si je la tentais direct ?","Encore une fois, ça va rentrer !","Au premier poteau, je suis là !"],
  han:["On fait un une-deux ?","Je te la rends dans la course.","Reste près de moi, on combine.","Personne ne porte tout le match.","Fais la passe et continue !"],
  lou:["À moi le duel.","Je monte sur elle.","Garde tes jambes, je presse.","On reprend le ballon maintenant.","Tu peux partir, je te couvre."],
  zoe:["Je vois le but d’ici.","Un pas de côté et j’ai l’angle.","On peut tenter de loin.","Attends que ça se dégage.","Je préfère la prendre sans courir."],
  mei:["Je suis encore fraîche !","On leur laisse pas une seconde ?","Je peux revenir, vas-y !","Allez, un dernier effort !","Même pas fatiguée, je repars !"],
  cla:["Faut pas lâcher !","Je peux faire un appel, tu crois ?","Allez, je tente cette fois.","Je suis libre… enfin, je crois !","On va y arriver, même moi j’y crois."],
  pau:["Je dégage si ça chauffe.","Couvrez derrière, j’avance.","On reprend simple.","Ne leur laisse pas la ligne.","Sur moi. Je tiens."],
  suz:["Fais de la place, ça va claquer !","J’ai très envie de tirer.","Même de là, j’essaie !","Le prochain, je le frappe plus fort.","Passe-la-moi avant que je change d’avis !"],
  tin:["Route libre, je démarre !","Qui vient courir avec moi ?","Pousse-la devant, j’y vais !","Encore plus vite, on peut !","Attention, je déboule !"],
  nao:["Prenez votre temps, je suis là.","On respire et on recommence.","J’ai une passe sûre si besoin.","Un ballon à la fois.","On se laisse des solutions."],
  shi:["Je vois tout depuis les cages.","Gardez l’axe, je prends le reste.","Je suis sur ma ligne.","On ressort proprement.","On ne se précipite pas."],
  oce:["Je sors si elle traîne !","Vous pouvez monter, je veille.","N’oubliez pas que je suis derrière !","Je vous la relance vite.","Laissez-moi le ballon haut."],
  rei:["Cherchez l’espace, je relance.","Préparez vos appels devant.","On peut repartir au sol.","Une fois le ballon pris, on accélère.","Je regarde déjà la prochaine passe."],
  mar:["Les cages sont à moi, miaou.","Une balle haute ? J’ai vu pire.","Laissez-la venir jusqu’à mes pattes.","La prochaine, je bondis !","Remettez-la-moi si vous êtes coincées."],
  yuk:["Du calme, je l’ai en vue.","Laissez-les se presser toutes seules.","On garde la tête froide.","Le but n’a pas bougé.","Je suis prête pour la relance."],
  lea:["D’accord, cette fois je la garde !","Je peux jouer court, promis.","Laissez-moi une solution tout près.","Ne vous inquiétez pas… enfin, un peu.","Je me replace. Ça va aller !"],
  fif:["Vous avez vu où sont mes gants ?","Cette fois, je ferme les mains.","Au pire, je repousse !","Je me tiens prête. Les deux mains aussi.","On peut me la rendre au sol, hein !"]
};

// Échanges courts entre deux coéquipières présentes sur la pelouse.
const BANTER=[
 ['cla','nao','Et si je la rate encore ?','Je couvre. Vas-y, Clara !'],
 ['fif','nao','J’ai les mains qui tremblent…','Respire, Fifi. On est là.'],
 ['tin','mei','Tu me suis, Mei ?','Tu parles, je suis déjà devant !'],
 ['suz','cla','Mon père disait toujours de frapper.','Même de là, Suzie ?'],
 ['nao','tin','Tina, attends le signal…','Oups. C’était pas ça ?'],
 ['mei','fif','Fifi, tu nous entends de là-bas ?','Tout le quartier vous entend !'],
 ['sor','yun','Je te la mets où, Yuna ?','Devant. Le reste, je gère.'],
 ['mik','aka','Une étoile filante !','Mika, c’est le ballon !'],
 ['yuk','sor','Un peu de calme, Sora…','Promis. Après ce sprint !'],
 ['lou','mae','On leur fait la tempête ?','Je prends le vent de face !'],
 ['chl','ros','Un gâteau pour la prochaine qui marque ?','Deux si je fais la passe !'],
 ['han','ine','T’as encore faim, Inès ?','Je garde une place pour le but !'],
 ['rei','chl','On avait dit quoi, déjà ?','Pas de miettes en défense !'],
 ['ros','zoe','Tu peux tirer de là ?','Même les yeux fermés. Enfin… un seul.'],
 ['rin','lil','On se la fait comme au parc ?','À trois. Un, deux…'],
 ['lea','rin','On a du monde au bord du terrain !','C’est tout le quartier, Léa !'],
 ['rik','sno','La descente, c’est par où ?','Tu pourrais freiner, pour une fois !'],
 ['man','chi','Tu paries sur moi ?','Sur toi, oui. Sur ton premier tir, non.'],
 ['kir','seo','Seo-yun, tu la veux ?','Oui ! Ici, Kiri !'],
 ['noa','rit','On accélère ?','Tu viens juste d’entrer…'],
 ['roc','fum','T’as pris des pansements ?','Pour toi ? Toute la boîte.'],
 ['yui','nat','Encore une côte après ça ?','Non, juste les escaliers du car !'],
 ['nin','emi','Un peu de douceur sur la passe !','C’était ma passe douce…'],
 ['jad','lil','Tu me fais signe ?','Regarde ma main, comme en répète.']
];
const sideline=$('touchline');
let spoken=null;
const pickLine=arr=>arr[Math.floor(Math.random()*arr.length)];
function makeChatter(){
 return {left:1.9+Math.random()*1.7,bubble:null,used:new Set(),last:null,reply:null,
         exchanges:0,nextExchange:1,turn:0,score:[0,0],restart:null,quiet:0}
}
function startLine(chat,player,text){
 chat.last=player.id;chat.used.add(text);
 const duration=Math.min(4.6,3.2+Math.max(0,text.length-19)*.055);
 chat.bubble={player,text,duration,left:duration};
 chat.left=chat.reply ? .24:6.7+Math.random()*5.6;
}
function chatterPair(chat,allied){
 if(chat.turn<chat.nextExchange||S.t<13||chat.exchanges>=3)return false;
 const options=BANTER.concat(Centre.banter(allied)).filter(([a,b,line,reply])=>a!==chat.last&&!chat.used.has(line)&&!chat.used.has(reply)&&allied.some(p=>p.id===a)&&allied.some(p=>p.id===b));
 if(!options.length)return false;
 const [a,b,line,reply]=pickLine(options.filter(x=>x[4]).length&&Math.random()<.65?options.filter(x=>x[4]):options);
 chat.reply={player:allied.find(p=>p.id===b),text:reply};
 chat.nextExchange=chat.turn+5+Math.floor(Math.random()*3);chat.exchanges++;
 startLine(chat,allied.find(p=>p.id===a),line);return true
}
// Local à chaque écran. L'invitée et l'hôte voient leur propre équipe (camp 0).
function updateChatter(dt){
 const chat=S.chatter;
 if(S.ended||S.shootout||S.t<.15){chat.bubble=chat.reply=null;return}
 if(S.score[0]!==chat.score[0]||S.score[1]!==chat.score[1]){
   chat.restart=S.score[0]>chat.score[0]?'scored':'down';chat.score=[...S.score];
   chat.bubble=chat.reply=null;chat.left=1.5+Math.random()*2.2;
 }
 if(S.state!=='play'||S.freeze>0){chat.bubble=chat.reply=null;return}
 if(benchOpen()||!$('subNotice').hidden||!$('netov').hidden)return;
 const ball=S.ball,now=performance.now();
 // Laisser libre la bande basse lorsque l'action s'en approche.
 const pad=Math.min(104,Math.max(32,48/scale));
 if(ball.y-ball.z>H-pad&&Math.abs(ball.x-W/2)<Math.min(W*.44,273/scale)||
    (S.slowLeft>0&&!NET.on)||S.headMoment&&now-S.headMoment.t<610){
   chat.quiet=.36;return
 }
 if(chat.quiet>0){chat.quiet-=dt;return}
 if(chat.bubble){
   chat.bubble.left-=dt;
   if(chat.bubble.left<=0||!S.P.includes(chat.bubble.player))chat.bubble=null;
   return
 }
 chat.left-=dt;
 if(chat.left>0||S.t<3.6)return;
 if(chat.reply){
   const {player,text}=chat.reply;chat.reply=null;
   if(S.P.includes(player)&&!player.team){startLine(chat,player,text);return}
   chat.left=3;return
 }
 if(S.cut&&now-S.cut.t<650){chat.left=.4;return}
 const allied=S.P.filter(p=>p.team===0&&!busy(p)&&TOUCHLINE_LINES[p.id]);
 if(!allied.length){chat.left=.6;return}
 // Un mot après un but ou une égalisation, en privilégiant la capitaine.
 if(chat.restart){
   const down=chat.restart==='down';chat.restart=null;
   const choices=(down?
    ['On relève la tête !','On repart ensemble, allez !','Un but à la fois, on peut le faire !','Allez, on reste soudées !']:
    ['Quel but !','Allez, on continue comme ça !','Bien joué, les filles !','Encore une comme ça !']).filter(t=>!chat.used.has(t));
   const p=allied.find(p=>p.id!==chat.last&&['nao','aka','lil','chl'].includes(p.id))||pickLine(allied.filter(p=>p.id!==chat.last));
   if(p&&choices.length&&Math.random()<.66){startLine(chat,p,pickLine(choices));return}
 }
 if(chatterPair(chat,allied)){chat.turn++;return}
 const pool=allied.filter(p=>TOUCHLINE_LINES[p.id].some(t=>!chat.used.has(t)));
 if(!pool.length){chat.left=2.2;return}
 const others=pool.filter(p=>p.id!==chat.last);
 const near=others.filter(p=>dist(p,ball)<240);
 const player=pickLine(near.length&&Math.random()<.72?near:others.length?others:pool);
 const lines=TOUCHLINE_LINES[player.id],fresh=lines.filter(t=>!chat.used.has(t));
 const primary=lines[S.score[0]<S.score[1]?3:S.score[0]>S.score[1]?4:0];
 const text=fresh.includes(primary)&&Math.random()<.42?primary:pickLine(fresh);
 chat.turn++;startLine(chat,player,text);
}
function drawChatter(now){
 const chat=S.chatter,b=chat.bubble;
 const visible=b&&running&&!S.ended&&!S.paused&&!S.shootout&&S.state==='play'&&S.freeze<=0&&
  chat.quiet<=0&&$('subNotice').hidden&&!benchOpen()&&$('netov').hidden&&S.P.includes(b.player);
 if(!visible){if(!sideline.hidden)sideline.hidden=true;return}
 if(spoken!==b){
   spoken=b;$('speakerHead').src=miniFaceData[b.player.id];
   $('speakerName').textContent=b.player.n.split(' ')[0];
   $('speakerWords').textContent=b.text;
 }
 if(sideline.hidden)sideline.hidden=false;
 if(!RM&&b.left<.23)sideline.style.opacity=Math.max(0,b.left/.23);
 else if(sideline.style.opacity)sideline.style.removeProperty('opacity');
}

