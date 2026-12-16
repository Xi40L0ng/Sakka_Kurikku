// Les rencontres se jouent sur les mêmes décisions que la carte de la Coupe.
// Une seule illustration par pose, de même résolution dans les trois familles.
const sceneArt={
 tin:['img/scenes/tin-1.webp','img/scenes/tin-2.webp','img/scenes/tin-3.webp','img/scenes/tin-4.webp','img/scenes/tin-5.webp'],
 mei:['img/scenes/mei-1.webp','img/scenes/mei-2.webp','img/scenes/mei-3.webp','img/scenes/mei-4.webp','img/scenes/mei-5.webp'],
 recruteur:['img/scenes/recruteur-1.webp','img/scenes/recruteur-2.webp']
};
const scenePoses={
 // Centre horizontal, décalage vertical et taille sur la planche 1024 × 1536.
 tin:[[478,16,.942],[540,3,1],[545,16,.976],[545,0,1],[540,4,.994]],
 mei:[[632,7,.978],[647,0,.98],[605,0,1],[625,0,1],[625,0,1]],
 recruteur:[[483,0,1],[483,0,1]]
};
function portraitIndex(id,k,left){
 if(id==='recruteur')return k===0?0:1;
 return left===false?k:3
}

// Décor peint une seule fois par réplique. Le point d'ancrage est la nuque.
function paintConversation(g,w,h,images,id,k,left){
 const scout=id==='recruteur';
 const [field,coach,partner]=images;
 const fw=field.naturalWidth||field.width,fh=field.naturalHeight||field.height;
 const phone=w<.8*h,wide=w>=2*h,medium=!phone&&w<=1.2*h;
 const scale=Math.max(w/fw,h/fh)*(phone?1.06:1.13);
 g.save();g.fillStyle='#182038';g.fillRect(0,0,w,h);
 g.filter='blur(1.7px)';g.drawImage(field,(w-scale*fw)*(phone?.6:.9),(h-scale*fh)*.48,scale*fw,scale*fh);g.filter='none';
 function aura(x,y,r,c){const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,'#ff934400');g.fillStyle=f;g.fillRect(0,0,w,h)}
 aura(w*.56,h*.45,.45*Math.min(w,h),'#ffb4514d');
 const heightA=phone?Math.min(h*.59,w*1.12):medium?Math.min(h*.89,w*.89):h*.935;
 const heightB=Math.min(heightA*(scout?1.09:.96),phone?w*(scout?1.10:1):Infinity);
 const yA=(phone?.154:medium?.14:.128)*h;
 const yB=(phone?.172:medium?.152:scout?.11:.138)*h;
 const ax=w*(phone?.178:medium?.204:wide?.296:.245),bx=w*(phone?(id==='tin'?.738:.763):medium?.783:wide?.704:.755);
 const frame=scenePoses[id]?.[portraitIndex(id,k,left)];
 const widthA=heightA*coach.width/coach.height;
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.save();if(left===false)g.filter='brightness(.94)';g.drawImage(coach,ax-widthA*.5,yA,widthA,heightA);g.restore();
 if(partner&&frame){
  const [anchor,offset,magnification]=frame,unit=heightB/1536;
  g.save();g.translate(bx,yB+offset*unit);if(id==='mei')g.scale(-1,1);
  if(left===true)g.filter='brightness(.94)';
  const size=unit*magnification;
  g.drawImage(partner,-anchor*size,0,1024*size,1536*size);g.restore()
 }
 const shade=g.createLinearGradient(0,0,0,h);
 const stops=phone?[[0,'#100d24c4'],[.22,'#1d0f2200'],[.394,'#110e2600'],[.54,'#0c0f23e9'],[.61,'#0b1021'],[1,'#050a19']]:
 [[0,'#110c25ab'],[.25,'#1d0f2200'],[.48,'#150c2c00'],[.64,'#21132966'],[.81,'#0c0c20ec'],[.97,'#060b1b'],[1,'#060b1b']];
 for(const [a,b] of stops)shade.addColorStop(a,b);g.fillStyle=shade;g.fillRect(0,0,w,h);
 const vignette=g.createRadialGradient(w*.52,h*.44,.2*Math.min(w,h),w*.52,h*.44,Math.hypot(w*.53,h*.6));
 vignette.addColorStop(0,'#0d0a2300');vignette.addColorStop(.58,'#10082416');vignette.addColorStop(1,'#0d091f9b');
 g.fillStyle=vignette;g.fillRect(0,0,w,h);
 let seed=910;const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<180;i++){
  const y=h*((phone?.55:.74)+roll()*.24);
  g.lineWidth=roll()*5+1;g.strokeStyle=i%4?'#120f241c':'#eb935307';
  g.beginPath();const x=roll()*w;g.moveTo(x,y);g.lineTo(x-w*(.02+roll()*.23),y+roll()*h*.04);g.stroke();
 }
 g.restore()
}
// Réutiliser le tunnel de l’accueil. Seules les expressions de la rencontre en cours
// sont décodées, et une réponse tardive ne peut pas écraser la réplique actuelle.
let sceneCache,refreshScene;
const scenePortraits=new Map();
async function loadCutout(src){
 const img=new Image();
 img.src=src;await img.decode();return img
}
function prepScene(){
 if(!sceneCache){
  const field=document.querySelector('img.intro-tunnel');
  sceneCache=Promise.all([Promise.resolve(field.decode?.()).then(()=>field),loadCutout(coachArt)]);
 }
 return sceneCache
}
function poseForScene(id,k,left){
 const src=sceneArt[id]?.[portraitIndex(id,k,left)];
 if(!src)return null;
 if(!scenePortraits.has(src)){
  const decoded=loadCutout(src).catch(()=>{if(scenePortraits.get(src)===decoded)scenePortraits.delete(src);return null});
  scenePortraits.set(src,decoded)
 }
 return scenePortraits.get(src)
}
function drawScene(box,id,k,left){
 const c=$('v8Stage');
 const read=refreshScene=()=>{
  if(!box.open)return;
  Promise.all([prepScene(),poseForScene(id,k,left)]).then(([[field,coach],portrait])=>{
   if(read!==refreshScene||!box.open)return;
   const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight);
   const ratio=Math.min(2,window.devicePixelRatio||1,3456/Math.max(w,h));
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(c.width!==width)c.width=width;
   if(c.height!==height)c.height=height;
   const g=c.getContext('2d');g.setTransform(width/w,0,0,height/h,0,0);
   paintConversation(g,w,h,[field,coach,portrait],id,k,left);
   c.hidden=false
  }).catch(()=>{if(read===refreshScene){sceneCache=null;c.hidden=true}})
 };
 read()
}
window.addEventListener('resize',()=>{if($('v8Meet').open)refreshScene?.()});


function sakuraScript(o){
 if(o.ev==='recruteur')return scoutPitch(o.who);
 const n=nm(o.who),me=o.who===o.voice,t=o.voice==='tin';
 const say=(pose,s)=>[false,pose,s],coach=(pose,s)=>[true,pose,s];
 return {
  buffet:[say(2,t?'Coach ! Vous pensez qu’on peut mettre « préparation physique » sur une note de restaurant ?':'Coach, pour le repas de ce soir… j’ai fait le calcul. Au bout de quatre assiettes, on rentre dans nos frais.'),
   coach(3,'Un buffet à volonté, la veille du match ? Qui a eu cette idée ?'),
   say(4,me?'Moi. Il y a un concours de gyozas. Je peux nous rembourser le dîner.':n+' a repéré un concours de gyozas. Elle a déjà commencé à chronométrer ses bouchées.')],
  pluie:[say(0,t?'Coach, je viens de faire une passe à Fifi. Le ballon est revenu tout seul.':'Ça fait trois fois que je replante les plots. Ils flottent, coach.'),
   coach(1,'J’avais prévu de travailler l’endurance. On peut aussi revoir le dernier match au sec.'),
   say(3,t?'Si on reste dehors, je veux le couloir où j’ai pied.':'J’ai gardé la vidéo. Je crois que j’ai compris pourquoi on perd la balle à la relance.')],
  onigiri:[say(3,'Vous voyez la collégienne près du vestiaire ? Elle nous a fait des onigiri. Un par joueuse.'),
   coach(0,'C’est elle qui a lancé le chant dans les tribunes, la dernière fois ?'),
   say(2,t?'Oui ! Elle en a même fait un pour vous. C’est celui qui a des sourcils.':'Oui. Elle connaît tous nos numéros. Elle aimerait bien nous aider les jours de match.')],
  bus:[say(0,t?'J’ai poussé le bus jusqu’au portail. Il démarre toujours pas. Là, je sèche.':'Le chauffeur a ouvert le capot. Il vient de chercher un horaire de train sur son téléphone.'),
   coach(1,'Coup d’envoi dans deux heures. Il nous faudrait au moins deux taxis.'),
   say(2,t?'Ou alors, on fait comme en athlé. La dernière arrivée porte les sacs !':'En passant par la rivière, on peut y être en courant. J’ai encore le tracé du cross.')],
  tele:[say(0,me?'La télé locale veut m’interviewer. Ils m’ont déjà mis un micro. Il est allumé, là ?':'La télé locale veut interviewer '+n+'. Leur journaliste lui demande de prédire le score.'),
   coach(3,'On a le droit de dire qu’on est venues pour gagner.'),
   say(4,t?'Même si ça passe en boucle au vestiaire d’en face ?':'Je pensais parler des filles qui restent après l’entraînement pour ranger les buts. Elles passent jamais à la télé.')],
  vieuxcoach:[say(3,me?'Le monsieur du parc m’a proposé de m’apprendre sa frappe secrète.':'Le monsieur qui nourrit les pigeons veut apprendre sa frappe secrète à '+n+'.'),
   coach(0,'Celui qui vient tous les jours ? Qu’est-ce qu’il demande en échange ?'),
   say(2,t?'Cinq cents yens. Je voulais rire et il a mis le ballon dans la poubelle depuis le rond central.':'Cinq cents yens. J’ai regardé son pied d’appui. Il a fait deux fois exactement le même tir.')],
  karaoke:[say(2,t?'Coach, vous faites la voix grave ou la voix aiguë ?':'Il reste une case vide sur la liste des chansons. J’ai mis votre nom au crayon.'),
   coach(0,'Vous avez réservé un karaoké sans me le dire ?'),
   say(4,t?'Si on vous le dit maintenant, ça compte ? On a pris la salle jusqu’à deux heures.':'Ça devait durer une heure. Et puis on a rempli un deuxième cahier.')],
  chat:[say(0,'Coach, on a une nouvelle gardienne. Elle dort dans les filets et elle a griffé mon ballon.'),
   coach(3,'Le petit chat du parking ? J’ai demandé partout. Il n’est à personne.'),
   say(2,t?'Il a déjà arrêté trois de nos tirs. On le garde ?':'J’ai le numéro du refuge. Mais… j’ai aussi trouvé un prénom.')],
  sponsor:[say(1,t?'J’ai goûté le soda du sponsor. Ma langue est encore verte.':'La marque de soda vient d’envoyer la maquette des maillots. Je vous préviens, ça pique les yeux.'),
   coach(0,'Ils nous proposent quatre cents yens pour mettre leur logo sur le devant.'),
   say(4,t?'Sur le devant, sur les manches… On va ressembler à une boîte de surligneurs.':'J’ai zoomé pour retrouver notre écusson. Il est dans le point du « i » de Kiwi.')],
  blessure:[say(1,me?'J’ai senti ma cheville tourner sur le dernier appui. Ça va aller, je crois.':n+' s’est tordu la cheville en fin de séance. Elle attend que tout le monde parte pour enlever sa chaussure.'),
   coach(0,'Le kiné est encore au stade. Je peux lui demander de passer.'),
   say(1,me?'Vous me gardez une place, hein ? J’ai pas fait toutes ces séances pour regarder le match du banc.':'Elle a peur que vous la sortiez du cinq si elle vous en parle.')]
 }[o.ev]
}
function conversation(){
 const o=RUN_OPEN,box=$('v8Meet');if(!o||o.type!=='meet'||box.open)return;
 const r=RUN();
 if(!r||!r.roster.includes(o.who))return;
 if(syncSpeaker(r,o))rememberNode();
 const e=EVENTS.find(ev=>ev.id===o.ev),id=o.voice,lines=sakuraScript(o),count=lines.length,who=o.who;
 const offer=o.ev==='recruteur',name=offer?'Le recruteur':DB[id].n;
 box.classList.toggle('scouting',offer);
 const fill=x=>esc(x.replaceAll('{who}',nm(who)));
 let index=Number.isInteger(o.line)?clamp(o.line,0,count):0,spent=false;
 box.querySelector('.sceneHead img').src=CLUB.ganbare.logo;
 $('storyTitle').textContent=e.t;
 $('v8Stage').setAttribute('aria-label','L’entraîneuse et '+(offer?'le recruteur':name)+' au stade de Shionagi');
 function draw(){
  const choice=index===count,[left,k,s]=choice?[true,3,'']:lines[index];
  box.classList.toggle('decide',choice);box.classList.toggle('coachTalk',left);
  $('v8Back').hidden=!index;$('v8Skip').hidden=$('v8Go').hidden=choice;
  $('v8Words').textContent=s;
  $('v8By').textContent=choice?(offer?'Offre de '+sakuraYen(SCOUT_FEE):'Ta décision'):(left?'Entraîneuse':name);
  const info=$('v81Summary');
  info.hidden=!choice||(!offer&&!e.c.some(c=>c.d.includes('¥')));
  info.textContent=info.hidden?'':(offer?DB[who].n+'  ·  ':'')+'Budget actuel du club  '+sakuraYen(r.gold);
  $('v8Responses').innerHTML=choice?e.c.map((c,i)=>{
    const off=c.ok&&!c.ok(who);
    const outcome=offer?(i===0?off?'Il faut garder quatre joueuses de champ':'Budget après transfert  '+sakuraYen(r.gold+SCOUT_FEE):'Fidélité  +0,3 sur chaque stat'):'';
    const sub=offer&&off?'Transfert impossible':fill(c.d)+(off?' · Solde insuffisant':'');
    return `<button data-choice="${i}" ${off?'disabled':''}><b>${fill(c.l)}</b><span>${sub}</span>${outcome?'<strong>'+esc(outcome)+'</strong>':''}</button>`
  }).join(''):'';
  drawScene(box,id,k,choice?null:left);
  if(!RM)$('v8Words').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:190});
  if(choice)$('v8Responses').querySelector('button:enabled')?.focus({preventScroll:true});
  else $('v8Go').focus({preventScroll:true});
 }
 function advance(i){
  if(i===index||spent||i>count||i<0)return;
  index=o.line=i;rememberNode();draw();
 }
 box.onclick=event=>{
  if(spent||!box.open||RUN_OPEN!==o||RUN()!==r||!r.roster.includes(who))return;
  const b=event.target.closest('button');
  if(b?.id==='v8Back')return advance(index-1);
  if(b?.id==='v8Skip')return advance(count);
  if(index<count)return advance(index+1);
  if(!b||!b.hasAttribute('data-choice'))return;
  const c=e.c[+b.dataset.choice];if(!c||c.ok&&!c.ok(who))return;
  spent=true;const result=c.f(who);box.close();sfx('menu');closeNode(result);
  $('runUI').querySelector('.rn-done')?.scrollIntoView({block:'nearest'})
 };
 box.onkeydown=event=>{
  if(event.key==='Tab'||event.key==='Escape')return;
  event.stopPropagation();
  if(event.key==='ArrowLeft'||(event.key==='ArrowRight'&&index<count)){
   event.preventDefault();if(!event.repeat)advance(index+(event.key==='ArrowLeft'?-1:1))
  }else if([' ','Enter'].includes(event.key)&&(event.repeat||event.target===box||event.target.id==='v8Go')){
   event.preventDefault();if(!event.repeat)advance(index+1)
  }
 };
 box.onclose=()=>{
  if(box.open)return;
  refreshScene=null;scenePortraits.clear();
  if(o===RUN_OPEN)$('runUI').querySelector('[data-act=talk]')?.focus()
 };
 scenePortraits.clear();
 $('v8Stage').hidden=false;
 $('v8Stage').width=1;
 box.showModal();draw();
 for(const [side,k] of lines)poseForScene(id,k,side);
 poseForScene(id,3,null)
}
