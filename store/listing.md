# Store listing: texts and form answers

Ready to paste into the Google Play Console and App Store Connect. Every answer
below matches what the code does today; if the game changes (ads, an account,
an online feature, a link out of the game), these answers must change too.

## Names

| | French | English |
|---|---|---|
| App name (Play ≤ 30 chars, Apple ≤ 30) | Fusée Planètes | Planet Rocket |
| Apple subtitle (≤ 30) | Voyage dans le système solaire | A trip through the solar system |

Package / bundle id: `fr.fusee.planetes` (both stores).

## Short description (Google Play, ≤ 80 characters)

* FR: Pilote ta fusée vers les planètes et découvre le système solaire en jouant.
* EN: Fly your rocket to the planets and discover the solar system as you play.

## Full description

### Français

Choisis une planète, écoute le compte à rebours… 3, 2, 1, décollage !
Fusée Planètes est un voyage tout doux dans le système solaire pour les
enfants à partir de 4 ans.

* Mercure, Vénus, Mars, Jupiter, Saturne, Uranus et Neptune, puis la Lune,
  Europe, Titan, Pluton et une comète à débloquer.
* Pendant le voyage, une question simple : « Est-ce que c'est Saturne ? »
  Oui ou Non. Une erreur n'est jamais punie : le jeu explique et donne un indice.
* Tout est lu à voix haute, en français ou en anglais.
* Des activités à l'arrivée : ramasser des cailloux sur Mars, traverser les
  anneaux de Saturne, planter son drapeau sur la Lune…
* Un carnet de bord avec des tampons et des photos souvenirs.
* Une fusée à personnaliser : couleurs, prénom, décors.

Pensé pour les enfants qui ont besoin de calme et de repères, notamment les
enfants avec un syndrome de Williams : pas de limite de temps, pas de bruit
fort, de grands boutons toujours au même endroit.

Sans publicité, sans achat, sans compte, sans connexion internet et sans
aucune collecte de données.

### English

Pick a planet, listen to the countdown… 3, 2, 1, liftoff!
Planet Rocket is a gentle trip through the solar system for children aged
4 and up.

* Mercury, Venus, Mars, Jupiter, Saturn, Uranus and Neptune, then the Moon,
  Europa, Titan, Pluto and a comet to unlock.
* On the way, a simple question: "Is it Saturn?" Yes or No. A mistake is never
  punished: the game explains and gives a hint.
* Everything is read aloud, in English or French.
* Activities on arrival: collect pebbles on Mars, fly through Saturn's rings,
  plant your flag on the Moon…
* A logbook with stamps and souvenir photos.
* A rocket to customise: colours, name, decorations.

Made for children who need calm and routine, including children with
Williams syndrome: no time limit, no loud noises, big buttons always in the
same place.

No ads, no purchases, no account, no internet connection and no data
collection.

## Category and audience

* Google Play: category **Education** (or Games → Educational), tags: space,
  children. Target age groups: **5 and under** and **6–8** (this puts the app
  under the Families policy, which the app meets: no ads, no SDKs, no data).
  "Appeals to children": yes. Optional afterwards: apply for **Teacher Approved**.
* Apple: primary category **Education**, secondary **Games → Educational**.
  **Kids category**: age band **5 and Under** or **6–8** (the app meets the
  Kids rules: no ads, no analytics, no third-party SDKs, no links out of the
  app, no purchases, so no parental gate is needed).

## Content rating answers

* Google Play (IARC questionnaire): category "Game" (or "Reference, news or
  educational"). No violence, no fear, no sexual content, no bad language, no
  drugs, no gambling, no user interaction / chat, no sharing of location, no
  purchases. Expected result: PEGI 3 / ESRB Everyone / USK 0.
* Apple (age rating questionnaire): "None" everywhere; no unrestricted web
  access, no user-generated content, no messaging, no gambling, no loot boxes,
  no parental controls needed. Expected result: **4+**.

## Google Play: Data safety form

* Does your app collect or share any of the required user data types? **No.**
  (The first name, progress and photos stay on the device and are never sent:
  Google's rules do not count on-device data as "collected".)
* Is all data encrypted in transit? Not applicable (nothing is transmitted).
* Account deletion: not applicable (no accounts).
* Ads: **No ads.** Government app: No. Financial features: None. Health: No.

## Apple: App Privacy ("nutrition label")

* Data collection: **"No, we do not collect data from this app."**
  → the label shows **Data Not Collected**.
* Tracking: none (the privacy manifest `ios/FuseePlanetes/PrivacyInfo.xcprivacy`
  says the same).

## Links to fill in both stores

* Privacy policy: https://gomgom51.github.io/Rocket-to-planet/privacy.html
* Support / contact URL (Apple requires one): the GitHub page of the project,
  https://github.com/gomgom51/Rocket-to-planet, or a simple page with the
  contact e-mail.
* Contact e-mail (both stores, shown publicly): the address written in
  `web/privacy.html`.

## Graphics

| Asset | Size | File |
|---|---|---|
| Play icon | 512 × 512 PNG | `store/google-play/icon-512.png` |
| Play feature graphic | 1024 × 500 | `store/google-play/feature-graphic.png` (FR), `feature-graphic-en.png` (EN) |
| Play phone screenshots | 2 to 8, 9:16 or up to 2:1, ≥ 1080 px recommended | to take on a phone (see RELEASE.md) |
| Apple app icon | 1024 × 1024 | built into the app (`ios/…/AppIcon.appiconset`) |
| Apple iPhone screenshots | 1 to 10 at 1320 × 2868 (6.9") or 1284 × 2778 (6.5") | to take in the simulator or on an iPhone (see RELEASE.md) |

`python3 tools/make_store_icons.py` regenerates the icons and feature graphics.
