// English sentences. Same keys as the French texts in ../data.js: anything
// missing here falls back to French. They are read aloud by the phone's voice,
// so keep them short and simple.

import { oneOf } from '../util.js';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
// "a, b and c"
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);

const EARTH_FACT = 'Earth is our home. It is the only planet where we know there are plants, animals and people!';

export default {
  planets: {
    mercury: {
      name: 'Mercury',
      hint: 'Mercury is very small and gray, with lots of craters.',
      fact: 'Mercury is the planet closest to the Sun.',
      facts: [
        'Mercury goes around the Sun very fast: a year there lasts only 88 days.',
        'In the daytime, it is very hot on Mercury. At night, it is very, very cold.',
        'Mercury has no moon.',
      ],
    },
    venus: {
      name: 'Venus',
      hint: 'Venus is all yellow, hidden under its clouds.',
      fact: 'Venus is the hottest planet. It is even hotter than an oven!',
      facts: [
        'Venus spins backwards, the other way from Earth.',
        'On Venus, a day lasts longer than a year!',
        'Venus is the brightest planet in our sky, in the evening and in the morning.',
      ],
    },
    sun: {
      name: 'the Sun', short: 'Sun',
      hint: 'The Sun is huge, and it shines very brightly.',
      fact: 'The Sun is a star: it is the star closest to us. It is so big that a million Earths could fit inside!',
    },
    earth: {
      name: 'Earth', short: 'Earth',
      hint: 'Earth is blue and green, with white clouds.',
      fact: EARTH_FACT,
    },
    mars: {
      name: 'Mars',
      hint: 'Mars is the red planet.',
      fact: 'Mars is red because its ground is covered in rust-colored dust.',
    },
    jupiter: {
      name: 'Jupiter',
      hint: 'Jupiter is the biggest one, with stripes and a great red spot.',
      fact: 'Jupiter is the biggest planet. All the other planets could fit inside it!',
      label: 'the great red spot',
    },
    saturn: {
      name: 'Saturn',
      hint: 'Saturn has beautiful rings.',
      fact: 'Saturn’s rings are made of pieces of ice and rock.',
    },
    uranus: {
      name: 'Uranus',
      hint: 'Uranus is all blue-green and very pale.',
      fact: 'Uranus spins lying on its side, like a rolling wheel.',
      facts: [
        'Uranus has twenty-eight moons.',
        'Uranus is very cold: it is an ice giant.',
        'Uranus has rings too, but they are very thin.',
      ],
    },
    neptune: {
      name: 'Neptune',
      hint: 'Neptune is a very deep blue.',
      fact: 'Neptune is the planet farthest from the Sun. Very strong winds blow there!',
      label: 'the dark spot',
    },
    moon: {
      name: 'the Moon', short: 'Moon',
      hint: 'The Moon is gray, with big dark patches and lots of craters.',
      fact: 'The Moon goes around Earth. Astronauts have walked on it!',
    },
    europa: {
      name: 'Europa',
      hint: 'Europa is an icy moon, very light with brown lines.',
      fact: 'Europa is a moon of Jupiter. Under its ice, there may be a big ocean!',
      facts: [
        'Europa is a little smaller than our Moon.',
        'Its ice is all cracked, like an eggshell.',
        'Under Europa’s ice, there is probably an ocean of salty water.',
      ],
    },
    titan: {
      name: 'Titan',
      hint: 'Titan is an all-orange moon, hidden in fog.',
      fact: 'Titan is Saturn’s biggest moon. It has lakes and rivers!',
      facts: [
        'Titan is bigger than the planet Mercury!',
        'On Titan, it rains, but not water: it rains methane.',
        'A little probe called Huygens landed on Titan.',
      ],
    },
    pluto: {
      name: 'Pluto',
      hint: 'Pluto is small, with a big light-colored heart.',
      fact: 'Pluto is a dwarf planet, very far away and very cold. It has a big heart made of ice!',
      label: 'the big heart',
    },
    io: {
      name: 'Io',
      hint: 'Io is an all yellow and orange moon, covered in volcanoes.',
      fact: 'Io is a moon of Jupiter. It has more volcanoes than anywhere else in the solar system!',
      facts: [
        'Io’s volcanoes shoot sulfur very high into space.',
        'Io is yellow and orange because of sulfur. It looks like a pizza!',
        'Io is about as big as our Moon.',
      ],
    },
    ganymede: {
      name: 'Ganymede',
      hint: 'Ganymede is a big gray and brown moon, with light patches.',
      fact: 'Ganymede is the biggest moon in the solar system. It is even bigger than the planet Mercury!',
      facts: [
        'Ganymede goes around Jupiter.',
        'Under Ganymede’s ice, there is probably a hidden ocean.',
        'Ganymede has a magnetic field, like Earth. It is the only moon that has one.',
      ],
    },
    callisto: {
      name: 'Callisto',
      hint: 'Callisto is a dark moon, covered in little light craters.',
      fact: 'Callisto is a moon of Jupiter. It has more craters than almost anywhere else!',
      facts: [
        'Callisto is almost as big as the planet Mercury.',
        'Callisto’s surface is very old: it has hardly changed for billions of years.',
        'Of Jupiter’s four big moons, Callisto is the farthest from Jupiter.',
      ],
    },
    enceladus: {
      name: 'Enceladus',
      hint: 'Enceladus is a small, all white moon that shines very brightly.',
      fact: 'Enceladus is a small moon of Saturn. It shoots jets of icy water into space!',
      facts: [
        'Enceladus is all white: it is one of the brightest things in the solar system.',
        'The jets of Enceladus make one of Saturn’s rings.',
        'Enceladus is so small it would fit inside Great Britain!',
      ],
    },
    triton: {
      name: 'Triton',
      hint: 'Triton is a very pale moon, pink and green, and very cold.',
      fact: 'Triton is Neptune’s biggest moon. It goes around backwards, the other way from Neptune!',
      facts: [
        'Triton is one of the coldest places in the solar system.',
        'On Triton, geysers shoot out black dust.',
        'The Voyager 2 probe took pictures of Triton.',
      ],
    },
    charon: {
      name: 'Charon',
      hint: 'Charon is a gray moon, with a dark red pole.',
      fact: 'Charon is Pluto’s biggest moon. It is about half as big as Pluto!',
      facts: [
        'Pluto and Charon turn together, like two friends dancing hand in hand.',
        'Charon always shows the same side to Pluto.',
        'The New Horizons probe flew past Charon in 2015.',
      ],
    },
    comet: {
      name: 'the comet', short: 'Comet',
      hint: 'The comet has a long, shining tail.',
      fact: 'A comet is a big ball of ice and dust. Near the Sun, it grows a long tail!',
      facts: [
        'A comet’s tail always points away from the Sun.',
        'A comet’s tail can be millions of kilometers long!',
        'Halley’s Comet comes back near Earth every seventy-six years.',
      ],
    },
  },

  numbers: NUMBERS,

  // yes/no questions in front of a planet
  features: {
    rings: { q: 'Does it have big rings?', isYes: 'It has big rings.', isNo: 'It doesn’t have big rings.' },
    red: { q: 'Is it red?', isYes: 'It is all red.', isNo: 'It isn’t red.' },
    biggest: { q: 'Is it the biggest planet?', isYes: 'It’s the biggest of all!', isNo: 'It isn’t the biggest.' },
    deepblue: { q: 'Is it dark blue?', isYes: 'It is dark blue.', isNo: 'It isn’t dark blue.' },
    yellow: { q: 'Is it all yellow?', isYes: 'It is all yellow.', isNo: 'It isn’t all yellow.' },
    craters: { q: 'Is it gray, with craters?', isYes: 'It is gray, with lots of craters.', isNo: 'It isn’t gray.' },
    stripes: { q: 'Does it have stripes?', isYes: 'It has beautiful stripes.', isNo: 'It doesn’t have stripes.' },
    paleblue: { q: 'Is it pale blue-green?', isYes: 'It is pale blue-green.', isNo: 'It isn’t blue-green.' },
    orange: { q: 'Is it all orange?', isYes: 'It is all orange.', isNo: 'It isn’t orange.' },
    heart: { q: 'Does it have a big light heart?', isYes: 'It has a big light heart.', isNo: 'It doesn’t have a heart.' },
    tail: { q: 'Does it have a long tail?', isYes: 'It has a long tail.', isNo: 'It doesn’t have a tail.' },
  },

  // picture quizzes from the onboard computer
  quizzes: {
    rings: 'Which one has big rings?',
    red: 'Find the red planet!',
    biggest: 'Which one is the biggest?',
    smallest: 'Which one is the smallest?',
    earth: 'Find Earth, our home!',
    yellow: 'Which one is hidden under yellow clouds?',
    deepblue: 'Which one is dark blue?',
    target: (t) => `Find ${t.name}!`,
  },

  colors: {
    white: 'White', beige: 'Beige', silver: 'Silver', gold: 'Gold', yellow: 'Yellow',
    orange: 'Orange', red: 'Red', pink: 'Pink', lilac: 'Light purple', purple: 'Purple',
    lightblue: 'Light blue', turquoise: 'Turquoise', blue: 'Blue', navy: 'Navy blue',
    lightgreen: 'Light green', green: 'Green', black: 'Black',
  },

  rockets: {
    classic: 'Classic rocket', boosters: 'Big launcher', shuttle: 'Space shuttle', moon: 'Moon rocket', steel: 'Steel rocket',
    shield: 'Sun shield',
  },

  decors: {
    classic: 'Classic', none: 'Plain', stars: 'Stars', hearts: 'Hearts',
    dots: 'Dots', planets: 'Planets', rainbow: 'Rainbow', flames: 'Flames',
  },

  text: {
    title: 'Journey to the Planets',
    choose: 'Where shall we go?',
    chosen: (p) => `${cap(p.name)}!`,
    go: (p) => `Destination: ${p.name}! Off to the launch pad.`,
    countdownStart: 'Get ready for liftoff!',
    liftoff: 'Liftoff!',
    space: () => pick(['We are in space!', 'Here we are, in space!']),
    approach: () => pick(['A planet ahead!', 'Look, a planet!', 'Oh, a planet!']),
    approachBody: (p) => (p.kind === 'comet' ? 'Oh, look! What is that?' : p.kind === 'star' ? 'Oh, look! It’s so bright!' : p.kind === 'moon' ? 'Look, a moon!' : null),

    // classic question
    question: (target) => `Is it ${target.name}?`,
    goodNo: (p, t) => `${pick(['Well done', 'Good eye', 'Great'])}! It’s not ${t.name}. It’s ${p.name}! Let’s keep going.`,
    wrongYes: (p, t) => `Hmm, look carefully… It’s not ${t.name}, it’s ${p.name}! ${t.hint} Let’s keep going!`,
    goodYes: (t, name) => `${pick(['Well done', 'Awesome', 'Great'])}${name ? ', ' + name : ''}! Yes, it’s ${t.name}!`,
    wrongNo: (t) => `Look carefully… It really is ${t.name}! ${t.hint}`,

    // feature question ("does it have rings?")
    featureIntro: 'Look carefully.',
    featureGood: () => pick(['Well done!', 'Yes, good eye!', 'Great!']),
    featureWrong: 'Look carefully…',
    featureReveal: (p, t) => (p.id === t.id
      ? `It’s ${p.name}, our destination!`
      : `It’s ${p.name}. It’s not ${t.name}, let’s keep going!`),

    arrive: (t) => `We are arriving in orbit around ${t.name}!`,
    victoryTitle: (name) => (name ? `Well done, ${name}!` : 'Well done!'),
    victoryLine: (t) => `You traveled from Earth all the way to ${t.name}!`,
    victorySpeech: (t, name) =>
      `Well done${name ? ', ' + name : ''}! Mission accomplished! You traveled from Earth all the way to ${t.name}. ${t.fact}`,

    // encounters during the trip
    starsIntro: 'Shooting stars! Tap them to catch them!',
    starsEnd: (n) => (n > 1 ? `You caught ${NUMBERS[n] || n} stars!` : n === 1 ? 'You caught a star!' : 'They were fast! Let’s keep going.'),
    comet: 'Oh! A comet! Look at its long shining tail.',
    station: 'A space station! Astronauts live inside. Wave hello to them!',
    stationReply: 'The astronauts wave back: hello, and have a good trip!',
    ship: 'A friendly spaceship is coming to say hello! Tap it!',
    shipTap: () => pick(['It does a twirl!', 'It’s happy!', 'Yippee!']),
    quizIntro: 'A little riddle from the onboard computer!',
    quizGood: (p) => `Well done! It’s ${p.name}!`,
    quizWrong: (p) => `No, that one is ${p.name}. Try again!`,

    // the asteroid belt (on the way to Jupiter and beyond)
    beltIntro: 'Here is the asteroid belt! Thousands of rocks, between Mars and Jupiter.',
    beltHow: 'Slide your finger to steer the rocket, and catch the crystals!',
    beltBump: 'Boing! The shield protects the rocket.',
    beltEnd: oneOf(
      'Well done, pilot! We crossed the asteroid belt!',
      'Well done! In real life, asteroids are very far from each other.',
      'Well done! The biggest thing in the belt is called Ceres: it is a dwarf planet.',
    ),

    // small games on the way
    singIntro: 'Singing stars! Listen carefully to their music.',
    singTurn: oneOf('Your turn! Tap the stars.', 'Now you play!', 'And now, it’s your turn!'),
    singAgain: oneOf('Listen one more time.', 'Let’s listen again together.', 'Listen, I’ll show you.'),
    singTouch: (color) => `Tap the ${color} star!`,
    singColors: ['red', 'yellow', 'green', 'blue'],
    singGood: oneOf('Well done! One more.', 'Great! Listen to the next one.', 'What lovely music! Let’s go on.'),
    singEnd: 'Well done, what a beautiful concert in space!',
    linesIntro: 'A constellation! Tap the stars in order: one, two, three…',
    linesNext: (n) => `Find star number ${NUMBERS[n]}!`,
    linesEnd: {
      dipper: 'Well done! It’s the Big Dipper. It is part of the Great Bear!',
      cassiopeia: 'Well done! It’s Cassiopeia. It looks like a zigzag!',
      dolphin: 'Well done! It’s the Dolphin. It is jumping in the sky!',
    },
    crewIntro: 'Astronauts are floating in space! Tap them to bring them into the rocket.',
    crewIdle: oneOf('There are still astronauts to bring back!', 'Tap an astronaut!'),
    crewEnd: (n) => `Well done! You brought back ${NUMBERS[n]} astronauts. They say thank you!`,
    satIntro: 'This satellite is broken! Some pieces are missing.',
    shapes: { star: 'the star', heart: 'the heart', circle: 'the circle', square: 'the square', triangle: 'the triangle' },
    satFind: (s) => `Find ${s}!`,
    satWrong: (s, goal) => `That is ${s}. Look for ${goal}!`,
    satGood: oneOf('Well done!', 'Yes, that’s it!', 'Perfect!', 'Great!'),
    satEnd: 'The satellite is fixed! It can send messages to Earth again.',

    // around the Sun
    sunHot: 'Phew, it’s very hot here! Open the Sun shield!',
    shieldButton: 'Shield!',
    shieldOpen: 'Well done! The shield opens like a parasol. Behind it, the rocket stays nice and cool.',
    sunTurn: 'And now, let’s fly around the Sun!',
    sunLoop: {
      find: 'Look, a big glowing loop! Tap it!',
      fact: 'It’s a loop of burning hot gas. It is bigger than Earth!',
    },
    sunSpot: {
      find: 'Can you see the dark spot on the Sun? Tap it!',
      fact: 'It’s a sunspot. It is a little less hot than the rest, so it looks dark.',
    },
    sunComet: {
      find: 'A comet is passing near the Sun! Tap it!',
      fact: 'Well done! Its tail always points away from the Sun.',
    },
    sunEarth: {
      find: 'And over there, that little blue dot… Tap it!',
      fact: 'It’s Earth, our home! It looks tiny from here.',
    },
    sunDone: 'Well done! You flew all the way around the Sun!',
    sunEyes: 'And remember: in real life, never look at the Sun with your eyes. It is too bright!',

    // coming back to Earth
    homeAsk: 'And now, would you like to go back to Earth?',
    homeGo: (p) => `Goodbye, ${p.short || p.name}! We are going home.`,
    homeSeen: 'Oh, look! A planet!',
    airIntro: 'We are coming into Earth’s sky! The air gets hot and glows around the rocket.',
    chuteIntro: 'Open the parachutes!',
    chuteButton: 'Parachutes!',
    chuteOpen: 'Well done! The parachutes are open. We are going down very gently.',
    seaSoon: 'Look, the sea! We are going to land on the water.',
    splash: 'Splash! We are back on Earth!',
    boat: 'A boat is coming to pick us up! Wave hello!',
    boatReply: 'Hello! Welcome home!',
    homeTitle: (name) => (name ? `Welcome back, ${name}!` : 'Welcome back!'),
    homeLine: (t) => `From Earth to ${t.name}, and back again!`,
    homeSpeech: (t, name) => `Welcome back to Earth${name ? ', ' + name : ''}! What a great trip! From Earth to ${t.name}, and back home. ${EARTH_FACT}`,

    // arrival activities
    roverIntro: 'We are on Mars! Help the robot pick up the rocks. Tap a rock!',
    roverEnd: 'Well done! The robot picked up all the rocks!',
    ringsIntro: 'We are flying through Saturn’s rings! Catch the ice crystals!',
    ringsEnd: 'Well done! You caught all the ice crystals!',
    flagIntro: 'We are on the Moon! Tap the ground to plant your flag.',
    flagDone: 'Great! Now tap the astronaut to make them jump!',
    jump: () => pick(['Hop!', 'Yippee!', 'Boing!']),
    flagEnd: 'On the Moon, you can jump very high, because you are so light!',
    spotIntro: (label) => `Can you find ${label}? Tap it!`,
    spotHint: (label) => `Look carefully… ${cap(label)} is somewhere here.`,
    spotFound: (label) => `Well done! You found ${label}!`,
    factsIntro: 'Tap it to discover its secrets!',
    photo: 'Take a souvenir photo! Tap the camera.',
    photoDone: 'Click! The photo is in your logbook.',

    // progression
    unlocked: 'New destinations! Now you can go to the Moon, to Europa, to Titan, to Pluto, and to a comet!',
    newDecor: (names) => `${names.length > 1 ? 'New patterns' : 'New pattern'} for your rocket: ${list(names)}! Go and look in “My rocket”.`,
    newDecorTitle: (n) => (n > 1 ? 'New patterns!' : 'New pattern!'),
    unlockTitle: 'New destinations!',
    moonsUnlocked: 'New moons to visit! Io, Ganymede and Callisto around Jupiter, Enceladus around Saturn, Triton around Neptune, and Charon around Pluto!',
    moonsUnlockTitle: 'New moons!',

    // menus
    bonusTitle: 'Bonus destinations',
    moonsTitle: 'Moons',
    lockedMoons: (n) => `${n} more bonus destination${n > 1 ? 's' : ''} to visit to discover new moons!`,
    lockedGrid: (n) => `${n} more planet${n > 1 ? 's' : ''} to visit for surprises!`,
    carnetSpeech: (n) => `Your logbook! You have ${n} star${n === 1 ? '' : 's'}.`,
    garageSpeech: 'Choose your rocket!',
    paintSpeech: 'Decorate your rocket!',

    // rockets and Sun shield, bought with the stars earned
    shopItem: (r) => `${r.name}! Price: ${r.price} stars.`,
    shopShield: (r) => `${r.name}! With it, your rocket can fly around the Sun. Price: ${r.price} stars.`,
    shopBuy: (n) => `Buy: ${n}`,
    shopMissing: (n) => `${n} more`,
    shopMissingSpeech: (n) => `You need ${n} more star${n === 1 ? '' : 's'}. Keep traveling to earn them!`,
    shopBought: oneOf('Well done! It’s yours!', 'Great! Here is your new rocket!', 'There you go, a new rocket for you!'),
    shopShieldBought: 'Well done! Your rocket has its shield. Now you can fly around the Sun!',
    shopMine: 'This is your rocket!',
    shopShieldMine: 'Your rocket is ready for the Sun!',
    shieldReadyTitle: 'Enough stars!',
    shieldReady: 'You have enough stars to buy the Sun shield! Go and look in “My rocket”.',
    sunLocked: 'The Sun is burning hot! To go there, your rocket needs a Sun shield.',
    notYet: 'not yet',
    lockedStamp: 'Visit the 7 planets to discover new destinations!',
    noPhotos: 'Take souvenir photos when you arrive on the planets!',
    decorLocked: (n) => `Earn ${n} more star${n === 1 ? '' : 's'} to get this pattern. Keep traveling!`,
    nameOnRocket: (name) => `${name} on the rocket`,
    loadError: 'Oops, loading failed. Close and reopen the game.',

    // reminders and counting during the activities
    roverIdle: 'Tap a shiny rock!',
    ringsIdle: 'Tap the shiny crystals!',
    flagIdle: 'Tap the ground to plant your flag!',
    jumpIdle: 'Tap the astronaut to make them jump!',
    count: (n) => `${NUMBERS[n] || n}!`,
    wave: '👋 Hello!',
  },

  // Texts written in index.html (elements with data-i18n attributes).
  ui: {
    title: 'Journey to the Planets',
    homeTitle: 'Journey<br>to the planets',
    play: 'Play',
    myRocket: 'My rocket',
    myCarnet: 'My logbook',
    myCarnetTitle: 'My logbook',
    settings: 'Settings',
    back: 'Back',
    home: 'Home',
    takePhoto: 'Take a photo',
    repeat: 'Repeat',
    choose: 'Where shall we go?',
    go: 'Let’s go!',
    yes: 'Yes',
    no: 'No',
    again: 'Replay',
    goBack: 'Back to Earth',
    stamps: 'My stamps',
    photos: 'My photos',
    tabRockets: 'Rockets',
    tabPaint: 'Colors',
    seeShield: 'See the shield',
    later: 'Later',
    color: 'Color',
    fins: 'Fins',
    decor: 'Pattern',
    great: 'Great!',
    settingsTitle: 'Settings (parents)',
    childName: 'Child’s first name',
    optional: '(optional)',
    voice: 'A voice reads the texts aloud',
    sounds: 'Sounds',
    music: 'Music',
    volume: 'Volume',
    countdown: 'Countdown',
    stops: 'Planets to pass before the right one',
    random: 'Random',
    hint: 'Help: show the picture of the planet to find',
    credits: 'Credits',
    credits1: 'Planet textures: Solar System Scope (solarsystemscope.com), CC BY 4.0 license, based on NASA data. Earth: NASA Earth Observatory, Blue Marble Next Generation (public domain). Moon: NASA Scientific Visualization Studio. Europa: USGS Astrogeology / NASA/JPL (public domain). Titan: NASA/JPL-Caltech/Space Science Institute. Pluto: NASA/JHUAPL/SwRI. Io, Ganymede, Callisto: USGS Astrogeology / NASA/JPL (public domain). Enceladus: NASA/JPL-Caltech/Space Science Institute/LPI. Triton: NASA/JPL-Caltech/LPI. Charon: NASA/JHUAPL/SwRI/LPI, USGS Astrogeology. Venus, Saturn’s rings, comet, Milky Way: generated by the game.',
    credits2: 'Music made with Suno. Liftoff sound: “Seamless rocket booster roar &amp; crackle”, freesound_community (Pixabay).',
    credits3: '3D engine: three.js (MIT license). Font: Nunito (SIL Open Font License).',
    privacy: 'Privacy',
    privacy1: 'This game collects no data: no account, no ads, no purchases (rockets are bought with stars earned by playing, never with real money), no analytics. The first name, stars, stamps and souvenir photos stay only on this device and are erased by uninstalling the game. The voice is the device’s own; the microphone and camera are never used.',
    privacy2: 'Full policy: gomgom51.github.io/Rocket-to-planet/privacy.html',
    confirm: 'Go back to the home screen?',
    rotate: 'Turn your phone upright to play',
  },
};
