// Countdown shown in big and said aloud: "5, 4, 3, 2, 1, c'est parti !"
//
// The fix from the rocket game: each number waits until the voice has
// finished saying it (2.5 s at most) before the next one. Slow voices (the
// online voices of Edge or Chrome on a computer start talking late) used to
// be cut by the next number, so the child heard "cinq… trois… un". Each
// number also stays on screen until the next one: no blink.
//
//   await countdown(id, { from: settings.countdown, onTick: (n) => { … } });
//
// `onTick(n)` is called for each number (n = 0 for the final word), to start
// an animation at a given number. Uses the #countdown element of index.html.

import { speak } from './voice.js';
import { sfx } from './sound.js';
import { t } from './i18n.js';
import { $, wait, guard } from './util.js';

function show(text, isWord) {
  const el = $('countdown');
  el.classList.remove('pop', 'word');
  void el.offsetWidth; // restart the animation
  el.textContent = text;
  if (isWord) el.classList.add('word');
  el.classList.add('pop');
}

export async function countdown(id, { from = 5, onTick = () => {}, lastWord = t('go') } = {}) {
  for (let n = from; n >= 1; n--) {
    show(String(n), false);
    sfx.tick(false);
    onTick(n);
    const said = Promise.race([speak(t('numbers')[n], { silentWait: false }), wait(2.5)]);
    // one second per number, a little more if the voice needs it
    await Promise.all([wait(1), said]);
    guard(id);
  }
  show(lastWord, true);
  sfx.tick(true);
  onTick(0);
  await speak(lastWord);
  guard(id);
  $('countdown').textContent = '';
}
