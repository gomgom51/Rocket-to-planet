// Game language: French (lang/fr.js) or English (lang/en.js).
// "auto" follows the phone's language: French if it is set to French,
// English otherwise. Parents can force it in the settings.
//
//   t('play')            → "Jouer" / "Play"
//   t('bravo', 'Léa')    → texts can be functions: (name) => `Bravo ${name} !`
//
// A text missing in English falls back to French, so the game never shows
// an empty button while a translation is being written.

import FR from './lang/fr.js';
import EN from './lang/en.js';
import { settings } from './settings.js';
import { GAME } from './config.js';

const DICTS = { fr: FR, en: EN };
export let LANG = 'fr';
const listeners = [];

export function resolveLang(pref = settings.lang) {
  if (DICTS[pref]) return pref;
  const langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'fr'];
  return /^fr\b/i.test(langs[0] || '') ? 'fr' : 'en';
}

export function t(key, ...args) {
  const v = DICTS[LANG][key] ?? FR[key];
  if (v == null) {
    console.warn('Missing text:', key);
    return key;
  }
  return typeof v === 'function' ? v(...args) : v;
}

// ---- texts written in index.html ------------------------------------------
// data-i18n="key"       → text of the element
// data-i18n-html="key"  → HTML of the element (credits)
// data-i18n-aria="key"  → aria-label (icon buttons)
// data-i18n-ph="key"    → placeholder
const ATTRS = [
  ['i18n', (el, v) => { el.textContent = v; }],
  ['i18nHtml', (el, v) => { el.innerHTML = v; }],
  ['i18nAria', (el, v) => el.setAttribute('aria-label', v)],
  ['i18nPh', (el, v) => el.setAttribute('placeholder', v)],
];
const attrSelector = (name) => `[data-${name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}]`;

export function applyDomTexts() {
  document.documentElement.lang = LANG;
  document.title = GAME.name[LANG] || GAME.name.fr;
  // Browser version: name of the app when it is added to the home screen
  const manifest = document.getElementById('manifest');
  if (manifest) manifest.setAttribute('href', `manifest-${LANG}.webmanifest`);
  const appTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (appTitle) appTitle.setAttribute('content', document.title);
  for (const [name, set] of ATTRS) {
    document.querySelectorAll(attrSelector(name)).forEach((el) => set(el, t(el.dataset[name])));
  }
}

/** Change the language ('auto' | 'fr' | 'en'): texts, page and voice. */
export function setLanguage(pref) {
  settings.lang = pref;
  LANG = resolveLang(pref);
  applyDomTexts();
  listeners.forEach((fn) => fn(LANG));
}

export function onLanguageChange(fn) { listeners.push(fn); }

// Locale for dates (and the voice): French, or the phone's English variant.
export function locale() {
  if (LANG === 'fr') return 'fr-FR';
  const l = navigator.language || '';
  return /^en[-_]/i.test(l) ? l.replace('_', '-') : 'en-US';
}

LANG = resolveLang();
