// The rockets of the garage: the shape of each hull, and the folding Sun
// shield. gfx.js paints them (colours, decorations, name) and adds the flames.
//
// Every hull is built along +Y, about 4.35 high, with the engine bells ending
// at y = -0.4 and its best side towards +Z, so that any rocket fits all scenes.

import * as THREE from '../vendor/three.module.min.js';

const BOTTOM = -0.4;
const V2 = (x, y) => new THREE.Vector2(x, y);

// Soft studio light reflected by the hull: bare metal is black without it.
function envTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 128);
  sky.addColorStop(0, '#aebbd0');
  sky.addColorStop(0.45, '#39445c');
  sky.addColorStop(0.55, '#141a28');
  sky.addColorStop(1, '#2b2f3a');
  g.fillStyle = sky;
  g.fillRect(0, 0, 256, 128);
  for (const [x, w, col] of [[40, 26, '#ffffff'], [150, 14, '#a9c8ff'], [214, 20, '#fff0d8']]) {
    const grd = g.createLinearGradient(x - w, 0, x + w, 0);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(0.5, col);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(x - w, 12, w * 2, 78);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}
let env = null;
export function hullMaterial(opts) {
  if (!env) env = envTexture();
  return new THREE.MeshStandardMaterial({ envMap: env, envMapIntensity: 0.55, ...opts });
}

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------
function kit(group, m) {
  const add = (geo, mat) => { const mesh = new THREE.Mesh(geo, mat); group.add(mesh); return mesh; };
  const lathe = (pts, mat, phi = 0, len = Math.PI * 2) => add(new THREE.LatheGeometry(pts.map(([r, y]) => V2(Math.max(r, 0.001), y)), 48, phi, len), mat);
  return {
    add,
    lathe,
    // the painted part: u = 0.5 (where the name is) faces +Z
    painted(r, y0, y1, mat = m.paint) {
      const mesh = add(new THREE.CylinderGeometry(r, r, y1 - y0, 64, 1, true, Math.PI, Math.PI * 2), mat);
      mesh.position.y = (y0 + y1) / 2;
      return mesh;
    },
    // rounded nose from t0 to t1 (0: bottom, 1: tip); phi/len: only a part of the turn
    nose({ r, y, n, pow = 0.62 }, t0, t1, mat, { grow = 0, phi = 0, len = Math.PI * 2 } = {}) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = t0 + (t1 - t0) * (i / 16);
        pts.push([r * Math.pow(Math.max(0, 1 - t * t), pow) + grow, y + t * n]);
      }
      return lathe(pts, mat, phi, len);
    },
    ring(r, y, w, mat = m.metal) { return lathe([[r, y - w / 2], [r + 0.012, y - w / 2], [r + 0.012, y + w / 2], [r, y + w / 2]], mat); },
    porthole(y, z, r = 0.1, tilt = -0.25) {
      const rim = add(new THREE.TorusGeometry(r * 1.05, r * 0.22, 10, 32), m.metal);
      rim.position.set(0, y, z);
      rim.rotation.x = tilt;
      const win = add(new THREE.CircleGeometry(r, 32), m.glass);
      win.position.set(0, y, z - 0.005);
      win.rotation.x = tilt;
    },
    // engine bell of size s ending at BOTTOM; returns its flame
    bell(x, z, s) {
      const b = lathe([[0.13, 0.42], [0.15, 0.34], [0.22, 0.14], [0.27, 0]], m.bell);
      b.scale.setScalar(s);
      b.position.set(x, BOTTOM, z);
      return { x, z, s };
    },
    // flat part from its outline, in the XY plane
    plate(points, depth, mat) {
      const sh = new THREE.Shape(points.map(([x, y]) => V2(x, y)));
      const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
      geo.translate(0, 0, -depth / 2);
      return add(geo, mat);
    },
    // the same fin n times around the body
    fins(n, r, points, mat, turn = Math.PI / 4) {
      for (let i = 0; i < n; i++) {
        const fin = this.plate(points, 0.05, mat);
        const a = (i / n) * Math.PI * 2 + turn;
        fin.position.set(Math.sin(a) * (r - 0.03), 0, Math.cos(a) * (r - 0.03));
        fin.rotation.y = a - Math.PI / 2;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Hulls. Each returns { flames, tip, noseR } and maybe `tower`, a part that
// makes room for the Sun shield. tip: height of the nose, noseR: width of the
// hull under the folded shield.
// ---------------------------------------------------------------------------
const HULLS = {
  classic(k, m) {
    const N = { r: 0.36, y: 2.9, n: 1.45 };
    k.lathe([[0, 0], [0.3, 0], [0.36, 0.12]], m.body);
    k.painted(0.36, 0.12, 2.9);
    k.nose(N, 0, 0.62, m.body);
    k.nose(N, 0.62, 1, m.fins);
    k.ring(0.36, 2.9, 0.03);
    k.porthole(3.12, 0.355);
    k.fins(4, 0.36, [[0, 1.15], [0.6, 0.35], [0.64, -0.22], [0, 0.12]], m.fins);
    return { flames: [k.bell(0, 0, 1)], tip: 4.35, noseR: 0.36 };
  },

  // tall launcher with two side boosters
  boosters(k, m) {
    const N = { r: 0.37, y: 3.3, n: 1.05 };
    k.lathe([[0, -0.05], [0.3, -0.05], [0.3, 0.05]], m.metal);
    k.painted(0.3, 0.05, 2.72);
    k.ring(0.3, 1.95, 0.05);
    k.lathe([[0.3, 2.72], [0.37, 2.9]], m.dark);
    k.lathe([[0.37, 2.9], [0.37, 3.3]], m.body);
    k.nose(N, 0, 0.6, m.body);
    k.nose(N, 0.6, 1, m.fins);
    k.porthole(3.12, 0.375, 0.1, 0);
    const flames = [k.bell(0, 0, 0.8)];
    for (const side of [-1, 1]) {
      const x = side * 0.475;
      const at = (mesh) => { mesh.position.x = x; };
      at(k.lathe([[0, -0.16], [0.13, -0.16], [0.155, -0.04], [0.155, 1.75]], m.body));
      at(k.lathe([[0.155, 1.75], [0.15, 1.95], [0.115, 2.15], [0.06, 2.32], [0, 2.38]], m.fins));
      at(k.ring(0.155, 1.72, 0.05));
      at(k.ring(0.155, 0.1, 0.08, m.fins));
      at(k.ring(0.155, 0.9, 0.03));
      for (const y of [0.28, 1.6]) {
        const strut = k.add(new THREE.BoxGeometry(0.12, 0.05, 0.08), m.metal);
        strut.position.set(side * 0.33, y, 0);
      }
      flames.push(k.bell(x, 0, 0.55));
    }
    return { flames, tip: 4.35, noseR: 0.37 };
  },

  // winged shuttle: white back, dark belly, delta wings and a tail
  shuttle(k, m) {
    const N = { r: 0.36, y: 3.2, n: 1.0, pow: 0.55 };
    k.lathe([[0, -0.12], [0.27, -0.12], [0.36, 0.06]], m.dark);
    k.painted(0.36, 0.06, 3.2);
    k.nose(N, 0, 1, m.body);
    // heat tiles: belly (-Z side) and tip of the nose
    k.lathe([[0.366, 0.05], [0.366, 3.2]], m.dark, Math.PI - 1.15, 2.3);
    k.nose(N, 0, 0.93, m.dark, { grow: 0.006, phi: Math.PI - 1.15, len: 2.3 });
    k.nose(N, 0.86, 1, m.dark, { grow: 0.004 });
    // cockpit windows
    for (const p of [-0.62, -0.2, 0.22]) k.nose(N, 0.42, 0.6, m.glass, { grow: 0.006, phi: p, len: 0.38 });
    for (const side of [-1, 1]) {
      const wing = k.plate([[0.2 * side, 2.35], [0.42 * side, 1.55], [1.05 * side, 0.55], [1.08 * side, 0.12], [0.2 * side, 0.0]], 0.05, m.body);
      wing.position.z = -0.16;
      const edge = k.plate([[0.7 * side, 1.12], [1.05 * side, 0.56], [1.08 * side, 0.12], [0.7 * side, 0.08]], 0.062, m.fins);
      edge.position.z = -0.16;
      const belly = k.plate([[0.2 * side, 2.33], [0.42 * side, 1.53], [1.04 * side, 0.54], [1.07 * side, 0.13], [0.2 * side, 0.01]], 0.02, m.dark);
      belly.position.z = -0.195;
      // engine pods on each side of the tail
      const pod = k.lathe([[0, -0.12], [0.1, -0.1], [0.12, 0.2], [0.08, 0.55], [0, 0.68]], m.body);
      pod.position.set(side * 0.2, 0, 0.24);
    }
    const tail = k.plate([[0.28, 1.05], [0.85, 0.3], [0.92, -0.08], [0.6, -0.02], [0.28, 0.1]], 0.05, m.fins);
    tail.rotation.y = -Math.PI / 2;
    return { flames: [k.bell(0, 0.15, 0.55), k.bell(-0.16, -0.12, 0.55), k.bell(0.16, -0.12, 0.55)], tip: 4.2, noseR: 0.36 };
  },

  // three stages, a capsule and its escape tower, like the Moon rockets
  moon(k, m) {
    k.lathe([[0, -0.16], [0.4, -0.16], [0.42, -0.05]], m.dark);
    k.painted(0.42, -0.05, 2.15);
    k.ring(0.42, 0.02, 0.1, m.fins);
    k.ring(0.42, 2.12, 0.06);
    k.lathe([[0.42, 2.15], [0.3, 2.42]], m.dark);
    k.lathe([[0.3, 2.42], [0.3, 3.05]], m.body);
    k.ring(0.3, 2.5, 0.05);
    k.ring(0.3, 2.95, 0.09, m.fins);
    k.lathe([[0.3, 3.05], [0.2, 3.38]], m.body);
    k.ring(0.2, 3.39, 0.03);
    k.lathe([[0.2, 3.4], [0.19, 3.44], [0.07, 3.72], [0, 3.76]], m.metal);
    k.porthole(3.24, 0.255, 0.055, -0.3);
    k.fins(4, 0.42, [[0, 0.62], [0.26, 0.12], [0.28, -0.2], [0, -0.1]], m.fins);
    // launch escape tower
    const tower = new THREE.Group();
    const part = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); tower.add(o); return o; };
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), m.fins, x * 0.032, 3.86, z * 0.032);
    for (const y of [3.78, 3.88, 3.98]) part(new THREE.BoxGeometry(0.075, 0.012, 0.075), m.fins, 0, y, 0);
    part(new THREE.CylinderGeometry(0.045, 0.055, 0.24, 20), m.body, 0, 4.14, 0);
    part(new THREE.ConeGeometry(0.045, 0.1, 20), m.fins, 0, 4.31, 0);
    k.group.add(tower);
    const d = 0.23;
    return {
      flames: [k.bell(0, 0, 0.5), k.bell(d, d, 0.5), k.bell(-d, d, 0.5), k.bell(d, -d, 0.5), k.bell(-d, -d, 0.5)],
      tip: 3.8, noseR: 0.3, tower,
    };
  },

  // big shiny steel rocket with flaps
  steel(k, m) {
    const N = { r: 0.41, y: 3.0, n: 1.35, pow: 0.6 };
    k.lathe([[0, -0.2], [0.41, -0.2], [0.41, -0.1]], m.dark);
    k.painted(0.41, -0.1, 3.0, m.steelPaint);
    k.nose(N, 0, 1, m.steelBody);
    for (let y = 0.35; y < 3.05; y += 0.44) k.ring(0.402, y, 0.014, m.steelBody);
    k.lathe([[0.416, -0.1], [0.416, 3.0]], m.dark, Math.PI - 1.2, 2.4);
    k.nose(N, 0, 0.95, m.dark, { grow: 0.006, phi: Math.PI - 1.2, len: 2.4 });
    for (const p of [-0.42, -0.08, 0.26]) k.nose(N, 0.3, 0.42, m.glass, { grow: 0.006, phi: p, len: 0.26 });
    for (const side of [-1, 1]) {
      k.plate([[0.36 * side, 1.05], [0.84 * side, 0.5], [0.86 * side, -0.16], [0.36 * side, -0.16]], 0.07, m.fins);
      k.plate([[0.32 * side, 3.62], [0.62 * side, 3.36], [0.62 * side, 3.08], [0.36 * side, 3.04]], 0.05, m.fins);
    }
    const flames = [];
    for (let i = 0; i < 3; i++) flames.push(k.bell(Math.sin(i * 2.094) * 0.2, Math.cos(i * 2.094) * 0.2, 0.6));
    return { flames, tip: 4.35, noseR: 0.41 };
  },
};

/** Build the hull `id` in a new group. Its materials (`m`) belong to the caller. */
export function buildHull(id, m) {
  const group = new THREE.Group();
  const k = kit(group, m);
  k.group = group;
  return { group, ...(HULLS[id] || HULLS.classic)(k, m) };
}

// ---------------------------------------------------------------------------
// Sun shield: an umbrella of white fabric, gold inside, on the nose.
// ---------------------------------------------------------------------------
export function createShield() {
  const RIBS = 12;
  const ACROSS = RIBS * 6;
  const DOWN = 10;
  const LEN = 1.35;
  const group = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1, 1, ACROSS, DOWN);
  // front (towards the Sun): white ceramic; back: gold foil
  const white = hullMaterial({ color: 0xf4f1ea, roughness: 0.75, metalness: 0, side: THREE.FrontSide });
  const gold = hullMaterial({ color: 0xf0b63e, roughness: 0.32, metalness: 0.75, side: THREE.BackSide, envMapIntensity: 1.1 });
  group.add(new THREE.Mesh(geo, white), new THREE.Mesh(geo, gold));
  const metal = hullMaterial({ color: 0x8a8f99, roughness: 0.3, metalness: 0.85 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12), metal);
  group.add(cap);
  const ribs = [];
  const ribGeo = new THREE.CylinderGeometry(0.01, 0.014, LEN, 6);
  ribGeo.translate(0, -LEN / 2, 0);
  for (let i = 0; i < RIBS; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / RIBS) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, metal);
    pivot.add(rib);
    group.add(pivot);
    ribs.push(rib);
  }
  let shut = 0.28;
  let open = -1;
  const pos = geo.attributes.position;
  // k: 0 folded along the nose, 1 wide open
  function setOpen(k) {
    if (k === open) return;
    open = k;
    const base = shut + (1.42 - shut) * k;
    for (let j = 0; j <= DOWN; j++) {
      const s = j / DOWN;
      for (let i = 0; i <= ACROSS; i++) {
        const phi = (i / ACROSS) * Math.PI * 2;
        // between two ribs the fabric hangs: deep folds when shut, almost flat when open
        const slack = 0.5 - 0.5 * Math.cos(phi * RIBS);
        const a = base + slack * s * (0.1 * (1 - k) - 0.05 * k) - 0.18 * k * s * s;
        const l = s * LEN * (1 - 0.06 * slack * k);
        pos.setXYZ(j * (ACROSS + 1) + i, Math.sin(phi) * Math.sin(a) * l, -Math.cos(a) * l, Math.cos(phi) * Math.sin(a) * l);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    // ribs run just under the fabric
    ribs.forEach((r) => { r.rotation.x = -(base - 0.22 * k - 0.02); });
  }
  return {
    group,
    // put the shield on a hull: nose at `tip`, folded around a body of radius noseR
    fit({ tip, noseR }) {
      group.position.y = tip + 0.06;
      shut = Math.asin(Math.min(0.9, (noseR + 0.05) / LEN));
      const k = Math.max(0, open);
      open = -1;
      setOpen(k);
    },
    setOpen,
  };
}
