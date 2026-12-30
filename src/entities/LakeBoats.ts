import * as THREE from 'three';
import { IS_MOBILE } from '../config/performance';
import { t } from '../i18n/translations';
import { pickLine } from '../utils/random';
import type { CircleCollider } from '../world/CottageVillage';
import type { RabbitActor } from './rabbitFamily';
import {
  BIG_LAKE_CENTER as lake,
  LAKE_DOCK,
  POND_CENTER,
  RIVER_SAMPLES,
  WATER_SURFACE_Y,
  getNavigableWaterSignedDistance,
  getTerrainHeight,
  isUnderRiverBridge,
} from '../world/terrain';

const wood = new THREE.MeshStandardMaterial({ color: '#ae7046' });
const cream = new THREE.MeshStandardMaterial({ color: '#fff1ce', side: THREE.DoubleSide });
const sprayWhiteMat = new THREE.MeshBasicMaterial({
  color: '#ffffff',
  transparent: true,
  opacity: 0.86,
  depthWrite: false,
});
const sprayAquaMat = new THREE.MeshBasicMaterial({
  color: '#d8f8ff',
  transparent: true,
  opacity: 0.72,
  depthWrite: false,
});
const sphere = new THREE.SphereGeometry(1, 14, 10);
const dropGeo = new THREE.SphereGeometry(1, 7, 6);
const wakeGeo = new THREE.CircleGeometry(1, 10);
wakeGeo.rotateX(-Math.PI / 2);
const cube = new THREE.BoxGeometry();

const BOARD_RADIUS = 3.2;
const MISPLACED_THRESHOLD = 2.2;

export interface BoatUnit {
  readonly id: 'lake-main' | 'pond' | 'lake-visitor';
  readonly root: THREE.Group;
  readonly stroke: (dt: number, time: number, power: number, boostLevel?: number, turn?: number) => number;
  readonly setTandem: (enabled: boolean) => void;
  readonly homePos: THREE.Vector3;
  readonly homeYaw: number;
  readonly visitorRoute?: THREE.CatmullRomCurve3;
  returner?: RabbitActor;
  returnerRowing: boolean;
}

function part(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number
) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function makeBoat(color: string) {
  const root = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide });
  // Tapered hull with a contrasting gunwale and a recessed wooden floor.
  for (const [y, width, length, bottom, top, mat] of [
    [-0.12, 0.52, 1.12, 0.68, 1, paint],
    [0.24, 0.55, 1.16, 0.97, 1, cream],
  ] as const) {
    const h = y < 0 ? 0.36 : 0.075;
    const geo = new THREE.CylinderGeometry(top, bottom, h, 24, 1, true);
    part(root, geo, mat, 0, y + h / 2, 0, width, 1, length);
  }
  part(root, new THREE.CylinderGeometry(1, 1, 0.05, 24), wood, 0, 0.06, 0, 0.47, 1, 1.02);
  for (const [z, w] of [
    [-0.58, 0.86],
    [0, 1.02],
    [0.54, 0.86],
  ] as const) {
    part(root, cube, wood, 0, 0.29, z, w, 0.08, 0.28);
  }
  const buildOarPair = (xDist: number, zPos: number, shaftLen: number, bladeX: number) =>
    [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * xDist, 0.36, zPos);
      root.add(pivot);
      part(pivot, cube, wood, side * 0.15, 0, 0, shaftLen, 0.05, 0.05);
      part(pivot, sphere, paint, side * bladeX, 0, 0, 0.27, 0.05, 0.12);
      return pivot;
    });

  // Solo center oars (default) + tandem front/rear oar pairs when two rabbits row together
  const soloOars = buildOarPair(0.51, 0.06, 1.04, 0.73);
  const tandemFrontOars = buildOarPair(0.45, 0.58, 0.94, 0.66);
  const tandemRearOars = buildOarPair(0.45, -0.44, 0.94, 0.66);
  for (const oar of [...tandemFrontOars, ...tandemRearOars]) {
    oar.visible = false;
  }

  let isTandem = false;
  function setTandem(enabled: boolean) {
    if (isTandem === enabled) return;
    isTandem = enabled;
    for (const oar of soloOars) oar.visible = !enabled;
    for (const oar of tandemFrontOars) oar.visible = enabled;
    for (const oar of tandemRearOars) oar.visible = enabled;
  }

  // Sculpted bilateral bow-wave spray curtains (兩邊起水花) that fan out dramatically on turbo rowing
  const sideSprays = [-1, 1].map((side) => {
    const wing = new THREE.Group();
    wing.position.set(side * 0.49, 0.05, 0.34);
    wing.visible = false;
    root.add(wing);
    const puffs: THREE.Mesh[] = [];
    const specs = [
      { x: 0.16, y: 0.15, z: 0.12, sx: 0.19, sy: 0.24, sz: 0.32, mat: sprayWhiteMat },
      { x: 0.34, y: 0.28, z: -0.12, sx: 0.24, sy: 0.34, sz: 0.44, mat: sprayAquaMat },
      { x: 0.46, y: 0.18, z: -0.44, sx: 0.22, sy: 0.26, sz: 0.46, mat: sprayWhiteMat },
    ];
    for (const sp of specs) {
      const m = part(wing, sphere, sp.mat, side * sp.x, sp.y, sp.z, sp.sx, sp.sy, sp.sz);
      m.rotation.z = -side * 0.45;
      m.rotation.y = side * 0.34;
      puffs.push(m);
    }
    return { wing, puffs, side };
  });

  let phase = 0;
  function stroke(dt: number, time: number, power: number, boostLevel = 0, turn = 0) {
    const b = THREE.MathUtils.clamp(boostLevel, 0, 1);
    // "摩打手" turbo rowing: oar stroke frequency ramps up over 6x faster!
    const strokeFreq = 4.5 + b * 24.5;
    phase += dt * Math.max(power, b * 0.9) * strokeFreq;

    // Gentle bobbing when idle/rowing; planing lift + energetic hull chop when turbo-rowing
    const waveBob = Math.sin(time * 2 + root.position.x) * 0.026 * (1 - b * 0.45);
    const paddleChop = b > 0.02 ? Math.sin(phase * 2) * 0.016 * b : 0;
    const planingLift = b * 0.085;
    root.position.y = WATER_SURFACE_Y + waveBob + planingLift + paddleChop;

    // Nose lifts up (negative rotation.x pitches +Z bow upward) & hull banks into turns
    const targetPitch = -b * 0.145;
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, targetPitch, 8, dt);

    const idleRoll = Math.sin(time * 1.7) * 0.022;
    const turnBank = -turn * b * 0.19;
    const chopRoll = b > 0.02 ? Math.cos(phase) * 0.024 * b : 0;
    root.rotation.z = THREE.MathUtils.damp(root.rotation.z, idleRoll + turnBank + chopRoll, 9, dt);

    // Oars churn furiously in sync with the rabbit's turbo "摩打手"!
    const pull = Math.sin(phase);
    const sweepAmp = (isTandem ? 0.5 : 0.63) + b * (isTandem ? 0.16 : 0.25);
    const dipAmp = 0.24 + b * 0.12;
    const activeOarSets = isTandem ? [tandemFrontOars, tandemRearOars] : [soloOars];
    for (const oarSet of activeOarSets) {
      oarSet.forEach((oar, i) => {
        const side = i ? 1 : -1;
        oar.rotation.y = side * pull * sweepAmp;
        oar.rotation.z = -side * (0.33 + Math.cos(phase) * dipAmp);
      });
    }

    // Animate bilateral side spray wings
    const showSpray = b > 0.06;
    for (const s of sideSprays) {
      s.wing.visible = showSpray;
      if (!showSpray) continue;
      const pulse = 0.88 + Math.sin(time * 24 + s.side * 1.7) * 0.16;
      const turnBoost = 1 + (s.side * turn > 0 ? 0.22 : -0.08) * Math.abs(turn);
      const scale = (0.35 + b * 0.95) * pulse * turnBoost;
      s.wing.scale.set(scale, scale * (0.85 + b * 0.35), scale * (0.9 + b * 0.3));
      for (let idx = 0; idx < s.puffs.length; idx++) {
        const flutter = 0.86 + Math.sin(time * 30 + idx * 2.1 + s.side) * 0.2;
        s.puffs[idx].scale.y = (idx === 1 ? 0.34 : 0.25) * flutter;
      }
    }

    return pull;
  }
  return { root, stroke, setTandem };
}

function createBoatUnit(
  id: BoatUnit['id'],
  color: string,
  homePos: THREE.Vector3,
  homeYaw: number,
  visitorRoute?: THREE.CatmullRomCurve3
): BoatUnit {
  const boat = makeBoat(color);
  boat.root.position.copy(homePos);
  boat.root.rotation.y = homeYaw;
  return {
    id,
    ...boat,
    homePos,
    homeYaw,
    visitorRoute,
    returner: undefined,
    returnerRowing: false,
  };
}

export function seatActorInBoat(
  actor: RabbitActor,
  boat: THREE.Group,
  pull: number,
  dt: number,
  elapsed: number,
  boostLevel = 0,
  localZ = 0
) {
  const doll = actor.doll;
  const yaw = boat.rotation.y;
  const fwdX = Math.sin(yaw);
  const fwdZ = Math.cos(yaw);
  doll.root.position.set(
    boat.position.x + fwdX * localZ,
    boat.position.y + 0.33 - doll.getSeatedRootOffset() - Math.sin(boat.rotation.x) * localZ,
    boat.position.z + fwdZ * localZ
  );
  doll.root.rotation.y = yaw;
  doll.root.rotation.x = boat.rotation.x * 0.75;
  doll.root.rotation.z = boat.rotation.z * 0.75;
  doll.updateAnimation({
    dt,
    elapsed,
    speed: 0,
    maxSpeed: 4.5,
    verticalVelocity: 0,
    isGrounded: true,
    justLanded: false,
    sitting: true,
    rowingPull: pull,
    rowingBoost: boostLevel,
  });
}

function isOnLakeDock(x: number, z: number): boolean {
  const minZ = Math.min(LAKE_DOCK.bankZ, LAKE_DOCK.tipZ);
  const maxZ = Math.max(LAKE_DOCK.bankZ, LAKE_DOCK.tipZ);
  return Math.abs(x - LAKE_DOCK.x) <= 1.05 && z >= minZ && z <= maxZ;
}

function isBlockedByCollider(x: number, z: number, colliders?: readonly CircleCollider[]): boolean {
  if (!colliders) return false;
  for (const c of colliders) {
    const r = c.radius + 0.34;
    const dx = x - c.x;
    const dz = z - c.z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

/**
 * Picks a clean landing spot directly beside the boat (preferring dock / dry bank / shallower side).
 */
export function computeSideDisembarkSpot(
  boat: THREE.Group,
  colliders?: readonly CircleCollider[]
): { x: number; y: number; z: number; yaw: number } {
  const bx = boat.position.x;
  const bz = boat.position.z;
  const yaw = boat.rotation.y;
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);

  let best: { x: number; y: number; z: number; yaw: number; score: number } | null = null;
  const candidates: Array<[number, number]> = [
    [1.35, 0],
    [-1.35, 0],
    [1.85, 0],
    [-1.85, 0],
    [1.35, 0.5],
    [-1.35, 0.5],
    [1.35, -0.5],
    [-1.35, -0.5],
    [0, -1.55],
    [0, 1.55],
  ];

  for (const [sideDist, fwdDist] of candidates) {
    const cx = bx + rx * sideDist + fx * fwdDist;
    const cz = bz + rz * sideDist + fz * fwdDist;
    if (isBlockedByCollider(cx, cz, colliders)) continue;

    const onDock = isOnLakeDock(cx, cz);
    const waterSigned = getNavigableWaterSignedDistance(cx, cz);
    const distPenalty = Math.hypot(sideDist, fwdDist) * 0.15;
    const score = (onDock ? 12 : waterSigned) - distPenalty;

    if (!best || score > best.score) {
      const groundY = getTerrainHeight(cx, cz);
      best = {
        x: cx,
        y: onDock ? LAKE_DOCK.y : Math.max(groundY, WATER_SURFACE_Y),
        z: cz,
        yaw: Math.atan2(cx - bx, cz - bz),
        score,
      };
    }
  }

  if (best) {
    return { x: best.x, y: best.y, z: best.z, yaw: best.yaw };
  }

  const fallbackX = bx + rx * 1.35;
  const fallbackZ = bz + rz * 1.35;
  return {
    x: fallbackX,
    y: Math.max(getTerrainHeight(fallbackX, fallbackZ), WATER_SURFACE_Y),
    z: fallbackZ,
    yaw: Math.atan2(rx, rz),
  };
}

// Approach along the scenic SE footpath from the Ring Road past Aurora Igloos onto the South pier.
const dockPath: ReadonlyArray<[number, number]> = [
  [30.5, 34.5],
  [42.0, 44.0],
  [55.2, 55.2],
  [66.8, 43.4],
  [70.0, 36.8],
  [71.0, 30.8],
  [74.8, 25.2],
  [LAKE_DOCK.x, LAKE_DOCK.bankZ + 0.8],
  [LAKE_DOCK.x, LAKE_DOCK.tipZ + 1.1],
];

// Dry grassy bank spot on the south-west shore of the Village Pond, right beside the golden pond boat.
const POND_BOARD_SPOT: readonly [number, number] = [POND_CENTER.x - 1.85, POND_CENTER.z + 3.65];

// Favorite buddy pairs that occasionally love teaming up to row together (any two free bunnies can also pair up!)
const FAVORITE_ROW_PARTNERS: Readonly<Record<string, readonly string[]>> = {
  bride: ['groom'],
  groom: ['bride'],
  heartie: ['peachy', 'barnaby'],
  peachy: ['heartie', 'clover'],
  barnaby: ['clover', 'heartie'],
  clover: ['barnaby', 'peachy'],
  ribbonWhite: ['ribbonBrown'],
  ribbonBrown: ['ribbonWhite'],
  plum: ['maple'],
  maple: ['plum'],
  bluebell: ['willow'],
  willow: ['bluebell'],
};

const MAX_CONCURRENT_NPC_TRIPS = 2;
const DUO_TRIP_CHANCE = 0.55;
const POND_RIVER_TRIP_CHANCE = 0.55;
const TANDEM_FRONT_SEAT_Z = 0.52;
const TANDEM_REAR_SEAT_Z = -0.56;

interface TripRider {
  actor: RabbitActor;
  path: Array<[number, number]>;
  waypoint: number;
  boarded: boolean;
  seatZ: number;
}

interface VisitorTrip {
  boat: BoatUnit;
  riders: TripRider[];
  route: THREE.CatmullRomCurve3;
  duration: number;
  usesRiver: boolean;
  phase: 'boarding' | 'rowing' | 'disembarking';
  progress: number;
  timeout: number;
  waitPartnerTimer: number;
  blockedWaitTimer: number;
  chatterTimer: number;
  pendingReplyTimer: number;
  pendingReplyActor: RabbitActor | null;
  pendingReplyLine: string;
  boostTimer: number;
  boostCooldown: number;
  boostLevel: number;
  bridgeSpokeCooldown: number;
  waitedSpoke: boolean;
}

function buildApproachPath(boatId: BoatUnit['id'], pos: THREE.Vector3): Array<[number, number]> {
  if (boatId === 'pond') {
    const pts: Array<[number, number]> = [];
    // If starting north-east of the pond, skirt cleanly around the shoreline so bunnies don't wade through the pond.
    const dx = pos.x - POND_CENTER.x;
    const dz = pos.z - POND_CENTER.z;
    if (dx > -0.6 && dz < 2.2) {
      if (dx > 1.8) {
        pts.push([POND_CENTER.x + 2.8, POND_CENTER.z + 4.1]);
      } else {
        pts.push([POND_CENTER.x - 4.4, POND_CENTER.z + 0.6]);
      }
    }
    pts.push([POND_BOARD_SPOT[0], POND_BOARD_SPOT[1]]);
    return pts;
  }

  // Big Lake boats: join dockPath at the nearest forward waypoint so lakeside bunnies don't backtrack!
  let bestIdx = 0;
  let bestDistSq = Infinity;
  const maxEntryIdx = dockPath.length - 2; // Never skip the bank entrance onto the wooden pier
  for (let i = 0; i <= maxEntryIdx; i++) {
    const [wx, wz] = dockPath[i];
    const dSq = (pos.x - wx) * (pos.x - wx) + (pos.z - wz) * (pos.z - wz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }
  return dockPath.slice(bestIdx).map(([x, z]) => [x, z]);
}

function buildPondLoopRoute(pondHome: THREE.Vector3): THREE.CatmullRomCurve3 {
  const lap: Array<[number, number]> = [
    [POND_CENTER.x + 1.15, POND_CENTER.z + 1.25],
    [POND_CENTER.x + 1.75, POND_CENTER.z - 0.15],
    [POND_CENTER.x + 0.95, POND_CENTER.z - 1.45],
    [POND_CENTER.x + 0.15, POND_CENTER.z - 0.75],
    [POND_CENTER.x - 0.55, POND_CENTER.z + 0.25],
  ];
  const pts: THREE.Vector3[] = [pondHome.clone()];
  for (let loop = 0; loop < 2; loop++) {
    for (const [x, z] of lap) {
      pts.push(new THREE.Vector3(x, WATER_SURFACE_Y, z));
    }
    if (loop === 0) {
      pts.push(pondHome.clone());
    }
  }
  pts.push(pondHome.clone());
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
}

function buildPondRiverLakeRoute(pondHome: THREE.Vector3): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [pondHome.clone()];
  const step = 4;
  // Downstream along the winding river from the Village Pond under the Ring Road bridge into the Big Lake
  for (let i = 0; i < RIVER_SAMPLES.length; i += step) {
    const s = RIVER_SAMPLES[i];
    pts.push(new THREE.Vector3(s.x, WATER_SURFACE_Y, s.z));
  }
  const lastRiver = RIVER_SAMPLES[RIVER_SAMPLES.length - 1];
  pts.push(new THREE.Vector3(lastRiver.x, WATER_SURFACE_Y, lastRiver.z));

  // Scenic turnaround loop inside the Big Lake (well clear of the South Dock)
  for (const [ox, oz] of [
    [-7.2, -1.2],
    [-2.0, -5.2],
    [5.2, -3.5],
    [4.5, 2.2],
    [-2.8, 3.5],
  ] as const) {
    pts.push(new THREE.Vector3(lake.x + ox, WATER_SURFACE_Y, lake.z + oz));
  }

  // Upstream return along the river under the bridge back to the Village Pond
  for (let i = RIVER_SAMPLES.length - 1; i >= 0; i -= step) {
    const s = RIVER_SAMPLES[i];
    pts.push(new THREE.Vector3(s.x, WATER_SURFACE_Y, s.z));
  }
  pts.push(pondHome.clone());
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
}

interface SplashParticle {
  active: boolean;
  age: number;
  life: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
}

interface WakeParticle {
  active: boolean;
  age: number;
  life: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  startSize: number;
  endSize: number;
}

const MAX_SPLASH_PARTICLES = IS_MOBILE ? 60 : 108;
const MAX_WAKE_PARTICLES = IS_MOBILE ? 40 : 72;

export class LakeBoats {
  readonly root = new THREE.Group();
  readonly boats: readonly BoatUnit[];
  private readonly visitorBoat: BoatUnit;
  private readonly pondLoopRoute: THREE.CatmullRomCurve3;
  private readonly pondRiverLakeRoute: THREE.CatmullRomCurve3;
  private readonly trips: VisitorTrip[] = [];
  private rider?: RabbitActor;
  private riderBoat?: BoatUnit;
  private speed = 0;
  private boostLevel = 0;

  // Lightweight instanced water splash droplets & expanding V-wake foam trail
  private readonly splashMesh: THREE.InstancedMesh;
  private readonly splashParticles: SplashParticle[] = [];
  private splashCursor = 0;
  private splashEmitAcc = 0;

  private readonly wakeMesh: THREE.InstancedMesh;
  private readonly wakeParticles: WakeParticle[] = [];
  private wakeCursor = 0;
  private wakeEmitAcc = 0;

  private readonly fxDummy = new THREE.Object3D();

  constructor() {
    const lakeMainHome = new THREE.Vector3(LAKE_DOCK.x, WATER_SURFACE_Y, LAKE_DOCK.tipZ - 1.45);
    // Moved one boat from the Big Lake to the Village Pond (near the viewing pier & river mouth).
    const pondHome = new THREE.Vector3(POND_CENTER.x - 0.65, WATER_SURFACE_Y, POND_CENTER.z + 0.95);
    const visitorStart = new THREE.Vector3(LAKE_DOCK.x + 2.4, WATER_SURFACE_Y, LAKE_DOCK.tipZ + 1.1);

    const lakeMainRoute = new THREE.CatmullRomCurve3(
      [
        lakeMainHome.clone(),
        ...[
          [-5.5, 2.8],
          [-9.0, -0.8],
          [-6.0, -5.5],
          [1.5, -6.2],
          [8.4, -2.6],
          [6.5, 3.2],
          [1.2, 3.2],
        ].map(([x, z]) => new THREE.Vector3(lake.x + x, WATER_SURFACE_Y, lake.z + z)),
        lakeMainHome.clone(),
      ],
      false,
      'centripetal',
      0.5
    );

    const visitorRoute = new THREE.CatmullRomCurve3(
      [
        visitorStart.clone(),
        ...[
          [4.5, 3.5],
          [8.0, -0.5],
          [5.0, -5.0],
          [-2.0, -5.5],
          [-7.5, -2.0],
          [-7.0, 2.5],
          [-1.0, 3.4],
          [2.4, 4.0],
        ].map(([x, z]) => new THREE.Vector3(lake.x + x, WATER_SURFACE_Y, lake.z + z)),
        visitorStart.clone(),
      ],
      false,
      'centripetal',
      0.5
    );

    this.pondLoopRoute = buildPondLoopRoute(pondHome);
    this.pondRiverLakeRoute = buildPondRiverLakeRoute(pondHome);

    const lakeMain = createBoatUnit('lake-main', '#459eaa', lakeMainHome, Math.PI, lakeMainRoute);
    const pondBoat = createBoatUnit('pond', '#ecb447', pondHome, 1.0, this.pondLoopRoute);
    this.visitorBoat = createBoatUnit('lake-visitor', '#e98478', visitorStart, Math.PI, visitorRoute);

    this.boats = [lakeMain, pondBoat, this.visitorBoat];
    this.root.add(...this.boats.map((b) => b.root));

    // Splash droplets InstancedMesh
    const splashMat = new THREE.MeshBasicMaterial({
      color: '#f2fdff',
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    this.splashMesh = new THREE.InstancedMesh(dropGeo, splashMat, MAX_SPLASH_PARTICLES);
    this.splashMesh.frustumCulled = false;
    this.fxDummy.scale.set(0, 0, 0);
    this.fxDummy.updateMatrix();
    for (let i = 0; i < MAX_SPLASH_PARTICLES; i++) {
      this.splashParticles.push({
        active: false,
        age: 0,
        life: 0.4,
        x: 0,
        y: -10,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        size: 0.1,
      });
      this.splashMesh.setMatrixAt(i, this.fxDummy.matrix);
    }
    this.splashMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.splashMesh);

    // V-wake foam trail InstancedMesh
    const wakeMat = new THREE.MeshBasicMaterial({
      color: '#f7feff',
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    this.wakeMesh = new THREE.InstancedMesh(wakeGeo, wakeMat, MAX_WAKE_PARTICLES);
    this.wakeMesh.frustumCulled = false;
    for (let i = 0; i < MAX_WAKE_PARTICLES; i++) {
      this.wakeParticles.push({
        active: false,
        age: 0,
        life: 0.8,
        x: 0,
        z: 0,
        vx: 0,
        vz: 0,
        yaw: 0,
        startSize: 0.2,
        endSize: 0.6,
      });
      this.wakeMesh.setMatrixAt(i, this.fxDummy.matrix);
    }
    this.wakeMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.wakeMesh);
  }

  get rowing() {
    return !!this.rider;
  }

  get activeBoat(): BoatUnit | undefined {
    return this.riderBoat;
  }

  /** 0..1 intensity of the outboard motor boost (for procedural motor + spray audio). */
  get motorIntensity(): number {
    return this.rider ? this.boostLevel : 0;
  }

  /** 0..1 normalized boat speed. */
  get speedNorm(): number {
    return this.rider ? Math.min(1, Math.abs(this.speed) / 10.2) : 0;
  }

  /** True while the player's boat is underneath the Ring Road stone bridge. */
  get underBridge(): boolean {
    if (!this.riderBoat) return false;
    const b = this.riderBoat.root;
    const dx = Math.sin(b.rotation.y);
    const dz = Math.cos(b.rotation.y);
    return [-0.85, 0, 0.85].some((offset) =>
      isUnderRiverBridge(b.position.x + dx * offset, b.position.z + dz * offset)
    );
  }

  getBoatById(id: BoatUnit['id']): BoatUnit | undefined {
    return this.boats.find((b) => b.id === id);
  }

  private findTripByBoat(boat: BoatUnit): VisitorTrip | undefined {
    return this.trips.find((tr) => tr.boat === boat);
  }

  private isOccupiedByVisitor(boat: BoatUnit): boolean {
    return this.trips.some((tr) => tr.boat === boat && tr.phase !== 'disembarking');
  }

  private hasBoardedVisitor(boat: BoatUnit): boolean {
    const tr = this.findTripByBoat(boat);
    if (!tr) return false;
    return tr.phase === 'rowing' || (tr.phase === 'boarding' && tr.riders.some((r) => r.boarded));
  }

  private isBoardable(boat: BoatUnit): boolean {
    if (this.riderBoat === boat) return false;
    if (this.hasBoardedVisitor(boat)) return false;
    if (boat.returnerRowing) return false;
    return true;
  }

  findNearestBoardableBoat(p: THREE.Vector3): BoatUnit | null {
    let best: BoatUnit | null = null;
    let bestDistSq = BOARD_RADIUS * BOARD_RADIUS;
    for (const boat of this.boats) {
      if (!this.isBoardable(boat)) continue;
      const dx = p.x - boat.root.position.x;
      const dz = p.z - boat.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        best = boat;
      }
    }
    return best;
  }

  /** True when the actor is standing beside any unoccupied boat (no dock required). */
  canBoardNear(p: THREE.Vector3): boolean {
    return this.findNearestBoardableBoat(p) !== null;
  }

  board(actor: RabbitActor): boolean {
    const boat = this.findNearestBoardableBoat(actor.doll.root.position);
    if (!boat) return false;
    // If NPC rabbits were walking toward this boat but hadn't stepped aboard yet, cancel gracefully on land.
    const pendingTrip = this.findTripByBoat(boat);
    if (pendingTrip && pendingTrip.phase === 'boarding' && !pendingTrip.riders.some((r) => r.boarded)) {
      this.cancelTrip(pendingTrip, false);
    }
    boat.setTandem(false);
    this.rider = actor;
    this.riderBoat = boat;
    this.speed = 0;
    this.boostLevel = 0;
    actor.isOnBoatTrip = true;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    return true;
  }

  /** Jumps out directly beside the boat; the boat stays wherever it was left. */
  leave(colliders?: readonly CircleCollider[]): void {
    if (!this.rider || !this.riderBoat) return;
    const spot = computeSideDisembarkSpot(this.riderBoat.root, colliders);
    this.rider.doll.root.position.set(spot.x, spot.y + 0.14, spot.z);
    this.rider.doll.root.rotation.set(0, spot.yaw, 0);
    this.rider.velocity.set(0, 0, 0);
    this.rider.verticalVelocity = 3.5;
    this.rider.isGrounded = false;
    this.rider.isOnBoatTrip = false;
    this.rider = undefined;
    this.riderBoat = undefined;
    this.speed = 0;
    this.boostLevel = 0;
  }

  private getAvailableBoatsForNpc(): BoatUnit[] {
    if (this.trips.length >= MAX_CONCURRENT_NPC_TRIPS) return [];
    return this.boats.filter((b) => {
      if (this.riderBoat === b) return false;
      if (b.returner) return false;
      if (this.findTripByBoat(b)) return false;
      return Math.hypot(b.root.position.x - b.homePos.x, b.root.position.z - b.homePos.z) < 1.6;
    });
  }

  get available(): boolean {
    return this.getAvailableBoatsForNpc().length > 0;
  }

  private launchTrip(boat: BoatUnit, rawActors: RabbitActor[]): boolean {
    if (rawActors.length === 0) return false;
    // Sort duo so the smaller bunny sits in front (+Z) and the larger bunny sits in back (-Z)
    const actors =
      rawActors.length >= 2
        ? [...rawActors]
            .slice(0, 2)
            .sort((a, b) => (a.doll.config.scale ?? 1) - (b.doll.config.scale ?? 1))
        : [rawActors[0]];
    const isDuo = actors.length >= 2;

    const riverBusy = this.trips.some((tr) => tr.usesRiver);
    let route: THREE.CatmullRomCurve3;
    let duration: number;
    let usesRiver = false;
    if (boat.id === 'pond') {
      if (!riverBusy && Math.random() < POND_RIVER_TRIP_CHANCE) {
        route = this.pondRiverLakeRoute;
        duration = isDuo ? 52 : 58;
        usesRiver = true;
      } else {
        route = this.pondLoopRoute;
        duration = isDuo ? 21 : 24;
      }
    } else if (boat.id === 'lake-main') {
      route = boat.visitorRoute!;
      duration = isDuo ? 23 : 26;
    } else {
      route = boat.visitorRoute!;
      duration = isDuo ? 21 : 24;
    }

    const riders: TripRider[] = actors.map((actor, idx) => {
      actor.isOnBoatTrip = true;
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
      return {
        actor,
        path: buildApproachPath(boat.id, actor.doll.root.position),
        waypoint: 0,
        boarded: false,
        seatZ: isDuo ? (idx === 0 ? TANDEM_FRONT_SEAT_Z : TANDEM_REAR_SEAT_Z) : 0,
      };
    });

    const boatLines = t().boat;
    let pendingReplyTimer = -1;
    let pendingReplyActor: RabbitActor | null = null;
    let pendingReplyLine = '';
    if (isDuo) {
      riders[0].actor.dialogueCloud.showTemporaryLine(pickLine(boatLines.npcDuoInviteLines), 3.6);
      pendingReplyTimer = 1.35;
      pendingReplyActor = riders[1].actor;
      pendingReplyLine = pickLine(boatLines.npcDuoJoinLines);
    } else {
      riders[0].actor.dialogueCloud.showTemporaryLine(pickLine(boatLines.npcSoloBoardLines), 3.4);
    }

    this.trips.push({
      boat,
      riders,
      route,
      duration,
      usesRiver,
      phase: 'boarding',
      progress: 0,
      timeout: boat.id === 'pond' ? 45 : 68,
      waitPartnerTimer: 0,
      blockedWaitTimer: 0,
      chatterTimer: 3.0 + Math.random() * 2.5,
      pendingReplyTimer,
      pendingReplyActor,
      pendingReplyLine,
      boostTimer: 0,
      boostCooldown: 6.5 + Math.random() * 6.5,
      boostLevel: 0,
      bridgeSpokeCooldown: 0,
      waitedSpoke: false,
    });
    return true;
  }

  invite(actor: RabbitActor) {
    const freeBoats = this.getAvailableBoatsForNpc();
    if (freeBoats.length === 0) return;
    const preferred = freeBoats.includes(this.visitorBoat) ? this.visitorBoat : freeBoats[0];
    this.launchTrip(preferred, [actor]);
  }

  /**
   * Picks an available boat (Village Pond or Big Lake) and 1 or 2 nearby free rabbits
   * so rabbits autonomously go rowing solo or together as a tandem pair!
   */
  inviteFromPool(pool: RabbitActor[]): boolean {
    if (pool.length === 0) return false;
    const freeBoats = this.getAvailableBoatsForNpc();
    if (freeBoats.length === 0) return false;

    const pondBoat = freeBoats.find((b) => b.id === 'pond');
    const lakeBoats = freeBoats.filter((b) => b.id !== 'pond');
    let chosenBoat: BoatUnit;
    if (pondBoat && lakeBoats.length > 0) {
      // Favor the central Village Pond boat slightly so players frequently spot village & river rowers
      chosenBoat = Math.random() < 0.56 ? pondBoat : lakeBoats[Math.floor(Math.random() * lakeBoats.length)];
    } else if (pondBoat) {
      chosenBoat = pondBoat;
    } else {
      chosenBoat = lakeBoats[Math.floor(Math.random() * lakeBoats.length)];
    }

    const anchorX = chosenBoat.id === 'pond' ? POND_BOARD_SPOT[0] : 74.8;
    const anchorZ = chosenBoat.id === 'pond' ? POND_BOARD_SPOT[1] : 25.2;
    const sorted = [...pool].sort((a, b) => {
      const da = Math.hypot(a.doll.root.position.x - anchorX, a.doll.root.position.z - anchorZ);
      const db = Math.hypot(b.doll.root.position.x - anchorX, b.doll.root.position.z - anchorZ);
      return da - db;
    });

    const firstWindow = Math.min(sorted.length, 6);
    const first = sorted[Math.floor(Math.random() * firstWindow)];
    const wantDuo = sorted.length >= 2 && Math.random() < DUO_TRIP_CHANCE;
    if (!wantDuo) {
      return this.launchTrip(chosenBoat, [first]);
    }

    const remaining = sorted.filter((r) => r !== first);
    const favIds = FAVORITE_ROW_PARTNERS[first.doll.config.id];
    const favBuddy =
      favIds && Math.random() < 0.62
        ? remaining.find((r) => {
            if (!favIds.includes(r.doll.config.id)) return false;
            const d = Math.hypot(r.doll.root.position.x - anchorX, r.doll.root.position.z - anchorZ);
            return d < 52;
          })
        : undefined;

    let second: RabbitActor;
    if (favBuddy) {
      second = favBuddy;
    } else {
      const byNearFirst = [...remaining].sort((a, b) => {
        const da =
          Math.hypot(a.doll.root.position.x - first.doll.root.position.x, a.doll.root.position.z - first.doll.root.position.z) +
          Math.hypot(a.doll.root.position.x - anchorX, a.doll.root.position.z - anchorZ) * 0.6;
        const db =
          Math.hypot(b.doll.root.position.x - first.doll.root.position.x, b.doll.root.position.z - first.doll.root.position.z) +
          Math.hypot(b.doll.root.position.x - anchorX, b.doll.root.position.z - anchorZ) * 0.6;
        return da - db;
      });
      const secondWindow = Math.min(byNearFirst.length, 5);
      second = byNearFirst[Math.floor(Math.random() * secondWindow)];
    }

    return this.launchTrip(chosenBoat, [first, second]);
  }

  private placeActorOnSafeShore(actor: RabbitActor, boat: BoatUnit, sideSlot = 0): void {
    const offset = sideSlot === 0 ? 0 : sideSlot * 0.42;
    if (boat.id === 'pond') {
      const px = POND_BOARD_SPOT[0] + offset;
      const pz = POND_BOARD_SPOT[1] + Math.abs(offset) * 0.25;
      actor.doll.root.position.set(px, getTerrainHeight(px, pz), pz);
      actor.doll.root.rotation.set(0, Math.atan2(POND_CENTER.x - px, POND_CENTER.z - pz) + Math.PI, 0);
    } else {
      const dx = LAKE_DOCK.x + offset * 0.75;
      const dz = LAKE_DOCK.tipZ + 1.1;
      actor.doll.root.position.set(dx, LAKE_DOCK.y, dz);
      actor.doll.root.rotation.set(0, 0, 0);
    }
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
  }

  private cancelTrip(trip: VisitorTrip, snapBoatHome: boolean): void {
    trip.boat.setTandem(false);
    for (let i = 0; i < trip.riders.length; i++) {
      const r = trip.riders[i];
      if (r.boarded && trip.phase !== 'disembarking') {
        const slot = trip.riders.length >= 2 ? (i === 0 ? -1 : 1) : 0;
        this.placeActorOnSafeShore(r.actor, trip.boat, slot);
      }
      r.actor.isOnBoatTrip = false;
      r.actor.velocity.set(0, 0, 0);
      r.actor.verticalVelocity = 0;
      r.actor.isGrounded = true;
    }
    if (snapBoatHome) {
      trip.boat.root.position.copy(trip.boat.homePos);
      trip.boat.root.rotation.y = trip.boat.homeYaw;
      trip.boat.root.rotation.x = 0;
      trip.boat.root.rotation.z = 0;
    }
    const idx = this.trips.indexOf(trip);
    if (idx >= 0) this.trips.splice(idx, 1);
  }

  private removeRiderFromTrip(trip: VisitorTrip, actor: RabbitActor): void {
    const rIdx = trip.riders.findIndex((r) => r.actor === actor);
    if (rIdx < 0) return;
    const rider = trip.riders[rIdx];
    if (rider.boarded && trip.phase !== 'disembarking') {
      this.placeActorOnSafeShore(actor, trip.boat, 0);
    }
    actor.isOnBoatTrip = false;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    if (trip.pendingReplyActor === actor) {
      trip.pendingReplyActor = null;
      trip.pendingReplyTimer = -1;
    }
    trip.riders.splice(rIdx, 1);

    if (trip.riders.length === 0) {
      const shouldSnapHome = trip.phase === 'rowing' || rider.boarded;
      this.cancelTrip(trip, shouldSnapHome);
      return;
    }

    // One partner left — smoothly continue as a solo trip!
    trip.boat.setTandem(false);
    trip.riders[0].seatZ = 0;
  }

  release(actor: RabbitActor) {
    for (let i = this.trips.length - 1; i >= 0; i--) {
      const trip = this.trips[i];
      if (trip.riders.some((r) => r.actor === actor)) {
        this.removeRiderFromTrip(trip, actor);
        return;
      }
    }
  }

  /** Returns all currently unoccupied, unclaimed boats left away from their home berth. */
  getMisplacedBoats(): BoatUnit[] {
    return this.boats.filter((b) => {
      if (this.riderBoat === b) return false;
      if (this.isOccupiedByVisitor(b)) return false;
      if (b.returner) return false;
      const dist = Math.hypot(b.root.position.x - b.homePos.x, b.root.position.z - b.homePos.z);
      return dist > MISPLACED_THRESHOLD;
    });
  }

  isBoatStillMisplacedForReturner(boat: BoatUnit, actor: RabbitActor): boolean {
    if (this.riderBoat === boat) return false;
    if (this.isOccupiedByVisitor(boat)) return false;
    if (boat.returner !== actor) return false;
    const dist = Math.hypot(boat.root.position.x - boat.homePos.x, boat.root.position.z - boat.homePos.z);
    return dist > 0.45;
  }

  claimForReturn(boat: BoatUnit, actor: RabbitActor): boolean {
    if (this.riderBoat === boat || this.isOccupiedByVisitor(boat) || boat.returner) return false;
    boat.setTandem(false);
    boat.returner = actor;
    boat.returnerRowing = false;
    return true;
  }

  setReturnerRowing(boat: BoatUnit, actor: RabbitActor, rowing: boolean): void {
    if (boat.returner !== actor) return;
    boat.returnerRowing = rowing;
  }

  releaseReturn(
    boat: BoatUnit,
    actor: RabbitActor,
    snapHome: boolean,
    colliders?: readonly CircleCollider[]
  ): void {
    if (boat.returner !== actor) return;
    const wasRowing = boat.returnerRowing;
    boat.returner = undefined;
    boat.returnerRowing = false;
    if (snapHome) {
      boat.root.position.copy(boat.homePos);
      boat.root.rotation.y = boat.homeYaw;
    }
    if (wasRowing) {
      const spot = computeSideDisembarkSpot(boat.root, colliders);
      actor.doll.root.position.set(spot.x, spot.y, spot.z);
      actor.doll.root.rotation.set(0, spot.yaw, 0);
      actor.velocity.set(0, 0, 0);
      actor.verticalVelocity = 0;
      actor.isGrounded = true;
    }
  }

  private isActorInterrupted(actor: RabbitActor): boolean {
    return (
      actor.isInDojoRaidEvent ||
      actor.indoorRoom !== null ||
      actor.isOnFerrisWheel ||
      actor.isOnHotAirBalloon ||
      actor.talkingToPlayer ||
      actor.giftingWithPlayer ||
      actor.giftReactionTimer > 0 ||
      actor.photoPoseActive ||
      actor.knockedDownTimer > 0 ||
      actor.isInStallEvent ||
      actor.isInCatwalkEvent ||
      actor.isInFounderPatrolEvent ||
      actor.isInBandShowEvent ||
      actor.isInLeungKickEvent ||
      actor.isInHomeGathering ||
      actor.isOnPicnic ||
      actor.isNpcDriving ||
      actor.isNpcBiking ||
      actor.isOnBus
    );
  }

  updateVisitors(dt: number, time: number, walk: (actor: RabbitActor, x: number, z: number) => void) {
    for (let tIdx = this.trips.length - 1; tIdx >= 0; tIdx--) {
      const trip = this.trips[tIdx];
      const { boat } = trip;

      // Deliver any scheduled banter reply between duo partners
      if (trip.pendingReplyTimer > 0 && trip.pendingReplyActor) {
        trip.pendingReplyTimer -= dt;
        if (trip.pendingReplyTimer <= 0) {
          if (trip.riders.some((r) => r.actor === trip.pendingReplyActor)) {
            trip.pendingReplyActor.dialogueCloud.showTemporaryLine(trip.pendingReplyLine, 3.6);
          }
          trip.pendingReplyActor = null;
          trip.pendingReplyTimer = -1;
        }
      }

      // Check for interrupted riders or player taking over the boat
      if (this.riderBoat === boat || boat.returner) {
        this.cancelTrip(trip, false);
        continue;
      }
      let tripRemoved = false;
      for (let i = trip.riders.length - 1; i >= 0; i--) {
        const rider = trip.riders[i];
        if (this.isActorInterrupted(rider.actor)) {
          this.removeRiderFromTrip(trip, rider.actor);
          if (!this.trips.includes(trip)) {
            tripRemoved = true;
            break;
          }
        }
      }
      if (tripRemoved) continue;

      if (trip.phase === 'boarding') {
        trip.timeout -= dt;
        if (trip.timeout <= 0) {
          this.cancelTrip(trip, true);
          continue;
        }

        let boardedCount = 0;
        for (const rider of trip.riders) {
          if (rider.boarded) {
            boardedCount++;
            continue;
          }
          const wp = rider.path[rider.waypoint];
          if (!wp) {
            rider.boarded = true;
            boardedCount++;
            continue;
          }
          const [wx, wz] = wp;
          const pos = rider.actor.doll.root.position;
          if (Math.hypot(pos.x - wx, pos.z - wz) > 0.52) {
            walk(rider.actor, wx, wz);
          } else {
            rider.waypoint++;
            if (rider.waypoint >= rider.path.length) {
              rider.boarded = true;
              boardedCount++;
            }
          }
        }

        // Keep any already-boarded bunny seated gently in the bobbing boat while waiting for their partner
        if (boardedCount > 0 && boardedCount < trip.riders.length) {
          trip.waitPartnerTimer += dt;
          const seatedRider = trip.riders.find((r) => r.boarded)!;
          const walkingRider = trip.riders.find((r) => !r.boarded)!;
          if (!trip.waitedSpoke && trip.waitPartnerTimer > 1.8) {
            const dist = seatedRider.actor.doll.root.position.distanceTo(walkingRider.actor.doll.root.position);
            if (dist > 3.0) {
              trip.waitedSpoke = true;
              seatedRider.actor.dialogueCloud.showTemporaryLine(pickLine(t().boat.npcDuoWaitLines), 3.4);
            }
          }
          // If the partner takes too long, head out solo so the waiting bunny doesn't wait forever
          if (trip.waitPartnerTimer > 20) {
            this.removeRiderFromTrip(trip, walkingRider.actor);
            if (!this.trips.includes(trip)) continue;
            boardedCount = trip.riders.filter((r) => r.boarded).length;
          } else {
            for (const rider of trip.riders) {
              if (rider.boarded) {
                seatActorInBoat(rider.actor, boat.root, 0, dt, time, 0, rider.seatZ);
              }
            }
          }
        }

        if (boardedCount === trip.riders.length && trip.riders.length > 0) {
          const isDuo = trip.riders.length >= 2;
          boat.setTandem(isDuo);
          if (!isDuo) {
            trip.riders[0].seatZ = 0;
          }
          trip.phase = 'rowing';
          trip.timeout = trip.duration + 30;
          trip.chatterTimer = 2.4 + Math.random() * 2.4;
          trip.boostCooldown = 6.0 + Math.random() * 6.0;
          for (const rider of trip.riders) {
            seatActorInBoat(rider.actor, boat.root, 0, dt, time, 0, rider.seatZ);
          }
        }
        continue;
      }

      if (trip.phase === 'rowing') {
        trip.timeout -= dt;
        if (trip.timeout <= 0) {
          this.cancelTrip(trip, true);
          continue;
        }

        const isDuo = trip.riders.length >= 2;

        // Playful mini-sprint bursts (especially lively when 2 bunnies row together!)
        if (trip.boostTimer > 0) {
          trip.boostTimer -= dt;
          if (trip.boostTimer < 0) trip.boostTimer = 0;
        } else {
          trip.boostCooldown -= dt;
          if (trip.boostCooldown <= 0 && trip.progress > 0.12 && trip.progress < 0.84) {
            if (Math.random() < (isDuo ? 0.58 : 0.25)) {
              trip.boostTimer = 2.3 + Math.random() * 1.1;
              if (isDuo) {
                const speaker = trip.riders[Math.floor(Math.random() * trip.riders.length)].actor;
                speaker.dialogueCloud.showTemporaryLine(pickLine(t().boat.npcDuoBoostLines), 3.2);
              }
            }
            trip.boostCooldown = 10.5 + Math.random() * 8.0;
          }
        }

        const targetBoost = trip.boostTimer > 0 ? (isDuo ? 0.44 : 0.3) : 0;
        trip.boostLevel = THREE.MathUtils.damp(trip.boostLevel, targetBoost, 5.5, dt);

        const speedMult = 1 + trip.boostLevel * 0.95;
        const next = Math.min(1, trip.progress + (dt * speedMult) / trip.duration);
        const point = trip.route.getPointAt(next);

        const blocked = this.boats.some((other) => {
          if (other === boat) return false;
          const otherPos = other.root.position;
          return point.distanceTo(otherPos) < 2.55 && point.distanceTo(otherPos) < boat.root.position.distanceTo(otherPos);
        });

        let wait = false;
        if (blocked && trip.blockedWaitTimer < 7.5) {
          wait = true;
          trip.blockedWaitTimer += dt;
        } else {
          trip.blockedWaitTimer = Math.max(0, trip.blockedWaitTimer - dt * 2);
          const prevX = boat.root.position.x;
          const prevZ = boat.root.position.z;
          trip.progress = next;
          boat.root.position.copy(point);
          const heading = trip.route.getTangentAt(next);
          const desiredYaw = Math.atan2(heading.x, heading.z);
          const yawDiff = Math.atan2(
            Math.sin(desiredYaw - boat.root.rotation.y),
            Math.cos(desiredYaw - boat.root.rotation.y)
          );
          boat.root.rotation.y += yawDiff * (1 - Math.exp(-8.5 * dt));

          const approxSpeed = dt > 1e-4 ? Math.hypot(point.x - prevX, point.z - prevZ) / dt : 0;
          this.emitBoatWaterFx(boat.root, dt, approxSpeed, trip.boostLevel);
        }

        const pull = boat.stroke(dt, time, wait ? 0 : 0.86, wait ? 0 : trip.boostLevel);
        for (const rider of trip.riders) {
          seatActorInBoat(
            rider.actor,
            boat.root,
            wait ? 0 : pull,
            dt,
            time,
            wait ? 0 : trip.boostLevel,
            rider.seatZ
          );
        }

        // Cute under-the-bridge shout when gliding through the Ring Road stone bridge!
        if (trip.bridgeSpokeCooldown > 0) {
          trip.bridgeSpokeCooldown -= dt;
        } else if (isUnderRiverBridge(boat.root.position.x, boat.root.position.z)) {
          trip.bridgeSpokeCooldown = 18;
          const speaker = trip.riders[0].actor;
          speaker.dialogueCloud.showTemporaryLine(pickLine(t().boat.npcBridgeLines), 3.4);
          trip.chatterTimer = Math.max(trip.chatterTimer, 4.5);
        }

        // Periodic solo / duo banter while out on the water
        trip.chatterTimer -= dt;
        if (trip.chatterTimer <= 0 && trip.progress < 0.92) {
          const boatLines = t().boat;
          if (isDuo) {
            const pair =
              boatLines.npcDuoRowPairs[Math.floor(Math.random() * boatLines.npcDuoRowPairs.length)];
            if (pair) {
              const [lineA, lineB] = pair;
              const firstIdx = Math.random() < 0.5 ? 0 : 1;
              const secondIdx = 1 - firstIdx;
              trip.riders[firstIdx].actor.dialogueCloud.showTemporaryLine(lineA, 3.6);
              trip.pendingReplyActor = trip.riders[secondIdx].actor;
              trip.pendingReplyLine = lineB;
              trip.pendingReplyTimer = 1.65;
            }
            trip.chatterTimer = 7.5 + Math.random() * 5.0;
          } else {
            trip.riders[0].actor.dialogueCloud.showTemporaryLine(pickLine(boatLines.npcSoloRowLines), 3.5);
            trip.chatterTimer = 7.0 + Math.random() * 5.0;
          }
        }

        // Finish route and disembark cleanly!
        if (trip.progress >= 1) {
          boat.root.position.copy(boat.homePos);
          boat.root.rotation.y = boat.homeYaw;
          boat.root.rotation.x = 0;
          boat.root.rotation.z = 0;
          boat.setTandem(false);

          const doneLines = isDuo ? t().boat.npcDuoDoneLines : t().boat.npcSoloDoneLines;
          trip.riders[0].actor.dialogueCloud.showTemporaryLine(pickLine(doneLines), 3.6);

          if (boat.id === 'pond') {
            for (let i = 0; i < trip.riders.length; i++) {
              const slot = trip.riders.length >= 2 ? (i === 0 ? -1 : 1) : 0;
              this.placeActorOnSafeShore(trip.riders[i].actor, boat, slot);
              trip.riders[i].actor.isOnBoatTrip = false;
            }
            this.trips.splice(tIdx, 1);
          } else {
            trip.phase = 'disembarking';
            trip.timeout = 18;
            for (let i = 0; i < trip.riders.length; i++) {
              const r = trip.riders[i];
              const slot = trip.riders.length >= 2 ? (i === 0 ? -1 : 1) : 0;
              this.placeActorOnSafeShore(r.actor, boat, slot);
              r.path = [[LAKE_DOCK.x + slot * 0.35, LAKE_DOCK.bankZ + 1.3]];
              r.waypoint = 0;
            }
          }
        }
        continue;
      }

      if (trip.phase === 'disembarking') {
        trip.timeout -= dt;
        if (trip.timeout <= 0) {
          this.cancelTrip(trip, false);
          continue;
        }
        for (let i = trip.riders.length - 1; i >= 0; i--) {
          const r = trip.riders[i];
          const wp = r.path[r.waypoint];
          if (!wp) {
            r.actor.isOnBoatTrip = false;
            trip.riders.splice(i, 1);
            continue;
          }
          const [wx, wz] = wp;
          const pos = r.actor.doll.root.position;
          if (Math.hypot(pos.x - wx, pos.z - wz) > 0.5) {
            walk(r.actor, wx, wz);
          } else {
            r.actor.isOnBoatTrip = false;
            trip.riders.splice(i, 1);
          }
        }
        if (trip.riders.length === 0) {
          this.trips.splice(tIdx, 1);
        }
      }
    }
  }

  private spawnSplash(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    life: number
  ): void {
    const p = this.splashParticles[this.splashCursor];
    this.splashCursor = (this.splashCursor + 1) % MAX_SPLASH_PARTICLES;
    p.active = true;
    p.age = 0;
    p.life = life;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.size = size;
  }

  private spawnWake(
    x: number,
    z: number,
    vx: number,
    vz: number,
    yaw: number,
    startSize: number,
    endSize: number,
    life: number
  ): void {
    const w = this.wakeParticles[this.wakeCursor];
    this.wakeCursor = (this.wakeCursor + 1) % MAX_WAKE_PARTICLES;
    w.active = true;
    w.age = 0;
    w.life = life;
    w.x = x;
    w.z = z;
    w.vx = vx;
    w.vz = vz;
    w.yaw = yaw;
    w.startSize = startSize;
    w.endSize = endSize;
  }

  private emitBoatWaterFx(boat: THREE.Group, dt: number, speed: number, boostLevel: number): void {
    const absSpeed = Math.abs(speed);
    if (absSpeed < 1.1 && boostLevel < 0.08) return;

    const yaw = boat.rotation.y;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    const dir = speed >= -0.05 ? 1 : -1;

    // 1. Bilateral water splashes (兩邊起水花) + stern motor rooster-tail droplets
    const splashRate = boostLevel > 0.05
      ? 14 + boostLevel * (IS_MOBILE ? 36 : 58)
      : Math.max(0, (absSpeed - 1.5) * 4.5);
    this.splashEmitAcc += dt * splashRate;

    while (this.splashEmitAcc >= 1) {
      this.splashEmitAcc -= 1;
      const b = boostLevel;

      // Spawn a matching pair on BOTH left (+1) and right (-1) sides of the bow/mid-hull!
      for (const side of [-1, 1]) {
        const fwdOff = (0.18 + Math.random() * 0.44) * dir;
        const sideOff = side * (0.48 + Math.random() * 0.14);
        const sx = boat.position.x + fx * fwdOff + rx * sideOff;
        const sz = boat.position.z + fz * fwdOff + rz * sideOff;
        const sy = WATER_SURFACE_Y + 0.08 + Math.random() * 0.08;

        const outSpeed = (1.1 + b * 2.5) * (0.75 + Math.random() * 0.55);
        const backSpeed = (0.7 + absSpeed * 0.28) * dir;
        const vy = (1.15 + b * 2.85) * (0.72 + Math.random() * 0.52);

        const vx = rx * side * outSpeed - fx * backSpeed + (Math.random() - 0.5) * 0.45;
        const vz = rz * side * outSpeed - fz * backSpeed + (Math.random() - 0.5) * 0.45;
        const size = (0.065 + b * 0.085) * (0.7 + Math.random() * 0.65);
        const life = 0.28 + b * 0.26 + Math.random() * 0.14;
        this.spawnSplash(sx, sy, sz, vx, vy, vz, size, life);
      }

      // Extra splashes kicked up directly by the furiously churning oar blades on both sides!
      if (b > 0.12 && Math.random() < 0.82) {
        const side = Math.random() < 0.5 ? -1 : 1;
        const sx = boat.position.x + fx * (0.05 + (Math.random() - 0.5) * 0.35) + rx * side * (1.05 + Math.random() * 0.25);
        const sz = boat.position.z + fz * (0.05 + (Math.random() - 0.5) * 0.35) + rz * side * (1.05 + Math.random() * 0.25);
        const sy = WATER_SURFACE_Y + 0.08;
        const kickBack = (2.0 + b * 3.0) * dir * (0.75 + Math.random() * 0.5);
        const out = (1.1 + b * 2.1) * side * (0.75 + Math.random() * 0.5);
        const vx = -fx * kickBack + rx * out;
        const vz = -fz * kickBack + rz * out;
        const vy = (1.5 + b * 2.7) * (0.72 + Math.random() * 0.55);
        this.spawnSplash(sx, sy, sz, vx, vy, vz, 0.085 + b * 0.09, 0.3 + b * 0.22);
      }
    }

    // 2. Expanding V-wake foam trail on the water surface
    const wakeRate = boostLevel > 0.05
      ? 12 + boostLevel * (IS_MOBILE ? 18 : 28)
      : Math.max(0, (absSpeed - 1.2) * 3.2);
    this.wakeEmitAcc += dt * wakeRate;

    while (this.wakeEmitAcc >= 1) {
      this.wakeEmitAcc -= 1;
      const b = boostLevel;
      // Twin V-wake edges + central prop-wash ribbon
      for (const side of [-1, 1]) {
        const wx = boat.position.x - fx * 0.85 * dir + rx * side * (0.46 + b * 0.12);
        const wz = boat.position.z - fz * 0.85 * dir + rz * side * (0.46 + b * 0.12);
        const drift = (0.55 + b * 1.25) * side;
        this.spawnWake(
          wx,
          wz,
          rx * drift,
          rz * drift,
          yaw,
          0.14 + b * 0.12,
          0.42 + b * 0.55,
          0.55 + b * 0.45
        );
      }
      if (b > 0.15) {
        const cx = boat.position.x - fx * 1.28;
        const cz = boat.position.z - fz * 1.28;
        this.spawnWake(
          cx,
          cz,
          -fx * 0.65,
          -fz * 0.65,
          yaw,
          0.22 + b * 0.14,
          0.55 + b * 0.5,
          0.48 + b * 0.35
        );
      }
    }
  }

  private updateWaterFx(dt: number): void {
    let splashDirty = false;
    for (let i = 0; i < MAX_SPLASH_PARTICLES; i++) {
      const p = this.splashParticles[i];
      if (!p.active) continue;
      splashDirty = true;
      p.age += dt;
      if (p.age >= p.life || p.y < WATER_SURFACE_Y - 0.06) {
        p.active = false;
        this.fxDummy.position.set(0, -20, 0);
        this.fxDummy.scale.set(0, 0, 0);
        this.fxDummy.updateMatrix();
        this.splashMesh.setMatrixAt(i, this.fxDummy.matrix);
        continue;
      }
      p.vy -= 12.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = p.age / p.life;
      const arcScale = Math.sin(Math.min(1, t * 1.35) * Math.PI * 0.5) * (1 - t * 0.72);
      const s = p.size * Math.max(0.05, arcScale);
      this.fxDummy.position.set(p.x, p.y, p.z);
      this.fxDummy.rotation.set(0, 0, 0);
      this.fxDummy.scale.set(s, s * 1.15, s);
      this.fxDummy.updateMatrix();
      this.splashMesh.setMatrixAt(i, this.fxDummy.matrix);
    }
    if (splashDirty) {
      this.splashMesh.instanceMatrix.needsUpdate = true;
    }

    let wakeDirty = false;
    for (let i = 0; i < MAX_WAKE_PARTICLES; i++) {
      const w = this.wakeParticles[i];
      if (!w.active) continue;
      wakeDirty = true;
      w.age += dt;
      if (w.age >= w.life) {
        w.active = false;
        this.fxDummy.position.set(0, -20, 0);
        this.fxDummy.scale.set(0, 0, 0);
        this.fxDummy.updateMatrix();
        this.wakeMesh.setMatrixAt(i, this.fxDummy.matrix);
        continue;
      }
      w.x += w.vx * dt;
      w.z += w.vz * dt;
      const t = w.age / w.life;
      const fade = (1 - t) * (1 - t);
      const r = THREE.MathUtils.lerp(w.startSize, w.endSize, t) * (0.25 + 0.75 * fade);
      this.fxDummy.position.set(w.x, WATER_SURFACE_Y + 0.028, w.z);
      this.fxDummy.rotation.set(0, w.yaw, 0);
      this.fxDummy.scale.set(r, 1, r * 1.55);
      this.fxDummy.updateMatrix();
      this.wakeMesh.setMatrixAt(i, this.fxDummy.matrix);
    }
    if (wakeDirty) {
      this.wakeMesh.instanceMatrix.needsUpdate = true;
    }
  }

  update(dt: number, time: number, thrust: number, turn: number, boost: boolean) {
    // Gently bob every boat that isn't currently being rowed by the player, a visitor, or a returner.
    for (const b of this.boats) {
      const isPlayerBoat = this.rider && this.riderBoat === b;
      const isVisitorRowing = this.trips.some((tr) => tr.boat === b && tr.phase === 'rowing');
      if (!isPlayerBoat && !isVisitorRowing && !b.returnerRowing) {
        b.stroke(dt, time, 0, 0, 0);
      }
    }

    if (!this.rider || !this.riderBoat) {
      this.boostLevel = THREE.MathUtils.damp(this.boostLevel, 0, 6, dt);
      this.updateWaterFx(dt);
      return;
    }

    const boatUnit = this.riderBoat;
    const boat = boatUnit.root;
    const isMotorBoosting = boost && Math.abs(thrust) > 0.08;
    const targetBoost = isMotorBoosting ? 1 : 0;
    this.boostLevel = THREE.MathUtils.damp(this.boostLevel, targetBoost, isMotorBoosting ? 6.5 : 5.0, dt);

    const pull = boatUnit.stroke(
      dt,
      time,
      Math.min(1, Math.abs(thrust) + Math.abs(turn)),
      this.boostLevel,
      turn
    );

    const maxSpeed = boost ? 10.2 : 4.5;
    const accelRate = boost ? 4.4 : 3.0;
    this.speed = THREE.MathUtils.damp(this.speed, thrust * maxSpeed, accelRate, dt);
    const turnRate = 2.15 + this.boostLevel * 0.45;
    boat.rotation.y -= turn * turnRate * dt;
    const dx = Math.sin(boat.rotation.y);
    const dz = Math.cos(boat.rotation.y);
    const stepX = dx * this.speed * dt;
    const stepZ = dz * this.speed * dt;
    const x = boat.position.x + stepX;
    const z = boat.position.z + stepZ;

    // Sample along the keel, leaving room for the beam across the pond, river, and big lake.
    const keelEval = (cx: number, cz: number): { worst: number; wx: number; wz: number; offset: number } => {
      let worst = -Infinity;
      let wx = cx;
      let wz = cz;
      let worstOffset = 0;
      for (const offset of [-0.58, 0, 0.58]) {
        const px = cx + dx * offset;
        const pz = cz + dz * offset;
        // Only block against the actual Big Lake wooden dock span (not all the way into the pond/river!)
        if (Math.abs(px - LAKE_DOCK.x) < 1.5 && pz < LAKE_DOCK.bankZ + 0.5 && pz > LAKE_DOCK.tipZ - 0.46) {
          return { worst: 999, wx: px, wz: pz, offset };
        }
        const d = getNavigableWaterSignedDistance(px, pz);
        if (d > worst) {
          worst = d;
          wx = px;
          wz = pz;
          worstOffset = offset;
        }
      }
      return { worst, wx, wz, offset: worstOffset };
    };

    const isPassingOtherBoats = (cx: number, cz: number): boolean =>
      this.boats.every((other) => {
        if (other === boatUnit) return true;
        const nextDist = Math.hypot(cx - other.root.position.x, cz - other.root.position.z);
        if (nextDist >= 2.25) return true;
        const curDist = Math.hypot(
          boat.position.x - other.root.position.x,
          boat.position.z - other.root.position.z
        );
        return nextDist > curDist;
      });

    const KEEL_LIMIT = -0.18;
    const curEval = keelEval(boat.position.x, boat.position.z);
    const nextEval = keelEval(x, z);

    if ((nextEval.worst < KEEL_LIMIT || nextEval.worst < curEval.worst) && isPassingOtherBoats(x, z)) {
      boat.position.set(x, boat.position.y, z);
    } else {
      // Sample inward bank normal at the ACTUAL colliding keel point (bow/center/stern)
      // so entering the pond-to-river mouth smoothly glides into the channel instead of snagging!
      const eps = 0.16;
      const gx =
        getNavigableWaterSignedDistance(nextEval.wx + eps, nextEval.wz) -
        getNavigableWaterSignedDistance(nextEval.wx - eps, nextEval.wz);
      const gz =
        getNavigableWaterSignedDistance(nextEval.wx, nextEval.wz + eps) -
        getNavigableWaterSignedDistance(nextEval.wx, nextEval.wz - eps);
      const gLen = Math.hypot(gx, gz);
      let moved = false;
      if (gLen > 1e-4) {
        // Inward normal pointing toward deeper water / channel centre
        const inX = -gx / gLen;
        const inZ = -gz / gLen;
        // Project intended step onto the bank tangent so the boat glides along the channel
        const outwardDot = stepX * -inX + stepZ * -inZ;
        const slideX = stepX - Math.max(0, outwardDot) * -inX;
        const slideZ = stepZ - Math.max(0, outwardDot) * -inZ;
        for (const push of [0.06, 0.14, 0.24, 0.36]) {
          const sx = boat.position.x + slideX + inX * push;
          const sz = boat.position.z + slideZ + inZ * push;
          const sw = keelEval(sx, sz).worst;
          if ((sw < KEEL_LIMIT || sw < curEval.worst) && isPassingOtherBoats(sx, sz)) {
            boat.position.set(sx, boat.position.y, sz);
            this.speed *= 0.94;
            // Gently self-align the bow along the bank tangent when entering a narrow mouth off-angle
            if (nextEval.offset !== 0 && Math.abs(this.speed) > 0.4) {
              const cross = dx * inZ - dz * inX;
              const alignSign = nextEval.offset > 0 ? Math.sign(cross) : -Math.sign(cross);
              boat.rotation.y -= alignSign * Math.min(1.6, Math.abs(this.speed) * 0.35) * dt;
            }
            moved = true;
            break;
          }
        }
      }
      if (!moved) this.speed = 0;
    }

    this.emitBoatWaterFx(boat, dt, this.speed, this.boostLevel);
    this.updateWaterFx(dt);
    seatActorInBoat(this.rider, boat, pull, dt, time, this.boostLevel);
  }
}
