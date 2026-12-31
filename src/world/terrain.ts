import * as THREE from 'three';

export const WORLD_RADIUS = 134;
export const POND_CENTER = { x: 11.2, z: 13.2 };
export const POND_RADIUS = 3.6;
export const WATER_SURFACE_Y = -0.14;

/**
 * Big scenic lake nestled directly behind 木咀兔花房小屋 (Clover's Greenhouse),
 * fed by the winding river from the village pond.
 */
export const BIG_LAKE_CENTER = {
  x: 80,
  z: 11,
  radiusX: 14.5,
  radiusZ: 10.2,
};

/**
 * Two Finnish Aurora-viewing Glass Igloos (芬蘭北極光玻璃屋) built on the original Big Lake site,
 * facing west toward the village & Giant B with open views of the relocated Big Lake and Northern Lights.
 */
export const AURORA_IGLOOS_CENTER = {
  x: 82.2,
  z: 36.8,
  halfWidth: 9.8,
  halfDepth: 13.5,
};

export interface AuroraIglooSpot {
  id: 'aurora-west' | 'aurora-east';
  x: number;
  z: number;
  rotY: number;
  floorRadius: number;
  floorY: number;
}

export const AURORA_IGLOO_SPOTS: readonly AuroraIglooSpot[] = [
  {
    id: 'aurora-west',
    x: 83.2,
    z: 30.2,
    rotY: -Math.PI / 2 - 0.1,
    floorRadius: 4.35,
    floorY: 0.2,
  },
  {
    id: 'aurora-east',
    x: 83.2,
    z: 43.4,
    rotY: -Math.PI / 2 + 0.1,
    floorRadius: 4.35,
    floorY: 0.2,
  },
];

/**
 * Ring road bridge span where the river crosses between 巨B (theta=0.70) and 木咀兔 (theta=0.3973).
 */
export const RIVER_BRIDGE = {
  centerTheta: 0.5487,
  halfAngle: 0.128,
  /** Maximum arch rise above the flat ring road (0.04) at the crown of the bridge. */
  archRise: 2.45,
};

export interface RiverSample {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
  halfWidth: number;
  t: number;
}

const RIVER_CONTROL_POINTS: Array<[number, number, number]> = [
  // [x, z, halfWidth]
  [12.4, 12.2, 1.85], // Wide flared mouth inside east-northeast edge of the village pond
  [17.4, 9.8, 1.42], // Smooth navigable stream curving north of the SE cottage
  [26.2, 10.5, 1.38], // Flows through the sunny meadow south of the Wedding Chapel
  [33.8, 14.2, 1.32], // Turns SE to approach the Ring Road perpendicularly
  [39.25, 17.16, 1.2], // Crosses directly under the Ring Road bridge
  [47.5, 21.4, 1.28], // Passes squarely between 巨B's Cabin and 木咀兔's Greenhouse
  [55.2, 22.4, 1.45], // Gently widens as it clears 木咀兔's back garden
  [62.5, 20.6, 1.65], // Curves smoothly toward the SW shoreline of the Big Lake
  [68.6, 18.2, 2.2], // SW inlet opening into the Big Lake, well south of the West dock
  [BIG_LAKE_CENTER.x - 5, BIG_LAKE_CENTER.z + 3.5, 3.2],
];

function buildRiverSamples(steps = 72): RiverSample[] {
  const curve = new THREE.CatmullRomCurve3(
    RIVER_CONTROL_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'centripetal',
    0.5
  );
  const samples: RiverSample[] = [];
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const nCtrl = RIVER_CONTROL_POINTS.length;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    curve.getPoint(t, p);
    curve.getTangent(t, tan);
    const tLen = Math.hypot(tan.x, tan.z) || 1;
    const tx = tan.x / tLen;
    const tz = tan.z / tLen;
    // Right-hand normal in XZ plane
    const nx = -tz;
    const nz = tx;

    // Smoothly interpolate halfWidth from control points
    const scaled = t * (nCtrl - 1);
    const idx = Math.min(nCtrl - 2, Math.floor(scaled));
    const localF = scaled - idx;
    const smoothF = localF * localF * (3 - 2 * localF);
    const halfWidth = THREE.MathUtils.lerp(
      RIVER_CONTROL_POINTS[idx][2],
      RIVER_CONTROL_POINTS[idx + 1][2],
      smoothF
    );

    samples.push({ x: p.x, z: p.z, tx, tz, nx, nz, halfWidth, t });
  }
  return samples;
}

export const RIVER_SAMPLES: readonly RiverSample[] = buildRiverSamples(56);

// Precomputed coarse polyline segments + AABB for O(1)-fast rejection in getRiverSignedDistance
interface RiverSegFast {
  ax: number;
  az: number;
  vx: number;
  vz: number;
  invLenSq: number;
  hwA: number;
  hwDiff: number;
  hwMax: number;
}

const RIVER_COARSE_SAMPLES = buildRiverSamples(22);
const RIVER_FAST_SEGS: readonly RiverSegFast[] = (() => {
  const segs: RiverSegFast[] = [];
  for (let i = 0; i < RIVER_COARSE_SAMPLES.length - 1; i++) {
    const a = RIVER_COARSE_SAMPLES[i];
    const b = RIVER_COARSE_SAMPLES[i + 1];
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const lenSq = vx * vx + vz * vz;
    segs.push({
      ax: a.x,
      az: a.z,
      vx,
      vz,
      invLenSq: lenSq > 0 ? 1 / lenSq : 0,
      hwA: a.halfWidth,
      hwDiff: b.halfWidth - a.halfWidth,
      hwMax: Math.max(a.halfWidth, b.halfWidth),
    });
  }
  return segs;
})();

const RIVER_BOUNDS = (() => {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of RIVER_COARSE_SAMPLES) {
    const pad = s.halfWidth + 11;
    if (s.x - pad < minX) minX = s.x - pad;
    if (s.x + pad > maxX) maxX = s.x + pad;
    if (s.z - pad < minZ) minZ = s.z - pad;
    if (s.z + pad > maxZ) maxZ = s.z + pad;
  }
  return { minX, maxX, minZ, maxZ };
})();

/**
 * Organic radial multiplier for the Big Lake shoreline so it looks natural rather than a rigid ellipse.
 */
export function getBigLakeEdgeRadiusScale(angle: number): number {
  return (
    1.0 +
    0.08 * Math.sin(angle * 2 + 0.6) +
    0.05 * Math.cos(angle * 3 - 0.9) +
    0.03 * Math.sin(angle * 5 + 0.2)
  );
}

// South bank (facing the Finnish Aurora Glass Igloos). First planks overlap dry land and the tip reaches deep water.
const LAKE_DOCK_X = 78.0;
const lakeDockShoreAng = Math.atan2(BIG_LAKE_CENTER.radiusZ, LAKE_DOCK_X - BIG_LAKE_CENTER.x);
const southBankZ =
  BIG_LAKE_CENTER.z +
  Math.sin(lakeDockShoreAng) *
    BIG_LAKE_CENTER.radiusZ *
    getBigLakeEdgeRadiusScale(lakeDockShoreAng);
export const LAKE_DOCK = {
  x: LAKE_DOCK_X,
  bankZ: southBankZ + 1.8,
  tipZ: southBankZ - 3.9,
  y: 0.145,
};

const LAKE_FAST_REJECT_R_SQ = 30 * 30;

/**
 * Signed distance from (x, z) to the Big Lake water edge (< 0 inside lake, > 0 outside).
 */
export function getBigLakeSignedDistance(x: number, z: number): number {
  const dx = x - BIG_LAKE_CENTER.x;
  const dz = z - BIG_LAKE_CENTER.z;
  const distSq = dx * dx + dz * dz;
  if (distSq > LAKE_FAST_REJECT_R_SQ) {
    return 16;
  }
  const angle = Math.atan2(dz, dx);
  const scale = getBigLakeEdgeRadiusScale(angle);
  const rx = BIG_LAKE_CENTER.radiusX * scale;
  const rz = BIG_LAKE_CENTER.radiusZ * scale;
  const nx = dx / rx;
  const nz = dz / rz;
  const normR = Math.hypot(nx, nz);
  if (normR < 1e-5) {
    return -Math.min(rx, rz);
  }
  const gradLen = Math.hypot(nx / rx, nz / rz);
  return ((normR - 1) * normR) / gradLen;
}

/**
 * Signed distance from (x, z) to the river water edge (< 0 inside river, > 0 outside).
 */
export function getRiverSignedDistance(x: number, z: number): number {
  if (
    x < RIVER_BOUNDS.minX ||
    x > RIVER_BOUNDS.maxX ||
    z < RIVER_BOUNDS.minZ ||
    z > RIVER_BOUNDS.maxZ
  ) {
    return 16;
  }
  let bestSigned = Infinity;
  for (let i = 0; i < RIVER_FAST_SEGS.length; i++) {
    const s = RIVER_FAST_SEGS[i];
    const wx = x - s.ax;
    const wz = z - s.az;
    let frac = (wx * s.vx + wz * s.vz) * s.invLenSq;
    if (frac < 0) frac = 0;
    else if (frac > 1) frac = 1;
    const dx = wx - frac * s.vx;
    const dz = wz - frac * s.vz;
    const dSq = dx * dx + dz * dz;
    if (bestSigned < Infinity) {
      const limit = bestSigned + s.hwMax;
      if (limit > 0 && dSq >= limit * limit) continue;
    }
    const signed = Math.sqrt(dSq) - (s.hwA + frac * s.hwDiff);
    if (signed < bestSigned) bestSigned = signed;
  }
  return bestSigned;
}

/**
 * Signed distance from (x, z) to the Village Pond water edge (< 0 inside pond, > 0 outside).
 */
export function getPondSignedDistance(x: number, z: number): number {
  return Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) - POND_RADIUS;
}

/**
 * Combined signed distance to the river OR the Big Lake (< 0 inside water, > 0 outside).
 */
export function getRiverOrLakeSignedDistance(x: number, z: number): number {
  return Math.min(getRiverSignedDistance(x, z), getBigLakeSignedDistance(x, z));
}

/**
 * Smooth polynomial minimum used to round the pond-to-river junction into a gentle funnel.
 */
function smoothMin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/**
 * Combined signed distance to all navigable waters: Village Pond, River, and Big Lake (< 0 inside water).
 */
export function getNavigableWaterSignedDistance(x: number, z: number): number {
  return smoothMin(getPondSignedDistance(x, z), getRiverOrLakeSignedDistance(x, z), 0.9);
}

/**
 * Normalizes an angular difference into [-PI, PI].
 */
function wrapAngleDelta(delta: number): number {
  let d = delta % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Returns normalized position u in [-1, 1] along the Ring Road bridge for a given ellipse angle `theta`,
 * or null if `theta` is outside the bridge span.
 */
export function getRingRoadBridgeParam(theta: number): number | null {
  const delta = wrapAngleDelta(theta - RIVER_BRIDGE.centerTheta);
  if (Math.abs(delta) > RIVER_BRIDGE.halfAngle) return null;
  return delta / RIVER_BRIDGE.halfAngle;
}

/**
 * Returns the bridge deck top Y at normalized span parameter u in [-1, 1].
 * Meets the flat asphalt ring road (y = 0.04) smoothly at u = ±1.
 */
export function getRingRoadBridgeDeckY(u: number): number {
  const clamped = THREE.MathUtils.clamp(u, -1, 1);
  const arch = Math.cos(clamped * Math.PI * 0.5);
  return 0.04 + RIVER_BRIDGE.archRise * Math.pow(Math.max(0, arch), 1.55);
}

/**
 * Returns the walkable/drivable Ring Road bridge deck height at world (x, z),
 * or -Infinity if (x, z) is not on the bridge deck.
 */
export function getRiverBridgeHeight(x: number, z: number): number {
  // Fast spatial reject: bridge is around (39.25, 17.16), radius < 10
  const bdx = x - 39.25;
  const bdz = z - 17.16;
  if (bdx * bdx + bdz * bdz > 121) return -Infinity;
  const nx = (x - RING_ROAD.centerX) / RING_ROAD.radiusX;
  const nz = (z - RING_ROAD.centerZ) / RING_ROAD.radiusZ;
  let theta = Math.atan2(nz, nx);
  // The deck edges follow ellipse normals. Project back to the centreline
  // so a vehicle samples the same slope in either lane.
  for (let i = 0; i < 2; i++) {
    const p = sampleRingRoadPoint(theta);
    const tx = -RING_ROAD.radiusX * Math.sin(theta);
    const tz = RING_ROAD.radiusZ * Math.cos(theta);
    theta += ((x - p.x) * tx + (z - p.z) * tz) / (tx * tx + tz * tz);
  }
  const u = getRingRoadBridgeParam(theta);
  if (u === null) return -Infinity;
  const roadDist = getRingRoadDistance(x, z);
  if (roadDist > RING_ROAD.width * 0.5 + 0.32) return -Infinity;
  return getRingRoadBridgeDeckY(u);
}

/**
 * Returns true when (x, z) lies directly beneath the Ring Road river bridge span (with optional margin).
 */
export function isUnderRiverBridge(x: number, z: number, margin = 0.65): boolean {
  const bdx = x - 39.25;
  const bdz = z - 17.16;
  if (bdx * bdx + bdz * bdz > 144) return false;
  const nx = (x - RING_ROAD.centerX) / RING_ROAD.radiusX;
  const nz = (z - RING_ROAD.centerZ) / RING_ROAD.radiusZ;
  const theta = Math.atan2(nz, nx);
  if (getRingRoadBridgeParam(theta) === null) return false;
  return getRingRoadDistance(x, z) <= RING_ROAD.width * 0.5 + 0.34 + margin;
}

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
 * Chun Chun's Math Academy ("蠢蠢數學學院") placed north behind the Playground Park,
 * across the North Ring Road and through the scenic gap between the north rabbit cottages.
 */
export const MATH_ACADEMY_CENTER = {
  x: 1.8,
  z: -109.5,
  halfWidth: 11.5,
  halfDepth: 10.0,
};

/**
 * Scenic Hot Air Balloon Launch Field ("兔兔熱氣球場") placed diagonally behind (SE of) the Ferris Wheel.
 * Rotated +45° around Y so the entrance arch faces NW toward the village & Giant B.
 */
export const BALLOON_FIELD_CENTER = {
  x: 63.5,
  z: 64.0,
  halfWidth: 12.6,
  halfDepth: 10.6,
  rotY: Math.PI / 4,
};

/**
 * Cozy roadside parking pad directly beside Giant B's Timber Cabin (巨B屋側小停車場),
 * opening straight onto the outer Ring Road with no extra driveway needed.
 */
export const GIANT_B_PARKING_THETA = 0.895;

export const GIANT_B_PARKING_LOT = (() => {
  const halfWidth = 3.55;
  const halfDepth = 3.1;
  const pt = sampleRingRoadPoint(GIANT_B_PARKING_THETA, RING_ROAD.width * 0.5 + halfWidth);
  return {
    x: pt.x,
    z: pt.z,
    halfWidth,
    halfDepth,
    rotY: -Math.atan2(pt.nz, pt.nx),
  };
})();

const GIANT_B_PARK_COS = Math.cos(GIANT_B_PARKING_LOT.rotY);
const GIANT_B_PARK_SIN = Math.sin(GIANT_B_PARKING_LOT.rotY);

/** Converts world (x, z) into Giant B's roadside parking lot local (lx, lz) coordinates. */
export function worldToGiantBParkingLocalXZ(x: number, z: number): { lx: number; lz: number } {
  const dx = x - GIANT_B_PARKING_LOT.x;
  const dz = z - GIANT_B_PARKING_LOT.z;
  return {
    lx: dx * GIANT_B_PARK_COS - dz * GIANT_B_PARK_SIN,
    lz: dx * GIANT_B_PARK_SIN + dz * GIANT_B_PARK_COS,
  };
}

/** Converts Giant B's roadside parking lot local (lx, lz) into world (x, z) coordinates. */
export function giantBParkingLocalToWorldXZ(lx: number, lz: number): { x: number; z: number } {
  return {
    x: GIANT_B_PARKING_LOT.x + lx * GIANT_B_PARK_COS + lz * GIANT_B_PARK_SIN,
    z: GIANT_B_PARKING_LOT.z - lx * GIANT_B_PARK_SIN + lz * GIANT_B_PARK_COS,
  };
}

const BALLOON_FIELD_COS = Math.cos(BALLOON_FIELD_CENTER.rotY);
const BALLOON_FIELD_SIN = Math.sin(BALLOON_FIELD_CENTER.rotY);

/** Converts world (x, z) into Hot Air Balloon Field local (lx, lz) coordinates. */
export function worldToBalloonFieldLocalXZ(x: number, z: number): { lx: number; lz: number } {
  const dx = x - BALLOON_FIELD_CENTER.x;
  const dz = z - BALLOON_FIELD_CENTER.z;
  return {
    lx: dx * BALLOON_FIELD_COS - dz * BALLOON_FIELD_SIN,
    lz: dx * BALLOON_FIELD_SIN + dz * BALLOON_FIELD_COS,
  };
}

/** Converts Hot Air Balloon Field local (lx, lz) into world (x, z) coordinates. */
export function balloonFieldLocalToWorldXZ(lx: number, lz: number): { x: number; z: number } {
  return {
    x: BALLOON_FIELD_CENTER.x + lx * BALLOON_FIELD_COS + lz * BALLOON_FIELD_SIN,
    z: BALLOON_FIELD_CENTER.z - lx * BALLOON_FIELD_SIN + lz * BALLOON_FIELD_COS,
  };
}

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
 * Raw ground elevation (including riverbed, pond basin, and lakebed dips — without elevated bridge decks).
 * Used by the terrain mesh and water/shoreline builders.
 */
export function getRawTerrainHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const plazaBlend = THREE.MathUtils.smoothstep(dist, 36, 58);

  const hills =
    Math.sin(x * 0.06) * Math.cos(z * 0.055) * 1.85 +
    Math.sin((x + z) * 0.038) * 1.15 +
    Math.cos(x * 0.11 - z * 0.09) * 0.45;

  // Gentle bowl rim near the far edge of the meadow
  const outerRise = THREE.MathUtils.smoothstep(dist, 92, 122) * 4.5;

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
  const bRelX = x - BALLOON_FIELD_CENTER.x;
  const bRelZ = z - BALLOON_FIELD_CENTER.z;
  const bLocalX = bRelX * BALLOON_FIELD_COS - bRelZ * BALLOON_FIELD_SIN;
  const bLocalZ = bRelX * BALLOON_FIELD_SIN + bRelZ * BALLOON_FIELD_COS;
  const balloonDx = Math.max(0, Math.abs(bLocalX) - (BALLOON_FIELD_CENTER.halfWidth + 2.4));
  const balloonDz = Math.max(0, Math.abs(bLocalZ) - (BALLOON_FIELD_CENTER.halfDepth + 2.4));
  const balloonDist = Math.hypot(balloonDx, balloonDz);
  const balloonFlat = 1 - THREE.MathUtils.smoothstep(balloonDist, 0.5, 6.5);
  // Level the ground under the oversized Boxing Ring & West Championship Terrace so grass never pokes through
  const arenaDx = Math.max(0, Math.abs(x - -17.5) - 9.8);
  const arenaDz = Math.max(0, Math.abs(z - -41.7) - 6.8);
  const arenaDist = Math.hypot(arenaDx, arenaDz);
  const arenaFlat = 1 - THREE.MathUtils.smoothstep(arenaDist, 0.5, 6.0);

  // Level the ground under the two Finnish Aurora Glass Igloos (original Big Lake site)
  const auroraDx = Math.max(0, Math.abs(x - AURORA_IGLOOS_CENTER.x) - (AURORA_IGLOOS_CENTER.halfWidth + 1.5));
  const auroraDz = Math.max(0, Math.abs(z - AURORA_IGLOOS_CENTER.z) - (AURORA_IGLOOS_CENTER.halfDepth + 1.5));
  const auroraDist = Math.hypot(auroraDx, auroraDz);
  const auroraFlat = 1 - THREE.MathUtils.smoothstep(auroraDist, 0.5, 6.0);
  // Gently level the expanded snowfield clearing behind the Glass Igloos for the outdoor snow piano
  const pianoDist = Math.hypot(x - 98.5, z - 36.8);
  const pianoFlat = 1 - THREE.MathUtils.smoothstep(pianoDist, 5.5, 13.5);

  // Smoothly level the river corridor & big lake shoreline so water sits flush with meadow banks
  const riverSigned = getRiverSignedDistance(x, z);
  const lakeSigned = getBigLakeSignedDistance(x, z);
  const waterSigned = Math.min(riverSigned, lakeSigned);
  const waterFlat = waterSigned < 9.0 ? 1 - THREE.MathUtils.smoothstep(waterSigned, 1.8, 8.5) : 0;

  // Smoothly level the scenic SE footpath linking Big Lake Pier, Aurora Igloos, Balloon Field & Ring Road
  const scenicEastPathDist = getScenicEastPathDistance(x, z);
  const scenicEastPathFlat =
    scenicEastPathDist < 7.5 ? 1 - THREE.MathUtils.smoothstep(scenicEastPathDist, 1.8, 6.8) : 0;

  // Smoothly level Giant B's roadside small parking pad beside his cabin
  const gbLocal = worldToGiantBParkingLocalXZ(x, z);
  const gbDx = Math.max(0, Math.abs(gbLocal.lx) - (GIANT_B_PARKING_LOT.halfWidth + 1.2));
  const gbDz = Math.max(0, Math.abs(gbLocal.lz) - (GIANT_B_PARKING_LOT.halfDepth + 1.2));
  const gbParkFlat = 1 - THREE.MathUtils.smoothstep(Math.hypot(gbDx, gbDz), 0.5, 5.5);

  // Smoothly level Chun Chun's Math Academy campus & north walkway behind the Playground Park
  const acadDx = Math.max(0, Math.abs(x - MATH_ACADEMY_CENTER.x) - (MATH_ACADEMY_CENTER.halfWidth + 2.2));
  const acadDz = Math.max(0, Math.abs(z - MATH_ACADEMY_CENTER.z) - (MATH_ACADEMY_CENTER.halfDepth + 2.2));
  const acadFlat = 1 - THREE.MathUtils.smoothstep(Math.hypot(acadDx, acadDz), 0.5, 6.5);
  const acadWalkDx = Math.max(0, Math.abs(x - MATH_ACADEMY_CENTER.x) - 2.8);
  const acadWalkDz = z < -62 && z > -103 ? 0 : Math.min(Math.abs(z - -62), Math.abs(z - -103));
  const acadWalkFlat = 1 - THREE.MathUtils.smoothstep(Math.hypot(acadWalkDx, acadWalkDz), 0.4, 4.2);

  const flatBlend = Math.max(
    roadFlat,
    residentialFlat,
    parkFlat,
    b256Flat,
    eyeFlat,
    balloonFlat,
    arenaFlat,
    auroraFlat,
    pianoFlat,
    waterFlat,
    scenicEastPathFlat,
    gbParkFlat,
    acadFlat,
    acadWalkFlat
  );
  h *= 1 - flatBlend;

  // Smoothly carve basins for the village pond, flowing river, and big lake
  const pondDist = Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z);
  const pondDip = (1 - THREE.MathUtils.smoothstep(pondDist, POND_RADIUS * 0.45, POND_RADIUS * 1.18)) * 0.72;
  const riverDip = riverSigned < 1.05 ? (1 - THREE.MathUtils.smoothstep(riverSigned, -0.55, 1.0)) * 0.74 : 0;
  const lakeDip = lakeSigned < 1.8 ? (1 - THREE.MathUtils.smoothstep(lakeSigned, -2.2, 1.75)) * 0.96 : 0;

  h -= Math.max(pondDip, riverDip, lakeDip);

  return h;
}

/**
 * Smooth continuous terrain height function for walkable/drivable surfaces.
 * Keeps the central village & big north park valley gently flat while rolling into soft hills around the meadow,
 * carves basins for the village pond, river, and big lake, and elevates smoothly over the Ring Road river bridge.
 */
export function getTerrainHeight(x: number, z: number): number {
  const dockMinZ = Math.min(LAKE_DOCK.bankZ, LAKE_DOCK.tipZ);
  const dockMaxZ = Math.max(LAKE_DOCK.bankZ, LAKE_DOCK.tipZ);
  if (Math.abs(x - LAKE_DOCK.x) <= 1.05 && z >= dockMinZ && z <= dockMaxZ) {
    return LAKE_DOCK.y;
  }
  const rawY = getRawTerrainHeight(x, z);
  const bridgeY = getRiverBridgeHeight(x, z);
  let h = bridgeY > rawY ? bridgeY : rawY;
  // Walkable raised wooden floor inside the two Finnish Aurora Glass Igloos
  for (let i = 0; i < AURORA_IGLOO_SPOTS.length; i++) {
    const spot = AURORA_IGLOO_SPOTS[i];
    const dx = x - spot.x;
    const dz = z - spot.z;
    if (dx * dx + dz * dz <= spot.floorRadius * spot.floorRadius) {
      if (spot.floorY > h) h = spot.floorY;
    }
  }
  return h;
}

/**
 * Returns 0..1 indicating how strongly (x, z) lies inside a riverbed, lakebed, pond bed, or wet shoreline bank.
 */
export function getWaterBankFactor(x: number, z: number): number {
  const pondSigned = Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) - POND_RADIUS;
  const waterSigned = Math.min(pondSigned, getRiverOrLakeSignedDistance(x, z));
  return 1 - THREE.MathUtils.smoothstep(waterSigned, -0.3, 1.6);
}

interface PathSegment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  width: number;
}

/**
 * Scenic SE footpath splines connecting:
 * 1) Big Lake Pier (south bank) -> Aurora Igloos West exit -> Hot Air Balloon Field exit
 * 2) Short connector spur into the Aurora Igloos West boardwalk exit
 * 3) Hot Air Balloon Field exit -> Ring Road between London Eye Ferris Wheel and Giant B's Cabin
 */
export const SCENIC_EAST_PATH_BRANCHES: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [
    [LAKE_DOCK.x, LAKE_DOCK.bankZ - 0.1],
    [74.8, 25.2],
    [71.0, 30.8],
    [70.0, 36.8],
    [66.8, 43.4],
    [61.2, 49.8],
    [55.2, 55.2],
  ],
  [
    [70.0, 36.8],
    [72.8, 36.8],
  ],
  [
    [55.2, 55.2],
    [48.6, 54.0],
    [41.8, 51.4],
    [35.2, 46.6],
    [29.8, 41.6],
    [25.6, 37.5],
  ],
];

interface ScenicPathSegFast {
  ax: number;
  az: number;
  vx: number;
  vz: number;
  invLenSq: number;
}

const SCENIC_EAST_PATH_SEGS: readonly ScenicPathSegFast[] = (() => {
  const segs: ScenicPathSegFast[] = [];
  for (const branch of SCENIC_EAST_PATH_BRANCHES) {
    const pts: Array<[number, number]> = [];
    if (branch.length === 2) {
      pts.push([branch[0][0], branch[0][1]], [branch[1][0], branch[1][1]]);
    } else {
      const curve = new THREE.CatmullRomCurve3(
        branch.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        false,
        'centripetal',
        0.5
      );
      const steps = Math.max(8, branch.length * 2);
      const p = new THREE.Vector3();
      for (let i = 0; i <= steps; i++) {
        curve.getPoint(i / steps, p);
        pts.push([p.x, p.z]);
      }
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const lenSq = vx * vx + vz * vz;
      segs.push({ ax, az, vx, vz, invLenSq: lenSq > 0 ? 1 / lenSq : 0 });
    }
  }
  return segs;
})();

const SCENIC_EAST_PATH_BOUNDS = (() => {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of SCENIC_EAST_PATH_SEGS) {
    const bx = s.ax + s.vx;
    const bz = s.az + s.vz;
    if (s.ax < minX) minX = s.ax;
    if (bx < minX) minX = bx;
    if (s.ax > maxX) maxX = s.ax;
    if (bx > maxX) maxX = bx;
    if (s.az < minZ) minZ = s.az;
    if (bz < minZ) minZ = bz;
    if (s.az > maxZ) maxZ = s.az;
    if (bz > maxZ) maxZ = bz;
  }
  return { minX: minX - 10, maxX: maxX + 10, minZ: minZ - 10, maxZ: maxZ + 10 };
})();

/**
 * Euclidean distance from (x, z) to the scenic SE footpath centerline.
 */
export function getScenicEastPathDistance(x: number, z: number): number {
  if (
    x < SCENIC_EAST_PATH_BOUNDS.minX ||
    x > SCENIC_EAST_PATH_BOUNDS.maxX ||
    z < SCENIC_EAST_PATH_BOUNDS.minZ ||
    z > SCENIC_EAST_PATH_BOUNDS.maxZ
  ) {
    return 16;
  }
  let bestSq = Infinity;
  for (let i = 0; i < SCENIC_EAST_PATH_SEGS.length; i++) {
    const s = SCENIC_EAST_PATH_SEGS[i];
    const wx = x - s.ax;
    const wz = z - s.az;
    let t = (wx * s.vx + wz * s.vz) * s.invLenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const dx = wx - t * s.vx;
    const dz = wz - t * s.vz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestSq) bestSq = dSq;
  }
  return Math.sqrt(bestSq);
}

const VILLAGE_PATHS: PathSegment[] = [
  // Main north-south lane (leads north to Playground Park & south to the Ring Road + Parking Lot)
  { ax: 0, az: -26, bx: 0, bz: 40.5, width: 2.5 },
  // North connector from back of Playground Park across the Ring Road to Chun Chun's Math Academy
  { ax: 1.8, az: -56, bx: 1.8, bz: -102, width: 2.3 },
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

  const scenicDist = getScenicEastPathDistance(wx, wz);
  const scenicFactor = 1 - THREE.MathUtils.smoothstep(scenicDist, 1.15, 2.35);
  if (scenicFactor > factor) factor = scenicFactor;

  return factor;
}
