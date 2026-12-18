import * as THREE from 'three';
import { IS_MOBILE } from '../config/performance';

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Creates a logical `logicalSize` drawing context backed by a smaller canvas on mobile
 * to cut texture VRAM by 4x without changing any pattern proportions.
 */
function createScaledCanvas(logicalSize: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const actualSize = IS_MOBILE ? Math.max(64, logicalSize >> 1) : logicalSize;
  const [canvas, ctx] = createCanvas(actualSize);
  if (actualSize !== logicalSize) {
    const scale = actualSize / logicalSize;
    ctx.scale(scale, scale);
  }
  return [canvas, ctx];
}

function configureRepeat(tex: THREE.CanvasTexture, repeatX: number, repeatY: number, isColor = true): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic PRNG so procedural textures look consistent across reloads. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cachedPlushBump: THREE.CanvasTexture | null = null;
let cachedFabricBump: THREE.CanvasTexture | null = null;
const plushFurCache = new Map<string, THREE.CanvasTexture>();
const clothingCache = new Map<string, THREE.CanvasTexture>();
const shortsCache = new Map<string, THREE.CanvasTexture>();
const plasterCache = new Map<string, THREE.CanvasTexture>();
const roofShingleCache = new Map<string, THREE.CanvasTexture>();

/**
 * Shared terry/bouclé plush bump map — gives rabbit fur a soft, looped stuffed-toy texture.
 */
export function getPlushBumpTexture(): THREE.CanvasTexture {
  if (cachedPlushBump) return cachedPlushBump;

  const size = 256;
  const [canvas, ctx] = createScaledCanvas(size);
  const rand = mulberry32(1042);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Soft bouclé curls / tufts wrapped across edges for seamless tiling
  const count = IS_MOBILE ? 900 : 2400;
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.3 + rand() * 2.8;
    const v = Math.floor(90 + rand() * 140);
    const alpha = 0.28 + rand() * 0.35;
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, ${alpha})`;

    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox;
        const py = y + oy;
        if (px + r >= 0 && px - r <= size && py + r >= 0 && py - r <= size) {
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  cachedPlushBump = configureRepeat(new THREE.CanvasTexture(canvas), 4, 4, false);
  return cachedPlushBump;
}

/**
 * Subtle cotton weave bump map for doll shirts and shorts.
 */
export function getFabricBumpTexture(): THREE.CanvasTexture {
  if (cachedFabricBump) return cachedFabricBump;

  const size = 128;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const shade = (x + y) % 4 === 0 ? 150 : 112;
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  cachedFabricBump = configureRepeat(new THREE.CanvasTexture(canvas), 6, 6, false);
  return cachedFabricBump;
}

/**
 * Soft mottled plush fur diffuse texture based on a base hex color.
 */
export function createPlushFurTexture(baseHex: string, seed = 77): THREE.CanvasTexture {
  const cacheKey = `${baseHex.toLowerCase()}_${seed}`;
  const cached = plushFurCache.get(cacheKey);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createScaledCanvas(size);
  const rand = mulberry32(seed);
  const base = new THREE.Color(baseHex);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const darker = base.clone().multiplyScalar(0.92);
  const lighter = base.clone().lerp(new THREE.Color('#ffffff'), 0.25);

  const count = IS_MOBILE ? 750 : 1800;
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.5 + rand() * 3.2;
    const c = rand() > 0.45 ? lighter : darker;
    ctx.fillStyle = `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, 0.22)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 3, 3, true);
  plushFurCache.set(cacheKey, tex);
  return tex;
}

export type ShirtPattern =
  | 'polka'
  | 'gingham'
  | 'stripes'
  | 'plaid'
  | 'wool'
  | 'corduroy'
  | 'floral'
  | 'darkFloral'
  | 'knitHearts';

/**
 * Generates crisp cotton clothing fabric textures (polka dots, gingham, stripes, plaid).
 */
export function createClothingTexture(
  pattern: ShirtPattern,
  baseHex: string,
  accentHex: string
): THREE.CanvasTexture {
  const cacheKey = `${pattern}_${baseHex.toLowerCase()}_${accentHex.toLowerCase()}`;
  const cached = clothingCache.get(cacheKey);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createScaledCanvas(size);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'polka') {
    ctx.fillStyle = accentHex;
    const step = 28;
    for (let row = 0; row * step < size + step; row++) {
      const offset = (row % 2) * (step / 2);
      for (let col = -1; col * step < size + step; col++) {
        ctx.beginPath();
        ctx.arc(col * step + offset, row * step, 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'gingham') {
    const step = 32;
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.42;
    for (let x = 0; x < size; x += step * 2) {
      ctx.fillRect(x, 0, step, size);
    }
    for (let y = 0; y < size; y += step * 2) {
      ctx.fillRect(0, y, size, step);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'stripes') {
    ctx.fillStyle = accentHex;
    const step = 22;
    for (let y = 0; y < size; y += step * 2) {
      ctx.fillRect(0, y, size, step * 0.72);
    }
  } else if (pattern === 'plaid') {
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < size; i += 48) {
      ctx.fillRect(i, 0, 14, size);
      ctx.fillRect(0, i, size, 14);
    }
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.45;
    for (let i = 24; i < size; i += 48) {
      ctx.fillRect(i, 0, 3, size);
      ctx.fillRect(0, i, size, 3);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'corduroy') {
    ctx.fillStyle = accentHex;
    for (let x = 0; x < size; x += 8) ctx.fillRect(x, 0, 2, size);
  } else if (pattern === 'wool') {
    const rand = mulberry32(842);
    const base = new THREE.Color(baseHex);
    const dark = base.clone().multiplyScalar(0.84);
    const light = base.clone().lerp(new THREE.Color(accentHex), 0.35);
    const count = IS_MOBILE ? 850 : 2200;
    for (let i = 0; i < count; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.2 + rand() * 2.8;
      const c = rand() > 0.5 ? light : dark;
      ctx.fillStyle = `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, 0.28)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === 'floral') {
    const rand = mulberry32(913);
    const petalColors = ['#5b8db8', '#d9a441', '#88a88b'];
    const step = 42;
    for (let row = 0; row * step < size + step; row++) {
      const offset = (row % 2) * (step / 2);
      for (let col = -1; col * step < size + step; col++) {
        const cx = col * step + offset + (rand() - 0.5) * 8;
        const cy = row * step + (rand() - 0.5) * 8;

        // Tiny sage leaves
        ctx.fillStyle = '#738f6b';
        for (let l = 0; l < 3; l++) {
          const ang = (l * Math.PI * 2) / 3 + rand() * 0.4;
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(ang) * 5.5, cy + Math.sin(ang) * 5.5, 4.2, 1.8, ang, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tiny vintage blossom petals
        ctx.fillStyle = petalColors[(row + col + 3) % 2];
        for (let p = 0; p < 4; p++) {
          const ang = (p * Math.PI) / 2 + 0.4;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 2.8, cy + Math.sin(ang) * 2.8, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tiny warm blossom center
        ctx.fillStyle = '#e5b94c';
        ctx.beginPath();
        ctx.arc(cx, cy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'darkFloral') {
    const rand = mulberry32(1297);
    const petalColors = ['#c95b48', '#d9a441', '#e8ccb0', '#a65d68'];
    const step = 34;
    for (let row = 0; row * step < size + step; row++) {
      const offset = (row % 2) * (step / 2);
      for (let col = -1; col * step < size + step; col++) {
        const cx = col * step + offset + (rand() - 0.5) * 8;
        const cy = row * step + (rand() - 0.5) * 8;

        // Muted olive leaves
        ctx.fillStyle = '#687347';
        for (let l = 0; l < 3; l++) {
          const ang = (l * Math.PI * 2) / 3 + rand() * 0.5;
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(ang) * 5, cy + Math.sin(ang) * 5, 4, 1.7, ang, 0, Math.PI * 2);
          ctx.fill();
        }

        // Warm autumn blossom
        ctx.fillStyle = petalColors[(row * 3 + col + 5) % petalColors.length];
        for (let p = 0; p < 5; p++) {
          const ang = (p * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 2.8, cy + Math.sin(ang) * 2.8, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f0c869';
        ctx.beginPath();
        ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'knitHearts') {
    // Cozy cream vertical ribbed knit lines
    ctx.fillStyle = 'rgba(190, 178, 160, 0.25)';
    for (let x = 0; x < size; x += 6) {
      ctx.fillRect(x, 0, 2, size);
    }

    // Tiny dusty-rose Fair-Isle knit dots near upper yoke
    ctx.fillStyle = accentHex;
    for (let x = 8; x < size; x += 18) {
      ctx.fillRect(x, 42, 4, 4);
      ctx.fillRect(x + 9, 54, 4, 4);
    }

    // Cute dusty-rose knit hearts across the belly band
    const drawHeart = (cx: number, cy: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.7);
      ctx.bezierCurveTo(cx - s * 1.1, cy, cx - s * 0.9, cy - s * 0.9, cx, cy - s * 0.3);
      ctx.bezierCurveTo(cx + s * 0.9, cy - s * 0.9, cx + s * 1.1, cy, cx, cy + s * 0.7);
      ctx.fill();
    };
    for (let x = 32; x < size; x += 64) {
      drawHeart(x, 165, 16);
    }
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 2, 2, true);
  clothingCache.set(cacheKey, tex);
  return tex;
}

/**
 * Soft chambray / cotton texture for cuffed shorts.
 */
export function createShortsTexture(baseHex: string): THREE.CanvasTexture {
  const cacheKey = baseHex.toLowerCase();
  const cached = shortsCache.get(cacheKey);
  if (cached) return cached;

  const size = 128;
  const [canvas, ctx] = createScaledCanvas(size);
  const rand = mulberry32(551);
  const base = new THREE.Color(baseHex);
  const light = base.clone().lerp(new THREE.Color('#ffffff'), 0.22);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = `rgba(${Math.round(light.r * 255)}, ${Math.round(light.g * 255)}, ${Math.round(light.b * 255)}, 0.16)`;
  for (let y = 0; y < size; y += 3) {
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 400; i++) {
    ctx.fillRect(rand() * size, rand() * size, 2, 1);
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 3, 3, true);
  shortsCache.set(cacheKey, tex);
  return tex;
}

/**
 * Subtle painted plaster texture for cozy cottage walls.
 */
export function createPlasterTexture(baseHex: string, seed = 99): THREE.CanvasTexture {
  const cacheKey = `${baseHex.toLowerCase()}_${seed}`;
  const cached = plasterCache.get(cacheKey);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createScaledCanvas(size);
  const rand = mulberry32(seed);
  const base = new THREE.Color(baseHex);
  const warm = base.clone().multiplyScalar(0.95);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const count = IS_MOBILE ? 300 : 700;
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 8;
    ctx.fillStyle = `rgba(${Math.round(warm.r * 255)}, ${Math.round(warm.g * 255)}, ${Math.round(warm.b * 255)}, 0.12)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 2, 2, true);
  plasterCache.set(cacheKey, tex);
  return tex;
}

/**
 * Storybook shingled roof texture.
 */
export function createRoofShingleTexture(baseHex: string): THREE.CanvasTexture {
  const cacheKey = baseHex.toLowerCase();
  const cached = roofShingleCache.get(cacheKey);
  if (cached) return cached;

  const size = 256;
  const [canvas, ctx] = createScaledCanvas(size);
  const base = new THREE.Color(baseHex);
  const dark = base.clone().multiplyScalar(0.78);
  const light = base.clone().lerp(new THREE.Color('#ffffff'), 0.14);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const rowH = 32;
  const colW = 32;
  for (let row = 0; row < size / rowH; row++) {
    const offset = (row % 2) * (colW / 2);
    for (let col = -1; col <= size / colW + 1; col++) {
      const x = col * colW + offset;
      const y = row * rowH;

      ctx.fillStyle = (row + col) % 3 === 0 ? `#${light.getHexString()}` : baseHex;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, colW - 2, rowH - 2, [0, 0, 8, 8]);
      ctx.fill();

      ctx.strokeStyle = `#${dark.getHexString()}`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  const tex = configureRepeat(new THREE.CanvasTexture(canvas), 3, 2, true);
  roofShingleCache.set(cacheKey, tex);
  return tex;
}
