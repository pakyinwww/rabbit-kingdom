import * as THREE from 'three';
import { IS_MOBILE } from '../config/performance';
import type { CircleCollider } from '../world/CottageVillage';
import type { RabbitActor } from './rabbitFamily';
import {
  BIG_LAKE_CENTER as lake,
  LAKE_DOCK,
  POND_CENTER,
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
  for (const z of [-0.66, 0, 0.66]) {
    part(root, cube, wood, 0, 0.29, z, z ? 0.84 : 1.02, 0.08, 0.28);
  }
  const oars = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.51, 0.36, 0.06);
    root.add(pivot);
    part(pivot, cube, wood, side * 0.15, 0, 0, 1.04, 0.05, 0.05);
    part(pivot, sphere, paint, side * 0.73, 0, 0, 0.27, 0.05, 0.12);
    return pivot;
  });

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
    const sweepAmp = 0.63 + b * 0.25;
    const dipAmp = 0.24 + b * 0.12;
    oars.forEach((oar, i) => {
      const side = i ? 1 : -1;
      oar.rotation.y = side * pull * sweepAmp;
      oar.rotation.z = -side * (0.33 + Math.cos(phase) * dipAmp);
    });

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
  return { root, stroke };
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
  boostLevel = 0
) {
  const doll = actor.doll;
  doll.root.position.copy(boat.position);
  doll.root.position.y += 0.33 - doll.getSeatedRootOffset();
  doll.root.rotation.y = boat.rotation.y;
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
const dockPath = [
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
  private trip?: { actor: RabbitActor; boat: BoatUnit; waypoint: number; progress: number; timeout: number };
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
    const visitorRoute = new THREE.CatmullRomCurve3([
      visitorStart,
      ...[
        [4.5, 3.5],
        [8.0, -0.5],
        [5.0, -5.0],
        [-2.0, -5.5],
        [-7.5, -2.0],
        [-7.0, 2.5],
        [-1.0, 3.4],
      ].map(([x, z]) => new THREE.Vector3(lake.x + x, WATER_SURFACE_Y, lake.z + z)),
      visitorStart,
    ]);

    const lakeMain = createBoatUnit('lake-main', '#459eaa', lakeMainHome, Math.PI);
    const pondBoat = createBoatUnit('pond', '#ecb447', pondHome, 1.0);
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

  private isOccupiedByVisitor(boat: BoatUnit): boolean {
    return this.trip?.boat === boat;
  }

  private isBoardable(boat: BoatUnit): boolean {
    if (this.riderBoat === boat) return false;
    if (this.isOccupiedByVisitor(boat)) return false;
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

  get available(): boolean {
    if (this.trip) return false;
    const vb = this.visitorBoat;
    if (this.riderBoat === vb || vb.returner) return false;
    return Math.hypot(vb.root.position.x - vb.homePos.x, vb.root.position.z - vb.homePos.z) < 1.5;
  }

  invite(actor: RabbitActor) {
    if (!this.available) return;
    actor.isOnBoatTrip = true;
    actor.velocity.set(0, 0, 0);
    actor.verticalVelocity = 0;
    actor.isGrounded = true;
    this.trip = { actor, boat: this.visitorBoat, waypoint: 0, progress: 0, timeout: 48 };
  }

  release(actor: RabbitActor) {
    const trip = this.trip;
    if (!trip || trip.actor !== actor) return;
    const b = trip.boat;
    if (trip.progress > 0 && trip.progress < 1) {
      actor.doll.root.position.set(LAKE_DOCK.x, LAKE_DOCK.y, LAKE_DOCK.tipZ + 1.1);
    }
    b.root.position.copy(b.homePos);
    b.root.rotation.y = b.homeYaw;
    actor.isOnBoatTrip = false;
    actor.velocity.set(0, 0, 0);
    this.trip = undefined;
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

  updateVisitors(dt: number, time: number, walk: (actor: RabbitActor, x: number, z: number) => void) {
    const trip = this.trip;
    if (!trip) return;
    const { actor, waypoint, boat } = trip;
    if (
      trip.timeout <= 0 ||
      actor.isInDojoRaidEvent ||
      actor.indoorRoom !== null ||
      actor.isOnFerrisWheel ||
      actor.isOnHotAirBalloon
    ) {
      this.release(actor);
      return;
    }
    if (waypoint < dockPath.length) {
      trip.timeout -= dt;
      const [x, z] = dockPath[waypoint];
      const pos = actor.doll.root.position;
      if (Math.hypot(pos.x - x, pos.z - z) > 0.42) {
        walk(actor, x, z);
      } else if (trip.progress === 1) {
        if (--trip.waypoint < 0) this.release(actor);
      } else {
        trip.waypoint++;
      }
      return;
    }

    const route = boat.visitorRoute;
    if (!route) {
      this.release(actor);
      return;
    }
    const next = Math.min(1, trip.progress + dt / 24);
    const point = route.getPointAt(next);
    const wait = this.boats.some((other) => {
      if (other === boat) return false;
      const otherPos = other.root.position;
      return point.distanceTo(otherPos) < 2.45 && point.distanceTo(otherPos) < boat.root.position.distanceTo(otherPos);
    });
    if (!wait) {
      trip.progress = next;
      boat.root.position.copy(point);
      const heading = route.getTangentAt(next);
      boat.root.rotation.y = Math.atan2(heading.x, heading.z);
    } else {
      trip.timeout -= dt;
    }
    seatActorInBoat(actor, boat.root, boat.stroke(dt, time, wait ? 0 : 0.8), dt, time);
    if (trip.progress === 1) {
      actor.doll.root.position.set(LAKE_DOCK.x, LAKE_DOCK.y, LAKE_DOCK.tipZ + 1.1);
      boat.root.rotation.y = boat.homeYaw;
      trip.waypoint = dockPath.length - 2;
      trip.timeout = 30;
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
      const isVisitorRowing = this.trip && this.trip.boat === b && this.trip.waypoint >= dockPath.length;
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
