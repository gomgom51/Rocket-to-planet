// The trip around the Sun. The rocket, its shield open towards the Sun like a
// real solar probe, flies one whole turn in four parts; at each stop there is
// something to look at and to touch: a loop of hot gas, a sunspot, a comet
// and, very far away, the Earth. Nothing can go wrong and nothing hurries.

import { THREE, createSky, createPlanet } from './gfx.js';
import { BaseActivity } from './activities.js';
import { createCometTails, glowSprite } from './models.js';
import { PLANETS, TEXT } from './data.js';
import { tween, wait, lerp, smooth, easeOutCubic, easeInOutCubic } from './util.js';
import { getStyle } from './progress.js';
import { settings } from './settings.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const R = 10;           // the Sun
const ORBIT = 17.5;     // path of the rocket
const SCALE = 1.6;      // size of the rocket on its orbit
const ELEVATION = 0.85; // the camera looks down: the whole turn stays in sight
const START = Math.PI / 2;

function sunMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, uTime: { value: 0 }, uSpot: { value: V3(0, 0, 1) }, uSpotK: { value: 0 } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vP = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `
      uniform sampler2D map; uniform float uTime; uniform vec3 uSpot; uniform float uSpotK;
      varying vec2 vUv; varying vec3 vN; varying vec3 vP;
      void main(){
        // the surface boils: two copies of the picture slide over each other
        vec2 w = vec2(sin(vUv.y * 40.0 + uTime * 0.35), cos(vUv.x * 50.0 - uTime * 0.3)) * 0.0022;
        vec3 a = texture2D(map, vUv + w).rgb;
        vec3 b = texture2D(map, vUv * vec2(2.0, 2.0) - w * 1.6 + vec2(uTime * 0.0012, 0.0)).rgb;
        float l = dot(a, vec3(0.5, 0.4, 0.1)) * 0.6 + dot(b, vec3(0.5, 0.4, 0.1)) * 0.55;
        float mu = max(dot(normalize(vN), normalize(cameraPosition - vP)), 0.0);
        // sunspots: a dark heart, a softer striped edge
        vec3 n = normalize(vN);
        vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), uSpot));
        vec3 up = cross(uSpot, side);
        vec2 q = vec2(dot(n, side), dot(n, up));
        float dark = 0.0;
        float edge = 0.0;
        for (int i = 0; i < 3; i++) {
          vec2 c = i == 0 ? vec2(0.0) : i == 1 ? vec2(0.3, 0.1) : vec2(0.41, -0.03);
          float r0 = i == 0 ? 0.15 : i == 1 ? 0.07 : 0.042;
          vec2 d = q - c;
          float ang = atan(d.y, d.x);
          float r = length(d) / (r0 * (1.0 + 0.10 * sin(ang * 3.0 + 1.0) + 0.05 * sin(ang * 7.0)));
          float stripes = 0.5 + 0.5 * sin(ang * 42.0 + sin(r * 9.0));
          dark = max(dark, 1.0 - smoothstep(0.42, 0.56, r));
          edge = max(edge, (1.0 - smoothstep(0.88, 1.12, r)) * (0.6 + 0.3 * stripes));
        }
        float seen = uSpotK * step(0.0, dot(n, uSpot));
        vec3 deep = vec3(0.78, 0.13, 0.0);
        vec3 mid = vec3(1.0, 0.42, 0.03);
        vec3 hot = vec3(1.0, 0.86, 0.42);
        float v = pow(l, 1.5) * (0.42 + 0.62 * mu);
        vec3 col = mix(deep, mid, smoothstep(0.08, 0.42, v));
        col = mix(col, hot, smoothstep(0.4, 1.0, v));
        col = mix(col, vec3(1.0, 0.55, 0.12), pow(1.0 - mu, 4.0) * 0.8); // thin bright rim
        col = mix(col, vec3(0.62, 0.1, 0.0), edge * seen);
        col = mix(col, vec3(0.06, 0.01, 0.0), dark * seen);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

// Halo with long soft rays, always facing the camera.
function createCorona() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime; varying vec2 vP;
      void main(){
        float r = length(vP) / ${R.toFixed(1)};
        float a = atan(vP.y, vP.x);
        float rays = 0.62 + 0.2 * sin(a * 5.0 + uTime * 0.05 + 1.0) + 0.14 * sin(a * 11.0 - uTime * 0.08) + 0.08 * sin(a * 23.0 + uTime * 0.11 + r * 2.0);
        float d = max(r - 0.9, 0.0);
        float edge = 1.0 - smoothstep(2.0, 3.0, r);
        float glow = (0.95 * exp(-d * 6.5) + 0.36 * exp(-d * 1.9) * rays) * edge;
        vec3 c = mix(vec3(1.0, 0.36, 0.08), vec3(1.0, 0.78, 0.42), exp(-d * 4.0));
        gl_FragColor = vec4(c * glow, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 6, R * 6), mat);
  mesh.renderOrder = -1;
  return mesh;
}

// Prominence: strands of glowing gas arching over the edge of the Sun.
// Built standing on y = 0, in the XY plane.
function createLoop() {
  const group = new THREE.Group();
  const uTime = { value: 0 };
  for (let i = 0; i < 14; i++) {
    const f = (i - 6.5) / 6.5;
    const w = 1.9 + 0.5 * Math.abs(f) + Math.random() * 0.25;
    const h = 5.0 + f * 0.9 + Math.random() * 0.3;
    const z = f * 0.55;
    const curve = new THREE.CatmullRomCurve3([
      V3(-w, -1.2, z), V3(-w * 1.08, h * 0.3, z * 1.3), V3(-w * 0.72, h * 0.8, z), V3(0, h, z * 0.6),
      V3(w * 0.72, h * 0.78, z), V3(w * 1.08, h * 0.28, z * 1.3), V3(w, -1.2, z),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.14 + Math.random() * 0.22, 8), new THREE.ShaderMaterial({
      uniforms: { uTime, uSeed: { value: Math.random() * 10 } },
      vertexShader: `
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform float uTime; uniform float uSeed; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          float flow = 0.55 + 0.3 * sin(vUv.x * 26.0 - uTime * 1.6 + uSeed) + 0.2 * sin(vUv.x * 61.0 - uTime * 2.3 + uSeed * 3.0);
          float soft = pow(abs(dot(vN, vV)), 1.4);
          vec3 c = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.7, 0.3), flow * soft);
          gl_FragColor = vec4(c * soft * flow * 0.6, 1.0);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    })));
  }
  group.userData.uTime = uTime;
  return group;
}

// Path already flown: a dashed golden arc.
function createTrail() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uK; varying vec2 vP;
      void main(){
        float turn = fract((${START.toFixed(5)} - atan(vP.y, vP.x)) / 6.28318);
        float dash = step(fract(turn * 48.0), 0.62);
        float done = step(turn, uK);
        float a = done > 0.5 ? dash : dash * 0.16;
        gl_FragColor = vec4(mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.85, 0.4), done), a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  const geo = new THREE.RingGeometry(ORBIT - 0.16, ORBIT + 0.16, 160, 1);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

export class SunScene extends BaseActivity {
  constructor(assets) {
    super();
    this.sky = createSky(assets.milkyway, { radius: 1500 });
    this.scene.add(this.sky);
    this.sun = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 48), sunMaterial());
    this.sun.material.uniforms.map.value = assets.small.sun;
    this.corona = createCorona();
    this.loop = createLoop();
    this.trail = createTrail();
    this.scene.add(this.sun, this.corona, this.loop, this.trail);

    // sunlight on the rocket, and a soft light from the viewer
    this.scene.add(new THREE.PointLight(0xffc27a, 3.4, 0, 0));
    this.fill = new THREE.DirectionalLight(0xdfe8ff, 1.7);
    this.scene.add(this.fill, new THREE.AmbientLight(0xffd9b0, 0.35));

    this.rocket = this.styledRocket();
    this.scene.add(this.rocket);

    this.comet = createCometTails(0.55);
    this.scene.add(this.comet);
    this.earth = createPlanet(PLANETS.earth, assets.small.earth, { radius: 1, segments: 32 });
    this.earthDot = glowSprite(0x7fc0ff, 2.6, 0.9);
    this.scene.add(this.earth.group, this.earthDot);
    this.marker = glowSprite(0xffffff, 5, 0);
    this.scene.add(this.marker);

    this.dir = V3(0, Math.sin(ELEVATION), Math.cos(ELEVATION)); // from the Sun to the camera
    this.reset();
  }

  setTexture(tex) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    this.sun.material.uniforms.map.value = tex;
  }

  resize(w, h) {
    super.resize(w, h);
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    // the whole orbit, with the rocket outside it, fits on the screen
    this.wide = Math.max(23.5 / (tanV * this.camera.aspect), 21 / (tanV * 0.72));
    this.place();
  }

  reset() {
    this.timed = [];
    this.tapHandler = null;
    this.t = 0;
    this.angle = START;    // the rocket on its orbit
    this.turn = 0;         // part of the turn already flown
    this.near = 1;         // 1: rocket next to the camera, 0: on its orbit
    this.far = 1;          // 1: the Sun is still far away
    this.zoom = 0;         // towards `focus`
    this.focus = V3();
    this.shift = 0.13;     // the picture is moved up, above the text
    this.target = null;
    this.rocket.userData.applyStyle(getStyle(), settings.name.trim());
    this.rocket.userData.setThrust(0.7);
    this.sun.material.uniforms.uSpotK.value = 0;
    this.sun.rotation.y = 0;
    this.trail.visible = this.loop.visible = this.comet.visible = this.earthDot.visible = this.earth.group.visible = false;
    this.glowing = false;
    if (this.wide) this.place();
  }

  // Camera, then the things that depend on it.
  place() {
    const cam = this.camera;
    const dist = this.wide * lerp(1, 0.45, this.zoom) * lerp(1, 0.62, this.near) * (1 + this.far * 7);
    const look = this.focus.clone().multiplyScalar(this.zoom);
    cam.position.copy(this.dir).multiplyScalar(dist).add(look);
    cam.lookAt(look);
    if (this.height > 1) cam.setViewOffset(this.width, this.height, 0, this.height * this.shift, this.width, this.height);
    cam.updateMatrixWorld();
    this.fill.position.copy(cam.position);
    this.sky.position.copy(cam.position);
    this.corona.quaternion.copy(cam.quaternion);

    const right = V3().setFromMatrixColumn(cam.matrixWorld, 0);
    const up = V3().setFromMatrixColumn(cam.matrixWorld, 1);
    const front = V3().setFromMatrixColumn(cam.matrixWorld, 2).negate();
    // --- rocket: next to the camera (flying up into the picture) or on its orbit
    const out = V3(Math.cos(this.angle), 0, Math.sin(this.angle));
    const orbitPos = out.clone().multiplyScalar(ORBIT + 2.6 * SCALE);
    const nearPos = cam.position.clone().addScaledVector(front, 13).addScaledVector(up, -3.9).addScaledVector(right, -0.7);
    const nearDir = front.clone().multiplyScalar(0.75).addScaledVector(up, 0.8).addScaledVector(right, 0.32).normalize();
    const k = smooth(this.near);
    this.rocket.position.copy(orbitPos).lerp(nearPos, k);
    this.rocket.scale.setScalar(lerp(SCALE, 1, k));
    const dir = out.negate().lerp(nearDir, k).normalize();
    // nose towards the Sun, porthole towards the camera
    const z = cam.position.clone().sub(this.rocket.position).projectOnPlane(dir).normalize();
    const x = V3().crossVectors(dir, z);
    this.rocket.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z));

    if (!this.target) return;
    const s = 5 + Math.sin(this.t * 4) * 1.2;
    this.marker.position.copy(this.target.pos).addScaledVector(this.dir, 1);
    this.marker.scale.set(s, s, 1);
  }

  update(dt) {
    this.t += dt;
    this.sky.rotation.y += dt * 0.003;
    this.sun.rotation.y += dt * 0.012;
    this.sun.material.uniforms.uTime.value = this.t;
    this.corona.material.uniforms.uTime.value = this.t;
    this.loop.userData.uTime.value = this.t;
    this.comet.userData.update(this.t);
    this.earth.update(dt);
    this.trail.material.uniforms.uK.value = this.turn;
    this.rocket.userData.update(dt);
    this.marker.material.opacity = this.glowing ? 0.28 + 0.22 * Math.sin(this.t * 4) : 0;
    this.updateTimed(dt);
    this.place();
  }

  // The Sun comes closer.
  async approach() {
    await tween(4.6, (k) => { this.far = 1 - k; }, (t) => 1 - Math.pow(1 - t, 4));
    this.rocket.userData.setThrust(0.3);
  }

  // A button to open the shield, then the rocket takes its place on the orbit.
  async openShield(api) {
    await api.say(TEXT.sunHot);
    let opened = false;
    this.idleReminder(api, TEXT.sunHot, () => opened);
    await new Promise((resolve) => { api.showButton(TEXT.shieldButton, resolve); });
    opened = true;
    api.guard();
    api.hideButton();
    api.sfx.whoosh();
    await tween(2.2, (k) => this.rocket.userData.openShield(k), easeInOutCubic);
    api.sfx.good();
    api.addStars(1);
    await api.say(TEXT.shieldOpen);
    this.rocket.userData.setThrust(0.8);
    this.trail.visible = true;
    api.speak(TEXT.sunTurn);
    api.banner(TEXT.sunTurn);
    await tween(3, (k) => { this.near = 1 - k; this.shift = lerp(0.13, 0.05, k); }, easeInOutCubic);
    this.rocket.userData.setThrust(0.25);
    await wait(1.2);
    api.guard();
    api.hideBanner();
  }

  // One part of the turn, up to `turn` (0 to 1).
  async fly(turn) {
    const from = this.turn;
    this.rocket.userData.setThrust(0.7);
    await tween(4.2, (k) => {
      this.turn = lerp(from, turn, k);
      this.angle = START - this.turn * Math.PI * 2;
    }, easeInOutCubic);
    this.rocket.userData.setThrust(0.25);
  }

  // What there is to touch at each stop.
  stops() {
    const right = V3(1, 0, 0);
    const up = V3().crossVectors(this.dir, right).normalize();
    const at = (x, y, z = 0) => V3().addScaledVector(right, x).addScaledVector(up, y).addScaledVector(this.dir, z);
    return [
      {
        text: TEXT.sunLoop,
        show: () => {
          const edge = at(0.72, 0.69).normalize();
          this.loop.position.copy(edge).multiplyScalar(R * 0.97);
          const side = V3().crossVectors(edge, this.dir).normalize();
          this.loop.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, edge, V3().crossVectors(side, edge)));
          this.loop.visible = true;
          this.pos = edge.multiplyScalar(R * 1.2);
          return tween(2.4, (k) => this.loop.scale.set(1, Math.max(0.02, k), 1), easeOutCubic);
        },
      },
      {
        text: TEXT.sunSpot,
        show: () => {
          const c = at(-0.12, 0.12, 1).normalize();
          this.sun.material.uniforms.uSpot.value.copy(c);
          this.pos = c.multiplyScalar(R);
          return tween(2, (k) => { this.sun.material.uniforms.uSpotK.value = k; });
        },
      },
      {
        text: TEXT.sunComet,
        show: () => {
          const from = at(-7, 27, 4);
          const to = at(-7.5, 13.5, 4);
          this.comet.visible = true;
          this.pos = to;
          return tween(3, (k) => {
            this.comet.position.copy(from).lerp(to, k);
            // the tail always points away from the Sun
            this.comet.quaternion.setFromUnitVectors(V3(0, 1, 0), this.comet.position.clone().normalize());
          }, easeOutCubic);
        },
      },
      {
        text: TEXT.sunEarth,
        show: () => {
          this.pos = at(10.5, 17);
          this.earthDot.position.copy(this.pos);
          this.earthDot.visible = true;
          this.earth.group.position.copy(this.pos);
          this.earth.setSun(at(-0.5, -0.4, 0.75));
          this.earth.group.scale.setScalar(0.12);
          this.earth.group.visible = true;
          return tween(1.5, (k) => { this.earthDot.material.opacity = 0.9 * k; });
        },
        // seen in a telescope: it grows for a moment
        found: () => tween(1.2, (k) => {
          this.earth.group.scale.setScalar(lerp(0.12, 2.2, k));
          this.earthDot.material.opacity = 0.9 - 0.55 * k;
          this.earthDot.scale.setScalar(lerp(2.6, 7.5, k));
        }, easeOutCubic),
      },
    ];
  }

  async lookFor(api, stop) {
    await stop.show();
    api.guard();
    const pos = this.pos;
    this.target = { pos };
    this.focus.copy(pos);
    await Promise.all([api.say(stop.text.find), tween(1.6, (k) => { this.zoom = k * 0.75; }, easeInOutCubic)]);
    let done = false;
    this.idleReminder(api, stop.text.find, () => done);
    // a soft light shows where to touch
    this.glowing = true;
    const tap = await new Promise((resolve) => {
      this.tapHandler = (x, y) => {
        this.lastTap = this.t;
        const p = this.toScreen(pos);
        if (Math.hypot(x - p.x, y - p.y) > Math.max(84, this.width * 0.2)) { api.sfx.gentle(); return; }
        resolve({ x, y });
      };
    });
    done = true;
    this.tapHandler = null;
    this.glowing = false;
    api.sfx.good();
    api.addStars(1, tap.x, tap.y);
    this.sparkle(pos.clone().addScaledVector(this.dir, 1.5), 0xfff0b0);
    await Promise.all([stop.found ? stop.found() : null, api.say(stop.text.fact)]);
    api.guard();
    api.hideBanner();
    await tween(1.2, (k) => { this.zoom = 0.75 * (1 - k); }, easeInOutCubic);
    this.target = null;
  }

  async run(api) {
    await this.openShield(api);
    const stops = this.stops();
    api.goal(0, stops.length);
    for (let i = 0; i < stops.length; i++) {
      await this.fly((i + 1) / stops.length);
      api.guard();
      await this.lookFor(api, stops[i]);
      api.guard();
      api.goal(i + 1, stops.length);
    }
    api.sfx.unlock();
    await api.say(TEXT.sunDone);
    await api.say(TEXT.sunEyes);
    api.goal(null);
  }
}
