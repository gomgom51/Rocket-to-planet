// Small helpers: time scale (for testing), waits, cancellable game flow.

const params = new URLSearchParams(location.search);
// ?speed=4 makes every wait 4x shorter and skips the voice (automated tests).
export const timeScale = Math.max(1, parseFloat(params.get('speed') || '1') || 1);

export const $ = (id) => document.getElementById(id);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function wait(seconds) {
  return new Promise((r) => setTimeout(r, (seconds * 1000) / timeScale));
}

// ---- cancellable game flow -------------------------------------------------
// Every round gets a token; going back to the menu cancels it. After each
// await in the game flow, call guard(id): it throws if the round was
// cancelled, so a round left half-way never keeps talking or moving.
export class Cancelled extends Error {}
let flowId = 0;
export function newFlow() { return ++flowId; }
export function cancelFlow() { flowId++; }
export function guard(id) { if (id !== flowId) throw new Cancelled(); }
