// Procedural grass field. Built once onto an offscreen canvas, then the camera
// just slides over it.

export const WORLD = { w: 640, h: 400 };

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGrass(seed = 20261226) {
  const { w, h } = WORLD;
  const rnd = mulberry32(seed);

  // Smooth value-noise lattice so the green varies in soft patches.
  const cell = 46;
  const gw = Math.ceil(w / cell) + 2;
  const gh = Math.ceil(h / cell) + 2;
  const lattice = new Float32Array(gw * gh);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rnd();
  const noise = (x, y) => {
    const gx = x / cell;
    const gy = y / cell;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const fx = gx - ix;
    const fy = gy - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = lattice[iy * gw + ix];
    const b = lattice[iy * gw + ix + 1];
    const c = lattice[(iy + 1) * gw + ix];
    const d = lattice[(iy + 1) * gw + ix + 1];
    const top = a + (b - a) * sx;
    const bot = c + (d - c) * sx;
    return top + (bot - top) * sy;
  };

  // Dark to light.
  const PAL = [
    [56, 124, 48],
    [64, 136, 54],
    [72, 148, 60],
    [80, 160, 66],
    [92, 174, 76],
  ];

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const idx = new Uint8Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const n = noise(x, y);
      let k = n < 0.36 ? 0 : n < 0.52 ? 1 : n < 0.68 ? 2 : n < 0.84 ? 3 : 4;
      const r = rnd();
      if (r < 0.1) k = Math.min(4, k + 1);
      else if (r > 0.92) k = Math.max(0, k - 1);
      idx[y * w + x] = k;
    }
  }

  // Short vertical blade strokes: a light tip with a dark pixel under it.
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w; x++) {
      if (rnd() > 0.11) continue;
      idx[y * w + x] = 4;
      idx[(y + 1) * w + x] = 0;
    }
  }

  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = PAL[idx[i]];
    const o = i * 4;
    img.data[o] = r;
    img.data[o + 1] = g;
    img.data[o + 2] = b;
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // A handful of small flowers: 3x3 plus-shaped petals with a centre pixel.
  const flowerColors = ['#f4f7f0', '#ffe066', '#ff9ec7'];
  for (let i = 0; i < 40; i++) {
    const fx = 2 + Math.floor(rnd() * (w - 4));
    const fy = 2 + Math.floor(rnd() * (h - 4));
    const petal = flowerColors[Math.floor(rnd() * flowerColors.length)];
    ctx.fillStyle = petal;
    ctx.fillRect(fx, fy - 1, 1, 1);
    ctx.fillRect(fx - 1, fy, 1, 1);
    ctx.fillRect(fx + 1, fy, 1, 1);
    ctx.fillRect(fx, fy + 1, 1, 1);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(fx, fy, 1, 1);
  }

  return canvas;
}
