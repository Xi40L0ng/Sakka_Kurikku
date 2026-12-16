// ---------- en ligne : salon, flux du match ----------
const NET_V=6,CODE_ABC='ABCDEFGHJKMNPQRSTUVWXYZ';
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
    const api={name,get myId(){return me},hostId:PEER_PREFIX+name,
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
      else wire(peer.connect(PEER_PREFIX+name,{reliable:name.startsWith('cup-'),serialization:'json'}));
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

const cupOn=()=>NET.on&&NET.duel;
function finishOnline(){
 Centre.record();
 const [a,b]=S.shootout?.sc||S.score,win=a>b;
 cfg.netGames++;if(win)cfg.netWins++;save();
 if(!cupOn())return;
 $('again').hidden=true;$('toSquad').textContent='Voir le tableau';
 $('rec2').textContent=win?'Victoire ! Retourne au tableau pour suivre la coupe.':'Tu peux suivre la suite depuis le tableau.';
 if(NET.role==='host')cupReport([...S.score],S.shootout?[...S.shootout.sc]:null);
 cupRecap();
}
function netReset(){if(draftSession?.room)endDraft();
  for(const u of NET.unsub)try{u()}catch(e){}
  for(const t of NET.timers)clearInterval(t);
  Object.assign(NET,{duel:false,match:0,gtac:'eq',gone:false,goneMsg:'',on:false,role:null,room:null,code:'',peer:null,me:null,hostPeer:null,mine:null,opp:null,inp:null,pendingSw:false,rec:false,evs:[],snaps:[],off:null,started:false,unsub:[],timers:[],endData:null,shot:null,pass:null});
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
  Centre.close();
  if(!NET.room)return;
  if(cupOn()&&CUP){cupLinkLost(msg);return}
  NET.gone=true;NET.goneMsg=msg;
  running=false;updateMatchAudio();
  ['intro','end','pause','mercy'].forEach(i=>$(i).hidden=true);
  $('netP').textContent=msg;$('netov').hidden=false;
}
function netListen(r,topic,fn){NET.unsub.push(r.on(topic,m=>{try{fn(m)}catch(e){}}))}
function openMp(){
  if(NET.room){mpStatus('');return}
  if(cfg.mode==='run')return;
  $('mpT').textContent=duelPage?'Coupe des amis':'Match en ligne';
  const info=$('mpT').nextElementSibling;
  if(!info.dataset.orig)info.dataset.orig=info.textContent;
  info.textContent=duelPage?'Choisis un pseudo. L’hôte doit garder le salon ouvert, même après son élimination.':info.dataset.orig;
  $('cupAlias').hidden=!duelPage;
  $('cupName').value=cfg.nickname;
  const input=$('mpCode');input.maxLength=duelPage?5:4;input.placeholder=duelPage?'ABCDE':'CODE';input.value='';
  if(duelPage&&inviteCode)input.value=inviteCode;
  $('mpov').classList.toggle('hasInvite',!!input.value);
  cupBusy(false);
  $('mpChoose').hidden=false;$('mpWait').hidden=true;mpStatus('');
  $('mpov').hidden=false;
  const pb=myProblem();if(pb)mpStatus("Compose d'abord une équipe valide dans le vestiaire : "+pb,true);
  setTimeout(()=>(duelPage?$('cupName'):$('mpCode')).focus(),30);
}
function closeMp(){cupAttempt++;cupBusy(false);if(NET.room&&!NET.on)netLeave();$('mpov').hidden=true}
function wireHostGame(r){
  netListen(r,'formation',m=>{const d=m.data;if(m.peer===NET.peer&&NET.on&&running&&d?.n===NET.match)Centre.away(d.plan)});

  netListen(r,'substitution',m=>{
    const d=m.data;if(m.peer!==NET.peer||!NET.on||!running||!d||d.n!==NET.match)return;
    if(typeof d.a==='string'&&typeof d.b==='string')makeChange(1,d.a,d.b);
  });
  netListen(r,'inp',m=>{if(m.peer===NET.peer&&m.data?.n===NET.match){NET.inp=m.data;NET.lastInp=performance.now()}});
}
async function mpCreate(){
  if(duelPage)return cupEnter(true);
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
  Object.assign(NET,{room:r,role:'host',duel:false,mode:myNetMode(),code,mine:ln,pitch:selectedPitch(),myBench:[],len:cfg.len,myClub:myClubId(),oppClub:null,myKit:myKitId(),oppKit:'home'});
  try{await r.emit('open',{v:NET_V})}catch(e){netLeave();return mpStatus(netErr(e),true)}
  r.presence({role:'host',v:NET_V}).catch(()=>{});
  netListen(r,'hello',m=>{
    if(m.sameTab||!m.data)return;
    if(m.data.v!==NET_V){r.emit('full',{to:m.peer,why:'version'}).catch(()=>{});return}
    if(NET.peer&&NET.peer!==m.peer){r.emit('full',{to:m.peer}).catch(()=>{});return}
    if(m.data.mode!==NET.mode||!!m.data.duel!==NET.duel){r.emit('full',{to:m.peer,why:'mode',mode:NET.mode,duel:NET.duel}).catch(()=>{});return}
    const sq=validSquad(m.data.sq,m.data.club??null);if(!sq||!!m.data.club!==(NET.mode==="club"))return;NET.otherBench=[];NET.oppClub=m.data.club??null;NET.oppKit=kitIn(m.data.kit);
    const fresh=NET.peer!==m.peer;
    NET.peer=m.peer;NET.opp=sq;if(['off','eq','def'].includes(m.data.tac))NET.gtac=m.data.tac;
    r.emit('welcome',{to:m.peer,duel:NET.duel,mode:NET.mode,pitch:NET.pitch,res:NET.myBench,sq:NET.mine,club:NET.myClub,kit:NET.myKit,len:NET.len,n:NET.match}).catch(()=>{});
    if(fresh&&!NET.on){NET.seen={shot:0,pass:0,sl:0,sw:0};NET.on=true;$('mpov').hidden=true;showIntro()}
  });
  wireHostGame(r);
  netListen(r,'bye',m=>{if(m.peer===NET.peer&&!m.sameTab)netGone("Ton adversaire a quitté le salon.")});
  NET.unsub.push(r.onPeers(ch=>{for(const p of ch.left)if(p.peer===NET.peer)netGone("Ton adversaire a quitté le salon.")}));
  $('mpChoose').hidden=true;$('mpWait').hidden=false;$('mpCodeShow').textContent=code;
  $('mpWaitP').textContent=`Salon « ${MODE_NAME[NET.mode]} ». Donne ce code à ton adversaire : il ouvre le même lien, choisit aussi le mode ${MODE_NAME[NET.mode]}, puis clique sur « En ligne » et « Rejoindre ».`;
  mpStatus("En attente d'un adversaire…");
}
function wireGuestGame(r){
  netListen(r,'start',m=>{if(m.peer===NET.hostPeer&&m.data&&Number.isInteger(m.data.n)&&m.data.n>NET.match)guestStart(m.data.n)});
  netListen(r,'snap',m=>{if(m.peer!==NET.hostPeer||!m.data)return;const d=m.data;
    if(!Number.isInteger(d.n))return;
    if(d.n>NET.match&&!d.end)guestStart(d.n);
    if(d.n===NET.match&&NET.started)guestSnap(d)});
  netListen(r,'end',m=>{if(m.peer===NET.hostPeer&&m.data&&m.data.n===NET.match)guestEnd(m.data)});
}
async function mpJoin(){
  if(duelPage)return cupEnter(false);
  const code=$('mpCode').value.trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code))return mpStatus('Le code fait 4 lettres.',true);
  const pb=myProblem();if(pb)return mpStatus(pb,true);const ln=lineup(cfg.sq);
  mpStatus('Connexion…');
  const lobby=await netLobby();
  if(!lobby)return mpStatus(window.claude?"Le jeu en ligne n'est pas disponible pour ce compte sur claude.ai.":"Impossible de charger le module en ligne : vérifie ta connexion internet.",true);
  let r;try{r=lobby.kind==='peer'?await lobby.join('sk-'+code.toLowerCase(),'guest'):await lobby.join('sk-'+code.toLowerCase())}catch(e){return mpStatus(netErr(e),true)}
  netReset();
  Object.assign(NET,{room:r,role:'guest',duel:false,mode:myNetMode(),code,mine:ln,myBench:[],myClub:myClubId(),oppClub:null,myKit:myKitId(),oppKit:'home'});
  const hello={v:NET_V,duel:NET.duel,mode:NET.mode,sq:ln,res:NET.myBench,club:NET.myClub,kit:NET.myKit,tac:cfg.tac};
  netListen(r,'hello',m=>{if(m.sameTab)NET.me=m.peer});
  netListen(r,'full',m=>{const d=m.data;if(d&&d.to===NET.me&&!NET.on){netLeave();$('mpov').hidden=false;
    mpStatus(d.why==='version'?'Utilisez la même version du jeu pour jouer ensemble.':d.why==='mode'?`Ce salon est en mode « ${d.duel?'ancienne Coupe Duel':MODE_NAME[d.mode]||'?'} ». Retourne à l'accueil et choisis ce mode pour le rejoindre.`:'Ce salon a déjà deux joueurs.',true)}});
  netListen(r,'welcome',m=>{
    const d=m.data;if(!d||d.to!==NET.me||NET.on||d.mode!==NET.mode||!!d.duel!==NET.duel)return;
    const sq=validSquad(d.sq,d.club??null);if(!sq||!!d.club!==(NET.mode==='club'))return;
    NET.pitch=isGround(d.pitch)?d.pitch:'ganbare';NET.otherBench=[];
    NET.hostPeer=m.peer;NET.opp=sq;NET.oppClub=d.club??null;NET.oppKit=kitIn(d.kit);NET.len=[120,180,300].includes(d.len)?d.len:180;NET.match=Number.isInteger(d.n)?d.n:0;
    NET.on=true;$('mpov').hidden=true;showIntro();
  });
  wireGuestGame(r);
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
// Coupe des amis — le salon organise le tirage et ne transporte aucun instantané des matchs.
let CUP=null,cupAttempt=0,inviteCode=(location.hash.match(/^#coupe=([A-Z]{5})$/i)?.[1]||'').toUpperCase();
const cupRand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>CODE_ABC[x%CODE_ABC.length]).join('');
const cupStr=x=>typeof x==='string'?x.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ').slice(0,16):'';
const cupWho=(d,id)=>d.players.find(p=>p.id===id);
const cupMatches=d=>d.rounds.flat();
const cupFinal=d=>d.rounds.at(-1)?.[0];
const cupDone=()=>!!CUP?.d&&cupFinal(CUP.d)?.w!=null;
const inGame=(g,id)=>g.a===id||g.b===id;
const cupVs=(g,id)=>g.a===id?g.b:g.a;
const cupNameOf=(d,i)=>['Finale','Demi-finales','Quarts de finale'][d.rounds.length-i-1];
function gameFor(d,id){return cupMatches(d).find(g=>g.w==null&&inGame(g,id))}
function cupDraw(d){
 if(d.rounds.length||d.players.length<2||d.players.length>8)return;
 const ids=shuffle(d.players.map(p=>p.id));
 const size=2**Math.ceil(Math.log2(ids.length)),extra=ids.length-size/2;
 // Répartir les tours exempts de part et d’autre du tableau, sans duel vide.
 const priority=size===8?[1,3,2,0]:size===4?[1,0]:[0];
 let n=1;
 for(let count=size/2,level=0;count>=1;count/=2,level++){
   d.rounds.push(Array.from({length:count},(_,i)=>({
     id:n++,level,a:level?null:ids[i],b:level?null:priority.indexOf(i)<extra?ids[size/2+priority.indexOf(i)]:'',
     ready:[],key:'',phase:'wait',w:null
   })));
 }
 cupAdvance(d);
}
function cupAdvance(d){
 for(const [level,games] of d.rounds.entries())for(const [i,g] of games.entries()){
   if(g.w!=null)continue;
   if(level){const prev=d.rounds[level-1];g.a=prev[i*2].w;g.b=prev[i*2+1].w}
   if(g.a==null||g.b==null)continue;
   const a=cupWho(d,g.a),b=cupWho(d,g.b);
   if(a&&!a.left&&b&&!b.left)continue;
   g.w=a&&!a.left?a.id:b&&!b.left?b.id:'';
   g.reason=!level&&!b?'Exemption':'Forfait';g.phase='done';
 }
}
function cupScore(g,score,tab){
 const ok=v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isSafeInteger(x)&&x>=0&&x<1000);
 if(!ok(score))return false;
 const tied=score[0]===score[1];if(tied?(!ok(tab)||tab[0]===tab[1]):tab!=null)return false;
 const [a,b]=tied?tab:score;
 g.w=a>b?g.a:g.b;g.score=score.slice();g.tab=tab?.slice()||null;g.phase='done';return true
}
function cupValidate(p){
 if(!p||!/^p[A-Z]{9}$/.test(p.id)||!cupStr(p.name)||!Object.hasOwn(CLUB,p.club))return null;
 const sq=validSquad(p.sq,p.club);if(!sq)return null;
 return {id:p.id,name:cupStr(p.name),sq,club:p.club,kit:kitIn(p.kit),tac:['eq','def','off'].includes(p.tac)?p.tac:'eq'};
}
function cupBusy(on){
 for(const id of ['mpJoin','mpCreate','cupName','mpCode'])$(id).disabled=on
}
function cupClosed(c,why){
 if(CUP!==c)return;
 if(cupDone()){c.closed=true;clearInterval(c.tick);return}
 c.closed=true;
 if(c.active)cupDetach(c);
 if(!c.joined){cupAbort(c,why);return}
 clearInterval(c.tick);$('hubConfirm').hidden=true;cupBoard();$('hubAlert').textContent=why;
}
function cupAbort(c,msg){
 if(CUP!==c)return;
 CUP=null;++cupAttempt;clearInterval(c.tick);clearTimeout(c.joinTimer);
 for(const fn of c.subs)fn();c.r.leave().catch(()=>{});
 cupBusy(false);if(msg)mpStatus(msg,true);
}
function cupBroadcast(c){
 const d=c.d;d.rev++;
 c.r.emit('tree',d).catch(()=>cupClosed(c,'Le salon est inaccessible.'));
 cupSync(c);
}
function cupDrop(c,id){
 const d=c.d,p=cupWho(d,id);if(!p||p.left||cupDone())return;
 c.peers.forEach((v,k)=>{if(v===id)c.peers.delete(k)});
 if(!d.rounds.length)d.players=d.players.filter(p=>p.id!==id);
 else{p.left=true;cupAdvance(d)}
 cupBroadcast(c);
}
function cupHost(c,peer,cmd,self=false){
 if(CUP!==c||!c.host||!cmd||c.closed||cupDone()&&cmd.op!=='enter')return;
 const d=c.d,pid=self?c.id:c.peers.get(peer);
 if(cmd.op==='enter'&&!self){
   const deny=error=>c.r.emit('rejectCup',{id:cmd.p?.id,error}).catch(()=>{});
   if(cmd.v!==NET_V)return deny('Utilisez la même version du jeu.');
   const p=cupValidate(cmd.p);
   if(!p)return deny('Composition ou pseudo invalide.');
   if(pid){if(pid===p.id)c.r.emit('tree',d).catch(()=>{});return}
   if(d.rounds.length)return deny('Le tirage a déjà eu lieu.');
   if(d.players.length>=8)return deny('Ce salon est complet.');
   if(d.players.some(q=>q.id===p.id||q.name.toLowerCase()===p.name.toLowerCase()))return deny('Ce pseudo est déjà pris dans le salon.');
   c.peers.set(peer,p.id);d.players.push(p);cupBroadcast(c);return
 }
 if(!pid||cupDone()||!cupWho(d,pid))return;
 if(cmd.op==='leave'){cupDrop(c,pid);return}
 if(cmd.op==='draw'&&self&&!d.rounds.length&&d.players.length>=2){cupDraw(d);cupBroadcast(c);return}
 const g=gameFor(d,pid);
 if(!g||cmd.game!==g.id||!g.a||!g.b)return;
 if(cmd.op==='ready'&&g.phase==='wait'){
   if(g.ready.includes(pid))return;
   g.ready.push(pid);
   if(g.ready.length===2){g.key=cupRand(12);g.phase='link';g.note='';
     const k=g.key;
     setTimeout(()=>{if(CUP===c&&g.key===k&&['link','open'].includes(g.phase))cupResetGame(c,g)},26000)
   }
 }else if(cmd.op==='cancel'&&g.phase==='wait')g.ready=g.ready.filter(id=>id!==pid);
 else if(cmd.op==='concede'){g.w=cupVs(g,pid);g.reason='Forfait';g.phase='done';cupAdvance(d)}
 else{
   if(!g.key||g.key!==cmd.key)return;
   if(cmd.op==='open'&&pid===g.a&&g.phase==='link')g.phase='open';
   else if(cmd.op==='live'&&pid===g.a&&g.phase==='open')g.phase='live';
   else if(cmd.op==='result'&&pid===g.a&&g.phase==='live'){
     if(!cupScore(g,cmd.score,cmd.tab))return;
     cupAdvance(d);
   }else if(cmd.op==='reset'&&['link','open','live'].includes(g.phase))return cupResetGame(c,g);
   else return
 }
 cupBroadcast(c)
}
function cupResetGame(c,g){
 if(CUP!==c||g.w!=null)return;
 g.key='';g.ready=[];g.phase='wait';g.note='Liaison interrompue. Relancez la rencontre.';cupBroadcast(c);
}
function cupSend(cmd){
 const c=CUP;if(!c||c.closed)return;
 if(c.host)cupHost(c,null,cmd,true);
 else c.r.emit('cupAction',cmd).catch(()=>cupClosed(c,'Le salon est inaccessible.'));
}
function cupListen(c){
 const {r}=c;
 const sub=(topic,fn)=>c.subs.push(r.on(topic,m=>{
   if(CUP!==c||m.sameTab||!m.data||c.closed)return;
   if(!c.host&&c.owner&&m.peer!==c.owner)return;
   fn(m.data,m.peer);
 }));
 if(c.host)sub('cupAction',(data,peer)=>cupHost(c,peer,data));
 else{
   sub('rejectCup',d=>{if(!c.joined&&d.id===c.id)cupAbort(c,String(d.error).slice(0,90))});
   sub('closeCup',()=>cupClosed(c,'L’hôte a fermé la coupe.'));
   sub('tree',(d,peer)=>{
     if(!Array.isArray(d.players)||!d.players.length||d.players.length>8||!d.players.every(cupValidate)||
       !cupWho(d,c.id)||d.code!==c.code||!isGround(d.pitch)||![120,180,300].includes(d.len)||
       !Array.isArray(d.rounds)||d.rounds.length>3||!Number.isInteger(d.rev)||d.rev<1)return;
     if(!d.rounds.every((round,i)=>Array.isArray(round)&&round.length===2**(d.rounds.length-1-i)&&round.every(g=>g&&g.level===i&&Number.isInteger(g.id)&&Array.isArray(g.ready)&&(!g.key||/^[A-Z]{12}$/.test(g.key))&&[g.a,g.b,g.w].every(id=>id==null||id===''||cupWho(d,id)))))return;
     c.last=performance.now();if(c.d&&c.d.rev>=d.rev)return;
     c.owner=peer;c.d=d;cupSync(c)
   });
 }
 c.subs.push(r.onPeers(ch=>{if(CUP!==c||c.closed)return;for(const p of ch.left||[]){
   if(!c.host&&p.peer===c.owner){
      setTimeout(()=>{if(CUP===c&&!c.closed)cupClosed(c,'L’hôte a quitté le salon.')},750);
   }
   if(c.host&&c.peers.has(p.peer)){
     const id=c.peers.get(p.peer);
     setTimeout(()=>{if(CUP===c&&c.peers.get(p.peer)===id)cupDrop(c,id)},1700)
   }
 }}));
}
async function cupEnter(host){
 if(CUP||$('mpCreate').disabled)return;
 const name=cupStr($('cupName').value),code=host?cupRand(5):$('mpCode').value.trim().toUpperCase();
 if(!name){$('cupName').focus();return mpStatus('Choisis un pseudo pour le tableau.',true)}
 if(!/^[A-Z]{5}$/.test(code))return mpStatus('Le code de la coupe contient cinq lettres.',true);
 if(myProblem())return mpStatus(myProblem(),true);
 const id='p'+cupRand(9),p=cupValidate({id,name,club:cfg.club,kit:cfg.kitMe,sq:lineup(cfg.sq),tac:cfg.tac});
 if(!p)return mpStatus('Vérifie ton effectif.',true);
 const t=++cupAttempt;cupBusy(true);mpStatus('Connexion au salon…');
 let r,actual=code;
 try{
   const lobby=await netLobby();if(t!==cupAttempt)return;
   if(!lobby)throw {code:'peer_error'};
   for(let j=0;;j++)try{
     const path='cup-'+actual.toLowerCase();
     r=await (lobby.kind==='peer'?lobby.join(path,host?'host':'guest'):lobby.join(path));break;
   }catch(e){if(!host||e.code!=='id_taken'||j>=4)throw e;actual=cupRand(5)}
   if(t!==cupAttempt){r.leave().catch(()=>{});return}
   cfg.nickname=name;save();
   const c=CUP={host,id,owner:host?null:r.hostId||null,code:actual,r,peers:new Map(),subs:[],last:performance.now(),joined:false,active:null,awarded:false};
   cupListen(c);
   r.presence({role:host?'host':'guest',cup:1}).catch(()=>{});
   if(host){
     c.d={code:actual,rev:0,len:cfg.len,pitch:selectedPitch(),players:[p],rounds:[]};
     cupBroadcast(c)
   }else{
     const hello={op:'enter',v:NET_V,p};
     cupSend(hello);
     c.joinTimer=setTimeout(()=>{if(CUP===c&&!c.joined)cupAbort(c,'Aucune réponse. Vérifie le code et la connexion de l’hôte.')},16000)
   }
   c.tick=setInterval(()=>{
     if(CUP!==c||c.closed||cupDone())return;
     if(!c.joined)return cupSend({op:'enter',v:NET_V,p});
     if(c.host)c.r.emit('tree',c.d).catch(()=>{});
     else if(performance.now()-c.last>55000)cupClosed(c,'L’hôte ne répond plus. La coupe est interrompue.');
     if(c.report&&cupMatches(c.d).find(g=>g.id===c.report.game)?.w==null)cupSend(c.report)
   },3300)
 }catch(e){
   if(t!==cupAttempt)return;
   if(CUP)cupAbort(CUP);
   cupBusy(false);mpStatus(netErr(e),true)
 }
}

// Chaque 1 contre 1 utilise son propre canal. Les autres ne reçoivent que le tableau.
function activeFixture(c){
 return c?.active?cupMatches(c.d).find(g=>g.id===c.active.id):null
}
function cupRoundTitle(){
 const c=CUP,g=activeFixture(c);
 if(!g)return 'Coupe des amis';
 return cupNameOf(c.d,g.level)+'   ·   '+cupWho(c.d,c.id).name+'  /  '+cupWho(c.d,cupVs(g,c.id)).name
}
function cupReport(score,tab){
 const c=CUP,g=activeFixture(c);if(!g||g.a!==c.id||g.w!=null)return;
 c.report={op:'result',score,tab,key:g.key,game:g.id};cupSend(c.report)
}
function cupRecap(){
 const c=CUP,g=activeFixture(c);if(!g||!S?.ended||g.w==null||$('end').hidden)return;
 const won=g.w===c.id,final=g===cupFinal(c.d),header=$('endBody').querySelector('.eh');
 header.querySelector('h2').textContent=final?(won?'COUPE REMPORTÉE !':'FINALE PERDUE'):won?'QUALIFIÉ !':'FIN DE PARCOURS';
 header.querySelector('p').textContent=cupRoundTitle()+(g.tab?'  ·  Tirs au but':'');
 $('rec2').textContent=final?'Victoire de '+cupWho(c.d,g.w).name+' · Coupe des amis':won?'Retrouve ton prochain adversaire dans le tableau.':'Suis les autres matchs dans le tableau.';
 if(final&&won&&!header.querySelector('.wonDuel'))header.insertAdjacentHTML('afterbegin',cupIcon('prize','wonDuel'));
}
function cupSync(c){
 if(CUP!==c)return;
 if(!c.joined){
  clearTimeout(c.joinTimer);c.joined=true;inviteCode='';mpStatus('');cupBusy(false);$('mpov').hidden=true;$('hubAlert').textContent='';
  $('hubConfirm').hidden=true;cupBoard();$('hubTitle').focus({preventScroll:true})
 }
 const d=c.d,final=cupFinal(d);
 if(final?.w!=null)clearInterval(c.tick);
 if(final?.w===c.id&&!c.awarded){c.awarded=true;c.newJacket=!cfg.duels;cfg.duels++;save();refreshOutfitBadge()}
 if(c.report&&cupMatches(d).some(g=>g.id===c.report.game&&g.w!=null))c.report=null;
 const old=activeFixture(c);
 if(old){
   if(old.w!=null){
     if(old.reason){cupDetach(c);cupBoard();return}
     if(!S?.ended||!c.active.playing){
       const marker=c.active;
       // Le récapitulatif détaillé arrive sur la liaison du match, parfois après le score du salon.
       if(!marker.resultWait)marker.resultWait=setTimeout(()=>{
         if(CUP!==c||marker!==c.active||S?.ended&&marker.playing)return;
         if(marker.playing&&NET.role==='guest')guestEnd({sc:[...old.score].reverse(),tab:old.tab?[...old.tab].reverse():null});
         else{cupDetach(c);cupBoard()}
       },2000);
     }
     cupRecap();return
   }
   if(old.key!==c.active.key){cupDetach(c);cupBoard();return}
   return
 }
 const g=gameFor(d,c.id);
 if(!$('hubConfirm').hidden&&c.askGame&&(!g||g.id!==c.askGame))$('hubConfirm').hidden=true;
 cupPaint();
 if(g&&((g.a===c.id&&g.phase==='link')||(g.b===c.id&&g.phase==='open')))cupConnect(c,g)
}
async function cupConnect(c,g){
 const host=g.a===c.id,key=g.key,me=cupWho(c.d,c.id),other=cupWho(c.d,cupVs(g,c.id));
 const marker=c.active={key,id:g.id,playing:false};
 const valid=()=>CUP===c&&c.active===marker&&!c.closed;
 let r;
 try{
   const lobby=await netLobby(),path='cup-game-'+key.toLowerCase();
   r=await (lobby.kind==='peer'?lobby.join(path,host?'host':'guest'):lobby.join(path));
   if(!valid()){r.leave().catch(()=>{});return}
   netReset();
   Object.assign(NET,{room:r,role:host?'host':'guest',duel:true,mode:'club',code:c.code,pitch:c.d.pitch,len:c.d.len,
     mine:me.sq.slice(),opp:other.sq.slice(),myClub:me.club,oppClub:other.club,myKit:me.kit,oppKit:other.kit,
     myBench:[],otherBench:[],gtac:other.tac,inp:null});
   r.presence({role:NET.role,v:NET_V}).catch(()=>{});
   const intro=()=>{
     if(!valid()||marker.playing)return;
     marker.playing=true;NET.on=true;$('cupHub').hidden=true;$('hubConfirm').hidden=true;
     showIntro('club');
   };
   const lost=()=>{if(valid())cupLinkLost('Connexion au match interrompue.')};
   NET.unsub.push(r.onPeers(ch=>{if(ch.left?.some(p=>p.peer===(host?NET.peer:NET.hostPeer)))lost()}));
   netListen(r,'bye',m=>{if(!m.sameTab&&m.peer===(host?NET.peer:NET.hostPeer))lost()});
   if(host){
     wireHostGame(r);
     netListen(r,'pair',m=>{
       if(m.sameTab||!valid()||m.data?.id!==other.id||m.data.key!==key||NET.peer&&NET.peer!==m.peer)return;
       NET.peer=m.peer;
       r.emit('paired',{id:other.id,key}).catch(lost);
     });
     netListen(r,'okPair',m=>{
       if(!valid()||marker.playing||m.peer!==NET.peer||m.data?.key!==key)return;
       cupSend({op:'live',game:g.id,key});intro()
     });
     cupSend({op:'open',game:g.id,key})
   }else{
     wireGuestGame(r);
     netListen(r,'paired',m=>{
       if(!valid()||m.sameTab||m.data?.id!==c.id||m.data.key!==key||r.hostId&&m.peer!==r.hostId)return;
       NET.hostPeer=m.peer;intro();r.emit('okPair',{key}).catch(lost)
     });
     const ping=()=>{if(valid()&&!marker.playing)r.emit('pair',{id:c.id,key}).catch(lost)};
     ping();NET.timers.push(setInterval(ping,800))
   }
 }catch(e){if(valid())cupSend({op:'reset',key,game:g.id})}
}
function cupLinkLost(msg){
 const c=CUP,marker=c?.active,g=activeFixture(c);
 if(!g||g.w!=null||S?.ended&&marker.playing||marker.broken)return;
 marker.broken=true;running=false;updateMatchAudio();
 if(marker.playing){$('netP').textContent=msg;$('netov').hidden=false}
 setTimeout(()=>{
   if(CUP!==c||c.active!==marker||activeFixture(c)?.w!=null)return;
   cupSend({op:'reset',game:marker.id,key:marker.key})
 },2200)
}
function cupDetach(c){
 if(!c.active)return;
 clearTimeout(c.active.resultWait);c.active=null;running=false;clearPitchInput();
 if(NET.room)netLeave();
 S=null;updateMatchAudio();
}
function cupBoard(){
 running=false;['home','guide','gameHeader','squad','stadium','end','intro','pause','mercy','netov','mpov'].forEach(k=>$(k).hidden=true);
 document.body.classList.remove('home-open');$('cupHub').hidden=false;
 window.scrollTo(0,0);updateMatchAudio();cupPaint()
}
function cupReturn(){
 const c=CUP,g=activeFixture(c);if(!c)return;
 if(g&&g.w==null&&c.active.playing&&!S?.ended&&!c.closed){
   if(!confirm('Déclarer forfait pour ce match ? Ton adversaire passera au tour suivant.'))return;
   cupSend({op:'concede',game:g.id})
 }
 if(CUP!==c)return;
 cupDetach(c);cupBoard()
}
function cupExit(){
 const c=CUP;if(!c)return;
 if(!c.closed&&!cupDone()){
  if(c.host)c.r.emit('closeCup',{}).catch(()=>{});
  else cupSend({op:'leave'})
 }
 cupDetach(c);cupAbort(c);
 $('cupHub').hidden=$('hubConfirm').hidden=true;openFieldMode('duel')
}
function cupAsk(){
 if(CUP)CUP.askGame=null;
 const c=CUP;if(!c)return;
 const g=gameFor(c.d,c.id);
 if(c.closed||cupDone()||(!c.host&&c.d.rounds.length&&!g))return cupExit();
 $('hubQuestion').textContent=c.host?'Tu organises la coupe. Quitter ferme le salon pour tout le monde.':c.d.rounds.length?'Quitter la coupe et déclarer forfait ?':'Quitter le salon ?';
 $('hubConfirm').hidden=false;$('hubStay').focus()
}
$('hubStay').onclick=()=>$('hubConfirm').hidden=true;
$('hubLeave').onclick=()=>{const game=CUP?.askGame;if(!game)return cupExit();CUP.askGame=null;$('hubConfirm').hidden=true;cupSend({op:'concede',game})};$('hubQuit').onclick=cupAsk;
function cupIcon(prefix,cls='cupMark'){
 return '<div class="'+cls+'">'+$('arrivalCup').querySelector('svg').outerHTML.replaceAll('sakura',prefix)+'</div>'
}


const cupButton=(op,label,kind='',off=false)=>`<button type="button" class="${kind}" data-op="${op}" ${off?'disabled':''}>${label}</button>`;
function cupPaint(){
 const c=CUP;if(!c?.d)return;
 const d=c.d,me=c.id,org=d.players[0],count=d.players.length,done=cupDone(),root=$('hubMain');
 const keep=document.activeElement?.dataset.op,scroll=root.querySelector('.tree')?.scrollLeft||0;
 const badge=p=>'<img alt="" class="crest logo" data-badge="'+p.club+'">';
 const name=p=>esc(p.name),you=p=>p.id===me?'<i>Toi</i>':'';
 const meta=`<div class="hubMeta"><b>${count} joueur${count>1?'s':''}</b><span>${esc(CAMPUS[d.pitch].ground)}</span><span>${d.len/60} min</span><span>Élimination directe</span></div>`;
 const foot=`<div class="hubFoot">${c.closed?'Salon fermé':done?'Résultats définitifs':c.host?'Garde cet onglet ouvert jusqu’à la finale, même si tu es éliminé.':'Salon de '+name(org)+' · Le tableau se met à jour automatiquement.'}</div>`;
 $('hubQuit').textContent=done||c.closed?'Retour':'Quitter';
 if(!d.rounds.length){
   root.innerHTML=`<div class="cupLobby"><div class="cupInvite">
    ${cupIcon('lobby')}<div class="hubOver">Code du salon</div><strong id="hubCode">${c.code}</strong>
    <div>${cupButton('invite','Copier l’invitation','goldBtn',c.closed)}</div>
    <p>Envoie le code à tes amis. Dans la même version du jeu, ouvrez <b>Coupes → Coupe des amis</b> et choisissez chacun votre club.</p>
    </div><div class="cupRoster"><h3>Dans le salon <span>${count} / 8</span></h3>
    ${d.players.map(p=>`<div class="hubPlayer">${badge(p)}<div><b>${name(p)}</b>${you(p)}<small>${esc(CLUB[p.club].name)}</small></div>${p===org?'<em>Hôte</em>':''}</div>`).join('')}
    ${count<8?'<div class="hubVacant"><span>+</span> En attente d’amis…</div>':''}
    <div class="cupStart">${c.host?cupButton('draw','Tirer au sort','goldBtn',count<2||c.closed):''}<small>${c.host?(count<2?'2 joueurs minimum':'Le tirage ferme les inscriptions.'):'L’hôte lance le tirage au sort.'}</small></div></div></div>${meta}${foot}`
 }else{
   const g=gameFor(d,me),other=g&&cupWho(d,cupVs(g,me)),ready=g?.ready.includes(me);
   const winner=cupWho(d,cupFinal(d)?.w),live=cupMatches(d).filter(m=>m.phase==='live').length;
   let top='En tribune',lead='Tu peux suivre la suite de la coupe.',hint=live?live+' match'+(live>1?'s':'')+' en cours':'En attente des prochains résultats',act='';
   if(done){
     top=winner?'Coupe des amis  ·  Champion':'Coupe terminée';
     lead=winner?(winner.id===me?'Tu remportes la coupe&nbsp;!':name(winner)+' remporte la coupe&nbsp;!'):'Aucun vainqueur';
     hint=c.newJacket?'Tenue « Or du quartier » débloquée au vestiaire':winner?esc(CLUB[winner.club].name)+' · '+name(winner):'Les derniers participants ont quitté le salon.'
   }else if(c.closed){top='Fin de la session';lead='Coupe interrompue';hint=''}
   else if(g){
     top=cupNameOf(d,g.level)+'  ·  Match '+g.id;
     lead=other?'Face à '+name(other):'Ta place est réservée';
     hint=other?esc(CLUB[other.club].name)+' · '+(g.phase!=='wait'?'Connexion au match…':ready?'En attente de ton adversaire…':g.ready.length?'Ton adversaire est prêt !':'Validez tous les deux pour jouer.'):'Ton adversaire sera connu à la fin de son match.';
     if(g.note&&g.phase==='wait'&&!ready)hint=esc(g.note);
     if(other&&g.phase==='wait')act=cupButton(ready?'cancel':'ready',ready?'Annuler':'Je suis prêt','goldBtn')+cupButton('pass','Forfait','passBtn')
   }
   const lane=(m,id,idx)=>{
     const p=cupWho(d,id),score=m.score?.[idx],pk=m.tab?.[idx];
     return `<div class="hubLane ${p&&m.w===id?'victor':''}">
     ${p?badge(p):'<span class="hubEmpty"></span>'}
     <span title="${p?name(p)+' · '+esc(CLUB[p.club].name):''}">${p?name(p):id===null?'À déterminer':!m.level?'Exemption':'Forfait'}</span>${p?you(p):''}
     <b>${score!=null?(pk!=null?'<small>('+esc(pk)+')</small> ':'')+esc(score):m.w===id&&id?'✓':p&&m.w==null&&m.ready.includes(p.id)&&m.phase==='wait'?'✓':''}</b></div>`
   };
   const board=d.rounds.map((list,i)=>`<div class="hubRound"><h3>${cupNameOf(d,i)}</h3>
    ${list.map((m,k)=>`<div class="hubPair ${k%2?'even':'odd'}"><article class="hubMatch ${m===g?'current':''}"><div class="hubMatchTitle"><span>M${m.id}</span><b class="${m.phase==='live'?'live':''}">${m.w!=null?esc(m.reason||(m.tab?'Tirs au but':'Terminé')):m.phase==='live'?'En jeu':m.phase!=='wait'?'Connexion':!m.a||!m.b?'En attente':m.ready.length?'1 / 2 prêt':'À jouer'}</b></div>${lane(m,m.a,0)}${lane(m,m.b,1)}</article></div>`).join('')}</div>`).join('');
   root.innerHTML=`<div class="hubNotice ${done?'champ':''}">${done?cupIcon('medal'):other?badge(other):''}<div class="noticeText"><div class="hubOver">${top}</div><h3>${lead}</h3><span>${hint}</span></div><div class="hubActions">${act}</div></div>
   <div class="tree" tabindex="0" aria-label="Tableau des rencontres"><div class="branches" style="--rounds:${d.rounds.length}">${board}</div></div>${meta}${foot}`;
   const tree=root.querySelector('.tree'),focus=done?'end':g?.level;
   if(done&&c.focus!==focus)tree.scrollLeft=tree.scrollWidth;
   else if(g&&focus!==c.focus){const cell=tree.querySelector('.current');tree.scrollLeft=cell?cell.getBoundingClientRect().left-tree.getBoundingClientRect().left-12:0}
   else tree.scrollLeft=scroll;
   c.focus=focus
 }
 for(const img of root.querySelectorAll('img[data-badge]'))img.src=CLUB[img.dataset.badge].logo;
 if(keep)root.querySelector('[data-op="'+keep+'"]')?.focus({preventScroll:true})
}
$('cupName').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('mpCode').value?mpJoin():$('mpCode').focus();if(e.key==='Escape')closeMp()});
$('hubMain').onclick=async e=>{
 const op=e.target.closest('button')?.dataset.op,c=CUP;if(!op||!c||c.closed)return;
 const g=gameFor(c.d,c.id);
 $('hubAlert').textContent='';
 if(op==='invite'){
   const link=/^https?:$/.test(location.protocol)?location.origin+location.pathname+'#coupe='+c.code:'Coupes → Coupe des amis → Rejoindre';
   const confirmCopy=()=>{
     if(CUP!==c||c.d.rounds.length)return;
     const button=$('hubMain').querySelector('[data-op=invite]');
     if(!button)return;
     button.textContent='Invitation copiée ✓';
     setTimeout(()=>{if(button.isConnected)button.textContent='Copier l’invitation'},2500);
   };
   const invitation='Sakkā Kurikku · Coupe des amis · Code '+c.code+'\n'+link;
   try{await navigator.clipboard.writeText(invitation);confirmCopy()}
   catch{
     const ta=document.createElement('textarea');ta.value=invitation;ta.style='position:fixed;left:-4000px';document.body.append(ta);ta.select();
     let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();
     if(CUP!==c||c.d.rounds.length)return;
     if(ok)return confirmCopy();
     if(!ok){const range=document.createRange();range.selectNodeContents($('hubCode'));getSelection().removeAllRanges();getSelection().addRange(range)}
     $('hubAlert').textContent='Copie le code sélectionné avec Ctrl+C ou ⌘C.'
   }
 }else if(op==='pass'&&g){
   c.askGame=g.id;$('hubQuestion').textContent='Déclarer forfait ? Ton adversaire passera au tour suivant.';
   $('hubConfirm').hidden=false;$('hubStay').focus()
 }else if(op==='draw'||(g&&['ready','cancel'].includes(op)))cupSend({op,game:g?.id})
};


function netStartHost(){
  NET.lastInp=performance.now();NET.inp=null;NET.pendingSw=false;
  Object.assign(NET.gin,{keys:{},charge:0,rDown:0,shootReq:false,passReq:false,slideReq:false,tSprint:false});
  NET.seen={shot:0,pass:0,sl:0,sw:0};NET.match++;NET.rec=true;NET.evs=[];NET.sendT=0;
  const r=NET.room;if(!r)return;
  const n=NET.match;for(const d of[0,400,1000])setTimeout(()=>{if(NET.room===r&&NET.match===n)r.emit('start',{n}).catch(()=>{})},d);
}
function netSnapshot(){
  return withGuest(()=>{
    const P=S.P,ix=p=>p&&P.includes(p)?(P.indexOf(p)+5)%10:-1,now=performance.now();
    const order=[...P.slice(5),...P.slice(0,5)];
    const pl=order.map(p=>[r1(p.x),r1(p.y),r1(p.vx),r1(p.vy),r2(p.fx),r2(p.fy),r2(Math.max(0,p.sl)),r2(Math.max(0,p.stun)),p.human?1:0,r2(p.stam),r2(p.airAnim),p.airGesture==='header'?1:p.airGesture==='volley'?2:0,r2(p.boost),r2(Math.max(0,p.kc)),r2(p.hold),r2(Math.min(900,Math.max(0,p.skl.left))),p.id,r2(limitOf(p))]);
    const b=S.ball;
    const o={n:NET.match,weather:S.sky,tab:S.shootout?[S.shootout.sc[1],S.shootout.sc[0]]:null,ht:Math.round(now),pl,rest:S.benches[1].map(p=>[p.id,r2(p.stam),r2(limitOf(p))]),
      b:[r1(b.x),r1(b.y),r1(b.z),r1(b.vx),r1(b.vy),r1(b.vz),ix(b.owner),b.fire?1:0,GLOW_KEY(b.glow),b.finish||0,ix(b.shotBy),b.deflected?1:0,b.kid,ix(b.last)],
      sc:[S.score[0],S.score[1]],t:r2(S.t),st:S.state,mt:r2(S.msgT),nx:S.next,fz:r2(S.freeze),sk:r2(S.shake),
      cb:S.combo,cbt:r2(S.comboT),fi:r2(S.fire),ct:S.containing?1:0,
      bf:S.buf&&S.buf.kind==='shot'&&S.buf.air?ix(P.find(p=>p.team===0&&p.id===S.buf.id)):-1,
      sub:S.state==='goal'?S.sub:'',scr:ix(S.scorer),
      cut:S.cut?[S.cut.id,S.cut.team,S.cut.txt,Math.round(now-S.cut.t)]:0,
      hm:S.headMoment&&now-S.headMoment.t<700?[S.headMoment.id,r1(S.headMoment.x),r1(S.headMoment.y),Math.round(now-S.headMoment.t)]:0,
      fh:S.frameHit&&now-S.frameHit.t<500?[r1(S.frameHit.x),r1(S.frameHit.y),r1(S.frameHit.z),S.frameHit.bar?1:0,Math.round(now-S.frameHit.t)]:0,
      sp:S.sp?[S.sp.type,S.sp.team,r2(S.sp.t),S.sp.auto,r1(S.sp.x),r1(S.sp.y),ix(S.sp.taker)]:0,pk:pkPacket(S.sp?.pk,S.shootout),
      ev:NET.evs.filter(e=>now-e.t<900).slice(-18).map(e=>[e.i,e.k,e.a])};
    if(draftActive()&&Object.keys(S.links[1]).length)o.aff={...S.links[1]};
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
  $('pause').hidden=true;S.ended=true;running=false;sfx('final');updateMatchAudio();
  const[a,c]=S.shootout?.sc||S.score,r=a>c?'v':a<c?'d':'n';

  renderEnd(r,false);$('rec2').textContent="Match en ligne : pas compté dans ton bilan.";$('end').hidden=false;finishOnline();
  const flip=k=>k[0]==='0'?'1'+k.slice(1):'0'+k.slice(1);
  // Copies obligatoires : withGuest remet les tableaux à l'endroit en sortant, sur place.
  const data=withGuest(()=>{const L=S.log,pl={};for(const k in L.pl)pl[flip(k)]=L.pl[k];
    return{n:NET.match,weather:S.sky,pairs:S.links[1],played:Array.from(S.used.keys()).filter(k=>k.startsWith("1:")).map(k=>k.slice(2)),tab:S.shootout?[...S.shootout.sc].reverse():null,changes:[S.changes[1],S.changes[0]],sc:[S.score[0],S.score[1]],shots:[...L.shots],onT:[...L.onT],stops:[...L.stops],slideWin:[...L.slideWin],pokeWin:[...L.pokeWin],poss:L.poss.map(r1),fouls:[...(S.foulsBy||[0,0])],
      scorers:L.scorers.slice(-24).map(s=>({team:1-s.team,id:s.id,n:s.n,min:s.min,how:s.how})),pl,style:S.style,best:S.best,ud:S.ud,ot:S.ot}});
  const n=NET.match,r0=NET.room;
  r0.emit('end',data).catch(()=>{});
  for(const d of[400,1200,2400])setTimeout(()=>{if(NET.room===r0&&NET.match===n&&!running)r0.emit('end',data).catch(()=>{})},d);
  NET.rec=false;
}
// ----- invitée -----
function guestStart(n){
  Centre.close();
  NET.shot=null;NET.pass=null;NET.seq={shot:0,pass:0,sl:0,sw:0};NET.match=n;NET.started=true;NET.snaps=[];NET.off=null;NET.lastEv=0;NET.lastSnap=performance.now();
  ac();['intro','end','netov'].forEach(i=>$(i).hidden=true);
  clearPitchInput();charge=0;mouse.down=false;newMatch();running=true;Centre.sendPlan();hud();updateMatchAudio();
}
const okNum=(v,a,b,d=0)=>Number.isFinite(v)?clamp(v,a,b):d;
function guestSnap(d){
  if(S)Centre.guestSky(d.weather);
  if(!Array.isArray(d.pl)||d.pl.length!==10||!Array.isArray(d.b)||!Number.isFinite(d.ht))return;
  const now=performance.now(),o=now-d.ht;
  NET.off=NET.off==null||o<NET.off?o:NET.off+(o-NET.off)*.02;
  NET.lastSnap=now;
  if(NET.snaps.length&&d.ht<=NET.snaps[NET.snaps.length-1].ht)return;
  if(S&&!S.entered&&draftActive()&&d.aff)Centre.syncEnd({weather:d.weather,pairs:d.aff});
  NET.snaps.push(d);if(NET.snaps.length>8)NET.snaps.shift();
  if(Array.isArray(d.ev))for(const e of d.ev){if(!Array.isArray(e)||!(e[0]>NET.lastEv))continue;NET.lastEv=e[0];guestEvent(e[1],Array.isArray(e[2])?e[2]:[])}
}
function guestEvent(k,a){
  if(k==='t'&&typeof a[0]==='string')say(a[0].slice(0,40),okNum(a[1],-50,W+50,W/2),okNum(a[2],-50,H+50,H/2),typeof a[3]==='string'&&/^#[0-9a-f]{3,8}$/i.test(a[3])?a[3]:'#fff');
  else if(k==='s'&&typeof a[0]==='string')sfx(a[0],okNum(a[1],-50,W+50,W/2),okNum(a[2],0,3,1));
  else if(k==='g')sfxGoal(!!a[0]);
  else if(k==='miss'&&Number.isInteger(a[0])&&S.P[a[0]])S.P[a[0]].rattle=performance.now();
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
    NET.room.emit('inp',{n:NET.match,mx:r1(mouse.x),my:r1(mouse.y),dn:mouse.down?1:0,ux,uy,spr:keys.shift||tSprint?1:0,ct:keys.c||(rDown&&now-rDown>200)?1:0,
      sh:NET.shot,pa:NET.pass,sl:NET.seq.sl,sw:NET.seq.sw,tac:cfg.tac,pk:pkInput()}).catch(()=>{});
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
  syncGuestPlayers(c);for(let i=0;i<10;i++){const p=S.P[i],A=a.pl[i],C=c.pl[i];if(!Array.isArray(A)||!Array.isArray(C))continue;
    p.x=L(0,0,A,C);p.y=L(1,0,A,C);p.vx=okNum(C[2],-2000,2000);p.vy=okNum(C[3],-2000,2000);p.fx=okNum(C[4],-1,1,1);p.fy=okNum(C[5],-1,1);
    p.sl=okNum(C[6],0,5);p.stun=okNum(C[7],0,9);p.human=C[8]===1;p.stam=okNum(C[9],0,1,1);p.cap=okNum(C[17],.30,1,1);p.airAnim=okNum(C[10],0,1);p.airGesture=C[11]===1?'header':C[11]===2?'volley':null;
    p.boost=okNum(C[12],0,20);p.kc=okNum(C[13],-1,5);p.hold=okNum(C[14],0,30);p.skl.left=okNum(C[15],0,999);
    p.ph+=Math.hypot(p.vx,p.vy)*dt*.075}
  const B=S.ball,ba=a.b,bc=c.b,P=i=>Number.isInteger(i)&&i>=0&&i<10?S.P[i]:null;
  B.x=L(0,0,ba,bc);B.y=L(1,0,ba,bc);B.z=Math.max(0,L(2,0,ba,bc));B.vx=okNum(bc[3],-3000,3000);B.vy=okNum(bc[4],-3000,3000);B.vz=okNum(bc[5],-3000,3000);
  B.owner=P(bc[6]);B.fire=bc[7]===1;B.glow=GLOW_OF(bc[8]);B.finish=FINISH[bc[9]]?bc[9]:null;B.shotBy=P(bc[10]);B.deflected=bc[11]===1;B.kid=okNum(bc[12],0,1e9);B.last=P(bc[13]);
  const sc=Array.isArray(c.sc)?c.sc.map(v=>okNum(v,0,99)):[0,0];
  if(sc[0]!==S.score[0]||sc[1]!==S.score[1]){S.score=sc;hud()}
  if(cupOn()&&Array.isArray(c.tab)&&!S.shootout){if($('centre').open)Centre.close();if(benchOpen())closeBench();$('hB').disabled=true;S.shootout={sc:[0,0]}}
  if(S.shootout&&Array.isArray(c.tab))S.shootout.sc=[0,1].map(i=>okNum(c.tab[i],0,999));
  S.t=okNum(L(0,0,[a.t],[c.t]),0,600);S.state=['play','goal','set'].includes(c.st)?c.st:'play';
  S.msgT=okNum(L(0,0,[a.mt],[c.mt]),0,9);S.next=c.nx===1?1:0;S.freeze=okNum(L(0,0,[a.fz],[c.fz]),0,9);S.shake=okNum(c.sk,0,2);
  S.combo=okNum(c.cb,0,99);S.comboT=okNum(c.cbt,0,9);S.fire=okNum(c.fi,0,20);S.containing=c.ct===1;
  const bf=P(c.bf);S.buf=bf?{kind:'shot',id:bf.id,air:true}:null;
  S.sub=typeof c.sub==='string'?c.sub.slice(0,60):'';S.scorer=S.state==='goal'?P(c.scr):null;
  if(Array.isArray(c.cut)&&Object.prototype.hasOwnProperty.call(DB,c.cut[0])){const id=c.cut[0],t=now-okNum(c.cut[3],0,5000);if(!S.cut||S.cut.id!==id||Math.abs(S.cut.t-t)>300)S.cut={id,team:c.cut[1]===1?1:0,n:DB[id].n,txt:String(c.cut[2]).slice(0,30),t}}
  if(Array.isArray(c.hm)&&Object.prototype.hasOwnProperty.call(DB,c.hm[0])){const t=now-okNum(c.hm[3],0,5000);if(!S.headMoment||Math.abs(S.headMoment.t-t)>300)S.headMoment={id:c.hm[0],image:headImage(c.hm[0]),x:okNum(c.hm[1],0,W),y:okNum(c.hm[2],0,H),t}}
  if(Array.isArray(c.fh)){const t=now-okNum(c.fh[4],0,5000);if(!S.frameHit||Math.abs(S.frameHit.t-t)>300)S.frameHit={x:okNum(c.fh[0],0,W),y:okNum(c.fh[1],0,H),z:okNum(c.fh[2],0,99),bar:c.fh[3]===1,t}}
  if(Array.isArray(c.sp)&&['pen','fk'].includes(c.sp[0]))S.sp={type:c.sp[0],team:c.sp[1]===1?1:0,t:okNum(c.sp[2],0,99),auto:okNum(c.sp[3],0,99),x:okNum(c.sp[4],0,W),y:okNum(c.sp[5],0,H),taker:P(c.sp[6])};
  else S.sp=null;
  pkRemote(S.sp,c,a,k,dt);
  const bs=Math.hypot(B.vx,B.vy),colored=B.glow||(B.fire?DEFAULT_FIRE:null);
  if(!B.owner&&(bs>495||colored&&bs>165))S.fx.push({x:B.x+(Math.random()-.5)*11,y:B.y-B.z+(Math.random()-.5)*11,t:now,r:2+Math.random()*(colored?4.7:2.5),color:colored?.hot});
}
function guestEnd(d){
  if(!S||S.ended)return;
  Centre.syncEnd(d);
  const arr=v=>Array.isArray(v)&&v.length===2?v.map(x=>okNum(+x,0,9999)):[0,0];
  const L=S.log;
  for(const k of['shots','onT','stops','slideWin','pokeWin','poss'])L[k]=arr(d[k]);
  $('pause').hidden=true;S.changes=arr(d.changes);S.foulsBy=arr(d.fouls);S.score=arr(d.sc);hud();
  const HOW=['pen.','tête','volée','','csc'];
  L.scorers=Array.isArray(d.scorers)?d.scorers.slice(-24).filter(s=>s&&typeof s.n==='string').map(s=>({team:s.team===1?1:0,n:s.n.slice(0,30),min:Math.round(okNum(+s.min,0,99)),how:HOW.includes(s.how)?s.how:''})):[];
  L.pl={};if(d.pl&&typeof d.pl==='object')for(const p of S.used.values()){const s=d.pl[p.k];if(s&&typeof s==='object')L.pl[p.k]={g:okNum(+s.g,0,99),a:okNum(+s.a,0,99),sh:okNum(+s.sh,0,99),tk:okNum(+s.tk,0,99),sv:okNum(+s.sv,0,99),ps:okNum(+s.ps,0,999),ok:okNum(+s.ok,0,999)}}
  S.style=Math.round(okNum(+d.style,0,1e7));S.best=Math.round(okNum(+d.best,0,999));S.ud=Math.round(okNum(+d.ud,0,999));S.ot=Math.round(okNum(+d.ot,0,999));
  S.ended=true;running=false;sfx('final');updateMatchAudio();
  NET.started=false;
  if(cupOn()&&Array.isArray(d.tab))S.shootout={sc:arr(d.tab)};
  const[a,c]=S.shootout?.sc||S.score;renderEnd(a>c?'v':a<c?'d':'n',false);
  $('rec2').textContent="Match en ligne : l'hôte peut relancer une revanche.";$('end').hidden=false;finishOnline();
}
function netIntro(mine){
  $('hP').hidden=true;
  $('introTitle').textContent=cupOn()?cupRoundTitle():'Match en ligne · salon '+NET.code;
  $('kick').hidden=NET.role==='guest';
  $('introWait').hidden=NET.role!=='guest';
  $('again').hidden=NET.role==='guest';
  $('toSquad').textContent=cupOn()?'Voir le tableau':'Quitter le salon';
}
function netIntroOff(){$('again').disabled=false;$('again').textContent='Rejouer';$('hP').hidden=false;$('introTitle').textContent='Avant-match';$('kick').hidden=false;$('introWait').hidden=true;$('again').hidden=false;$('toSquad').textContent='Vestiaire'}
$('mpOpen').addEventListener('click',()=>{ac();openMp()});
$('mpClose').addEventListener('click',closeMp);
$('mpCreate').addEventListener('click',mpCreate);
$('mpJoin').addEventListener('click',mpJoin);
$('mpCode').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')mpJoin()});
$('mpCode').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,$('mpCode').maxLength)});
$('netBack').addEventListener('click',toSquad);

