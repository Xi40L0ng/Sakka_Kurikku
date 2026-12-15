// ---------- Tournoi (mode « Coupe Sakura ») ----------
// Une partie = 3 matchs à élimination directe. Avant chaque match, deux étapes où l'on choisit entre deux cases.
// Une défaite élimine ; un nul se joue aux tirs au but. Tout l'état de la partie vit dans cfg.run (sauvegardé).
const RUN_STAGES=[
  {name:'Quart de finale',club:'shimokita',ids:()=>best5('shimokita'),
    story:"Premier tour face aux voisines du quartier. Rin change de rythme balle au pied. Anticipe ses crochets et attaque dans son dos."},
  {name:'Demi-finale',club:'gourmandes',ids:()=>best5('gourmandes'),
    story:"Wagashi Kyoto t'attend, avec Rei Gaufrette dans les cages. Ici, il faudra marquer des buts propres."},
  {name:'Finale',club:'orages',ids:()=>best5('orages'),
    story:"La finale contre Tenki Blue Diamonds, les favorites. Personne ne vous attendait là."}];
// Niveau choisi au départ : difficulté de l'IA pour le quart, la demie et la finale.
const RUN_LVL={facile:{n:'Facile',d:['facile','facile','normal']},normal:{n:'Normal',d:['normal','normal','pro']},pro:{n:'Pro',d:['pro','pro','pro']}};
const runDiff=()=>RUN_LVL[RUN()?.lvl||'normal'].d[RUN().stage];
const RUN_START=['fif','cla','suz','tin','nao','mei'];
const NODE={train:{ic:'🏋️',n:'Entraînement'},merc:{ic:'📝',n:'Mercato'},meet:{ic:'❓',n:'Rencontre'},rest:{ic:'🩹',n:'Repos'},job:{ic:'💼',n:'Petit boulot'}};
const TRAIN_GAIN=.5;
const PRICE={B:300,A:700,O:1500,L:2500};
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt1=v=>String(Math.round(v*10)/10).replace('.',',');
let RUN_OPEN=null;
function runNew(){
  // Pas de mercato à la toute première étape : avec 600 ¥, on ne peut rien acheter d'utile.
  const types=Object.keys(NODE),map=RUN_STAGES.map((_,si)=>[0,1].map(k=>shuffle(si===0&&k===0?types.filter(t=>t!=='merc'):types).slice(0,2)));
  cfg.run={stage:0,step:0,map,picked:[],lvl:RUN_LVL[cfg.runLvl]?cfg.runLvl:'normal',gold:600,morale:0,coh:0,roster:[...RUN_START],bonus:{},fatigue:{},next:{all:[0,0,0,0,0,0],by:{}},seen:[],
    log:['Ganbare United représente l’Université de Shionagi en Coupe Sakura. Trois matchs, aucune seconde chance.'],over:null,lastScore:null};
  save();
}
const RUN=()=>cfg.run;
// Une caractéristique ne dépasse jamais 10, même avec les entraînements et les bonus.
const STAT_MAX=10;
const runEff=(id,i)=>{const r=RUN(),b=r.bonus[id]?.[i]||0,n=(r.next.all[i]||0)+(r.next.by[id]?.[i]||0);return clamp(DB[id].st[i]+b+n,0,STAT_MAX)};
// Ligne de caractéristiques compacte (comme sur les cartes du draft) ; en vert ce qui dépasse la valeur de base.
const STAT_SHORT=['Vit','Fra','Pas','Tac','Con','End'],GK_SHORT=['Réf','Pla','Rel'];
function runStats(id,raw){const d=DB[id],L=d.gk?GK_SHORT:STAT_SHORT;
  return `<span class="rn-st">${d.st.map((b,i)=>{const v=raw?b:runEff(id,i),up=v>b+.001,dn=v<b-.001;
    return `<span class="${up?'up':dn?'dn':''}"><em>${L[i]}</em><strong style="color:${GC[grade(Math.floor(v))]}">${grade(Math.floor(v))}</strong><small>${fmt1(v)}</small></span>`}).join('')}</span>`}
const effSum=id=>DB[id].st.reduce((s,_,i)=>s+runEff(id,i),0);
// Titulaires de la partie : la meilleure gardienne et les 4 meilleures joueuses de champ (stats bonus compris, fatigue déduite).
// Si le joueur a choisi ses titulaires (r.xi), on les garde ; les places vides (joueuse partie) sont complétées par les meilleures.
function runLineup(){const r=RUN(),score=id=>effSum(id)-(r.fatigue[id]||0)*8;
  const g=r.roster.filter(id=>DB[id].gk).sort((a,b)=>score(b)-score(a)),f=r.roster.filter(id=>!DB[id].gk).sort((a,b)=>score(b)-score(a));
  const xi=(r.xi||[]).filter(id=>r.roster.includes(id)),gk=xi.find(id=>DB[id].gk)||g[0],fl=xi.filter(id=>!DB[id].gk).slice(0,4);
  for(const id of f){if(fl.length>=4)break;if(!fl.includes(id))fl.push(id)}
  return lineup([gk,...fl])}
let RUN_SEL=null;
function runCompo(){const r=RUN(),xi=runLineup(),bench=r.roster.filter(id=>!xi.includes(id));
  const fat=id=>{const f=r.fatigue[id]||0;return f>0?` <span class="rn-fat">fatigue ${Math.round(f*100)} %</span>`:''};
  return `<div class="rn-compo"><h4>Titulaires${r.xi?` <button class="ghost rn-auto" data-act="auto">Composition auto</button>`:''}</h4>
    <div class="pstart">${xi.map((id,i)=>pCard(id,ROLES[i],RUN_SEL===id).replace('</small>','</small>'+fat(id)).replace('</span></button>',runStats(id)+'</span></button>')).join('')}</div>
    <h4>Remplaçantes</h4><div class="pbench">${bench.length?bench.map(id=>pCard(id,DB[id].gk?'Gardienne':'Joueuse',RUN_SEL===id).replace('</small>','</small>'+fat(id)).replace('</span></button>',runStats(id)+'</span></button>')).join(''):'<p class="hint">Personne sur le banc.</p>'}</div>
    <p class="rn-eff">Touche une titulaire puis une remplaçante du même poste pour les échanger.${r.xi?'':' Pour l\'instant, les plus en forme jouent.'}</p></div>`}
// Appliqué juste après la création du match : stats de la partie, moral, cohésion, fatigue.
function runApplyMatch(){
  const r=RUN();if(!r)return;
  for(const p of S.P)if(!p.team)cupCondition(p);


}
function runAfterMatch(won,score){
  const r=RUN(),st=RUN_STAGES[r.stage];
  for(const id of r.roster){
    const fraction=clamp((S.minutes[id]||0)/(S.elapsed||1),0,1);
    r.fatigue[id]=clamp((r.fatigue[id]||0)+.25*fraction-.15*(1-fraction),0,.5);
  }

  r.next={all:[0,0,0,0,0,0],by:{}};r.lastScore=score;
  if(!won){r.over='lost';r.log.push(`Éliminées en ${st.name.toLowerCase()} (${score}).`);save();return}
  const prize=[300,400,0][r.stage];r.gold+=prize;r.log.push(`${st.name} gagnée (${score})${prize?` : +${prize} ¥`:''}.`);
  if(r.stage>=RUN_STAGES.length-1){r.over='won';cfg.runWins=(cfg.runWins||0)+1}else{r.stage++;r.step=0}
  save();
}
// ----- événements -----
const someone=()=>{const r=RUN(),f=r.roster.filter(id=>!DB[id].gk);return pick(f)};
const nm=id=>DB[id].n.split(' ')[0];
const addNext=(i,v,id)=>{const r=RUN();if(id){(r.next.by[id]=r.next.by[id]||[0,0,0,0,0,0])[i]+=v}else r.next.all[i]+=v};
const addBonus=(id,i,v)=>{const r=RUN();(r.bonus[id]=r.bonus[id]||[0,0,0,0,0,0])[i]+=v};
const gold=v=>{RUN().gold=Math.max(0,RUN().gold+v)};
const mor=v=>{RUN().morale=clamp(RUN().morale+v,-3,3)};
const coh=v=>{RUN().coh=clamp(RUN().coh+v,0,5)};
const EVENTS=[
  {id:'buffet',t:'Le buffet à volonté',x:who=>`Toute l'équipe veut aller manger dans un restaurant à volonté la veille du match. ${nm(who)} insiste particulièrement.`,
    c:[{l:"Inviter toute l'équipe",d:'−300 ¥ · Cohésion +2 · Vitesse −1 au prochain match',ok:()=>RUN().gold>=300,f:()=>{gold(-300);coh(2);addNext(0,-1);return'Soirée mémorable. Les estomacs, un peu moins.'}},
       {l:'Refuser catégoriquement',d:'Moral −1',f:()=>{mor(-1);return'Ambiance glaciale dans le bus du retour.'}},
       {l:'Inscrire {who} au concours de mangeurs',d:"50 % de chances de gagner 300 ¥, sinon {who} sera fatiguée",f:who=>Math.random()<.5?(gold(300),`${nm(who)} engloutit 42 gyozas et rapporte 300 ¥ !`):(RUN().fatigue[who]=Math.min(.5,(RUN().fatigue[who]||0)+.25),`${nm(who)} abandonne au 30e gyoza. Elle aura du mal à courir demain.`)}]},
  {id:'recruteur',t:'Un mystérieux recruteur',x:who=>`Un homme en costume prétend représenter un grand club européen. Il veut recruter ${DB[who].n}.`,
    c:[{l:'Accepter son offre',d:'+1 200 ¥ · {who} quitte l\'équipe',ok:who=>RUN().roster.filter(id=>!DB[id].gk&&id!==who).length>=4,f:who=>{gold(1200);RUN().roster=RUN().roster.filter(id=>id!==who);return`${nm(who)} part avec une valise et un sourire gêné.`}},
       {l:'Refuser',d:'{who} gagne un bonus de fidélité (+0,3 partout)',f:who=>{for(let i=0;i<6;i++)addBonus(who,i,.3);return`${nm(who)} jure fidélité à Ganbare United.`}}]},
  {id:'pluie',t:'Déluge sur le terrain',x:()=>`Une pluie torrentielle s'abat sur l'entraînement. Le terrain ressemble à une rizière.`,
    c:[{l:'On s\'entraîne quand même',d:'Endurance +0,2 pour toutes · fatigue légère',f:()=>{for(const id of RUN().roster){addBonus(id,5,.2);RUN().fatigue[id]=Math.min(.5,(RUN().fatigue[id]||0)+.1)}return'Trempées mais plus solides.'}},
       {l:'Séance vidéo au chaud',d:'Cohésion +1',f:()=>{coh(1);return'Tout le monde a enfin compris le hors-jeu. Ah non, il n\'y en a pas.'}}]},
  {id:'onigiri',t:'Une supportrice',x:()=>`Une collégienne attend devant le vestiaire avec des onigiri faits maison pour toute l'équipe.`,
    c:[{l:'Accepter avec plaisir',d:'Moral +1',f:()=>{mor(1);return'Les onigiri au saumon font l\'unanimité.'}},
       {l:'Lui proposer de vendre des écharpes',d:'+150 ¥',f:()=>{gold(150);return'Elle vend toutes les écharpes en une heure. Une future présidente.'}}]},
  {id:'bus',t:'Le bus est en panne',x:()=>`Le bus du club refuse de démarrer à deux heures du coup d'envoi.`,
    c:[{l:'Prendre des taxis',d:'−400 ¥',ok:()=>RUN().gold>=400,f:()=>{gold(-400);return'Arrivée à l\'heure, portefeuille plus léger.'}},
       {l:'Y aller en courant',d:'Toutes fatiguées · Moral +1',f:()=>{for(const id of RUN().roster)RUN().fatigue[id]=Math.min(.5,(RUN().fatigue[id]||0)+.15);mor(1);return'Échauffement très complet.'}}]},
  {id:'tele',t:'Interview à la télé locale',x:who=>`La télé locale veut interviewer ${DB[who].n} avant le match.`,
    c:[{l:'Promettre la victoire',d:'Moral +2 · {who} : Frappe +1 au prochain match',f:who=>{mor(2);addNext(1,1,who);return`« On va gagner, c'est écrit. » ${nm(who)} y croit dur comme fer.`}},
       {l:'Rester humble',d:'Cohésion +1 · +100 ¥ de la chaîne',f:()=>{coh(1);gold(100);return'Une interview sans vague, mais bien payée.'}}]},
  {id:'vieuxcoach',t:'Le vieux coach du parc',x:who=>`Un vieil homme qui regarde vos entraînements propose d'enseigner une frappe secrète à ${DB[who].n}.`,
    c:[{l:'Payer la leçon',d:'−500 ¥ · {who} : Frappe +0,5 pour la partie',ok:()=>RUN().gold>=500,f:who=>{gold(-500);addBonus(who,1,.5);return`${nm(who)} ressort avec une frappe brossée inédite.`}},
       {l:'Poliment décliner',d:'Rien ne se passe',f:()=>'Il retourne nourrir les pigeons.'}]},
  {id:'karaoke',t:'Soirée karaoké',x:()=>`Quelqu'un a réservé une salle de karaoké. Tout le monde a déjà choisi sa chanson.`,
    c:[{l:"Jusqu'au bout de la nuit",d:'Cohésion +2 · toutes un peu fatiguées',f:()=>{coh(2);for(const id of RUN().roster)RUN().fatigue[id]=Math.min(.5,(RUN().fatigue[id]||0)+.1);return'Duo légendaire en fin de soirée.'}},
       {l:'Une heure, pas plus',d:'Cohésion +1',f:()=>{coh(1);return'Raisonnable. Presque.'}}]},
  {id:'chat',t:'Un chat dans les cages',x:()=>`Un chat errant s'est installé dans les filets du but d'entraînement et refuse de partir.`,
    c:[{l:"L'adopter comme mascotte",d:'−100 ¥ · Moral +1',f:()=>{gold(-100);mor(1);return'Il s\'appelle désormais Penalty.'}},
       {l:'Le confier au refuge',d:'Rien',f:()=>'Il a eu l\'air déçu.'}]},
  {id:'sponsor',t:'Un sponsor douteux',x:()=>`Une marque de soda fluo propose de mettre son logo géant sur vos maillots.`,
    c:[{l:'Accepter',d:'+400 ¥ · Cohésion −1',f:()=>{gold(400);coh(-1);return'Personne n\'aime ce vert-là.'}},
       {l:'Refuser',d:'Moral +1',f:()=>{mor(1);return'Les maillots restent beaux.'}}]},
  {id:'blessure',t:'Petite alerte',x:who=>`${DB[who].n} se tient la cheville après l'entraînement.`,
    c:[{l:'Séance de kiné',d:'−200 ¥ · aucune conséquence',ok:()=>RUN().gold>=200,f:who=>{gold(-200);return`${nm(who)} est sur pied.`}},
       {l:'Elle jouera quand même',d:'{who} : Vitesse −1 au prochain match',f:who=>{addNext(0,-1,who);return`${nm(who)} serre les dents.`}}]}];
// ----- cases -----
function trainOffers(){const r=RUN(),o=[];const ids=shuffle(r.roster);for(const id of ids){if(o.length>=3)break;
  const open=DB[id].st.map((_,i)=>i).filter(i=>runEff(id,i)<STAT_MAX);if(!open.length)continue;o.push({id,i:pick(open)})}return o}
function mercatoOffers(){const r=RUN(),ban=new Set([...r.roster,...RUN_STAGES.slice(r.stage).flatMap(s=>s.ids())]);
  return shuffle(Object.keys(DB).filter(id=>!ban.has(id))).slice(0,3)}
function openNode(type){
  const r=RUN(),who=someone();
  if(type==='meet'){const pool=EVENTS.filter(e=>!r.seen.includes(e.id)),ev=pick(pool.length?pool:EVENTS);r.seen.push(ev.id);RUN_OPEN={type,ev:ev.id,who}}
  else if(type==='train')RUN_OPEN={type,offers:trainOffers()};
  else if(type==='job'){const done=r.jobs||[],pool=Object.keys(JOBS).filter(j=>!done.includes(j)),job=pick(pool.length?pool:Object.keys(JOBS));
    RUN_OPEN={type,job,who:jobWorker(job,r.roster)}}
  else if(type==='merc')RUN_OPEN={type,offers:mercatoOffers()};
  else RUN_OPEN={type};
  save();renderRun();
}
function closeNode(text){const r=RUN();r.picked.push(RUN_OPEN.type);r.step++;if(text)r.log.push(text);RUN_OPEN={done:text||'C\'est noté.'};save();renderRun()}
const statName=(id,i)=>(DB[id].gk?GL:SL)[i]||SL[i];
function nodeBody(){
  const r=RUN(),o=RUN_OPEN;
  if(o.done)return `<div class="rn-done"><p>${esc(o.done)}</p><button class="go" data-act="ok">Continuer</button></div>`;
  if(o.type==='rest')return `<h3>${NODE.rest.ic} Repos</h3><p>Journée off : bains chauds, sieste et zéro ballon.</p><p class="rn-eff">Fatigue effacée pour toutes · malus du prochain match retirés · Moral +1</p><button class="go" data-act="rest">Se reposer</button>`;
  if(o.type==='job'){const w=o.who,J=JOBS[o.job||'videuse'];return `<h3>${NODE.job.ic} Petit boulot · ${esc(J.name)}</h3><p>${esc(J.story(nm(w)))}</p>
    <div class="rn-c rn-job">${miniFace(w)}<span><b>${esc(DB[w].n)}</b><small>Comptent ici : ${J.stats.map(i=>(DB[w].gk?GL:SL)[i].toLowerCase()).join(' et ')}</small>${runStats(w)}</span></div>
    <p class="rn-eff">30 secondes. ${esc(J.rules)} Jusqu'à ${MG_MAX} ¥. ${esc(nm(w))} sera un peu fatiguée.</p>
    <button class="go" data-act="job">Prendre le poste</button> <button class="ghost rn-skip" data-act="jobskip">Refuser le boulot</button>`}
  if(o.type==='train')return `<h3>${NODE.train.ic} Entraînement</h3><p>Choisis l'exercice du jour. Le progrès reste acquis pour toute la partie.</p><div class="rn-ch">${o.offers.map((x,k)=>`<button class="rn-c" data-act="train" data-k="${k}">${miniFace(x.id)}<span><b>${esc(DB[x.id].n)}</b><small>${statName(x.id,x.i)} ${fmt1(runEff(x.id,x.i))} → ${fmt1(Math.min(STAT_MAX,runEff(x.id,x.i)+TRAIN_GAIN))}</small>${runStats(x.id)}</span></button>`).join('')}</div>`;
  if(o.type==='merc')return `<h3>${NODE.merc.ic} Mercato</h3><p>Trois joueuses sont libres. Tu as <b>${r.gold} ¥</b>.</p><div class="rn-ch">${o.offers.map(id=>{const pr=PRICE[DB[id].t];return `<button class="rn-c" data-act="buy" data-id="${id}" ${r.gold<pr?'disabled':''}>${miniFace(id)}<span><b>${esc(DB[id].n)}</b><small>${TIER[DB[id].t].n} · ${DB[id].gk?'Gardienne':'Joueuse'} · ${pr} ¥</small>${runStats(id,true)}</span></button>`}).join('')}</div><button class="ghost rn-skip" data-act="skip">Ne recruter personne</button>`;
  const ev=EVENTS.find(e=>e.id===o.ev),w=o.who,fill=s=>s.replaceAll('{who}',nm(w));
  return `<h3>${NODE.meet.ic} ${esc(ev.t)}</h3><p>${esc(ev.x(w))}</p><div class="rn-ev">${ev.c.map((c,k)=>{const ok=!c.ok||c.ok(w);return `<button class="rn-e" data-act="ev" data-k="${k}" ${ok?'':'disabled'}><b>${esc(fill(c.l))}</b><small>${esc(fill(c.d))}</small></button>`}).join('')}</div>`;
}
function renderRun(){
  const el=$('runUI'),r=RUN();
  if(!r){el.innerHTML=`<div class="rn-intro"><h3>🌸 Coupe Sakura interuniversitaire</h3>
    <p>Ganbare United représente l’Université de Shionagi. Dernières du championnat universitaire, les six joueuses de l’île ont reçu une invitation pour la Coupe Sakura. Trois matchs à élimination directe et 600 ¥ pour se préparer.</p>
    <div class="rn-lvl">${Object.entries(RUN_LVL).map(([k,v])=>`<button data-act="lvl" data-l="${k}" class="${(cfg.runLvl||'normal')===k?'on':''}">${v.n}</button>`).join('')}</div>
    <p class="rn-eff">${{facile:'Adversaires en Facile, finale en Normal.',normal:'Adversaires en Normal, finale en Pro.',pro:'Tous les adversaires en Pro.'}[cfg.runLvl||'normal']}</p>
    <p class="rn-eff">Une défaite et c'est fini. Un nul se règle aux tirs au but.${cfg.runWins?` Coupes gagnées : ${cfg.runWins}.`:''}</p>
    <button class="go" data-act="start">Commencer le tournoi</button></div>`;return}
  const xi=runLineup(),bar=id=>{const f=r.fatigue[id]||0,b=(r.bonus[id]||[]).reduce((s,v)=>s+v,0);return `<span class="rn-p${xi.includes(id)?' xi':''}" title="${esc(DB[id].n)}">${miniFace(id)}<i style="width:${Math.round((1-f)*100)}%"></i>${b>0?`<em>+${fmt1(b)}</em>`:''}</span>`};
  const head=`<div class="rn-head"><span>💴 <b>${r.gold} ¥</b></span><span>Moral <b>${r.morale>0?'+':''}${r.morale}</b></span><span>Cohésion <b>${r.coh}</b></span><span class="rn-roster">${r.roster.map(bar).join('')}</span></div>`;
  if(r.over){el.innerHTML=head+`<div class="rn-intro ${r.over}"><h3>${r.over==='won'?'🏆 Ganbare United remportent la Coupe Sakura !':'💔 Fin du tournoi'}</h3>
    <p>${r.over==='won'?'Personne n\'y croyait. Sauf elles.':esc(r.log[r.log.length-1])}</p><button class="go" data-act="again">Nouvelle tentative</button></div>`;return}
  const st=RUN_STAGES[r.stage];
  const map=RUN_STAGES.map((s,si)=>`<div class="rn-stage${si===r.stage?' cur':si<r.stage?' past':''}"><h4>${s.name}</h4><div class="rn-steps">${r.map[si].map((pair,k)=>{
      const done=si<r.stage||(si===r.stage&&k<r.step),now=si===r.stage&&k===r.step&&!RUN_OPEN,chosen=done?r.picked[si*2+k]:null;
      return `<div class="rn-col">${pair.map(t=>`<button class="rn-node${now?' on':''}${chosen===t?' chosen':''}" data-act="node" data-t="${t}" ${now?'':'disabled'} title="${NODE[t].n}">${NODE[t].ic}<small>${NODE[t].n}</small></button>`).join('')}</div>`}).join('')}
      <div class="rn-col"><button class="rn-node match${si===r.stage&&r.step>=2&&!RUN_OPEN?' on':''}" data-act="match" ${si===r.stage&&r.step>=2&&!RUN_OPEN?'':'disabled'}>⚽<small>${esc(CLUB[s.club].name)}</small></button></div></div></div>`).join('');
  el.innerHTML=head+`<div class="rn-map">${map}</div>`+
    (RUN_OPEN?`<div class="rn-panel">${nodeBody()}</div>`:r.step>=2?`<div class="rn-panel"><h3>⚽ ${st.name} · ${esc(CLUB[st.club].name)} ${starTxt(starsOf(st.ids()))} <small class="rn-d">IA ${{facile:'Facile',normal:'Normal',pro:'Pro'}[runDiff()]}</small></h3><p>${esc(CLUB[st.club].uni)} · ${esc(st.story)}</p>${runCompo()}${groundChooser('run')}<button class="go" data-act="match">Jouer le match</button></div>`:
     `<p class="rn-hint">${esc(r.log[r.log.length-1])}<br>Choisis ta prochaine étape sur la carte.</p>`)+
    `<button class="ghost rn-quit" data-act="quit">Abandonner la partie</button>`;
}
$('runUI').addEventListener('click',e=>{
  const pc=e.target.closest('.rn-compo [data-pid]');
  if(pc){const r=RUN(),id=pc.dataset.pid,xi=runLineup();
    if(!RUN_SEL||RUN_SEL===id||DB[RUN_SEL].gk!==DB[id].gk||xi.includes(RUN_SEL)===xi.includes(id)){RUN_SEL=RUN_SEL===id?null:id;renderRun();return}
    const out=xi.includes(id)?id:RUN_SEL,inn=out===id?RUN_SEL:id;r.xi=xi.map(x=>x===out?inn:x);RUN_SEL=null;save();renderRun();return}
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const r=RUN(),a=b.dataset.act;
  if(a==='auto'){r.xi=null;RUN_SEL=null;save();renderRun();return}
  if(a==='lvl'){cfg.runLvl=b.dataset.l;save();renderRun();return}
  if(a==='start'){runNew();RUN_OPEN=null;RUN_SEL=null;renderRun();return}
  if(a==='again'){cfg.run=null;RUN_OPEN=null;save();renderRun();return}
  if(a==='quit'){if(confirmQuit()){cfg.run=null;RUN_OPEN=null;save();renderRun()}return}
  if(a==='node'){openNode(b.dataset.t);return}
  if(a==='ok'){RUN_OPEN=null;renderRun();return}
  if(a==='match'){ac();showIntro('run');return}
  const o=RUN_OPEN;if(!o)return;
  if(a==='rest'){r.fatigue={};r.next={all:[0,0,0,0,0,0],by:{}};mor(1);return closeNode('Tout le monde est reposé.')}
  if(a==='train'){const x=o.offers[+b.dataset.k];addBonus(x.id,x.i,TRAIN_GAIN);return closeNode(`${nm(x.id)} progresse en ${statName(x.id,x.i).toLowerCase()} (+${fmt1(TRAIN_GAIN)}).`)}
  if(a==='buy'){const id=b.dataset.id,pr=PRICE[DB[id].t];if(r.gold<pr)return;gold(-pr);r.roster.push(id);return closeNode(`${DB[id].n} rejoint Ganbare United (−${pr} ¥).`)}
  if(a==='skip')return closeNode('Pas de recrue cette fois.');
  if(a==='jobskip')return closeNode('Soirée tranquille, personne ne travaille.');
  if(a==='job'){const w=RUN_OPEN.who,job=RUN_OPEN.job||'videuse';startJob(job,w,res=>{if(!res){renderRun();return}
      gold(res.money);r.fatigue[w]=Math.min(.5,(r.fatigue[w]||0)+.1);(r.jobs=r.jobs||[]).push(job);closeNode(res.log)});return}
  if(a==='ev'){const ev=EVENTS.find(x=>x.id===o.ev),c=ev.c[+b.dataset.k];if(c.ok&&!c.ok(o.who))return;return closeNode(c.f(o.who))}
});
// Pas de fenêtre du navigateur (elles bloquent le jeu) : on demande une seconde pression.
let quitArmed=0;function confirmQuit(){const now=performance.now();if(now-quitArmed<2500)return true;quitArmed=now;const q=$('runUI').querySelector('.rn-quit');if(q)q.textContent='Appuie encore pour abandonner';return false}
// ----- tirs au but -----
function startShootout(){
  if(benchOpen())closeBench();clearPitchInput();
  $('hB').disabled=true;S.shootout={n:0,sc:[0,0],k:[0,0],wait:0,order:[0,1].map(t=>S.P.filter(p=>p.team===t&&!gkp(p)).sort((a,b)=>b.st[1]-a.st[1]))};
  S.sub='Tirs au but !';say('Tirs au but !',W/2,H/2-60,'#ffd23f');sfx('whistle');soNext();
}
function soDecided(){const o=S.shootout,[a,b]=o.sc,[ka,kb]=o.k;
  if(ka<5||kb<5){return a+(5-ka)<b||b+(5-kb)<a}
  return ka===kb&&a!==b}
function soNext(){const o=S.shootout;if(soDecided())return endMatch();
  const t=o.n%2,taker=o.order[t][Math.floor(o.n/2)%o.order[t].length];
  clearPitchInput();
  if(NET.on){NET.gin.shootReq=NET.gin.passReq=false;NET.gin.mouse.down=false;NET.gin.charge=0}
  setPiece('pen',t,0,0,taker);
}
function soRecord(p,goal){const o=S.shootout;o.k[p.team]++;if(goal)o.sc[p.team]++;o.n++;o.wait=1.6;
  say(goal?'Réussi !':'Manqué !',W/2,70,goal?'#7dffa0':'#ff8a7a')}
function shootoutStep(dt){
 const o=S.shootout,b=S.ball;
 shootReq=passReq=false;if(NET.on)NET.gin.shootReq=NET.gin.passReq=false;
 if(b.penOutcome==='save'&&Math.abs(goalX(b.shotBy?.team||0)-b.x)<23)penCheck();
 ballPhys(dt,b.penOutcome==='goal');
 if(b.penOutcome==='goal'&&(b.x<-12||b.x>W+12)){
   if(o.cheered!==o.n){o.cheered=o.n;sfxGoal(b.x>W)}
   b.vx*=.1;b.vy*=.1
 }
 o.wait-=dt;if(o.wait<=0)soNext()
}
