// Toutes les phrases du jeu en français (la langue de référence).
// Une phrase peut être une fonction quand elle contient un prénom, un nombre…
// Chaque clé doit aussi exister dans en.js (sinon le jeu affiche le français).
//
// Conseils d'écriture (syndrome de Williams, jeunes enfants) :
//  * des phrases courtes, qui se lisent bien à voix haute ;
//  * jamais « faux » ou « perdu » : on corrige avec douceur et on réessaie ;
//  * le prénom de l'enfant dans les félicitations.

const hi = (name) => (name ? ` ${name}` : '');

export default {
  // ---- écrans communs (index.html) ----
  homeTitle: 'Mon<br>Jeu',
  play: 'Jouer',
  back: 'Retour',
  home: 'Accueil',
  settings: 'Réglages',
  yes: 'Oui',
  no: 'Non',
  repeat: 'Répéter',
  confirm: 'Retourner à l’accueil ?',
  rotate: 'Tourne ton téléphone pour jouer',
  again: 'Rejouer',

  // ---- réglages pour les parents ----
  settingsTitle: 'Réglages (parents)',
  childName: 'Prénom de l’enfant',
  optional: '(facultatif)',
  voice: 'Voix qui lit les textes',
  sounds: 'Sons',
  volume: 'Volume',
  countdownSetting: 'Compte à rebours',
  credits: 'Crédits',
  credits1: 'Police : Nunito (SIL Open Font License).',

  // ---- compte à rebours ----
  numbers: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'],
  ready: 'Prêt ? On compte ensemble !',
  go: 'C’est parti !',

  // ---- le jeu d'exemple : les couleurs (à remplacer) ----
  colors: { red: 'rouge', blue: 'bleu', yellow: 'jaune', green: 'vert' },
  question: (color) => `Est-ce que c’est ${color} ?`,
  good: (name) => `Bravo${hi(name)} !`,
  gentle: (color) => `Regarde bien… c’est ${color} !`,
  victoryTitle: (name) => `Bravo${hi(name)} !`,
  victoryLine: (stars) => `Tu as gagné ${stars} étoile${stars > 1 ? 's' : ''} !`,

  // ---- verrouillage parental (parentlock.js) ----
  lockTitle: '🔒 Verrouillage parental',
  lockIntro: 'L’enfant reste dans le jeu : il ne peut pas ouvrir d’autres applications sans votre code.',
  lockCodeSet: 'Choisir un code parent',
  lockCodeChange: 'Changer le code parent',
  lockPinAtStart: 'Épingler le jeu à l’écran au démarrage',
  lockStateOn: 'Le jeu est épinglé à l’écran.',
  lockStateOff: 'Le jeu n’est pas épinglé.',
  lockPinNow: 'Épingler le jeu maintenant',
  lockUnpin: 'Libérer le téléphone',
  lockPhoneHelp: 'Une seule fois, dans les paramètres du téléphone : cherchez « Épinglage d’application » (Sécurité), activez-le, puis activez « Demander le code avant de retirer l’épinglage ». Sans cela, l’enfant peut sortir en maintenant les boutons Retour et Applications récentes.',
  lockOpenPhone: 'Ouvrir les paramètres du téléphone',
  lockIos: 'Sur iPhone ou iPad : Réglages › Accessibilité › Accès guidé. Puis, dans le jeu, appuyez 3 fois sur le bouton latéral.',
  gateTitle: 'Pour les parents',
  gateEnterCode: 'Entrez le code',
  gateNewCode: 'Choisissez un code à 4 chiffres',
  gateRepeat: 'Entrez le code une seconde fois',
  gateMismatch: 'Les codes ne sont pas pareils. Réessayez.',
  gateWrong: 'Code incorrect.',
  gateForgot: 'Code oublié',
  gateMath: (a, b) => `Combien font ${a} × ${b} ? (le code sera effacé)`,
  gateWrongMath: 'Ce n’est pas le bon résultat.',
  gateCancel: 'Annuler',
};
