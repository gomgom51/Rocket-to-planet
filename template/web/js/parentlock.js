// Parent lock: keeps the child inside the game.
//
// * A parent code (4 digits) guards the settings and the "unpin" button.
//   Forgotten code: a multiplication only an adult can do clears it.
// * On Android (window.AndroidLock, see ParentLock.java) the game can pin
//   itself to the screen ("App pinning"): no home screen, no other app, no
//   notifications. With "Ask for PIN before unpinning" turned on in the
//   phone's settings, leaving the game also needs the phone's own PIN.
// * On iPhone/iPad the same thing is "Guided Access": the settings explain it.
//
// Self-contained (own markup and styles) so that every game can reuse it:
//
//   const lock = initParentLock({ t, storeKey: GAME.id, section: el, before: el });
//   settingsButton.onclick = () => lock.gate(openSettings);
//   lock.refresh();   // when the settings open
//
// Texts are read with t('lockXxx') / t('gateXxx'): see lang/ro.js.

const native = typeof window !== 'undefined' ? window.AndroidLock : undefined;

export function initParentLock({ t, storeKey, section, before = null }) {
  const KEY = `${storeKey}-parentlock-v1`;
  const state = load();
  injectStyles();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { code: '', pinAtStart: false, ...JSON.parse(raw) };
    } catch (e) { /* storage unavailable */ }
    return { code: '', pinAtStart: false };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  const pinState = () => {
    try { return native ? native.state() : 'none'; } catch (e) { return 'none'; }
  };
  const isPinned = () => pinState() !== 'none';

  // ---------------------------------------------------------------- keypad
  const gate = el('div', 'pl-modal');
  gate.innerHTML = `
    <div class="pl-panel">
      <div class="pl-title"></div>
      <div class="pl-msg"></div>
      <div class="pl-dots"></div>
      <div class="pl-keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-d="${d}">${d}</button>`).join('')}
        <button data-k="del" aria-label="⌫">⌫</button><button data-d="0">0</button><button data-k="ok" class="pl-ok">OK</button>
      </div>
      <div class="pl-foot">
        <button class="pl-link pl-forgot"></button>
        <button class="pl-link pl-cancel"></button>
      </div>
    </div>`;
  document.body.appendChild(gate);
  const $g = (s) => gate.querySelector(s);
  let entry = '';
  let ask = null; // { title, msg, len (fixed length or 0), check(value) → true | 'message', forgot, done }

  function openPad(a) {
    ask = a;
    entry = '';
    $g('.pl-title').textContent = a.title;
    $g('.pl-msg').textContent = a.msg || '';
    $g('.pl-msg').classList.remove('pl-err');
    $g('.pl-forgot').textContent = t('gateForgot');
    $g('.pl-forgot').style.visibility = a.forgot ? 'visible' : 'hidden';
    $g('.pl-cancel').textContent = t('gateCancel');
    $g('.pl-ok').style.visibility = a.len ? 'hidden' : 'visible';
    drawDots();
    gate.classList.add('pl-on');
  }
  function closePad() { gate.classList.remove('pl-on'); ask = null; }
  function drawDots() {
    $g('.pl-dots').textContent = ask && ask.len
      ? '●'.repeat(entry.length) + '○'.repeat(ask.len - entry.length)
      : (entry || ' ');
  }
  function submit() {
    const a = ask;
    const r = a.check(entry);
    if (r === true) { closePad(); a.done(entry); return; }
    entry = '';
    drawDots();
    $g('.pl-msg').textContent = r;
    $g('.pl-msg').classList.add('pl-err');
    gate.querySelector('.pl-panel').animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(0)' }],
      { duration: 260 });
  }
  gate.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !ask) return;
    if (b.dataset.d != null) {
      if (entry.length < (ask.len || 4)) entry += b.dataset.d;
      drawDots();
      if (ask.len && entry.length === ask.len) setTimeout(submit, 120);
    } else if (b.dataset.k === 'del') { entry = entry.slice(0, -1); drawDots(); } else if (b.dataset.k === 'ok') { if (entry) submit(); } else if (b.classList.contains('pl-forgot')) { forgot(ask.done); } else if (b.classList.contains('pl-cancel')) closePad();
  });

  // Asks for the parent code (when there is one), then runs onPass.
  function askCode(onPass) {
    if (!state.code) { onPass(); return; }
    openPad({
      title: t('gateTitle'), msg: t('gateEnterCode'), len: 4, forgot: true,
      check: (v) => (v === state.code ? true : t('gateWrong')),
      done: () => onPass(),
    });
  }

  // A multiplication a young child cannot do: clears the code.
  function forgot(onPass) {
    const a = 12 + Math.floor(Math.random() * 15);
    const b = 3 + Math.floor(Math.random() * 6);
    openPad({
      title: t('gateTitle'), msg: t('gateMath', a, b), len: 0, forgot: false,
      check: (v) => (Number(v) === a * b ? true : t('gateWrongMath')),
      done: () => { state.code = ''; save(); refresh(); onPass(); },
    });
  }

  function chooseCode(onDone) {
    openPad({
      title: t('gateTitle'), msg: t('gateNewCode'), len: 4, forgot: false,
      check: () => true,
      done: (first) => openPad({
        title: t('gateTitle'), msg: t('gateRepeat'), len: 4, forgot: false,
        check: (v) => (v === first ? true : t('gateMismatch')),
        done: (v) => { state.code = v; save(); refresh(); if (onDone) onDone(); },
      }),
    });
  }

  // ------------------------------------------------------ settings section
  const box = el('div', 'pl-box');
  box.innerHTML = `
    <div class="pl-head"></div>
    <p class="pl-intro"></p>
    <button class="pl-btn pl-code"></button>
    <div class="pl-android">
      <label class="pl-switch"><input type="checkbox" class="pl-auto"><span></span></label>
      <div class="pl-state"></div>
      <button class="pl-btn pl-pin"></button>
      <p class="pl-help"></p>
      <button class="pl-btn pl-sec pl-phone"></button>
    </div>
    <p class="pl-help pl-ios"></p>`;
  section.insertBefore(box, before);
  const $b = (s) => box.querySelector(s);
  if (!native) $b('.pl-android').style.display = 'none';
  else $b('.pl-ios').style.display = 'none';

  $b('.pl-code').addEventListener('click', () => chooseCode());
  $b('.pl-auto').addEventListener('change', (e) => {
    const on = e.target.checked;
    const apply = () => { state.pinAtStart = on; save(); refresh(); };
    if (on && !state.code) { e.target.checked = false; chooseCode(() => { e.target.checked = true; apply(); }); } else apply();
  });
  // Android shows its own confirmation: look at the state again a bit later.
  const later = () => { setTimeout(refresh, 400); setTimeout(refresh, 1500); setTimeout(refresh, 4000); };
  $b('.pl-pin').addEventListener('click', () => {
    if (!native) return;
    if (isPinned()) native.stop();
    else if (!state.code) chooseCode(() => { native.start(); later(); });
    else native.start();
    later();
  });
  $b('.pl-phone').addEventListener('click', () => native && native.openPhoneSettings());

  function refresh() {
    const pinned = isPinned();
    $b('.pl-head').textContent = t('lockTitle');
    $b('.pl-intro').textContent = t('lockIntro');
    $b('.pl-code').textContent = state.code ? t('lockCodeChange') : t('lockCodeSet');
    $b('.pl-auto').checked = !!state.pinAtStart;
    $b('.pl-switch span').textContent = t('lockPinAtStart');
    $b('.pl-state').textContent = pinned ? t('lockStateOn') : t('lockStateOff');
    $b('.pl-state').classList.toggle('pl-good', pinned);
    $b('.pl-pin').textContent = pinned ? t('lockUnpin') : t('lockPinNow');
    $b('.pl-help').textContent = t('lockPhoneHelp');
    $b('.pl-phone').textContent = t('lockOpenPhone');
    $b('.pl-phone').style.display = pinned ? 'none' : '';
    $b('.pl-ios').textContent = t('lockIos');
  }
  refresh();

  // Pin at start, when the parent asked for it.
  if (native && state.pinAtStart && state.code && !isPinned()) setTimeout(() => native.start(), 600);

  return {
    gate: askCode,
    refresh,
    isPinned,
    // true when the keypad was open and is now closed (back button)
    closeKeypad() { if (!gate.classList.contains('pl-on')) return false; closePad(); return true; },
  };
}

function el(tag, cls) {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
}

function injectStyles() {
  if (document.getElementById('pl-style')) return;
  const s = document.createElement('style');
  s.id = 'pl-style';
  s.textContent = `
.pl-modal { position: fixed; inset: 0; z-index: 95; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(10,20,30,0.6); }
.pl-modal.pl-on { display: flex; }
.pl-panel { width: 100%; max-width: 360px; background: #fff; color: #23313a; border-radius: 26px; padding: 18px 18px 12px; display: flex; flex-direction: column; align-items: center; gap: 10px; box-shadow: 0 12px 34px rgba(0,0,0,0.35); font-family: inherit; }
.pl-title { font-size: 22px; font-weight: 900; }
.pl-msg { font-size: 18px; text-align: center; min-height: 1.3em; }
.pl-msg.pl-err { color: #c0392b; font-weight: 800; }
.pl-dots { font-size: 30px; letter-spacing: 10px; min-height: 40px; font-weight: 900; }
.pl-keys { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; }
.pl-keys button { height: 58px; border-radius: 16px; font: inherit; font-size: 26px; font-weight: 800; background: #eef3f6; color: #23313a; border: 0; }
.pl-keys button:active { transform: scale(0.95); }
.pl-keys .pl-ok { background: #3a8f4a; color: #fff; font-size: 22px; }
.pl-foot { display: flex; justify-content: space-between; width: 100%; }
.pl-link { background: none; border: 0; font: inherit; font-size: 16px; color: #4a6b85; text-decoration: underline; padding: 8px 4px; }
.pl-box { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: 18px; background: rgba(120,140,160,0.12); }
.pl-android { display: flex; flex-direction: column; gap: 10px; }
.pl-head { font-size: 20px; font-weight: 900; }
.pl-intro, .pl-help { margin: 0; font-size: 15px; line-height: 1.35; opacity: 0.85; }
.pl-btn { min-height: 50px; border-radius: 14px; font: inherit; font-size: 18px; font-weight: 800; background: #3a8f4a; color: #fff; border: 0; padding: 0 14px; }
.pl-btn.pl-sec { background: #5f7bd8; }
.pl-switch { display: flex; align-items: center; gap: 12px; font-size: 18px; }
.pl-switch input { width: 26px; height: 26px; flex: none; }
.pl-state { font-size: 16px; font-weight: 800; }
.pl-state.pl-good { color: #2e8b45; }
`;
  document.head.appendChild(s);
}
