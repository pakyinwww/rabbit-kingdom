import * as THREE from 'three';

export type BedDuvetPattern =
  | 'plaid'
  | 'floral'
  | 'clouds'
  | 'gingham'
  | 'stripes'
  | 'polka'
  | 'hearts'
  | 'quilted';

export interface SleepBlanketStyle {
  baseColor: string;
  accentColor: string;
  pattern: BedDuvetPattern;
  cuffColor?: string;
}

export const WEST_COTTAGE_BED_STYLE: SleepBlanketStyle = {
  baseColor: '#b9decb',
  accentColor: '#f3fbf7',
  pattern: 'quilted',
  cuffColor: '#fffbf2',
};

const duvetTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Generates (and caches) a crisp, cozy patterned duvet CanvasTexture shared by BOTH
 * the bed mesh itself AND the tucked-in sleeping blanket on any rabbit sleeping in that bed,
 * guaranteeing a 100% color & pattern match!
 */
export function getBedDuvetTexture(style: SleepBlanketStyle): THREE.CanvasTexture {
  const key = `${style.baseColor}|${style.accentColor}|${style.pattern}`;
  const cached = duvetTextureCache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = style.baseColor;
  ctx.fillRect(0, 0, size, size);

  const baseCol = new THREE.Color(style.baseColor);
  const isLight = baseCol.r * 0.299 + baseCol.g * 0.587 + baseCol.b * 0.114 > 0.72;

  switch (style.pattern) {
    case 'plaid': {
      // Classic cozy tartan plaid bands
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = style.accentColor;
      for (let i = 0; i < size; i += 64) {
        ctx.fillRect(i, 0, 18, size);
        ctx.fillRect(0, i, size, 18);
      }
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#fff9ee';
      for (let i = 32; i < size; i += 64) {
        ctx.fillRect(i, 0, 4, size);
        ctx.fillRect(0, i, size, 4);
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'gingham': {
      const cell = 32;
      for (let y = 0; y < size; y += cell) {
        for (let x = 0; x < size; x += cell) {
          const r = (y / cell) % 2;
          const c = (x / cell) % 2;
          if (r === 0 && c === 0) {
            ctx.fillStyle = style.accentColor;
            ctx.globalAlpha = 0.75;
            ctx.fillRect(x, y, cell, cell);
          } else if ((r + c) % 2 === 1) {
            ctx.fillStyle = style.accentColor;
            ctx.globalAlpha = 0.34;
            ctx.fillRect(x, y, cell, cell);
          }
        }
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'stripes': {
      ctx.fillStyle = style.accentColor;
      ctx.globalAlpha = 0.45;
      for (let x = 0; x < size; x += 32) {
        ctx.fillRect(x, 0, 14, size);
      }
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.35;
      for (let x = 18; x < size; x += 32) {
        ctx.fillRect(x, 0, 3, size);
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'polka': {
      const step = 42;
      ctx.fillStyle = style.accentColor;
      ctx.globalAlpha = 0.78;
      let row = 0;
      for (let y = 21; y < size; y += step) {
        const xOff = row % 2 === 0 ? 0 : step / 2;
        for (let x = xOff + 10; x < size + step; x += step) {
          ctx.beginPath();
          ctx.arc(x % size, y, 8.5, 0, Math.PI * 2);
          ctx.fill();
        }
        row++;
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'floral': {
      const step = 64;
      let row = 0;
      for (let y = 32; y < size; y += step) {
        const xOff = row % 2 === 0 ? 0 : step / 2;
        for (let x = xOff + 32; x < size + step; x += step) {
          const cx = x % size;
          const cy = y;
          // 5 soft petals
          ctx.fillStyle = style.accentColor;
          ctx.globalAlpha = 0.85;
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 5.8, 0, Math.PI * 2);
            ctx.fill();
          }
          // Warm yellow blossom center
          ctx.fillStyle = '#ffe58f';
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        row++;
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'clouds': {
      const spots: Array<[number, number, number]> = [
        [44, 48, 1.0],
        [176, 56, 0.88],
        [108, 144, 1.05],
        [220, 198, 0.9],
        [46, 214, 0.82],
      ];
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.82;
      for (const [cx, cy, s] of spots) {
        ctx.beginPath();
        ctx.arc(cx - 14 * s, cy + 3 * s, 11 * s, 0, Math.PI * 2);
        ctx.arc(cx, cy - 3 * s, 14 * s, 0, Math.PI * 2);
        ctx.arc(cx + 15 * s, cy + 3 * s, 11 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twinkling tiny golden stars between clouds
      ctx.fillStyle = '#ffe899';
      ctx.globalAlpha = 0.9;
      for (const [sx, sy] of [
        [114, 42],
        [28, 128],
        [208, 126],
        [136, 224],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'hearts': {
      const step = 56;
      const drawHeart = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + r * 0.85);
        ctx.bezierCurveTo(cx - r * 1.4, cy + r * 0.1, cx - r * 1.2, cy - r * 1.0, cx, cy - r * 0.35);
        ctx.bezierCurveTo(cx + r * 1.2, cy - r * 1.0, cx + r * 1.4, cy + r * 0.1, cx, cy + r * 0.85);
        ctx.fill();
      };
      ctx.fillStyle = style.accentColor;
      ctx.globalAlpha = 0.82;
      let row = 0;
      for (let y = 28; y < size; y += step) {
        const xOff = row % 2 === 0 ? 0 : step / 2;
        for (let x = xOff + 28; x < size + step; x += step) {
          drawHeart(x % size, y, 10.5);
        }
        row++;
      }
      ctx.globalAlpha = 1;
      break;
    }

    case 'quilted':
    default: {
      ctx.strokeStyle = style.accentColor;
      ctx.globalAlpha = isLight ? 0.36 : 0.42;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      const step = 48;
      for (let i = -size; i < size * 2; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + size, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + size, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = style.accentColor;
      ctx.globalAlpha = 0.55;
      for (let y = 0; y <= size; y += step) {
        for (let x = 0; x <= size; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }
  }

  // Subtle soft woven sheen lines over all patterns so every blanket feels cozy & quilted
  ctx.strokeStyle = isLight ? 'rgba(120, 100, 90, 0.1)' : 'rgba(255, 250, 242, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = -size; i < size * 2; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.2, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  duvetTextureCache.set(key, tex);
  return tex;
}
