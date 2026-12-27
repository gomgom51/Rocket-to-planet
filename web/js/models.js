// Procedural 3D models: space station, friendly ship, rover, astronaut,
// crystals, rocks, shooting stars, comet nucleus and tails.

import * as THREE from '../vendor/three.module.min.js';
import { glowTexture } from './gfx.js'; // only used inside functions (no import cycle at load time)

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const glowSprite = (color, size, opacity = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity }));
  s.scale.set(size, size, 1);
  return s;
};
export { glowSprite };

// Cheap smooth 3D noise made of sines (enough to roughen rocks).
const bump = (x, y, z, s) => Math.sin(x * 3.1 + s) * Math.sin(y * 2.7 + s * 1.3) * Math.sin(z * 3.3 + s * 0.7)
  + 0.5 * Math.sin(x * 7.3 + s * 2.1) * Math.sin(y * 6.1 + s) * Math.sin(z * 5.7 + s * 1.7);

// ---------------------------------------------------------------------------
// Rocks
// ---------------------------------------------------------------------------
export function rockGeometry(seed = Math.random() * 100, detail = 1, rough = 0.28) {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + rough * bump(v.x, v.y, v.z, seed);
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y * 0.8, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------------------
// Comet nucleus (two lobes) and its tails
// ---------------------------------------------------------------------------
export function cometGeometry(radius) {
  const g = new THREE.SphereGeometry(radius, 64, 32);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(radius);
    v.x *= 1.55;
    const waist = 1 - 0.28 * Math.exp(-((v.x * 2.2) ** 2));
    v.y *= waist;
    v.z *= waist;
    v.multiplyScalar(1 + 0.12 * bump(v.x, v.y, v.z, 4.2));
    p.setXYZ(i, v.x * radius, v.y * radius, v.z * radius);
  }
  g.computeVertexNormals();
  return g;
}

// A comet tail as seen in photographs: a soft ribbon that always faces the
// camera (it turns around its own axis), starting at the head and widening
// along +Y. `bend` curves it sideways (the dust tail lags behind the comet).
// `kind` 0: broad dust tail, smooth with faint streaks; 1: thin ion tail
// made of a few wavy streamers.
function tailRibbon({ length, width0, width1, bend = 0, c0, c1, alpha, kind }) {
  const g = new THREE.PlaneGeometry(2, 1, 8, 96);
  g.translate(0, 0.5, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uLen: { value: length }, uW0: { value: width0 }, uW1: { value: width1 }, uBend: { value: bend },
      uC0: { value: new THREE.Color(c0) }, uC1: { value: new THREE.Color(c1) },
      uAlpha: { value: alpha }, uTime: { value: 0 }, uKind: { value: kind },
    },
    vertexShader: `
      uniform float uLen; uniform float uW0; uniform float uW1; uniform float uBend;
      varying vec2 vUv;
      void main() {
        float s = position.y;
        vec3 center = vec3(uBend * s * s * uLen, s * uLen, 0.0);
        vec3 tang = normalize(vec3(2.0 * uBend * s * uLen, uLen, 0.0));
        vec3 camL = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        vec3 side = cross(tang, normalize(camL - center));
        float sl = length(side);
        side = sl > 1e-4 ? side / sl : vec3(1.0, 0.0, 0.0);
        float w = mix(uW0, uW1, pow(s, 0.65));
        vUv = vec2(position.x, s);
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(center + side * position.x * w, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uC0; uniform vec3 uC1; uniform float uAlpha; uniform float uTime; uniform float uKind;
      varying vec2 vUv;
      void main() {
        float s = vUv.y;
        float x = vUv.x;
        float head = smoothstep(0.0, 0.05, s);
        float a;
        if (uKind < 0.5) {
          // dust: bright near the head, soft edges, faint fanning streaks
          float prof = exp(-x * x * 2.6);
          float streaks = 0.82 + 0.18 * sin(x * 21.0 + s * 5.0) * sin(x * 9.0 - s * 3.0 + 1.3);
          float edge = 0.35 * exp(-pow((x - 0.62) * 5.0, 2.0)); // brighter leading edge
          a = (prof * streaks + edge * prof) * pow(1.0 - s, 1.7);
        } else {
          // ion: a central streamer and two thinner wavy ones
          float w1 = 0.38 + 0.08 * sin(s * 9.0 + uTime * 0.8);
          float w2 = -0.42 + 0.07 * sin(s * 7.0 - uTime * 0.6 + 2.0);
          float prof = exp(-x * x * 18.0) + 0.55 * exp(-pow((x - w1) * 9.0, 2.0)) + 0.45 * exp(-pow((x - w2) * 10.0, 2.0));
          prof *= 0.85 + 0.15 * sin(s * 40.0 - uTime * 2.0);
          a = prof * pow(1.0 - s, 1.1);
        }
        a *= head * uAlpha;
        vec3 c = mix(uC0, uC1, smoothstep(0.0, 0.7, s));
        gl_FragColor = vec4(c * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false; // the shader moves the vertices
  return mesh;
}

// Tails and glowing head (coma) of a comet, like in photographs. The tails
// point away from the Sun (setSun() in createPlanet turns this group).
export function createCometTails(radius) {
  const group = new THREE.Group();
  const dust = tailRibbon({
    length: radius * 15, width0: radius * 0.9, width1: radius * 5.5, bend: 0.16,
    c0: 0xfffaf0, c1: 0xffd9a8, alpha: 0.95, kind: 0,
  });
  const ion = tailRibbon({
    length: radius * 22, width0: radius * 0.5, width1: radius * 1.6, bend: -0.015,
    c0: 0xc8e6ff, c1: 0x4f9dff, alpha: 1.0, kind: 1,
  });
  group.add(dust, ion);
  // the coma: a large soft blue-green haze, a brighter halo and a star-like core
  const haze = glowSprite(0x9fe9d6, radius * 6.5, 0.28);
  const halo = glowSprite(0xe6fff6, radius * 2.8, 0.85);
  const core = glowSprite(0xffffff, radius * 1.1, 1);
  for (const sp of [haze, halo, core]) sp.renderOrder = 2;
  group.add(haze, halo, core);
  group.userData.update = (t) => {
    ion.material.uniforms.uTime.value = t;
    dust.material.uniforms.uTime.value = t;
    core.material.opacity = 0.9 + 0.1 * Math.sin(t * 2.1);
  };
  return group;
}

// ---------------------------------------------------------------------------
// Space station
// ---------------------------------------------------------------------------
const solarTex = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#0d1d44';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) {
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = `rgb(${20 + Math.random() * 15},${40 + Math.random() * 25},${95 + Math.random() * 40})`;
      g.fillRect(x + 2, y + 2, 28, 28);
    }
  }
  g.strokeStyle = 'rgba(210,180,90,0.7)';
  g.lineWidth = 3;
  g.strokeRect(2, 2, w - 4, h - 4);
});

export function createStation() {
  const root = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.45, metalness: 0.75 });
  const white = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.5, metalness: 0.15 });
  const panelMat = new THREE.MeshStandardMaterial({ map: solarTex(), roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a640, roughness: 0.35, metalness: 0.8 });
  // main truss
  const truss = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 0.22), metal);
  root.add(truss);
  // solar wings
  for (const x of [-3.3, -2.5, 2.5, 3.3]) {
    for (const s of [1, -1]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.5, 0.02), panelMat);
      p.position.set(x, s * 1.4, 0);
      root.add(p);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.6, 6), metal);
      mast.position.set(x, s * 1.4, 0.03);
      root.add(mast);
    }
  }
  // living modules along Z
  const mod = (len, r, z, mat = white) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24), mat);
    m.rotation.x = Math.PI / 2;
    m.position.z = z;
    root.add(m);
    return m;
  };
  mod(1.4, 0.32, 0.9);
  mod(1.1, 0.32, -0.6);
  mod(0.9, 0.26, -1.6, gold);
  const node = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 16), white);
  root.add(node);
  // radiators
  for (const s of [1, -1]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 1.4), white);
    r.position.set(s * 0.9, -0.45, 0);
    root.add(r);
  }
  // blinking lights
  const lights = [glowSprite(0xff4040, 0.5), glowSprite(0x40ff70, 0.5), glowSprite(0xffffff, 0.45)];
  lights[0].position.set(-3.65, 0, 0);
  lights[1].position.set(3.65, 0, 0);
  lights[2].position.set(0, 0, 1.7);
  root.add(...lights);
  let t = 0;
  let wave = 0;
  root.userData = {
    update(dt) {
      t += dt;
      wave = Math.max(0, wave - dt);
      const blink = (Math.sin(t * 4) > 0.3 ? 1 : 0.15);
      lights.forEach((l, i) => { l.material.opacity = wave > 0 ? (Math.sin(t * 18 + i) > 0 ? 1 : 0.2) : (i === 2 ? 0.6 : blink); });
      root.rotation.z += dt * 0.05;
    },
    wave() { wave = 2.5; },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Friendly ship (little flying saucer)
// ---------------------------------------------------------------------------
export function createFriendlyShip() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const hull = new THREE.LatheGeometry([
    new THREE.Vector2(0.001, -0.28), new THREE.Vector2(0.55, -0.22), new THREE.Vector2(1.25, -0.04),
    new THREE.Vector2(1.3, 0.02), new THREE.Vector2(0.95, 0.16), new THREE.Vector2(0.5, 0.22), new THREE.Vector2(0.001, 0.24),
  ], 48);
  body.add(new THREE.Mesh(hull, new THREE.MeshStandardMaterial({ color: 0xc9d2e0, roughness: 0.25, metalness: 0.85 })));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x7fe0ff, emissive: 0x2a8cb0, emissiveIntensity: 0.8, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.85 }));
  dome.position.y = 0.2;
  body.add(dome);
  const bulbs = [];
  const colors = [0xff5a5a, 0xffd23f, 0x6cff8a, 0x5ab4ff, 0xff7ae0];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
    b.position.set(Math.cos(a) * 1.18, 0.0, Math.sin(a) * 1.18);
    body.add(b);
    bulbs.push(b);
  }
  const under = glowSprite(0x8fe8ff, 2.2, 0.6);
  under.position.y = -0.35;
  body.add(under);
  let t = 0;
  let spin = 0;
  root.userData = {
    update(dt) {
      t += dt;
      body.rotation.y += dt * 1.2;
      bulbs.forEach((b, i) => { b.visible = Math.sin(t * 6 - i * 0.8) > -0.3; });
      if (spin > 0) {
        spin = Math.max(0, spin - dt);
        body.rotation.z = Math.sin((1 - spin / 1.2) * Math.PI * 2) * 0.6;
        root.position.y += Math.sin((1 - spin / 1.2) * Math.PI) * dt * 2;
      } else {
        body.rotation.z = Math.sin(t * 1.5) * 0.12;
      }
    },
    pirouette() { spin = 1.2; },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Shooting star (golden star sprite with a trail) and ice crystal
// ---------------------------------------------------------------------------
export const starTexture = canvasTex(128, 128, (g, w) => {
  const c = w / 2;
  const grd = g.createRadialGradient(c, c, 0, c, c, c);
  grd.addColorStop(0, 'rgba(255,230,150,0.9)');
  grd.addColorStop(0.35, 'rgba(255,200,80,0.35)');
  grd.addColorStop(1, 'rgba(255,180,60,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, w);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 16 : 40;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
  }
  g.closePath();
  g.fillStyle = '#ffe27a';
  g.shadowColor = '#fff3c0';
  g.shadowBlur = 10;
  g.fill();
});

export function createShootingStar() {
  const g = new THREE.Group();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(3, 3, 1);
  g.add(s);
  const trail = [];
  for (let i = 0; i < 6; i++) {
    const t = glowSprite(0xffd27a, 1.8 - i * 0.22, 0.5 - i * 0.07);
    g.add(t);
    trail.push(t);
  }
  g.userData = { star: s, trail };
  return g;
}

export function createCrystal() {
  const g = new THREE.Group();
  const geo = new THREE.OctahedronGeometry(0.6, 0);
  geo.scale(0.8, 1.5, 0.8);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0xc8f4ff, emissive: 0x58c8ff, emissiveIntensity: 0.55, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.92, flatShading: true,
  }));
  g.add(m, glowSprite(0x9fe6ff, 3.2, 0.7));
  g.userData.mesh = m;
  return g;
}

// ---------------------------------------------------------------------------
// Mars rover
// ---------------------------------------------------------------------------
export function createRover() {
  const root = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xe8e6e0, roughness: 0.5, metalness: 0.2 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x6c6e74, roughness: 0.5, metalness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a640, roughness: 0.35, metalness: 0.8 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.38, 0.9), white);
  body.position.y = 0.62;
  root.add(body);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.8), gold);
  deck.position.y = 0.84;
  root.add(deck);
  const wheels = [];
  for (const x of [-0.55, 0, 0.55]) {
    for (const z of [-0.55, 0.55]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 20), dark);
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.2, z);
      root.add(w);
      wheels.push(w);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), grey);
      leg.position.set(x, 0.42, z * 0.85);
      root.add(leg);
    }
  }
  // mast + camera head
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.75, 10), grey);
  mast.position.set(0.45, 1.2, 0.25);
  root.add(mast);
  const head = new THREE.Group();
  head.position.set(0.45, 1.62, 0.25);
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.2), white);
  head.add(headBox);
  for (const z of [-0.05, 0.05]) {
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), new THREE.MeshStandardMaterial({ color: 0x223355, emissive: 0x335577, roughness: 0.1 }));
    eye.rotation.z = Math.PI / 2;
    eye.position.set(0.17, 0, z);
    head.add(eye);
  }
  root.add(head);
  // arm with a scoop at the front
  const arm = new THREE.Group();
  arm.position.set(0.68, 0.6, -0.2);
  const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.06), grey);
  a1.position.x = 0.25;
  arm.add(a1);
  const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), gold);
  scoop.position.set(0.52, -0.05, 0);
  arm.add(scoop);
  arm.rotation.z = -0.5;
  root.add(arm);
  // antenna
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 16), white);
  ant.position.set(-0.35, 0.95, -0.25);
  root.add(ant);
  root.userData = {
    wheels, arm, head,
    roll(dist) { wheels.forEach((w) => { w.rotation.y += dist / 0.2; }); },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Astronaut
// ---------------------------------------------------------------------------
export function createAstronaut() {
  const root = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x8a8d94, roughness: 0.6, metalness: 0.3 });
  const visor = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.08, metalness: 0.95, emissive: 0x3a2a08 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 6, 16), suit);
  torso.position.y = 1.0;
  root.add(torso);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.24), suit);
  pack.position.set(0, 1.05, -0.3);
  root.add(pack);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16), suit);
  helmet.position.y = 1.58;
  root.add(helmet);
  const vis = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16, -Math.PI * 0.45, Math.PI * 0.9, Math.PI * 0.25, Math.PI * 0.45), visor);
  vis.position.set(0, 1.58, 0.1);
  root.add(vis);
  const limb = (r, len, x, y, z, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), suit);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    root.add(m);
    return m;
  };
  const armL = limb(0.09, 0.4, -0.38, 1.05, 0, 0.35);
  const armR = limb(0.09, 0.4, 0.38, 1.05, 0, -0.35);
  const legL = limb(0.11, 0.42, -0.14, 0.42, 0);
  const legR = limb(0.11, 0.42, 0.14, 0.42, 0);
  for (const x of [-0.14, 0.14]) {
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.3), grey);
    boot.position.set(x, 0.06, 0.04);
    root.add(boot);
  }
  root.userData = { armL, armR, legL, legR };
  return root;
}

// Flag with a gold star, and the child's name if given.
export function createFlag(name) {
  const root = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.8, roughness: 0.3 }));
  pole.position.y = 0.9;
  root.add(pole);
  const tex = canvasTex(512, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, '#3a6fe0');
    grd.addColorStop(1, '#6a4fd0');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(110, h / 2);
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 34 : 80;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fillStyle = '#ffd34a';
    g.fill();
    g.restore();
    if (name) {
      g.fillStyle = '#ffffff';
      let size = 90;
      g.font = `900 ${size}px Nunito, sans-serif`;
      while (g.measureText(name).width > 300 && size > 30) { size -= 6; g.font = `900 ${size}px Nunito, sans-serif`; }
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(name, 345, h / 2);
    }
  });
  const flagGeo = new THREE.PlaneGeometry(1.0, 0.62, 16, 4);
  flagGeo.translate(0.5, 0, 0);
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.7 }));
  flag.position.y = 1.45;
  root.add(flag);
  // a gentle wave (there is no wind on the Moon, but the flag keeps a ripple
  // from being planted, like the real Apollo flags)
  const base = flagGeo.attributes.position.array.slice();
  let t = 0;
  root.userData.update = (dt) => {
    t += dt;
    const p = flagGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3];
      p.setZ(i, Math.sin(x * 6 - t * 2) * 0.04 * x);
    }
    p.needsUpdate = true;
  };
  return root;
}

// ---------------------------------------------------------------------------
// Pictures for the small games (flat, drawn on a canvas)
// ---------------------------------------------------------------------------
const cached = new Map();
function cachedTex(key, w, h, draw) {
  if (!cached.has(key)) cached.set(key, canvasTex(w, h, draw));
  return cached.get(key);
}

function starPath(g, cx, cy, r, inner = 0.52) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * inner : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
}

// Star with a face, mouth closed (smiling) or open (singing).
export function singingStarTexture(color, singing) {
  return cachedTex(`sing-${color}-${singing}`, 256, 256, (g) => {
    g.lineJoin = 'round';
    starPath(g, 128, 134, 92, 0.6);
    g.lineWidth = 40;
    g.strokeStyle = '#ffffff';
    g.stroke();
    g.lineWidth = 28;
    g.strokeStyle = color;
    g.stroke();
    g.fillStyle = color;
    g.fill();
    g.fillStyle = '#2b2440';
    for (const x of [100, 156]) {
      g.beginPath();
      g.ellipse(x, 122, 9, 13, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (const x of [103, 159]) { g.beginPath(); g.arc(x, 117, 4, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(255,90,120,0.35)';
    for (const x of [80, 176]) { g.beginPath(); g.arc(x, 143, 11, 0, Math.PI * 2); g.fill(); }
    if (singing) {
      g.fillStyle = '#5a1f36';
      g.beginPath();
      g.ellipse(128, 158, 17, 21, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ff8aa0';
      g.beginPath();
      g.ellipse(128, 169, 10, 8, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.strokeStyle = '#2b2440';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(128, 142, 17, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    }
  });
}

// Golden star with a number in it.
export function numberStarTexture(n) {
  return cachedTex(`num-${n}`, 160, 160, (g) => {
    g.lineJoin = 'round';
    starPath(g, 80, 84, 60, 0.62);
    g.lineWidth = 18;
    g.strokeStyle = '#ffd34a';
    g.stroke();
    g.fillStyle = '#ffd34a';
    g.fill();
    g.fillStyle = '#4a2c00';
    g.font = '900 68px Nunito, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(n), 80, 88);
  });
}

// Shapes of the satellite's pieces (their names are in TEXT.shapes).
export const SHAPES = { star: '#ffd23f', heart: '#ff7a9c', circle: '#5ab4ff', square: '#5fe08a', triangle: '#ff9a4a' };

function shapePath(g, id) {
  if (id === 'star') { starPath(g, 128, 136, 92, 0.5); return; }
  g.beginPath();
  if (id === 'circle') g.arc(128, 128, 78, 0, Math.PI * 2);
  if (id === 'square') g.rect(56, 56, 144, 144);
  if (id === 'triangle') { g.moveTo(128, 44); g.lineTo(212, 196); g.lineTo(44, 196); }
  if (id === 'heart') {
    g.moveTo(128, 210);
    g.bezierCurveTo(20, 140, 36, 48, 92, 52);
    g.bezierCurveTo(112, 54, 124, 70, 128, 84);
    g.bezierCurveTo(132, 70, 144, 54, 164, 52);
    g.bezierCurveTo(220, 48, 236, 140, 128, 210);
  }
  g.closePath();
}

// hole: the empty place (dark, dashed outline); otherwise the coloured piece.
export function shapeTexture(id, hole) {
  return cachedTex(`shape-${id}-${hole}`, 256, 256, (g) => {
    g.lineJoin = 'round';
    shapePath(g, id);
    if (hole) {
      g.fillStyle = '#10162c';
      g.fill();
      g.setLineDash([20, 12]);
      g.lineWidth = 9;
      g.strokeStyle = '#ffffff';
      g.stroke();
    } else {
      g.lineWidth = 26;
      g.strokeStyle = '#ffffff';
      g.stroke();
      g.lineWidth = 12;
      g.strokeStyle = SHAPES[id];
      g.stroke();
      g.fillStyle = SHAPES[id];
      g.fill();
    }
  });
}

// ---------------------------------------------------------------------------
// Satellite to repair: a wide front plate (three places for the pieces, set by
// the game), solar wings, a dish and three lamps.
// ---------------------------------------------------------------------------
export function createSatellite() {
  const root = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd8a640, roughness: 0.4, metalness: 0.7 });
  const white = new THREE.MeshStandardMaterial({ color: 0xdfe3ea, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: 0x9a9da3, roughness: 0.45, metalness: 0.7 });
  const panels = new THREE.MeshStandardMaterial({ map: solarTex(), roughness: 0.3, metalness: 0.5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.2, 2.2), gold);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(11, 3.8, 0.1), white);
  plate.position.z = 1.15;
  root.add(body, plate);
  for (const s of [-1, 1]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2, 8), metal);
    mast.position.set(s * 3.4, 2.8, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 0.12), panels);
    wing.position.set(s * 3.4, 4.1, 0);
    root.add(mast, wing);
  }
  const dish = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(1.3, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.36), white);
  bowl.rotation.x = Math.PI;
  bowl.position.y = 1.3;
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), metal);
  tip.position.y = 0.65;
  dish.add(bowl, tip);
  dish.position.set(0, 2.9, 0.4);
  dish.rotation.x = 0.7;
  root.add(dish);
  const lamps = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshBasicMaterial({ color: 0x59606e }));
    m.position.set((i - 1) * 3.6, 2.25, 1.2);
    root.add(m);
    return m;
  });
  const waves = glowSprite(0x7fffb0, 6, 0);
  waves.position.set(0, 4.6, 1);
  root.add(waves);
  let t = 0;
  let cheer = false;
  root.userData = {
    light(i) {
      lamps[i].material.color.set(0x4dff88);
      lamps[i].add(glowSprite(0x4dff88, 1.6, 0.8));
    },
    cheer() { cheer = true; },
    update(dt) {
      t += dt;
      dish.rotation.z = Math.sin(t * 0.7) * 0.3;
      if (cheer) {
        const k = (t * 0.9) % 1;
        waves.scale.setScalar(2 + k * 9);
        waves.material.opacity = 0.8 * (1 - k);
      }
    },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Coming home: parachutes and the boat
// ---------------------------------------------------------------------------
export function createParachutes() {
  const root = new THREE.Group(); // origin: tip of the rocket's nose
  const tex = canvasTex(512, 64, (g, w, h) => {
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 ? '#ffffff' : '#ff7a3a';
      g.fillRect((i * w) / 12, 0, w / 12 + 1, h);
    }
  });
  const cloth = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide });
  const cord = new THREE.LineBasicMaterial({ color: 0xe8e8e8, transparent: true, opacity: 0.7 });
  const geo = new THREE.SphereGeometry(1.55, 36, 14, 0, Math.PI * 2, 0, Math.PI * 0.46);
  const spots = [V3(-1.75, 4.1, 0.3), V3(1.75, 4.1, 0.3), V3(0, 5, -1.2)];
  const canopies = spots.map((p) => {
    const c = new THREE.Group();
    c.position.copy(p);
    c.userData.home = p;
    c.quaternion.setFromUnitVectors(V3(0, 1, 0), p.clone().normalize());
    c.add(new THREE.Mesh(geo, cloth));
    const pts = [];
    c.updateMatrix();
    const nose = V3().applyMatrix4(c.matrix.clone().invert());
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      pts.push(nose, V3(Math.cos(a) * 1.53, 0.2, Math.sin(a) * 1.53));
    }
    c.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), cord));
    root.add(c);
    return c;
  });
  root.userData.canopies = canopies;
  return root;
}

export function createBoat() {
  const root = new THREE.Group(); // bow towards -X, water line at y = 0
  const red = new THREE.MeshStandardMaterial({ color: 0xd64545, roughness: 0.6 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.6 });
  const wood = new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.8 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x2f5f8f, roughness: 0.1, metalness: 0.4 });
  const shape = new THREE.Shape();
  shape.moveTo(-3.6, 1.5);
  shape.quadraticCurveTo(-2.8, -0.2, -1.8, -0.6);
  shape.lineTo(2.6, -0.6);
  shape.lineTo(2.9, 1.2);
  shape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 2 });
  hullGeo.translate(0, 0, -1);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 2.1), wood);
  deck.position.set(-0.1, 1.3, 0);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 1.5), white);
  cabin.position.set(1.4, 2.05, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2, 0.16, 1.8), red);
  roof.position.set(1.4, 2.88, 0);
  root.add(new THREE.Mesh(hullGeo, red), deck, cabin, roof);
  for (const x of [1, 1.8]) {
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), glass);
    w.position.set(x, 2.2, 0.77);
    root.add(w);
  }
  const sailor = createAstronaut();
  sailor.scale.setScalar(0.95);
  sailor.position.set(-1.1, 1.36, 0.3);
  sailor.rotation.y = -0.25;
  root.add(sailor);
  const flag = createFlag('');
  flag.position.set(2.5, 1.3, 0);
  root.add(flag);
  let t = 0;
  let wave = 0;
  root.userData = {
    wave() { wave = 5; },
    update(dt) {
      t += dt;
      wave = Math.max(0, wave - dt);
      flag.userData.update(dt);
      const arm = sailor.userData.armR;
      if (wave > 0) {
        arm.rotation.z = 2.6 + Math.sin(t * 9) * 0.4;
        arm.position.set(0.42, 1.5, 0);
        arm.rotation.z -= Math.PI;
      } else {
        arm.rotation.z = -0.35;
        arm.position.set(0.38, 1.05, 0);
      }
    },
  };
  return root;
}
