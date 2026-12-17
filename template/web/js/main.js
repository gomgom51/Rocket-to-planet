// The game: screens, settings panel, and the round itself.
//
// Everything above "THE SAMPLE GAME" is shared by every game made from the
// template (home, settings, Yes/No questions read aloud, confirm before
// leaving, Android back button). Replace the sample game with your own.

import { settings, saveSettings, loadData, saveData } from './settings.js';
import { t, setLanguage, LANG } from './i18n.js';
import { initParentLock } from './parentlock.js';
import { GAME } from './config.js';
import { speak, stopSpeaking } from './voice.js';
import { sfx, unlockAudio, applyVolume, suspendAudio, resumeAudio } from './sound.js';
import { countdown } from './countdown.js';
import { $, wait, pick, newFlow, cancelFlow, guard, Cancelled } from './util.js';

// ---------------------------------------------------------------------------
// Screens
// ---------------------------------------------------------------------------
let screen = 'home';
function show(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === name));
  screen = name;
  document.body.dataset.screen = name;
}

function goHome() {
  cancelFlow();
  stopSpeaking();
  hideDialog();
  $('confirm').classList.remove('active');
  show('home');
}

function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.add('show');
}
function hideBanner() { $('banner').classList.remove('show'); }

// ---------------------------------------------------------------------------
// Yes / No question, read aloud. Never a time limit: it waits for the child.
// ---------------------------------------------------------------------------
let lastQuestion = '';
let answerFn = null;

/** Shows `question` with Yes / No buttons; resolves with 'yes' or 'no'. */
function ask(question) {
  lastQuestion = question;
  const d = $('dialog');
  d.classList.remove('feedback');
  $('dialog-text').textContent = question;
  d.classList.add('show');
  speak(question, { silentWait: false });
  return new Promise((resolve) => { answerFn = resolve; });
}

function answer(value) {
  if (!answerFn) return;
  unlockAudio();
  const fn = answerFn;
  answerFn = null;
  stopSpeaking();
  fn(value);
}

/** Shows and says a sentence in the question box (no buttons). */
async function say(text) {
  lastQuestion = text;
  const d = $('dialog');
  d.classList.add('feedback', 'show');
  $('dialog-text').textContent = text;
  await speak(text);
}

function hideDialog() {
  $('dialog').classList.remove('show');
  answerFn = null;
}

// ---------------------------------------------------------------------------
// Stars
// ---------------------------------------------------------------------------
let stars = loadData('stars', 0);
function giveStars(n) {
  stars += n;
  saveData('stars', stars);
  const el = $('star-count');
  el.querySelector('span').textContent = String(stars);
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

// ===========================================================================
// THE SAMPLE GAME: "Is it red?" with coloured circles. Replace this part.
// ===========================================================================
const COLORS = {
  red: '#ff5a5a',
  blue: '#4a8bff',
  yellow: '#ffd23f',
  green: '#3ccf7a',
};
const QUESTIONS_PER_ROUND = 5;

async function playRound() {
  const id = newFlow();
  let won = 0;
  try {
    show('game');
    $('star-count').querySelector('span').textContent = String(stars);
    $('shape').classList.remove('show');

    banner(t('ready'));
    await speak(t('ready')); guard(id);
    hideBanner();
    await countdown(id, { from: settings.countdown }); guard(id);

    const ids = Object.keys(COLORS);
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      const shown = pick(ids);
      // half of the questions are "yes", half are "no"
      const asked = Math.random() < 0.5 ? shown : pick(ids.filter((c) => c !== shown));
      const shape = $('shape');
      shape.style.backgroundColor = COLORS[shown];
      shape.classList.add('show');
      await wait(0.5); guard(id);

      // No failure: a wrong answer is gently corrected, and the game goes on.
      const ans = await ask(t('question', t('colors')[asked])); guard(id);
      const right = (ans === 'yes') === (asked === shown);
      if (right) {
        sfx.good();
        giveStars(1);
        won++;
        await say(t('good', settings.name)); guard(id);
      } else {
        sfx.gentle();
        await say(t('gentle', t('colors')[shown])); guard(id);
      }
      hideDialog();
      shape.classList.remove('show');
      await wait(0.6); guard(id);
    }

    // Victory
    show('victory');
    sfx.victory();
    $('v-title').textContent = t('victoryTitle', settings.name);
    $('v-line').textContent = t('victoryLine', won);
    await speak(`${t('victoryTitle', settings.name)} ${t('victoryLine', won)}`); guard(id);
  } catch (e) {
    if (!(e instanceof Cancelled)) throw e;
  }
}
// ===========================================================================

// ---------------------------------------------------------------------------
// Parent settings
// ---------------------------------------------------------------------------
function openSettings() {
  $('set-name').value = settings.name;
  $('set-voice').checked = settings.voice;
  $('set-sound').checked = settings.sound;
  $('set-volume').value = String(settings.volume);
  document.querySelectorAll('#settings .seg').forEach((seg) => {
    const v = String(settings[seg.dataset.key]);
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  });
  parentLock.refresh();
  $('settings').classList.add('active');
}

function closeSettings() {
  settings.name = $('set-name').value.trim().slice(0, 20);
  settings.voice = $('set-voice').checked;
  settings.sound = $('set-sound').checked;
  settings.volume = parseFloat($('set-volume').value);
  saveSettings();
  applyVolume();
  $('settings').classList.remove('active');
}

document.querySelectorAll('#settings .seg').forEach((seg) => {
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const key = seg.dataset.key;
    const v = b.dataset.v;
    if (key === 'lang') setLanguage(v);
    else settings[key] = /^\d+(\.\d+)?$/.test(v) ? Number(v) : v;
    sfx.select();
    seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  });
});
$('set-volume').addEventListener('input', () => { settings.volume = parseFloat($('set-volume').value); applyVolume(); });
$('set-sound').addEventListener('change', () => { settings.sound = $('set-sound').checked; applyVolume(); });

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------
// Browsers only allow sound after a first touch: resume audio on any touch.
document.addEventListener('pointerdown', () => unlockAudio(), { passive: true });

$('play').addEventListener('click', () => { sfx.tap(); playRound(); });
$('again').addEventListener('click', () => { sfx.tap(); stopSpeaking(); playRound(); });
$('to-home').addEventListener('click', () => { sfx.tap(); goHome(); });
$('settings-btn').addEventListener('click', () => parentLock.gate(openSettings));
$('settings-close').addEventListener('click', closeSettings);
$('yes').addEventListener('click', () => answer('yes'));
$('no').addEventListener('click', () => answer('no'));
$('repeat').addEventListener('click', () => speak(lastQuestion, { silentWait: false }));
$('quit').addEventListener('click', () => $('confirm').classList.add('active'));
$('confirm-yes').addEventListener('click', goHome);
$('confirm-no').addEventListener('click', () => $('confirm').classList.remove('active'));

// ---------------------------------------------------------------------------
// Android app: back button and pause/resume (called by MainActivity.java)
// ---------------------------------------------------------------------------
// Returns true when the game handled the back button, false to quit the app.
window.handleBack = () => {
  if (parentLock.closeKeypad()) return true;
  if ($('settings').classList.contains('active')) { closeSettings(); return true; }
  if ($('confirm').classList.contains('active')) { $('confirm').classList.remove('active'); return true; }
  if (screen === 'game') { $('confirm').classList.add('active'); return true; }
  if (screen !== 'home') { goHome(); return true; }
  return false;
};
window.onAppPause = () => { stopSpeaking(); suspendAudio(); };
window.onAppResume = () => { resumeAudio(); };

// Start: put the texts in the right language.
setLanguage(settings.lang);
// Parent code on the settings, and screen pinning on Android (parentlock.js)
const parentLock = initParentLock({ t, storeKey: GAME.id, section: document.querySelector('.settings-panel'), before: document.querySelector('.settings-panel .credits') });
show('home');
console.info(`Game ready (${LANG})`);
