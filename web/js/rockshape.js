// Shape of the realistic rocks: pure maths, shared by the game (which builds
// light meshes with the large features) and tools/bake_space_textures.mjs
// (which bakes the small features into colour and normal maps).

const hash = (x, y, z) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const lerp = (a, b, t) => a + (b - a) * t;
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Value noise from -1 to 1. `period` makes it repeat along x and y (tiles).
export function noise(x, y, z, period = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const wrap = period ? (n) => ((n % period) + period) % period : (n) => n;
  const x0 = wrap(X), x1 = wrap(X + 1), y0 = wrap(Y), y1 = wrap(Y + 1);
  const layer = (k) => lerp(lerp(hash(x0, y0, k), hash(x1, y0, k), u), lerp(hash(x0, y1, k), hash(x1, y1, k), u), v);
  return lerp(layer(Z), layer(Z + 1), w) * 2 - 1;
}

// Octaves `from` to `to` (excluded) of noise added together.
export function fbm(x, y, z, from, to, period = 0) {
  let sum = 0;
  for (let i = from; i < to; i++) {
    const f = 2 ** i;
    sum += noise(x * f + i * 17, y * f + i * 31, z * f + i * 7, period * f) * 0.5 ** (i + 1);
  }
  return sum;
}

const craterCache = new Map();
function craters(seed) {
  if (!craterCache.has(seed)) {
    const list = [];
    for (let i = 0; i < 34; i++) {
      const y = hash(seed, i, 1) * 2 - 1;
      const a = hash(seed, i, 2) * Math.PI * 2;
      const q = Math.sqrt(1 - y * y);
      list.push([q * Math.cos(a), y, q * Math.sin(a), 0.08 + hash(seed, i, 3) ** 3 * 0.45]);
    }
    craterCache.set(seed, list);
  }
  return craterCache.get(seed);
}

// Height of the rock above the unit sphere in the direction (x, y, z).
// fine = false: only what a light mesh can show.
export function rockHeight(seed, x, y, z, fine) {
  const o = seed * 11.3;
  let h = 1 + 0.78 * fbm(x * 1.15 + o, y * 1.15, z * 1.15, 0, fine ? 7 : 3);
  for (const [cx, cy, cz, s] of craters(seed)) {
    if (!fine && s < 0.2) continue;
    const d = Math.hypot(x - cx, y - cy, z - cz) / s;
    if (d > 1.5) continue;
    if (d < 1) h -= 0.3 * s * (1 - d * d);
    h += 0.09 * s * Math.exp(-(((d - 1) / 0.17) ** 2));
  }
  return h;
}

export const ROCKS = 3; // number of different baked rocks
