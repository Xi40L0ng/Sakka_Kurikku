// Les effectifs publics et l'arc de Seo-yun restent séparés. Aucune valeur de
// sauvegarde, victoire, coupe ou commande réseau ne valide une future route.
const HAN_ARC=Object.freeze({
 released:false, base:'seo', sponsor:'Tomcook', rival:'hagane',
 player:['hse','Seo-yun Han · Envol','L',9,9,10,6,10,8,'#ffded3','pony','#272039','#4774da','ribbon','#cc233c','#347afa',18,'Celle-là, je l’ai choisie.','chef'],
 skill:{n:'À l’unisson',d:'Au combo ×3, toute l’équipe gagne 12 % de vitesse et Seo-yun gagne 20 % de puissance de passe pendant 6 s.',on:'combo3',eff:{teamSpd:.12,pass:.2},dur:6,cd:18},
 signature:{edge:'#253dfd',hot:'#ff3946',core:'#fff2a1',label:'Papillon de Séoul'},
 record:{name:'Aria di Seoul',jp:'ソウルのアリア',genre:'Pop lyrique',bpm:120,duration:96,src:'audio/radio/12.mp3'},
 sleeve:{artist:'Yunara',year:1985},cover:'img/radio/pochette-12.webp',ink:'#ff9f76 #39275e',
 insert:'J’ai laissé tourner la bande après la dernière note. Tu peux entendre ma mère fredonner en rangeant la vaisselle. — Seo-yun'
});
const UNI_FIELD=[
 ['rik','Rikka Brasier','O',8,8,5,6,6,9,'#ffdbca','pony','#c45526','#e6901f','ribbon','#fff9ec','',9,'Ça réchauffe, hein ?','volee'],
 ['sno','Shino Carre','O',6,4,6,9,5,10,'#dc916e','short','#f6dfc3','#8a97af','band','#4baad3','',4,'La piste est fermée.','aspi'],
 ['koy','Koyuki Poudreuse','A',6,5,8,7,7,9,'#ffdbce','braid','#352947','#7fb3ff','star','#d8f6ff','',6,'Juste entre les deux.','none'],
 ['miu','Miu Slalom','A',8,6,6,6,7,8,'#ffd9cf','bob','#a3b6ed','#428772','band','#c11237','',7,'Et hop ! Encore une porte.','fusee'],
 ['eri','Eri Moufle','B',5,5,5,7,5,9,'#eeb18d','wavy','#854331','#945228','none','#fee6ca','',14,'J’ai rien entendu !','none'],
 ['man','Manami Grelot','L',9,9,6,3,9,6,'#ffd8c8','bob','#251b2f','#e39321','ribbon','#dc243b','',11,'Tu paries combien ?','volee'],
 ['sum','Sumire Parade','A',6,4,6,8,6,8,'#ac603e','wavy','#492630','#b87134','band','#ffc34b','',3,'Un peu de bruit, là-haut !','aspi'],
 ['chi','Chika Boulier','O',6,5,9,6,9,6,'#ffdfce','side','#682f67','#87be3d','none','#ffbc28','',10,'Même les comptes sont bons.','chef'],
 ['mom','Momo Pompon','A',9,6,6,4,7,6,'#ffdbcb','twin','#fb8a8a','#649be1','flower','#dd3341','',8,'Osaka, je veux vous entendre !','fusee'],
 ['fuk','Fūka Filou','B',7,5,4,6,6,5,'#efb18f','short','#717238','#dc962f','none','#fcfae4','',22,'Ni vu ni connu.','none'],
 ['rka','Reika Laser','L',8,10,7,5,8,7,'#ffdbca','long','#211e2c','#ee354a','clip','#f1faff','',9,'Trois centimètres sous la barre.','canon'],
 ['aya','Aya Rivet','O',7,4,7,9,6,8,'#cf815f','short','#6b6176','#ffab25','none','#31d4ee','',2,'Assemblage solide.','aspi'],
 ['kir','Kiri Circuit','L',7,6,10,7,9,8,'#ffdfd3','braid','#ece2eb','#518ceb','none','#31487e','#22cddd',8,'Boucle bouclée.','magie'],
 ['rit','Ritsu Quartz','O',7,7,8,8,7,7,'#ffdbcb','pony','#963f36','#87733d','band','#603d8a','',5,'Pile à l’heure.','moteur'],
 ['noa','Noa Volt','A',9,7,4,4,6,6,'#ffdec6','short','#ecbd23','#b362d2','none','#311f31','#242039',17,'Elle est où, la sécurité ?','fusee'],
 ['seo','Seo-yun Han','A',6,5,7,4,7,6,'#ffdfce','bob','#252035','#4262c8','clip','#e1e3ff','#3666c6',18,'Tu m’as vue… Merci.','none'],
 // Joueuses sans contrat. Les trois gardiennes libres existaient déjà.
 ['fay','Faye Asphalte','L',9,7,6,4,10,7,'#a95944','braid','#631839','#ee6792','band','#d9913a','',23,'Sur le bitume, ça compte double !','mur'],
 ['tsu','Tsubaki Velours','O',5,9,7,3,8,6,'#ffdbcf','wavy','#992640','#a957d8','flower','#fff5dc','',20,'On applaudit à la fin.','canon'],
 ['oto','Oto Stéréo','A',6,4,8,5,8,6,'#ffdac7','bob','#e2a35e','#78adff','band','#ff872f','',12,'J’adore ce son !','magie'],
 ['ran','Ran Ronce','O',8,4,5,9,5,9,'#e8976f','short','#45222d','#77ac49','clip','#9ceb48','#c5e957',13,'Essaie encore.','aspi'],
 ['mis','Misaki Marge','B',4,4,7,6,6,5,'#ffdbd1','long','#4f2749','#985a52','clip','#efca76','',15,'Je l’avais dessiné, ce but.','none'],
 ['jun','Jun Pirouette','A',8,7,4,4,8,5,'#d4805b','short','#d44c1f','#26bda9','star','#211b25','',99,'T’as filmé ? Dis-moi que oui !','volee'],
 ...(HAN_ARC.released?[HAN_ARC.player]:[])
];
const UNI_KEEP=[
 ['cts','Chitose Banquise','A',8,7,6,'#ffdbce','bob','#ebdfef','#8667bc','clip','#221f33','',1,'Ça reste ici.','sortie'],
 ['nen','Nene Trèfle','A',8,6,8,'#ffddce','buns','#e15a25','#62b778','none','#ffcb40','#fff0bb',1,'La chance tourne !','relance'],
 ['ior','Iori Aimant','O',9,8,8,'#b16a4e','buns','#332983','#afc6ff','clip','#b4cbe0','',1,'Je l’ai fixé.','chat']
];
const UNI_ROSTER=[...UNI_FIELD,...UNI_KEEP].map(a=>a[0]);
const UNI_CLUBS=[
 {id:'yukimori',name:'Yukimori Snow Foxes',logo:'img/clubs/yukimori.webp',tag:'Les fondeuses du Nord',emb:'❄',emb2:'🦊',col:'#effaff',dk:'#1970ac',cg:['#f5fbff','#83c9f1'],ink:'#0a2b51',gk:'#f47725',gkd:'#9f320d',away:{col:'#c6491e',dk:'#6c2113',gk:'#43cef2',gkd:'#17537d'},ids:['rik','sno','koy','miu','eri','cts']},
 {id:'minatoya',name:'Minatoya Lucky Cats',logo:'img/clubs/minatoya.webp',tag:'Les reines du contre',emb:'招',emb2:'🐈',col:'#ffcb27',dk:'#c2291e',cg:['#ffe778','#ffab27'],ink:'#501c16',gk:'#05938b',gkd:'#093d43',away:{col:'#bd1334',dk:'#62112c',gk:'#49dec4',gkd:'#097667'},ids:['man','sum','chi','mom','fuk','nen']},
 {id:'hagane',name:'Hagane Mechas',logo:'img/clubs/hagane.webp',tag:'Les ingénieures',emb:'⚙',emb2:'⚡',col:'#243046',dk:'#00dce7',cg:['#304358','#101728'],gk:'#e83948',gkd:'#93143d',away:{col:'#36ebef',dk:'#134260',gk:'#fa5132',gkd:'#9b241a'},ids:['rka','aya','kir','rit','noa','ior','seo']}
];
const UNI_CAMPUS={
 yukimori:{uni:'Université de Yukimori',ground:'Stade des Neiges',place:'Hokkaidō',light:'Matin boréal',mark:'YUKIMORI',turf:['#6cafac','#35788e'],border:'#7199bc',trim:'#ffb96c',dark:'#12355b',stands:['#b9ecff','#f4faff','#ff8235'],cut:'snow'},
 minatoya:{uni:'Université de Minatoya',ground:'Chaudron Neko',place:'Osaka',light:'Soleil du Kansai',mark:'MINATOYA',turf:['#9cc65b','#33865b'],border:'#ac3325',trim:'#fff278',dark:'#741621',stands:['#ffce17','#fff5c3','#f44929'],cut:'coins'},
 hagane:{uni:'Institut technique de Hagane',ground:'Dôme Tomcook',place:'Nagoya',light:'Lumière artificielle',mark:'HAGANE',turf:['#349391','#19556d'],border:'#182d47',trim:'#68ffff',dark:'#0a1935',stands:['#36e8f9','#7e93a4','#dedff4'],cut:'mecha'}
};
const UNI_STYLES={
 yukimori:{title:'Bloc serré · Duels',hint:'Les fondeuses verrouillent l’axe et progressent par relais courts. Change d’aile avant le contact.',shoot:.93,delay:.9,through:.11,relay:.54,evade:.44},
 minatoya:{title:'Contres · Rebonds',hint:'Momo part au large et Manami guette les contres favorables. Couvre le second ballon.',shoot:1,delay:.85,through:.83,relay:.11,evade:.52},
 hagane:{title:'Pressing · Triangles',hint:'Une joueuse presse, une autre ferme la passe. Ressors sur le côté opposé.',shoot:1.13,delay:.74,through:.43,relay:.46,evade:.69}
};
const UNI_SKILLS={
 rik:{n:'Trace directe',d:'Sur une longue passe reçue, accélère de 15 % et frappe 12 % plus fort pendant 4 s.',on:'longRecv',eff:{spd:.15,pow:.12},dur:4,cd:13},
 sno:{n:'Chasse-neige',d:'Près de la porteuse dans son camp, tacle plus fort et gagne 8 % de vitesse pendant 4 s.',on:'defend',eff:{tac:.14,spd:.08},dur:4,cd:16},
 man:{n:'Patte chanceuse',d:'Sur un ballon dévié à proximité, gagne 18 % de vitesse et tire 14 % plus fort pendant 3 s.',on:'rebound',eff:{spd:.18,pow:.14},dur:3,cd:12},
 chi:{n:'Bonne affaire',d:'Une passe en une touche lance ses partenaires à +9 % de vitesse pendant 4 s.',on:'touch',eff:{teamSpd:.09},dur:4,cd:14},
 nen:{n:'Chat porte-bonheur',d:'Quand elle capte la balle, ses partenaires accélèrent de 8 % pendant 4 s.',on:'catch',eff:{teamSpd:.08},dur:4,cd:16},
 rka:{n:'Visée laser',d:'À la réception d’une longue passe, ses frappes gagnent en précision pendant 4 s.',on:'longRecv',eff:{acc:.38},dur:4,cd:13},
 aya:{n:'Étau',d:'Quand la porteuse entre dans sa zone défensive, gagne 18 % au tacle pendant 5 s.',on:'defend',eff:{tac:.18},dur:5,cd:14},
 kir:{n:'Circuit imprimé',d:'Après un geste en une touche, passes 18 % plus vives et contrôles facilités pendant 6 s.',on:'touch',eff:{pass:.18,ctl:2},dur:6,cd:15},
 rit:{n:'Métronome',d:'Dans le dernier quart du match, ses passes gagnent 15 % de puissance.',on:'late',eff:{pass:.15}},
 ior:{n:'Ventouse',d:'Sur une frappe dans sa surface, chances d’arrêt augmentées de 12 %.',on:'boxShot',eff:{save:.12},dur:1.6,cd:16},
 seo:{n:'Repères',d:'À la réception d’une passe d’une coéquipière, gagne 2 en contrôle et 12 % en puissance de passe pendant 4 s.',on:'link',eff:{ctl:2,pass:.12},dur:4,cd:13},
 fay:{n:'Petit pont',d:'Au contact, esquive un tacle et accélère de 14 % pendant 1,6 s.',on:'pressed',eff:{dodge:1,spd:.14},dur:1.6,cd:15},
 tsu:{n:'Rappel',d:'Quand son équipe est menée, ses tirs gagnent 13 % de puissance.',on:'behind',eff:{pow:.13}},
 ran:{n:'Racines',d:'Dans son camp, au contact de la porteuse, tacles renforcés pendant 4 s.',on:'defend',eff:{tac:.22},dur:4,cd:13},
 jun:{n:'Salto',d:'Sur un centre à sa portée, frappe 18 % plus fort pendant 3 s.',on:'cross',eff:{pow:.18},dur:3,cd:13},
 ...(HAN_ARC.released?{hse:HAN_ARC.skill}:{})
};
// Caractère, anecdote, échange d’affinité, appels en match, disque favori et souvenir.
const UNI_STORIES={
 rik:['Téméraire','Rikka a parié ses skis que le club de foot passerait l’hiver. Depuis, elle arrive la première pour déneiger.','Tu me suis en descente ?','Je t’attends en bas !','Tout droit !','Le froid, ça pique !',2,'Le solo commence pile au sommet de la côte. Après, je lâche les freins.'],
 sno:['Protectrice','Shino inscrit le nom des premières années sur leurs gants. En haut du télésiège, elles les perdent toutes.','Reste dans ma trace.','Je vois tes talons !','J’ai l’axe.','Derrière toi !',6,'Rikka dit que ça glisse mieux quand la basse entre. Elle a raison.'],
 koy:['Observatrice','Koyuki reconnaît ses coéquipières au bruit de leurs pas dans la neige. Elle sait quand Rikka va partir avant même de lever les yeux.','Au troisième pas.','Un, deux…','Dans tes pieds.','Je vois le passage.',4,'Je l’écoute dans le dernier bus. La vitre fait un deuxième clavier.'],
 miu:['Espiègle','Miu a fait un slalom de la file du self. Elle doit maintenant ranger les plateaux du mercredi.','On prend le raccourci ?','Sans les plateaux !','Hop, à gauche !','Encore un virage !',1,'Je chronomètre mon slalom sur l’intro. Il me manque deux secondes.'],
 eri:['Chaleureuse','Eri tricote les moufles du banc. Elle garde toujours une paire de trop pour la remplaçante adverse.','Tu as froid ?','Plus maintenant.','Je suis libre !','On rentre ensemble !',5,'C’est le morceau préféré de ma grand-mère. Elle danse avec ses aiguilles.'],
 cts:['Impassible','Chitose attend que tout le monde soit rentré pour tracer des anges dans la neige de sa surface.','Tu gardes mon secret ?','Quel ange ?','Laisse, je sors.','Les mains sont chaudes.',0,'Je baisse le son à la fin pour entendre la neige tomber sur le toit du car.'],
 man:['Joueuse','Manami tient le stand de loterie de la fac de commerce. Tous les lots sont des places pour le prochain match.','Pile, je la prends.','Face, tu la prends aussi ?','Le rebond est pour moi !','Une petite pièce ?',3,'Au festival, j’ai gagné ce disque avec le seul ticket que maman n’avait pas vendu.'],
 sum:['Meneuse de tribune','Sumire a monté la fanfare de Minatoya avec deux casseroles. Sa mère attend encore qu’elle les rapporte.','Tu entends le virage ?','Ils chantent ton nom !','Plus fort, Osaka !','Ça ne passe pas !',2,'La tribune a repris le refrain. Ça sonne faux et c’est magnifique.'],
 chi:['Calculatrice','Chika facture les biscuits du car au centime près. Au derby, elle en offre une boîte entière à Kyoto.','Deux contre une.','J’aime ces chiffres !','Décale-toi !','Ça va payer.',7,'Le solo compte une mesure de trop. J’ai recompté six fois.'],
 mom:['Exubérante','Momo donne le départ des chants du kop. Elle s’est déjà retrouvée hors-jeu en essayant d’en entendre la fin.','À toi le refrain !','Tu fais les chœurs !','Suis-moi sur l’aile !','Tous ensemble !',1,'On a répété la danse dans le métro. Le conducteur a fait les chœurs.'],
 fuk:['Chapardeuse','Fūka troque ses doublons de cartes contre les notes de cours de Chika. Elle connaît mieux les prix que les règles du hors-jeu.','Je te la pique ?','Rends-la devant !','Personne ne me voit !','Un petit cadeau ?',5,'Deux disques pour le prix d’un. Le deuxième était le même.'],
 nen:['Superstitieuse','Nene salue le chat de la galerie marchande avant chaque match. Le jour où il dort, elle attend.','Patte droite ou gauche ?','Les deux, Nene !','File, je relance !','J’ai mon trèfle !',4,'Le chat du magasin ne se réveille qu’au dernier accord.'],
 rka:['Perfectionniste','Reika mesure ses tirs au laser. Elle a gardé la photo floue du seul but qu’elle a marqué du genou.','Vise mon pied gauche.','Au millimètre !','Une ouverture suffit.','On recommence.',6,'J’ai réglé ma foulée sur la batterie. Il manque un temps au deuxième refrain.'],
 aya:['Bricoleuse','Aya répare les vélos du campus contre des ballons usés. Elle en fait des sacs pour les premières années.','Tu tiens le côté ?','C’est serré !','Je ferme ici.','Reste derrière moi.',2,'À l’atelier, on suit le solo de guitare en tapant des clés sur l’établi.'],
 kir:['Cérébrale','Kiri code des trajectoires de passes. Son premier modèle a été battu par un chat qui dormait sur le clavier.','Plan B ?','Improvisation !','Troisième sommet !','Renverse le jeu !',7,'J’ai écrit les notes sur du papier millimétré. On dirait le plan de mon circuit.'],
 rit:['Placide','Ritsu remonte les horloges du dortoir. Elle seule sait qu’elles avancent de trois minutes les jours de match.','On a le temps.','Trois minutes, c’est ça ?','Prends ton temps.','Maintenant.',0,'Ça dure juste assez pour faire infuser mon thé.'],
 noa:['Électrique','Noa a branché des néons sur son vélo. Depuis, on la voit arriver à l’entraînement trois rues avant le stade.','Je passe la seconde ?','Tu as une première ?','Plein gaz !','Bouge, je déborde !',3,'J’ai câblé la sonnette du local sur les quatre premières notes.'],
 ior:['Pragmatique','Iori conçoit une paire de gants qui détecte les frappes. Le prototype applaudit chaque fois qu’elle éternue.','Je prends la balle.','Et moi le reste !','Je sors !','Dans les mains !',6,'Le clic de mes gants ressemble au début du morceau. Ça me rassure.'],
 seo:['Réservée','Venue de Séoul, Seo-yun voit le nom de la société de son père, Tomcook, jusque sur le dôme. Elle répète en japonais comment réclamer le ballon.','Tu peux… me la rendre ?','Bien sûr, Seo-yun. Encore !','Ici… je suis là !','On peut réessayer ?',4,'Dans le train depuis l’aéroport, je ne comprenais aucune annonce. J’ai reconnu les trois premières notes.'],
 fay:['Audacieuse','Faye joue sous le viaduc, entre deux sacs de sport. Elle tient un carnet où chaque petit pont vaut une étoile.','Tu comptes les ponts ?','Je manque de place !','Regarde mes pieds !','Laisse-moi le duel.',3,'Mes premières feintes, je les ai apprises sur cette basse.'],
 tsu:['Théâtrale','Tsubaki prête sa voix à la troupe du campus. De trente mètres, elle peut couvrir une tribune ou trouver la lucarne.','Lumière sur moi !','À toi la scène !','Encore un rappel !','De là, ça passe.',5,'La première fois que je suis montée sur scène, le rideau est resté coincé tout le refrain.'],
 oto:['Mélomane','Oto mixe des cassettes pour les échauffements. Elle connaît le tempo de toutes les courses, même celle de l’arbitre.','Sur le temps fort !','Je garde la mesure.','Écoute le rythme !','Encore une touche !',1,'L’écouteur droit est cassé. Je connais la partie gauche par cœur.'],
 ran:['Coriace','Ran aide sa tante chez le fleuriste. Elle déteste les bouquets trop sages et les attaquantes qui plongent.','Ça va piquer.','Je mets les gants !','Je ne lâche rien !','Je prends le duel.',2,'Les roses arrivent à cinq heures. On ouvre les cartons sur le premier accord.'],
 mis:['Discrète','Misaki dessine des mangas dans les marges de ses cours. Ses héroïnes jouent toujours en une touche.','Je saute une case ?','Direct à la dernière page !','Là, dans le trou.','Je te vois.',0,'J’ai dessiné une page entière sur le bruit des cymbales.'],
 jun:['Acrobate','Jun tourne ses gestes de freestyle sur le parking d’un bowling. Les vidéos de ses ratés ont le plus de succès.','Tu sais cadrer ?','Avec le téléphone, oui !','Envoie en l’air !','Une autre prise !',7,'Sur la version filmée, je tombe de mon ballon au dernier coup de caisse claire.'],
 ...(HAN_ARC.released?{hse:['Affirmée','Seo-yun a choisi son maillot. Le petit papillon de sa première barrette est brodé dans le col.','Je la veux !','Je savais que tu la demanderais !','Encore !','On y va ensemble !',11,'Celle-ci, c’est maman qui me l’a apprise.']}:{})
};
const uniStoryMap=fn=>Object.fromEntries(UNI_ROSTER.map(id=>[id,fn(UNI_STORIES[id])]));
const UNI_RIG={
 rik:[93,100,130,96,116,117,131,98],sno:[56,101,99,96,80,118,133,81],koy:[79,99,115,100,100,117,131,85],
 miu:[83,97,125,90,110,113,128,92],eri:[84,94,122,89,108,112,127,93],cts:[78,94,120,88,106,111,125,90],
 man:[91,96,127,90,114,115,133,94],sum:[89,93,123,88,112,112,130,96],chi:[72,102,114,91,99,119,134,86],
 mom:[94,97,129,91,117,114,133,98],fuk:[87,95,127,91,112,113,135,97],nen:[94,98,133,91,120,115,134,101],
 rka:[74,93,114,87,98,109,124,84],aya:[86,94,123,89,108,110,126,91],kir:[93,95,130,90,113,110,126,96],
 rit:[80,92,118,86,104,108,125,90],noa:[87,92,126,87,111,108,125,96],ior:[82,92,122,86,105,109,125,92],
 fay:[92,94,129,87,117,109,125,100],tsu:[81,94,119,86,107,110,126,90],oto:[83,94,120,87,106,111,129,91],
 ran:[91,89,128,85,115,109,127,96],mis:[84,94,121,86,109,111,128,94],jun:[82,91,123,83,109,108,126,94],
 seo:[70,107,106,101,93,119,129,82],hse:[91,101,124,96,111,109,123,96]
};
