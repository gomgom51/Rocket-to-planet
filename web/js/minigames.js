// Small games played between two planets, in front of the flying rocket:
// singing stars (repeat a melody), a constellation (join the stars in order),
// lost astronauts (count them), a satellite to repair (find the right shape).
// The asteroid belt, which has its own scene, is in activities.js.
//
// Each game is an async function (travel scene, api) that ends when the child
// has finished. Nothing can be failed and there is no time limit: after a
// mistake the game shows what to do. `api.say` throws when the child has left
// the trip, which stops the game.

import { THREE } from './gfx.js';
import { createAstronaut, createSatellite, glowSprite, shapeTexture, singingStarTexture, numberStarTexture, SHAPES } from './models.js';
import { TEXT } from './data.js';
import { lerp, smooth, tween } from './util.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const shuffled = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

// A flat "stage" facing the camera, `d` units ahead. (nx, ny) go from -1 to 1
// across the screen; wide screens keep the narrow layout of a phone.
function openStage(ts, d = 30) {
  const group = new THREE.Group();
  group.userData.local = V3(0, 0, -d);
  group.userData.camAligned = true;
  const hh = d * Math.tan(THREE.MathUtils.degToRad(55 / 2));
  const hw = Math.min(hh * (ts.width / ts.height), hh * 0.75);
  const stage = {
    group,
    hw,
    hh,
    onFrame: null,
    at: (nx, ny, z = 0) => V3(nx * hw, ny * hh, z),
    // index of the object closest to a touch, or -1
    hit(objs, x, y, maxPx) {
      let best = -1;
      let bestD = maxPx;
      objs.forEach((o, i) => {
        if (!o) return;
        const v = o.getWorldPosition(V3()).project(ts.camera);
        const dist = Math.hypot((v.x + 1) / 2 * ts.width - x, (1 - v.y) / 2 * ts.height - y);
        if (dist < bestD) { bestD = dist; best = i; }
      });
      return best;
    },
    rocketSpot: () => group.worldToLocal(ts.rocket.position.clone()),
    sparkle(pos, color = 0xffe08a) {
      for (let i = 0; i < 9; i++) {
        const s = glowSprite(color, 1 + Math.random(), 1);
        const dir = V3(Math.random() - 0.5, Math.random() - 0.5, 0).normalize().multiplyScalar(4 + Math.random() * 5);
        s.position.copy(pos);
        group.add(s);
        ts.addTimed(s, 0.9, (k, o, t, dt) => {
          o.position.addScaledVector(dir, dt * (1 - k));
          o.material.opacity = 1 - k;
        });
      }
    },
    async close() {
      ts.setTapHandler(null);
      await tween(0.5, (k) => group.scale.setScalar(Math.max(0.001, 1 - k)), smooth);
      ts.removeTimed(group);
    },
  };
  ts.addTimed(group, Infinity, (k, o, t, dt) => { if (stage.onFrame) stage.onFrame(t, dt); });
  group.scale.setScalar(0.001);
  tween(0.6, (k) => group.scale.setScalar(Math.max(0.001, k)), smooth);
  return stage;
}

// Says `text` again when nothing has been touched for a while.
function reminder(api, text) {
  let on = true;
  let quiet = 0;
  (async () => {
    while (on) {
      await api.wait(1);
      quiet++;
      if (on && quiet >= 12) { quiet = 0; api.speak(text(), { silentWait: false }); }
    }
  })();
  return { poke() { quiet = 0; }, stop() { on = false; } };
}

// A big white hand with a pointing finger; the fingertip is the sprite's origin.
function createPointingHand() {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 256;
  const g = c.getContext('2d');
  // rounded rectangle (ctx.roundRect is missing in older Android WebViews)
  const round = (x, y, w, h, r) => {
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  const shape = () => {
    g.beginPath();
    round(68, 14, 38, 150, 19);    // pointing finger
    round(68, 104, 104, 130, 34);  // palm
    round(102, 88, 34, 70, 17);    // folded fingers
    round(134, 98, 36, 70, 17);
  };
  const thumb = () => { g.save(); g.translate(52, 160); g.rotate(-0.6); g.beginPath(); round(-18, -48, 36, 100, 18); g.restore(); };
  g.lineJoin = 'round';
  g.lineWidth = 16;
  g.strokeStyle = '#1b2745';
  shape(); g.stroke();
  thumb(); g.stroke();
  g.fillStyle = '#ffffff';
  shape(); g.fill();
  thumb(); g.fill();
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.strokeStyle = '#9fb0cf';
  g.beginPath();
  g.moveTo(104, 122); g.lineTo(104, 154);
  g.moveTo(136, 122); g.lineTo(136, 156);
  g.stroke();
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const hand = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
  hand.center.set(87 / 200, 1 - 16 / 256);
  hand.renderOrder = 20;
  return hand;
}

// ---------------------------------------------------------------------------
// Singing stars: listen to a short melody, then play it again.
// Help grows with the mistakes (or when nothing is touched for a while):
//   0  nothing
//   1  the star to touch glows and beats
//   2  a hand taps on it, the others become small, and the voice says its
//      colour; a wrong touch no longer starts the melody again
// ---------------------------------------------------------------------------
export async function singingStars(ts, api) {
  const st = openStage(ts);
  const colors = ['#ff6b6b', '#ffd23f', '#5fe08a', '#5ab4ff'];
  const spots = [[-0.48, 0.64], [0.48, 0.64], [-0.48, 0.2], [0.48, 0.2]];
  const size = Math.min(st.hw * 0.86, st.hh * 0.42);
  const stars = colors.map((c, i) => {
    const calm = singingStarTexture(c, false);
    const open = singingStarTexture(c, true);
    const obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: calm, transparent: true, depthWrite: false }));
    obj.position.copy(st.at(...spots[i]));
    const glow = glowSprite(new THREE.Color(c), size * 1.7, 0);
    glow.position.copy(obj.position).setZ(-0.5);
    st.group.add(glow, obj);
    return { obj, glow, calm, open, y: obj.position.y, sing: 0 };
  });
  let hint = -1;
  st.onFrame = (t, dt) => stars.forEach((s, i) => {
    s.sing = Math.max(0, s.sing - dt);
    const singing = s.sing > 0;
    s.obj.material.map = singing ? s.open : s.calm;
    const beat = singing ? 1.2 : i === hint ? 1.06 + Math.sin(t * 5) * 0.08 : 1;
    s.obj.scale.setScalar(lerp(s.obj.scale.x, size * beat, 1 - Math.exp(-14 * dt)));
    s.obj.position.y = s.y + Math.sin(t * 1.3 + i * 1.7) * 0.25;
    s.glow.material.opacity = lerp(s.glow.material.opacity, singing ? 0.9 : i === hint ? 0.45 : 0, 1 - Math.exp(-10 * dt));
  });
  const sing = (i) => { stars[i].sing = 0.5; api.sfx.note(i); };

  // The strong help, drawn over the usual movements of the stars.
  let level = 0;
  const hand = createPointingHand();
  st.group.add(hand);
  const drawStars = st.onFrame;
  stars.forEach((s) => { s.zoom = 1; });
  st.onFrame = (t, dt) => {
    drawStars(t, dt);
    const guiding = level >= 2 && hint >= 0;
    const tap = Math.abs(Math.sin(t * 3)); // 0: the finger touches the star
    stars.forEach((s, i) => {
      const goal = !guiding ? 1 : i === hint ? 1.22 - tap * 0.1 : 0.42;
      s.zoom = lerp(s.zoom, goal, 1 - Math.exp(-9 * dt));
      if (guiding || Math.abs(s.zoom - 1) > 0.01) s.obj.scale.setScalar(size * s.zoom);
    });
    hand.material.opacity = lerp(hand.material.opacity, guiding ? 1 : 0, 1 - Math.exp(-9 * dt));
    if (guiding) {
      const p = stars[hint].obj.position;
      const h = st.hh * 0.3;
      hand.scale.set(h * (200 / 256), h, 1);
      hand.position.set(p.x + tap * 0.5, p.y - st.hh * (0.03 + tap * 0.07), 4);
    }
  };
  const play = async (seq) => {
    for (const i of seq) { sing(i); await api.wait(0.75); }
  };
  const touch = () => new Promise((resolve) => {
    ts.setTapHandler((x, y) => {
      const i = st.hit(stars.map((s) => s.obj), x, y, 110);
      if (i < 0) return;
      ts.setTapHandler(null);
      resolve(i);
    });
  });

  const rounds = [2, 3, 4];
  api.goal(0, rounds.length);
  await api.say(TEXT.singIntro);
  for (let r = 0; r < rounds.length; r++) {
    const seq = [];
    while (seq.length < rounds[r]) {
      const i = Math.floor(Math.random() * 4);
      if (i !== seq[seq.length - 1]) seq.push(i);
    }
    level = Math.max(0, level - 1); // a little less help for the next melody
    for (let done = false; !done;) {
      await play(seq);
      await api.say(TEXT.singTurn());
      let k = 0;
      const showNext = () => { hint = level > 0 ? seq[k] : -1; };
      const nextText = () => (level >= 2 ? TEXT.singTouch(TEXT.singColors[seq[k]]) : TEXT.singTurn());
      const rem = reminder(api, () => {
        level = Math.min(2, level + 1);
        showNext();
        return nextText();
      });
      while (k < seq.length) {
        showNext();
        if (level >= 2) { api.banner(nextText()); api.speak(nextText(), { silentWait: false }); }
        const i = await touch();
        api.guard();
        rem.poke();
        if (level >= 2 && i !== seq[k]) { api.sfx.gentle(); await api.wait(0.12); continue; }
        sing(i);
        if (i !== seq[k]) break;
        k++;
        hint = -1;
        if (level >= 2) await api.wait(0.45); // time to see the hand move
        await api.wait(0.12);
      }
      rem.stop();
      hint = -1;
      await api.wait(0.7);
      if (k === seq.length) {
        done = true;
      } else {
        // the melody again, then more help
        level = Math.min(2, level + 1);
        await api.say(TEXT.singAgain());
      }
    }
    api.sfx.good();
    api.addStars(1);
    api.goal(r + 1, rounds.length);
    if (r < rounds.length - 1) await api.say(TEXT.singGood());
  }
  level = 0;
  // everybody sings
  await api.wait(0.5);
  for (const i of [0, 1, 2, 3, 2, 3]) { sing(i); await api.wait(0.28); }
  stars.forEach((s) => { s.sing = 1.6; });
  await api.say(TEXT.singEnd);
  api.goal(null);
  await st.close();
}

// ---------------------------------------------------------------------------
// Constellation: touch the stars in order, the drawing appears.
// ---------------------------------------------------------------------------
const CONSTELLATIONS = [
  // the handle points up so that the stars are far apart on a phone
  { id: 'dipper', pts: [[-0.12, 1], [-0.52, 0.6], [-0.47, 0.28], [-0.38, -0.08], [0.12, -0.16], [0.15, -0.8], [-0.47, -0.86]], close: 3, size: [7.6, 7.2] },
  { id: 'cassiopeia', pts: [[-1, 0.35], [-0.5, -0.4], [0, 0.2], [0.45, -0.5], [1, 0.3]], size: [5.6, 6] },
  { id: 'dolphin', pts: [[-0.7, -0.9], [-0.2, -0.15], [0.05, 0.5], [0.75, 0.75], [0.5, 0.05]], close: 1, size: [6, 6.6] },
];
let lastConstellation = null;

export async function constellation(ts, api) {
  const st = openStage(ts);
  const def = shuffled(CONSTELLATIONS.filter((c) => c.id !== lastConstellation))[0];
  lastConstellation = def.id;
  const fit = Math.min(1, st.hw / 7.2);
  const center = st.at(0, 0.41);
  const pos = def.pts.map(([x, y]) => V3(center.x + x * def.size[0] * fit, center.y + y * def.size[1] * fit, 0));
  const stars = pos.map((p, i) => {
    const obj = new THREE.Sprite(new THREE.SpriteMaterial({ map: numberStarTexture(i + 1), transparent: true, depthWrite: false }));
    obj.position.copy(p);
    const glow = glowSprite(0xffe9a8, 5, 0);
    glow.position.copy(p).setZ(-0.4);
    st.group.add(glow, obj);
    return { obj, glow, on: false };
  });
  let next = 0;
  let help = 1;
  let party = 0;
  st.onFrame = (t, dt) => {
    party = Math.max(0, party - dt);
    stars.forEach((s, i) => {
      const wave = Math.sin(t * 4 + (party ? i : 0));
      const sc = s.on ? 2.5 + (party ? wave * 0.5 : 0) : i === next ? 2.9 + wave * 0.25 * help : 2.3;
      s.obj.scale.setScalar(sc);
      s.obj.material.opacity = s.on || i === next ? 1 : 0.62;
      s.glow.material.opacity = s.on ? 0.7 : i === next ? (0.3 + 0.2 * wave) * help : 0;
    });
  };
  const line = (a, b) => {
    const from = pos[a];
    const to = pos[b];
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.2), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.85, depthWrite: false }));
    mesh.rotation.z = Math.atan2(to.y - from.y, to.x - from.x);
    st.group.add(mesh);
    const len = from.distanceTo(to);
    return tween(0.35, (k) => {
      mesh.scale.x = Math.max(0.001, len * k);
      mesh.position.lerpVectors(from, to, k / 2).setZ(-0.2);
    });
  };

  api.goal(0, stars.length);
  api.banner(TEXT.linesIntro);
  api.speak(TEXT.linesIntro);
  const rem = reminder(api, () => TEXT.linesNext(next + 1));
  await new Promise((resolve) => {
    ts.setTapHandler((x, y) => {
      const i = st.hit(stars.map((s) => s.obj), x, y, 75);
      if (i < 0 || stars[i].on) return;
      rem.poke();
      if (i !== next) {
        help = 1.8;
        api.sfx.gentle();
        api.speak(TEXT.linesNext(next + 1), { silentWait: false });
        return;
      }
      stars[i].on = true;
      if (i > 0) line(i - 1, i);
      next++;
      help = 1;
      st.sparkle(pos[i]);
      api.sfx.select();
      api.goal(next, stars.length);
      api.speak(TEXT.count(next), { silentWait: false });
      if (next >= stars.length) { ts.setTapHandler(null); resolve(); }
    });
  });
  rem.stop();
  if (def.close !== undefined) line(stars.length - 1, def.close);
  await api.wait(0.9);
  party = 60;
  api.sfx.good();
  api.addStars(2);
  await api.say(TEXT.linesEnd[def.id]);
  await api.wait(0.8);
  api.goal(null);
  await st.close();
}

// ---------------------------------------------------------------------------
// Lost astronauts: touch them one by one to bring them aboard, and count.
// ---------------------------------------------------------------------------
export async function astronauts(ts, api) {
  const st = openStage(ts);
  const total = 3 + Math.floor(Math.random() * 4);
  const spots = shuffled([[-0.55, 0.62], [0.52, 0.64], [0, 0.42], [-0.6, 0.2], [0.6, 0.22], [0.02, 0.04]]).slice(0, total);
  const crew = spots.map(([nx, ny], i) => {
    const obj = new THREE.Group();
    const body = createAstronaut();
    body.position.y = -1; // turn around the belly, not the feet
    obj.add(body);
    obj.position.copy(st.at(nx, ny));
    obj.scale.setScalar(2.5);
    st.group.add(obj);
    return { obj, limbs: body.userData, home: obj.position.clone(), phase: i * 1.9, saved: false };
  });
  st.onFrame = (t) => crew.forEach((c) => {
    if (c.saved) return;
    const a = t + c.phase;
    c.obj.position.set(c.home.x + Math.sin(a * 0.6) * 0.4, c.home.y + Math.sin(a * 0.9) * 0.45, 0);
    c.obj.rotation.set(Math.sin(a * 0.5) * 0.25, Math.sin(a * 0.4) * 0.5, Math.sin(a * 0.7) * 0.35);
    c.limbs.armR.rotation.z = -2.4 + Math.sin(a * 5) * 0.35; // waving
    c.limbs.armR.position.set(0.42, 1.45, 0);
    c.limbs.legL.rotation.x = Math.sin(a * 1.4) * 0.3;
    c.limbs.legR.rotation.x = -Math.sin(a * 1.4) * 0.3;
  });

  let count = 0;
  api.goal(0, total);
  api.banner(TEXT.crewIntro);
  api.speak(TEXT.crewIntro);
  const rem = reminder(api, TEXT.crewIdle);
  await new Promise((resolve) => {
    ts.setTapHandler((x, y) => {
      const i = st.hit(crew.map((c) => (c.saved ? null : c.obj)), x, y, 95);
      if (i < 0) return;
      rem.poke();
      const c = crew[i];
      c.saved = true;
      count++;
      api.goal(count, total);
      api.sfx.catchStar();
      api.addStars(1, x, y);
      api.speak(TEXT.count(count), { silentWait: false });
      const from = c.obj.position.clone();
      const to = st.rocketSpot();
      const flight = tween(1.1, (k) => {
        c.obj.position.lerpVectors(from, to, k);
        c.obj.rotation.z += 0.08;
        c.obj.scale.setScalar(lerp(2.5, 0.2, k));
      }, smooth).then(() => { c.obj.visible = false; });
      if (count >= total) { ts.setTapHandler(null); flight.then(resolve); }
    });
  });
  rem.stop();
  api.sfx.good();
  await api.say(TEXT.crewEnd(total));
  api.goal(null);
  await st.close();
}

// ---------------------------------------------------------------------------
// Satellite: three pieces are missing, find the one with the right shape.
// ---------------------------------------------------------------------------
export async function satellite(ts, api) {
  const st = openStage(ts);
  const sat = createSatellite();
  const fit = Math.min(1, st.hw / 7.2);
  sat.scale.setScalar(fit);
  sat.position.copy(st.at(0, 0.5));
  st.group.add(sat);
  const flat = (tex, size) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.renderOrder = 5;
    return m;
  };
  const ids = shuffled(Object.keys(SHAPES));
  const holes = ids.slice(0, 3).map((id, i) => {
    const obj = flat(shapeTexture(id, true), 3);
    obj.position.set((i - 1) * 3.6, 0, 1.3);
    sat.add(obj);
    return { id, obj };
  });
  let current = -1;
  let pieces = [];
  st.onFrame = (t, dt) => {
    sat.userData.update(dt);
    sat.position.y = st.hh * 0.5 + Math.sin(t * 0.8) * 0.3;
    sat.rotation.z = Math.sin(t * 0.5) * 0.03;
    holes.forEach((h, i) => h.obj.scale.setScalar(i === current ? 1.08 + Math.sin(t * 4) * 0.08 : 1));
    pieces.forEach((p, i) => {
      if (p.flying) return;
      p.shake = Math.max(0, p.shake - dt);
      p.obj.position.x = p.home.x + Math.sin(p.shake * 40) * p.shake * 0.8;
      p.obj.position.y = p.home.y + Math.sin(t * 1.6 + i * 2) * 0.25;
      const glow = p.hint ? 1.12 + Math.sin(t * 5) * 0.1 : 1;
      p.obj.scale.setScalar(glow);
    });
  };

  api.goal(0, 3);
  await api.say(TEXT.satIntro);
  for (let n = 0; n < 3; n++) {
    current = n;
    const id = holes[n].id;
    const others = shuffled(ids.filter((o) => o !== id)).slice(0, 2);
    pieces = shuffled([id, ...others]).map((pid, i) => {
      const obj = flat(shapeTexture(pid, false), Math.min(3.6, st.hw * 0.56));
      const home = st.at((i - 1) * 0.64, 0.07, 2);
      obj.position.copy(home);
      st.group.add(obj);
      return { id: pid, obj, home, shake: 0, hint: false, flying: false };
    });
    const ask = () => TEXT.satFind(TEXT.shapes[id]);
    api.banner(ask());
    api.speak(ask(), { silentWait: false });
    const rem = reminder(api, ask);
    const right = await new Promise((resolve) => {
      ts.setTapHandler((x, y) => {
        const i = st.hit(pieces.map((p) => p.obj), x, y, 85);
        if (i < 0) return;
        rem.poke();
        const p = pieces[i];
        if (p.id === id) { ts.setTapHandler(null); resolve(p); return; }
        p.shake = 0.5;
        pieces.forEach((o) => { o.hint = o.id === id; });
        api.sfx.gentle();
        api.speak(TEXT.satWrong(TEXT.shapes[p.id], TEXT.shapes[id]), { silentWait: false });
      });
    });
    rem.stop();
    right.flying = true;
    const from = right.obj.position.clone();
    const size0 = right.obj.scale.x;
    const size1 = 3 * fit / right.obj.geometry.parameters.width;
    api.sfx.select();
    await tween(0.7, (k) => {
      const to = st.group.worldToLocal(holes[n].obj.getWorldPosition(V3()));
      right.obj.position.lerpVectors(from, to, k).setZ(2.2);
      right.obj.scale.setScalar(lerp(size0, size1, k));
      pieces.forEach((p) => { if (p !== right) p.obj.material.opacity = 1 - k; });
    }, smooth);
    // the piece now belongs to the satellite
    holes[n].obj.material.map = right.obj.material.map;
    pieces.forEach((p) => st.group.remove(p.obj));
    pieces = [];
    st.sparkle(from.copy(right.obj.position), 0x9fffb8);
    sat.userData.light(n);
    api.sfx.good();
    api.addStars(1);
    api.goal(n + 1, 3);
    await api.say(TEXT.satGood());
  }
  current = -1;
  sat.userData.cheer();
  api.sfx.melody();
  await api.say(TEXT.satEnd);
  api.goal(null);
  await st.close();
}

export const MINIGAMES = { singingStars, constellation, astronauts, satellite };
