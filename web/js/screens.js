// "Mon carnet de bord" (stamps + photos) and "Ma fusée" (rocket garage).

import { THREE, createSky, createRocket, paintRocket } from './gfx.js';
import { PLANETS, DESTINATIONS, BONUS, MOONS, COLORS, DECORS, ROCKETS, SHIELD, TEXT, cap } from './data.js';
import { progress, getStyle, setStyle, visitCount, visitedBase, bonusUnlocked, moonsUnlocked, getPhotos, purse, owns, buy } from './progress.js';
import { settings } from './settings.js';
import { fmtDate } from './i18n.js';
import { smooth } from './util.js';

const $ = (id) => document.getElementById(id);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------------------
// Carnet
// ---------------------------------------------------------------------------
export function buildCarnet(thumbs) {
  const stamps = $('stamps');
  stamps.innerHTML = '';
  // the Earth's stamp counts the trips back home
  const ids = DESTINATIONS.concat('sun', 'earth', bonusUnlocked() ? BONUS : [], moonsUnlocked() ? MOONS : []);
  ids.forEach((id, i) => {
    const p = PLANETS[id];
    const n = visitCount(id);
    const el = document.createElement('div');
    el.className = 'stamp' + (n ? '' : ' empty');
    el.style.transform = `rotate(${((i * 37) % 9) - 4}deg)`;
    el.innerHTML = `<img src="${thumbs[id]}" alt=""><div class="s-name">${cap(p.name)}</div>` +
      (n ? `<div class="s-date">${fmtDate(progress.visits[id].first)}</div>` : `<div class="s-date">${TEXT.notYet}</div>`) +
      (n > 1 ? `<div class="s-count">×${n}</div>` : '');
    stamps.appendChild(el);
  });
  if (!bonusUnlocked()) {
    const el = document.createElement('div');
    el.className = 'stamp locked';
    el.innerHTML = `🔒 ${TEXT.lockedStamp}<br><b>${visitedBase()} / 7</b>`;
    stamps.appendChild(el);
  }
  const photos = $('photos');
  photos.innerHTML = '';
  const list = getPhotos().slice().reverse();
  if (!list.length) {
    photos.innerHTML = `<div class="empty-note">${TEXT.noPhotos}</div>`;
  }
  list.forEach((ph) => {
    const img = document.createElement('img');
    img.src = ph.data;
    img.alt = '';
    img.addEventListener('click', () => {
      $('photo-big').src = ph.data;
      $('photo-view').classList.add('active');
    });
    photos.appendChild(img);
  });
}
$('photo-view').addEventListener('click', () => $('photo-view').classList.remove('active'));

// ---------------------------------------------------------------------------
// Garage: the rocket turns on a platform, options below
// ---------------------------------------------------------------------------
export class GarageScene {
  constructor(assets) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 3000);
    this.sky = createSky(assets.milkyway, { radius: 900 });
    this.scene.add(this.sky);
    const key = new THREE.DirectionalLight(0xffffff, 2.8);
    key.position.set(3, 5, 6);
    const rim = new THREE.DirectionalLight(0x8fb4ff, 1.6);
    rim.position.set(-4, 2, -5);
    this.scene.add(key, rim, new THREE.AmbientLight(0x8090b0, 0.35));
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.4, 0.25, 48), new THREE.MeshStandardMaterial({ color: 0x3a4258, roughness: 0.5, metalness: 0.6 }));
    pad.position.y = -0.55;
    this.scene.add(pad);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.03, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffc94a }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.42;
    this.scene.add(ring);
    this.rocket = createRocket(getStyle(), settings.name.trim());
    this.rocket.position.y = -0.42 + 0.4;
    this.scene.add(this.rocket);
    this.t = 0;
    this.spin = 0;
  }

  // look: what is shown without being bought or chosen yet ({ rocket } or { shield })
  restyle(look = {}) {
    this.rocket.userData.applyStyle({ ...getStyle(), ...look }, settings.name.trim());
    this.shieldK = 0;
    this.shieldShown = !!look.shield;
    this.rocket.rotation.y = -0.5; // its best side first
  }

  celebrate() { this.spin = 2.2; }

  resize(w, h) {
    // the rocket (and its platform) stands between the title and the panel
    const panel = document.querySelector('.garage-panel').getBoundingClientRect();
    const top = 64;
    const bottom = panel.height ? panel.top : h * 0.45;
    const free = Math.max(120, bottom - top);
    const cam = this.camera;
    cam.aspect = w / h;
    const tall = 5.6;
    const dist = (tall * h) / free / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    cam.position.set(0, 2.6, dist);
    cam.lookAt(0, 2.05, 0);
    cam.setViewOffset(w, h, 0, h / 2 - (top + bottom) / 2, w, h);
    cam.updateProjectionMatrix();
  }

  onTap() { this.spin = 1.2; }

  update(dt) {
    this.t += dt;
    this.spin = Math.max(0, this.spin - dt);
    this.rocket.rotation.y += dt * (0.6 + this.spin * 5);
    if (this.shieldShown) {
      this.shieldK = Math.min(1, this.shieldK + dt / 1.6);
      this.rocket.userData.openShield(smooth(this.shieldK));
    }
    this.rocket.userData.setThrust(0);
    this.rocket.userData.update(dt);
  }
}

function decorIcon(decor, style) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 156;
  const g = c.getContext('2d');
  g.scale(128 / 1024, 156 / 1260); // paint at full size, scaled down
  paintRocket(g, 1024, 1260, { ...style, decor }, '');
  return c.toDataURL();
}

// ---------------------------------------------------------------------------
// Rockets to buy with the stars, and the Sun shield
// ---------------------------------------------------------------------------
const STAR = '<svg class="star-ico" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.3l-6.1 3.4 1.5-6.7-5.1-4.6 6.8-.7z"/></svg>';

// Pictures of the rockets in the child's own colours, drawn offscreen.
let pictures = { key: '', urls: {} };
export function rocketPictures() {
  const { body, fins, decor } = getStyle();
  const key = [body, fins, decor].join();
  if (pictures.key === key) return pictures.urls;
  const w = 200;
  const h = 230;
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(w, h, false);
  r.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 100);
  const key1 = new THREE.DirectionalLight(0xffffff, 3);
  key1.position.set(3, 4, 6);
  const rim = new THREE.DirectionalLight(0x9fc0ff, 1.8);
  rim.position.set(-5, 1, -3);
  scene.add(key1, rim, new THREE.AmbientLight(0xa0b0d0, 0.6));
  const rocket = createRocket();
  scene.add(rocket);
  const urls = {};
  for (const item of ROCKETS.concat(SHIELD)) {
    const shield = item.id === SHIELD.id;
    rocket.userData.applyStyle({ body, fins, decor, rocket: shield ? 'classic' : item.id, shield }, '');
    rocket.userData.openShield(1);
    rocket.userData.update(0);
    rocket.rotation.set(0, 0.45, 0);
    if (shield) { cam.position.set(1.2, 2.6, 8.2); cam.lookAt(0, 3.7, 0); } else { cam.position.set(0, 2.5, 12.2); cam.lookAt(0, 1.97, 0); }
    r.render(scene, cam);
    urls[item.id] = r.domElement.toDataURL('image/png');
  }
  r.dispose();
  r.forceContextLoss();
  pictures = { key, urls };
  return urls;
}

/**
 * The shop. Touching a rocket shows it on the platform; the button below buys
 * it. A rocket already bought is simply taken. garage: the GarageScene.
 */
export function buildShop(garage, sfx, speak, first = null) {
  const box = $('g-rockets');
  const note = $('g-shop-note');
  const btn = $('g-buy');
  let shown = first || getStyle().rocket;

  const look = () => (shown === SHIELD.id ? { shield: true } : { rocket: shown });
  const item = () => ROCKETS.concat(SHIELD).find((r) => r.id === shown);
  const draw = () => {
    const urls = rocketPictures();
    box.innerHTML = '';
    ROCKETS.concat(SHIELD).forEach((r) => {
      const b = document.createElement('button');
      b.className = 'rocket-card' + (r.id === shown ? ' shown' : '');
      b.dataset.id = r.id;
      b.innerHTML = `<img src="${urls[r.id]}" alt=""><div class="name">${r.name}</div>`
        + (owns(r.id) ? '<div class="price mine">✓</div>' : `<div class="price">${STAR}${r.price}</div>`);
      b.addEventListener('click', () => {
        shown = r.id;
        sfx.select();
        if (!owns(r.id)) speak((r.id === SHIELD.id ? TEXT.shopShield : TEXT.shopItem)(r), { silentWait: false });
        else {
          if (r.id !== SHIELD.id) setStyle({ rocket: r.id });
          speak(r.id === SHIELD.id ? TEXT.shopShieldMine : `${r.name}.`, { silentWait: false });
        }
        garage.restyle(look());
        draw();
      });
      box.appendChild(b);
    });
    const it = item();
    const mine = owns(it.id);
    const missing = it.price - purse();
    note.style.display = mine ? 'block' : 'none';
    note.textContent = it.id === SHIELD.id ? TEXT.shopShieldMine : TEXT.shopMine;
    btn.style.display = mine ? 'none' : 'inline-flex';
    btn.classList.toggle('missing', missing > 0);
    btn.innerHTML = `${missing > 0 ? TEXT.shopMissing(missing) : TEXT.shopBuy(it.price)} ${STAR}`;
  };
  btn.onclick = () => {
    const it = item();
    if (!buy(it.id)) {
      sfx.gentle();
      speak(TEXT.shopMissingSpeech(it.price - purse()), { silentWait: false });
      return;
    }
    if (it.id !== SHIELD.id) setStyle({ rocket: it.id });
    sfx.unlock();
    garage.restyle(look());
    garage.celebrate();
    draw();
    speak(it.id === SHIELD.id ? TEXT.shopShieldBought : TEXT.shopBought(), { silentWait: false });
  };
  garage.restyle(look());
  draw();
}

export function buildGarage(onChange, sfx, speak) {
  const style = getStyle();
  const swatchRow = (el, key) => {
    el.innerHTML = '';
    COLORS.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'swatch' + (style[key] === c.id ? ' on' : '');
      b.style.background = c.swatch || c.hex;
      b.setAttribute('aria-label', c.name);
      b.addEventListener('click', () => {
        setStyle({ [key]: c.id });
        sfx.select();
        speak(c.name, { silentWait: false });
        el.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('on', x === b));
        decorRow();
        onChange();
      });
      el.appendChild(b);
    });
    // the row scrolls sideways: show the chosen colour in the middle
    const on = el.querySelector('.swatch.on');
    if (on) el.scrollLeft = Math.max(0, on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2);
  };
  const decorRow = () => {
    const el = $('g-decor');
    el.innerHTML = '';
    const st = getStyle();
    DECORS.forEach((d) => {
      const locked = progress.stars < d.stars;
      const b = document.createElement('button');
      b.className = 'decor' + (st.decor === d.id ? ' on' : '') + (locked ? ' locked' : '');
      b.style.backgroundImage = `url(${decorIcon(d.id, st)})`;
      b.innerHTML = (locked ? `<span class="lock">🔒<br>${d.stars} ★</span>` : '') + `<span>${d.name}</span>`;
      b.addEventListener('click', () => {
        if (locked) {
          sfx.gentle();
          speak(TEXT.decorLocked(d.stars - progress.stars), { silentWait: false });
          return;
        }
        setStyle({ decor: d.id });
        sfx.select();
        speak(d.name, { silentWait: false });
        el.querySelectorAll('.decor').forEach((x) => x.classList.toggle('on', x === b));
        onChange();
      });
      el.appendChild(b);
    });
  };
  swatchRow($('g-body'), 'body');
  swatchRow($('g-fins'), 'fins');
  decorRow();
  const hasName = !!settings.name.trim();
  $('g-name-row').style.display = hasName ? 'flex' : 'none';
  $('g-name').checked = style.name !== false;
  $('g-name-label').textContent = hasName ? TEXT.nameOnRocket(settings.name.trim()) : '';
  $('g-name').onchange = () => { setStyle({ name: $('g-name').checked }); sfx.select(); onChange(); };
}
