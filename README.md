# Sakkā Kurikku · Underdogs

Jeu de foot dans le navigateur, inspiré de Click & Shoot : on contrôle son équipe de cinq joueuses à la souris, en solo contre l'IA ou en ligne à deux.

Jouer : la page GitHub Pages de ce dépôt.

## Modes de jeu

- **Match rapide** : on choisit son université et son adversaire, le stade et la météo, puis on joue, on coache ou on contrôle une seule joueuse.
- **Draft libre** : 5 joueuses au choix, 14 points de budget. Le filtre **Sans club** rassemble les joueuses libres, le menu **Par équipe** les effectifs complets.
- **Carrière** : une saison complète avec l'université de ton choix. 14 journées aller-retour, puis demi-finales et finale entre les quatre premières. Chaque semaine se prépare au bureau du club : ateliers d'entraînement et petits boulots jouables, repos, mercato, puis le vrai match du samedi. Chaque club a son objectif de saison.
- **Coupe Sakura** : tournoi en trois matchs, avec petits boulots, mercato et rencontres.
- **En ligne** : 1 contre 1 ou Coupe des amis. Les deux personnes doivent avoir la même version du jeu.

Les étoiles d'une équipe = rareté moyenne de ses 5 meilleures joueuses (N 1, R 2, SR 4, SSR 5). Pour ajouter une équipe, il suffit d'ajouter une entrée à `CLUBS` (avec au moins une gardienne).

## Les huit universités

Ganbare United (Shionagi), Shimokita Neighbors (Tokyo), Wagashi Kyoto, Tenki Blue Diamonds (Yokohama), et quatre nouvelles :

- **Yukimori Snow Foxes** (Hokkaidō) : bloc serré et duels. Au Stade des Neiges, le ballon freine dans la neige : joue court ou passe au-dessus du bloc.
- **Minatoya Lucky Cats** (Osaka) : contres et rebonds. La tribune du Chaudron Neko est la plus bruyante du championnat. *Patte chanceuse* donne trois secondes à Manami Grelot pour profiter d'un ballon dévié. Contre Wagashi Kyoto, c'est le derby du Kansai.
- **Hagane Mechas** (Nagoya) : pressing et triangles. Le Dôme Tomcook est à l'abri de la météo et le synthétique accélère les passes. Après une passe reçue, *Repères* améliore le contrôle et la passe de Ritsu Quartz pendant quatre secondes.
- **Takamine Kamoshika** (Alpes japonaises) : pressing et jeu aérien. Au Stade des Cimes, à 1 680 m, les joueuses de champ adverses dépensent plus d'énergie en sprint et leur plafond d'énergie baisse plus vite. Kana Roc (*Tête dure*) a la priorité sur les ballons aériens et ses têtes sont 45 % plus puissantes, sans gain de précision. Yui Lacet (*Dernier lacet*) accélère à partir de la 70e minute.

61 joueuses en tout, dont dix sans club. Les fiches de **Mon club → Joueuses** donnent le caractère de chacune et son morceau préféré.

## Sauvegardes

La partie est enregistrée dans le navigateur. Au premier lancement de cette version, la sauvegarde de la version précédente est reprise automatiquement. **Mon club → Sauvegardes** permet aussi d'exporter et d'importer sa partie en JSON. La carrière a sa propre sauvegarde (`sakka-carriere-v1`) ; elle est incluse dans l'export et dans les emplacements.

## Organisation

```
index.html          la page (écrans, boutons)
css/style.css       tout le style
js/                 le code, chargé dans cet ordre :
  universites.js      Yukimori, Minatoya, Hagane, joueuses libres, talents et biographies
  donnees.js          constantes, joueuses, difficultés, équipes (CLUBS), sauvegarde
  en-ligne-etat.js    état partagé du mode en ligne (miroir du terrain pour l'invité)
  equipes.js          composition, création du match, coup d'envoi
  ia.js               IA et plans collectifs
  defense.js          tacles, fautes, coups de pied arrêtés, compétences
  match.js            tirs, passes, têtes, boucle de simulation
  dessin.js           rendu du terrain et des joueuses
  commandes-son.js    souris/clavier, sons, musique, commentaires du banc
  portraits.js        portraits et cut-ins
  vestiaire.js        vestiaire, intro, arrivée du coach
  en-ligne.js         salons, flux du match, PeerJS hors claude.ai
  tactile.js          téléphone : plein écran paysage, joystick, boutons, visée assistée
  campagne.js         mode Tournoi : Coupe Sakura (3 matchs, cases, événements, tirs au but)
  mini-jeux.js        petits boulots du tournoi : videuse, livreuse, serveuse, marché, stand de tir
  mon-club.js         Mon club : affinités, consignes, ateliers, journal, emplacements de sauvegarde, météo
  rencontres.js       rencontres illustrées de la Coupe Sakura
  radio.js            Shionagi FM et le disquaire de Shimokita
  carriere.js         mode Carrière : bureau du club, saison, play-offs (style dans css/carriere.css)
img/                portraits, visages, intro, animation du coach, blasons (clubs), décors des petits boulots (jobs),
                    rencontres (scenes), pochettes et disquaire (radio), bureau de la carrière (carriere)
fonts/              polices du bureau de la carrière (Metro, Stade)
audio/              tribunes, bruitages et musique du menu ; morceaux de la radio dans audio/radio, chargés à l'écoute
```

Pas de compilation ni de dépendance à installer. Les fichiers partagent le même espace de noms : l'ordre des balises `<script>` dans `index.html` compte.

Le jeu marche aussi en ouvrant `index.html` directement depuis le disque : la radio passe alors par le lecteur du navigateur, et `audio/tribunes-local.js` fournit les mêmes sons de tribunes que `audio/bank.mp3`. En ligne, le jeu charge directement les MP3.
