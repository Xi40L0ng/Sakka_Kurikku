// ---------- input ----------
function resize(){let w=wrap.clientWidth;if(!w)return;dpr=Math.min(2,devicePixelRatio||1);scale=w/(W+PX*2);
  if(typeof TM!=='undefined'&&TM){const hh=wrap.clientHeight;if(hh)scale=Math.min(scale,hh/(H+PY*2));w=(W+PX*2)*scale;cv.style.width=w+'px'}else cv.style.width='';
  cv.width=Math.round(w*dpr);cv.height=Math.round((H+PY*2)*scale*dpr);cv.style.height=(H+PY*2)*scale+'px';bg=null}
const ro=new ResizeObserver(resize);ro.observe(wrap);
const toW=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/scale-PX,y:(e.clientY-r.top)/scale-PY}};
cv.addEventListener('pointerdown',e=>{if(TM&&e.pointerType!=='mouse')return;const p=toW(e);mouse.x=p.x;mouse.y=p.y;
  if(e.pointerType==='mouse'){if(e.button===2)rDown=performance.now();else if(e.button===0){mouse.down=true;charge=0}}else if(aimTouch==null)aimTouch=e.pointerId;
  try{cv.setPointerCapture(e.pointerId)}catch(err){}e.preventDefault()});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pointerId===aimTouch){const p=toW(e);mouse.x=p.x;mouse.y=p.y}});
const relP=()=>{if(!rDown)return;if(containUsed){containUsed=false;rDown=0;return}const k=performance.now()-rDown>300?'lob':'pass';rDown=0;if(running)passReq=k};
const up=e=>{if(e.pointerType==='mouse'){if(e.button===0&&mouse.down){mouse.down=false;shootReq=running}if(e.button===2)relP()}else if(e.pointerId===aimTouch)aimTouch=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;
  if(running&&['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='tab'&&running&&!S.paused&&S.state==='play'&&S.ball.owner!==hum()){
    e.preventDefault();if(!e.repeat)manualSwitch();
  }
  if(k==='e'&&running&&!e.repeat)rDown=performance.now();
  if(k===' '&&running)slideReq=true;
  if((k==='p'||k==='escape')&&running)togglePause();
  if(k==='m'&&!e.repeat)toggleSound()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==='e')relP()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(running&&!S.paused)togglePause()});
function togglePause(){if(!$('mercy').hidden||NET.on)return;S.paused=!S.paused;$('pause').hidden=!S.paused;updateMatchAudio()}

const CLUB_AUDIO={"menu":"audio/menu.mp3","match":"audio/match.mp3"};
const clubTracks={};
function prepareClubAudio(master){
  for(const [key,data] of Object.entries(CLUB_AUDIO)){
    const gain=AC.createGain();
    gain.gain.value=0;
    gain.connect(master);
    const track=clubTracks[key]={gain,buffer:null,source:null,level:0};
    fetch(data).then(r=>r.arrayBuffer()).then(bytes=>AC.decodeAudioData(bytes)).then(buffer=>{
      track.buffer=buffer;
      updateMatchAudio();
    }).catch(()=>{});
  }
}
function setClubTrack(key,level){
  const track=clubTracks[key];
  if(!track?.buffer)return;
  if(level>0&&!track.source){
    const src=AC.createBufferSource();
    src.buffer=track.buffer;src.loop=true;src.connect(track.gain);src.start();
    track.source=src;
  }
  if(Math.abs(level-track.level)<.012)return;
  track.level=level;
  const gain=track.gain.gain,now=AC.currentTime;
  gain.setTargetAtTime(level,now,.095);
}
const QUIET=.0001;
function ac(){
  if(!AC){
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      AC=new Context();
      const master=AC.createGain(),effects=AC.createGain(),stands=AC.createGain(),crowd=AC.createGain();
      const compressor=AC.createDynamicsCompressor();
      compressor.threshold.value=-16;compressor.ratio.value=4;compressor.attack.value=.007;compressor.release.value=.18;
      master.gain.value=muted?0:.78;effects.gain.value=.89;stands.gain.value=0;crowd.gain.value=.48;
      effects.connect(master);stands.connect(master);crowd.connect(stands);
      for(const [seconds,level] of [[.078,.22],[.136,.13]]){
        const delay=AC.createDelay(.2),echo=AC.createGain(),filter=AC.createBiquadFilter();
        delay.delayTime.value=seconds;echo.gain.value=level;
        filter.type='lowpass';filter.frequency.value=1460;
        stands.connect(delay).connect(filter).connect(echo).connect(master);
      }
      master.connect(compressor).connect(AC.destination);
      prepareClubAudio(master);
      const noise=AC.createBuffer(1,AC.sampleRate*3,AC.sampleRate);
      const data=noise.getChannelData(0),random=rnd(29273);
      for(let i=0;i<data.length;i++)data[i]=random()*2-1;
      mix={master,effects,stands,crowd,noise,live:false,beat:0,next:0,sample:0,
        lastCue:new Map(),runners:[null,null],sprintAt:[0,0]};
      mix.positions=Array.from({length:9},(_,i)=>audioPan(effects,(i-4)*.17));
    }catch(error){AC=null;mix=null;return}
  }
  if(AC.state==='suspended')AC.resume().catch(()=>{});
}
function audioPan(output,pan){
  if(!pan||!AC.createStereoPanner)return output;
  const node=AC.createStereoPanner();
  node.pan.value=pan;node.connect(output);
  return node;
}
function crowdBed(output,frequency,q,level,pan){
  const source=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
  source.buffer=mix.noise;source.loop=true;
  filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
  gain.gain.value=level;
  source.connect(filter).connect(gain).connect(audioPan(output,pan));
  source.start(0,pan>0?1.37:.14);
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
  tone(output,start,duration,'sine',2230,2055,.13,.013);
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
      note('triangle',195,118,.085,.07,.050);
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
      note('sine',base,base*.977,.57,.34);
      note('sine',base*1.613,base*1.60,.36,.15);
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
function clap(output,start,level){
  texture(output,start,.08,1860,850,.87,level,.005);
  texture(output,start+.025,.095,2400,1140,1.1,level*.63,.006);
}
function brass(output,start,note,duration,level){
  tone(output,start,duration,'sawtooth',note*.985,note,level,.025,1350);
  tone(output,start+.011,duration*.88,'triangle',note*.498,note*.5,level*.58,.017);
}
function chant(output,start,answer){
  const notes=answer?[137,164,188]:[153,174,205];
  for(let i=0;i<notes.length;i++)tone(output,start+i*.014,.22,'sawtooth',notes[i],notes[i]*(answer?.92:1.04),.026,.036,1000);
  texture(output,start,.26,855,683,.98,.215,.041);
}
function cheerBeat(beat,start){
  const out=mix.stands;
  if(beat%2===0){
    tone(out,start,.19,'sine',107,43,beat%4===0?.34:.24,.009);
    texture(out,start,.087,710,320,.82,.23);
  }else clap(out,start,.40);
  if(beat===0||beat===2||beat===6||beat===8)chant(out,start,beat>=6);
  const melody={1:349.23,3:440,5:523.25,8:466.16,9:440,11:349.23};
  if(melody[beat])brass(out,start,melody[beat],beat===11?.34:.21,.091);
}
function updateMatchAudio(){
  if(!mix||AC.state!=='running')return;
  const time=AC.currentTime;
  const audible=!muted&&!document.hidden;
  const menu=audible&&((!$('home').hidden&&homeAudio)||!$('squad').hidden||!$('intro').hidden);
  const live=audible&&running&&S&&!S.paused;
  setClubTrack('menu',menu?.62:0);
  const danger=live?1-clamp(Math.min(S.ball.x,W-S.ball.x)/240,0,1):0;
  setClubTrack('match',live?(.64+.17*danger+(S.state==='goal'?.19:0)):0);
  if(!live){
    if(mix.live){
      mix.stands.gain.setTargetAtTime(0,time,.12);
      mix.live=false;
      mix.runners=[null,null];
    }
    return;
  }
  if(!mix.live){
    mix.live=true;mix.beat=0;mix.next=time+3.1;
    mix.stands.gain.setTargetAtTime(.46,time,.16);
    mix.crowd.gain.setValueAtTime(0,time);
  }
  // Short responses from the drum and wooden clappers leave space for the real chant.
  if(time+.07>=mix.next&&S.state!=='goal'){
    const start=Math.max(time+.01,mix.next);
    const accents=[0,.34,.51];
    for(let i=0;i<accents.length;i++){
      tone(mix.stands,start+accents[i],.105,'sine',i===0?122:785,i===0?55:525,i===0?.19:.075,.003);
    }
    mix.beat++;
    mix.next=start+(mix.beat%3===0?14.1:9.6);
  }
  const runners=S.state==='play'&&S.freeze<=0?[S.humanSprint,S.aiSprint.runner]:[null,null];
  for(let i=0;i<runners.length;i++){
    const runner=runners[i];
    if(runner&&mix.runners[i]!==runner&&time>=mix.sprintAt[i]){
      sfx('sprint',runner.x,i===0?1:.73);
      mix.sprintAt[i]=time+.56;
    }
    mix.runners[i]=runner;
  }
}
document.addEventListener('visibilitychange',updateMatchAudio);
function sfxGoal(mine){
  netEv('g',[MIR?!!mine:!mine]);
  if(!mix||AC.state!=='running'||muted)return;
  const t=AC.currentTime+.012;
  const out=mix.positions[mine?2:6];
  if(mine){
    tone(out,t,.18,'triangle',310,620,.13,.012);
    tone(out,t+.09,.22,'sine',465,930,.09,.014);
  }
  for(let i=0;i<5;i++)clap(out,t+.18+i*.149,mine?.27:.16);
  if(mine)[392,493.88,587.33,659.25].forEach((note,i)=>brass(out,t+.29+i*.116,note,i===3?.38:.19,.16));
}

const TOUCHLINE_LINES={
  mik:["On rallume les étoiles !","Allez, une passe qui brille !","On a encore de la lumière !","Encouragez-moi, j’aime bien !","La prochaine fait des étincelles."],
  yun:["Donne-la-moi dans l’axe !","La prochaine, je la prends.","Ils vont entendre mon tir.","Un but et ça repart.","Laissez-moi un mètre, ça suffit."],
  lil:["On les attire, puis on change d’aile.","J’ai vu l’espace à droite.","Patience, ça va s’ouvrir.","Deux passes et on sort.","Une à la fois, on a le temps."],
  sor:["Laisse-moi la longueur !","Dans ma course, dans ma course !","Je pars sur l’aile !","Je les fais courir, suis-moi !","Passe devant, je la rattrape."],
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
function updateChatter(dt){
  if(S.state!=='play'||S.freeze>0)return;
  const chat=S.chatter;
  if(chat.bubble){
    chat.bubble.left-=dt;
    if(chat.bubble.left<=0)chat.bubble=null;
  }
  chat.left-=dt;
  if(chat.left>0)return;
  if(S.slowLeft>0||S.cut){chat.left=1.2;return}
  chat.left=8+Math.random()*9;
  if(Math.random()>.72)return;
  const ball=S.ball;
  const allied=S.P.filter(p=>p.team===0&&!busy(p)&&TOUCHLINE_LINES[p.id].some(line=>!chat.used.has(line)));
  const nearby=allied.filter(p=>p!==chat.last&&dist(p,ball)<235);
  const speakers=nearby.length?nearby:allied.filter(p=>p!==chat.last);
  const player=speakers[Math.floor(Math.random()*speakers.length)]||allied[0];
  if(!player)return;
  const lines=TOUCHLINE_LINES[player.id];
  const situation=S.score[0]<S.score[1]?3:S.score[0]>S.score[1]?4:0;
  const primary=lines[situation];
  const fresh=lines.filter(line=>!chat.used.has(line));
  const text=!chat.used.has(primary)&&Math.random()<.36?primary:fresh[Math.floor(Math.random()*fresh.length)];
  chat.used.add(text);
  chat.last=player;
  chat.bubble={player,text,left:2.9};
}
function drawChatter(){
  const bubble=S.chatter.bubble;
  if(!bubble||S.state!=='play'||S.paused)return;
  if(S.headMoment&&performance.now()-S.headMoment.t<650)return;
  const {player,text,left}=bubble;
  const font=Math.max(15,10.5/scale),pad=font*.61,h=font*1.86;
  cx.save();
  cx.font=`700 ${font}px Inter,sans-serif`;
  cx.textAlign='center';cx.textBaseline='middle';
  cx.globalAlpha=Math.min(1,left/.27);
  const label=player.n.split(' ')[0]+' · '+text;
  const width=Math.min(W-16,cx.measureText(label).width+pad*2);
  const x=clamp(player.x,width/2+8,W-width/2-8);
  const y=clamp(player.y-63-h*.5-(player.human&&S.airLab?22:0),12,H-h-9);
  cx.beginPath();cx.roundRect(x-width/2,y,width,h,font*.48);
  cx.fillStyle='#19273b';cx.fill();
  cx.strokeStyle='#b8e3ff';cx.lineWidth=Math.max(1.6,.59/scale);cx.stroke();
  cx.fillStyle='#fff9ed';cx.fillText(label,x,y+h/2,width-pad*2);
  cx.restore();
}
