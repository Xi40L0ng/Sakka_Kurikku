# Sakkā Kurikku · Underdogs

Jeu de foot dans le navigateur, inspiré de Click & Shoot : on contrôle son équipe de cinq joueuses à la souris, en solo contre l'IA ou en ligne à deux.

Jouer : la page GitHub Pages de ce dépôt.

## Modes de jeu

- **Draft libre** : 5 joueuses au choix, 14 points de budget.
- **Équipes** : on choisit une équipe (`CLUBS` dans `js/donnees.js`) puis 5 titulaires dans son effectif, sans budget. Les étoiles = rareté moyenne des 5 meilleures (N 1, R 2, SR 4, SSR 5). Pour ajouter une équipe, il suffit d'ajouter une entrée à `CLUBS` (avec au moins une gardienne).

## Organisation

```
index.html          la page (écrans, boutons)
css/style.css       tout le style
js/                 le code, chargé dans cet ordre :
  donnees.js          constantes, joueuses, difficultés, équipes du mode « Équipes » (CLUBS)
  en-ligne-etat.js    état partagé du mode en ligne (miroir du terrain pour l'invité)
  equipes.js          composition, création du match, coup d'envoi
  ia.js               IA et plans collectifs
  defense.js          tacles, fautes, coups de pied arrêtés, compétences
  match.js            tirs, passes, boucle de simulation
  dessin.js           rendu du terrain et des joueuses
  commandes-son.js    souris/clavier, sons, musique, commentaires du banc
  portraits.js        portraits et cut-ins
  vestiaire.js        vestiaire, intro, arrivée du coach
  en-ligne.js         salons, flux du match, PeerJS hors claude.ai
  tactile.js          téléphone : plein écran paysage, joystick, boutons, visée assistée
  campagne.js         mode Tournoi : Coupe Sakura (3 matchs, cases, événements, tirs au but)
  mini-jeux.js        petits boulots du tournoi : videuse, livreuse, serveuse, marché, stand de tir
  mon-club.js         Mon club : affinités, consignes, ateliers, journal, emplacements de sauvegarde
  rencontres.js       rencontres illustrées de la Coupe Sakura
  radio.js            Shionagi FM et le disquaire de Shimokita
img/                portraits, visages, intro, animation du coach, blasons (clubs), décors des petits boulots (jobs),
                    rencontres (scenes), pochettes et disquaire (radio)
audio/              musiques du menu et du match ; morceaux de la radio dans audio/radio, chargés à l'écoute
```

Pas de compilation ni de dépendance à installer. Les fichiers partagent le même espace de noms : l'ordre des balises `<script>` dans `index.html` compte.

En ouvrant `index.html` directement depuis le disque, la musique ne se charge pas (le navigateur bloque la lecture de fichiers locaux) ; tout le reste marche. Pour tester en local avec la musique, lance un petit serveur, par exemple `python3 -m http.server` dans ce dossier.
