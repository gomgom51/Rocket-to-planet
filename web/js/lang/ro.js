// Romanian sentences. Same keys as the French texts in ../data.js: anything
// missing here falls back to French. They are read aloud by the phone's voice,
// so keep them short and simple.
//
// Grammar notes: `name` is the form used alone or as a subject ("Luna",
// "cometa", "Pământul"); after a preposition (la, pe, spre) Romanian drops
// the article, so sentences such as "am ajuns la …" use `to(p)` instead.
// Descriptions refer to "planeta" (feminine) so adjectives stay feminine.

import { oneOf } from '../util.js';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// counting aloud (countdown, rocks): unu, doi, trei…
const NUMBERS = ['zero', 'unu', 'doi', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă', 'zece'];
// "două stele": feminine numbers before a feminine noun
const NUM_F = ['zero', 'o', 'două', 'trei', 'patru', 'cinci', 'șase', 'șapte', 'opt', 'nouă', 'zece'];
// Romanian adds "de" from 20 on: "20 de stele", but "19 stele", "101 stele".
const de = (n) => (n % 100 >= 20 || (n >= 100 && n % 100 === 0) ? ' de' : '');
const stars = (n) => (n === 1 ? 'o stea' : `${NUM_F[n] || n}${de(n)} stele`);
// form after a preposition
const TO = { earth: 'Pământ', moon: 'Lună', comet: 'cometă', sun: 'Soare' };
const to = (p) => TO[p.id] || p.name;
// "a, b și c"
const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} și ${names[names.length - 1]}` : names[0]);

const EARTH_FACT = 'Pământul este casa noastră. Este singura planetă unde știm că există plante, animale și oameni!';

export default {
  planets: {
    mercury: {
      name: 'Mercur',
      hint: 'Mercur este o planetă mică și gri, cu multe cratere.',
      fact: 'Mercur este planeta cea mai apropiată de Soare.',
      facts: [
        'Mercur se învârte foarte repede în jurul Soarelui: acolo, un an durează doar 88 de zile.',
        'Ziua, pe Mercur este foarte cald. Noaptea este foarte, foarte frig.',
        'Mercur nu are nicio lună.',
      ],
    },
    venus: {
      name: 'Venus',
      hint: 'Venus este o planetă galbenă, ascunsă sub nori.',
      fact: 'Venus este cea mai fierbinte planetă. Este mai fierbinte chiar decât un cuptor!',
      facts: [
        'Venus se rotește invers, în sens opus față de Pământ.',
        'Pe Venus, o zi durează mai mult decât un an!',
        'Venus este cea mai strălucitoare planetă de pe cerul nostru, seara și dimineața.',
      ],
    },
    sun: {
      name: 'Soarele', short: 'Soarele',
      hint: 'Soarele este uriaș și strălucește foarte tare.',
      fact: 'Soarele este o stea: este steaua cea mai apropiată de noi. Este atât de mare, încât ar încăpea în el un milion de Pământuri!',
    },
    earth: {
      name: 'Pământul', short: 'Pământul',
      hint: 'Pământul este albastru și verde, cu nori albi.',
      fact: EARTH_FACT,
    },
    mars: {
      name: 'Marte',
      hint: 'Marte este planeta roșie.',
      fact: 'Planeta Marte este roșie pentru că solul ei este acoperit de un praf de culoarea ruginii.',
    },
    jupiter: {
      name: 'Jupiter',
      hint: 'Jupiter este cea mai mare planetă, cu dungi și o mare pată roșie.',
      fact: 'Jupiter este cea mai mare planetă. Toate celelalte planete ar încăpea în ea!',
      label: 'marea pată roșie',
    },
    saturn: {
      name: 'Saturn',
      hint: 'Saturn are inele frumoase.',
      fact: 'Inelele lui Saturn sunt făcute din bucăți de gheață și de piatră.',
    },
    uranus: {
      name: 'Uranus',
      hint: 'Uranus este o planetă albastru-verzuie, foarte palidă.',
      fact: 'Uranus se rotește culcat pe o parte, ca o roată care se rostogolește.',
      facts: [
        'Uranus are douăzeci și opt de luni.',
        'Pe Uranus este foarte frig: este un gigant de gheață.',
        'Și Uranus are inele, dar sunt foarte subțiri.',
      ],
    },
    neptune: {
      name: 'Neptun',
      hint: 'Neptun este o planetă de un albastru foarte închis.',
      fact: 'Neptun este planeta cea mai îndepărtată de Soare. Acolo bat vânturi foarte puternice!',
      label: 'pata întunecată',
    },
    moon: {
      name: 'Luna', short: 'Luna',
      hint: 'Luna este gri, cu pete mari și întunecate și multe cratere.',
      fact: 'Luna se învârte în jurul Pământului. Astronauții au mers pe ea!',
    },
    europa: {
      name: 'Europa',
      hint: 'Europa este o lună de gheață, foarte deschisă la culoare, cu linii maronii.',
      fact: 'Europa este o lună a lui Jupiter. Sub gheața ei s-ar putea afla un ocean mare!',
      facts: [
        'Europa este puțin mai mică decât Luna noastră.',
        'Gheața ei este plină de crăpături, ca o coajă de ou.',
        'Sub gheața Europei se află probabil un ocean de apă sărată.',
      ],
    },
    titan: {
      name: 'Titan',
      hint: 'Titan este o lună portocalie, ascunsă în ceață.',
      fact: 'Titan este cea mai mare lună a lui Saturn. Are lacuri și râuri!',
      facts: [
        'Titan este mai mare decât planeta Mercur!',
        'Pe Titan plouă, dar nu cu apă: plouă cu metan.',
        'O mică sondă numită Huygens a aterizat pe Titan.',
      ],
    },
    pluto: {
      name: 'Pluto',
      hint: 'Pluto este o planetă pitică, cu o inimă mare, deschisă la culoare.',
      fact: 'Pluto este o planetă pitică, foarte îndepărtată și foarte rece. Are o inimă mare, făcută din gheață!',
      label: 'inima cea mare',
    },
    io: {
      name: 'Io',
      hint: 'Io este o lună galbenă și portocalie, plină de vulcani.',
      fact: 'Io este o lună a lui Jupiter. Are mai mulți vulcani decât orice alt loc din sistemul solar!',
      facts: [
        'Vulcanii de pe Io aruncă sulf foarte sus, în spațiu.',
        'Io este galbenă și portocalie din cauza sulfului. Seamănă cu o pizza!',
        'Io este cam cât Luna noastră de mare.',
      ],
    },
    ganymede: {
      name: 'Ganimede',
      hint: 'Ganimede este o lună mare, gri și maro, cu pete deschise la culoare.',
      fact: 'Ganimede este cea mai mare lună din sistemul solar. Este mai mare chiar decât planeta Mercur!',
      facts: [
        'Ganimede se învârte în jurul lui Jupiter.',
        'Sub gheața lui Ganimede se ascunde probabil un ocean.',
        'Ganimede are un câmp magnetic, ca Pământul. Este singura lună care are unul.',
      ],
    },
    callisto: {
      name: 'Callisto',
      hint: 'Callisto este o lună întunecată, plină de mici cratere deschise la culoare.',
      fact: 'Callisto este o lună a lui Jupiter. Are mai multe cratere decât aproape orice alt loc!',
      facts: [
        'Callisto este aproape cât planeta Mercur de mare.',
        'Suprafața lui Callisto este foarte veche: aproape nu s-a schimbat de miliarde de ani.',
        'Dintre cele patru luni mari ale lui Jupiter, Callisto este cea mai îndepărtată de Jupiter.',
      ],
    },
    enceladus: {
      name: 'Enceladus',
      hint: 'Enceladus este o lună mică, toată albă, care strălucește foarte tare.',
      fact: 'Enceladus este o lună mică a lui Saturn. Aruncă jeturi de apă înghețată în spațiu!',
      facts: [
        'Enceladus este toată albă: este unul dintre cele mai strălucitoare lucruri din sistemul solar.',
        'Jeturile lui Enceladus formează unul dintre inelele lui Saturn.',
        'Enceladus este atât de mică încât ar încăpea în România!',
      ],
    },
    triton: {
      name: 'Triton',
      hint: 'Triton este o lună foarte palidă, roz și verde, și foarte rece.',
      fact: 'Triton este cea mai mare lună a lui Neptun. Se învârte invers, în sens opus față de Neptun!',
      facts: [
        'Triton este unul dintre cele mai reci locuri din sistemul solar.',
        'Pe Triton, gheizerele aruncă praf negru.',
        'Sonda Voyager 2 a făcut fotografii cu Triton.',
      ],
    },
    charon: {
      name: 'Charon',
      hint: 'Charon este o lună gri, cu un pol roșu închis.',
      fact: 'Charon este cea mai mare lună a lui Pluto. Este cam pe jumătate cât Pluto de mare!',
      facts: [
        'Pluto și Charon se învârt împreună, ca doi prieteni care dansează ținându-se de mână.',
        'Charon arată mereu aceeași față spre Pluto.',
        'Sonda New Horizons a trecut pe lângă Charon în 2015.',
      ],
    },
    comet: {
      name: 'cometa', short: 'Cometa',
      hint: 'Cometa are o coadă lungă și strălucitoare.',
      fact: 'O cometă este o minge mare de gheață și praf. Lângă Soare, îi crește o coadă lungă!',
      facts: [
        'Coada unei comete este întotdeauna îndreptată în partea opusă Soarelui.',
        'Coada unei comete poate avea milioane de kilometri!',
        'Cometa Halley se întoarce lângă Pământ o dată la șaptezeci și șase de ani.',
      ],
    },
  },

  numbers: NUMBERS,

  // yes/no questions in front of a planet ("planeta": feminine)
  features: {
    rings: { q: 'Are inele mari?', isYes: 'Are inele mari.', isNo: 'Nu are inele mari.' },
    red: { q: 'Este roșie?', isYes: 'Este toată roșie.', isNo: 'Nu este roșie.' },
    biggest: { q: 'Este cea mai mare planetă?', isYes: 'Este cea mai mare dintre toate!', isNo: 'Nu este cea mai mare.' },
    deepblue: { q: 'Este de un albastru închis?', isYes: 'Este de un albastru închis.', isNo: 'Nu este de un albastru închis.' },
    yellow: { q: 'Este toată galbenă?', isYes: 'Este toată galbenă.', isNo: 'Nu este toată galbenă.' },
    craters: { q: 'Este gri, cu cratere?', isYes: 'Este gri, cu multe cratere.', isNo: 'Nu este gri.' },
    stripes: { q: 'Are dungi?', isYes: 'Are dungi frumoase.', isNo: 'Nu are dungi.' },
    paleblue: { q: 'Este de un albastru-verzui pal?', isYes: 'Este de un albastru-verzui pal.', isNo: 'Nu este de un albastru-verzui.' },
    orange: { q: 'Este toată portocalie?', isYes: 'Este toată portocalie.', isNo: 'Nu este portocalie.' },
    heart: { q: 'Are o inimă mare, deschisă la culoare?', isYes: 'Are o inimă mare, deschisă la culoare.', isNo: 'Nu are nicio inimă.' },
    tail: { q: 'Are o coadă lungă?', isYes: 'Are o coadă lungă.', isNo: 'Nu are coadă.' },
  },

  // picture quizzes from the onboard computer
  quizzes: {
    rings: 'Care are inele mari?',
    red: 'Găsește planeta roșie!',
    biggest: 'Care este cea mai mare?',
    smallest: 'Care este cea mai mică?',
    earth: 'Găsește Pământul, casa noastră!',
    yellow: 'Care este ascunsă sub nori galbeni?',
    deepblue: 'Care este de un albastru închis?',
    target: (t) => `Găsește ${t.name}!`,
  },

  colors: {
    white: 'Alb', beige: 'Bej', silver: 'Argintiu', gold: 'Auriu', yellow: 'Galben',
    orange: 'Portocaliu', red: 'Roșu', pink: 'Roz', lilac: 'Mov deschis', purple: 'Mov',
    lightblue: 'Albastru deschis', turquoise: 'Turcoaz', blue: 'Albastru', navy: 'Bleumarin',
    lightgreen: 'Verde deschis', green: 'Verde', black: 'Negru',
  },

  rockets: {
    classic: 'Racheta clasică', boosters: 'Racheta mare', shuttle: 'Naveta spațială', moon: 'Racheta lunară', steel: 'Racheta de oțel',
    shield: 'Scutul solar',
  },

  decors: {
    classic: 'Clasic', none: 'Simplu', stars: 'Stele', hearts: 'Inimi',
    dots: 'Buline', planets: 'Planete', rainbow: 'Curcubeu', flames: 'Flăcări',
  },

  text: {
    title: 'Călătorie spre planete',
    choose: 'Unde mergem?',
    chosen: (p) => `${cap(p.name)}!`,
    go: (p) => `Destinația: ${p.name}! Mergem la rampa de lansare.`,
    countdownStart: 'Pregătește-te de decolare!',
    liftoff: 'Decolare!',
    space: () => pick(['Suntem în spațiu!', 'Iată-ne în spațiu!']),
    approach: () => pick(['O planetă în față!', 'Uite, o planetă!', 'Oh, o planetă!']),
    approachBody: (p) => (p.kind === 'comet' ? 'Oh, uite! Ce este asta?' : p.kind === 'star' ? 'Oh, uite! Ce tare strălucește!' : p.kind === 'moon' ? 'Uite, o lună!' : null),

    // classic question
    question: (target) => `Este ${target.name}?`,
    goodNo: (p, t) => `${pick(['Bravo', 'Ai ochi buni', 'Super'])}! Nu este ${t.name}. Este ${p.name}! Mergem mai departe.`,
    wrongYes: (p, t) => `Hmm, uită-te bine… Nu este ${t.name}, este ${p.name}! ${t.hint} Mergem mai departe!`,
    goodYes: (t, name) => `${pick(['Bravo', 'Grozav', 'Super'])}${name ? ', ' + name : ''}! Da, este ${t.name}!`,
    wrongNo: (t) => `Uită-te bine… Chiar este ${t.name}! ${t.hint}`,

    // feature question ("are inele?")
    featureIntro: 'Uită-te bine.',
    featureGood: () => pick(['Bravo!', 'Da, ai ochi buni!', 'Super!']),
    featureWrong: 'Uită-te bine…',
    featureReveal: (p, t) => (p.id === t.id
      ? `Este ${p.name}, destinația noastră!`
      : `Este ${p.name}. Nu este ${t.name}, mergem mai departe!`),

    arrive: (t) => `Intrăm pe orbită! Am ajuns la ${to(t)}!`,
    victoryTitle: (name) => (name ? `Bravo, ${name}!` : 'Bravo!'),
    victoryLine: (t) => `Ai călătorit de pe Pământ până la ${to(t)}!`,
    victorySpeech: (t, name) =>
      `Bravo${name ? ', ' + name : ''}! Misiune îndeplinită! Ai călătorit de pe Pământ până la ${to(t)}. ${t.fact}`,

    // encounters during the trip
    starsIntro: 'Stele căzătoare! Atinge-le ca să le prinzi!',
    starsEnd: (n) => (n > 0 ? `Ai prins ${stars(n)}!` : 'Au fost rapide! Mergem mai departe.'),
    comet: 'Oh! O cometă! Uite ce coadă lungă și strălucitoare are.',
    station: 'O stație spațială! Înăuntru locuiesc astronauți. Fă-le cu mâna!',
    stationReply: 'Astronauții îți fac și ei cu mâna: salut, și drum bun!',
    ship: 'O navă spațială prietenoasă vine să te salute! Atinge-o!',
    shipTap: () => pick(['Face o piruetă!', 'Este fericită!', 'Iupii!']),
    quizIntro: 'O mică ghicitoare de la computerul de bord!',
    quizGood: (p) => `Bravo! Este ${p.name}!`,
    quizWrong: (p) => `Nu, aceasta este ${p.name}. Mai încearcă!`,

    // the asteroid belt (on the way to Jupiter and beyond)
    beltIntro: 'Iată centura de asteroizi! Sunt mii de pietre, între Marte și Jupiter.',
    beltHow: 'Mișcă degetul pe ecran ca să conduci racheta și prinde cristalele!',
    beltBump: 'Boing! Scutul protejează racheta.',
    beltEnd: oneOf(
      'Bravo, pilot! Am traversat centura de asteroizi!',
      'Bravo! În realitate, asteroizii sunt foarte departe unii de alții.',
      'Bravo! Cel mai mare corp din centură se numește Ceres: este o planetă pitică.',
    ),

    // small games on the way
    singIntro: 'Stele care cântă! Ascultă bine muzica lor.',
    singTurn: oneOf('E rândul tău! Atinge stelele.', 'Acum cânți tu!', 'Și acum, e rândul tău!'),
    singAgain: oneOf('Mai ascultă o dată.', 'Hai să ascultăm din nou împreună.', 'Ascultă, îți arăt eu.'),
    singTouch: (color) => `Atinge steaua ${color}!`,
    singColors: ['roșie', 'galbenă', 'verde', 'albastră'],
    singGood: oneOf('Bravo! Încă o dată.', 'Super! Ascultă ce urmează.', 'Ce muzică frumoasă! Mergem mai departe.'),
    singEnd: 'Bravo, ce concert frumos în spațiu!',
    linesIntro: 'O constelație! Atinge stelele în ordine: unu, doi, trei…',
    linesNext: (n) => `Caută steaua numărul ${NUMBERS[n]}!`,
    linesEnd: {
      dipper: 'Bravo! Este Carul Mare. Face parte din Ursa Mare!',
      cassiopeia: 'Bravo! Este Cassiopeia. Parcă este un zigzag!',
      dolphin: 'Bravo! Este Delfinul. Sare pe cer!',
    },
    crewIntro: 'Niște astronauți plutesc în spațiu! Atinge-i ca să urce în rachetă.',
    crewIdle: oneOf('Mai sunt astronauți de adus în rachetă!', 'Atinge un astronaut!'),
    crewEnd: (n) => `Bravo! Ai adus ${NUMBERS[n]} astronauți în rachetă. Ei îți spun mulțumesc!`,
    satIntro: 'Acest satelit este stricat! Îi lipsesc câteva piese.',
    shapes: { star: 'steaua', heart: 'inima', circle: 'cercul', square: 'pătratul', triangle: 'triunghiul' },
    satFind: (s) => `Găsește ${s}!`,
    satWrong: (s, goal) => `Aici este ${s}. Caută ${goal}!`,
    satGood: oneOf('Bravo!', 'Da, așa este!', 'Perfect!', 'Super!'),
    satEnd: 'Satelitul este reparat! Poate trimite din nou mesaje spre Pământ.',

    // around the Sun
    sunHot: 'Uf, ce cald este aici! Deschide scutul solar!',
    shieldButton: 'Scutul!',
    shieldOpen: 'Bravo! Scutul se deschide ca o umbrelă de soare. În spatele lui, racheta stă la răcoare.',
    sunTurn: 'Și acum, facem înconjurul Soarelui!',
    sunLoop: {
      find: 'Uite, o buclă mare care strălucește! Atinge-o!',
      fact: 'Este o buclă de gaz fierbinte. Este mai mare decât Pământul!',
    },
    sunSpot: {
      find: 'Vezi pata întunecată de pe Soare? Atinge-o!',
      fact: 'Este o pată solară. Este puțin mai rece decât restul, de aceea pare întunecată.',
    },
    sunComet: {
      find: 'O cometă trece pe lângă Soare! Atinge-o!',
      fact: 'Bravo! Coada ei este mereu îndreptată în partea opusă Soarelui.',
    },
    sunEarth: {
      find: 'Și acolo, departe, un punct mic și albastru… Atinge-l!',
      fact: 'Este Pământul, casa noastră! De aici se vede foarte mic.',
    },
    sunDone: 'Bravo! Ai făcut înconjurul Soarelui!',
    sunEyes: 'Și ține minte: în realitate, nu ne uităm niciodată direct la Soare. Strălucește prea tare!',

    // coming back to Earth
    homeAsk: 'Și acum, vrei să ne întoarcem pe Pământ?',
    homeGo: (p) => `La revedere, ${p.id === 'sun' ? 'Soare' : p.name}! Mergem acasă.`,
    homeSeen: 'Oh, uite! O planetă!',
    airIntro: 'Intrăm în atmosfera Pământului! Aerul se încălzește și strălucește în jurul rachetei.',
    chuteIntro: 'Deschide parașutele!',
    chuteButton: 'Parașutele!',
    chuteOpen: 'Bravo! Parașutele sunt deschise. Coborâm încet-încet.',
    seaSoon: 'Uite marea! O să ne așezăm pe apă.',
    splash: 'Pleosc! Ne-am întors pe Pământ!',
    boat: 'Un vapor vine să ne ia! Fă-i cu mâna!',
    boatReply: 'Salut! Bine ai venit acasă!',
    homeTitle: (name) => (name ? `Bine ai revenit, ${name}!` : 'Bine ai revenit!'),
    homeLine: (t) => `De pe Pământ până la ${to(t)} și înapoi!`,
    homeSpeech: (t, name) => `Bine ai revenit pe Pământ${name ? ', ' + name : ''}! Ce călătorie frumoasă! De pe Pământ până la ${to(t)} și înapoi acasă. ${EARTH_FACT}`,

    // arrival activities
    roverIntro: 'Suntem pe Marte! Ajută robotul să adune pietrele. Atinge o piatră!',
    roverEnd: 'Bravo! Robotul a adunat toate pietrele!',
    ringsIntro: 'Zburăm printre inelele lui Saturn! Prinde cristalele de gheață!',
    ringsEnd: 'Bravo! Ai prins toate cristalele de gheață!',
    flagIntro: 'Suntem pe Lună! Atinge solul ca să-ți înfigi steagul.',
    flagDone: 'Super! Acum atinge astronautul ca să sară!',
    jump: () => pick(['Hop!', 'Iupii!', 'Boing!']),
    flagEnd: 'Pe Lună poți sări foarte sus, pentru că acolo totul este mult mai ușor!',
    spotIntro: (label) => `Poți găsi ${label}? Atinge-o!`,
    spotHint: (label) => `Uită-te bine… ${cap(label)} este pe aici, undeva.`,
    spotFound: (label) => `Bravo! Ai găsit ${label}!`,
    factsIntro: 'Atinge-o ca să-i descoperi secretele!',
    photo: 'Fă o fotografie de amintire! Atinge aparatul foto.',
    photoDone: 'Clic! Fotografia este în jurnalul tău de bord.',

    // progression
    unlocked: 'Destinații noi! Acum poți merge pe Lună, pe Europa, pe Titan, pe Pluto și la o cometă!',
    newDecor: (names) => `${names.length > 1 ? 'Modele noi' : 'Model nou'} pentru racheta ta: ${list(names)}! Uită-te la „Racheta mea”.`,
    newDecorTitle: (n) => (n > 1 ? 'Modele noi!' : 'Model nou!'),
    unlockTitle: 'Destinații noi!',
    moonsUnlocked: 'Luni noi de vizitat! Io, Ganimede și Callisto în jurul lui Jupiter, Enceladus în jurul lui Saturn, Triton în jurul lui Neptun și Charon în jurul lui Pluto!',
    moonsUnlockTitle: 'Luni noi!',

    // menus
    bonusTitle: 'Destinații bonus',
    moonsTitle: 'Lunile',
    lockedMoons: (n) => (n === 1
      ? 'Încă o destinație bonus de vizitat ca să descoperi luni noi!'
      : `Încă ${n}${de(n)} destinații bonus de vizitat ca să descoperi luni noi!`),
    lockedGrid: (n) => (n === 1
      ? 'Încă o planetă de vizitat pentru surprize!'
      : `Încă ${n}${de(n)} planete de vizitat pentru surprize!`),
    carnetSpeech: (n) => (n > 0 ? `Jurnalul tău de bord! Ai ${stars(n)}.` : 'Jurnalul tău de bord! Încă nu ai nicio stea.'),
    garageSpeech: 'Alege-ți racheta!',
    paintSpeech: 'Decorează-ți racheta!',

    // rockets and Sun shield, bought with the stars earned
    shopItem: (r) => `${r.name}! Preț: ${stars(r.price)}.`,
    shopShield: (r) => `${r.name}! Cu el, racheta ta poate face înconjurul Soarelui. Preț: ${stars(r.price)}.`,
    shopBuy: (n) => `Cumpără: ${n}`,
    shopMissing: (n) => `Încă ${n}`,
    shopMissingSpeech: (n) => `Mai ai nevoie de ${stars(n)}. Mai călătorește ca să le câștigi!`,
    shopBought: oneOf('Bravo! Este a ta!', 'Super! Iată racheta ta nouă!', 'Gata, ai o rachetă nouă!'),
    shopShieldBought: 'Bravo! Racheta ta are acum un scut. Poți face înconjurul Soarelui!',
    shopMine: 'Aceasta este racheta ta!',
    shopShieldMine: 'Racheta ta este pregătită pentru Soare!',
    shieldReadyTitle: 'Ai destule stele!',
    shieldReady: 'Ai destule stele ca să cumperi scutul solar! Uită-te la „Racheta mea”.',
    sunLocked: 'Soarele este fierbinte! Ca să ajungă acolo, racheta ta are nevoie de un scut solar.',
    notYet: 'încă nu',
    lockedStamp: 'Vizitează cele 7 planete ca să descoperi destinații noi!',
    noPhotos: 'Fă fotografii de amintire când ajungi pe planete!',
    decorLocked: (n) => `Mai ai nevoie de ${stars(n)} pentru acest model. Mai călătorește!`,
    nameOnRocket: (name) => `${name} pe rachetă`,
    loadError: 'Hopa, încărcarea a eșuat. Închide jocul și deschide-l din nou.',

    // reminders and counting during the activities
    roverIdle: 'Atinge o piatră strălucitoare!',
    ringsIdle: 'Atinge cristalele strălucitoare!',
    flagIdle: 'Atinge solul ca să-ți înfigi steagul!',
    jumpIdle: 'Atinge astronautul ca să sară!',
    count: (n) => `${NUMBERS[n] || n}!`,
    wave: '👋 Salut!',
  },

  // Texts written in index.html (elements with data-i18n attributes).
  ui: {
    title: 'Călătorie spre planete',
    homeTitle: 'Călătorie<br>spre planete',
    play: 'Joacă',
    myRocket: 'Racheta mea',
    myCarnet: 'Jurnalul meu',
    myCarnetTitle: 'Jurnalul meu de bord',
    settings: 'Setări',
    back: 'Înapoi',
    home: 'Acasă',
    takePhoto: 'Fă o fotografie',
    repeat: 'Repetă',
    choose: 'Unde mergem?',
    go: 'Hai!',
    yes: 'Da',
    no: 'Nu',
    again: 'Din nou',
    goBack: 'Înapoi pe Pământ',
    stamps: 'Ștampilele mele',
    photos: 'Fotografiile mele',
    tabRockets: 'Rachete',
    tabPaint: 'Culori',
    seeShield: 'Vezi scutul',
    later: 'Mai târziu',
    color: 'Culoare',
    fins: 'Aripioare',
    decor: 'Model',
    great: 'Super!',
    settingsTitle: 'Setări (părinți)',
    childName: 'Prenumele copilului',
    optional: '(opțional)',
    voice: 'O voce citește textele',
    sounds: 'Sunete',
    music: 'Muzică',
    volume: 'Volum',
    countdown: 'Numărătoare inversă',
    stops: 'Planete de trecut înainte de cea bună',
    random: 'La întâmplare',
    hint: 'Ajutor: arată imaginea planetei căutate',
    credits: 'Credite',
    credits1: 'Texturile planetelor: Solar System Scope (solarsystemscope.com), licență CC BY 4.0, pe baza datelor NASA. Pământul: NASA Earth Observatory, Blue Marble Next Generation (domeniu public). Luna: NASA Scientific Visualization Studio. Europa: USGS Astrogeology / NASA/JPL (domeniu public). Titan: NASA/JPL-Caltech/Space Science Institute. Pluto: NASA/JHUAPL/SwRI. Io, Ganimede, Callisto: USGS Astrogeology / NASA/JPL (domeniu public). Enceladus: NASA/JPL-Caltech/Space Science Institute/LPI. Triton: NASA/JPL-Caltech/LPI. Charon: NASA/JHUAPL/SwRI/LPI, USGS Astrogeology. Venus, inelele lui Saturn, cometa, Calea Lactee: generate de joc.',
    credits2: 'Muzică creată cu Suno. Sunetul decolării: „Seamless rocket booster roar &amp; crackle”, freesound_community (Pixabay).',
    credits3: 'Motor 3D: three.js (licență MIT). Font: Nunito (SIL Open Font License).',
    privacy: 'Confidențialitate',
    privacy1: 'Acest joc nu colectează nicio dată: fără cont, fără reclame, fără cumpărături (rachetele se iau cu stelele câștigate în joc, niciodată cu bani adevărați), fără statistici. Prenumele, stelele, ștampilele și fotografiile de amintire rămân doar pe acest dispozitiv și se șterg la dezinstalarea jocului. Vocea este cea a dispozitivului; microfonul și camera nu sunt folosite niciodată.',
    privacy2: 'Politica completă: gomgom51.github.io/Rocket-to-planet/privacy.html',
    confirm: 'Te întorci la ecranul de start?',
    rotate: 'Ține telefonul drept ca să joci',
  },
};
