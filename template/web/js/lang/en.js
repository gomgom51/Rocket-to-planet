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
};
