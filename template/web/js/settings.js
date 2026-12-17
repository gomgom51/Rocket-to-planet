// Parent settings, saved on the device (localStorage, always wrapped in try/catch).
// Add the game's own settings to DEFAULTS, and a control in index.html.

import { GAME } from './config.js';

const KEY = `${GAME.id}-settings-v1`;

const DEFAULTS = {
  name: '',          // child's first name, used in congratulations
  voice: true,       // read every sentence aloud
  sound: true,       // sound effects
  volume: 0.6,       // master volume (kept moderate: hyperacusis is common)
  countdown: 5,      // 3, 5 or 10
  lang: 'auto',      // 'auto' (follows the phone) | 'fr' | 'en'
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* storage unavailable */ }
  return { ...DEFAULTS };
}

export const settings = load();

export function saveSettings() {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
}

// Small saved values for the game itself (stars, levels done…).
export function loadData(name, fallback) {
  try {
    const raw = localStorage.getItem(`${GAME.id}-${name}`);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (e) { return fallback; }
}
export function saveData(name, value) {
  try { localStorage.setItem(`${GAME.id}-${name}`, JSON.stringify(value)); } catch (e) { /* ignore */ }
}
