import * as THREE from 'three';

export const WORLD_RADIUS = 84;
export const POND_CENTER = { x: 11.2, z: 13.2 };
export const POND_RADIUS = 3.6;

/**
 * Smooth continuous terrain height function.
 * Keeps the central village & big north park valley gently flat while rolling into soft hills around the meadow,
 * and carves a gentle basin for the village pond.
 */
export function getTerrainHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const plazaBlend = THREE.MathUtils.smoothstep(dist, 36, 58);

  const hills =
    Math.sin(x * 0.06) * Math.cos(z * 0.055) * 1.85 +
    Math.sin((x + z) * 0.038) * 1.15 +
    Math.cos(x * 0.11 - z * 0.09) * 0.45;

  // Gentle bowl rim near the far edge of the meadow
  const outerRise = THREE.MathUtils.smoothstep(dist, 60, 88) * 4.5;

  let h = Math.max(0, (hills + 1.2) * plazaBlend + outerRise);

  // Smoothly dip terrain to form the village pond basin
  const pondDist = Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z);
  const pondDip = 1 - THREE.MathUtils.smoothstep(pondDist, POND_RADIUS * 0.45, POND_RADIUS * 1.18);
  h -= pondDip * 0.72;

  return h;
}

interface PathSegment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
}

const VILLAGE_PATHS: PathSegment[] = [
  // Main north-south lane (leads straight north to the spacious Playground Park)
  { ax: 0, az: -26, bx: 0, bz: 22, width: 2.5 },
  // East-west lane (connects Boxing Gym to Wedding Chapel)
  { ax: -26, az: 0, bx: 26, bz: 0, width: 2.3 },
  // Diagonal spurs to the 4 spacious cottages
  { ax: -2, az: -2, bx: -18.5, bz: -16.8, width: 1.9 },
  { ax: 2, az: -2, bx: 18.5, bz: -15.8, width: 1.9 },
  { ax: -2, az: 2, bx: -18.0, bz: 16.8, width: 1.9 },
  { ax: 2, az: 2, bx: 18.0, bz: 16.8, width: 1.9 },
];

function distToSegment(px: number, pz: number, seg: PathSegment): number {
  const vx = seg.bx - seg.ax;
  const vz = seg.bz - seg.az;
  const wx = px - seg.ax;
  const wz = pz - seg.az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? THREE.MathUtils.clamp((wx * vx + wz * vz) / lenSq, 0, 1) : 0;
  const cx = seg.ax + t * vx;
  const cz = seg.az + t * vz;
  return Math.hypot(px - cx, pz - cz);
}

/**
 * Returns 0..1 indicating how strongly (x, z) lies on a warm village dirt path or central plaza.
 */
export function getPathFactor(x: number, z: number): number {
  // Subtle organic wobble so paths feel hand-trodden
  const wobbleX = Math.sin(z * 0.28) * 0.55;
  const wobbleZ = Math.cos(x * 0.26) * 0.55;
  const wx = x + wobbleX;
  const wz = z + wobbleZ;

  // Central sunny plaza circle
  const plazaDist = Math.hypot(wx, wz);
  let factor = 1 - THREE.MathUtils.smoothstep(plazaDist, 3.2, 5.2);

  for (const seg of VILLAGE_PATHS) {
    const d = distToSegment(wx, wz, seg);
    const segFactor = 1 - THREE.MathUtils.smoothstep(d, seg.width * 0.55, seg.width * 1.15);
    if (segFactor > factor) factor = segFactor;
  }

  return factor;
}
