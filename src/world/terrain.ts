import * as THREE from 'three';

export const WORLD_RADIUS = 98;
export const POND_CENTER = { x: 11.2, z: 13.2 };
export const POND_RADIUS = 3.6;

/**
 * Outer scenic ring road looping smoothly around the entire village (including the North Playground Park).
 */
export const RING_ROAD = {
  centerX: 0,
  centerZ: -11,
  radiusX: 46,
  radiusZ: 54,
  width: 5.8,
};

/**
 * Roadside Village Parking Lot placed directly along the outer edge of the south ring road.
 */
export const PARKING_LOT_CENTER = {
  x: 0,
  z: RING_ROAD.centerZ + RING_ROAD.radiusZ + RING_ROAD.width * 0.5 + 4.1, // 50.0
};

/**
 * Stepped Modern Apartment Building No. 256 placed directly beside the west edge of the parking lot.
 */
export const BUILDING_256_CENTER = {
  x: -22.8,
  z: 51.5,
  halfWidth: 11.4,
  halfDepth: 4.5,
};

/**
 * Iconic London Eye-style Ferris Wheel ("Rabbit Eye") placed directly beside the east edge of the parking lot.
 */
export const LONDON_EYE_CENTER = {
  x: 20.5,
  z: 51.8,
  halfWidth: 10.2,
  halfDepth: 7.4,
};

/**
 * Scenic Hot Air Balloon Launch Field ("兔兔熱氣球場") placed directly beside the east edge of the Ferris Wheel.
 */
export const BALLOON_FIELD_CENTER = {
  x: 42.5,
  z: 50.5,
  halfWidth: 11.2,
  halfDepth: 8.6,
};

/**
 * Approximate Euclidean distance from (x, z) to the outer ring road centerline.
 */
export function getRingRoadDistance(x: number, z: number): number {
  const nx = (x - RING_ROAD.centerX) / RING_ROAD.radiusX;
  const nz = (z - RING_ROAD.centerZ) / RING_ROAD.radiusZ;
  const normR = Math.hypot(nx, nz);
  if (normR < 1e-5) {
    return Math.min(RING_ROAD.radiusX, RING_ROAD.radiusZ);
  }
  const gradLen = Math.hypot(nx / RING_ROAD.radiusX, nz / RING_ROAD.radiusZ);
  return Math.abs(normR - 1) * normR / gradLen;
}

/**
 * Returns a point (x, z) and unit outward normal (nx, nz) on the ring road ellipse at angle `theta`
 * (theta = 0 is East, PI/2 is South, PI is West, 3*PI/2 is North).
 */
export function sampleRingRoadPoint(theta: number, radialOffset = 0): {
  x: number;
  z: number;
  nx: number;
  nz: number;
} {
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const bx = RING_ROAD.centerX + RING_ROAD.radiusX * cosT;
  const bz = RING_ROAD.centerZ + RING_ROAD.radiusZ * sinT;
  // Outward normal to ellipse (x/a)^2 + (z/b)^2 = 1 is proportional to (cosT/a, sinT/b)
  const rawNx = cosT / RING_ROAD.radiusX;
  const rawNz = sinT / RING_ROAD.radiusZ;
  const nLen = Math.hypot(rawNx, rawNz) || 1;
  const nx = rawNx / nLen;
  const nz = rawNz / nLen;
  return {
    x: bx + nx * radialOffset,
    z: bz + nz * radialOffset,
    nx,
    nz,
  };
}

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
  const outerRise = THREE.MathUtils.smoothstep(dist, 78, 104) * 4.5;

  let h = Math.max(0, (hills + 1.2) * plazaBlend + outerRise);

  // Smoothly level the outer ring road corridor, roadside landmarks & outer rabbit residential belt
  const roadDist = getRingRoadDistance(x, z);
  const roadFlat =
    1 - THREE.MathUtils.smoothstep(roadDist, RING_ROAD.width * 0.65, RING_ROAD.width * 0.65 + 7.5);
  // Outer residential belt (~4.5..15.5 units outside the ring road) so all 18 rabbit homes sit flush
  const normX = (x - RING_ROAD.centerX) / RING_ROAD.radiusX;
  const normZ = (z - RING_ROAD.centerZ) / RING_ROAD.radiusZ;
  const isOutsideRing = normX * normX + normZ * normZ > 1.0;
  const residentialFlat = isOutsideRing
    ? 1 - THREE.MathUtils.smoothstep(Math.abs(roadDist - 9.4), 5.2, 10.5)
    : 0;
  const parkDx = Math.max(0, Math.abs(x - PARKING_LOT_CENTER.x) - 9.2);
  const parkDz = Math.max(0, Math.abs(z - PARKING_LOT_CENTER.z) - 6.2);
  const parkDist = Math.hypot(parkDx, parkDz);
  const parkFlat = 1 - THREE.MathUtils.smoothstep(parkDist, 0.5, 6.5);
  const b256Dx = Math.max(0, Math.abs(x - BUILDING_256_CENTER.x) - (BUILDING_256_CENTER.halfWidth + 2.8));
  const b256Dz = Math.max(0, Math.abs(z - BUILDING_256_CENTER.z) - (BUILDING_256_CENTER.halfDepth + 2.8));
  const b256Dist = Math.hypot(b256Dx, b256Dz);
  const b256Flat = 1 - THREE.MathUtils.smoothstep(b256Dist, 0.5, 6.5);
  const eyeDx = Math.max(0, Math.abs(x - LONDON_EYE_CENTER.x) - (LONDON_EYE_CENTER.halfWidth + 2.4));
  const eyeDz = Math.max(0, Math.abs(z - LONDON_EYE_CENTER.z) - (LONDON_EYE_CENTER.halfDepth + 2.4));
  const eyeDist = Math.hypot(eyeDx, eyeDz);
  const eyeFlat = 1 - THREE.MathUtils.smoothstep(eyeDist, 0.5, 6.5);
  const balloonDx = Math.max(0, Math.abs(x - BALLOON_FIELD_CENTER.x) - (BALLOON_FIELD_CENTER.halfWidth + 2.4));
  const balloonDz = Math.max(0, Math.abs(z - BALLOON_FIELD_CENTER.z) - (BALLOON_FIELD_CENTER.halfDepth + 2.4));
  const balloonDist = Math.hypot(balloonDx, balloonDz);
  const balloonFlat = 1 - THREE.MathUtils.smoothstep(balloonDist, 0.5, 6.5);
  // Level the ground under the oversized Boxing Ring & West Championship Terrace so grass never pokes through
  const arenaDx = Math.max(0, Math.abs(x - -17.5) - 9.8);
  const arenaDz = Math.max(0, Math.abs(z - -41.7) - 6.8);
  const arenaDist = Math.hypot(arenaDx, arenaDz);
  const arenaFlat = 1 - THREE.MathUtils.smoothstep(arenaDist, 0.5, 6.0);
  const flatBlend = Math.max(roadFlat, residentialFlat, parkFlat, b256Flat, eyeFlat, balloonFlat, arenaFlat);
  h *= 1 - flatBlend;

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
  // Main north-south lane (leads north to Playground Park & south to the Ring Road + Parking Lot)
  { ax: 0, az: -26, bx: 0, bz: 40.5, width: 2.5 },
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
