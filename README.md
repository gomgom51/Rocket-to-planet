# Fusée Planètes 🚀

Un petit jeu Android pour voyager dans le système solaire, pensé pour une enfant
de 6 ans qui adore l’espace et reconnaît les planètes.

| Accueil | Destination | Décollage | Question | Victoire |
|---|---|---|---|---|
| ![](docs/accueil.jpg) | ![](docs/destination.jpg) | ![](docs/decollage.jpg) | ![](docs/question.jpg) | ![](docs/victoire.jpg) |

## Le déroulement d’une partie

1. **Choisir la destination** : Mercure, Vénus, Mars, Jupiter, Saturne, Uranus
   ou Neptune. Le nom de la planète est lu à voix haute quand on la touche.
2. **Le pas de tir** : la fusée attend sur son pas de tir, puis le **compte à
   rebours** est affiché en grand et compté à voix haute (10 ou 5 secondes).
3. **Le décollage** : flammes, fumée, le ciel bleu devient noir et les étoiles
   apparaissent.
4. **Le voyage** : la fusée s’approche d’une planète et une boîte de texte
   demande « Est-ce que c’est Saturne ? » avec deux gros boutons **Oui** / **Non**.
   * Si ce n’est pas la bonne planète, le jeu dit son nom et continue le voyage.
   * Le jeu continue jusqu’à arriver sur la bonne planète, puis la fusée se met
     en orbite autour d’elle.
5. **L’écran de victoire** montre le système solaire vu d’en haut et le
   **trajet de la Terre jusqu’à la planète** (sans les planètes croisées en route),
   avec des confettis et une petite anecdote sur la planète.

Les planètes déjà visitées reçoivent une étoile dorée dans le menu.

## Pour varier les parties

* **Des étoiles à gagner** : bonnes réponses, étoiles filantes, activités,
  photos… Le compteur ★ est toujours visible en haut de l’écran.
* **Des questions variées** : « Est-ce que c’est Saturne ? », mais aussi
  « Est-ce qu’elle a de grands anneaux ? », « Est-ce qu’elle est rouge ? »,
  et des devinettes en images de l’ordinateur de bord (« Laquelle est la plus
  grosse ? », « Trouve la Terre ! »). Une erreur n’est jamais punie : on
  réessaie jusqu’à trouver.
* **Des rencontres pendant le voyage** : étoiles filantes à attraper, station
  spatiale à qui faire coucou, petit vaisseau ami qui fait des pirouettes,
  comète.
* **Des petits jeux en route** : il se passe quelque chose à chaque étape, et
  chaque voyage a au moins un petit jeu.
  * **La ceinture d’astéroïdes** (pour aller vers Jupiter et plus loin) : guider
    la fusée du doigt et attraper six cristaux ; les cailloux rebondissent
    doucement sur le bouclier.
  * **Les étoiles qui chantent** : écouter une mélodie de 2, 3 puis 4 notes et la rejouer.
  * **La constellation** : toucher les étoiles dans l’ordre (Grande Casserole,
    Cassiopée, Dauphin).
  * **Les astronautes perdus** : les compter en les ramenant dans la fusée.
  * **Le satellite cassé** : trouver le morceau qui a la bonne forme.
* **Le retour sur Terre**, proposé sur l’écran de victoire : un petit jeu en
  route, reconnaître la Terre, traverser l’atmosphère, ouvrir les parachutes, se
  poser sur la mer et faire coucou au bateau. La carte montre le chemin du
  retour, et la Terre a son tampon et sa photo dans le carnet.
* **Le tour du Soleil** : une mission à part, qui demande d’abord le
  **bouclier solaire** (à acheter avec ses étoiles dans « Ma fusée »). On passe
  devant Vénus et Mercure, on ouvre le bouclier comme un parasol, puis on fait un
  tour complet en quatre étapes : une boucle de gaz, une tache solaire, une
  comète, et la Terre toute petite au loin. Le jeu rappelle à la fin qu’en vrai
  on ne regarde jamais le Soleil.
* **Une activité à l’arrivée** :
  * Mars : aider le robot à ramasser les cailloux qui brillent ;
  * Saturne : traverser les anneaux et attraper les cristaux de glace ;
  * la Lune : planter son drapeau (avec son prénom) et faire sauter l’astronaute ;
  * Jupiter, Neptune, Pluton : trouver la grande tache rouge, la tache sombre, le grand cœur ;
  * les autres : toucher la planète pour découvrir trois secrets.
* **Une photo souvenir** à chaque arrivée, rangée dans le carnet.
* **Mon carnet de bord** : un tampon par destination visitée (avec la date et le
  nombre de visites) et toutes les photos.
* **Nouvelles destinations** : après les 7 planètes, la Lune, Europe, Titan,
  Pluton et une comète se débloquent. Après 3 de ces destinations bonus,
  six nouvelles lunes arrivent : Io, Ganymède, Callisto, Encelade, Triton et
  Charon.
* **De nouvelles fusées** dans « Ma fusée », à acheter avec les étoiles gagnées
  (jamais avec de l’argent) : grand lanceur (20), navette spatiale (40), fusée
  lunaire (60), fusée d’acier (80), et le bouclier solaire (30). Toucher une
  fusée la montre ; le bouton « Acheter » la prend.
* **Ma fusée** : choisir la couleur de la fusée et des ailerons, son prénom
  peint dessus, et des décors (étoiles, cœurs, pois, planètes, arc-en-ciel,
  flammes) qui se débloquent avec toutes les étoiles gagnées, même dépensées.

## Pensé pour le syndrome de Williams

* **Pas d’échec** : une mauvaise réponse n’est jamais punie. Le jeu corrige avec
  douceur (« Regarde bien… c’est Jupiter ! ») et donne un indice sur la planète
  cherchée (« Saturne a de magnifiques anneaux »).
* **Tout est lu à voix haute** (voix du téléphone). Le bouton 🔊 de la
  boîte de texte répète la question.
* **En français, en anglais ou en roumain** : le jeu suit la langue du
  téléphone (français ou roumain si le téléphone est dans l’une de ces
  langues, anglais sinon). On peut aussi la choisir dans les réglages.
* **Sons doux** : pas de bruit soudain ni fort (l’hyperacousie est fréquente). Le
  grondement du décollage monte progressivement. Le volume se règle.
* **Grands boutons**, toujours au même endroit (Oui à gauche en vert, Non à droite).
  Les écrans sont simples et il n’y a jamais de limite de temps.
* **Musique d’ambiance** très légère pendant le voyage.
* Le bouton retour d’Android ou la petite maison demandent une confirmation
  avant de quitter la partie, pour éviter les sorties par erreur.

## Réglages pour les parents

Roue dentée ⚙ en haut à droite de l’écran d’accueil :

* **Prénom** de l’enfant (« Bravo Léa ! »)
* **Langue / Language / Limbă** : Auto (suit le téléphone), Français, English ou Română
* Voix on/off, sons on/off, musique on/off, volume
* Compte à rebours de **5 ou 10**
* **Nombre de planètes à passer** avant la bonne : 0, 1, 2, 3 ou au hasard
* **Aide** : afficher l’image de la planète cherchée dans la question (pour
  commencer, ou si c’est trop difficile)

## Musiques et son du décollage

Le jeu peut jouer vos propres fichiers MP3 (sinon il garde ses sons de secours) :

* `web/musique/accueil.mp3`, `web/musique/voyage.mp3`, `web/musique/victoire.mp3`
  (prompts Suno prêts à copier : [docs/musique-suno.md](docs/musique-suno.md))
* `web/sons/decollage.mp3` : un vrai son de décollage

Pour les ajouter : sur GitHub, ouvrir le dossier `web/musique` (ou `web/sons`)
de la branche, *Add file → Upload files*, puis valider. GitHub fabrique
automatiquement un nouvel APK (2 à 3 minutes), à télécharger avec le même lien.
La musique baisse automatiquement quand la voix parle, et un réglage
« Musique » permet de la couper.

## Jouer dans le navigateur (sans rien installer, aussi sur iPhone)

Le jeu est aussi publié gratuitement en ligne avec GitHub Pages :
**https://gomgom51.github.io/Rocket-to-planet/**

* Il fonctionne sur Android (Chrome), iPhone et iPad (Safari) et sur ordinateur
  (Chrome, Edge, Firefox, Safari).
* Pour l’avoir comme une application, en plein écran : menu du navigateur →
  *Ajouter à l’écran d’accueil* (Chrome), ou bouton *Partager* →
  *Sur l’écran d’accueil* (Safari).
* Sur un téléphone, le jeu se joue en tenant le téléphone droit (un message le
  rappelle si on le tourne).
* La voix est celle du navigateur ; sur ordinateur, Edge et Chrome ont les plus
  belles voix.
* Il faut une connexion internet : environ 6 Mo sont téléchargés à l’ouverture,
  puis les musiques au fil de la partie. L’APK Android, lui, marche hors ligne.
* Les étoiles et les tampons sont gardés dans le navigateur (pas de compte,
  aucune donnée envoyée).

Le site est mis à jour automatiquement à chaque modification du dossier `web/`
(`.github/workflows/pages.yml`). Il faut l’activer une seule fois dans le
dépôt : *Settings → Pages → Build and deployment → Source :* **GitHub Actions**.

## Installer l’application sur le téléphone Android

L’APK est fabriqué automatiquement par GitHub Actions à chaque modification.

1. Sur le téléphone, ouvrir ce lien pour télécharger la dernière version :
   **https://github.com/gomgom51/Rocket-to-planet/releases/latest/download/FuseePlanetes.apk**
   (ou la page [Releases](https://github.com/gomgom51/Rocket-to-planet/releases) du dépôt).
2. Ouvrir le fichier téléchargé. Android demande d’autoriser l’installation
   d’applications provenant de cette source (le navigateur ou « Fichiers ») :
   accepter, puis **Installer**.
3. L’icône **Fusée Planètes** apparaît dans les applications.

Pour mettre à jour, il suffit d’installer le nouvel APK par-dessus l’ancien :
les réglages et les étoiles des planètes visitées sont conservés.

Le jeu fonctionne **entièrement hors ligne** (aucune connexion, aucune
publicité, aucune donnée envoyée).

### Si la voix ne parle pas (ou pas dans la bonne langue)

Paramètres Android → *Accessibilité* (ou *Système → Langues*) → **Synthèse
vocale** : choisir le moteur Google et installer la voix **Français (France)**
(ou **English** pour jouer en anglais, **Română (România)** pour jouer en roumain).

## Essayer dans un navigateur (ordinateur)

```bash
cd web
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Compiler l’APK soi-même

Il faut le SDK Android (ou Android Studio) et Java 17 :

```bash
cd android
./gradlew assembleRelease
# APK : android/app/build/outputs/apk/release/app-release.apk
```

L’APK est signé avec une clé de *debug* fixe (`android/app/family-debug.keystore`,
mot de passe `android`) pour pouvoir mettre à jour l’application sans la
désinstaller. Ce n’est pas une clé adaptée à une publication sur le Play Store.

## Publier sur Google Play et l’App Store

Tout ce qui pouvait être préparé dans le code l’est (App Bundle signé pour
Google Play, application iPhone dans `ios/`, icônes, politique de
confidentialité `web/privacy.html`). Les étapes qui demandent vos comptes
développeur sont dans [RELEASE.md](RELEASE.md), et les textes et réponses aux
formulaires des stores dans [store/listing.md](store/listing.md).

## Organisation du code

* `web/` : le jeu (HTML, CSS, JavaScript, moteur 3D three.js, textures).
  * `js/data.js` : les planètes et **toutes les phrases** du jeu en français
    (faciles à modifier).
  * `js/lang/en.js` : les mêmes phrases en anglais.
  * `js/lang/ro.js` : les mêmes phrases en roumain.
  * `js/i18n.js` : le choix de la langue (français, anglais ou roumain).
  * `js/scenes.js` : les scènes 3D (accueil, pas de tir, voyage, carte de victoire).
  * `js/encounters.js` : les rencontres pendant le voyage.
  * `js/models.js` : les objets 3D (station, astronaute, vaisseau, robot, rochers,
    satellite, bateau…) ; `js/rockshape.js` : la forme des rochers.
  * `js/minigames.js` : les petits jeux entre deux planètes.
  * `js/activities.js` : les activités à l’arrivée (Mars, Saturne, la Lune) et la
    ceinture d’astéroïdes.
  * `js/landing.js` : le retour sur Terre (atmosphère, parachutes, mer, bateau).
  * `js/sun.js` : le tour du Soleil.
  * `js/rockets.js` : la forme des fusées et le bouclier solaire.
  * `js/screens.js` : le carnet de bord et « Ma fusée ».
  * `js/progress.js` : les étoiles, tampons, photos et le style de la fusée.
  * `js/main.js` : le déroulement de la partie et les écrans.
  * `manifest-fr.webmanifest`, `manifest-en.webmanifest`, `icons/` : le nom et
    l’icône du jeu quand on l’ajoute à l’écran d’accueil depuis le navigateur.
* `android/` : la petite application Android qui affiche le jeu (WebView) et lui
  donne la voix (TextToSpeech, en français ou en anglais).
* `ios/` : la même petite application pour iPhone (WKWebView, voix de
  l’iPhone). Le projet Xcode est fabriqué par XcodeGen depuis `ios/project.yml`.
* `store/` : textes, icône et image de présentation pour les stores.
* `tools/` : scripts pour préparer les textures et les icônes (`make_icon.js`
  pour Android, `make_web_icons.py` pour la version navigateur,
  `make_store_icons.py` pour l’iPhone et les stores, `make_moon_textures.py`
  pour Io, Ganymède, Callisto, Encelade, Triton et Charon).

## Créer un nouveau jeu éducatif

Le dossier [`template/`](template/README.md) est un modèle de départ pour les
prochains jeux : la voix (avec le compte à rebours corrigé), le français et
l’anglais, les réglages pour les parents, l’application Android et la
fabrication automatique de l’APK et de la version navigateur. Un nouveau jeu se
crée avec `./template/new-game.sh` (voir [template/README.md](template/README.md)).
Le dossier `template/` ne change rien à Fusée Planètes.

## Crédits

* Textures des planètes : [Solar System Scope](https://www.solarsystemscope.com/textures/)
  (licence CC BY 4.0, d’après des données NASA). Terre : NASA Earth Observatory,
  *Blue Marble Next Generation* (domaine public). Lune : NASA Scientific
  Visualization Studio. Europe : USGS Astrogeology / NASA/JPL (domaine public).
  Titan : NASA/JPL-Caltech/Space Science Institute. Pluton : NASA/JHUAPL/SwRI. Io, Ganymède, Callisto : USGS Astrogeology / NASA/JPL (domaine public).
  Encelade : NASA/JPL-Caltech/Space Science Institute/LPI. Triton : NASA/JPL-Caltech/LPI.
  Charon : NASA/JHUAPL/SwRI/LPI, USGS Astrogeology.
  Récupérées via les paquets npm `astraeus` et `astraeus-data`. L’atmosphère de
  Vénus, les anneaux de Saturne, la comète et la Voie lactée sont générés par
  `tools/make_textures.py` et `tools/make_bonus_textures.py` ; les rochers, les sols
  et la nébuleuse (`textures/space/`) par `tools/bake_space_textures.mjs`.
* Moteur 3D : [three.js](https://threejs.org) (licence MIT).
* Police : [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License).
* Musiques : créées avec Suno. Son du décollage : « Seamless rocket booster roar & crackle », freesound_community (Pixabay).

## Documentation du projet

Pour reprendre le travail sur ce jeu (agents Claude ou développeurs) : commencer par [CLAUDE.md](CLAUDE.md), puis le dossier [docs/](docs/).
