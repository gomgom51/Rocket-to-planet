// Procedural 3D models: space station, friendly ship, rover, astronaut,
// crystals, rocks, meteors, satellite, comet nucleus and tails. They aim at a
// realistic look, like the planets: metal reflects an environment map, rocks
// and grounds use textures baked by tools/bake_space_textures.mjs.
// initModels() must be called once before building anything.

import * as THREE from '../vendor/three.module.min.js';
import { glowTexture } from './gfx.js'; // only used inside functions (no import cycle at load time)
import { rockHeight, noise, ROCKS } from './rockshape.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// Built on first use, then shared.
const cache = new Map();
function once(key, build) {
  if (!cache.has(key)) cache.set(key, build());
  return cache.get(key);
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
// Setup: baked textures and the surroundings reflected by metal and glass
// ---------------------------------------------------------------------------
let env = null;
let baked = {};

// Files of web/textures/space/ (name -> url), loaded by main.js.
export const SPACE_TEXTURES = ['nebula', 'moon_ground', 'moon_ground_n', 'mars_ground', 'mars_ground_n'];
for (let i = 1; i <= ROCKS; i++) SPACE_TEXTURES.push(`rock${i}`, `rock${i}_n`);
export const spaceTexUrl = (name) => `textures/space/${name}.jpg`;

export function initModels(renderer, textures) {
  baked = textures;
  Object.entries(baked).forEach(([name, t]) => {
    if (name !== 'nebula') t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });
  // a warm sun, a blue sky glow and a dim floor, blurred
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x161d33);
  const panel = (color, power, x, y, z, w, h) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  panel(0xfff2dd, 9, 5, 7, 5, 5, 5);
  panel(0x7fa8ff, 3.5, -8, 1, -2, 4, 9);
  panel(0xffffff, 2.5, -3, 6, 6, 3, 1.5);
  panel(0x8a7a6a, 1, 2, -7, 2, 8, 5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  env = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
}

const mat = (o) => new THREE.MeshStandardMaterial({ envMap: env, envMapIntensity: 0.9, ...o });
const lit = (color) => new THREE.MeshBasicMaterial({ color });

// Fine relief of foil and cloth, joints of metal plates, solar cells.
const foil = () => once('foil', () => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#808080';
  g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(70 + Math.random() * 120);
    g.fillStyle = `rgba(${v},${v},${v},0.4)`;
    const x = Math.random() * w;
    const y = Math.random() * w;
    const r = 6 + Math.random() * 22;
    g.beginPath();
    for (let k = 0; k < 3; k++) g.lineTo(x + (Math.random() - 0.5) * r * 2, y + (Math.random() - 0.5) * r * 2);
    g.fill();
  }
}, false));
const plates = () => once('plates', () => canvasTex(512, 256, (g, w, h) => {
  g.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 4; j++) {
      const v = Math.floor(140 + Math.random() * 45);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect((i * w) / 8, (j * h) / 4, w / 8, h / 4);
      g.strokeStyle = '#303030';
      g.strokeRect((i * w) / 8, (j * h) / 4, w / 8, h / 4);
    }
  }
}, false));
const solarTex = () => once('solar', () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#d8b060';
  g.fillRect(0, 0, w, h);
  const n = 8;
  const m = 16;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const x = (i * w) / n;
      const y = (j * h) / m;
      const grd = g.createLinearGradient(x, y, x + w / n, y + h / m);
      grd.addColorStop(0, '#3f74d8');
      grd.addColorStop(1, '#1c3f96');
      g.fillStyle = grd;
      g.fillRect(x + 1.5, y + 1.5, w / n - 3, h / m - 3);
    }
  }
}));

// ---- building blocks
function put(parent, geo, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}
const cyl = (r1, r2, h, s = 24) => new THREE.CylinderGeometry(r1, r2, h, s);
const ball = (r, ...cut) => new THREE.SphereGeometry(r, r < 0.15 ? 18 : 32, r < 0.15 ? 12 : 20, ...cut);
const ring = (r, thick, s = 40) => new THREE.TorusGeometry(r, thick, s > 24 ? 10 : 6, s);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
// box with rounded edges
function rbox(w, h, d, r) {
  const s = new THREE.Shape();
  const x = w / 2 - r;
  const y = h / 2 - r;
  s.absarc(x, y, r, 0, TAU / 4);
  s.absarc(-x, y, r, TAU / 4, TAU / 2);
  s.absarc(-x, -y, r, TAU / 2, TAU * 0.75);
  s.absarc(x, -y, r, TAU * 0.75, TAU);
  const b = Math.min(r * 0.6, d * 0.45);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 5 });
  return g.translate(0, 0, b - d / 2);
}
// thin bar between two points
function bar(parent, a, b, r, material, s = 6) {
  const m = put(parent, cyl(r, r, a.distanceTo(b), s), material);
  m.position.lerpVectors(a, b, 0.5);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

// Joins the meshes that share a material (a station is hundreds of small
// parts: one draw per material instead of one per part). Sprites stay as they
// are, and so do groups with userData.moves, whose content is joined apart.
function joinParts(root) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const byMat = new Map();
  const moving = [];
  const visit = (o) => {
    if (o !== root && o.userData.moves) { moving.push(o); return; }
    if (o.isMesh) {
      if (!byMat.has(o.material)) byMat.set(o.material, []);
      byMat.get(o.material).push(o);
    }
    o.children.forEach(visit);
  };
  visit(root);
  for (const [material, meshes] of byMat) {
    const parts = meshes.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, m.matrixWorld));
    });
    const out = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const all = new Float32Array(parts.reduce((n, g) => n + g.attributes[name].count * size, 0));
      let at = 0;
      parts.forEach((g) => { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; });
      out.setAttribute(name, new THREE.BufferAttribute(all, size));
    }
    meshes.forEach((m) => { m.parent.remove(m); m.geometry.dispose(); });
    parts.forEach((g) => g.dispose());
    root.add(new THREE.Mesh(out, material));
  }
  moving.forEach(joinParts);
  return root;
}

// ---------------------------------------------------------------------------
// Rocks: light meshes, the small details are in the baked textures
// ---------------------------------------------------------------------------
export function rockGeometry(kind = 0, detail = 24) {
  return once(`rock-${kind}-${detail}`, () => {
    const seed = (kind % ROCKS) + 1;
    const rows = Math.round(detail * 0.6);
    const g = new THREE.SphereGeometry(1, detail, rows);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const k = rockHeight(seed, x, y, z, false);
      p.setXYZ(i, x * k * 1.15, y * k * 0.88, z * k);
    }
    g.computeVertexNormals();
    // same normals on both sides of the seam
    const n = g.attributes.normal;
    for (let j = 0; j <= rows; j++) {
      const a = j * (detail + 1);
      const b = a + detail;
      const v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  });
}

export function rockMaterial(kind = 0, options = {}) {
  const name = `rock${(kind % ROCKS) + 1}`;
  return new THREE.MeshStandardMaterial({ map: baked[name], normalMap: baked[`${name}_n`], normalScale: new THREE.Vector2(0.95, 0.95), roughness: 0.95, ...options });
}

// Many rocks drawn at once, of the different kinds in turn.
export function createRockField(n, detail, options) {
  const group = new THREE.Group();
  const meshes = [];
  for (let k = 0; k < ROCKS; k++) {
    const m = new THREE.InstancedMesh(rockGeometry(k, detail), rockMaterial(k, options), Math.ceil((n - k) / ROCKS));
    m.frustumCulled = false;
    group.add(m);
    meshes.push(m);
  }
  return {
    group,
    setMatrixAt: (i, matrix) => meshes[i % ROCKS].setMatrixAt(Math.floor(i / ROCKS), matrix),
    setColorAt: (i, color) => meshes[i % ROCKS].setColorAt(Math.floor(i / ROCKS), color),
    update: () => meshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; }),
  };
}

// Ground of the Moon or Mars: flat where the game is played, with hills
// further away (hills: height of the highest ones).
export function createGround(name, { color, hills, flat = 22, tile = 15, seed = 1 }) {
  const size = 700;
  const seg = 110;
  const g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    // small squares near the middle, large ones far away
    const x = Math.sign(p.getX(i)) * (Math.abs(p.getX(i)) / (size / 2)) ** 2 * (size / 2);
    const z = Math.sign(p.getZ(i)) * (Math.abs(p.getZ(i)) / (size / 2)) ** 2 * (size / 2);
    const far = Math.min(1, Math.max(0, (Math.hypot(x, z) - flat) / 130));
    const h = 0.55 + 0.6 * noise(x / 62, z / 62, seed) + 0.3 * noise(x / 27, z / 27, seed + 4) + 0.13 * noise(x / 11, z / 11, seed + 8);
    p.setXYZ(i, x, far * far * (3 - 2 * far) * Math.max(0, h) * hills, z);
    uv.setXY(i, x / tile, -z / tile);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({
    map: baked[name], normalMap: baked[`${name}_n`], normalScale: new THREE.Vector2(1.2, 1.2), color, roughness: 1,
  }));
  m.receiveShadow = true;
  return m;
}

// Sunlight with real shadows around the place where the game is played.
export function sunWithShadows(light, reach = 9) {
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 140 });
  light.shadow.normalBias = 0.03;
  return light;
}
export function castShadows(root) {
  root.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) o.castShadow = o.receiveShadow = true; });
  return root;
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
// Space station (built once: only one is shown at a time)
// ---------------------------------------------------------------------------
function buildStation() {
  const root = new THREE.Group();
  const white = mat({ color: 0xdedfe0, roughness: 0.45, metalness: 0.25, bumpMap: plates(), bumpScale: 1.2 });
  const metal = mat({ color: 0xb4b8bf, roughness: 0.35, metalness: 0.9 });
  const gold = mat({ color: 0xd9a441, metalness: 1, roughness: 0.38, bumpMap: foil(), bumpScale: 3 });
  const cells = mat({ map: solarTex(), roughness: 0.22, metalness: 0.4 });
  const light = lit(0xffe2a0);
  // main truss: four long bars and their lattice
  const w = 0.17;
  for (const y of [-w, w]) for (const z of [-w, w]) bar(root, V3(-4.6, y, z), V3(4.6, y, z), 0.03, metal);
  for (let i = 0; i < 23; i++) {
    const x = -4.6 + i * 0.4;
    const s = i % 2 ? 1 : -1;
    for (const z of [-w, w]) {
      bar(root, V3(x, -w * s, z), V3(x + 0.4, w * s, z), 0.018, metal, 4);
      bar(root, V3(x, -w, z), V3(x, w, z), 0.018, metal, 4);
    }
    bar(root, V3(x, w, -w * s), V3(x + 0.4, w, w * s), 0.018, metal, 4);
  }
  // eight solar wings
  for (const s of [-1, 1]) {
    for (const x of [2.75, 4.2]) {
      for (const q of [-1, 1]) {
        for (const o of [-0.29, 0.29]) {
          put(root, box(0.5, 2.5, 0.02), cells, s * x + o, q * 1.62, 0);
          put(root, box(0.54, 0.05, 0.05), metal, s * x + o, q * 2.88, 0);
        }
        put(root, cyl(0.03, 0.03, 2.7, 8), metal, s * x, q * 1.6, 0.02);
        put(root, cyl(0.09, 0.09, 0.2, 14), gold, s * x, q * 0.28, 0);
      }
    }
  }
  // living modules
  const module = (x, y, z, len, r, axis, material = white) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (axis === 'z') g.rotation.x = Math.PI / 2;
    if (axis === 'x') g.rotation.z = Math.PI / 2;
    root.add(g);
    put(g, cyl(r, r, len, 36), material);
    for (const s of [-1, 1]) {
      put(g, cyl(s > 0 ? r * 0.62 : r, s > 0 ? r : r * 0.62, 0.12, 36), metal, 0, s * (len / 2 + 0.06));
      put(g, ring(r * 1.01, 0.022), metal, 0, s * len * 0.42, 0, Math.PI / 2);
    }
    put(g, ring(r * 1.01, 0.014), metal, 0, 0, 0, Math.PI / 2);
  };
  module(0, -0.52, 0.55, 1.5, 0.38, 'z');
  module(0, -0.52, -1.05, 1.2, 0.38, 'z');
  module(0, -0.52, 2, 1, 0.33, 'z', gold);
  module(-0.95, -0.52, 0.75, 1.05, 0.34, 'x');
  module(0.95, -0.52, 0.75, 1.05, 0.34, 'x');
  module(0, -1.2, 0.75, 0.6, 0.3, 'y');
  put(root, cyl(0.3, 0.2, 0.2, 8), metal, 0, -1.65, 0.75);
  for (const x of [-1.2, -1.08, 0.99, 1.11]) {
    put(root, ring(0.045, 0.012, 20), metal, x, -0.45, 1.09);
    put(root, new THREE.CircleGeometry(0.045, 20), light, x, -0.45, 1.095);
    const g = glowSprite(0xffc870, 0.3, 0.45);
    g.position.set(x, -0.45, 1.14);
    root.add(g);
  }
  // radiators and antenna
  for (const s of [-1, 1]) put(root, box(0.42, 0.03, 1.5), white, s * 1.15, 0.45, -0.6, 0.5);
  put(root, ball(0.3, 0, TAU, 0, Math.PI * 0.4), mat({ color: 0xf4f4f0, side: THREE.DoubleSide, roughness: 0.4 }), 0.9, 0.75, 0.2, -2.1, 0.4);
  bar(root, V3(0.9, 0.2, 0), V3(0.9, 0.62, 0.1), 0.03, metal);
  joinParts(root);
  const lamps = [[-4.7, 0, 0xff4040], [4.7, 0, 0x50ff80], [0, 0.35, 0xffffff]].map(([x, y, c]) => {
    const g = glowSprite(c, 0.8);
    g.position.set(x, y, 0.1);
    root.add(g);
    return g;
  });
  return { root, lamps };
}

export function createStation() {
  const { root, lamps } = once('station', buildStation);
  let t = 0;
  let wave = 0;
  root.userData = {
    update(dt) {
      t += dt;
      wave = Math.max(0, wave - dt);
      const blink = Math.sin(t * 4) > 0.3 ? 1 : 0.15;
      lamps.forEach((l, i) => { l.material.opacity = wave > 0 ? (Math.sin(t * 18 + i) > 0 ? 1 : 0.2) : (i === 2 ? 0.5 : blink); });
    },
    wave() { wave = 2.5; },
  };
  return root;
}

// Safety line between an astronaut and the station.
export function createTether(points) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.028, 6), mat({ color: 0xd8d8d2, roughness: 0.5 }));
}

// ---------------------------------------------------------------------------
// Friendly ship (flying saucer, radius 2.35)
// ---------------------------------------------------------------------------
function buildShip() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const hull = mat({ color: 0xaab2be, metalness: 0.95, roughness: 0.28, bumpMap: plates(), bumpScale: 1.6, envMapIntensity: 1.5 });
  const dark = mat({ color: 0x4a4f58, metalness: 1, roughness: 0.3 });
  const lathe = (pts) => put(body, new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(24), 72), hull);
  lathe([[0.01, -0.5], [0.7, -0.46], [1.6, -0.2], [2.35, -0.02]]);
  lathe([[2.35, 0.02], [1.7, 0.18], [1.05, 0.36], [0.85, 0.5]]);
  put(body, cyl(2.3, 2.3, 0.06, 72), lit(0x8fe4ff));
  put(body, ring(0.86, 0.06, 56), dark, 0, 0.5, 0, Math.PI / 2);
  const windows = lit(0xffe0a0);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const b = put(body, rbox(0.2, 0.1, 0.05, 0.03), windows, Math.sin(a) * 1.33, 0.29, Math.cos(a) * 1.33);
    b.rotation.set(-1, a, 0, 'YXZ');
  }
  joinParts(body);
  // the pilot, a shape behind the glass (always faces the child)
  const pilot = new THREE.Group();
  put(pilot, ball(0.4), mat({ color: 0x2b3643, roughness: 0.6 }), 0, 0.72, 0).scale.y = 1.2;
  for (const s of [-1, 1]) put(pilot, ball(0.1), mat({ color: 0x9fe8ff, emissive: 0x3a9ab8, roughness: 0.1 }), s * 0.15, 0.86, 0.35).scale.set(0.8, 1.3, 0.5);
  root.add(joinParts(pilot));
  put(root, ball(0.84, 0, TAU, 0, Math.PI / 2), mat({ color: 0x7fc8e8, roughness: 0.02, transparent: true, opacity: 0.3, envMapIntensity: 2.5, depthWrite: false }), 0, 0.5, 0);
  const rim = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    const g = glowSprite(0x6fd4ff, 0.6, 0.4);
    g.position.set(Math.cos(a) * 2.33, 0, Math.sin(a) * 2.33);
    body.add(g);
    rim.push(g);
  }
  const under = glowSprite(0x6fd4ff, 4.5, 0.55);
  under.position.y = -0.8;
  root.add(under);
  return { root, body, pilot, rim, under };
}

export function createFriendlyShip() {
  const { root: craft, body, pilot, rim, under } = once('ship', buildShip);
  const root = new THREE.Group();
  root.add(craft);
  let t = 0;
  let spin = 0;
  root.userData = {
    update(dt) {
      t += dt;
      body.rotation.y += dt * (spin > 0 ? 5 : 0.5);
      rim.forEach((g, i) => { g.material.opacity = 0.35 + 0.35 * Math.sin(t * 5 - i * 0.63); });
      under.material.opacity = 0.5 + 0.12 * Math.sin(t * 3);
      pilot.rotation.z = Math.sin(t * 2.2) * 0.12;
      spin = Math.max(0, spin - dt);
      const k = 1 - spin / 1.2;
      craft.rotation.set(0.36, 0, (spin > 0 ? Math.sin(k * TAU) * 0.6 : Math.sin(t * 1.5) * 0.08) - 0.1);
      craft.position.y = spin > 0 ? Math.sin(k * Math.PI) * 0.7 : 0;
    },
    pirouette() { spin = 1.2; },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Shooting star: a burning head and a long tail of light and sparks.
// `angle`: direction of the tail (0 = up, positive = towards the left).
// ---------------------------------------------------------------------------
const tailTex = () => once('tail', () => canvasTex(64, 256, (g, w, h) => {
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // the top row is the far end, the bottom row the head
      const u = ((x + 0.5) / w) * 2 - 1;
      const a = Math.exp(-u * u * 7) * (y / h) ** 1.5;
      const i = (y * w + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(255 * a);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
}));

export function createShootingStar(angle) {
  const g = new THREE.Group();
  const geo = once('tailGeo', () => {
    const q = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, 0.5, 0);
    q.attributes.position.setX(0, -0.1).setX(1, 0.1); // pointed at the far end
    return q;
  });
  const glows = [];
  for (const [len, wide, color, a] of [[10, 1.5, 0x4a9aff, 0.6], [8, 0.6, 0xbfe4ff, 0.95], [5, 0.26, 0xffffff, 1]]) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tailTex(), color, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    m.scale.set(wide, len, 1);
    m.rotation.z = angle;
    g.add(m);
    glows.push([m.material, a]);
  }
  for (const [color, size, a] of [[0x5aa8ff, 3.6, 0.55], [0xd8f0ff, 1.5, 0.9], [0xffffff, 0.7, 1]]) {
    const s = glowSprite(color, size, a);
    g.add(s);
    glows.push([s.material, a]);
  }
  const sparks = [];
  const spark = [glowSprite(0xbfe4ff, 1).material, glowSprite(0xffc070, 1).material];
  spark.forEach((m) => glows.push([m, 0.9]));
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(spark[i % 3 ? 0 : 1]);
    sparks.push({ s, d: Math.random() * 6, side: (Math.random() - 0.5) * 0.8, size: 0.12 + Math.random() * 0.24 });
    g.add(s);
  }
  const along = V3(-Math.sin(angle), Math.cos(angle));
  const across = V3(along.y, -along.x);
  g.userData.update = (dt, opacity) => {
    glows.forEach(([m, a]) => { m.opacity = a * opacity; });
    sparks.forEach((p) => {
      p.d += dt * 2.5;
      if (p.d > 7) p.d = 0.3;
      p.s.position.copy(along).multiplyScalar(p.d).addScaledVector(across, p.side * (0.4 + p.d * 0.15));
      p.s.scale.setScalar(p.size * (1 - p.d / 8));
    });
  };
  g.userData.update(0, 1);
  return g;
}

// ---------------------------------------------------------------------------
// Crystals: a cluster of six-sided prisms
// ---------------------------------------------------------------------------
function crystalGeometry() {
  return once('crystal', () => {
    const g = new THREE.Group();
    const m = lit(0xffffff);
    [[0, 0, 0, 1.15, 0.24], [0.34, 0.1, 0.55, 0.75, 0.17], [-0.3, 0.12, -0.5, 0.82, 0.18], [0.05, 0.3, -0.1, 0.6, 0.15], [-0.06, -0.3, 0.18, 0.66, 0.15]].forEach(([x, z, tilt, h, r], i) => {
      const c = new THREE.Group();
      c.position.set(x, -0.5, z);
      c.rotation.set(z * 1.4, i, -tilt);
      put(c, cyl(r, r * 0.75, h, 6), m, 0, h / 2, 0);
      put(c, cyl(0.001, r, r * 1.5, 6), m, 0, h + r * 0.75, 0);
      g.add(c);
    });
    const out = joinParts(g).children.find((o) => o.isMesh).geometry;
    out.computeVertexNormals(); // not indexed: flat facets
    return out;
  });
}

function crystalMesh(color, glow) {
  return new THREE.Mesh(crystalGeometry(), mat({ color, emissive: glow, emissiveIntensity: 0.4, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.6 }));
}

export function createCrystal() {
  const g = new THREE.Group();
  const m = crystalMesh(0xbfeaff, 0x2f9fe0);
  g.add(m, glowSprite(0x9fe6ff, 3.2, 0.6));
  g.userData.mesh = m;
  return g;
}

// Mineral to pick up: coloured crystals on a piece of rock.
export function createMineral(color, i) {
  const g = new THREE.Group();
  put(g, rockGeometry(i, 14), rockMaterial(i, { color: 0xa0522f }), 0, 0.02, 0).scale.set(0.34, 0.22, 0.32);
  const c = crystalMesh(color, color);
  c.scale.setScalar(0.42);
  c.position.y = 0.3;
  g.add(c);
  g.userData.mesh = g;
  return g;
}

// ---------------------------------------------------------------------------
// Mars rover (drives towards +X), after Curiosity and Perseverance
// ---------------------------------------------------------------------------
export function createRover() {
  const root = new THREE.Group();
  const white = mat({ color: 0xe8e6e0, roughness: 0.45, metalness: 0.2, bumpMap: plates(), bumpScale: 0.8 });
  const grey = mat({ color: 0x8a8d94, roughness: 0.4, metalness: 0.8 });
  const dark = mat({ color: 0x34353a, roughness: 0.55, metalness: 0.5 });
  const gold = mat({ color: 0xd8a640, roughness: 0.4, metalness: 1, bumpMap: foil(), bumpScale: 2 });
  const glass = mat({ color: 0x10203a, roughness: 0.05, metalness: 0.6, envMapIntensity: 2 });
  put(root, rbox(1.25, 0.3, 0.78, 0.06), white, 0, 0.66, 0);
  put(root, rbox(1.15, 0.12, 0.7, 0.04), gold, 0, 0.5, 0);
  put(root, box(1.3, 0.03, 0.86), white, 0, 0.83, 0);
  // instruments on the deck
  put(root, rbox(0.3, 0.1, 0.26, 0.03), grey, -0.05, 0.88, -0.2);
  put(root, rbox(0.2, 0.14, 0.2, 0.03), gold, 0.1, 0.9, 0.18);
  put(root, cyl(0.05, 0.05, 0.16, 14), white, -0.2, 0.92, 0.28);
  put(root, cyl(0.17, 0.17, 0.03, 6), white, -0.3, 1.02, 0.12, 0.35, 0, 0.2);
  put(root, cyl(0.02, 0.02, 0.18, 8), grey, -0.3, 0.93, 0.12);
  put(root, cyl(0.012, 0.012, 0.6, 6), dark, -0.5, 1.12, -0.32);
  // the power unit at the back, with its cooling fins
  put(root, cyl(0.13, 0.13, 0.42, 20), dark, -0.8, 0.8, 0, 0, 0, 1.1);
  for (let i = 0; i < 8; i++) {
    const f = put(root, box(0.02, 0.36, 0.42), grey, -0.8, 0.8, 0, 0, 0, 1.1);
    f.rotateY((i / 8) * Math.PI);
    f.scale.z = 0.95;
  }
  // wheels on their rocking arms
  const wheels = [];
  for (const s of [-1, 1]) {
    const z = s * 0.56;
    const knee = V3(-0.28, 0.52, z * 0.9);
    bar(root, V3(0.12, 0.66, z * 0.85), V3(0.58, 0.44, z * 0.95), 0.032, grey, 10);
    bar(root, V3(0.12, 0.66, z * 0.85), knee, 0.032, grey, 10);
    bar(root, knee, V3(0.02, 0.36, z), 0.028, grey, 10);
    bar(root, knee, V3(-0.58, 0.38, z), 0.028, grey, 10);
    put(root, cyl(0.07, 0.07, 0.08, 16), dark, 0.12, 0.66, z * 0.82, Math.PI / 2);
    for (const x of [-0.58, 0.02, 0.6]) {
      bar(root, V3(x, 0.42, z), V3(x, 0.2, z), 0.03, grey, 8);
      const w = new THREE.Group();
      w.userData.moves = true;
      w.rotation.x = Math.PI / 2;
      w.position.set(x, 0.2, z + s * 0.06);
      put(w, cyl(0.19, 0.19, 0.2, 28, 1), dark);
      put(w, cyl(0.15, 0.15, 0.206, 24), grey);
      put(w, cyl(0.05, 0.05, 0.23, 12), dark);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        put(w, box(0.022, 0.2, 0.02), dark, Math.cos(a) * 0.195, 0, Math.sin(a) * 0.195, 0, -a);
      }
      for (let i = 0; i < 6; i++) put(w, box(0.27, 0.212, 0.022), dark, 0, 0, 0, 0, (i / 6) * Math.PI);
      root.add(w);
      wheels.push(w);
    }
  }
  // mast and camera head
  put(root, cyl(0.035, 0.05, 0.72, 14), white, 0.45, 1.2, 0.22);
  put(root, cyl(0.06, 0.06, 0.08, 14), grey, 0.45, 1.5, 0.22);
  const head = new THREE.Group();
  head.userData.moves = true;
  head.position.set(0.45, 1.64, 0.22);
  put(head, rbox(0.22, 0.2, 0.34, 0.04), white);
  put(head, cyl(0.075, 0.075, 0.05, 20), dark, 0.12, 0.03, 0, 0, 0, Math.PI / 2);
  put(head, cyl(0.06, 0.06, 0.056, 20), glass, 0.122, 0.03, 0, 0, 0, Math.PI / 2);
  for (const z of [-0.11, 0.11]) {
    put(head, rbox(0.06, 0.07, 0.07, 0.015), dark, 0.12, -0.05, z);
    put(head, cyl(0.022, 0.022, 0.07, 12), glass, 0.13, -0.05, z, 0, 0, Math.PI / 2);
  }
  root.add(head);
  // arm with its tool, at the front
  const arm = new THREE.Group();
  arm.userData.moves = true;
  arm.position.set(0.62, 0.62, -0.2);
  put(arm, ball(0.06), dark);
  bar(arm, V3(), V3(0.3, 0.06, 0), 0.032, white, 10);
  put(arm, ball(0.045), dark, 0.3, 0.06, 0);
  bar(arm, V3(0.3, 0.06, 0), V3(0.52, -0.06, 0), 0.028, white, 10);
  put(arm, cyl(0.09, 0.07, 0.14, 16), grey, 0.55, -0.1, 0, 0, 0, 0.3);
  put(arm, cyl(0.02, 0.012, 0.14, 8), gold, 0.58, -0.2, 0, 0, 0, 0.3);
  arm.rotation.z = -0.5;
  root.add(arm);
  joinParts(root);
  root.userData = {
    wheels, arm, head,
    roll(dist) { wheels.forEach((w) => { w.rotation.y += dist / 0.2; }); },
  };
  return root;
}

// ---------------------------------------------------------------------------
// Astronaut, feet at y = 0, facing +Z. Arms and legs turn around shoulders and
// hips: arm rotation.z = 0 hangs down; armR up to +2.6 / armL to -2.6 is raised.
// ---------------------------------------------------------------------------
function buildAstronaut() {
  const root = new THREE.Group();
  const suit = mat({ color: 0xe9e7e1, roughness: 0.8, bumpMap: foil(), bumpScale: 0.7 });
  const shell = mat({ color: 0xf1f0ec, roughness: 0.35 });
  const grey = mat({ color: 0x7d8087, roughness: 0.45, metalness: 0.6 });
  const red = mat({ color: 0xc7452c, roughness: 0.5 });
  const visor = mat({ color: 0xe0a030, metalness: 1, roughness: 0.06, envMapIntensity: 2 });
  // body, backpack, chest controls
  put(root, new THREE.CapsuleGeometry(0.235, 0.32, 8, 24), suit, 0, 1.04, 0).scale.z = 0.88;
  put(root, cyl(0.21, 0.22, 0.05, 28), grey, 0, 0.86, 0).scale.z = 0.95;
  put(root, rbox(0.5, 0.66, 0.24, 0.07), shell, 0, 1.13, -0.3);
  put(root, rbox(0.3, 0.12, 0.2, 0.04), grey, 0, 1.49, -0.3);
  put(root, rbox(0.25, 0.18, 0.1, 0.03), grey, 0, 1.13, 0.21);
  for (let i = 0; i < 4; i++) put(root, cyl(0.016, 0.016, 0.04, 10), i % 2 ? red : shell, -0.075 + i * 0.05, 1.16, 0.265, Math.PI / 2);
  for (const s of [-1, 1]) {
    const hose = new THREE.CatmullRomCurve3([V3(s * 0.11, 1.08, 0.24), V3(s * 0.27, 1.0, 0.2), V3(s * 0.28, 1.1, -0.15)]);
    put(root, new THREE.TubeGeometry(hose, 14, 0.02, 8), grey);
  }
  // helmet
  put(root, ring(0.18, 0.035), red, 0, 1.36, 0, Math.PI / 2);
  put(root, ball(0.27), shell, 0, 1.59, 0);
  put(root, ball(0.235, 0, TAU, 0, Math.PI * 0.35), visor, 0, 1.59, 0.062, Math.PI / 2);
  put(root, ring(0.208, 0.022), shell, 0, 1.59, 0.172);
  for (const s of [-1, 1]) {
    put(root, rbox(0.06, 0.1, 0.12, 0.02), grey, s * 0.27, 1.64, 0.02);
    put(root, cyl(0.022, 0.022, 0.03, 12), lit(0xfff3d0), s * 0.27, 1.65, 0.09, Math.PI / 2);
  }
  const joint = (name, x, y) => {
    const g = new THREE.Group();
    g.name = name;
    g.userData.moves = true;
    g.position.set(x, y, 0);
    return g;
  };
  // folds of the suit around a limb
  const sleeve = (g, r, len, band) => {
    put(g, ball(r * 1.08), suit);
    put(g, cyl(r, r * 0.92, len, 20), suit, 0, -len / 2, 0);
    for (const k of [0.3, 0.55, 0.8]) put(g, ring(r * 0.96, 0.013, 24), k > 0.7 && band ? red : suit, 0, -len * k, 0, Math.PI / 2);
  };
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const arm = joint(`arm${side}`, s * 0.27, 1.27);
    arm.rotation.z = s * 0.35;
    sleeve(arm, 0.092, 0.27, true);
    const fore = joint(`fore${side}`, 0, -0.27);
    fore.rotation.x = -0.45;
    sleeve(fore, 0.082, 0.22);
    put(fore, ring(0.08, 0.018, 24), grey, 0, -0.23, 0, Math.PI / 2);
    put(fore, ball(0.088), grey, 0, -0.3, 0).scale.set(0.85, 1.1, 0.75);
    put(fore, new THREE.CapsuleGeometry(0.028, 0.06, 4, 10), grey, -s * 0.075, -0.27, 0.03, 0, 0, -s * 0.6);
    arm.add(fore);
    root.add(arm);
    const leg = joint(`leg${side}`, s * 0.125, 0.78);
    sleeve(leg, 0.12, 0.32, true);
    const shin = joint(`shin${side}`, 0, -0.33);
    sleeve(shin, 0.108, 0.27);
    put(shin, rbox(0.21, 0.13, 0.33, 0.05), grey, 0, -0.36, 0.05);
    put(shin, rbox(0.215, 0.04, 0.34, 0.018), shell, 0, -0.43, 0.05);
    leg.add(shin);
    root.add(leg);
  }
  joinParts(root);
  return root;
}

export function createAstronaut() {
  const root = once('astronaut', buildAstronaut).clone(); // shares meshes and materials
  const u = {};
  for (const n of ['armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR']) u[n] = root.getObjectByName(n);
  root.userData = u;
  return root;
}

// Flag with a gold star, and the child's name if given.
export function createFlag(name) {
  const root = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 8), mat({ color: 0xdddddd, metalness: 0.8, roughness: 0.3 }));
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
  const flag = new THREE.Mesh(flagGeo, mat({ map: tex, side: THREE.DoubleSide, roughness: 0.7 }));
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
// Small games: suns that sing, numbered stars, pieces of the satellite
// ---------------------------------------------------------------------------
// A small sun of the given colour. sing(k): 0 calm, 1 full voice.
export function createSingingSun(color) {
  const root = new THREE.Group(); // radius 1 without its corona
  const u = { uTime: { value: Math.random() * 50 }, uColor: { value: new THREE.Color(color) }, uSing: { value: 0 } };
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    // boiling surface, darker towards the edge like the real Sun
    fragmentShader: `
      uniform float uTime; uniform vec3 uColor; uniform float uSing; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      float h(vec3 p){ p = fract(p * 0.3183 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        vec3 p = vP * 5.0 + vec3(0.0, uTime * 0.12, uTime * 0.07) + 20.0;
        float a = n(p) * 0.5 + n(p * 2.1) * 0.28 + n(p * 4.3) * 0.15 + n(p * 9.0) * 0.07;
        float edge = pow(max(dot(vN, vV), 0.0), 0.55);
        float b = smoothstep(0.2, 0.85, a) * 0.6 + 0.34 + uSing * 0.35;
        vec3 c = mix(uColor * uColor * 0.45, uColor, smoothstep(0.0, 0.7, b));
        c = mix(c, vec3(1.0, 0.98, 0.92), smoothstep(0.55, 1.35, b * edge) * 0.9);
        gl_FragColor = vec4(c * (0.45 + 0.65 * edge), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  const halo = glowSprite(color, 5, 0.75);
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysTex(), color, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }));
  const shine = glowSprite(color, 2.7, 0.35); // softens the edge of the disc
  shine.position.z = 1.1;
  halo.position.z = rays.position.z = -1.1;
  // circles of light that spread while it sings
  const waves = [0, 0.5].map((at) => {
    const m = new THREE.Mesh(once('waveGeo', () => new THREE.RingGeometry(0.93, 1, 56)), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.userData.at = at;
    return m;
  });
  root.add(halo, rays, sphere, shine, ...waves);
  let voice = 0;
  let t = 0;
  root.userData.update = (dt, singing, hint) => {
    t += dt;
    u.uTime.value += dt * (1 + voice * 5);
    voice += ((singing ? 1 : 0) - voice) * (1 - Math.exp(-12 * dt));
    u.uSing.value = Math.max(voice, hint);
    halo.material.opacity = 0.7 + voice * 0.3 + hint * 0.3;
    rays.material.rotation += dt * 0.08;
    rays.material.opacity = 0.35 + voice * 0.65 + hint * 0.3;
    rays.scale.setScalar(4 + voice * 1.3);
    waves.forEach((m) => {
      const k = (t * 1.5 + m.userData.at) % 1;
      m.scale.setScalar(1 + k * 0.9);
      m.material.opacity = voice * 0.7 * (1 - k);
    });
  };
  return root;
}
const raysTex = () => once('rays', () => canvasTex(256, 256, (g, w) => {
  g.translate(w / 2, w / 2);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const r = w * (0.3 + Math.random() * 0.2);
    const grd = g.createLinearGradient(0, 0, r, 0);
    grd.addColorStop(0.3, 'rgba(255,255,255,0.16)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.rotate(Math.random() * TAU);
    g.beginPath();
    g.moveTo(0, -5);
    g.lineTo(r, 0);
    g.lineTo(0, 5);
    g.fill();
  }
}));

// Bright star, as in photographs, with a number in its light.
export function numberStarTexture(n) {
  return once(`num-${n}`, () => canvasTex(256, 256, (g, w) => {
    const c = w / 2;
    g.globalCompositeOperation = 'lighter';
    // the cross of light made by a telescope
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(c, c);
      g.rotate((i * Math.PI) / 2);
      const beam = g.createLinearGradient(0, 0, c, 0);
      beam.addColorStop(0, 'rgba(190,220,255,0.95)');
      beam.addColorStop(1, 'rgba(120,170,255,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(0, -13);
      g.lineTo(c, 0);
      g.lineTo(0, 13);
      g.fill();
      g.restore();
    }
    const glow = g.createRadialGradient(c, c, 0, c, c, c * 0.9);
    glow.addColorStop(0, 'rgba(255,255,255,1)');
    glow.addColorStop(0.42, 'rgba(255,250,235,1)');
    glow.addColorStop(0.52, 'rgba(190,215,255,0.65)');
    glow.addColorStop(1, 'rgba(80,130,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#12234f';
    g.font = '900 82px Nunito, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(n), c, c + 5);
  }));
}

// Beam between two stars (length 1 along X).
export function createBeam() {
  const tex = once('beam', () => canvasTex(4, 64, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#000000');
    grd.addColorStop(0.36, '#1c3f80');
    grd.addColorStop(0.5, '#ffffff');
    grd.addColorStop(0.64, '#1c3f80');
    grd.addColorStop(1, '#000000');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }));
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 0.7), new THREE.MeshBasicMaterial({ map: tex, color: 0xbcd8ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}

// Shapes of the satellite's pieces (their names are in TEXT.shapes).
export const SHAPES = { star: 0xf5b81e, heart: 0xe8436a, circle: 0x2f8ff0, square: 0x2fbf6a, triangle: 0xf2782a };

function shapeOf(id, k) { // about 2 x k wide, centred
  const s = new THREE.Shape();
  if (id === 'circle') s.absarc(0, 0, 0.84 * k, 0, TAU);
  if (id === 'square') { s.moveTo(-0.76 * k, -0.76 * k); s.lineTo(0.76 * k, -0.76 * k); s.lineTo(0.76 * k, 0.76 * k); s.lineTo(-0.76 * k, 0.76 * k); }
  if (id === 'triangle') { s.moveTo(0, 0.92 * k); s.lineTo(-0.95 * k, -0.72 * k); s.lineTo(0.95 * k, -0.72 * k); }
  if (id === 'star') {
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? 0.52 : 1.02) * k;
      const a = (i / 10) * TAU + Math.PI / 2;
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r - 0.05 * k);
    }
  }
  if (id === 'heart') {
    s.moveTo(0, -0.9 * k);
    s.bezierCurveTo(-1.25 * k, -0.1 * k, -1.05 * k, 0.86 * k, -0.45 * k, 0.82 * k);
    s.bezierCurveTo(-0.2 * k, 0.8 * k, -0.05 * k, 0.62 * k, 0, 0.46 * k);
    s.bezierCurveTo(0.05 * k, 0.62 * k, 0.2 * k, 0.8 * k, 0.45 * k, 0.82 * k);
    s.bezierCurveTo(1.05 * k, 0.86 * k, 1.25 * k, -0.1 * k, 0, -0.9 * k);
  }
  s.closePath();
  return s;
}
const slab = (id, k, depth, bevel) => once(`slab-${id}-${k}-${depth}`, () => new THREE.ExtrudeGeometry(shapeOf(id, k), { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 20 }));

// A piece of painted metal, radius about 1.
export function createPiece(id) {
  const g = new THREE.Group();
  put(g, slab(id, 1.08, 0.08, 0.04), mat({ color: 0xe6e9ee, metalness: 0.9, roughness: 0.25 }), 0, 0, -0.1);
  put(g, slab(id, 0.94, 0.14, 0.07), mat({ color: SHAPES[id], metalness: 0.35, roughness: 0.3, envMapIntensity: 1.2 }), 0, 0, 0.02);
  return g;
}

// The empty place of a piece: a dark recess in a bright metal frame.
export function createHole(id) {
  const g = new THREE.Group();
  put(g, slab(id, 1.13, 0.05, 0.03), mat({ color: 0xffffff, metalness: 0.3, roughness: 0.35, emissive: 0x8fb4e8, emissiveIntensity: 0.35 }), 0, 0, -0.06);
  put(g, once(`flat-${id}`, () => new THREE.ShapeGeometry(shapeOf(id, 0.98), 20)), lit(0x050811), 0, 0, 0.03);
  return g;
}

// ---------------------------------------------------------------------------
// Satellite to repair: a wide front plate (three places for the pieces, set by
// the game), solar wings, a dish and three lamps.
// ---------------------------------------------------------------------------
export function createSatellite() {
  const root = new THREE.Group();
  const gold = mat({ color: 0xd9a441, roughness: 0.36, metalness: 1, bumpMap: foil(), bumpScale: 4, envMapIntensity: 1.3 });
  const white = mat({ color: 0x8f97a5, roughness: 0.5, metalness: 0.5, envMapIntensity: 0.6 });
  const metal = mat({ color: 0x9a9da3, roughness: 0.35, metalness: 0.9 });
  const cells = mat({ map: solarTex(), roughness: 0.45, metalness: 0.2, envMapIntensity: 0.35 });
  put(root, rbox(11.4, 4.2, 2.2, 0.3), gold);
  put(root, rbox(10.9, 3.7, 0.16, 0.2), white, 0, 0, 1.14);
  for (const x of [-1.8, 1.8]) put(root, box(0.04, 3.5, 0.02), metal, x, 0, 1.23);
  for (const x of [-5.15, -2.05, -1.55, 1.55, 2.05, 5.15]) for (const y of [-1.6, 1.6]) put(root, cyl(0.09, 0.09, 0.08, 8), metal, x, y, 1.24, Math.PI / 2);
  for (const s of [-1, 1]) {
    put(root, cyl(0.12, 0.12, 2, 12), metal, s * 3.6, 2.8, 0);
    for (const o of [-1.02, 1.02]) {
      put(root, box(1.9, 2.3, 0.08), cells, s * 3.6 + o, 4.1, 0);
      for (const y of [2.92, 5.28]) put(root, box(1.98, 0.08, 0.12), metal, s * 3.6 + o, y, 0);
    }
  }
  const dish = new THREE.Group();
  dish.userData.moves = true;
  put(dish, ball(1.3, 0, TAU, 0, Math.PI * 0.36), mat({ color: 0xe8eaee, roughness: 0.4, metalness: 0.2, side: THREE.DoubleSide }), 0, 1.3, 0, Math.PI);
  put(dish, ring(1.18, 0.04, 48), metal, 0, 0.75, 0, Math.PI / 2);
  for (let i = 0; i < 3; i++) bar(dish, V3(Math.cos(i * 2.1) * 0.9, 0.4, Math.sin(i * 2.1) * 0.9), V3(0, 1.45, 0), 0.03, metal);
  put(dish, cyl(0.12, 0.08, 0.2, 14), metal, 0, 1.45, 0);
  dish.position.set(0, 2.5, 0.4);
  dish.rotation.x = 0.7;
  put(root, cyl(0.16, 0.24, 0.6, 14), metal, 0, 2.3, 0.3);
  root.add(dish);
  joinParts(root);
  const lamps = [0, 1, 2].map((i) => {
    put(root, cyl(0.3, 0.32, 0.12, 20), metal, (i - 1) * 3.6, 2.16, 1);
    return put(root, ball(0.22), lit(0x59606e), (i - 1) * 3.6, 2.25, 1);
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
  const n = 16; // strips of cloth
  const tex = canvasTex(1024, 256, (g, w, h) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 4 < 2 ? '#e9e6de' : '#d9572a';
      g.fillRect((i * w) / n, 0, w / n + 1, h);
      g.fillStyle = 'rgba(40,25,20,0.35)';
      g.fillRect((i * w) / n - 1.5, 0, 3, h);
    }
    g.fillStyle = 'rgba(40,25,20,0.16)';
    for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 2);
    g.fillStyle = 'rgba(20,30,50,0.55)';
    g.fillRect(0, h * 0.42, w, 7); // slot that lets the air through
  });
  const cloth = mat({ map: tex, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const cord = new THREE.LineBasicMaterial({ color: 0xe8e8e8, transparent: true, opacity: 0.7 });
  // puffed strips, scalloped edge
  const geo = new THREE.SphereGeometry(1.55, n * 6, 18, 0, TAU, 0.06, Math.PI * 0.46);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = V3().fromBufferAttribute(p, i);
    const puff = Math.abs(Math.sin((Math.atan2(v.z, -v.x) * n) / 2));
    const low = 1 - Math.max(0, v.y) / 1.55;
    const k = 1 + (puff - 0.6) * 0.13 * low;
    p.setXYZ(i, v.x * k, v.y + puff * 0.1 * low * low, v.z * k);
  }
  geo.computeVertexNormals();
  const spots = [V3(-1.75, 4.1, 0.3), V3(1.75, 4.1, 0.3), V3(0, 5, -1.2)];
  root.userData.canopies = spots.map((at) => {
    const c = new THREE.Group();
    c.position.copy(at);
    c.userData.home = at;
    c.quaternion.setFromUnitVectors(V3(0, 1, 0), at.clone().normalize());
    c.add(new THREE.Mesh(geo, cloth));
    const pts = [];
    c.updateMatrix();
    const nose = V3().applyMatrix4(c.matrix.clone().invert());
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      pts.push(nose, V3(Math.cos(a) * 1.44, 0.08, Math.sin(a) * 1.44));
    }
    c.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), cord));
    root.add(c);
    return c;
  });
  return root;
}

export function createBoat() {
  const root = new THREE.Group(); // bow towards -X, water line at y = 0
  const red = mat({ color: 0xc23a30, roughness: 0.35 });
  const white = mat({ color: 0xf0efea, roughness: 0.35 });
  const wood = mat({ color: 0xa8794a, roughness: 0.75 });
  const metal = mat({ color: 0xc4c8ce, roughness: 0.3, metalness: 0.9 });
  const glass = mat({ color: 0x14304c, roughness: 0.05, metalness: 0.5, envMapIntensity: 2 });
  // hull: sections from the bow (x = -3.7) to the stern (x = 2.9)
  const cols = 28;
  const rows = 12;
  const hull = (inset, top) => {
    const g = new THREE.PlaneGeometry(1, 1, cols, rows * 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = p.getX(i) + 0.5; // 0 bow, 1 stern
      const q = p.getY(i) * 2; // -1 to 1 around the hull
      const wide = 1.12 * Math.min(1, Math.sin(Math.min(1, s * 1.5 + 0.02) * Math.PI / 2) ** 0.8);
      const deck = 1.25 + 0.55 * (1 - s) ** 3;
      const a = Math.abs(q);
      const y = -0.6 + (deck * top + 0.6) * a ** 1.7;
      const flare = Math.sin(Math.min(1, a * 1.25) * Math.PI / 2);
      p.setXYZ(i, -3.7 + s * 6.6 + (1 - s) ** 3 * (1 - a) * 1.7, y, Math.sign(q) * wide * flare * (1 + inset));
    }
    g.computeVertexNormals();
    return g;
  };
  const both = (c) => { const m = c.clone(); m.side = THREE.DoubleSide; return m; };
  put(root, hull(0, 1), both(white));
  put(root, hull(0.012, 0.62), both(red));
  const stern = new THREE.Shape();
  for (let i = 0; i <= 20; i++) {
    const q = i / 10 - 1;
    stern[i ? 'lineTo' : 'moveTo'](Math.sign(q) * 1.12 * Math.sin(Math.min(1, Math.abs(q) * 1.25) * Math.PI / 2), -0.6 + 1.85 * Math.abs(q) ** 1.7);
  }
  put(root, new THREE.ShapeGeometry(stern), both(white), 2.9, 0, 0, 0, Math.PI / 2);
  // deck, cut to the shape of the hull
  const deck = new THREE.Shape();
  for (let i = 0; i <= 40; i++) {
    const s = i <= 20 ? i / 20 : (40 - i) / 20;
    const wide = 1.06 * Math.min(1, Math.sin(Math.min(1, s * 1.5 + 0.02) * Math.PI / 2) ** 0.8);
    deck[i ? 'lineTo' : 'moveTo'](-3.6 + s * 6.5, i <= 20 ? wide : -wide);
  }
  put(root, new THREE.ShapeGeometry(deck), both(wood), 0, 1.24, 0, Math.PI / 2);
  // cabin
  put(root, rbox(1.8, 1.25, 1.5, 0.16), white, 1.3, 1.86, 0);
  put(root, rbox(2.1, 0.16, 1.75, 0.07), red, 1.25, 2.55, 0);
  for (const s of [-1, 1]) for (const x of [0.95, 1.65]) {
    put(root, rbox(0.52, 0.48, 0.04, 0.09), metal, x, 2.02, s * 0.75);
    put(root, rbox(0.44, 0.4, 0.06, 0.07), glass, x, 2.02, s * 0.75);
  }
  put(root, rbox(1.2, 0.5, 0.06, 0.08), glass, 0.4, 2.02, 0, 0, -Math.PI / 2);
  // railing, mast, lifebuoys
  let last = null;
  for (let i = 0; i <= 10; i++) {
    const s = 0.05 + i * 0.05;
    const wide = 1.02 * Math.min(1, Math.sin(Math.min(1, s * 1.5) * Math.PI / 2) ** 0.8);
    const at = V3(-3.6 + s * 6.5, 1.3, wide);
    for (const q of [-1, 1]) {
      const a = at.clone().setZ(wide * q);
      if (i % 2 === 0) bar(root, a, a.clone().setY(1.95), 0.022, metal);
      if (last) bar(root, last.clone().setY(1.95).setZ(last.z * q), a.clone().setY(1.95), 0.022, metal);
    }
    last = at;
  }
  bar(root, V3(1.3, 2.6, 0), V3(1.3, 3.7, 0), 0.035, metal);
  put(root, rbox(0.7, 0.1, 0.12, 0.03), white, 1.3, 3.45, 0);
  for (const s of [-1, 1]) {
    put(root, ring(0.2, 0.065, 32), white, 2.35, 1.72, s * 0.86);
    for (let i = 0; i < 4; i++) {
      const band = put(root, new THREE.TorusGeometry(0.2, 0.068, 10, 8, 0.45), red, 2.35, 1.72, s * 0.86);
      band.rotation.z = (i * Math.PI) / 2;
    }
  }
  joinParts(root);
  const sailor = createAstronaut();
  sailor.scale.setScalar(0.95);
  sailor.position.set(-1.1, 1.26, 0.3);
  sailor.rotation.y = -0.25;
  root.add(sailor);
  const flag = createFlag('');
  flag.position.set(2.65, 1.3, 0);
  root.add(flag);
  let t = 0;
  let wave = 0;
  root.userData = {
    wave() { wave = 5; },
    update(dt) {
      t += dt;
      wave = Math.max(0, wave - dt);
      flag.userData.update(dt);
      sailor.userData.armR.rotation.z = wave > 0 ? 2.5 + Math.sin(t * 9) * 0.35 : 0.35;
    },
  };
  return root;
}
