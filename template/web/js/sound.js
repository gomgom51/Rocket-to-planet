// Gentle synthesized sounds (Web Audio API), no sound file needed.
// No sudden loud noises: many children are sensitive to sound (hyperacusis),
// so every note fades in and out softly and the master volume stays moderate.
// To add music files, see playMusic() in the rocket game (web/js/audio.js).

import { settings } from './settings.js';

let ctx = null;
let master = null;

function now() { return ctx.currentTime; }

// Browsers only allow sound after a first touch: call this on every touch.
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    applyVolume();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function applyVolume() {
  if (!master) return;
  const v = settings.sound ? settings.volume : 0;
  master.gain.setTargetAtTime(v * 0.7, now(), 0.05);
}

// Called by voice.js while a sentence is said. With background music, lower
// it here so that the sentence stays clear (see setDuck in the rocket game).
export function setDuck(on) { /* no music in the template */ }

export function suspendAudio() { if (ctx && ctx.state === 'running') ctx.suspend(); }
export function resumeAudio() { if (ctx && ctx.state === 'suspended') ctx.resume(); }

function ok() { return ctx && settings.sound; }

// A soft bell-like note (sine + quiet harmonics, exponential decay).
function bell(freq, start, dur = 1.2, vol = 0.18) {
  const t0 = now() + start;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(master);
  [[1, 1], [2, 0.25], [3.01, 0.08]].forEach(([mult, amp]) => {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  });
}

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI -> Hz

export const sfx = {
  tap() { if (ok()) bell(NOTE(84), 0, 0.25, 0.06); },
  select() { if (ok()) { bell(NOTE(76), 0, 0.5, 0.1); bell(NOTE(83), 0.07, 0.6, 0.08); } },
  tick(last = false) { if (ok()) bell(last ? NOTE(84) : NOTE(72), 0, last ? 1.2 : 0.45, 0.12); },
  good() { if (ok()) [72, 76, 79, 84].forEach((n, i) => bell(NOTE(n), i * 0.11, 1.0, 0.13)); },
  gentle() { if (ok()) { bell(NOTE(67), 0, 0.7, 0.09); bell(NOTE(64), 0.22, 0.9, 0.08); } },
  victory() {
    if (!ok()) return;
    const melody = [[72, 0], [76, 0.18], [79, 0.36], [84, 0.6], [79, 0.9], [84, 1.08], [88, 1.3]];
    melody.forEach(([n, t]) => bell(NOTE(n), t, 1.6, 0.13));
    [[60, 0], [64, 0.6], [67, 1.3]].forEach(([n, t]) => bell(NOTE(n), t, 2.2, 0.07));
  },
};
