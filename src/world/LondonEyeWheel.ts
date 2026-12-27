import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { freezeStaticMatrices } from '../config/performance';
import { getTerrainHeight, LONDON_EYE_CENTER } from './terrain';
import type { CircleCollider } from './CottageVillage';

export type FerrisSpeedMode = 'normal' | 'fast' | 'turbo' | 'paused';

export interface LondonEyeCapsule {
  readonly index: number;
  readonly baseAngle: number;
  readonly group: THREE.Group;
  readonly seats: readonly [THREE.Object3D, THREE.Object3D];
}

export interface LondonEyeController {
  readonly center: THREE.Vector3;
  readonly hubWorldPos: THREE.Vector3;
  readonly boardingSpot: THREE.Vector3;
  readonly exitSpot: THREE.Vector3;
  readonly queueSpots: readonly THREE.Vector3[];
  readonly capsules: readonly LondonEyeCapsule[];
  readonly radius: number;
  getSpeedMode: () => FerrisSpeedMode;
  setSpeedMode: (mode: FerrisSpeedMode) => void;
  cycleSpeedMode: () => FerrisSpeedMode;
  setBoardingBoost: (active: boolean) => void;
  getWheelAngle: () => number;
  getAngularSpeed: () => number;
  getCapsuleWorldAngle: (capsuleIndex: number) => number;
  getCapsuleHeight: (capsuleIndex: number) => number;
  isCapsuleAtBoardingGate: (capsuleIndex: number, toleranceRad?: number) => boolean;
  findBoardingCapsule: (
    predicate: (capsuleIndex: number) => boolean,
    toleranceRad?: number
  ) => number;
  findClosestBottomCapsule: (predicate: (capsuleIndex: number) => boolean) => number;
  updateMatrixWorld: () => void;
  setDetailVisible: (visible: boolean) => void;
  setOccupiedCapsules: (capsuleIndices: readonly number[]) => void;
  update: (dt: number, elapsed: number, lampFactor: number) => void;
}

const CAPSULE_COUNT = 18;
const WHEEL_RADIUS = 14.2;
const POD_RING_RADIUS = 2.44;
const CAPSULE_ORBIT_RADIUS = WHEEL_RADIUS + 0.16 + POD_RING_RADIUS; // 16.80 — ring kisses outer rim flush at every angle!
const HUB_HEIGHT = 21.55;
const WHEEL_Z_OFFSET = -0.7;
const DECK_Y = 0.46;
const DECK_W = 9.4;
const DECK_D = 3.4;
const DECK_Z = WHEEL_Z_OFFSET - 1.9; // -2.6: spans z = -4.3 (North) to -0.9 (South), cleanly in front of the spinning wheel plane
const DECK_TOP_Y = DECK_Y + 0.12; // 0.58 (top surface of deckTop wood slab)
const PLAZA_TOP_Y = 0.22; // top surface of plazaTop paving slab

/**
 * Returns the walkable floor elevation (in world Y) for the Ferris wheel stone plaza,
 * stairs, and raised wooden boarding deck, or -Infinity if (x, z) is outside the footprint.
 */
export function getLondonEyeFloorHeight(x: number, z: number): number {
  const lx = x - LONDON_EYE_CENTER.x;
  const lz = z - LONDON_EYE_CENTER.z;

  // Quick bounding-box reject
  if (lx < -13.8 || lx > 9.9 || lz < -7.4 || lz > 7.6) {
    return -Infinity;
  }

  const baseY = getTerrainHeight(LONDON_EYE_CENTER.x, LONDON_EYE_CENTER.z);

  // 1. Raised wooden boarding deck
  const halfDeckW = DECK_W * 0.5 + 0.11;
  const halfDeckD = DECK_D * 0.5 + 0.11;
  if (Math.abs(lx) <= halfDeckW && Math.abs(lz - DECK_Z) <= halfDeckD) {
    return baseY + DECK_TOP_Y;
  }

  // 2. West stairs (ramp from plazaTop to deckTop)
  const westEdge = -DECK_W * 0.5;
  const westStairRun = 2.6;
  if (lx >= westEdge - westStairRun && lx < westEdge && Math.abs(lz - DECK_Z) <= 1.65) {
    const t = THREE.MathUtils.clamp((lx - (westEdge - westStairRun)) / westStairRun, 0, 1);
    return baseY + THREE.MathUtils.lerp(PLAZA_TOP_Y, DECK_TOP_Y, t);
  }

  // 3. North stairs (ramp from plazaTop to deckTop)
  const northEdge = DECK_Z - DECK_D * 0.5;
  const northStairRun = 2.2;
  if (lz >= northEdge - northStairRun && lz < northEdge && Math.abs(lx) <= 1.75) {
    const t = THREE.MathUtils.clamp((lz - (northEdge - northStairRun)) / northStairRun, 0, 1);
    return baseY + THREE.MathUtils.lerp(PLAZA_TOP_Y, DECK_TOP_Y, t);
  }

  // 4. Main stone plaza plinth
  if (lx >= -10.6 && lx <= 9.8 && lz >= -7.2 && lz <= 7.6) {
    return baseY + PLAZA_TOP_Y;
  }

  // 5. West connector walkway bridging to parking lot
  if (lx >= -13.6 && lx <= -9.2 && lz >= -7.1 && lz <= -2.5) {
    return baseY + 0.16;
  }

  return -Infinity;
}

// Angular speeds (rad/s)
const SPEED_NORMAL = 0.14;
const SPEED_FAST = 0.42;
const SPEED_TURBO = 2.65;
const SPEED_BOARDING_BOOST = 0.24;

function normalizeAngle(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function createTubeBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  mat: THREE.Material,
  radialSegments = 10
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, len, radialSegments);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

function createEntranceSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 144);
    grad.addColorStop(0, '#1f3b6e');
    grad.addColorStop(0.5, '#2d4f8f');
    grad.addColorStop(1, '#1d3563');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 144);

    // Gold inner border
    ctx.strokeStyle = '#f5d27a';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 492, 124);

    // Cute minimal wheel icon on the left
    ctx.save();
    ctx.translate(64, 72);
    ctx.strokeStyle = '#ffe599';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 32, Math.sin(ang) * 32);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Title text
    ctx.fillStyle = '#fff9e6';
    ctx.font = 'bold 42px "Nunito", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('兔兔之眼 摩天輪', 286, 56);

    ctx.fillStyle = '#ffd97d';
    ctx.font = '700 24px "Nunito", sans-serif';
    ctx.fillText('RABBIT EYE', 286, 104);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an iconic London Eye-style observation wheel beside the east edge of the parking lot,
 * complete with cantilevered A-frame, backstay tension cables, bicycle-wheel spokes,
 * 18 upright egg-shaped glass capsules, raised boarding deck, queue promenade, and night LEDs.
 */
export function buildLondonEyeWheel(
  parent: THREE.Object3D,
  colliders: CircleCollider[]
): LondonEyeController {
  const cx = LONDON_EYE_CENTER.x;
  const cz = LONDON_EYE_CENTER.z;
  const cy = getTerrainHeight(cx, cz);

  const root = new THREE.Group();
  root.position.set(cx, cy, cz);
  parent.add(root);

  // --- Materials ---
  const whiteSteelMat = new THREE.MeshStandardMaterial({
    color: '#f2f6fb',
    roughness: 0.34,
    metalness: 0.38,
  });
  const silverSteelMat = new THREE.MeshStandardMaterial({
    color: '#cdd6e0',
    roughness: 0.28,
    metalness: 0.62,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: '#aeb8c4',
    roughness: 0.32,
    metalness: 0.72,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: '#d9d4cb',
    roughness: 0.88,
    metalness: 0.04,
  });
  const plazaStoneMat = new THREE.MeshStandardMaterial({
    color: '#e6dfd3',
    roughness: 0.86,
    metalness: 0.02,
  });
  const deckWoodMat = new THREE.MeshStandardMaterial({
    color: '#b8885c',
    roughness: 0.82,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#3c4654',
    roughness: 0.45,
    metalness: 0.55,
  });
  const railGlassMat = new THREE.MeshStandardMaterial({
    color: '#c9e8ff',
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const capsuleGlassMat = new THREE.MeshStandardMaterial({
    color: '#dff3ff',
    roughness: 0.08,
    metalness: 0.16,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const capsuleFloorMat = new THREE.MeshStandardMaterial({
    color: '#f5ead8',
    roughness: 0.72,
  });
  const capsuleBenchMat = new THREE.MeshStandardMaterial({
    color: '#c99363',
    roughness: 0.75,
  });
  const capsuleInteriorLightMat = new THREE.MeshStandardMaterial({
    color: '#fff6db',
    emissive: '#ffcf70',
    emissiveIntensity: 0.15,
    roughness: 0.25,
  });
  const rimLedMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#a875ff',
    emissiveIntensity: 0.12,
    roughness: 0.2,
  });
  const hubLedMat = new THREE.MeshStandardMaterial({
    color: '#fff5fb',
    emissive: '#ff70c8',
    emissiveIntensity: 0.18,
    roughness: 0.2,
  });
  const queueMarkerMat = new THREE.MeshStandardMaterial({
    color: '#fff4d4',
    emissive: '#ffcf6e',
    emissiveIntensity: 0.18,
    roughness: 0.4,
  });
  const velvetRopeMat = new THREE.MeshStandardMaterial({
    color: '#c93c52',
    roughness: 0.7,
  });

  // --- 1. Thick Architectural Stone Plinth Foundation & Walkway Connecting to Parking Lot ---
  const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(20.4, 1.05, 14.8), concreteMat);
  plazaSlab.position.set(-0.4, -0.34, 0.2);
  plazaSlab.receiveShadow = true;
  plazaSlab.castShadow = true;
  root.add(plazaSlab);

  // Dressed stone top paving layer on the thick plinth
  const plazaTop = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.16, 14.4), plazaStoneMat);
  plazaTop.position.set(-0.4, 0.14, 0.2);
  plazaTop.receiveShadow = true;
  root.add(plazaTop);

  // Connecting thick stone walkway bridging west edge of plaza to the parking lot east curb (aligned with entrance arch!)
  const connectorWalk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 4.6), plazaStoneMat);
  connectorWalk.position.set(-11.4, -0.2, -4.8);
  connectorWalk.receiveShadow = true;
  root.add(connectorWalk);

  // --- 2. Solid Thick Boarding Deck & Stairs ---
  const deckW = DECK_W;
  const deckD = DECK_D;
  const deckZ = DECK_Z; // Directly in front of the bottom capsule without overhanging under the wheel plane
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(deckW, DECK_Y + 0.4, deckD), concreteMat);
  deckBase.position.set(0, (DECK_Y - 0.4) * 0.5, deckZ);
  deckBase.castShadow = true;
  deckBase.receiveShadow = true;
  root.add(deckBase);

  const deckTop = new THREE.Mesh(
    new THREE.BoxGeometry(deckW + 0.22, 0.14, deckD + 0.22),
    deckWoodMat
  );
  deckTop.position.set(0, DECK_Y + 0.05, deckZ);
  deckTop.receiveShadow = true;
  root.add(deckTop);

  // Wide gentle steps on the West side (facing the parking lot — main queue approach!)
  const stepCount = 5;
  const stairWidth = 3.2;
  const stairRun = 2.6;
  for (let i = 0; i < stepCount; i++) {
    const frac = (i + 1) / stepCount;
    const stepH = DECK_Y * frac;
    const stepDepth = stairRun / stepCount;
    const stepX = -deckW * 0.5 - (stepCount - i - 0.5) * stepDepth;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(stepDepth + 0.04, stepH, stairWidth),
      i % 2 === 0 ? concreteMat : plazaStoneMat
    );
    step.position.set(stepX, stepH * 0.5, deckZ);
    step.receiveShadow = true;
    root.add(step);
  }

  // Secondary steps on the North side (facing ring road)
  for (let i = 0; i < stepCount; i++) {
    const frac = (i + 1) / stepCount;
    const stepH = DECK_Y * frac;
    const stepDepth = 2.2 / stepCount;
    const stepZ = deckZ - deckD * 0.5 - (stepCount - i - 0.5) * stepDepth;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, stepH, stepDepth + 0.04),
      i % 2 === 0 ? concreteMat : plazaStoneMat
    );
    step.position.set(0, stepH * 0.5, stepZ);
    step.receiveShadow = true;
    root.add(step);
  }

  // Safety glass railings along the East and North-wing deck edges (leaving center North & West stairs open, and South boarding gate open)
  const addDeckRailing = (x: number, z: number, lenX: number, lenZ: number) => {
    const h = 0.85;
    const topRail = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.08, lenX), 0.07, Math.max(0.08, lenZ)),
      silverSteelMat
    );
    topRail.position.set(x, DECK_Y + h, z);
    root.add(topRail);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.04, lenX - 0.06), h - 0.14, Math.max(0.04, lenZ - 0.06)),
      railGlassMat
    );
    glass.position.set(x, DECK_Y + h * 0.5, z);
    root.add(glass);

    const postGeo = new THREE.CylinderGeometry(0.045, 0.045, h, 8);
    const p1 = new THREE.Mesh(postGeo, darkMetalMat);
    const p2 = new THREE.Mesh(postGeo, darkMetalMat);
    if (lenX > lenZ) {
      p1.position.set(x - lenX * 0.5, DECK_Y + h * 0.5, z);
      p2.position.set(x + lenX * 0.5, DECK_Y + h * 0.5, z);
    } else {
      p1.position.set(x, DECK_Y + h * 0.5, z - lenZ * 0.5);
      p2.position.set(x, DECK_Y + h * 0.5, z + lenZ * 0.5);
    }
    root.add(p1, p2);
  };
  addDeckRailing(deckW * 0.5 - 0.08, deckZ, 0.08, deckD - 0.2);
  addDeckRailing(-deckW * 0.34, deckZ - deckD * 0.5 + 0.08, 2.7, 0.08);
  addDeckRailing(deckW * 0.34, deckZ - deckD * 0.5 + 0.08, 2.7, 0.08);
  // Boarding gate side wings on South edge of deck (open center 2.8m gap right under 6 o'clock capsule!)
  addDeckRailing(-3.1, deckZ + deckD * 0.5 - 0.08, 3.0, 0.08);
  addDeckRailing(3.1, deckZ + deckD * 0.5 - 0.08, 3.0, 0.08);

  // Entrance Arch Sign placed directly at the front center (North, facing straight toward the village & ring road!)
  const archX = 0;
  const archZ = -6.75;
  const archGroup = new THREE.Group();
  archGroup.position.set(archX, 0.18, archZ);
  archGroup.rotation.y = 0; // Faces straight North (-Z) & South (+Z)
  root.add(archGroup);

  const archPostGeo = new THREE.CylinderGeometry(0.12, 0.15, 3.55, 10);
  const archPlinthGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.36, 10);
  for (const sx of [-1.75, 1.75]) {
    const plinth = new THREE.Mesh(archPlinthGeo, concreteMat);
    plinth.position.set(sx, 0.18, 0);
    archGroup.add(plinth);

    const post = new THREE.Mesh(archPostGeo, whiteSteelMat);
    post.position.set(sx, 1.775, 0);
    post.castShadow = true;
    archGroup.add(post);
  }
  const signTex = createEntranceSignTexture();
  const signFaceMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.42 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(3.75, 1.05, 0.16), [
    darkMetalMat,
    darkMetalMat,
    darkMetalMat,
    darkMetalMat,
    signFaceMat,
    signFaceMat,
  ]);
  signBoard.position.set(0, 3.55, 0);
  signBoard.castShadow = true;
  archGroup.add(signBoard);

  // Decorative marquee bulbs on top of the sign board
  const bulbGeo = new THREE.SphereGeometry(0.08, 8, 6);
  for (let i = -4; i <= 4; i++) {
    const bulb = new THREE.Mesh(bulbGeo, capsuleInteriorLightMat);
    bulb.position.set(i * 0.42, 4.14, 0);
    archGroup.add(bulb);
  }

  // --- 3. Iconic Cantilevered A-Frame Support & Backstay Cables (South side) ---
  const hubLocal = new THREE.Vector3(0, HUB_HEIGHT, WHEEL_Z_OFFSET);
  const aApex = new THREE.Vector3(0, HUB_HEIGHT + 0.15, WHEEL_Z_OFFSET + 2.05);
  const leftFoot = new THREE.Vector3(-6.9, 0.8, WHEEL_Z_OFFSET + 4.4);
  const rightFoot = new THREE.Vector3(6.9, 0.8, WHEEL_Z_OFFSET + 4.4);

  // Heavy sculptural concrete piers for the A-frame feet (thick & grounded into foundation)
  for (const foot of [leftFoot, rightFoot]) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.65, 2.2, 12), concreteMat);
    pier.position.set(foot.x, 0.85, foot.z);
    pier.castShadow = true;
    pier.receiveShadow = true;
    root.add(pier);
    colliders.push({ x: cx + foot.x, z: cz + foot.z, radius: 1.65, height: 2.2 });
  }

  // Twin massive white steel A-frame legs
  const leftLeg = createTubeBetween(leftFoot, aApex, 0.48, 0.66, whiteSteelMat, 14);
  const rightLeg = createTubeBetween(rightFoot, aApex, 0.48, 0.66, whiteSteelMat, 14);
  leftLeg.castShadow = true;
  rightLeg.castShadow = true;
  root.add(leftLeg, rightLeg);

  // Horizontal mid-brace connecting the two A-frame legs
  const midLeft = new THREE.Vector3().lerpVectors(leftFoot, aApex, 0.46);
  const midRight = new THREE.Vector3().lerpVectors(rightFoot, aApex, 0.46);
  const crossBrace = createTubeBetween(midLeft, midRight, 0.24, 0.24, whiteSteelMat, 10);
  crossBrace.castShadow = true;
  root.add(crossBrace);

  // Diagonal tension backstay cables anchored behind the A-frame (iconic London Eye silhouette!)
  const leftAnchor = new THREE.Vector3(-4.2, 0.55, WHEEL_Z_OFFSET + 7.6);
  const rightAnchor = new THREE.Vector3(4.2, 0.55, WHEEL_Z_OFFSET + 7.6);
  for (const anchor of [leftAnchor, rightAnchor]) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.45, 2.0), concreteMat);
    block.position.set(anchor.x, 0.55, anchor.z);
    block.castShadow = true;
    block.receiveShadow = true;
    root.add(block);
    colliders.push({ x: cx + anchor.x, z: cz + anchor.z, radius: 1.2, height: 1.4 });

    const cable = createTubeBetween(
      anchor,
      new THREE.Vector3(anchor.x * 0.08, aApex.y - 0.1, aApex.z + 0.1),
      0.065,
      0.065,
      cableMat,
      8
    );
    root.add(cable);
  }

  // Central cantilevered spindle protruding forward from A-frame apex to the wheel hub
  const spindle = createTubeBetween(
    new THREE.Vector3(0, HUB_HEIGHT, WHEEL_Z_OFFSET + 2.35),
    new THREE.Vector3(0, HUB_HEIGHT, WHEEL_Z_OFFSET - 0.95),
    0.72,
    0.85,
    whiteSteelMat,
    18
  );
  spindle.castShadow = true;
  root.add(spindle);

  // Sleek front hub cap & glowing LED ring
  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.18, 0.42, 20), silverSteelMat);
  hubCap.rotation.x = Math.PI / 2;
  hubCap.position.set(0, HUB_HEIGHT, WHEEL_Z_OFFSET - 0.95);
  root.add(hubCap);

  const hubLedRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.09, 10, 28), hubLedMat);
  hubLedRing.position.set(0, HUB_HEIGHT, WHEEL_Z_OFFSET - 1.15);
  root.add(hubLedRing);

  // --- 4. Rotating Wheel Assembly (Double Rim + Truss Lattice + 36 Tension Spokes + 18 Capsules) ---
  const wheelGroup = new THREE.Group();
  wheelGroup.userData.dynamicMatrix = true;
  wheelGroup.position.copy(hubLocal);
  root.add(wheelGroup);

  // Outer & Inner steel rims (front & back pair for authentic London Eye depth)
  const outerRimRadius = WHEEL_RADIUS;
  const innerRimRadius = WHEEL_RADIUS - 0.92;
  const rimDepth = 0.72;

  for (const dz of [-rimDepth * 0.5, rimDepth * 0.5]) {
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(outerRimRadius, 0.16, 10, 72),
      whiteSteelMat
    );
    outerRing.position.z = dz;
    wheelGroup.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(innerRimRadius, 0.12, 8, 72),
      whiteSteelMat
    );
    innerRing.position.z = dz;
    wheelGroup.add(innerRing);
  }

  // Glowing LED ring right on the front face of the outer rim
  const rimLedRing = new THREE.Mesh(
    new THREE.TorusGeometry(outerRimRadius, 0.085, 8, 72),
    rimLedMat
  );
  rimLedRing.position.z = -rimDepth * 0.5 - 0.12;
  wheelGroup.add(rimLedRing);

  // Truss struts & 36 tensioned bicycle-wheel spokes (using InstancedMesh for crisp performance!)
  const spokeCount = 36;
  const spokeGeo = new THREE.CylinderGeometry(0.032, 0.032, innerRimRadius - 1.0, 6);
  const spokeInst = new THREE.InstancedMesh(spokeGeo, cableMat, spokeCount * 2);
  const trussGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.25, 6);
  const trussInst = new THREE.InstancedMesh(trussGeo, whiteSteelMat, spokeCount * 2);
  const ledNodeGeo = new THREE.SphereGeometry(0.14, 8, 6);
  const ledNodeInst = new THREE.InstancedMesh(ledNodeGeo, rimLedMat, spokeCount);

  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyScale = new THREE.Vector3(1, 1, 1);
  const upAxis = new THREE.Vector3(0, 1, 0);
  const tmpDir = new THREE.Vector3();

  let spokeIdx = 0;
  let trussIdx = 0;
  for (let i = 0; i < spokeCount; i++) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const nextAng = ((i + 0.5) / spokeCount) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    // Front & back radial bicycle spokes
    for (const side of [-1, 1]) {
      const p0 = new THREE.Vector3(cosA * 1.05, sinA * 1.05, side * 0.52);
      const p1 = new THREE.Vector3(cosA * innerRimRadius, sinA * innerRimRadius, side * rimDepth * 0.5);
      tmpDir.subVectors(p1, p0);
      const len = tmpDir.length();
      dummyPos.copy(p0).add(p1).multiplyScalar(0.5);
      dummyQuat.setFromUnitVectors(upAxis, tmpDir.normalize());
      dummyScale.set(1, len / (innerRimRadius - 1.0), 1);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      spokeInst.setMatrixAt(spokeIdx++, dummyMat);
    }

    // Diagonal truss struts between inner and outer rim
    const pInner = new THREE.Vector3(cosA * innerRimRadius, sinA * innerRimRadius, 0);
    const pOuter1 = new THREE.Vector3(
      Math.cos(nextAng) * outerRimRadius,
      Math.sin(nextAng) * outerRimRadius,
      0
    );
    const pOuter0 = new THREE.Vector3(cosA * outerRimRadius, sinA * outerRimRadius, 0);

    for (const target of [pOuter0, pOuter1]) {
      tmpDir.subVectors(target, pInner);
      const len = tmpDir.length();
      dummyPos.copy(pInner).add(target).multiplyScalar(0.5);
      dummyQuat.setFromUnitVectors(upAxis, tmpDir.normalize());
      dummyScale.set(1, len / 1.25, 1);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      trussInst.setMatrixAt(trussIdx++, dummyMat);
    }

    // Rim LED node
    dummyPos.set(cosA * outerRimRadius, sinA * outerRimRadius, -rimDepth * 0.5 - 0.14);
    dummyQuat.identity();
    dummyScale.set(1, 1, 1);
    dummyMat.compose(dummyPos, dummyQuat, dummyScale);
    ledNodeInst.setMatrixAt(i, dummyMat);
  }
  spokeInst.instanceMatrix.needsUpdate = true;
  trussInst.instanceMatrix.needsUpdate = true;
  ledNodeInst.instanceMatrix.needsUpdate = true;
  wheelGroup.add(spokeInst, trussInst, ledNodeInst);

  // --- 5. 18 Spacious Open-Air Panoramic Observation Pods (merged + instanced: 486 draw calls -> 8!) ---
  const capsules: LondonEyeCapsule[] = [];
  const podWidth = 2.9;
  const podDepth = 2.5;
  const floorY = -1.7;
  const benchTopY = -1.16;
  const canopyY = 1.96;
  const skirtY = floorY + 0.24;
  const glassY = floorY + 0.74;
  const railY = floorY + 1.03;
  const benchZ = 0.42;

  const mergeParts = (parts: Array<{ geo: THREE.BufferGeometry; mat4: THREE.Matrix4 }>): THREE.BufferGeometry => {
    const baked = parts.map(({ geo, mat4 }) => {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.applyMatrix4(mat4);
      return g;
    });
    const merged = mergeGeometries(baked, false);
    for (const g of baked) g.dispose();
    if (!merged) {
      throw new Error('Failed to merge LondonEyeWheel capsule geometries');
    }
    return merged;
  };
  const makeTransform = (
    px: number,
    py: number,
    pz: number,
    rx = 0,
    ry = 0,
    rz = 0
  ): THREE.Matrix4 => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
    m.compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(1, 1, 1));
    return m;
  };

  const podFloorGeo = new THREE.BoxGeometry(podWidth - 0.16, 0.16, podDepth - 0.16);
  podFloorGeo.translate(0, floorY, 0);

  const podTubFrontBackGeo = new THREE.BoxGeometry(podWidth, 0.48, 0.12);
  const podTubSideGeo = new THREE.BoxGeometry(0.12, 0.48, podDepth);
  const podGlassFrontGeo = new THREE.BoxGeometry(podWidth - 0.24, 0.54, 0.05);
  const podGlassSideGeo = new THREE.BoxGeometry(0.05, 0.54, podDepth - 0.24);
  const podRailFrontGeo = new THREE.BoxGeometry(podWidth + 0.04, 0.08, 0.09);
  const podRailSideGeo = new THREE.BoxGeometry(0.09, 0.08, podDepth + 0.04);
  const podCornerPostGeo = new THREE.CylinderGeometry(0.055, 0.06, 1.06, 8);
  const podOuterRingGeo = new THREE.TorusGeometry(POD_RING_RADIUS, 0.09, 10, 36);
  const podSaddleGeo = new THREE.BoxGeometry(0.46, 0.34, rimDepth + 0.28);
  const podCanopyBarGeo = new THREE.CylinderGeometry(0.075, 0.075, podWidth + 0.08, 10);
  const podLampGeo = new THREE.SphereGeometry(0.12, 8, 6);
  podLampGeo.translate(0, canopyY - 0.14, 0);
  const benchSeatGeo = new THREE.BoxGeometry(2.3, 0.16, 0.66);
  const benchBackGeo = new THREE.BoxGeometry(2.3, 0.6, 0.14);
  const benchBaseGeo = new THREE.BoxGeometry(2.1, 0.4, 0.54);
  benchBaseGeo.translate(0, floorY + 0.26, benchZ);

  const axleLen = Math.abs(POD_RING_RADIUS - 0.45 - podWidth * 0.5);
  const axleGeo = new THREE.CylinderGeometry(0.06, 0.06, axleLen, 8);

  const mergedWhiteSteelGeo = mergeParts([
    { geo: podOuterRingGeo, mat4: makeTransform(0, 0, -rimDepth * 0.5) },
    { geo: podOuterRingGeo, mat4: makeTransform(0, 0, rimDepth * 0.5) },
    { geo: podTubFrontBackGeo, mat4: makeTransform(0, skirtY, -podDepth * 0.5) },
    { geo: podTubFrontBackGeo, mat4: makeTransform(0, skirtY, podDepth * 0.5) },
    { geo: podTubSideGeo, mat4: makeTransform(-podWidth * 0.5, skirtY, 0) },
    { geo: podTubSideGeo, mat4: makeTransform(podWidth * 0.5, skirtY, 0) },
    { geo: podCornerPostGeo, mat4: makeTransform(-podWidth * 0.5, floorY + 0.53, -podDepth * 0.5) },
    { geo: podCornerPostGeo, mat4: makeTransform(-podWidth * 0.5, floorY + 0.53, podDepth * 0.5) },
    { geo: podCornerPostGeo, mat4: makeTransform(podWidth * 0.5, floorY + 0.53, -podDepth * 0.5) },
    { geo: podCornerPostGeo, mat4: makeTransform(podWidth * 0.5, floorY + 0.53, podDepth * 0.5) },
    { geo: podCanopyBarGeo, mat4: makeTransform(0, canopyY, 0, 0, 0, Math.PI / 2) },
  ]);
  const mergedSilverGeo = mergeParts([
    { geo: podRailFrontGeo, mat4: makeTransform(0, railY, -podDepth * 0.5) },
    { geo: podRailFrontGeo, mat4: makeTransform(0, railY, podDepth * 0.5) },
    { geo: podRailSideGeo, mat4: makeTransform(-podWidth * 0.5, railY, 0) },
    { geo: podRailSideGeo, mat4: makeTransform(podWidth * 0.5, railY, 0) },
    { geo: axleGeo, mat4: makeTransform(-(podWidth * 0.5 + axleLen * 0.5), floorY + 0.2, 0, 0, 0, Math.PI / 2) },
    { geo: axleGeo, mat4: makeTransform(podWidth * 0.5 + axleLen * 0.5, floorY + 0.2, 0, 0, 0, Math.PI / 2) },
  ]);
  const mergedGlassGeo = mergeParts([
    { geo: podGlassFrontGeo, mat4: makeTransform(0, glassY, -podDepth * 0.5) },
    { geo: podGlassFrontGeo, mat4: makeTransform(0, glassY, podDepth * 0.5) },
    { geo: podGlassSideGeo, mat4: makeTransform(-podWidth * 0.5, glassY, 0) },
    { geo: podGlassSideGeo, mat4: makeTransform(podWidth * 0.5, glassY, 0) },
  ]);
  const mergedCushionGeo = mergeParts([
    { geo: benchSeatGeo, mat4: makeTransform(0, benchTopY - 0.08, benchZ) },
    { geo: benchBackGeo, mat4: makeTransform(0, benchTopY + 0.27, benchZ + 0.3, 0.12, 0, 0) },
  ]);

  // Dispose temporary unmerged template geometries
  podTubFrontBackGeo.dispose();
  podTubSideGeo.dispose();
  podGlassFrontGeo.dispose();
  podGlassSideGeo.dispose();
  podRailFrontGeo.dispose();
  podRailSideGeo.dispose();
  podCornerPostGeo.dispose();
  podOuterRingGeo.dispose();
  podCanopyBarGeo.dispose();
  benchSeatGeo.dispose();
  benchBackGeo.dispose();
  axleGeo.dispose();

  const podCushionMat = new THREE.MeshStandardMaterial({
    color: '#e8c49a',
    roughness: 0.78,
  });

  const saddleInst = new THREE.InstancedMesh(podSaddleGeo, silverSteelMat, CAPSULE_COUNT);
  const podWhiteInst = new THREE.InstancedMesh(mergedWhiteSteelGeo, whiteSteelMat, CAPSULE_COUNT);
  const podFloorInst = new THREE.InstancedMesh(podFloorGeo, capsuleFloorMat, CAPSULE_COUNT);
  const podSilverInst = new THREE.InstancedMesh(mergedSilverGeo, silverSteelMat, CAPSULE_COUNT);
  const podGlassInst = new THREE.InstancedMesh(mergedGlassGeo, capsuleGlassMat, CAPSULE_COUNT);
  const podLampInst = new THREE.InstancedMesh(podLampGeo, capsuleInteriorLightMat, CAPSULE_COUNT);
  const podBenchBaseInst = new THREE.InstancedMesh(benchBaseGeo, capsuleBenchMat, CAPSULE_COUNT);
  const podCushionInst = new THREE.InstancedMesh(mergedCushionGeo, podCushionMat, CAPSULE_COUNT);
  const podAllInsts = [
    podWhiteInst,
    podFloorInst,
    podSilverInst,
    podGlassInst,
    podLampInst,
    podBenchBaseInst,
    podCushionInst,
  ];
  const podDetailInsts = [podSilverInst, podGlassInst, podBenchBaseInst, podCushionInst];
  for (const inst of podAllInsts) {
    inst.frustumCulled = false;
  }
  saddleInst.frustumCulled = false;
  wheelGroup.add(saddleInst, ...podAllInsts);

  const podMat4 = new THREE.Matrix4();
  const podPos = new THREE.Vector3();
  const podQuat = new THREE.Quaternion();
  const podScale = new THREE.Vector3(1, 1, 1);
  const podZAxis = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < CAPSULE_COUNT; i++) {
    // Start capsule 0 right at the bottom (-PI/2) so there's always a pod ready at the gate!
    const baseAngle = -Math.PI / 2 + (i / CAPSULE_COUNT) * Math.PI * 2;
    const cosA = Math.cos(baseAngle);
    const sinA = Math.sin(baseAngle);

    // Compact white steel saddle clamp welding the circular pod ring directly onto the twin outer rims!
    podPos.set(cosA * (outerRimRadius + 0.12), sinA * (outerRimRadius + 0.12), 0);
    podQuat.setFromAxisAngle(podZAxis, baseAngle + Math.PI / 2);
    podMat4.compose(podPos, podQuat, podScale);
    saddleInst.setMatrixAt(i, podMat4);

    // Lightweight anchor group holding the 2 seat Object3Ds (visual meshes are instanced above!)
    const podGroup = new THREE.Group();
    podGroup.position.set(
      cosA * CAPSULE_ORBIT_RADIUS,
      sinA * CAPSULE_ORBIT_RADIUS,
      0
    );
    wheelGroup.add(podGroup);

    // 2 forward-facing seat anchors on the bench (facing North -Z toward the open panoramic front & village!)
    const seat0 = new THREE.Object3D();
    seat0.position.set(-0.6, benchTopY, benchZ - 0.04);
    seat0.rotation.y = Math.PI;
    podGroup.add(seat0);

    const seat1 = new THREE.Object3D();
    seat1.position.set(0.6, benchTopY, benchZ - 0.04);
    seat1.rotation.y = Math.PI;
    podGroup.add(seat1);

    capsules.push({
      index: i,
      baseAngle,
      group: podGroup,
      seats: [seat0, seat1],
    });
  }
  saddleInst.instanceMatrix.needsUpdate = true;

  // --- 6. Queue Path Markers & Velvet Stanchions (from West parking lot through Entrance Arch onto the boarding deck!) ---
  const plazaTopY = PLAZA_TOP_Y + 0.02;
  const deckTopY = DECK_TOP_Y + 0.01;
  const queueLocalWaypoints: Array<[number, number, number]> = [
    [0.0, deckTopY, deckZ + 1.15], // 0: Right at the boarding gate!
    [-1.4, deckTopY, deckZ + 0.45], // 1: On boarding deck
    [-2.8, deckTopY, deckZ + 0.15], // 2: On boarding deck
    [-4.2, deckTopY, deckZ], // 3: West edge of deck
    [-5.6, (deckTopY + plazaTopY) * 0.5, deckZ], // 4: Mid stairs
    [-7.0, plazaTopY, deckZ], // 5: Bottom of stairs
    [-8.2, plazaTopY, deckZ - 0.8], // 6: Curving north toward Entrance Arch
    [-9.0, plazaTopY, deckZ - 2.0], // 7: Promenade
    [-9.6, plazaTopY, -4.8], // 8: Just inside Entrance Arch
    [-10.8, plazaTopY, -4.8], // 9: Right under Entrance Arch!
    [-11.8, 0.16, -4.8], // 10: Connector walkway toward parking lot
    [-8.3, plazaTopY, -6.2], // 11
    [-6.9, plazaTopY, -6.3], // 12
    [-5.5, plazaTopY, -6.3], // 13
    [-4.1, plazaTopY, -6.3], // 14
    [-2.7, plazaTopY, -6.3], // 15
    [-1.3, plazaTopY, -6.3], // 16
    [0.1, plazaTopY, -6.3], // 17
  ];

  const queueSpots: THREE.Vector3[] = queueLocalWaypoints.map(([lx, ly, lz]) => {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 12), queueMarkerMat);
    dot.position.set(lx, ly - 0.01, lz);
    root.add(dot);
    return new THREE.Vector3(cx + lx, cy + ly, cz + lz);
  });

  // Cute velvet-rope stanchions flanking the lower queue promenade
  const stanchionPostGeo = new THREE.CylinderGeometry(0.045, 0.075, 0.78, 8);
  const stanchionPositions: Array<[number, number]> = [
    [-7.6, deckZ + 1.15],
    [-9.1, deckZ + 0.55],
    [-10.1, -2.9],
  ];
  for (let i = 0; i < stanchionPositions.length; i++) {
    const [sx, sz] = stanchionPositions[i];
    const post = new THREE.Mesh(stanchionPostGeo, silverSteelMat);
    post.position.set(sx, plazaTopY + 0.36, sz);
    root.add(post);
    if (i > 0) {
      const [px, pz] = stanchionPositions[i - 1];
      const rope = createTubeBetween(
        new THREE.Vector3(px, plazaTopY + 0.62, pz),
        new THREE.Vector3(sx, plazaTopY + 0.62, sz),
        0.025,
        0.025,
        velvetRopeMat,
        6
      );
      root.add(rope);
    }
  }

  // Light collider for the wheel hub/deck back edge so vehicles don't clip through the back piers
  colliders.push({ x: cx - 4.6, z: cz + deckZ + deckD * 0.5, radius: 0.7, height: 1.5 });
  colliders.push({ x: cx + 4.6, z: cz + deckZ + deckD * 0.5, radius: 0.7, height: 1.5 });

  // --- World-space anchors ---
  const center = new THREE.Vector3(cx, cy, cz + WHEEL_Z_OFFSET);
  const hubWorldPos = new THREE.Vector3(cx, cy + HUB_HEIGHT, cz + WHEEL_Z_OFFSET);
  const boardingSpot = new THREE.Vector3(cx, cy + DECK_TOP_Y, cz + deckZ + 1.1);
  const exitSpot = new THREE.Vector3(cx + 2.2, cy + DECK_TOP_Y, cz + deckZ - 0.35);

  // Pooled warm 4-point cabin fill lights (front, back, left-foot, right-foot) placed ONLY on occupied pods at night
  // so seated rabbits' faces and all sides of their feet are evenly illuminated from every viewing angle!
  const MAX_OCCUPIED_POD_LIGHT_SLOTS = 3;
  const occupiedPodLightRigs: Array<[THREE.PointLight, THREE.PointLight, THREE.PointLight, THREE.PointLight]> = [];
  for (let i = 0; i < MAX_OCCUPIED_POD_LIGHT_SLOTS; i++) {
    const makePodLight = () => {
      const l = new THREE.PointLight('#ffe8b8', 0, 6.8, 1.15);
      l.userData.dynamicMatrix = true;
      l.visible = false;
      return l;
    };
    const frontLight = makePodLight();
    const backLight = makePodLight();
    const leftFootLight = makePodLight();
    const rightFootLight = makePodLight();
    root.add(frontLight, backLight, leftFootLight, rightFootLight);
    occupiedPodLightRigs.push([frontLight, backLight, leftFootLight, rightFootLight]);
  }
  const activeOccupiedCapsules: number[] = [];
  const tmpLightWorldPos = new THREE.Vector3();

  // --- Runtime Animation State ---
  let wheelAngle = 0;
  let speedMode: FerrisSpeedMode = 'normal';
  let currentAngularSpeed = SPEED_NORMAL;
  let boardingBoost = false;

  const nightPalette = [
    new THREE.Color('#b070ff'), // London Eye iconic royal purple
    new THREE.Color('#ff5ea8'), // Vibrant rose magenta
    new THREE.Color('#47d4ff'), // Thames electric cyan
    new THREE.Color('#ffbe55'), // Warm celebratory gold
  ];
  const blendedLedColor = new THREE.Color();

  const updateCapsuleUpright = () => {
    wheelGroup.rotation.z = wheelAngle;
    podQuat.setFromAxisAngle(podZAxis, -wheelAngle);
    for (let i = 0; i < capsules.length; i++) {
      const cap = capsules[i];
      cap.group.rotation.z = -wheelAngle;
      podMat4.compose(cap.group.position, podQuat, podScale);
      for (let j = 0; j < podAllInsts.length; j++) {
        podAllInsts[j].setMatrixAt(i, podMat4);
      }
    }
    for (let j = 0; j < podAllInsts.length; j++) {
      podAllInsts[j].instanceMatrix.needsUpdate = true;
    }
  };
  updateCapsuleUpright();
  freezeStaticMatrices(root);

  const getCapsuleWorldAngle = (capsuleIndex: number): number => {
    const cap = capsules[capsuleIndex];
    if (!cap) return -Math.PI / 2;
    return normalizeAngle(cap.baseAngle + wheelAngle);
  };

  const getBottomAngleDiff = (capsuleIndex: number): number => {
    const ang = getCapsuleWorldAngle(capsuleIndex);
    return Math.abs(normalizeAngle(ang - -Math.PI / 2));
  };

  return {
    center,
    hubWorldPos,
    boardingSpot,
    exitSpot,
    queueSpots,
    capsules,
    radius: WHEEL_RADIUS,
    getSpeedMode: () => speedMode,
    setSpeedMode: (mode: FerrisSpeedMode) => {
      speedMode = mode;
    },
    cycleSpeedMode: () => {
      if (speedMode === 'normal') speedMode = 'fast';
      else if (speedMode === 'fast') speedMode = 'turbo';
      else if (speedMode === 'turbo') speedMode = 'paused';
      else speedMode = 'normal';
      return speedMode;
    },
    setBoardingBoost: (active: boolean) => {
      boardingBoost = active;
    },
    getWheelAngle: () => wheelAngle,
    getAngularSpeed: () => currentAngularSpeed,
    getCapsuleWorldAngle,
    getCapsuleHeight: (capsuleIndex: number) => {
      const ang = getCapsuleWorldAngle(capsuleIndex);
      const localY = HUB_HEIGHT + Math.sin(ang) * CAPSULE_ORBIT_RADIUS - 1.7;
      return Math.max(0, localY);
    },
    isCapsuleAtBoardingGate: (capsuleIndex: number, toleranceRad = 0.2) => {
      return getBottomAngleDiff(capsuleIndex) <= toleranceRad;
    },
    findBoardingCapsule: (predicate, toleranceRad = 0.22) => {
      let bestIdx = -1;
      let bestDiff = toleranceRad;
      for (let i = 0; i < capsules.length; i++) {
        if (!predicate(i)) continue;
        const diff = getBottomAngleDiff(i);
        if (diff <= bestDiff) {
          bestDiff = diff;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    findClosestBottomCapsule: (predicate) => {
      let bestIdx = -1;
      let bestDiff = Infinity;
      for (let i = 0; i < capsules.length; i++) {
        if (!predicate(i)) continue;
        const diff = getBottomAngleDiff(i);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestIdx = i;
        }
      }
      return bestIdx;
    },
    updateMatrixWorld: () => {
      root.updateMatrixWorld(true);
    },
    setDetailVisible: (visible: boolean) => {
      for (let i = 0; i < podDetailInsts.length; i++) {
        podDetailInsts[i].visible = visible;
      }
    },
    setOccupiedCapsules: (capsuleIndices: readonly number[]) => {
      activeOccupiedCapsules.length = 0;
      const limit = Math.min(capsuleIndices.length, MAX_OCCUPIED_POD_LIGHT_SLOTS);
      for (let i = 0; i < limit; i++) {
        activeOccupiedCapsules.push(capsuleIndices[i]);
      }
    },
    update: (dt: number, elapsed: number, lampFactor: number) => {
      const modeSpeed =
        speedMode === 'paused'
          ? 0
          : speedMode === 'turbo'
            ? SPEED_TURBO
            : speedMode === 'fast'
              ? SPEED_FAST
              : SPEED_NORMAL;
      const targetSpeed = boardingBoost ? Math.max(SPEED_BOARDING_BOOST, Math.min(modeSpeed, SPEED_FAST)) : modeSpeed;

      currentAngularSpeed += (targetSpeed - currentAngularSpeed) * (1 - Math.exp(-3.2 * dt));
      wheelAngle = (wheelAngle + currentAngularSpeed * dt) % (Math.PI * 2);
      updateCapsuleUpright();

      // Gorgeous London Eye night illumination cycling
      const lf = THREE.MathUtils.clamp(lampFactor, 0, 1);
      if (lf > 0.04) {
        const cycle = (elapsed * 0.12) % nightPalette.length;
        const i0 = Math.floor(cycle);
        const i1 = (i0 + 1) % nightPalette.length;
        const frac = cycle - i0;
        blendedLedColor.copy(nightPalette[i0]).lerp(nightPalette[i1], frac);
        rimLedMat.emissive.copy(blendedLedColor);
        rimLedMat.emissiveIntensity = 0.2 + lf * 1.45;

        hubLedMat.emissive.copy(nightPalette[(i0 + 1) % nightPalette.length]);
        hubLedMat.emissiveIntensity = 0.25 + lf * 1.6;

        capsuleInteriorLightMat.emissiveIntensity = 0.2 + lf * 1.25;
        queueMarkerMat.emissiveIntensity = 0.15 + lf * 0.8;
      } else {
        rimLedMat.emissiveIntensity = 0.08;
        hubLedMat.emissiveIntensity = 0.12;
        capsuleInteriorLightMat.emissiveIntensity = 0.12;
        queueMarkerMat.emissiveIntensity = 0.12;
      }

      // Position warm 4-point cabin fill PointLights (front, back, left-foot, right-foot) on occupied pods at night
      // so seated rabbits' faces and both sides of their feet are evenly illuminated from every angle!
      const showPodLights = lf > 0.04 && activeOccupiedCapsules.length > 0;
      for (let i = 0; i < occupiedPodLightRigs.length; i++) {
        const [frontLight, backLight, leftFootLight, rightFootLight] = occupiedPodLightRigs[i];
        if (showPodLights && i < activeOccupiedCapsules.length) {
          const cap = capsules[activeOccupiedCapsules[i]];
          if (cap) {
            const ang = cap.baseAngle + wheelAngle;
            const px = Math.cos(ang) * CAPSULE_ORBIT_RADIUS;
            const pyCenter = HUB_HEIGHT + Math.sin(ang) * CAPSULE_ORBIT_RADIUS;
            const pyFace = pyCenter - 0.35;
            const pyFoot = pyCenter - 1.05;

            tmpLightWorldPos.set(px, pyFace, WHEEL_Z_OFFSET - 1.35);
            frontLight.position.copy(tmpLightWorldPos);
            frontLight.intensity = lf * 11.2;
            frontLight.visible = true;

            tmpLightWorldPos.set(px, pyFace, WHEEL_Z_OFFSET + 1.35);
            backLight.position.copy(tmpLightWorldPos);
            backLight.intensity = lf * 11.2;
            backLight.visible = true;

            tmpLightWorldPos.set(px - 1.45, pyFoot, WHEEL_Z_OFFSET + 0.15);
            leftFootLight.position.copy(tmpLightWorldPos);
            leftFootLight.intensity = lf * 9.6;
            leftFootLight.visible = true;

            tmpLightWorldPos.set(px + 1.45, pyFoot, WHEEL_Z_OFFSET + 0.15);
            rightFootLight.position.copy(tmpLightWorldPos);
            rightFootLight.intensity = lf * 9.6;
            rightFootLight.visible = true;
            continue;
          }
        }
        frontLight.intensity = 0;
        frontLight.visible = false;
        backLight.intensity = 0;
        backLight.visible = false;
        leftFootLight.intensity = 0;
        leftFootLight.visible = false;
        rightFootLight.intensity = 0;
        rightFootLight.visible = false;
      }
    },
  };
}
