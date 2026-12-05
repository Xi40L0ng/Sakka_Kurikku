// ---------- en ligne : salon, flux du match ----------
const NET_V=2,CODE_ABC='ABCDEFGHJKMNPQRSTUVWXYZ';
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const GLOW_KEY=g=>!g?0:g===DEFAULT_FIRE?'*':(Object.keys(SIGNATURE).find(k=>SIGNATURE[k]===g)||'*');
const GLOW_OF=k=>!k?null:k==='*'?DEFAULT_FIRE:SIGNATURE[k]||DEFAULT_FIRE;
function mpStatus(t,bad){const el=$('mpStatus');el.textContent=t||'';el.classList.toggle('bad',!!bad)}
function netErr(e){
  const code=e&&e.code;
  if(code==='not_permitted')return "Ton accès à ce jeu ne permet pas de jouer en ligne : le propriétaire doit te donner au moins le rôle Contributeur dans le menu de partage.";
  if(code==='not_found')return "Aucun salon ouvert avec ce code. Vérifie les lettres, ou demande à l'hôte d'en recréer un.";
  if(code==='peer_error')return "Impossible de joindre le serveur de mise en relation. Vérifie ta connexion internet et réessaie (certains réseaux d'entreprise ou de fac le bloquent).";
  if(code==='limit_reached')return "Trop de salons ouverts pour l'instant, réessaie dans un moment.";
  return "La connexion au salon a échoué, réessaie.";
}
// ----- transport hors claude.ai : PeerJS (connexion directe entre les deux navigateurs) -----
const PEER_LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',PEER_PREFIX='sakka-kurikku-v1-';
let peerLibP=null;
function loadPeerLib(){
  if(window.Peer)return Promise.resolve(true);
  if(peerLibP)return peerLibP;
  peerLibP=new Promise(res=>{const s=document.createElement('script');s.src=window.__PEER_LIB||PEER_LIB;s.async=true;s.crossOrigin='anonymous';
    s.onload=()=>res(!!window.Peer);s.onerror=()=>{peerLibP=null;res(false)};document.head.appendChild(s)});
  return peerLibP;
}
function peerLobby(){
  return{kind:'peer',join(name,role){return peerJoin(name,role)}};
}
function peerJoin(name,role){
  return new Promise((resolve,reject)=>{
    const opts=window.__PEER_OPTS||{debug:0};
    const host=role==='host',subs={},peerSubs=[],conns=new Set();
    let peer,done=false,me=null,closed=false;
    const fail=code=>{if(done)return;done=true;try{peer&&peer.destroy()}catch(e){}reject({code})};
    const dispatch=(msg,from,self)=>{
      if(!msg||typeof msg!=='object'||typeof msg.topic!=='string')return;
      for(const fn of(subs[msg.topic]||[]).slice())fn({topic:msg.topic,data:msg.data,peer:from,by:null,isMe:self,sameTab:self,kind:'viewer',guest:false});
    };
    const left=id=>{for(const fn of peerSubs.slice())fn({peers:[],joined:[],left:[{peer:id}],updated:[]})};
    const wire=c=>{
      c.on('open',()=>{conns.add(c);if(!host&&!done){done=true;resolve(api)}});
      c.on('data',d=>dispatch(d,c.peer,false));
      const gone=()=>{if(conns.delete(c)&&!closed)left(c.peer)};
      c.on('close',gone);c.on('error',gone);
    };
    const api={name,
      emit(topic,data){
        if(closed)return Promise.reject({code:'upstream_error'});
        const msg={topic,data:data===undefined?null:data};
        for(const c of conns)if(c.open)try{c.send(msg)}catch(e){}
        setTimeout(()=>dispatch(JSON.parse(JSON.stringify(msg)),me,true),0);
        return Promise.resolve();
      },
      on(topic,fn){(subs[topic]=subs[topic]||[]).push(fn);return()=>{const l=subs[topic]||[],i=l.indexOf(fn);if(i>=0)l.splice(i,1)}},
      presence(){return Promise.resolve()},peers(){return[]},
      onPeers(fn){peerSubs.push(fn);return()=>{const i=peerSubs.indexOf(fn);if(i>=0)peerSubs.splice(i,1)}},
      connected(){return!closed},onConnection(){return()=>{}},
      leave(){if(!closed){closed=true;for(const c of conns)try{c.close()}catch(e){}conns.clear();setTimeout(()=>{try{peer.destroy()}catch(e){}},300)}return Promise.resolve()}
    };
    try{peer=host?new Peer(PEER_PREFIX+name,opts):new Peer(opts)}catch(e){return fail('peer_error')}
    const timer=setTimeout(()=>fail(host?'peer_error':'not_found'),host?10000:14000);
    peer.on('open',id=>{
      me=id;
      if(host){clearTimeout(timer);if(!done){done=true;resolve(api)}}
      else wire(peer.connect(PEER_PREFIX+name,{reliable:false,serialization:'json'}));
    });
    if(host)peer.on('connection',c=>{if(closed){c.close();return}wire(c)});
    peer.on('error',e=>{
      const t=e&&e.type;
      if(!done){clearTimeout(timer);fail(t==='unavailable-id'?'id_taken':t==='peer-unavailable'?'not_found':'peer_error');return}
      // après coup : une erreur de signalisation ne coupe pas forcément la connexion directe
    });
    peer.on('disconnected',()=>{if(!closed&&!peer.destroyed)try{peer.reconnect()}catch(e){}});
    const origResolve=resolve;resolve=v=>{clearTimeout(timer);origResolve(v)};
  });
}
async function netLobby(){
  if(NET.lobby)return NET.lobby;
  // Sur claude.ai : le salon de l'artifact. Ailleurs (GitHub Pages…) : PeerJS.
  if(window.claude&&typeof window.claude.use==='function'){
    try{NET.lobby=await window.claude.use('room')}catch(e){NET.lobby=null}
    return NET.lobby;
  }
  NET.lobby=await loadPeerLib()?peerLobby():null;
  return NET.lobby;
}
// Une composition reçue est valable en draft (budget) ou dans l'effectif de l'équipe annoncée.
function validSquad(sq,club=null){
  if(!Array.isArray(sq)||sq.length!==5||!sq.every(id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(DB,id)))return null;
  if(new Set(sq).size!==5||sq.filter(id=>DB[id].gk).length!==1)return null;
  if(club!=null&&!(typeof club==='string'&&CLUB.hasOwnProperty(club)))return null;
  if(squadProblem(sq,club))return null;
  const ln=lineup(sq);return ln&&ln.join()===sq.join()?ln:null;
}
const myProblem=()=>squadProblem(cfg.sq,cfg.mode==='club'?cfg.club:null);
const myClubId=()=>cfg.mode==='club'?cfg.club:null;
const myKitId=()=>cfg.mode==='club'&&cfg.kitMe==='away'?'away':'home';
// Le mode du salon (draft libre ou match rapide) : on ne rejoint qu'un salon du même mode.
const myNetMode=()=>cfg.mode==='club'?'club':'draft',MODE_NAME={club:'Match rapide',draft:'Draft libre'};
const kitIn=k=>k==='away'?'away':'home';
function paintHudTeams(){
  document.querySelectorAll('.sc .row').forEach((row,i)=>{const em=row.querySelector('em'),path=row.querySelector('path');if(em)em.textContent=TEAM[i].name;if(path){path.setAttribute('fill',TEAM[i].col);path.setAttribute('stroke',TEAM[i].dk)}});
}

function netReset(){
  for(const u of NET.unsub)try{u()}catch(e){}
  for(const t of NET.timers)clearInterval(t);
  Object.assign(NET,{gone:false,goneMsg:'',on:false,role:null,room:null,code:'',peer:null,me:null,hostPeer:null,mine:null,opp:null,inp:null,pendingSw:false,rec:false,evs:[],snaps:[],off:null,started:false,unsub:[],timers:[],endData:null,shot:null,pass:null});
  NET.seen={shot:0,pass:0,sl:0,sw:0};
  $('netov').hidden=true;
  setLooks(null,null);netIntroOff();
}
function netLeave(){
  const r=NET.room;
  if(r){r.emit('bye',{}).catch(()=>{});r.leave().catch(()=>{})}
  netReset();
}
// L'autre joueur est parti : plus de match possible dans ce salon (ni revanche, ni nouveau coup d'envoi).
function netGone(msg){
  if(!NET.room)return;
  NET.gone=true;NET.goneMsg=msg;
  running=false;updateMatchAudio();
  ['intro','end','pause','mercy'].forEach(i=>$(i).hidden=true);
  $('netP').textContent=msg;$('netov').hidden=false;
}
function netListen(r,topic,fn){NET.unsub.push(r.on(topic,m=>{try{fn(m)}catch(e){}}))}
function openMp(){
  if(NET.room){mpStatus('');return}
  if(cfg.mode==='run')return;
  $('mpChoose').hidden=false;$('mpWait').hidden=true;mpStatus('');
  $('mpov').hidden=false;
  const pb=myProblem();if(pb)mpStatus("Compose d'abord une équipe valide dans le vestiaire : "+pb,true);
  setTimeout(()=>$('mpCode').focus(),30);
}
function closeMp(){if(NET.room&&!NET.on)netLeave();$('mpov').hidden=true}
async function mpCreate(){
  const pb=myProblem();if(pb)return mpStatus(pb,true);const ln=lineup(cfg.sq);
  mpStatus('Connexion…');
  const lobby=await netLobby();
  if(!lobby)return mpStatus(window.claude?"Le jeu en ligne n'est pas disponible pour ce compte sur claude.ai.":"Impossible de charger le module en ligne : vérifie ta connexion internet.",true);
  let code='';for(let i=0;i<4;i++)code+=CODE_ABC[Math.random()*CODE_ABC.length|0];
  let r;
  for(let tries=0;;tries++){
    try{r=lobby.kind==='peer'?await lobby.join('sk-'+code.toLowerCase(),'host'):await lobby.join('sk-'+code.toLowerCase());break}
    catch(e){if(e&&e.code==='id_taken'&&tries<4){code='';for(let i=0;i<4;i++)code+=CODE_ABC[Math.random()*CODE_ABC.length|0];continue}return mpStatus(netErr(e),true)}
  }
  netReset();
  Object.assign(NET,{room:r,role:'host',mode:myNetMode(),code,mine:ln,len:cfg.len,myClub:myClubId(),oppClub:null,myKit:myKitId(),oppKit:'home'});
  try{await r.emit('open',{v:NET_V})}catch(e){netLeave();return mpStatus(netErr(e),true)}
  r.presence({role:'host',v:NET_V}).catch(()=>{});
  netListen(r,'hello',m=>{
    if(m.sameTab||!m.data||m.data.v!==NET_V)return;
    if(NET.peer&&NET.peer!==m.peer){r.emit('full',{to:m.peer}).catch(()=>{});return}
    if(m.data.mode!==NET.mode){r.emit('full',{to:m.peer,why:'mode',mode:NET.mode}).catch(()=>{});return}
    const sq=validSquad(m.data.sq,m.data.club??null);if(!sq)return;NET.oppClub=m.data.club??null;NET.oppKit=kitIn(m.data.kit);
    const fresh=NET.peer!==m.peer;
    NET.peer=m.peer;NET.opp=sq;if(['off','eq','def'].includes(m.data.tac))NET.gtac=m.data.tac;
    r.emit('welcome',{to:m.peer,mode:NET.mode,sq:NET.mine,club:NET.myClub,kit:NET.myKit,len:NET.len,n:NET.match}).catch(()=>{});
    if(fresh&&!NET.on){NET.seen={shot:0,pass:0,sl:0,sw:0};NET.on=true;$('mpov').hidden=true;showIntro()}
  });
  netListen(r,'inp',m=>{if(m.peer===NET.peer&&m.data){NET.inp=m.data;NET.lastInp=performance.now()}});
  netListen(r,'bye',m=>{if(m.peer===NET.peer&&!m.sameTab)netGone("Ton adversaire a quitté le salon.")});
  NET.unsub.push(r.onPeers(ch=>{for(const p of ch.left)if(p.peer===NET.peer)netGone("Ton adversaire a quitté le salon.")}));
  $('mpChoose').hidden=true;$('mpWait').hidden=false;$('mpCodeShow').textContent=code;
  $('mpWaitP').textContent=`Salon « ${MODE_NAME[NET.mode]} ». Donne ce code à ton adversaire : il ouvre le même lien, choisit aussi le mode ${MODE_NAME[NET.mode]}, puis clique sur « En ligne » et « Rejoindre ».`;
  mpStatus("En attente d'un adversaire…");
}
async function mpJoin(){
  const code=$('mpCode').value.trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code))return mpStatus('Le code fait 4 lettres.',true);
  const pb=myProblem();if(pb)return mpStatus(pb,true);const ln=lineup(cfg.sq);
  mpStatus('Connexion…');
  const lobby=await netLobby();
  if(!lobby)return mpStatus(window.claude?"Le jeu en ligne n'est pas disponible pour ce compte sur claude.ai.":"Impossible de charger le module en ligne : vérifie ta connexion internet.",true);
  let r;try{r=lobby.kind==='peer'?await lobby.join('sk-'+code.toLowerCase(),'guest'):await lobby.join('sk-'+code.toLowerCase())}catch(e){return mpStatus(netErr(e),true)}
  netReset();
  Object.assign(NET,{room:r,role:'guest',mode:myNetMode(),code,mine:ln,myClub:myClubId(),oppClub:null,myKit:myKitId(),oppKit:'home'});
  const hello={v:NET_V,mode:NET.mode,sq:ln,club:NET.myClub,kit:NET.myKit,tac:cfg.tac};
  netListen(r,'hello',m=>{if(m.sameTab)NET.me=m.peer});
  netListen(r,'full',m=>{const d=m.data;if(d&&d.to===NET.me&&!NET.on){netLeave();$('mpov').hidden=false;
    mpStatus(d.why==='mode'?`Ce salon est en mode « ${MODE_NAME[d.mode]||'?'} ». Retourne à l'accueil et choisis ce mode pour le rejoindre.`:'Ce salon a déjà deux joueurs.',true)}});
  netListen(r,'welcome',m=>{
    const d=m.data;if(!d||d.to!==NET.me||NET.on||d.mode!==NET.mode)return;
    const sq=validSquad(d.sq,d.club??null);if(!sq)return;
    NET.hostPeer=m.peer;NET.opp=sq;NET.oppClub=d.club??null;NET.oppKit=kitIn(d.kit);NET.len=[120,180,300].includes(d.len)?d.len:180;NET.match=Number.isInteger(d.n)?d.n:0;
    NET.on=true;$('mpov').hidden=true;showIntro();
  });
  netListen(r,'start',m=>{if(m.peer===NET.hostPeer&&m.data&&Number.isInteger(m.data.n)&&m.data.n>NET.match)guestStart(m.data.n)});
  netListen(r,'snap',m=>{if(m.peer!==NET.hostPeer||!m.data)return;const d=m.data;
    if(!Number.isInteger(d.n))return;
    if(d.n>NET.match&&!d.end)guestStart(d.n);
    if(d.n===NET.match&&NET.started)guestSnap(d)});
  netListen(r,'end',m=>{if(m.peer===NET.hostPeer&&m.data&&m.data.n===NET.match)guestEnd(m.data)});
  netListen(r,'bye',m=>{if(m.peer===NET.hostPeer)netGone("L'hôte a quitté le salon.")});
  NET.unsub.push(r.onPeers(ch=>{for(const p of ch.left)if(p.peer===NET.hostPeer)netGone("L'hôte a quitté le salon.")}));
  const t0=performance.now();
  const say=async()=>{
    if(NET.on){clearInterval(tm);return}
    if(performance.now()-t0>15000){clearInterval(tm);netLeave();$('mpov').hidden=false;mpStatus("Aucun salon ouvert avec ce code. Vérifie les lettres, ou demande à l'hôte d'en recréer un.",true);return}
    try{await r.emit('hello',hello)}catch(e){clearInterval(tm);netLeave();$('mpov').hidden=false;mpStatus(netErr(e),true)}
  };
  const tm=setInterval(say,1200);NET.timers.push(tm);say();
  mpStatus('Recherche du salon '+code+'…');
}
// ----- hôte -----
function netStartHost(){
  NET.lastInp=performance.now();
  NET.match++;NET.rec=true;NET.evs=[];NET.sendT=0;
  const r=NET.room;if(!r)return;
  const n=NET.match;for(const d of[0,400,1000])setTimeout(()=>{if(NET.match===n)r.emit('start',{n}).catch(()=>{})},d);
}
function netSnapshot(){
  return withGuest(()=>{
    const P=S.P,ix=p=>p?(P.indexOf(p)+5)%10:-1,now=performance.now();
    const order=[...P.slice(5),...P.slice(0,5)];
    const pl=order.map(p=>[r1(p.x),r1(p.y),r1(p.vx),r1(p.vy),r2(p.fx),r2(p.fy),r2(Math.max(0,p.sl)),r2(Math.max(0,p.stun)),p.human?1:0,r2(p.stam),r2(p.airAnim),p.airGesture==='header'?1:p.airGesture==='volley'?2:0,r2(p.boost),r2(Math.max(0,p.kc)),r2(p.hold),r2(Math.min(900,Math.max(0,p.skl.left)))]);
    const b=S.ball;
    const o={n:NET.match,ht:Math.round(now),pl,
      b:[r1(b.x),r1(b.y),r1(b.z),r1(b.vx),r1(b.vy),r1(b.vz),ix(b.owner),b.fire?1:0,GLOW_KEY(b.glow),b.finish||0,ix(b.shotBy),b.deflected?1:0,b.kid,ix(b.last)],
      sc:[S.score[0],S.score[1]],t:r2(S.t),st:S.state,mt:r2(S.msgT),nx:S.next,fz:r2(S.freeze),sk:r2(S.shake),
      cb:S.combo,cbt:r2(S.comboT),fi:r2(S.fire),ct:S.containing?1:0,
      bf:S.buf&&S.buf.kind==='shot'&&S.buf.air?ix(P.find(p=>p.team===0&&p.id===S.buf.id)):-1,
      sub:S.state==='goal'?S.sub:'',scr:ix(S.scorer),
      cut:S.cut?[S.cut.id,S.cut.team,S.cut.txt,Math.round(now-S.cut.t)]:0,
      hm:S.headMoment&&now-S.headMoment.t<700?[S.headMoment.id,r1(S.headMoment.x),r1(S.headMoment.y),Math.round(now-S.headMoment.t)]:0,
      fh:S.frameHit&&now-S.frameHit.t<500?[r1(S.frameHit.x),r1(S.frameHit.y),r1(S.frameHit.z),S.frameHit.bar?1:0,Math.round(now-S.frameHit.t)]:0,
      sp:S.sp?[S.sp.type,S.sp.team,r2(S.sp.t),S.sp.auto,r1(S.sp.x),r1(S.sp.y),ix(S.sp.taker),S.sp.dive==null?9:S.sp.dive]:0,
      ev:NET.evs.filter(e=>now-e.t<900).slice(-18).map(e=>[e.i,e.k,e.a])};
    return o;
  });
}
function netHostTick(){
  if(!NET.on||!NET.room||!S||!running)return;
  const now=performance.now();
  if(now-NET.lastInp>15000)return netGone("Ton adversaire ne répond plus (onglet fermé ou connexion coupée).");
  if(now-NET.sendT<50)return;NET.sendT=now;
  NET.room.emit('snap',netSnapshot()).catch(()=>{});
}
function netEnd(){
  S.ended=true;running=false;sfx('final');updateMatchAudio();
  const[a,c]=S.score,r=a>c?'v':a<c?'d':'n';
  renderEnd(r,false);$('rec2').textContent="Match en ligne : pas compté dans ton bilan.";$('end').hidden=false;
  const flip=k=>k[0]==='0'?'1'+k.slice(1):'0'+k.slice(1);
  // Copies obligatoires : withGuest remet les tableaux à l'endroit en sortant, sur place.
  const data=withGuest(()=>{const L=S.log,pl={};for(const k in L.pl)pl[flip(k)]=L.pl[k];
    return{n:NET.match,sc:[S.score[0],S.score[1]],shots:[...L.shots],onT:[...L.onT],stops:[...L.stops],slideWin:[...L.slideWin],pokeWin:[...L.pokeWin],poss:L.poss.map(r1),fouls:[...(S.foulsBy||[0,0])],
      scorers:L.scorers.slice(-24).map(s=>({team:1-s.team,id:s.id,n:s.n,min:s.min,how:s.how})),pl,style:S.style,best:S.best,ud:S.ud,ot:S.ot}});
  const n=NET.match;for(const d of[0,500,1500])setTimeout(()=>{if(NET.room&&NET.match===n)NET.room.emit('end',data).catch(()=>{})},d);
  NET.rec=false;
}
// ----- invitée -----
function guestStart(n){
  NET.match=n;NET.started=true;NET.snaps=[];NET.off=null;NET.lastEv=0;NET.lastSnap=performance.now();
  ac();['intro','end','netov'].forEach(i=>$(i).hidden=true);
  charge=0;mouse.down=false;newMatch();running=true;hud();updateMatchAudio();
}
const okNum=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
function guestSnap(d){
  if(!Array.isArray(d.pl)||d.pl.length!==10||!Array.isArray(d.b)||!Number.isFinite(d.ht))return;
  const now=performance.now(),o=now-d.ht;
  NET.off=NET.off==null||o<NET.off?o:NET.off+(o-NET.off)*.02;
  NET.lastSnap=now;
  if(NET.snaps.length&&d.ht<=NET.snaps[NET.snaps.length-1].ht)return;
  NET.snaps.push(d);if(NET.snaps.length>8)NET.snaps.shift();
  if(Array.isArray(d.ev))for(const e of d.ev){if(!Array.isArray(e)||!(e[0]>NET.lastEv))continue;NET.lastEv=e[0];guestEvent(e[1],Array.isArray(e[2])?e[2]:[])}
}
function guestEvent(k,a){
  if(k==='t'&&typeof a[0]==='string')say(a[0].slice(0,40),okNum(a[1],-50,W+50,W/2),okNum(a[2],-50,H+50,H/2),typeof a[3]==='string'&&/^#[0-9a-f]{3,8}$/i.test(a[3])?a[3]:'#fff');
  else if(k==='s'&&typeof a[0]==='string')sfx(a[0],okNum(a[1],-50,W+50,W/2),okNum(a[2],0,3,1));
  else if(k==='g')sfxGoal(!!a[0]);
  else if(k==='k'&&Number.isInteger(a[0])&&S.P[a[0]]){const p=S.P[a[0]];if(SKILLS[p.id])S.skillFx.push({p,s:SKILLS[p.id],t:performance.now()})}
}
function guestStep(dt){
  const now=performance.now();
  if(mouse.down)charge=Math.min(1,charge+dt/.8);
  if(shootReq){NET.seq.shot++;NET.shot=[NET.seq.shot,shootReq==='touch'?2:1,r2(charge)];shootReq=false;charge=0}
  if(passReq){NET.seq.pass++;NET.pass=[NET.seq.pass,passReq==='lob'?2:1];passReq=false}
  if(slideReq){NET.seq.sl++;slideReq=false}
  if(rDown&&now-rDown>200&&S.containing)containUsed=true;
  if(now-NET.inT>=50&&NET.room){NET.inT=now;
    let ux=(keys.d||keys.arrowright?1:0)-(keys.q||keys.a||keys.arrowleft?1:0),uy=(keys.s||keys.arrowdown?1:0)-(keys.z||keys.w||keys.arrowup?1:0);
    NET.room.emit('inp',{mx:r1(mouse.x),my:r1(mouse.y),dn:mouse.down?1:0,ux,uy,spr:keys.shift||tSprint?1:0,ct:keys.c||(rDown&&now-rDown>200)?1:0,
      sh:NET.shot,pa:NET.pass,sl:NET.seq.sl,sw:NET.seq.sw,tac:cfg.tac}).catch(()=>{});
  }
  $('netov').hidden=!(now-NET.lastSnap>4000&&!S.ended&&NET.started);
  if(!$('netov').hidden)$('netP').textContent="Connexion avec l'hôte perdue… on attend son retour.";
  const sn=NET.snaps;if(!sn.length)return;
  const rt=now-NET.off-110;
  let a=sn[0],c=sn[sn.length-1],k=1;
  if(rt<=a.ht){c=a;k=1}
  else if(rt<c.ht){for(let i=0;i<sn.length-1;i++)if(sn[i].ht<=rt&&rt<sn[i+1].ht){a=sn[i];c=sn[i+1];k=(rt-a.ht)/(c.ht-a.ht);break}}
  else a=c;
  const L=(i,j,arrA,arrC)=>{const x=arrA[i],y=arrC[i];return Number.isFinite(x)&&Number.isFinite(y)?x+(y-x)*k:(Number.isFinite(y)?y:0)};
  for(let i=0;i<10;i++){const p=S.P[i],A=a.pl[i],C=c.pl[i];if(!Array.isArray(A)||!Array.isArray(C))continue;
    p.x=L(0,0,A,C);p.y=L(1,0,A,C);p.vx=okNum(C[2],-2000,2000);p.vy=okNum(C[3],-2000,2000);p.fx=okNum(C[4],-1,1,1);p.fy=okNum(C[5],-1,1);
    p.sl=okNum(C[6],0,5);p.stun=okNum(C[7],0,9);p.human=C[8]===1;p.stam=okNum(C[9],0,1,1);p.airAnim=okNum(C[10],0,1);p.airGesture=C[11]===1?'header':C[11]===2?'volley':null;
    p.boost=okNum(C[12],0,20);p.kc=okNum(C[13],-1,5);p.hold=okNum(C[14],0,30);p.skl.left=okNum(C[15],0,999);
    p.ph+=Math.hypot(p.vx,p.vy)*dt*.075}
  const B=S.ball,ba=a.b,bc=c.b,P=i=>Number.isInteger(i)&&i>=0&&i<10?S.P[i]:null;
  B.x=L(0,0,ba,bc);B.y=L(1,0,ba,bc);B.z=Math.max(0,L(2,0,ba,bc));B.vx=okNum(bc[3],-3000,3000);B.vy=okNum(bc[4],-3000,3000);B.vz=okNum(bc[5],-3000,3000);
  B.owner=P(bc[6]);B.fire=bc[7]===1;B.glow=GLOW_OF(bc[8]);B.finish=FINISH[bc[9]]?bc[9]:null;B.shotBy=P(bc[10]);B.deflected=bc[11]===1;B.kid=okNum(bc[12],0,1e9);B.last=P(bc[13]);
  const sc=Array.isArray(c.sc)?c.sc.map(v=>okNum(v,0,99)):[0,0];
  if(sc[0]!==S.score[0]||sc[1]!==S.score[1]){S.score=sc;hud()}
  S.t=okNum(L(0,0,[a.t],[c.t]),0,600);S.state=['play','goal','set'].includes(c.st)?c.st:'play';
  S.msgT=okNum(L(0,0,[a.mt],[c.mt]),0,9);S.next=c.nx===1?1:0;S.freeze=okNum(L(0,0,[a.fz],[c.fz]),0,9);S.shake=okNum(c.sk,0,2);
  S.combo=okNum(c.cb,0,99);S.comboT=okNum(c.cbt,0,9);S.fire=okNum(c.fi,0,20);S.containing=c.ct===1;
  const bf=P(c.bf);S.buf=bf?{kind:'shot',id:bf.id,air:true}:null;
  S.sub=typeof c.sub==='string'?c.sub.slice(0,60):'';S.scorer=S.state==='goal'?P(c.scr):null;
  if(Array.isArray(c.cut)&&Object.prototype.hasOwnProperty.call(DB,c.cut[0])){const id=c.cut[0],t=now-okNum(c.cut[3],0,5000);if(!S.cut||S.cut.id!==id||Math.abs(S.cut.t-t)>300)S.cut={id,team:c.cut[1]===1?1:0,n:DB[id].n,txt:String(c.cut[2]).slice(0,30),t}}
  if(Array.isArray(c.hm)&&Object.prototype.hasOwnProperty.call(DB,c.hm[0])){const t=now-okNum(c.hm[3],0,5000);if(!S.headMoment||Math.abs(S.headMoment.t-t)>300)S.headMoment={id:c.hm[0],image:headImage(c.hm[0]),x:okNum(c.hm[1],0,W),y:okNum(c.hm[2],0,H),t}}
  if(Array.isArray(c.fh)){const t=now-okNum(c.fh[4],0,5000);if(!S.frameHit||Math.abs(S.frameHit.t-t)>300)S.frameHit={x:okNum(c.fh[0],0,W),y:okNum(c.fh[1],0,H),z:okNum(c.fh[2],0,99),bar:c.fh[3]===1,t}}
  if(Array.isArray(c.sp)&&['pen','fk'].includes(c.sp[0]))S.sp={type:c.sp[0],team:c.sp[1]===1?1:0,t:okNum(c.sp[2],0,99),auto:okNum(c.sp[3],0,99),x:okNum(c.sp[4],0,W),y:okNum(c.sp[5],0,H),taker:P(c.sp[6]),dive:[-1,0,1].includes(c.sp[7])?c.sp[7]:null};
  else S.sp=null;
  const bs=Math.hypot(B.vx,B.vy),colored=B.glow||(B.fire?DEFAULT_FIRE:null);
  if(!B.owner&&(bs>495||colored&&bs>165))S.fx.push({x:B.x+(Math.random()-.5)*11,y:B.y-B.z+(Math.random()-.5)*11,t:now,r:2+Math.random()*(colored?4.7:2.5),color:colored?.hot});
}
function guestEnd(d){
  if(!S||S.ended)return;
  const arr=v=>Array.isArray(v)&&v.length===2?v.map(x=>okNum(+x,0,9999)):[0,0];
  const L=S.log;
  for(const k of['shots','onT','stops','slideWin','pokeWin','poss'])L[k]=arr(d[k]);
  S.foulsBy=arr(d.fouls);S.score=arr(d.sc);hud();
  const HOW=['pen.','tête','volée','','csc'];
  L.scorers=Array.isArray(d.scorers)?d.scorers.slice(-24).filter(s=>s&&typeof s.n==='string').map(s=>({team:s.team===1?1:0,n:s.n.slice(0,30),min:Math.round(okNum(+s.min,0,99)),how:HOW.includes(s.how)?s.how:''})):[];
  L.pl={};if(d.pl&&typeof d.pl==='object')for(const p of S.P){const s=d.pl[p.k];if(s&&typeof s==='object')L.pl[p.k]={g:okNum(+s.g,0,99),a:okNum(+s.a,0,99),sh:okNum(+s.sh,0,99),tk:okNum(+s.tk,0,99),sv:okNum(+s.sv,0,99)}}
  S.style=Math.round(okNum(+d.style,0,1e7));S.best=Math.round(okNum(+d.best,0,999));S.ud=Math.round(okNum(+d.ud,0,999));S.ot=Math.round(okNum(+d.ot,0,999));
  S.ended=true;running=false;sfx('final');updateMatchAudio();
  const[a,c]=S.score;renderEnd(a>c?'v':a<c?'d':'n',false);
  $('rec2').textContent="Match en ligne : l'hôte peut relancer une revanche.";$('end').hidden=false;
}
function netIntro(mine){
  $('hP').hidden=true;
  $('introTitle').textContent='Match en ligne · salon '+NET.code;
  $('kick').hidden=NET.role==='guest';
  $('introWait').hidden=NET.role!=='guest';
  $('again').hidden=NET.role==='guest';
  $('toSquad').textContent='Quitter le salon';
}
function netIntroOff(){$('hP').hidden=false;$('introTitle').textContent='Ce soir au stade';$('kick').hidden=false;$('introWait').hidden=true;$('again').hidden=false;$('toSquad').textContent='Vestiaire'}
$('mpOpen').addEventListener('click',()=>{ac();openMp()});
$('mpClose').addEventListener('click',closeMp);
$('mpCreate').addEventListener('click',mpCreate);
$('mpJoin').addEventListener('click',mpJoin);
$('mpCode').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')mpJoin()});
$('mpCode').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)});
$('netBack').addEventListener('click',toSquad);
setupHome();renderGrid();renderSquad();recTxt();requestAnimationFrame(loop);
