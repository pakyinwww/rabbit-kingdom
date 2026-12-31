import * as THREE from 'three';
import { mulberry32 } from '../utils/random';
import {
  CHRISTMAS_STALL,
  CLOTHING_STALL,
  RED_CARPET_RUNWAY,
  getChristmasStallDrinkSpots,
  getClothingStallSellerSpot,
  getClothingStallBrowseSpots,
  resolveCircleCollisions,
  type ParkingSpot,
  type VillageParkingSpots,
  type CircleCollider,
} from './villageConstants';
import {
  AURORA_IGLOOS_CENTER,
  BALLOON_FIELD_CENTER,
  worldToBalloonFieldLocalXZ,
  BUILDING_256_CENTER,
  getPathFactor,
  getRawTerrainHeight,
  getRingRoadBridgeParam,
  getRingRoadDistance,
  getRiverOrLakeSignedDistance,
  getScenicEastPathDistance,
  getTerrainHeight,
  getWaterBankFactor,
  GIANT_B_PARKING_LOT,
  giantBParkingLocalToWorldXZ,
  LONDON_EYE_CENTER,
  PARKING_LOT_CENTER,
  POND_CENTER,
  POND_RADIUS,
  RING_ROAD,
  RIVER_BRIDGE,
  SCENIC_EAST_PATH_BRANCHES,
  sampleRingRoadPoint,
  WORLD_RADIUS,
  worldToGiantBParkingLocalXZ,
} from './terrain';
import { buildRiverAndLake } from './RiverAndLake';
import {
  buildAuroraIgloos,
  type AuroraIglooBedData,
  type SnowPianoContext,
} from './AuroraIgloos';
import type { RabbitActor } from '../entities/rabbitFamily';
import type { LobbyDialogueCloudEntry } from './Apartment256LobbyInterior';
import {
  buildTaiwanNightMarketStalls,
  type TaiwanNightMarketController,
} from './TaiwanNightMarketStalls';
import { createPlasterTexture, createRoofShingleTexture } from '../textures/proceduralTextures';
import { buildApartment256 } from './Apartment256';
import {
  buildRabbitHomesExterior,
  type RabbitHomeExteriorRecord,
} from './RabbitHomesExterior';
import { RABBIT_HOME_SPECS } from './rabbitHomesData';
import type { HomeGatheringActivity } from '../i18n/homeGatheringDialogues';
import {
  buildLondonEyeWheel,
  type FerrisSpeedMode,
  type LondonEyeController,
} from './LondonEyeWheel';
import {
  buildHotAirBalloonField,
  type HotAirBalloonFieldController,
} from './HotAirBalloonField';
import { buildMathAcademyExterior } from './MathAcademyExterior';
import { freezeStaticMatrices, IS_MOBILE } from '../config/performance';

export { PARKING_LOT_CENTER, LONDON_EYE_CENTER, BALLOON_FIELD_CENTER };
export type { FerrisSpeedMode, LondonEyeController, HotAirBalloonFieldController };
export {
  CHRISTMAS_STALL,
  CLOTHING_STALL,
  RED_CARPET_RUNWAY,
  getChristmasStallDrinkSpots,
  getClothingStallSellerSpot,
  getClothingStallBrowseSpots,
  resolveCircleCollisions,
  type ParkingSpot,
  type VillageParkingSpots,
  type CircleCollider,
};

interface SmokePuff {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
}

interface CloudActor {
  group: THREE.Group;
  speed: number;
  baseY: number;
  baseZ: number;
  offsetY: number;
  pushVx: number;
  pushVy: number;
  pushVz: number;
  spinVelY: number;
  spinVelZ: number;
  squashPhase: number;
  blownIntensity: number;
}

interface FlameActor {
  mesh: THREE.Mesh;
  baseY: number;
  baseScale: number;
  phase: number;
  flareOnly?: boolean;
}

interface BbqGrillFoodItem {
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  baseRoughness: number;
  baseY: number;
}

export type BbqGrillState = 'normal' | 'flare' | 'burnt' | 'replacing';

export interface BbqGrillController {
  readonly state: BbqGrillState;
  readonly fireIntensity: number;
  readonly burnProgress: number;
  startReplace: () => boolean;
  setReplaceProgress: (progress: number) => void;
  cancelReplace: () => void;
  completeReplace: () => void;
  triggerFlare: () => void;
}

interface SparkActor {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
}

interface PondDuck {
  group: THREE.Group;
  radius: number;
  speed: number;
  phase: number;
  x: number;
  z: number;
  yaw: number;
  peckTimer: number;
  disappointedTimer: number;
}

interface PondCrumb {
  mesh: THREE.Mesh;
  active: boolean;
  flying: boolean;
  heldInHand: boolean;
  claimedByBird: boolean;
  snatched: boolean;
  flightT: number;
  flightDur: number;
  startX: number;
  startY: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  arcHeight: number;
  life: number;
  phase: number;
  holderPos: THREE.Vector3 | null;
  holderYawGetter: (() => number) | null;
  holderHandGetter: ((out: THREE.Vector3) => THREE.Vector3) | null;
}

export type DuckFoodOutcome = 'ducks' | 'pond_bird_snatch' | 'hand_bird_ambush';

export interface DuckFoodCallbacks {
  onPondBirdSnatch?: () => void;
  onHandBirdSnatch?: () => void;
  onHeadBirdPeck?: () => void;
  getHeadWorldPos?: (out: THREE.Vector3) => THREE.Vector3;
  getHandWorldPos?: (out: THREE.Vector3) => THREE.Vector3;
}

interface PondBird {
  group: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  beakAnchor: THREE.Object3D;
  active: boolean;
  role: 'pondSnatch' | 'handSnatch' | 'headPeck';
  phase: 'delay' | 'swoop' | 'peck' | 'escape';
  delay: number;
  t: number;
  dur: number;
  startX: number;
  startY: number;
  startZ: number;
  midX: number;
  midY: number;
  midZ: number;
  endX: number;
  endY: number;
  endZ: number;
  escapeDirX: number;
  escapeDirZ: number;
  crumb: PondCrumb | null;
  targetActorPos: THREE.Vector3 | null;
  targetYawGetter: (() => number) | null;
  getHeadWorldPos: ((out: THREE.Vector3) => THREE.Vector3) | null;
  getHandWorldPos: ((out: THREE.Vector3) => THREE.Vector3) | null;
  peckSideAngle: number;
  peckRadius: number;
  peckOrbitSpeed: number;
  peckOrbitDir: 1 | -1;
  peckHeightOffset: number;
  flapSpeed: number;
  flapPhase: number;
  baseScale: number;
  onSnatch: (() => void) | null;
  onPeck: (() => void) | null;
}

interface PondRipple {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  life: number;
  maxLife: number;
  maxScale: number;
}

export type CottageInteriorStyle = 'bedroom' | 'living' | 'kitchen' | 'bathroom' | 'empty';

export interface CottageDoorSpot {
  pos: THREE.Vector3;
  rotY: number;
  hasBed: boolean;
  interiorStyle?: CottageInteriorStyle;
  kind?: 'cottage' | 'chapel' | 'gym' | 'office' | 'lobby256' | 'rabbitHome' | 'mathAcademy';
  homeId?: string;
  ownerRabbitId?: string;
  ownerRabbitIds?: string[];
}

export type ParkSpotKind = 'trampoline' | 'swing' | 'seesaw' | 'slide' | 'spinner';

export interface ParkPlaySpot {
  kind: ParkSpotKind;
  pos: THREE.Vector3;
  seatObject?: THREE.Object3D;
}

export interface SlidePathData {
  stairsBottom: THREE.Vector3;
  topPlatform: THREE.Vector3;
  chuteTop: THREE.Vector3;
  chuteBottom: THREE.Vector3;
  slideYaw: number;
}

export interface SpinnerData {
  center: THREE.Vector3;
  radius: number;
  baseSpeed: number;
  maxSpeed: number;
  seats: THREE.Object3D[];
  getSpeed: () => number;
  setSpeed: (speed: number) => void;
  boost: (delta: number) => void;
  updateMatrixWorld: () => void;
}

export interface SwingSeatData {
  index: number;
  pivot: THREE.Group;
  seatAnchor: THREE.Group;
  restPos: THREE.Vector3;
  yaw: number;
}

export interface SwingSetData {
  center: THREE.Vector3;
  yaw: number;
  seats: SwingSeatData[];
  push: (index: number, preferredDir?: number) => { isLooping: boolean; energyRatio: number };
  getAngle: (index: number) => number;
  getAngularVelocity: (index: number) => number;
  getEnergyRatio: (index: number) => number;
  isLooping: (index: number) => boolean;
  updateMatrixWorld: () => void;
}

export interface SeesawSeatData {
  index: number;
  side: -1 | 1;
  seatAnchor: THREE.Group;
  restPos: THREE.Vector3;
  yaw: number;
}

export interface SeesawData {
  center: THREE.Vector3;
  seats: SeesawSeatData[];
  pump: (
    seatIndex: number,
    isGiant: boolean,
    hasPartner: boolean
  ) => { powerRatio: number; giantPower: number };
  getAngle: () => number;
  getPowerRatio: () => number;
  getGiantPower: () => number;
  getSeatBounce: (seatIndex: number) => { y: number; vy: number };
  clearSeatBounce: (seatIndex: number) => void;
  consumeLaunchPower: (seatIndex: number) => number;
  updateMatrixWorld: () => void;
}

export type LampPostState = 'intact' | 'falling' | 'broken' | 'repairing';

export type ChristmasStallPieceState = 'intact' | 'flying' | 'scattered' | 'carried' | 'restoring';

export interface ChristmasStallPieceInfo {
  readonly id: number;
  readonly kind: 'structure' | 'parcel';
  readonly heavy: boolean;
  state: ChristmasStallPieceState;
  carrierId: string | null;
}

export interface ChristmasStallController {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotY: number;
  readonly pieces: readonly ChristmasStallPieceInfo[];
  isBroken: () => boolean;
  canSmash: () => boolean;
  smash: (hitDirX: number, hitDirZ: number, impactSpeed?: number) => boolean;
  getPieceWorldPosition: (id: number, out: THREE.Vector3) => THREE.Vector3;
  claimPiece: (id: number, carrierId: string) => boolean;
  releasePieceToScattered: (id: number) => void;
  carryPieceToWorld: (id: number, worldPos: THREE.Vector3, yaw: number) => void;
  restorePiece: (id: number, withSparkle?: boolean) => void;
  scatterPiece: (id: number, worldVx: number, worldVy: number, worldVz: number) => void;
  restoreAllImmediately: () => void;
  update: (dt: number) => void;
}

export interface BreakableLampPost {
  readonly id: number;
  readonly kind: 'road' | 'village';
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly radius: number;
  state: LampPostState;
}

interface LampPartRef {
  inst: THREE.InstancedMesh;
  index: number;
  px: number;
  py: number;
  pz: number;
  rx?: number;
  hideWhenBroken?: boolean;
}

interface LampPostRecord extends BreakableLampPost {
  yaw: number;
  snapY: number;
  collider: CircleCollider;
  parts: LampPartRef[];
  halo: THREE.Sprite;
  poolInst?: THREE.InstancedMesh;
  poolIndex?: number;
  fallYaw: number;
  fallAngle: number;
  fallVel: number;
  targetFallAngle: number;
  bounces: number;
  repairProgress: number;
  sparkAccum: number;
  dirty: boolean;
}

interface LampLightAnchor {
  pos: THREE.Vector3;
  lampId: number;
}

interface LampBurstParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
}

export interface PlazaBenchSeatData {
  index: number;
  seatPos: THREE.Vector3;
  standPos: THREE.Vector3;
  yaw: number;
}

export interface PlazaBenchData {
  center: THREE.Vector3;
  yaw: number;
  seats: PlazaBenchSeatData[];
  sleepYaw: number;
  sleepStandPos: THREE.Vector3;
  getSleepPos: (scale?: number, out?: THREE.Vector3) => THREE.Vector3;
  setSleeping: (sleeping: boolean) => void;
}

export interface VillageWorld {
  root: THREE.Group;
  colliders: CircleCollider[];
  lampPosts: readonly BreakableLampPost[];
  christmasStall: ChristmasStallController;
  plazaBench: PlazaBenchData;
  auroraIglooBeds: readonly AuroraIglooBedData[];
  snowPianoSpot: THREE.Vector3;
  snowPianoYaw: number;
  triggerSnowPianoPlay: () => void;
  releaseSnowPianoRabbit: (actor?: RabbitActor) => void;
  isWangAtSnowPiano: () => boolean;
  isLeungAtSnowPiano: () => boolean;
  getAuroraDialogueClouds: () => LobbyDialogueCloudEntry[];
  nightMarket: TaiwanNightMarketController;
  bbqSpot: THREE.Vector3;
  bbqSeats: THREE.Vector3[];
  bbqGrill: BbqGrillController;
  pondSpots: THREE.Vector3[];
  tossDuckFood: (
    fromPos: THREE.Vector3,
    targetPos?: THREE.Vector3,
    callbacks?: DuckFoodCallbacks,
    getFacingYaw?: () => number
  ) => DuckFoodOutcome;
  spawnPondRipple: (x: number, z: number, color?: number, maxScale?: number) => void;
  boxingRingCenter: THREE.Vector3;
  boxingStageTopCenter: THREE.Vector3;
  bandShowButtonPos: THREE.Vector3;
  bandShowButtonGroup: THREE.Group;
  setBandShowButtonActive: (active: boolean) => void;
  trampolineSpot: THREE.Vector3;
  parkPlaySpots: ParkPlaySpot[];
  slidePath: SlidePathData;
  spinner: SpinnerData;
  swingSet: SwingSetData;
  seesaw: SeesawData;
  cottageDoors: CottageDoorSpot[];
  rabbitHomes: Map<string, RabbitHomeExteriorRecord>;
  setRabbitHomeOccupied: (rabbitId: string, occupied: boolean) => void;
  setRabbitHomeGathering: (homeId: string, activity: HomeGatheringActivity | null) => void;
  parkingSpots: VillageParkingSpots;
  londonEye: LondonEyeController;
  balloonField: HotAirBalloonFieldController;
  getCloudBlownBalloonIndices: () => ReadonlySet<number>;
  setFireworkSkyClear: (active: boolean) => void;
  breakLampPost: (id: number, hitDirX: number, hitDirZ: number, impactSpeed?: number) => boolean;
  startRepairLampPost: (id: number) => boolean;
  setLampRepairProgress: (id: number, progress: number) => void;
  cancelRepairLampPost: (id: number) => void;
  completeRepairLampPost: (id: number) => void;
  setAtmosphere: (
    lampFactor: number,
    windowFactor: number,
    cloudColor: THREE.Color,
    cloudEmissive: THREE.Color,
    cloudEmissiveIntensity: number
  ) => void;
  setMaxLampLights: (maxLights: number) => void;
  updateLod: (cameraPos: THREE.Vector3, detailDistance: number, cullDistance: number) => void;
  update: (
    dt: number,
    elapsed: number,
    focusPos?: THREE.Vector3,
    snowPianoCtx?: SnowPianoContext
  ) => void;
}

export function buildCottageVillage(scene: THREE.Scene): VillageWorld {
  const root = new THREE.Group();
  scene.add(root);

  const colliders: CircleCollider[] = [];
  const smokePuffs: SmokePuff[] = [];
  const clouds: CloudActor[] = [];
  const flames: FlameActor[] = [];
  const sparks: SparkActor[] = [];
  const ducks: PondDuck[] = [];
  const lilyPads: THREE.Group[] = [];
  let pondWaterMesh: THREE.Mesh | null = null;
  const pondSpots: THREE.Vector3[] = (() => {
    const spots: THREE.Vector3[] = [];
    const pierAngle = 3.95;
    // Spot 0: tip of the wooden viewing pier jutting over the pond
    spots.push(
      new THREE.Vector3(
        POND_CENTER.x + Math.cos(pierAngle) * (POND_RADIUS * 0.64),
        0.16,
        POND_CENTER.z + Math.sin(pierAngle) * (POND_RADIUS * 0.64)
      )
    );
    // Additional cozy shoreline spots around the pond (outside river stones/reeds)
    const bankAngles = [0.75, 2.05, 3.1, 5.25];
    for (const ang of bankAngles) {
      const r = POND_RADIUS + 0.78;
      const sx = POND_CENTER.x + Math.cos(ang) * r;
      const sz = POND_CENTER.z + Math.sin(ang) * r;
      spots.push(new THREE.Vector3(sx, getTerrainHeight(sx, sz), sz));
    }
    return spots;
  })();

  // Pooled bread crumbs & water ripple rings for feeding ducks and fishing splashes
  const pondCrumbs: PondCrumb[] = [];
  const crumbGeo = new THREE.DodecahedronGeometry(0.068, 0);
  const crumbMat = new THREE.MeshStandardMaterial({ color: '#f2c97d', roughness: 0.85 });
  for (let i = 0; i < 24; i++) {
    const mesh = new THREE.Mesh(crumbGeo, crumbMat);
    mesh.visible = false;
    root.add(mesh);
    pondCrumbs.push({
      mesh,
      active: false,
      flying: false,
      heldInHand: false,
      claimedByBird: false,
      snatched: false,
      flightT: 0,
      flightDur: 0.65,
      startX: 0,
      startY: 0,
      startZ: 0,
      targetX: 0,
      targetZ: 0,
      arcHeight: 1.0,
      life: 0,
      phase: i * 1.1,
      holderPos: null,
      holderYawGetter: null,
      holderHandGetter: null,
    });
  }

  // Pooled cheeky little birds (sparrows & pond birds) that occasionally swoop down to snatch duck bread!
  const pondBirds: PondBird[] = [];
  const birdPalettes = [
    { body: '#8d6346', belly: '#f4e7d3', wing: '#5d3f2c', head: '#7a5338', beak: '#eba23c' },
    { body: '#9e6b47', belly: '#f7ecdc', wing: '#68442e', head: '#86583a', beak: '#f0ac42' },
    { body: '#cfd6df', belly: '#f6f8fb', wing: '#6d7888', head: '#dde3eb', beak: '#f09b3a' },
  ];
  const birdEyeMat = new THREE.MeshStandardMaterial({ color: '#1a1512', roughness: 0.2 });
  const birdBodyGeo = new THREE.SphereGeometry(0.115, 10, 8);
  const birdBellyGeo = new THREE.SphereGeometry(0.092, 8, 8);
  const birdHeadGeo = new THREE.SphereGeometry(0.082, 10, 8);
  const birdBeakGeo = new THREE.ConeGeometry(0.028, 0.085, 6);
  const birdEyeGeo = new THREE.SphereGeometry(0.013, 6, 6);
  const birdWingGeo = new THREE.BoxGeometry(0.24, 0.022, 0.13);
  const birdTailGeo = new THREE.BoxGeometry(0.095, 0.018, 0.14);
  const birdTmpWorldPos = new THREE.Vector3();

  for (let i = 0; i < 14; i++) {
    const pal = birdPalettes[i % birdPalettes.length];
    const bodyMat = new THREE.MeshStandardMaterial({ color: pal.body, roughness: 0.72 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: pal.belly, roughness: 0.78 });
    const wingMat = new THREE.MeshStandardMaterial({ color: pal.wing, roughness: 0.7 });
    const headMat = new THREE.MeshStandardMaterial({ color: pal.head, roughness: 0.72 });
    const beakMat = new THREE.MeshStandardMaterial({ color: pal.beak, roughness: 0.55 });

    const group = new THREE.Group();
    group.rotation.order = 'YXZ';

    const body = new THREE.Mesh(birdBodyGeo, bodyMat);
    body.scale.set(0.88, 0.8, 1.38);
    body.castShadow = true;

    const belly = new THREE.Mesh(birdBellyGeo, bellyMat);
    belly.scale.set(0.82, 0.72, 1.15);
    belly.position.set(0, -0.028, 0.02);

    const head = new THREE.Mesh(birdHeadGeo, headMat);
    head.position.set(0, 0.075, 0.115);
    head.castShadow = true;

    const beak = new THREE.Mesh(birdBeakGeo, beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.068, 0.21);

    const beakAnchor = new THREE.Object3D();
    beakAnchor.position.set(0, 0.056, 0.255);
    group.add(beakAnchor);

    for (const ex of [-0.046, 0.046]) {
      const eye = new THREE.Mesh(birdEyeGeo, birdEyeMat);
      eye.position.set(ex, 0.092, 0.165);
      group.add(eye);
    }

    const tail = new THREE.Mesh(birdTailGeo, wingMat);
    tail.position.set(0, 0.02, -0.175);
    tail.rotation.x = 0.22;

    const leftWing = new THREE.Group();
    leftWing.position.set(-0.085, 0.025, 0.01);
    const leftWingMesh = new THREE.Mesh(birdWingGeo, wingMat);
    leftWingMesh.position.set(-0.115, 0, -0.01);
    leftWingMesh.rotation.y = 0.14;
    leftWingMesh.castShadow = true;
    leftWing.add(leftWingMesh);

    const rightWing = new THREE.Group();
    rightWing.position.set(0.085, 0.025, 0.01);
    const rightWingMesh = new THREE.Mesh(birdWingGeo, wingMat);
    rightWingMesh.position.set(0.115, 0, -0.01);
    rightWingMesh.rotation.y = -0.14;
    rightWingMesh.castShadow = true;
    rightWing.add(rightWingMesh);

    group.add(body, belly, head, beak, tail, leftWing, rightWing);
    group.visible = false;
    root.add(group);

    pondBirds.push({
      group,
      leftWing,
      rightWing,
      beakAnchor,
      active: false,
      role: 'pondSnatch',
      phase: 'delay',
      delay: 0,
      t: 0,
      dur: 0.9,
      startX: 0,
      startY: 0,
      startZ: 0,
      midX: 0,
      midY: 0,
      midZ: 0,
      endX: 0,
      endY: 0,
      endZ: 0,
      escapeDirX: 1,
      escapeDirZ: 0,
      crumb: null,
      targetActorPos: null,
      targetYawGetter: null,
      getHeadWorldPos: null,
      getHandWorldPos: null,
      peckSideAngle: 0,
      peckRadius: 0.52,
      peckOrbitSpeed: 6.5,
      peckOrbitDir: 1,
      peckHeightOffset: 0.14,
      flapSpeed: 24,
      flapPhase: i * 1.7,
      baseScale: 0.95 + (i % 3) * 0.12,
      onSnatch: null,
      onPeck: null,
    });
  }

  const pondRipples: PondRipple[] = [];
  const rippleGeo = new THREE.RingGeometry(0.12, 0.19, 24);
  rippleGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    pondRipples.push({
      mesh,
      mat,
      active: false,
      life: 0,
      maxLife: 0.9,
      maxScale: 1.8,
    });
  }

  function spawnPondRipple(x: number, z: number, color = 0xffffff, maxScale = 1.8): void {
    let slot = pondRipples.find((r) => !r.active);
    if (!slot) {
      slot = pondRipples[0];
    }
    slot.active = true;
    slot.life = 0;
    slot.maxLife = 0.85 + Math.random() * 0.25;
    slot.maxScale = maxScale;
    slot.mat.color.setHex(color);
    slot.mat.opacity = 0.72;
    slot.mesh.position.set(x, -0.02, z);
    slot.mesh.scale.setScalar(0.35);
    slot.mesh.visible = true;
  }

  function computeFeederHandPos(
    holderPos: THREE.Vector3,
    yawGetter: (() => number) | null,
    handGetter: ((out: THREE.Vector3) => THREE.Vector3) | null,
    out: THREE.Vector3
  ): THREE.Vector3 {
    if (handGetter) {
      return handGetter(out);
    }
    const yaw = yawGetter
      ? yawGetter()
      : Math.atan2(POND_CENTER.x - holderPos.x, POND_CENTER.z - holderPos.z);
    // Fallback outstretched right hand in front of the bunny
    out.set(
      holderPos.x + Math.sin(yaw) * 0.36 - Math.cos(yaw) * 0.2,
      holderPos.y + 0.95,
      holderPos.z + Math.cos(yaw) * 0.36 + Math.sin(yaw) * 0.2
    );
    return out;
  }

  function computeFeederHeadPos(
    holderPos: THREE.Vector3,
    headGetter: ((out: THREE.Vector3) => THREE.Vector3) | null,
    out: THREE.Vector3
  ): THREE.Vector3 {
    if (headGetter) {
      return headGetter(out);
    }
    return out.set(holderPos.x, holderPos.y + 1.85, holderPos.z);
  }

  function allocateCrumbSlot(): PondCrumb {
    const free = pondCrumbs.find((cr) => !cr.active);
    if (free) return free;
    const candidates = pondCrumbs.filter((cr) => !cr.claimedByBird && !cr.snatched && !cr.heldInHand);
    const pool = candidates.length > 0 ? candidates : pondCrumbs;
    return pool.reduce((best, cur) => (cur.life < best.life ? cur : best), pool[0]);
  }

  function tossDuckFood(
    fromPos: THREE.Vector3,
    targetPos?: THREE.Vector3,
    callbacks?: DuckFoodCallbacks,
    getFacingYaw?: () => number
  ): DuckFoodOutcome {
    const baseDx = (targetPos ? targetPos.x : POND_CENTER.x) - fromPos.x;
    const baseDz = (targetPos ? targetPos.z : POND_CENTER.z) - fromPos.z;
    const baseLen = Math.max(0.01, Math.hypot(baseDx, baseDz));
    const dirX = baseDx / baseLen;
    const dirZ = baseDz / baseLen;
    const count = 3;

    const freeBirds = pondBirds.filter((b) => !b.active);
    const roll = Math.random();

    // Outcome A (~25%): Before the bread is even tossed, a bird snatches it straight from the hand
    // while 3 other cheeky birds swarm & buzz around the bunny's head like flies, pecking at it!
    if (freeBirds.length >= 4 && roll < 0.25) {
      const handCrumb = allocateCrumbSlot();
      const handGetter = callbacks?.getHandWorldPos ?? null;
      const headGetter = callbacks?.getHeadWorldPos ?? null;
      const handPos = computeFeederHandPos(fromPos, getFacingYaw ?? null, handGetter, birdTmpWorldPos).clone();
      const headPos = computeFeederHeadPos(fromPos, headGetter, birdTmpWorldPos).clone();

      handCrumb.active = true;
      handCrumb.flying = false;
      handCrumb.heldInHand = true;
      handCrumb.claimedByBird = true;
      handCrumb.snatched = false;
      handCrumb.life = 4.0;
      handCrumb.holderPos = fromPos;
      handCrumb.holderYawGetter = getFacingYaw ?? null;
      handCrumb.holderHandGetter = handGetter;
      handCrumb.mesh.position.copy(handPos);
      handCrumb.mesh.scale.setScalar(1.22);
      handCrumb.mesh.visible = true;

      const baseApproach = Math.random() * Math.PI * 2;
      let handNotified = false;
      let peckNotified = false;

      // Bird 0: Fast thief that snatches the bread right out of the bunny's hand!
      const thief = freeBirds[0];
      const tAng = baseApproach;
      const tDist = 8.8 + Math.random() * 2.2;
      const tsx = handPos.x + Math.cos(tAng) * tDist;
      const tsz = handPos.z + Math.sin(tAng) * tDist;
      const tsy = 5.4 + Math.random() * 1.4;
      const tEscAng = tAng + Math.PI + (Math.random() - 0.5) * 0.5;
      thief.active = true;
      thief.role = 'handSnatch';
      thief.phase = 'delay';
      thief.delay = 0.03;
      thief.t = 0;
      thief.dur = 0.54;
      thief.startX = tsx;
      thief.startY = tsy;
      thief.startZ = tsz;
      thief.midX = THREE.MathUtils.lerp(tsx, handPos.x, 0.55);
      thief.midY = 2.4 + Math.random() * 0.6;
      thief.midZ = THREE.MathUtils.lerp(tsz, handPos.z, 0.55);
      thief.endX = handPos.x;
      thief.endY = handPos.y;
      thief.endZ = handPos.z;
      thief.escapeDirX = Math.cos(tEscAng);
      thief.escapeDirZ = Math.sin(tEscAng);
      thief.crumb = handCrumb;
      thief.targetActorPos = fromPos;
      thief.targetYawGetter = getFacingYaw ?? null;
      thief.getHeadWorldPos = headGetter;
      thief.getHandWorldPos = handGetter;
      thief.flapSpeed = 28;
      thief.group.visible = false;
      thief.group.scale.setScalar(thief.baseScale);
      thief.onSnatch = () => {
        if (!handNotified) {
          handNotified = true;
          callbacks?.onHandBirdSnatch?.();
        }
      };
      thief.onPeck = null;

      // Birds 1, 2 & 3: Cheeky swarm that buzzes around & pecks the bunny's head like flies!
      for (let p = 0; p < 3; p++) {
        const pecker = freeBirds[1 + p];
        const pAng = baseApproach + (p * (Math.PI * 2)) / 3 + (Math.random() - 0.5) * 0.4;
        const pDist = 9.0 + Math.random() * 2.5;
        const psx = headPos.x + Math.cos(pAng) * pDist;
        const psz = headPos.z + Math.sin(pAng) * pDist;
        const psy = headPos.y + 4.4 + Math.random() * 1.6;
        const pEscAng = pAng + Math.PI + (Math.random() - 0.5) * 0.8;
        pecker.active = true;
        pecker.role = 'headPeck';
        pecker.phase = 'delay';
        pecker.delay = 0.12 + p * 0.12;
        pecker.t = 0;
        pecker.dur = 0.58 + Math.random() * 0.12;
        pecker.startX = psx;
        pecker.startY = psy;
        pecker.startZ = psz;
        pecker.midX = THREE.MathUtils.lerp(psx, headPos.x, 0.55);
        pecker.midY = headPos.y + 1.8 + Math.random() * 0.6;
        pecker.midZ = THREE.MathUtils.lerp(psz, headPos.z, 0.55);
        pecker.endX = headPos.x;
        pecker.endY = headPos.y + 0.18;
        pecker.endZ = headPos.z;
        pecker.escapeDirX = Math.cos(pEscAng);
        pecker.escapeDirZ = Math.sin(pEscAng);
        pecker.crumb = null;
        pecker.targetActorPos = fromPos;
        pecker.targetYawGetter = getFacingYaw ?? null;
        pecker.getHeadWorldPos = headGetter;
        pecker.getHandWorldPos = handGetter;
        pecker.peckSideAngle = (p * Math.PI * 2) / 3 + Math.random() * 0.6;
        pecker.peckRadius = 0.46 + (p % 3) * 0.08;
        pecker.peckOrbitSpeed = 5.8 + p * 1.15;
        pecker.peckOrbitDir = p % 2 === 0 ? 1 : -1;
        pecker.peckHeightOffset = 0.08 + p * 0.09;
        pecker.flapSpeed = 38 + p * 4;
        pecker.group.visible = false;
        pecker.group.scale.setScalar(pecker.baseScale);
        pecker.onSnatch = null;
        pecker.onPeck = () => {
          if (!peckNotified) {
            peckNotified = true;
            callbacks?.onHeadBirdPeck?.();
          }
        };
      }

      return 'hand_bird_ambush';
    }

    // Outcome B (~25%): Crumbs land in the pond, then a cheeky mini-flock snatches them off the water!
    const willPondBirdSnatch = freeBirds.length >= count && roll < 0.5;
    const approachBaseAngle = Math.random() * Math.PI * 2;
    let snatchNotified = false;

    for (let c = 0; c < count; c++) {
      const slot = allocateCrumbSlot();
      const spreadAng = (c - 1) * 0.28 + (Math.random() - 0.5) * 0.16;
      const cosA = Math.cos(spreadAng);
      const sinA = Math.sin(spreadAng);
      const rx = dirX * cosA - dirZ * sinA;
      const rz = dirX * sinA + dirZ * cosA;
      const tossDist = 1.45 + Math.random() * 1.15;
      let tx = fromPos.x + rx * tossDist;
      let tz = fromPos.z + rz * tossDist;
      // Clamp landing inside the pond water surface
      const pdx = tx - POND_CENTER.x;
      const pdz = tz - POND_CENTER.z;
      const pDist = Math.hypot(pdx, pdz);
      const maxR = POND_RADIUS * 0.78;
      if (pDist > maxR && pDist > 1e-4) {
        tx = POND_CENTER.x + (pdx / pDist) * maxR;
        tz = POND_CENTER.z + (pdz / pDist) * maxR;
      }
      slot.active = true;
      slot.flying = true;
      slot.heldInHand = false;
      slot.claimedByBird = willPondBirdSnatch;
      slot.snatched = false;
      slot.holderPos = null;
      slot.holderYawGetter = null;
      slot.flightT = 0;
      slot.flightDur = 0.52 + Math.random() * 0.22;
      slot.startX = fromPos.x;
      slot.startY = fromPos.y + 0.62;
      slot.startZ = fromPos.z;
      slot.targetX = tx;
      slot.targetZ = tz;
      slot.arcHeight = 0.95 + Math.random() * 0.45;
      slot.life = 11 + Math.random() * 4;
      slot.mesh.position.set(slot.startX, slot.startY, slot.startZ);
      slot.mesh.scale.setScalar(0.85 + Math.random() * 0.35);
      slot.mesh.visible = true;

      if (willPondBirdSnatch) {
        const bird = freeBirds[c];
        const ang = approachBaseAngle + (c - 1) * 0.32 + (Math.random() - 0.5) * 0.18;
        const startDist = 11.5 + Math.random() * 3.0;
        const sx = tx + Math.cos(ang) * startDist;
        const sz = tz + Math.sin(ang) * startDist;
        const sy = 6.8 + Math.random() * 2.2;
        const escAng = ang + Math.PI + (Math.random() - 0.5) * 0.55;
        bird.active = true;
        bird.role = 'pondSnatch';
        bird.phase = 'delay';
        bird.delay = 0.08 + c * 0.14 + Math.random() * 0.06;
        bird.t = 0;
        bird.dur = 0.85 + Math.random() * 0.18;
        bird.startX = sx;
        bird.startY = sy;
        bird.startZ = sz;
        bird.midX = THREE.MathUtils.lerp(sx, tx, 0.55) + (Math.random() - 0.5) * 1.4;
        bird.midY = 2.0 + Math.random() * 0.9;
        bird.midZ = THREE.MathUtils.lerp(sz, tz, 0.55) + (Math.random() - 0.5) * 1.4;
        bird.endX = tx;
        bird.endY = 0.06;
        bird.endZ = tz;
        bird.escapeDirX = Math.cos(escAng);
        bird.escapeDirZ = Math.sin(escAng);
        bird.crumb = slot;
        bird.targetActorPos = null;
        bird.targetYawGetter = null;
        bird.flapSpeed = 23 + Math.random() * 5;
        bird.group.visible = false;
        bird.group.scale.setScalar(bird.baseScale);
        bird.onSnatch = () => {
          if (!snatchNotified) {
            snatchNotified = true;
            callbacks?.onPondBirdSnatch?.();
          }
        };
        bird.onPeck = null;
      }
    }
    return willPondBirdSnatch ? 'pond_bird_snatch' : 'ducks';
  }
  const cottageDoors: CottageDoorSpot[] = [];
  let fireLight: THREE.PointLight | null = null;
  const lampGlowMats: THREE.MeshStandardMaterial[] = [];
  const windowGlowMats: THREE.MeshStandardMaterial[] = [];
  const lampHaloMats: THREE.SpriteMaterial[] = [];
  const lampPoolMats: THREE.MeshBasicMaterial[] = [];
  const lampLightAnchors: LampLightAnchor[] = [];
  const lampPosts: LampPostRecord[] = [];

  // 1. Sunlit Rolling Meadow Terrain with Vertex-Colored Paths
  buildTerrainMesh(root);

  // 2. Four Cozy Pastel Storybook Cottages (widely spaced for an open, breezy village)
  const cottages = [
    {
      x: -30.5,
      z: -1.2,
      rotY: Math.PI / 2,
      wallColor: '#fff5e6',
      roofColor: '#df7e78',
      trimColor: '#f6d7b0',
      doorColor: '#9b6b4c',
      shutterColor: '#8db9c9',
      seed: 11,
      hasBed: true,
      interiorStyle: 'bedroom' as CottageInteriorStyle,
    },
    {
      x: 21.5,
      z: -18.5,
      rotY: -Math.PI * 0.24,
      wallColor: '#fff3c9',
      roofColor: '#7ea888',
      trimColor: '#ffffff',
      doorColor: '#a66e4e',
      shutterColor: '#e99ca9',
      seed: 22,
      hasBed: false,
      interiorStyle: 'empty' as CottageInteriorStyle,
      kind: 'office' as const,
      officeSign: true,
    },
    {
      x: -21.0,
      z: 19.5,
      rotY: Math.PI * 0.76,
      wallColor: '#ffe8de',
      roofColor: '#7e9ec2',
      trimColor: '#fff7ee',
      doorColor: '#8c6248',
      shutterColor: '#f2c97d',
      seed: 33,
      hasBed: false,
      interiorStyle: 'living' as CottageInteriorStyle,
    },
    {
      x: 21.0,
      z: 19.5,
      rotY: -Math.PI * 0.78,
      wallColor: '#e8f4ea',
      roofColor: '#b986a7',
      trimColor: '#fffaf2',
      doorColor: '#996c52',
      shutterColor: '#f4d38c',
      seed: 44,
      hasBed: false,
      interiorStyle: 'kitchen' as CottageInteriorStyle,
    },
  ];

  for (const c of cottages) {
    const cottageGroup = createCottage(c, smokePuffs, windowGlowMats);
    const y = getTerrainHeight(c.x, c.z);
    cottageGroup.position.set(c.x, y - 0.12, c.z);
    cottageGroup.rotation.y = c.rotY;
    root.add(cottageGroup);
    colliders.push({ x: c.x, z: c.z, radius: 3.85, height: 5.4 });

    // Record world-space doorstep cleanly outside the cottage collider (3.85 + 0.53 clearance)
    const doorOffset = new THREE.Vector3(0, 0, 4.5).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      c.rotY
    );
    const dx = c.x + doorOffset.x;
    const dz = c.z + doorOffset.z;
    cottageDoors.push({
      pos: new THREE.Vector3(dx, getTerrainHeight(dx, dz), dz),
      rotY: c.rotY,
      hasBed: c.hasBed,
      interiorStyle: c.interiorStyle,
      kind: 'kind' in c ? c.kind : 'cottage',
    });
  }

  // 3. Village Plaza Details (Signpost, Bench, Stepping Stones)
  const plazaBenchResult = buildPlazaProps(root, colliders);
  const plazaBench = plazaBenchResult.plazaBench;
  const christmasStall = buildChristmasStall(root, colliders, (...args) => spawnLampBurst(...args));
  buildClothingStall(root, colliders);

  // 5. Stylized Puffy Storybook Trees
  buildTrees(root, colliders);

  // 6. Swaying Wildflowers & Meadow Grass Tufts (instanced for low draw calls)
  buildMeadowFlora(root, colliders);

  // 7. Drifting Pastel Clouds
  const cloudMat = buildClouds(root, clouds);

  // 8. Cozy Meadow BBQ & Campfire Grill Area
  const bbqResult = buildBbqArea(root, colliders, flames, sparks);
  fireLight = bbqResult.fireLight;
  const bbqSmokePuffs = bbqResult.bbqSmokePuffs;
  const bbqEmberMat = bbqResult.emberMat;
  const bbqGrillFoods = bbqResult.grillFoods;

  let bbqGrillState: BbqGrillState = 'normal';
  let bbqFireIntensity = 1.0;
  let bbqBurnProgress = 0;
  let bbqFlareElapsed = 0;
  let bbqFlareDuration = 7.4;
  let bbqNextFlareTimer = 28 + Math.random() * 20;
  let bbqReplaceProgress = 0;
  const bbqCharColor = new THREE.Color('#1c1816');
  const bbqScorchEmissive = new THREE.Color('#4d1604');
  const bbqNormalSmokeColor = new THREE.Color('#ffffff');
  const bbqBurntSmokeColor = new THREE.Color('#252220');
  const bbqNormalLightColor = new THREE.Color('#ff9b42');
  const bbqFlareLightColor = new THREE.Color('#ff5e14');

  const applyBbqGrillFoodVisuals = (burn: number, scale: number, liftY: number): void => {
    const clampedBurn = THREE.MathUtils.clamp(burn, 0, 1);
    const scorchGlow =
      bbqGrillState === 'flare'
        ? clampedBurn * Math.max(0, bbqFireIntensity - 1.2) * 0.28
        : 0;
    for (const item of bbqGrillFoods) {
      item.material.color.copy(item.baseColor).lerp(bbqCharColor, clampedBurn);
      item.material.roughness = THREE.MathUtils.lerp(item.baseRoughness, 0.98, clampedBurn);
      item.material.emissive.copy(bbqScorchEmissive);
      item.material.emissiveIntensity = scorchGlow;
      item.mesh.scale.setScalar(Math.max(0.001, scale));
      item.mesh.visible = scale > 0.01;
      item.mesh.position.y = item.baseY + liftY;
    }
  };

  const bbqGrill: BbqGrillController = {
    get state() {
      return bbqGrillState;
    },
    get fireIntensity() {
      return bbqFireIntensity;
    },
    get burnProgress() {
      return bbqBurnProgress;
    },
    startReplace(): boolean {
      if (bbqGrillState !== 'burnt') return false;
      bbqGrillState = 'replacing';
      bbqReplaceProgress = 0;
      return true;
    },
    setReplaceProgress(progress: number): void {
      if (bbqGrillState !== 'replacing') return;
      bbqReplaceProgress = THREE.MathUtils.clamp(progress, 0, 1);
      if (bbqReplaceProgress < 0.45) {
        // Lifting away & clearing the charred food
        const tClear = bbqReplaceProgress / 0.45;
        const scale = Math.max(0.01, 1 - tClear * 0.95);
        const liftY = Math.sin(tClear * Math.PI * 0.5) * 0.22;
        applyBbqGrillFoodVisuals(1, scale, liftY);
      } else if (bbqReplaceProgress < 0.56) {
        // Brief empty grate beat before fresh food lands
        applyBbqGrillFoodVisuals(0, 0.001, 0);
      } else {
        // Placing fresh new corn, sausages, and carrot onto the grill!
        const tPlace = (bbqReplaceProgress - 0.56) / 0.44;
        const overshoot = tPlace < 0.75 ? (tPlace / 0.75) * 1.12 : 1.12 - ((tPlace - 0.75) / 0.25) * 0.12;
        const liftY = (1 - tPlace) * 0.2;
        bbqBurnProgress = 0;
        applyBbqGrillFoodVisuals(0, overshoot, liftY);
      }
    },
    cancelReplace(): void {
      if (bbqGrillState !== 'replacing') return;
      bbqGrillState = 'burnt';
      bbqBurnProgress = 1;
      bbqReplaceProgress = 0;
      applyBbqGrillFoodVisuals(1, 1, 0);
    },
    completeReplace(): void {
      bbqGrillState = 'normal';
      bbqBurnProgress = 0;
      bbqReplaceProgress = 0;
      bbqNextFlareTimer = 65 + Math.random() * 45;
      applyBbqGrillFoodVisuals(0, 1, 0);
    },
    triggerFlare(): void {
      if (bbqGrillState !== 'normal') return;
      bbqGrillState = 'flare';
      bbqFlareElapsed = 0;
      bbqFlareDuration = 6.8 + Math.random() * 2.2;
      bbqBurnProgress = 0;
    },
  };

  // 9. Sparkling Village Pond with Lily Pads, Wooden Pier & Swimming Duckies
  pondWaterMesh = buildVillagePond(root, lilyPads, ducks);

  // 10. Rabbit Boxing & Kung Fu Gym (West) + Romantic Wedding Chapel (East)
  buildBoxingGym(root, colliders, cottageDoors);
  buildWeddingChapel(root, colliders, windowGlowMats, cottageDoors);

  // 11. Sunny Rabbit Playground Park (North: Slide, Swings, Seesaw, Trampoline, Spinner & Boxing Ring!)
  const park = buildPlaygroundPark(root, colliders);

  // 12. Scenic Outer Ring Road (環村外圍馬路), Roadside Parking Lot, Stepped Apartment Building No. 256 & London Eye Ferris Wheel
  buildRingRoad(
    root,
    colliders,
    lampGlowMats,
    lampHaloMats,
    lampPoolMats,
    lampLightAnchors,
    lampPosts
  );
  // 12b. Winding River from the Village Pond under the Ring Road Bridge to the Big Lake behind 木咀兔
  const sharedLampGlowTexture = createLampGlowTexture();
  const riverAndLake = buildRiverAndLake(
    root,
    colliders,
    lampGlowMats,
    lampHaloMats,
    sharedLampGlowTexture
  );
  // 12c. Two Finnish Aurora-viewing Glass Igloos (芬蘭北極光玻璃屋) on the original Big Lake site
  const auroraIgloos = buildAuroraIgloos(
    root,
    colliders,
    lampGlowMats,
    lampHaloMats,
    sharedLampGlowTexture
  );
  // 12d. Scenic SE Footpath connecting Big Lake Pier, Aurora Igloos exit, Balloon Field exit & Ring Road
  buildScenicEastPath(root);
  const baseParkingSpots = buildParkingLot(root, colliders, lampGlowMats);
  const giantBSideSpots = buildGiantBSideParkingLot(root, colliders, lampGlowMats);
  const parkingSpots: VillageParkingSpots = {
    ...baseParkingSpots,
    lambo: giantBSideSpots.lambo,
    iceCream: giantBSideSpots.iceCream,
  };
  buildApartment256(root, colliders, cottageDoors);
  const londonEye = buildLondonEyeWheel(root, colliders);
  const balloonField = buildHotAirBalloonField(root, colliders);
  const rabbitHomes = buildRabbitHomesExterior(root, colliders, cottageDoors);
  const uniqueRabbitHomes = Array.from(new Set(rabbitHomes.values()));
  // 12e. Two Taiwanese Night Market Stalls (掟飛鏢 & 珍珠奶茶) directly behind 巨B's house!
  const nightMarket = buildTaiwanNightMarketStalls(
    root,
    colliders,
    lampGlowMats,
    lampHaloMats,
    sharedLampGlowTexture
  );
  // 12f. Chun Chun's Math Academy (蠢蠢數學學院) north behind the Playground Park across the Ring Road!
  const mathAcademy = buildMathAcademyExterior(
    root,
    colliders,
    cottageDoors,
    lampGlowMats,
    lampHaloMats,
    sharedLampGlowTexture
  );

  // 13. Storybook Wrought-Iron Village Street Lamps (along plaza, lanes, cottages & landmarks)
  buildVillageStreetLamps(
    root,
    colliders,
    lampGlowMats,
    lampHaloMats,
    lampPoolMats,
    lampLightAnchors,
    lampPosts
  );

  // Reusable scratch objects for updating breakable lamppost instanced matrices
  const lampPivotMat = new THREE.Matrix4();
  const lampFallYawMat = new THREE.Matrix4();
  const lampFallXMat = new THREE.Matrix4();
  const lampLocalYawMat = new THREE.Matrix4();
  const lampUnpivotMat = new THREE.Matrix4();
  const lampUpperMat = new THREE.Matrix4();
  const lampFinalMat = new THREE.Matrix4();
  const lampPartObj = new THREE.Object3D();
  const lampZeroMat = new THREE.Matrix4().makeScale(0, 0, 0);

  const applyLampTransform = (rec: LampPostRecord): void => {
    if (rec.state === 'intact') {
      lampPartObj.position.set(rec.x, rec.y, rec.z);
      lampPartObj.rotation.set(0, rec.yaw, 0);
      lampPartObj.scale.set(1, 1, 1);
      lampPartObj.updateMatrix();
      lampUpperMat.copy(lampPartObj.matrix);
    } else {
      lampPivotMat.makeTranslation(rec.x, rec.y + rec.snapY, rec.z);
      lampFallYawMat.makeRotationY(rec.fallYaw);
      lampFallXMat.makeRotationX(rec.fallAngle);
      lampLocalYawMat.makeRotationY(rec.yaw - rec.fallYaw);
      lampUnpivotMat.makeTranslation(0, -rec.snapY, 0);
      lampUpperMat
        .copy(lampPivotMat)
        .multiply(lampFallYawMat)
        .multiply(lampFallXMat)
        .multiply(lampLocalYawMat)
        .multiply(lampUnpivotMat);
    }

    const isIntact = rec.state === 'intact';
    for (const part of rec.parts) {
      if (part.hideWhenBroken && !isIntact) {
        part.inst.setMatrixAt(part.index, lampZeroMat);
      } else {
        lampPartObj.position.set(part.px, part.py, part.pz);
        lampPartObj.rotation.set(part.rx ?? 0, 0, 0);
        lampPartObj.scale.set(1, 1, 1);
        lampPartObj.updateMatrix();
        lampFinalMat.multiplyMatrices(lampUpperMat, lampPartObj.matrix);
        part.inst.setMatrixAt(part.index, lampFinalMat);
      }
      part.inst.instanceMatrix.needsUpdate = true;
    }

    rec.halo.visible = isIntact;
    if (rec.poolInst && rec.poolIndex !== undefined) {
      const fwdOffset = rec.kind === 'road' ? 0.65 : 0;
      lampPartObj.position.set(
        rec.x + Math.sin(rec.yaw) * fwdOffset,
        rec.y + (rec.kind === 'road' ? 0.06 : 0.055),
        rec.z + Math.cos(rec.yaw) * fwdOffset
      );
      lampPartObj.rotation.set(-Math.PI / 2, 0, 0);
      lampPartObj.scale.setScalar(isIntact ? 1 : 0);
      lampPartObj.updateMatrix();
      rec.poolInst.setMatrixAt(rec.poolIndex, lampPartObj.matrix);
      rec.poolInst.instanceMatrix.needsUpdate = true;
    }
    rec.dirty = false;
  };

  // Pooled spark / sparkle particles for lamppost break & repair effects
  const maxLampBursts = 36;
  const lampBurstGeo = new THREE.OctahedronGeometry(0.07, 0);
  const lampBurstMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lampBurstInst = new THREE.InstancedMesh(lampBurstGeo, lampBurstMat, maxLampBursts);
  lampBurstInst.frustumCulled = false;
  const lampBursts: LampBurstParticle[] = [];
  const sparkColor = new THREE.Color();
  for (let i = 0; i < maxLampBursts; i++) {
    lampBursts.push({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.4,
      size: 1,
    });
    lampBurstInst.setMatrixAt(i, lampZeroMat);
    lampBurstInst.setColorAt(i, sparkColor.set('#ffe27a'));
  }
  lampBurstInst.instanceMatrix.needsUpdate = true;
  if (lampBurstInst.instanceColor) lampBurstInst.instanceColor.needsUpdate = true;
  lampBurstInst.visible = false;
  root.add(lampBurstInst);
  let lampBurstCursor = 0;
  let activeLampBurstCount = 0;

  const spawnLampBurst = (
    x: number,
    y: number,
    z: number,
    count: number,
    colors: string[],
    speedMin: number,
    speedMax: number,
    upMin: number,
    upMax: number,
    size = 1
  ): void => {
    for (let i = 0; i < count; i++) {
      const idx = lampBurstCursor;
      lampBurstCursor = (lampBurstCursor + 1) % maxLampBursts;
      const p = lampBursts[idx];
      if (!p.active) activeLampBurstCount++;
      const ang = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 0.16;
      p.y = y + (Math.random() - 0.5) * 0.12;
      p.z = z + (Math.random() - 0.5) * 0.16;
      p.vx = Math.cos(ang) * spd;
      p.vy = upMin + Math.random() * (upMax - upMin);
      p.vz = Math.sin(ang) * spd;
      p.maxLife = 0.28 + Math.random() * 0.28;
      p.life = p.maxLife;
      p.size = size * (0.7 + Math.random() * 0.65);
      sparkColor.set(colors[Math.floor(Math.random() * colors.length)]);
      lampBurstInst.setColorAt(idx, sparkColor);
    }
    if (lampBurstInst.instanceColor) lampBurstInst.instanceColor.needsUpdate = true;
    lampBurstInst.visible = true;
  };

  // Reusable pool of up to 8 dynamic PointLights that follow the closest street lamps to the player.
  // Quality presets control how many are active at once (3 on low, 5/6 on medium, 6/8 on high).
  const lampLightPoolSize = Math.min(8, lampLightAnchors.length);
  const lampPointLights: THREE.PointLight[] = [];
  for (let i = 0; i < lampLightPoolSize; i++) {
    const pointLight = new THREE.PointLight('#ffd28a', 0, 20, 1.55);
    pointLight.visible = false;
    root.add(pointLight);
    lampPointLights.push(pointLight);
  }
  let maxActiveLampLights = Math.min(IS_MOBILE ? 5 : 6, lampPointLights.length);
  const lampAnchorOrder = lampLightAnchors.map((_, idx) => idx);

  const lampOffColor = new THREE.Color('#efe9dc');
  const lampOnColor = new THREE.Color('#fff5d1');
  const lampEmissiveColor = new THREE.Color('#ffbe55');
  let currentLampFactor = -1;
  let lastWindowFactor = -1;
  let lastCloudEmissiveIntensity = -1;
  const lastCloudColor = new THREE.Color(-1, -1, -1);
  const lastCloudEmissive = new THREE.Color(-1, -1, -1);
  const balloonCloudTmpPos = new THREE.Vector3();
  const cloudBlownBalloonIndices = new Set<number>();
  let fireworkSkyClear = false;

  return {
    root,
    colliders,
    lampPosts,
    christmasStall,
    plazaBench,
    auroraIglooBeds: auroraIgloos.beds,
    snowPianoSpot: auroraIgloos.snowPianoSpot,
    snowPianoYaw: auroraIgloos.snowPianoYaw,
    triggerSnowPianoPlay: auroraIgloos.triggerPianoPlay,
    releaseSnowPianoRabbit: auroraIgloos.releaseSnowPianoRabbit,
    isWangAtSnowPiano: auroraIgloos.isWangAtSnowPiano,
    isLeungAtSnowPiano: auroraIgloos.isLeungAtSnowPiano,
    getAuroraDialogueClouds: auroraIgloos.getDialogueClouds,
    nightMarket,
    bbqSpot: bbqResult.center,
    bbqSeats: bbqResult.seats,
    bbqGrill,
    pondSpots,
    tossDuckFood,
    spawnPondRipple,
    boxingRingCenter: park.boxingRingCenter,
    boxingStageTopCenter: park.boxingStageTopCenter,
    bandShowButtonPos: park.bandShowButtonPos,
    bandShowButtonGroup: park.bandShowButtonGroup,
    setBandShowButtonActive: park.setBandShowButtonActive,
    trampolineSpot: park.trampolineSpot,
    parkPlaySpots: park.playSpots,
    slidePath: park.slidePath,
    spinner: park.spinner,
    swingSet: park.swingSet,
    seesaw: park.seesaw,
    cottageDoors,
    rabbitHomes,
    setRabbitHomeOccupied(rabbitId: string, occupied: boolean) {
      rabbitHomes.get(rabbitId)?.setOccupied(occupied);
    },
    setRabbitHomeGathering(homeId: string, activity: HomeGatheringActivity | null) {
      rabbitHomes.get(homeId)?.setGathering(activity);
    },
    parkingSpots,
    londonEye,
    balloonField,
    getCloudBlownBalloonIndices() {
      return cloudBlownBalloonIndices;
    },
    setFireworkSkyClear(active: boolean) {
      fireworkSkyClear = active;
    },
    breakLampPost(id: number, hitDirX: number, hitDirZ: number, impactSpeed = 6): boolean {
      const rec = lampPosts[id];
      if (!rec || rec.state !== 'intact') return false;
      const len = Math.hypot(hitDirX, hitDirZ);
      const fx = len > 1e-4 ? hitDirX / len : Math.sin(rec.yaw);
      const fz = len > 1e-4 ? hitDirZ / len : Math.cos(rec.yaw);
      rec.state = 'falling';
      rec.collider.disabled = true;
      rec.fallYaw = Math.atan2(fx, fz);
      rec.fallAngle = 0.04;
      rec.fallVel = 2.0 + THREE.MathUtils.clamp(Math.abs(impactSpeed) * 0.28, 0, 3.8);
      rec.bounces = 0;
      rec.repairProgress = 0;
      rec.dirty = true;
      applyLampTransform(rec);
      spawnLampBurst(
        rec.x,
        rec.y + rec.snapY,
        rec.z,
        12,
        rec.kind === 'road'
          ? ['#ffe580', '#fff7cc', '#c99b6d', '#ffa84c']
          : ['#ffe580', '#fff7cc', '#9be4ff', '#ffb84d'],
        1.4,
        4.2,
        2.0,
        5.0,
        1.15
      );
      return true;
    },
    startRepairLampPost(id: number): boolean {
      const rec = lampPosts[id];
      if (!rec || rec.state !== 'broken') return false;
      rec.state = 'repairing';
      rec.repairProgress = 0;
      rec.sparkAccum = 0;
      rec.dirty = true;
      return true;
    },
    setLampRepairProgress(id: number, progress: number): void {
      const rec = lampPosts[id];
      if (!rec || rec.state !== 'repairing') return;
      rec.repairProgress = THREE.MathUtils.clamp(progress, 0, 1);
      if (rec.repairProgress < 0.55) {
        const wobble = Math.sin(rec.repairProgress * 44) * 0.035;
        rec.fallAngle = rec.targetFallAngle - Math.abs(wobble);
      } else {
        const liftT = (rec.repairProgress - 0.55) / 0.45;
        const c1 = 1.70158;
        const c3 = c1 + 1;
        const eased = 1 + c3 * Math.pow(liftT - 1, 3) + c1 * Math.pow(liftT - 1, 2);
        rec.fallAngle = rec.targetFallAngle * (1 - eased);
      }
      rec.dirty = true;
    },
    cancelRepairLampPost(id: number): void {
      const rec = lampPosts[id];
      if (!rec || rec.state !== 'repairing') return;
      rec.state = 'broken';
      rec.fallAngle = rec.targetFallAngle;
      rec.repairProgress = 0;
      rec.dirty = true;
      applyLampTransform(rec);
    },
    completeRepairLampPost(id: number): void {
      const rec = lampPosts[id];
      if (!rec || rec.state === 'intact') return;
      rec.state = 'intact';
      rec.fallAngle = 0;
      rec.fallVel = 0;
      rec.bounces = 0;
      rec.repairProgress = 0;
      rec.collider.disabled = false;
      rec.dirty = true;
      applyLampTransform(rec);
      spawnLampBurst(
        rec.x,
        rec.y + rec.snapY + 0.45,
        rec.z,
        14,
        ['#fff5b8', '#ffd24d', '#8ef5c8', '#ffffff'],
        1.2,
        3.6,
        2.2,
        5.4,
        1.2
      );
    },
    setAtmosphere(
      lampFactor: number,
      windowFactor: number,
      cloudColor: THREE.Color,
      cloudEmissive: THREE.Color,
      cloudEmissiveIntensity: number
    ) {
      if (
        Math.abs(lampFactor - currentLampFactor) < 1e-4 &&
        Math.abs(windowFactor - lastWindowFactor) < 1e-4 &&
        Math.abs(cloudEmissiveIntensity - lastCloudEmissiveIntensity) < 1e-4 &&
        Math.abs(cloudColor.r - lastCloudColor.r) < 1e-4 &&
        Math.abs(cloudColor.g - lastCloudColor.g) < 1e-4 &&
        Math.abs(cloudColor.b - lastCloudColor.b) < 1e-4 &&
        Math.abs(cloudEmissive.r - lastCloudEmissive.r) < 1e-4 &&
        Math.abs(cloudEmissive.g - lastCloudEmissive.g) < 1e-4 &&
        Math.abs(cloudEmissive.b - lastCloudEmissive.b) < 1e-4
      ) {
        return;
      }
      currentLampFactor = lampFactor;
      lastWindowFactor = windowFactor;
      lastCloudEmissiveIntensity = cloudEmissiveIntensity;
      lastCloudColor.copy(cloudColor);
      lastCloudEmissive.copy(cloudEmissive);

      const lampsActive = lampFactor > 0.015;
      for (const mat of lampGlowMats) {
        mat.color.copy(lampOffColor).lerp(lampOnColor, lampFactor);
        mat.emissive.copy(lampEmissiveColor);
        mat.emissiveIntensity = lampFactor * 1.725;
      }
      for (const mat of lampHaloMats) {
        mat.opacity = lampFactor * 0.435;
        mat.visible = lampsActive;
      }
      for (const mat of lampPoolMats) {
        mat.opacity = lampFactor * 0.195;
        mat.visible = lampsActive;
      }
      for (let i = 0; i < lampPointLights.length; i++) {
        const active = lampsActive && i < maxActiveLampLights;
        lampPointLights[i].visible = active;
        lampPointLights[i].intensity = active ? lampFactor * 7.125 : 0;
      }
      for (const mat of windowGlowMats) {
        mat.emissiveIntensity = 0.14 + windowFactor * 1.1;
      }
      cloudMat.color.copy(cloudColor);
      cloudMat.emissive.copy(cloudEmissive);
      cloudMat.emissiveIntensity = cloudEmissiveIntensity;
    },
    setMaxLampLights(maxLights: number) {
      maxActiveLampLights = Math.max(0, Math.min(maxLights, lampPointLights.length));
      const lampsActive = currentLampFactor > 0.015;
      for (let i = 0; i < lampPointLights.length; i++) {
        const active = lampsActive && i < maxActiveLampLights;
        lampPointLights[i].visible = active;
        if (!active) {
          lampPointLights[i].intensity = 0;
        }
      }
    },
    updateLod(cameraPos: THREE.Vector3, detailDistance: number, cullDistance: number) {
      const detailSq = detailDistance * detailDistance;
      const cullSq = cullDistance * cullDistance;
      const seenHomes = new Set<RabbitHomeExteriorRecord>();
      for (const rec of rabbitHomes.values()) {
        if (seenHomes.has(rec)) continue;
        seenHomes.add(rec);
        const dx = rec.houseCenter.x - cameraPos.x;
        const dz = rec.houseCenter.z - cameraPos.z;
        const dSq = dx * dx + dz * dz;
        rec.setLod(dSq <= cullSq, dSq <= detailSq);
      }
      const eyeDx = londonEye.center.x - cameraPos.x;
      const eyeDz = londonEye.center.z - cameraPos.z;
      const eyeDetailDist = detailDistance * 1.35;
      londonEye.setDetailVisible(eyeDx * eyeDx + eyeDz * eyeDz <= eyeDetailDist * eyeDetailDist);

      const iglooDx = auroraIgloos.center.x - cameraPos.x;
      const iglooDz = auroraIgloos.center.z - cameraPos.z;
      const iglooCullDist = cullDistance + 14;
      auroraIgloos.setLod(iglooDx * iglooDx + iglooDz * iglooDz <= iglooCullDist * iglooCullDist);
    },
    update(
      dt: number,
      elapsed: number,
      focusPos?: THREE.Vector3,
      snowPianoCtx?: SnowPianoContext
    ) {
      park.update(dt, elapsed);
      christmasStall.update(dt);
      londonEye.update(dt, elapsed, Math.max(0, currentLampFactor));
      balloonField.update(dt, elapsed, Math.max(0, currentLampFactor));
      riverAndLake.update(dt, elapsed);
      auroraIgloos.update(dt, elapsed, snowPianoCtx);
      nightMarket.update(dt, elapsed);
      mathAcademy.update(dt, elapsed);
      // Gentle shimmering pond water, bobbing lily pads & swimming duckies
      if (pondWaterMesh) {
        pondWaterMesh.position.y = -0.14 + Math.sin(elapsed * 1.8) * 0.018;
      }
      for (let i = 0; i < lilyPads.length; i++) {
        lilyPads[i].position.y = -0.12 + Math.sin(elapsed * 2.1 + i * 1.3) * 0.022;
        lilyPads[i].rotation.y += dt * (i % 2 === 0 ? 0.08 : -0.06);
      }
      // Update flying/floating bread crumbs & expanding pond ripples
      const waterSurfaceY = -0.045 + Math.sin(elapsed * 1.8) * 0.018;
      for (const crumb of pondCrumbs) {
        if (!crumb.active || crumb.snatched) continue;
        if (crumb.heldInHand) {
          crumb.life -= dt;
          if (crumb.life <= 0 || !crumb.holderPos) {
            crumb.active = false;
            crumb.heldInHand = false;
            crumb.claimedByBird = false;
            crumb.mesh.visible = false;
            continue;
          }
          computeFeederHandPos(
            crumb.holderPos,
            crumb.holderYawGetter,
            crumb.holderHandGetter,
            birdTmpWorldPos
          );
          crumb.mesh.position.set(
            birdTmpWorldPos.x,
            birdTmpWorldPos.y + Math.sin(elapsed * 10 + crumb.phase) * 0.02,
            birdTmpWorldPos.z
          );
          crumb.mesh.rotation.y += dt * 3;
          continue;
        }
        if (crumb.flying) {
          crumb.flightT += dt / crumb.flightDur;
          if (crumb.flightT >= 1) {
            crumb.flying = false;
            crumb.mesh.position.set(crumb.targetX, waterSurfaceY, crumb.targetZ);
            spawnPondRipple(crumb.targetX, crumb.targetZ, 0xffffff, 1.35);
          } else {
            const p = crumb.flightT;
            const cx = THREE.MathUtils.lerp(crumb.startX, crumb.targetX, p);
            const cz = THREE.MathUtils.lerp(crumb.startZ, crumb.targetZ, p);
            const cy =
              THREE.MathUtils.lerp(crumb.startY, waterSurfaceY, p) +
              Math.sin(p * Math.PI) * crumb.arcHeight;
            crumb.mesh.position.set(cx, cy, cz);
            crumb.mesh.rotation.x += dt * 7;
            crumb.mesh.rotation.y += dt * 5;
          }
        } else {
          crumb.life -= dt;
          if (crumb.life <= 0) {
            crumb.active = false;
            crumb.claimedByBird = false;
            crumb.mesh.visible = false;
            continue;
          }
          crumb.mesh.position.y = waterSurfaceY + Math.sin(elapsed * 4.2 + crumb.phase) * 0.014;
          if (crumb.life < 1.2) {
            crumb.mesh.scale.setScalar(Math.max(0.01, crumb.life / 1.2));
          }
        }
      }

      // Update swooping cheeky birds (pond-snatch, hand-snatch, and head-pecking ambush!)
      for (const bird of pondBirds) {
        if (!bird.active) continue;
        if (bird.phase === 'delay') {
          bird.delay -= dt;
          if (bird.delay <= 0) {
            bird.phase = 'swoop';
            bird.t = 0;
            bird.group.position.set(bird.startX, bird.startY, bird.startZ);
            bird.group.visible = true;
          }
          continue;
        }

        bird.t += dt / bird.dur;
        const u = Math.min(1, bird.t);
        const inv = 1 - u;

        if (bird.phase === 'swoop') {
          // Track live target position (pond crumb, bunny's outstretched hand, or bunny's actual head!)
          if (bird.role === 'pondSnatch' && bird.crumb && bird.crumb.active) {
            bird.endX = bird.crumb.targetX;
            bird.endY = waterSurfaceY + 0.09;
            bird.endZ = bird.crumb.targetZ;
          } else if (bird.role === 'handSnatch' && bird.targetActorPos) {
            computeFeederHandPos(
              bird.targetActorPos,
              bird.targetYawGetter,
              bird.getHandWorldPos,
              birdTmpWorldPos
            );
            bird.endX = birdTmpWorldPos.x;
            bird.endY = birdTmpWorldPos.y;
            bird.endZ = birdTmpWorldPos.z;
          } else if (bird.role === 'headPeck' && bird.targetActorPos) {
            computeFeederHeadPos(bird.targetActorPos, bird.getHeadWorldPos, birdTmpWorldPos);
            bird.endX = birdTmpWorldPos.x + Math.cos(bird.peckSideAngle) * bird.peckRadius;
            bird.endY = birdTmpWorldPos.y + bird.peckHeightOffset;
            bird.endZ = birdTmpWorldPos.z + Math.sin(bird.peckSideAngle) * bird.peckRadius;
          }

          const bx = inv * inv * bird.startX + 2 * inv * u * bird.midX + u * u * bird.endX;
          const by = inv * inv * bird.startY + 2 * inv * u * bird.midY + u * u * bird.endY;
          const bz = inv * inv * bird.startZ + 2 * inv * u * bird.midZ + u * u * bird.endZ;
          const vx = 2 * inv * (bird.midX - bird.startX) + 2 * u * (bird.endX - bird.midX);
          const vy = 2 * inv * (bird.midY - bird.startY) + 2 * u * (bird.endY - bird.midY);
          const vz = 2 * inv * (bird.midZ - bird.startZ) + 2 * u * (bird.endZ - bird.midZ);

          bird.group.position.set(bx, by, bz);
          const horiz = Math.hypot(vx, vz);
          bird.group.rotation.y = Math.atan2(vx, vz);
          bird.group.rotation.x = THREE.MathUtils.clamp(Math.atan2(-vy, Math.max(0.01, horiz)), -0.95, 0.95);
          bird.group.rotation.z = Math.sin(u * Math.PI) * 0.22;

          // Rapid wing flap, then tucked glide right at the dive grab
          const flapAmp = u > 0.72 ? 0.35 : 0.92;
          const flap = Math.sin(elapsed * bird.flapSpeed + bird.flapPhase) * flapAmp;
          bird.leftWing.rotation.z = flap;
          bird.rightWing.rotation.z = -flap;

          if (bird.t >= 1) {
            if (bird.role === 'headPeck') {
              // Begin buzzing & dart-pecking around the bunny's head like persistent flies!
              bird.phase = 'peck';
              bird.t = 0;
              bird.dur = 1.85 + Math.random() * 0.35;
              if (bird.onPeck) {
                const cb = bird.onPeck;
                bird.onPeck = null;
                cb();
              }
            } else {
              // Snatch the crumb (either off the pond water or right out of the bunny's hand!)
              if (bird.crumb && bird.crumb.active) {
                bird.crumb.snatched = true;
                bird.crumb.flying = false;
                bird.crumb.heldInHand = false;
                if (bird.role === 'pondSnatch') {
                  spawnPondRipple(bird.endX, bird.endZ, 0xdff6ff, 1.75);
                }
              }
              if (bird.onSnatch) {
                const cb = bird.onSnatch;
                bird.onSnatch = null;
                cb();
              }
              if (bird.role === 'pondSnatch') {
                for (const duck of ducks) {
                  duck.disappointedTimer = Math.max(duck.disappointedTimer, 1.45);
                }
              }
              // Climb rapidly up and away into the sky with the stolen crumb
              const escDist = 13.5 + Math.random() * 3.5;
              bird.phase = 'escape';
              bird.t = 0;
              bird.dur = 1.35 + Math.random() * 0.32;
              bird.startX = bird.endX;
              bird.startY = bird.endY;
              bird.startZ = bird.endZ;
              bird.midX = bird.endX + bird.escapeDirX * (escDist * 0.42);
              bird.midY = bird.endY + 3.1 + Math.random() * 1.1;
              bird.midZ = bird.endZ + bird.escapeDirZ * (escDist * 0.42);
              bird.endX = bird.endX + bird.escapeDirX * escDist;
              bird.endY = 9.5 + Math.random() * 2.5;
              bird.endZ = bird.endZ + bird.escapeDirZ * escDist;
            }
          }
        } else if (bird.phase === 'peck') {
          // Buzz erratically around the bunny's head like flies, darting in sharply to peck!
          if (bird.targetActorPos) {
            computeFeederHeadPos(bird.targetActorPos, bird.getHeadWorldPos, birdTmpWorldPos);
          } else {
            birdTmpWorldPos.set(bird.endX, bird.endY, bird.endZ);
          }
          const headX = birdTmpWorldPos.x;
          const headY = birdTmpWorldPos.y;
          const headZ = birdTmpWorldPos.z;

          const orbitAng =
            bird.peckSideAngle +
            u * bird.dur * bird.peckOrbitSpeed * bird.peckOrbitDir +
            Math.sin(elapsed * 13.5 + bird.flapPhase) * 0.24;
          // Sharp fly-like dart-in pulses right onto the head/crown
          const rawWave = Math.max(0, Math.sin(elapsed * 9.5 + bird.flapPhase));
          const dart = rawWave * rawWave * rawWave;
          const rad = THREE.MathUtils.lerp(bird.peckRadius, 0.2, dart);
          const buzzY =
            Math.sin(elapsed * 19 + bird.flapPhase * 1.7) * 0.085 +
            Math.cos(elapsed * 11 + bird.flapPhase) * 0.05;
          const bx = headX + Math.cos(orbitAng) * rad;
          const bz = headZ + Math.sin(orbitAng) * rad;
          const by = headY + THREE.MathUtils.lerp(bird.peckHeightOffset, -0.02, dart) + buzzY;

          bird.group.position.set(bx, by, bz);
          // When darting in, aim beak straight at the head; while buzzing around, bank along tangent
          const tangentYaw = Math.atan2(
            -Math.sin(orbitAng) * bird.peckOrbitDir,
            Math.cos(orbitAng) * bird.peckOrbitDir
          );
          const inwardYaw = Math.atan2(headX - bx, headZ - bz);
          const yawDelta = Math.atan2(
            Math.sin(inwardYaw - tangentYaw),
            Math.cos(inwardYaw - tangentYaw)
          );
          bird.group.rotation.y = tangentYaw + yawDelta * Math.min(1, dart * 1.6);
          bird.group.rotation.x = 0.12 + dart * 0.92;
          bird.group.rotation.z =
            -bird.peckOrbitDir * 0.34 * (1 - dart) + Math.sin(elapsed * 28 + bird.flapPhase) * 0.18;

          const flap = Math.sin(elapsed * bird.flapSpeed + bird.flapPhase) * 1.16;
          bird.leftWing.rotation.z = flap;
          bird.rightWing.rotation.z = -flap;

          if (bird.t >= 1) {
            const escDist = 13.0 + Math.random() * 3.0;
            bird.phase = 'escape';
            bird.t = 0;
            bird.dur = 1.25 + Math.random() * 0.28;
            bird.startX = bx;
            bird.startY = by;
            bird.startZ = bz;
            bird.midX = bx + bird.escapeDirX * (escDist * 0.4);
            bird.midY = by + 3.4 + Math.random() * 1.0;
            bird.midZ = bz + bird.escapeDirZ * (escDist * 0.4);
            bird.endX = bx + bird.escapeDirX * escDist;
            bird.endY = 9.8 + Math.random() * 2.2;
            bird.endZ = bz + bird.escapeDirZ * escDist;
          }
        } else {
          // Escape phase: fly high away carrying the crumb in beak (if any)
          const bx = inv * inv * bird.startX + 2 * inv * u * bird.midX + u * u * bird.endX;
          const by = inv * inv * bird.startY + 2 * inv * u * bird.midY + u * u * bird.endY;
          const bz = inv * inv * bird.startZ + 2 * inv * u * bird.midZ + u * u * bird.endZ;
          const vx = 2 * inv * (bird.midX - bird.startX) + 2 * u * (bird.endX - bird.midX);
          const vy = 2 * inv * (bird.midY - bird.startY) + 2 * u * (bird.endY - bird.midY);
          const vz = 2 * inv * (bird.midZ - bird.startZ) + 2 * u * (bird.endZ - bird.midZ);

          bird.group.position.set(bx, by, bz);
          const horiz = Math.hypot(vx, vz);
          bird.group.rotation.y = Math.atan2(vx, vz);
          bird.group.rotation.x = THREE.MathUtils.clamp(Math.atan2(-vy, Math.max(0.01, horiz)), -0.95, 0.95);
          bird.group.rotation.z = Math.sin(elapsed * 8 + bird.flapPhase) * 0.14;

          const flap = Math.sin(elapsed * (bird.flapSpeed * 1.15) + bird.flapPhase) * 1.05;
          bird.leftWing.rotation.z = flap;
          bird.rightWing.rotation.z = -flap;

          const scaleFade = u > 0.8 ? Math.max(0.01, (1 - u) / 0.2) : 1;
          bird.group.scale.setScalar(bird.baseScale * scaleFade);

          if (bird.crumb && bird.crumb.active && bird.crumb.snatched) {
            bird.group.updateMatrixWorld(true);
            bird.beakAnchor.getWorldPosition(birdTmpWorldPos);
            bird.crumb.mesh.position.copy(birdTmpWorldPos);
            bird.crumb.mesh.scale.setScalar(0.95 * scaleFade);
          }

          if (bird.t >= 1) {
            if (bird.crumb) {
              bird.crumb.active = false;
              bird.crumb.heldInHand = false;
              bird.crumb.claimedByBird = false;
              bird.crumb.snatched = false;
              bird.crumb.holderPos = null;
              bird.crumb.holderYawGetter = null;
              bird.crumb.holderHandGetter = null;
              bird.crumb.mesh.visible = false;
              bird.crumb = null;
            }
            bird.targetActorPos = null;
            bird.targetYawGetter = null;
            bird.getHeadWorldPos = null;
            bird.getHandWorldPos = null;
            bird.active = false;
            bird.group.visible = false;
          }
        }
      }

      for (const ripple of pondRipples) {
        if (!ripple.active) continue;
        ripple.life += dt;
        const p = ripple.life / ripple.maxLife;
        if (p >= 1) {
          ripple.active = false;
          ripple.mesh.visible = false;
          continue;
        }
        ripple.mesh.position.y = waterSurfaceY + 0.01;
        ripple.mesh.scale.setScalar(0.35 + p * ripple.maxScale);
        ripple.mat.opacity = (1 - p) * 0.68;
      }

      for (const duck of ducks) {
        // Look for the nearest floating bread crumb; otherwise glide in lazy circles
        let nearestCrumb: PondCrumb | null = null;
        let nearestDistSq = Infinity;
        for (const crumb of pondCrumbs) {
          if (!crumb.active || crumb.flying || crumb.snatched || crumb.heldInHand) continue;
          const cdx = crumb.targetX - duck.x;
          const cdz = crumb.targetZ - duck.z;
          const dSq = cdx * cdx + cdz * cdz;
          if (dSq < nearestDistSq) {
            nearestDistSq = dSq;
            nearestCrumb = crumb;
          }
        }

        let targetX: number;
        let targetZ: number;
        let swimSpeed: number;
        let targetYaw: number;
        if (nearestCrumb) {
          targetX = nearestCrumb.targetX;
          targetZ = nearestCrumb.targetZ;
          swimSpeed = 1.95;
          const dx = targetX - duck.x;
          const dz = targetZ - duck.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.34) {
            if (!nearestCrumb.claimedByBird) {
              nearestCrumb.active = false;
              nearestCrumb.mesh.visible = false;
              duck.peckTimer = 0.45;
              duck.disappointedTimer = 0;
              spawnPondRipple(duck.x, duck.z, 0xfff3c4, 1.5);
            }
          } else {
            const step = Math.min(dist, swimSpeed * dt);
            duck.x += (dx / dist) * step;
            duck.z += (dz / dist) * step;
          }
          targetYaw = dist > 0.02 ? Math.atan2(dx, dz) : duck.yaw;
        } else {
          const ang = elapsed * duck.speed + duck.phase;
          targetX = POND_CENTER.x + Math.cos(ang) * duck.radius;
          targetZ = POND_CENTER.z + Math.sin(ang) * duck.radius;
          const dx = targetX - duck.x;
          const dz = targetZ - duck.z;
          const dist = Math.hypot(dx, dz);
          swimSpeed = duck.disappointedTimer > 0.45 ? 0.35 : 1.15;
          if (dist > 0.08) {
            const step = Math.min(dist, swimSpeed * dt);
            duck.x += (dx / dist) * step;
            duck.z += (dz / dist) * step;
            targetYaw = Math.atan2(dx, dz);
          } else {
            duck.x = targetX;
            duck.z = targetZ;
            targetYaw = duck.speed >= 0 ? -ang : -ang + Math.PI;
          }
        }

        if (duck.peckTimer > 0) {
          duck.peckTimer = Math.max(0, duck.peckTimer - dt);
        }
        if (duck.disappointedTimer > 0) {
          duck.disappointedTimer = Math.max(0, duck.disappointedTimer - dt);
        }
        const peckDip = duck.peckTimer > 0 ? Math.sin((duck.peckTimer / 0.45) * Math.PI) : 0;
        const disappointFade = !nearestCrumb && duck.disappointedTimer > 0
          ? Math.min(1, duck.disappointedTimer / 0.6)
          : 0;
        const yawDiff = Math.atan2(Math.sin(targetYaw - duck.yaw), Math.cos(targetYaw - duck.yaw));
        duck.yaw += yawDiff * (1 - Math.exp(-7 * dt));

        duck.group.position.set(
          duck.x,
          -0.1 + Math.sin(elapsed * (nearestCrumb ? 8.5 : 4.5) + duck.phase) * 0.025 + peckDip * 0.06,
          duck.z
        );
        duck.group.rotation.y = duck.yaw;
        duck.group.rotation.x = peckDip * 0.48 + disappointFade * 0.14;
        duck.group.rotation.z = disappointFade * Math.sin(elapsed * 20 + duck.phase) * 0.24;
      }
      // BBQ fire flare-up state machine (sometimes roars up huge and chars the food on the grill!)
      let targetFireIntensity = 1.0;
      if (bbqGrillState === 'normal') {
        bbqNextFlareTimer -= dt;
        if (bbqNextFlareTimer <= 0) {
          bbqGrillState = 'flare';
          bbqFlareElapsed = 0;
          bbqFlareDuration = 6.8 + Math.random() * 2.2;
          bbqBurnProgress = 0;
        }
      } else if (bbqGrillState === 'flare') {
        bbqFlareElapsed += dt;
        const flareT = THREE.MathUtils.clamp(bbqFlareElapsed / bbqFlareDuration, 0, 1);
        // Roar up dramatically, peak high above the grate, then ease slightly toward burnt
        if (flareT < 0.78) {
          targetFireIntensity = 2.65 + Math.sin(elapsed * 9.5) * 0.25;
        } else {
          const coolT = (flareT - 0.78) / 0.22;
          targetFireIntensity = THREE.MathUtils.lerp(2.65, 1.3, coolT);
        }
        bbqBurnProgress = THREE.MathUtils.clamp(flareT / 0.86, 0, 1);
        applyBbqGrillFoodVisuals(bbqBurnProgress, 1, 0);
        if (bbqFlareElapsed >= bbqFlareDuration) {
          bbqGrillState = 'burnt';
          bbqBurnProgress = 1;
          applyBbqGrillFoodVisuals(1, 1, 0);
        }
      } else if (bbqGrillState === 'burnt') {
        targetFireIntensity = 1.08;
      } else if (bbqGrillState === 'replacing') {
        targetFireIntensity = 0.85;
      }
      bbqFireIntensity += (targetFireIntensity - bbqFireIntensity) * (1 - Math.exp(-3.4 * dt));
      bbqEmberMat.emissiveIntensity = 1.3 * bbqFireIntensity;

      // Flickering campfire flames & sparks
      const flareBoost = Math.max(0, bbqFireIntensity - 1.0);
      const flameSpeedMult = 1 + flareBoost * 0.55;
      for (const f of flames) {
        const fMat = f.mesh.material as THREE.MeshStandardMaterial;
        if (f.flareOnly) {
          const extraAlpha = THREE.MathUtils.clamp((bbqFireIntensity - 1.2) / 1.35, 0, 1);
          if (extraAlpha <= 0.01) {
            f.mesh.visible = false;
            continue;
          }
          f.mesh.visible = true;
          const flicker =
            Math.sin(elapsed * 14 * flameSpeedMult + f.phase) * 0.22 +
            Math.cos(elapsed * 21 * flameSpeedMult + f.phase) * 0.1;
          const wScale = f.baseScale * (0.65 + extraAlpha * 0.85) * (1 - flicker * 0.28);
          const hScale = f.baseScale * (0.35 + extraAlpha * 1.95) * (1 + flicker);
          f.mesh.scale.set(wScale, hScale, wScale);
          f.mesh.position.y = f.baseY + extraAlpha * 0.34 + flicker * 0.12;
          f.mesh.rotation.y = elapsed * 3.4 + f.phase;
          fMat.emissiveIntensity = 1.65 + extraAlpha * 1.1;
          continue;
        }
        const flicker =
          Math.sin(elapsed * 11 * flameSpeedMult + f.phase) * (0.16 + flareBoost * 0.06) +
          Math.cos(elapsed * 17 * flameSpeedMult + f.phase) * (0.08 + flareBoost * 0.03);
        const widthMult = 1 + flareBoost * 0.42;
        const heightMult = 1 + flareBoost * 0.92;
        f.mesh.scale.set(
          f.baseScale * widthMult * (1 - flicker * 0.35),
          f.baseScale * heightMult * (1 + flicker),
          f.baseScale * widthMult * (1 - flicker * 0.35)
        );
        f.mesh.position.y = f.baseY + flareBoost * 0.22 + flicker * 0.08;
        f.mesh.rotation.y = elapsed * (2.2 + flareBoost * 1.2) + f.phase;
        fMat.emissiveIntensity = 1.5 + flareBoost * 0.7;
      }

      const sparkSpeed = 0.72 + flareBoost * 0.42;
      const sparkHeight = 1.9 + flareBoost * 1.35;
      for (const sp of sparks) {
        const cycle = (elapsed * sparkSpeed + sp.phase) % 1;
        sp.mesh.position.set(
          sp.origin.x + Math.sin(elapsed * 4.5 + sp.phase * 12) * (0.24 + flareBoost * 0.14) * cycle,
          sp.origin.y + cycle * sparkHeight,
          sp.origin.z + Math.cos(elapsed * 3.8 + sp.phase * 9) * (0.24 + flareBoost * 0.14) * cycle
        );
        sp.mesh.scale.setScalar(Math.max(0.01, (1 - cycle) * (1.1 + flareBoost * 0.45)));
      }

      if (fireLight) {
        fireLight.intensity =
          2.6 * bbqFireIntensity +
          Math.sin(elapsed * 13 * flameSpeedMult) * (0.45 + flareBoost * 0.35) +
          Math.cos(elapsed * 19 * flameSpeedMult) * (0.25 + flareBoost * 0.2);
        fireLight.color
          .copy(bbqNormalLightColor)
          .lerp(bbqFlareLightColor, THREE.MathUtils.clamp(flareBoost * 0.55, 0, 1));
      }

      // BBQ smoke puffs (turns thick dark charcoal grey when food is charring or burnt!)
      const bbqSmokeDarkness =
        bbqGrillState === 'replacing'
          ? THREE.MathUtils.clamp(1 - bbqReplaceProgress * 2.1, 0, 1)
          : bbqBurnProgress;
      const bbqSmokeSpeed = 0.32 + bbqSmokeDarkness * 0.22 + flareBoost * 0.12;
      for (let i = 0; i < bbqSmokePuffs.length; i++) {
        const puff = bbqSmokePuffs[i];
        const isExtraBurntPuff = i >= 3;
        const mat = puff.mesh.material as THREE.MeshStandardMaterial;
        if (isExtraBurntPuff && bbqSmokeDarkness <= 0.05) {
          puff.mesh.visible = false;
          continue;
        }
        puff.mesh.visible = true;
        const cycle = (elapsed * bbqSmokeSpeed + puff.phase) % 1;
        const driftAmp = 0.25 + bbqSmokeDarkness * 0.18;
        puff.mesh.position.set(
          puff.origin.x + Math.sin(elapsed * 0.9 + puff.phase * 6) * driftAmp * cycle,
          puff.origin.y + cycle * (2.6 + bbqSmokeDarkness * 1.15),
          puff.origin.z + Math.cos(elapsed * 0.7 + puff.phase * 5) * (driftAmp * 0.72) * cycle
        );
        const s = (0.35 + cycle * 0.95) * (1 + bbqSmokeDarkness * 0.55);
        puff.mesh.scale.setScalar(s);
        mat.color.copy(bbqNormalSmokeColor).lerp(bbqBurntSmokeColor, bbqSmokeDarkness);
        const baseOpacity = isExtraBurntPuff
          ? bbqSmokeDarkness * 0.68
          : 0.52 + bbqSmokeDarkness * 0.26;
        mat.opacity = Math.sin(cycle * Math.PI) * baseOpacity;
      }

      // Floating 'Z' sleep sprites above the sunny plaza wooden bench when 訓覺兔 is napping!
      plazaBenchResult.updateZzz(elapsed);

      // Gentle cottage chimney smoke puffs rising
      for (const puff of smokePuffs) {
        const cycle = (elapsed * 0.32 + puff.phase) % 1;
        puff.mesh.position.set(
          puff.origin.x + Math.sin(elapsed * 0.9 + puff.phase * 6) * 0.25 * cycle,
          puff.origin.y + cycle * 2.6,
          puff.origin.z + Math.cos(elapsed * 0.7 + puff.phase * 5) * 0.18 * cycle
        );
        const s = 0.35 + cycle * 0.95;
        puff.mesh.scale.setScalar(s);
        const mat = puff.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = Math.sin(cycle * Math.PI) * 0.52;
      }

      // Update all personalized rabbit home exteriors (porch lamps, chimney smoke, occupied badge)
      const baseWinGlow = 0.14 + Math.max(0, lastWindowFactor) * 0.85;
      for (const homeRec of uniqueRabbitHomes) {
        homeRec.update(dt, elapsed, baseWinGlow);
      }

      // Drifting clouds — hot air balloons comedically blow & spin nearby clouds aside,
      // and a gentle night breeze clears all clouds inside the Ring Road when fireworks are about to start!
      cloudBlownBalloonIndices.clear();
      const cloudBlowRadius = 15.5;
      for (const cloud of clouds) {
        if (fireworkSkyClear) {
          const rx = cloud.group.position.x;
          const rz = cloud.group.position.z + 11.0; // RING_ROAD.centerZ = -11
          const normSq = (rx / 58.0) * (rx / 58.0) + (rz / 66.0) * (rz / 66.0);
          if (normSq < 1.0) {
            const len = Math.hypot(rx, rz);
            const wx = len > 0.5 ? rx / len : 1;
            const wz = len > 0.5 ? rz / len : 0;
            const breeze = (24.0 + 18.0 * (1 - Math.sqrt(normSq))) * dt;
            cloud.pushVx += wx * breeze;
            cloud.pushVz += wz * breeze;
            cloud.spinVelY += (wx >= 0 ? 1 : -1) * 2.4 * dt;
            cloud.blownIntensity = Math.min(1.0, Math.max(cloud.blownIntensity, 0.45));
          }
        }

        for (let bIdx = 0; bIdx < balloonField.balloons.length; bIdx++) {
          const b = balloonField.balloons[bIdx];
          if (b.getAltitude() <= 4.0) continue;
          b.getWorldPosition(balloonCloudTmpPos);
          const dx = cloud.group.position.x - balloonCloudTmpPos.x;
          const dz = cloud.group.position.z - balloonCloudTmpPos.z;
          const dy = cloud.group.position.y - (balloonCloudTmpPos.y + 7.5);
          const hDist = Math.hypot(dx, dz);
          if (hDist < cloudBlowRadius && Math.abs(dy) < 13.5) {
            cloudBlownBalloonIndices.add(bIdx);
            const nx = hDist > 0.1 ? dx / hDist : 0;
            const nz = hDist > 0.1 ? dz / hDist : 1;
            const strength = 1 - hDist / cloudBlowRadius;
            const gust = (28.0 + 38.0 * strength) * dt;
            cloud.pushVx += nx * gust;
            cloud.pushVz += nz * gust;
            cloud.pushVy += (3.5 + 5.5 * strength) * dt;
            const spinDir = nx * 0.7 - nz * 0.7 >= 0 ? 1 : -1;
            cloud.spinVelY += spinDir * (5.5 + 8.0 * strength) * dt;
            cloud.spinVelZ += -spinDir * (3.0 + 4.5 * strength) * dt;
            cloud.blownIntensity = Math.min(
              1.0,
              Math.max(cloud.blownIntensity, 0.58 + 0.42 * strength)
            );
          }
        }

        cloud.group.position.x += (cloud.speed + cloud.pushVx) * dt;
        cloud.group.position.z += cloud.pushVz * dt;
        cloud.offsetY += cloud.pushVy * dt;

        const velDrag = Math.exp(-1.55 * dt);
        cloud.pushVx *= velDrag;
        cloud.pushVy *= velDrag;
        cloud.pushVz *= velDrag;

        const spinDrag = Math.exp(-2.1 * dt);
        cloud.spinVelY *= spinDrag;
        cloud.spinVelZ *= spinDrag;

        cloud.group.rotation.y += cloud.spinVelY * dt;
        cloud.group.rotation.z += cloud.spinVelZ * dt;
        cloud.group.rotation.z *= Math.exp(-2.4 * dt);

        cloud.offsetY *= Math.exp(-0.9 * dt);
        cloud.group.position.y =
          cloud.baseY + cloud.offsetY + Math.sin(elapsed * 0.35 + cloud.baseY) * 0.35;
        if (Math.hypot(cloud.pushVx, cloud.pushVz) < 0.8) {
          cloud.group.position.z +=
            (cloud.baseZ - cloud.group.position.z) * (1 - Math.exp(-0.35 * dt));
        }

        cloud.blownIntensity = Math.max(0, cloud.blownIntensity - dt * 0.52);
        if (cloud.blownIntensity > 0.005) {
          const wobble = Math.sin(elapsed * 16.0 + cloud.squashPhase) * 0.28 * cloud.blownIntensity;
          const stretchX = 1.0 + 0.24 * cloud.blownIntensity + wobble;
          const squashY = Math.max(0.55, 1.0 - 0.22 * cloud.blownIntensity - wobble * 0.8);
          const stretchZ = 1.0 + 0.14 * cloud.blownIntensity - wobble * 0.5;
          cloud.group.scale.set(stretchX, squashY, stretchZ);
        } else {
          cloud.group.scale.set(1, 1, 1);
        }

        if (cloud.group.position.x > 75) {
          cloud.group.position.x = -75;
        } else if (cloud.group.position.x < -80) {
          cloud.group.position.x = 75;
        }
      }

      // Animate falling/repairing lampposts
      for (const rec of lampPosts) {
        if (rec.state === 'falling') {
          rec.fallVel += (12.5 * Math.sin(rec.fallAngle + 0.22) + 5.5) * dt;
          rec.fallAngle += rec.fallVel * dt;
          if (rec.fallAngle >= rec.targetFallAngle) {
            rec.fallAngle = rec.targetFallAngle;
            if (rec.bounces === 0 && rec.fallVel > 1.8) {
              rec.fallVel = -rec.fallVel * 0.26;
              rec.bounces = 1;
            } else {
              rec.fallVel = 0;
              rec.state = 'broken';
            }
          }
          rec.dirty = true;
        } else if (rec.state === 'repairing') {
          rec.sparkAccum += dt;
          if (rec.sparkAccum >= 0.24) {
            rec.sparkAccum -= 0.24;
            spawnLampBurst(
              rec.x,
              rec.y + rec.snapY + 0.08,
              rec.z,
              3,
              ['#fff2a6', '#ffcf54', '#9beeff'],
              0.7,
              2.2,
              1.4,
              3.2,
              0.78
            );
          }
        }
        if (rec.dirty) {
          applyLampTransform(rec);
        }
      }

      // Update pooled lamppost break/repair spark particles
      if (activeLampBurstCount > 0) {
        for (let i = 0; i < maxLampBursts; i++) {
          const p = lampBursts[i];
          if (!p.active) continue;
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            activeLampBurstCount--;
            lampBurstInst.setMatrixAt(i, lampZeroMat);
            continue;
          }
          p.vy -= 14 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          const lifeRatio = p.life / p.maxLife;
          lampPartObj.position.set(p.x, p.y, p.z);
          lampPartObj.rotation.set(elapsed * 8 + i, elapsed * 6 - i, 0);
          lampPartObj.scale.setScalar(p.size * lifeRatio);
          lampPartObj.updateMatrix();
          lampBurstInst.setMatrixAt(i, lampPartObj.matrix);
        }
        lampBurstInst.instanceMatrix.needsUpdate = true;
        if (activeLampBurstCount <= 0) {
          activeLampBurstCount = 0;
          lampBurstInst.visible = false;
        }
      }

      // Position pooled street lamp PointLights at the nearest intact lamps to the active focus
      if (currentLampFactor > 0.015 && maxActiveLampLights > 0) {
        const fx = focusPos ? focusPos.x : 0;
        const fz = focusPos ? focusPos.z : 0;
        lampAnchorOrder.sort((a, b) => {
          const aa = lampLightAnchors[a];
          const ab = lampLightAnchors[b];
          const brokenA = lampPosts[aa.lampId]?.state !== 'intact' ? 1e12 : 0;
          const brokenB = lampPosts[ab.lampId]?.state !== 'intact' ? 1e12 : 0;
          const da = brokenA + (aa.pos.x - fx) * (aa.pos.x - fx) + (aa.pos.z - fz) * (aa.pos.z - fz);
          const db = brokenB + (ab.pos.x - fx) * (ab.pos.x - fx) + (ab.pos.z - fz) * (ab.pos.z - fz);
          return da - db;
        });
        for (let i = 0; i < maxActiveLampLights; i++) {
          const anchorIdx = lampAnchorOrder[i];
          const anchor = lampLightAnchors[anchorIdx];
          const light = lampPointLights[i];
          const intact = lampPosts[anchor.lampId]?.state === 'intact';
          if (!intact) {
            light.visible = false;
            light.intensity = 0;
            continue;
          }
          light.visible = true;
          light.position.copy(anchor.pos);
          const pulse = 0.96 + Math.sin(elapsed * 2.4 + anchorIdx * 1.7) * 0.04;
          light.intensity = currentLampFactor * 7.125 * pulse;
        }
      }
    },
  };
}

function buildTerrainMesh(parent: THREE.Object3D): void {
  const size = WORLD_RADIUS * 2.25;
  const segments = IS_MOBILE ? 80 : 128;
  const geo = new THREE.PlaneGeometry(size, size, segments, segments);
  geo.rotateX(-Math.PI / 2);

  const posAttr = geo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  const grassBright = new THREE.Color('#9ed47f');
  const grassMeadow = new THREE.Color('#83c46b');
  const grassHill = new THREE.Color('#74b566');
  const dirtWarm = new THREE.Color('#e2caa4');
  const dirtEdge = new THREE.Color('#cdb28a');
  const bankSand = new THREE.Color('#ccb894');
  const bedSand = new THREE.Color('#9e9c82');
  const snowBright = new THREE.Color('#f4f9ff');
  const snowShadow = new THREE.Color('#dce9f5');
  const temp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getRawTerrainHeight(x, z);
    posAttr.setY(i, y);

    const path = getPathFactor(x, z);
    const waterBank = getWaterBankFactor(x, z);
    const patch = (Math.sin(x * 0.19) * Math.cos(z * 0.17) + 1) * 0.5;
    const heightTint = THREE.MathUtils.clamp(y / 5.5, 0, 1);

    temp.copy(grassMeadow).lerp(grassBright, patch * 0.55).lerp(grassHill, heightTint * 0.5);

    if (path > 0.01) {
      const dirtColor = temp.clone().copy(dirtEdge).lerp(dirtWarm, path);
      temp.lerp(dirtColor, THREE.MathUtils.smoothstep(path, 0.05, 0.85));
    }

    if (waterBank > 0.01) {
      const riverColor = temp.clone().copy(bankSand).lerp(bedSand, THREE.MathUtils.clamp(-y * 1.15, 0, 1));
      temp.lerp(riverColor, THREE.MathUtils.smoothstep(waterBank, 0.05, 0.9));
    }

    // Expanded Lapland snowfield covering the Finnish Aurora Glass Igloos and the open meadow behind them
    const sdx = (x - 93.5) / 34.0;
    const sdz = (z - 38.0) / 32.0;
    const snowWave = Math.sin(x * 0.14) * Math.cos(z * 0.13) * 0.11;
    const snowDist = Math.hypot(sdx, sdz) + snowWave;
    if (snowDist < 1.25 && y > -0.18) {
      const snowBlend = 1 - THREE.MathUtils.smoothstep(snowDist, 0.72, 1.22);
      const dryMask = THREE.MathUtils.smoothstep(y, -0.18, 0.05);
      const snowTone = temp.clone().copy(snowShadow).lerp(snowBright, 0.55 + patch * 0.45);
      temp.lerp(snowTone, snowBlend * dryMask);
    }

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
  });

  const terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  parent.add(terrain);
}

interface CottageSpec {
  wallColor: string;
  roofColor: string;
  trimColor: string;
  doorColor: string;
  shutterColor: string;
  seed: number;
  officeSign?: boolean;
}

function createChiefOfficeSignTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2d5943';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#e7c46b';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#fff8e2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 58px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
  ctx.fillText('村長辦公室', w / 2, h * 0.42);

  ctx.fillStyle = '#f2d586';
  ctx.font = 'bold 26px "Georgia", serif';
  ctx.fillText("CHIEF'S OFFICE · 吊頸兔", w / 2, h * 0.78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCottage(
  spec: CottageSpec,
  smokePuffs: SmokePuff[],
  windowGlowMats: THREE.MeshStandardMaterial[]
): THREE.Group {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    map: createPlasterTexture(spec.wallColor, spec.seed),
    roughness: 0.9,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture(spec.roofColor),
    roughness: 0.82,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.trimColor,
    roughness: 0.85,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: spec.doorColor,
    roughness: 0.78,
  });
  const shutterMat = new THREE.MeshStandardMaterial({
    color: spec.shutterColor,
    roughness: 0.78,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#c9bfb3',
    roughness: 0.95,
  });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff3c4',
    emissive: '#ffcf75',
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  windowGlowMats.push(windowGlowMat);

  // Stone foundation plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.55, 4.7), stoneMat);
  base.position.y = 0.275;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Main plastered cottage body
  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.0, 4.4), wallMat);
  walls.position.y = 2.0;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // Cozy pitched roof (triangular prism via extruded shape)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.15, 0);
  roofShape.lineTo(0, 2.35);
  roofShape.lineTo(3.15, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 5.1,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -2.55);

  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.38;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Stone chimney + gentle smoke puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.1, 0.85), stoneMat);
  chimney.position.set(1.55, 4.75, -0.95);
  chimney.castShadow = true;
  group.add(chimney);

  const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.2, 1.02), stoneMat);
  chimneyCap.position.set(1.55, 5.82, -0.95);
  chimneyCap.castShadow = true;
  group.add(chimneyCap);

  for (let i = 0; i < 3; i++) {
    const puffMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.45,
      roughness: 1,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), puffMat);
    group.add(puff);
    smokePuffs.push({
      mesh: puff,
      origin: new THREE.Vector3(1.55, 6.05, -0.95),
      phase: i / 3 + spec.seed * 0.07,
    });
  }

  // Front wooden door with rounded arch top & brass knob
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.05, 0.16), trimMat);
  doorFrame.position.set(0, 1.52, 2.2);
  group.add(doorFrame);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.88, 0.18), doorMat);
  door.position.set(0, 1.48, 2.22);
  door.castShadow = true;
  group.add(door);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#e8c468', metalness: 0.55, roughness: 0.3 })
  );
  knob.position.set(0.36, 1.45, 2.34);
  group.add(knob);

  // Cute porch awning above the front door
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.95), roofMat);
  awning.position.set(0, 2.68, 2.52);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  group.add(awning);

  if (spec.officeSign) {
    const signFrameMat = new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.75 });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.66, 0.12), signFrameMat);
    signBoard.position.set(0, 3.16, 2.56);
    signBoard.castShadow = true;
    group.add(signBoard);

    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.02, 0.56),
      new THREE.MeshStandardMaterial({
        map: createChiefOfficeSignTexture(),
        roughness: 0.48,
      })
    );
    signFace.position.set(0, 3.16, 2.625);
    group.add(signFace);

    // Small brass village chief badge on the front door
    const doorBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.18, 0.04),
      new THREE.MeshStandardMaterial({ color: '#e3bd60', metalness: 0.6, roughness: 0.3 })
    );
    doorBadge.position.set(0, 1.88, 2.33);
    group.add(doorBadge);
  }

  // Stone front doorstep
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.95), stoneMat);
  step.position.set(0, 0.22, 2.65);
  step.receiveShadow = true;
  step.castShadow = true;
  group.add(step);

  // Cozy front windows with shutters & flower boxes
  for (const side of [-1, 1]) {
    const winX = side * 1.62;
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.14), trimMat);
    winFrame.position.set(winX, 2.05, 2.2);
    group.add(winFrame);

    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.16), windowGlowMat);
    pane.position.set(winX, 2.05, 2.21);
    group.add(pane);

    // Window crossbars
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.86, 0.18), trimMat);
    barV.position.set(winX, 2.05, 2.22);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.18), trimMat);
    barH.position.set(winX, 2.05, 2.22);
    group.add(barV, barH);

    // Shutters
    for (const sSide of [-1, 1]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.02, 0.1), shutterMat);
      shutter.position.set(winX + sSide * 0.68, 2.05, 2.21);
      shutter.castShadow = true;
      group.add(shutter);
    }

    // Wooden flower box with tiny blossoms
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.34), doorMat);
    box.position.set(winX, 1.42, 2.32);
    box.castShadow = true;
    group.add(box);

    const bloomColors = ['#f58da6', '#ffe078', '#fff8f0'];
    for (let b = -1; b <= 1; b++) {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshStandardMaterial({
          color: bloomColors[(b + 1 + spec.seed) % bloomColors.length],
          roughness: 0.8,
        })
      );
      bloom.position.set(winX + b * 0.3, 1.58, 2.34);
      group.add(bloom);
    }
  }

  // Side windows
  for (const side of [-1, 1]) {
    const sFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 1.0), trimMat);
    sFrame.position.set(side * 2.6, 2.05, 0);
    const sPane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.8), windowGlowMat);
    sPane.position.set(side * 2.61, 2.05, 0);
    group.add(sFrame, sPane);
  }

  return group;
}

interface StallPieceRecord extends ChristmasStallPieceInfo {
  group: THREE.Group;
  restPos: THREE.Vector3;
  restQuat: THREE.Quaternion;
  groundOffset: number;
  carryScale: number;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  bounces: number;
  restoreStartPos: THREE.Vector3;
  restoreStartQuat: THREE.Quaternion;
  restoreStartScale: number;
  restoreT: number;
}

type BurstSpawner = (
  x: number,
  y: number,
  z: number,
  count: number,
  colors: string[],
  speedMin: number,
  speedMax: number,
  upMin: number,
  upMax: number,
  size?: number
) => void;

function buildChristmasStall(
  parent: THREE.Group,
  colliders: CircleCollider[],
  spawnBurst: BurstSpawner
): ChristmasStallController {
  const { x, z, rotY } = CHRISTMAS_STALL;
  const baseY = getTerrainHeight(x, z);
  const stall = new THREE.Group();
  stall.position.set(x, baseY, z);
  stall.rotation.y = rotY;
  parent.add(stall);

  const wood = new THREE.MeshStandardMaterial({ color: '#98533a', roughness: 0.85 });
  const darkWood = new THREE.MeshStandardMaterial({ color: '#5c3322', roughness: 0.9 });
  const red = new THREE.MeshStandardMaterial({ color: '#bd1735', roughness: 0.68 });
  const brightRed = new THREE.MeshStandardMaterial({ color: '#e0243c', roughness: 0.52 });
  const snow = new THREE.MeshStandardMaterial({ color: '#fff6df', roughness: 0.82 });
  const pureSnow = new THREE.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.85 });
  const pine = new THREE.MeshStandardMaterial({ color: '#196046', roughness: 0.85 });
  const brightPine = new THREE.MeshStandardMaterial({ color: '#247a57', roughness: 0.82 });
  const gold = new THREE.MeshStandardMaterial({ color: '#ffcb56', emissive: '#a44a09', roughness: 0.35 });
  const starGold = new THREE.MeshStandardMaterial({
    color: '#ffe07d',
    emissive: '#ffb82e',
    emissiveIntensity: 0.95,
    roughness: 0.25,
  });
  const royalBlue = new THREE.MeshStandardMaterial({ color: '#2b6cb0', roughness: 0.6 });
  const blushPink = new THREE.MeshStandardMaterial({ color: '#e67e9c', roughness: 0.65 });
  const mintGreen = new THREE.MeshStandardMaterial({ color: '#38a169', roughness: 0.65 });
  const carrotOrange = new THREE.MeshStandardMaterial({ color: '#f07b24', roughness: 0.7 });
  const charcoal = new THREE.MeshStandardMaterial({ color: '#22252a', roughness: 0.75 });
  const cube = new THREE.BoxGeometry();
  const ball = new THREE.SphereGeometry(1, 12, 8);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const cone = new THREE.ConeGeometry(1, 1, 14);

  const pieces: StallPieceRecord[] = [];
  function createPiece(
    kind: 'structure' | 'parcel',
    heavy: boolean,
    px: number,
    py: number,
    pz: number,
    groundOffset: number,
    carryScale = 1
  ): THREE.Group {
    const group = new THREE.Group();
    group.position.set(px, py, pz);
    stall.add(group);
    pieces.push({
      id: pieces.length,
      kind,
      heavy,
      state: 'intact',
      carrierId: null,
      group,
      restPos: new THREE.Vector3(px, py, pz),
      restQuat: group.quaternion.clone(),
      groundOffset,
      carryScale,
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounces: 0,
      restoreStartPos: new THREE.Vector3(),
      restoreStartQuat: new THREE.Quaternion(),
      restoreStartScale: 1,
      restoreT: 0,
    });
    return group;
  }

  function addPart(
    target: THREE.Group,
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    px: number,
    py: number,
    pz: number,
    w: number,
    h = w,
    d = w
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(px, py, pz);
    mesh.scale.set(w, h, d);
    mesh.castShadow = mesh.receiveShadow = true;
    target.add(mesh);
    return mesh;
  }

  function buildParcelPiece(
    px: number,
    py: number,
    pz: number,
    w: number,
    h: number,
    d: number,
    boxMat: THREE.Material,
    ribbonMat: THREE.Material,
    rotYLocal = 0
  ): void {
    const parcel = createPiece('parcel', false, px, py, pz, h * 0.5, 0.92);
    parcel.rotation.y = rotYLocal;
    pieces[pieces.length - 1].restQuat.copy(parcel.quaternion);
    addPart(parcel, cube, boxMat, 0, 0, 0, w, h, d);
    addPart(parcel, cube, ribbonMat, 0, 0, 0, 0.075, h + 0.015, d + 0.015);
    addPart(parcel, cube, ribbonMat, 0, 0, 0, w + 0.015, h + 0.015, 0.075);
    for (const s of [-1, 1]) {
      addPart(parcel, ball, ribbonMat, s * 0.075, h / 2 + 0.045, 0, 0.095, 0.048, 0.055)
        .rotation.z = s * 0.45;
    }
  }

  // Wider festive counter base with front pine garland, ornaments & hanging Christmas stockings
  const counterBase = createPiece('structure', true, 0, 0.47, 0, 0.46, 0.3);
  addPart(counterBase, cube, pine, 0, 0, 0, 5.2, 0.94, 1.28);
  // Decorative wooden trim & hanging stockings along the front face (z = +0.66)
  addPart(counterBase, cube, wood, 0, 0.36, 0.65, 5.26, 0.08, 0.06);
  for (let i = -2; i <= 2; i++) {
    const sx = i * 0.96;
    // Little Christmas stocking (red boot + fluffy white cuff)
    addPart(counterBase, cube, snow, sx, 0.25, 0.67, 0.22, 0.08, 0.06);
    addPart(counterBase, cube, i % 2 === 0 ? brightRed : mintGreen, sx, 0.08, 0.665, 0.17, 0.26, 0.055);
    addPart(counterBase, ball, i % 2 === 0 ? brightRed : mintGreen, sx + 0.07, -0.04, 0.67, 0.11, 0.075, 0.055);
    // Tiny golden ornament between stockings
    if (i < 2) {
      addPart(counterBase, ball, gold, sx + 0.48, 0.28, 0.67, 0.065);
    }
  }

  // Wider wooden countertop
  const counterTop = createPiece('structure', true, 0, 0.98, 0, 0.08, 0.28);
  addPart(counterTop, cube, wood, 0, 0, 0, 5.48, 0.14, 1.48);

  // Steaming copper mulled wine cauldron, ladle & festive mugs on the center counter
  const copper = new THREE.MeshStandardMaterial({
    color: '#c86a3b',
    roughness: 0.34,
    metalness: 0.55,
  });
  const mulledWineMat = new THREE.MeshStandardMaterial({
    color: '#7a0f24',
    emissive: '#3d0410',
    emissiveIntensity: 0.45,
    roughness: 0.22,
  });
  // Warmer stand + copper pot
  addPart(counterTop, cyl, charcoal, -0.25, 0.11, 0.08, 0.26, 0.08, 0.26);
  addPart(counterTop, cyl, copper, -0.25, 0.31, 0.08, 0.29, 0.34, 0.29);
  addPart(counterTop, new THREE.TorusGeometry(0.285, 0.032, 8, 20), gold, -0.25, 0.47, 0.08, 1).rotation.x =
    Math.PI / 2;
  // Glowing spiced wine surface + orange slice & cinnamon stick
  addPart(counterTop, cyl, mulledWineMat, -0.25, 0.46, 0.08, 0.255, 0.04, 0.255);
  addPart(counterTop, cyl, carrotOrange, -0.17, 0.485, 0.13, 0.065, 0.018, 0.065);
  addPart(counterTop, cyl, darkWood, -0.32, 0.52, 0.05, 0.02, 0.18, 0.02).rotation.z = 0.48;
  // Brass ladle resting in the pot
  addPart(counterTop, cyl, gold, -0.05, 0.56, 0.04, 0.016, 0.36, 0.016).rotation.z = -0.45;
  // Two ready-to-serve festive mugs beside the cauldron
  for (const [mx, mz, mugMat] of [
    [0.34, 0.24, brightRed],
    [0.64, 0.12, snow],
  ] as const) {
    addPart(counterTop, cyl, mugMat, mx, 0.16, mz, 0.085, 0.17, 0.085);
    addPart(counterTop, cyl, mulledWineMat, mx, 0.235, mz, 0.072, 0.025, 0.072);
    const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 6, 12), mugMat);
    hdl.position.set(mx + 0.082, 0.16, mz);
    counterTop.add(hdl);
  }

  // Side wooden posts with festive gold collars & glowing mini lanterns
  for (const side of [-1, 1]) {
    const post = createPiece('structure', true, side * 2.44, 1.92, -0.34, 0.12, 0.44);
    addPart(post, cube, wood, 0, 0, 0, 0.18, 2.12, 0.18);
    addPart(post, cube, gold, 0, -0.06, 0, 0.22, 0.12, 0.22);
    addPart(post, cube, red, 0, 0.38, 0, 0.21, 0.1, 0.21);
    // Little hanging lantern on the front side of each post
    addPart(post, cube, darkWood, 0, 0.52, 0.18, 0.05, 0.05, 0.28);
    addPart(post, ball, starGold, 0, 0.38, 0.3, 0.11, 0.14, 0.11);
    addPart(post, cone, red, 0, 0.5, 0.3, 0.13, 0.1, 0.13);
  }

  // Rich assortment of Christmas gift parcels stacked on the counter (6 parcels)
  buildParcelPiece(-2.0, 1.32, 0.22, 0.56, 0.54, 0.54, red, gold, 0.08);
  buildParcelPiece(-1.38, 1.24, 0.28, 0.4, 0.38, 0.4, snow, brightRed, -0.12);
  buildParcelPiece(-1.95, 1.74, 0.2, 0.34, 0.3, 0.34, royalBlue, gold, 0.28);
  buildParcelPiece(1.98, 1.32, 0.22, 0.56, 0.54, 0.54, mintGreen, gold, -0.1);
  buildParcelPiece(1.36, 1.24, 0.28, 0.42, 0.38, 0.4, blushPink, snow, 0.15);
  buildParcelPiece(1.92, 1.75, 0.22, 0.32, 0.32, 0.32, gold, brightRed, -0.24);

  // Wider striped awning split into 3 smashable chunks (15 stripes, ~5.7 wide)
  const awningLeft = createPiece('structure', true, -1.9, 2.9, 0.2, 0.18, 0.36);
  const awningCenter = createPiece('structure', true, 0, 2.9, 0.2, 0.18, 0.36);
  const awningRight = createPiece('structure', true, 1.9, 2.9, 0.2, 0.18, 0.36);

  for (let i = -7; i <= 7; i++) {
    const mat = i % 2 ? red : snow;
    const px = i * 0.38;
    const bucket = i <= -3 ? awningLeft : i >= 3 ? awningRight : awningCenter;
    const ox = bucket.position.x;
    const oy = bucket.position.y;
    const oz = bucket.position.z;
    addPart(bucket, cube, mat, px - ox, 2.96 - oy, 0 - oz, 0.38, 0.13, 2.2).rotation.x = 0.22;
    addPart(bucket, ball, mat, px - ox, 2.72 - oy, 1.05 - oz, 0.19, 0.18, 0.08);
    const bulbMat = i % 3 === 0 ? starGold : i % 3 === 1 ? brightRed : mintGreen;
    addPart(bucket, ball, bulbMat, px - ox, 2.34 + 0.007 * i * i - oy, 0.98 - oz, 0.062);
  }
  const cord = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) =>
    new THREE.Vector3((i - 7) * 0.38, 2.38 + 0.007 * (i - 7) ** 2 - 2.9, 0.98 - 0.2)));
  addPart(awningCenter, new THREE.TubeGeometry(cord, 26, 0.018, 6), pine, 0, 0, 0, 1);

  // Big festive front wreath with red bow
  const wreath = createPiece('structure', false, 0, 2.86, 1.18, 0.14, 0.85);
  addPart(wreath, new THREE.TorusGeometry(0.38, 0.115, 10, 28), pine, 0, 0, -0.02, 1);
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI * 2) / 10;
    addPart(wreath, ball, i % 2 ? starGold : brightRed, Math.cos(angle) * 0.38, Math.sin(angle) * 0.38, 0.09, 0.065);
  }
  // Red bow at bottom of wreath
  addPart(wreath, ball, brightRed, -0.12, -0.38, 0.1, 0.13, 0.07, 0.05).rotation.z = 0.35;
  addPart(wreath, ball, brightRed, 0.12, -0.38, 0.1, 0.13, 0.07, 0.05).rotation.z = -0.35;
  addPart(wreath, cube, brightRed, -0.06, -0.5, 0.09, 0.06, 0.18, 0.03).rotation.z = -0.22;
  addPart(wreath, cube, brightRed, 0.06, -0.5, 0.09, 0.06, 0.18, 0.03).rotation.z = 0.22;

  // --- Tall Decorated Christmas Tree beside the left flank of the stall ---
  const tree = createPiece('structure', true, -3.65, 0, -0.15, 0.02, 0.32);
  // Trunk & snowy base stand
  addPart(tree, cyl, darkWood, 0, 0.35, 0, 0.26, 0.7, 0.26);
  addPart(tree, cyl, red, 0, 0.12, 0, 0.48, 0.24, 0.48);
  // 4 lush tiered pine cones
  const tiers: Array<[number, number, number]> = [
    [1.08, 1.25, 1.25],
    [1.82, 1.0, 1.15],
    [2.48, 0.76, 1.0],
    [3.04, 0.5, 0.8],
  ];
  const ornMats = [brightRed, starGold, royalBlue, blushPink, pureSnow];
  tiers.forEach(([ty, rad, h], ti) => {
    addPart(tree, cone, ti % 2 === 0 ? pine : brightPine, 0, ty, 0, rad, h, rad);
    const count = 7 - ti;
    for (let k = 0; k < count; k++) {
      const ang = (k / count) * Math.PI * 2 + ti * 0.7;
      const r = rad * 0.86;
      const oy = ty - h * 0.34;
      addPart(tree, ball, ornMats[(k + ti) % ornMats.length], Math.cos(ang) * r, oy, Math.sin(ang) * r, 0.088);
    }
  });
  // Glowing golden 3D star topper
  addPart(tree, new THREE.OctahedronGeometry(0.24, 0), starGold, 0, 3.56, 0, 1, 1.18, 0.55);
  addPart(tree, new THREE.OctahedronGeometry(0.18, 0), starGold, 0, 3.56, 0, 0.55, 1.18, 1);

  // Extra Christmas gifts piled under the Christmas tree (3 parcels)
  buildParcelPiece(-3.18, 0.28, 0.78, 0.56, 0.54, 0.52, brightRed, gold, 0.35);
  buildParcelPiece(-3.98, 0.24, 0.86, 0.48, 0.46, 0.46, royalBlue, snow, -0.4);
  buildParcelPiece(-3.55, 0.68, 0.82, 0.34, 0.32, 0.34, gold, brightRed, 0.18);

  // --- Cute Mini Snowman beside the right flank of the stall ---
  const snowman = createPiece('structure', true, 3.52, 0, 0.05, 0.02, 0.45);
  addPart(snowman, ball, pureSnow, 0, 0.52, 0, 0.56, 0.52, 0.56);
  addPart(snowman, ball, pureSnow, 0, 1.16, 0, 0.4, 0.38, 0.4);
  addPart(snowman, ball, pureSnow, 0, 1.66, 0, 0.28, 0.27, 0.28);
  // Coal eyes, buttons & carrot nose
  addPart(snowman, ball, charcoal, -0.09, 1.72, 0.24, 0.036);
  addPart(snowman, ball, charcoal, 0.09, 1.72, 0.24, 0.036);
  addPart(snowman, cone, carrotOrange, 0, 1.66, 0.34, 0.045, 0.22, 0.045).rotation.x = Math.PI / 2;
  for (const by of [1.02, 1.18, 1.32]) {
    addPart(snowman, ball, charcoal, 0, by, 0.38, 0.038);
  }
  // Red scarf & dark top hat
  addPart(snowman, new THREE.TorusGeometry(0.26, 0.06, 8, 18), brightRed, 0, 1.44, 0, 1).rotation.x = Math.PI / 2;
  addPart(snowman, cube, brightRed, 0.18, 1.26, 0.26, 0.09, 0.34, 0.05).rotation.z = -0.18;
  addPart(snowman, cyl, charcoal, 0, 1.9, 0, 0.32, 0.05, 0.32);
  addPart(snowman, cyl, charcoal, 0, 2.08, 0, 0.2, 0.32, 0.2);
  addPart(snowman, cyl, brightRed, 0, 1.96, 0, 0.21, 0.07, 0.21);
  // Little twig arms
  addPart(snowman, cyl, darkWood, -0.48, 1.24, 0, 0.028, 0.48, 0.028).rotation.z = 1.1;
  addPart(snowman, cyl, darkWood, 0.48, 1.24, 0, 0.028, 0.48, 0.028).rotation.z = -1.1;

  // Big gift box sitting right beside the snowman
  buildParcelPiece(2.92, 0.25, 0.88, 0.5, 0.48, 0.48, blushPink, gold, -0.28);

  // --- Two Giant Candy Canes flanking the front of the stall ---
  for (const side of [-1, 1]) {
    const cane = createPiece('structure', false, side * 2.82, 0, 0.52, 0.02, 0.62);
    for (let s = 0; s < 6; s++) {
      addPart(cane, cyl, s % 2 === 0 ? brightRed : pureSnow, 0, 0.12 + s * 0.22, 0, 0.07, 0.22, 0.07);
    }
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.068, 8, 14, Math.PI), brightRed);
    hook.position.set(side * -0.18, 1.44, 0);
    hook.castShadow = hook.receiveShadow = true;
    cane.add(hook);
    addPart(cane, ball, pureSnow, side * -0.36, 1.44, 0, 0.068);
  }

  const stallColliders: CircleCollider[] = [];
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const addStallCollider = (lx: number, lz: number, radius: number, height: number): void => {
    const col: CircleCollider = {
      x: x + lx * cos + lz * sin,
      z: z - lx * sin + lz * cos,
      radius,
      height,
    };
    colliders.push(col);
    stallColliders.push(col);
  };
  for (const dx of [-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1]) {
    addStallCollider(dx, 0, 0.7, 3.2);
  }
  addStallCollider(-3.65, -0.15, 0.95, 3.8); // Christmas tree
  addStallCollider(3.52, 0.05, 0.65, 2.4);   // Snowman

  const setCollidersDisabled = (disabled: boolean): void => {
    for (const c of stallColliders) c.disabled = disabled;
  };

  let broken = false;
  let smashCooldown = 0;
  const tmpWorld = new THREE.Vector3();
  const tmpLocal = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const upAxis = new THREE.Vector3(0, 1, 0);

  const worldDirToLocal = (wx: number, wz: number): [number, number] => {
    // Inverse rotation by rotY around Y: x' = x*cos - z*sin, z' = x*sin + z*cos
    return [wx * cos - wz * sin, wx * sin + wz * cos];
  };

  const checkAllIntact = (): void => {
    if (!broken) return;
    for (const p of pieces) {
      if (p.state !== 'intact') return;
    }
    broken = false;
    smashCooldown = 15.0;
    setCollidersDisabled(false);
    spawnBurst(
      x,
      baseY + 2.0,
      z,
      18,
      ['#fff5b8', '#ffcb56', '#bd1735', '#7ef2b8', '#ffffff'],
      1.6,
      4.4,
      2.6,
      6.0,
      1.25
    );
  };

  return {
    x,
    y: baseY,
    z,
    rotY,
    pieces,
    isBroken: () => broken,
    canSmash: () => !broken && smashCooldown <= 0,
    smash(hitDirX: number, hitDirZ: number, impactSpeed = 7): boolean {
      if (broken || smashCooldown > 0) return false;
      broken = true;
      setCollidersDisabled(true);

      const len = Math.hypot(hitDirX, hitDirZ);
      const wx = len > 1e-4 ? hitDirX / len : 0;
      const wz = len > 1e-4 ? hitDirZ / len : 1;
      const [lx, lz] = worldDirToLocal(wx, wz);
      const power = THREE.MathUtils.clamp(Math.abs(impactSpeed) * 0.42, 2.8, 6.8);

      for (const p of pieces) {
        p.state = 'flying';
        p.carrierId = null;
        p.bounces = 0;
        p.group.scale.setScalar(1);
        const angle = (Math.random() - 0.5) * Math.PI * 1.35;
        const ca = Math.cos(angle);
        const sa = Math.sin(angle);
        const dirX = lx * ca - lz * sa;
        const dirZ = lx * sa + lz * ca;
        const massScale = p.heavy ? 0.62 + Math.random() * 0.25 : 0.95 + Math.random() * 0.45;
        p.vel.set(
          dirX * power * massScale + (Math.random() - 0.5) * 2.2,
          (p.heavy ? 3.8 : 5.4) + Math.random() * 2.8,
          dirZ * power * massScale + (Math.random() - 0.5) * 2.2
        );
        const spin = p.heavy ? 3.2 : 6.5;
        p.rotVel.set(
          (Math.random() - 0.5) * spin * 2,
          (Math.random() - 0.5) * spin * 2,
          (Math.random() - 0.5) * spin * 2
        );
      }

      spawnBurst(
        x,
        baseY + 1.5,
        z,
        24,
        ['#fff6df', '#ffcb56', '#bd1735', '#196046', '#98533a'],
        2.4,
        6.8,
        3.2,
        7.6,
        1.35
      );
      return true;
    },
    getPieceWorldPosition(id: number, out: THREE.Vector3): THREE.Vector3 {
      const p = pieces[id];
      if (!p) return out.set(x, baseY, z);
      stall.updateMatrixWorld();
      return out.copy(p.group.position).applyMatrix4(stall.matrixWorld);
    },
    claimPiece(id: number, carrierId: string): boolean {
      const p = pieces[id];
      if (!p) return false;
      if (p.state !== 'scattered' && p.state !== 'flying') return false;
      p.state = 'carried';
      p.carrierId = carrierId;
      p.vel.set(0, 0, 0);
      p.rotVel.set(0, 0, 0);
      p.group.scale.setScalar(p.carryScale);
      return true;
    },
    releasePieceToScattered(id: number): void {
      const p = pieces[id];
      if (!p || p.state !== 'carried') return;
      p.state = 'flying';
      p.carrierId = null;
      p.bounces = 0;
      p.group.scale.setScalar(1);
      p.vel.set((Math.random() - 0.5) * 1.4, 1.8, (Math.random() - 0.5) * 1.4);
      p.rotVel.set((Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5);
    },
    carryPieceToWorld(id: number, worldPos: THREE.Vector3, yaw: number): void {
      const p = pieces[id];
      if (!p || p.state !== 'carried') return;
      tmpLocal.copy(worldPos);
      stall.worldToLocal(tmpLocal);
      p.group.position.copy(tmpLocal);
      p.group.quaternion.setFromAxisAngle(upAxis, yaw - rotY);
      p.group.scale.setScalar(p.carryScale);
    },
    restorePiece(id: number, withSparkle = true): void {
      const p = pieces[id];
      if (!p || p.state === 'intact') return;
      p.state = 'restoring';
      p.carrierId = null;
      p.restoreStartPos.copy(p.group.position);
      p.restoreStartQuat.copy(p.group.quaternion);
      p.restoreStartScale = p.group.scale.x;
      p.restoreT = 0;
      if (withSparkle) {
        tmpWorld.copy(p.restPos).applyMatrix4(stall.matrixWorld);
        spawnBurst(
          tmpWorld.x,
          tmpWorld.y,
          tmpWorld.z,
          8,
          ['#fff5b8', '#ffcb56', '#8ef5c8', '#ffffff'],
          0.9,
          2.6,
          1.4,
          3.8,
          0.95
        );
      }
    },
    scatterPiece(id: number, worldVx: number, worldVy: number, worldVz: number): void {
      const p = pieces[id];
      if (!p) return;
      broken = true;
      setCollidersDisabled(true);
      p.state = 'flying';
      p.carrierId = null;
      p.bounces = 0;
      p.group.scale.setScalar(1);
      const [lx, lz] = worldDirToLocal(worldVx, worldVz);
      p.vel.set(lx, worldVy, lz);
      const spin = p.heavy ? 3.5 : 7.0;
      p.rotVel.set(
        (Math.random() - 0.5) * spin * 2,
        (Math.random() - 0.5) * spin * 2,
        (Math.random() - 0.5) * spin * 2
      );
    },
    restoreAllImmediately(): void {
      for (const p of pieces) {
        p.state = 'intact';
        p.carrierId = null;
        p.vel.set(0, 0, 0);
        p.rotVel.set(0, 0, 0);
        p.group.position.copy(p.restPos);
        p.group.quaternion.copy(p.restQuat);
        p.group.scale.setScalar(1);
      }
      broken = false;
      smashCooldown = 4.0;
      setCollidersDisabled(false);
    },
    update(dt: number): void {
      if (smashCooldown > 0) {
        smashCooldown = Math.max(0, smashCooldown - dt);
      }
      if (!broken) return;

      let restoredAny = false;
      for (const p of pieces) {
        if (p.state === 'flying') {
          p.vel.y -= 18.5 * dt;
          p.group.position.addScaledVector(p.vel, dt);
          p.group.rotation.x += p.rotVel.x * dt;
          p.group.rotation.y += p.rotVel.y * dt;
          p.group.rotation.z += p.rotVel.z * dt;

          // Keep scattered debris within a reasonable playable radius around the stall
          const horiz = Math.hypot(p.group.position.x, p.group.position.z);
          if (horiz > 14.5) {
            const s = 14.5 / horiz;
            p.group.position.x *= s;
            p.group.position.z *= s;
            p.vel.x *= -0.35;
            p.vel.z *= -0.35;
          }

          tmpWorld.copy(p.group.position).applyMatrix4(stall.matrixWorld);
          const groundLocalY = getTerrainHeight(tmpWorld.x, tmpWorld.z) - baseY + p.groundOffset;
          if (p.group.position.y <= groundLocalY) {
            p.group.position.y = groundLocalY;
            if (p.bounces < 2 && Math.abs(p.vel.y) > 1.4) {
              p.vel.y = Math.abs(p.vel.y) * 0.34;
              p.vel.x *= 0.56;
              p.vel.z *= 0.56;
              p.rotVel.multiplyScalar(0.5);
              p.bounces++;
            } else {
              p.vel.set(0, 0, 0);
              p.rotVel.set(0, 0, 0);
              p.state = 'scattered';
            }
          }
        } else if (p.state === 'restoring') {
          p.restoreT = Math.min(1, p.restoreT + dt / 0.34);
          const ease = 1 - Math.pow(1 - p.restoreT, 3);
          p.group.position.lerpVectors(p.restoreStartPos, p.restPos, ease);
          p.group.position.y += Math.sin(p.restoreT * Math.PI) * 0.35;
          tmpQuat.copy(p.restoreStartQuat).slerp(p.restQuat, ease);
          p.group.quaternion.copy(tmpQuat);
          p.group.scale.setScalar(THREE.MathUtils.lerp(p.restoreStartScale, 1, ease));
          if (p.restoreT >= 1) {
            p.group.position.copy(p.restPos);
            p.group.quaternion.copy(p.restQuat);
            p.group.scale.setScalar(1);
            p.state = 'intact';
            restoredAny = true;
          }
        }
      }

      if (restoredAny) {
        checkAllIntact();
      }
    },
  };
}

/**
 * Builds the cozy pastel boutique clothing stall beside the pink-roof cottage (opposite 聖誕兔's stall),
 * featuring a rose-and-cream striped awning, folded apparel stacks, a garment rack with hanging dresses,
 * a dressmaker mannequin, and a gold-framed standing mirror.
 */
function buildClothingStall(parent: THREE.Group, colliders: CircleCollider[]): void {
  const { x, z, rotY } = CLOTHING_STALL;
  const baseY = getTerrainHeight(x, z);
  const stall = new THREE.Group();
  stall.position.set(x, baseY, z);
  stall.rotation.y = rotY;
  parent.add(stall);

  const warmOak = new THREE.MeshStandardMaterial({ color: '#b98962', roughness: 0.82 });
  const darkWood = new THREE.MeshStandardMaterial({ color: '#6e4c36', roughness: 0.88 });
  const cream = new THREE.MeshStandardMaterial({ color: '#fff8ef', roughness: 0.8 });
  const blushPink = new THREE.MeshStandardMaterial({ color: '#e695ae', roughness: 0.68 });
  const dustyRose = new THREE.MeshStandardMaterial({ color: '#c46c8a', roughness: 0.68 });
  const softLavender = new THREE.MeshStandardMaterial({ color: '#c2a6d4', roughness: 0.72 });
  const skyBlue = new THREE.MeshStandardMaterial({ color: '#8ab4d4', roughness: 0.72 });
  const mintGreen = new THREE.MeshStandardMaterial({ color: '#90c7ab', roughness: 0.72 });
  const coralRed = new THREE.MeshStandardMaterial({ color: '#d96a5d', roughness: 0.68 });
  const chicBlack = new THREE.MeshStandardMaterial({ color: '#222128', roughness: 0.62 });
  const brass = new THREE.MeshStandardMaterial({
    color: '#e5bf69',
    metalness: 0.52,
    roughness: 0.34,
  });
  const fairyGold = new THREE.MeshStandardMaterial({
    color: '#ffe699',
    emissive: '#ffbe4d',
    emissiveIntensity: 0.9,
    roughness: 0.28,
  });
  const mirrorGlass = new THREE.MeshStandardMaterial({
    color: '#d8eef7',
    metalness: 0.72,
    roughness: 0.14,
  });
  const wicker = new THREE.MeshStandardMaterial({ color: '#c9a374', roughness: 0.9 });

  const cube = new THREE.BoxGeometry();
  const ball = new THREE.SphereGeometry(1, 12, 8);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const cone = new THREE.ConeGeometry(1, 1, 14);

  function addPart(
    target: THREE.Group,
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    px: number,
    py: number,
    pz: number,
    w: number,
    h = w,
    d = w
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(px, py, pz);
    mesh.scale.set(w, h, d);
    mesh.castShadow = mesh.receiveShadow = true;
    target.add(mesh);
    return mesh;
  }

  // --- Boutique Counter Base (cream paneled front with pastel rose trim & fabric bunting) ---
  addPart(stall, cube, cream, 0, 0.46, 0, 5.1, 0.92, 1.24);
  // Subtle recessed vertical wood panels & rose waist trim
  addPart(stall, cube, blushPink, 0, 0.84, 0.635, 5.16, 0.1, 0.06);
  addPart(stall, cube, warmOak, 0, 0.08, 0.635, 5.16, 0.12, 0.06);
  for (let i = -2; i <= 2; i++) {
    const sx = i * 0.98;
    addPart(stall, cube, warmOak, sx, 0.46, 0.63, 0.07, 0.66, 0.04);
    if (i < 2) {
      // Cute pastel decorative ribbon bow on each front panel
      const bowMat = i % 2 === 0 ? dustyRose : softLavender;
      const bx = sx + 0.49;
      addPart(stall, ball, bowMat, bx - 0.08, 0.56, 0.65, 0.09, 0.055, 0.04).rotation.z = 0.3;
      addPart(stall, ball, bowMat, bx + 0.08, 0.56, 0.65, 0.09, 0.055, 0.04).rotation.z = -0.3;
      addPart(stall, ball, brass, bx, 0.56, 0.665, 0.045);
    }
  }

  // Warm oak countertop
  addPart(stall, cube, warmOak, 0, 0.96, 0, 5.4, 0.12, 1.44);

  // --- Folded Clothes Stacks on the Countertop ---
  const foldedStacks: Array<{ x: number; z: number; colors: THREE.Material[]; rotY: number }> = [
    { x: -1.9, z: 0.16, colors: [blushPink, cream, dustyRose, softLavender], rotY: 0.06 },
    { x: -1.12, z: 0.22, colors: [skyBlue, cream, mintGreen], rotY: -0.1 },
    { x: 1.18, z: 0.2, colors: [chicBlack, coralRed, cream], rotY: 0.12 },
    { x: 1.94, z: 0.14, colors: [softLavender, blushPink, cream, skyBlue], rotY: -0.07 },
  ];
  for (const stack of foldedStacks) {
    const g = new THREE.Group();
    g.position.set(stack.x, 1.02, stack.z);
    g.rotation.y = stack.rotY;
    stall.add(g);
    stack.colors.forEach((mat, idx) => {
      addPart(g, cube, mat, 0, 0.055 + idx * 0.1, 0, 0.56 - idx * 0.02, 0.09, 0.44 - idx * 0.015);
    });
    // Tiny ribbon tie on top of stack
    addPart(g, cube, brass, 0, 0.055 + stack.colors.length * 0.1 - 0.04, 0, 0.56, 0.02, 0.06);
  }

  // Center boutique wooden tray with accessories & miniature price-tag easel
  addPart(stall, cube, wicker, -0.18, 1.06, 0.14, 0.62, 0.08, 0.44);
  addPart(stall, ball, blushPink, -0.32, 1.12, 0.12, 0.09, 0.06, 0.09);
  addPart(stall, ball, softLavender, -0.14, 1.12, 0.18, 0.085, 0.06, 0.085);
  addPart(stall, ball, coralRed, 0.02, 1.12, 0.11, 0.08, 0.055, 0.08);
  // Little boutique price sign easel on the counter
  addPart(stall, cube, darkWood, 0.44, 1.2, 0.24, 0.34, 0.36, 0.04).rotation.x = -0.22;
  addPart(stall, cube, cream, 0.44, 1.2, 0.26, 0.28, 0.28, 0.02).rotation.x = -0.22;
  addPart(stall, ball, dustyRose, 0.44, 1.24, 0.28, 0.055);
  addPart(stall, cube, brass, 0.44, 1.13, 0.28, 0.16, 0.025, 0.02);

  // --- Side Wooden Posts with Brass Collars & Warm Boutique Lanterns ---
  for (const side of [-1, 1]) {
    const px = side * 2.42;
    addPart(stall, cube, cream, px, 1.9, -0.32, 0.17, 2.12, 0.17);
    addPart(stall, cube, brass, px, 1.84, -0.32, 0.21, 0.1, 0.21);
    addPart(stall, cube, blushPink, px, 2.28, -0.32, 0.2, 0.1, 0.2);
    // Hanging warm boutique globe lantern
    addPart(stall, cube, brass, px, 2.42, -0.14, 0.04, 0.04, 0.28);
    addPart(stall, ball, fairyGold, px, 2.28, -0.02, 0.1, 0.12, 0.1);
    addPart(stall, cone, dustyRose, px, 2.39, -0.02, 0.13, 0.09, 0.13);
  }

  // --- Rose-Pink & Cream Striped Scalloped Awning + Warm Fairy Lights ---
  for (let i = -7; i <= 7; i++) {
    const mat = i % 2 === 0 ? blushPink : cream;
    const sx = i * 0.38;
    addPart(stall, cube, mat, sx, 2.94, 0.2, 0.38, 0.12, 2.18).rotation.x = 0.22;
    addPart(stall, ball, mat, sx, 2.7, 1.25, 0.19, 0.18, 0.08);
    const bulbMat = i % 2 === 0 ? fairyGold : cream;
    addPart(stall, ball, bulbMat, sx, 2.34 + 0.007 * i * i, 1.18, 0.056);
  }
  const cord = new THREE.CatmullRomCurve3(
    Array.from({ length: 15 }, (_, i) =>
      new THREE.Vector3((i - 7) * 0.38, 2.38 + 0.007 * (i - 7) ** 2, 1.18)
    )
  );
  addPart(stall, new THREE.TubeGeometry(cord, 26, 0.015, 6), brass, 0, 0, 0, 1);

  // Cute Boutique Top Signboard with Miniature Hanger & Dress Emblem
  addPart(stall, cube, cream, 0, 3.24, 0.72, 1.72, 0.54, 0.09);
  addPart(stall, cube, brass, 0, 3.51, 0.72, 1.78, 0.05, 0.11);
  addPart(stall, cube, brass, 0, 2.97, 0.72, 1.78, 0.05, 0.11);
  // Miniature dress icon in the center of the signboard
  addPart(stall, cone, dustyRose, 0, 3.19, 0.78, 0.17, 0.26, 0.06);
  addPart(stall, cube, dustyRose, 0, 3.33, 0.78, 0.14, 0.11, 0.06);
  addPart(stall, ball, brass, 0, 3.42, 0.78, 0.035);
  // Decorative side stars/buttons on signboard
  addPart(stall, ball, blushPink, -0.56, 3.24, 0.78, 0.065);
  addPart(stall, ball, softLavender, 0.56, 3.24, 0.78, 0.065);

  // --- Left Flank: Stylish Boutique Garment Rack with 5 Hanging Outfits ---
  const rack = new THREE.Group();
  rack.position.set(-3.55, 0, 0.05);
  rack.rotation.y = 0.22;
  stall.add(rack);
  // Wooden base & brass A-frame poles + top hanging rail
  addPart(rack, cube, warmOak, 0, 0.06, 0, 1.62, 0.1, 0.58);
  for (const s of [-1, 1]) {
    addPart(rack, cyl, brass, s * 0.74, 0.94, 0, 0.035, 1.78, 0.035);
    addPart(rack, ball, brass, s * 0.74, 1.86, 0, 0.055);
  }
  const rail = addPart(rack, cyl, brass, 0, 1.82, 0, 0.035, 1.56, 0.035);
  rail.rotation.z = Math.PI / 2;

  const hangingOutfits: Array<{ x: number; mat: THREE.Material; trim: THREE.Material; isDress: boolean }> = [
    { x: -0.52, mat: coralRed, trim: cream, isDress: true },
    { x: -0.26, mat: chicBlack, trim: blushPink, isDress: true },
    { x: 0.0, mat: blushPink, trim: cream, isDress: false },
    { x: 0.26, mat: skyBlue, trim: cream, isDress: false },
    { x: 0.52, mat: softLavender, trim: dustyRose, isDress: true },
  ];
  for (const item of hangingOutfits) {
    // Little brass hanger hook
    addPart(rack, cyl, brass, item.x, 1.72, 0, 0.014, 0.16, 0.014);
    addPart(rack, cube, warmOak, item.x, 1.63, 0, 0.04, 0.035, 0.34);
    // Hanging garment body (turned sideways on the rail like a real boutique rack!)
    if (item.isDress) {
      addPart(rack, cube, item.mat, item.x, 1.46, 0, 0.09, 0.3, 0.34);
      addPart(rack, cone, item.mat, item.x, 1.12, 0, 0.12, 0.5, 0.28);
      addPart(rack, cube, item.trim, item.x, 1.32, 0, 0.105, 0.045, 0.3);
    } else {
      addPart(rack, cube, item.mat, item.x, 1.36, 0, 0.1, 0.5, 0.38);
      addPart(rack, cube, item.trim, item.x, 1.58, 0, 0.11, 0.07, 0.22);
    }
  }

  // --- Right Flank: Dressmaker Mannequin + Gold-Framed Boutique Mirror + Scarf Basket ---
  const display = new THREE.Group();
  display.position.set(3.45, 0, 0.05);
  display.rotation.y = -0.24;
  stall.add(display);

  // Dressmaker mannequin on a turned wooden tripod stand
  const manX = -0.34;
  const manZ = 0.18;
  addPart(display, cyl, darkWood, manX, 0.42, manZ, 0.045, 0.84, 0.045);
  addPart(display, cyl, darkWood, manX, 0.06, manZ, 0.26, 0.08, 0.26);
  // Mannequin dress (floral/rose flared skirt + cream bodice + rose belt)
  addPart(display, cone, dustyRose, manX, 0.92, manZ, 0.34, 0.62, 0.32);
  addPart(display, cyl, blushPink, manX, 1.32, manZ, 0.15, 0.34, 0.13);
  addPart(display, cyl, cream, manX, 1.16, manZ, 0.17, 0.06, 0.16);
  addPart(display, ball, brass, manX, 1.56, manZ, 0.075);

  // Full-length gold-framed boutique mirror right beside the mannequin
  const mirGroup = new THREE.Group();
  mirGroup.position.set(0.46, 0.96, -0.05);
  mirGroup.rotation.y = -0.22;
  mirGroup.rotation.x = -0.12;
  display.add(mirGroup);
  addPart(mirGroup, cube, brass, 0, 0, 0, 0.66, 1.56, 0.06);
  addPart(mirGroup, cube, mirrorGlass, 0, 0, 0.032, 0.54, 1.44, 0.02);
  addPart(mirGroup, cube, darkWood, 0, -0.08, -0.24, 0.07, 1.4, 0.05).rotation.x = 0.28;

  // Woven wicker basket of pastel scarves beside the mannequin
  addPart(display, cyl, wicker, -0.28, 0.2, 0.78, 0.26, 0.34, 0.26);
  addPart(display, ball, mintGreen, -0.34, 0.38, 0.74, 0.11, 0.09, 0.11);
  addPart(display, ball, softLavender, -0.2, 0.39, 0.82, 0.1, 0.085, 0.1);
  addPart(display, ball, coralRed, -0.28, 0.42, 0.74, 0.095, 0.08, 0.095);

  // --- Circle Colliders (matching counter, left garment rack & right mannequin/mirror) ---
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const addStallCollider = (lx: number, lz: number, radius: number, height: number): void => {
    colliders.push({
      x: x + lx * cos + lz * sin,
      z: z - lx * sin + lz * cos,
      radius,
      height,
    });
  };
  for (const dx of [-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1]) {
    addStallCollider(dx, 0, 0.7, 3.2);
  }
  addStallCollider(-3.55, 0.05, 0.88, 2.1); // Garment rack
  addStallCollider(3.45, 0.05, 0.85, 2.1);  // Mannequin & mirror
}

function createBenchZzzSprite(): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.font = '800 68px "Nunito", "Segoe UI", sans-serif';
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = '#7e6a99';
  ctx.lineWidth = 8;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('Z', 64, 64);
  ctx.fillText('Z', 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.raycast = () => {};
  return sprite;
}

function buildPlazaProps(
  parent: THREE.Object3D,
  colliders: CircleCollider[]
): { plazaBench: PlazaBenchData; updateZzz: (elapsed: number) => void } {
  const woodMat = new THREE.MeshStandardMaterial({ color: '#a87952', roughness: 0.85 });
  const lightWoodMat = new THREE.MeshStandardMaterial({ color: '#d7b28a', roughness: 0.84 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#d8d0c4', roughness: 0.94 });

  // Cozy wooden signpost near plaza edge
  const signGroup = new THREE.Group();
  const sx = 3.2;
  const sz = -2.8;
  signGroup.position.set(sx, getTerrainHeight(sx, sz), sz);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 10), woodMat);
  post.position.y = 1.05;
  post.castShadow = true;
  signGroup.add(post);

  const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.08), lightWoodMat);
  board1.position.set(0.32, 1.72, 0.05);
  board1.rotation.y = 0.25;
  board1.castShadow = true;
  signGroup.add(board1);

  const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.26, 0.08), lightWoodMat);
  board2.position.set(-0.26, 1.36, -0.04);
  board2.rotation.y = -0.35;
  board2.castShadow = true;
  signGroup.add(board2);

  parent.add(signGroup);
  colliders.push({ x: sx, z: sz, radius: 0.35, height: 2.1 });

  // Wooden garden bench in the sunny plaza
  const bench = new THREE.Group();
  const bx = -3.8;
  const bz = 2.6;
  const baseY = getTerrainHeight(bx, bz);
  const benchYaw = Math.PI * 0.28;
  bench.position.set(bx, baseY, bz);
  bench.rotation.y = benchYaw;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.56), lightWoodMat);
  seat.position.y = 0.48;
  seat.castShadow = true;
  seat.receiveShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.1), lightWoodMat);
  back.position.set(0, 0.82, -0.24);
  back.rotation.x = -0.14;
  back.castShadow = true;
  bench.add(back);

  for (const lx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.48), woodMat);
    leg.position.set(lx, 0.24, 0);
    leg.castShadow = true;
    bench.add(leg);
  }
  parent.add(bench);
  colliders.push({ x: bx, z: bz, radius: 1.05, height: 0.95 });

  // Convert bench-local coordinates (lx along bench width, ly above baseY, lz forward from backrest) to world space
  const cosY = Math.cos(benchYaw);
  const sinY = Math.sin(benchYaw);
  const benchLocalToWorld = (lx: number, ly: number, lz: number, out = new THREE.Vector3()): THREE.Vector3 => {
    const wx = bx + lx * cosY + lz * sinY;
    const wz = bz - lx * sinY + lz * cosY;
    return out.set(wx, baseY + ly, wz);
  };

  // Top surface of wooden seat plank is y = 0.48 + 0.06 = 0.54
  const SEAT_TOP_Y = 0.54;
  const seats: PlazaBenchSeatData[] = [-0.46, 0.46].map((lx, index) => {
    const seatPos = benchLocalToWorld(lx, SEAT_TOP_Y, 0.06);
    const standPos = benchLocalToWorld(lx, 0, 1.58);
    standPos.y = getTerrainHeight(standPos.x, standPos.z);
    return {
      index,
      seatPos,
      standPos,
      yaw: benchYaw,
    };
  });

  const sleepStandPos = benchLocalToWorld(0, 0, 1.62);
  sleepStandPos.y = getTerrainHeight(sleepStandPos.x, sleepStandPos.z);
  // Head lies toward bench-local -X, feet toward +X, face up to the sunny sky!
  const sleepYaw = benchYaw + Math.PI / 2;
  const getSleepPos = (scale = 0.88, out = new THREE.Vector3()): THREE.Vector3 => {
    return benchLocalToWorld(0.86 * scale, SEAT_TOP_Y + 0.27 * scale, 0.06, out);
  };

  // Floating 'Z' sleep sprites above Sleepy Rabbit's head when napping on the bench
  const zzzOrigin = benchLocalToWorld(-0.66, SEAT_TOP_Y + 0.58, 0.06);
  const zzzSprites: Array<{ sprite: THREE.Sprite; phase: number }> = [];
  for (let i = 0; i < 3; i++) {
    const sp = createBenchZzzSprite();
    sp.visible = false;
    parent.add(sp);
    zzzSprites.push({ sprite: sp, phase: i / 3 });
  }
  let benchSleeping = false;

  const plazaBench: PlazaBenchData = {
    center: new THREE.Vector3(bx, baseY, bz),
    yaw: benchYaw,
    seats,
    sleepYaw,
    sleepStandPos,
    getSleepPos,
    setSleeping(sleeping: boolean) {
      benchSleeping = sleeping;
    },
  };

  const updateZzz = (elapsed: number): void => {
    for (const z of zzzSprites) {
      if (!benchSleeping) {
        z.sprite.visible = false;
        continue;
      }
      z.sprite.visible = true;
      const cycle = (elapsed * 0.45 + z.phase) % 1;
      z.sprite.position.set(
        zzzOrigin.x + Math.sin(elapsed * 2 + z.phase * 6) * 0.24,
        zzzOrigin.y + cycle * 1.35,
        zzzOrigin.z + Math.cos(elapsed * 1.6 + z.phase * 5) * 0.14
      );
      const s = 0.24 + cycle * 0.22;
      z.sprite.scale.set(s, s, 1);
      (z.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cycle * Math.PI) * 0.9;
    }
  };

  // Flat round stepping stones in the village plaza
  const stones = [
    [0, 0, 0.95],
    [1.4, 0.8, 0.55],
    [-1.5, -0.6, 0.62],
    [0.5, -1.6, 0.5],
    [-0.9, 1.5, 0.52],
  ];
  for (const [x, z, r] of stones) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, 0.08, 14), stoneMat);
    stone.position.set(x, getTerrainHeight(x, z) + 0.02, z);
    stone.receiveShadow = true;
    parent.add(stone);
  }

  return { plazaBench, updateZzz };
}

function buildTrees(parent: THREE.Object3D, colliders: CircleCollider[]): void {
  const rand = mulberry32(808);
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#9c7150', roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 });
  const foliagePalette = ['#7ac278', '#8ccf7f', '#6cb474', '#9cd483', '#f4b5c4'].map(
    (hex) => new THREE.Color(hex)
  );

  const treeSpots: Array<[number, number, number]> = [
    // Curated outer ring framing the spacious cottages, gym, chapel & park
    [-31, -13, 1.15],
    [-29, -28, 1.25],
    [-14, -36, 1.1],
    [14, -36, 1.2],
    [30, -26, 1.15],
    [32, -11, 1.1],
    [32, 12, 1.25],
    [29, 28, 1.15],
    [10, 29, 1.05],
    [-11, 29, 1.2],
    [-30, 26, 1.18],
    [-32, 11, 1.1],
  ];

  // Add outer meadow grove trees
  for (let i = 0; i < 38; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 36 + rand() * 28;
    treeSpots.push([Math.cos(angle) * dist, Math.sin(angle) * dist, 0.9 + rand() * 0.55]);
  }

  const puffs: Array<[number, number, number, number]> = [
    [0, 3.05, 0, 1.38],
    [-0.82, 2.55, 0.45, 0.98],
    [0.85, 2.6, -0.35, 1.02],
    [0.2, 2.65, 0.85, 0.92],
    [-0.35, 2.75, -0.78, 0.96],
    [0.12, 3.85, 0.1, 0.86],
  ];

  interface PlacedTree {
    x: number;
    y: number;
    z: number;
    scale: number;
    rotY: number;
    color: THREE.Color;
  }
  const placed: PlacedTree[] = [];

  for (let idx = 0; idx < treeSpots.length; idx++) {
    const [x, z, scale] = treeSpots[idx];
    if (getPathFactor(x, z) > 0.25) continue;
    if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) < POND_RADIUS + 2.6) continue;
    if (getRiverOrLakeSignedDistance(x, z) < 2.6) continue;
    if (Math.hypot(x - -30.5, z - -1.2) < 9.5) continue;
    if (Math.hypot(x - -21.5, z - -19.5) < 9.5) continue;
    if (Math.hypot(x - 30.5, z - 0.0) < 9.5) continue;
    if (Math.hypot(x - CHRISTMAS_STALL.x, z - CHRISTMAS_STALL.z) < 6.5) continue;
    if (Math.hypot(x - CLOTHING_STALL.x, z - CLOTHING_STALL.z) < 6.5) continue;
    if (Math.hypot(x - 0, z - -39.5) < 20.0) continue;
    if (getRingRoadDistance(x, z) < RING_ROAD.width * 0.5 + 3.0) continue;
    if (
      Math.abs(x - PARKING_LOT_CENTER.x) < 10.4 &&
      Math.abs(z - PARKING_LOT_CENTER.z) < 7.6
    )
      continue;
    if (
      Math.abs(x - BUILDING_256_CENTER.x) < BUILDING_256_CENTER.halfWidth + 4.0 &&
      Math.abs(z - BUILDING_256_CENTER.z) < BUILDING_256_CENTER.halfDepth + 4.0
    )
      continue;
    if (
      Math.abs(x - LONDON_EYE_CENTER.x) < LONDON_EYE_CENTER.halfWidth + 4.0 &&
      Math.abs(z - LONDON_EYE_CENTER.z) < LONDON_EYE_CENTER.halfDepth + 4.0
    )
      continue;
    const blTree = worldToBalloonFieldLocalXZ(x, z);
    if (
      Math.abs(blTree.lx) < BALLOON_FIELD_CENTER.halfWidth + 4.0 &&
      Math.abs(blTree.lz) < BALLOON_FIELD_CENTER.halfDepth + 4.0
    )
      continue;
    if (
      Math.abs(x - AURORA_IGLOOS_CENTER.x) < AURORA_IGLOOS_CENTER.halfWidth + 3.5 &&
      Math.abs(z - AURORA_IGLOOS_CENTER.z) < AURORA_IGLOOS_CENTER.halfDepth + 3.5
    )
      continue;
    const gbTree = worldToGiantBParkingLocalXZ(x, z);
    if (
      Math.abs(gbTree.lx) < GIANT_B_PARKING_LOT.halfWidth + 3.2 &&
      Math.abs(gbTree.lz) < GIANT_B_PARKING_LOT.halfDepth + 3.2
    )
      continue;
    if (RABBIT_HOME_SPECS.some((h) => Math.hypot(x - h.x, z - h.z) < 7.8)) continue;

    const y = getTerrainHeight(x, z) - 0.1;
    // Every ~7th tree is a soft cherry-blossom pink accent tree
    const color = idx % 7 === 3 ? foliagePalette[4] : foliagePalette[idx % 4];
    placed.push({ x, y, z, scale, rotY: rand() * Math.PI * 2, color });
    colliders.push({ x, z, radius: 0.65 * scale, height: 4.2 * scale });
  }

  if (placed.length === 0) return;

  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.3, IS_MOBILE ? 8 : 10);
  const puffGeo = new THREE.SphereGeometry(1, IS_MOBILE ? 10 : 14, IS_MOBILE ? 8 : 12);
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, placed.length);
  const puffInst = new THREE.InstancedMesh(puffGeo, leafMat, placed.length * puffs.length);
  trunkInst.castShadow = true;
  trunkInst.receiveShadow = !IS_MOBILE;
  puffInst.castShadow = true;
  puffInst.receiveShadow = !IS_MOBILE;

  const treeObj = new THREE.Object3D();
  const partObj = new THREE.Object3D();
  const mat = new THREE.Matrix4();
  let puffIndex = 0;

  for (let i = 0; i < placed.length; i++) {
    const t = placed[i];
    treeObj.position.set(t.x, t.y, t.z);
    treeObj.rotation.set(0, t.rotY, 0);
    treeObj.scale.setScalar(t.scale);
    treeObj.updateMatrix();

    partObj.position.set(0, 1.15, 0);
    partObj.rotation.set(0, 0, 0);
    partObj.scale.set(1, 1, 1);
    partObj.updateMatrix();
    mat.multiplyMatrices(treeObj.matrix, partObj.matrix);
    trunkInst.setMatrixAt(i, mat);

    for (const [px, py, pz, pr] of puffs) {
      partObj.position.set(px, py, pz);
      partObj.rotation.set(0, 0, 0);
      partObj.scale.set(pr, pr * 0.88, pr);
      partObj.updateMatrix();
      mat.multiplyMatrices(treeObj.matrix, partObj.matrix);
      puffInst.setMatrixAt(puffIndex, mat);
      puffInst.setColorAt(puffIndex, t.color);
      puffIndex++;
    }
  }

  trunkInst.instanceMatrix.needsUpdate = true;
  puffInst.instanceMatrix.needsUpdate = true;
  if (puffInst.instanceColor) puffInst.instanceColor.needsUpdate = true;
  parent.add(trunkInst, puffInst);
}

function buildMeadowFlora(
  parent: THREE.Object3D,
  colliders: CircleCollider[]
): void {
  const rand = mulberry32(4044);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#6ba85a', roughness: 0.9 });
  const petalMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78 });
  const petalColors = ['#fff9f0', '#f7a1b8', '#ffe07d', '#c5b4ef', '#ffb599'].map(
    (hex) => new THREE.Color(hex)
  );
  const centerMat = new THREE.MeshStandardMaterial({ color: '#f7c852', roughness: 0.8 });

  const stemGeo = new THREE.CylinderGeometry(0.025, 0.03, 0.36, 5);
  const blossomGeo = new THREE.SphereGeometry(0.11, 7, 6);
  const centerGeo = new THREE.SphereGeometry(0.055, 6, 5);

  interface PlacedFlower {
    x: number;
    y: number;
    z: number;
    scale: number;
    color: THREE.Color;
  }
  const flowers: PlacedFlower[] = [];

  // Place charming clusters of wildflowers across the sunlit meadow
  for (let c = 0; c < 65; c++) {
    const angle = rand() * Math.PI * 2;
    const dist = 5.5 + rand() * 34;
    const cx = Math.cos(angle) * dist;
    const cz = Math.sin(angle) * dist;

    if (getPathFactor(cx, cz) > 0.22) continue;
    if (Math.hypot(cx - POND_CENTER.x, cz - POND_CENTER.z) < POND_RADIUS + 1.4) continue;
    if (getRiverOrLakeSignedDistance(cx, cz) < 1.6) continue;
    if (Math.hypot(cx - -30.5, cz - -1.2) < 8.2) continue;
    if (Math.hypot(cx - -21.5, cz - -19.5) < 8.2) continue;
    if (Math.hypot(cx - 30.5, cz - 0.0) < 8.2) continue;
    if (Math.hypot(cx - 0, cz - -39.5) < 18.8) continue;
    if (Math.hypot(cx - CLOTHING_STALL.x, cz - CLOTHING_STALL.z) < 5.6) continue;
    if (getRingRoadDistance(cx, cz) < RING_ROAD.width * 0.5 + 1.8) continue;
    if (
      Math.abs(cx - PARKING_LOT_CENTER.x) < 9.8 &&
      Math.abs(cz - PARKING_LOT_CENTER.z) < 6.8
    )
      continue;
    if (
      Math.abs(cx - BUILDING_256_CENTER.x) < BUILDING_256_CENTER.halfWidth + 3.2 &&
      Math.abs(cz - BUILDING_256_CENTER.z) < BUILDING_256_CENTER.halfDepth + 3.2
    )
      continue;
    if (
      Math.abs(cx - LONDON_EYE_CENTER.x) < LONDON_EYE_CENTER.halfWidth + 3.2 &&
      Math.abs(cz - LONDON_EYE_CENTER.z) < LONDON_EYE_CENTER.halfDepth + 3.2
    )
      continue;
    const blFlower = worldToBalloonFieldLocalXZ(cx, cz);
    if (
      Math.abs(blFlower.lx) < BALLOON_FIELD_CENTER.halfWidth + 3.2 &&
      Math.abs(blFlower.lz) < BALLOON_FIELD_CENTER.halfDepth + 3.2
    )
      continue;
    if (
      Math.abs(cx - AURORA_IGLOOS_CENTER.x) < AURORA_IGLOOS_CENTER.halfWidth + 2.5 &&
      Math.abs(cz - AURORA_IGLOOS_CENTER.z) < AURORA_IGLOOS_CENTER.halfDepth + 2.5
    )
      continue;
    const gbFlower = worldToGiantBParkingLocalXZ(cx, cz);
    if (
      Math.abs(gbFlower.lx) < GIANT_B_PARKING_LOT.halfWidth + 2.4 &&
      Math.abs(gbFlower.lz) < GIANT_B_PARKING_LOT.halfDepth + 2.4
    )
      continue;
    let blocked = false;
    for (const col of colliders) {
      if (Math.hypot(cx - col.x, cz - col.z) < col.radius + 0.6) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const cy = getTerrainHeight(cx, cz);
    const petalColor = petalColors[Math.floor(rand() * petalColors.length)];
    const count = 3 + Math.floor(rand() * 3);
    for (let f = 0; f < count; f++) {
      const fx = cx + (rand() - 0.5) * 0.9;
      const fz = cz + (rand() - 0.5) * 0.9;
      const scale = 0.75 + rand() * 0.55;
      flowers.push({ x: fx, y: cy, z: fz, scale, color: petalColor });
    }
  }

  if (flowers.length === 0) return;

  const stemInst = new THREE.InstancedMesh(stemGeo, stemMat, flowers.length);
  const blossomInst = new THREE.InstancedMesh(blossomGeo, petalMat, flowers.length);
  const centerInst = new THREE.InstancedMesh(centerGeo, centerMat, flowers.length);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < flowers.length; i++) {
    const fl = flowers[i];
    dummy.rotation.set(0, 0, 0);

    dummy.position.set(fl.x, fl.y + 0.18 * fl.scale, fl.z);
    dummy.scale.setScalar(fl.scale);
    dummy.updateMatrix();
    stemInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(fl.x, fl.y + 0.37 * fl.scale, fl.z);
    dummy.scale.set(fl.scale * 1.15, fl.scale * 0.55, fl.scale * 1.15);
    dummy.updateMatrix();
    blossomInst.setMatrixAt(i, dummy.matrix);
    blossomInst.setColorAt(i, fl.color);

    dummy.position.set(fl.x, fl.y + 0.41 * fl.scale, fl.z);
    dummy.scale.setScalar(fl.scale);
    dummy.updateMatrix();
    centerInst.setMatrixAt(i, dummy.matrix);
  }

  stemInst.instanceMatrix.needsUpdate = true;
  blossomInst.instanceMatrix.needsUpdate = true;
  if (blossomInst.instanceColor) blossomInst.instanceColor.needsUpdate = true;
  centerInst.instanceMatrix.needsUpdate = true;
  parent.add(stemInst, blossomInst, centerInst);
}

function buildClouds(
  parent: THREE.Object3D,
  clouds: CloudActor[]
): THREE.MeshStandardMaterial {
  const rand = mulberry32(9912);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 1,
    emissive: '#fff8f2',
    emissiveIntensity: 0.18,
  });
  const sharedPuffGeo = new THREE.SphereGeometry(1, 10, 8);

  for (let i = 0; i < 14; i++) {
    const group = new THREE.Group();
    const puffs = 3 + Math.floor(rand() * 3);
    for (let p = 0; p < puffs; p++) {
      const r = 1.6 + rand() * 1.6;
      const puff = new THREE.Mesh(sharedPuffGeo, cloudMat);
      puff.position.set((p - puffs / 2) * 1.75, (rand() - 0.5) * 0.65, (rand() - 0.5) * 1.1);
      puff.scale.set(r, r * 0.68, r);
      group.add(puff);
    }
    const baseY = 20 + rand() * 11;
    const baseZ = (rand() - 0.5) * 120;
    group.position.set((rand() - 0.5) * 140, baseY, baseZ);
    parent.add(group);
    clouds.push({
      group,
      speed: 0.55 + rand() * 0.65,
      baseY,
      baseZ,
      offsetY: 0,
      pushVx: 0,
      pushVy: 0,
      pushVz: 0,
      spinVelY: 0,
      spinVelZ: 0,
      squashPhase: rand() * Math.PI * 2,
      blownIntensity: 0,
    });
  }
  return cloudMat;
}

function buildBbqArea(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  flames: FlameActor[],
  sparks: SparkActor[]
): {
  center: THREE.Vector3;
  seats: THREE.Vector3[];
  fireLight: THREE.PointLight;
  emberMat: THREE.MeshStandardMaterial;
  grillFoods: BbqGrillFoodItem[];
  bbqSmokePuffs: SmokePuff[];
} {
  const bx = -9.8;
  const bz = 10.6;
  const by = getTerrainHeight(bx, bz);
  const center = new THREE.Vector3(bx, by, bz);

  const bbqGroup = new THREE.Group();
  bbqGroup.position.copy(center);

  // Cozy sandy gravel circle under the BBQ firepit
  const padMat = new THREE.MeshStandardMaterial({ color: '#dec7a2', roughness: 0.96 });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.06, 24), padMat);
  pad.position.y = 0.02;
  pad.receiveShadow = true;
  bbqGroup.add(pad);

  // Ring of warm river stones around the campfire
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#b5ada3', roughness: 0.92 });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: '#948b82', roughness: 0.94 });
  const stoneCount = 12;
  for (let i = 0; i < stoneCount; i++) {
    const ang = (i / stoneCount) * Math.PI * 2;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 0),
      i % 2 === 0 ? stoneMat : darkStoneMat
    );
    stone.position.set(Math.cos(ang) * 0.88, 0.16, Math.sin(ang) * 0.88);
    stone.scale.set(1.1, 0.72, 0.95);
    stone.rotation.set(i * 0.4, ang, i * 0.3);
    stone.castShadow = true;
    stone.receiveShadow = true;
    bbqGroup.add(stone);
  }

  // Glowing ember bed & crossed firewood logs
  const emberMat = new THREE.MeshStandardMaterial({
    color: '#ff5a1f',
    emissive: '#ff4d00',
    emissiveIntensity: 1.3,
    roughness: 0.85,
  });
  const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.12, 16), emberMat);
  embers.position.y = 0.08;
  bbqGroup.add(embers);

  const logMat = new THREE.MeshStandardMaterial({ color: '#6b452c', roughness: 0.92 });
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.15, 8), logMat);
    log.position.y = 0.2;
    log.rotation.z = Math.PI / 2 - 0.18;
    log.rotation.y = (i * Math.PI) / 4 + 0.2;
    log.castShadow = true;
    bbqGroup.add(log);
  }

  // Dancing layered campfire flames
  const flameSpecs: Array<[number, number, number, string, number]> = [
    [0, 0.42, 0, '#ff6b1a', 1.0],
    [-0.16, 0.36, 0.12, '#ff9d24', 0.72],
    [0.18, 0.38, -0.1, '#ff841f', 0.78],
    [0.02, 0.48, 0.04, '#ffe169', 0.56],
  ];
  flameSpecs.forEach(([fx, fy, fz, col, sc], idx) => {
    const fMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.92,
      roughness: 0.4,
    });
    const fMesh = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 7), fMat);
    fMesh.position.set(fx, fy, fz);
    bbqGroup.add(fMesh);
    flames.push({ mesh: fMesh, baseY: fy, baseScale: sc, phase: idx * 1.9 });
  });

  // Extra roaring flare-up flames (hidden during normal cozy fire, erupt above the grate during flare-ups!)
  const flareSpecs: Array<[number, number, number, string, number]> = [
    [0, 0.56, 0, '#ff5412', 1.12],
    [-0.26, 0.48, 0.14, '#ff8e1f', 0.88],
    [0.26, 0.5, -0.12, '#ffcf38', 0.86],
  ];
  flareSpecs.forEach(([fx, fy, fz, col, sc], idx) => {
    const fMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 1.8,
      transparent: true,
      opacity: 0.9,
      roughness: 0.35,
    });
    const fMesh = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.78, 7), fMat);
    fMesh.position.set(fx, fy, fz);
    fMesh.visible = false;
    bbqGroup.add(fMesh);
    flames.push({
      mesh: fMesh,
      baseY: fy,
      baseScale: sc,
      phase: (idx + 4) * 2.1,
      flareOnly: true,
    });
  });

  // Rising glowing sparks
  const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffdf78' });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), sparkMat);
    bbqGroup.add(sp);
    sparks.push({ mesh: sp, origin: new THREE.Vector3(0, 0.52, 0), phase: i / 6 });
  }

  // BBQ smoke puffs (3 gentle normal puffs + 2 extra dark burnt smoke puffs during flare/burnt)
  const bbqSmokePuffs: SmokePuff[] = [];
  for (let i = 0; i < 5; i++) {
    const pMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.38,
      roughness: 1,
    });
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), pMat);
    if (i >= 3) puff.visible = false;
    bbqGroup.add(puff);
    bbqSmokePuffs.push({
      mesh: puff,
      origin: new THREE.Vector3(0, 1.05, 0),
      phase: i / 5 + 0.35,
    });
  }

  // Metal BBQ grill rack hovering cleanly over the flames
  const ironMat = new THREE.MeshStandardMaterial({ color: '#3b3c40', metalness: 0.65, roughness: 0.4 });
  for (const side of [-0.72, 0.72]) {
    for (const zOff of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), ironMat);
      leg.position.set(side, 0.36, zOff);
      leg.castShadow = true;
      bbqGroup.add(leg);
    }
  }
  const grateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.82), ironMat);
  grateFrame.position.y = 0.72;
  grateFrame.castShadow = true;
  bbqGroup.add(grateFrame);

  // Cute sizzling food items sitting on the grill grate (corn, sausages, carrot)
  const grillFoods: BbqGrillFoodItem[] = [];
  const cornMat = new THREE.MeshStandardMaterial({ color: '#f5cc45', roughness: 0.65 });
  const cornMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 6, 10), cornMat);
  cornMesh.rotation.z = Math.PI / 2;
  cornMesh.position.set(-0.34, 0.79, 0.14);
  bbqGroup.add(cornMesh);
  grillFoods.push({
    mesh: cornMesh,
    material: cornMat,
    baseColor: new THREE.Color('#f5cc45'),
    baseRoughness: 0.65,
    baseY: 0.79,
  });

  for (const sz of [-0.14, -0.02]) {
    const sausageMat = new THREE.MeshStandardMaterial({ color: '#c4513b', roughness: 0.5 });
    const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.2, 6, 10), sausageMat);
    sausage.rotation.z = Math.PI / 2;
    sausage.position.set(0.24, 0.78, sz);
    bbqGroup.add(sausage);
    grillFoods.push({
      mesh: sausage,
      material: sausageMat,
      baseColor: new THREE.Color('#c4513b'),
      baseRoughness: 0.5,
      baseY: 0.78,
    });
  }

  const carrotMat = new THREE.MeshStandardMaterial({ color: '#f28533', roughness: 0.7 });
  const grillCarrot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), carrotMat);
  grillCarrot.rotation.z = -Math.PI / 2;
  grillCarrot.position.set(0.18, 0.78, 0.22);
  bbqGroup.add(grillCarrot);
  grillFoods.push({
    mesh: grillCarrot,
    material: carrotMat,
    baseColor: new THREE.Color('#f28533'),
    baseRoughness: 0.7,
    baseY: 0.78,
  });

  // Warm flickering campfire PointLight
  const fireLight = new THREE.PointLight('#ff9b42', 2.8, 12, 1.6);
  fireLight.position.set(0, 1.15, 0);
  bbqGroup.add(fireLight);

  // 6 cute cozy wooden stools arranged in a circle around the BBQ campfire for bunnies to sit on!
  const stoolLegMat = new THREE.MeshStandardMaterial({ color: '#9c7150', roughness: 0.88 });
  const stoolSeatMat = new THREE.MeshStandardMaterial({ color: '#ead2ad', roughness: 0.82 });
  const cushionColors = ['#f2b5c0', '#b8d9c6', '#f5da95', '#c5b8e8', '#a8cfe6', '#f2c1a2'];
  const seats: THREE.Vector3[] = [];
  const stoolCount = 6;
  const stoolRadius = 2.15;

  for (let i = 0; i < stoolCount; i++) {
    const ang = (i / stoolCount) * Math.PI * 2 + 0.25;
    const sx = Math.cos(ang) * stoolRadius;
    const sz = Math.sin(ang) * stoolRadius;
    const wx = bx + sx;
    const wz = bz + sz;
    const wy = getTerrainHeight(wx, wz);

    const stool = new THREE.Group();
    stool.position.set(sx, wy - by, sz);

    // Round wooden seat + soft pastel seat cushion
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.1, 16), stoolSeatMat);
    top.position.y = 0.44;
    top.castShadow = true;
    top.receiveShadow = true;
    stool.add(top);

    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.38, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: cushionColors[i % cushionColors.length], roughness: 0.9 })
    );
    cushion.position.y = 0.51;
    cushion.castShadow = true;
    stool.add(cushion);

    // 4 cute splayed wooden stool legs
    for (let l = 0; l < 4; l++) {
      const la = (l / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.46, 8), stoolLegMat);
      leg.position.set(Math.cos(la) * 0.25, 0.22, Math.sin(la) * 0.25);
      leg.rotation.z = -Math.cos(la) * 0.12;
      leg.rotation.x = Math.sin(la) * 0.12;
      leg.castShadow = true;
      stool.add(leg);
    }

    bbqGroup.add(stool);
    // Top surface of the pastel seat cushion: cushion.position.y (0.51) + half-height (0.04) = 0.55
    seats.push(new THREE.Vector3(wx, wy + 0.55, wz));
  }

  parent.add(bbqGroup);
  // Keep bunnies from walking directly into the firepit center
  colliders.push({ x: bx, z: bz, radius: 1.05, height: 0.85 });

  return { center, seats, fireLight, emberMat, grillFoods, bbqSmokePuffs };
}

function buildVillagePond(
  parent: THREE.Object3D,
  lilyPads: THREE.Group[],
  ducks: PondDuck[]
): THREE.Mesh {
  const px = POND_CENTER.x;
  const pz = POND_CENTER.z;

  // Match the exact water material & surface plane height (WATER_SURFACE_Y = -0.14) of the river & Big Lake
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#6ec9d6',
    roughness: 0.16,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
  });
  const waterGeo = new THREE.CircleGeometry(POND_RADIUS * 1.06, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.set(px, -0.14, pz);
  water.receiveShadow = true;
  parent.add(water);

  // Smooth river stones & reeds around the pond edge
  const stoneMatA = new THREE.MeshStandardMaterial({ color: '#c4bcb0', roughness: 0.9 });
  const stoneMatB = new THREE.MeshStandardMaterial({ color: '#a8a196', roughness: 0.92 });
  const reedMat = new THREE.MeshStandardMaterial({ color: '#6ca664', roughness: 0.88 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: '#7d5236', roughness: 0.9 });

  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * Math.PI * 2 + (i % 3) * 0.08;
    // Leave small opening on the north-west bank for the wooden viewing pier
    if (ang > 3.6 && ang < 4.35) continue;
    // Leave wide opening on the east-northeast bank where the river flows out toward the bridge & lake
    if (ang < 0.52 || ang > Math.PI * 2 - 0.88) continue;
    const r = POND_RADIUS * (0.98 + (i % 3) * 0.06);
    const sx = px + Math.cos(ang) * r;
    const sz = pz + Math.sin(ang) * r;
    const sy = getTerrainHeight(sx, sz);

    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.08, 0),
      i % 2 === 0 ? stoneMatA : stoneMatB
    );
    stone.position.set(sx, sy + 0.06, sz);
    stone.scale.set(1.25, 0.62, 1.0);
    stone.rotation.set(i * 0.3, ang, i * 0.2);
    stone.castShadow = true;
    stone.receiveShadow = true;
    parent.add(stone);

    // Occasional cozy cattail reeds along the back bank
    if (i % 4 === 0) {
      for (let k = -1; k <= 1; k++) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.95 + k * 0.12, 6), reedMat);
        stem.position.set(sx + k * 0.12, sy + 0.45, sz + k * 0.08);
        stem.rotation.z = k * 0.08;
        parent.add(stem);

        const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 8), cattailMat);
        tip.position.set(sx + k * 0.14, sy + 0.88 + k * 0.1, sz + k * 0.08);
        parent.add(tip);
      }
    }
  }

  // Cute wooden viewing pier jutting gently over the water (walkable!)
  const pierGroup = new THREE.Group();
  const pierAngle = 3.95;
  pierGroup.position.set(
    px + Math.cos(pierAngle) * (POND_RADIUS * 0.85),
    0.04,
    pz + Math.sin(pierAngle) * (POND_RADIUS * 0.85)
  );
  pierGroup.rotation.y = -pierAngle - Math.PI / 2;

  const plankMat = new THREE.MeshStandardMaterial({ color: '#c49668', roughness: 0.86 });
  const postMat = new THREE.MeshStandardMaterial({ color: '#946b45', roughness: 0.9 });
  for (let p = 0; p < 6; p++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.32), plankMat);
    plank.position.set(0, 0.08, p * 0.36 - 0.6);
    plank.castShadow = true;
    plank.receiveShadow = true;
    pierGroup.add(plank);
  }
  for (const lx of [-0.62, 0.62]) {
    for (const lz of [-0.55, 1.1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.72, 8), postMat);
      post.position.set(lx, -0.1, lz);
      post.castShadow = true;
      pierGroup.add(post);
    }
  }
  parent.add(pierGroup);

  // Floating lily pads with pink lotus blossoms
  const padMat = new THREE.MeshStandardMaterial({ color: '#63b367', roughness: 0.78 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: '#f7a6bd', roughness: 0.72 });
  const padSpots: Array<[number, number, number, boolean]> = [
    [-1.4, 1.1, 0.44, true],
    [1.6, -0.9, 0.38, true],
    [0.8, 1.8, 0.34, false],
    [-1.8, -0.9, 0.36, false],
    [1.9, 0.8, 0.4, true],
  ];
  for (const [lx, lz, r, hasFlower] of padSpots) {
    const padGroup = new THREE.Group();
    padGroup.position.set(px + lx, -0.12, pz + lz);

    const leaf = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.03, 18, 1, false, 0, Math.PI * 1.82),
      padMat
    );
    leaf.receiveShadow = true;
    padGroup.add(leaf);

    if (hasFlower) {
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), lotusMat);
        petal.position.set(Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1);
        petal.scale.set(1.1, 0.7, 0.6);
        petal.rotation.y = -a;
        padGroup.add(petal);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#ffe169', roughness: 0.7 })
      );
      center.position.y = 0.08;
      padGroup.add(center);
    }

    parent.add(padGroup);
    lilyPads.push(padGroup);
  }

  // Two adorable yellow rubber/plush duckies swimming in lazy circles!
  const duckMat = new THREE.MeshStandardMaterial({ color: '#ffd859', roughness: 0.65 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#f28233', roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1614', roughness: 0.2 });

  const duckSpecs = [
    { radius: 1.15, speed: 0.38, phase: 0.4, scale: 1.0 },
    { radius: 1.65, speed: -0.28, phase: 2.6, scale: 0.82 },
  ];
  for (const spec of duckSpecs) {
    const d = new THREE.Group();
    d.scale.setScalar(spec.scale);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), duckMat);
    body.scale.set(0.95, 0.78, 1.25);
    body.position.y = 0.1;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), duckMat);
    head.position.set(0, 0.28, 0.14);
    head.castShadow = true;
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.26, 0.28);
    for (const ex of [-0.065, 0.065]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
      eye.position.set(ex, 0.31, 0.24);
      d.add(eye);
    }
    d.add(body, head, beak);
    parent.add(d);
    ducks.push({
      group: d,
      radius: spec.radius,
      speed: spec.speed,
      phase: spec.phase,
      x: px + Math.cos(spec.phase) * spec.radius,
      z: pz + Math.sin(spec.phase) * spec.radius,
      yaw: -spec.phase,
      peckTimer: 0,
      disappointedTimer: 0,
    });
  }

  return water;
}

/**
 * Builds the Rabbit Kingdom Boxing & Kung Fu Gym (拳館) with a hanging punching bag!
 */
function buildBoxingGym(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  cottageDoors: CottageDoorSpot[]
): void {
  const gx = -21.5;
  const gz = -19.5;
  const gy = getTerrainHeight(gx, gz);

  const gym = new THREE.Group();
  gym.position.set(gx, gy - 0.1, gz);
  gym.rotation.y = Math.PI * 0.22; // Face SE toward the village plaza

  const wallMat = new THREE.MeshStandardMaterial({
    map: createPlasterTexture('#f7eee2', 71),
    roughness: 0.9,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a4d32', roughness: 0.85 });
  const redRoofMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#b83b3b'),
    roughness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e8c15a',
    metalness: 0.45,
    roughness: 0.35,
  });
  const gloveMat = new THREE.MeshStandardMaterial({ color: '#d43333', roughness: 0.48 });

  // Stone base + dojo hall walls
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.55, 5.4), new THREE.MeshStandardMaterial({ color: '#aba299', roughness: 0.94 }));
  base.position.y = 0.275;
  base.receiveShadow = true;
  base.castShadow = true;
  gym.add(base);

  const hall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.4, 5.0), wallMat);
  hall.position.y = 2.25;
  hall.castShadow = true;
  hall.receiveShadow = true;
  gym.add(hall);

  // Dark wooden dojo pillars & horizontal beam
  for (const px of [-3.1, -1.2, 1.2, 3.1]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.45, 0.24), woodMat);
    pillar.position.set(px, 2.25, 2.52);
    pillar.castShadow = true;
    gym.add(pillar);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.26, 0.3), woodMat);
  beam.position.set(0, 3.85, 2.52);
  gym.add(beam);

  // Two-tier martial arts dojo roof
  const lowerRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.28, 6.0), redRoofMat);
  lowerRoof.position.y = 4.05;
  lowerRoof.castShadow = true;
  gym.add(lowerRoof);

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.6, 0);
  roofShape.lineTo(0, 2.25);
  roofShape.lineTo(3.6, 0);
  roofShape.closePath();
  const upperRoofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 5.5,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  upperRoofGeo.translate(0, 0, -2.75);
  const upperRoof = new THREE.Mesh(upperRoofGeo, redRoofMat);
  upperRoof.position.y = 4.18;
  upperRoof.castShadow = true;
  gym.add(upperRoof);

  // Wooden gym signboard + pair of 3D red boxing gloves emblem!
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 0.16), woodMat);
  signBoard.position.set(0, 3.35, 2.66);
  signBoard.castShadow = true;
  gym.add(signBoard);

  const signBorder = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.65, 0.18), goldMat);
  signBorder.position.set(0, 3.35, 2.67);
  gym.add(signBorder);

  for (const side of [-1, 1]) {
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), gloveMat);
    glove.position.set(side * 0.42, 3.32, 2.82);
    glove.scale.set(0.95, 1.15, 0.85);
    glove.rotation.z = side * 0.28;
    glove.castShadow = true;
    gym.add(glove);
  }

  // Double wooden dojo doors
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.25, 0.18), woodMat);
  door.position.set(0, 1.65, 2.52);
  gym.add(door);

  // Hanging red punching bag on a wooden frame beside the entrance
  const bagPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.5, 8), woodMat);
  bagPost.position.set(4.1, 1.25, 2.6);
  bagPost.castShadow = true;
  const bagArm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), woodMat);
  bagArm.position.set(3.7, 2.45, 2.6);
  const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.72, 8, 12), gloveMat);
  bag.position.set(3.35, 1.72, 2.6);
  bag.castShadow = true;
  gym.add(bagPost, bagArm, bag);

  // Welcoming red dojo doormat right outside the double wooden doors
  const gymMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.06, 0.95),
    new THREE.MeshStandardMaterial({ color: '#b83b3b', roughness: 0.9 })
  );
  gymMat.position.set(0, 0.14, 3.35);
  gymMat.receiveShadow = true;
  gym.add(gymMat);

  parent.add(gym);
  colliders.push({ x: gx, z: gz, radius: 4.35, height: 6.2 });

  // Enterable Boxing Gym front doorstep right outside the double doors
  const gymRotY = Math.PI * 0.22;
  const doorDist = 4.95;
  const doorX = gx + Math.sin(gymRotY) * doorDist;
  const doorZ = gz + Math.cos(gymRotY) * doorDist;
  cottageDoors.push({
    pos: new THREE.Vector3(doorX, getTerrainHeight(doorX, doorZ), doorZ),
    rotY: gymRotY,
    hasBed: false,
    kind: 'gym',
  });
}

/**
 * Builds a romantic white storybook Wedding Chapel (教堂) with bell steeple, rose window & floral arch!
 */
function buildWeddingChapel(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  windowGlowMats: THREE.MeshStandardMaterial[],
  cottageDoors: CottageDoorSpot[]
): void {
  const cx = 30.5;
  const cz = 0.0;
  const cy = getTerrainHeight(cx, cz);

  const chapel = new THREE.Group();
  chapel.position.set(cx, cy - 0.1, cz);
  chapel.rotation.y = -Math.PI / 2; // Face west down the main lane toward the village plaza

  const whiteWallMat = new THREE.MeshStandardMaterial({
    map: createPlasterTexture('#ffffff', 88),
    roughness: 0.86,
  });
  const slateRoofMat = new THREE.MeshStandardMaterial({
    map: createRoofShingleTexture('#7e9ec2'),
    roughness: 0.78,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f2ca5c',
    metalness: 0.6,
    roughness: 0.28,
  });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#b58459', roughness: 0.78 });
  const glassGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff4d2',
    emissive: '#ffd584',
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });
  windowGlowMats.push(glassGlowMat);

  // White stone foundation & tall nave hall
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.5, 7.2),
    new THREE.MeshStandardMaterial({ color: '#e6e0d8', roughness: 0.92 })
  );
  foundation.position.y = 0.25;
  foundation.receiveShadow = true;
  chapel.add(foundation);

  const nave = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.8, 6.8), whiteWallMat);
  nave.position.y = 2.4;
  nave.castShadow = true;
  nave.receiveShadow = true;
  chapel.add(nave);

  // Steep storybook chapel roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.25, 0);
  roofShape.lineTo(0, 3.05);
  roofShape.lineTo(3.25, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 7.3,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -3.65);
  const roof = new THREE.Mesh(roofGeo, slateRoofMat);
  roof.position.y = 4.22;
  roof.castShadow = true;
  chapel.add(roof);

  // Graceful front Bell Tower & Spire + Golden Cross
  const tower = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.2, 2.1), whiteWallMat);
  tower.position.set(0, 5.6, 2.35);
  tower.castShadow = true;
  chapel.add(tower);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.48, 3.2, 4), slateRoofMat);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 8.75, 2.35);
  spire.castShadow = true;
  chapel.add(spire);

  // Golden cross atop the chapel spire
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 0.14), goldMat);
  crossV.position.set(0, 10.75, 2.35);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.14), goldMat);
  crossH.position.set(0, 10.92, 2.35);
  chapel.add(crossV, crossH);

  // Glowing golden bell inside tower
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 12), goldMat);
  bell.position.set(0, 6.2, 3.45);
  chapel.add(bell);

  // Glowing stained-glass rose window above the chapel doors
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.08, 10, 24), goldMat);
  roseRing.position.set(0, 3.45, 3.43);
  const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), glassGlowMat);
  roseGlass.position.set(0, 3.45, 3.42);
  chapel.add(roseRing, roseGlass);

  // Tall arched double wooden doors
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.2, 0.18), doorMat);
  door.position.set(0, 1.55, 3.42);
  chapel.add(door);

  // Side stained-glass windows
  for (const side of [-1, 1]) {
    for (const wz of [-1.6, 0.2, 2.0]) {
      const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.72), glassGlowMat);
      wPane.position.set(side * 2.71, 2.35, wz);
      chapel.add(wPane);
    }
  }

  // Lengthened red wedding carpet runner leading from chapel doors past the floral arch down the lane
  const carpetLength = 20.8; // Local z: 3.3 (doors, world x=27.2) -> 24.1 (world x=6.4)
  const carpetCenterZ = 13.7;
  const carpetWidth = 1.84;
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(carpetWidth, 0.06, carpetLength),
    new THREE.MeshStandardMaterial({ color: '#cc3d4d', roughness: 0.88 })
  );
  carpet.position.set(0, 0.14, carpetCenterZ);
  carpet.receiveShadow = true;
  chapel.add(carpet);

  // Elegant golden trim edges along both sides of the lengthened red carpet runway
  const carpetTrimMat = new THREE.MeshStandardMaterial({
    color: '#e8c468',
    metalness: 0.35,
    roughness: 0.45,
  });
  for (const side of [-1, 1]) {
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.064, carpetLength),
      carpetTrimMat
    );
    trim.position.set(side * (carpetWidth * 0.5 - 0.06), 0.14, carpetCenterZ);
    trim.receiveShadow = true;
    chapel.add(trim);
  }

  // Romantic white floral wedding archway placed well forward of the chapel so rear camera views stay unobstructed!
  const archZ = 10.8;
  const archMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75 });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.09, 10, 24, Math.PI), archMat);
  arch.position.set(0, 1.9, archZ);
  arch.castShadow = true;
  chapel.add(arch);

  for (const ax of [-1.35, 1.35]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.9, 10), archMat);
    leg.position.set(ax, 0.95, archZ);
    leg.castShadow = true;
    chapel.add(leg);
  }

  const roseColors = ['#f593ab', '#fff6f8', '#ffd9e3'];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI;
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: roseColors[i % roseColors.length], roughness: 0.78 })
    );
    flower.position.set(Math.cos(a) * 1.38, 1.9 + Math.sin(a) * 1.38, archZ + 0.02);
    chapel.add(flower);
  }

  parent.add(chapel);
  colliders.push({ x: cx, z: cz, radius: 4.5, height: 8.5 });

  // Enterable Wedding Chapel front doorstep right on the red carpet in front of the doors
  const doorX = cx - 5.1;
  const doorZ = cz;
  cottageDoors.push({
    pos: new THREE.Vector3(doorX, getTerrainHeight(doorX, doorZ), doorZ),
    rotY: -Math.PI / 2,
    hasBed: false,
    kind: 'chapel',
  });
}

/**
 * Builds the sunny Rabbit Playground Park (北面兔兔遊樂公園):
 * Pastel Slide, Double Swing Set, Seesaw, Interactive Bouncy Trampoline, Spinning Merry-Go-Round & Boxing Ring!
 */
function buildPlaygroundPark(
  parent: THREE.Object3D,
  _colliders: CircleCollider[]
): {
  boxingRingCenter: THREE.Vector3;
  boxingStageTopCenter: THREE.Vector3;
  bandShowButtonPos: THREE.Vector3;
  bandShowButtonGroup: THREE.Group;
  setBandShowButtonActive: (active: boolean) => void;
  trampolineSpot: THREE.Vector3;
  playSpots: ParkPlaySpot[];
  slidePath: SlidePathData;
  spinner: SpinnerData;
  swingSet: SwingSetData;
  seesaw: SeesawData;
  update: (dt: number, elapsed: number) => void;
} {
  const px = 0.0;
  const pz = -39.5;
  const py = getTerrainHeight(px, pz);

  const park = new THREE.Group();
  park.position.set(px, py, pz);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#c49668', roughness: 0.85 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#9c6e46', roughness: 0.88 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#f294a6', roughness: 0.55 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#f7d16c', roughness: 0.55 });
  const mintMat = new THREE.MeshStandardMaterial({ color: '#82cbb8', roughness: 0.55 });
  const skyMat = new THREE.MeshStandardMaterial({ color: '#7ebce6', roughness: 0.55 });
  const lavenderMat = new THREE.MeshStandardMaterial({ color: '#bba4e3', roughness: 0.55 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e4e9ed', metalness: 0.72, roughness: 0.25 });

  // Extra-large, spacious pastel sandy-cream playground ground circle
  const sandPad = new THREE.Mesh(
    new THREE.CylinderGeometry(17.5, 18.2, 0.08, 52),
    new THREE.MeshStandardMaterial({ color: '#eedab9', roughness: 0.96 })
  );
  sandPad.position.y = 0.02;
  sandPad.receiveShadow = true;
  park.add(sandPad);

  // Cute festive bunting entrance posts on south edge of the big park
  for (const bx of [-4.8, 4.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 3.2, 10), woodMat);
    post.position.set(bx, 1.6, 15.6);
    post.castShadow = true;
    park.add(post);
  }
  const flagColors = [pinkMat, yellowMat, mintMat, skyMat, lavenderMat];
  for (let i = 0; i < 13; i++) {
    const t = i / 12 - 0.5;
    const fx = t * 9.0;
    const sag = (0.25 - t * t) * 1.4;
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.4, 3), flagColors[i % flagColors.length]);
    flag.rotation.x = Math.PI;
    flag.position.set(fx, 3.05 - sag, 15.6);
    park.add(flag);
  }

  // --- 1. PASTEL RAINBOW SLIDE (滑梯 — Spacious center clearing of the park!) ---
  const slideLocal = new THREE.Vector3(0.0, 0, -1.0);
  const slideGroup = new THREE.Group();
  slideGroup.position.copy(slideLocal);
  slideGroup.rotation.y = 0;

  // Platform & 4 stilts
  const plat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 1.4), yellowMat);
  plat.position.set(0, 2.2, -1.0);
  plat.castShadow = true;
  plat.receiveShadow = true;
  slideGroup.add(plat);

  for (const sx of [-0.6, 0.6]) {
    for (const sz of [-1.6, -0.4]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.9, 8), woodMat);
      leg.position.set(sx, 1.45, sz);
      leg.castShadow = true;
      slideGroup.add(leg);
    }
    // Side handrails on platform
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.35), skyMat);
    rail.position.set(sx, 2.85, -1.0);
    slideGroup.add(rail);
  }

  // Solid wooden staircase steps (梯級) leading up to the platform from the back
  const stepCount = 6;
  for (let r = 0; r < stepCount; r++) {
    const stepT = (r + 1) / stepCount;
    const stepY = stepT * 2.1 - 0.1;
    const stepZ = -3.3 + stepT * 1.85;
    const stepBlock = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 0.42), woodMat);
    stepBlock.position.set(0, stepY, stepZ);
    stepBlock.castShadow = true;
    stepBlock.receiveShadow = true;
    slideGroup.add(stepBlock);

    // Side stair support riser
    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.18, stepY, 0.34), darkWoodMat);
    riser.position.set(0, stepY / 2, stepZ);
    riser.receiveShadow = true;
    slideGroup.add(riser);
  }

  // Sloped handrails along both sides of the wooden staircase
  for (const side of [-0.64, 0.64]) {
    const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.75), skyMat);
    stairRail.position.set(side, 1.75, -2.42);
    stairRail.rotation.x = -0.82;
    stairRail.castShadow = true;
    slideGroup.add(stairRail);

    const lowPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 1.0, 8), woodMat);
    lowPost.position.set(side, 0.5, -3.45);
    lowPost.castShadow = true;
    slideGroup.add(lowPost);
  }

  // Smooth sloped coral-pink slide chute + raised edges
  const chute = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 3.45), pinkMat);
  chute.position.set(0, 1.16, 1.05);
  chute.rotation.x = 0.62;
  chute.castShadow = true;
  chute.receiveShadow = true;
  slideGroup.add(chute);

  for (const side of [-0.58, 0.58]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 3.45), yellowMat);
    edge.position.set(side, 1.24, 1.05);
    edge.rotation.x = 0.62;
    edge.castShadow = true;
    slideGroup.add(edge);
  }

  park.add(slideGroup);

  // Compute exact world-space coordinates for climbing the stairs & sliding down the chute!
  const slideWorldOrigin = new THREE.Vector3(px + slideLocal.x, py, pz + slideLocal.z);
  const slideYaw = slideGroup.rotation.y;
  const toSlideWorld = (lx: number, ly: number, lz: number): THREE.Vector3 =>
    new THREE.Vector3(lx, ly, lz)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), slideYaw)
      .add(slideWorldOrigin);

  const slidePath: SlidePathData = {
    stairsBottom: toSlideWorld(0, 0, -3.55),
    topPlatform: toSlideWorld(0, 2.28, -0.95),
    chuteTop: toSlideWorld(0, 2.12, -0.2),
    chuteBottom: toSlideWorld(0, 0.12, 2.75),
    slideYaw,
  };

  // --- 2. DOUBLE WOODEN SWING SET (雙人千秋 — Far east clearing) ---
  const swingGroup = new THREE.Group();
  swingGroup.position.set(11.2, 0, 2.5);
  swingGroup.rotation.y = -0.45;

  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.1, 10), woodMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 3.25;
  topBar.castShadow = true;
  swingGroup.add(topBar);

  // A-frame wooden legs
  for (const side of [-1.85, 1.85]) {
    for (const tilt of [-0.28, 0.28]) {
      const aLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 3.55, 8), darkWoodMat);
      aLeg.position.set(side, 1.65, tilt * 3.0);
      aLeg.rotation.x = tilt;
      aLeg.castShadow = true;
      swingGroup.add(aLeg);
    }
  }

  const swingPivots: THREE.Group[] = [];
  const swingSeatAnchors: THREE.Group[] = [];
  const ropeMat = new THREE.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.9 });
  const seatMats = [yellowMat, mintMat];
  for (let i = 0; i < 2; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(i === 0 ? -0.82 : 0.82, 3.22, 0);

    for (const rx of [-0.34, 0.34]) {
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.35, 6), ropeMat);
      rope.position.set(rx, -1.18, 0);
      pivot.add(rope);
    }

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.42), seatMats[i]);
    seat.position.y = -2.35;
    seat.castShadow = true;
    pivot.add(seat);

    // Real moving seat anchor on top surface of the swinging plank (-2.35 + 0.05 = -2.30)!
    const anchor = new THREE.Group();
    anchor.position.set(0, -2.3, 0);
    pivot.add(anchor);
    swingSeatAnchors.push(anchor);

    swingGroup.add(pivot);
    swingPivots.push(pivot);
  }
  park.add(swingGroup);

  // --- 3. PASTEL SEESAW (蹺蹺板 — Wide front-center clearing) ---
  const seesawGroup = new THREE.Group();
  seesawGroup.position.set(0.0, 0, 9.2);

  const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), darkWoodMat);
  fulcrum.rotation.y = Math.PI / 4;
  fulcrum.position.y = 0.36;
  fulcrum.castShadow = true;
  seesawGroup.add(fulcrum);

  const seesawPlankPivot = new THREE.Group();
  seesawPlankPivot.position.y = 0.68;
  const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 0.48), skyMat);
  plank.castShadow = true;
  plank.receiveShadow = true;
  seesawPlankPivot.add(plank);

  const seesawSeatAnchors: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.54), side === -1 ? pinkMat : yellowMat);
    seat.position.set(side * 1.55, 0.1, 0);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 12, Math.PI), chromeMat);
    handle.position.set(side * 1.12, 0.16, 0);
    handle.rotation.y = Math.PI / 2;
    seesawPlankPivot.add(seat, handle);

    // Real moving seat anchor on top surface of the seesaw cushion (0.10 + 0.06 = 0.16)!
    const anchor = new THREE.Group();
    anchor.position.set(side * 1.55, 0.16, 0);
    anchor.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    seesawPlankPivot.add(anchor);
    seesawSeatAnchors.push(anchor);
  }
  seesawGroup.add(seesawPlankPivot);
  park.add(seesawGroup);

  // --- 4. SUPER-BOUNCY BUNNY TRAMPOLINE (超級彈床 — Spacious north-center clearing, clear of ring, slide, spinner & road) ---
  const trampLocal = new THREE.Vector3(-1.5, 0, -11.2);
  const trampGroup = new THREE.Group();
  trampGroup.position.copy(trampLocal);

  const rimMat = new THREE.MeshStandardMaterial({ color: '#78b8e6', roughness: 0.6 });
  const bounceMat = new THREE.MeshStandardMaterial({ color: '#334659', roughness: 0.85 });

  const padRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.24, 12, 28), rimMat);
  padRing.rotation.x = Math.PI / 2;
  padRing.position.y = 0.58;
  padRing.castShadow = true;
  trampGroup.add(padRing);

  const matDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.08, 28), bounceMat);
  matDisc.position.y = 0.56;
  matDisc.receiveShadow = true;
  trampGroup.add(matDisc);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.58, 8), chromeMat);
    leg.position.set(Math.cos(a) * 1.65, 0.29, Math.sin(a) * 1.65);
    leg.castShadow = true;
    trampGroup.add(leg);
  }
  park.add(trampGroup);

  const trampolineSpot = new THREE.Vector3(px + trampLocal.x, py + 0.62, pz + trampLocal.z);

  // --- 5. SPINNING MERRY-GO-ROUND (旋轉轉轉盤 — Wide back-right clearing) ---
  const spinnerGroup = new THREE.Group();
  spinnerGroup.position.set(8.4, 0, -8.8);

  const spinDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.16, 24), lavenderMat);
  spinDisk.position.y = 0.26;
  spinDisk.castShadow = true;
  spinDisk.receiveShadow = true;
  spinnerGroup.add(spinDisk);

  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.05, 14), yellowMat);
  centerHub.position.y = 0.62;
  spinnerGroup.add(centerHub);

  const wheelTop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 18), chromeMat);
  wheelTop.rotation.x = Math.PI / 2;
  wheelTop.position.y = 1.12;
  spinnerGroup.add(wheelTop);

  const spinnerSeatAnchors: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.035, 8, 14, Math.PI), chromeMat);
    rail.position.set(Math.cos(a) * 0.85, 0.34, Math.sin(a) * 0.85);
    rail.rotation.y = -a + Math.PI / 2;
    spinnerGroup.add(rail);

    // Mount rider seat on top surface of the spinning disk (0.26 + 0.08 = 0.34) facing the center wheel!
    const sAnchor = new THREE.Group();
    const sa = a + Math.PI / 4;
    sAnchor.position.set(Math.cos(sa) * 0.92, 0.34, Math.sin(sa) * 0.92);
    sAnchor.rotation.y = Math.atan2(-Math.cos(sa), -Math.sin(sa));
    spinnerGroup.add(sAnchor);
    spinnerSeatAnchors.push(sAnchor);
  }
  park.add(spinnerGroup);

  // --- 6. OUTDOOR BOXING RING (大型擂台 — West edge of the playground clearing!) ---
  const ringLocal = new THREE.Vector3(-14.5, 0, -2.2);
  const ring = new THREE.Group();
  ring.position.copy(ringLocal);

  const canvasMat = new THREE.MeshStandardMaterial({ color: '#f5efe4', roughness: 0.9 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: '#3b5c8a', roughness: 0.85 });
  const ringRopeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
  const redPostMat = new THREE.MeshStandardMaterial({ color: '#d43b3b', roughness: 0.55 });
  const bluePostMat = new THREE.MeshStandardMaterial({ color: '#3a6fb0', roughness: 0.55 });

  const matBase = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.48, 10.0), skirtMat);
  matBase.position.y = 0.24;
  matBase.castShadow = true;
  matBase.receiveShadow = true;
  ring.add(matBase);

  const matTop = new THREE.Mesh(new THREE.BoxGeometry(9.68, 0.1, 9.68), canvasMat);
  matTop.position.y = 0.5;
  matTop.receiveShadow = true;
  ring.add(matTop);

  const corners: Array<[number, number, boolean]> = [
    [-4.65, -4.65, true],
    [4.65, -4.65, false],
    [4.65, 4.65, true],
    [-4.65, 4.65, false],
  ];
  for (const [cx, cz, isRed] of corners) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 1.95, 10),
      isRed ? redPostMat : bluePostMat
    );
    post.position.set(cx, 1.1, cz);
    post.castShadow = true;
    ring.add(post);
  }

  for (const ropeY of [0.9, 1.34, 1.78]) {
    const ropeX = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 9.3, 6), ringRopeMat);
    ropeX.rotation.z = Math.PI / 2;
    const rFront = ropeX.clone();
    rFront.position.set(0, ropeY, 4.65);
    const rBack = ropeX.clone();
    rBack.position.set(0, ropeY, -4.65);

    const ropeZ = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 9.3, 6), ringRopeMat);
    ropeZ.rotation.x = Math.PI / 2;
    const rLeft = ropeZ.clone();
    rLeft.position.set(-4.65, ropeY, 0);
    const rRight = ropeZ.clone();
    rRight.position.set(4.65, ropeY, 0);

    ring.add(rFront, rBack, rLeft, rRight);
  }

  park.add(ring);
  const boxingRingCenter = new THREE.Vector3(px + ringLocal.x, py + 0.55, pz + ringLocal.z);

  // --- 6b. STORYBOOK CHAMPIONSHIP TERRACE (大型冠軍高台 — West side of the ring, higher than the ring!) ---
  const stageLocal = new THREE.Vector3(ringLocal.x - 7.75, 0, ringLocal.z);
  const stageHeight = 2.15;
  const stageW = 4.4;
  const stageD = 6.4;
  const stageGroup = new THREE.Group();
  stageGroup.position.copy(stageLocal);

  const terraceStoneMat = new THREE.MeshStandardMaterial({ color: '#f4ede0', roughness: 0.78 });
  const terracePlinthMat = new THREE.MeshStandardMaterial({ color: '#ddd4c5', roughness: 0.85 });
  const terraceNavyMat = new THREE.MeshStandardMaterial({ color: '#355480', roughness: 0.62 });
  const terraceCrimsonMat = new THREE.MeshStandardMaterial({ color: '#d23b3b', roughness: 0.56 });
  const terraceGoldMat = new THREE.MeshStandardMaterial({
    color: '#e8c15a',
    roughness: 0.34,
    metalness: 0.48,
  });
  const terraceLanternMat = new THREE.MeshStandardMaterial({
    color: '#fff4d8',
    emissive: '#ffbc5e',
    emissiveIntensity: 0.78,
    roughness: 0.38,
  });

  // Two-tier stepped stone plinth grounding the terrace cleanly on the playground sand pad
  const lowerPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(stageW + 0.34, 0.16, stageD + 0.34),
    terracePlinthMat
  );
  lowerPlinth.position.y = 0.08;
  lowerPlinth.castShadow = true;
  lowerPlinth.receiveShadow = true;
  stageGroup.add(lowerPlinth);

  const upperPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(stageW + 0.16, 0.14, stageD + 0.16),
    terraceStoneMat
  );
  upperPlinth.position.y = 0.23;
  upperPlinth.castShadow = true;
  upperPlinth.receiveShadow = true;
  stageGroup.add(upperPlinth);

  // Solid sculpted ivory-stone podium body (replaces rustic timber stilts)
  const podiumH = stageHeight - 0.46;
  const podiumCenterY = 0.3 + podiumH * 0.5;
  const podiumCore = new THREE.Mesh(
    new THREE.BoxGeometry(stageW - 0.16, podiumH, stageD - 0.16),
    terraceStoneMat
  );
  podiumCore.position.y = podiumCenterY;
  podiumCore.castShadow = true;
  podiumCore.receiveShadow = true;
  stageGroup.add(podiumCore);

  // Recessed royal-navy decorative panels framed with champagne-gold trim on East (ring-facing), North & South sides
  const eastPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, podiumH - 0.28, stageD - 0.82),
    terraceNavyMat
  );
  eastPanel.position.set((stageW - 0.16) * 0.5 + 0.01, podiumCenterY, 0);
  stageGroup.add(eastPanel);

  // Gold horizontal trim bars + crimson-and-gold centerpiece crest on the ring-facing East facade
  for (const ty of [-0.46, 0.46]) {
    const eastTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.045, stageD - 0.72),
      terraceGoldMat
    );
    eastTrim.position.set((stageW - 0.16) * 0.5 + 0.018, podiumCenterY + ty, 0);
    stageGroup.add(eastTrim);
  }
  const crestOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.05, 16),
    terraceGoldMat
  );
  crestOuter.rotation.z = Math.PI / 2;
  crestOuter.position.set((stageW - 0.16) * 0.5 + 0.035, podiumCenterY, 0);
  const crestInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.055, 16),
    terraceCrimsonMat
  );
  crestInner.rotation.z = Math.PI / 2;
  crestInner.position.set((stageW - 0.16) * 0.5 + 0.04, podiumCenterY, 0);
  const crestDiamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    terraceGoldMat
  );
  crestDiamond.scale.set(0.45, 1.0, 1.0);
  crestDiamond.position.set((stageW - 0.16) * 0.5 + 0.068, podiumCenterY, 0);
  stageGroup.add(crestOuter, crestInner, crestDiamond);

  for (const sideZ of [-1, 1]) {
    const sidePanel = new THREE.Mesh(
      new THREE.BoxGeometry(stageW - 0.82, podiumH - 0.28, 0.05),
      terraceNavyMat
    );
    sidePanel.position.set(0, podiumCenterY, sideZ * ((stageD - 0.16) * 0.5 + 0.01));
    stageGroup.add(sidePanel);

    for (const ty of [-0.46, 0.46]) {
      const sideTrim = new THREE.Mesh(
        new THREE.BoxGeometry(stageW - 0.72, 0.045, 0.07),
        terraceGoldMat
      );
      sideTrim.position.set(0, podiumCenterY + ty, sideZ * ((stageD - 0.16) * 0.5 + 0.018));
      stageGroup.add(sideTrim);
    }
  }

  // 4 fluted-style ivory corner pilasters with champagne-gold capital & base collars
  const cornerPilasters: Array<[number, number]> = [
    [-stageW * 0.44, -stageD * 0.45],
    [stageW * 0.44, -stageD * 0.45],
    [stageW * 0.44, stageD * 0.45],
    [-stageW * 0.44, stageD * 0.45],
  ];
  for (const [cx, cz] of cornerPilasters) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.155, podiumH + 0.04, 12),
      terraceStoneMat
    );
    col.position.set(cx, podiumCenterY, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    stageGroup.add(col);

    for (const cy of [0.34, stageHeight - 0.22]) {
      const ringCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.165, 0.165, 0.06, 12),
        terraceGoldMat
      );
      ringCollar.position.set(cx, cy, cz);
      stageGroup.add(ringCollar);
    }
  }

  // Molded stone cornice + elevated terrace deck slab
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(stageW + 0.18, 0.1, stageD + 0.18),
    terraceStoneMat
  );
  cornice.position.y = stageHeight - 0.13;
  cornice.castShadow = true;
  cornice.receiveShadow = true;
  stageGroup.add(cornice);

  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(stageW, 0.1, stageD),
    terraceStoneMat
  );
  stageDeck.position.y = stageHeight - 0.05;
  stageDeck.castShadow = true;
  stageDeck.receiveShadow = true;
  stageGroup.add(stageDeck);

  // Plush royal-navy arena carpet & gold/crimson border trim on the terrace floor
  const deckCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(stageW - 0.26, 0.022, stageD - 0.26),
    terraceNavyMat
  );
  deckCarpet.position.y = stageHeight + 0.011;
  deckCarpet.receiveShadow = true;
  stageGroup.add(deckCarpet);

  const deckInnerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(stageW - 0.44, 0.025, stageD - 0.44),
    terraceGoldMat
  );
  deckInnerTrim.position.y = stageHeight + 0.0125;
  stageGroup.add(deckInnerTrim);

  const deckCenterMat = new THREE.Mesh(
    new THREE.BoxGeometry(stageW - 0.56, 0.028, stageD - 0.56),
    terraceCrimsonMat
  );
  deckCenterMat.position.y = stageHeight + 0.014;
  deckCenterMat.receiveShadow = true;
  stageGroup.add(deckCenterMat);

  // Two tall West back columns supporting the championship header arch & lanterns (clear above Black & White dogs!)
  const tallColH = 3.0;
  const railPosts: Array<[number, number]> = [
    [-stageW * 0.44, -stageD * 0.45],
    [-stageW * 0.44, stageD * 0.45],
  ];
  for (const [rx, rz] of railPosts) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.08, tallColH, 10),
      terraceStoneMat
    );
    post.position.set(rx, stageHeight + tallColH * 0.5, rz);
    post.castShadow = true;
    stageGroup.add(post);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), terraceGoldMat);
    finial.position.set(rx, stageHeight + tallColH + 0.06, rz);
    stageGroup.add(finial);

    const postCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092, 0.092, 0.06, 10),
      terraceGoldMat
    );
    postCollar.position.set(rx, stageHeight + tallColH - 0.06, rz);
    stageGroup.add(postCollar);
  }

  // Ornamental championship header arch & hanging warm festival lanterns on the West back columns
  const backHeader = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.22, stageD * 0.92),
    terraceNavyMat
  );
  backHeader.position.set(-stageW * 0.44, stageHeight + tallColH - 0.12, 0);
  backHeader.castShadow = true;
  stageGroup.add(backHeader);

  for (const hy of [-0.11, 0.11]) {
    const headerTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.036, stageD * 0.94),
      terraceGoldMat
    );
    headerTrim.position.set(-stageW * 0.44, stageHeight + tallColH - 0.12 + hy, 0);
    stageGroup.add(headerTrim);
  }

  // Center golden star crest on top of the West header beam
  const topCrestDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16),
    terraceGoldMat
  );
  topCrestDisk.rotation.z = Math.PI / 2;
  topCrestDisk.position.set(-stageW * 0.44, stageHeight + tallColH + 0.08, 0);
  const topCrestGem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.075, 16),
    terraceCrimsonMat
  );
  topCrestGem.rotation.z = Math.PI / 2;
  topCrestGem.position.set(-stageW * 0.44, stageHeight + tallColH + 0.08, 0);
  stageGroup.add(topCrestDisk, topCrestGem);

  // Two glowing warm cream-gold lanterns suspended inward (East-facing) under the header beam
  for (const lz of [-stageD * 0.34, stageD * 0.34]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.035), terraceGoldMat);
    bracket.position.set(-stageW * 0.44 + 0.14, stageHeight + tallColH - 0.16, lz);
    const lanternCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.05, 10),
      terraceCrimsonMat
    );
    lanternCap.position.set(-stageW * 0.44 + 0.24, stageHeight + tallColH - 0.26, lz);
    const lanternGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      terraceLanternMat
    );
    lanternGlobe.scale.set(1.0, 1.2, 1.0);
    lanternGlobe.position.set(-stageW * 0.44 + 0.24, stageHeight + tallColH - 0.42, lz);
    const lanternTassel = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.12, 8),
      terraceCrimsonMat
    );
    lanternTassel.rotation.x = Math.PI;
    lanternTassel.position.set(-stageW * 0.44 + 0.24, stageHeight + tallColH - 0.62, lz);
    stageGroup.add(bracket, lanternCap, lanternGlobe, lanternTassel);
  }

  // Graceful stepped stone staircase with royal-navy runner & gold handrails on the West (-X) side
  const stairSteps = 6;
  const stairWidthZ = 1.36;
  const stairRunX = 1.25;
  for (let s = 0; s < stairSteps; s++) {
    const frac = (s + 1) / stairSteps;
    const stepH = frac * (stageHeight - 0.14);
    const treadDepth = stairRunX / stairSteps + 0.05;
    const stepX = -stageW * 0.5 - stairRunX + (s + 0.5) * (stairRunX / stairSteps);

    const stepStone = new THREE.Mesh(
      new THREE.BoxGeometry(treadDepth, stepH, stairWidthZ),
      s % 2 === 0 ? terraceStoneMat : terracePlinthMat
    );
    stepStone.position.set(stepX, stepH * 0.5, 0);
    stepStone.castShadow = true;
    stepStone.receiveShadow = true;
    stageGroup.add(stepStone);

    const stepRunner = new THREE.Mesh(
      new THREE.BoxGeometry(treadDepth + 0.015, 0.025, stairWidthZ * 0.62),
      terraceNavyMat
    );
    stepRunner.position.set(stepX, stepH + 0.012, 0);
    stageGroup.add(stepRunner);
  }

  // Sloped champagne-gold handrails flanking the West stone staircase
  for (const sideZ of [-0.52, 0.52]) {
    const stairRail = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.05, 0.05),
      terraceGoldMat
    );
    stairRail.position.set(-stageW * 0.5 - 0.46, stageHeight * 0.5 + 0.46, sideZ);
    stairRail.rotation.z = 0.88;
    stageGroup.add(stairRail);

    const footPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.056, 0.72, 10),
      terraceStoneMat
    );
    footPost.position.set(-stageW * 0.5 - stairRunX, 0.36, sideZ);
    const footFinial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), terraceGoldMat);
    footFinial.position.set(-stageW * 0.5 - stairRunX, 0.76, sideZ);
    stageGroup.add(footPost, footFinial);
  }

  // --- 6c. AIBA BAND SHOW INTERACTIVE STAGE BUTTON PEDESTAL (擂台側台 Band Show 按鍵) ---
  const bandShowButtonGroup = new THREE.Group();
  // Positioned right against the South-East (ring-facing) corner of the side stage
  bandShowButtonGroup.position.set(stageW * 0.5 + 0.42, 0, stageD * 0.36);

  const btnPedestalBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.14, 14),
    terracePlinthMat
  );
  btnPedestalBase.position.y = 0.07;
  btnPedestalBase.castShadow = true;
  btnPedestalBase.receiveShadow = true;

  const btnPedestalColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.84, 14),
    terraceNavyMat
  );
  btnPedestalColumn.position.y = 0.54;
  btnPedestalColumn.castShadow = true;
  btnPedestalColumn.receiveShadow = true;

  const btnCollarBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.24, 0.06, 14),
    terraceGoldMat
  );
  btnCollarBottom.position.y = 0.16;

  const btnCollarTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.22, 0.09, 14),
    terraceGoldMat
  );
  btnCollarTop.position.y = 0.96;
  btnCollarTop.castShadow = true;

  const btnBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.25, 0.08, 18),
    terraceStoneMat
  );
  btnBezel.position.y = 1.03;
  btnBezel.castShadow = true;

  const bandBtnCapMat = new THREE.MeshStandardMaterial({
    color: '#2eb86b',
    emissive: '#22c55e',
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.15,
  });
  const btnCapBaseY = 1.1;
  const btnCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    bandBtnCapMat
  );
  btnCap.scale.set(1, 0.72, 1);
  btnCap.position.y = btnCapBaseY;
  btnCap.castShadow = true;

  // Glowing emerald halo ring around the button
  const bandBtnHaloMat = new THREE.MeshBasicMaterial({
    color: '#5cff9d',
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });
  const btnHalo = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.27, 20), bandBtnHaloMat);
  btnHalo.rotation.x = -Math.PI / 2;
  btnHalo.position.y = 1.08;

  // Crisp "🎸 BAND SHOW" sign plaque facing East toward players approaching from the ring
  const btnSignCanvas = document.createElement('canvas');
  btnSignCanvas.width = 256;
  btnSignCanvas.height = 128;
  const bCtx = btnSignCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#142238';
    bCtx.fillRect(0, 0, 256, 128);
    bCtx.strokeStyle = '#e8c15a';
    bCtx.lineWidth = 8;
    bCtx.strokeRect(6, 6, 244, 116);
    bCtx.fillStyle = '#5cff9d';
    bCtx.font = 'bold 34px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillText('🎸 BAND', 128, 46);
    bCtx.fillStyle = '#fff6dc';
    bCtx.font = 'bold 30px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    bCtx.fillText('SHOW!', 128, 88);
  }
  const btnSignTex = new THREE.CanvasTexture(btnSignCanvas);
  btnSignTex.colorSpace = THREE.SRGBColorSpace;
  const btnSignPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.26, 0.48),
    new THREE.MeshStandardMaterial({
      map: btnSignTex,
      roughness: 0.4,
      emissive: '#1e6b43',
      emissiveIntensity: 0.28,
    })
  );
  btnSignPlaque.position.set(0.21, 0.62, 0);
  btnSignPlaque.castShadow = true;

  bandShowButtonGroup.add(
    btnPedestalBase,
    btnPedestalColumn,
    btnCollarBottom,
    btnCollarTop,
    btnBezel,
    btnCap,
    btnHalo,
    btnSignPlaque
  );
  bandShowButtonGroup.traverse((obj) => {
    obj.userData.bandShowButton = true;
  });
  stageGroup.add(bandShowButtonGroup);

  let bandShowButtonActive = false;
  const setBandShowButtonActive = (active: boolean): void => {
    bandShowButtonActive = active;
  };

  park.add(stageGroup);
  const boxingStageTopCenter = new THREE.Vector3(
    px + stageLocal.x,
    py + stageHeight,
    pz + stageLocal.z
  );
  const bandShowButtonPos = new THREE.Vector3(
    px + stageLocal.x + bandShowButtonGroup.position.x,
    py,
    pz + stageLocal.z + bandShowButtonGroup.position.z
  );
  _colliders.push({ x: boxingStageTopCenter.x, z: boxingStageTopCenter.z, radius: 3.0 });

  parent.add(park);
  park.updateMatrixWorld(true);

  const worldPosOf = (obj: THREE.Object3D): THREE.Vector3 => {
    const v = new THREE.Vector3();
    obj.getWorldPosition(v);
    return v;
  };

  const playSpots: ParkPlaySpot[] = [
    { kind: 'trampoline', pos: trampolineSpot.clone() },
    { kind: 'spinner', pos: worldPosOf(spinnerSeatAnchors[0]), seatObject: spinnerSeatAnchors[0] },
    { kind: 'spinner', pos: worldPosOf(spinnerSeatAnchors[2]), seatObject: spinnerSeatAnchors[2] },
    { kind: 'swing', pos: worldPosOf(swingSeatAnchors[0]), seatObject: swingSeatAnchors[0] },
    { kind: 'swing', pos: worldPosOf(swingSeatAnchors[1]), seatObject: swingSeatAnchors[1] },
    { kind: 'seesaw', pos: worldPosOf(seesawSeatAnchors[0]), seatObject: seesawSeatAnchors[0] },
    { kind: 'seesaw', pos: worldPosOf(seesawSeatAnchors[1]), seatObject: seesawSeatAnchors[1] },
    { kind: 'slide', pos: slidePath.stairsBottom.clone() },
  ];

  const SPINNER_BASE_SPEED = 0.85;
  const SPINNER_MAX_SPEED = 18.5;
  let spinnerSpeed = SPINNER_BASE_SPEED;
  const spinnerCenter = worldPosOf(spinnerGroup);
  const spinner: SpinnerData = {
    center: spinnerCenter,
    radius: 1.6,
    baseSpeed: SPINNER_BASE_SPEED,
    maxSpeed: SPINNER_MAX_SPEED,
    seats: spinnerSeatAnchors,
    getSpeed: () => spinnerSpeed,
    setSpeed: (s: number) => {
      spinnerSpeed = THREE.MathUtils.clamp(s, 0, SPINNER_MAX_SPEED);
    },
    boost: (delta: number) => {
      spinnerSpeed = THREE.MathUtils.clamp(spinnerSpeed + delta, 0, SPINNER_MAX_SPEED);
    },
    updateMatrixWorld: () => {
      spinnerGroup.updateMatrixWorld(true);
    },
  };

  // Real pendulum simulation for each of the 2 swings (supports gentle idle sway,
  // progressive pumping/pushing from outside, and full 360-degree overhead loops!)
  const SWING_G_OVER_L = 6.2;
  const SWING_E_CRIT = 2 * SWING_G_OVER_L; // Energy required to clear the top bar (theta = ±pi)
  const SWING_MAX_OMEGA = 13.0;
  const SWING_E_MAX = 0.5 * SWING_MAX_OMEGA * SWING_MAX_OMEGA + SWING_E_CRIT;
  const SWING_PUSH_ENERGY_STEP = 3.85; // ~3-4 pushes from gentle sway launches into 360° loops
  const SWING_IDLE_AMPS = [0.42, 0.38];
  const SWING_IDLE_PHASES = [0, 1.9];
  const swingStates = [0, 1].map((i) => ({
    angle: Math.sin(SWING_IDLE_PHASES[i]) * SWING_IDLE_AMPS[i],
    omega: Math.cos(SWING_IDLE_PHASES[i]) * SWING_IDLE_AMPS[i] * Math.sqrt(SWING_G_OVER_L),
    excited: false,
  }));

  const swingEnergyOf = (angle: number, omega: number): number =>
    SWING_G_OVER_L * (1 - Math.cos(angle)) + 0.5 * omega * omega;

  const swingWorldFwd = new THREE.Vector3();
  swingGroup.getWorldDirection(swingWorldFwd);
  const swingGroupYaw = Math.atan2(swingWorldFwd.x, swingWorldFwd.z);

  const swingSeats: SwingSeatData[] = swingSeatAnchors.map((seatAnchor, index) => {
    const fwd = new THREE.Vector3();
    seatAnchor.getWorldDirection(fwd);
    return {
      index,
      pivot: swingPivots[index],
      seatAnchor,
      restPos: worldPosOf(seatAnchor),
      yaw: Math.atan2(fwd.x, fwd.z),
    };
  });

  const swingSet: SwingSetData = {
    center: worldPosOf(swingGroup),
    yaw: swingGroupYaw,
    seats: swingSeats,
    push(index: number, preferredDir = -1) {
      const st = swingStates[index];
      if (!st) return { isLooping: false, energyRatio: 0 };
      const u = SWING_G_OVER_L * (1 - Math.cos(st.angle));
      const eNow = u + 0.5 * st.omega * st.omega;
      const eTarget = Math.min(SWING_E_MAX, eNow + SWING_PUSH_ENERGY_STEP);
      let dir = preferredDir >= 0 ? 1 : -1;
      if (Math.abs(st.omega) > 0.28) {
        dir = Math.sign(st.omega);
      } else if (Math.abs(Math.sin(st.angle)) > 0.12) {
        dir = -Math.sign(Math.sin(st.angle));
      }
      st.omega = dir * Math.sqrt(Math.max(0, 2 * (eTarget - u)));
      st.excited = true;
      return {
        isLooping: eTarget >= SWING_E_CRIT * 1.02,
        energyRatio: THREE.MathUtils.clamp(eTarget / SWING_E_CRIT, 0, SWING_E_MAX / SWING_E_CRIT),
      };
    },
    getAngle: (index: number) => swingStates[index]?.angle ?? 0,
    getAngularVelocity: (index: number) => swingStates[index]?.omega ?? 0,
    getEnergyRatio: (index: number) => {
      const st = swingStates[index];
      if (!st) return 0;
      return swingEnergyOf(st.angle, st.omega) / SWING_E_CRIT;
    },
    isLooping: (index: number) => {
      const st = swingStates[index];
      if (!st) return false;
      return swingEnergyOf(st.angle, st.omega) >= SWING_E_CRIT * 1.02;
    },
    updateMatrixWorld: () => {
      swingGroup.updateMatrixWorld(true);
    },
  };

  // Interactive seesaw simulation with player pumping & Giant B (巨B) escalating catapult bounces!
  const SEESAW_MAX_ANGLE = 0.38;
  const SEESAW_IDLE_AMP = 0.24;
  const SEESAW_IDLE_FREQ = 1.6;
  const SEESAW_K = 7.5;
  const SEESAW_DAMPING = 0.55;
  const SEESAW_RESTITUTION = 0.9;
  const SEESAW_NORMAL_MAX_OMEGA = 4.2;
  const SEESAW_GIANT_MAX_OMEGA = 6.8;
  const SEESAW_BOUNCE_GRAVITY = 18.0;

  let seesawAngle = 0;
  let seesawOmega = SEESAW_IDLE_AMP * SEESAW_IDLE_FREQ;
  let seesawExcited = false;
  let seesawPower = 0;
  let seesawGiantPower = 0;
  let seesawGiantDecayDelay = 0;
  let seesawPendingSlamSeat = -1;
  let seesawPendingSlamPower = 0;
  const seesawSeatBounce = [0, 1].map(() => ({
    y: 0,
    vy: 0,
    queued: false,
    queuedPower: 0,
    launchedPower: 0,
  }));

  const seesawSeats: SeesawSeatData[] = seesawSeatAnchors.map((seatAnchor, index) => {
    const fwd = new THREE.Vector3();
    seatAnchor.getWorldDirection(fwd);
    return {
      index,
      side: index === 0 ? -1 : 1,
      seatAnchor,
      restPos: worldPosOf(seatAnchor),
      yaw: Math.atan2(fwd.x, fwd.z),
    };
  });

  const launchSeesawSeat = (targetIdx: number, power: number): void => {
    const b = seesawSeatBounce[targetIdx];
    if (!b) return;
    const clamped = THREE.MathUtils.clamp(power, 0.25, 2.0);
    b.y = Math.max(b.y, 0.02);
    b.vy = 4.6 + clamped * 8.2;
    b.queued = false;
    b.queuedPower = 0;
    b.launchedPower = Math.max(b.launchedPower, clamped);
  };

  const seesaw: SeesawData = {
    center: worldPosOf(seesawGroup),
    seats: seesawSeats,
    pump(seatIndex: number, isGiant: boolean, hasPartner: boolean) {
      const seat = seesawSeats[seatIndex];
      if (!seat) return { powerRatio: 0, giantPower: 0 };
      const otherIdx = seatIndex === 0 ? 1 : 0;
      const downSign = -seat.side;
      seesawExcited = true;

      if (isGiant) {
        seesawGiantPower = Math.min(2.0, seesawGiantPower + 0.34);
        seesawGiantDecayDelay = 1.8;
        seesawPower = Math.min(1.0, Math.max(seesawPower + 0.28, seesawGiantPower * 0.55));
        const targetSpeed = Math.min(
          SEESAW_GIANT_MAX_OMEGA,
          Math.max(Math.abs(seesawOmega) + 1.4, 3.8 + seesawGiantPower * 1.45)
        );
        if (downSign * seesawAngle >= SEESAW_MAX_ANGLE * 0.78) {
          seesawAngle = downSign * SEESAW_MAX_ANGLE;
          seesawOmega = -downSign * Math.min(2.8, 1.4 + seesawGiantPower * 0.55);
          if (hasPartner) {
            const ob = seesawSeatBounce[otherIdx];
            if (ob.y <= 0.16) {
              launchSeesawSeat(otherIdx, seesawGiantPower);
            } else {
              ob.queued = true;
              ob.queuedPower = Math.max(ob.queuedPower, seesawGiantPower);
            }
          }
        } else {
          seesawOmega = downSign * targetSpeed;
          if (hasPartner) {
            const ob = seesawSeatBounce[otherIdx];
            if (ob.y <= 0.16) {
              seesawPendingSlamSeat = otherIdx;
              seesawPendingSlamPower = seesawGiantPower;
            } else {
              ob.queued = true;
              ob.queuedPower = Math.max(ob.queuedPower, seesawGiantPower);
            }
          }
        }
      } else {
        seesawPower = Math.min(1.0, seesawPower + 0.24);
        let dir = downSign;
        if (Math.abs(seesawOmega) > 0.35) {
          dir = Math.sign(seesawOmega);
        } else if (Math.abs(seesawAngle) > 0.08) {
          dir = -Math.sign(seesawAngle);
        }
        const nextSpeed = Math.min(SEESAW_NORMAL_MAX_OMEGA, Math.abs(seesawOmega) + 1.05);
        seesawOmega = dir * nextSpeed;
      }

      return { powerRatio: seesawPower, giantPower: seesawGiantPower };
    },
    getAngle: () => seesawAngle,
    getPowerRatio: () => seesawPower,
    getGiantPower: () => seesawGiantPower,
    getSeatBounce: (seatIndex: number) => {
      const b = seesawSeatBounce[seatIndex];
      return b ? { y: b.y, vy: b.vy } : { y: 0, vy: 0 };
    },
    clearSeatBounce: (seatIndex: number) => {
      const b = seesawSeatBounce[seatIndex];
      if (!b) return;
      b.y = 0;
      b.vy = 0;
      b.queued = false;
      b.queuedPower = 0;
      b.launchedPower = 0;
      if (seesawPendingSlamSeat === seatIndex) {
        seesawPendingSlamSeat = -1;
      }
    },
    consumeLaunchPower: (seatIndex: number) => {
      const b = seesawSeatBounce[seatIndex];
      if (!b || b.launchedPower <= 0) return 0;
      const p = b.launchedPower;
      b.launchedPower = 0;
      return p;
    },
    updateMatrixWorld: () => {
      seesawGroup.updateMatrixWorld(true);
    },
  };

  return {
    boxingRingCenter,
    boxingStageTopCenter,
    bandShowButtonPos,
    bandShowButtonGroup,
    setBandShowButtonActive,
    trampolineSpot,
    playSpots,
    slidePath,
    spinner,
    swingSet,
    seesaw,
    update(dt: number, elapsed: number) {
      // Animate the Band Show button glow & depressed cap state
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * (bandShowButtonActive ? 9.5 : 3.2));
      btnCap.position.y = bandShowButtonActive ? btnCapBaseY - 0.032 : btnCapBaseY;
      bandBtnCapMat.emissiveIntensity = bandShowButtonActive
        ? 0.95 + pulse * 0.65
        : 0.48 + pulse * 0.42;
      bandBtnHaloMat.opacity = bandShowButtonActive ? 0.55 + pulse * 0.35 : 0.28 + pulse * 0.24;
      const haloScale = bandShowButtonActive ? 1.05 + pulse * 0.22 : 1.0 + pulse * 0.08;
      btnHalo.scale.set(haloScale, haloScale, 1);

      // Pendulum physics for both swings (smooth 360° loops decay back into gentle idle sway)
      const substeps = dt > 0.02 ? 2 : 1;
      const subDt = dt / substeps;
      for (let i = 0; i < 2; i++) {
        const st = swingStates[i];
        if (!st.excited) {
          const targetAngle = Math.sin(elapsed * 2.2 + SWING_IDLE_PHASES[i]) * SWING_IDLE_AMPS[i];
          st.angle += (targetAngle - st.angle) * (1 - Math.exp(-8 * dt));
          st.omega = Math.cos(elapsed * 2.2 + SWING_IDLE_PHASES[i]) * SWING_IDLE_AMPS[i] * 2.2;
        } else {
          for (let s = 0; s < substeps; s++) {
            const e = swingEnergyOf(st.angle, st.omega);
            const damping = e >= SWING_E_CRIT ? 0.16 : 0.24;
            const alpha = -SWING_G_OVER_L * Math.sin(st.angle) - damping * st.omega;
            st.omega += alpha * subDt;
            st.angle += st.omega * subDt;
          }
          const eAfter = swingEnergyOf(st.angle, st.omega);
          // Wrap angle cleanly to [-pi, pi] once no longer looping to keep numbers bounded
          if (eAfter < SWING_E_CRIT * 0.92 && Math.abs(st.angle) > Math.PI) {
            st.angle = Math.atan2(Math.sin(st.angle), Math.cos(st.angle));
          }
          const idleEnergy = SWING_G_OVER_L * (1 - Math.cos(SWING_IDLE_AMPS[i]));
          if (eAfter <= idleEnergy * 1.15) {
            st.excited = false;
          }
        }
        swingPivots[i].rotation.x = st.angle;
      }
      swingGroup.updateMatrixWorld(true);
      // Interactive seesaw physics & airborne catapult bounce back to seat
      if (seesawGiantDecayDelay > 0) {
        seesawGiantDecayDelay = Math.max(0, seesawGiantDecayDelay - dt);
      } else if (seesawGiantPower > 0) {
        seesawGiantPower = Math.max(0, seesawGiantPower - dt * 0.45);
      }
      if (seesawPower > 0) {
        seesawPower = Math.max(0, seesawPower - dt * 0.18);
      }
      if (!seesawExcited) {
        const targetAngle = Math.sin(elapsed * SEESAW_IDLE_FREQ) * SEESAW_IDLE_AMP;
        seesawAngle += (targetAngle - seesawAngle) * (1 - Math.exp(-8 * dt));
        seesawOmega = Math.cos(elapsed * SEESAW_IDLE_FREQ) * SEESAW_IDLE_AMP * SEESAW_IDLE_FREQ;
      } else {
        for (let s = 0; s < substeps; s++) {
          const alpha = -SEESAW_K * seesawAngle - SEESAW_DAMPING * seesawOmega;
          seesawOmega += alpha * subDt;
          seesawAngle += seesawOmega * subDt;
          if (Math.abs(seesawAngle) >= SEESAW_MAX_ANGLE) {
            const hitSign = Math.sign(seesawAngle);
            seesawAngle = hitSign * SEESAW_MAX_ANGLE;
            if (hitSign * seesawOmega > 0) {
              seesawOmega = -seesawOmega * SEESAW_RESTITUTION;
            }
            if (seesawPendingSlamSeat >= 0) {
              const slamTarget = seesawSeats[seesawPendingSlamSeat];
              if (slamTarget && hitSign === slamTarget.side) {
                const ob = seesawSeatBounce[seesawPendingSlamSeat];
                if (ob.y <= 0.16) {
                  launchSeesawSeat(seesawPendingSlamSeat, seesawPendingSlamPower);
                } else {
                  ob.queued = true;
                  ob.queuedPower = Math.max(ob.queuedPower, seesawPendingSlamPower);
                }
                seesawPendingSlamSeat = -1;
              }
            }
          }
        }
        const eSeesaw = 0.5 * SEESAW_K * seesawAngle * seesawAngle + 0.5 * seesawOmega * seesawOmega;
        const eIdle = 0.5 * SEESAW_K * SEESAW_IDLE_AMP * SEESAW_IDLE_AMP;
        const anyBounce = seesawSeatBounce[0].y > 0 || seesawSeatBounce[1].y > 0;
        if (
          eSeesaw <= eIdle * 1.08 &&
          seesawPower <= 0.05 &&
          seesawGiantPower <= 0.01 &&
          !anyBounce &&
          seesawPendingSlamSeat < 0
        ) {
          seesawExcited = false;
        }
      }
      for (let i = 0; i < 2; i++) {
        const b = seesawSeatBounce[i];
        if (b.y > 0 || b.vy > 0) {
          b.vy -= SEESAW_BOUNCE_GRAVITY * dt;
          b.y += b.vy * dt;
          if (b.y <= 0) {
            b.y = 0;
            b.vy = 0;
            const landDownSign = -seesawSeats[i].side;
            seesawExcited = true;
            if (b.queued) {
              const qp = b.queuedPower;
              seesawAngle = -landDownSign * SEESAW_MAX_ANGLE * 0.9;
              seesawOmega = landDownSign * 1.4;
              launchSeesawSeat(i, qp);
            } else {
              seesawOmega = THREE.MathUtils.clamp(
                seesawOmega + landDownSign * 1.35,
                -SEESAW_GIANT_MAX_OMEGA,
                SEESAW_GIANT_MAX_OMEGA
              );
            }
          }
        }
      }
      seesawPlankPivot.rotation.z = seesawAngle;
      seesawGroup.updateMatrixWorld(true);
      // Smoothly spinning merry-go-round with gentle friction decay back to idle speed
      spinnerGroup.rotation.y += dt * spinnerSpeed;
      if (spinnerSpeed > SPINNER_BASE_SPEED) {
        spinnerSpeed += (SPINNER_BASE_SPEED - spinnerSpeed) * (1 - Math.exp(-0.26 * dt));
        if (spinnerSpeed - SPINNER_BASE_SPEED < 0.01) {
          spinnerSpeed = SPINNER_BASE_SPEED;
        }
      }
      spinnerGroup.updateMatrixWorld(true);
    },
  };
}

/**
 * Builds a scenic storybook asphalt Ring Road looping smoothly around the entire outer perimeter
 * of Rabbit Kingdom, complete with dashed lane markings, curbs, crosswalk, and roadside lamps.
 */
function buildRingRoad(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampPoolMats: THREE.MeshBasicMaterial[],
  lampLightAnchors: LampLightAnchor[],
  lampPosts: LampPostRecord[]
): void {
  const roadGroup = new THREE.Group();

  const asphaltMat = new THREE.MeshStandardMaterial({
    color: '#7f8791',
    roughness: 0.92,
    metalness: 0.02,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#ddd4c6', roughness: 0.9 });
  const lineMat = new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7a583f', roughness: 0.85 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffd97d',
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  lampGlowMats.push(lampGlowMat);
  const roadGlowTex = createLampGlowTexture();
  const roadHaloMat = new THREE.SpriteMaterial({
    map: roadGlowTex,
    color: '#ffd68a',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  roadHaloMat.visible = false;
  lampHaloMats.push(roadHaloMat);
  const roadPoolMat = new THREE.MeshBasicMaterial({
    map: roadGlowTex,
    color: '#ffd280',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  roadPoolMat.visible = false;
  lampPoolMats.push(roadPoolMat);

  const segments = 144;
  const halfW = RING_ROAD.width * 0.5;

  const bridgeStart = RIVER_BRIDGE.centerTheta - RIVER_BRIDGE.halfAngle;
  const bridgeEnd = RIVER_BRIDGE.centerTheta + RIVER_BRIDGE.halfAngle;

  // Helper to build a smooth closed flat ribbon mesh following the ring road ellipse
  const buildRibbon = (
    innerOffset: number,
    outerOffset: number,
    yHeight: number,
    mat: THREE.Material,
    skipOuterEntrance = false
  ): THREE.Mesh => {
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i < segments; i++) {
      let t0 = (i / segments) * Math.PI * 2;
      let t1 = ((i + 1) / segments) * Math.PI * 2;

      // Cleanly open & snap the Ring Road at the arched river bridge span
      if (t1 <= bridgeEnd && t0 >= bridgeStart) {
        continue;
      }
      if (t0 < bridgeStart && t1 > bridgeStart) {
        t1 = bridgeStart;
      } else if (t0 < bridgeEnd && t1 > bridgeEnd) {
        t0 = bridgeEnd;
      }
      if (t1 - t0 < 1e-4) continue;

      const pMid = sampleRingRoadPoint((t0 + t1) * 0.5, (innerOffset + outerOffset) * 0.5);

      // Leave a clean opening where the south parking lot or Giant B's roadside parking pad meets the outer road edge
      if (skipOuterEntrance && pMid.z > 35 && Math.abs(pMid.x - PARKING_LOT_CENTER.x) < 8.35) {
        continue;
      }
      if (skipOuterEntrance) {
        const gbMid = worldToGiantBParkingLocalXZ(pMid.x, pMid.z);
        if (
          gbMid.lx > -GIANT_B_PARKING_LOT.halfWidth - 1.2 &&
          gbMid.lx < GIANT_B_PARKING_LOT.halfWidth &&
          Math.abs(gbMid.lz) < GIANT_B_PARKING_LOT.halfDepth + 0.25
        ) {
          continue;
        }
      }

      const in0 = sampleRingRoadPoint(t0, innerOffset);
      const out0 = sampleRingRoadPoint(t0, outerOffset);
      const in1 = sampleRingRoadPoint(t1, innerOffset);
      const out1 = sampleRingRoadPoint(t1, outerOffset);

      const base = positions.length / 3;
      const pts = [in0, out0, out1, in1];
      for (const p of pts) {
        positions.push(p.x, getRawTerrainHeight(p.x, p.z) + yHeight, p.z);
        normals.push(0, 1, 0);
      }
      // Counter-clockwise winding when viewed from above (+Y) so front faces point upward
      indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  };

  // Main asphalt road deck
  roadGroup.add(buildRibbon(-halfW, halfW, 0.04, asphaltMat, false));

  // Inner & outer stone shoulder curbs (outer curb opens cleanly for the roadside parking lot)
  roadGroup.add(buildRibbon(-halfW - 0.28, -halfW + 0.02, 0.075, curbMat, false));
  roadGroup.add(buildRibbon(halfW - 0.02, halfW + 0.28, 0.075, curbMat, true));

  // Crisp inner & outer edge paint lines
  roadGroup.add(buildRibbon(-halfW + 0.18, -halfW + 0.3, 0.052, lineMat, false));
  roadGroup.add(buildRibbon(halfW - 0.3, halfW - 0.18, 0.052, lineMat, true));

  // Dashed warm-white center lane divider around the entire loop (instanced: 1 draw call)
  const dashCount = 72;
  const dashGeo = new THREE.BoxGeometry(0.16, 0.016, 2.05);
  const dashInst = new THREE.InstancedMesh(dashGeo, lineMat, dashCount);
  dashInst.receiveShadow = true;
  const dashDummy = new THREE.Object3D();
  for (let i = 0; i < dashCount; i++) {
    const theta = (i / dashCount) * Math.PI * 2;
    if (getRingRoadBridgeParam(theta) !== null) {
      dashDummy.position.set(0, -100, 0);
      dashDummy.scale.set(0, 0, 0);
      dashDummy.updateMatrix();
      dashInst.setMatrixAt(i, dashDummy.matrix);
      continue;
    }
    const p = sampleRingRoadPoint(theta, 0);
    // Tangent along ellipse: (-radiusX * sin(t), radiusZ * cos(t))
    const tx = -RING_ROAD.radiusX * Math.sin(theta);
    const tz = RING_ROAD.radiusZ * Math.cos(theta);
    dashDummy.position.set(p.x, getTerrainHeight(p.x, p.z) + 0.052, p.z);
    dashDummy.rotation.set(0, Math.atan2(tx, tz), 0);
    dashDummy.scale.set(1, 1, 1);
    dashDummy.updateMatrix();
    dashInst.setMatrixAt(i, dashDummy.matrix);
  }
  dashInst.instanceMatrix.needsUpdate = true;
  roadGroup.add(dashInst);

  // Cute zebra crosswalk on the south ring road connecting the village lane to the parking lot
  const crossZ = RING_ROAD.centerZ + RING_ROAD.radiusZ;
  const stripeGeo = new THREE.BoxGeometry(0.45, 0.016, RING_ROAD.width - 1.0);
  const stripeInst = new THREE.InstancedMesh(stripeGeo, lineMat, 7);
  stripeInst.receiveShadow = true;
  for (let i = -3; i <= 3; i++) {
    const sx = i * 0.85;
    dashDummy.position.set(sx, getTerrainHeight(sx, crossZ) + 0.054, crossZ);
    dashDummy.rotation.set(0, 0, 0);
    dashDummy.scale.set(1, 1, 1);
    dashDummy.updateMatrix();
    stripeInst.setMatrixAt(i + 3, dashDummy.matrix);
  }
  stripeInst.instanceMatrix.needsUpdate = true;
  roadGroup.add(stripeInst);

  // Storybook roadside lantern posts along the outer edge of the ring road (instanced)
  const lampCount = 28;
  const stumpGeo = new THREE.CylinderGeometry(0.105, 0.115, 0.46, 8);
  const postGeo = new THREE.CylinderGeometry(0.08, 0.105, 2.31, 8);
  const armGeo = new THREE.BoxGeometry(0.08, 0.08, 0.55);
  const bulbGeo = new THREE.SphereGeometry(0.18, 10, 8);
  const capGeo = new THREE.ConeGeometry(0.24, 0.18, 8);
  const roadPoolGeo = new THREE.PlaneGeometry(6.4, 6.4);

  const roadLamps: Array<{ x: number; y: number; z: number; yaw: number; collider: CircleCollider }> = [];
  for (let i = 0; i < lampCount; i++) {
    // Keep lamp #1 clear of Clover's garden path east of the river bridge
    const theta = i === 1 ? 0.23 : (i / lampCount) * Math.PI * 2;
    if (getRingRoadBridgeParam(theta) !== null) continue;
    const p = sampleRingRoadPoint(theta, halfW + 1.05);
    if (getRiverOrLakeSignedDistance(p.x, p.z) < 1.6) continue;
    // Keep the parking lot apron & Building 256 plaza clear of lamp posts
    if (p.z > 38 && Math.abs(p.x - PARKING_LOT_CENTER.x) < 10.5) continue;
    if (
      Math.abs(p.x - BUILDING_256_CENTER.x) < BUILDING_256_CENTER.halfWidth + 2.2 &&
      Math.abs(p.z - BUILDING_256_CENTER.z) < BUILDING_256_CENTER.halfDepth + 2.6
    )
      continue;
    if (
      Math.abs(p.x - LONDON_EYE_CENTER.x) < LONDON_EYE_CENTER.halfWidth + 2.2 &&
      Math.abs(p.z - LONDON_EYE_CENTER.z) < LONDON_EYE_CENTER.halfDepth + 2.6
    )
      continue;
    const blLamp = worldToBalloonFieldLocalXZ(p.x, p.z);
    if (
      Math.abs(blLamp.lx) < BALLOON_FIELD_CENTER.halfWidth + 2.2 &&
      Math.abs(blLamp.lz) < BALLOON_FIELD_CENTER.halfDepth + 2.6
    )
      continue;
    const gbLamp = worldToGiantBParkingLocalXZ(p.x, p.z);
    if (
      Math.abs(gbLamp.lx) < GIANT_B_PARKING_LOT.halfWidth + 1.8 &&
      Math.abs(gbLamp.lz) < GIANT_B_PARKING_LOT.halfDepth + 1.8
    )
      continue;
    if (Math.hypot(p.x - 25.6, p.z - 37.5) < 2.4) continue;

    const y = getTerrainHeight(p.x, p.z);
    const yaw = Math.atan2(-p.nx, -p.nz);
    const collider: CircleCollider = { x: p.x, z: p.z, radius: 0.35, height: 2.8 };
    roadLamps.push({ x: p.x, y, z: p.z, yaw, collider });
    colliders.push(collider);
  }

  if (roadLamps.length > 0) {
    const stumpInst = new THREE.InstancedMesh(stumpGeo, woodMat, roadLamps.length);
    stumpInst.castShadow = !IS_MOBILE;
    const postInst = new THREE.InstancedMesh(postGeo, woodMat, roadLamps.length);
    postInst.castShadow = !IS_MOBILE;
    const armInst = new THREE.InstancedMesh(armGeo, woodMat, roadLamps.length);
    const bulbInst = new THREE.InstancedMesh(bulbGeo, lampGlowMat, roadLamps.length);
    const capInst = new THREE.InstancedMesh(capGeo, woodMat, roadLamps.length);
    const roadPoolInst = new THREE.InstancedMesh(roadPoolGeo, roadPoolMat, roadLamps.length);

    const lampObj = new THREE.Object3D();
    const partObj = new THREE.Object3D();
    const mat = new THREE.Matrix4();
    const haloPos = new THREE.Vector3();

    for (let i = 0; i < roadLamps.length; i++) {
      const l = roadLamps[i];
      lampObj.position.set(l.x, l.y, l.z);
      lampObj.rotation.set(0, l.yaw, 0);
      lampObj.scale.set(1, 1, 1);
      lampObj.updateMatrix();

      partObj.rotation.set(0, 0, 0);
      partObj.scale.set(1, 1, 1);

      partObj.position.set(0, 0.23, 0);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      stumpInst.setMatrixAt(i, mat);

      partObj.position.set(0, 1.595, 0);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      postInst.setMatrixAt(i, mat);

      partObj.position.set(0, 2.68, 0.24);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      armInst.setMatrixAt(i, mat);

      partObj.position.set(0, 2.5, 0.48);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      bulbInst.setMatrixAt(i, mat);

      partObj.position.set(0, 2.7, 0.48);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      capInst.setMatrixAt(i, mat);

      partObj.position.set(0, 0.06, 0.65);
      partObj.rotation.set(-Math.PI / 2, 0, 0);
      partObj.updateMatrix();
      mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
      roadPoolInst.setMatrixAt(i, mat);

      haloPos.set(0, 2.5, 0.48).applyMatrix4(lampObj.matrix);
      const halo = new THREE.Sprite(roadHaloMat);
      halo.position.copy(haloPos);
      halo.scale.set(2.3, 2.3, 1);
      roadGroup.add(halo);

      const lampId = lampPosts.length;
      lampLightAnchors.push({
        pos: new THREE.Vector3(haloPos.x, haloPos.y + 0.35, haloPos.z),
        lampId,
      });

      lampPosts.push({
        id: lampId,
        kind: 'road',
        x: l.x,
        y: l.y,
        z: l.z,
        radius: 0.35,
        state: 'intact',
        yaw: l.yaw,
        snapY: 0.44,
        collider: l.collider,
        parts: [
          { inst: postInst, index: i, px: 0, py: 1.595, pz: 0 },
          { inst: armInst, index: i, px: 0, py: 2.68, pz: 0.24 },
          { inst: bulbInst, index: i, px: 0, py: 2.5, pz: 0.48, hideWhenBroken: true },
          { inst: capInst, index: i, px: 0, py: 2.7, pz: 0.48 },
        ],
        halo,
        poolInst: roadPoolInst,
        poolIndex: i,
        fallYaw: 0,
        fallAngle: 0,
        fallVel: 0,
        targetFallAngle: Math.PI / 2 - 0.08,
        bounces: 0,
        repairProgress: 0,
        sparkAccum: 0,
        dirty: false,
      });
    }

    stumpInst.instanceMatrix.needsUpdate = true;
    postInst.instanceMatrix.needsUpdate = true;
    armInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    capInst.instanceMatrix.needsUpdate = true;
    roadPoolInst.instanceMatrix.needsUpdate = true;
    roadGroup.add(stumpInst, postInst, armInst, bulbInst, capInst, roadPoolInst);
  }

  parent.add(roadGroup);
}

/**
 * Builds a cozy storybook 3-bay Village Parking Lot (環馬路旁兔兔停車場) alongside the south ring road,
 * with marked spaces for the Tour Bus, Convertible Car, and Vintage Bicycle!
 */
function buildParkingLot(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[]
): Omit<VillageParkingSpots, 'lambo' | 'iceCream'> {
  const cx = PARKING_LOT_CENTER.x;
  const cz = PARKING_LOT_CENTER.z;
  const cy = getTerrainHeight(cx, cz);

  const lot = new THREE.Group();
  lot.position.set(cx, cy, cz);

  const lotWidth = 16.4;
  const lotDepth = 10.4;
  const bayWidth = 4.8;
  const bayDepth = 8.2;

  const asphaltMat = new THREE.MeshStandardMaterial({
    color: '#7f8791',
    roughness: 0.92,
    metalness: 0.02,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#ddd4c6', roughness: 0.9 });
  const lineMat = new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.72 });
  const stopYellowMat = new THREE.MeshStandardMaterial({ color: '#f5ce69', roughness: 0.75 });
  const stopDarkMat = new THREE.MeshStandardMaterial({ color: '#4d5259', roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#a87952', roughness: 0.86 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffd97d',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  lampGlowMats.push(lanternMat);

  // Main paved parking apron (slightly below ring road surface so driveway merge has zero z-fighting)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(lotWidth, 0.08, lotDepth), asphaltMat);
  apron.position.y = -0.008;
  apron.receiveShadow = true;
  lot.add(apron);

  // Stone curbs along the back (+Z) and left/right (±X) edges (front -Z stays open for driving!)
  const backCurb = new THREE.Mesh(new THREE.BoxGeometry(lotWidth + 0.36, 0.16, 0.24), curbMat);
  backCurb.position.set(0, 0.08, lotDepth / 2 + 0.06);
  backCurb.castShadow = true;
  backCurb.receiveShadow = true;
  lot.add(backCurb);

  for (const side of [-1, 1]) {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, lotDepth + 0.12), curbMat);
    sideCurb.position.set(side * (lotWidth / 2 + 0.06), 0.08, 0);
    sideCurb.castShadow = true;
    sideCurb.receiveShadow = true;
    lot.add(sideCurb);
  }

  // Painted parking bay lines (4 dividers + back baseline for 3 side-by-side spaces)
  const lineY = 0.038;
  const bayFrontZ = -3.7;
  const bayBackZ = bayFrontZ + bayDepth;
  const bayCenterZ = (bayFrontZ + bayBackZ) / 2;

  for (let i = 0; i <= 3; i++) {
    const lx = -1.5 * bayWidth + i * bayWidth;
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, bayDepth), lineMat);
    divider.position.set(lx, lineY, bayCenterZ);
    divider.receiveShadow = true;
    lot.add(divider);
  }

  const backLine = new THREE.Mesh(new THREE.BoxGeometry(bayWidth * 3 + 0.14, 0.014, 0.14), lineMat);
  backLine.position.set(0, lineY, bayBackZ);
  backLine.receiveShadow = true;
  lot.add(backLine);

  // Cute wheel-stop blocks at the back of each bay + subtle pastel bay badge strips
  const bayOffsetsX = [-bayWidth, 0, bayWidth];
  const bayAccentColors = ['#f5cf70', '#1296f0', '#f09ca8']; // Bus yellow, Aygo bright blue, Bike pink
  for (let i = 0; i < 3; i++) {
    const bx = bayOffsetsX[i];

    // Striped wheel stop near back of bay
    const stopBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.13, 0.22), stopYellowMat);
    stopBase.position.set(bx, 0.12, bayBackZ - 0.35);
    stopBase.castShadow = true;
    stopBase.receiveShadow = true;
    lot.add(stopBase);

    for (const sx of [-0.78, 0, 0.78]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.135, 0.23), stopDarkMat);
      band.position.set(bx + sx, 0.12, bayBackZ - 0.35);
      lot.add(band);
    }

    // Matching pastel entry stripe at the front of each bay
    const badgeMat = new THREE.MeshStandardMaterial({
      color: bayAccentColors[i],
      roughness: 0.78,
    });
    const entryStripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.014, 0.2), badgeMat);
    entryStripe.position.set(bx, lineY, bayFrontZ + 0.22);
    entryStripe.receiveShadow = true;
    lot.add(entryStripe);
  }

  // Cozy wooden perimeter bollards with warm glowing lantern tops along the back edge
  const backPostZ = lotDepth / 2 + 0.45;
  for (const px of [-7.8, -2.6, 2.6, 7.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.05, 10), woodMat);
    post.position.set(px, 0.52, backPostZ);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), lanternMat);
    cap.position.set(px, 1.12, backPostZ);
    lot.add(post, cap);
    colliders.push({ x: cx + px, z: cz + backPostZ, radius: 0.32, height: 1.25 });
  }

  // Cute blue-and-cream "P" parking sign with bunny ears at the front-right corner!
  const signX = lotWidth / 2 + 0.42;
  const signZ = -lotDepth / 2 + 1.1;
  const signGroup = new THREE.Group();
  signGroup.position.set(signX, 0, signZ);
  signGroup.rotation.y = Math.PI; // Face north toward visitors arriving from the village plaza

  // Stop flush under the sign board (bottom y = 2.38 - 0.92 / 2 = 1.92) so the post does not clip through the faces
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 1.92, 10), woodMat);
  signPost.position.y = 0.96;
  signPost.castShadow = true;
  signGroup.add(signPost);

  const pCanvas = document.createElement('canvas');
  pCanvas.width = 128;
  pCanvas.height = 128;
  const pCtx = pCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#4c88c4';
    pCtx.fillRect(0, 0, 128, 128);
    pCtx.strokeStyle = '#fff8ec';
    pCtx.lineWidth = 10;
    pCtx.strokeRect(10, 10, 108, 108);
    pCtx.fillStyle = '#fff8ec';
    pCtx.font = 'bold 84px sans-serif';
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText('P', 66, 68);
  }
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;

  const signSideMat = new THREE.MeshStandardMaterial({ color: '#4c88c4', roughness: 0.55 });
  const signFaceMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.1), [
    signSideMat,
    signSideMat,
    signSideMat,
    signSideMat,
    signFaceMat,
    signFaceMat,
  ]);
  signBoard.position.y = 2.38;
  signBoard.castShadow = true;
  signGroup.add(signBoard);

  // Tiny bunny ears atop the P sign
  const earMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.65 });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 6, 10), earMat);
    ear.position.set(side * 0.2, 2.98, 0);
    ear.rotation.z = -side * 0.14;
    ear.scale.z = 0.55;
    ear.castShadow = true;
    signGroup.add(ear);
  }

  lot.add(signGroup);
  colliders.push({ x: cx + signX, z: cz + signZ, radius: 0.35, height: 3.1 });

  parent.add(lot);

  // All 3 vehicles face North (yaw = Math.PI) so they can drive straight out onto the village lane!
  const parkedZ = cz + bayCenterZ;
  return {
    bus: { x: cx + bayOffsetsX[0], z: parkedZ, yaw: Math.PI },
    car: { x: cx + bayOffsetsX[1], z: parkedZ, yaw: Math.PI },
    bike: { x: cx + bayOffsetsX[2], z: parkedZ, yaw: Math.PI },
  };
}

/**
 * Builds Giant B's cozy 2-bay backyard parking lot (巨B屋背後小停車場) with a narrow asphalt driveway (小馬路)
 * connecting seamlessly to the outer Ring Road, with a metallic yellow Lamborghini parked inside!
 */
/**
 * Builds a cozy roadside 2-bay parking pad directly beside Giant B's Timber Cabin (巨B屋側小停車場),
 * opening straight onto the outer Ring Road with no extra driveway, and returns the VIP Lamborghini spawn spot.
 */
function buildGiantBSideParkingLot(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[]
): { lambo: ParkingSpot; iceCream: ParkingSpot } {
  const cx = GIANT_B_PARKING_LOT.x;
  const cz = GIANT_B_PARKING_LOT.z;
  const cy = getTerrainHeight(cx, cz);

  const lotAsphaltMat = new THREE.MeshStandardMaterial({
    color: '#7f8791',
    roughness: 0.92,
    metalness: 0.02,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: '#ddd4c6', roughness: 0.9 });
  const lineMat = new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.72 });
  const stopYellowMat = new THREE.MeshStandardMaterial({ color: '#f5ce69', roughness: 0.75 });
  const stopDarkMat = new THREE.MeshStandardMaterial({ color: '#4d5259', roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#a87952', roughness: 0.86 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffd97d',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  lampGlowMats.push(lanternMat);

  // --- Cozy 2-Bay Roadside Parking Pad directly beside Giant B's Cabin ---
  const lot = new THREE.Group();
  lot.position.set(cx, cy, cz);
  lot.rotation.y = GIANT_B_PARKING_LOT.rotY;

  const lotW = GIANT_B_PARKING_LOT.halfWidth * 2; // 7.1
  const lotD = GIANT_B_PARKING_LOT.halfDepth * 2; // 6.2

  // Main paved apron (slightly overlaps road edge on -X for a seamless roadside merge with zero z-fighting)
  const apron = new THREE.Mesh(new THREE.BoxGeometry(lotW + 0.55, 0.064, lotD), lotAsphaltMat);
  apron.position.set(-0.275, -0.002, 0);
  apron.receiveShadow = true;
  lot.add(apron);

  // Perimeter stone curbs (back +X, north -Z, south +Z; front -X stays completely open to the Ring Road!)
  const backCurb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, lotD + 0.24), curbMat);
  backCurb.position.set(lotW / 2 + 0.06, 0.075, 0);
  backCurb.castShadow = true;
  backCurb.receiveShadow = true;
  lot.add(backCurb);

  for (const side of [-1, 1]) {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(lotW + 0.18, 0.15, 0.24), curbMat);
    sideCurb.position.set(0, 0.075, side * (lotD / 2 + 0.06));
    sideCurb.castShadow = true;
    sideCurb.receiveShadow = true;
    lot.add(sideCurb);
  }

  // Painted parking bay lines for 2 side-by-side bays (oriented along X, nose out straight toward Ring Road)
  const lineY = 0.036;
  const bayWidth = 2.85;
  const bayLength = 5.4;
  const bayBackX = lotW / 2 - 0.45;
  const bayFrontX = bayBackX - bayLength;
  const bayCenterX = (bayFrontX + bayBackX) / 2;

  for (const lz of [-bayWidth, 0, bayWidth]) {
    const divider = new THREE.Mesh(new THREE.BoxGeometry(bayLength, 0.014, 0.12), lineMat);
    divider.position.set(bayCenterX, lineY, lz);
    divider.receiveShadow = true;
    lot.add(divider);
  }
  const backLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.014, bayWidth * 2 + 0.12), lineMat);
  backLine.position.set(bayBackX, lineY, 0);
  backLine.receiveShadow = true;
  lot.add(backLine);

  // Striped wheel stops in both bays + golden VIP stripe for the Lamborghini bay
  const bayCentersZ = [-bayWidth / 2, bayWidth / 2];
  for (let i = 0; i < 2; i++) {
    const bz = bayCentersZ[i];
    const stopBase = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 1.9), stopYellowMat);
    stopBase.position.set(bayBackX - 0.32, 0.1, bz);
    stopBase.castShadow = true;
    stopBase.receiveShadow = true;
    lot.add(stopBase);

    for (const sz of [-0.56, 0, 0.56]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.125, 0.2), stopDarkMat);
      band.position.set(bayBackX - 0.32, 0.1, bz + sz);
      lot.add(band);
    }
  }

  // Golden Lamborghini VIP bay front accent stripe (Bay 1, closest to Giant B's cabin)
  const vipStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.014, 2.0),
    new THREE.MeshStandardMaterial({ color: '#f6c400', roughness: 0.65 })
  );
  vipStripe.position.set(bayFrontX + 0.18, lineY, bayCentersZ[0]);
  vipStripe.receiveShadow = true;
  lot.add(vipStripe);

  // Warm wooden perimeter bollards with glowing lantern caps along the back (+X) edge
  const bollardX = lotW / 2 + 0.42;
  for (const bz of [-2.6, 0, 2.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.98, 10), woodMat);
    post.position.set(bollardX, 0.49, bz);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), lanternMat);
    cap.position.set(bollardX, 1.05, bz);
    lot.add(post, cap);
    const wp = giantBParkingLocalToWorldXZ(bollardX, bz);
    colliders.push({ x: wp.x, z: wp.z, radius: 0.3, height: 1.2 });
  }

  // Cute blue-and-cream "P" parking sign with tiny bunny ears at the roadside south corner
  const signLx = -lotW / 2 + 0.35;
  const signLz = lotD / 2 + 0.48;
  const signGroup = new THREE.Group();
  signGroup.position.set(signLx, 0, signLz);
  signGroup.rotation.y = -Math.PI / 2;

  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 1.72, 10), woodMat);
  signPost.position.y = 0.86;
  signPost.castShadow = true;
  signGroup.add(signPost);

  const pCanvas = document.createElement('canvas');
  pCanvas.width = 128;
  pCanvas.height = 128;
  const pCtx = pCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#4c88c4';
    pCtx.fillRect(0, 0, 128, 128);
    pCtx.strokeStyle = '#fff8ec';
    pCtx.lineWidth = 10;
    pCtx.strokeRect(10, 10, 108, 108);
    pCtx.fillStyle = '#fff8ec';
    pCtx.font = 'bold 84px sans-serif';
    pCtx.textAlign = 'center';
    pCtx.textBaseline = 'middle';
    pCtx.fillText('P', 66, 68);
  }
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;

  const signSideMat = new THREE.MeshStandardMaterial({ color: '#4c88c4', roughness: 0.55 });
  const signFaceMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 0.09), [
    signSideMat,
    signSideMat,
    signSideMat,
    signSideMat,
    signFaceMat,
    signFaceMat,
  ]);
  signBoard.position.y = 2.11;
  signBoard.castShadow = true;
  signGroup.add(signBoard);

  const earMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', roughness: 0.65 });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.2, 6, 10), earMat);
    ear.position.set(side * 0.17, 2.62, 0);
    ear.rotation.z = -side * 0.14;
    ear.scale.z = 0.55;
    ear.castShadow = true;
    signGroup.add(ear);
  }

  lot.add(signGroup);
  const signWorld = giantBParkingLocalToWorldXZ(signLx, signLz);
  colliders.push({ x: signWorld.x, z: signWorld.z, radius: 0.32, height: 2.8 });

  freezeStaticMatrices(lot);
  parent.add(lot);

  // Return the world spawn poses for Bay 1 (Lamborghini) & Bay 2 (Ice Cream Truck right beside it!)
  const lamboWorld = giantBParkingLocalToWorldXZ(bayCenterX + 0.1, bayCentersZ[0]);
  const iceCreamWorld = giantBParkingLocalToWorldXZ(bayCenterX + 0.1, bayCentersZ[1]);
  const lotExitYaw = GIANT_B_PARKING_LOT.rotY - Math.PI / 2;
  return {
    lambo: {
      x: lamboWorld.x,
      z: lamboWorld.z,
      yaw: lotExitYaw,
    },
    iceCream: {
      x: iceCreamWorld.x,
      z: iceCreamWorld.z,
      yaw: lotExitYaw,
    },
  };
}

let cachedLampGlowTex: THREE.CanvasTexture | null = null;
function createLampGlowTexture(): THREE.CanvasTexture {
  if (cachedLampGlowTex) return cachedLampGlowTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 240, 195, 0.92)');
    grad.addColorStop(0.32, 'rgba(255, 208, 122, 0.48)');
    grad.addColorStop(0.68, 'rgba(255, 180, 88, 0.14)');
    grad.addColorStop(1, 'rgba(255, 165, 65, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  cachedLampGlowTex = new THREE.CanvasTexture(canvas);
  cachedLampGlowTex.colorSpace = THREE.SRGBColorSpace;
  return cachedLampGlowTex;
}

/**
 * Places cozy wrought-iron storybook street lamps along the central plaza, village paths,
 * park entrance, pond, BBQ area, cottages, chapel, gym, Christmas stall & crosswalk.
 */
function buildVillageStreetLamps(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampPoolMats: THREE.MeshBasicMaterial[],
  lampLightAnchors: LampLightAnchor[],
  lampPosts: LampPostRecord[]
): void {
  const lampsGroup = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({
    color: '#3f454d',
    roughness: 0.48,
    metalness: 0.55,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#b88f56',
    roughness: 0.36,
    metalness: 0.62,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#efe9dc',
    emissive: '#ffbe55',
    emissiveIntensity: 0,
    roughness: 0.22,
  });
  lampGlowMats.push(glassMat);

  const glowTex = createLampGlowTexture();
  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: '#ffd584',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  haloMat.visible = false;
  lampHaloMats.push(haloMat);

  const poolMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: '#ffcf78',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  poolMat.visible = false;
  lampPoolMats.push(poolMat);

  // Shared geometries for a classic cozy European lamppost
  const plinthGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.34, 8);
  const collarGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.18, 8);
  const poleGeo = new THREE.CylinderGeometry(0.058, 0.092, 2.55, 8);
  const ringGeo = new THREE.TorusGeometry(0.09, 0.025, 6, 12);
  const crossBarGeo = new THREE.BoxGeometry(0.54, 0.05, 0.05);
  const knobGeo = new THREE.SphereGeometry(0.045, 7, 6);
  const lanternBaseGeo = new THREE.CylinderGeometry(0.16, 0.1, 0.12, 6);
  const lanternGlassGeo = new THREE.CylinderGeometry(0.22, 0.15, 0.36, 6);
  const lanternCapGeo = new THREE.ConeGeometry(0.3, 0.22, 6);
  const finialGeo = new THREE.SphereGeometry(0.055, 7, 6);
  const poolGeo = new THREE.PlaneGeometry(6.8, 6.8);

  // [x, z, yaw, hasPointLight] — every village & scenic street lamp now supplies a pooled light anchor!
  const spots: Array<[number, number, number, boolean]> = [
    // Central plaza (all 4 corners warmly lit)
    [-4.1, -3.5, Math.PI * 0.25, true],
    [4.2, 3.3, -Math.PI * 0.75, true],
    [4.2, -3.5, -Math.PI * 0.25, true],
    [-4.1, 3.5, Math.PI * 0.75, true],
    // North-south main lane
    [3.1, -10.5, -Math.PI / 2, true],
    [-3.1, -18.0, Math.PI / 2, true],
    [-3.8, -24.8, Math.PI / 2, true],
    [3.8, -24.8, -Math.PI / 2, true],
    [-3.1, 10.5, Math.PI / 2, true],
    [3.1, 18.8, -Math.PI / 2, true],
    [-3.1, 27.6, Math.PI / 2, true],
    [-3.1, 36.2, Math.PI / 2, true],
    [3.1, 36.2, -Math.PI / 2, true],
    // East-west main lane & Wedding Chapel red carpet
    [-11.2, -3.1, 0, true],
    [-20.8, 3.1, Math.PI, true],
    [-24.2, -3.4, 0, true],
    [11.2, -3.1, 0, true],
    [15.8, 3.2, Math.PI, true],
    [20.8, 3.1, Math.PI, true],
    [24.4, -3.4, 0, true],
    // Diagonal cottage spurs, Boxing Gym, Chief's Office, BBQ, Pond & Stalls
    [-13.6, -11.4, Math.PI * 0.25, true],
    [-16.2, -16.2, Math.PI * 0.25, true],
    [13.6, -11.2, -Math.PI * 0.25, true],
    [16.2, -14.8, -Math.PI * 0.25, true],
    [-13.6, 13.8, Math.PI * 0.75, true],
    [-16.4, 15.6, Math.PI * 0.75, true],
    [15.4, 17.6, -Math.PI * 0.75, true],
    [6.6, 11.2, Math.PI * 0.3, true],
    [14.2, 8.2, -Math.PI * 0.5, true],
    [-14.6, 9.4, Math.PI * 0.5, true],
    // Christmas Stall (-9.5, 28) & Clothing Stall (9.5, 28) promenade
    [-14.4, 26.8, Math.PI * 0.5, true],
    [-5.8, 31.8, Math.PI, true],
    [5.8, 31.8, Math.PI, true],
    [14.4, 26.8, -Math.PI * 0.5, true],
    // North Playground Park perimeter (center 0, -39.5, radius ~18)
    [-11.8, -26.8, Math.PI * 0.25, true],
    [11.8, -26.8, -Math.PI * 0.25, true],
    [-19.2, -36.5, Math.PI * 0.5, true],
    [19.2, -36.5, -Math.PI * 0.5, true],
    [-16.4, -49.6, Math.PI * 0.75, true],
    [16.4, -49.6, -Math.PI * 0.75, true],
    [0.0, -58.6, 0, true],
    // Outer inner-meadow corners (NW, NE, SW, SE inside ring road)
    [-29.5, -24.0, Math.PI * 0.25, true],
    [29.5, -24.0, -Math.PI * 0.25, true],
    [-31.5, 16.0, Math.PI * 0.75, true],
    [28.5, 21.5, -Math.PI * 0.75, true],
    // South promenade: Apartment 256, Parking Lot & London Eye Ferris Wheel
    [-33.5, 46.8, Math.PI, true],
    [-22.8, 45.2, Math.PI, true],
    [-13.5, 46.8, Math.PI, true],
    [-9.6, 47.2, Math.PI, true],
    [9.6, 47.2, Math.PI, true],
    [-9.6, 55.2, 0, true],
    [9.6, 55.2, 0, true],
    [14.5, 44.8, Math.PI, true],
    [26.8, 44.8, Math.PI, true],
    [32.4, 52.4, -Math.PI * 0.5, true],
    [20.5, 61.2, 0, true],
    // Scenic East Path, Night Market, Hot Air Balloon Field, Aurora Igloos & Big Lake Pier
    [31.8, 40.4, -Math.PI * 0.25, true],
    [38.2, 46.4, -Math.PI * 0.25, true],
    [44.6, 49.4, -Math.PI * 0.25, true],
    [51.2, 52.0, -Math.PI * 0.25, true],
    [56.4, 58.0, Math.PI * 0.25, true],
    [60.2, 47.2, -Math.PI * 0.5, true],
    [65.6, 40.4, -Math.PI * 0.5, true],
    [67.6, 33.8, Math.PI * 0.5, true],
    [71.6, 26.8, Math.PI * 0.4, true],
    [75.4, 21.8, Math.PI * 0.2, true],
    [81.8, 22.8, -Math.PI * 0.2, true],
    // Hot Air Balloon Field outer apron & Aurora Igloos courtyard edge
    [50.4, 65.2, Math.PI * 0.25, true],
    [63.5, 76.4, 0, true],
    [76.2, 62.6, -Math.PI * 0.5, true],
    [73.2, 46.2, Math.PI * 0.5, true],
    // Outer ring behind northern/western/eastern Rabbit Homes for cozy night strolls
    [-60.5, -11.0, Math.PI * 0.5, true],
    [-46.5, -52.5, Math.PI * 0.25, true],
    [0.0, -76.5, 0, true],
    [46.5, -52.5, -Math.PI * 0.25, true],
    [61.0, -11.0, -Math.PI * 0.5, true],
  ];

  const placedLamps: Array<{
    x: number;
    y: number;
    z: number;
    yaw: number;
    hasPointLight: boolean;
    collider: CircleCollider;
  }> = [];

  for (const [x, z, yaw, hasPointLight] of spots) {
    // Keep clear of pond basin, river, big lake, ring road, scenic footpath & existing buildings/trees/props
    if (Math.hypot(x - POND_CENTER.x, z - POND_CENTER.z) < POND_RADIUS + 1.0) continue;
    if (getRiverOrLakeSignedDistance(x, z) < 1.5) continue;
    if (getRingRoadDistance(x, z) < RING_ROAD.width * 0.5 + 0.65) continue;
    if (getScenicEastPathDistance(x, z) < 1.35) continue;
    let blocked = false;
    for (const col of colliders) {
      if (Math.hypot(x - col.x, z - col.z) < col.radius + 0.55) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const y = getTerrainHeight(x, z);
    const collider: CircleCollider = { x, z, radius: 0.28, height: 3.7 };
    placedLamps.push({ x, y, z, yaw, hasPointLight, collider });
    colliders.push(collider);
  }

  const n = placedLamps.length;
  if (n === 0) return;

  const plinthInst = new THREE.InstancedMesh(plinthGeo, ironMat, n);
  plinthInst.castShadow = !IS_MOBILE;
  plinthInst.receiveShadow = !IS_MOBILE;
  const collarInst = new THREE.InstancedMesh(collarGeo, bronzeMat, n);
  const poleInst = new THREE.InstancedMesh(poleGeo, ironMat, n);
  poleInst.castShadow = true;
  const ringInst = new THREE.InstancedMesh(ringGeo, bronzeMat, n);
  const crossBarInst = new THREE.InstancedMesh(crossBarGeo, ironMat, n);
  const knobInst = new THREE.InstancedMesh(knobGeo, bronzeMat, n * 2);
  const lanternBaseInst = new THREE.InstancedMesh(lanternBaseGeo, ironMat, n);
  const lanternGlassInst = new THREE.InstancedMesh(lanternGlassGeo, glassMat, n);
  const lanternCapInst = new THREE.InstancedMesh(lanternCapGeo, ironMat, n);
  const finialInst = new THREE.InstancedMesh(finialGeo, bronzeMat, n);
  const poolInst = new THREE.InstancedMesh(poolGeo, poolMat, n);

  const lampObj = new THREE.Object3D();
  const partObj = new THREE.Object3D();
  const mat = new THREE.Matrix4();

  const setPart = (
    inst: THREE.InstancedMesh,
    index: number,
    px: number,
    py: number,
    pz: number,
    rx = 0
  ) => {
    partObj.position.set(px, py, pz);
    partObj.rotation.set(rx, 0, 0);
    partObj.scale.set(1, 1, 1);
    partObj.updateMatrix();
    mat.multiplyMatrices(lampObj.matrix, partObj.matrix);
    inst.setMatrixAt(index, mat);
  };

  for (let i = 0; i < n; i++) {
    const l = placedLamps[i];
    lampObj.position.set(l.x, l.y, l.z);
    lampObj.rotation.set(0, l.yaw, 0);
    lampObj.scale.set(1, 1, 1);
    lampObj.updateMatrix();

    setPart(plinthInst, i, 0, 0.17, 0);
    setPart(collarInst, i, 0, 0.42, 0);
    setPart(poleInst, i, 0, 1.72, 0);
    setPart(ringInst, i, 0, 2.68, 0, Math.PI / 2);
    setPart(crossBarInst, i, 0, 2.86, 0);
    setPart(knobInst, i * 2, -0.28, 2.86, 0);
    setPart(knobInst, i * 2 + 1, 0.28, 2.86, 0);
    setPart(lanternBaseInst, i, 0, 3.04, 0);
    setPart(lanternGlassInst, i, 0, 3.28, 0);
    setPart(lanternCapInst, i, 0, 3.57, 0);
    setPart(finialInst, i, 0, 3.71, 0);
    setPart(poolInst, i, 0, 0.055, 0, -Math.PI / 2);

    const halo = new THREE.Sprite(haloMat);
    halo.position.set(l.x, l.y + 3.28, l.z);
    halo.scale.set(2.6, 2.6, 1);
    lampsGroup.add(halo);

    const lampId = lampPosts.length;
    if (l.hasPointLight) {
      lampLightAnchors.push({ pos: new THREE.Vector3(l.x, l.y + 3.15, l.z), lampId });
    }
    lampPosts.push({
      id: lampId,
      kind: 'village',
      x: l.x,
      y: l.y,
      z: l.z,
      radius: 0.28,
      state: 'intact',
      yaw: l.yaw,
      snapY: 0.45,
      collider: l.collider,
      parts: [
        { inst: poleInst, index: i, px: 0, py: 1.72, pz: 0 },
        { inst: ringInst, index: i, px: 0, py: 2.68, pz: 0, rx: Math.PI / 2 },
        { inst: crossBarInst, index: i, px: 0, py: 2.86, pz: 0 },
        { inst: knobInst, index: i * 2, px: -0.28, py: 2.86, pz: 0 },
        { inst: knobInst, index: i * 2 + 1, px: 0.28, py: 2.86, pz: 0 },
        { inst: lanternBaseInst, index: i, px: 0, py: 3.04, pz: 0 },
        { inst: lanternGlassInst, index: i, px: 0, py: 3.28, pz: 0, hideWhenBroken: true },
        { inst: lanternCapInst, index: i, px: 0, py: 3.57, pz: 0 },
        { inst: finialInst, index: i, px: 0, py: 3.71, pz: 0 },
      ],
      halo,
      poolInst,
      poolIndex: i,
      fallYaw: 0,
      fallAngle: 0,
      fallVel: 0,
      targetFallAngle: Math.PI / 2 - 0.06,
      bounces: 0,
      repairProgress: 0,
      sparkAccum: 0,
      dirty: false,
    });
  }

  for (const inst of [
    plinthInst,
    collarInst,
    poleInst,
    ringInst,
    crossBarInst,
    knobInst,
    lanternBaseInst,
    lanternGlassInst,
    lanternCapInst,
    finialInst,
    poolInst,
  ]) {
    inst.instanceMatrix.needsUpdate = true;
    lampsGroup.add(inst);
  }

  parent.add(lampsGroup);
}

/**
 * Builds the scenic SE garden footpath connecting the Big Lake Pier (south bank),
 * Aurora Igloos West exit, Hot Air Balloon Field exit, and the Ring Road between
 * the London Eye Ferris Wheel and Giant B's Cabin.
 */
function buildScenicEastPath(parent: THREE.Object3D): void {
  const pathGroup = new THREE.Group();

  const surfaceMat = new THREE.MeshStandardMaterial({
    color: '#e3cfa9',
    roughness: 0.92,
    metalness: 0.0,
  });
  const borderMat = new THREE.MeshStandardMaterial({
    color: '#c9b38c',
    roughness: 0.94,
    metalness: 0.0,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#d8d0c4',
    roughness: 0.92,
    metalness: 0.0,
  });

  const buildBranchRibbon = (
    samples: Array<{ x: number; z: number; nx: number; nz: number }>,
    halfWidth: number,
    yOffset: number,
    mat: THREE.Material
  ): THREE.Mesh => {
    const positions: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const lx = s.x - s.nx * halfWidth;
      const lz = s.z - s.nz * halfWidth;
      const rx = s.x + s.nx * halfWidth;
      const rz = s.z + s.nz * halfWidth;

      positions.push(
        lx,
        getRawTerrainHeight(lx, lz) + yOffset,
        lz,
        rx,
        getRawTerrainHeight(rx, rz) + yOffset,
        rz
      );
      normals.push(0, 1, 0, 0, 1, 0);

      if (i < samples.length - 1) {
        const base = i * 2;
        indices.push(base, base + 1, base + 3, base, base + 3, base + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    return mesh;
  };

  interface SteppingStoneSpot {
    x: number;
    y: number;
    z: number;
    radius: number;
    scaleZ: number;
    rotY: number;
  }
  const steppingStones: SteppingStoneSpot[] = [];

  for (let bIdx = 0; bIdx < SCENIC_EAST_PATH_BRANCHES.length; bIdx++) {
    const branch = SCENIC_EAST_PATH_BRANCHES[bIdx];
    const samples: Array<{ x: number; z: number; nx: number; nz: number }> = [];

    if (branch.length === 2) {
      const [ax, az] = branch[0];
      const [bx, bz] = branch[1];
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len;
      const nz = dx / len;
      const steps = 4;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        samples.push({
          x: THREE.MathUtils.lerp(ax, bx, t),
          z: THREE.MathUtils.lerp(az, bz, t),
          nx,
          nz,
        });
      }
    } else {
      const curve = new THREE.CatmullRomCurve3(
        branch.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        false,
        'centripetal',
        0.5
      );
      const steps = IS_MOBILE ? Math.max(18, branch.length * 4) : Math.max(28, branch.length * 7);
      const p = new THREE.Vector3();
      const tan = new THREE.Vector3();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        curve.getPoint(t, p);
        curve.getTangent(t, tan);
        const tLen = Math.hypot(tan.x, tan.z) || 1;
        samples.push({
          x: p.x,
          z: p.z,
          nx: -tan.z / tLen,
          nz: tan.x / tLen,
        });
      }

      // Scatter gentle storybook stepping stones along the main branches
      const totalLen = curve.getLength();
      const stoneSpacing = 2.15;
      const stoneCount = Math.max(2, Math.floor(totalLen / stoneSpacing));
      for (let s = 1; s < stoneCount; s++) {
        const u = s / stoneCount;
        curve.getPointAt(u, p);
        curve.getTangentAt(u, tan);
        const tLen = Math.hypot(tan.x, tan.z) || 1;
        const nx = -tan.z / tLen;
        const nz = tan.x / tLen;
        const side = (s + bIdx) % 2 === 0 ? 1 : -1;
        const lat = side * (0.24 + ((s * 5 + bIdx) % 3) * 0.08);
        const sx = p.x + nx * lat;
        const sz = p.z + nz * lat;
        steppingStones.push({
          x: sx,
          y: getRawTerrainHeight(sx, sz) + 0.036,
          z: sz,
          radius: 0.34 + ((s * 3 + bIdx) % 3) * 0.06,
          scaleZ: 0.8 + ((s + bIdx) % 3) * 0.14,
          rotY: Math.atan2(tan.x, tan.z) + side * 0.25,
        });
      }
    }

    pathGroup.add(buildBranchRibbon(samples, 1.22, 0.022, borderMat));
    pathGroup.add(buildBranchRibbon(samples, 1.02, 0.032, surfaceMat));
  }

  // Round junction disc at the Aurora Igloos T-junction (70.0, 36.8) so the spur merges seamlessly
  const jx = 70.0;
  const jz = 36.8;
  const jy = getRawTerrainHeight(jx, jz);
  const jBorder = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.014, 18), borderMat);
  jBorder.position.set(jx, jy + 0.017, jz);
  jBorder.receiveShadow = true;
  const jTop = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.016, 18), surfaceMat);
  jTop.position.set(jx, jy + 0.026, jz);
  jTop.receiveShadow = true;
  pathGroup.add(jBorder, jTop);

  // Instanced flat stepping stones (1 draw call)
  if (steppingStones.length > 0) {
    const stoneGeo = new THREE.CylinderGeometry(1, 1.06, 0.045, 10);
    const stoneInst = new THREE.InstancedMesh(stoneGeo, stoneMat, steppingStones.length);
    stoneInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < steppingStones.length; i++) {
      const st = steppingStones[i];
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.rotY, 0);
      dummy.scale.set(st.radius, 1, st.radius * st.scaleZ);
      dummy.updateMatrix();
      stoneInst.setMatrixAt(i, dummy.matrix);
    }
    stoneInst.instanceMatrix.needsUpdate = true;
    pathGroup.add(stoneInst);
  }

  freezeStaticMatrices(pathGroup);
  parent.add(pathGroup);
}
