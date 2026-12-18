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

## Données gardées (`localStorage`)

`fusee-planetes-settings-v1` (réglages), `fusee-planetes-progress-v1`
(étoiles, tampons, style de la fusée), `fusee-planetes-photos-v1`,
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

Textures (`make_textures.py`, `make_bonus_textures.py`,
`make_moon_textures.py` depuis le paquet npm `astraeus-data`), icônes
(`make_icon.js`, `make_web_icons.py`, `make_store_icons.py`).
