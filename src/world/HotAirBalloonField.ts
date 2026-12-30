import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { freezeStaticMatrices } from '../config/performance';
import {
  BALLOON_FIELD_CENTER,
  balloonFieldLocalToWorldXZ,
  getTerrainHeight,
  LONDON_EYE_CENTER,
  sampleRingRoadPoint,
} from './terrain';
import type { CircleCollider } from './CottageVillage';

export type BalloonFlightPhase = 'docked' | 'ascending' | 'cruising' | 'descending';

export interface HotAirBalloon {
  readonly index: number;
  readonly nameZh: string;
  readonly nameEn: string;
  readonly padWorldPos: THREE.Vector3;
  readonly boardingSpot: THREE.Vector3;
  readonly exitSpot: THREE.Vector3;
  readonly group: THREE.Group;
  readonly seats: readonly THREE.Object3D[];
  getAltitude: () => number;
  getBurnerLevel: () => number;
  getWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
  getPhase: () => BalloonFlightPhase;
  isBoardable: () => boolean;
  requestAscend: () => void;
  requestDescend: () => void;
  toggleFlight: () => BalloonFlightPhase;
  setOccupancy: (riderCount: number, hasPlayer: boolean, hasPendingBoarders?: boolean) => void;
  setCenterFocusSideYaw: (localSideYaw: number | null) => void;
}

export interface HotAirBalloonFieldController {
  readonly center: THREE.Vector3;
  readonly entranceSpot: THREE.Vector3;
  readonly balloons: readonly HotAirBalloon[];
  findNearestBoardableBalloon: (
    pos: THREE.Vector3,
    predicate?: (balloonIndex: number) => boolean
  ) => number;
  findNearestBalloon: (pos: THREE.Vector3) => number;
  launchAllWithRiders: () => void;
  recallAllBalloons: () => void;
  setFireworkSlowdown: (active: boolean) => void;
  updateMatrixWorld: () => void;
  update: (dt: number, elapsed: number, lampFactor: number) => void;
}

const APRON_TOP_Y = 0.14;
const PAD_TOP_Y = 0.22;
const FIELD_ROT_Y = BALLOON_FIELD_CENTER.rotY;
const FIELD_COS = Math.cos(FIELD_ROT_Y);
const FIELD_SIN = Math.sin(FIELD_ROT_Y);
/** Outer exclusion radius matching the 3.39m circular stone launch pad ring. */
export const BALLOON_PAD_EXCLUSION_RADIUS = 3.45;

interface PadLayout {
  lx: number;
  lz: number;
  cruiseAlt: number;
  initialAlt: number;
  initialPhase: BalloonFlightPhase;
  initialRouteFraction?: number;
  phaseOffset: number;
  nameZh: string;
  nameEn: string;
  palette: [string, string, string, string]; // [goreA, goreB, goreC, bellyBand]
}

const PAD_LAYOUTS: readonly PadLayout[] = [
  {
    lx: -5.8,
    lz: -5.0,
    cruiseAlt: 19.5,
    initialAlt: 0,
    initialPhase: 'docked',
    phaseOffset: 0.0,
    nameZh: '草莓日落號',
    nameEn: 'Strawberry Sunset',
    palette: ['#ff7a8a', '#fff4e6', '#ffd166', '#ff9aa8'],
  },
  {
    lx: 5.8,
    lz: -4.8,
    cruiseAlt: 23.0,
    initialAlt: 23.0,
    initialPhase: 'cruising',
    initialRouteFraction: 0.48,
    phaseOffset: 1.7,
    nameZh: '晴空薄荷號',
    nameEn: 'Sky Meadow',
    palette: ['#64b5f6', '#ffffff', '#80e2c2', '#4da3eb'],
  },
  {
    lx: -5.4,
    lz: 5.2,
    cruiseAlt: 26.0,
    initialAlt: 0,
    initialPhase: 'docked',
    phaseOffset: 3.1,
    nameZh: '薰衣草夢境號',
    nameEn: 'Lavender Dream',
    palette: ['#b388eb', '#fff5f8', '#ffbe98', '#9867de'],
  },
  {
    lx: 5.6,
    lz: 5.0,
    cruiseAlt: 21.0,
    initialAlt: 21.0,
    initialPhase: 'cruising',
    initialRouteFraction: 0.14,
    phaseOffset: 4.6,
    nameZh: '蜜桃蜂蜜號',
    nameEn: 'Honey Berry',
    palette: ['#ff9f5a', '#fff6e0', '#f472b6', '#ffbe55'],
  },
];

/** World-space circular exclusion zones for the 4 launch pads so NPCs walk outside each circle. */
export const BALLOON_PAD_EXCLUSION_CIRCLES: readonly CircleCollider[] = PAD_LAYOUTS.map((p) => {
  const wp = balloonFieldLocalToWorldXZ(p.lx, p.lz);
  return { x: wp.x, z: wp.z, radius: BALLOON_PAD_EXCLUSION_RADIUS, height: 2.5 };
});

/** Pushes an NPC position outside all 4 circular balloon launch pads. */
export function resolveBalloonPadExclusion(pos: THREE.Vector3, agentRadius = 0.45): boolean {
  let pushed = false;
  for (let i = 0; i < BALLOON_PAD_EXCLUSION_CIRCLES.length; i++) {
    const pad = BALLOON_PAD_EXCLUSION_CIRCLES[i];
    const minDist = pad.radius + agentRadius;
    const dx = pos.x - pad.x;
    const dz = pos.z - pad.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        pos.x = pad.x + (dx / dist) * minDist;
        pos.z = pad.z + (dz / dist) * minDist;
      } else {
        const toCx = BALLOON_FIELD_CENTER.x - pad.x;
        const toCz = BALLOON_FIELD_CENTER.z - pad.z;
        const toCLen = Math.hypot(toCx, toCz) || 1;
        pos.x = pad.x + (toCx / toCLen) * minDist;
        pos.z = pad.z + (toCz / toCLen) * minDist;
      }
      pushed = true;
    }
  }
  return pushed;
}

/**
 * Computes a smooth tangent detour waypoint around any circular balloon launch pad
 * intersecting the straight path from (fromX, fromZ) to (toX, toZ).
 */
export function steerAroundBalloonPads(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  agentRadius = 0.45
): { x: number; z: number } {
  const segDx = toX - fromX;
  const segDz = toZ - fromZ;
  const segLenSq = segDx * segDx + segDz * segDz;
  if (segLenSq < 0.04) {
    return { x: toX, z: toZ };
  }
  const segLen = Math.sqrt(segLenSq);
  const dirX = segDx / segLen;
  const dirZ = segDz / segLen;
  const steerRadius = BALLOON_PAD_EXCLUSION_RADIUS + agentRadius + 0.25;

  let bestT = Infinity;
  let hitPad: CircleCollider | null = null;
  for (let i = 0; i < BALLOON_PAD_EXCLUSION_CIRCLES.length; i++) {
    const pad = BALLOON_PAD_EXCLUSION_CIRCLES[i];
    const t = THREE.MathUtils.clamp(
      ((pad.x - fromX) * segDx + (pad.z - fromZ) * segDz) / segLenSq,
      0,
      1
    );
    if (t <= 0.001) continue;
    const qx = fromX + segDx * t;
    const qz = fromZ + segDz * t;
    const distSq = (qx - pad.x) * (qx - pad.x) + (qz - pad.z) * (qz - pad.z);
    if (distSq < steerRadius * steerRadius && t < bestT) {
      bestT = t;
      hitPad = pad;
    }
  }

  if (!hitPad) {
    return { x: toX, z: toZ };
  }

  const perpX = -dirZ;
  const perpZ = dirX;
  const clearance = steerRadius + 0.35;
  const lx = hitPad.x + perpX * clearance;
  const lz = hitPad.z + perpZ * clearance;
  const rx = hitPad.x - perpX * clearance;
  const rz = hitPad.z - perpZ * clearance;

  const scoreCandidate = (wx: number, wz: number): number => {
    let cost = Math.hypot(wx - fromX, wz - fromZ) + Math.hypot(toX - wx, toZ - wz);
    cost += Math.hypot(wx - BALLOON_FIELD_CENTER.x, wz - BALLOON_FIELD_CENTER.z) * 0.12;
    const fdx = wx - BALLOON_FIELD_CENTER.x;
    const fdz = wz - BALLOON_FIELD_CENTER.z;
    const localX = fdx * FIELD_COS - fdz * FIELD_SIN;
    const localZ = fdx * FIELD_SIN + fdz * FIELD_COS;
    if (Math.abs(localX) > 11.2 || Math.abs(localZ) > 9.2) {
      cost += 12.0;
    }
    return cost;
  };

  return scoreCandidate(lx, lz) <= scoreCandidate(rx, rz)
    ? { x: lx, z: lz }
    : { x: rx, z: rz };
}

// Ferris wheel spinning plane segment (lies along X at z = LONDON_EYE_CENTER.z - 0.7)
const WHEEL_PLANE_Z = LONDON_EYE_CENTER.z - 0.7;
const WHEEL_SEG_MIN_X = LONDON_EYE_CENTER.x - 18.8;
const WHEEL_SEG_MAX_X = LONDON_EYE_CENTER.x + 18.8;
/** Minimum horizontal clearance from the wheel plane segment so balloon envelopes NEVER clip capsules! */
const WHEEL_HARD_CLEARANCE = 7.8;
/** Soft steering envelope where descending/deviating balloons smoothly curve around the Ferris wheel. */
const WHEEL_SOFT_CLEARANCE = 10.0;

/** Desired minimum arc-length gap between consecutive balloons along the scenic route. */
const ROUTE_MIN_GAP = 44.0;
/** Distance at which a trailing balloon begins smoothly easing speed to keep generous spacing. */
const ROUTE_SOFT_GAP = 76.0;
/** Minimum distance a leading balloon must advance before a simultaneously-launched balloon accelerates out. */
const TAKEOFF_CLEAR_GAP = 32.0;
/** Horizontal separation distance between airborne balloons so envelopes never crowd. */
const BALLOON_MIN_XZ_SEP = 18.0;

/**
 * Fixed scenic flight route for all hot air balloons:
 * 1. Depart the Hot Air Balloon Field (SE) heading further South-West behind the Ferris Wheel (z ≈ 72.5)
 *    so riders get a wide, unobstructed view of the whole Ferris wheel & rabbits to wave at!
 * 2. Emerge cleanly from the West side of the Ferris Wheel (between the wheel and Building 256)
 * 3. Merge onto Rabbit Kingdom's Ring Road and circle clockwise (SW -> W -> N -> E -> SE)
 * 4. Peel off SE from the Ring Road and return to the Hot Air Balloon Field to land!
 */
const SCENIC_ROUTE_CURVE: THREE.CatmullRomCurve3 = (() => {
  const pts: THREE.Vector3[] = [
    new THREE.Vector3(BALLOON_FIELD_CENTER.x, 0, BALLOON_FIELD_CENTER.z),
    new THREE.Vector3(54.0, 0, 68.5),
    new THREE.Vector3(38.0, 0, 72.0),
    new THREE.Vector3(LONDON_EYE_CENTER.x, 0, 72.5),
    new THREE.Vector3(3.0, 0, 70.5),
    new THREE.Vector3(-8.0, 0, 63.5),
    new THREE.Vector3(-9.5, 0, 52.0),
  ];

  // Circle clockwise along Rabbit Kingdom's outer Ring Road (SW -> W -> N -> E -> SE)
  const startTheta = 1.78;
  const endTheta = Math.PI * 2 + 0.62;
  const ringSteps = 14;
  for (let s = 0; s <= ringSteps; s++) {
    const theta = THREE.MathUtils.lerp(startTheta, endTheta, s / ringSteps);
    const rp = sampleRingRoadPoint(theta);
    pts.push(new THREE.Vector3(rp.x, 0, rp.z));
  }

  // Peel off SE from the Ring Road back to the Hot Air Balloon Field
  pts.push(
    new THREE.Vector3(46.5, 0, 36.0),
    new THREE.Vector3(55.5, 0, 51.5),
    new THREE.Vector3(BALLOON_FIELD_CENTER.x, 0, BALLOON_FIELD_CENTER.z)
  );

  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
})();

const SCENIC_ROUTE_LENGTH = SCENIC_ROUTE_CURVE.getLength();
const SCENIC_ROUTE_SAMPLE_COUNT = 120;
const SCENIC_ROUTE_SAMPLES: readonly { x: number; z: number; dist: number }[] = (() => {
  const out: Array<{ x: number; z: number; dist: number }> = [];
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= SCENIC_ROUTE_SAMPLE_COUNT; i++) {
    const u = i / SCENIC_ROUTE_SAMPLE_COUNT;
    SCENIC_ROUTE_CURVE.getPointAt(u, tmp);
    out.push({ x: tmp.x, z: tmp.z, dist: u * SCENIC_ROUTE_LENGTH });
  }
  return out;
})();

const tmpRoutePt = new THREE.Vector3();

function sampleScenicRouteXZ(dist: number): { x: number; z: number } {
  const u = THREE.MathUtils.clamp(dist / SCENIC_ROUTE_LENGTH, 0, 1);
  SCENIC_ROUTE_CURVE.getPointAt(u, tmpRoutePt);
  return { x: tmpRoutePt.x, z: tmpRoutePt.z };
}

function findClosestRouteDist(wx: number, wz: number): number {
  let bestDist = 0;
  let bestDSq = Infinity;
  for (let i = 0; i < SCENIC_ROUTE_SAMPLES.length; i++) {
    const s = SCENIC_ROUTE_SAMPLES[i];
    const dx = wx - s.x;
    const dz = wz - s.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDSq) {
      bestDSq = dSq;
      bestDist = s.dist;
    }
  }
  return bestDist;
}

function getFerrisWheelSegmentVector(wx: number, wz: number): {
  clampedX: number;
  dx: number;
  dz: number;
  dist: number;
} {
  const clampedX = THREE.MathUtils.clamp(wx, WHEEL_SEG_MIN_X, WHEEL_SEG_MAX_X);
  const dx = wx - clampedX;
  const dz = wz - WHEEL_PLANE_Z;
  return { clampedX, dx, dz, dist: Math.hypot(dx, dz) };
}

/**
 * Returns the walkable floor elevation (in world Y) for the hot air balloon field apron
 * and launch pads, or -Infinity if (x, z) is outside the footprint.
 */
export function getBalloonFieldFloorHeight(x: number, z: number): number {
  const dx = x - BALLOON_FIELD_CENTER.x;
  const dz = z - BALLOON_FIELD_CENTER.z;
  const lx = dx * FIELD_COS - dz * FIELD_SIN;
  const lz = dx * FIELD_SIN + dz * FIELD_COS;

  if (lx < -12.8 || lx > 12.8 || lz < -12.6 || lz > 11.0) {
    return -Infinity;
  }

  const baseY = getTerrainHeight(BALLOON_FIELD_CENTER.x, BALLOON_FIELD_CENTER.z);

  // Check circular launch pads first
  for (let i = 0; i < PAD_LAYOUTS.length; i++) {
    const p = PAD_LAYOUTS[i];
    const dSq = (lx - p.lx) * (lx - p.lx) + (lz - p.lz) * (lz - p.lz);
    if (dSq <= 3.35 * 3.35) {
      return baseY + PAD_TOP_Y;
    }
  }

  // Main sandstone apron
  if (lx >= -12.2 && lx <= 12.2 && lz >= -10.2 && lz <= 10.2) {
    return baseY + APRON_TOP_Y;
  }

  // North stone welcome threshold right in front of the entrance arch
  if (lx >= -2.9 && lx <= 2.9 && lz >= -12.3 && lz <= -9.8) {
    return baseY + APRON_TOP_Y;
  }

  return -Infinity;
}

function mergeParts(
  parts: Array<{ geo: THREE.BufferGeometry; mat4: THREE.Matrix4 }>
): THREE.BufferGeometry {
  const baked = parts.map(({ geo, mat4 }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(mat4);
    return g;
  });
  const merged = mergeGeometries(baked, false);
  for (const g of baked) g.dispose();
  if (!merged) {
    throw new Error('Failed to merge HotAirBalloonField geometries');
  }
  return merged;
}

function makeTransform(
  px: number,
  py: number,
  pz: number,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  m.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(1, 1, 1));
  return m;
}

function makeTubeTransform(a: THREE.Vector3, b: THREE.Vector3): { mat4: THREE.Matrix4; len: number } {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mid = new THREE.Vector3().copy(a).add(b).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
  const mat4 = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  return { mat4, len };
}

/**
 * Creates a teardrop hot air balloon envelope BufferGeometry with vertex-colored vertical gores
 * and a decorative scalloped belly band — zero texture memory overhead!
 */
function createBalloonEnvelopeGeometry(palette: [string, string, string, string]): THREE.BufferGeometry {
  // Grand classic hot air balloon silhouette from throat (y=4.7) to crown (y=14.16)
  const profile: Array<[number, number]> = [
    [0.98, 4.7],
    [1.12, 5.15],
    [1.64, 5.9],
    [2.32, 6.8],
    [3.02, 7.85],
    [3.56, 8.95],
    [3.86, 10.05],
    [3.88, 11.05],
    [3.62, 12.0],
    [3.04, 12.82],
    [2.14, 13.48],
    [1.12, 13.94],
    [0.03, 14.16],
  ];
  const points = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const radialSegments = 18;
  const lathe = new THREE.LatheGeometry(points, radialSegments);
  const geo = lathe.index ? lathe.toNonIndexed() : lathe;
  if (geo !== lathe) lathe.dispose();

  const posAttr = geo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cA = new THREE.Color(palette[0]);
  const cB = new THREE.Color(palette[1]);
  const cC = new THREE.Color(palette[2]);
  const cBand = new THREE.Color(palette[3]);
  const throatTint = new THREE.Color('#fff5dc');
  const tmp = new THREE.Color();

  // Color per triangle so gore edges stay crisp and vibrant
  for (let i = 0; i < posAttr.count; i += 3) {
    const cx = (posAttr.getX(i) + posAttr.getX(i + 1) + posAttr.getX(i + 2)) / 3;
    const cy = (posAttr.getY(i) + posAttr.getY(i + 1) + posAttr.getY(i + 2)) / 3;
    const cz = (posAttr.getZ(i) + posAttr.getZ(i + 1) + posAttr.getZ(i + 2)) / 3;

    let ang = Math.atan2(cz, cx);
    if (ang < 0) ang += Math.PI * 2;
    const goreIdx = Math.floor((ang / (Math.PI * 2)) * radialSegments) % radialSegments;

    if (cy < 5.25) {
      tmp.copy(throatTint);
    } else if (cy > 9.9 && cy < 11.15) {
      tmp.copy(goreIdx % 2 === 0 ? cBand : cB);
    } else if (cy > 13.4) {
      tmp.copy(cBand);
    } else {
      const m = goreIdx % 3;
      tmp.copy(m === 0 ? cA : m === 1 ? cB : cC);
    }

    for (let k = 0; k < 3; k++) {
      const vi = (i + k) * 3;
      colors[vi] = tmp.r;
      colors[vi + 1] = tmp.g;
      colors[vi + 2] = tmp.b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function createFieldSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 144);
    grad.addColorStop(0, '#5a3d2b');
    grad.addColorStop(0.5, '#734f38');
    grad.addColorStop(1, '#553827');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 144);

    ctx.strokeStyle = '#ffd685';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 124);

    // Cute minimal hot air balloon icon on the left
    ctx.save();
    ctx.translate(64, 62);
    ctx.fillStyle = '#ff8a98';
    ctx.beginPath();
    ctx.arc(0, -6, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -6, 10, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd685';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, 16);
    ctx.lineTo(-7, 29);
    ctx.moveTo(10, 16);
    ctx.lineTo(7, 29);
    ctx.stroke();
    ctx.fillStyle = '#d49a6a';
    ctx.fillRect(-10, 29, 20, 12);
    ctx.restore();

    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 40px "Nunito", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('兔兔熱氣球場', 286, 54);

    ctx.fillStyle = '#ffd97d';
    ctx.font = '700 22px "Nunito", sans-serif';
    ctx.fillText('BUNNY BALLOON FIELD', 286, 102);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBasketFloorGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255, 240, 206, 0.92)');
    grad.addColorStop(0.55, 'rgba(255, 224, 168, 0.48)');
    grad.addColorStop(0.85, 'rgba(255, 214, 148, 0.24)');
    grad.addColorStop(1, 'rgba(255, 210, 140, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the scenic, rideable Hot Air Balloon Field diagonally behind (SE of) the London Eye Ferris Wheel.
 * Optimized for mobile & desktop:
 * - Zero dynamic PointLights (burner glow uses emissive materials)
 * - Zero shadow casting on balloons (outside directional shadow frustum)
 * - Vertex-colored LatheGeometry envelopes (0 envelope textures)
 * - Merged static & basket sub-geometries + frozen static matrices
 */
export function buildHotAirBalloonField(
  parent: THREE.Object3D,
  colliders: CircleCollider[]
): HotAirBalloonFieldController {
  const cx = BALLOON_FIELD_CENTER.x;
  const cz = BALLOON_FIELD_CENTER.z;
  const cy = getTerrainHeight(cx, cz);

  const root = new THREE.Group();
  root.position.set(cx, cy, cz);
  parent.add(root);

  // Rotated sub-group for all static field structures (apron, pads, fence, arch, windsock).
  // Balloons stay in unrotated `root` space at rotated pad offsets so world-space flight stays exact.
  const fieldGroup = new THREE.Group();
  fieldGroup.rotation.y = FIELD_ROT_Y;
  root.add(fieldGroup);

  // --- Shared Low-Overhead Materials ---
  const apronMat = new THREE.MeshStandardMaterial({
    color: '#dfd5c3',
    roughness: 0.9,
    metalness: 0.02,
  });
  const padStoneMat = new THREE.MeshStandardMaterial({
    color: '#efe7d8',
    roughness: 0.84,
  });
  const padRingMat = new THREE.MeshStandardMaterial({
    color: '#d48d59',
    roughness: 0.78,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: '#a97952',
    roughness: 0.85,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: '#6e4c35',
    roughness: 0.85,
  });
  const wickerMat = new THREE.MeshStandardMaterial({
    color: '#c48f5a',
    roughness: 0.88,
  });
  const ropeMetalMat = new THREE.MeshStandardMaterial({
    color: '#6e645b',
    roughness: 0.55,
    metalness: 0.35,
  });
  const lanternBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff6db',
    emissive: '#ffcf70',
    emissiveIntensity: 0.16,
    roughness: 0.3,
  });
  const basketFloorLightMat = new THREE.MeshStandardMaterial({
    color: '#fff6e6',
    emissive: '#ffdf9e',
    emissiveIntensity: 0.14,
    roughness: 0.24,
  });
  const basketLightBezelMat = new THREE.MeshStandardMaterial({
    color: '#b8945e',
    roughness: 0.4,
    metalness: 0.55,
  });
  const basketFloorGlowMat = new THREE.MeshBasicMaterial({
    map: createBasketFloorGlowTexture(),
    color: '#ffe4b5',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const windsockRedMat = new THREE.MeshStandardMaterial({
    color: '#f26b5e',
    roughness: 0.65,
  });
  const windsockWhiteMat = new THREE.MeshStandardMaterial({
    color: '#fff8ee',
    roughness: 0.65,
  });

  // --- 1. Ground Apron, Connector Path to Ferris Wheel & 4 Circular Launch Pads ---
  const apronSlab = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.85, 20.4), apronMat);
  apronSlab.position.set(0, -0.285, 0);
  apronSlab.receiveShadow = true;
  fieldGroup.add(apronSlab);

  // Welcoming stone threshold pad right in front of the entrance arch
  const entranceWalk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.68, 2.4), padStoneMat);
  entranceWalk.position.set(0, -0.2, -11.0);
  entranceWalk.receiveShadow = true;
  fieldGroup.add(entranceWalk);

  // Instanced circular launch pads & decorative outer stone rings
  const padDiscGeo = new THREE.CylinderGeometry(3.25, 3.4, 0.16, 24);
  const padRingGeo = new THREE.TorusGeometry(3.28, 0.11, 6, 28);
  padRingGeo.rotateX(Math.PI / 2);

  const padDiscInst = new THREE.InstancedMesh(padDiscGeo, padStoneMat, PAD_LAYOUTS.length);
  const padRingInst = new THREE.InstancedMesh(padRingGeo, padRingMat, PAD_LAYOUTS.length);
  padDiscInst.receiveShadow = true;

  const tmpMat = new THREE.Matrix4();
  for (let i = 0; i < PAD_LAYOUTS.length; i++) {
    const p = PAD_LAYOUTS[i];
    tmpMat.makeTranslation(p.lx, PAD_TOP_Y - 0.08, p.lz);
    padDiscInst.setMatrixAt(i, tmpMat);
    tmpMat.makeTranslation(p.lx, PAD_TOP_Y + 0.01, p.lz);
    padRingInst.setMatrixAt(i, tmpMat);
  }
  padDiscInst.instanceMatrix.needsUpdate = true;
  padRingInst.instanceMatrix.needsUpdate = true;
  fieldGroup.add(padDiscInst, padRingInst);

  // --- 2. Low Cozy Timber Paddock Fence (merged into 1 draw call!) ---
  const fenceParts: Array<{ geo: THREE.BufferGeometry; mat4: THREE.Matrix4 }> = [];
  const postGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.96, 6);
  const railGeo = new THREE.BoxGeometry(1, 0.08, 0.08);

  const addFenceSpan = (x0: number, z0: number, x1: number, z1: number, segments: number) => {
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const px = THREE.MathUtils.lerp(x0, x1, t);
      const pz = THREE.MathUtils.lerp(z0, z1, t);
      fenceParts.push({ geo: postGeo, mat4: makeTransform(px, APRON_TOP_Y + 0.46, pz) });
    }
    const len = Math.hypot(x1 - x0, z1 - z0);
    const midX = (x0 + x1) * 0.5;
    const midZ = (z0 + z1) * 0.5;
    const yaw = -Math.atan2(z1 - z0, x1 - x0);
    for (const ry of [0.36, 0.72]) {
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(midX, APRON_TOP_Y + ry, midZ),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)),
        new THREE.Vector3(len, 1, 1)
      );
      fenceParts.push({ geo: railGeo, mat4: m });
    }
  };

  // South, East & West borders (solid); North border with wide main Arch entrance facing the village!
  addFenceSpan(-11.9, 9.9, 11.9, 9.9, 8);
  addFenceSpan(11.9, -9.9, 11.9, 9.9, 6);
  addFenceSpan(-11.9, -9.9, -11.9, 9.9, 6);
  addFenceSpan(-11.9, -9.9, -2.4, -9.9, 4);
  addFenceSpan(2.4, -9.9, 11.9, -9.9, 4);

  const mergedFenceGeo = mergeParts(fenceParts);
  postGeo.dispose();
  railGeo.dispose();
  const fenceMesh = new THREE.Mesh(mergedFenceGeo, woodMat);
  fieldGroup.add(fenceMesh);

  // --- 3. Entrance Wooden Arch Sign (facing NW toward Ring Road, village & Giant B) ---
  const archGroup = new THREE.Group();
  archGroup.position.set(0, APRON_TOP_Y, -9.9);
  fieldGroup.add(archGroup);

  const archPostGeo = new THREE.CylinderGeometry(0.13, 0.16, 3.45, 8);
  for (const sx of [-1.95, 1.95]) {
    const post = new THREE.Mesh(archPostGeo, darkWoodMat);
    post.position.set(sx, 1.72, 0);
    archGroup.add(post);
    const postWorld = balloonFieldLocalToWorldXZ(sx, -9.9);
    colliders.push({ x: postWorld.x, z: postWorld.z, radius: 0.32, height: 3.4 });
  }
  const signTex = createFieldSignTexture();
  const signFaceMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.12, 0.16), [
    darkWoodMat,
    darkWoodMat,
    darkWoodMat,
    darkWoodMat,
    signFaceMat,
    signFaceMat,
  ]);
  signBoard.position.set(0, 3.45, 0);
  archGroup.add(signBoard);

  // Warm string bulbs atop the entrance arch (instanced!)
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 6);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, lanternBulbMat, 7);
  for (let i = 0; i < 7; i++) {
    tmpMat.makeTranslation((i - 3) * 0.56, 4.08, 0);
    bulbInst.setMatrixAt(i, tmpMat);
  }
  bulbInst.instanceMatrix.needsUpdate = true;
  archGroup.add(bulbInst);

  // --- 4. Animated Windsock Pole at NE corner ---
  const sockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 4.4, 8), ropeMetalMat);
  sockPole.position.set(10.8, APRON_TOP_Y + 2.2, -9.0);
  fieldGroup.add(sockPole);
  const sockWorld = balloonFieldLocalToWorldXZ(10.8, -9.0);
  colliders.push({ x: sockWorld.x, z: sockWorld.z, radius: 0.25, height: 4.4 });

  const windsockPivot = new THREE.Group();
  windsockPivot.userData.dynamicMatrix = true;
  windsockPivot.position.set(10.8, APRON_TOP_Y + 4.25, -9.0);
  fieldGroup.add(windsockPivot);

  for (let s = 0; s < 4; s++) {
    const r0 = 0.24 - s * 0.035;
    const r1 = 0.205 - s * 0.035;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r1, r0, 0.42, 8, 1, true),
      s % 2 === 0 ? windsockRedMat : windsockWhiteMat
    );
    seg.rotation.z = -Math.PI / 2;
    seg.position.x = 0.26 + s * 0.41;
    windsockPivot.add(seg);
  }

  // --- 5. Shared Merged Basket + Ropes + Burner Frame Geometries (reused by all 4 balloons!) ---
  // Spacious 3.1m × 3.1m basket (holds up to 5 bunnies comfortably with zero clipping even for Giant B!)
  const basketW = 3.1;
  const basketD = 3.1;
  const basketWallH = 1.04;
  const basketFloorGeo = new THREE.BoxGeometry(basketW, 0.16, basketD);
  const basketSideXGeo = new THREE.BoxGeometry(0.14, basketWallH, basketD);
  const basketSideZGeo = new THREE.BoxGeometry(basketW, basketWallH, 0.14);
  const basketRimXGeo = new THREE.CylinderGeometry(0.09, 0.09, basketD + 0.1, 8);
  const basketRimZGeo = new THREE.CylinderGeometry(0.09, 0.09, basketW + 0.1, 8);
  const sandbagGeo = new THREE.SphereGeometry(0.21, 7, 6);

  const mergedBasketGeo = mergeParts([
    { geo: basketFloorGeo, mat4: makeTransform(0, 0.08, 0) },
    { geo: basketSideXGeo, mat4: makeTransform(-basketW * 0.5 + 0.07, 0.16 + basketWallH * 0.5, 0) },
    { geo: basketSideXGeo, mat4: makeTransform(basketW * 0.5 - 0.07, 0.16 + basketWallH * 0.5, 0) },
    { geo: basketSideZGeo, mat4: makeTransform(0, 0.16 + basketWallH * 0.5, -basketD * 0.5 + 0.07) },
    { geo: basketSideZGeo, mat4: makeTransform(0, 0.16 + basketWallH * 0.5, basketD * 0.5 - 0.07) },
    { geo: basketRimXGeo, mat4: makeTransform(-basketW * 0.5 + 0.07, 1.2, 0, Math.PI / 2, 0, 0) },
    { geo: basketRimXGeo, mat4: makeTransform(basketW * 0.5 - 0.07, 1.2, 0, Math.PI / 2, 0, 0) },
    { geo: basketRimZGeo, mat4: makeTransform(0, 1.2, -basketD * 0.5 + 0.07, 0, 0, Math.PI / 2) },
    { geo: basketRimZGeo, mat4: makeTransform(0, 1.2, basketD * 0.5 - 0.07, 0, 0, Math.PI / 2) },
    // 4 cute corner sandbags hanging outside the wicker basket
    { geo: sandbagGeo, mat4: makeTransform(-basketW * 0.5 - 0.13, 0.52, -basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(basketW * 0.5 + 0.13, 0.52, -basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(-basketW * 0.5 - 0.13, 0.52, basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(basketW * 0.5 + 0.13, 0.52, basketD * 0.35) },
  ]);
  basketFloorGeo.dispose();
  basketSideXGeo.dispose();
  basketSideZGeo.dispose();
  basketRimXGeo.dispose();
  basketRimZGeo.dispose();
  sandbagGeo.dispose();

  // Warm recessed basket bottom lights (inner floor-edge LED strips + 4 corner uplight discs + center diffuser ring)
  const floorStripXGeo = new THREE.BoxGeometry(2.68, 0.055, 0.065);
  const floorStripZGeo = new THREE.BoxGeometry(0.065, 0.055, 2.68);
  const cornerLensGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12);
  const cornerBezelGeo = new THREE.CylinderGeometry(0.19, 0.2, 0.024, 12);
  const centerDiffuserGeo = new THREE.TorusGeometry(0.42, 0.032, 6, 20);
  centerDiffuserGeo.rotateX(Math.PI / 2);

  const floorLightCorners: Array<[number, number]> = [
    [-1.14, -1.14],
    [1.14, -1.14],
    [-1.14, 1.14],
    [1.14, 1.14],
  ];
  const mergedBasketFloorLightGeo = mergeParts([
    { geo: floorStripXGeo, mat4: makeTransform(0, 0.19, -1.36) },
    { geo: floorStripXGeo, mat4: makeTransform(0, 0.19, 1.36) },
    { geo: floorStripZGeo, mat4: makeTransform(-1.36, 0.19, 0) },
    { geo: floorStripZGeo, mat4: makeTransform(1.36, 0.19, 0) },
    ...floorLightCorners.map(([fx, fz]) => ({
      geo: cornerLensGeo,
      mat4: makeTransform(fx, 0.176, fz),
    })),
    { geo: centerDiffuserGeo, mat4: makeTransform(0, 0.175, 0) },
  ]);
  const mergedBasketLightBezelGeo = mergeParts(
    floorLightCorners.map(([fx, fz]) => ({
      geo: cornerBezelGeo,
      mat4: makeTransform(fx, 0.172, fz),
    }))
  );
  const basketFloorGlowGeo = new THREE.CircleGeometry(1.38, 24);
  basketFloorGlowGeo.rotateX(-Math.PI / 2);
  basketFloorGlowGeo.translate(0, 0.178, 0);

  floorStripXGeo.dispose();
  floorStripZGeo.dispose();
  cornerLensGeo.dispose();
  cornerBezelGeo.dispose();
  centerDiffuserGeo.dispose();

  // Rigging ropes + overhead burner assembly merged into 1 geometry (high clearance for Giant B's ears,
  // with ropes anchored cleanly into the envelope throat rim & struts supporting the burner ring!)
  const rigParts: Array<{ geo: THREE.BufferGeometry; mat4: THREE.Matrix4 }> = [];
  const corners: Array<[number, number]> = [
    [-1.42, -1.42],
    [1.42, -1.42],
    [-1.42, 1.42],
    [1.42, 1.42],
  ];
  const ropeGeosToDispose: THREE.BufferGeometry[] = [];
  for (const [rx, rz] of corners) {
    const sx = Math.sign(rx);
    const sz = Math.sign(rz);
    const pBottom = new THREE.Vector3(rx, 1.16, rz);
    const pMid = new THREE.Vector3(sx * 0.86, 3.65, sz * 0.86);
    // Envelope radius at y=5.05 is ~1.09; (±0.74, ±0.74) has radial dist 1.046 -> tucked flush inside the throat!
    const pTop = new THREE.Vector3(sx * 0.74, 5.05, sz * 0.74);
    // Horizontal support strut from upright corner into burner ring (radius 0.58 -> ±0.41)
    const pBurnerRim = new THREE.Vector3(sx * 0.41, 3.65, sz * 0.41);

    const seg1 = makeTubeTransform(pBottom, pMid);
    const g1 = new THREE.CylinderGeometry(0.044, 0.044, seg1.len, 6);
    ropeGeosToDispose.push(g1);
    rigParts.push({ geo: g1, mat4: seg1.mat4 });

    const seg2 = makeTubeTransform(pMid, pTop);
    const g2 = new THREE.CylinderGeometry(0.038, 0.038, seg2.len, 6);
    ropeGeosToDispose.push(g2);
    rigParts.push({ geo: g2, mat4: seg2.mat4 });

    const strut = makeTubeTransform(pMid, pBurnerRim);
    const g3 = new THREE.CylinderGeometry(0.032, 0.032, strut.len, 6);
    ropeGeosToDispose.push(g3);
    rigParts.push({ geo: g3, mat4: strut.mat4 });
  }
  const burnerRingGeo = new THREE.TorusGeometry(0.58, 0.06, 6, 14);
  burnerRingGeo.rotateX(Math.PI / 2);
  const burnerNozzleGeo = new THREE.CylinderGeometry(0.15, 0.21, 0.32, 8);
  rigParts.push({ geo: burnerRingGeo, mat4: makeTransform(0, 3.65, 0) });
  rigParts.push({ geo: burnerNozzleGeo, mat4: makeTransform(0, 3.78, 0) });

  const mergedRigGeo = mergeParts(rigParts);
  burnerRingGeo.dispose();
  burnerNozzleGeo.dispose();
  for (const g of ropeGeosToDispose) g.dispose();

  const outerFlameGeo = new THREE.ConeGeometry(0.36, 1.12, 8);
  outerFlameGeo.translate(0, 0.56, 0);
  const innerFlameGeo = new THREE.ConeGeometry(0.2, 0.72, 7);
  innerFlameGeo.translate(0, 0.36, 0);

  // --- 6. Build the 4 Rideable Hot Air Balloons ---
  interface BalloonRuntime {
    layout: PadLayout;
    padOffX: number;
    padOffZ: number;
    group: THREE.Group;
    envelopeMat: THREE.MeshStandardMaterial;
    outerFlame: THREE.Mesh;
    innerFlame: THREE.Mesh;
    outerFlameMat: THREE.MeshStandardMaterial;
    innerFlameMat: THREE.MeshStandardMaterial;
    nightGlowMesh: THREE.Mesh;
    floorGlowMesh: THREE.Mesh;
    altitude: number;
    offsetX: number;
    offsetZ: number;
    velX: number;
    velZ: number;
    routeDist: number;
    launchOrder: number;
    yieldFactor: number;
    cruiseSpeed: number;
    phase: BalloonFlightPhase;
    stateTimer: number;
    burnerLevel: number;
    yaw: number;
    centerFocusSideYaw: number | null;
    riderCount: number;
    hasPlayer: boolean;
    hasPendingBoarders: boolean;
    boardingWaitElapsed: number;
    controller: HotAirBalloon;
  }

  const runtimes: BalloonRuntime[] = [];
  let nextLaunchOrder = 0;

  const beginAscend = (rt: BalloonRuntime): void => {
    const curX = cx + rt.padOffX + rt.offsetX;
    const curZ = cz + rt.padOffZ + rt.offsetZ;
    const nearPad = Math.hypot(rt.offsetX, rt.offsetZ) < 16.0;
    const closest = nearPad ? 0 : findClosestRouteDist(curX, curZ);
    rt.routeDist = closest > SCENIC_ROUTE_LENGTH - 28.0 ? 0 : closest;
    rt.launchOrder = ++nextLaunchOrder;
    rt.phase = 'ascending';
    rt.stateTimer = 0;
  };

  for (let i = 0; i < PAD_LAYOUTS.length; i++) {
    const layout = PAD_LAYOUTS[i];
    const padOffX = layout.lx * FIELD_COS + layout.lz * FIELD_SIN;
    const padOffZ = -layout.lx * FIELD_SIN + layout.lz * FIELD_COS;
    const initRouteDist =
      layout.initialRouteFraction !== undefined
        ? layout.initialRouteFraction * SCENIC_ROUTE_LENGTH
        : 0;
    const initRoutePos =
      layout.initialRouteFraction !== undefined ? sampleScenicRouteXZ(initRouteDist) : null;
    const initOffsetX = initRoutePos ? initRoutePos.x - (cx + padOffX) : 0;
    const initOffsetZ = initRoutePos ? initRoutePos.z - (cz + padOffZ) : 0;

    const balloonGroup = new THREE.Group();
    balloonGroup.userData.dynamicMatrix = true;
    balloonGroup.position.set(padOffX + initOffsetX, PAD_TOP_Y + layout.initialAlt, padOffZ + initOffsetZ);
    root.add(balloonGroup);

    const envelopeGeo = createBalloonEnvelopeGeometry(layout.palette);
    const envelopeMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      metalness: 0.04,
      emissive: new THREE.Color('#ff9b3d'),
      emissiveIntensity: 0.04,
    });
    const envelopeMesh = new THREE.Mesh(envelopeGeo, envelopeMat);
    balloonGroup.add(envelopeMesh);

    const basketMesh = new THREE.Mesh(mergedBasketGeo, wickerMat);
    balloonGroup.add(basketMesh);

    const basketFloorLightMesh = new THREE.Mesh(mergedBasketFloorLightGeo, basketFloorLightMat);
    const basketLightBezelMesh = new THREE.Mesh(mergedBasketLightBezelGeo, basketLightBezelMat);
    const floorGlowMesh = new THREE.Mesh(basketFloorGlowGeo, basketFloorGlowMat);
    floorGlowMesh.visible = false;
    balloonGroup.add(basketFloorLightMesh, basketLightBezelMesh, floorGlowMesh);

    const rigMesh = new THREE.Mesh(mergedRigGeo, ropeMetalMat);
    balloonGroup.add(rigMesh);

    const outerFlameMat = new THREE.MeshStandardMaterial({
      color: '#ff942e',
      emissive: '#ff7b1c',
      emissiveIntensity: 1.4,
      roughness: 0.25,
    });
    const innerFlameMat = new THREE.MeshStandardMaterial({
      color: '#fff6c2',
      emissive: '#ffe98a',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const outerFlame = new THREE.Mesh(outerFlameGeo, outerFlameMat);
    outerFlame.position.set(0, 3.92, 0);
    const innerFlame = new THREE.Mesh(innerFlameGeo, innerFlameMat);
    innerFlame.position.set(0, 3.95, 0);
    balloonGroup.add(outerFlame, innerFlame);

    // Bright warm night lantern glow (pure emissive/additive mesh — zero dynamic PointLights!)
    const nightGlowMat = new THREE.MeshBasicMaterial({
      color: '#ffd98e',
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const nightGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), nightGlowMat);
    nightGlowMesh.position.set(0, 3.55, 0);
    nightGlowMesh.visible = false;
    balloonGroup.add(nightGlowMesh);

    // 5 spacious viewing spots inside the 3.1m wicker basket (4 corners + center, zero clipping even for Giant B!)
    const seatSpecs: Array<[number, number, number]> = [
      [-0.78, -0.78, Math.PI + 0.35],
      [0.78, -0.78, Math.PI - 0.35],
      [-0.78, 0.78, Math.PI + 0.55],
      [0.78, 0.78, Math.PI - 0.55],
      [0, 0, Math.PI],
    ];
    const seats: THREE.Object3D[] = seatSpecs.map(([sx, sz, ry]) => {
      const s = new THREE.Object3D();
      s.position.set(sx, 0.18, sz);
      s.rotation.y = ry;
      balloonGroup.add(s);
      return s;
    });

    const padWorldPos = new THREE.Vector3(cx + padOffX, cy + PAD_TOP_Y, cz + padOffZ);
    const toCenterLen = Math.hypot(layout.lx, layout.lz) || 1;
    const inX = -layout.lx / toCenterLen;
    const inZ = -layout.lz / toCenterLen;
    // Place boarding & exit spots cleanly OUTSIDE each 3.4m circular launch pad ring on the apron
    const boardWorld = balloonFieldLocalToWorldXZ(
      layout.lx + inX * 4.15,
      layout.lz + inZ * 4.15
    );
    const boardingSpot = new THREE.Vector3(boardWorld.x, cy + APRON_TOP_Y, boardWorld.z);
    const exitWorld = balloonFieldLocalToWorldXZ(
      layout.lx + inX * 4.35,
      layout.lz + inZ * 4.35
    );
    const exitSpot = new THREE.Vector3(exitWorld.x, cy + APRON_TOP_Y, exitWorld.z);

    const rt: BalloonRuntime = {
      layout,
      padOffX,
      padOffZ,
      group: balloonGroup,
      envelopeMat,
      outerFlame,
      innerFlame,
      outerFlameMat,
      innerFlameMat,
      nightGlowMesh,
      floorGlowMesh,
      altitude: layout.initialAlt,
      offsetX: initOffsetX,
      offsetZ: initOffsetZ,
      velX: 0,
      velZ: 0,
      routeDist: initRouteDist,
      launchOrder: layout.initialPhase === 'docked' ? 0 : ++nextLaunchOrder,
      yieldFactor: 1.0,
      cruiseSpeed: 5.1 + (i % 3) * 0.2,
      phase: layout.initialPhase,
      stateTimer: layout.initialPhase === 'docked' ? 14 + i * 7 : 0,
      burnerLevel: layout.initialPhase === 'ascending' ? 1 : 0.2,
      yaw: 0,
      centerFocusSideYaw: null,
      riderCount: 0,
      hasPlayer: false,
      hasPendingBoarders: false,
      boardingWaitElapsed: 0,
      controller: null as unknown as HotAirBalloon,
    };

    const controller: HotAirBalloon = {
      index: i,
      nameZh: layout.nameZh,
      nameEn: layout.nameEn,
      padWorldPos,
      boardingSpot,
      exitSpot,
      group: balloonGroup,
      seats,
      getAltitude: () => rt.altitude,
      getBurnerLevel: () => rt.burnerLevel,
      getWorldPosition: (out: THREE.Vector3) =>
        out.set(
          cx + padOffX + rt.offsetX,
          cy + PAD_TOP_Y + rt.altitude,
          cz + padOffZ + rt.offsetZ
        ),
      getPhase: () => rt.phase,
      isBoardable: () => rt.altitude <= 1.35 && Math.hypot(rt.offsetX, rt.offsetZ) <= 1.5,
      requestAscend: () => {
        if (rt.phase === 'docked' || rt.phase === 'descending') {
          beginAscend(rt);
        }
      },
      requestDescend: () => {
        if (rt.phase === 'ascending' || rt.phase === 'cruising') {
          rt.phase = 'descending';
          rt.stateTimer = 24;
        }
      },
      toggleFlight: () => {
        if (rt.phase === 'docked' || rt.phase === 'descending') {
          beginAscend(rt);
        } else {
          rt.phase = 'descending';
          rt.stateTimer = 24;
        }
        return rt.phase;
      },
      setOccupancy: (riderCount: number, hasPlayer: boolean, hasPendingBoarders = false) => {
        const hadRiders = rt.riderCount > 0;
        rt.riderCount = riderCount;
        rt.hasPlayer = hasPlayer;
        rt.hasPendingBoarders = hasPendingBoarders;
        if (riderCount === 0) {
          rt.boardingWaitElapsed = 0;
        }
        // If NPCs just boarded a docked balloon (without player), launch after a brief warm-up
        // (and wait politely if companion bunnies are still walking over to board together!)
        if (!hadRiders && riderCount > 0 && !hasPlayer && rt.phase === 'docked') {
          rt.boardingWaitElapsed = 0;
          rt.stateTimer = Math.min(rt.stateTimer, hasPendingBoarders ? 4.2 : 3.2);
        }
      },
      setCenterFocusSideYaw: (localSideYaw: number | null) => {
        rt.centerFocusSideYaw = localSideYaw;
      },
    };
    rt.controller = controller;
    runtimes.push(rt);
  }

  // Ultra-lightweight 2-point diagonal bottom beauty light placed ONLY on the single highest-priority
  // occupied balloon at dusk/night (at most 2 PointLights total in the entire scene!).
  const BASKET_LIGHT_OFFSETS: readonly [number, number, number][] = [
    [-1.05, 0.88, -1.05],
    [1.05, 0.88, 1.05],
  ];
  const makeBasketLight = () => {
    const l = new THREE.PointLight('#ffebd0', 0, 6.4, 1.15);
    l.userData.dynamicMatrix = true;
    l.visible = false;
    return l;
  };
  const basketFillLights: [THREE.PointLight, THREE.PointLight] = [
    makeBasketLight(),
    makeBasketLight(),
  ];
  root.add(basketFillLights[0], basketFillLights[1]);
  const tmpBasketLightPos = new THREE.Vector3();

  freezeStaticMatrices(root);

  const balloons: readonly HotAirBalloon[] = runtimes.map((rt) => rt.controller);
  const center = new THREE.Vector3(cx, cy, cz);
  const entWorld = balloonFieldLocalToWorldXZ(0, -9.8);
  const entranceSpot = new THREE.Vector3(entWorld.x, cy + APRON_TOP_Y, entWorld.z);
  let fireworkSlowTarget = 1.0;
  let fireworkSlowFactor = 1.0;

  return {
    center,
    entranceSpot,
    balloons,
    findNearestBoardableBalloon: (pos, predicate) => {
      let bestIdx = -1;
      let bestDistSq = Infinity;
      for (let i = 0; i < balloons.length; i++) {
        if (!balloons[i].isBoardable()) continue;
        if (predicate && !predicate(i)) continue;
        const dSq = pos.distanceToSquared(balloons[i].padWorldPos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    findNearestBalloon: (pos) => {
      let bestIdx = 0;
      let bestDistSq = Infinity;
      for (let i = 0; i < balloons.length; i++) {
        const dSq = pos.distanceToSquared(balloons[i].padWorldPos);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    launchAllWithRiders: () => {
      for (const rt of runtimes) {
        if (rt.riderCount > 0 && (rt.phase === 'docked' || rt.phase === 'descending')) {
          beginAscend(rt);
        }
      }
    },
    recallAllBalloons: () => {
      for (const rt of runtimes) {
        if (rt.phase === 'ascending' || rt.phase === 'cruising') {
          rt.phase = 'descending';
          rt.stateTimer = 14;
        }
      }
    },
    setFireworkSlowdown: (active: boolean) => {
      fireworkSlowTarget = active ? 0.36 : 1.0;
    },
    updateMatrixWorld: () => {
      root.updateMatrixWorld(true);
    },
    update: (dt: number, elapsed: number, lampFactor: number) => {
      const lf = THREE.MathUtils.clamp(lampFactor, 0, 1);
      fireworkSlowFactor += (fireworkSlowTarget - fireworkSlowFactor) * (1 - Math.exp(-2.2 * dt));
      lanternBulbMat.emissiveIntensity = 0.14 + lf * 1.25;
      basketFloorLightMat.emissiveIntensity = 0.14 + lf * 1.45;
      basketFloorGlowMat.opacity = lf * 0.46;

      // Gentle breeze on the windsock
      windsockPivot.rotation.y = -0.35 + Math.sin(elapsed * 1.6) * 0.16;
      windsockPivot.rotation.z = -0.14 + Math.sin(elapsed * 4.2) * 0.08;

      // Update each hot air balloon flight cycle & city-wide scenic wandering
      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        const { layout } = rt;
        const ph = layout.phaseOffset;

        let targetBurner = 0.08;
        const wx = cx + rt.padOffX + rt.offsetX;
        const wz = cz + rt.padOffZ + rt.offsetZ;

        // Shared smooth avoidance around the Ferris wheel plane & other airborne balloons
        const computeAvoidance = (goalX: number, goalZ: number): { ax: number; az: number } => {
          let ax = 0;
          let az = 0;
          // Steer smoothly around the North/South side of the spinning Ferris wheel (never through it!)
          const fw = getFerrisWheelSegmentVector(wx, wz);
          if (fw.dist < WHEEL_SOFT_CLEARANCE) {
            const nx = fw.dist > 1e-3 ? fw.dx / fw.dist : 0;
            const nz = fw.dist > 1e-3 ? fw.dz / fw.dist : -1;
            const strength = (WHEEL_SOFT_CLEARANCE - fw.dist) / (WHEEL_SOFT_CLEARANCE - WHEEL_HARD_CLEARANCE);
            const outwardPush = THREE.MathUtils.clamp(strength, 0, 1.8) * 7.8;
            ax += nx * outwardPush;
            az += nz * outwardPush;

            // Add tangential glide along the wheel side toward the destination so balloons pass gracefully beside it
            const gdx = goalX - wx;
            const gdz = goalZ - wz;
            const tx1 = -nz;
            const tz1 = nx;
            const dot = gdx * tx1 + gdz * tz1;
            const sign = dot >= 0 ? 1 : -1;
            const tangPush = THREE.MathUtils.clamp(strength, 0, 1.0) * 3.6;
            ax += tx1 * sign * tangPush;
            az += tz1 * sign * tangPush;
          }
          // Gentle separation between airborne balloons so grand envelopes never crowd or clip
          for (let j = 0; j < runtimes.length; j++) {
            if (j === i) continue;
            const other = runtimes[j];
            if (other.altitude < 5.0 || Math.abs(rt.altitude - other.altitude) > 12.0) continue;
            const ox = cx + other.padOffX + other.offsetX;
            const oz = cz + other.padOffZ + other.offsetZ;
            const bdx = wx - ox;
            const bdz = wz - oz;
            const bDist = Math.hypot(bdx, bdz);
            if (bDist < BALLOON_MIN_XZ_SEP && bDist > 0.01) {
              const push = ((BALLOON_MIN_XZ_SEP - bDist) / BALLOON_MIN_XZ_SEP) * 5.8;
              ax += (bdx / bDist) * push;
              az += (bdz / bDist) * push;
            }
          }
          return { ax, az };
        };

        /**
         * Keeps generous spacing between balloons along the scenic route AND handles
         * simultaneous takeoffs: if multiple balloons ascend together, trailing ones slow down
         * and wait politely until the leading balloon has cleared the launch corridor.
         */
        const computeTrafficThrottle = (): {
          ascentThrottle: number;
          routeThrottle: number;
        } => {
          let ascentThrottle = 1.0;
          let routeThrottle = 1.0;

          for (let j = 0; j < runtimes.length; j++) {
            if (j === i) continue;
            const other = runtimes[j];
            if (other.phase === 'docked') continue;

            const ox = cx + other.padOffX + other.offsetX;
            const oz = cz + other.padOffZ + other.offsetZ;
            const xzDist = Math.hypot(wx - ox, wz - oz);

            if (other.phase === 'ascending' || other.phase === 'cruising') {
              const deltaDist = other.routeDist - rt.routeDist;
              let otherIsAhead = false;
              let gap = deltaDist;

              if (rt.routeDist < 14.0 && other.routeDist < 14.0) {
                // Both balloons are in the launch corridor — yield to the one with priority
                if (other.phase === 'cruising' && rt.phase === 'ascending') {
                  otherIsAhead = true;
                  gap = Math.max(0, deltaDist);
                } else if (deltaDist > 1.5) {
                  otherIsAhead = true;
                  gap = deltaDist;
                } else if (Math.abs(deltaDist) <= 1.5) {
                  const hasPriority =
                    other.launchOrder < rt.launchOrder ||
                    (other.launchOrder === rt.launchOrder &&
                      (other.altitude > rt.altitude + 0.4 ||
                        (Math.abs(other.altitude - rt.altitude) <= 0.4 && j < i)));
                  if (hasPriority) {
                    otherIsAhead = true;
                    gap = 0;
                  }
                }
              } else if (deltaDist > 0) {
                otherIsAhead = true;
                gap = deltaDist;
              }

              if (otherIsAhead && gap < ROUTE_SOFT_GAP) {
                const routeBlend = THREE.MathUtils.smoothstep(gap, ROUTE_MIN_GAP, ROUTE_SOFT_GAP);
                routeThrottle = Math.min(routeThrottle, 0.06 + 0.94 * routeBlend);

                if (rt.phase === 'ascending' && gap < ROUTE_MIN_GAP) {
                  // Slow down ascent and wait for the front balloon to pull ahead
                  const clearBlend = THREE.MathUtils.smoothstep(gap, 14.0, TAKEOFF_CLEAR_GAP);
                  ascentThrottle = Math.min(ascentThrottle, 0.2 + 0.8 * clearBlend);
                  if (gap < TAKEOFF_CLEAR_GAP) {
                    routeThrottle = Math.min(routeThrottle, clearBlend * 0.25);
                  }
                }
              }
            } else if (
              rt.phase === 'ascending' &&
              other.phase === 'descending' &&
              other.altitude > 4.0 &&
              xzDist < 16.0
            ) {
              // Give a descending balloon space while it lands on its pad
              ascentThrottle = Math.min(ascentThrottle, 0.35);
            }

            // Extra direct proximity guard if another airborne balloon is directly in front of us
            if (rt.altitude > 5.0 && other.altitude > 5.0 && xzDist < 28.0 && xzDist > 0.01) {
              const vLen = Math.hypot(rt.velX, rt.velZ);
              if (vLen > 0.4) {
                const toOtherX = (ox - wx) / xzDist;
                const toOtherZ = (oz - wz) / xzDist;
                const forwardDot = (rt.velX / vLen) * toOtherX + (rt.velZ / vLen) * toOtherZ;
                if (forwardDot > 0.25) {
                  const proxBlend = THREE.MathUtils.smoothstep(xzDist, 16.0, 28.0);
                  routeThrottle = Math.min(routeThrottle, 0.06 + 0.94 * proxBlend);
                }
              }
            }
          }

          return { ascentThrottle, routeThrottle };
        };

        // Hard safety clamp: mathematically guarantees no balloon EVER clips through the Ferris wheel!
        const enforceFerrisWheelClearance = (): void => {
          if (rt.altitude < 2.0) return;
          const curX = cx + rt.padOffX + rt.offsetX;
          const curZ = cz + rt.padOffZ + rt.offsetZ;
          const fw = getFerrisWheelSegmentVector(curX, curZ);
          if (fw.dist < WHEEL_HARD_CLEARANCE) {
            const nx = fw.dist > 1e-3 ? fw.dx / fw.dist : 0;
            const nz = fw.dist > 1e-3 ? fw.dz / fw.dist : -1;
            const safeX = fw.clampedX + nx * WHEEL_HARD_CLEARANCE;
            const safeZ = WHEEL_PLANE_Z + nz * WHEEL_HARD_CLEARANCE;
            rt.offsetX = safeX - (cx + rt.padOffX);
            rt.offsetZ = safeZ - (cz + rt.padOffZ);
            // Strip any velocity component pointing inward toward the Ferris wheel
            const inwardVel = rt.velX * nx + rt.velZ * nz;
            if (inwardVel < 0) {
              rt.velX -= nx * inwardVel;
              rt.velZ -= nz * inwardVel;
            }
          }
        };

        if (rt.phase === 'docked') {
          rt.altitude = Math.max(0, rt.altitude - dt * 2.5);
          rt.offsetX *= Math.exp(-5.0 * dt);
          rt.offsetZ *= Math.exp(-5.0 * dt);
          rt.velX = 0;
          rt.velZ = 0;
          rt.routeDist = 0;
          rt.yieldFactor = 1.0;
          targetBurner = lf > 0.1 ? 0.24 : 0.08;
          // Auto-cycle scenic balloons when player isn't sitting inside waiting to launch
          if (!rt.hasPlayer) {
            if (rt.hasPendingBoarders && rt.boardingWaitElapsed < 11.0) {
              // Hold docked while companion bunnies finish walking over & hopping into the basket together
              rt.boardingWaitElapsed += dt;
              rt.stateTimer = Math.max(rt.stateTimer, 1.8);
            } else {
              rt.stateTimer -= dt;
            }
            if (rt.stateTimer <= 0) {
              // Keep at least 1 balloon docked on the ground if no riders are aboard, so players can board anytime!
              const dockedCount = runtimes.filter((r) => r.phase === 'docked').length;
              const launchCorridorBusy = runtimes.some(
                (r) =>
                  r !== rt &&
                  (r.phase === 'ascending' ||
                    (r.phase === 'cruising' && r.routeDist < ROUTE_MIN_GAP))
              );
              if (rt.riderCount > 0 || (dockedCount > 1 && !launchCorridorBusy)) {
                beginAscend(rt);
              } else {
                rt.stateTimer = 5;
              }
            }
          }
        } else if (rt.phase === 'ascending') {
          const { ascentThrottle, routeThrottle } = computeTrafficThrottle();
          rt.yieldFactor += (routeThrottle - rt.yieldFactor) * (1 - Math.exp(-3.5 * dt));

          // Hold gently at lower altitude if yielding to a front balloon that just took off
          const waitingForFront = ascentThrottle < 0.5 && rt.altitude >= 11.5;
          const ascendSpeed = waitingForFront ? 0.14 : 1.55 * ascentThrottle;
          rt.altitude = Math.min(layout.cruiseAlt, rt.altitude + ascendSpeed * dt);
          targetBurner = waitingForFront ? 0.42 : 0.45 + 0.55 * ascentThrottle;

          // Once safely above rooftops & field fence, begin gliding gently behind the Ferris wheel so riders can admire it longer!
          if (rt.altitude > 10.5) {
            const ramp = THREE.MathUtils.clamp((rt.altitude - 10.5) / 9.0, 0, 1);
            const effSpeed = rt.cruiseSpeed * 0.58 * ramp * rt.yieldFactor;
            rt.routeDist = Math.min(SCENIC_ROUTE_LENGTH, rt.routeDist + effSpeed * dt);
            const lookTarget = sampleScenicRouteXZ(
              Math.min(SCENIC_ROUTE_LENGTH, rt.routeDist + 10.0)
            );
            const dx = lookTarget.x - wx;
            const dz = lookTarget.z - wz;
            const dist = Math.hypot(dx, dz) || 1;
            const { ax, az } = computeAvoidance(lookTarget.x, lookTarget.z);
            const desVx = (dx / dist) * effSpeed + ax;
            const desVz = (dz / dist) * effSpeed + az;
            const steer = 1 - Math.exp(-1.8 * dt);
            rt.velX += (desVx - rt.velX) * steer;
            rt.velZ += (desVz - rt.velZ) * steer;
            rt.offsetX += rt.velX * dt;
            rt.offsetZ += rt.velZ * dt;
            enforceFerrisWheelClearance();
          }

          if (rt.altitude >= layout.cruiseAlt - 0.05 && ascentThrottle > 0.6) {
            rt.altitude = layout.cruiseAlt;
            rt.phase = 'cruising';
            rt.stateTimer = 0;
          }
        } else if (rt.phase === 'cruising') {
          // Follow the scenic route: behind Ferris wheel -> emerge from West side -> Ring Road -> back to Field!
          const { routeThrottle } = computeTrafficThrottle();
          rt.yieldFactor += (routeThrottle - rt.yieldFactor) * (1 - Math.exp(-3.2 * dt));

          // Gently cruise slower while passing behind the Ferris wheel, and even slower during fireworks!
          const ferrisPassFactor =
            rt.routeDist < 84.0
              ? THREE.MathUtils.lerp(0.62, 1.0, THREE.MathUtils.smoothstep(rt.routeDist, 60.0, 84.0))
              : 1.0;
          const effSpeed = rt.cruiseSpeed * ferrisPassFactor * fireworkSlowFactor * rt.yieldFactor;
          rt.routeDist += effSpeed * dt;

          // Check if we completed the full Ring Road loop back to the Hot Air Balloon Field
          if (rt.routeDist >= SCENIC_ROUTE_LENGTH - 2.0) {
            rt.phase = 'descending';
            rt.stateTimer = 24;
          }

          const lookTarget = sampleScenicRouteXZ(
            Math.min(SCENIC_ROUTE_LENGTH, rt.routeDist + 12.0)
          );
          const dx = lookTarget.x - wx;
          const dz = lookTarget.z - wz;
          const dist = Math.hypot(dx, dz) || 1;
          const { ax, az } = computeAvoidance(lookTarget.x, lookTarget.z);
          const windScale = 0.35 * rt.yieldFactor * (0.4 + 0.6 * fireworkSlowFactor);
          const windX = Math.sin(elapsed * 0.29 + ph * 1.7) * windScale;
          const windZ = Math.cos(elapsed * 0.24 + ph * 2.1) * windScale;
          // Blend speed smoothly toward the look-ahead point so balloons hug the Ring Road cleanly
          const catchUp = THREE.MathUtils.clamp(dist / 12.0, 0.35, 1.15);
          const moveSpeed = effSpeed * catchUp;
          const desVx = (dx / dist) * moveSpeed + windX + ax;
          const desVz = (dz / dist) * moveSpeed + windZ + az;
          const steer = 1 - Math.exp(-1.9 * dt);
          rt.velX += (desVx - rt.velX) * steer;
          rt.velZ += (desVz - rt.velZ) * steer;
          rt.offsetX += rt.velX * dt;
          rt.offsetZ += rt.velZ * dt;
          enforceFerrisWheelClearance();

          // Gentle scenic altitude wave while touring around Rabbit Kingdom
          const targetAlt = layout.cruiseAlt + Math.sin(elapsed * 0.32 + ph * 1.4) * 1.45;
          rt.altitude += (targetAlt - rt.altitude) * (1 - Math.exp(-1.2 * dt));

          // Periodic warm burner puffs while cruising
          const puffWave = Math.sin(elapsed * 0.9 + ph * 2.1);
          targetBurner = puffWave > 0.55 ? 0.85 : 0.25;
        } else {
          // descending: smoothly fly home to the launch pad at safe rooftop clearance, then land!
          const distToPad = Math.hypot(rt.offsetX, rt.offsetZ);
          if (distToPad > 0.15) {
            const returnSpeed = Math.min(9.2, Math.max(1.8, distToPad * 0.7));
            const { ax, az } = computeAvoidance(cx + rt.padOffX, cz + rt.padOffZ);
            // Taper avoidance when right above the home pad so landing is exact
            const avoidScale = THREE.MathUtils.clamp((distToPad - 4.0) / 10.0, 0, 1);
            const desVx = (-rt.offsetX / distToPad) * returnSpeed + ax * avoidScale;
            const desVz = (-rt.offsetZ / distToPad) * returnSpeed + az * avoidScale;
            const steer = 1 - Math.exp(-2.6 * dt);
            rt.velX += (desVx - rt.velX) * steer;
            rt.velZ += (desVz - rt.velZ) * steer;
            rt.offsetX += rt.velX * dt;
            rt.offsetZ += rt.velZ * dt;
            enforceFerrisWheelClearance();
          } else {
            rt.offsetX = 0;
            rt.offsetZ = 0;
            rt.velX = 0;
            rt.velZ = 0;
          }

          if (distToPad > 14.0) {
            // Stay safely above cottages & trees while cruising back to the field
            const approachAlt = Math.max(15.5, layout.cruiseAlt * 0.78);
            rt.altitude += (approachAlt - rt.altitude) * (1 - Math.exp(-1.8 * dt));
            targetBurner = 0.45;
          } else if (distToPad > 2.2) {
            // Smooth glide slope down as we approach the launch pad
            const glideAlt = (distToPad / 14.0) * 15.0;
            if (rt.altitude > glideAlt) {
              rt.altitude = Math.max(glideAlt, rt.altitude - 2.9 * dt);
            }
            targetBurner = 0.14;
          } else {
            rt.altitude = Math.max(0, rt.altitude - 2.75 * dt);
            targetBurner = 0.04;
          }

          if (distToPad <= 0.45 && rt.altitude <= 0.05) {
            rt.offsetX = 0;
            rt.offsetZ = 0;
            rt.velX = 0;
            rt.velZ = 0;
            rt.altitude = 0;
            rt.phase = 'docked';
            rt.stateTimer = rt.hasPlayer ? 999 : 16 + i * 4;
          }
        }

        // Smooth burner flame intensity & envelope warm lantern glow
        rt.burnerLevel += (targetBurner - rt.burnerLevel) * (1 - Math.exp(-5.0 * dt));
        const flicker = 0.88 + Math.sin(elapsed * 21 + ph * 5) * 0.12;
        const flameStrength = rt.burnerLevel * flicker;

        const showFlame = flameStrength > 0.06;
        rt.outerFlame.visible = showFlame;
        rt.innerFlame.visible = showFlame;
        if (showFlame) {
          const sx = 0.55 + flameStrength * 0.55;
          const sy = 0.35 + flameStrength * 1.05;
          rt.outerFlame.scale.set(sx, sy, sx);
          rt.innerFlame.scale.set(sx * 0.9, sy * 0.95, sx * 0.9);
          rt.outerFlameMat.emissiveIntensity = 0.9 + flameStrength * 1.4;
          rt.innerFlameMat.emissiveIntensity = 1.2 + flameStrength * 1.6;
        }

        // Bright warm night lantern effect on the balloon envelope & basket glow (no PointLight!)
        rt.envelopeMat.emissiveIntensity =
          0.03 + lf * (0.76 + flameStrength * 0.56) + flameStrength * 0.12;
        const nightOn = lf > 0.04;
        rt.nightGlowMesh.visible = nightOn;
        rt.floorGlowMesh.visible = nightOn;
        if (nightOn) {
          const glowScale = 0.9 + lf * (0.62 + flameStrength * 0.5);
          rt.nightGlowMesh.scale.setScalar(glowScale);
        }

        // Apply world-wandering offset + gentle wind sway + subtle velocity banking
        const altRatio = THREE.MathUtils.clamp(rt.altitude / Math.max(1, layout.cruiseAlt), 0, 1);
        const bobY =
          rt.altitude > 0.1
            ? Math.sin(elapsed * 0.95 + ph) * 0.28 * altRatio
            : Math.sin(elapsed * 1.6 + ph) * 0.025;

        const curWx = cx + rt.padOffX + rt.offsetX;
        const curWz = cz + rt.padOffZ + rt.offsetZ;
        const swayYaw = Math.sin(elapsed * 0.14 + ph) * 0.55 * altRatio;
        if (rt.centerFocusSideYaw !== null) {
          // When 王柏然 & 梁敏嬋 are aboard, slowly rotate the balloon as it rises so the side
          // they face turns smoothly toward the center of Rabbit Kingdom (0, 0).
          if (rt.altitude > 0.2 && Math.hypot(curWx, curWz) > 0.5) {
            const yawToCenter = Math.atan2(-curWx, -curWz);
            const targetYaw = yawToCenter - rt.centerFocusSideYaw;
            let diff = targetYaw - rt.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const liftRamp = THREE.MathUtils.smoothstep(rt.altitude, 0.2, 3.5);
            const maxRate = 0.65 * liftRamp;
            const step = THREE.MathUtils.clamp(diff * 1.4, -maxRate, maxRate) * dt;
            rt.yaw += Math.abs(step) > Math.abs(diff) ? diff : step;
          }
        } else {
          let diff = swayYaw - rt.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          rt.yaw += diff * (1 - Math.exp(-2.2 * dt));
        }

        rt.group.position.set(
          rt.padOffX + rt.offsetX,
          PAD_TOP_Y + rt.altitude + bobY,
          rt.padOffZ + rt.offsetZ
        );
        rt.group.rotation.y = rt.yaw;
        rt.group.rotation.x =
          (Math.sin(elapsed * 0.72 + ph) * 0.028 + THREE.MathUtils.clamp(rt.velZ * 0.008, -0.05, 0.05)) *
          altRatio;
        rt.group.rotation.z =
          (Math.cos(elapsed * 0.65 + ph) * 0.028 - THREE.MathUtils.clamp(rt.velX * 0.008, -0.05, 0.05)) *
          altRatio;
      }

      // Position the lightweight 2-point diagonal bottom beauty light on the single highest-priority
      // occupied balloon at dusk/night (player first, then couple, then most riders).
      let primaryLitBalloon: BalloonRuntime | null = null;
      let bestPriority = -1;
      if (lf > 0.04) {
        for (let i = 0; i < runtimes.length; i++) {
          const rt = runtimes[i];
          if (rt.riderCount <= 0) continue;
          const priority =
            (rt.hasPlayer ? 1000 : 0) +
            (rt.centerFocusSideYaw !== null ? 100 : 0) +
            rt.riderCount;
          if (priority > bestPriority) {
            bestPriority = priority;
            primaryLitBalloon = rt;
          }
        }
      }
      if (primaryLitBalloon) {
        const shimmer = 0.96 + 0.04 * Math.sin(elapsed * 2.2 + primaryLitBalloon.layout.phaseOffset);
        const intensity = lf * 9.5 * shimmer;
        for (let k = 0; k < 2; k++) {
          const [lx, ly, lz] = BASKET_LIGHT_OFFSETS[k];
          tmpBasketLightPos
            .set(lx, ly, lz)
            .applyQuaternion(primaryLitBalloon.group.quaternion)
            .add(primaryLitBalloon.group.position);
          basketFillLights[k].position.copy(tmpBasketLightPos);
          basketFillLights[k].intensity = intensity;
          basketFillLights[k].visible = true;
        }
      } else {
        for (let k = 0; k < 2; k++) {
          basketFillLights[k].intensity = 0;
          basketFillLights[k].visible = false;
        }
      }
    },
  };
}
