# Compléments sur le code

L'organisation des fichiers `web/js/` est dans le README (« Organisation du
code »). Ce document ajoute ce qu'un agent doit savoir en plus.

## Pont Android

`android/app/src/main/java/fr/fusee/planetes/` :

* `MainActivity.java` : WebView plein écran qui charge `web/` depuis les
  assets ; `window.AndroidBridge` donne la synthèse vocale du téléphone
  (la WebView n'a pas `speechSynthesis`) ; bouton retour et pause/reprise
  appellent des fonctions de `main.js`.
* `ParentLock.java` : `window.AndroidLock`, épinglage d'écran
  (`startLockTask`). Identique dans les autres jeux.
* targetSdk 36 (exigence Play Store).

`ios/` : même principe avec WKWebView, projet fabriqué par XcodeGen
(`ios/project.yml`) sur les machines macOS de GitHub. Inutilisé.

## Petits jeux et retour

* `playRound` (`main.js`) met quelque chose à chaque étape : la ceinture
  (`runBelt`) juste avant le premier astre situé au-delà, sinon un petit jeu
  (`MINIGAMES`, tirés à tour de rôle) ou une rencontre (`ENCOUNTERS`).
* Les jeux reçoivent `tripApi(id)` : `api.say()` affiche et dit une phrase, puis
  arrête le jeu si l'enfant a quitté le voyage ; `api.goal(n, total)` affiche les
  points de progression.
* `playReturn(fromId)` : le retour. `VictoryScene.setup(id, true)` dessine le
  chemin inverse (l'autre moitié de l'ellipse).
* Aide des étoiles qui chantent (27/12, demande de Clement : Tatiana ne remarque
  pas l'étoile qui brille plus fort) : après deux erreurs ou un long silence, une
  main montre l'étoile, les autres rapetissent et la voix dit sa couleur ; une
  erreur ne fait alors plus recommencer. Pour tout nouveau jeu : la luminosité
  seule n'est pas un indice suffisant.
* Phrases souvent répétées : `oneOf(...)` (`util.js`), jamais deux fois la même de suite.
* Essayer un jeu seul, dans la console : `game.debug.travel('mars')` puis
  `game.debug.minigame('satellite')` ; `game.debug.activity('belt')` ou `('landing')`.

## Fusées, boutique et Soleil

* `rockets.js` donne la forme (`HULLS`), `gfx.js` la peinture et les flammes.
  Toutes les fusées ont la même hauteur (4,35) et des tuyères qui finissent à
  y = -0,4 : une nouvelle fusée marche donc dans toutes les scènes. Ajouter
  aussi une ligne dans `ROCKETS` (`data.js`) et son nom dans `lang/`.
* `applyStyle()` change la forme, les couleurs et le bouclier. `wearShield(true)`
  (`progress.js`) met le bouclier sur la fusée de toutes les scènes ; il n'est
  porté que pour le voyage vers le Soleil.
* Étoiles : `progress.stars` compte tout ce qui a été gagné (les décors en
  dépendent et ne se perdent jamais), `progress.spent` ce qui est dépensé ;
  le compteur affiche `purse()`, la différence.
* Le Soleil est dans `PLANETS` mais pas dans `DESTINATIONS` (il ne compte pas
  pour débloquer les lunes) ; `playRound` passe par `runSun`.

## Objets 3D réalistes (`models.js`)

* `initModels(renderer, textures)` est appelé une fois, avant de créer les
  scènes : il prépare les reflets (métal, verre) et reçoit les textures de
  `web/textures/space/`.
* `joinParts()` réunit les pièces d'un objet par matière (une station = des
  centaines de pièces, une dizaine de dessins). Un groupe qui doit bouger
  (bras, roue, parabole) porte `userData.moves = true`.
* Rochers : `rockGeometry(sorte, finesse)` + `rockMaterial(sorte)` ; beaucoup de
  rochers : `createRockField`. Les petits détails sont dans les textures.
* Astronaute : `armL/armR`, `foreL/foreR`, `legL/legR`, `shinL/shinR` tournent
  autour de l'épaule, du coude, de la hanche, du genou. Bras levé :
  `armR.rotation.z` ≈ 2,5 (`armL` ≈ −2,5).
* Ombres portées : sur la Lune et sur Mars seulement (`sunWithShadows`, `castShadows`).

## Données gardées (`localStorage`)

`fusee-planetes-settings-v1` (réglages), `fusee-planetes-progress-v1`
(étoiles gagnées et dépensées, fusées achetées `owned`, tampons, style de la fusée ; `visits.earth` compte les retours), `fusee-planetes-photos-v1`,
`fusee-planetes-visited-v1` (ancien format, migré au démarrage), et la clé
du verrou parental.

## CI (`.github/workflows/`)

| Workflow | Rôle |
|---|---|
| `android.yml` | APK familial à chaque changement de `web/` ou `android/`, publié dans Releases (`FuseePlanetes.apk`, tag `apk-<n>`) |
| `pages.yml` | Version navigateur sur https://gomgom51.github.io/Rocket-to-planet/ |
| `play-store.yml` | App Bundle signé pour Google Play (clé d'envoi dans les secrets) |
| `ios.yml` | Build TestFlight (inutilisé) |
| `template.yml` | Vérifie `template/` et un jeu généré quand `template/` change |

## Outils (`tools/`)

Rochers, sols de la Lune et de Mars, nébuleuse (`bake_space_textures.mjs`),
textures des astres (`make_textures.py`, `make_bonus_textures.py`,
`make_moon_textures.py` depuis le paquet npm `astraeus-data`), icônes
(`make_icon.js`, `make_web_icons.py`, `make_store_icons.py`).
