#!/usr/bin/env bash
# Creates a new educative game from this template.
#
#   ./template/new-game.sh ../memory-animaux \
#       --id fr.educatif.memoryanimaux --name-fr "Mémo des animaux" --name-en "Animal Memory"
#
# Optional: --colors 1c6b3a 04210f   inner and outer colour of the placeholder icon
#
# The new folder is ready to be pushed as a new GitHub repository: it builds
# the Android APK and the browser version by itself (see docs/TEMPLATE.md in it).
# Needs bash and perl (both come with macOS and Linux). keytool (Java) makes a
# signing key of its own for the game; python3 + Pillow make the icon colours.
set -euo pipefail

usage() {
  sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
}

TEMPLATE="$(cd "$(dirname "$0")" && pwd)"
DEST="" ; APP_ID="" ; NAME_FR="" ; NAME_EN="" ; COLORS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --id) APP_ID="$2"; shift 2 ;;
    --name-fr) NAME_FR="$2"; shift 2 ;;
    --name-en) NAME_EN="$2"; shift 2 ;;
    --colors) COLORS=("$2" "$3"); shift 3 ;;
    -h|--help) usage ;;
    -*) echo "Unknown option: $1"; usage ;;
    *) DEST="$1"; shift ;;
  esac
done

[ -n "$DEST" ] && [ -n "$APP_ID" ] && [ -n "$NAME_FR" ] || usage
[ -n "$NAME_EN" ] || NAME_EN="$NAME_FR"

# Android application id: lower case, at least two parts, e.g. fr.educatif.memory.
# It can never change once the app is installed on phones or on the Play Store.
if ! printf '%s' "$APP_ID" | grep -Eq '^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$'; then
  echo "--id must look like fr.educatif.memory (lower case letters, digits, dots)."
  exit 1
fi
for n in "$NAME_FR" "$NAME_EN"; do
  case "$n" in *[\&\<\>\"\\/]*) echo "Please leave & < > \" \\ / out of the game name."; exit 1 ;; esac
done
if [ -e "$DEST" ] && [ -n "$(ls -A "$DEST" 2>/dev/null)" ]; then
  echo "$DEST already exists and is not empty."
  exit 1
fi

# Straight apostrophes would end the JavaScript and Android strings: use ’.
NAME_FR="${NAME_FR//\'/’}"
NAME_EN="${NAME_EN//\'/’}"
# Short id for the saved data (last part of the app id) and APK file name.
SLUG="${APP_ID##*.}"
APK_NAME="$(printf '%s' "$NAME_FR" | perl -CS -MUnicode::Normalize -ne 'my $s = NFD($_); $s =~ s/\pM//g; print join "", map { ucfirst } grep { length } split /[^A-Za-z0-9]+/, $s')"
[ -n "$APK_NAME" ] || APK_NAME="$SLUG"

echo "Creating $DEST"
mkdir -p "$DEST"
# everything but this script and the template's own guide
(cd "$TEMPLATE" && tar cf - --exclude=./new-game.sh --exclude=./README.md --exclude='./android/.gradle' --exclude='./android/app/build' --exclude='./android/build' .) | (cd "$DEST" && tar xf -)
mkdir -p "$DEST/docs"
cp "$TEMPLATE/README.md" "$DEST/docs/TEMPLATE.md"

# Java package folder follows the application id.
JAVA="$DEST/android/app/src/main/java"
mkdir -p "$JAVA/$(printf '%s' "$APP_ID" | tr . /)"
mv "$JAVA/fr/educatif/modele/MainActivity.java" "$JAVA/$(printf '%s' "$APP_ID" | tr . /)/"
find "$JAVA" -type d -empty -delete

export APP_ID NAME_FR NAME_EN SLUG APK_NAME
find "$DEST/web" "$DEST/android" "$DEST/.github" -type f \
  \( -name '*.js' -o -name '*.html' -o -name '*.webmanifest' -o -name '*.xml' -o -name '*.gradle' -o -name '*.java' -o -name '*.yml' \) \
  -print0 | xargs -0 perl -CSD -MEncode -pi -e '
    BEGIN { our ($fr, $en) = map { decode_utf8($_) } @ENV{qw(NAME_FR NAME_EN)} }
    s/fr\.educatif\.modele/$ENV{APP_ID}/g;
    s/\QMon<br>Jeu\E/$fr/g;
    s/\QMy<br>Game\E/$en/g;
    s/\QMon Jeu\E/$fr/g;
    s/\QMy Game\E/$en/g;
    s/modele-jeu/$ENV{SLUG}/g;
    s/ModeleJeu/$ENV{APK_NAME}/g;
    s/APK_NAME: MonJeu/APK_NAME: $ENV{APK_NAME}/g;
  '

# A signing key of its own (kept in the repository, password "android").
if command -v keytool >/dev/null 2>&1; then
  rm -f "$DEST/android/app/game-debug.keystore"
  keytool -genkeypair -keystore "$DEST/android/app/game-debug.keystore" -storepass android -keypass android \
    -alias androiddebugkey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1 \
    && echo "New signing key: android/app/game-debug.keystore"
else
  echo "keytool not found (it comes with Java): the template's signing key is kept."
fi

if [ ${#COLORS[@]} -eq 2 ]; then
  if python3 -c 'import PIL' 2>/dev/null; then
    python3 "$DEST/tools/make_icons.py" --colors "${COLORS[0]}" "${COLORS[1]}"
  else
    echo "Pillow not found (pip install pillow): icon colours not changed."
  fi
fi

cat > "$DEST/README.md" <<EOF
# $NAME_FR

$NAME_EN – un jeu éducatif pour Android et navigateur, créé à partir du
modèle de [Rocket-to-planet](https://github.com/gomgom51/Rocket-to-planet).

* Essayer sur l'ordinateur : \`cd web && python3 -m http.server 8000\`, puis http://localhost:8000
* L'APK Android est fabriqué par GitHub Actions à chaque modification :
  \`https://github.com/<compte>/<dépôt>/releases/latest/download/$APK_NAME.apk\`
* Guide du modèle (voix, langues, réglages, publication) : [docs/TEMPLATE.md](docs/TEMPLATE.md)
EOF

cat <<EOF

Done. Next steps:
  1. Try it:   cd "$DEST/web" && python3 -m http.server 8000   (then open http://localhost:8000)
  2. Write the game in web/js/main.js and its sentences in web/js/lang/fr.js and en.js
  3. Put it on GitHub (new empty repository), from "$DEST":
       git init -b main && git add -A && git commit -m "$NAME_FR: first version"
       git remote add origin https://github.com/<account>/<repository>.git && git push -u origin main
     GitHub then builds $APK_NAME.apk (Releases page) at every change.
EOF
