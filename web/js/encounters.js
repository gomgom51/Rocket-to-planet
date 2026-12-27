// Little surprises between two planets: shooting stars to catch, a comet,
// a space station to wave at, a friendly ship. (The games are in minigames.js.)
// Each encounter is an async function (travel scene, api) that ends by itself;
// nothing can be failed, taps only add fun and stars.

import { THREE, createPlanet } from './gfx.js';
import { createShootingStar, createStation, createFriendlyShip, createAstronaut, createTether, glowSprite } from './models.js';
import { PLANETS, TEXT } from './data.js';
import { smooth } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Objects placed in camera space (x right, y up, -z forward) every frame.
function follow(ts, obj, local) {
  obj.userData.local = local;
  ts.fx.add(obj);
  return obj;
}

// Screen position (CSS pixels) of a world position.
function toScreen(ts, worldPos) {
  const v = worldPos.clone().project(ts.camera);
  return { x: (v.x + 1) / 2 * ts.width, y: (1 - v.y) / 2 * ts.height, front: v.z < 1 };
}

// Sparkle burst at a world position.
function burst(ts, pos, color = 0xffd27a) {
  for (let i = 0; i < 10; i++) {
    const s = glowSprite(color, 0.6 + Math.random() * 0.6, 1);
    s.position.copy(pos);
    const dir = V3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(4 + Math.random() * 5);
    ts.addTimed(s, 0.9, (k, o, t, dt) => {
      o.position.addScaledVector(dir, dt * (1 - k));
      o.material.opacity = 1 - k;
    });
  }
}

// ---------------------------------------------------------------------------
export async function shootingStars(ts, api) {
  api.banner(TEXT.starsIntro);
  api.speak(TEXT.starsIntro);
  const live = [];
  let caught = 0;
  ts.setTapHandler((x, y) => {
    let best = null;
    let bestD = 95;
    for (const st of live) {
      if (st.caught) continue;
      const p = toScreen(ts, st.obj.getWorldPosition(V3()));
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) { bestD = d; best = st; }
    }
    if (best) {
      best.caught = true;
      caught++;
      burst(ts, best.obj.getWorldPosition(V3()));
      api.sfx.catchStar();
      api.addStars(1, x, y);
      best.obj.visible = false;
    }
  });
  const total = 6;
  for (let i = 0; i < total; i++) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const obj = createShootingStar(Math.atan2(dir * 12, 7)); // the tail points back along the way
    const sx = -dir * (3 + Math.random() * 4);
    const sy = 7 + Math.random() * 8;
    const from = V3(sx, sy, -40);
    const to = V3(sx + dir * 12, sy - 7, -40);
    obj.scale.setScalar(1.5);
    const st = { obj, caught: false };
    live.push(st);
    follow(ts, obj, from.clone());
    ts.addTimed(obj, 5.2, (k, o, t, dt) => {
      obj.userData.local.copy(from).lerp(to, k);
      obj.userData.update(dt, Math.min(1, k * 8, (1 - k) * 5));
    });
    await api.wait(0.85);
  }
  await api.wait(5);
  ts.setTapHandler(null);
  api.hideBanner();
  await api.speak(TEXT.starsEnd(caught));
}

// ---------------------------------------------------------------------------
export async function comet(ts, api) {
  const def = PLANETS.comet;
  const c = createPlanet(def, api.textures.cometSmall, { radius: 1.6, segments: 40 });
  c.setSun(V3(-1, -0.35, 0.25)); // tail trailing behind its motion
  const obj = follow(ts, c.group, V3());
  api.banner(TEXT.comet);
  api.speak(TEXT.comet);
  const from = V3(16, 18, -120);
  const to = V3(-26, 8, -110);
  await ts.addTimed(obj, 9, (k, o, t, dt) => {
    obj.userData.local.copy(from).lerp(to, k);
    c.update(dt);
  }, () => c.dispose());
  api.hideBanner();
}

// ---------------------------------------------------------------------------
export async function station(ts, api) {
  // the station, and an astronaut working outside at the end of a line
  const st = createStation();
  st.scale.setScalar(0.92);
  st.position.set(0.4, 5.9, -5);
  st.rotation.set(0.5, -0.42, 0.36);
  const astro = createAstronaut();
  astro.scale.setScalar(1.55);
  astro.position.set(-1.95, 0.1, 1.5);
  astro.rotation.set(0.05, 0.35, 0.14);
  const limbs = astro.userData;
  limbs.legL.rotation.x = -0.35;
  limbs.shinL.rotation.x = 0.6;
  limbs.shinR.rotation.x = 0.35;
  const group = new THREE.Group();
  group.userData.camAligned = true;
  group.add(st, astro, createTether([V3(-1.9, 1.9, 1.1), V3(-3.5, 2.9, 0), V3(-1.3, 3.7, -2), V3(0.1, 4.9, -4)]));
  api.banner(TEXT.station);
  api.speak(TEXT.station);
  const obj = follow(ts, group, V3(0, 0, -200));
  let waved = false;
  let hello = 0;
  const wave = () => {
    if (waved) return;
    waved = true;
    hello = 5;
    st.userData.wave();
    api.sfx.hello();
    api.addStars(1);
    api.hideButton();
    api.banner(TEXT.stationReply);
    api.speak(TEXT.stationReply);
  };
  api.showButton(TEXT.wave, wave);
  ts.setTapHandler((x, y) => {
    const p = toScreen(ts, st.getWorldPosition(V3()));
    const a = toScreen(ts, astro.localToWorld(V3(0, 1, 0)));
    if (Math.min(Math.hypot(p.x - x, p.y - y), Math.hypot(a.x - x, a.y - y)) < 150) wave();
  });
  const from = V3(6, 22, -110);
  const to = V3(0, 0, -17);
  const past = V3(-9, 5, 6);
  await ts.addTimed(obj, 11, (k, o, t, dt) => {
    // comes closer, stays a while, then slides past
    if (k < 0.85) obj.userData.local.copy(from).lerp(to, 1 - (1 - Math.min(1, k / 0.35)) ** 3);
    else obj.userData.local.copy(to).lerp(past, smooth((k - 0.85) / 0.15) ** 2);
    st.userData.update(dt);
    st.rotation.z = 0.36 + Math.sin(t * 0.3) * 0.05;
    hello = Math.max(0, hello - dt);
    limbs.armR.rotation.z = hello > 0 ? 2.45 + Math.sin(t * 9) * 0.35 : 1.1 + Math.sin(t * 1.2) * 0.15;
    limbs.legR.rotation.x = Math.sin(t * 0.9) * 0.15;
  });
  ts.setTapHandler(null);
  api.hideButton();
  api.hideBanner();
}

// ---------------------------------------------------------------------------
export async function ship(ts, api) {
  const sh = createFriendlyShip();
  sh.scale.setScalar(1.35);
  const obj = follow(ts, sh, V3(-18, 7, -34));
  api.banner(TEXT.ship);
  api.speak(TEXT.ship);
  let taps = 0;
  ts.setTapHandler((x, y) => {
    const p = toScreen(ts, sh.getWorldPosition(V3()));
    if (Math.hypot(p.x - x, p.y - y) < 150) {
      sh.userData.pirouette();
      api.sfx.melody();
      if (taps < 3) api.addStars(1, x, y);
      taps++;
      if (taps === 1) api.banner(TEXT.shipTap());
    }
  });
  const hover = V3(0.1, 3.9, -17.5);
  await ts.addTimed(obj, 11, (k, o, t, dt) => {
    let p;
    if (k < 0.18) p = V3(-18, 7, -34).lerp(hover, smooth(k / 0.18));
    else if (k < 0.82) p = hover.clone().add(V3(Math.sin(t * 1.3) * 0.45, Math.sin(t * 2.1) * 0.35, 0));
    else p = hover.clone().lerp(V3(18, 12, -60), smooth((k - 0.82) / 0.18));
    obj.userData.local.copy(p);
    sh.userData.update(dt);
  });
  ts.setTapHandler(null);
  api.hideBanner();
}

export const ENCOUNTERS = { shootingStars, comet, station, ship };
