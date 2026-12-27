let cx;const cv=document.getElementById('c'),wrap=document.getElementById('wrap');cx=cv.getContext('2d');
const W=880,H=550,PX=96,PY=28,GR=760,GH=120,GT=H/2-GH/2,GB=H/2+GH/2,PR=13,BR=6,BOX=118,BOXH=280,BUDGET=14;
const TS={off:70,eq:0,def:-70},TN={off:'Offensive',eq:'Équilibrée',def:'Défensive'};
const DIFF={
  facile:{bud:7,pace:.84,think:.52,tk:.10,tackleRange:35,tackleQuality:.66,
    pressRange:94,sprintRest:2.1,sprintLength:.62,pressSprint:false,
    shotPower:.69,shotRange:.72,err:.48,signature:false,anticipation:.44,save:.68},
  normal:{bud:10,pace:.90,think:.40,tk:.16,tackleRange:40,tackleQuality:.80,
    pressRange:155,sprintRest:1.45,sprintLength:.8,pressSprint:false,
    shotPower:.78,shotRange:.87,err:.34,signature:false,anticipation:.74,save:.85},
  pro:{bud:14,pace:1,think:.17,tk:.34,tackleRange:50,tackleQuality:1,
    pressRange:Infinity,sprintRest:.77,sprintLength:1,pressSprint:true,
    shotPower:1,shotRange:1,err:.15,signature:true,anticipation:1,save:1},
  mp:{bud:14,pace:1,think:.22,tk:0,tackleRange:50,tackleQuality:1,
    pressRange:Infinity,sprintRest:.77,sprintLength:1,pressSprint:true,
    shotPower:1,shotRange:1,err:.22,signature:true,anticipation:1,save:1}
};
const LOOK_DEFAULT=[{name:'Les Braises',col:'#ff5a3c',dk:'#9e2a14',away:{col:'#2b2d3a',dk:'#ff5a3c'}},{name:'Les Vagues',col:'#3fb6ff',dk:'#135f96',away:{col:'#f2f6fb',dk:'#3fb6ff'}}];
const TEAM=[{name:LOOK_DEFAULT[0].name,col:LOOK_DEFAULT[0].col,dk:LOOK_DEFAULT[0].dk},{name:LOOK_DEFAULT[1].name,col:LOOK_DEFAULT[1].col,dk:LOOK_DEFAULT[1].dk}];
const TIER={L:{n:'SSR',c:5},O:{n:'SR',c:4},A:{n:'R',c:2},B:{n:'N',c:1}};
const TRAIT={pivot:['Pivot aérien','cible des longs ballons de Takamine'],chef:["Cheffe d'orchestre","bonus des une-deux doublés"],magie:['Toucher magique','fenêtre de une touche plus large, passes directes plus vives'],
  canon:['Frappe lointaine','tirs de loin bien plus précis'],volee:['Renarde des surfaces','reprises en une touche bien plus puissantes'],
  aspi:['Aspirateur','tacles plus sûrs et plus fréquents'],fusee:['Fusée','sprint encore plus rapide'],moteur:['Moteur','endurance presque infinie'],
  mur:['Ballon collé','très dure à tacler'],chat:['Réflexes de chat','arrête bien plus de frappes fortes'],sortie:['Sorties autoritaires','capte les ballons plus loin de son but'],
  relance:['Relance éclair','relances longues et précises vers l\'avant']};
// id, nom, niveau, VIT FRP PAS TAC CTL END, peau, coiffure, cheveux, yeux, accessoire, couleur acc., mèche, numéro, réplique, trait
const FIELD=[
 ...UNI_FIELD,
 ['mik','Mika Comète','L',8,8,9,4,10,6,'#ffe3d3','twin','#ff8fc0','#7a4ad8','star','#ffd23f','',10,'Ça brille, non ?','magie'],
 ['yun','Yuna Tonnerre','L',9,10,6,3,8,7,'#f9d4bf','long','#f3cf63','#2f7fd8','ribbon','#3a5bd8','#ffffff',9,'Boum ! Personne ne l\'arrête !','canon'],
 ['lil','Lila Plume','L',7,7,10,5,9,7,'#ffe3d3','bob','#b89cf0','#d8508a','flower','#ffffff','',8,'Exactement comme prévu~','chef'],
 ['sor','Sora Éclair','L',10,8,7,3,8,7,'#f1c3a2','pony','#7cc8f5','#2a9a8a','clip','#ffffff','',7,'Trop rapide pour toi !','fusee'],
 ['kae','Kaede Rempart','L',7,5,6,10,7,9,'#f9d4bf','braid','#b5532e','#3f8a3a','band','#ff5a3c','',4,'On ne passe pas, désolée !','aspi'],
 ['rin','Rin Tempo','O',8,5,7,7,9,6,'#e6956e','pony','#60183e','#c36a12','clip','#ffbd31','',17,'T’as raté le dernier temps !','magie'],
 ['nin','Nina Volée','O',7,9,7,4,8,6,'#f9d4bf','side','#ff9a4a','#3a6ed8','ribbon','#ffffff','',11,'Une volée, ça te dit ?','volee'],
 ['chl','Chloé Caramel','O',7,8,9,4,9,6,'#f1c3a2','wavy','#9a5a2e','#c04ab0','ribbon','#3a5bd8','#f4ece4',14,'Hihi, tu ne l\'as pas vue venir !','magie'],
 ['aka','Akari Soleil','O',8,7,8,5,7,10,'#ffe3d3','buns','#ffd44a','#e07a2a','star','#ff5a3c','',6,'Encore un tour de terrain !','moteur'],
 ['emi','Emi Boulet','O',6,10,6,4,7,7,'#f9d4bf','short','#2b2a3a','#d8304a','clip','#ff5a3c','#ff6a8a',19,'Frappe à pleine puissance !','canon'],
 ['ros','Rosa Bonbon','O',6,7,8,4,10,6,'#ffe3d3','wavy','#ff9ab8','#4ab0d8','flower','#ffd23f','',20,'Le ballon m\'aime bien~','mur'],
 ['mae','Maëlle Vent','O',10,7,6,4,7,8,'#f9d4bf','pony','#6fdcb4','#2a6ad8','band','#ffffff','',17,'Attrape-moi si tu peux !','fusee'],
 ['jad','Jade Pétale','A',7,6,8,4,8,7,'#f1c3a2','bob','#5cbf7a','#a0602a','flower','#ffb0d0','',12,'Une petite passe pour toi !','magie'],
 ['ine','Inès Cerise','A',7,8,6,4,7,6,'#ffe3d3','twin','#e0384a','#2a2a6a','ribbon','#1d1d3a','',18,'Et paf, au fond !','volee'],
 ['han','Hana Brioche','A',6,6,8,5,7,7,'#f9d4bf','buns','#f0c470','#6a8ad8','clip','#ff8fc0','',16,'On joue ensemble ?','chef'],
 ['lou','Lou Tempête','A',7,4,6,9,6,9,'#d9a27c','short','#2a3a7a','#e0a030','band','#ffd23f','',5,'Je te le reprends !','aspi'],
 ['zoe','Zoé Myrtille','A',6,8,7,3,7,6,'#ffe3d3','long','#7a4ab8','#e0b030','star','#ffffff','',21,'De loin, c\'est encore mieux.','canon'],
 ['mei','Mei Ressort','A',8,5,7,5,7,10,'#f9d4bf','side','#2fb8b0','#e05a8a','clip','#ffd23f','',15,'Je ne suis jamais fatiguée !','moteur'],
 ['cla','Clara Débutante','B',6,5,5,5,5,6,'#f9d4bf','pony','#8a5a3a','#5a8ad8','ribbon','#ff8fc0','',22,'Mon premier but… !','none'],
 ['pau','Pauline Patate','B',5,3,4,7,4,7,'#f1c3a2','short','#d8b48a','#6a8a3a','none','#000','',3,'Pas par ici !','aspi'],
 ['suz','Suzie Pétard','B',5,7,4,3,5,5,'#ffe3d3','bob','#ff8a3a','#3a8ad8','star','#ffd23f','',23,'Ça passe ou ça casse !','canon'],
 ['tin','Tina Turbo','B',8,4,5,3,5,7,'#d9a27c','short','#ff7ab0','#4a3a8a','clip','#ffffff','',24,'Vrooom !','fusee'],
 ['roc','Kana Roc','O',6,5,3,7,4,10,'#d58b61','pony','#663839','#d98027','ribbon','#f8ae28','',9,'J’avais dit que je la prendrais !','pivot'],
 ['sak','Saki Mélèze','A',5,3,4,7,5,10,'#ffe0d2','braid','#294a45','#507391','clip','#ffbd40','',4,'Ça, c’est dégagé.','aspi'],
 ['yui','Yui Lacet','A',6,4,5,6,4,10,'#ffdeca','buns','#e97839','#9e5125','none','#fff1d2','',8,'On remonte ?','moteur'],
 ['nat','Natsu Prairie','A',6,4,5,7,5,9,'#d68b68','short','#26587a','#774994','band','#fff7de','',6,'Encore assez de jus pour ça !','none'],
 ['tom','Tomo Semis','B',5,4,3,6,3,9,'#ffdecb','bob','#edb477','#63914a','flower','#e03824','',17,'Elle est rentrée, hein ?','none'],
 ['nao','Naomi Douce','B',4,4,6,6,6,5,'#b97b55','braid','#2a2020','#c07a30','flower','#ffd23f','',2,'Tout doux, tout doux.','none']];
// id, nom, niveau, RÉF PLA REL, peau, coiffure, cheveux, yeux, accessoire, couleur acc., mèche, numéro, réplique, trait
const KEEP=[
 ...UNI_KEEP,
 ['shi','Shizuku Rempart','L',10,9,8,'#ffe3d3','long','#d8dcef','#4a6ad8','ribbon','#3a5bd8','',1,'Rien ne passera.','chat'],
 ['oce','Océane Filet','O',9,9,7,'#f1c3a2','pony','#2a4a8a','#40b0c0','band','#ffd23f','',16,'Mes cages, mes règles !','sortie'],
 ['rei','Rei Gaufrette','O',9,7,9,'#f9d4bf','bob','#1d1d2a','#d8304a','clip','#ffffff','',30,'Contre-attaque, vite !','relance'],
 ['mar','Margot Chaton','A',8,6,6,'#ffe3d3','twin','#ff9a4a','#3a9a5a','ribbon','#ffffff','',12,'Miaou… arrêté !','chat'],
 ['yuk','Yuki Flocon','A',8,7,6,'#ffe3d3','bob','#f4f6ff','#6a9ad8','star','#7fd3ff','',23,'Glacial, non ?','sortie'],
 ['lea','Léa Passoire','B',4,5,5,'#f9d4bf','buns','#8a5a3a','#5a8ad8','none','#000','',13,'Oups… pardon !','none'],
 ['fum','Fumika Brume','A',7,7,5,'#ffded0','pony','#c7b9d1','#7e509d','ribbon','#146746','',1,'Je la vois, même dans le brouillard.','sortie'],
 ['fif','Fifi Gants-Troués','B',5,4,4,'#d9a27c','short','#ff7ab0','#4a3a8a','flower','#ffffff','',40,'Je l\'avais presque !','none']];
const DB={};
FIELD.forEach(a=>DB[a[0]]={id:a[0],n:a[1],t:a[2],st:a.slice(3,9),sk:a[9],hs:a[10],hc:a[11],ey:a[12],acc:a[13],ac:a[14],str:a[15],num:a[16],line:a[17],tr:a[18],gk:false});
KEEP.forEach(a=>DB[a[0]]={id:a[0],n:a[1],t:a[2],st:a.slice(3,6),sk:a[6],hs:a[7],hc:a[8],ey:a[9],acc:a[10],ac:a[11],str:a[12],num:a[13],line:a[14],tr:a[15],gk:true});
const cost=id=>TIER[DB[id].t].c;
// Équipes toutes faites (mode « Équipes ») : on choisit 5 titulaires dans l'effectif, sans budget.
const CLUBS=[
 ...UNI_CLUBS,
  {id:'orages',logo:'img/clubs/orages.webp',name:'Tenki Blue Diamonds',emb:'◆',emb2:'☁',tag:'Côté météo',col:'#2f5bea',dk:'#17318f',away:{col:'#f2f5ff',dk:'#2f5bea',gk:'#e0485a',gkd:'#8a1e2c'},gk:'#ffc21a',gkd:'#a87800',ids:['yun','sor','mae','lou','aka','mik','yuk']},
  {id:'gourmandes',logo:'img/clubs/gourmandes.webp',name:'Wagashi Kyoto',emb:'✿',emb2:'🍡',tag:'Côté gourmand et jardin',away:{col:'#8cbf4a',dk:'#3f6a1e',gk:'#9b5cff',gkd:'#5b2fb0'},col:'#ff6fae',dk:'#b03a72',gk:'#5fc24a',gkd:'#2f7a22',ids:['chl','ros','han','ine','zoe','rei','pau']},
  {id:'ganbare',logo:'img/clubs/ganbare.webp',name:'Ganbare United',tag:'Côté cœur vaillant',ink:'#1b1b1f',cg:['#ffffff','#b9bac4'],emb:'✊',emb2:'♥',col:'#f4f4f4',dk:'#1b1b1f',away:{col:'#1f1f24',dk:'#f4f4f4',gk:'#2fc4a8',gkd:'#147a66'},gk:'#ff9f1c',gkd:'#a85a00',ids:['cla','suz','tin','nao','mei','fif']},
  {id:'takamine',name:'Takamine Kamoshika',logo:'img/clubs/takamine.webp',tag:'Les montagnardes',emb:'▲',emb2:'🌾',col:'#16845e',dk:'#063c32',cg:['#147855','#073b32'],away:{col:'#fff1cd',dk:'#075442',gk:'#ad5ad5',gkd:'#5b267a'},gk:'#f7aa18',gkd:'#925017',ids:['fum','sak','yui','nat','roc','tom']},
  {id:'shimokita',name:'Shimokita Neighbors',logo:'img/clubs/shimokita.webp',tag:'Le club du quartier',emb:'🏮',emb2:'♪',col:'#7d1fa5',dk:'#3b0b44',away:{col:'#f6a61e',dk:'#3b0b44'},gk:'#3fd06a',gkd:'#1d7a39',ids:['lea','rin','nin','emi','lil','jad']}];
const CLUB=Object.fromEntries(CLUBS.map(c=>[c.id,c]));
for(const c of CLUBS)c.group=[...c.ids];
const STYLES={
 ...UNI_STYLES,
 ganbare:{title:'Bloc bas · Contres',hint:'Protège l’axe et lance une attaquante en profondeur. Laisse les ailes libres.',shoot:.88,delay:1,through:.69,relay:.19,evade:.52},
 orages:{title:'Pressing haut · Tirs lointains',hint:'Presse à deux et frappe de loin. Espace libre derrière la défense.',shoot:1.23,delay:.86,through:.57,relay:.22,evade:.57},
 gourmandes:{title:'Possession · Jeu court',hint:'Forme des triangles et cherche la passe courte. Peu de profondeur.',shoot:.82,delay:.83,through:.1,relay:.66,evade:.84},
 shimokita:{title:'Dribbles · Jeu libre',hint:'Écarte le bloc pour isoler la porteuse en duel. Repli plus difficile.',shoot:1,delay:.9,through:.24,relay:.08,evade:.28},
 takamine:{title:'Pressing · Jeu aérien',hint:'Cherche Kana dans les airs et presse sans relâche. Gêne le premier contrôle et joue au sol.',shoot:.88,delay:.91,through:.16,relay:.17,evade:.52},
 draft:{title:'Jeu équilibré',hint:'Soutien et appels en profondeur.',shoot:1,delay:1,through:.38,relay:.12,evade:.6}
};
function teamPlan(t){return TEAM[MIR?1-t:t]?.clubId||'draft'}
function clubTilt(t){return (t===0?TS[curTac()]||0:0)*(t?-1:1)}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cfg={centre:null,nickname:'',seenOutfits:1,outfit:0,netGames:0,netWins:0,duels:0,replays:true,grounds:{},reserves:[],runLvl:"normal",run:null,runWins:0,homeLvl:0,kitMe:'home',kitVs:'home',mode:'club',club:'yukimori',vs:'minatoya',sqs:{},d:'normal',len:180,tac:'eq',f:'all',sq:[],rec:{v:0,n:0,d:0},bestStyle:0,sound:true,musicVol:80,standsVol:80,fxVol:80};
// Sauvegarde de l’édition Universités. Les parties des versions précédentes sont reprises au premier lancement.
const SAVE_KEY='sakka-universites-v1',OLD_SAVE_KEYS=['sakka-disquaire-v1','clic-frappe3-coach','clic-frappe3'];
try{const s=JSON.parse([SAVE_KEY,...OLD_SAVE_KEYS].map(k=>localStorage.getItem(k)).find(Boolean)||'{}');for(const k in cfg)if(s[k]!=null)cfg[k]=s[k];cfg.sq=cfg.sq.filter(id=>DB[id])}catch(e){}
if(!cfg.grounds||typeof cfg.grounds!=='object'||Array.isArray(cfg.grounds))cfg.grounds={};if(!Array.isArray(cfg.reserves))cfg.reserves=[];
if(!CLUB[cfg.club])cfg.club=CLUBS[0].id;if(!CLUB[cfg.vs])cfg.vs=CLUBS[1].id;if(!['club','run'].includes(cfg.mode))cfg.mode='draft';
if(!cfg.sqs||typeof cfg.sqs!=='object')cfg.sqs={};if(!Array.isArray(cfg.sqs.draft))cfg.sqs.draft=cfg.mode==='draft'?[...cfg.sq]:[];
for(const k in cfg.sqs)cfg.sqs[k]=Array.isArray(cfg.sqs[k])?cfg.sqs[k].filter(id=>DB[id]&&(k==='draft'||CLUB[k]?.group.includes(id))):[];
// Une ancienne feuille de match avec l’invitée ne doit pas laisser une place vide.
if(cfg.sqs.shimokita?.length===4&&!cfg.sqs.shimokita.includes('rin'))cfg.sqs.shimokita.push('rin');
if(cfg.mode==='club')cfg.sq=[...(cfg.sqs[cfg.club]||[])];
let clubStored=true;const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(cfg));clubStored=true}catch(e){clubStored=false}return clubStored};
let diff=DIFF[cfg.d]||DIFF.normal,S=null,scale=1,dpr=1,last=0,running=false,AC=null,mix=null,muted=!cfg.sound,lastClk='',OPP=[];
const keys={},mouse={x:W*.75,y:H/2,down:false};
let AUTO=false,containUsed=false,charge=0,rDown=0,shootReq=false,passReq=false,slideReq=false,aimTouch=null,tSprint=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- stats ----------
