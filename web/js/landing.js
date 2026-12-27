// Coming back to Earth: through the atmosphere, parachutes (opened by the
// child), landing on the sea, and a boat that comes to say hello.
// The rocket waits under the clouds until the parachutes are opened: there is
// no hurry and nothing can go wrong.

import { THREE, createSky, Particles, smokeTexture } from './gfx.js';
import { BaseActivity } from './activities.js';
import { createParachutes, createBoat, glowSprite } from './models.js';
import { TEXT } from './data.js';
import { tween, wait, clamp, lerp, smooth, easeOutCubic, easeInOutCubic } from './util.js';
import { getStyle } from './progress.js';
import { settings } from './settings.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function seaTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#1f6fa8';
  g.fillRect(0, 0, 512, 512);
  // small waves, drawn again on the other side so that the edges match
  for (let i = 0; i < 700; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 14 + Math.random() * 46;
    g.strokeStyle = Math.random() < 0.55 ? `rgba(130,200,235,${0.1 + Math.random() * 0.25})` : `rgba(10,60,110,${0.15 + Math.random() * 0.25})`;
    g.lineWidth = 1.5 + Math.random() * 3;
    for (const dx of [0, -512]) {
      for (const dy of [0, -512]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.quadraticCurveTo(x + dx + w / 2, y + dy - 5, x + dx + w, y + dy);
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(130, 130);
  t.anisotropy = 8;
  return t;
}

const HIGH = 420;     // altitude at the start (black sky)
const CLOUDS = 130;   // altitude where the rocket waits for its parachutes
const FLOAT = -1.3;   // the rocket floats with its engine under water

export class LandingScene extends BaseActivity {
  constructor(assets) {
    super();
    this.horizon = new THREE.Color(0xcfe6f5);
    this.scene.fog = new THREE.Fog(this.horizon.clone(), 60, 900);
    this.skyU = {
      uTop: { value: new THREE.Color(0x2f74cf) },
      uHorizon: { value: this.horizon.clone() },
      uFade: { value: 1 },
    };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
      uniforms: this.skyU,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      // high up: black sky, with the blue glow of the air near the horizon
      fragmentShader: `
        uniform vec3 uTop; uniform vec3 uHorizon; uniform float uFade; varying vec3 vDir;
        void main(){
          float h = max(normalize(vDir).y, 0.0);
          vec3 day = mix(uHorizon, uTop, pow(h, 0.45));
          vec3 high = mix(vec3(0.16, 0.42, 0.85), vec3(0.0, 0.0, 0.012), smoothstep(0.0, 0.32, h));
          gl_FragColor = vec4(mix(day, high, uFade), 1.0);
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    }));
    this.dome.renderOrder = -20;
    this.scene.add(this.dome);
    this.stars = createSky(assets.milkyway, { radius: 1300 });
    this.scene.add(this.stars);
    this.sun = new THREE.DirectionalLight(0xfff2dc, 2.7);
    this.sun.position.set(40, 60, 50);
    this.scene.add(this.sun, new THREE.HemisphereLight(0xcfe4ff, 0x2a5a80, 1.1));

    this.seaTex = seaTexture();
    this.sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ map: this.seaTex, roughness: 0.45, metalness: 0.05 }));
    this.sea.rotation.x = -Math.PI / 2;
    this.scene.add(this.sea);

    // blue light of the air along the horizon, seen from high up
    this.limb = glowSprite(0x5aa8ff, 1, 0);
    this.limb.scale.set(2600, 420, 1);
    this.limb.material.fog = false;
    this.scene.add(this.limb);

    // clouds rising past the rocket (it looks like falling)
    this.clouds = [];
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTexture, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      const size = 14 + Math.random() * 26;
      s.scale.set(size * 1.7, size, 1);
      s.material.rotation = (Math.random() - 0.5) * 0.5;
      this.scene.add(s);
      const side = i % 2 ? 1 : -1;
      this.clouds.push({ s, x: side * (6 + Math.random() * 45), z: -25 - Math.random() * 70, y: (Math.random() - 0.5) * 120 });
    }

    this.ship = new THREE.Group();
    this.rocket = this.styledRocket();
    this.ship.add(this.rocket);
    this.chutes = createParachutes();
    this.chutes.position.y = 4.3;
    this.ship.add(this.chutes);
    // warm glow of the air under the rocket
    this.heat = [glowSprite(0xff7a2a, 5, 0), glowSprite(0xffc36a, 3, 0)];
    this.heat.forEach((s) => { s.position.set(0, -0.5, 0.3); this.ship.add(s); });
    this.scene.add(this.ship);
    this.boat = createBoat();
    this.scene.add(this.boat);
    this.particles = new Particles(this.scene, 90);
    this.reset();
  }

  resize(w, h) {
    super.resize(w, h);
    this.portrait = w < h;
  }

  reset() {
    this.timed = [];
    this.tapHandler = null;
    this.rocket.userData.applyStyle(getStyle(), settings.name.trim());
    this.rocket.userData.setThrust(0);
    this.particles.clear();
    this.alt = HIGH;
    this.fall = 45;        // how fast the clouds go by
    this.heatK = 0;
    this.chuteK = 0;
    this.chutes.visible = false;
    this.chutes.scale.setScalar(1);
    this.floating = false;
    this.zoom = 0;
    this.boat.visible = false;
    this.boat.position.set(24, 0, -9);
    this.emit = 0;
  }

  async run(api) {
    this.reset();
    // 1. through the atmosphere
    tween(2.5, (k) => { this.heatK = k; }, smooth);
    tween(9, (k) => { this.alt = lerp(HIGH, CLOUDS, k); }, easeInOutCubic);
    await Promise.all([api.say(TEXT.airIntro), wait(7.5)]);
    tween(1.8, (k) => { this.heatK = 1 - k; });
    await wait(1.6);

    // 2. parachutes: a button, or a touch anywhere
    api.banner(TEXT.chuteIntro);
    api.speak(TEXT.chuteIntro);
    let open = false;
    this.idleReminder(api, TEXT.chuteIntro, () => open);
    await new Promise((resolve) => {
      const go = () => {
        if (open) return;
        open = true;
        this.tapHandler = null;
        api.hideButton();
        resolve();
      };
      api.showButton(TEXT.chuteButton, go);
      this.tapHandler = go;
    });
    api.guard();
    api.sfx.whoosh();
    api.addStars(1);
    this.chutes.visible = true;
    tween(1.4, (k) => { this.chuteK = k; }, easeOutCubic);
    tween(1.6, (k) => { this.fall = lerp(45, 7, k); this.zoom = k; }, smooth);
    await api.say(TEXT.chuteOpen);

    // 3. slowly down to the sea
    api.banner(TEXT.seaSoon);
    api.speak(TEXT.seaSoon);
    await tween(8, (k) => { this.alt = lerp(CLOUDS, FLOAT, k); }, (t) => 1 - Math.pow(1 - t, 1.7));
    api.guard();
    this.floating = true;
    this.fall = 0;
    this.splash();
    api.sfx.splash();
    api.banner(TEXT.splash);
    api.speak(TEXT.splash);
    tween(2.6, (k) => { this.chuteK = 1 - k; this.zoom = 1 - k * 0.75; }, smooth).then(() => { this.chutes.visible = false; });
    await wait(3);

    // 4. the boat
    this.boat.visible = true;
    await Promise.all([
      tween(4.5, (k) => { this.boat.position.x = lerp(24, this.portrait ? 2.3 : 6, k); }, easeOutCubic),
      (async () => { await wait(1.2); api.sfx.horn(); api.banner(TEXT.boat); api.speak(TEXT.boat); })(),
    ]);
    api.guard();
    let waved = false;
    this.idleReminder(api, TEXT.boat, () => waved);
    await new Promise((resolve) => {
      const wave = () => {
        if (waved) return;
        waved = true;
        this.tapHandler = null;
        api.hideButton();
        resolve();
      };
      api.showButton(TEXT.wave, wave);
      this.tapHandler = wave;
    });
    api.guard();
    this.boat.userData.wave();
    api.sfx.hello();
    api.addStars(1);
    await Promise.all([api.say(TEXT.boatReply), wait(2.5)]);
  }

  splash() {
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 3.5;
      this.particles.emit(V3(Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6), V3(Math.cos(a) * sp, 2.5 + Math.random() * 6, Math.sin(a) * sp),
        { life: 1.3 + Math.random() * 1.2, size0: 0.5, size1: 2.4, opacity: 0.8, drag: 1.4, color0: 0xffffff, color1: 0xd8f0ff });
    }
  }

  update(dt) {
    this.t += dt;
    const t = this.t;
    // sky: black high up, blue below the clouds
    const fade = smooth(clamp((this.alt - 170) / 190, 0, 1));
    this.skyU.uFade.value = fade;
    this.stars.setOpacity(fade);
    this.scene.fog.color.copy(this.horizon).lerp(new THREE.Color(0x2a6cd0), fade);
    this.scene.fog.far = lerp(1100, 380, clamp(this.alt / 300, 0, 1));
    this.seaTex.offset.set(Math.sin(t * 0.12) * 0.06, t * 0.012);

    // rocket: hangs under its parachutes, then bobs on the water
    const swing = this.floating ? 0.05 : 0.02 + 0.05 * this.chuteK;
    this.ship.rotation.z = Math.sin(t * 1.1) * swing;
    this.ship.rotation.x = Math.sin(t * 0.8 + 1) * swing * 0.5;
    this.ship.position.set(0, this.alt + (this.floating ? Math.sin(t * 1.7) * 0.14 : 0), 0);
    this.rocket.rotation.y = -0.3 + Math.sin(t * 0.3) * 0.15;
    this.rocket.userData.update(dt);
    // the canopies open one after the other, and fold on the water
    this.chutes.userData.canopies.forEach((c, i) => {
      const k = clamp(this.chuteK * 1.5 - i * 0.25, 0.02, 1);
      // scaled from the nose of the rocket, where the cords are tied
      c.position.copy(c.userData.home).multiplyScalar(k);
      c.scale.setScalar(k);
    });
    this.heat.forEach((s, i) => {
      s.material.opacity = this.heatK * (0.75 + Math.sin(t * (9 + i * 4)) * 0.12);
      s.scale.setScalar((i ? 3.2 : 6) * (0.9 + Math.sin(t * (7 + i * 3)) * 0.06));
    });
    this.emit += dt * 26 * this.heatK;
    while (this.emit > 1) {
      this.emit -= 1;
      const side = Math.random() < 0.5 ? -1 : 1;
      this.particles.emit(this.ship.localToWorld(V3(side * (0.3 + Math.random() * 0.4), -0.3, 0.2)), V3(side * (0.5 + Math.random()), 7 + Math.random() * 4, 0),
        { life: 0.9, size0: 0.7, size1: 0.2, opacity: 0.6 * this.heatK, drag: 0.2, color0: 0xffd08a, color1: 0xff6a20 });
    }
    this.particles.update(dt);

    // clouds
    const show = clamp((330 - this.alt) / 120, 0, 1) * 0.85;
    this.clouds.forEach((c) => {
      c.y += this.fall * dt;
      if (c.y > 60) c.y -= 120;
      const y = this.alt + c.y;
      c.s.position.set(c.x, y, c.z);
      // none in the water
      c.s.material.opacity = show * clamp((y - 14) / 25, 0, 1) * clamp((60 - Math.abs(c.y)) / 15, 0, 1);
    });

    if (this.boat.visible) {
      this.boat.position.y = Math.sin(t * 1.3) * 0.12;
      this.boat.rotation.z = Math.sin(t * 1.1 + 1) * 0.03;
      this.boat.userData.update(dt);
    }
    this.updateTimed(dt);

    // camera: closer for the rocket alone, further back with the parachutes
    const dist = lerp(this.portrait ? 13.5 : 15, this.portrait ? 21 : 24, this.zoom);
    const y = Math.max(this.alt, FLOAT) + lerp(2, 4.6, this.zoom);
    this.camera.position.set(Math.sin(t * 0.2) * 0.6, y + 1.2, dist);
    this.camera.lookAt(0, y, 0);
    this.limb.position.set(0, y - this.alt * 0.4, -800);
    this.limb.material.opacity = fade * 0.8;
    this.dome.position.copy(this.camera.position);
    this.stars.position.copy(this.camera.position);
  }
}
