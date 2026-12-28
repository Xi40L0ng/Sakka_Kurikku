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

const PRICE={B:300,A:550,O:850,L:1350};
const pick=a=>a[Math.random()*a.length|0];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt1=v=>String(Math.round(v*10)/10).replace('.',',');
let RUN_OPEN=null;
function runNew(){
  RUN_OPEN=null;RUN_SEL=null;
  const map=sakuraMap();
  cfg.run={calendar:2,pending:null,stage:0,step:0,map,picked:[],lvl:RUN_LVL[cfg.runLvl]?cfg.runLvl:'normal',gold:600,morale:0,coh:0,roster:[...RUN_START],departures:[],bonus:{},fatigue:{},next:{all:[0,0,0,0,0,0],by:{}},seen:[],
    log:['Ganbare United représente l’Université de Shionagi en Coupe Sakura. Trois matchs, aucune seconde chance.'],over:null,lastScore:null};
  save();
}
// En carrière, les aides de la coupe (stats, fatigue, titulaires, boulots) lisent l'état de la saison.
let CAREER_ON=false;
const RUN=()=>CAREER_ON&&typeof Career!=='undefined'&&Career.state()?Career.state():cfg.run;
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
    const endurance=DB[id].gk?9:runEff(id,5);
    const cost=DB[id].gk?.07:.30-.019*endurance;
    r.fatigue[id]=clamp((r.fatigue[id]||0)+cost*fraction-.16*(1-fraction),0,.5);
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
// Coupe Sakura : le montant annoncé, la projection et le crédit partagent la même offre.
const SCOUT_FEE=1200;
const sakuraYen=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0¥';
function syncSpeaker(r,o){
 const available=r.roster.filter(id=>id==='mei'||id==='tin');
 const voice=o.ev==='recruteur'?'recruteur':
  available.includes(o.voice)?o.voice:available.includes(o.who)?o.who:
  available.length?available[Math.max(0,r.seen.length-1)%available.length]:o.who;
 if(voice===o.voice)return false;
 o.voice=voice;o.line=0;
 return true
}
function canTransfer(id){
 const r=RUN();
 return !!r&&r.roster.includes(id)&&!DB[id].gk&&r.roster.filter(k=>k!==id&&!DB[k].gk).length>=4;
}
function acceptTransfer(id){
 if(!canTransfer(id))return;
 const r=RUN();
 r.roster=r.roster.filter(k=>k!==id);
 (r.departures??=[]).push(id);
 delete r.fatigue[id];delete r.bonus[id];delete r.next.by[id];
 RUN_SEL=null;
 if(r.xi)r.xi=runLineup();
 gold(SCOUT_FEE);
 return `${DB[id].n} quitte Ganbare pour l’Europe. Le club reçoit ${sakuraYen(SCOUT_FEE)}. Nouveau budget de ${sakuraYen(r.gold)}.`;
}
function scoutPitch(who){
 const detail={
  nao:'À la pause, elle a replacé toute sa défense sans élever la voix. Depuis les tribunes, on voyait les quatre autres l’écouter.',
  suz:'Son premier tir a fini sur le parking. Sur le deuxième, la gardienne n’a même pas eu le temps de lever les mains.',
  tin:'J’ai chronométré son sprint. Le temps de le noter, elle avait déjà fait le chemin inverse pour couper une contre-attaque.',
  mei:'À la fin de la séance, elle courait encore. Elle refaisait ses appels pour que les autres puissent travailler leurs passes.',
  cla:'Elle a raté ce contrôle trois fois. À la quatrième, elle a mis deux défenseuses dans le vent. Vous avez vu son sourire ?'
 }[who]||'Sur le dernier but, tout le monde a regardé la frappe. Moi, j’ai vu son appel. C’est elle qui a ouvert le chemin.';
 return [
  [false,0,`Je travaille pour un club européen. On aimerait faire venir ${DB[who].n} dès cette semaine.`],
  [true,0,'C’est donc pour elle que vous venez à tous nos entraînements ?'],
  [false,0,detail],
  [true,1,`Et ${nm(who)} ? Elle sait qu’en partant maintenant, elle ne finira pas la Coupe avec nous ?`],
  [false,0,`Oui. Elle est prête à partir si vous donnez votre accord. Notre offre est de ${sakuraYen(SCOUT_FEE)}.`]
 ];
}
const EVENTS=[
  {id:'buffet',t:'Le buffet à volonté',x:who=>`Toute l'équipe veut aller manger dans un restaurant à volonté la veille du match. ${nm(who)} insiste particulièrement.`,
    c:[{l:"Inviter toute l'équipe",d:'−300 ¥ · Cohésion +2 · Vitesse −1 au prochain match',ok:()=>RUN().gold>=300,f:()=>{gold(-300);coh(2);addNext(0,-1);return'Soirée mémorable. Les estomacs, un peu moins.'}},
       {l:'Refuser catégoriquement',d:'Moral −1',f:()=>{mor(-1);return'Ambiance glaciale dans le bus du retour.'}},
       {l:'Inscrire {who} au concours de mangeurs',d:"50 % de chances de gagner 300 ¥, sinon {who} sera fatiguée",f:who=>Math.random()<.5?(gold(300),`${nm(who)} engloutit 42 gyozas et rapporte 300 ¥ !`):(RUN().fatigue[who]=Math.min(.5,(RUN().fatigue[who]||0)+.25),`${nm(who)} abandonne au 30e gyoza. Elle aura du mal à courir demain.`)}]},
  {id:'recruteur',t:'Un mystérieux recruteur',x:who=>`Un club européen propose ${sakuraYen(SCOUT_FEE)} pour recruter ${DB[who].n}.`,
    c:[{l:'Accepter le transfert',d:'{who} quitte Ganbare',ok:canTransfer,f:acceptTransfer},
       {l:'Refuser l’offre',d:'{who} reste à Ganbare',f:who=>{for(let i=0;i<6;i++)addBonus(who,i,.3);return `${DB[who].n} reste à Ganbare. Sa fidélité lui vaut +0,3 sur chaque caractéristique.`}}]},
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
    c:[{l:"L'adopter comme mascotte",d:'−100 ¥ · Moral +1',ok:()=>RUN().gold>=100,f:()=>{gold(-100);mor(1);return'Il s\'appelle désormais Penalty.'}},
       {l:'Le confier au refuge',d:'Rien',f:()=>'Il a eu l\'air déçu.'}]},
  {id:'sponsor',t:'Un sponsor douteux',x:()=>`Une marque de soda fluo propose de mettre son logo géant sur vos maillots.`,
    c:[{l:'Accepter',d:'+400 ¥ · Cohésion −1',f:()=>{gold(400);coh(-1);return'Personne n\'aime ce vert-là.'}},
       {l:'Refuser',d:'Moral +1',f:()=>{mor(1);return'Les maillots restent beaux.'}}]},
  {id:'blessure',t:'Petite alerte',x:who=>`${DB[who].n} se tient la cheville après l'entraînement.`,
    c:[{l:'Séance de kiné',d:'−200 ¥ · aucune conséquence',ok:()=>RUN().gold>=200,f:who=>{gold(-200);return`${nm(who)} est sur pied.`}},
       {l:'Elle jouera quand même',d:'{who} : Vitesse −1 au prochain match',f:who=>{addNext(0,-1,who);return`${nm(who)} serre les dents.`}}]}];
// ----- cases -----

// Deux fenêtres de recrutement, trois journées de travail compatibles et six choix réels.
function sakuraMap(){
 // Un boulot et une séance par tour. Chaque mercato peut être précédé d’un boulot.
 const early=Math.random()<.5;
 const windows=[early,!early,true];
 return windows.map((open,i)=>{
  const special=i===0||!open||(!early&&i===2)?'meet':'rest';
  const second=open?'merc':'train';
  let pair=open?[special,'train']:[special,'rest'];
  if(i&&Math.random()<.5)pair.reverse();
  return [shuffle(['job',pair[0]]),shuffle([second,pair[1]])]
 })
}
function restoreSakura(){
 const r=RUN();if(!r||r.over)return;
 RUN_OPEN=null;
 if(r.calendar!==2){
  const fresh=sakuraMap();
  for(let i=0;i<6;i++)if(i>=2*r.stage+r.step)r.map[i>>1][i%2]=fresh[i>>1][i%2];
  r.calendar=2;save();
 }
 if(!Array.isArray(r.departures))r.departures=RUN_START.filter(id=>!r.roster.includes(id));
 if(r.xi?.some(id=>!r.roster.includes(id)))r.xi=runLineup();
 const o=r.pending;
 if(!o||r.step>=2||!r.map[r.stage][r.step].includes(o.type)||!pendingSafe(r,o)){r.pending=null;return}
 if(o.type==='meet'&&syncSpeaker(r,o))save();
 RUN_OPEN=o;
}
function pendingSafe(r,o){
 if(!o||typeof o!=='object'||o.done!=null)return false;
 if(o.type==='job')return typeof o.job==='string'&&Object.hasOwn(JOBS,o.job)&&r.roster.includes(o.who)&&DB[o.who].gk===(JOBS[o.job].pick==='gk');
 if(o.type==='meet')return EVENTS.some(e=>e.id===o.ev)&&r.roster.includes(o.who)&&!DB[o.who].gk&&(o.voice==null||o.voice==='recruteur'||typeof o.voice==='string'&&Object.hasOwn(DB,o.voice));
 if(o.type==='train')return r.roster.includes(o.who);
 if(o.type==='merc')return Array.isArray(o.offers)&&new Set(o.offers).size===o.offers.length&&o.offers.length<=4&&o.offers.every(id=>typeof id==='string'&&Object.hasOwn(DB,id))&&Array.isArray(o.bought)&&o.bought.length<=4&&o.bought.every(id=>o.offers.includes(id)&&r.roster.includes(id));
 return o.type==='rest'
}
function rememberNode(){if(RUN()){RUN().pending=RUN_OPEN?.type?RUN_OPEN:null;save()}}
function mercatoOffers(){
 const r=RUN(),locked=new Set([...r.roster,...(r.departures||[]),...RUN_STAGES.slice(r.stage).flatMap(s=>s.ids())]);
 const all=shuffle(Object.keys(DB).filter(id=>!locked.has(id)));
 const cheap=all.slice().sort((a,b)=>PRICE[DB[a].t]-PRICE[DB[b].t]);
 const low=cheap.slice(0,2);
 const pool=all.filter(x=>!low.includes(x)),upgrade=pool.find(x=>DB[x].t==='O'||DB[x].t==='L');
 const picks=Array.from(new Set([...low,upgrade,...pool].filter(Boolean))).slice(0,4);
 return shuffle(picks);
}
function marketView(r,o){
 return `<div class="v8Market"><div class="v8Header"><div><small>COUPE SAKURA &nbsp; / &nbsp; RECRUTEMENT</small><h3>Mercato</h3></div><b>${r.gold} ¥</b></div>
 <p>Tu peux signer plusieurs joueuses avant de quitter le mercato.</p><div class="signGrid">${o.offers.map((id,i)=>{
  const d=DB[id],signed=r.roster.includes(id),price=PRICE[d.t],lack=price-r.gold;
  return `<article class="signCard tier${d.t}" style="--delay:${i*.12}s"><div class="signArt"><img src="${portraitData[id]}" alt="${esc(d.n)}"><b>${TIER[d.t].n}</b></div>
   <div><h4>${esc(d.n)}</h4><small>${d.gk?'Gardienne':TRAIT[d.tr]?.[0]||'Joueuse de champ'}</small>
   <div class="v8Numbers">${d.st.map((v,j)=>`<span>${(d.gk?GK_SHORT:STAT_SHORT)[j]}<b>${v}</b></span>`).join('')}</div>
   <button class="${signed?'signed':''}" data-act="buy" data-id="${id}" ${lack>0||signed?'disabled':''}>${signed?'✓ Recrutée':lack>0?price+' ¥ · manque '+lack+' ¥':'Signer · '+price+' ¥'}</button></div></article>`
 }).join('')}</div><button class="go" data-act="skip">${o.bought.length?'Terminer le mercato':'Passer le mercato'}</button></div>`
}
function sign(id,o,r){
 if(!o.offers.includes(id)||r.roster.includes(id)||r.departures?.includes(id))return;
 const d=DB[id],price=PRICE[d.t];if(price>r.gold)return;
 gold(-price);r.roster.push(id);o.bought.push(id);rememberNode();renderRun();
 const el=$('v8Sign');
 el.innerHTML=`<div class="v8Reveal tier${d.t}"><div class="signRays"></div><div class="signPortrait"><img src="${portraitData[id]}" alt="${esc(d.n)}"><strong>${TIER[d.t].n}</strong></div><div class="signText">
 <small>GANBARE UNITED &nbsp; • &nbsp; Nº ${d.num}</small><h2>${esc(d.n)}</h2><p>${d.gk?'Gardienne':TRAIT[d.tr]?.[0]||'Joueuse de champ'} · Contrat signé</p><div class="v8Numbers">${d.st.map((v,i)=>`<span>${(d.gk?GK_SHORT:STAT_SHORT)[i]}<b>${v}</b></span>`).join('')}</div>
 <p>−${price} ¥ &nbsp; · &nbsp; Solde ${r.gold} ¥</p><button class="go" id="v8Signed">Retour au mercato</button></div></div>`;
 el.showModal();$('v8Signed').onclick=()=>el.close();$('v8Signed').focus({preventScroll:true});
 sfx('menu');if(!muted&&AC&&mix){[330,494,660,831].forEach((hz,i)=>tone(mix.effects,AC.currentTime+.05+i*.095,.34,'triangle',hz,hz,.074,.009,3300))}
}
const WORKS={
 shoot:{title:'Finition',tag:'01',desc:'Vise le cœur de la cible mobile.',stats:[1,4],keeper:[2,1],steps:[10,60,130,220,300]},
 pass:{title:'Passe en mouvement',tag:'02',desc:'Sers ta partenaire en évitant la défenseuse.',stats:[2,4],keeper:[2,0],steps:[10,30,60,90,120]},
 weave:{title:'Conduite',tag:'03',desc:'Traverse les portes dans l’ordre.',stats:[0,5],keeper:[1,0],steps:[10,60,110,150,200]}
};
function gains(id,k,score){
 const t=WORKS[k],level=t.steps.filter(n=>score>=n).length;
 return (DB[id].gk?t.keeper:t.stats).map((stat,i)=>{
  const v=DB[id].st[stat]+(RUN().bonus[id]?.[stat]||0);
  const gain=i?level>=5?1:level>=3?.5:0:level*.5;
  return {stat,name:statName(id,stat),n:Math.round(clamp(gain,0,10-v)*10)/10};
 });
}
function workoutView(r,o){
 const id=o.who,d=DB[id];
 return `<div class="workshop"><div class="v8Header"><div><small>COUPE SAKURA &nbsp; / &nbsp; PROGRESSION</small><h3>Entraînement</h3></div><label>Joueuse <select id="workPlayer">${r.roster.map(x=>`<option value="${x}" ${x===id?'selected':''}>${esc(DB[x].n)}</option>`).join('')}</select></label></div>
 <div class="worker">${miniFace(id)}<div><b>${d.n}</b>${runStats(id)}</div></div>
 <div class="workGrid">${Object.entries(WORKS).map(([k,t])=>{
   const g=gains(id,k,10000);
   return `<button type="button" class="workOption" data-act="train" data-ex="${k}"><small>${t.tag} &nbsp; / &nbsp; 30 s</small><strong>${t.title}</strong><span>${t.desc}</span><b>${g.map(z=>z.name+' +'+fmt1(z.n)).join(' · ')}</b><span>Maximum à ${t.steps[4]} pts</span><em>Jouer ›</em></button>`
 }).join('')}</div><p>Une séance par étape. Chaque palier ajoute 0,5 point à la première stat. La seconde progresse dès le troisième palier. Les gains restent acquis jusqu’à la fin de la coupe, avec un plafond de 10.</p></div>`
}
$('runUI').addEventListener('change',e=>{
 if(e.target.id!=='workPlayer'||RUN_OPEN?.type!=='train'||!RUN().roster.includes(e.target.value))return;
 RUN_OPEN.who=e.target.value;rememberNode();renderRun()
});
function finishCupDrill(q,o){
 if(RUN_OPEN!==o||o.type!=='train'||RUN().pending!==o)return '';
 const b=gains(q.who,q.kind,q.score).filter(e=>e.n>0);
 for(const gain of b)addBonus(q.who,gain.stat,gain.n);
 const result=b.length?b.map(g=>g.name+' +'+fmt1(g.n)).join(' · '):q.score?'Palier atteint · bonus plafonné à 10':'Aucun bonus';
 closeNode(nm(q.who)+' · '+WORKS[q.kind].title+' · '+q.score+' pts · '+result);
 return result;
}


function openNode(type){
  const r=RUN();if(!r||r.over||r.step>=2||RUN_OPEN||!r.map[r.stage][r.step].includes(type))return;
  const who=someone();
  if(type==='meet'){
   const pool=EVENTS.filter(e=>!r.seen.includes(e.id));
   const ev=pick(pool.length?pool:EVENTS.filter(e=>e.id!=='recruteur'));
   r.seen.push(ev.id);
   RUN_OPEN={type,ev:ev.id,who};syncSpeaker(r,RUN_OPEN);
  }
  else if(type==='train')RUN_OPEN={type,who};
  else if(type==='job'){const done=r.jobs||[],pool=Object.keys(JOBS).filter(j=>!done.includes(j)),job=pick(pool.length?pool:Object.keys(JOBS));
    RUN_OPEN={type,job,who:jobWorker(job,r.roster)}}
  else if(type==='merc')RUN_OPEN={type,offers:mercatoOffers(),bought:[]};
  else RUN_OPEN={type};
  rememberNode();renderRun();
  if(type==='meet')conversation();
  else $('runUI').querySelector('.rn-panel')?.scrollIntoView({block:'nearest'});
}
function closeNode(text){const r=RUN();r.pending=null;r.picked.push(RUN_OPEN.type);r.step++;if(text)r.log.push(text);RUN_OPEN={done:text||'C\'est noté.'};save();renderRun()}
const statName=(id,i)=>(DB[id].gk?GL:SL)[i]||SL[i];
function nodeBody(){
  const r=RUN(),o=RUN_OPEN;
  if(o.done)return `<div class="rn-done"><p>${esc(o.done)}</p><button class="go" data-act="ok">Continuer</button></div>`;
  if(o.type==='rest')return `<h3>${NODE.rest.ic} Repos</h3><p>Journée off : bains chauds, sieste et zéro ballon.</p><p class="rn-eff">Fatigue effacée pour toutes · malus du prochain match retirés · Moral +1</p><button class="go" data-act="rest">Se reposer</button>`;
  if(o.type==='job'){const w=o.who,J=JOBS[o.job||'videuse'];return `<h3>${NODE.job.ic} Petit boulot · ${esc(J.name)}</h3><p>${esc(J.story(nm(w)))}</p>
    <div class="rn-c rn-job">${miniFace(w)}<span><b>${esc(DB[w].n)}</b><small>Comptent ici : ${J.stats.map(i=>(DB[w].gk?GL:SL)[i].toLowerCase()).join(' et ')}</small>${runStats(w)}</span></div>
    <p class="rn-eff">30 secondes. ${esc(J.rules)} Jusqu'à ${MG_MAX} ¥. ${esc(nm(w))} sera un peu fatiguée.</p>
    <button class="go" data-act="job">Prendre le poste</button> <button class="ghost rn-skip" data-act="jobskip">Refuser le boulot</button>`}
  if(o.type==='train')return workoutView(r,o);
  if(o.type==='merc')return marketView(r,o);
  const ev=EVENTS.find(e=>e.id===o.ev);
  return `<h3>${esc(ev.t)}</h3><button class="go" data-act="talk">Reprendre la rencontre</button>`;
}
function renderRun(){
  const el=$('runUI'),r=RUN();
  if(r&&!r.over&&!sceneCache&&r.map[r.stage][r.step]?.includes('meet'))prepScene().catch(()=>{sceneCache=null});
  if(!r){el.innerHTML=`<div class="rn-intro"><h3>🌸 Coupe Sakura interuniversitaire</h3>
    <p>Ganbare United représente l’Université de Shionagi. Dernières du championnat universitaire, les six joueuses de l’île ont reçu une invitation pour la Coupe Sakura. Trois matchs à élimination directe et 600 ¥ pour se préparer.</p>
    <div class="rn-lvl">${Object.entries(RUN_LVL).map(([k,v])=>`<button data-act="lvl" data-l="${k}" class="${(cfg.runLvl||'normal')===k?'on':''}">${v.n}</button>`).join('')}</div>
    <p class="rn-eff">${{facile:'Adversaires en Facile, finale en Normal.',normal:'Adversaires en Normal, finale en Pro.',pro:'Tous les adversaires en Pro.'}[cfg.runLvl||'normal']}</p>
    <p class="rn-eff">Une défaite et c'est fini. Un nul se règle aux tirs au but. À chaque tour, choisis une activité par colonne avant le match. Deux mercatos sont prévus sur l’ensemble de la coupe.${cfg.runWins?` Coupes gagnées : ${cfg.runWins}.`:''}</p>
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
  if(a==='train'&&o.type==='train')return Centre.cupTrain(b.dataset.ex,o);
  if(a==='buy'&&o.type==='merc')return sign(b.dataset.id,o,r);
  if(a==='talk'&&o.type==='meet')return conversation();
  if(a==='skip'&&o.type==='merc')return closeNode(o.bought.length?'Recrutement terminé · '+o.bought.map(id=>DB[id].n).join(', '):'Pas de recrue cette fois.');
  if(a==='jobskip')return closeNode('Soirée tranquille, personne ne travaille.');
  if(a==='job'){const w=RUN_OPEN.who,job=RUN_OPEN.job||'videuse';startJob(job,w,res=>{if(!res){renderRun();return}
      gold(res.money);r.fatigue[w]=Math.min(.5,(r.fatigue[w]||0)+.1);(r.jobs=r.jobs||[]).push(job);closeNode(res.log)});return}

});
// Pas de fenêtre du navigateur (elles bloquent le jeu) : on demande une seconde pression.
let quitArmed=0;function confirmQuit(){const now=performance.now();if(now-quitArmed<2500)return true;quitArmed=now;const q=$('runUI').querySelector('.rn-quit');if(q)q.textContent='Appuie encore pour abandonner';return false}
// ----- tirs au but -----
function startShootout(){coachPeriod(true);if($('centre').open)Centre.close();
  if(benchOpen())closeBench();clearPitchInput();
  if(isManaging()){$('hP').textContent='Pause';$('hP').title='Pause';$('hP').setAttribute('aria-label','Pause')}
  $('hB').disabled=true;S.shootout={n:0,sc:[0,0],k:[0,0],history:[[],[]],order:[0,1].map(t=>S.P.filter(p=>p.team===t&&!gkp(p)).sort((a,b)=>b.st[1]-a.st[1]))};
  S.sub='Tirs au but !';soNext();
}
function soDecided(o=S.shootout){const [a,b]=o.sc,[ka,kb]=o.k;
  if(ka<5||kb<5){return a+(5-ka)<b||b+(5-kb)<a}
  return ka===kb&&a!==b}
function soNext(){const o=S.shootout;if(soDecided())return endMatch();
  const t=o.n%2,taker=o.order[t][Math.floor(o.n/2)%o.order[t].length];
  clearPitchInput();
  if(NET.on){NET.gin.shootReq=NET.gin.passReq=false;NET.gin.mouse.down=false;NET.gin.charge=0}
  setPiece('pen',t,0,0,taker);
}
function soRecord(p,goal,o){
 o.history[p.team].push(goal);o.k[p.team]++;if(goal)o.sc[p.team]++;o.n++;
}

// Penaltys. Un même repère, depuis le point de penalty, pour les deux camps.
// Le chrono du match est arrêté. Seule une intention validée déclenche la course.
const PK={w:1072,h:606,l:198,r:874,top:98,floor:323,kick:.72,hold:1.30};
const pkX=x=>PK.l+(PK.r-PK.l)*x,pkY=y=>PK.top+(PK.floor-PK.top)*y;
const pkPoint=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1);
const pkMatch=()=>running&&S?.state==='set'?S.sp?.pk:null;
let pkLab=null;
function pkAI(dive){
 const r=Math.random(),side=Math.random()<.5?1:-1;
 if(dive)return [r<.18?.5:.5+side*(.21+Math.random()*.14),.28+Math.random()*.52];
 const x=r<.17?.5+side*Math.random()*.11:.5+side*(.18+Math.random()*.31);
 return [x,Math.random()<.37?.025+Math.random()*.34:.47+Math.random()*.49];
}
function pkCreate(id,t,k,mode){
 const p={id,t,k,mode,local:t.team,aim:[null,null],time:0,idle:0,mark:null,hit:null,done:false};
 if(mode!=='net'){
   // Le choix de l'IA est arrêté avant le premier mouvement du viseur.
   for(let i=0;i<2;i++)if(i!==p.local||mode==='coach')p.aim[i]=pkAI(i===1);
 }
 return p;
}
function pkBegin(sp){
 if($('centre').open)Centre.close();
 if(benchOpen())closeBench();
 clearPitchInput();S.film=[];S.reel=null;S.chatter.bubble=null;S.tx=[];S.fx=[];S.headMoment=null;S.slowLeft=0;
 $('subNotice').hidden=true;
 S.pkId=(S.pkId||0)+1;
 const k=S.P.find(p=>p.team!==sp.team&&gkp(p));
 sp.pk=pkCreate(S.pkId,sp.taker,k,NET.on?'net':AUTO?'coach':'solo');
}
function pkLock(p,role,q){
 if(!p||p.hit||(role!==0&&role!==1)||p.aim[role]||!pkPoint(q))return false;
 p.aim[role]=[...q];return true;
}
function pkResolve(p){
 const [a,d]=p.aim,skill=clamp(p.t.st[1],1,10),reflex=clamp(p.k.st[0],1,10);
 // Même dispersion en pixels sur les deux axes. Les poteaux occupent le bord du cadre.
 const r=(3+(10-skill)*1.58)*Math.sqrt(Math.random()),ang=Math.random()*Math.PI*2;
 let x=clamp(a[0]+Math.cos(ang)*r/676,0,1),y=clamp(a[1]+Math.sin(ang)*r/225,0,.957);
 const place=clamp(p.k.st[1],1,10);
 const rx=(88+reflex*3.7+place*1.9-skill*1.5)/676,ry=(78+reflex*2.7+place*1.5-skill)/225;
 const close=((x-d[0])/rx)**2+((y-d[1])/ry)**2<=1||
  (Math.abs(d[0]-.5)<.084&&Math.abs(x-.5)<.066&&y>.37&&d[1]>.22);
 const result=close?'save':x<.012||x>.988?'post':y<.036?'bar':'goal';
 if(result==='bar')y=0;
 if(result==='post')x=x<.5?0:1;
 return {x,y,dx:d[0],dy:d[1],result,flight:.557-.015*skill};
}
function pkStep(p,dt,series){
 p.idle+=dt;
 if(!p.hit){
  if(!p.aim[0]||!p.aim[1]||p.mode==='coach'&&p.idle<.8)return;
  p.hit=pkResolve(p);
 }
 const prev=p.time,h=p.hit,contact=PK.kick+h.flight;
 p.time+=dt;
 if(prev<PK.kick&&p.time>=PK.kick)sfx('shot',W/2);
 if(!p.done&&p.time>=contact){
  p.done=true;
  const yes=h.result==='goal';
  if(series)soRecord(p.t,yes,series);
  if(yes){if(p.mode==='lab')celebrate(p.local===0,true);else sfxGoal(p.local===0)}
  else sfx(h.result,W*h.x);
 }
 return p.time>=contact+PK.hold;
}
function pkTick(dt){
 const p=S.sp.pk;
 shootReq=passReq=slideReq=false;
 if(NET.on){
   const g=NET.gin;g.shootReq=g.passReq=g.slideReq=g.mouse.down=NET.pendingSw=false;g.charge=0;
   const q=NET.inp?.pk;
   if(p.aim[p.local]&&Array.isArray(q)&&q[0]===p.id)pkLock(p,1-p.local,q[1]);
 }
 if(!pkStep(p,dt,S.shootout))return;
 clearPitchInput();endSet();
 if(S.shootout){soNext();return}
 const {t,k,hit}=p,team=t.team,b=S.ball,dir=team?-1:1;
 t.from=null;S.log.shots[team]++;pls(t).sh++;
 Object.assign(b,{owner:null,last:t,shotBy:t,fromSet:'pen',delivery:null,x:goalX(team)+dir*4,y:GT+10+(GH-20)*hit.x,z:0,vz:0,vx:0,vy:0});
 b.kid++;
 if(hit.result==='goal'){goal(team,true);S.msgT=1.65;return}
 if(hit.result==='save'){
  S.log.saves[k.team]++;keeperStop(k);
  k.x=goalX(team)-dir*28;k.y=b.y;k.stun=k.kc=0;
  b.x=k.x;take(k);
  if(NET.on&&k.team===1)withGuest(()=>setCtrl(k));
 }else{
  b.last=t;b.shotBy=null;b.fromSet=null;b.x=goalX(team)-dir*12;
  b.vx=-dir*295;b.vy=(.5-hit.x)*235;b.z=hit.result==='bar'?26:8;b.vz=62;
  k.kc=.2;
 }
}
// Le second écran reçoit le numéro du duel, jamais la cible adverse avant validation.
// L'invitée garde son choix local jusqu'au verrouillage de l'hôte. Renvoi à 20 Hz.
function pkPacket(p,o){
 if(!p)return;
 return {id:p.id,ready:!!p.aim[p.local],hit:p.hit,time:r2(p.time),hist:o?.history?.map(a=>a.slice(-6)).reverse()};
}
function pkRemote(sp,c,a,k,dt){
 const d=c.pk;
 if(!sp||sp.type!=='pen'||!sp.taker||!d||!Number.isSafeInteger(d.id))return;
 let p=S.pkRemote;
 if(!p||p.id!==d.id){
  if($('centre').open)Centre.close();if(benchOpen())closeBench();
  clearPitchInput();S.film=[];S.reel=null;S.fx=[];S.tx=[];$('subNotice').hidden=true;
  const keeper=S.P.find(v=>gkp(v)&&v.team!==sp.team);
  if(!keeper)return;
  p=S.pkRemote=pkCreate(d.id,sp.taker,keeper,'net');
 }
 sp.pk=p;p.idle+=dt;p.ready=!!d.ready;
 const h=d.hit;
 if(h&&pkPoint([h.x,h.y])&&pkPoint([h.dx,h.dy])&&['goal','post','bar','save'].includes(h.result)&&Number.isFinite(h.flight)){
  p.hit=h;const t=okNum(d.time,0,5),start=a.pk?.id===d.id?okNum(a.pk.time,0,5):t;
  p.time=Math.max(p.time,start+(t-start)*k);p.done=p.time>=PK.kick+h.flight;
 }
 if(S.shootout&&Array.isArray(d.hist)&&d.hist.length===2&&d.hist.every(Array.isArray)){
  S.shootout.history=d.hist.map(row=>row.slice(-6).map(Boolean));
 }
}
function pkInput(){
 const p=pkMatch();return p?.ready&&!p.hit&&p.aim[p.local]?[p.id,p.aim[p.local]]:undefined;
}
function pkControl(p){
 return p&&!p.hit&&!p.aim[p.local]&&p.mode!=='coach'&&(p.mode==='lab'||!S.paused&&!benchOpen()&&!$('centre').open&&$('netov').hidden);
}
function pkPointer(e,p,lock=false){
 if(!pkControl(p)||e.isPrimary===false)return;
 const b=e.currentTarget.getBoundingClientRect();
 const x=((e.clientX-b.left)*PK.w/b.width-PK.l)/(PK.r-PK.l);
 const y=((e.clientY-b.top)*PK.h/b.height-PK.top)/(PK.floor-PK.top);
 p.mark=pkPoint([x,y])?[x,y]:null;
 if(lock&&e.button===0&&p.mark){e.preventDefault();pkLock(p,p.local,p.mark)}
}
function pkKeys(e,p){
 if(!pkControl(p)||e.altKey||e.ctrlKey||e.metaKey)return;
 const [x,y]=p.mark||[.5,.5],step=e.shiftKey?.015:.055;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)pkLock(p,p.local,[x,y]);return}
 const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!dir)return;
 e.preventDefault();p.mark=[clamp(x+dir[0]*step,0,1),clamp(y+dir[1]*step*2.35,0,1)];
}


// Tribune, piste et terrain sont dessinés une seule fois à échelle double.
function pkGrad(g,x,y,u,v,...colors){
 const z=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>z.addColorStop(i/(colors.length-1),c));return z;
}
function pkBox(g,x,y,w,h,r,c,line){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
 if(line){g.lineWidth=1.4;g.strokeStyle=line;g.stroke()}
}
function pkText(g,s,x,y,n,col='#fff',align='center',max=900,ital=false){
 g.textAlign=align;g.textBaseline='middle';
 g.font=(ital?'italic ':'')+'900 '+n+'px Inter,Arial,sans-serif';
 g.fillStyle=col;g.fillText(s,x,y,max);
}
let pkBackdrop;
function pkGround(sides){
 const key=sides.map(c=>c.col+c.name).join('/');
 if(pkBackdrop?.key===key)return pkBackdrop.canvas;
 const canvas=chibiTile(PK.w*2,PK.h*2),g=canvas.getContext('2d'),[path,oval]=chibiInk(g),rand=rnd(8137);
 g.scale(2,2);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const grad=(a,b,...c)=>pkGrad(g,0,a,0,b,...c);
 rect(0,0,1072,270,grad(0,181,'#565493','#ba76a0','#ffab85','#ffdf9a'));
 for(let i=0;i<32;i++){
   const x=rand()*1080,y=rand()*78,w=rand()*95;
   path(`M${x-w} ${y}q${w} -7 ${w*2} -4 l-${w} 4Z`,'#ffe9b838');
 }
 path('M0 109L98 64L205 120L348 78L490 138L640 100L731 112L928 59L1072 95V189H0Z','#63598a');
 for(let s=0;s<2;s++){
  g.save();if(s){g.translate(1072,0);g.scale(-1,1)}
  path('M31 158L57 34M86 158L73 28M54 55L75 63L45 80L81 98L38 113',null,'#37385c',5);
  g.translate(63,34);g.rotate(-.16);
  pkBox(g,-46,-22,92,44,4,'#423952','#e6ac84');
  const halo=g.createRadialGradient(0,0,0,0,0,92);
  halo.addColorStop(0,'#fff2aaff');halo.addColorStop(.52,'#ffc27273');halo.addColorStop(1,'#ffb47500');
  oval(0,0,92,92,halo);
  for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)oval(i*12,j*12,5,4.6,'#fffce7');
  g.restore()
 }
 for(let i=0;i<12;i++){
  const x=i*102-17,y=69+Math.sin(Math.PI*x/1072)*40,c=sides[x<536?0:1];
  rect(x,y,2,70,'#313b58');
  path(`M${x+1} ${y}q15 -5 34 3 l-5 8 6 7 q-20 -6 -35 -3Z`,c.col);
  rect(x+8,y+5,16,3,c.dk);
 }
 path('M-6 89 Q536 189 1078 89V282H-6Z','#182943','#1b2241',8);
 path('M0 86Q536 187 1072 86',null,'#ffc488',3);
 for(let row=0;row<10;row++){
  const base=105+row*14.5;
  for(let i=0;i<107;i++){
   const x=10.2*i+rand()*2-2,y=base+Math.sin(Math.PI*x/1072)*(43-row*3.1)+rand()*3;
   const c=sides[+(x>536)];
   if(i%18<2){rect(x,y,10.6,14,'#5e6881');rect(x,y,10.6,2,'#ac9b9f');continue}
   const color=[c.col,c.col,c.dk,'#ffce6b','#fff5dc','#76b9cf','#ef7690','#32517c'][rand()*8|0];
   const skin=['#ffc999','#ffdebf','#bb785b','#d89368'][rand()*4|0];
   const hair=['#201f35','#402633','#613b4a','#bb805e'][rand()*4|0];
   oval(x,y+5,5.6,6.6,color);oval(x,y-2,4.7,5,hair);oval(x,y-.8,3.8,3.4,skin);
   if(rand()<.18){path(`M${x-5} ${y+5}l-1 -9m11 10l2 -9`,null,skin,2);rect(x-9,y-7,18,3.3,color)}
  }
 }
 rect(0,83,1072,195,grad(83,258,'#291e4200','#13234444','#0b1c3990'));
 rect(0,248,1072,37,'#17294a');
 for(let i=0;i<6;i++){
  const x=178.67*i,c=['#163566','#ffc74d','#10767b'][i%3];
  rect(x+1,251,176,29,c);
  pkText(g,['SAKKĀ KURIKKU','★  SHIONAGI  ★','GANBARE !'][i%3],x+89,266,16,i%3===1?'#152b51':'#fff7e2','center',158,true)
 }
 rect(0,284,1072,15,'#c46752');rect(0,289,1072,2,'#ffd7af');
 rect(0,299,1072,307,grad(299,606,'#97c156','#5eaa56','#288362','#145449'));
 for(let i=-7;i<7;i++){
  const x=536+i*109;
  path(`M${x} 299h109L${536+(i+1)*271} 606h-271Z`,i%2?'#f6fc9530':'#15455614');
 }
 for(let i=0;i<14000;i++){
  const x=1072*rand(),y=299+307*rand(),n=(y-245)/300;
  rect(x,y,rand()*4*n,rand()*1.7*n,rand()<.5?'#baf08644':'#0a694642')
 }
 rect(0,321,1072,3,'#ecffd6');rect(0,403,1072,4,'#f5ffdcdf');
 path('M12 324L-95 404M1060 324L1167 404',null,'#eeffdc',4);
 path('M176 324L256 297H833L895 324Z','#173f4c70');
 oval(536,520,26,6,'#f6ffda');
 const shade=g.createRadialGradient(536,232,210,536,309,625);shade.addColorStop(0,'#06284600');shade.addColorStop(1,'#06143359');
 rect(0,0,1072,606,shade);
 // Parois latérales et plafond du filet.
 path('M193 324V93H879V324L836 302H236Z','#0a1c37a6');
 path('M193 94L235 123H837L879 94M235 123V301L193 323M837 123V301L879 323M235 301H837',null,'#d7e5ebbb',3);
 g.beginPath();
 for(let i=0;i<=40;i++){
  const x=235+602*i/40;
  g.moveTo(193+686*i/40,94);g.lineTo(x,123);g.lineTo(x,301)
 }
 for(let i=0;i<=12;i++){
  const y=123+178*i/12;
  g.moveTo(193,94+229*i/12);g.lineTo(235,y);g.lineTo(837,y);g.lineTo(879,94+229*i/12);
 }
 for(let i=1;i<=3;i++){
  const x=193+42*i/4,y=94+29*i/4;
  g.moveTo(x,323-22*i/4);g.lineTo(x,y);g.lineTo(1072-x,y);g.lineTo(1072-x,323-22*i/4);
 }
 g.strokeStyle='#e3f6ffd1';g.lineWidth=1.05;g.stroke();
 pkBackdrop={key,canvas};return canvas;
}
function pkPosts(g,h,after){
 const shake=h&&after>=0&&after<.32&&!RM?3*Math.sin(after*90)*(1-after/.32):0;
 g.save();
 g.translate(h?.result==='post'?shake:0,h?.result==='bar'?shake:0);
 const [path]=chibiInk(g),s='M193 324V93H879V324';
 path(s,null,'#132b46',14);path(s,null,'#acb8c2',11);path(s,null,'#fffff8',8);
 path('M190 323V90H881',null,'#fff5cf',2);
 g.restore();
}
function pkBall(g,x,y,r,spin){
 g.save();g.translate(x,y);g.scale(r/20,r/20);
 const [path,oval]=chibiInk(g);
 const c=g.createRadialGradient(-7,-8,2,2,4,21);
 c.addColorStop(0,'#fff');c.addColorStop(.6,'#fffbea');c.addColorStop(1,'#91a7bc');
 oval(0,0,20,20,c,'#10213b',2.2);g.rotate(spin);
 for(let i=0;i<5;i++){
  path('M0 -7L0 -14M-5 -18L-15 -13',null,'#314361',1.25);
  path('M0 -13L-6 -17L-5 -19Q0 -21 5 -19L6 -17Z','#111e35');g.rotate(Math.PI*2/5)
 }
 path('M0 -7L7 -2L4 6H-4L-7 -2Z','#18223d');g.restore();
}


function pkHead(g,p,size,back,mood,tilt=0){
 const rig=chibiRig[p.id],view=back?'back':'front',tile=rig&&chibiHead(p.id,view,mood);
 g.save();g.rotate(tilt);
 if(tile){
  const x=rig[7]+(back?0:.62*(rig[4]-rig[7]));
  g.scale(rig[9]*size/160,size/160);g.translate(-x,-rig[6]);
  for(const l of chibiParts.get(p.id).locks)g.drawImage(l.piece,0,0,160,160);
  g.drawImage(tile,0,0,160,160);
 }else drawExtraHead(g,p,view,mood,size,2);
 g.restore()
}
// Bassin, appuis et poignets sont positionnés séparément. La prise de balle est
// calculée depuis les poignets pour que le ballon suive la détente puis la chute.
function pkFigure(g,p,team,pose){
 const {x,y,z,angle,feet,hands,keeper,mood}=pose;
 const [path,oval]=chibiInk(g),ink='#1a2037',skin=({tin:'#ee926c',nao:'#ce795a',rin:'#ed986e',fif:'#f8a673'})[p.id]||p.sk;
 const kit=keeper?team.gk||'#f7912b':team.col,trim=keeper?team.gkd||'#482b74':team.dk;
 const white=lum(kit)>170?'#132041':'#fffdf3',shorts='#243456';
 const limb=(x,y,u,v,w,col)=>{
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 };
 g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z);
 for(let i=0;i<2;i++){
  const s=i?1:-1,[u,v,kx,ky]=feet[i];
  limb(s*10,1,kx,ky,19,ink);limb(kx,ky,u,v,16,ink);
  limb(s*10,1,kx,ky,14,skin);limb(kx,ky,u,v,11,kit);
  limb(kx+(u-kx)*.07,ky+(v-ky)*.07,kx+(u-kx)*.18,ky+(v-ky)*.18,11.8,trim);
  limb(kx+(u-kx)*.17,ky+(v-ky)*.17,kx+(u-kx)*.23,ky+(v-ky)*.23,10,kit);
  limb(s*10,1,(kx+s*10)/2,ky/2,18,shorts);
  limb(s*16,2,(kx+s*10)/2+s*6,ky/2,2,kit);
  g.save();g.translate(u,v);g.scale(s,1);g.rotate(i===1?-pose.strike*.85:0);
  path('M-7 -4L4 -5Q7 -2 14 0Q20 4 15 8L-5 8Q-10 6 -7 -4Z','#20243d',ink,2.1);
  path('M-6 4Q6 6 16 4L15 7H-6Z','#f8f2d6');
  path('M-2 -2L5 2M2 -3L9 1',null,'#b3d4ff',1.8);g.restore()
 }
 path('M-18 -9H18L21 6Q0 12 -21 6Z',shorts,ink,2.4);
 function arm(i){
  const s=i?1:-1,[u,v]=hands[i],ax=s*18,ay=-36,ex=(u+ax)/2+s*4,ey=(v+ay)/2+5;
  limb(ax,ay,ex,ey,17,ink);limb(ex,ey,u,v,13,ink);
  limb(ex,ey,u,v,9.5,keeper?kit:skin);limb(ax,ay,ex,ey,12.5,kit);
  limb(ex,ey,(ex*4+ax)/5,(ey*4+ay)/5,13,trim);
  limb(ax,ay-3,ex,ey-4,2,'#fffae5');
  if(!keeper)oval(u,v,6.6,7.3,skin,ink,1.9)
 }
 arm(0);arm(1);
 const cloth=pkGrad(g,-21,0,20,0,shade(kit,-.23),kit,shade(kit,.16),kit,shade(kit,-.22));
 path('M-21 -38Q-18 -46 -6 -47H6Q18 -46 21 -38L18 -22L20 -6Q2 -1 -20 -6L-18 -22Z',cloth,ink,2.5);
 path('M-19 -37L-16 -19L-18 -6M19 -37L16 -19L18 -6',null,trim,3.8);
 path('M-12 -43Q0 -32 12 -43M-17 -9Q0 -5 17 -9',null,trim,2.4);
 path('M-19 -39L-10 -43M10 -43L19 -39',null,'#fffada',2);
 pkText(g,DB[p.id].num||'1',0,-22,keeper?16:23,white,'center',28);
 g.save();g.translate(0,-42);pkHead(g,p,keeper?102:107,!keeper,mood,pose.tilt);g.restore();
 if(keeper)for(let i=0;i<2;i++){
  const [u,v]=hands[i];g.save();g.translate(u,v);g.scale(i?1:-1,1);
  g.rotate(Math.atan2(v+34,(i?u:-u)-19)+1.57);
  path('M-8 7L-12 0Q-14 -7 -9 -6L-7 -4L-8 -10Q-8 -14 -4 -13L-2 -11Q2 -16 5 -11Q10 -12 10 -6L9 2L6 10H-6Z','#fffbe9',ink,2.2);
  path('M-6 6Q0 9 7 6L6 11H-6Z',trim,ink,1.5);
  path('M-4 -1H5M-4 -5H5',null,'#91bacb',1.8);g.restore()
 }
 g.restore()
}
const pkMix=(a,b,t)=>a+(b-a)*t,pkSat=t=>Math.max(0,Math.min(1,t)),pkEase=t=>t*t*(3-2*t);
function pkShooter(g,p,team){
 const [_,oval]=chibiInk(g),run=pkSat(p.time/PK.kick),finish=pkSat((p.time-PK.kick)/.54);
 const f=run*run*(2-run),breath=RM?0:Math.sin(p.idle*3)*1.3;
 const stride=Math.sin(run*Math.PI*3),swing=Math.sin(finish*Math.PI),plant=pkEase(pkSat((run-.78)/.22));
 const x=pkMix(369,490,f)-19*finish,y=pkMix(482,450,f)-Math.abs(stride)*5+breath;
 const sc=1.27-.13*f,k=plant*(1-pkEase(finish)),s=stride*(1-plant);
 oval(x+3,y+63*sc,56,10,'#09253b52');oval(x+3,y+62*sc,42,6,'#07233872');
 const shootX=pkMix(20,34,k)+4*swing,shootY=pkMix(56,43,k)-43*swing;
 pkFigure(g,p.t,team,{keeper:false,x,y,z:sc,angle:-.05-.11*f+.14*swing,strike:k+swing,tilt:.1-.06*f,
  feet:[[-20-s*8,56-Math.max(0,s)*21,-16-s*10,28],[shootX+s*7,shootY+Math.min(0,s)*19,18+9*k,26-18*swing]],
  hands:[[-37-19*k+7*s,-4-40*k+s*12+breath], [34+22*k+5*s,-9-20*k-12*s-14*swing+breath]],mood:'focus'})
}
function pkKeeper(g,p,team,flight,after){
 const [_,oval]=chibiInk(g),h=p.hit;
 const lead=RM?0:Math.sin(p.idle*4.2),stance=RM?0:Math.sin(p.idle*2.1)*7;
 const dive=pkSat(flight*1.04),v=pkEase(dive),land=pkEase(pkSat(after/.52));
 const save=h?.result==='save',dx=(save?h.x:h?.dx)??.5,dy=(save?h.y:h?.dy)??.5;
 const side=Math.sign(dx-.5)||1,reach=pkSat(Math.abs(dx-.5)*5);
 const ang=side*reach*(.78+dy*.82),angle=ang*v*(1-land)+side*reach*1.48*land;
 const size=.92;
 const handX=side*reach*47;
 const handY=pkMix(-98+dy*106,-87+Math.max(0,dy-.65)*42,reach);
 const gx=pkX(dx),gy=pkY(dy);
 const hipX=gx-(Math.cos(ang)*handX-Math.sin(ang)*handY)*size;
 const hipY=gy-(Math.cos(ang)*handY+Math.sin(ang)*handX)*size;
 const x=pkMix(536+stance,hipX,v)+side*reach*13*land;
 const y=pkMix(271+lead*1.8,pkMix(hipY,271+reach*20,land),v)-20*Math.sin(dive*Math.PI);
 const bend=pkSat((y-273)/38)*(1-reach);
 const feet=[],hands=[];
 for(const s of [-1,1]){
  const pull=s===side?1:-1;
  feet.push([s*(29-16*v+19*bend),53+pull*6*v-39*bend,s*(22+11*bend)-10*v*side,26-pull*7*v-26*bend]);
  const u=pkMix(s*(46+lead*2),handX+s*10,v),w=pkMix(-19-lead*4,handY+(pull<0&&!save?14:0),v);
  hands.push([u,w]);
 }
 oval(x,326,55+24*reach*v,7,'#102d415f');
 pkFigure(g,p.k,team,{x,y,z:size,angle,feet,hands,keeper:true,strike:0,tilt:lead*.03,
  mood:p.done?(save?'joy':h.result==='goal'?'sad':'focus'):!h&&p.idle%3>2.91?'blink':'focus'});
 return [x+size*(Math.cos(angle)*handX-Math.sin(angle)*handY),y+size*(Math.cos(angle)*handY+Math.sin(angle)*handX)]
}
function pkFlight(g,p,progress,after,catchAt){
 const [path,oval]=chibiInk(g),h=p.hit;
 let x=536,y=500,r=20;
 if(progress>0){
  const u=1.68*progress/(1+.68*progress),tx=pkX(h.x),ty=pkY(h.y);
  x=pkMix(x,tx,u);y=pkMix(y,ty,u)-Math.sin(Math.PI*u)*33;r=20-10*u;
  const plus=pkSat(after/.7);
  if(after>0&&h.result==='save'){
   [x,y]=catchAt;
  }else if(after>0&&h.result==='goal'){
   const d=pkSat(after/.28);
   x=pkMix(x,pkMix(235,837,h.x),d);y=pkMix(y,123+168*h.y,d);y=pkMix(y,292,plus*plus);
   if(!RM&&d<1){
    const len=12+52*d;g.save();g.globalAlpha=1-d;
    for(let i=0;i<10;i++){
     const a=i*Math.PI/5;
     path(`M${x} ${y}l${Math.cos(a)*len} ${Math.sin(a)*len}`,null,'#edffff',2.3);
    }
    oval(x,y,len*.67,len*.52,null,'#fffbd9',3);g.restore()
   }
  }else if(after>0){
   const b=pkSat(after/.85);
   x+=(536-x)*b*.61;y=pkMix(y,460,b)-Math.sin(b*Math.PI)*76;r+=7*b;
  }
  if(!RM&&after<=0){
   g.save();g.translate(x,y);g.rotate(Math.atan2(ty-500,tx-536));
   const tail=pkGrad(g,-91,0,0,0,'#ffe47200','#ffe681a8','#fffbd1');
   path('M-90 0L-2 -10V10Z',tail);g.restore();
  }
 }
 if(after<0||!h||h.result!=='save')oval(x,pkMix(520,322,progress),r*1.18,r*.23,'#0e293f70');
 if(progress>0)oval(x,y,r+2,r+2,'#fff8cb');
 pkBall(g,x,y,r,progress*8+Math.max(0,after)*(h?.result==='save'?0:4))
}


function pkHUD(g,p,teams,o,score,after){
 const [path,oval]=chibiInk(g),t=p.local,r=p.hit?.result;
 const live=p.mode!=='coach',waiting=!p.hit&&p.aim[t],actor=live&&t?p.k:p.t;
 const gold='#ffda65',mint='#78ffdf',col=t?mint:gold;
 const label=p.done?({save:'Arrêt !',goal:'But !',bar:'Barre !',post:'Poteau !'})[r]:
  !live||p.hit?p.t.n+'  /  '+p.k.n:waiting?'Choix validé · En attente de l’autre joueur':(TOUCH?'Touche le but':'Clique dans le but')+(t?' pour plonger':' pour tirer');
 const head=p.mode==='coach'?'COACH':t?'PLONGEON':'FRAPPE';
 pkBox(g,245,17,582,52,15,'#081930ed','#daedff73');
 pkBox(g,253,24,130,38,10,col);
 pkText(g,head,318,44,17,'#10233e','center',118);
 pkText(g,label,602,44,p.done?29:22,p.done?(r==='goal'?gold:mint):'#fff','center',412);
 if(live&&(p.aim[t]||p.mark)&&p.time<PK.kick+.13){
  g.save();if(p.hit)g.globalAlpha=.72*pkSat((PK.kick+.13-p.time)/.18);
  const [a,b]=p.aim[t]||p.mark,x=pkX(a),y=pkY(b),s=p.aim[t]?14:17;
  oval(x,y,s+1,s+1,'#0e293b80','#0a2545',4);oval(x,y,s,s,null,col,3);
  path(`M${x-24} ${y}h14m20 0h14M${x} ${y-24}v14m0 20v14`,null,'#142234',5);
  path(`M${x-24} ${y}h14m20 0h14M${x} ${y-24}v14m0 20v14`,null,'#fff',2.4);
  oval(x,y,4,4,col,'#19354a',1.5);g.restore()
 }
 if(p.done&&!RM&&after<.46){
  const t=after/.46;
  g.save();g.globalAlpha=1-t;
  oval(pkX(p.hit.x),pkY(p.hit.y),14+32*t,14+32*t,null,r==='goal'?gold:mint,3);g.restore()
 }
 // Score compact, le point cerclé est le tir en cours.
 const w=o?269:209;
 pkBox(g,20,461,w,123,15,'#081b35ed','#bad9e68c');
 const round=o?Math.max(...o.history.map(a=>a.length)):0;
 pkText(g,!o?'PENALTY':round>=5&&Math.min(...o.history.map(a=>a.length))>=5?'MORT SUBITE':'TIRS AU BUT',37,483,15,'#afd6e9','left');
 for(let i=0;i<2;i++){
  const y=520+37*i,team=teams[i];
  pkBox(g,30,y-18,w-20,34,8,t===i?'#294866':'#132d49');
  pkBox(g,36,y-12,6,23,3,team.col);
  const short=({'Ganbare United':'Ganbare','Shimokita Neighbors':'Shimokita','Tenki Blue Diamonds':'Tenki','Wagashi Kyoto':'Wagashi'})[team.name]||team.name;
  pkText(g,short,49,y,16,t===i?'#fff':'#c8d6ed','left',o?102:125);
  pkText(g,score[i],w-8,y,21,t===i?gold:'#fff');
  if(o){
   const row=o.history[i],base=Math.max(0,round-5+(!p.done&&o.history[t].length===round?1:0));
   for(let j=0;j<5;j++){
    const x=163+j*17,k=base+j,v=row[k],active=!p.done&&t===i&&k===row.length;
    oval(x,y,5.6,5.6,v==null?'#07192f':v?mint:'#ff7980',active?gold:'#708ca4',active?2.3:.85);
    if(v===false)path(`M${x-2} ${y-2}l4 4m0 -4l-4 4`,null,'#481c30',1.6);
   }
  }
 }
 pkBox(g,764,505,288,79,14,'#091c36e8','#bddae582');
 pkText(g,(live?'TOI':'IA')+'   /   '+(live&&t?'GARDIENNE':'TIREUSE'),850,531,14,col,'left',184);
 pkText(g,actor.n,850,558,21,'#fff','left',185);
 g.save();g.translate(806,567);pkHead(g,actor,80,false,p.done&&(r==='goal')===!(live&&t)?'joy':'focus');g.restore();
}
function pkDraw(g,p,teams,o,score){
 g.save();g.setTransform(g.canvas.width/PK.w,0,0,g.canvas.height/PK.h,0,0);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
 const progress=p.hit?pkSat((p.time-PK.kick)/p.hit.flight):0,after=p.hit?p.time-PK.kick-p.hit.flight:-1;
 g.drawImage(pkGround(teams),0,0,PK.w,PK.h);
 pkPosts(g,p.hit,after);
 const catchAt=pkKeeper(g,p,teams[1-p.local],progress,after);
 pkShooter(g,p,teams[p.local]);
 pkFlight(g,p,progress,after,catchAt);
 pkHUD(g,p,teams,o,score,after);g.restore()
}


function pkPractice(id){
 if(running||pkLab||!DB[id])return;
 const home=campusOf(id)||CLUB.ganbare,away=home.id==='shimokita'?CLUB.ganbare:CLUB.shimokita;
 const sides=[home,away],teams=sides.map((c,t)=>best5(c.id).map((who,i)=>mk(t,i,who)));
 if(DB[id].gk)teams[0][0]=mk(0,0,id);
 const o={n:0,sc:[0,0],k:[0,0],history:[[],[]]};
 const lab=pkLab={o,sides,id,prev:performance.now(),p:null,frame:0};
 const dialog=$('pkLab'),cv=$('pkField'),ctx=cv.getContext('2d');
 function turn(){
   const i=o.n%2,f=teams[i],t=i===0&&!DB[id].gk?mk(0,4,id):f[4-(Math.floor(o.n/2)%4)];
   lab.p=pkCreate(o.n+1,t,teams[1-i][0],'lab');
   $('pkTurn').textContent=(o.n>=10?'Mort subite':'Tir '+(Math.floor(o.n/2)+1)+' sur 5')+' · '+(i?'Choisis où plonger':'Choisis où tirer');
   sfx('whistle');
 }
 function frame(now){
  if(pkLab!==lab||!dialog.open)return;
  const dt=clamp((now-lab.prev)/1000,0,.05);lab.prev=now;
  const finished=!document.hidden&&pkStep(lab.p,dt,o);
  pkDraw(ctx,lab.p,sides,o,o.sc);
  if(finished&&soDecided(o)){
   const win=o.sc[0]>o.sc[1];
   $('pkFinal').textContent=(win?'Victoire':'Défaite')+'  '+o.sc.join(' – ');
   $('pkTurn').textContent='Séance terminée';
   $('pkOver').hidden=false;$('pkAgain').focus({preventScroll:true});sfx('final');return;
  }
  if(finished)turn();
  lab.frame=requestAnimationFrame(frame);
 }
 $('pkOver').hidden=true;
 if(!dialog.open)dialog.showModal();
 cv.focus({preventScroll:true});updateMatchAudio();turn();frame(lab.prev);
}
function pkLeave(){
 if(!pkLab)return;
 cancelAnimationFrame(pkLab.frame);pkLab=null;
 if($('pkLab').open)$('pkLab').close();
 updateMatchAudio();
}
$('pkExit').onclick=pkLeave;
$('pkLab').addEventListener('cancel',e=>{e.preventDefault();pkLeave()});
$('pkLab').addEventListener('keydown',e=>{e.stopPropagation();if(e.target===$('pkField'))pkKeys(e,pkLab?.p)});
$('pkAgain').onclick=()=>{if(pkLab){const id=pkLab.id;cancelAnimationFrame(pkLab.frame);pkLab=null;pkPractice(id)}};
$('pkField').addEventListener('pointermove',e=>pkPointer(e,pkLab?.p));
$('pkField').addEventListener('pointerdown',e=>{e.currentTarget.focus({preventScroll:true});pkPointer(e,pkLab?.p,true)});
$('pkField').addEventListener('contextmenu',e=>e.preventDefault());
for(const c of [cv,$('pkField')])c.addEventListener('pointerleave',()=>{const p=c===cv?pkMatch():pkLab?.p;if(p)p.mark=null});

