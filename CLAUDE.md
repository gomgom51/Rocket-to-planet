# Fusée Planètes (Rocket-to-planet) : guide pour les agents

À lire en premier avant de travailler sur ce jeu ou sur le modèle `template/`.

| Document | Contenu |
|---|---|
| [README.md](README.md) | Le jeu en détail (déroulement, réglages, installation, organisation du code, crédits) |
| [docs/conception.md](docs/conception.md) | Pour qui, pourquoi, et les décisions prises avec Clement |
| [docs/code.md](docs/code.md) | Ce que le README ne dit pas : pont Android, données gardées, CI, outils |
| [docs/ressources.md](docs/ressources.md) | Textures, musiques, sons : d'où ils viennent |
| [docs/historique.md](docs/historique.md) | Ce qui a été fait, PR par PR, et ce qui reste ouvert |
| [RELEASE.md](RELEASE.md), [store/listing.md](store/listing.md) | Publication Google Play / App Store |
| [template/README.md](template/README.md) | Le modèle de départ des nouveaux jeux |

## En bref

* Premier jeu du projet, fait en novembre 2026 pour Tatiana (6 ans, syndrome
  de Williams, passionnée d'espace). C'est en le voyant que son orthophoniste
  a voulu d'autres jeux éducatifs.
* Voyage en fusée dans le système solaire, en 3D (three.js), en français,
  anglais et roumain. Android (WebView), navigateur (GitHub Pages) ; une
  application iPhone existe dans `ios/` mais n'est pas utilisée.
* Identifiant `fr.fusee.planetes`. Noms : « Fusée Planètes » (FR), « Planet
  Rocket » (EN), « Racheta Planetelor » (RO).

## Règles de travail

* **La branche par défaut est `claude/space-game-williams-child-zjluer`**
  (il n'y a pas de `main`). Les PR visent cette branche ; GitHub Pages se
  déploie depuis elle.
* **Dépôt public** : le lien
  `https://github.com/gomgom51/Rocket-to-planet/releases/latest/download/FuseePlanetes.apk`
  marche directement sur le téléphone.
* APK fabriqué par GitHub Actions (pas de SDK Android dans le conteneur
  cloud). APK familial signé avec la clé *debug* fixe ; les builds Play Store
  utilisent une clé d'envoi gardée dans les secrets du dépôt.
* **Clement veut tester avant toute publication**. Décidé : Google Play
  seulement, pas d'App Store pour ce jeu.
* Langues : docs en français, commentaires du code en anglais. Phrases du jeu
  dans `web/js/data.js` (FR), `lang/en.js`, `lang/ro.js`.
* `template/` est le modèle des nouveaux jeux : le modifier ne change pas
  Fusée Planètes, et `.github/workflows/template.yml` le vérifie à chaque
  changement. Les jeux déjà créés (animaux, dinosaures) ne sont pas mis à
  jour automatiquement.
* `web/js/parentlock.js` et `ParentLock.java` (au `package` près) sont
  identiques dans les trois jeux et le modèle : reporter toute correction.
* E-mail public (politique de confidentialité, stores) :
  veryveryseriousgames@proton.me
* **Après chaque PR**, ajouter une ligne dans [docs/historique.md](docs/historique.md).

## Autres jeux du projet

* [pe-urmele-animalelor](https://github.com/gomgom51/pe-urmele-animalelor) :
  jeu des animaux, créé avec `template/new-game.sh`.
* [pe-urmele-dinozaurilor](https://github.com/gomgom51/pe-urmele-dinozaurilor) :
  jeu des dinosaures, copié du jeu des animaux.
