// Every sentence of the game in English. Same keys as fr.js.

const hi = (name) => (name ? ` ${name}` : '');

export default {
  // ---- common screens (index.html) ----
  homeTitle: 'My<br>Game',
  play: 'Play',
  back: 'Back',
  home: 'Home',
  settings: 'Settings',
  yes: 'Yes',
  no: 'No',
  repeat: 'Repeat',
  confirm: 'Go back home?',
  rotate: 'Turn your phone to play',
  again: 'Play again',

  // ---- parent settings ----
  settingsTitle: 'Settings (parents)',
  childName: 'Child’s first name',
  optional: '(optional)',
  voice: 'Voice reads the texts',
  sounds: 'Sounds',
  volume: 'Volume',
  countdownSetting: 'Countdown',
  credits: 'Credits',
  credits1: 'Font: Nunito (SIL Open Font License).',

  // ---- countdown ----
  numbers: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  ready: 'Ready? Let’s count together!',
  go: 'Let’s go!',

  // ---- the sample game: colours (to replace) ----
  colors: { red: 'red', blue: 'blue', yellow: 'yellow', green: 'green' },
  question: (color) => `Is it ${color}?`,
  good: (name) => `Well done${hi(name)}!`,
  gentle: (color) => `Look closely… it’s ${color}!`,
  victoryTitle: (name) => `Well done${hi(name)}!`,
  victoryLine: (stars) => `You won ${stars} star${stars > 1 ? 's' : ''}!`,

  // ---- parent lock (parentlock.js) ----
  lockTitle: '🔒 Parent lock',
  lockIntro: 'Your child stays in the game: no other app can be opened without your code.',
  lockCodeSet: 'Choose a parent code',
  lockCodeChange: 'Change the parent code',
  lockPinAtStart: 'Pin the game to the screen when it starts',
  lockStateOn: 'The game is pinned to the screen.',
  lockStateOff: 'The game is not pinned.',
  lockPinNow: 'Pin the game now',
  lockUnpin: 'Unlock the phone',
  lockPhoneHelp: 'Once, in the phone’s settings: look for “App pinning” (Security), turn it on, then turn on “Ask for PIN before unpinning”. Without it, a child can leave by holding the Back and Recent apps buttons.',
  lockOpenPhone: 'Open the phone’s settings',
  lockIos: 'On iPhone or iPad: Settings › Accessibility › Guided Access. Then, in the game, press the side button 3 times.',
  gateTitle: 'For parents',
  gateEnterCode: 'Enter the code',
  gateNewCode: 'Choose a 4-digit code',
  gateRepeat: 'Enter the code once more',
  gateMismatch: 'The codes are not the same. Try again.',
  gateWrong: 'Wrong code.',
  gateForgot: 'Forgot the code',
  gateMath: (a, b) => `What is ${a} × ${b}? (the code will be erased)`,
  gateWrongMath: 'That is not the right answer.',
  gateCancel: 'Cancel',
};
