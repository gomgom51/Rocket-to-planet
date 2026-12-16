# Publishing on Google Play and the App Store

This checklist covers what the repository cannot do by itself: the steps that
need your developer accounts, your keys and your phone. Everything that could
be prepared in code is already here:

* Android app targets **Android 16 (API 36)**, which Google Play requires for
  new apps and updates since 31 August 2026, and builds a signed **App Bundle
  (.aab)** with `.github/workflows/play-store.yml`.
* An **iPhone app** in `ios/` (same game, same voice, offline), built by
  `.github/workflows/ios.yml` with Xcode 26 (required by Apple since 28 April
  2026) and sent to TestFlight from GitHub, so **no Mac is needed**.
* Store icons, feature graphics and splash screens (`tools/make_store_icons.py`).
* A privacy policy for children's apps: `web/privacy.html`, published at
  https://gomgom51.github.io/Rocket-to-planet/privacy.html, and summarised in
  the game's parent settings (⚙ → Confidentialité / Privacy).
* All store texts and form answers: [store/listing.md](store/listing.md).

Legend: 👤 needs you (account, payment, phone), 🤖 done by a GitHub workflow.

---

## 0. Before both stores

- [ ] 👤 Put a contact e-mail in `web/privacy.html` (two places: `[ADRESSE
      E-MAIL DE CONTACT À AJOUTER]` and `[CONTACT EMAIL TO ADD]`). Both stores
      show it publicly, so a dedicated address is a good idea.
- [ ] 👤 Turn on GitHub Pages once if it is not on yet (Settings → Pages →
      Source: **GitHub Actions**), merge, then check that the privacy page opens.
- [ ] 👤 Decide the developer name shown in the stores (your name, or an
      organisation). An organisation account needs a D-U-N-S number (free, takes
      a few days to a few weeks) for both stores.
- [ ] 👤 Play the game from start to finish on a phone in French and in English,
      with the phone's sound off and on, and once on a tablet (tablets may show
      the game in landscape on Android 16).
- [ ] 👤 Take the screenshots (see section 3).

## 1. Google Play

### Account (once)

- [ ] 👤 Create a Google Play developer account at
      https://play.google.com/console/signup (25 USD once, identity check with an
      ID document). Choose **personal** or **organisation**.
- [ ] 👤 **Personal accounts created after November 2023** must run a **closed
      test with at least 12 testers for 14 days in a row** before they can
      publish to production. Plan for it: family, friends, other parents
      (each tester needs a Google account and must opt in from a link).

### Upload key (once)

Google Play keeps the real signing key ("Play App Signing"); you keep an
**upload key** to prove that new versions come from you.

- [ ] 👤 Create it (Java 17 installed, or any computer with Android Studio):
      ```bash
      keytool -genkeypair -v -keystore upload.jks -alias upload \
        -keyalg RSA -keysize 4096 -validity 10000
      ```
      Keep `upload.jks` and its passwords somewhere safe (password manager,
      backup). **Never commit it.**
- [ ] 👤 Add these repository secrets (GitHub → Settings → Secrets and variables
      → Actions → New repository secret):
      | Secret | Value |
      |---|---|
      | `PLAY_UPLOAD_KEYSTORE_BASE64` | output of `base64 -w0 upload.jks` (macOS: `base64 -i upload.jks`) |
      | `PLAY_UPLOAD_STORE_PASSWORD` | the keystore password |
      | `PLAY_UPLOAD_KEY_ALIAS` | `upload` |
      | `PLAY_UPLOAD_KEY_PASSWORD` | the key password (same as above unless you chose another) |

### Build and first upload

- [ ] 🤖 GitHub → Actions → **Google Play bundle** → Run workflow (version
      `3.0`). Download `FuseePlanetes-aab` from the run's page.
- [ ] 👤 Play Console → **Create app**: name "Fusée Planètes", default language
      French (add English later in *Store listing → Translations*), **Game** or
      **App** (Education), **Free**.
- [ ] 👤 *Test and release → Testing → Closed testing*: create a track, upload
      `FuseePlanetes.aab` (accept Play App Signing), add the 12+ testers' e-mails
      (or a Google Group), send them the opt-in link. Start the 14 days.
- [ ] 👤 Fill in *Policy → App content* with the answers of
      [store/listing.md](store/listing.md): privacy policy URL, ads (none),
      app access (no login), **target audience and content** (ages 5 and under,
      6–8), content rating (IARC questionnaire), **data safety** (no data
      collected), government app (no), financial features (none), health (no).
- [ ] 👤 *Grow → Store presence → Main store listing*: texts, icon
      (`store/google-play/icon-512.png`), feature graphic
      (`store/google-play/feature-graphic.png`), phone screenshots.
- [ ] 👤 After 14 days with 12 testers: *Dashboard → Apply for production*,
      answer the questions about the test, then create a production release
      (start with a staged rollout if you like). Review takes a few days;
      apps for children often get a longer review.

### Later versions

- [ ] 🤖 Run **Google Play bundle** again: the version code goes up by itself.
- [ ] Optional 🤖: create a Google Cloud service account with access to the app
      in Play Console (*Users and permissions*), and put its JSON key in the
      `PLAY_SERVICE_ACCOUNT_JSON` secret. The workflow will then send each
      bundle straight to the chosen track as a draft.

### Good to know

* The **family APK** (GitHub releases, `android.yml`) is still built with the
  debug key. Android will refuse to install the Play version over it (different
  signature): uninstall the family APK first. **Its stars and photos are lost**
  (they are not shared between the two). If you want to keep the family APK
  alongside, ask for a separate package name for it.
* Google is starting **developer verification for apps installed outside
  Google Play** (first countries from 30 September 2026, worldwide in 2027).
  Once you have a verified Play account, the family APK can be registered with
  the same identity.

## 2. Apple App Store

### Account (once)

- [ ] 👤 Join the Apple Developer Program: https://developer.apple.com/programs/enroll/
      (99 USD / year, needs an Apple Account with two-factor authentication).
      Enrolment can take from a few hours to a few days.
- [ ] 👤 App Store Connect → *Users and Access → Integrations → App Store
      Connect API* → generate a **Team key** with the **Admin** role (Admin is
      needed so GitHub can create the signing certificate itself). Download the
      `.p8` file (only possible once).
- [ ] 👤 Add these repository secrets:
      | Secret | Value |
      |---|---|
      | `APP_STORE_CONNECT_KEY_ID` | the key's ID (10 characters) |
      | `APP_STORE_CONNECT_ISSUER_ID` | the Issuer ID shown above the keys list |
      | `APP_STORE_CONNECT_KEY_P8` | the whole content of the `.p8` file |
      | `APPLE_TEAM_ID` | your Team ID (developer.apple.com → Account → Membership) |

### Create the app and send a build

- [ ] 👤 developer.apple.com → *Certificates, Identifiers & Profiles →
      Identifiers* → register the App ID **`fr.fusee.planetes`** (explicit, no
      capability needed). If someone already owns this id, pick another and
      change `PRODUCT_BUNDLE_IDENTIFIER` in `ios/project.yml`.
- [ ] 👤 App Store Connect → *Apps → +* → New App: iOS, name "Fusée Planètes",
      primary language French, bundle id `fr.fusee.planetes`, SKU
      `fusee-planetes`.
- [ ] 🤖 GitHub → Actions → **iOS app** → Run workflow with **testflight**
      ticked (version `3.0`). After ~15 minutes the build appears in App Store
      Connect → TestFlight.
- [ ] 👤 Install **TestFlight** on an iPhone, add yourself as an internal tester
      and play the whole game (voice, music, silent switch on and off, photos,
      settings kept after closing the app).

### Fill in and submit

- [ ] 👤 *App Information*: category Education (+ Games/Educational),
      **Kids category** with its age band, content rights (the app uses
      third-party textures under CC BY / public domain, credited in the game).
- [ ] 👤 *Age rating*: answer "None"/"No" everywhere → 4+.
- [ ] 👤 *App Privacy*: privacy policy URL, then **Data Not Collected**.
- [ ] 👤 *Version page*: subtitle, description, keywords, support URL,
      screenshots (iPhone 6.9"), select the TestFlight build, add an English
      localisation.
- [ ] 👤 *App Review Information*: contact details, no login needed. A useful
      note for the reviewer: "Educational game for young children. All content
      is bundled in the app; it works offline and collects no data. Voice uses
      the system text-to-speech."
- [ ] 👤 **Add for Review → Submit**. First reviews usually take 1–3 days. Kids
      category apps are checked carefully against guidelines 1.3 and 5.1.4.

### Later versions

- [ ] 🤖 Run **iOS app** with testflight ticked; the build number goes up by
      itself. Change the version field when you want a new store version.

## 3. Screenshots

Neither store accepts the README pictures (too small). The simplest way:

* **Android**: on a phone, play and take screenshots (power + volume down) of
  home, destination choice, question, activity, victory, logbook. Play accepts
  2 to 8 images; phones with very tall screens may need cropping to 2:1.
* **iPhone**: 1320 × 2868 (iPhone 16/17 Pro Max) or 1284 × 2778 images. Take
  them on such an iPhone from the TestFlight build, or in the browser version
  with the developer tools device size set to 440 × 956 at 3× zoom.

## 4. After publishing

- [ ] Keep `web/privacy.html` true: if a version ever adds an online feature,
      analytics, ads or a link out of the game, update the policy **and** the
      store forms first (Kids category and Families policy forbid most of these).
- [ ] Each year: Google raises the required target API level (usually every
      August) and Apple the required Xcode version (usually every April).
