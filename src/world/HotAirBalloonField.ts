import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { freezeStaticMatrices } from '../config/performance';
import { BALLOON_FIELD_CENTER, getTerrainHeight } from './terrain';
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
  readonly seats: readonly [THREE.Object3D, THREE.Object3D];
  getAltitude: () => number;
  getPhase: () => BalloonFlightPhase;
  isBoardable: () => boolean;
  requestAscend: () => void;
  requestDescend: () => void;
  toggleFlight: () => BalloonFlightPhase;
  setOccupancy: (riderCount: number, hasPlayer: boolean) => void;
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
  updateMatrixWorld: () => void;
  update: (dt: number, elapsed: number, lampFactor: number) => void;
}

const APRON_TOP_Y = 0.14;
const PAD_TOP_Y = 0.22;

interface PadLayout {
  lx: number;
  lz: number;
  cruiseAlt: number;
  initialAlt: number;
  initialPhase: BalloonFlightPhase;
  phaseOffset: number;
  nameZh: string;
  nameEn: string;
  palette: [string, string, string, string]; // [goreA, goreB, goreC, bellyBand]
}

const PAD_LAYOUTS: readonly PadLayout[] = [
  {
    lx: -4.8,
    lz: -3.2,
    cruiseAlt: 15.5,
    initialAlt: 0,
    initialPhase: 'docked',
    phaseOffset: 0.0,
    nameZh: '草莓日落號',
    nameEn: 'Strawberry Sunset',
    palette: ['#ff7a8a', '#fff4e6', '#ffd166', '#ff9aa8'],
  },
  {
    lx: 4.8,
    lz: -3.0,
    cruiseAlt: 19.0,
    initialAlt: 9.5,
    initialPhase: 'cruising',
    phaseOffset: 1.7,
    nameZh: '晴空薄荷號',
    nameEn: 'Sky Meadow',
    palette: ['#64b5f6', '#ffffff', '#80e2c2', '#4da3eb'],
  },
  {
    lx: -4.4,
    lz: 3.6,
    cruiseAlt: 22.0,
    initialAlt: 0,
    initialPhase: 'docked',
    phaseOffset: 3.1,
    nameZh: '薰衣草夢境號',
    nameEn: 'Lavender Dream',
    palette: ['#b388eb', '#fff5f8', '#ffbe98', '#9867de'],
  },
  {
    lx: 4.6,
    lz: 3.4,
    cruiseAlt: 17.0,
    initialAlt: 13.0,
    initialPhase: 'ascending',
    phaseOffset: 4.6,
    nameZh: '蜜桃蜂蜜號',
    nameEn: 'Honey Berry',
    palette: ['#ff9f5a', '#fff6e0', '#f472b6', '#ffbe55'],
  },
];

/**
 * Returns the walkable floor elevation (in world Y) for the hot air balloon field apron
 * and launch pads, or -Infinity if (x, z) is outside the footprint.
 */
export function getBalloonFieldFloorHeight(x: number, z: number): number {
  const lx = x - BALLOON_FIELD_CENTER.x;
  const lz = z - BALLOON_FIELD_CENTER.z;

  if (lx < -14.0 || lx > 11.4 || lz < -9.0 || lz > 9.0) {
    return -Infinity;
  }

  const baseY = getTerrainHeight(BALLOON_FIELD_CENTER.x, BALLOON_FIELD_CENTER.z);

  // Check circular launch pads first
  for (let i = 0; i < PAD_LAYOUTS.length; i++) {
    const p = PAD_LAYOUTS[i];
    const dSq = (lx - p.lx) * (lx - p.lx) + (lz - p.lz) * (lz - p.lz);
    if (dSq <= 2.65 * 2.65) {
      return baseY + PAD_TOP_Y;
    }
  }

  // Main sandstone apron
  if (lx >= -10.8 && lx <= 10.8 && lz >= -8.2 && lz <= 8.2) {
    return baseY + APRON_TOP_Y;
  }

  // West stone walkway connecting cleanly to the Ferris wheel plaza east side
  if (lx >= -13.8 && lx <= -10.4 && lz >= -2.6 && lz <= 2.6) {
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
  // Smooth classic hot air balloon silhouette from throat (y=3.05) to crown (y=9.45)
  const profile: Array<[number, number]> = [
    [0.64, 3.05],
    [0.72, 3.35],
    [1.08, 3.85],
    [1.56, 4.45],
    [2.04, 5.15],
    [2.42, 5.9],
    [2.64, 6.65],
    [2.66, 7.35],
    [2.48, 8.0],
    [2.08, 8.55],
    [1.46, 9.0],
    [0.76, 9.32],
    [0.02, 9.48],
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

    if (cy < 3.42) {
      tmp.copy(throatTint);
    } else if (cy > 6.55 && cy < 7.42) {
      tmp.copy(goreIdx % 2 === 0 ? cBand : cB);
    } else if (cy > 8.95) {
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

/**
 * Builds the scenic, rideable Hot Air Balloon Field directly east of the London Eye Ferris Wheel.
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
  const windsockRedMat = new THREE.MeshStandardMaterial({
    color: '#f26b5e',
    roughness: 0.65,
  });
  const windsockWhiteMat = new THREE.MeshStandardMaterial({
    color: '#fff8ee',
    roughness: 0.65,
  });

  // --- 1. Ground Apron, Connector Path to Ferris Wheel & 4 Circular Launch Pads ---
  const apronSlab = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.85, 16.4), apronMat);
  apronSlab.position.set(0, -0.285, 0);
  apronSlab.receiveShadow = true;
  root.add(apronSlab);

  // Connector walkway bridging cleanly to the east edge of the Ferris wheel plaza
  const connectorWalk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.68, 5.0), padStoneMat);
  connectorWalk.position.set(-12.2, -0.2, 0);
  connectorWalk.receiveShadow = true;
  root.add(connectorWalk);

  // Instanced circular launch pads & decorative outer stone rings
  const padDiscGeo = new THREE.CylinderGeometry(2.55, 2.7, 0.16, 20);
  const padRingGeo = new THREE.TorusGeometry(2.58, 0.1, 6, 24);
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
  root.add(padDiscInst, padRingInst);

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

  // South border (solid), East border (solid), North & West borders with wide entrances!
  addFenceSpan(-10.5, 7.9, 10.5, 7.9, 7);
  addFenceSpan(10.5, -7.9, 10.5, 7.9, 5);
  addFenceSpan(-10.5, -7.9, -2.5, -7.9, 3);
  addFenceSpan(2.5, -7.9, 10.5, -7.9, 3);
  addFenceSpan(-10.5, -7.9, -10.5, -2.8, 2);
  addFenceSpan(-10.5, 2.8, -10.5, 7.9, 2);

  const mergedFenceGeo = mergeParts(fenceParts);
  postGeo.dispose();
  railGeo.dispose();
  const fenceMesh = new THREE.Mesh(mergedFenceGeo, woodMat);
  root.add(fenceMesh);

  // --- 3. Entrance Wooden Arch Sign (North side facing Ring Road & village) ---
  const archGroup = new THREE.Group();
  archGroup.position.set(0, APRON_TOP_Y, -7.9);
  root.add(archGroup);

  const archPostGeo = new THREE.CylinderGeometry(0.13, 0.16, 3.45, 8);
  for (const sx of [-1.95, 1.95]) {
    const post = new THREE.Mesh(archPostGeo, darkWoodMat);
    post.position.set(sx, 1.72, 0);
    archGroup.add(post);
    colliders.push({ x: cx + sx, z: cz - 7.9, radius: 0.32, height: 3.4 });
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
  sockPole.position.set(9.6, APRON_TOP_Y + 2.2, -7.1);
  root.add(sockPole);
  colliders.push({ x: cx + 9.6, z: cz - 7.1, radius: 0.25, height: 4.4 });

  const windsockPivot = new THREE.Group();
  windsockPivot.userData.dynamicMatrix = true;
  windsockPivot.position.set(9.6, APRON_TOP_Y + 4.25, -7.1);
  root.add(windsockPivot);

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
  const basketW = 1.72;
  const basketD = 1.72;
  const basketWallH = 0.82;
  const basketFloorGeo = new THREE.BoxGeometry(basketW, 0.14, basketD);
  const basketSideXGeo = new THREE.BoxGeometry(0.12, basketWallH, basketD);
  const basketSideZGeo = new THREE.BoxGeometry(basketW, basketWallH, 0.12);
  const basketRimXGeo = new THREE.CylinderGeometry(0.075, 0.075, basketD + 0.08, 8);
  const basketRimZGeo = new THREE.CylinderGeometry(0.075, 0.075, basketW + 0.08, 8);
  const sandbagGeo = new THREE.SphereGeometry(0.16, 7, 6);

  const mergedBasketGeo = mergeParts([
    { geo: basketFloorGeo, mat4: makeTransform(0, 0.07, 0) },
    { geo: basketSideXGeo, mat4: makeTransform(-basketW * 0.5 + 0.06, 0.14 + basketWallH * 0.5, 0) },
    { geo: basketSideXGeo, mat4: makeTransform(basketW * 0.5 - 0.06, 0.14 + basketWallH * 0.5, 0) },
    { geo: basketSideZGeo, mat4: makeTransform(0, 0.14 + basketWallH * 0.5, -basketD * 0.5 + 0.06) },
    { geo: basketSideZGeo, mat4: makeTransform(0, 0.14 + basketWallH * 0.5, basketD * 0.5 - 0.06) },
    { geo: basketRimXGeo, mat4: makeTransform(-basketW * 0.5 + 0.06, 0.96, 0, Math.PI / 2, 0, 0) },
    { geo: basketRimXGeo, mat4: makeTransform(basketW * 0.5 - 0.06, 0.96, 0, Math.PI / 2, 0, 0) },
    { geo: basketRimZGeo, mat4: makeTransform(0, 0.96, -basketD * 0.5 + 0.06, 0, 0, Math.PI / 2) },
    { geo: basketRimZGeo, mat4: makeTransform(0, 0.96, basketD * 0.5 - 0.06, 0, 0, Math.PI / 2) },
    // 4 cute corner sandbags hanging outside the wicker basket
    { geo: sandbagGeo, mat4: makeTransform(-basketW * 0.5 - 0.1, 0.42, -basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(basketW * 0.5 + 0.1, 0.42, -basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(-basketW * 0.5 - 0.1, 0.42, basketD * 0.35) },
    { geo: sandbagGeo, mat4: makeTransform(basketW * 0.5 + 0.1, 0.42, basketD * 0.35) },
  ]);
  basketFloorGeo.dispose();
  basketSideXGeo.dispose();
  basketSideZGeo.dispose();
  basketRimXGeo.dispose();
  basketRimZGeo.dispose();
  sandbagGeo.dispose();

  // Rigging ropes + overhead burner assembly merged into 1 geometry
  const rigParts: Array<{ geo: THREE.BufferGeometry; mat4: THREE.Matrix4 }> = [];
  const corners: Array<[number, number]> = [
    [-0.78, -0.78],
    [0.78, -0.78],
    [-0.78, 0.78],
    [0.78, 0.78],
  ];
  const ropeGeosToDispose: THREE.BufferGeometry[] = [];
  for (const [rx, rz] of corners) {
    const pBottom = new THREE.Vector3(rx, 0.92, rz);
    const pMid = new THREE.Vector3(rx * 0.58, 2.3, rz * 0.58);
    const pTop = new THREE.Vector3(rx * 0.76, 3.12, rz * 0.76);
    const seg1 = makeTubeTransform(pBottom, pMid);
    const g1 = new THREE.CylinderGeometry(0.032, 0.032, seg1.len, 6);
    ropeGeosToDispose.push(g1);
    rigParts.push({ geo: g1, mat4: seg1.mat4 });

    const seg2 = makeTubeTransform(pMid, pTop);
    const g2 = new THREE.CylinderGeometry(0.028, 0.028, seg2.len, 6);
    ropeGeosToDispose.push(g2);
    rigParts.push({ geo: g2, mat4: seg2.mat4 });
  }
  const burnerRingGeo = new THREE.TorusGeometry(0.42, 0.045, 6, 14);
  burnerRingGeo.rotateX(Math.PI / 2);
  const burnerNozzleGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.24, 8);
  rigParts.push({ geo: burnerRingGeo, mat4: makeTransform(0, 2.28, 0) });
  rigParts.push({ geo: burnerNozzleGeo, mat4: makeTransform(0, 2.38, 0) });

  const mergedRigGeo = mergeParts(rigParts);
  burnerRingGeo.dispose();
  burnerNozzleGeo.dispose();
  for (const g of ropeGeosToDispose) g.dispose();

  const outerFlameGeo = new THREE.ConeGeometry(0.24, 0.78, 8);
  outerFlameGeo.translate(0, 0.39, 0);
  const innerFlameGeo = new THREE.ConeGeometry(0.13, 0.5, 7);
  innerFlameGeo.translate(0, 0.25, 0);

  // --- 6. Build the 4 Rideable Hot Air Balloons ---
  interface BalloonRuntime {
    layout: PadLayout;
    group: THREE.Group;
    envelopeMat: THREE.MeshStandardMaterial;
    outerFlame: THREE.Mesh;
    innerFlame: THREE.Mesh;
    outerFlameMat: THREE.MeshStandardMaterial;
    innerFlameMat: THREE.MeshStandardMaterial;
    altitude: number;
    phase: BalloonFlightPhase;
    stateTimer: number;
    burnerLevel: number;
    riderCount: number;
    hasPlayer: boolean;
    controller: HotAirBalloon;
  }

  const runtimes: BalloonRuntime[] = [];

  for (let i = 0; i < PAD_LAYOUTS.length; i++) {
    const layout = PAD_LAYOUTS[i];
    const balloonGroup = new THREE.Group();
    balloonGroup.userData.dynamicMatrix = true;
    balloonGroup.position.set(layout.lx, PAD_TOP_Y + layout.initialAlt, layout.lz);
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
    outerFlame.position.set(0, 2.48, 0);
    const innerFlame = new THREE.Mesh(innerFlameGeo, innerFlameMat);
    innerFlame.position.set(0, 2.5, 0);
    balloonGroup.add(outerFlame, innerFlame);

    // 2 spacious standing/viewing spots inside the wicker basket (facing outward/north-west!)
    const seat0 = new THREE.Object3D();
    seat0.position.set(-0.36, 0.16, 0.06);
    seat0.rotation.y = Math.PI;
    balloonGroup.add(seat0);

    const seat1 = new THREE.Object3D();
    seat1.position.set(0.36, 0.16, -0.06);
    seat1.rotation.y = Math.PI;
    balloonGroup.add(seat1);

    const padWorldPos = new THREE.Vector3(cx + layout.lx, cy + PAD_TOP_Y, cz + layout.lz);
    const boardingSpot = new THREE.Vector3(
      cx + layout.lx - 1.55,
      cy + PAD_TOP_Y,
      cz + layout.lz - 0.85
    );
    const exitSpot = new THREE.Vector3(
      cx + layout.lx - 1.85,
      cy + PAD_TOP_Y,
      cz + layout.lz - 1.25
    );

    const rt: BalloonRuntime = {
      layout,
      group: balloonGroup,
      envelopeMat,
      outerFlame,
      innerFlame,
      outerFlameMat,
      innerFlameMat,
      altitude: layout.initialAlt,
      phase: layout.initialPhase,
      stateTimer: layout.initialPhase === 'docked' ? 14 + i * 5 : 16 + i * 4,
      burnerLevel: layout.initialPhase === 'ascending' ? 1 : 0.2,
      riderCount: 0,
      hasPlayer: false,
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
      seats: [seat0, seat1],
      getAltitude: () => rt.altitude,
      getPhase: () => rt.phase,
      isBoardable: () => rt.altitude <= 1.35,
      requestAscend: () => {
        if (rt.phase === 'docked' || rt.phase === 'descending') {
          rt.phase = 'ascending';
          rt.stateTimer = 24;
        }
      },
      requestDescend: () => {
        if (rt.phase === 'ascending' || rt.phase === 'cruising') {
          rt.phase = 'descending';
          rt.stateTimer = 14;
        }
      },
      toggleFlight: () => {
        if (rt.phase === 'docked' || rt.phase === 'descending') {
          rt.phase = 'ascending';
          rt.stateTimer = 26;
        } else {
          rt.phase = 'descending';
          rt.stateTimer = 14;
        }
        return rt.phase;
      },
      setOccupancy: (riderCount: number, hasPlayer: boolean) => {
        const hadRiders = rt.riderCount > 0;
        rt.riderCount = riderCount;
        rt.hasPlayer = hasPlayer;
        // If NPCs just boarded a docked balloon (without player), launch after a brief 3.2s warm-up!
        if (!hadRiders && riderCount > 0 && !hasPlayer && rt.phase === 'docked') {
          rt.stateTimer = Math.min(rt.stateTimer, 3.2);
        }
      },
    };
    rt.controller = controller;
    runtimes.push(rt);
  }

  freezeStaticMatrices(root);

  const balloons: readonly HotAirBalloon[] = runtimes.map((rt) => rt.controller);
  const center = new THREE.Vector3(cx, cy, cz);
  const entranceSpot = new THREE.Vector3(cx - 10.2, cy + APRON_TOP_Y, cz);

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
          rt.phase = 'ascending';
          rt.stateTimer = 26;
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
    updateMatrixWorld: () => {
      root.updateMatrixWorld(true);
    },
    update: (dt: number, elapsed: number, lampFactor: number) => {
      const lf = THREE.MathUtils.clamp(lampFactor, 0, 1);
      lanternBulbMat.emissiveIntensity = 0.14 + lf * 1.25;

      // Gentle breeze on the windsock
      windsockPivot.rotation.y = -0.35 + Math.sin(elapsed * 1.6) * 0.16;
      windsockPivot.rotation.z = -0.14 + Math.sin(elapsed * 4.2) * 0.08;

      // Update each hot air balloon flight cycle
      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        const { layout } = rt;
        const ph = layout.phaseOffset;

        let targetBurner = 0.08;

        if (rt.phase === 'docked') {
          rt.altitude = Math.max(0, rt.altitude - dt * 2.5);
          targetBurner = lf > 0.1 ? 0.24 : 0.08;
          // Auto-cycle scenic balloons when player isn't sitting inside waiting to launch
          if (!rt.hasPlayer) {
            rt.stateTimer -= dt;
            if (rt.stateTimer <= 0) {
              // Keep at least 1 balloon docked on the ground if no riders are aboard, so players can board anytime!
              const dockedCount = runtimes.filter((r) => r.phase === 'docked').length;
              if (rt.riderCount > 0 || dockedCount > 1) {
                rt.phase = 'ascending';
                rt.stateTimer = 20 + (i % 2) * 6;
              } else {
                rt.stateTimer = 8;
              }
            }
          }
        } else if (rt.phase === 'ascending') {
          const ascendSpeed = 2.65;
          rt.altitude += ascendSpeed * dt;
          targetBurner = 1.0;
          if (rt.altitude >= layout.cruiseAlt) {
            rt.altitude = layout.cruiseAlt;
            rt.phase = 'cruising';
            rt.stateTimer = rt.hasPlayer ? 999 : 18 + (i % 3) * 5;
          }
        } else if (rt.phase === 'cruising') {
          // Periodic warm burner puffs while cruising
          const puffWave = Math.sin(elapsed * 0.9 + ph * 2.1);
          targetBurner = puffWave > 0.55 ? 0.85 : 0.25;
          if (!rt.hasPlayer) {
            rt.stateTimer -= dt;
            if (rt.stateTimer <= 0) {
              rt.phase = 'descending';
              rt.stateTimer = 14;
            }
          }
        } else {
          // descending
          const descendSpeed = 2.35;
          rt.altitude -= descendSpeed * dt;
          targetBurner = 0.04;
          if (rt.altitude <= 0) {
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

        // Warm night lantern effect on the balloon envelope (0 PointLights!)
        rt.envelopeMat.emissiveIntensity = 0.03 + lf * (0.28 + flameStrength * 0.34) + flameStrength * 0.08;

        // Apply altitude + gentle wind sway + slow scenic yaw
        const altRatio = THREE.MathUtils.clamp(rt.altitude / Math.max(1, layout.cruiseAlt), 0, 1);
        const bobY =
          rt.altitude > 0.1
            ? Math.sin(elapsed * 0.95 + ph) * 0.32 * altRatio
            : Math.sin(elapsed * 1.6 + ph) * 0.025;
        const driftX = Math.sin(elapsed * 0.38 + ph) * 1.15 * altRatio;
        const driftZ = Math.cos(elapsed * 0.32 + ph * 1.3) * 0.95 * altRatio;

        rt.group.position.set(layout.lx + driftX, PAD_TOP_Y + rt.altitude + bobY, layout.lz + driftZ);
        rt.group.rotation.y = Math.sin(elapsed * 0.16 + ph) * 0.45 * altRatio;
        rt.group.rotation.x = Math.sin(elapsed * 0.72 + ph) * 0.035 * altRatio;
        rt.group.rotation.z = Math.cos(elapsed * 0.65 + ph) * 0.035 * altRatio;
      }
    },
  };
}
