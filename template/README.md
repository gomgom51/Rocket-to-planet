# Modèle pour un nouveau jeu éducatif

Ce dossier est le point de départ de chaque nouveau jeu éducatif pour mobile.
Il reprend de **Fusée Planètes** tout ce qui ne dépend pas des planètes, déjà
testé sur de vrais téléphones, et le remplace par un petit jeu d’exemple
(« Est-ce que c’est rouge ? ») qui montre comment tout s’utilise.

| Accueil | Réglages | Compte à rebours | Question | Victoire |
|---|---|---|---|---|
| Titre + grand bouton **Jouer** | Prénom, langue, voix, sons, volume, compte à rebours | Chiffres en grand, lus à voix haute | Boîte **Oui / Non** lue à voix haute, bouton 🔊 pour répéter | Étoiles gagnées, **Rejouer** |

## Ce que le modèle contient déjà

* **La voix** (`web/js/voice.js`, repris tel quel de Fusée Planètes) : tout est
  lu à voix haute, en français ou en anglais.
  * Dans l’application Android, c’est le moteur de synthèse vocale du téléphone
    (`MainActivity.java` → `window.AndroidBridge`), qui marche hors ligne.
  * Dans un navigateur, c’est la voix du navigateur ; la meilleure voix est
    choisie automatiquement (voix « naturelles » d’Edge, Chrome, Safari) et les
    voix farfelues d’Apple sont écartées.
  * `await speak('…')` attend la fin de la phrase.
* **Le compte à rebours corrigé** (`web/js/countdown.js`) : chaque chiffre attend
  que la voix ait fini de le dire (2,5 s au plus) avant le suivant. Avant la
  correction, les voix lentes étaient coupées et l’enfant entendait
  « cinq… trois… un ». Le chiffre reste affiché jusqu’au suivant (pas de
  clignotement). Réglable sur 3, 5 ou 10.
* **Français / anglais** (`web/js/i18n.js`, `web/js/lang/fr.js`, `en.js`) : le jeu
  suit la langue du téléphone ; les parents peuvent la forcer. Toutes les
  phrases sont dans `lang/fr.js` et `lang/en.js`, rien n’est écrit en dur dans
  le code.
* **Les réglages pour les parents** (`web/js/settings.js`) : prénom de l’enfant,
  langue, voix, sons, volume, compte à rebours. Ils sont gardés sur le
  téléphone, avec un nom propre à chaque jeu (`GAME.id` dans `config.js`).
* **Les règles d’accessibilité** de Fusée Planètes : grands boutons toujours
  au même endroit (Oui à gauche en vert, Non à droite), jamais d’échec ni de
  limite de temps, sons doux (pas de bruit soudain), confirmation avant de
  quitter une partie, bouton retour d’Android géré.
* **L’application Android** (`android/`) : une WebView plein écran qui affiche le
  dossier `web/` et lui donne la voix. Hors ligne, écran toujours allumé,
  téléphone tenu droit.
* **La version navigateur** (aussi pour iPhone et iPad) : publiée gratuitement
  avec GitHub Pages, et installable sur l’écran d’accueil
  (`manifest-fr.webmanifest`, `manifest-en.webmanifest`, `icons/`).
* **La fabrication automatique** (`.github/workflows/`) : à chaque modification,
  GitHub fabrique l’APK et le publie dans *Releases*, et met le site à jour.
* **Une icône provisoire** (une étoile) et `tools/make_icons.py` pour en changer
  les couleurs.

## Créer un nouveau jeu

Depuis la racine de ce dépôt (sur Mac ou Linux) :

```bash
./template/new-game.sh ../memo-animaux \
    --id fr.educatif.memoanimaux \
    --name-fr "Mémo des animaux" --name-en "Animal Memory" \
    --colors 1c6b3a 04210f        # facultatif : couleurs de l’icône
```

Le script copie le modèle dans le nouveau dossier et y met le nom du jeu
(application Android, écran d’accueil, onglet du navigateur), l’identifiant de
l’application, une clé de signature propre au jeu, et un `README.md`. Ce guide
est copié dans `docs/TEMPLATE.md`.

* `--id` est l’identifiant Android de l’application : en minuscules, avec des
  points. **Il ne doit plus jamais changer** une fois le jeu installé sur des
  téléphones ou publié sur le Play Store.
* Il faut `bash` et `perl` (présents sur Mac et Linux) ; Java (`keytool`) pour
  la clé de signature, Python et Pillow pour les couleurs de l’icône.

Ensuite :

1. **Essayer sur l’ordinateur** : `cd ../memo-animaux/web && python3 -m http.server 8000`,
   puis ouvrir http://localhost:8000 (Chrome ou Edge pour les plus belles voix).
2. **Écrire le jeu** :
   * `web/js/main.js` : remplacer la partie « THE SAMPLE GAME » par le jeu ;
     le reste (écrans, réglages, questions Oui/Non, retour Android) est commun.
   * `web/js/lang/fr.js` et `en.js` : toutes les phrases (`t('cle')` dans le code).
   * `web/index.html` et `web/style.css` : les écrans et les couleurs (`:root`).
   * Les réglages propres au jeu : une valeur par défaut dans `settings.js` et
     un bouton dans le panneau de `index.html`.
3. **Mettre le jeu sur GitHub** : créer un dépôt vide, puis
   ```bash
   cd ../memo-animaux
   git init -b main && git add -A && git commit -m "Première version"
   git remote add origin https://github.com/<compte>/<dépôt>.git
   git push -u origin main
   ```
   L’APK est alors fabriqué en 2 à 3 minutes et se télécharge sur le téléphone à
   l’adresse `https://github.com/<compte>/<dépôt>/releases/latest/download/<NomDuJeu>.apk`.
4. **La version navigateur** : une seule fois, *Settings → Pages → Build and
   deployment → Source :* **GitHub Actions**. Le jeu est alors en ligne à
   `https://<compte>.github.io/<dépôt>/`.

## Outils utiles

* `?speed=4` à la fin de l’adresse accélère tout et coupe la voix, pratique pour
  tester une partie entière rapidement.
* `guard(id)` après chaque `await` dans le déroulement d’une partie : quand
  l’enfant revient à l’accueil, la partie s’arrête proprement (plus de voix ni
  d’animation qui continue).
* `loadData('etoiles', 0)` / `saveData('etoiles', 3)` gardent de petites
  données de jeu sur le téléphone.
* Pour de la musique, de la 3D ou des photos, s’inspirer de Fusée Planètes :
  `web/js/audio.js` (musiques MP3 qui baissent pendant la voix), `scenes.js`
  (three.js), `progress.js` (étoiles, tampons, photos).

## Avant une publication sur le Play Store

Le modèle fabrique un APK à installer soi-même (comme Fusée Planètes). Pour le
Play Store, il faudra en plus :

* une **vraie clé de signature**, gardée secrète (pas dans le dépôt), et un
  *Android App Bundle* : `./gradlew bundleRelease` ;
* `versionCode` suit déjà le numéro de build GitHub Actions (`GITHUB_RUN_NUMBER`),
  donc chaque APK remplace bien le précédent sur le téléphone ;
* une **politique de confidentialité** (le modèle n’envoie aucune donnée, ce
  qui simplifie les formulaires « Sécurité des données » et « Familles ») ;
* des captures d’écran et une icône définitive (512 × 512).

Sur iPhone, le jeu se joue pour l’instant par la version navigateur (ajoutée à
l’écran d’accueil) ; une application App Store demanderait un Mac et un compte
développeur Apple.

## Vérification automatique

Dans le dépôt Rocket-to-planet, `.github/workflows/template.yml` vérifie à chaque
modification du dossier `template/` que le modèle compile, et qu’un jeu créé
avec `new-game.sh` compile aussi.
