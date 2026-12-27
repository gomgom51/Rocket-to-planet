// Bakes the textures of the realistic look into web/textures/space/:
//   rock1..3 (colour + normal), moon_ground, mars_ground (tiles), nebula.
// Usage: node tools/bake_space_textures.mjs <outdir> [name ...]
// Writes .ppm files; convert them to JPEG with any tool, e.g.
//   python3 -c "import sys;from PIL import Image;[Image.open(f).save(f[:-3]+'jpg',quality=84) for f in sys.argv[1:]]" *.ppm
import { writeFileSync, mkdirSync } from 'node:fs';
import { fbm, noise, rockHeight, ROCKS } from '../web/js/rockshape.js';

const [out = '.', ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const clamp = (v) => Math.max(0, Math.min(1, v));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function save(name, w, h, rgb) {
  const buf = Buffer.alloc(w * h * 3);
  for (let i = 0; i < buf.length; i++) buf[i] = Math.round(clamp(rgb[i]) * 255);
  writeFileSync(`${out}/${name}.ppm`, Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), buf]));
}
const put = (a, i, r, g, b) => { a[i * 3] = r; a[i * 3 + 1] = g; a[i * 3 + 2] = b; };
function normal(a, i, dx, dy) {
  const l = Math.hypot(dx, dy, 1);
  put(a, i, -dx / l / 2 + 0.5, -dy / l / 2 + 0.5, 1 / l / 2 + 0.5);
}

function rock(seed) {
  const W = 512, H = 256;
  const fine = new Float32Array(W * H);
  const col = new Float32Array(W * H * 3);
  const nor = new Float32Array(W * H * 3);
  // same layout as a three.js sphere: v = 0 (bottom row) at the south pole
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W) * Math.PI * 2;
      const x = -Math.cos(ph) * Math.sin(th), y = Math.cos(th), z = Math.sin(ph) * Math.sin(th);
      const k = j * W + i;
      fine[k] = rockHeight(seed, x, y, z, true) - rockHeight(seed, x, y, z, false);
      const stain = 0.5 + fbm(x * 2 + 50, y * 2, z * 2 + seed * 9, 0, 6);
      const grain = noise(x * 60, y * 60, z * 60) * 0.06;
      const v = clamp(0.52 + stain * 0.32 + fine[k] * 3.2 + grain);
      put(col, k, v, v * (0.955 + stain * 0.02), v * (0.89 + stain * 0.05));
    }
  }
  for (let j = 0; j < H; j++) {
    const sin = Math.max(0.12, Math.sin(((j + 0.5) / H) * Math.PI));
    for (let i = 0; i < W; i++) {
      const at = (a, b) => fine[Math.max(0, Math.min(H - 1, b)) * W + ((a + W) % W)];
      const dx = (at(i + 1, j) - at(i - 1, j)) / ((4 * Math.PI) / W) / sin;
      const dy = (at(i, j - 1) - at(i, j + 1)) / ((2 * Math.PI) / H);
      normal(nor, j * W + i, dx, dy);
    }
  }
  save(`rock${seed}`, W, H, col);
  save(`rock${seed}_n`, W, H, nor);
}

// Square tile whose edges match.
function ground(name, S, height, colour, strength) {
  const h = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) h[j * S + i] = height(i / S, j / S);
  const col = new Float32Array(S * S * 3);
  const nor = new Float32Array(S * S * 3);
  const at = (a, b) => h[((b + S) % S) * S + ((a + S) % S)];
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const dx = (at(i + 1, j) - at(i - 1, j)) * S / 2 * strength;
      const dy = (at(i, j - 1) - at(i, j + 1)) * S / 2 * strength;
      normal(nor, j * S + i, dx, dy);
      put(col, j * S + i, ...colour(i / S, j / S, at(i, j)));
    }
  }
  save(name, S, S, col);
  save(`${name}_n`, S, S, nor);
}
let s = 5;
const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const wrapDist = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 1 - d); };
function dents(n, r0, r1, pow) {
  return Array.from({ length: n }, () => [rnd(), rnd(), r0 + rnd() ** pow * (r1 - r0)]);
}
function moonGround() {
  const cr = dents(420, 0.004, 0.085, 7);
  ground('moon_ground', 1024, (u, v) => {
    let h = 0.02 * fbm(u * 5, v * 5, 3, 0, 7, 5);
    for (const [x, y, r] of cr) {
      const dx = wrapDist(u, x);
      if (dx > r * 1.6) continue;
      const d = Math.hypot(dx, wrapDist(v, y)) / r;
      if (d < 1) h -= 0.2 * r * (1 - d * d);
      if (d < 1.6) h += 0.055 * r * Math.exp(-(((d - 1) / 0.2) ** 2));
    }
    return h;
  }, (u, v, h) => {
    const k = 0.66 + fbm(u * 4, v * 4, 9, 0, 6, 4) * 0.2 + h * 5 + noise(u * 256, v * 256, 1, 256) * 0.04;
    return [k, k * 0.99, k * 0.965];
  }, 1.5);
}
function marsGround() {
  const peb = dents(900, 0.0016, 0.009, 4);
  const heights = (u, v) => {
    const warp = fbm(u * 3, v * 3, 5, 0, 4, 3);
    // soft wind ripples between patches of gravel
    let h = 0.018 * fbm(u * 6, v * 6, 2, 0, 7, 6) + 0.0016 * Math.sin((v * 22 + warp * 2.2) * Math.PI * 2) * step(-0.1, 0.25, warp);
    for (const [x, y, r] of peb) {
      const dx = wrapDist(u, x);
      if (dx > r) continue;
      const d = Math.hypot(dx, wrapDist(v, y)) / r;
      if (d < 1) h += 0.75 * r * Math.sqrt(1 - d * d);
    }
    return h;
  };
  ground('mars_ground', 1024, heights, (u, v, h) => {
    const k = 0.72 + fbm(u * 3, v * 3, 5, 0, 7, 3) * 0.3 + h * 6 + noise(u * 256, v * 256, 4, 256) * 0.05;
    return [k, k * (0.96 + noise(u * 8, v * 8, 1, 8) * 0.03), k * 0.93];
  }, 1.5);
}

// Whole sky, dark, with blue clouds along a slanted band.
function nebula() {
  const W = 1536, H = 768;
  const col = new Float32Array(W * H * 3);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W) * Math.PI * 2;
      const x = -Math.cos(ph) * Math.sin(th) * 1.5, y = Math.cos(th) * 1.5, z = Math.sin(ph) * Math.sin(th) * 1.5;
      const q = [fbm(x, y, z, 0, 5), fbm(x + 5.2, y + 1.3, z, 0, 5), fbm(x, y + 8.1, z + 2.8, 0, 5)];
      const r = fbm(x + q[0] * 1.3 + 9, y + q[1] * 1.3, z + q[2] * 1.3, 0, 6);
      const k = clamp(0.5 + fbm(x * 1.4 + r * 1.1 + 3, y * 1.4 + q[1] * 0.9, z * 1.4 + r * 0.8, 0, 7) * 0.85);
      let c = mix([0.03, 0.055, 0.12], [0.11, 0.25, 0.45], step(0.3, 0.75, k));
      c = mix(c, [0.24, 0.21, 0.42], step(0.02, 0.4, r) * 0.65);
      const light = k ** 4 * 0.5;
      const band = 0.62 + 0.38 * Math.exp(-((y * 0.7 + x * 0.35 - z * 0.2) ** 2));
      const dust = (0.12 + 0.88 * step(0.22, 0.95, k)) * band;
      put(col, j * W + i, (c[0] + light * 0.75) * dust, (c[1] + light * 0.85) * dust, (c[2] + light) * dust + 0.012);
    }
  }
  save('nebula', W, H, col);
}

const jobs = { moon_ground: moonGround, mars_ground: marsGround, nebula };
for (let i = 1; i <= ROCKS; i++) jobs[`rock${i}`] = () => rock(i);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) job();
