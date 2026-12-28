// ---------- Carrière : une saison universitaire = un épisode ----------
// Le bureau du club (choix de l'université, semaine, effectif, calendrier, classement, finances, messagerie)
// vit dans une racine fantôme (#career) avec sa feuille css/carriere.css. Les matchs, les ateliers
// d'entraînement et les petits boulots sont ceux du jeu. La partie est enregistrée à part (sakka-carriere-v1).
const Career=(()=>{
// Récits des huit universités : objectifs, petits boulots, scènes de début, de mi-saison et de fin.
const GUIDES={
 takamine:{
  palette:['#0d433a','#081f20','#ffc969','#7ef3be'],goal:'Finir dans le top 4',phase:'Le dernier col',place:4,
  season:['shimokita','yukimori','ganbare'],focus:'Altitude · 1 680 m',temps:[11,17,6],sky:['sun','mist','sunset'],
  plan:['run','pass','shots'],tone:[86,63,90],cash:[640,260,1840],fans:[24,112,480],capacity:[70,150,480],
  jobs:[['livreuse','Paniers','Paniers de saison','Déposer les paniers de légumes de la ferme sur les paillassons du village.'],['marche','Récolte','Récolte à la ferme','Attraper les légumes que lancent les agronomes avant qu’ils ne tombent. Gare aux légumes abîmés.'],['serveuse','Refuge','Refuge des Cimes','Servir le petit déjeuner aux randonneurs sans rien renverser.']],
  scenes:[
   ['roc','On a deux bancs. On prête le nôtre ?','Les parents montent à pied depuis le village. Ça me gêne de les laisser debout après la grimpette. Nous, on a l’habitude !','Deux bancs pour tout le monde','La scierie du village nous offre les planches. Les étudiantes en agronomie cherchent des bras pour bâtir une petite tribune.','Quelques familles se partagent les bancs du bord de touche. On distingue les deux buts depuis la clôture du potager.'],
   ['yui','Le toit tient ! Enfin… pour l’instant.','On a fait le test avec un arrosoir. Saki était juste sous la gouttière. Elle m’en veut un peu.','Un toit avant les pluies','Les bénévoles terminent la charpente ce week-end. La récolte peut financer le déplacement de juillet.','Trois rangs sont déjà ouverts. Il reste à fixer la deuxième moitié du toit et à poser les rambardes.'],
   ['sak','Mon père a gravé nos noms dans le bois.','Sous le dernier banc, celui du fond. Il a même pensé à Tomo. Je l’ai vu le poncer pendant des heures.','Tout le village est monté','La tribune est terminée. Les familles ont réservé les dernières places pour le duel avec Ganbare. On vise les quatre premières places.','La scierie a livré les dernières planches hier. Les 480 places sont prises. Des cloches de montagne résonnent dans la vallée.']
  ]},
 hagane:{
  palette:['#113146','#080f1c','#67f6f5','#9ebcff'],goal:'Décrocher le titre',phase:'Face à Tenki',place:1,
  season:['gourmandes','minatoya','orages'],focus:'Synthétique · Dôme fermé',temps:[21,21,21],sky:['dome','dome','dome'],
  plan:['pass','run','pass'],tone:[96,53,78],cash:[15800,11640,20280],fans:[2250,3750,6100],capacity:[6100,6100,6100],
  jobs:[['livreuse','Capteurs','Livraison de capteurs','Déposer les colis de pièces devant les bons laboratoires du campus.'],['foraine','Démo','Démonstration au salon technique','Viser les cibles mobiles du stand de tir de l’institut devant les visiteurs.'],['videuse','Accueil','Contrôle à l’entrée du salon','Laisser entrer les invités badgés et arrêter les resquilleurs.']],
  scenes:[
   ['kir','J’ai chronométré notre premier but.','Enfin… celui de la simulation. Quatre passes, huit secondes et six dixièmes. Reika pense qu’on peut le faire en sept.','Le dôme ouvre ses portes','Les fonds de Tomcook sont arrivés. Le staff dispose du synthétique toute la semaine et attend une première victoire à domicile.','Les sièges les mieux placés sont réservés aux associations étudiantes. On teste les rubans de LED pour le premier match.'],
   ['aya','Tu peux éteindre les écrans, coach ?','Chaque fois que je perds un ballon, je vois mon pourcentage de passes réussies baisser. Je finis par regarder en l’air au lieu de regarder Kiri.','Le bilan de mi-saison','Le sponsor veut une démonstration du pressing devant ses invités. Les analystes proposent une séance à huis clos avant le match.','Les loges sont occupées par les partenaires de l’institut. Les étudiantes de deuxième année ont apporté leurs premiers bracelets lumineux.'],
   ['rka','Sept secondes. Ou le temps qu’il faudra.','Kiri avait préparé la trajectoire parfaite. Je lui ai dit de garder la tête haute et de me chercher seulement si je me démarque. Elle a rangé sa tablette.','Une finale dans le dôme','Le titre se joue face à Tenki. Les joueuses ont demandé à entrer sans les projections de statistiques. Seuls les bracelets resteront allumés.','Les 6 100 bracelets s’allument au passage des joueuses. La vague turquoise part du virage étudiant et fait le tour du dôme.']
  ]},
 yukimori:{
  palette:['#164e73','#0b213e','#ffad69','#9be9ff'],goal:'Accrocher le podium',phase:'Première neige',place:3,
  season:['minatoya','ganbare','hagane'],focus:'Neige · Ballon ralenti',temps:[1,16,-3],sky:['snow','sun','snow'],
  plan:['pass','run','pass'],tone:[93,68,85],cash:[2280,1260,4200],fans:[82,290,1450],capacity:[1450,1450,1450],
  jobs:[['livreuse','Navette','Navette du campus','Livrer le matériel aux chalets du club de ski de fond.'],['marche','Marché','Marché d’hiver','Attraper les légumes que lance la maraîchère par-dessus l’allée.'],['serveuse','Chalet','Buvette du chalet','Servir les boissons chaudes aux visiteurs sans rien renverser.']],
  scenes:[
   ['rik','Premier but avec le ballon orange !','J’ai dû le sortir de la congère moi-même. Koyuki m’a dit de viser un peu plus bas la prochaine fois.','La pelouse sous la neige','Les lignes sont dégagées. Le ballon s’arrête vite, privilégie les relais courts pour sortir du camp.','Les anciens du ski de fond sont descendus des pistes avec leurs thermos. Ils ont pris leurs places au soleil.'],
   ['sno','La passe a filé jusqu’à la forêt.','Je me suis habituée à mettre toute ma force dans les passes. Maintenant que l’herbe est sortie, c’est Eri qui court après le ballon.','Le dégel','Le terrain est à nouveau rapide. Profite de la semaine pour retrouver le bon dosage dans les transmissions.','Les chemins du stade sont praticables à vélo. La tribune des familles s’est remplie dès l’ouverture.'],
   ['koy','Ils ont déneigé avant notre arrivée.','On s’était donné rendez-vous à cinq heures avec les pelles. Ils avaient déjà tout fini. On a bu le thé ensemble en attendant le lever du soleil.','Le retour du ballon orange','La neige recommence à tomber avant la réception de Hagane. Le podium reste à portée de main.','Les bénévoles ont déblayé chaque rangée. Les écharpes rousses indiquent le chemin jusqu’au stade.']
  ]},
 minatoya:{
  palette:['#762127','#270f1a','#ffda52','#ffad8b'],goal:'Gagner le derby du Kansai',phase:'Derby du Kansai',place:0,
  season:['takamine','orages','gourmandes'],focus:'Chaudron Neko · Guichets ouverts',temps:[20,24,16],sky:['sun','rain','sunset'],
  plan:['shots','rest','shots'],tone:[89,48,74],cash:[4050,2850,8950],fans:[1160,2580,4400],capacity:[4400,4400,4400],
  jobs:[['livreuse','Bentō','Bentō du quartier','Livrer les déjeuners des boutiques du canal.'],['foraine','Festival','Fête du commerce','Tenir le stand de tir au but de la fête et viser les lanternes.'],['videuse','Karaoké','Porte du Karaoké Neko','Tenir la porte du karaoké : les clientes entrent, les resquilleurs non.']],
  scenes:[
   ['man','Un grelot par but. Marché conclu ?','Le marchand d’en face offre un grelot à chaque enfant en tribune si on marque. J’ai dit oui avant qu’il fasse le calcul.','Un pari avec les commerçants','Les boutiques du canal nous soutiennent dès la première journée. Le chat porte-bonheur sera sur le banc.','Les premiers grelots sont distribués à l’entrée. Momo enseigne le refrain aux enfants du quartier.'],
   ['sum','On n’entend même plus la pluie !','Le premier rang a commencé à secouer ses grelots au rythme de mes pas. J’ai accéléré juste pour voir. Ils m’ont suivie.','La tribune donne le tempo','Les supporters de Kyoto réservent déjà des places pour novembre. D’ici là, préserve les jambes des ailières.','Les parapluies jaunes couvrent le virage. Les commerçants ont commandé une deuxième caisse de grelots.'],
   ['mom','Coach, écoute les 4 400 grelots !','J’ai levé les bras et tout le stade s’est tu. Puis j’ai tapé dans mes mains. J’en ai encore des frissons.','Osaka contre Kyoto','Tout le Kansai suit le derby. Les vendeurs ont fermé boutique plus tôt pour assister au coup d’envoi.','Une marée jaune et rouge monte des quais. Le dernier lot de grelots est parti en six minutes.']
  ]},
 gourmandes:{
  palette:['#632747','#2c152c','#ffacd3','#b8e4a0'],goal:'Gagner le derby du Kansai',phase:'Derby du Kansai',place:0,
  season:['ganbare','shimokita','minatoya'],focus:'Jardin Sakura',temps:[17,22,14],sky:['sun','rain','sunset'],
  plan:['pass','rest','pass'],tone:[87,49,82],cash:[2450,720,5720],fans:[160,580,1720],capacity:[1800,1800,1800],
  jobs:[['livreuse','Dango','Dango de la maison','Livrer les commandes de la confiserie dans le quartier.'],['marche','Nishiki','Marché de Nishiki','Attraper les légumes que lance la maraîchère par-dessus l’allée.'],['serveuse','Thé','Salon de thé','Servir le thé et les pâtisseries de saison sans rien renverser.']],
  scenes:[
   ['ros','Une brochette, trois passes. Ça marche ?','Inès a piqué le dernier dango avant que je finisse d’expliquer la combinaison. Au moins, elle a compris qui devait finir l’action.','Le kiosque du jardin','La confiserie ouvre un stand les jours de match. Elle propose de donner le nom de notre première buteuse à sa prochaine création.','On vient en famille sous les cerisiers. Quelques spectateurs se sont installés avec leur thé bien avant l’échauffement.'],
   ['chl','Regarde sous le parapluie rose.','C’est la dame du kiosque. Elle vient de m’avouer qu’elle voudrait donner les noms de toutes les filles à ses gâteaux. Même Pauline, qui n’a pas encore marqué.','Les commandes s’accumulent','Les livraisons sont rentables malgré la pluie. Pense à laisser une journée de récupération aux titulaires.','Des parapluies roses longent la touche. La buvette couvre désormais les frais du car pour les déplacements courts.'],
   ['ine','Il manque un seul gâteau dans la boîte.','Sept joueuses, huit emplacements. La dame du kiosque m’a dit qu’elle gardait le dernier pour la coach. Tu préfères quoi comme parfum ?','Kyoto reçoit Osaka','Le derby du Kansai se joue au Jardin Sakura. Minatoya excelle sur les seconds ballons. Notre jeu court peut les priver de contres.','La confiserie a préparé un coffret aux couleurs du club. Même les supporters venus d’Osaka font la queue au kiosque.']
  ]},
 orages:{
  palette:['#173f98','#08173c','#9eeaff','#ffdf72'],goal:'Conserver le titre',phase:'Le doublé',place:1,
  season:['yukimori','takamine','hagane'],focus:'Sous les projecteurs',temps:[18,23,17],sky:['sun','storm','dome'],
  plan:['shots','rest','shots'],tone:[94,45,77],cash:[12800,9580,17400],fans:[4100,5030,8200],capacity:[8200,8200,8200],
  jobs:[['livreuse','Ballons','Tournée des écoles','Livrer les ballons de la section sportive aux écoles du quartier.'],['foraine','Stage','Stage de frappe','Montrer aux jeunes comment viser les lanternes du stand de tir au but.'],['videuse','Radio','Plateau de la radio','Filtrer l’entrée du plateau de la radio universitaire.']],
  scenes:[
   ['yun','Elles veulent toutes notre place.','J’ai vu une équipe filmer notre échauffement. Sora a fait ses sprints à moitié pour leur donner de mauvaises idées.','La coupe reste en vitrine','La remise du fanion aura lieu juste avant le match. La direction de Seiran vise un deuxième titre consécutif.','La tribune bleue est déjà à moitié pleine. Le fanion du titre de l’an dernier est suspendu sous la charpente.'],
   ['sor','J’ai raté le départ. Deux fois.','Les autres connaissent tous mes appels. Et je sens mes jambes dès la troisième course. Je peux rester avec le groupe de récup aujourd’hui ?','L’orage approche','Une averse est annoncée sur Yokohama. La séance peut être allégée avant de recevoir les joueuses de Takamine.','Malgré les retards de train, le virage des étudiantes se remplit. Une banderole demande le doublé.'],
   ['mik','Le vieux fanion a de la place à côté.','Yuna a levé les yeux en sortant du tunnel. Ensuite Sora. Et puis tout le monde. On avait toutes regardé exactement le même crochet vide.','Une place sous le toit','Hagane vient défier les tenantes du titre. Leur premier rideau presse par deux. Change vite de côté pour libérer Sora.','Les 8 200 places sont prises. Toute la tribune agite des drapeaux bleus sous le fanion de la saison dernière.']
  ]},
 shimokita:{
  palette:['#482260','#1b1234','#ffd477','#d5a5ff'],goal:'Finir dans le top 4',phase:'Le dernier refrain',place:4,
  season:['orages','hagane','yukimori'],focus:'Le club du quartier',temps:[16,21,13],sky:['sunset','mist','night'],
  plan:['pass','shots','pass'],tone:[81,56,79],cash:[1750,980,3900],fans:[62,225,960],capacity:[960,960,960],
  jobs:[['livreuse','Vinyles','Livraison de vinyles','Apporter les commandes du disquaire jusqu’aux cafés du quartier.'],['serveuse','Café','Café-concert','Servir les tables du café pendant le concert.'],['videuse','Billets','Entrée des artistes','Tenir l’entrée du concert : billets oui, resquilleurs non.']],
  scenes:[
   ['rin','J’ai un refrain. Il manque les paroles.','J’ai fait écouter ma démo au disquaire. Il l’a passée dans la rue et les gens se sont mis à taper du pied. Nina veut déjà un solo.','Le quartier cherche son hymne','Les commerces prêtent deux enceintes pour la première journée. Le club de musique invite les supporters à proposer des paroles.','Les voisins ont suspendu des lanternes au-dessus des gradins. Le disquaire garde la fenêtre ouverte pour suivre le match.'],
   ['lil','Le refrain, c’est le bruit de nos passes.','Tu entends ? Deux petites, une longue. Le batteur du café a commencé à jouer par-dessus. Même Emi fait ses appels en rythme.','Répétition après la pluie','Les habitantes du quartier se retrouvent sous les auvents pour apprendre le refrain. Le concert de soutien financera les prochains déplacements.','Les commerçants ont déplacé les petites scènes sous les auvents. Le refrain voyage d’une boutique à l’autre.'],
   ['nin','Rin a coupé le son. Ils ont continué.','Plus de batterie, plus de guitare. Rien que les gens du quartier qui chantent. Je crois que Rin a un peu pleuré. Ne lui dis pas que je te l’ai dit.','Les lanternes du dernier soir','Le groupe joue avant le coup d’envoi. Une place dans la première moitié du classement se joue ce soir.','Les lanternes courent jusqu’à la gare. Presque tout le quartier connaît le refrain de Rin, même les voisins aux fenêtres.']
  ]},
 ganbare:{
  palette:['#112e53','#0a1c37','#ffda4a','#63eccd'],goal:'Ne pas finir dernière',phase:'Le premier rang',place:7,
  season:['shimokita','gourmandes','orages'],focus:'Le cœur vaillant',temps:[18,21,14],sky:['sun','rain','sunset'],
  plan:['shots','rest','pass'],tone:[84,46,75],cash:[1200,340,7640],fans:[38,216,1240],capacity:[1240,1240,1240],
  jobs:[['livreuse','Livraison','Livraison à scooter','Une tournée de colis entre le port et le campus.'],['marche','Marché','Marché du port','Attraper les légumes que lance la maraîchère du port.'],['serveuse','Café','Café de la gare','Servir les tables du café après les cours.']],
  scenes:[
   ['tin','Coach, on a rempli le premier rang !','On a compté avec Mei. Trente-huit personnes ont réservé une place. Si on marque, on court vers elles, d’accord ?','Premier match à la maison','Les filets sont posés. On a encore deux créneaux pour travailler nos frappes avant de recevoir les Neighbors.','Les proches des joueuses ont réservé les premières places sous la tribune couverte.'],
   ['fif','Même sous la pluie, ils sont encore là !','Les mêmes parapluies jaunes depuis le début de l’averse. Je les vois depuis ma cage. On devrait aller les saluer à la fin.','Des jambes lourdes','Les retours tardifs en ferry ont laissé des traces. Ménage les titulaires et surveille les comptes avant le prochain déplacement.','Le groupe de supporters a commandé des parapluies jaunes. On les repère de loin, même sur la côte.'],
   ['cla','Coach… ils ont appris nos prénoms.','J’ai entendu toute la tribune chanter mon prénom pendant l’échauffement. Au premier match, ils tenaient tous sur un rang. Tu t’en souviens ?','À guichets fermés','Les 1 240 places du stade sont prises. Une victoire sur Tenki nous assure le titre. Les bénévoles ont déployé la grande banderole.','Plus une place libre. Des bénévoles de toute l’île sont venus accrocher les drapeaux et préparer les chants.']
  ]}
};
const AFTER={
 takamine:[
 ['La tribune tient bon. Nous aussi !','Ils ont tous sauté sur le dernier but. Papa n’a même pas regardé le score. Il surveillait ses planches.'],
 ['Le village est resté pour le goûter.','On a raté le top 4. Papa a ajouté une petite plaque sous le banc. Il dit qu’il y a de la place pour les noms des recrues de l’an prochain.']],
 hagane:[
 ['Tu veux savoir combien de secondes ?','Moi non plus. On a gagné, Kiri a sauté sur Aya et les capteurs ont enregistré un record de vitesse sur le banc.'],
 ['J’ai eu peur de rater la passe.','J’ai repensé à toutes ces données. Quand j’ai levé les yeux, la ligne était déjà fermée. Demain, je veux refaire l’action avec Kiri.']],
 yukimori:[
 ['Les fondeuses sur le podium !','Je voulais remercier les bénévoles. Ils sont allés chercher leurs pelles pour tracer un grand trois dans la neige.'],
 ['On redescend à skis ?','Ça fait mal de voir le podium nous échapper. Rikka a emporté le ballon orange. Elle veut s’entraîner dès demain matin.']],
 minatoya:[
 ['J’ai perdu ma voix sur le dernier but.','Le marchand de grelots vient de me demander si on rejoue le derby la semaine prochaine. Je crois qu’il a compris le principe du commerce.'],
 ['Il reste un grelot sur le banc.','On n’a pas gagné le derby. J’ai donné mon grelot à une petite de Kyoto. Elle m’a promis de revenir avec pour la revanche.']],
 gourmandes:[
 ['Le dernier gâteau est pour toi !','Le kiosque vient de baptiser le nouveau parfum « Derby ». On a gardé le premier pour la coach qui a battu Osaka.'],
 ['On se partage le dernier gâteau ?','J’aurais préféré fêter une victoire. La dame du kiosque a déjà préparé une nouvelle recette pour la revanche.']],
 orages:[
 ['Le crochet vide ? Il a trouvé preneur.','Sora a voulu monter à l’échelle avec le fanion avant même d’enlever ses crampons. Je ne l’avais jamais vue aussi pressée.'],
 ['J’ai décroché le vieux fanion.','Yuna l’a replié avec moi. Elle a dit qu’on le rapporterait quand on aurait récupéré le titre.']],
 shimokita:[
 ['Le quartier réclame un rappel !','On a fini dans les quatre premières. Rin est montée sur scène avec ses crampons pour jouer le refrain une dernière fois.'],
 ['On les entend encore depuis la gare.','On voulait le top 4 pour leur offrir une fête. Les voisins ont décidé de faire la fête quand même. Tu viens ?']],
 ganbare:[
 ['On a tenu, coach. Regarde la tribune !','Les 38 du premier jour ont soulevé une banderole. J’ai reconnu les parents de Mei au bout du premier rang.'],
 ['Tu reconnais le premier rang ?','Les mêmes 38 qu’en avril. Ils ont attendu la fin pour nous dire qu’ils seraient là l’an prochain. Je veux rejouer devant eux.']]
};

const paths={
 home:'<path d="M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5"/>',
 swap:'<path d="M5 8h14l-4-4M19 16H5l4 4"/>',
 snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4"/>',
 dome:'<path d="M2 14a10 10 0 0 1 20 0v5H2Zm0 0h20M12 4c-3 2-4 6-4 10m4-10c3 2 4 6 4 10M9 19v-2h6v2"/>',
 night:'<path d="M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z"/><path d="M18 3v6m-3-3h6"/>',
 storm:'<path d="M6 15a4.5 4.5 0 1 1 .3-9A6.2 6.2 0 0 1 18 8.3 3.4 3.4 0 1 1 18 15M13 11l-4 6h5l-4 5"/>',
 mist:'<path d="M3 11h18M3 15h13m-9 4h13M5 7h15"/>',
 wallet:'<path d="M4 6.5 17 3v4M5 7h15v14H5a3 3 0 0 1-3-3V9.5A3 3 0 0 1 5 7Z"/><path d="M21 11h-5a2.5 2.5 0 1 0 0 5h5z"/>',
 mail:'<rect x="2" y="4.3" width="20" height="15.4" rx="2.4"/><path d="m3 6 9 7 9-7"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 sun:'<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>',
 rain:'<path d="M6 15a4.5 4.5 0 1 1 .3-9A6.2 6.2 0 0 1 18 8.3 3.4 3.4 0 1 1 18 15M9 14l-2 5m7-5-3 8m7-5-1 3"/>',
 sunset:'<path d="M2 16h20M6 20h12M6 16a6 6 0 1 1 12 0M12 6V3M2 6l3 3m17-3-3 3"/>',
 pin:'<path d="M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 next:'<path d="m9 6 6 6-6 6"/>', forward:'<path d="m5 5 7 7-7 7m8-14 7 7-7 7"/>',
 training:'<path d="m4 20 6.4-16a1.7 1.7 0 0 1 3.2 0L20 20M2 20h20M8.2 9h7.6M6 15h12"/>',
 job:'<rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M8 7V5c0-1.3.8-2 2-2h4c1.2 0 2 .7 2 2v2M2 12q10 5 20 0m-10 1.5v3"/>',
 rest:'<path d="M20.9 13A9 9 0 1 1 11 3a7 7 0 0 0 9.9 10Z"/><path d="M18 2v6m-3-3h6"/>',
 merc:'<path d="M3 8h17l-5-5m6 13H4l5 5"/>',
 off:'<path d="M12 6v12M6 12h12"/><circle cx="12" cy="12" r="10" stroke-dasharray="2.5 3.5"/>',
 bolt:'<path d="M13.5 2 4 14h6.5L9 22l11-13h-7.5Z" fill="currentColor"/>',
 fans:'<circle cx="12" cy="7" r="3.3"/><path d="M6.5 20v-1a5.5 5.5 0 0 1 11 0v1H6.5ZM5 6a3 3 0 1 0 0 6M2 19v-1a4 4 0 0 1 2.5-3.5M19 6a3 3 0 1 1 0 6m3 7v-1a4 4 0 0 0-2.5-3.5"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2.2 7M3 4v7h7"/>',
 play:'<path d="M6 3.5v17l14-8.5z"/>',pause:'<path fill="currentColor" d="M6 4h3v16H6zm9 0h3v16h-3z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 ball:'<circle cx="12" cy="12" r="10"/><path d="m12 7-5 4 2 5h6l2-5zM12 7V2m-5 9-4-1m14 1 4-1M9 16l-2 4m8-4 2 4"/>',
 trophy:'<path d="M6 3h12v5c0 5-4 8-6 8s-6-3-6-8V3Zm0 2H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10"/>'
};

// Une saison : 14 journées aller-retour, puis demi-finales et finale entre les quatre premières.
// Les matchs du club se jouent pour de vrai ; les autres sont simulés d'après la force des effectifs.
const ORDER=['takamine','hagane','yukimori','minatoya','gourmandes','orages','shimokita','ganbare'];
const HOME_J=[1,3,6,9,11,12,14];
const YEAR=2027,DATES=[[4,10],[4,24],[5,8],[5,22],[6,5],[6,19],[7,3],[9,4],[9,18],[10,2],[10,16],[10,30],[11,6],[11,20],[11,27],[12,4]];
const MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'],LETTERS=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const RIVAL={minatoya:'gourmandes',gourmandes:'minatoya'};
// Économie de la carrière : recrues plus chères qu'en Coupe Sakura, petits boulots moins payés.
const PRICE_C={B:1000,A:1800,O:3000,L:4800};
const JOB_RATE=.75;
// Dotation de départ plafonnée : même les clubs riches doivent choisir leurs recrues.
const START_CASH=id=>Math.min(GUIDES[id].cash[0],6000);
const TRAVEL=id=>id==='ganbare'?350:id==='takamine'?220:150;
const MARKET_OPEN=w=>w<=2||(w>=6&&w<=8);
const DRILL={shots:'shoot',pass:'pass',run:'weave'};
// Chaque club a trois petits boulots ; chacun se joue avec l'un des cinq mini-jeux : [mini-jeu, court, titre, description].
const jobOf=code=>g().jobs[GROUPS.job.indexOf(code)];
const ACTIONS={
 shots:['Frappes','training',0,0,'Finition','Atelier de 30 s · frappe et contrôle'],
 pass:['Passes','training',0,0,'Passe en mouvement','Atelier de 30 s · passe et contrôle'],
 run:['Conduite','training',0,0,'Conduite','Atelier de 30 s · vitesse et endurance'],
 scooter:['Livraison','job',0,0,'Livraison','Petit boulot de 30 s'],
 market:['Marché','job',0,0,'Marché','Petit boulot de 30 s'],
 cafe:['Service','job',0,0,'Service','Petit boulot de 30 s'],
 rest:['Repos','rest',0,0,'Journée de repos','Toute l’équipe récupère.'],
 off:['Libre','off',0,0,'Journée libre','Cours et temps libre sur le campus.'],
 game:['Match','ball',0,0,'Match','']
};
const GROUPS={training:['shots','pass','run'],job:['scooter','market','cafe'],rest:['rest','off']};
const TITLES={training:'Entraînement',job:'Petit boulot',rest:'Repos',merc:'Mercato'};
const TONES={training:'#5bf2ca',job:'#ffcc5e',rest:'#bfa7ff',off:'#a9c2de',merc:'#78dcff'};
const LEVELS={facile:'Facile',normal:'Normal',pro:'Pro'};
const STAT_LABEL=['Vitesse','Frappe','Passe','Tacle','Contrôle','Endurance'],GK_LABEL=['Réflexes','Placement','Relance'];

const KEY='sakka-carriere-v1';
let C=null;
try{C=JSON.parse(localStorage.getItem(KEY)||'null');if(!C||C.v!==1||!GUIDES[C.club])C=null}catch(e){C=null}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}};

const host=document.getElementById('career');
let root=null,ready=null,timer=0,person=null,pickedLevel='normal';
const $c=id=>root.getElementById(id);
const g=()=>GUIDES[C.club];
const nameOf=id=>CLUB[id].name,uniOf=id=>CAMPUS[id]?.uni||CLUB[id].uni||'',groundOf=id=>CAMPUS[id].ground,placeOf=id=>CAMPUS[id].place;
const esc2=s=>esc(String(s));
const icon=n=>`<svg class="ic" aria-hidden="true" focusable="false"><use href="#ic-${n}"/></svg>`;
const imgSrc=key=>CLUB[key]?CLUB[key].logo:key.startsWith('p:')?portraitData[key.slice(2)]:key.startsWith('art:')?key.slice(4):miniFaceData[key]||portraitData[key];
const img=(key,c='')=>`<img src="${imgSrc(key)}" alt="" class="${c}" draggable="false">`;
const gallery=(id,t)=>`art:img/carriere/${id}-${t}.webp`;
const pad=n=>String(n).padStart(2,'0'),fmtN=n=>Math.round(n).toLocaleString('fr-FR'),yen=n=>fmtN(n)+' ¥',plus=n=>(n>0?'+':'')+n;
const pc=v=>Math.round(v*100);
const phase=()=>C.week<=4?0:C.week<=10?1:2;
const dayDate=(w,d)=>{const [m,dd]=DATES[Math.min(w,15)];return new Date(YEAR,m-1,dd-5+d)};
const dateAt=d=>{const t=dayDate(C.week,d);return DAYS[d]+' '+t.getDate()+' '+MONTHS[t.getMonth()]};
const shortDate=w=>{const t=dayDate(w,5);return t.getDate()+' '+MONTHS[t.getMonth()].slice(0,4).replace(/\.?$/,'.').replace('mai.','mai').replace('juin.','juin')};
const poisson=l=>{let L=Math.exp(-l),k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
const power=id=>{const ids=best5(id);return ids.reduce((s,x)=>s+DB[x].st.reduce((a,b)=>a+b,0)/DB[x].st.length,0)/ids.length};
function simulate(h,a){const d=power(h)-power(a)+.3,lh=clamp(1.3*Math.exp(d*.3),.25,4),la=clamp(1.05*Math.exp(-d*.3),.2,4);return [poisson(lh),poisson(la)]}
const FREE=()=>Object.keys(DB).filter(id=>!CLUBS.some(c=>c.ids.includes(id)));

function makeFixtures(me){
 const [one,six,seven]=GUIDES[me].season;
 const order=[me,one,...ORDER.filter(k=>![me,one,six,seven].includes(k)),six,seven],x=order.slice(1),rounds=[];
 for(let r=0;r<7;r++){
  const pairs=[HOME_J.includes(r+1)?[me,x[r]]:[x[r],me]];
  for(let k=1;k<=3;k++){const a=x[(r+k)%7],b=x[(r-k+7)%7];pairs.push((k+r)%2?[a,b]:[b,a])}
  rounds.push(pairs)
 }
 for(let r=0;r<7;r++)rounds.push(rounds[r].map(([a,b])=>[b,a]));
 return rounds
}
function fresh(id,lvl){
 const G=GUIDES[id];
 C={v:1,club:id,lvl,week:0,day:0,plan:defaultPlan(),template:defaultPlan(),roster:[...CLUB[id].ids],xi:null,bonus:{},fatigue:{},next:{all:[0,0,0,0,0,0],by:{}},
  morale:0,coh:0,gold:START_CASH(id),fans:G.fans[0],fx:makeFixtures(id),res:{},po:null,led:{start:START_CASH(id),receipts:0,jobs:0,fees:0,travel:0},
  mail:[],seen:[],last:null,over:null,rush:false};
 deliverScene(0);store();
}
function defaultPlan(){return ['shots','scooter','pass','off','rest','game','rest']}

// ----- classement, calendrier, play-offs -----
function table(){
 const rows=Object.fromEntries(ORDER.map(id=>[id,{id,j:0,w:0,d:0,l:0,gf:0,ga:0,pt:0}]));
 const add=(id,a,b)=>{const r=rows[id];r.j++;r.gf+=a;r.ga+=b;if(a>b){r.w++;r.pt+=3}else if(a===b){r.d++;r.pt++}else r.l++};
 for(let w=0;w<14;w++){const res=C.res[w];if(!res)continue;C.fx[w].forEach(([h,a],i)=>{const r=res[i];if(r){add(h,r[0],r[1]);add(a,r[1],r[0])}})}
 return Object.values(rows).sort((a,b)=>b.pt-a.pt||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||nameOf(a.id).localeCompare(nameOf(b.id)))
}
const rankOf=id=>table().findIndex(r=>r.id===id)+1;
function knockoutSim(h,a){let [x,y]=simulate(h,a),pens=null;if(x===y){const ph=power(h)+.2,pa=power(a);pens=Math.random()<ph/(ph+pa)?[5,4]:[4,5]}
 return {sc:[x,y],pens,win:pens?(pens[0]>pens[1]?h:a):x>y?h:a}}
function myFixture(w=C.week){
 if(w<14){const p=C.fx[w].find(f=>f.includes(C.club));return {opp:p[0]===C.club?p[1]:p[0],home:p[0]===C.club,label:'Journée '+(w+1),stage:'league'}}
 const po=C.po;if(!po)return null;
 if(w===14){const s=po.semi.find(f=>f.includes(C.club));return s?{opp:s[0]===C.club?s[1]:s[0],home:s[0]===C.club,label:'Demi-finale',stage:'semi'}:null}
 if(w===15&&po.final&&po.final.includes(C.club))return {opp:po.final[0]===C.club?po.final[1]:po.final[0],home:po.final[0]===C.club,label:'Finale',stage:'final'};
 return null
}
function setupPlayoffs(){
 const t=table().slice(0,4).map(r=>r.id);
 C.po={seeds:t,semi:[[t[0],t[3]],[t[1],t[2]]],semiRes:[null,null],final:null,finalRes:null};
}
// Termine ce qui reste à simuler une fois que le club n'a plus de match à jouer.
function settlePlayoffs(){
 const po=C.po;
 po.semi.forEach((s,i)=>{if(!po.semiRes[i])po.semiRes[i]=knockoutSim(s[0],s[1])});
 if(!po.final){const w=po.semiRes.map(r=>r.win),seed=id=>po.seeds.indexOf(id);po.final=seed(w[0])<=seed(w[1])?[w[0],w[1]]:[w[1],w[0]]}
 if(!po.finalRes&&!po.final.includes(C.club))po.finalRes=knockoutSim(po.final[0],po.final[1]);
}
function champion(){return C.po?.finalRes?.win||null}
function derby(){
 const rival=RIVAL[C.club];if(!rival)return null;let us=0,them=0,played=0;
 for(let w=0;w<14;w++){const res=C.res[w];if(!res)continue;C.fx[w].forEach(([h,a],i)=>{
  if(!res[i]||![h,a].includes(rival)||![h,a].includes(C.club))return;played++;
  const [x,y]=h===C.club?res[i]:[res[i][1],res[i][0]];us+=x>y?3:x===y?1:0;them+=y>x?3:x===y?1:0})}
 return {us,them,played}
}
function objectiveMet(){
 const G=g();
 if(G.place===0){const d=derby();return d.us>d.them}
 if(G.place===1)return champion()===C.club;
 return rankOf(C.club)<=G.place
}
function outcomeText(){
 const G=g(),champ=champion()===C.club,rank=rankOf(C.club),ok=objectiveMet();
 if(champ)return C.club==='orages'?'Deuxième titre consécutif !':nameOf(C.club)+' remporte le titre !';
 if(G.place===0){const d=derby();return d.us>d.them?'Le derby du Kansai est à nous !':d.us===d.them?'Le derby du Kansai finit à égalité.':'Le derby du Kansai nous échappe.'}
 return ok?'Objectif atteint · '+rank+'e du championnat':rank+'e du championnat · Objectif manqué'
}

// ----- messagerie -----
function deliverScene(t){
 if(C.seen.includes(t))return;C.seen.push(t);
 const [voice,quote,message,note,staff]=g().scenes[t];
 const bureau=t===2?lastNote():staff;
 C.mail.unshift({who:C.club,title:note,text:bureau,read:false},{who:voice,title:quote,text:message,read:false});
}
function lastNote(){
 const G=g(),rank=rankOf(C.club),pts=table();
 const mine=pts.find(r=>r.id===C.club),fourth=pts[3];
 if(G.place===0){const d=derby();return `Dernière ligne droite. Derby du Kansai : ${d.us} points pour nous, ${d.them} pour elles. Les quatre premières iront en play-offs.`}
 const gap=fourth.id===C.club||rank<=4?'Nous sommes dans les quatre premières, qualificatives pour les play-offs.':`Il manque ${fourth.pt-mine.pt} point${fourth.pt-mine.pt>1?'s':''} pour rejoindre les quatre premières.`;
 return `${nameOf(C.club)} est ${rank===1?'1re':rank+'e'} avant la dernière journée. ${gap} Objectif de la saison : ${G.goal.toLowerCase()}.`
}
function postMatch(r){
 const won=r.us>r.them||r.pens&&r.pens[0]>r.pens[1],tie=r.us===r.them&&!r.pens;
 const pool=won?['On fait un tour de terrain pour eux ?','Tu as vu la tribune à la fin ?','Je n’ai plus de voix, coach !']:tie?['Un point, c’est mieux que rien.','On aurait pu la gagner, celle-là.']:['Demain, on repart ensemble.','On se rattrape la semaine prochaine.','Je repasse le match dans ma tête.'];
 const who=pick(C.roster.filter(id=>!DB[id].gk));
 C.mail.unshift({who,title:pick(pool),text:`${r.label} · ${nameOf(C.club)} ${r.us} – ${r.them} ${nameOf(r.opp)}${r.pens?' ('+r.pens.join('-')+' aux tirs au but)':''}. ${won?'Toute l’équipe est restée saluer le public.':'Le groupe de supporters est resté pour nous aider à ranger les filets.'}`,read:false});
 C.mail=C.mail.slice(0,14);
}

// ----- racine fantôme -----
function mount(){
 if(root)return ready;
 root=host.attachShadow({mode:'open'});
 root.innerHTML=`<link rel="stylesheet" href="css/carriere.css"><svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(paths).map(([k,p])=>`<symbol id="ic-${k}" viewBox="0 0 24 24">${p}</symbol>`).join('')}</defs></svg>
<section id="choice" aria-label="Choix du club" hidden><div class="inside">
 <div class="topChoice"><div><p class="eyebrow"><i class="bars"></i> Sakkā Kurikku <em>/</em> Carrière</p><h1>Choisis ton club</h1></div>
 <div class="moment"><span>Difficulté</span><div id="periods"></div></div></div>
 <div id="options"></div>
 <div class="bottomChoice"><span>8 universités <em>/</em> 14 journées <em>/</em> play-offs</span><span>Une saison complète. Les quatre premières jouent le titre.</span><button class="secondary" data-act="home">Retour à l’accueil</button></div>
</div></section>
<div id="frame" hidden>
<header>
 <button class="club" id="club" data-act="clubmenu"></button>
 <nav id="nav" aria-label="Carrière"></nav>
 <div class="system">
  <button class="funds" data-act="finances" aria-label="Ouvrir les finances">${icon('wallet')}<b id="money"></b></button>
  <button id="envelope" class="iconBtn" data-act="messages" title="Messagerie" aria-label="Messagerie">${icon('mail')}<b id="count"></b></button>
  <button class="iconBtn" data-act="expand" title="Plein écran" aria-label="Plein écran">${icon('expand')}</button>
  <button class="iconBtn" data-act="home" title="Accueil" aria-label="Retour à l’accueil">${icon('home')}</button>
 </div>
</header>
<main>
<section class="hero" aria-label="Bureau du club"><div class="art" id="art"></div><div class="sky" id="sky" aria-hidden="true"></div><div class="tint"></div><div id="brief"></div><div id="voice"></div></section>
<section class="schedule" aria-label="Programme de la semaine">
 <div class="sHead"><h2><i class="bars"></i>Cette semaine</h2><div class="rule"></div><div id="meter"></div></div>
 <div id="week"></div><div id="cards"></div>
</section>
</main>
<footer>
 <button id="radio" data-act="radio" aria-label="Ouvrir Shionagi FM" title="Ouvrir Shionagi FM"><span class="album"><img src="img/carriere/radio.webp" alt=""><i>${icon('play')}</i></span><span class="track"><strong>Shionagi FM</strong><span id="track">La radio du campus</span></span><span class="wave" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></span></button>
 <div class="stages"><strong>Saison 01</strong><div id="stages" role="group" aria-label="Avancement de la saison"></div></div>
 <button data-act="cal" class="iconBtn" title="Calendrier" aria-label="Calendrier">${icon('trophy')}</button>
</footer>
</div>
<dialog id="pop" aria-labelledby="modalName"><div class="modalHead"><div><div class="eyebrow" id="modalSub"></div><h2 id="modalName"></h2></div><button class="iconBtn" data-act="close" aria-label="Fermer">${icon('close')}</button></div><div id="content"></div></dialog>
<div id="notice" role="status" aria-live="polite"></div>`;
 $c('nav').innerHTML=Object.entries({desk:'Bureau',team:'Effectif',cal:'Calendrier',rank:'Classement',finances:'Finances'}).map(([k,t])=>`<button class="navItem" data-act="${k}">${t}</button>`).join('');
 root.addEventListener('click',e=>{
  const t=e.target.closest('button[data-act]');
  if(t&&!t.disabled){dispatch(t.dataset.act,t.dataset.v);return}
  const pop=$c('pop');if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}
 });
 root.addEventListener('change',e=>{if(e.target.id==='who'){person=e.target.value;const k=e.target.dataset.k;if(k)dispatch('day',k)}});
 $c('pop').addEventListener('close',()=>active('desk'));
 ready=new Promise(res=>{const l=root.querySelector('link');l.onload=l.onerror=()=>res()});
 return ready
}
addEventListener('keydown',e=>{
 if(host.hidden||!root||e.ctrlKey||e.altKey||e.metaKey||e.repeat||$c('pop').open)return;
 if(e.key==='Enter'&&!$c('frame').hidden&&(e.target===document.body||e.target===host)){e.preventDefault();advance()}
});
function setTheme(){const p=g().palette;['--team','--deep','--gold','--aqua'].forEach((k,i)=>host.style.setProperty(k,p[i]))}
const active=act=>{for(const b of $c('nav').children)if(b.dataset.act===act)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')};
function announce(text){const n=$c('notice');clearTimeout(timer);n.textContent=text;n.classList.add('show');timer=setTimeout(()=>n.classList.remove('show'),2600)}
const call=(label,key,v='',cls='secondary')=>`<button class="${cls}" data-act="${key}" data-v="${esc2(v)}">${label}</button>`;
const ok=(label,key,v='')=>call(label,key,v,'primary');
const end=(...b)=>`<div class="actions">${b.join('')}</div>`;
const row=(html,key,v='',c='')=>call(html,key,v,'row '+c);
function close(){if(root&&$c('pop').open)$c('pop').close();active('desk')}
function show(sub,title,content,wide=false,section='desk'){
 $c('modalName').textContent=title;$c('modalSub').textContent=sub;$c('content').innerHTML=content;
 const d=$c('pop');d.classList.toggle('wide',wide);if(!d.open)d.showModal();d.scrollTop=0;active(section)
}

// ----- écran de choix -----
function picker(){
 close();$c('frame').hidden=true;$c('choice').hidden=false;host.removeAttribute('style');
 $c("periods").innerHTML=Object.entries(LEVELS).map(([k,n])=>call(n,'level',k,k===pickedLevel?'picked':'')).join('');
 $c('options').innerHTML=ORDER.map(k=>{const G=GUIDES[k];
  return `<button data-act="club" data-v="${k}" style="--ink:${G.palette[0]};--base:${G.palette[1]};--edge:${G.palette[2]}" class="option" aria-label="${esc2(nameOf(k))} · ${esc2(uniOf(k))} · ${esc2(G.goal)}">
  <span class="wideArt">${img(gallery(k,0))}${img(k,'crest')}</span>
  <span class="optLabel"><strong>${esc2(nameOf(k))}</strong><small>${esc2(uniOf(k))}</small></span>
  <span class="optFoot">${icon('trophy')}<b>${esc2(G.goal)}</b>${icon('next')}</span></button>`}).join('');
 host.scrollTop=0;
}

// ----- bureau -----
function voiceNote(){
 const m=C.mail.find(x=>x.who!==C.club)||{who:C.roster[1],title:'C’est à nous de jouer, coach !'};
 const i=C.mail.indexOf(m);
 const title=C.day===5&&C.last?.w!==C.week?'C’est jour de match, coach !':m.title;
 return `<button data-act="mail" data-v="${Math.max(0,i)}" class="quote">${img(m.who)}<span><small>${esc2(DB[m.who].n)}</small>${esc2(title)}</span>${icon('next')}</button>`
}
const energy=()=>{const xi=runLineup();return Math.round(100*xi.reduce((s,id)=>s+1-(C.fatigue[id]||0),0)/xi.length)};
const energyColor=e=>e<55?'#ff986e':e<75?'var(--gold)':'var(--aqua)';
function weatherFx(){
 const t=phase(),sky=g().sky[t];
 $c('art').querySelectorAll('img').forEach((el,k)=>el.classList.toggle('on',k===t));
 $c('frame').dataset.sky=sky;$c('frame').dataset.stage=t;
 if(['dome','mist'].includes(sky)){$c('sky').innerHTML='';return}
 const rain=['rain','storm'].includes(sky),r=n=>Math.random()*n;
 $c('sky').innerHTML=Array.from({length:rain?64:sky==='snow'?51:19},(_,i)=>{const wh=rain?1:4+r(5),h=rain?12+r(29):wh*.58;
  return `<i style="left:${r(113)}%;width:${wh}px;height:${h}px;--petal:${t===2?[g().palette[2],g().palette[3],'#fff3c8'][i%3]:['#fff2e9','#ffdeeb','#ffb9cd'][i%3]};--start:-${r(12)}s;--speed:${rain?.74+r(.4):8+r(8)}s"></i>`}).join('')
}
const fxLine=()=>{const f=myFixture();return f?f.label:'Saison terminée'};
function pickText(){if(C.over)return 'Bilan';const f=myFixture();if(!f)return 'Suite';return C.day===5?'Jour de match':C.day===6?'Semaine suivante':'Avancer'}
function draw(animate=false){
 setTheme();$c('choice').hidden=true;$c('frame').hidden=false;
 const G=g(),f=myFixture(),t=phase();
 $c('club').innerHTML=img(C.club)+`<span><strong>${esc2(nameOf(C.club))}</strong><small>${esc2(uniOf(C.club))}</small></span>`;
 $c('club').setAttribute('aria-label',nameOf(C.club)+' · Menu du club');
 if(animate||!$c('art').children.length){$c('art').innerHTML=[0,1,2].map(k=>img(gallery(C.club,k))).join('');weatherFx()}
 $c('money').textContent=yen(C.gold);
 const unread=C.mail.filter(m=>!m.read).length;$c('count').hidden=!unread;$c('count').textContent=unread;
 const head=C.week<14?`<b>Saison 01</b><span>Journée ${pad(C.week+1)} / 14</span>`:`<b>Play-offs</b><span>${C.week===14?'Demi-finales':'Finale'}</span>`;
 const res=C.last&&C.last.w===C.week?C.last:null;
 $c('brief').innerHTML=`<div class="${animate?'in':''}"><div class="season">${head}</div>
 <div class="date ${dateAt(C.day).length>=19?'longest':dateAt(C.day).length>=15?'long':''}"><h1>${dateAt(C.day)}</h1><div class="weather" title="${esc2(groundNote())}">${icon(G.sky[t])}${G.temps[t]}°</div></div>
 ${f?`<button class="fixture" data-act="fixture">${img(f.opp)}<span><small>${res?esc2(res.word+' · '+res.us+' – '+res.them):C.day===5?'Aujourd’hui · 15 h':'Prochain match · '+(f.home?'Domicile':'Extérieur')}</small><strong>${esc2(nameOf(f.opp))}</strong><span class="meta">${icon('pin')}<span>${esc2(groundOf(f.home?C.club:f.opp))}</span> <em>·</em> ${esc2(f.label)}</span></span></button>`:
 `<button class="fixture" data-act="rank">${img(C.club)}<span><small>Saison terminée</small><strong>${esc2(outcomeText())}</strong></span></button>`}
 <div class="actions"><button class="primary" data-act="advance">${pickText()} ${icon('forward')}</button>${!C.over&&C.day<5&&f?`<button class="secondary rushBtn" data-act="rush">Jusqu’au match</button>`:''}</div></div>`;
 $c('voice').innerHTML=voiceNote();
 const e=energy();
 $c('meter').innerHTML=`<button class="status" data-act="team" style="--tint:${energyColor(e)}" aria-label="Énergie des titulaires ${e} %, ouvrir l’effectif">${icon('bolt')}Énergie <i class="energy" style="--percent:${e}%"></i><b>${e}%</b></button>
 <button class="status" data-act="fans" style="--tint:#8bd5ff" aria-label="${C.fans} supporters">${icon('fans')}<span class="fanLabel">Supporters</span><b>${fmtN(C.fans)}</b></button>`;
 $c('week').innerHTML=C.plan.map((act,i)=>{
  const [label,grp]=ACTIONS[act],past=i<C.day,game=i===5,lab=game&&f?nameOf(f.opp).split(' ')[0]:labelOf(act);
  return `<button class="day ${i===C.day&&!C.over?'today':''} ${past||C.over?'past':''} ${game?'matchday':''}" style="--tone:${TONES[grp]||'#fff'}" data-act="day" data-v="${i}" aria-label="${dateAt(i)}, ${esc2(game&&f?'Match contre '+nameOf(f.opp):titleOf(act))}${past?', terminé':''}"><span class="dIcon">${game&&f?img(f.opp):icon(grp==='ball'?'ball':grp)}</span><span><b>${LETTERS[i]}. ${dayDate(C.week,i).getDate()}</b><small>${esc2(lab)}</small></span></button>`}).join('');
 const open=MARKET_OPEN(C.week),free=FREE().filter(id=>!C.roster.includes(id));
 const hints=['3 ateliers','Jusqu’à '+Math.round(MG_MAX*JOB_RATE/10)*10+' ¥','Toute l’équipe récupère',open?free.length+' joueuse'+(free.length>1?'s libres':' libre'):'Fermé · rouvre en '+(C.week<6?'juin':'avril')];
 $c('cards').innerHTML=['training','job','rest','merc'].map((name,k)=>{
  const tag=C.day>=5||C.over?'':k===2&&e<60?'Conseillé':k===1&&C.gold<800?'Caisse basse':k===3&&open?'Ouvert':'';
  return `<button data-act="${name}" class="activity" style="--tone:${TONES[name]}">${k===3&&free.length?'<span class="scout">'+img('p:'+free[0])+'</span>':img('art:img/carriere/tile-'+k+'.webp')}<span class="holder">${icon(name)}<strong>${TITLES[name]}</strong><small>${hints[k]}</small></span>${tag?`<span class="badge">${tag}</span>`:''}</button>`}).join('');
 const st=C.week<14?0:C.week===14?1:2;
 $c('stages').innerHTML=['Championnat','Demi-finales','Finale'].map((x,i)=>`<button class="stage ${st===i?'on':''}" data-act="${i?'rank':'cal'}" aria-pressed="${st===i}"><span>${pad(i+1)}</span>${x}</button>`).join('');
 const fm=document.getElementById('headerRadio')?.querySelector('b')?.textContent;if(fm)$c('track').textContent=fm;
 active('desk');
}
function groundNote(){
 const s=g().sky[phase()];
 return {snow:'Neige · Ballon ralenti',mist:'Brume · Terrain humide',dome:C.club==='hagane'?'Synthétique · Dôme fermé':'Sous les projecteurs',storm:'Orage · Pelouse rapide',night:'Match nocturne',rain:'Pluie · Pelouse rapide',sunset:'Crépuscule'}[s]||(C.club==='takamine'?'Altitude · 1 680 m':'Ciel dégagé')
}
function labelOf(code){return ACTIONS[code][1]==='job'?jobOf(code)[1]:ACTIONS[code][0]}
function titleOf(code){return ACTIONS[code][1]==='job'?jobOf(code)[2]:ACTIONS[code][4]}
function detailOf(code){if(ACTIONS[code][1]==='job'){return jobOf(code)[3]+' Mini-jeu de 30 s, jusqu’à '+Math.round(MG_MAX*JOB_RATE/10)*10+' ¥.'}return ACTIONS[code][5]}

// ----- semaine -----
function preview(d){
 d=+d;if(d===5)return fixture();
 const code=C.plan[d],past=d<C.day||C.over;
 let content=`<div class="row">${icon(ACTIONS[code][1])}<span><strong>${esc2(titleOf(code))}</strong><small>${esc2(detailOf(code))}</small></span></div>`;
 if(!past){
  content+=`<span class="micro">Modifier le programme</span><div class="agenda">${Object.keys(ACTIONS).filter(x=>x!=='game').map(x=>call(esc2(labelOf(x)),'plan',d+':'+x,x===code?'selected':'')).join('')}</div>`;
  content+=end(call('Retour','close'),ok(d===C.day?'Commencer':'Conserver',d===C.day?'advance':'close'));
 }else content+=end(ok('Retour','close'));
 show(past?'Activité terminée':d===C.day?'Aujourd’hui':'Préparation',dateAt(d),content)
}
const choices=()=>C.plan.map((_,i)=>i).filter(i=>i>=C.day&&i<5&&!C.over);
function tasks(k,d){
 const dates=choices();if(!dates.length)return fixture();
 const sel=dates.includes(+d)?+d:dates[0],current=C.plan[sel];
 const list=GROUPS[k].map(a=>row(`${icon(ACTIONS[a][1])}<span><strong>${esc2(titleOf(a))}</strong><small>${esc2(detailOf(a))}</small></span>`,'plan',sel+':'+a,current===a?'selected':'')).join('');
 show('Planning · '+dateAt(sel),TITLES[k],`<p>Choisis un jour puis une activité. Elle remplace celle prévue ce jour-là.</p>
 <div class="agenda">${dates.map(i=>call(LETTERS[i]+'. '+dayDate(C.week,i).getDate(),'book',k+':'+i,i===sel?'selected':'')).join('')}</div>
 <div class="smallNote">Au programme le ${dateAt(sel).toLowerCase()} · ${esc2(titleOf(current))}</div>${list}${end(call('Retour','close'))}`)
}
function plan(v){
 const [d,code]=v.split(':'),i=+d;if(!choices().includes(i)||!ACTIONS[code]||code==='game')return;
 C.plan[i]=code;C.template[i]=code;store();close();draw();announce(dateAt(i)+' · '+titleOf(code)+' au programme')
}
function advance(){
 if(C.over)return outcome();
 const f=myFixture();if(!f)return nextWeek();
 if(C.day===5)return fixture();
 if(C.day===6)return nextWeek();
 runDay()
}
function rush(){C.rush=true;runDay()}
// Une journée : les ateliers et les boulots se jouent, le repos s'applique tout de suite.
function runDay(){
 const code=C.plan[C.day],grp=ACTIONS[code][1];
 if(grp==='training')return trainingDay(code);
 if(grp==='job')return jobDay(code);
 const k=grp==='rest'?.15:.06;
 for(const id of C.roster)C.fatigue[id]=Math.max(0,(C.fatigue[id]||0)-k);
 if(grp==='rest')C.morale=clamp(C.morale+.5,-3,3);
 finishDay(titleOf(code)+(grp==='rest'?' · toute l’équipe récupère':' · un peu de repos'))
}
function finishDay(msg){
 C.day++;store();close();draw();if(msg)announce(msg);
 if(C.rush&&C.day<5)return setTimeout(()=>{if(C.rush)runDay()},450);
 if(C.rush){C.rush=false;return fixture()}
}
function stopRush(){C.rush=false}
function playerPick(k,current,filter=()=>true){
 const ids=C.roster.filter(filter);
 return `<label class="pickWho">Joueuse <select id="who" data-k="${k}">${ids.map(id=>`<option value="${id}" ${id===current?'selected':''}>${esc2(DB[id].n)}${(C.fatigue[id]||0)>.04?' · fatigue '+pc(C.fatigue[id])+' %':''}</option>`).join('')}</select></label>`
}
function trainingDay(code){
 const kind=DRILL[code],t=WORKS[kind],who=C.roster.includes(person)&&!DB[person].gk?person:runLineup()[1];person=who;
 const preview=gains(who,kind,10000).map(z=>z.name+' +'+String(z.n).replace('.',',')).join(' · ')||'Stats déjà au maximum';
 show(dateAt(C.day)+' · Entraînement',t.title,`<div class="row">${img('p:'+who,'ill')}<span><strong>${esc2(DB[who].n)}</strong><small>${esc2(t.desc)} Plus tu marques de points, plus elle progresse.</small></span></div>
 ${playerPick(C.day,who,id=>!DB[id].gk)}
 <div class="moneyLine">Progression possible<b class="plus">${esc2(preview)}</b></div>
 <div class="moneyLine">Fatigue<b>+6 %</b></div>
 ${end(call('Séance légère','light',code),ok('Jouer la séance · 30 s','drill',code))}
 <div class="smallNote">La séance légère donne un petit bonus sans jouer l’atelier.</div>`)
}
function playDrill(code){
 const kind=DRILL[code],who=person;close();host.hidden=true;
 Centre.careerTrain(kind,who,q=>{
  const b=gains(q.who,q.kind,q.score).filter(e=>e.n>0);for(const x of b)addBonus(q.who,x.stat,x.n);
  C.fatigue[q.who]=Math.min(.5,(C.fatigue[q.who]||0)+.06);C.coh=clamp(C.coh+.25,0,5);
  const text=b.length?b.map(x=>x.name+' +'+String(x.n).replace('.',',')).join(' · '):'Aucun bonus cette fois';
  C.pending=DB[q.who].n.split(' ')[0]+' · '+WORKS[q.kind].title+' · '+q.score+' pts · '+text;store();return text
 },()=>{host.hidden=false;if(C.pending){const m=C.pending;C.pending=null;finishDay(m)}else{stopRush();draw()}})
}
function lightDrill(code){
 const kind=DRILL[code],who=person,b=gains(who,kind,WORKS[kind].steps[0]).filter(e=>e.n>0);
 for(const x of b)addBonus(who,x.stat,x.n);C.fatigue[who]=Math.min(.5,(C.fatigue[who]||0)+.03);
 finishDay(DB[who].n.split(' ')[0]+' · séance légère'+(b.length?' · '+b.map(x=>x.name+' +'+String(x.n).replace('.',',')).join(' · '):''))
}
function jobDay(code){
 const job=jobOf(code)[0],who=C.roster.includes(person)?person:jobWorker(job,C.roster);person=who;
 const J=JOBS[job];
 show(dateAt(C.day)+' · Petit boulot',titleOf(code),`<div class="row">${img('p:'+who,'ill')}<span><strong>${esc2(DB[who].n)}</strong><small>${esc2(jobOf(code)[3])} ${esc2(J.rules)}</small></span></div>
 ${playerPick(C.day,who)}
 <div class="moneyLine">Gain possible<b class="plus">jusqu’à ${yen(Math.round(MG_MAX*JOB_RATE/10)*10)}</b></div>
 <div class="moneyLine">Comptent ici<b>${J.stats.map(i=>(DB[who].gk?GL:SL)[i]).join(' et ')}</b></div>
 ${end(call('Refuser le boulot','skipjob',code),ok('Prendre le poste · 30 s','work',code))}`)
}
function playJob(code){
 const job=jobOf(code)[0],who=person;close();host.hidden=true;
 startJob(job,who,res=>{
  host.hidden=false;
  if(!res){stopRush();draw();return}
  const money=Math.round(res.money*JOB_RATE/10)*10;
  C.gold+=money;C.led.jobs+=money;C.fatigue[who]=Math.min(.5,(C.fatigue[who]||0)+.1);
  finishDay(DB[who].n.split(' ')[0]+' · '+titleOf(code)+' · +'+yen(money))
 });
 // Le mini-jeu porte le nom du boulot du club.
 const okBtn=document.getElementById('mgOk');if(okBtn)okBtn.textContent='Retour au bureau';
 const tt=document.getElementById('mgTitle');if(tt)tt.textContent='💼 '+titleOf(code);
}
function nextWeek(){
 for(const id of C.roster)C.fatigue[id]=Math.max(0,(C.fatigue[id]||0)-.08);
 if(C.week===13){setupPlayoffs();C.week=14;if(!C.po.seeds.includes(C.club)){settlePlayoffs();C.over=true}}
 else if(C.week===14){settlePlayoffs();C.week=15;if(!C.po.final.includes(C.club))C.over=true}
 else if(C.week===15){C.over=true}
 else C.week++;
 C.day=0;C.plan=[...C.template];C.plan[5]='game';
 if(C.week===5)deliverScene(1);
 if(C.week===13)deliverScene(2);
 store();close();draw(true);
 if(C.over)return outcome();
 announce(C.week<14?'Journée '+(C.week+1)+' · nouvelle semaine':C.week===14?'Play-offs · demi-finales':'Finale');
}

// ----- match -----
function fixture(){
 const f=myFixture();if(!f)return outcome();
 const played=C.last&&C.last.w===C.week;
 const venue=f.home?C.club:f.opp;
 show(f.stage==='league'?'Championnat universitaire · '+f.label:'Play-offs · '+f.label,played?C.last.word:dayDate(C.week,5).getDate()+' '+MONTHS[dayDate(C.week,5).getMonth()]+' · 15 h',
 `<div class="vs"><span>${img(C.club)}<b>${esc2(nameOf(C.club))}</b></span><div class="big">${played?C.last.us+'–'+C.last.them:'VS'}</div><span>${img(f.opp)}<b>${esc2(nameOf(f.opp))}</b></span></div>
 <h3>${icon('pin')} ${esc2(groundOf(venue))} · ${esc2(placeOf(venue))}</h3>
 <p>${played?(C.last.pens?'Tirs au but · '+C.last.pens.join('-')+'. ':'')+fmtN(C.fans)+' supporters suivent '+esc2(nameOf(C.club))+'.':esc2(STYLES[f.opp]?.hint||'')}</p>
 ${!played?`<div class="row">${icon('bolt')}<span><strong>Énergie des titulaires</strong><small>${C.day<5?'Les activités prévues avant le match seront jouées d’abord.':'Tes titulaires sont prêtes.'}</small></span><b class="end">${energy()} %</b></div>${f.stage!=='league'?'<div class="smallNote">Match à élimination directe : tirs au but en cas d’égalité.</div>':''}`:''}
 ${end(call(played?'Classement':'Effectif',played?'rank':'team'),played?ok('Retour','close'):C.day<5?ok('Préparer la semaine','close'):ok('Jouer le match','play'))}`)
}
function play(){
 const f=myFixture();if(!f||C.day!==5||C.last?.w===C.week)return;
 close();host.hidden=true;ac();showIntro('career');
}
function matchSetup(){
 const f=myFixture();
 return {club:C.club,opp:f.opp,ids:best5(f.opp),home:f.home,venue:f.home?C.club:f.opp,diff:C.lvl,title:(f.stage==='league'?'Championnat · ':'Play-offs · ')+f.label}
}
function afterMatch(a,b,so){
 const f=myFixture();if(!f||C.last?.w===C.week)return;
 const pens=so?[so.sc[0],so.sc[1]]:null,won=pens?pens[0]>pens[1]:a>b,tie=!pens&&a===b;
 // Fatigue : même règle que la Coupe Sakura, selon les minutes jouées.
 for(const id of C.roster){
  const frac=clamp((S.minutes?.[id]||0)/(S.elapsed||1),0,1),endu=DB[id].gk?9:runEff(id,5),cost=DB[id].gk?.07:.3-.019*endu;
  C.fatigue[id]=clamp((C.fatigue[id]||0)+cost*frac-.12*(1-frac),0,.5)
 }
 C.morale=clamp(C.morale+(won?1:tie?0:-1),-3,3);
 const cap=g().capacity[phase()];
 if(f.home){const tick=Math.round((80+C.fans*.12)/10)*10+(won?100:0);C.gold+=tick;C.led.receipts+=tick;C.fans=Math.min(cap,Math.round(C.fans+cap*(won?.12:tie?.05:.02)))}
 else{const cost=TRAVEL(C.club);C.gold-=cost;C.led.travel+=cost;if(won)C.fans=Math.min(cap,Math.round(C.fans+cap*.04))}
 const word=pens?(won?'Qualifiées aux tirs au but':'Éliminées aux tirs au but'):won?'Victoire':tie?'Match nul':'Défaite';
 C.last={w:C.week,us:a,them:b,pens,word,opp:f.opp,label:f.label,fresh:true};
 if(f.stage==='league'){
  const res=C.res[C.week]=C.fx[C.week].map(([h,x])=>h===C.club?[a,b]:x===C.club?[b,a]:simulate(h,x));
 }else if(f.stage==='semi'){
  const i=C.po.semi.findIndex(s=>s.includes(C.club)),[h]=C.po.semi[i];
  C.po.semiRes[i]={sc:h===C.club?[a,b]:[b,a],pens:pens&&(h===C.club?pens:[pens[1],pens[0]]),win:won?C.club:f.opp};
  const o=1-i;if(!C.po.semiRes[o])C.po.semiRes[o]=knockoutSim(...C.po.semi[o]);
  const w=C.po.semiRes.map(r=>r.win),seed=id=>C.po.seeds.indexOf(id);C.po.final=seed(w[0])<=seed(w[1])?[w[0],w[1]]:[w[1],w[0]];
 }else{
  const [h]=C.po.final;C.po.finalRes={sc:h===C.club?[a,b]:[b,a],pens:pens&&(h===C.club?pens:[pens[1],pens[0]]),win:won?C.club:f.opp};
 }
 postMatch({us:a,them:b,pens,opp:f.opp,label:f.label});
 C.day=6;store();
}
function endLine(){
 const r=C.last;if(!r)return '';
 if(r.label==='Finale')return champion()===C.club?'🏆 '+nameOf(C.club)+' championnes universitaires !':'Finale perdue. La saison s’arrête là.';
 if(r.label==='Demi-finale')return C.po?.final?.includes(C.club)?'Qualifiées pour la finale !':'Éliminées en demi-finale.';
 const rank=rankOf(C.club);return `${r.word} · ${rank===1?'1re':rank+'e'} au classement`
}
const knockout=()=>!!cfg&&!!C&&C.week>=14;
function recap(){
 const r=C.last;if(!r)return;r.fresh=false;store();
 const rank=rankOf(C.club);
 show(r.label,r.word,`<div class="result">${img(C.club)}<div class="big">${r.us} – ${r.them}${r.pens?' · t.a.b. '+r.pens.join('-'):''}</div>
 <p>${esc2(nameOf(r.opp))} · ${C.week<14?(rank===1?'1re':rank+'e')+' place au classement · ':''}${yen(C.gold)} en caisse</p></div>
 ${end(call('Classement','rank'),ok('Continuer','close'))}`)
}
function outcome(){
 const ok2=objectiveMet(),champ=champion(),[line,text]=AFTER[C.club][ok2?0:1];
 show('Saison 01 · Bilan',outcomeText(),`<div class="result">${img(C.club)}<div class="big">${esc2(g().goal)}</div>
 <p>${ok2?'Objectif atteint.':'Objectif manqué.'} Championnat : ${rankOf(C.club)}e. ${champ?'Champion : '+esc2(nameOf(champ))+'.':''}</p></div>
 <div class="row">${img('p:'+(g().scenes[2][0]),'ill')}<span><strong>${esc2(line)}</strong><small>${esc2(text)}</small></span></div>
 ${end(call('Classement','rank'),ok('Nouvelle saison','restart'))}
 <div class="smallNote">Épisode 1 terminé. Une nouvelle saison repart de zéro avec le club de ton choix.</div>`,false)
}

// ----- effectif, mercato -----
function lineupView(id=person){
 const xi=runLineup(),bench=C.roster.filter(x=>!xi.includes(x));
 if(!C.roster.includes(id))id=xi[4];person=id;
 const roles=['Gardienne','Défenseuse','Milieu','Milieu','Attaquante'],d=DB[id],i=xi.indexOf(id);
 const list=[...xi,...bench].map((x,j)=>`${[0,5].includes(j)?'<div class="micro">'+(j===0?'Titulaires':'Banc')+'</div>':''}${row(`${img(x)}<span><strong>${esc2(DB[x].n)}</strong><small>N° ${DB[x].num??''} · ${j<5?roles[j]:DB[x].gk?'Gardienne':'Joueuse'}${(C.fatigue[x]||0)>.04?' · fatigue '+pc(C.fatigue[x])+' %':''}</small></span>`,'player',x,x===id?'selected':'')}`).join('');
 const labels=d.gk?GK_LABEL:STAT_LABEL;
 const stats=d.st.map((v,n)=>{const e=runEff(id,n),up=e>v+.001;return `<b>${labels[n]}<span class="${up?'plus':''}">${String(Math.round(e*10)/10).replace('.',',')}</span></b>`}).join('');
 show(nameOf(C.club)+' · '+C.roster.length+' joueuses','Effectif',`<div class="list"><div class="players">${list}</div>
 <div class="profile">${img('p:'+id,'portrait')}<h3>${esc2(d.n)}</h3><p>${esc2(TRAIT[d.tr]?.[0]||(d.gk?'Gardienne':'Joueuse de champ'))}${(C.fatigue[id]||0)>.04?' · Fatigue '+pc(C.fatigue[id])+' %':''}</p><div class="stats">${stats}</div>
 ${(C.day===5&&C.last?.w===C.week)?'<div class="smallNote">Feuille de match terminée.</div>':ok(i>=0?'Remplacer':'Titulariser','swap',id)}
 ${C.xi?call('Composition auto','auto'):''}</div></div>`,true,'team')
}
function swapView(id){
 const xi=runLineup(),i=xi.indexOf(id),gk=DB[id].gk;
 const opts=(i>=0?C.roster.filter(x=>!xi.includes(x)):xi).filter(x=>!!DB[x].gk===!!gk);
 show('Effectif · '+DB[id].n,i>=0?'Choisir sa remplaçante':'À la place de qui ?',(opts.length?opts.map(x=>row(img(x)+`<span><strong>${esc2(DB[x].n)}</strong><small>${(C.fatigue[x]||0)>.04?'Fatigue '+pc(C.fatigue[x])+' %':'En forme'}</small></span><span class="end">${icon('merc')}</span>`,'switch',id+':'+x)).join(''):'<p>Personne à ce poste sur le banc.</p>')+end(call('Retour','player',id)))
}
function doSwitch(v){
 const [a,b]=v.split(':'),xi=runLineup(),out=xi.includes(a)?a:b,inn=out===a?b:a;
 if(!C.roster.includes(inn)||!xi.includes(out))return;
 C.xi=xi.map(x=>x===out?inn:x);store();draw();lineupView(inn)
}
function mercato(){
 const open=MARKET_OPEN(C.week),free=FREE();
 show('Joueuses libres · '+yen(C.gold),'Mercato',`<p class="lead">${open?'Les recrues rejoignent le banc. Tu peux ensuite les titulariser dans l’effectif.':'Le mercato est fermé. Il ouvre en début de saison (journées 1 à 3) et à la mi-saison (journées 7 à 9).'}</p>`+
 free.map(id=>{const d=DB[id],signed=C.roster.includes(id);
  return row(`${img('p:'+id,'ill')}<span><strong>${esc2(d.n)}</strong><small>${TIER[d.t].n} · ${d.gk?'Gardienne':esc2(TRAIT[d.tr]?.[0]||'Joueuse de champ')}</small></span><b class="end">${signed?'Recrutée':yen(PRICE_C[d.t])}</b>`,signed?'player':'offer',id)}).join('')+end(call('Finances','finances'),ok('Mon effectif','team')))
}
function offer(id){
 const d=DB[id],price=PRICE_C[d.t],enough=C.gold>=price,open=MARKET_OPEN(C.week);
 show('Mercato · '+TIER[d.t].n,d.n,`<div class="row">${img('p:'+id,'ill')}<span>${esc2(d.gk?'Gardienne':TRAIT[d.tr]?.[0]||'')} ${esc2(TRAIT[d.tr]?.[1]||'')}</span></div>
 <div class="stats">${d.st.map((x,i)=>`<b>${(d.gk?GK_LABEL:STAT_LABEL)[i]}<span>${x}</span></b>`).join('')}</div>
 <div class="moneyLine">Coût de la signature<b>${yen(price)}</b></div>
 <div class="moneyLine">${enough?'Solde après signature':'Il manque'}<b class="${enough?'plus':'minus'}">${yen(Math.abs(C.gold-price))}</b></div>
 ${end(call('Retour','merc'),open&&enough?ok('Signer','sign',id):open?ok('Petit boulot','job'):call('Mercato fermé','merc'))}`)
}
function sign(id){
 const d=DB[id],price=PRICE_C[d.t];
 if(!MARKET_OPEN(C.week)||!FREE().includes(id)||C.roster.includes(id)||C.gold<price)return;
 C.roster.push(id);C.gold-=price;C.led.fees+=price;store();draw();announce(d.n+' signe à '+nameOf(C.club));lineupView(id)
}

// ----- tableaux -----
function ranks(){
 const rows=table(),G=g();
 show('Championnat universitaire · Saison 01','Classement',`<div class="leagueTarget">${icon('trophy')} ${esc2(C.over?outcomeText():'Objectif : '+G.goal)}</div><div class="tableRow title"><span>#</span><span>Club</span><span>J</span><span>V</span><span>N</span><span>D</span><span>Diff.</span><b>Pts</b></div>`+
 rows.map((r,i)=>`<div class="tableRow ${r.id===C.club?'mainRow':''} ${i===3?'cut':''}"><span>${i+1}</span><span>${img(r.id)}${esc2(nameOf(r.id))}</span><span>${r.j}</span><span>${r.w}</span><span>${r.d}</span><span>${r.l}</span><span>${plus(r.gf-r.ga)}</span><b>${r.pt}</b></div>`).join('')+
 (C.po?`<div class="micro" style="margin-top:1rem">Play-offs</div>`+C.po.semi.map((s,i)=>poLine('Demi-finale',s,C.po.semiRes[i])).join('')+(C.po.final?poLine('Finale',C.po.final,C.po.finalRes):''):'')+
 `<div class="smallNote">Victoire 3 points · Nul 1 point · Les quatre premières jouent les play-offs.</div>`+end(call('Calendrier','cal'),ok('Retour','close')),true,'rank')
}
const poLine=(t,[h,a],r)=>`<div class="calendarRow ${[h,a].includes(C.club)?'focus':''}"><small>${t==='Finale'?'F':'DF'}</small><span>${t}</span><strong>${img(h)}${esc2(nameOf(h).split(' ')[0])} – ${img(a)}${esc2(nameOf(a).split(' ')[0])}</strong><small>${r?.pens?'t.a.b. '+r.pens.join('-'):''}</small><b>${r?r.sc.join(' – '):'—'}</b></div>`;
function calendarView(){
 show('Championnat universitaire · 14 journées','Calendrier',C.fx.map((pairs,w)=>{
  const i=pairs.findIndex(p=>p.includes(C.club)),[h,a]=pairs[i],home=h===C.club,opp=home?a:h,r=C.res[w]?.[i],sc=r&&(home?r:[r[1],r[0]]);
  return `<div class="calendarRow ${w===C.week?'focus':''}"><small>J${w+1}</small><span>${shortDate(w)}</span><strong>${img(opp)}${esc2(nameOf(opp))}</strong><small>${home?'Dom.':'Ext.'}</small><b class="${sc?(sc[0]>sc[1]?'plus':sc[0]<sc[1]?'minus':''):''}">${sc?sc.join(' – '):'—'}</b></div>`}).join('')
  +`<div class="calendarRow ${C.week===14?'focus':''}"><small>DF</small><span>${shortDate(14)}</span><strong>Demi-finales</strong><small></small><b>${C.po?.semiRes?.some(Boolean)?'Joué':'—'}</b></div><div class="calendarRow ${C.week===15?'focus':''}"><small>F</small><span>${shortDate(15)}</span><strong>Finale</strong><small></small><b>${C.po?.finalRes?'Joué':'—'}</b></div>`
  +end(call('Classement','rank'),ok('Cette semaine','close')),true,'cal')
}
function finances(){
 const L=C.led,line=(t,x)=>`<div class="moneyLine">${t}<b class="${x>=0?'plus':'minus'}">${x<0?'− ':x>0?'+ ':''}${yen(Math.abs(x))}</b></div>`;
 show('Trésorerie · Saison 01','Finances',`<p>Solde disponible</p><div class="big">${yen(C.gold)}</div>
 ${line('Dotation de début de saison',L.start)}${line('Recettes des matchs à domicile',L.receipts)}${line('Petits boulots',L.jobs)}${line('Déplacements',-L.travel)}${line('Recrutement',-L.fees)}
 <div class="smallNote">${C.club==='ganbare'?'Chaque déplacement coûte '+TRAVEL('ganbare')+' ¥ de ferry. ':'Chaque déplacement coûte '+TRAVEL(C.club)+' ¥. '}Les recettes dépendent du nombre de supporters.</div>
 ${end(call('Mercato','merc'),!C.over&&C.day<5?ok('Petit boulot','job'):ok('Retour','close'))}`,false,'finances')
}
function stands(){
 const t=phase();
 show(groundOf(C.club)+' · '+placeOf(C.club),'La tribune',`<div class="standArt">${img(gallery(C.club,t))}</div><div class="big">${fmtN(C.fans)} / ${fmtN(g().capacity[t])}</div><p>${esc2(g().scenes[t][5])}</p>`+end(ok('Retour','close')))
}
function messages(){
 show(uniOf(C.club),'Messagerie',(C.mail.length?C.mail.map((m,i)=>row(`${img(m.who)}<span><strong>${m.who===C.club?'Bureau des sports':esc2(DB[m.who].n)}</strong><small>${esc2(m.title)}</small></span><b class="end">${m.read?icon('next'):'Nouveau'}</b>`,'mail',i)).join(''):'<p>Aucun message.</p>')+end(ok('Retour','close')))
}
function mail(i){
 const m=C.mail[+i];if(!m)return messages();m.read=true;store();draw();
 show(m.who===C.club?'Bureau des sports':DB[m.who].n,m.title,`<div class="row">${m.who===C.club?img(C.club):img('p:'+m.who,'ill')}<p>${esc2(m.text)}</p></div>`+end(call('Messagerie','messages'),ok('Retour','close')))
}
function clubMenu(){
 show(uniOf(C.club),nameOf(C.club),`<p>${esc2(g().goal)} · Difficulté ${LEVELS[C.lvl]}.</p>`+end(call('Nouvelle carrière','restart'),ok('Retour à l’accueil','home')))
}
function confirmRestart(){
 show('Carrière','Recommencer ?',`<p>La saison en cours sera perdue. Tu pourras choisir un autre club.</p>`+end(call('Annuler','close'),ok('Recommencer','reallyRestart')))
}

function dispatch(a,v){
 switch(a){
 case 'club':fresh(v,pickedLevel);person=null;draw(true);host.scrollTop=0;return;
 case 'level':pickedLevel=v;return picker();
 case 'home':return leave();
 case 'clubmenu':return clubMenu();
 case 'restart':return C&&!C.over?confirmRestart():(C=null,store(),picker());
 case 'reallyRestart':C=null;store();return picker();
 case 'close':case 'desk':return close();
 case 'advance':return advance();
 case 'rush':return rush();
 case 'fixture':return fixture();
 case 'play':return play();
 case 'fans':return stands();
 case 'team':return lineupView();
 case 'player':return lineupView(v);
 case 'swap':return swapView(v);
 case 'switch':return doSwitch(v);
 case 'auto':C.xi=null;store();draw();return lineupView();
 case 'finances':return finances();
 case 'merc':return mercato();
 case 'offer':return offer(v);
 case 'sign':return sign(v);
 case 'cal':return calendarView();
 case 'rank':return ranks();
 case 'messages':return messages();
 case 'mail':return mail(v);
 case 'day':return C.day===+v&&!C.over?runDayView():preview(v);
 case 'plan':return plan(v);
 case 'training':case 'job':case 'rest':return tasks(a);
 case 'book':{const [k,i]=v.split(':');return tasks(k,+i)}
 case 'drill':return playDrill(v);
 case 'light':return lightDrill(v);
 case 'work':return playJob(v);
 case 'skipjob':return finishDay('Pas de petit boulot aujourd’hui');
 case 'radio':return document.getElementById('headerRadio')?.click();
 case 'expand':return homeFull();
 }
}
function runDayView(){const grp=ACTIONS[C.plan[C.day]][1];if(grp==='training'||grp==='job')return runDay();return preview(C.day)}

// ----- entrée et sortie -----
function open(){
 CAREER_ON=true;
 ['stadium','squad','gameHeader','guide','pause','mercy','intro','end'].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=true});
 if(!$('home').hidden)hideHome();
 document.getElementById('gameHeader').hidden=true;
 mount().then(()=>{
  host.hidden=false;
  if(!C)return picker();
  draw(true);
  if(C.last?.fresh&&C.last.w===C.week)recap();
  else if(C.over)outcome();
 });
 updateMatchAudio();
}
function leave(){close();host.hidden=true;CAREER_ON=false;C&&(C.rush=false);showHome()}
function hideForHome(){if(root)close();host.hidden=true;CAREER_ON=false}
// ----- sauvegarde dans le fichier JSON de Mon club -----
function checkState(s){
 const ok=x=>{if(!x)throw Error('Carrière incompatible')};
 const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,num=Number.isFinite,obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const str=(x,n=700)=>typeof x==='string'&&x.length<=n;
 const ids=a=>Array.isArray(a)&&a.length<=40&&a.every(id=>!!DB[id])&&new Set(a).size===a.length;
 const buff=v=>Array.isArray(v)&&v.length===6&&v.every(x=>num(x)&&Math.abs(x)<20);
 const score=v=>Array.isArray(v)&&v.length===2&&v.every(n=>int(n,0,99));
 const ko=r=>r===null||obj(r)&&score(r.sc)&&(r.pens==null||score(r.pens))&&!!GUIDES[r.win];
 const pair=p=>Array.isArray(p)&&p.length===2&&p.every(c=>!!GUIDES[c]);
 ok(obj(s)&&s.v===1&&!!GUIDES[s.club]&&!!LEVELS[s.lvl]&&int(s.week,0,15)&&int(s.day,0,6));
 ok([s.plan,s.template].every(p=>Array.isArray(p)&&p.length===7&&p.every(k=>!!ACTIONS[k])));
 ok(ids(s.roster)&&s.roster.length>=5&&(s.xi==null||ids(s.xi)&&s.xi.every(id=>s.roster.includes(id))));
 ok(obj(s.bonus)&&Object.entries(s.bonus).every(([k,v])=>!!DB[k]&&buff(v))&&obj(s.fatigue)&&Object.entries(s.fatigue).every(([k,v])=>!!DB[k]&&num(v)&&v>=0&&v<=1));
 ok(obj(s.next)&&buff(s.next.all)&&obj(s.next.by)&&Object.entries(s.next.by).every(([k,v])=>!!DB[k]&&buff(v)));
 ok([s.morale,s.coh,s.gold,s.fans].every(num));
 ok(Array.isArray(s.fx)&&s.fx.length===14&&s.fx.every(r=>Array.isArray(r)&&r.length===4&&r.every(pair)));
 ok(obj(s.res)&&Object.entries(s.res).every(([w,r])=>int(+w,0,13)&&Array.isArray(r)&&r.length===4&&r.every(score)));
 ok(s.po==null||obj(s.po)&&Array.isArray(s.po.seeds)&&s.po.seeds.length===4&&s.po.seeds.every(c=>!!GUIDES[c])&&Array.isArray(s.po.semi)&&s.po.semi.length===2&&s.po.semi.every(pair)
  &&Array.isArray(s.po.semiRes)&&s.po.semiRes.length===2&&s.po.semiRes.every(ko)&&(s.po.final==null||pair(s.po.final))&&ko(s.po.finalRes??null));
 ok(obj(s.led)&&['start','receipts','jobs','fees','travel'].every(k=>num(s.led[k])));
 ok(Array.isArray(s.mail)&&s.mail.length<=30&&s.mail.every(m=>obj(m)&&(!!DB[m.who]||!!GUIDES[m.who])&&str(m.title,200)&&str(m.text)&&typeof m.read==='boolean'));
 ok(Array.isArray(s.seen)&&s.seen.every(t=>int(t,0,2)));
 ok(s.last==null||obj(s.last)&&int(s.last.w,0,15)&&int(s.last.us,0,99)&&int(s.last.them,0,99)&&(s.last.pens==null||score(s.last.pens))&&!!GUIDES[s.last.opp]&&str(s.last.word,80)&&str(s.last.label,40));
 ok(s.over==null||typeof s.over==='boolean');
 const out=JSON.parse(JSON.stringify(s));out.rush=false;out.pending=null;return out
}
// null : pas de carrière. Le fichier garde aussi cette information pour l'effacer au chargement.
const exportState=()=>C?JSON.parse(JSON.stringify({...C,rush:false,pending:null})):null;
function writeState(s){if(s)localStorage.setItem(KEY,JSON.stringify(s));else localStorage.removeItem(KEY)}
return {open,leave,hideForHome,matchSetup,afterMatch,endLine,knockout,venue:()=>matchSetup().venue,state:()=>C,exportState,checkState,writeState};

})();
