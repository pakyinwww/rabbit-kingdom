import * as THREE from 'three';
import { lerpYaw } from '../utils/angles';
import { BOUTIQUE_OUTFIT_IDS, getItemName } from '../data/items';
import { getLocale, t } from '../i18n/translations';
import {
  AURORA_IGLOO_SPOTS,
  BALLOON_FIELD_CENTER,
  BIG_LAKE_CENTER,
  LAKE_DOCK,
  WATER_SURFACE_Y,
  balloonFieldLocalToWorldXZ,
  getTerrainHeight,
  sampleRingRoadPoint,
} from '../world/terrain';
import type { AuroraIglooBedData } from '../world/AuroraIgloos';
import type { TimeOfDay } from '../world/timeOfDay';
import {
  getBalloonFieldFloorHeight,
  resolveBalloonPadExclusion,
  steerAroundBalloonPads,
  type HotAirBalloonFieldController,
} from '../world/HotAirBalloonField';
import {
  CLOTHING_STALL,
  getClothingStallBrowseSpots,
  type CircleCollider,
} from '../world/CottageVillage';
import { CozyLamborghini } from './CozyLamborghini';
import { FounderLeungDoll, type FounderLeungPose } from './FounderLeungDoll';
import { FounderWangDoll, type FounderWangPose } from './FounderWangDoll';
import type { DialogueCloud } from './DialogueCloud';
import type { ShapedFireworkPattern } from './BalloonFireworkEvent';
import { FounderAgent } from './FounderAgent';
import { FounderDirector } from './FounderDirector';

export type NightCoupleActivity = 'nightIgloo' | 'nightBoating' | 'nightShopping' | 'coupleLambo';
type NightActivityChoice = NightCoupleActivity | 'balloonField' | 'soloShopping';
type MorningActivity = 'coupleLambo' | 'boating' | 'balloonField' | 'coupleShopping' | 'soloShopping';
type RidePhonePhotoStage =
  | 'waiting'
  | 'photoPose'
  | 'photoScold'
  | 'pauseBetween'
  | 'selfiePose'
  | 'selfieScold'
  | 'done';

export type BalloonCouplePhase =
  | 'morningAway'
  | 'morningShopping'
  | 'wanderWait'
  | 'wangArrive'
  | 'groundScold'
  | 'walkToBalloon'
  | 'boardingBalloon'
  | 'riding'
  | 'disembarkingBalloon'
  | 'disembark'
  | 'walkToIgloo'
  | 'walkToActivity'
  | 'wangLeave'
  | 'coupleLambo'
  | NightCoupleActivity;

type WalkDestinationKind = 'coupleLambo' | 'nightBoating' | 'nightIgloo' | 'balloonField';

export type BalloonCoupleEventMode =
  | 'none'
  | 'photo'
  | 'champagneWatch'
  | 'champagneReceive'
  | 'champagneToast'
  | 'champagneSip';

const BALLOON_NIGHT_START_AT_FIELD_CHANCE = 0.25;
const BALLOON_DATE_ARRIVE_CHANCE = 0.65;
const BALLOON_WALK_TO_IGLOO_CHANCE = 0.55;
/** Village entrance drop-off spot on the inner Ring Road shoulder, diagonally opposite 256 Residence! */
const VILLAGE_ENTRANCE_DROP_THETA = Math.PI * 0.5 + 0.08; // ~x=-3.6, z=41.2 (256 is at x=-22.8, z=51.5)
const VILLAGE_ENTRANCE_DROP_SPOT = (() => {
  const pt = sampleRingRoadPoint(VILLAGE_ENTRANCE_DROP_THETA, -1.65);
  return new THREE.Vector3(pt.x, getTerrainHeight(pt.x, pt.z), pt.z);
})();

interface CoupleBoatRig {
  root: THREE.Group;
  updateOars: (dt: number, elapsed: number) => number;
}

function createCoupleBoat(): CoupleBoatRig {
  const root = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: '#e68fa3', side: THREE.DoubleSide });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff1ce', side: THREE.DoubleSide });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#ae7046', roughness: 0.8 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8a956',
    roughness: 0.35,
    metalness: 0.65,
  });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6d8',
    emissive: '#ffcf6e',
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Slightly longer 2-seater romantic couple hull
  const hullGeo = new THREE.CylinderGeometry(1, 0.68, 0.38, 24, 1, true);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.scale.set(0.62, 1, 1.48);
  hull.position.y = 0.07;
  root.add(hull);

  const rimGeo = new THREE.CylinderGeometry(1, 0.97, 0.08, 24, 1, true);
  const rim = new THREE.Mesh(rimGeo, creamMat);
  rim.scale.set(0.65, 1, 1.52);
  rim.position.y = 0.29;
  root.add(rim);

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.05, 24), woodMat);
  floor.scale.set(0.56, 1, 1.36);
  floor.position.y = 0.06;
  root.add(floor);

  // Two wooden benches: rear/center for 王柏然 rowing, front for 梁敏嬋 sitting
  const benchGeo = new THREE.BoxGeometry(1, 1, 1);
  for (const [z, w] of [
    [-0.36, 1.12],
    [0.54, 1.02],
  ] as const) {
    const bench = new THREE.Mesh(benchGeo, woodMat);
    bench.scale.set(w, 0.08, 0.3);
    bench.position.set(0, 0.3, z);
    root.add(bench);
  }

  // Twin rowing oars mounted beside 王柏然's bench
  const bladeGeo = new THREE.SphereGeometry(1, 12, 8);
  const oars = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.6, 0.37, -0.26);
    root.add(pivot);
    const shaft = new THREE.Mesh(benchGeo, woodMat);
    shaft.scale.set(1.12, 0.05, 0.05);
    shaft.position.set(side * 0.18, 0, 0);
    pivot.add(shaft);
    const blade = new THREE.Mesh(bladeGeo, hullMat);
    blade.scale.set(0.28, 0.05, 0.12);
    blade.position.set(side * 0.78, 0, 0);
    pivot.add(blade);
    return pivot;
  });

  // Cozy warm bow lantern for romantic night lake rowing
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.56, 8), brassMat);
  post.position.set(0, 0.54, 1.32);
  root.add(post);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), lanternGlowMat);
  lantern.position.set(0, 0.82, 1.36);
  root.add(lantern);

  let oarPhase = 0;
  return {
    root,
    updateOars(dt: number, elapsed: number): number {
      oarPhase += dt * 3.4;
      const pull = Math.sin(oarPhase);
      root.position.y = WATER_SURFACE_Y + Math.sin(elapsed * 2.1 + root.position.x) * 0.028;
      root.rotation.z = Math.sin(elapsed * 1.6) * 0.028;
      root.rotation.x = Math.cos(oarPhase) * 0.015;
      oars.forEach((oar, i) => {
        const side = i ? 1 : -1;
        oar.rotation.y = side * pull * 0.58;
        oar.rotation.z = -side * (0.32 + Math.cos(oarPhase) * 0.22);
      });
      return pull;
    },
  };
}

export interface CoupleDialogueCloudEntry {
  id: string;
  name: string;
  furColor: string;
  shirtColor: string;
  cloud: DialogueCloud;
  visible: boolean;
}

// The 4 same-side adjacent corner seat pairs in the 3.1m × 3.1m balloon basket:
// 0=NW(-,-), 1=NE(+,-), 2=SW(-,+), 3=SE(+,+) (seat 4 is center, not on any side edge)
const ADJACENT_SIDE_SEAT_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], // North side
  [2, 3], // South side
  [0, 2], // West side
  [1, 3], // East side
];

// Local offsets relative to balloonField.center (staying cleanly on walkways/apron, clear of pads)
const FIELD_WANDER_SPOTS: ReadonlyArray<[number, number]> = [
  [0.0, -11.0],
  [-2.1, -10.5],
  [2.1, -10.5],
  [0.0, -5.6],
  [0.0, -0.4],
  [0.0, 5.4],
  [-1.4, -2.4],
  [1.4, 2.4],
  [-10.4, -5.0],
  [10.4, -4.8],
  [-10.2, 5.2],
  [10.3, 5.0],
  [-5.5, 0.2],
  [5.5, 0.2],
];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleFieldGroundY(x: number, z: number): number {
  const terrainY = getTerrainHeight(x, z);
  const apronY = getBalloonFieldFloorHeight(x, z);
  return Number.isFinite(apronY) ? Math.max(terrainY, apronY) : terrainY;
}

/**
 * Manages 梁敏嬋 (Leung Man Sim) and her lively hot air balloon routines with 王柏然:
 * 1. Most of the time, 梁敏嬋 wanders around near the Hot Air Balloon Field looking up at the sky
 *    waiting for a balloon (and grumbling about 王柏然!).
 * 2. Periodically (whenever 王柏然 isn't busy patrolling the plaza), 王柏然 walks over to the
 *    balloon field, gets scolded by 梁敏嬋, and they board a hot air balloon together!
 * 3. While soaring over Rabbit Kingdom in the basket, 梁敏嬋 alternates between enjoying the view
 *    and scolding 王柏然 mid-air, before they land and part ways until the next flight.
 */
export class BalloonCoupleManager {
  public readonly leung: FounderLeungDoll;
  public readonly wang: FounderWangDoll;

  private readonly balloonField: HotAirBalloonFieldController;
  private readonly auroraBeds: readonly AuroraIglooBedData[];
  private readonly isSeatTakenByRabbits: (balloonIndex: number, seatIndex: number) => boolean;
  private readonly onOccupancyChanged: () => void;
  private readonly colliders: CircleCollider[];

  // Per-agent physical state (single source of truth for mount, owner, nav) + Couple/Solo Director!
  public readonly leungAgent: FounderAgent;
  public readonly wangAgent: FounderAgent;
  public readonly director: FounderDirector;

  private setWangOwned(owned: boolean): void {
    this.director.setWangDirectorOwned(owned);
  }

  private setLeungOwned(owned: boolean): void {
    this.director.setLeungDirectorOwned(owned);
  }

  // Romantic couple rowboat on the Big Lake + Open-Top Lamborghini Roadster on the Ring Road!
  private readonly coupleBoat: CoupleBoatRig;
  private readonly nightBoatRoute: THREE.CatmullRomCurve3;
  private nightBoatProgress = 0;
  private nightBoatPull = 0;
  private readonly tmpBoatPos = new THREE.Vector3();
  private readonly tmpBoatTan = new THREE.Vector3();

  private readonly coupleLambo: CozyLamborghini;
  private readonly lamboRoute: THREE.CatmullRomCurve3;
  private lamboProgress = Math.random();
  private lamboParking = false;
  private lamboParkingTimer = 0;
  private lamboParkForPatrol = false;
  private patrolReadyFromLambo = false;
  private readonly tmpLamboPos = new THREE.Vector3();
  private readonly tmpLamboTan = new THREE.Vector3();
  private afternoonBalloonStayTimer = 28 + Math.random() * 14;

  // Smooth walking transition state (never teleporting between activities!)
  private walkDestKind: WalkDestinationKind = 'coupleLambo';
  private walkDestWaypoints: THREE.Vector3[] = [];
  private walkDestBedIndex = 0;
  private walkDestIsNight = false;
  private walkIncludesWang = true;
  private boatDocking = false;

  private phase: BalloonCouplePhase = 'wanderWait';
  private phaseTimer = 0;
  private dateCooldown = 18 + Math.random() * 10;

  // Nighttime & morning routine state:
  // - Night: always starts at the balloon field, then randomly cycles among igloo aurora / lake boating / couple shopping
  // - Morning: completely random from the start among balloon field / lake boating / couple shopping / solo shopping!
  private wasNight = false;
  private wasMorning = false;
  private nightInitialBalloonTimer = 0;
  private morningBalloonStayTimer = 0;
  private nightActivityTimer = 0;
  private nightChatterTimer = 0;
  private lastNightActivity: NightActivityChoice | null = null;
  private lastMorningActivity: MorningActivity | null = null;
  private activeAuroraBedIndex = -1;
  private nightShopSubPhase: 'arriving' | 'browsing' | 'leaving' = 'browsing';
  private readonly wangShopBrowseSpot: THREE.Vector3;
  private readonly wangShopApproachSpot: THREE.Vector3;

  // 梁敏嬋 ground waiting state (locked in the center until 王柏然 arrives, still turning & looking up)
  private wanderTarget = new THREE.Vector3();
  private wanderPauseTimer = 2.4;
  private wanderLineTimer = 4.5 + Math.random() * 3.5;
  private centerLookYaw = Math.PI + BALLOON_FIELD_CENTER.rotY;
  private centerLookTimer = 2.8;
  private nightLookBalloonIndex = -1;
  private nightLookSkyOffset = 0;
  private leungMoveSpeed = 0;
  private wangMoveSpeed = 0;

  // Hand-in-hand walk from Balloon Field to Aurora Glass Igloo after disembark kiss
  private walkToIglooWaypoints: THREE.Vector3[] = [];
  private walkToIglooBedIndex = -1;
  private readonly walkPairAnchor = new THREE.Vector3();
  private walkPairYaw = 0;

  // Scolding / banter / firework romance choreography timers
  private pendingWangReplyTimer = -1;
  private pendingWangReplyText = '';
  private pendingWangReplyFlinch = true;
  private pendingLeungReplyTimer = -1;
  private pendingLeungReplyText = '';
  private scoldAnimTimer = 0;
  private fireworkRomanceTimer = 0;
  private fireworkSweetCooldown = 0;
  private waitNextBalloonLineCooldown = 0;
  private wangArriveSpoke = false;
  private wangArriveStartDist = 0;
  private wangArriveWaypoints: THREE.Vector3[] = [];
  private wangFenceVaultActive = false;
  private wangFenceVaultProgress = 0;
  private readonly wangVaultStartPos = new THREE.Vector3();
  private readonly wangVaultEndPos = new THREE.Vector3();
  private wangVaultYaw = 0;
  private disembarkKissTriggered = false;
  private rideSawFireworks = false;
  private ridePhoneStage: RidePhonePhotoStage = 'waiting';
  private ridePhoneTimer = 0;
  private phoneShutterPending = false;
  private ferrisGreetCooldown = 0;
  private aibaFangirlCooldown = 0;
  private cloudBlowCooldown = 0;
  private ferrisGreetSpeakerToggle = 0;
  private ferrisGreetLookTimer = 0;
  private readonly ferrisGreetTargetPos = new THREE.Vector3();
  private readonly greetedFerrisRabbitNames = new Set<string>();
  private iLoveUHeartEyesTimer = 0;

  // Player "讚佢靚" (compliment her) reaction state
  private complimentReactTimer = 0;
  private complimentCooldown = 0;
  private complimentTargetYaw = 0;
  private complimentReplyTimer = -1;
  private complimentReplyText = '';
  private complimentWangChimeTimer = -1;
  private complimentWangChimeText = '';

  // Player interactive DialogueBox conversation state while 梁敏嬋 is initially waiting at the balloon field
  private leungTalkingToPlayer = false;
  private leungTalkTargetYaw = 0;
  private leungChatWaveTimer = 0;
  private leungChatHeartEyesTimer = 0;
  private leungChatScoldTimer = 0;

  // Morning clothes-shopping routine state (梁敏嬋 is never at the balloon field in the morning!)
  private readonly shopBrowseSpot: THREE.Vector3;
  private readonly shopApproachSpot: THREE.Vector3;
  private morningStateTimer = 0;
  private morningShopLineTimer = 0;
  private morningTryOnSwapTimer = 0;
  private morningTryOnCount = 0;
  private morningDiscountFrenzy = false;
  private morningDiscountTriggered = false;
  private morningShopSubPhase: 'arriving' | 'browsing' | 'leaving' = 'browsing';

  // Shopping kick-skit override when 訓覺兔 says her outfit looks bad
  private shopKickMode: 'none' | 'scold' | 'kick' = 'none';
  private shopKickTargetYaw = 0;
  private shopKickProgress = 0;

  // Balloon riding state
  private targetBalloonIndex = -1;
  private ridingBalloonIndex = -1;
  private leungSeatIndex = -1;
  private wangSeatIndex = -1;
  private rideHasLiftedOff = false;
  private rideChatterTimer = 0;
  private rideAscendDelay = 0;
  private leungBoarded = false;
  private wangBoarded = false;
  private boardHopTimer = 0;
  private readonly leungBoardStartPos = new THREE.Vector3();
  private readonly wangBoardStartPos = new THREE.Vector3();
  private leungBoardStartYaw = 0;
  private wangBoardStartYaw = 0;
  private disembarkHopTimer = 0;
  private readonly leungDisembarkStartPos = new THREE.Vector3();
  private readonly wangDisembarkStartPos = new THREE.Vector3();
  private readonly leungDisembarkEndPos = new THREE.Vector3();
  private readonly wangDisembarkEndPos = new THREE.Vector3();
  private leungDisembarkStartYaw = 0;
  private wangDisembarkStartYaw = 0;

  private readonly tmpSeatPos = new THREE.Vector3();
  private readonly tmpBasketPos = new THREE.Vector3();
  private readonly tmpSeatQuat = new THREE.Quaternion();
  private readonly tmpSeatEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  constructor(
    parent: THREE.Object3D,
    balloonField: HotAirBalloonFieldController,
    auroraBeds: readonly AuroraIglooBedData[],
    isSeatTakenByRabbits: (balloonIndex: number, seatIndex: number) => boolean,
    onOccupancyChanged: () => void,
    initialTimeOfDay: TimeOfDay = 'afternoon',
    sharedLambo?: CozyLamborghini,
    colliders: CircleCollider[] = []
  ) {
    this.balloonField = balloonField;
    this.auroraBeds = auroraBeds;
    this.isSeatTakenByRabbits = isSeatTakenByRabbits;
    this.onOccupancyChanged = onOccupancyChanged;
    this.colliders = colliders;

    const browseSpots = getClothingStallBrowseSpots();
    // Place 梁敏嬋 right in front-center of the boutique so advisor bunnies can stand beside her!
    this.shopBrowseSpot =
      browseSpots[1]?.clone() ??
      new THREE.Vector3(CLOTHING_STALL.x + 0.6, getTerrainHeight(CLOTHING_STALL.x + 0.6, CLOTHING_STALL.z - 3.3), CLOTHING_STALL.z - 3.3);
    const appX = CLOTHING_STALL.x - 6.2;
    const appZ = CLOTHING_STALL.z - 6.5;
    this.shopApproachSpot = new THREE.Vector3(appX, getTerrainHeight(appX, appZ), appZ);

    // 王柏然 stands right next to 梁敏嬋 when they shop together at night!
    const wangBrowseX = this.shopBrowseSpot.x - 1.35;
    const wangBrowseZ = this.shopBrowseSpot.z - 0.35;
    this.wangShopBrowseSpot = new THREE.Vector3(
      wangBrowseX,
      getTerrainHeight(wangBrowseX, wangBrowseZ),
      wangBrowseZ
    );
    const wangAppX = appX - 1.25;
    const wangAppZ = appZ - 0.65;
    this.wangShopApproachSpot = new THREE.Vector3(
      wangAppX,
      getTerrainHeight(wangAppX, wangAppZ),
      wangAppZ
    );

    // Build romantic 2-seater couple rowboat & scenic closed Big Lake loop
    this.coupleBoat = createCoupleBoat();
    this.coupleBoat.root.visible = false;
    parent.add(this.coupleBoat.root);

    const lakePts: THREE.Vector3[] = [];
    const loopSteps = 10;
    for (let i = 0; i < loopSteps; i++) {
      const ang = (i / loopSteps) * Math.PI * 2;
      const rx = 7.4 + Math.sin(ang * 2) * 0.9;
      const rz = 4.6 + Math.cos(ang * 2) * 0.6;
      lakePts.push(
        new THREE.Vector3(
          BIG_LAKE_CENTER.x + Math.cos(ang) * rx,
          WATER_SURFACE_Y,
          BIG_LAKE_CENTER.z + Math.sin(ang) * rz
        )
      );
    }
    this.nightBoatRoute = new THREE.CatmullRomCurve3(lakePts, true, 'centripetal');

    // Reuse the existing village Lamborghini Roadster (never spawn a duplicate!)
    if (sharedLambo) {
      this.coupleLambo = sharedLambo;
    } else {
      this.coupleLambo = new CozyLamborghini(0, 0, 0);
      parent.add(this.coupleLambo.root);
    }

    const lamboPts: THREE.Vector3[] = [];
    const lamboSteps = 24;
    for (let i = 0; i < lamboSteps; i++) {
      const theta = (i / lamboSteps) * Math.PI * 2;
      const pt = sampleRingRoadPoint(theta, -1.35);
      lamboPts.push(new THREE.Vector3(pt.x, getTerrainHeight(pt.x, pt.z), pt.z));
    }
    this.lamboRoute = new THREE.CatmullRomCurve3(lamboPts, true, 'centripetal');

    const homeSpot = AURORA_IGLOO_SPOTS[0];
    const homeSin = homeSpot ? Math.sin(homeSpot.rotY) : -1;
    const homeCos = homeSpot ? Math.cos(homeSpot.rotY) : 0;
    const homeDoorX = homeSpot ? homeSpot.x + 5.2 * homeSin : 78.0;
    const homeDoorZ = homeSpot ? homeSpot.z + 5.2 * homeCos : 30.2;
    const homeYaw = homeSpot ? homeSpot.rotY : -Math.PI / 2;

    this.leung = new FounderLeungDoll();
    this.leung.dialogueCloud.setAutoChatter(false);
    const leungHomeX = homeDoorX + homeCos * 0.55;
    const leungHomeZ = homeDoorZ - homeSin * 0.55;
    this.leung.root.position.set(
      leungHomeX,
      sampleFieldGroundY(leungHomeX, leungHomeZ),
      leungHomeZ
    );
    this.leung.root.rotation.y = homeYaw;
    parent.add(this.leung.root);

    this.wang = new FounderWangDoll();
    this.wang.dialogueCloud.setAutoChatter(false);
    const wangHomeX = homeDoorX - homeCos * 0.55;
    const wangHomeZ = homeDoorZ + homeSin * 0.55;
    this.wang.root.position.set(
      wangHomeX,
      sampleFieldGroundY(wangHomeX, wangHomeZ),
      wangHomeZ
    );
    this.wang.root.rotation.y = homeYaw;
    this.wang.root.visible = true;
    parent.add(this.wang.root);

    this.leungAgent = new FounderAgent('leung', this.leung.root);
    this.wangAgent = new FounderAgent('wang', this.wang.root);
    this.director = new FounderDirector(this.wangAgent, this.leungAgent);

    this.pickNextWanderTarget();

    this.wasNight = initialTimeOfDay === 'night';
    this.wasMorning = initialTimeOfDay === 'morning';
    // Both 王柏然 & 梁敏嬋 start at their Aurora Glass Igloo!
    if (initialTimeOfDay === 'night' && this.auroraBeds.length > 0) {
      this.director.setMode('couple');
      this.phase = 'nightIgloo';
      this.phaseTimer = 0;
      this.lastNightActivity = 'nightIgloo';
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.activeAuroraBedIndex = 0;
      this.placeCoupleInAuroraIgloo(0);
      this.nightActivityTimer = 38 + Math.random() * 12;
      this.nightChatterTimer = 2.0;
    } else if (initialTimeOfDay === 'morning') {
      this.enterRandomMorningActivity(false, false);
    } else if (initialTimeOfDay === 'night') {
      this.enterRandomNightActivity(-1, false, false);
    } else {
      // Afternoon: depart smoothly from the Glass Igloo to their first daytime activity
      this.enterWeightedDayActivity(false, false);
    }
  }

  /** Picks a random outfit sold in the boutique (different from her current try-on outfit). */
  private pickRandomBoutiqueOutfit(excludeId: string | null): string {
    if (BOUTIQUE_OUTFIT_IDS.length === 0) return '';
    let picked = pickRandom(BOUTIQUE_OUTFIT_IDS);
    if (picked === excludeId && BOUTIQUE_OUTFIT_IDS.length > 1) {
      picked =
        BOUTIQUE_OUTFIT_IDS[
          (BOUTIQUE_OUTFIT_IDS.indexOf(picked) + 1) % BOUTIQUE_OUTFIT_IDS.length
        ];
    }
    return picked;
  }

  private resetMorningTryOnVisuals(): void {
    this.leung.setHeartEyes(false);
    this.leung.setTryOnOutfit(null);
    this.morningDiscountFrenzy = false;
    this.morningDiscountTriggered = false;
    this.morningTryOnCount = 0;
    this.morningTryOnSwapTimer = 0;
  }

  private swapLeungToRandomOutfit(useFrenzyLine = false): void {
    const picked = this.pickRandomBoutiqueOutfit(this.leung.getTryOnOutfitId());
    if (!picked) return;
    this.leung.setTryOnOutfit(picked);
    this.morningTryOnCount++;
    const tr = t().founderLeung;
    const pool = useFrenzyLine ? tr.morningDiscountFrenzyLines : tr.morningTryOnLines;
    const line = pickRandom(pool).replace('{name}', getItemName(picked, getLocale()));
    this.leung.dialogueCloud.showTemporaryLine(line, useFrenzyLine ? 3.2 : 3.8);
  }

  /**
   * Called when the clothing stall seller shouts a "buy 1 get 1 free" / discount promo!
   * 梁敏嬋 immediately gets sparkling heart-eyes (心心眼) and rapidly tries on outfit after outfit!
   */
  public triggerMorningDiscountFrenzy(): void {
    if (!this.isLeungShopping() || this.morningDiscountTriggered) return;
    this.morningDiscountTriggered = true;
    this.morningDiscountFrenzy = true;
    this.leung.setHeartEyes(true);
    // Give her plenty of enthusiastic non-stop trying-on time!
    if (this.phase === 'morningShopping') {
      this.morningStateTimer = Math.max(this.morningStateTimer, 12.5 + Math.random() * 4.5);
    } else if (this.phase === 'nightShopping') {
      this.nightActivityTimer = Math.max(this.nightActivityTimer, 12.5 + Math.random() * 4.5);
    }
    this.swapLeungToRandomOutfit(true);
    this.morningTryOnSwapTimer = 1.65;
  }

  public hasTriggeredMorningDiscount(): boolean {
    return this.morningDiscountTriggered;
  }

  /**
   * Called if the clothing seller interacting with 梁敏嬋 actually walks away
   * (e.g. because the player switched perspective to that seller and moved off).
   * 梁敏嬋 snaps out of heart-eyes mode, admits she doesn't quite have enough money, and wraps up!
   */
  public onMorningSellerWalkedAway(): void {
    if (!this.isLeungShopping()) return;
    this.resetMorningTryOnVisuals();
    const tr = t().founderLeung;
    this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.morningNotEnoughMoneyLines), 4.4);
    if (this.phase === 'morningShopping') {
      this.morningShopSubPhase = 'leaving';
    } else if (this.phase === 'nightShopping') {
      this.nightShopSubPhase = 'leaving';
    }
  }

  /** True when 梁敏嬋 is currently standing in front of the boutique shopping for clothes (morning or night). */
  public isLeungShopping(): boolean {
    if (!this.leung.root.visible) return false;
    return (
      (this.phase === 'morningShopping' && this.morningShopSubPhase === 'browsing') ||
      (this.phase === 'nightShopping' && this.nightShopSubPhase === 'browsing')
    );
  }

  /** Keeps 梁敏嬋 browsing at the boutique for at least `minSeconds` (used while 訓覺兔 walks up to critique her). */
  public padShoppingTimer(minSeconds: number): void {
    if (this.phase === 'morningShopping' && this.morningShopSubPhase === 'browsing') {
      this.morningStateTimer = Math.max(this.morningStateTimer, minSeconds);
    } else if (this.phase === 'nightShopping' && this.nightShopSubPhase === 'browsing') {
      this.nightActivityTimer = Math.max(this.nightActivityTimer, minSeconds);
    }
  }

  /** Turns 梁敏嬋 furiously toward 訓覺兔 after he says her clothes don't look good. */
  public startShopKickScold(targetPos: THREE.Vector3): void {
    if (!this.isLeungShopping()) return;
    this.shopKickMode = 'scold';
    this.shopKickProgress = 0;
    this.shopKickTargetYaw = Math.atan2(
      targetPos.x - this.leung.root.position.x,
      targetPos.z - this.leung.root.position.z
    );
    this.padShoppingTimer(8.5);
    this.morningShopLineTimer = Math.max(this.morningShopLineTimer, 7.5);
    this.nightChatterTimer = Math.max(this.nightChatterTimer, 7.5);
    this.morningTryOnSwapTimer = Math.max(this.morningTryOnSwapTimer, 5.0);
    this.leung.triggerScoldBurst();
    const lines = t().founderLeung.shopKickScoldLines;
    if (lines.length > 0) {
      this.leung.dialogueCloud.showTemporaryLine(pickRandom(lines), 3.6);
    }
    if (this.phase === 'nightShopping' && this.wang.root.visible) {
      const wangLines = t().founderLeung.shopKickWangLines;
      if (wangLines.length > 0) {
        this.pendingWangReplyTimer = 0.75;
        this.pendingWangReplyText = pickRandom(wangLines);
        this.pendingWangReplyFlinch = true;
      }
    }
  }

  /** Starts 梁敏嬋's high one-legged kick swing to launch 訓覺兔 into the sky. */
  public startShopKickSwing(targetPos: THREE.Vector3): void {
    if (!this.isLeungShopping()) return;
    this.shopKickMode = 'kick';
    this.shopKickProgress = 0;
    this.shopKickTargetYaw = Math.atan2(
      targetPos.x - this.leung.root.position.x,
      targetPos.z - this.leung.root.position.z
    );
    this.leung.triggerScoldBurst();
  }

  public setShopKickProgress(progress: number): void {
    this.shopKickProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public endShopKick(): void {
    this.shopKickMode = 'none';
    this.shopKickProgress = 0;
  }

  /** Backwards-compatible alias for checking whether 梁敏嬋 is browsing at the boutique. */
  public isLeungMorningShopping(): boolean {
    return this.isLeungShopping();
  }

  /** True when 梁敏嬋 & 王柏然 are lying together in an Aurora Glass Igloo releasing/watching the Northern Lights! */
  public isCoupleInAuroraIgloo(): boolean {
    return this.phase === 'nightIgloo' && this.leung.root.visible && this.wang.root.visible;
  }

  /** True whenever 王柏然 is currently controlled by BalloonCoupleManager outdoors. */
  public isWangActive(): boolean {
    return this.director.isWangOwnedByDirector();
  }

  /** True whenever 梁敏嬋 is currently controlled by BalloonCoupleManager outdoors. */
  public isLeungActive(): boolean {
    return this.director.isLeungOwnedByDirector();
  }

  /**
   * True only during active, non-interruptible sequences (mid-air balloon, mid-lake boat,
   * inside glass igloo, boarding/scolding, or chatting with player).
   */
  public isBusyForPatrol(): boolean {
    if (!this.director.canYieldToExternalPatrol()) return true;
    return (
      this.phase === 'wangArrive' ||
      this.phase === 'groundScold' ||
      this.phase === 'walkToBalloon' ||
      this.phase === 'boardingBalloon' ||
      this.phase === 'riding' ||
      this.phase === 'disembarkingBalloon' ||
      this.phase === 'disembark' ||
      this.phase === 'walkToIgloo' ||
      this.phase === 'wangLeave' ||
      this.phase === 'nightBoating' ||
      this.phase === 'nightIgloo' ||
      this.leungTalkingToPlayer
    );
  }

  /** True whenever 王柏然 / 梁敏嬋 are actively driving the village Lamborghini. */
  public isCoupleDrivingLambo(): boolean {
    return this.wangAgent.isInLambo() || this.leungAgent.isInLambo();
  }

  /**
   * Asks 王柏然 to drive the Lamborghini to the village entrance (diagonally opposite 256 Residence)
   * and park it there before starting FounderPatrolEvent!
   * Returns true if they are currently driving the Lambo and will park at the entrance first.
   */
  public requestParkLamboForPatrol(): boolean {
    if (!this.wangAgent.isInLambo() || this.phase !== 'coupleLambo') return false;
    if (!this.lamboParking) {
      this.lamboParking = true;
      this.lamboParkingTimer = 0;
    }
    this.lamboParkForPatrol = true;
    return true;
  }

  /** Returns true once on the frame they finish parking at the village entrance for patrol! */
  public consumePatrolReadyFromLambo(): boolean {
    if (!this.patrolReadyFromLambo) return false;
    this.patrolReadyFromLambo = false;
    return true;
  }

  /** Cleanly yields both 王柏然 & 梁敏嬋 to FounderPatrolEvent via FounderDirector (per-agent dismount, zero teleporting!). */
  public yieldToPatrol(): void {
    this.clearPendingReply();
    this.resetMorningTryOnVisuals();
    this.coupleBoat.root.visible = false;
    this.lamboParking = false;
    this.lamboParkForPatrol = false;
    this.patrolReadyFromLambo = false;
    this.boatDocking = false;
    this.director.yieldToExternalPatrol(this.coupleLambo);
  }

  /** Immediately resumes their always-present routine after FounderPatrolEvent finishes! */
  public resumeAfterPatrol(
    isNight: boolean,
    isMorning: boolean,
    playerAuroraBedIndex = -1
  ): void {
    this.director.resumeFromExternalPatrol();
    if (isNight) {
      this.enterRandomNightActivity(playerAuroraBedIndex, false);
    } else if (isMorning) {
      this.enterRandomMorningActivity(false, false);
    } else {
      this.enterWeightedDayActivity(false, false);
    }
  }

  public getPhase(): BalloonCouplePhase {
    return this.phase;
  }

  /** Returns the balloon index the couple is currently riding, or -1 if not riding. */
  public getRidingBalloonIndex(): number {
    return this.phase === 'riding' ||
      this.phase === 'boardingBalloon' ||
      this.phase === 'disembarkingBalloon'
      ? this.ridingBalloonIndex
      : -1;
  }

  /**
   * Called when a rabbit riding the Ferris wheel waves at 王柏然 & 梁敏嬋's passing hot air balloon,
   * or when L auto-view tracks a Ferris wheel pod.
   * 王柏然 & 梁敏嬋 cheerfully greet that rabbit by name!
   */
  public greetFerrisRabbit(
    rabbitName: string,
    force = false,
    targetWorldPos?: THREE.Vector3
  ): boolean {
    if (this.phase !== 'riding' || !this.leung.root.visible || !this.wang.root.visible) {
      return false;
    }
    if (!force && (this.ferrisGreetCooldown > 0 || this.greetedFerrisRabbitNames.has(rabbitName))) {
      return false;
    }
    this.greetedFerrisRabbitNames.add(rabbitName);
    this.ferrisGreetCooldown = 3.2;
    if (targetWorldPos) {
      this.ferrisGreetTargetPos.copy(targetWorldPos);
      this.ferrisGreetLookTimer = 4.0;
    }
    this.scoldAnimTimer = 0;
    this.clearPendingReply();
    this.rideChatterTimer = Math.max(this.rideChatterTimer, 5.2);

    const isEn = getLocale() === 'en';
    const leungLines = isEn
      ? [
          `Oh! It's ${rabbitName}!! Hiii~ 👋🎡✨`,
          `Hey ${rabbitName}! Look at us up in the balloon! 👋🎈`,
          `${rabbitName}!! Wave wave~ the Ferris wheel looks so pretty! 👋✨`,
        ]
      : [
          `咦！係${rabbitName}呀！！哈囉～👋🎡✨`,
          `喂～${rabbitName}！我哋喺熱氣球度呀～揮手！👋🎈`,
          `${rabbitName}！喺摩天輪上面玩得開心啲呀～👋✨`,
        ];
    const wangLines = isEn
      ? [
          `Hey ${rabbitName}! Enjoy the Ferris wheel view! 👋🎡`,
          `Hiii ${rabbitName}!! Waving from the balloon! 👋🎈✨`,
          `Whoa, ${rabbitName} is up there too! Hello~ 👋✨`,
        ]
      : [
          `哈囉${rabbitName}！喺摩天輪上面睇夜景呀？👋🎡`,
          `喂～${rabbitName}！！我哋喺熱氣球同你打招呼呀～👋🎈`,
          `嘩係${rabbitName}呀！揮手揮手～👋✨`,
        ];

    const speaker = this.ferrisGreetSpeakerToggle++ % 2;
    if (speaker === 0) {
      this.leung.dialogueCloud.showTemporaryLine(pickRandom(leungLines), 3.6);
      this.pendingWangReplyTimer = 1.5;
      this.pendingWangReplyText = pickRandom(wangLines);
      this.pendingWangReplyFlinch = false;
    } else {
      this.wang.dialogueCloud.showTemporaryLine(pickRandom(wangLines), 3.6);
      this.pendingLeungReplyTimer = 1.5;
      this.pendingLeungReplyText = pickRandom(leungLines);
    }
    return true;
  }

  /** Returns true once when 王柏然 snaps a phone photo/selfie on the balloon, so main.ts can play shutter SFX. */
  public consumePhoneShutterSfx(): boolean {
    if (!this.phoneShutterPending) return false;
    this.phoneShutterPending = false;
    return true;
  }

  private isRidePhoneSequenceActive(): boolean {
    return (
      this.ridePhoneStage !== 'waiting' &&
      this.ridePhoneStage !== 'done'
    );
  }

  /**
   * Called when the couple's hot air balloon comedically blows & spins a passing cloud aside!
   * 王柏然 & 梁敏嬋 exchange a funny reaction without interrupting greetings, fireworks, or scolding.
   */
  public reactToCloudBlown(): boolean {
    if (
      this.phase !== 'riding' ||
      !this.leung.root.visible ||
      !this.wang.root.visible ||
      this.cloudBlowCooldown > 0 ||
      this.ferrisGreetLookTimer > 0 ||
      this.fireworkRomanceTimer > 0 ||
      this.scoldAnimTimer > 0 ||
      this.isRidePhoneSequenceActive() ||
      this.pendingWangReplyTimer > 0 ||
      this.pendingLeungReplyTimer > 0 ||
      this.leung.dialogueCloud.isVisiblyShowing() ||
      this.wang.dialogueCloud.isVisiblyShowing()
    ) {
      return false;
    }
    const pairs = t().founderLeung.cloudBlowPairs;
    if (!pairs || pairs.length === 0) return false;
    const pair = pickRandom(pairs);
    this.cloudBlowCooldown = 11.5 + Math.random() * 5.0;
    this.rideChatterTimer = Math.max(this.rideChatterTimer, 6.2);
    this.leung.dialogueCloud.showTemporaryLine(pair.leung, 3.8);
    this.pendingWangReplyTimer = 1.9;
    this.pendingWangReplyText = pair.wang;
    this.pendingWangReplyFlinch = false;
    return true;
  }

  /**
   * Called on the frame the grand finale "I ❤️ U" firework bursts in the night sky!
   * 梁敏嬋 blushes and says it's super cheesy, yet she secretly loves it!
   */
  public reactToILoveUFirework(): void {
    if (!this.leung.root.visible) return;
    this.clearPendingReply();
    this.scoldAnimTimer = 0;
    if (this.phase === 'riding') {
      this.rideSawFireworks = true;
    }
    this.fireworkRomanceTimer = 5.6;
    this.fireworkSweetCooldown = 7.5;
    this.rideChatterTimer = Math.max(this.rideChatterTimer, 7.8);
    this.leung.setHeartEyes(true);
    this.iLoveUHeartEyesTimer = 5.6;

    const isEn = getLocale() === 'en';
    const lines = isEn
      ? [
          'Ugh, so cheesy… but I love it! 🥰❤️✨',
          'I ❤️ U in the sky?! So cheesy… yet I really love it! 🥰🎆',
        ]
      : [
          '好肉麻呀… 但係我好喜歡！🥰❤️✨',
          '竟然放 I ❤️ U 煙花… 好肉麻呀但係我好喜歡！🥰🎆',
        ];
    this.leung.dialogueCloud.showTemporaryLine(pickRandom(lines), 4.8);
  }

  /**
   * Called on the frame a special shaped firework bursts in the night sky!
   * 梁敏嬋 reacts with playful random lines matching the firework shape.
   */
  public reactToShapedFirework(shape: ShapedFireworkPattern): void {
    if (!this.leung.root.visible) return;
    this.clearPendingReply();
    this.scoldAnimTimer = 0;
    if (this.phase === 'riding') {
      this.rideSawFireworks = true;
    }
    this.fireworkRomanceTimer = 4.2;
    this.fireworkSweetCooldown = Math.max(this.fireworkSweetCooldown, 4.5);
    this.rideChatterTimer = Math.max(this.rideChatterTimer, 5.2);

    const isEn = getLocale() === 'en';
    let lines: string[];
    if (shape === 'money') {
      lines = isEn
        ? [
            'So cheesy and tacky, yet I love it—love you to bits! 🤑💖💰',
            'A giant $ firework?! Totally tacky, totally my vibe, love you! 😆💰❤️',
            'Hahaha so flashy and extra—and I secretly adore it! 🤑✨',
            'Dollar signs in the sky?! Super cheesy, yet I love it! 💸🥰',
          ]
        : [
            '好屎燴但我鐘意，愛死你！🤑💖💰',
            '放個 $ 字煙花咁屎燴，不過我好鐘意，愛死你啦！😆💰❤️',
            '哈哈哈好土豪好屎燴呀！但我真係好鐘意，愛死你！🤑✨',
            '滿天都係 $ 符號～ 雖然好屎燴，但我受落，愛死你！💸🥰',
            '咁俗氣咁屎燴嘅 $ 煙花… 偏偏最啱我心水，愛死你！💰💕',
          ];
    } else if (shape === 'zzz') {
      lines = isEn
        ? [
            'Sleepy Bunny helped make the fireworks—that Zzz is definitely his doing! 😴🎆',
            'A Zzz in the sky?! Sleepy Bunny had a paw in these fireworks for sure! 😂💤',
            'Who puts Zzz in a firework show?! Definitely Sleepy Bunny’s handiwork! 😴✨',
            'Even the fireworks look sleepy—100% Sleepy Bunny’s mischief! 🤣💤',
          ]
        : [
            '訓覺兔有份整煙花，實係佢嘅好事！😴🎆',
            '天空出現 Zzz？！訓覺兔有份整煙花，實係佢嘅好事啦！😂💤',
            '邊個連放煙花都要放 Zzz 呀～ 一定係訓覺兔嘅傑作！😴✨',
            '睇個 Zzz 字就知，訓覺兔肯定有份整煙花，實係佢搞鬼！🤣💤',
            '連煙花都恰眼瞓出 Zzz～ 訓覺兔有份整，實走唔甩係佢嘅好事！😴🎆',
          ];
    } else if (shape === 'carrot') {
      lines = isEn
        ? [
            'Hahaha a giant glowing carrot firework—so Rabbit Kingdom!! 🥕🎆',
            'Look at that bright orange carrot in the night sky—adorable! 🥕✨',
          ]
        : [
            '哈哈哈竟然係巨型紅蘿蔔煙花！超有兔仔王國特色呀！🥕🎆',
            '柏然快睇，天空開咗條發光紅蘿蔔呀，好可愛！🥕✨💕',
          ];
    } else if (shape === 'star') {
      lines = isEn
        ? [
            'A giant golden shooting star burst—quick, make a wish with me! ⭐✨',
            'Whoa, that sparkling golden star firework is dazzling!! ⭐💛',
          ]
        : [
            '嘩～好大粒閃令令金星星煙花呀，柏然快啲一齊許願！⭐✨',
            '呢個五角星煙花閃到好似真係有流星飛過咁靚！⭐💛',
          ];
    } else if (shape === 'crown') {
      lines = isEn
        ? [
            'A golden royal crown firework—fitting for the Queen of Rabbit Kingdom! 👑✨',
            'Ooh a sparkling crown in the sky! Pak Yin, you definitely know how to spoil me~ 👑💖',
          ]
        : [
            '哇！係發光金皇冠煙花呀，好似專登加冕俾我咁喎～ 👑✨',
            '鑲晒彩寶石嘅皇冠煙花！王柏然今次真係識做啦～ 👑💖',
          ];
    } else if (shape === 'crescent') {
      lines = isEn
        ? [
            'A glowing crescent moon and stars—so dreamy and romantic!! 🌙✨',
            'Look how pretty that golden crescent moon firework is against the night sky~ 🌙💕',
          ]
        : [
            '嘩！係彎彎金月亮配閃星星煙花呀，夢幻到好似童話咁！🌙✨',
            '喺熱氣球睇月亮星星煙花，浪漫到唔捨得移開視線～ 🌙💕',
          ];
    } else if (shape === 'butterfly') {
      lines = isEn
        ? [
            'A shimmering pastel butterfly fluttering across the night sky!! 🦋✨',
            'Whoa, that lavender-pink butterfly firework is gorgeous! 🦋💖',
          ]
        : [
            '哇！係粉紫色大蝴蝶煙花呀，好似喺夜空展翅飛緊咁靚！🦋✨',
            '好仙氣嘅蝴蝶煙花呀柏然！呢個造型我俾一百分！🦋💖',
          ];
    } else if (shape === 'flower') {
      lines = isEn
        ? [
            'A blooming sakura blossom right in front of our balloon!! 🌸✨',
            'Pink flower fireworks in the starry sky—way too pretty! 🌸💖',
          ]
        : [
            '嘩！粉紅色櫻花煙花喺我哋面前綻放呀，靚到心心眼！🌸✨',
            '天空開咗朵超巨型花花煙花！浪漫到不得了～ 🌸💖',
          ];
    } else if (shape === 'smiley') {
      lines = isEn
        ? [
            'Haha a big glowing smiley face in the sky—now I can’t stop smiling too! 😊🎆',
            'Look at that cheerful smiley firework, it’s totally contagious! 😊✨',
          ]
        : [
            '哈哈！天空出現個大笑哈哈煙花，睇到個人即刻開心晒！😊🎆',
            '個笑哈哈煙花仲有紅卜卜腮紅，得意到我都跟住笑埋一份！😊✨',
          ];
    } else {
      lines = isEn
        ? [
            'Whoa! A bunny-shaped firework—it’s SO cute!! 🐰✨💖',
            'Quick, look! A giant glowing bunny in the sky—adorable! 🐰🎆🥰',
            'That bunny firework is way too cute! Peak Rabbit Kingdom magic! 🐰💕✨',
            'Aww, look at those little glowing bunny ears in the night sky! 🐰🌟',
          ]
        : [
            '嘩！係兔兔型煙花呀，好得意呀！！🐰✨💖',
            '快啲睇！天空開咗隻大兔兔呀，得意到犯規！🐰🎆🥰',
            '兔兔煙花好萌呀！成個兔仔王國最靚係呢下！🐰💕✨',
            '哇～ 兩隻長長兔耳仔嘅煙花，好可愛好想要！🐰🌟',
            '兔兔型煙花呀！柏然你快啲睇，得意死我啦！🐰💖🎆',
          ];
    }

    this.leung.dialogueCloud.showTemporaryLine(pickRandom(lines), 4.0);
  }

  /**
   * Returns 梁敏嬋's world position whenever she is visible standing on the ground,
   * so the player can approach her and show the "讚佢靚" compliment option.
   */
  public getLeungGroundPosition(): THREE.Vector3 | null {
    if (
      !this.leung.root.visible ||
      this.phase === 'riding' ||
      this.phase === 'boardingBalloon' ||
      this.phase === 'disembarkingBalloon' ||
      this.phase === 'morningAway' ||
      this.phase === 'nightBoating' ||
      this.phase === 'nightIgloo'
    ) {
      return null;
    }
    return this.leung.root.position;
  }

  /** True when 梁敏嬋 is initially standing at the Hot Air Balloon Field waiting for 王柏然. */
  public isLeungWaitingAtBalloonField(): boolean {
    return this.leung.root.visible && this.phase === 'wanderWait';
  }

  /** True while the player is actively chatting with 梁敏嬋 in DialogueBox at the balloon field. */
  public isLeungTalkingToPlayer(): boolean {
    return this.leungTalkingToPlayer && this.isLeungWaitingAtBalloonField();
  }

  /** Pauses or resumes 梁敏嬋's balloon-field waiting routine while the player chats with her. */
  public setLeungTalkingToPlayer(talking: boolean, playerPos?: THREE.Vector3): void {
    this.leungTalkingToPlayer = talking && this.isLeungWaitingAtBalloonField();
    if (this.leungTalkingToPlayer) {
      if (playerPos) {
        this.leungTalkTargetYaw = Math.atan2(
          playerPos.x - this.leung.root.position.x,
          playerPos.z - this.leung.root.position.z
        );
      }
      this.leung.dialogueCloud.hideImmediately(0.4);
    } else {
      this.leungChatWaveTimer = 0;
      this.leungChatHeartEyesTimer = 0;
      this.leungChatScoldTimer = 0;
      if (
        this.complimentReactTimer <= 0 &&
        this.iLoveUHeartEyesTimer <= 0 &&
        !this.morningDiscountFrenzy
      ) {
        this.leung.setHeartEyes(false);
      }
    }
  }

  /** Triggers a lively 3D reaction from 梁敏嬋 during an interactive DialogueBox chat. */
  public reactToLeungPlayerChat(
    reaction: 'happy' | 'blush' | 'scold' = 'happy',
    playerPos?: THREE.Vector3
  ): void {
    if (!this.isLeungWaitingAtBalloonField()) return;
    if (playerPos) {
      this.leungTalkTargetYaw = Math.atan2(
        playerPos.x - this.leung.root.position.x,
        playerPos.z - this.leung.root.position.z
      );
    }
    if (reaction === 'blush') {
      this.leungChatScoldTimer = 0;
      this.leungChatHeartEyesTimer = 3.2;
      this.leungChatWaveTimer = 1.6;
      this.leung.setHeartEyes(true);
    } else if (reaction === 'scold') {
      this.leungChatHeartEyesTimer = 0;
      this.leungChatWaveTimer = 0;
      this.leungChatScoldTimer = 2.0;
      if (
        this.complimentReactTimer <= 0 &&
        this.iLoveUHeartEyesTimer <= 0 &&
        !this.morningDiscountFrenzy
      ) {
        this.leung.setHeartEyes(false);
      }
      this.leung.triggerScoldBurst();
    } else {
      this.leungChatScoldTimer = 0;
      this.leungChatWaveTimer = 1.4;
    }
  }

  /**
   * 梁敏嬋 is 相葉雅兔's ONLY fan in all of Rabbit Kingdom!
   * When she spots him nearby outdoors, she gets sparkling heart-eyes & waves excitedly,
   * 相葉雅兔 replies smugly, and if 王柏然 is nearby he gets hilariously jealous.
   */
  public reactToAibaNearby(
    aibaPos: THREE.Vector3,
    showAibaLine: (line: string, duration: number) => void,
    dt: number
  ): void {
    if (this.aibaFangirlCooldown > 0) {
      this.aibaFangirlCooldown = Math.max(0, this.aibaFangirlCooldown - dt);
      return;
    }
    if (
      !this.leung.root.visible ||
      this.leungTalkingToPlayer ||
      this.phase === 'riding' ||
      this.phase === 'nightBoating' ||
      this.phase === 'coupleLambo'
    ) {
      return;
    }
    const dist = this.leung.root.position.distanceTo(aibaPos);
    if (dist > 7.5) return;

    const pairs = t().leungAibaFanPairs;
    if (!pairs || pairs.length === 0) return;
    const [leungLine, aibaLine, wangLine] = pairs[Math.floor(Math.random() * pairs.length)];

    this.aibaFangirlCooldown = 24 + Math.random() * 10;
    this.leungChatScoldTimer = 0;
    this.leungChatHeartEyesTimer = 4.6;
    this.leungChatWaveTimer = 2.6;
    this.leung.setHeartEyes(true);
    this.leung.dialogueCloud.showTemporaryLine(leungLine, 4.5);
    showAibaLine(aibaLine, 4.5);

    if (
      this.wang.root.visible &&
      this.wang.root.position.distanceTo(this.leung.root.position) < 11
    ) {
      this.pendingWangReplyText = wangLine;
      this.pendingWangReplyTimer = 1.6;
      this.pendingWangReplyFlinch = true;
    }
  }

  /**
   * Triggered when the player rabbit chooses "讚佢靚" near 梁敏嬋!
   * She turns to face the player, gets sparkling heart-eyes, waves happily, and replies sweetly
   * (and if 王柏然 is standing right next to her, he chimes in proudly!).
   */
  public reactToPlayerCompliment(playerPos: THREE.Vector3): boolean {
    if (!this.getLeungGroundPosition() || this.complimentCooldown > 0) {
      return false;
    }
    const tr = t().founderLeung;
    this.complimentCooldown = 2.0;
    this.complimentReactTimer = 4.2;
    this.scoldAnimTimer = 0;
    this.complimentTargetYaw = Math.atan2(
      playerPos.x - this.leung.root.position.x,
      playerPos.z - this.leung.root.position.z
    );
    this.leung.setHeartEyes(true);
    this.complimentReplyTimer = 0.55;
    this.complimentReplyText = pickRandom(tr.complimentReplyLines);

    if (
      this.wang.root.visible &&
      this.phase !== 'riding' &&
      this.wang.root.position.distanceTo(this.leung.root.position) < 8.5
    ) {
      this.complimentWangChimeTimer = 2.3;
      this.complimentWangChimeText = pickRandom(tr.complimentWangChimeLines);
    } else {
      this.complimentWangChimeTimer = -1;
      this.complimentWangChimeText = '';
    }
    return true;
  }

  /** True if 梁敏嬋 or 王柏然 currently occupies the given balloon seat. */
  public isSeatReserved(balloonIndex: number, seatIndex: number): boolean {
    if (this.ridingBalloonIndex !== balloonIndex) return false;
    return seatIndex === this.leungSeatIndex || seatIndex === this.wangSeatIndex;
  }

  /** Number of couple riders (0 or 2) currently aboard the given balloon. */
  public getRiderCountOnBalloon(balloonIndex: number): number {
    return this.ridingBalloonIndex === balloonIndex ? 2 : 0;
  }

  /**
   * Informs the balloon field which basket side 王柏然 & 梁敏嬋 are facing so the balloon
   * slowly rotates toward the center of Rabbit Kingdom (0, 0) as it rises and cruises.
   */
  private applyCoupleBalloonFocus(): void {
    for (let i = 0; i < this.balloonField.balloons.length; i++) {
      const b = this.balloonField.balloons[i];
      if (
        (this.phase === 'riding' || this.phase === 'boardingBalloon') &&
        i === this.ridingBalloonIndex &&
        this.leungSeatIndex >= 0 &&
        this.wangSeatIndex >= 0
      ) {
        const sA = b.seats[this.leungSeatIndex];
        const sB = b.seats[this.wangSeatIndex];
        if (sA && sB) {
          const localOutX = (sA.position.x + sB.position.x) * 0.5;
          const localOutZ = (sA.position.z + sB.position.z) * 0.5;
          if (Math.hypot(localOutX, localOutZ) > 0.05) {
            b.setCenterFocusSideYaw(Math.atan2(localOutX, localOutZ));
            continue;
          }
        }
      }
      b.setCenterFocusSideYaw(null);
    }
  }

  /** Exposes 梁敏嬋 & 王柏然's dialogue clouds so the bottom-left Dialogue Log records them live. */
  public getDialogueClouds(): CoupleDialogueCloudEntry[] {
    const tr = t();
    return [
      {
        id: 'founderLeung',
        name: tr.founderLeung.name,
        furColor: '#f5f1ec',
        shirtColor: '#c8a97e',
        cloud: this.leung.dialogueCloud,
        visible: this.leung.root.visible,
      },
      {
        id: 'founderWang',
        name: tr.founderPatrol.founderName,
        furColor: '#f5c71a',
        shirtColor: '#22262e',
        cloud: this.wang.dialogueCloud,
        visible: this.wang.root.visible,
      },
    ];
  }

  /** Gently keeps the player rabbit from clipping through 梁敏嬋 or 王柏然 on the ground. */
  public resolvePlayerCollision(playerPos: THREE.Vector3, playerRadius = 0.45): void {
    if (
      this.phase === 'riding' ||
      this.phase === 'boardingBalloon' ||
      this.phase === 'disembarkingBalloon' ||
      this.phase === 'nightBoating' ||
      this.phase === 'nightIgloo'
    ) {
      return;
    }

    const pushOut = (npcPos: THREE.Vector3, npcRadius: number) => {
      const dx = playerPos.x - npcPos.x;
      const dz = playerPos.z - npcPos.z;
      const minDist = playerRadius + npcRadius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist && distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = minDist - dist;
        playerPos.x += (dx / dist) * push;
        playerPos.z += (dz / dist) * push;
      }
    };

    if (this.leung.root.visible) {
      pushOut(this.leung.root.position, 0.44);
    }
    if (this.wang.root.visible) {
      pushOut(this.wang.root.position, 0.48);
    }
  }

  private pickNextWanderTarget(): void {
    const fallback = balloonFieldLocalToWorldXZ(0, -10.5);
    let bestX = fallback.x;
    let bestZ = fallback.z;
    for (let attempt = 0; attempt < 8; attempt++) {
      const [lx, lz] = pickRandom(FIELD_WANDER_SPOTS);
      const wp = balloonFieldLocalToWorldXZ(
        lx + (Math.random() - 0.5) * 1.1,
        lz + (Math.random() - 0.5) * 1.1
      );
      if (
        Math.hypot(wp.x - this.leung.root.position.x, wp.z - this.leung.root.position.z) > 2.6 ||
        attempt === 7
      ) {
        bestX = wp.x;
        bestZ = wp.z;
        break;
      }
    }
    this.wanderTarget.set(bestX, sampleFieldGroundY(bestX, bestZ), bestZ);
    resolveBalloonPadExclusion(this.wanderTarget, 0.55);
    this.wanderTarget.y = sampleFieldGroundY(this.wanderTarget.x, this.wanderTarget.z);
  }

  /**
   * Finds two adjacent seats on the SAME side of a balloon basket so 梁敏嬋 & 王柏然
   * always stand right next to each other. Returns null if no same-side pair is free!
   */
  private findAdjacentSideSeats(balloonIndex: number): [number, number] | null {
    const b = this.balloonField.balloons[balloonIndex];
    if (!b) return null;
    for (const [sA, sB] of ADJACENT_SIDE_SEAT_PAIRS) {
      if (
        sA < b.seats.length &&
        sB < b.seats.length &&
        !this.isSeatTakenByRabbits(balloonIndex, sA) &&
        !this.isSeatTakenByRabbits(balloonIndex, sB)
      ) {
        return [sA, sB];
      }
    }
    return null;
  }

  /**
   * Picks a balloon that has two same-side adjacent seats free:
   * 1) Prefer an already-boardable balloon.
   * 2) Otherwise pick an already-descending balloon (never interrupting a balloon mid-loop!).
   * Returns -1 if no boardable/descending balloon currently has an adjacent side pair free.
   */
  private findBalloonWithAdjacentSeats(excludeIndex = -1): number {
    const boardableIdx = this.balloonField.findNearestBoardableBalloon(
      this.leung.root.position,
      (idx) => idx !== excludeIndex && this.findAdjacentSideSeats(idx) !== null
    );
    if (boardableIdx >= 0) return boardableIdx;

    let bestIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < this.balloonField.balloons.length; i++) {
      if (i === excludeIndex) continue;
      if (this.findAdjacentSideSeats(i) === null) continue;
      const b = this.balloonField.balloons[i];
      if (b.getPhase() !== 'descending') continue;
      const d = this.leung.root.position.distanceTo(b.padWorldPos) + b.getAltitude() * 0.6;
      if (d < bestScore) {
        bestScore = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  /** Steps a character smoothly toward (tx, tz) via FounderAgent's unified obstacle-avoiding locomotion. */
  private moveToward(
    root: THREE.Group,
    tx: number,
    tz: number,
    speed: number,
    stopDist: number,
    dt: number
  ): { arrived: boolean; actualSpeed: number } {
    const agent = root === this.leung.root ? this.leungAgent : this.wangAgent;
    return agent.walkToward(tx, tz, speed, stopDist, dt, this.colliders, 8.5, true);
  }

  private clearPendingReply(): void {
    this.pendingWangReplyTimer = -1;
    this.pendingWangReplyText = '';
    this.pendingWangReplyFlinch = true;
    this.pendingLeungReplyTimer = -1;
    this.pendingLeungReplyText = '';
  }

  private isNightCouplePhase(): boolean {
    return (
      this.phase === 'nightIgloo' ||
      this.phase === 'nightBoating' ||
      this.phase === 'nightShopping'
    );
  }

  /**
   * Builds a scenic hand-in-hand walking path from the Balloon Field out through the main
   * wooden entrance arch and over to the chosen Aurora Glass Igloo (玻璃屋) doorway & interior!
   */
  private buildBalloonToIglooWaypoints(bedIndex: number): THREE.Vector3[] {
    const waypoints: THREE.Vector3[] = [];
    const pushXZ = (x: number, z: number) => {
      waypoints.push(new THREE.Vector3(x, sampleFieldGroundY(x, z), z));
    };

    // 1. Walk along the central apron walkway out through the main Wooden Arch entrance (lz = -9.9)
    const midPath = balloonFieldLocalToWorldXZ(0, -6.2);
    const archGate = balloonFieldLocalToWorldXZ(0, -10.2);
    const outsideArch = balloonFieldLocalToWorldXZ(0, -15.0);
    // 2. Curve cleanly around the north-east outside of the balloon field fence toward the igloos
    const outsideCorner = balloonFieldLocalToWorldXZ(13.0, -16.5);
    pushXZ(midPath.x, midPath.z);
    pushXZ(archGate.x, archGate.z);
    pushXZ(outsideArch.x, outsideArch.z);
    pushXZ(outsideCorner.x, outsideCorner.z);

    // 3. Approach the chosen Aurora Glass Igloo vestibule doorway and step inside to the bed!
    const spot = AURORA_IGLOO_SPOTS[bedIndex] ?? AURORA_IGLOO_SPOTS[0];
    if (spot) {
      const cos = Math.cos(spot.rotY);
      const sin = Math.sin(spot.rotY);
      pushXZ(spot.x + 6.8 * sin, spot.z + 6.8 * cos);
      pushXZ(spot.x + 1.2 * sin, spot.z + 1.2 * cos);
    }
    return waypoints;
  }

  /**
   * Computes a steady sky-gazing yaw aimed at a nearby hot air balloon (preferring balloons
   * docked/ascending/descending right at the balloon field) with only a subtle gentle drift,
   * so 梁敏嬋 stays looking toward the sky near the balloon while waiting at night.
   */
  private computeBalloonSkyLookYaw(dt: number): number {
    const balloons = this.balloonField.balloons;
    if (balloons.length === 0) {
      return Math.PI + BALLOON_FIELD_CENTER.rotY;
    }

    const lx = this.leung.root.position.x;
    const lz = this.leung.root.position.z;

    const isTrackedValid = (): boolean => {
      if (this.nightLookBalloonIndex < 0 || this.nightLookBalloonIndex >= balloons.length) {
        return false;
      }
      const b = balloons[this.nightLookBalloonIndex];
      b.getWorldPosition(this.tmpBasketPos);
      const dist = Math.hypot(this.tmpBasketPos.x - lx, this.tmpBasketPos.z - lz);
      return b.getPhase() !== 'cruising' || dist <= 36.0;
    };

    if (!isTrackedValid()) {
      let bestNearIdx = -1;
      let bestNearDist = Infinity;
      let bestAnyIdx = 0;
      let bestAnyDist = Infinity;
      for (let i = 0; i < balloons.length; i++) {
        const b = balloons[i];
        b.getWorldPosition(this.tmpBasketPos);
        const dist = Math.hypot(this.tmpBasketPos.x - lx, this.tmpBasketPos.z - lz);
        if (dist < bestAnyDist) {
          bestAnyDist = dist;
          bestAnyIdx = i;
        }
        if (b.getPhase() !== 'cruising' && dist < bestNearDist) {
          bestNearDist = dist;
          bestNearIdx = i;
        }
      }
      this.nightLookBalloonIndex = bestNearIdx >= 0 ? bestNearIdx : bestAnyIdx;
      this.nightLookSkyOffset = (Math.random() - 0.5) * 0.28;
      this.centerLookTimer = 3.6 + Math.random() * 2.4;
    } else if (dt > 0) {
      this.centerLookTimer -= dt;
      if (this.centerLookTimer <= 0) {
        this.centerLookTimer = 3.6 + Math.random() * 2.4;
        // Subtle sky-gazing shift around the balloon's direction (~±10°)
        this.nightLookSkyOffset = (Math.random() - 0.5) * 0.34;
      }
    }

    const targetBalloon = balloons[this.nightLookBalloonIndex];
    targetBalloon.getWorldPosition(this.tmpBasketPos);
    const dx = this.tmpBasketPos.x - lx;
    const dz = this.tmpBasketPos.z - lz;
    if (Math.hypot(dx, dz) < 0.05) {
      return this.centerLookYaw;
    }
    return Math.atan2(dx, dz) + this.nightLookSkyOffset;
  }

  /** Grounds both agents independently based on each agent's own `mount` state (zero cross-teleporting!). */
  private disembarkVehicleOntoGround(): void {
    const anyInLambo = this.wangAgent.isInLambo() || this.leungAgent.isInLambo();
    this.coupleBoat.root.visible = false;
    this.lamboParking = false;
    this.lamboParkForPatrol = false;
    this.boatDocking = false;
    this.wangAgent.dismountToGround(this.coupleLambo);
    this.leungAgent.dismountToGround(this.coupleLambo);
    if (anyInLambo) {
      this.coupleLambo.speed = 0;
    }
  }

  /** Finds the parameter t ∈ [0, 1) on the Big Lake boat loop closest to (x, z). */
  private findNearestBoatProgress(x: number, z: number): number {
    let bestT = 0;
    let bestDistSq = Infinity;
    const samples = 36;
    for (let i = 0; i < samples; i++) {
      const u = i / samples;
      this.nightBoatRoute.getPointAt(u, this.tmpBoatPos);
      const dx = this.tmpBoatPos.x - x;
      const dz = this.tmpBoatPos.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestT = u;
      }
    }
    return bestT;
  }

  /** Finds the parameter t ∈ [0, 1) on the Ring Road Lamborghini spline closest to (x, z). */
  private findNearestLamboProgress(x: number, z: number): number {
    let bestT = 0;
    let bestDistSq = Infinity;
    const samples = 48;
    for (let i = 0; i < samples; i++) {
      const u = i / samples;
      this.lamboRoute.getPointAt(u, this.tmpLamboPos);
      const dx = this.tmpLamboPos.x - x;
      const dz = this.tmpLamboPos.z - z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestT = u;
      }
    }
    return bestT;
  }

  /**
   * Starts a smooth walking transition from the couple's current world positions to their next activity
   * (parked Lamborghini, Lake Dock boat, Aurora Glass Igloo, or Hot Air Balloon Field) — zero teleporting!
   */
  private beginWalkToActivity(
    kind: WalkDestinationKind,
    opts: {
      bedIndex?: number;
      isNightStart?: boolean;
      includeWang?: boolean;
    } = {}
  ): void {
    this.clearPendingReply();
    this.resetMorningTryOnVisuals();
    this.disembarkVehicleOntoGround();
    this.activeAuroraBedIndex = -1;
    this.complimentReactTimer = 0;
    this.scoldAnimTimer = 0;
    this.fireworkRomanceTimer = 0;
    this.rideSawFireworks = false;
    this.ridePhoneStage = 'waiting';
    this.ridePhoneTimer = 0;
    this.phoneShutterPending = false;
    this.disembarkKissTriggered = false;
    this.walkToIglooWaypoints = [];
    this.walkToIglooBedIndex = -1;
    this.targetBalloonIndex = -1;
    this.wangArriveWaypoints = [];
    this.wangFenceVaultActive = false;
    this.wangFenceVaultProgress = 0;

    this.setLeungOwned(true);
    const includeWang = opts.includeWang ?? true;
    this.walkIncludesWang = includeWang;
    if (includeWang) {
      this.setWangOwned(true);
    }

    this.walkDestKind = kind;
    this.walkDestBedIndex = opts.bedIndex ?? 0;
    this.walkDestIsNight = Boolean(opts.isNightStart);
    this.walkDestWaypoints = [];

    const lPos = this.leung.root.position;
    const fieldCenter = balloonFieldLocalToWorldXZ(0, 0);
    const currentlyInField = Math.hypot(lPos.x - fieldCenter.x, lPos.z - fieldCenter.z) < 13.0;
    const gateXZ = balloonFieldLocalToWorldXZ(0.6, -15.2);

    // If walking OUT of the balloon field to an outside destination, exit cleanly via the main arch!
    if (currentlyInField && kind !== 'balloonField') {
      this.walkDestWaypoints.push(
        new THREE.Vector3(gateXZ.x, sampleFieldGroundY(gateXZ.x, gateXZ.z), gateXZ.z)
      );
    }

    if (kind === 'coupleLambo') {
      // Walk right over to wherever the EXISTING village Lamborghini is currently parked!
      const cPos = this.coupleLambo.root.position;
      const yaw = this.coupleLambo.root.rotation.y;
      const sideX = cPos.x + Math.cos(yaw) * 1.6;
      const sideZ = cPos.z - Math.sin(yaw) * 1.6;
      this.walkDestWaypoints.push(
        new THREE.Vector3(sideX, sampleFieldGroundY(sideX, sideZ), sideZ)
      );
    } else if (kind === 'nightBoating') {
      // Moor the couple boat right at the South Lake Dock while they walk over to board!
      this.coupleBoat.root.position.set(LAKE_DOCK.x, WATER_SURFACE_Y, LAKE_DOCK.tipZ - 1.1);
      this.coupleBoat.root.rotation.set(0, Math.PI, 0);
      this.coupleBoat.root.visible = true;
      this.walkDestWaypoints.push(
        new THREE.Vector3(
          LAKE_DOCK.x,
          sampleFieldGroundY(LAKE_DOCK.x, LAKE_DOCK.bankZ),
          LAKE_DOCK.bankZ
        )
      );
    } else if (kind === 'nightIgloo') {
      const spot = AURORA_IGLOO_SPOTS[this.walkDestBedIndex] ?? AURORA_IGLOO_SPOTS[0];
      if (spot) {
        const doorX = spot.x + 5.2 * Math.sin(spot.rotY);
        const doorZ = spot.z + 5.2 * Math.cos(spot.rotY);
        this.walkDestWaypoints.push(
          new THREE.Vector3(doorX, sampleFieldGroundY(doorX, doorZ), doorZ)
        );
      }
    } else {
      // 'balloonField': enter cleanly via the main arch if coming from outside
      if (!currentlyInField) {
        this.walkDestWaypoints.push(
          new THREE.Vector3(gateXZ.x, sampleFieldGroundY(gateXZ.x, gateXZ.z), gateXZ.z)
        );
      }
      this.walkDestWaypoints.push(
        new THREE.Vector3(
          fieldCenter.x,
          sampleFieldGroundY(fieldCenter.x, fieldCenter.z),
          fieldCenter.z
        )
      );
    }

    this.phase = 'walkToActivity';
    this.phaseTimer = 0;
  }

  /** Resets couple state cleanly and places (or walks!) 梁敏嬋 to the Hot Air Balloon Field. */
  private returnToBalloonField(
    isNightStart = false,
    isWangBusyExternally = false,
    instantStart = false
  ): void {
    if (!instantStart) {
      this.beginWalkToActivity('balloonField', {
        isNightStart,
        includeWang: false,
      });
      return;
    }
    this.clearPendingReply();
    this.resetMorningTryOnVisuals();
    this.disembarkVehicleOntoGround();
    this.activeAuroraBedIndex = -1;
    this.complimentReactTimer = 0;
    this.scoldAnimTimer = 0;
    this.fireworkRomanceTimer = 0;
    this.rideSawFireworks = false;
    this.ridePhoneStage = 'waiting';
    this.ridePhoneTimer = 0;
    this.phoneShutterPending = false;
    this.disembarkKissTriggered = false;
    this.walkToIglooWaypoints = [];
    this.walkToIglooBedIndex = -1;
    this.centerLookYaw = Math.PI + BALLOON_FIELD_CENTER.rotY;
    this.centerLookTimer = 2.8;
    this.nightLookBalloonIndex = -1;
    this.nightLookSkyOffset = 0;
    this.targetBalloonIndex = -1;
    this.wangArriveWaypoints = [];
    this.wangFenceVaultActive = false;
    this.wangFenceVaultProgress = 0;

    const startPos = balloonFieldLocalToWorldXZ(0, 0);
    this.leung.root.position.set(
      startPos.x,
      sampleFieldGroundY(startPos.x, startPos.z),
      startPos.z
    );
    if (isNightStart) {
      this.centerLookYaw = this.computeBalloonSkyLookYaw(0);
      this.leung.root.rotation.set(0, this.centerLookYaw, 0);
    } else {
      this.leung.root.rotation.set(0, Math.PI + BALLOON_FIELD_CENTER.rotY, 0);
    }
    this.setLeungOwned(true);

    // Keep 王柏然 free while 梁敏嬋 waits at the balloon field (even at night!) so patrol,
    // indoor cottage scenes, and Snow Piano can still occur at night.
    if (this.director.isWangOwnedByDirector()) {
      this.setWangOwned(false);
      this.wang.root.rotation.set(0, 0, 0);
      this.wang.dialogueCloud.hideImmediately(0.5);
    }
    void isWangBusyExternally;

    this.phase = 'wanderWait';
    this.phaseTimer = 0;
    this.wanderPauseTimer = 2.0;
    this.afternoonBalloonStayTimer = 26 + Math.random() * 14;
    this.dateCooldown = isNightStart ? 14 + Math.random() * 8 : 16 + Math.random() * 12;
    this.pickNextWanderTarget();
  }

  /** Syncs the existing village Lamborghini Roadster smoothly onto & along the Ring Road! */
  private syncCoupleToLambo(dt: number, includeLeung = true): void {
    const carPos = this.coupleLambo.root.position;
    if (!this.wangAgent.isInLambo() && dt > 0) {
      this.lamboProgress = this.findNearestLamboProgress(carPos.x, carPos.z);
    }
    this.wangAgent.setMount({ kind: 'lambo', seat: 'driver' });
    if (includeLeung) {
      this.leungAgent.setMount({ kind: 'lambo', seat: 'passenger' });
    }
    if (dt <= 0) {
      this.lamboRoute.getPointAt(this.lamboProgress, this.tmpLamboPos);
      this.lamboRoute.getTangentAt(this.lamboProgress, this.tmpLamboTan);
      const yaw = Math.atan2(this.tmpLamboTan.x, this.tmpLamboTan.z);
      this.coupleLambo.setCruisePose(this.tmpLamboPos.x, this.tmpLamboPos.z, yaw, 10.5, 0);
    } else {
      this.lamboRoute.getPointAt(this.lamboProgress, this.tmpLamboPos);
      const distToSpline = Math.hypot(
        this.tmpLamboPos.x - carPos.x,
        this.tmpLamboPos.z - carPos.z
      );
      if (distToSpline > 1.8) {
        const dx = this.tmpLamboPos.x - carPos.x;
        const dz = this.tmpLamboPos.z - carPos.z;
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - this.coupleLambo.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const nextYaw = this.coupleLambo.root.rotation.y + diff * (1 - Math.exp(-5.0 * dt));
        const spd = 7.5;
        const nx = carPos.x + Math.sin(nextYaw) * spd * dt;
        const nz = carPos.z + Math.cos(nextYaw) * spd * dt;
        this.coupleLambo.setCruisePose(nx, nz, nextYaw, spd, dt);
      } else {
        this.lamboProgress = (this.lamboProgress + dt / 26) % 1;
        this.lamboRoute.getPointAt(this.lamboProgress, this.tmpLamboPos);
        this.lamboRoute.getTangentAt(this.lamboProgress, this.tmpLamboTan);
        const targetYaw = Math.atan2(this.tmpLamboTan.x, this.tmpLamboTan.z);
        let diff = targetYaw - this.coupleLambo.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const smoothYaw = this.coupleLambo.root.rotation.y + diff * (1 - Math.exp(-8.0 * dt));
        const blend = 1 - Math.exp(-6.5 * dt);
        const nx = THREE.MathUtils.lerp(carPos.x, this.tmpLamboPos.x, blend);
        const nz = THREE.MathUtils.lerp(carPos.z, this.tmpLamboPos.z, blend);
        this.coupleLambo.setCruisePose(nx, nz, smoothYaw, 10.5, dt);
      }
    }

    const yaw = this.coupleLambo.root.rotation.y;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const leftX = Math.cos(yaw);
    const leftZ = -Math.sin(yaw);

    // 王柏然 sits flush on the left (driver) side of the open-top roadster seat (seatBase top = 0.44, Wang seated bottom = 0.43 -> +0.01)
    this.wang.root.position.set(
      carPos.x + leftX * 0.28 - fx * 0.16,
      carPos.y + 0.01,
      carPos.z + leftZ * 0.28 - fz * 0.16
    );
    this.wang.root.rotation.set(
      this.coupleLambo.bodyTilt.rotation.x * 0.5,
      yaw,
      this.coupleLambo.bodyTilt.rotation.z * 0.5
    );

    if (includeLeung) {
      // 梁敏嬋 sits flush beside him on the passenger side (seatBase top = 0.44, Leung seated hip = 0.36 -> +0.08)
      this.leung.root.position.set(
        carPos.x - leftX * 0.28 - fx * 0.16,
        carPos.y + 0.08,
        carPos.z - leftZ * 0.28 - fz * 0.16
      );
      this.leung.root.rotation.set(
        this.coupleLambo.bodyTilt.rotation.x * 0.5,
        yaw,
        this.coupleLambo.bodyTilt.rotation.z * 0.5
      );
    }
  }

  /** Picks a weighted activity strongly favoring Lamborghini cruising (~38%) & Lake Boating (~32%)! */
  private pickWeightedActivity<T extends string>(
    weighted: ReadonlyArray<readonly [T, number]>,
    exclude: T | null
  ): T {
    const filtered = exclude ? weighted.filter(([k]) => k !== exclude) : weighted;
    const pool = filtered.length > 0 ? filtered : weighted;
    let total = 0;
    for (const [, w] of pool) total += w;
    let r = Math.random() * total;
    for (const [k, w] of pool) {
      r -= w;
      if (r <= 0) return k;
    }
    return pool[0][0];
  }

  /** Enters the couple Lamborghini cruising state along the Ring Road (walking over smoothly unless instantStart)! */
  private enterCoupleLambo(instantStart = false): void {
    if (!instantStart) {
      this.beginWalkToActivity('coupleLambo', { includeWang: true });
      return;
    }
    this.clearPendingReply();
    this.resetMorningTryOnVisuals();
    this.coupleBoat.root.visible = false;
    this.activeAuroraBedIndex = -1;
    this.phase = 'coupleLambo';
    this.phaseTimer = 0;
    this.setLeungOwned(true);
    this.setWangOwned(true);
    this.lamboProgress = Math.random();
    this.syncCoupleToLambo(0, true);
    this.nightActivityTimer = 38 + Math.random() * 16;
    this.nightChatterTimer = 2.4;
  }

  /** Afternoon / default daytime weighted activity (mostly Lambo or Boating!). */
  private enterWeightedDayActivity(
    instantStart = false,
    isWangBusyExternally = false,
    lamboTakenByPlayer = false
  ): void {
    if (isWangBusyExternally) {
      this.returnToBalloonField(false, true, instantStart);
      return;
    }
    const chosen = this.pickWeightedActivity<MorningActivity>(
      lamboTakenByPlayer
        ? [
            ['boating', 58],
            ['balloonField', 24],
            ['coupleShopping', 18],
          ]
        : [
            ['coupleLambo', 40],
            ['boating', 34],
            ['balloonField', 16],
            ['coupleShopping', 10],
          ],
      this.lastMorningActivity
    );
    this.lastMorningActivity = chosen;

    if (chosen === 'coupleLambo') {
      this.enterCoupleLambo(instantStart);
    } else if (chosen === 'boating') {
      if (!instantStart) {
        this.beginWalkToActivity('nightBoating', { includeWang: true });
        return;
      }
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.director.setMode('couple');
      this.phase = 'nightBoating';
      this.phaseTimer = 0;
      this.boatDocking = false;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = true;
      this.wangAgent.setMount({ kind: 'boat', seat: 'rower' });
      this.leungAgent.setMount({ kind: 'boat', seat: 'passenger' });
      this.leung.root.rotation.set(0, 0, 0);
      this.wang.root.rotation.set(0, 0, 0);
      this.nightBoatProgress = Math.random();
      this.syncCoupleToBoat(0, 0);
      this.nightActivityTimer = 36 + Math.random() * 14;
      this.nightChatterTimer = 2.2;
    } else if (chosen === 'coupleShopping') {
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.phase = 'nightShopping';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      if (instantStart) {
        this.nightShopSubPhase = 'browsing';
        this.leung.root.position.copy(this.shopBrowseSpot);
        this.wang.root.position.copy(this.wangShopBrowseSpot);
      } else {
        this.nightShopSubPhase = 'arriving';
      }
      this.morningTryOnSwapTimer = 1.8;
      this.nightChatterTimer = 2.8;
      this.nightActivityTimer = 30 + Math.random() * 12;
    } else {
      this.returnToBalloonField(false, false, instantStart);
    }
  }

  /** Places 梁敏嬋 & 王柏然 side-by-side on the two pillows of the chosen Aurora Glass Igloo bed. */
  private placeCoupleInAuroraIgloo(bedIndex: number): void {
    const bed = this.auroraBeds[bedIndex];
    const spot = AURORA_IGLOO_SPOTS[bedIndex];
    if (!bed || !spot) return;

    const cos = Math.cos(spot.rotY);
    const sin = Math.sin(spot.rotY);
    const toWorldXZ = (lx: number, lz: number) => ({
      x: spot.x + lx * cos + lz * sin,
      z: spot.z - lx * sin + lz * cos,
    });

    // Pillows are at local x = ±0.58, z = -2.13; lying dolls extend from root (feet) toward local -Z (head)
    const leungXZ = toWorldXZ(-0.56, -0.35);
    const wangXZ = toWorldXZ(0.56, -0.35);
    const lieY = bed.bedCenter.y + 0.14;

    this.leung.root.position.set(leungXZ.x, lieY, leungXZ.z);
    this.leung.root.rotation.set(0, bed.sleepYaw, 0);
    this.wang.root.position.set(wangXZ.x, lieY, wangXZ.z);
    this.wang.root.rotation.set(0, bed.sleepYaw, 0);
    this.leungAgent.setMount({ kind: 'iglooBed', bedIndex });
    this.wangAgent.setMount({ kind: 'iglooBed', bedIndex });
  }

  /** Delegates solo-mode 王柏然 behavior (driving Lambo or village strolling) cleanly to FounderDirector! */
  private updateWangSoloLambo(
    dt: number,
    isWangBusyExternally: boolean,
    isPlayerDrivingLambo: boolean
  ): FounderWangPose {
    this.director.setMode('solo');
    const pose = this.director.updateSoloWang(
      dt,
      isWangBusyExternally,
      isPlayerDrivingLambo,
      this.coupleLambo,
      this.colliders,
      (stepDt) => this.syncCoupleToLambo(stepDt, false)
    );
    this.wangMoveSpeed = this.wangAgent.moveSpeed;
    return pose;
  }

  /** Syncs the romantic couple rowboat and both seated dolls onto the Big Lake curve. */
  private syncCoupleToBoat(dt: number, elapsed: number): void {
    const boat = this.coupleBoat.root;
    if (dt <= 0) {
      this.nightBoatRoute.getPointAt(this.nightBoatProgress, this.tmpBoatPos);
      this.nightBoatRoute.getTangentAt(this.nightBoatProgress, this.tmpBoatTan);
      boat.position.x = this.tmpBoatPos.x;
      boat.position.z = this.tmpBoatPos.z;
      boat.rotation.y = Math.atan2(this.tmpBoatTan.x, this.tmpBoatTan.z);
    } else {
      this.nightBoatRoute.getPointAt(this.nightBoatProgress, this.tmpBoatPos);
      const distToCurve = Math.hypot(
        this.tmpBoatPos.x - boat.position.x,
        this.tmpBoatPos.z - boat.position.z
      );
      if (distToCurve > 1.2) {
        const dx = this.tmpBoatPos.x - boat.position.x;
        const dz = this.tmpBoatPos.z - boat.position.z;
        lerpYaw(boat, Math.atan2(dx, dz), 5.0, dt);
        const step = Math.min(distToCurve, 3.2 * dt);
        boat.position.x += (dx / distToCurve) * step;
        boat.position.z += (dz / distToCurve) * step;
      } else {
        this.nightBoatProgress = (this.nightBoatProgress + dt / 34) % 1;
        this.nightBoatRoute.getPointAt(this.nightBoatProgress, this.tmpBoatPos);
        this.nightBoatRoute.getTangentAt(this.nightBoatProgress, this.tmpBoatTan);
        const blend = 1 - Math.exp(-6.0 * dt);
        boat.position.x = THREE.MathUtils.lerp(boat.position.x, this.tmpBoatPos.x, blend);
        boat.position.z = THREE.MathUtils.lerp(boat.position.z, this.tmpBoatPos.z, blend);
        lerpYaw(boat, Math.atan2(this.tmpBoatTan.x, this.tmpBoatTan.z), 6.0, dt);
      }
    }
    const yaw = boat.rotation.y;
    this.nightBoatPull = this.coupleBoat.updateOars(dt, elapsed);

    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);

    // 王柏然 sits flush on the center-rear bench (bench top = 0.34, Wang seated bottom = 0.43 -> -0.09)
    this.wang.root.position.set(
      boat.position.x - fx * 0.34,
      boat.position.y - 0.09,
      boat.position.z - fz * 0.34
    );
    this.wang.root.rotation.set(boat.rotation.x * 0.5, yaw, boat.rotation.z * 0.6);

    // 梁敏嬋 sits flush on the front bow bench (bench top = 0.34, Leung seated hip = 0.36 -> -0.02)
    this.leung.root.position.set(
      boat.position.x + fx * 0.54,
      boat.position.y - 0.02,
      boat.position.z + fz * 0.54
    );
    this.leung.root.rotation.set(boat.rotation.x * 0.5, yaw, boat.rotation.z * 0.6);
  }

  /**
   * Transitions 梁敏嬋 (& optionally 王柏然) into a random nighttime activity:
   * - 'nightIgloo': Lying together in an Aurora Glass Igloo watching Northern Lights
   * - 'nightBoating': Rowing together on the Big Lake
   * - 'nightShopping': Shopping for clothes together at the village boutique
   * - 'balloonField': Waiting at the Hot Air Balloon Field (王柏然 stays free for patrol/indoor/piano!)
   * - 'soloShopping': Solo boutique shopping (王柏然 stays free for patrol/indoor/piano!)
   */
  private enterRandomNightActivity(
    playerAuroraBedIndex = -1,
    isWangBusyExternally = false,
    instantStart = false,
    lamboTakenByPlayer = false
  ): void {
    const chosen: NightActivityChoice = isWangBusyExternally
      ? this.pickWeightedActivity<NightActivityChoice>(
          [
            ['balloonField', 50],
            ['soloShopping', 50],
          ],
          this.lastNightActivity
        )
      : this.pickWeightedActivity<NightActivityChoice>(
          lamboTakenByPlayer
            ? [
                ['nightBoating', 50],
                ['nightIgloo', 20],
                ['balloonField', 16],
                ['nightShopping', 14],
              ]
            : [
                ['coupleLambo', 38],
                ['nightBoating', 32],
                ['nightIgloo', 12],
                ['balloonField', 10],
                ['nightShopping', 8],
              ],
          this.lastNightActivity
        );
    this.lastNightActivity = chosen;

    if (chosen === 'coupleLambo') {
      this.enterCoupleLambo(instantStart);
      return;
    }

    if (chosen === 'balloonField') {
      this.returnToBalloonField(true, isWangBusyExternally, instantStart);
      this.nightInitialBalloonTimer = 26 + Math.random() * 14;
      return;
    }

    if (chosen === 'soloShopping') {
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.phase = 'morningShopping';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      if (instantStart) {
        this.morningShopSubPhase = 'browsing';
        this.leung.root.position.copy(this.shopBrowseSpot);
      } else {
        this.morningShopSubPhase = 'arriving';
      }
      this.morningTryOnSwapTimer = 1.6;
      this.morningStateTimer = 26 + Math.random() * 12;
      this.morningShopLineTimer = 4.5 + Math.random() * 2.5;
      return;
    }

    if (chosen === 'nightIgloo' && this.auroraBeds.length > 0) {
      const freeIndices = this.auroraBeds
        .map((_, idx) => idx)
        .filter((idx) => idx !== playerAuroraBedIndex);
      const bedIdx = freeIndices.length > 0 ? pickRandom(freeIndices) : 0;
      if (!instantStart) {
        this.beginWalkToActivity('nightIgloo', { bedIndex: bedIdx, includeWang: true });
        return;
      }
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.director.setMode('couple');
      this.phase = 'nightIgloo';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.activeAuroraBedIndex = bedIdx;
      this.placeCoupleInAuroraIgloo(bedIdx);
      this.nightActivityTimer = 38 + Math.random() * 12;
      this.nightChatterTimer = 2.0;
    } else if (chosen === 'nightBoating' || chosen === 'nightIgloo') {
      if (!instantStart) {
        this.beginWalkToActivity('nightBoating', { includeWang: true });
        return;
      }
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.director.setMode('couple');
      this.phase = 'nightBoating';
      this.phaseTimer = 0;
      this.boatDocking = false;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = true;
      this.wangAgent.setMount({ kind: 'boat', seat: 'rower' });
      this.leungAgent.setMount({ kind: 'boat', seat: 'passenger' });
      this.leung.root.rotation.set(0, 0, 0);
      this.wang.root.rotation.set(0, 0, 0);
      this.nightBoatProgress = Math.random();
      this.syncCoupleToBoat(0, 0);
      this.nightActivityTimer = 38 + Math.random() * 12;
      this.nightChatterTimer = 2.2;
    } else {
      // 'nightShopping': walk smoothly from current position to the clothing boutique together!
      this.clearPendingReply();
      this.resetMorningTryOnVisuals();
      this.disembarkVehicleOntoGround();
      this.phase = 'nightShopping';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      if (instantStart) {
        this.nightShopSubPhase = 'browsing';
        this.leung.root.position.copy(this.shopBrowseSpot);
        this.wang.root.position.copy(this.wangShopBrowseSpot);
      } else {
        this.nightShopSubPhase = 'arriving';
      }
      this.nightActivityTimer = 34 + Math.random() * 12;
      this.morningTryOnSwapTimer = 1.8;
      this.nightChatterTimer = 3.2;
    }
  }

  /**
   * Transitions 梁敏嬋 into a completely random morning activity right away:
   * - 'balloonField': Hot Air Balloon Field (wandering & riding with 王柏然)
   * - 'boating': Rowing together with 王柏然 on the Big Lake
   * - 'coupleShopping': Shopping for clothes together with 王柏然 at the boutique
   * - 'soloShopping': Solo clothes shopping at the boutique
   */
  private enterRandomMorningActivity(
    instantStart = false,
    isWangBusyExternally = false,
    lamboTakenByPlayer = false
  ): void {
    this.clearPendingReply();
    this.resetMorningTryOnVisuals();
    this.disembarkVehicleOntoGround();
    this.activeAuroraBedIndex = -1;
    this.complimentReactTimer = 0;
    this.scoldAnimTimer = 0;
    this.fireworkRomanceTimer = 0;
    this.rideSawFireworks = false;
    this.ridePhoneStage = 'waiting';
    this.ridePhoneTimer = 0;
    this.phoneShutterPending = false;
    this.disembarkKissTriggered = false;
    this.walkToIglooWaypoints = [];
    this.walkToIglooBedIndex = -1;
    this.centerLookYaw = Math.PI + BALLOON_FIELD_CENTER.rotY;
    this.centerLookTimer = 2.8;
    this.targetBalloonIndex = -1;
    this.wangArriveWaypoints = [];
    this.wangFenceVaultActive = false;
    this.wangFenceVaultProgress = 0;

    const chosen: MorningActivity = isWangBusyExternally
      ? this.pickWeightedActivity<MorningActivity>(
          [
            ['balloonField', 50],
            ['soloShopping', 50],
          ],
          this.lastMorningActivity
        )
      : this.pickWeightedActivity<MorningActivity>(
          lamboTakenByPlayer
            ? [
                ['boating', 52],
                ['balloonField', 20],
                ['coupleShopping', 16],
                ['soloShopping', 12],
              ]
            : [
                ['coupleLambo', 38],
                ['boating', 32],
                ['balloonField', 12],
                ['coupleShopping', 10],
                ['soloShopping', 8],
              ],
          this.lastMorningActivity
        );
    this.lastMorningActivity = chosen;

    if (chosen === 'coupleLambo') {
      this.enterCoupleLambo(instantStart);
    } else if (chosen === 'balloonField') {
      this.returnToBalloonField(false, isWangBusyExternally, instantStart);
      this.morningBalloonStayTimer = 28 + Math.random() * 14;
      this.dateCooldown = 12 + Math.random() * 8;
    } else if (chosen === 'boating') {
      if (!instantStart) {
        this.beginWalkToActivity('nightBoating', { includeWang: true });
        return;
      }
      this.phase = 'nightBoating';
      this.phaseTimer = 0;
      this.boatDocking = false;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = true;
      this.leung.root.rotation.set(0, 0, 0);
      this.wang.root.rotation.set(0, 0, 0);
      this.nightBoatProgress = Math.random();
      this.syncCoupleToBoat(0, 0);
      this.nightActivityTimer = 36 + Math.random() * 12;
      this.nightChatterTimer = 2.2;
    } else if (chosen === 'coupleShopping') {
      this.disembarkVehicleOntoGround();
      this.phase = 'nightShopping';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      this.setWangOwned(true);
      if (instantStart) {
        this.nightShopSubPhase = 'browsing';
        this.leung.root.position.copy(this.shopBrowseSpot);
        this.leung.root.rotation.y = Math.atan2(
          CLOTHING_STALL.x - this.shopBrowseSpot.x,
          CLOTHING_STALL.z - this.shopBrowseSpot.z
        );
        this.wang.root.position.copy(this.wangShopBrowseSpot);
        this.wang.root.rotation.y = Math.atan2(
          this.shopBrowseSpot.x - this.wangShopBrowseSpot.x,
          this.shopBrowseSpot.z - this.wangShopBrowseSpot.z
        );
        this.morningTryOnSwapTimer = 1.6;
        this.nightChatterTimer = 2.6;
      } else {
        this.nightShopSubPhase = 'arriving';
        this.morningTryOnSwapTimer = 1.8;
        this.nightChatterTimer = 3.2;
      }
      this.nightActivityTimer = 32 + Math.random() * 12;
    } else {
      // 'soloShopping': walk smoothly from current position to the boutique!
      this.disembarkVehicleOntoGround();
      this.phase = 'morningShopping';
      this.phaseTimer = 0;
      this.setLeungOwned(true);
      if (instantStart) {
        this.morningShopSubPhase = 'browsing';
        this.leung.root.position.copy(this.shopBrowseSpot);
        this.leung.root.rotation.y = Math.atan2(
          CLOTHING_STALL.x - this.shopBrowseSpot.x,
          CLOTHING_STALL.z - this.shopBrowseSpot.z
        );
        this.morningTryOnSwapTimer = 1.4;
      } else {
        this.morningShopSubPhase = 'arriving';
        this.morningTryOnSwapTimer = 1.6;
      }
      this.morningStateTimer = 26 + Math.random() * 12;
      this.morningShopLineTimer = 4.5 + Math.random() * 2.5;
    }
  }

  public update(
    dt: number,
    elapsed: number,
    listenerPos: THREE.Vector3,
    isWangBusyExternally: boolean,
    isGlobalCinematic: boolean,
    isNight: boolean,
    fireworksActive = false,
    fireworkCenter?: THREE.Vector3,
    isMorning = false,
    playerAuroraBedIndex = -1,
    coupleEventMode: BalloonCoupleEventMode = 'none',
    isLeungBusyExternally = false,
    isPlayerDrivingLambo = false
  ): void {
    this.phaseTimer += dt;
    this.leungMoveSpeed = 0;
    this.wangMoveSpeed = 0;

    // 1. Handle transitions into & out of Night (夜晚):
    // Don't force 100% balloon-field start or lock 王柏然 all night!
    if (isNight && !this.wasNight) {
      this.lastNightActivity = null;
      if (this.phase === 'riding') {
        this.nightInitialBalloonTimer = 20 + Math.random() * 10;
      } else if (Math.random() < BALLOON_NIGHT_START_AT_FIELD_CHANCE) {
        this.returnToBalloonField(true, isWangBusyExternally);
        this.nightInitialBalloonTimer = 26 + Math.random() * 14;
      } else {
        this.enterRandomNightActivity(
          playerAuroraBedIndex,
          isWangBusyExternally || isGlobalCinematic
        );
      }
    } else if (!isNight && this.wasNight) {
      if (this.isNightCouplePhase()) {
        if (isMorning) {
          this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
        } else {
          this.returnToBalloonField(false);
        }
      } else if (this.phase === 'wanderWait' && this.director.isWangOwnedByDirector()) {
        // Hide 王柏然 waiting inside the glasshouse once nighttime ends
        this.setWangOwned(false);
        this.wang.dialogueCloud.hideImmediately(0.5);
      }
    }

    // 2. Handle transitions into & out of Morning (早上):
    // In the morning, 梁敏嬋 is completely random across balloon field, boating, and shopping!
    const inMorningOnlyPhase = this.phase === 'morningAway' || this.phase === 'morningShopping';
    if (isMorning && !this.wasMorning) {
      this.lastMorningActivity = null;
      if (this.phase === 'riding') {
        this.morningBalloonStayTimer = 0;
      } else {
        this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
      }
    } else if (!isMorning && this.wasMorning) {
      if (!isNight && inMorningOnlyPhase) {
        this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic);
      }
    } else if (!isMorning && !isNight && inMorningOnlyPhase) {
      this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic);
    }

    this.wasNight = isNight;
    this.wasMorning = isMorning;

    if (this.scoldAnimTimer > 0) {
      this.scoldAnimTimer = Math.max(0, this.scoldAnimTimer - dt);
    }
    if (this.fireworkRomanceTimer > 0) {
      this.fireworkRomanceTimer = Math.max(0, this.fireworkRomanceTimer - dt);
    }
    if (this.fireworkSweetCooldown > 0) {
      this.fireworkSweetCooldown = Math.max(0, this.fireworkSweetCooldown - dt);
    }
    if (this.ferrisGreetCooldown > 0) {
      this.ferrisGreetCooldown = Math.max(0, this.ferrisGreetCooldown - dt);
    }
    if (this.cloudBlowCooldown > 0) {
      this.cloudBlowCooldown = Math.max(0, this.cloudBlowCooldown - dt);
    }
    if (this.ferrisGreetLookTimer > 0) {
      this.ferrisGreetLookTimer = Math.max(0, this.ferrisGreetLookTimer - dt);
    }
    if (this.iLoveUHeartEyesTimer > 0) {
      this.iLoveUHeartEyesTimer = Math.max(0, this.iLoveUHeartEyesTimer - dt);
      if (
        this.iLoveUHeartEyesTimer <= 0 &&
        this.complimentReactTimer <= 0 &&
        this.leungChatHeartEyesTimer <= 0 &&
        !this.morningDiscountFrenzy
      ) {
        this.leung.setHeartEyes(false);
      }
    }
    if (this.leungChatWaveTimer > 0) {
      this.leungChatWaveTimer = Math.max(0, this.leungChatWaveTimer - dt);
    }
    if (this.leungChatScoldTimer > 0) {
      this.leungChatScoldTimer = Math.max(0, this.leungChatScoldTimer - dt);
    }
    if (this.leungChatHeartEyesTimer > 0) {
      this.leungChatHeartEyesTimer = Math.max(0, this.leungChatHeartEyesTimer - dt);
      if (
        this.leungChatHeartEyesTimer <= 0 &&
        this.complimentReactTimer <= 0 &&
        this.iLoveUHeartEyesTimer <= 0 &&
        !this.morningDiscountFrenzy
      ) {
        this.leung.setHeartEyes(false);
      }
    }
    if (this.waitNextBalloonLineCooldown > 0) {
      this.waitNextBalloonLineCooldown = Math.max(0, this.waitNextBalloonLineCooldown - dt);
    }
    if (this.complimentCooldown > 0) {
      this.complimentCooldown = Math.max(0, this.complimentCooldown - dt);
    }
    if (this.complimentReactTimer > 0) {
      this.complimentReactTimer = Math.max(0, this.complimentReactTimer - dt);
      if (
        this.complimentReactTimer <= 0 &&
        this.leungChatHeartEyesTimer <= 0 &&
        !this.morningDiscountFrenzy
      ) {
        this.leung.setHeartEyes(false);
      }
    }
    if (this.leungTalkingToPlayer && this.phase !== 'wanderWait') {
      this.leungTalkingToPlayer = false;
    }
    if (this.complimentReplyTimer > 0) {
      this.complimentReplyTimer -= dt;
      if (this.complimentReplyTimer <= 0 && this.complimentReplyText) {
        if (this.leung.root.visible) {
          this.leung.dialogueCloud.showTemporaryLine(this.complimentReplyText, 4.2);
        }
        this.complimentReplyTimer = -1;
        this.complimentReplyText = '';
      }
    }
    if (this.complimentWangChimeTimer > 0) {
      this.complimentWangChimeTimer -= dt;
      if (this.complimentWangChimeTimer <= 0 && this.complimentWangChimeText) {
        if (this.wang.root.visible && this.phase !== 'riding') {
          this.wang.dialogueCloud.showTemporaryLine(this.complimentWangChimeText, 3.8);
        }
        this.complimentWangChimeTimer = -1;
        this.complimentWangChimeText = '';
      }
    }

    // Handle delayed reply from 王柏然 after 梁敏嬋 speaks/scolds him
    if (this.pendingWangReplyTimer > 0) {
      this.pendingWangReplyTimer -= dt;
      if (this.pendingWangReplyTimer <= 0 && this.pendingWangReplyText) {
        if (this.wang.root.visible) {
          this.wang.dialogueCloud.showTemporaryLine(this.pendingWangReplyText, 3.8);
          if (this.pendingWangReplyFlinch) {
            this.wang.triggerKickReaction();
          }
        }
        this.pendingWangReplyTimer = -1;
        this.pendingWangReplyText = '';
        this.pendingWangReplyFlinch = true;
      }
    }

    // Handle delayed sweet romantic reply from 梁敏嬋 during fireworks
    if (this.pendingLeungReplyTimer > 0) {
      this.pendingLeungReplyTimer -= dt;
      if (this.pendingLeungReplyTimer <= 0 && this.pendingLeungReplyText) {
        if (this.leung.root.visible) {
          this.leung.dialogueCloud.showTemporaryLine(this.pendingLeungReplyText, 4.0);
        }
        this.pendingLeungReplyTimer = -1;
        this.pendingLeungReplyText = '';
      }
    }

    const tr = t().founderLeung;

    // Romantic love-talk whenever fireworks are going off and 王柏然 & 梁敏嬋 are nearby together!
    if (
      fireworksActive &&
      this.wang.root.visible &&
      this.phase !== 'wanderWait' &&
      this.phase !== 'wangLeave'
    ) {
      const distToPlayer = Math.hypot(
        this.leung.root.position.x - listenerPos.x,
        this.leung.root.position.z - listenerPos.z
      );
      const distToFireworks = fireworkCenter
        ? Math.hypot(
            this.leung.root.position.x - fireworkCenter.x,
            this.leung.root.position.z - fireworkCenter.z
          )
        : Infinity;
      const isNearby = distToPlayer <= 34.0 || distToFireworks <= 72.0;
      if (isNearby) {
        this.scoldAnimTimer = 0;
        if (this.phase === 'riding') {
          this.rideSawFireworks = true;
        }
        if (this.fireworkSweetCooldown <= 0) {
          const pair = pickRandom(tr.fireworkSweetPairs);
          this.clearPendingReply();
          this.wang.dialogueCloud.showTemporaryLine(pair.wang, 4.0);
          this.pendingLeungReplyTimer = 2.1;
          this.pendingLeungReplyText = pair.leung;
          this.fireworkRomanceTimer = 5.4;
          this.fireworkSweetCooldown = 6.2;
          // Push back regular mid-air chatter so romance isn't interrupted
          this.rideChatterTimer = Math.max(this.rideChatterTimer, 7.2);
        }
      }
    }
    let leungPose: FounderLeungPose = 'idle';
    let wangPose: FounderWangPose = 'idle';
    let leungActionProgress = 0;
    let wangActionProgress = 0;

    if (this.phase === 'morningAway') {
      // 梁敏嬋 is away from the balloon field in the morning; periodically visits the clothing stall!
      this.setLeungOwned(false);
      this.setWangOwned(false);
      this.morningStateTimer -= dt;
      if (this.morningStateTimer <= 0 && !isLeungBusyExternally) {
        this.resetMorningTryOnVisuals();
        this.phase = 'morningShopping';
        this.phaseTimer = 0;
        this.morningShopSubPhase = 'arriving';
        this.leung.root.position.copy(this.shopApproachSpot);
        this.setLeungOwned(true);
        this.morningStateTimer = 26 + Math.random() * 12;
        this.morningShopLineTimer = 4.5 + Math.random() * 2.0;
        this.morningTryOnSwapTimer = 1.6;
      }
    } else if (this.phase === 'morningShopping') {
      // 梁敏嬋 browses the boutique; while she shops solo, 王柏然 walks over to / drives the existing Lambo without teleporting!
      this.setLeungOwned(true);
      wangPose = this.updateWangSoloLambo(dt, isWangBusyExternally, isPlayerDrivingLambo);

      if (this.morningShopSubPhase === 'arriving') {
        const res = this.moveToward(
          this.leung.root,
          this.shopBrowseSpot.x,
          this.shopBrowseSpot.z,
          2.05,
          0.25,
          dt
        );
        this.leungMoveSpeed = res.actualSpeed;
        leungPose = res.arrived ? 'rideHappy' : 'walk';
        if (res.arrived) {
          this.morningShopSubPhase = 'browsing';
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.morningShopLines), 3.8);
          this.morningShopLineTimer = 6.5 + Math.random() * 3.0;
          this.morningTryOnSwapTimer = 1.8;
        }
      } else if (this.morningShopSubPhase === 'browsing') {
        const baseYaw = Math.atan2(
          CLOTHING_STALL.x - this.leung.root.position.x,
          CLOTHING_STALL.z - this.leung.root.position.z
        );
        // Excited faster twirling in front of the mirror during buy-1-get-1-free heart-eyes frenzy!
        const admireSway = this.morningDiscountFrenzy
          ? Math.sin(elapsed * 4.4) * 0.72
          : Math.sin(elapsed * 1.6) * 0.45;
        lerpYaw(this.leung.root, baseYaw + admireSway, this.morningDiscountFrenzy ? 7.5 : 4.5, dt);
        leungPose = 'rideHappy';

        // Randomly swap through boutique outfits (several normally, or non-stop rapid-fire during discount frenzy!)
        this.morningTryOnSwapTimer -= dt;
        if (this.morningTryOnSwapTimer <= 0) {
          if (this.morningDiscountFrenzy) {
            // Non-stop rapid-fire outfit trying-on with heart-eyes!
            this.swapLeungToRandomOutfit(this.morningTryOnCount % 2 === 0);
            this.morningTryOnSwapTimer = 1.45 + Math.random() * 0.45;
          } else if (this.morningTryOnCount < 4) {
            this.swapLeungToRandomOutfit(false);
            this.morningTryOnSwapTimer = 4.6 + Math.random() * 1.8;
          } else {
            this.morningTryOnSwapTimer = 5.0;
          }
        }

        if (!this.morningDiscountFrenzy) {
          this.morningShopLineTimer -= dt;
          if (this.morningShopLineTimer <= 0) {
            this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.morningShopLines), 3.8);
            this.morningShopLineTimer = 7.0 + Math.random() * 3.5;
          }
        }

        this.morningStateTimer -= dt;
        if (this.morningStateTimer <= 0) {
          this.resetMorningTryOnVisuals();
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.morningShopFinishLines), 3.8);
          this.morningShopSubPhase = 'leaving';
        }
      } else {
        // Stroll away gently after shopping before going off-field
        const res = this.moveToward(
          this.leung.root,
          this.shopApproachSpot.x,
          this.shopApproachSpot.z,
          2.0,
          0.5,
          dt
        );
        this.leungMoveSpeed = res.actualSpeed;
        leungPose = 'walk';
        if (res.arrived) {
          if (isMorning) {
            this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
          } else if (isNight) {
            this.enterRandomNightActivity(
              playerAuroraBedIndex,
              isWangBusyExternally || isGlobalCinematic
            );
          } else {
            this.returnToBalloonField(false);
          }
        }
      }
    } else if (this.phase === 'wanderWait') {
      // Keep 梁敏嬋 near the center of the Hot Air Balloon Field (walking smoothly if not yet there—never teleporting!)
      const centerXZ = balloonFieldLocalToWorldXZ(0, 0);
      const distToCenter = Math.hypot(
        this.leung.root.position.x - centerXZ.x,
        this.leung.root.position.z - centerXZ.z
      );
      let walkingToCenter = false;
      if (distToCenter > 0.65 && !this.leungTalkingToPlayer) {
        const resC = this.moveToward(this.leung.root, centerXZ.x, centerXZ.z, 2.35, 0.35, dt);
        this.leungMoveSpeed = resC.actualSpeed;
        walkingToCenter = !resC.arrived;
      } else {
        this.leung.root.position.y = sampleFieldGroundY(
          this.leung.root.position.x,
          this.leung.root.position.z
        );
        this.leungMoveSpeed = 0;
      }

      if (this.leungTalkingToPlayer) {
        const dx = listenerPos.x - this.leung.root.position.x;
        const dz = listenerPos.z - this.leung.root.position.z;
        if (Math.hypot(dx, dz) > 0.05) {
          this.leungTalkTargetYaw = Math.atan2(dx, dz);
        }
        lerpYaw(this.leung.root, this.leungTalkTargetYaw, 8.5, dt);
        leungPose =
          this.leungChatScoldTimer > 0
            ? 'scold'
            : this.leungChatWaveTimer > 0 || this.leungChatHeartEyesTimer > 0
              ? 'photoSmile'
              : 'idle';
      } else if (walkingToCenter) {
        leungPose = 'walk';
      } else {
        leungPose = 'waitLookUp';

        if (this.complimentReactTimer <= 0) {
          if (isNight) {
            // At the start of night before 王柏然 arrives, keep gazing toward the sky near the balloon!
            this.centerLookYaw = this.computeBalloonSkyLookYaw(dt);
            lerpYaw(this.leung.root, this.centerLookYaw, 2.4, dt);
          } else {
            this.centerLookTimer -= dt;
            if (this.centerLookTimer <= 0) {
              this.centerLookTimer = 3.2 + Math.random() * 2.6;
              // Pick a fresh viewing direction around the balloon field & sky
              this.centerLookYaw += (Math.random() < 0.5 ? -1 : 1) * (0.85 + Math.random() * 1.35);
            }
            lerpYaw(this.leung.root, this.centerLookYaw, 2.4, dt);
          }
        }

        // Periodic waiting-for-balloon / grumbling-about-王柏然 dialogue clouds
        this.wanderLineTimer -= dt;
        if (this.wanderLineTimer <= 0) {
          this.wanderLineTimer = 8.5 + Math.random() * 5.5;
          const pool =
            isWangBusyExternally && Math.random() < 0.55
              ? tr.waitWangPatrolLines
              : tr.waitBalloonLines;
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(pool), 4.0);
        }

        // After her nighttime stay at the Hot Air Balloon Field, randomly rotate to another night activity!
        if (isNight) {
          this.nightInitialBalloonTimer -= dt;
          if (this.nightInitialBalloonTimer <= 0 && !isGlobalCinematic) {
            this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally);
          }
        } else if (isMorning) {
          this.morningBalloonStayTimer -= dt;
          if (this.morningBalloonStayTimer <= 0 && !isGlobalCinematic) {
            this.enterRandomMorningActivity(false, isWangBusyExternally);
          }
        } else {
          this.afternoonBalloonStayTimer -= dt;
          if (this.afternoonBalloonStayTimer <= 0 && !isGlobalCinematic) {
            this.enterWeightedDayActivity(false, isWangBusyExternally);
          }
        }
      }

      // Keep 王柏然 ALWAYS PRESENT even while 梁敏嬋 waits at the balloon field (walking to / driving the Lambo without teleporting!)
      wangPose = this.updateWangSoloLambo(dt, isWangBusyExternally, isPlayerDrivingLambo);

      // Probabilistically trigger 王柏然 arriving to ride a hot air balloon together (not 100% every cycle!)
      if (
        this.phase === 'wanderWait' &&
        !this.leungTalkingToPlayer &&
        !isWangBusyExternally &&
        !isGlobalCinematic
      ) {
        this.dateCooldown -= dt;
        if (this.dateCooldown <= 0) {
          if (Math.random() >= BALLOON_DATE_ARRIVE_CHANCE) {
            // Skip this balloon date cycle so Wang keeps cruising / stays free for other events
            this.dateCooldown = 20 + Math.random() * 14;
          } else {
            if (this.wangAgent.isInLambo()) {
              // Step ONLY 王柏然 cleanly out beside the parked existing Lamborghini!
              this.wangAgent.dismountToGround(this.coupleLambo);
              this.coupleLambo.speed = 0;
            }
            this.director.setMode('couple');
            this.phase = 'wangArrive';
            this.phaseTimer = 0;
            this.wangArriveSpoke = false;
            this.wangArriveWaypoints = [];
            this.wangFenceVaultActive = false;
            this.wangFenceVaultProgress = 0;
            this.clearPendingReply();

            // 王柏然不再由玻璃屋或固定出生點傳送出發，直接由目前所在地落車跑過去熱氣球場！
            const wPos = this.wang.root.position;
            wPos.y = sampleFieldGroundY(wPos.x, wPos.z);
            this.wang.root.rotation.set(
              0,
              Math.atan2(
                this.leung.root.position.x - wPos.x,
                this.leung.root.position.z - wPos.z
              ),
              0
            );
            this.setWangOwned(true);

            // If 王柏然 is currently outside the balloon field apron, route cleanly via the open entrance
            const distFromCenter = Math.hypot(
              wPos.x - this.leung.root.position.x,
              wPos.z - this.leung.root.position.z
            );
            this.wangArriveStartDist = distFromCenter;
            if (distFromCenter > 13.5) {
              const gateXZ = balloonFieldLocalToWorldXZ(0.6, -15.2);
              this.wangArriveWaypoints.push(
                new THREE.Vector3(gateXZ.x, sampleFieldGroundY(gateXZ.x, gateXZ.z), gateXZ.z)
              );
            }
            if (distFromCenter <= 18.0) {
              if (distFromCenter >= 2.2) {
                const arrivePool =
                  distFromCenter >= 6.0
                    ? tr.wangArriveLines
                    : tr.wangArriveLines.filter(
                        (l) => !/(跑過|衝緊|趕到|sprinting|ran so fast|top speed)/i.test(l)
                      );
                const chosenPool = arrivePool.length > 0 ? arrivePool : tr.wangArriveLines;
                this.wang.dialogueCloud.showTemporaryLine(pickRandom(chosenPool), 3.8);
              }
              this.wangArriveSpoke = true;
            }
          }
        }
      }
    } else if (this.phase === 'wangArrive') {
      // 王柏然 walks into the balloon field to meet 梁敏嬋
      // (at night, he strides out of the Aurora Glass Igloo and vaults over the East fence like 東莞仔!)
      let arrivedAtLeung = false;
      if (this.wangFenceVaultActive) {
        // Iconic "黑社會" 東莞仔跨欄: slick one-handed horizontal side-vault over the timber paddock rail!
        this.wangFenceVaultProgress = Math.min(1, this.wangFenceVaultProgress + dt / 0.94);
        const p = this.wangFenceVaultProgress;
        let s = 0;
        let arcY = 0;
        if (p < 0.16) {
          const u = p / 0.16;
          s = 0.08 * u;
        } else if (p < 0.78) {
          const u = (p - 0.16) / 0.62;
          s = 0.08 + 0.84 * u;
          arcY = Math.sin(u * Math.PI) * 1.18;
        } else {
          const u = (p - 0.78) / 0.22;
          s = 0.92 + 0.08 * u;
        }
        const vx = THREE.MathUtils.lerp(this.wangVaultStartPos.x, this.wangVaultEndPos.x, s);
        const vz = THREE.MathUtils.lerp(this.wangVaultStartPos.z, this.wangVaultEndPos.z, s);
        const baseY = THREE.MathUtils.lerp(this.wangVaultStartPos.y, this.wangVaultEndPos.y, s);
        this.wang.root.position.set(vx, baseY + arcY, vz);
        lerpYaw(this.wang.root, this.wangVaultYaw, 16.0, dt);
        wangPose = 'fenceVault';
        wangActionProgress = p;
        if (p >= 1) {
          this.wangFenceVaultActive = false;
          this.wang.root.position.copy(this.wangVaultEndPos);
        }
      } else if (this.wangArriveWaypoints.length > 0) {
        const nextWp = this.wangArriveWaypoints[0];
        const wpRes = this.moveToward(
          this.wang.root,
          nextWp.x,
          nextWp.z,
          5.8,
          1.2,
          dt
        );
        this.wangMoveSpeed = wpRes.actualSpeed;
        wangPose = 'walk';
        if (wpRes.arrived) {
          this.wangArriveWaypoints.shift();
        }
      } else {
        const distToLeung = Math.hypot(
          this.leung.root.position.x - this.wang.root.position.x,
          this.leung.root.position.z - this.wang.root.position.z
        );
        const runSpd = distToLeung > 6.0 ? 5.6 : 4.2;
        const res = this.moveToward(
          this.wang.root,
          this.leung.root.position.x,
          this.leung.root.position.z,
          runSpd,
          1.7,
          dt
        );
        this.wangMoveSpeed = res.actualSpeed;
        wangPose = res.arrived ? 'idle' : 'walk';
        arrivedAtLeung = res.arrived;
      }

      if (
        !this.wangArriveSpoke &&
        (this.wangFenceVaultActive ||
          this.wangArriveWaypoints.length === 0 ||
          this.wang.root.position.distanceTo(this.leung.root.position) <= 15.0)
      ) {
        this.wang.dialogueCloud.showTemporaryLine(pickRandom(tr.wangArriveLines), 3.8);
        this.wangArriveSpoke = true;
      }

      if (this.complimentReactTimer <= 0) {
        if (isNight && !this.wangArriveSpoke && !this.wangFenceVaultActive) {
          // Before 王柏然 calls out / arrives at night, keep gazing up toward the sky near the balloon!
          this.centerLookYaw = this.computeBalloonSkyLookYaw(dt);
          lerpYaw(this.leung.root, this.centerLookYaw, 2.4, dt);
        } else {
          // 梁敏嬋 turns to face him impatiently once he calls out / arrives!
          const faceWangYaw = Math.atan2(
            this.wang.root.position.x - this.leung.root.position.x,
            this.wang.root.position.z - this.leung.root.position.z
          );
          lerpYaw(this.leung.root, faceWangYaw, 6.5, dt);
        }
      }
      leungPose = this.scoldAnimTimer > 0 ? 'scold' : 'waitLookUp';

      if (arrivedAtLeung || this.phaseTimer > 42.0) {
        this.wangArriveWaypoints = [];
        this.wangFenceVaultActive = false;
        this.wangFenceVaultProgress = 0;
        this.phase = 'groundScold';
        this.phaseTimer = 0;
        this.scoldAnimTimer = 3.8;
        const scoldPool =
          this.wangArriveStartDist >= 6.0
            ? tr.groundScoldPairs
            : tr.groundScoldPairs.filter(
                (pair) =>
                  !/(跑到喘|飛奔過|行過嚟|jogging over|sprinting over|stroll over)/i.test(
                    `${pair.leung} ${pair.wang}`
                  )
              );
        const pair = pickRandom(scoldPool.length > 0 ? scoldPool : tr.groundScoldPairs);
        this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
        this.leung.triggerScoldBurst();
        this.pendingWangReplyTimer = 2.3;
        this.pendingWangReplyText = pair.wang;
      }
    } else if (this.phase === 'groundScold') {
      // 梁敏嬋 scolds 王柏然 right at the balloon field before boarding!
      const faceWangYaw = Math.atan2(
        this.wang.root.position.x - this.leung.root.position.x,
        this.wang.root.position.z - this.leung.root.position.z
      );
      lerpYaw(this.leung.root, faceWangYaw, 8.0, dt);
      lerpYaw(this.wang.root, faceWangYaw + Math.PI, 8.0, dt);

      leungPose = this.scoldAnimTimer > 0 ? 'scold' : 'idle';
      wangPose = this.phaseTimer > 2.2 ? 'surrounded' : 'idle';

      if (this.phaseTimer >= 5.6) {
        // Choose a balloon that has two same-side adjacent seats free; otherwise wait for the next balloon!
        this.targetBalloonIndex = this.findBalloonWithAdjacentSeats();
        if (this.targetBalloonIndex < 0 && this.waitNextBalloonLineCooldown <= 0) {
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.waitNextBalloonLines), 3.8);
          this.waitNextBalloonLineCooldown = 7.0;
        }
        this.leungBoarded = false;
        this.wangBoarded = false;
        this.phase = 'walkToBalloon';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'walkToBalloon') {
      // If waiting for a balloon with adjacent side seats to become free, re-check continuously
      if (this.targetBalloonIndex < 0) {
        this.targetBalloonIndex = this.findBalloonWithAdjacentSeats();
      }
      const b =
        this.targetBalloonIndex >= 0
          ? this.balloonField.balloons[this.targetBalloonIndex]
          : undefined;

      if (this.phaseTimer > 42.0) {
        // Fallback if no balloon with adjacent seats became available in time
        this.phase = 'wangLeave';
        this.phaseTimer = 0;
      } else if (!b) {
        // Wait together politely at the field for the next balloon with adjacent side seats
        leungPose = 'waitLookUp';
        wangPose = 'idle';
      } else {
        // If our target balloon lost its adjacent side seats while we were walking/waiting, wait for the next one!
        if (this.findAdjacentSideSeats(this.targetBalloonIndex) === null) {
          if (this.waitNextBalloonLineCooldown <= 0) {
            this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.waitNextBalloonLines), 3.8);
            this.waitNextBalloonLineCooldown = 7.0;
          }
          const nextIdx = this.findBalloonWithAdjacentSeats(this.targetBalloonIndex);
          this.targetBalloonIndex = nextIdx;
          this.leungBoarded = false;
          this.wangBoarded = false;
          leungPose = 'waitLookUp';
          wangPose = 'idle';
        } else if (!b.isBoardable() && b.getPhase() !== 'descending') {
          // Target balloon already lifted off — switch to another boardable/descending balloon or wait politely
          const nextIdx = this.findBalloonWithAdjacentSeats(this.targetBalloonIndex);
          this.targetBalloonIndex = nextIdx;
          this.leungBoarded = false;
          this.wangBoarded = false;
          leungPose = 'waitLookUp';
          wangPose = 'idle';
        } else {
          const spot = b.boardingSpot;
          const radX = spot.x - b.padWorldPos.x;
          const radZ = spot.z - b.padWorldPos.z;
          const radLen = Math.hypot(radX, radZ) || 1;
          const tanX = -radZ / radLen;
          const tanZ = radX / radLen;

          const resL = this.moveToward(
            this.leung.root,
            spot.x - tanX * 0.55,
            spot.z - tanZ * 0.55,
            2.35,
            0.45,
            dt
          );
          this.leungMoveSpeed = resL.actualSpeed;
          leungPose = resL.arrived ? 'waitLookUp' : 'walk';

          const resW = this.moveToward(
            this.wang.root,
            spot.x + tanX * 0.55,
            spot.z + tanZ * 0.55,
            2.45,
            0.45,
            dt
          );
          this.wangMoveSpeed = resW.actualSpeed;
          wangPose = resW.arrived ? 'idle' : 'walk';

          if (resL.arrived) this.leungBoarded = true;
          if (resW.arrived) this.wangBoarded = true;

          if (this.leungBoarded && this.wangBoarded && b.isBoardable()) {
            const seats = this.findAdjacentSideSeats(this.targetBalloonIndex);
            if (seats) {
              this.ridingBalloonIndex = this.targetBalloonIndex;
              this.leungSeatIndex = seats[0];
              this.wangSeatIndex = seats[1];
              this.leungBoardStartPos.copy(this.leung.root.position);
              this.wangBoardStartPos.copy(this.wang.root.position);
              this.leungBoardStartYaw = this.leung.root.rotation.y;
              this.wangBoardStartYaw = this.wang.root.rotation.y;
              this.leungAgent.setMount({
                kind: 'balloon',
                balloonIndex: this.ridingBalloonIndex,
                seatIndex: this.leungSeatIndex,
              });
              this.wangAgent.setMount({
                kind: 'balloon',
                balloonIndex: this.ridingBalloonIndex,
                seatIndex: this.wangSeatIndex,
              });
              this.boardHopTimer = 0;
              this.phase = 'boardingBalloon';
              this.phaseTimer = 0;
              this.rideHasLiftedOff = false;
              this.rideSawFireworks = false;
              this.ridePhoneStage = 'waiting';
              this.ridePhoneTimer = 0;
              this.phoneShutterPending = false;
              this.ferrisGreetCooldown = 0;
              this.cloudBlowCooldown = 0;
              this.greetedFerrisRabbitNames.clear();
              this.disembarkKissTriggered = false;
              this.rideChatterTimer = 6.5;
              this.rideAscendDelay = 2.6;
              this.applyCoupleBalloonFocus();
              this.onOccupancyChanged();

              this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.boardBalloonLines), 3.5);
              this.pendingWangReplyTimer = 1.6;
              this.pendingWangReplyText = pickRandom(tr.wangBoardLines);
            } else {
              // No same-side adjacent pair left — wait for the next balloon!
              if (this.waitNextBalloonLineCooldown <= 0) {
                this.leung.dialogueCloud.showTemporaryLine(
                  pickRandom(tr.waitNextBalloonLines),
                  3.8
                );
                this.waitNextBalloonLineCooldown = 7.0;
              }
              this.targetBalloonIndex = this.findBalloonWithAdjacentSeats(this.targetBalloonIndex);
              this.leungBoarded = false;
              this.wangBoarded = false;
            }
          }
        }
      }
    } else if (this.phase === 'boardingBalloon') {
      // Staggered cute bouncy hop-in from outside the circular pad over the wicker basket rim!
      this.boardHopTimer += dt;
      const leungP = THREE.MathUtils.clamp(this.boardHopTimer / 0.98, 0, 1);
      const wangP = THREE.MathUtils.clamp((this.boardHopTimer - 0.24) / 0.98, 0, 1);
      leungPose = leungP < 1 ? 'boardHop' : 'rideHappy';
      leungActionProgress = leungP;
      wangPose = this.boardHopTimer >= 0.24 && wangP < 1 ? 'boardHop' : 'idle';
      wangActionProgress = wangP;
      if (this.boardHopTimer >= 1.26) {
        this.phase = 'riding';
        this.phaseTimer = 0;
      }
    } else if (this.phase === 'riding') {
      const b = this.balloonField.balloons[this.ridingBalloonIndex];
      if (!b) {
        this.ridingBalloonIndex = -1;
        this.leungSeatIndex = -1;
        this.wangSeatIndex = -1;
        this.phase = 'wanderWait';
        this.phaseTimer = 0;
        this.applyCoupleBalloonFocus();
        this.onOccupancyChanged();
      } else {
        // Trigger takeoff shortly after boarding if still docked
        if (this.rideAscendDelay > 0) {
          this.rideAscendDelay -= dt;
          if (this.rideAscendDelay <= 0 && b.getPhase() === 'docked') {
            b.requestAscend();
          }
        }

        // Between leaving the Ferris wheel and before fireworks begin, 王柏然 tries taking a photo
        // of 梁敏嬋 and then a couple selfie with his phone—failing at both and getting scolded!
        if (fireworksActive || this.rideSawFireworks || coupleEventMode !== 'none') {
          if (this.ridePhoneStage !== 'done') {
            this.ridePhoneStage = 'done';
            this.ridePhoneTimer = 0;
          }
        } else if (this.ridePhoneStage === 'waiting') {
          b.getWorldPosition(this.tmpBasketPos);
          const passedFerris =
            b.getAltitude() > 8.0 &&
            (this.tmpBasketPos.x < 2.0 || this.tmpBasketPos.z < 46.0) &&
            this.tmpBasketPos.x < 10.0;
          if (
            passedFerris &&
            this.ferrisGreetLookTimer <= 0 &&
            this.scoldAnimTimer <= 0 &&
            this.pendingWangReplyTimer <= 0 &&
            this.pendingLeungReplyTimer <= 0 &&
            !this.leung.dialogueCloud.isVisiblyShowing() &&
            !this.wang.dialogueCloud.isVisiblyShowing()
          ) {
            this.ridePhoneStage = 'photoPose';
            this.ridePhoneTimer = 2.4;
            this.rideChatterTimer = Math.max(this.rideChatterTimer, 10.0);
          }
        } else if (this.ridePhoneStage !== 'done') {
          this.ridePhoneTimer -= dt;
          if (this.ridePhoneStage === 'photoPose' && this.ridePhoneTimer <= 0) {
            this.wang.triggerPhoneFlash();
            this.phoneShutterPending = true;
            const pair = pickRandom(
              tr.ridePhotoFailPairs.length > 0 ? tr.ridePhotoFailPairs : tr.rideScoldPairs
            );
            this.clearPendingReply();
            this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.2);
            this.leung.triggerScoldBurst();
            this.scoldAnimTimer = 4.2;
            this.pendingWangReplyTimer = 2.2;
            this.pendingWangReplyText = pair.wang;
            this.pendingWangReplyFlinch = true;
            this.ridePhoneStage = 'photoScold';
            this.ridePhoneTimer = 6.0;
            this.rideChatterTimer = Math.max(this.rideChatterTimer, 10.0);
          } else if (this.ridePhoneStage === 'photoScold' && this.ridePhoneTimer <= 0) {
            this.ridePhoneStage = 'pauseBetween';
            this.ridePhoneTimer = 2.2;
            this.rideChatterTimer = Math.max(this.rideChatterTimer, 10.0);
          } else if (this.ridePhoneStage === 'pauseBetween' && this.ridePhoneTimer <= 0) {
            this.ridePhoneStage = 'selfiePose';
            this.ridePhoneTimer = 2.6;
            this.rideChatterTimer = Math.max(this.rideChatterTimer, 10.0);
          } else if (this.ridePhoneStage === 'selfiePose' && this.ridePhoneTimer <= 0) {
            this.wang.triggerPhoneFlash();
            this.phoneShutterPending = true;
            const pair = pickRandom(
              tr.rideSelfieFailPairs.length > 0 ? tr.rideSelfieFailPairs : tr.rideScoldPairs
            );
            this.clearPendingReply();
            this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.2);
            this.leung.triggerScoldBurst();
            this.scoldAnimTimer = 4.2;
            this.pendingWangReplyTimer = 2.2;
            this.pendingWangReplyText = pair.wang;
            this.pendingWangReplyFlinch = true;
            this.ridePhoneStage = 'selfieScold';
            this.ridePhoneTimer = 6.0;
            this.rideChatterTimer = Math.max(this.rideChatterTimer, 9.0);
          } else if (this.ridePhoneStage === 'selfieScold' && this.ridePhoneTimer <= 0) {
            this.ridePhoneStage = 'done';
            this.ridePhoneTimer = 0;
          }
        }

        // Mid-air banter: after fireworks, 100% sweet love talk (情話); before fireworks, view + playful scolding!
        if (b.getAltitude() > 5.0 && coupleEventMode === 'none' && !this.isRidePhoneSequenceActive()) {
          this.rideChatterTimer -= dt;
          if (this.rideChatterTimer <= 0) {
            if (this.rideSawFireworks) {
              this.rideChatterTimer = 7.2 + Math.random() * 2.8;
              const lovePool =
                tr.postFireworkLovePairs.length > 0
                  ? tr.postFireworkLovePairs
                  : tr.fireworkSweetPairs;
              const pair = pickRandom(lovePool);
              this.clearPendingReply();
              this.scoldAnimTimer = 0;
              this.wang.dialogueCloud.showTemporaryLine(pair.wang, 4.0);
              this.pendingLeungReplyTimer = 2.1;
              this.pendingLeungReplyText = pair.leung;
              this.fireworkRomanceTimer = 5.2;
            } else {
              this.rideChatterTimer = 8.5 + Math.random() * 3.5;
              if (Math.random() < 0.68) {
                const pair = pickRandom(tr.rideScoldPairs);
                this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
                this.leung.triggerScoldBurst();
                this.scoldAnimTimer = 3.8;
                this.pendingWangReplyTimer = 2.3;
                this.pendingWangReplyText = pair.wang;
              } else {
                this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.rideHappyLines), 3.8);
              }
            }
          }
        }

        if (coupleEventMode !== 'none') {
          this.scoldAnimTimer = 0;
          if (coupleEventMode === 'photo') {
            leungPose = 'photoSmile';
            wangPose = 'photoSmile';
          } else {
            leungPose = coupleEventMode;
            wangPose = coupleEventMode;
          }
        } else if (this.ridePhoneStage === 'photoPose') {
          leungPose = 'photoSmile';
          wangPose = 'phonePhoto';
        } else if (this.ridePhoneStage === 'photoScold' && this.ridePhoneTimer > 5.65) {
          leungPose = 'rideScold';
          wangPose = 'phonePhoto';
        } else if (this.ridePhoneStage === 'selfiePose') {
          leungPose = 'photoSmile';
          wangPose = 'phoneSelfie';
        } else if (this.ridePhoneStage === 'selfieScold' && this.ridePhoneTimer > 5.65) {
          leungPose = 'rideScold';
          wangPose = 'phoneSelfie';
        } else {
          leungPose = !this.rideSawFireworks && this.scoldAnimTimer > 0 ? 'rideScold' : 'rideHappy';
          wangPose = !this.rideSawFireworks && this.scoldAnimTimer > 0 ? 'surrounded' : 'idle';
        }

        // Ride the full scenic Ring Road loop and do a cute hop-out once the balloon returns and docks!
        if (b.getAltitude() > 5.0 || b.getPhase() === 'cruising') {
          this.rideHasLiftedOff = true;
        }
        if (this.rideHasLiftedOff && b.isBoardable() && b.getPhase() === 'docked') {
          const ex = b.exitSpot.x;
          const ez = b.exitSpot.z;
          const radX = ex - b.padWorldPos.x;
          const radZ = ez - b.padWorldPos.z;
          const radLen = Math.hypot(radX, radZ) || 1;
          const tanX = -radZ / radLen;
          const tanZ = radX / radLen;
          const lx = ex - tanX * 0.62;
          const lz = ez - tanZ * 0.62;
          const wx = ex + tanX * 0.62;
          const wz = ez + tanZ * 0.62;

          this.leungDisembarkStartPos.copy(this.leung.root.position);
          this.wangDisembarkStartPos.copy(this.wang.root.position);
          this.leungDisembarkStartYaw = this.leung.root.rotation.y;
          this.wangDisembarkStartYaw = this.wang.root.rotation.y;

          this.leungDisembarkEndPos.set(lx, sampleFieldGroundY(lx, lz), lz);
          this.wangDisembarkEndPos.set(wx, sampleFieldGroundY(wx, wz), wz);
          resolveBalloonPadExclusion(this.leungDisembarkEndPos, 0.45);
          resolveBalloonPadExclusion(this.wangDisembarkEndPos, 0.45);
          this.leungDisembarkEndPos.y = sampleFieldGroundY(
            this.leungDisembarkEndPos.x,
            this.leungDisembarkEndPos.z
          );
          this.wangDisembarkEndPos.y = sampleFieldGroundY(
            this.wangDisembarkEndPos.x,
            this.wangDisembarkEndPos.z
          );

          this.disembarkHopTimer = 0;
          this.phase = 'disembarkingBalloon';
          this.phaseTimer = 0;
          this.scoldAnimTimer = 0;
          this.clearPendingReply();
        }
      }
    } else if (this.phase === 'disembarkingBalloon') {
      // Staggered cute bouncy hop-out from the wicker basket onto the balloon field!
      // 王柏然 hops out first so he lands ready to welcome 梁敏嬋, then 梁敏嬋 hops out right after!
      this.disembarkHopTimer += dt;
      const wangP = THREE.MathUtils.clamp(this.disembarkHopTimer / 0.94, 0, 1);
      const leungP = THREE.MathUtils.clamp((this.disembarkHopTimer - 0.22) / 0.96, 0, 1);
      wangPose = wangP < 1 ? 'boardHop' : 'idle';
      wangActionProgress = wangP;
      leungPose = this.disembarkHopTimer >= 0.22 && leungP < 1 ? 'boardHop' : 'rideHappy';
      leungActionProgress = leungP;

      if (this.disembarkHopTimer >= 1.22) {
        this.leung.root.position.copy(this.leungDisembarkEndPos);
        this.wang.root.position.copy(this.wangDisembarkEndPos);
        this.ridingBalloonIndex = -1;
        this.leungSeatIndex = -1;
        this.wangSeatIndex = -1;
        this.leungAgent.setMount({ kind: 'ground' });
        this.wangAgent.setMount({ kind: 'ground' });
        this.phase = 'disembark';
        this.phaseTimer = 0;
        this.applyCoupleBalloonFocus();
        this.onOccupancyChanged();
        this.scoldAnimTimer = 0;
        this.disembarkKissTriggered = false;
        this.clearPendingReply();
      }
    } else if (this.phase === 'disembark') {
      // After hopping off the balloon, 梁敏嬋 steps close and gives her husband 王柏然 a sweet kiss!
      const faceWangYaw = Math.atan2(
        this.wang.root.position.x - this.leung.root.position.x,
        this.wang.root.position.z - this.leung.root.position.z
      );
      lerpYaw(this.leung.root, faceWangYaw, 9.0, dt);
      lerpYaw(this.wang.root, faceWangYaw + Math.PI, 9.0, dt);

      if (this.phaseTimer < 0.85) {
        // Beat 1: 梁敏嬋 steps happily right up beside 王柏然
        const stepRes = this.moveToward(
          this.leung.root,
          this.wang.root.position.x,
          this.wang.root.position.z,
          2.0,
          0.66,
          dt
        );
        this.leungMoveSpeed = stepRes.actualSpeed;
        leungPose = stepRes.arrived ? 'rideHappy' : 'walk';
        wangPose = 'idle';
      } else if (this.phaseTimer < 3.1) {
        // Beat 2: Sweet kiss moment! 梁敏嬋 leans in on tiptoe to kiss 王柏然 with floating hearts!
        if (!this.disembarkKissTriggered) {
          this.disembarkKissTriggered = true;
          this.leung.setHeartEyes(true);
          this.leung.triggerKissHeartBurst();
          const pair = pickRandom(tr.disembarkKissPairs);
          this.leung.dialogueCloud.showTemporaryLine(pair.leung, 3.8);
          this.pendingWangReplyTimer = 1.35;
          this.pendingWangReplyText = pair.wang;
          this.pendingWangReplyFlinch = false;
        }
        leungPose = 'kiss';
        wangPose = 'kissed';
      } else {
        // Beat 3: Warm smile after disembarking, then either walk to Aurora Glass Igloo or part ways!
        if (!this.morningDiscountFrenzy && this.complimentReactTimer <= 0) {
          this.leung.setHeartEyes(false);
        }
        leungPose = 'rideHappy';
        wangPose = 'idle';
      }

      if (this.phaseTimer >= 3.6) {
        if (!this.morningDiscountFrenzy && this.complimentReactTimer <= 0) {
          this.leung.setHeartEyes(false);
        }
        if (this.auroraBeds.length > 0 && Math.random() < BALLOON_WALK_TO_IGLOO_CHANCE) {
          const freeIndices = this.auroraBeds
            .map((_, idx) => idx)
            .filter((idx) => idx !== playerAuroraBedIndex);
          const bedIdx = freeIndices.length > 0 ? pickRandom(freeIndices) : 0;
          this.walkToIglooBedIndex = bedIdx;
          this.walkToIglooWaypoints = this.buildBalloonToIglooWaypoints(bedIdx);
          this.walkPairAnchor.set(
            (this.leung.root.position.x + this.wang.root.position.x) * 0.5,
            sampleFieldGroundY(
              (this.leung.root.position.x + this.wang.root.position.x) * 0.5,
              (this.leung.root.position.z + this.wang.root.position.z) * 0.5
            ),
            (this.leung.root.position.z + this.wang.root.position.z) * 0.5
          );
          const firstWp = this.walkToIglooWaypoints[0];
          this.walkPairYaw = firstWp
            ? Math.atan2(
                firstWp.x - this.walkPairAnchor.x,
                firstWp.z - this.walkPairAnchor.z
              )
            : this.leung.root.rotation.y;
          this.phase = 'walkToIgloo';
          this.phaseTimer = 0;
          this.clearPendingReply();
          const walkPair = pickRandom(tr.walkToIglooPairs);
          this.wang.dialogueCloud.showTemporaryLine(walkPair.wang, 4.2);
          this.pendingLeungReplyTimer = 2.0;
          this.pendingLeungReplyText = walkPair.leung;
        } else {
          this.phase = 'wangLeave';
          this.phaseTimer = 0;
        }
      }
    } else if (this.phase === 'walkToIgloo') {
      // Holding hands side-by-side walking out of the Balloon Field all the way to the Aurora Glass Igloo!
      this.leung.root.visible = true;
      this.wang.root.visible = true;
      const wp = this.walkToIglooWaypoints[0];
      if (!wp || this.phaseTimer > 55.0) {
        // Arrived inside the Aurora Glass Igloo — lie down together on the bed to watch the Northern Lights!
        const bedIdx = this.walkToIglooBedIndex >= 0 ? this.walkToIglooBedIndex : 0;
        this.walkToIglooWaypoints = [];
        this.activeAuroraBedIndex = bedIdx;
        this.lastNightActivity = 'nightIgloo';
        this.phase = 'nightIgloo';
        this.phaseTimer = 0;
        this.placeCoupleInAuroraIgloo(bedIdx);
        this.nightActivityTimer = 40 + Math.random() * 12;
        this.nightChatterTimer = 2.0;
        leungPose = 'lieAurora';
        wangPose = 'lieAurora';
      } else {
        const goalDx = wp.x - this.walkPairAnchor.x;
        const goalDz = wp.z - this.walkPairAnchor.z;
        const goalDist = Math.hypot(goalDx, goalDz);
        const walkSpeed = 2.25;
        // Steer around balloon pads only on the first couple of waypoints inside the field
        const insideField = this.walkToIglooWaypoints.length >= 5;
        let stepDirX = goalDx;
        let stepDirZ = goalDz;
        if (insideField) {
          const steer = steerAroundBalloonPads(
            this.walkPairAnchor.x,
            this.walkPairAnchor.z,
            wp.x,
            wp.z,
            0.75
          );
          stepDirX = steer.x - this.walkPairAnchor.x;
          stepDirZ = steer.z - this.walkPairAnchor.z;
        }
        const dirLen = Math.hypot(stepDirX, stepDirZ) || 1;
        const step = Math.min(goalDist, walkSpeed * dt);
        this.walkPairAnchor.x += (stepDirX / dirLen) * step;
        this.walkPairAnchor.z += (stepDirZ / dirLen) * step;
        if (insideField) {
          resolveBalloonPadExclusion(this.walkPairAnchor, 0.72);
        }
        this.walkPairAnchor.y = sampleFieldGroundY(
          this.walkPairAnchor.x,
          this.walkPairAnchor.z
        );

        const targetYaw = Math.atan2(stepDirX, stepDirZ);
        let yawDiff = targetYaw - this.walkPairYaw;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        this.walkPairYaw += yawDiff * (1 - Math.exp(-7.5 * dt));

        // Left perpendicular of forward (sin(yaw), cos(yaw)) is (cos(yaw), -sin(yaw))
        const leftX = Math.cos(this.walkPairYaw);
        const leftZ = -Math.sin(this.walkPairYaw);
        const halfGap = 0.31;
        const lx = this.walkPairAnchor.x + leftX * halfGap;
        const lz = this.walkPairAnchor.z + leftZ * halfGap;
        const wx = this.walkPairAnchor.x - leftX * halfGap;
        const wz = this.walkPairAnchor.z - leftZ * halfGap;

        const blendK = 1 - Math.exp(-10.0 * dt);
        this.leung.root.position.x = THREE.MathUtils.lerp(this.leung.root.position.x, lx, blendK);
        this.leung.root.position.z = THREE.MathUtils.lerp(this.leung.root.position.z, lz, blendK);
        this.leung.root.position.y = sampleFieldGroundY(
          this.leung.root.position.x,
          this.leung.root.position.z
        );
        this.wang.root.position.x = THREE.MathUtils.lerp(this.wang.root.position.x, wx, blendK);
        this.wang.root.position.z = THREE.MathUtils.lerp(this.wang.root.position.z, wz, blendK);
        this.wang.root.position.y = sampleFieldGroundY(
          this.wang.root.position.x,
          this.wang.root.position.z
        );

        lerpYaw(this.leung.root, this.walkPairYaw, 9.0, dt);
        lerpYaw(this.wang.root, this.walkPairYaw, 9.0, dt);
        this.leungMoveSpeed = walkSpeed;
        this.wangMoveSpeed = walkSpeed;
        leungPose = 'holdHandWalk';
        wangPose = 'holdHandWalk';

        if (Math.hypot(wp.x - this.walkPairAnchor.x, wp.z - this.walkPairAnchor.z) <= 0.75) {
          this.walkToIglooWaypoints.shift();
        }
      }
    } else if (this.phase === 'wangLeave') {
      // 王柏然 strolls back out of the balloon field waving goodbye; 梁敏嬋 resumes waiting!
      const exit = balloonFieldLocalToWorldXZ(0.8, -20.5);
      const resW = this.moveToward(this.wang.root, exit.x, exit.z, 2.55, 0.7, dt);
      this.wangMoveSpeed = resW.actualSpeed;
      wangPose = 'leave';
      leungPose = 'idle';

      if (resW.arrived || this.phaseTimer > 12.0) {
        if (isNight && !isGlobalCinematic) {
          this.nightInitialBalloonTimer = 0;
          this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally);
        } else if (isMorning && !isGlobalCinematic) {
          this.enterRandomMorningActivity(false, isWangBusyExternally);
        } else {
          this.enterWeightedDayActivity(false, isWangBusyExternally);
        }
      }
    } else if (this.phase === 'walkToActivity') {
      // If the player hopped into the Lamborghini while the couple was walking toward it, pick another activity!
      if (this.walkDestKind === 'coupleLambo' && isPlayerDrivingLambo) {
        if (isNight) {
          this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally, false, true);
        } else if (isMorning) {
          this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic, true);
        } else {
          this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic, true);
        }
      } else {
        // Smoothly walk side-by-side from their previous location to their next activity (no teleporting!)
        const wp = this.walkDestWaypoints[0];
        const walkSpeed = 2.6;
        const timedOut = this.phaseTimer > 65.0;
        let arrived = !wp;

        if (!arrived && wp && !timedOut) {
          const resL = this.moveToward(this.leung.root, wp.x, wp.z, walkSpeed, 0.9, dt);
          this.leungMoveSpeed = resL.actualSpeed;
          leungPose = resL.arrived ? 'idle' : 'walk';

          let wangArrived = true;
          if (this.walkIncludesWang && !isWangBusyExternally) {
            const resW = this.moveToward(
              this.wang.root,
              wp.x - 0.85,
              wp.z + 0.35,
              walkSpeed + 0.15,
              1.25,
              dt
            );
            this.wangMoveSpeed = resW.actualSpeed;
            wangPose = resW.arrived ? 'idle' : 'walk';
            wangArrived = resW.arrived;
          } else {
            // While 梁敏嬋 walks solo to the balloon field, 王柏然 walks to / drives the existing Lambo without teleporting!
            wangPose = this.updateWangSoloLambo(dt, isWangBusyExternally, isPlayerDrivingLambo);
          }

          if (resL.arrived && wangArrived) {
            this.walkDestWaypoints.shift();
            if (this.walkDestWaypoints.length === 0) {
              arrived = true;
            }
          }
        } else if (timedOut) {
          // Never teleport on timeout—simply pick a fresh activity from their current location!
          this.phaseTimer = 0;
          if (isNight) {
            this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally, false, isPlayerDrivingLambo);
          } else if (isMorning) {
            this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic, isPlayerDrivingLambo);
          } else {
            this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic, isPlayerDrivingLambo);
          }
        }

        if (arrived) {
          if (this.walkDestKind === 'coupleLambo') {
            this.director.setMode('couple');
            this.phase = 'coupleLambo';
            this.phaseTimer = 0;
            const cPos = this.coupleLambo.root.position;
            this.lamboProgress = this.findNearestLamboProgress(cPos.x, cPos.z);
            this.wangAgent.setMount({ kind: 'lambo', seat: 'driver' });
            this.leungAgent.setMount({ kind: 'lambo', seat: 'passenger' });
            this.nightActivityTimer = 38 + Math.random() * 16;
            this.nightChatterTimer = 2.4;
          } else if (this.walkDestKind === 'nightBoating') {
            this.director.setMode('couple');
            this.phase = 'nightBoating';
            this.phaseTimer = 0;
            this.boatDocking = false;
            this.coupleBoat.root.visible = true;
            this.wangAgent.setMount({ kind: 'boat', seat: 'rower' });
            this.leungAgent.setMount({ kind: 'boat', seat: 'passenger' });
            this.coupleBoat.root.position.set(LAKE_DOCK.x, WATER_SURFACE_Y, LAKE_DOCK.tipZ - 1.1);
            this.nightBoatProgress = this.findNearestBoatProgress(LAKE_DOCK.x, LAKE_DOCK.tipZ - 1.1);
            this.syncCoupleToBoat(dt, elapsed);
            this.nightActivityTimer = 36 + Math.random() * 14;
            this.nightChatterTimer = 2.2;
          } else if (this.walkDestKind === 'nightIgloo') {
            this.phase = 'nightIgloo';
            this.phaseTimer = 0;
            this.activeAuroraBedIndex = this.walkDestBedIndex;
            this.placeCoupleInAuroraIgloo(this.walkDestBedIndex);
            this.nightActivityTimer = 38 + Math.random() * 12;
            this.nightChatterTimer = 2.0;
          } else {
            // Arrived at the Hot Air Balloon Field center!
            this.phase = 'wanderWait';
            this.phaseTimer = 0;
            this.wanderPauseTimer = 2.0;
            this.afternoonBalloonStayTimer = 26 + Math.random() * 14;
            this.dateCooldown = this.walkDestIsNight
              ? 14 + Math.random() * 8
              : 16 + Math.random() * 12;
            this.pickNextWanderTarget();
          }
        }
      }
    } else if (this.phase === 'coupleLambo') {
      // Both 王柏然 & 梁敏嬋 cruising together around the Ring Road in the existing village Lamborghini!
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = false;
      this.syncCoupleToLambo(dt, true);
      leungPose = 'boatSit';
      wangPose = 'diningEat';

      if (this.lamboParking) {
        // Drive smoothly along the Ring Road until reaching the village entrance (diagonally opposite 256 Residence) to park!
        this.lamboParkingTimer += dt;
        const cPos = this.coupleLambo.root.position;
        const distToEntrance = Math.hypot(
          cPos.x - VILLAGE_ENTRANCE_DROP_SPOT.x,
          cPos.z - VILLAGE_ENTRANCE_DROP_SPOT.z
        );
        if (distToEntrance <= 3.4 || this.lamboParkingTimer >= 26.0) {
          // Pull neatly to a stop at the village entrance!
          const forPatrol = this.lamboParkForPatrol;
          this.lamboParking = false;
          this.lamboParkForPatrol = false;
          this.disembarkVehicleOntoGround();
          if (forPatrol) {
            this.patrolReadyFromLambo = true;
          } else if (Math.random() < 0.65) {
            // Most often after parking at the village entrance, stroll into the village together to shop for clothes!
            this.clearPendingReply();
            this.resetMorningTryOnVisuals();
            this.phase = 'nightShopping';
            this.phaseTimer = 0;
            this.setLeungOwned(true);
            this.setWangOwned(true);
            this.nightShopSubPhase = 'arriving';
            this.nightActivityTimer = 32 + Math.random() * 12;
            this.morningTryOnSwapTimer = 1.8;
            this.nightChatterTimer = 3.0;
          } else if (isNight) {
            this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally, false, isPlayerDrivingLambo);
          } else if (isMorning) {
            this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic, isPlayerDrivingLambo);
          } else {
            this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic, isPlayerDrivingLambo);
          }
        }
      } else {
        this.nightChatterTimer -= dt;
        if (this.nightChatterTimer <= 0) {
          this.nightChatterTimer = 8.5 + Math.random() * 4.0;
          const pairs = tr.coupleLamboPairs;
          if (pairs && pairs.length > 0) {
            const pair = pickRandom(pairs);
            this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
            this.pendingWangReplyTimer = 2.2;
            this.pendingWangReplyText = pair.wang;
            this.pendingWangReplyFlinch = false;
          }
        }

        this.nightActivityTimer -= dt;
        if (this.nightActivityTimer <= 0) {
          // Cruise to the village entrance (256斜對面) to park before stepping out!
          this.lamboParking = true;
          this.lamboParkingTimer = 0;
          this.lamboParkForPatrol = false;
        }
      }
    } else if (this.phase === 'nightIgloo') {
      // Lying together in the Finnish Aurora Glass Igloo releasing/watching the Northern Lights!
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = false;
      if (this.activeAuroraBedIndex >= 0) {
        this.placeCoupleInAuroraIgloo(this.activeAuroraBedIndex);
      }
      leungPose = 'lieAurora';
      wangPose = 'lieAurora';

      this.nightChatterTimer -= dt;
      if (this.nightChatterTimer <= 0) {
        this.nightChatterTimer = 8.5 + Math.random() * 4.0;
        const pair = pickRandom(tr.nightIglooPairs);
        this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
        this.pendingWangReplyTimer = 2.2;
        this.pendingWangReplyText = pair.wang;
        this.pendingWangReplyFlinch = false;
      }

      this.nightActivityTimer -= dt;
      if (this.nightActivityTimer <= 0) {
        if (isNight) {
          this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally);
        } else if (isMorning) {
          this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
        } else {
          this.returnToBalloonField(false);
        }
      }
    } else if (this.phase === 'nightBoating') {
      // Rowing together on the Big Lake, then smoothly rowing back to the Lake Dock before stepping ashore!
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = true;
      leungPose = 'boatSit';
      wangPose = 'boatRow';

      if (this.boatDocking) {
        const boat = this.coupleBoat.root;
        const dockX = LAKE_DOCK.x;
        const dockZ = LAKE_DOCK.tipZ - 1.1;
        const dx = dockX - boat.position.x;
        const dz = dockZ - boat.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 1.25 || this.phaseTimer > 75.0) {
          this.boatDocking = false;
          if (isNight) {
            this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally);
          } else if (isMorning) {
            this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
          } else {
            this.enterWeightedDayActivity(false, isWangBusyExternally || isGlobalCinematic);
          }
        } else {
          const yaw = Math.atan2(dx, dz);
          lerpYaw(boat, yaw, 5.5, dt);
          const step = Math.min(dist, 3.6 * dt);
          boat.position.x += (dx / dist) * step;
          boat.position.z += (dz / dist) * step;
          this.nightBoatPull = this.coupleBoat.updateOars(dt, elapsed);
          const fx = Math.sin(boat.rotation.y);
          const fz = Math.cos(boat.rotation.y);
          this.wang.root.position.set(
            boat.position.x - fx * 0.34,
            boat.position.y - 0.09,
            boat.position.z - fz * 0.34
          );
          this.wang.root.rotation.set(boat.rotation.x * 0.5, boat.rotation.y, boat.rotation.z * 0.6);
          this.leung.root.position.set(
            boat.position.x + fx * 0.54,
            boat.position.y - 0.02,
            boat.position.z + fz * 0.54
          );
          this.leung.root.rotation.set(boat.rotation.x * 0.5, boat.rotation.y, boat.rotation.z * 0.6);
        }
      } else {
        this.syncCoupleToBoat(dt, elapsed);

        this.nightChatterTimer -= dt;
        if (this.nightChatterTimer <= 0) {
          this.nightChatterTimer = 8.5 + Math.random() * 4.0;
          const pair = pickRandom(isNight ? tr.nightBoatPairs : tr.dayBoatPairs);
          this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
          this.pendingWangReplyTimer = 2.2;
          this.pendingWangReplyText = pair.wang;
          this.pendingWangReplyFlinch = false;
        }

        this.nightActivityTimer -= dt;
        if (this.nightActivityTimer <= 0) {
          this.boatDocking = true;
        }
      }
    } else if (this.phase === 'nightShopping') {
      // Shopping for clothes together at the village boutique at night!
      this.setLeungOwned(true);
      this.setWangOwned(true);
      this.coupleBoat.root.visible = false;

      if (this.nightShopSubPhase === 'arriving') {
        const resL = this.moveToward(
          this.leung.root,
          this.shopBrowseSpot.x,
          this.shopBrowseSpot.z,
          2.1,
          0.25,
          dt
        );
        const resW = this.moveToward(
          this.wang.root,
          this.wangShopBrowseSpot.x,
          this.wangShopBrowseSpot.z,
          2.15,
          0.25,
          dt
        );
        this.leungMoveSpeed = resL.actualSpeed;
        this.wangMoveSpeed = resW.actualSpeed;
        leungPose = resL.arrived ? 'rideHappy' : 'walk';
        wangPose = resW.arrived ? 'idle' : 'walk';
        if (resL.arrived && resW.arrived) {
          this.nightShopSubPhase = 'browsing';
          const pair = pickRandom(isNight ? tr.nightShopPairs : tr.dayShopPairs);
          this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
          this.pendingWangReplyTimer = 2.1;
          this.pendingWangReplyText = pair.wang;
          this.pendingWangReplyFlinch = false;
          this.nightChatterTimer = 8.0 + Math.random() * 3.5;
          this.morningTryOnSwapTimer = 2.2;
        }
      } else if (this.nightShopSubPhase === 'browsing') {
        const baseYaw = Math.atan2(
          CLOTHING_STALL.x - this.leung.root.position.x,
          CLOTHING_STALL.z - this.leung.root.position.z
        );
        const admireSway = this.morningDiscountFrenzy
          ? Math.sin(elapsed * 4.4) * 0.72
          : Math.sin(elapsed * 1.6) * 0.45;
        lerpYaw(this.leung.root, baseYaw + admireSway, this.morningDiscountFrenzy ? 7.5 : 4.5, dt);
        leungPose = 'rideHappy';

        // 王柏然 turns warmly toward 梁敏嬋 admiring her outfits!
        const wangFaceLeungYaw = Math.atan2(
          this.leung.root.position.x - this.wang.root.position.x,
          this.leung.root.position.z - this.wang.root.position.z
        );
        lerpYaw(this.wang.root, wangFaceLeungYaw, 5.5, dt);
        wangPose = this.morningDiscountFrenzy ? 'wave' : 'idle';

        // Randomly try on boutique outfits
        this.morningTryOnSwapTimer -= dt;
        if (this.morningTryOnSwapTimer <= 0) {
          if (this.morningDiscountFrenzy) {
            this.swapLeungToRandomOutfit(this.morningTryOnCount % 2 === 0);
            this.morningTryOnSwapTimer = 1.45 + Math.random() * 0.45;
          } else if (this.morningTryOnCount < 4) {
            this.swapLeungToRandomOutfit(false);
            this.morningTryOnSwapTimer = 5.2 + Math.random() * 2.0;
          } else {
            this.morningTryOnSwapTimer = 5.0;
          }
        }

        if (!this.morningDiscountFrenzy) {
          this.nightChatterTimer -= dt;
          if (this.nightChatterTimer <= 0) {
            this.nightChatterTimer = 8.5 + Math.random() * 3.5;
            const pair = pickRandom(isNight ? tr.nightShopPairs : tr.dayShopPairs);
            this.leung.dialogueCloud.showTemporaryLine(pair.leung, 4.0);
            this.pendingWangReplyTimer = 2.1;
            this.pendingWangReplyText = pair.wang;
            this.pendingWangReplyFlinch = false;
          }
        }

        this.nightActivityTimer -= dt;
        if (this.nightActivityTimer <= 0) {
          this.resetMorningTryOnVisuals();
          this.leung.dialogueCloud.showTemporaryLine(pickRandom(tr.morningShopFinishLines), 3.8);
          this.nightShopSubPhase = 'leaving';
        }
      } else {
        const resL = this.moveToward(
          this.leung.root,
          this.shopApproachSpot.x,
          this.shopApproachSpot.z,
          2.05,
          0.55,
          dt
        );
        const resW = this.moveToward(
          this.wang.root,
          this.wangShopApproachSpot.x,
          this.wangShopApproachSpot.z,
          2.1,
          0.55,
          dt
        );
        this.leungMoveSpeed = resL.actualSpeed;
        this.wangMoveSpeed = resW.actualSpeed;
        leungPose = 'walk';
        wangPose = 'walk';
        if ((resL.arrived && resW.arrived) || this.phaseTimer > 65.0) {
          if (isNight) {
            this.enterRandomNightActivity(playerAuroraBedIndex, isWangBusyExternally);
          } else if (isMorning) {
            this.enterRandomMorningActivity(false, isWangBusyExternally || isGlobalCinematic);
          } else {
            this.returnToBalloonField(false);
          }
        }
      }
    }

    // Shopping kick override when 梁敏嬋 scolds & kicks 訓覺兔 into the high sky!
    if (this.shopKickMode !== 'none') {
      if (!this.isLeungShopping()) {
        this.shopKickMode = 'none';
        this.shopKickProgress = 0;
      } else {
        lerpYaw(this.leung.root, this.shopKickTargetYaw, 15.0, dt);
        leungPose = this.shopKickMode === 'kick' ? 'kick' : 'scold';
        leungActionProgress = this.shopKickMode === 'kick' ? this.shopKickProgress : 0;
      }
    }

    // Happy flattered reaction when the player rabbit compliments 梁敏嬋!
    if (
      this.shopKickMode === 'none' &&
      this.complimentReactTimer > 0 &&
      this.leung.root.visible &&
      this.phase !== 'riding' &&
      this.phase !== 'morningAway' &&
      this.phase !== 'walkToBalloon' &&
      this.phase !== 'walkToIgloo' &&
      this.phase !== 'nightIgloo' &&
      this.phase !== 'nightBoating' &&
      !(this.phase === 'morningShopping' && this.morningShopSubPhase === 'leaving') &&
      !(this.phase === 'nightShopping' && this.nightShopSubPhase === 'leaving')
    ) {
      if (this.phase === 'wanderWait') {
        this.wanderPauseTimer = Math.max(this.wanderPauseTimer, 0.35);
      }
      lerpYaw(this.leung.root, this.complimentTargetYaw, 8.5, dt);
      leungPose = 'rideHappy';
    }

    // Update 3D doll animations & floating dialogue clouds (only when owned by Director!)
    if (this.director.isLeungOwnedByDirector() && this.leung.root.visible) {
      this.leung.update({
        dt,
        elapsed,
        pose: leungPose,
        moveSpeed: this.leungMoveSpeed,
        actionProgress: leungActionProgress,
      });
      const leungDist =
        this.phase === 'riding' ||
        this.phase === 'boardingBalloon' ||
        this.phase === 'disembarkingBalloon'
          ? Math.hypot(
              this.leung.root.position.x - listenerPos.x,
              this.leung.root.position.z - listenerPos.z
            )
          : this.leung.root.position.distanceTo(listenerPos);
      this.leung.dialogueCloud.update(dt, elapsed, false, leungDist, false, isNight);
    }

    if (this.director.isWangOwnedByDirector() && this.wang.root.visible) {
      this.wang.update({
        dt,
        elapsed,
        pose: wangPose,
        moveSpeed: this.wangMoveSpeed,
        rowingPull: this.phase === 'nightBoating' ? this.nightBoatPull : 0,
        actionProgress: wangActionProgress,
      });
      const wangDist =
        this.phase === 'riding' ||
        this.phase === 'boardingBalloon' ||
        this.phase === 'disembarkingBalloon'
          ? Math.hypot(
              this.wang.root.position.x - listenerPos.x,
              this.wang.root.position.z - listenerPos.z
            )
          : this.wang.root.position.distanceTo(listenerPos);
      this.wang.dialogueCloud.update(dt, elapsed, false, wangDist, false, isNight);
    }
  }

  public setBasketWarmGlow(amount: number): void {
    this.wang.setBasketWarmGlow(amount);
    this.leung.setBasketWarmGlow(amount);
  }

  /**
   * Snaps 梁敏嬋 & 王柏然 cleanly to their basket seats right after `balloonField.updateMatrixWorld()`
   * so they move and sway in lockstep with the hot air balloon with zero 1-frame lag!
   */
  public syncToBalloonBasket(photoTarget?: THREE.Vector3): void {
    if (
      (this.phase !== 'riding' &&
        this.phase !== 'boardingBalloon' &&
        this.phase !== 'disembarkingBalloon') ||
      this.ridingBalloonIndex < 0
    ) {
      return;
    }
    const b = this.balloonField.balloons[this.ridingBalloonIndex];
    if (!b) return;

    if (this.phase === 'disembarkingBalloon') {
      const placeHoppingOut = (
        root: THREE.Group,
        startPos: THREE.Vector3,
        startYaw: number,
        endPos: THREE.Vector3,
        p: number,
        arcHeight: number
      ) => {
        const toEndYaw = Math.atan2(endPos.x - startPos.x, endPos.z - startPos.z);
        if (p <= 0) {
          root.position.copy(startPos);
          root.rotation.set(0, startYaw, 0);
        } else if (p < 0.2) {
          const u = p / 0.2;
          root.position.set(startPos.x, startPos.y, startPos.z);
          let diff = toEndYaw - startYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          root.rotation.set(0, startYaw + diff * u, 0);
        } else if (p < 0.8) {
          const u = (p - 0.2) / 0.6;
          const s = u * u * (3 - 2 * u);
          const x = THREE.MathUtils.lerp(startPos.x, endPos.x, s);
          const z = THREE.MathUtils.lerp(startPos.z, endPos.z, s);
          const baseY = THREE.MathUtils.lerp(startPos.y, endPos.y, s);
          const y = baseY + Math.sin(u * Math.PI) * arcHeight;
          root.position.set(x, y, z);
          // Playful 360° mid-air spin as they hop out over the wicker basket rim!
          const spinYaw = toEndYaw + u * Math.PI * 2;
          root.rotation.set(0, spinYaw, 0);
        } else {
          const u = (p - 0.8) / 0.2;
          const bounceY = Math.sin(u * Math.PI) * 0.2;
          root.position.set(endPos.x, endPos.y + bounceY, endPos.z);
          root.rotation.set(0, toEndYaw, 0);
        }
      };

      const wangP = THREE.MathUtils.clamp(this.disembarkHopTimer / 0.94, 0, 1);
      const leungP = THREE.MathUtils.clamp((this.disembarkHopTimer - 0.22) / 0.96, 0, 1);
      placeHoppingOut(
        this.wang.root,
        this.wangDisembarkStartPos,
        this.wangDisembarkStartYaw,
        this.wangDisembarkEndPos,
        wangP,
        1.88
      );
      placeHoppingOut(
        this.leung.root,
        this.leungDisembarkStartPos,
        this.leungDisembarkStartYaw,
        this.leungDisembarkEndPos,
        leungP,
        1.94
      );
      return;
    }

    if (this.phase === 'boardingBalloon') {
      const placeHopping = (
        root: THREE.Group,
        seatIdx: number,
        startPos: THREE.Vector3,
        startYaw: number,
        p: number,
        arcHeight: number
      ) => {
        const seat = b.seats[seatIdx];
        if (!seat) return;
        seat.getWorldPosition(this.tmpSeatPos);
        seat.getWorldQuaternion(this.tmpSeatQuat);
        this.tmpSeatEuler.setFromQuaternion(this.tmpSeatQuat, 'YXZ');
        const toSeatYaw = Math.atan2(
          this.tmpSeatPos.x - startPos.x,
          this.tmpSeatPos.z - startPos.z
        );
        if (p <= 0) {
          root.position.copy(startPos);
          root.rotation.set(0, startYaw, 0);
        } else if (p < 0.2) {
          const u = p / 0.2;
          root.position.set(startPos.x, startPos.y, startPos.z);
          let diff = toSeatYaw - startYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          root.rotation.set(0, startYaw + diff * u, 0);
        } else if (p < 0.8) {
          const u = (p - 0.2) / 0.6;
          const s = u * u * (3 - 2 * u);
          const x = THREE.MathUtils.lerp(startPos.x, this.tmpSeatPos.x, s);
          const z = THREE.MathUtils.lerp(startPos.z, this.tmpSeatPos.z, s);
          const baseY = THREE.MathUtils.lerp(startPos.y, this.tmpSeatPos.y, s);
          const y = baseY + Math.sin(u * Math.PI) * arcHeight;
          root.position.set(x, y, z);
          // Cute playful 360° spin as they hop over the basket rim!
          const spinYaw = toSeatYaw + u * Math.PI * 2;
          root.rotation.set(0, spinYaw, 0);
        } else {
          const u = (p - 0.8) / 0.2;
          const bounceY = Math.sin(u * Math.PI) * 0.2;
          root.position.set(this.tmpSeatPos.x, this.tmpSeatPos.y + bounceY, this.tmpSeatPos.z);
          root.rotation.set(0, this.tmpSeatEuler.y, 0);
        }
      };

      const leungP = THREE.MathUtils.clamp(this.boardHopTimer / 0.98, 0, 1);
      const wangP = THREE.MathUtils.clamp((this.boardHopTimer - 0.24) / 0.98, 0, 1);
      placeHopping(
        this.leung.root,
        this.leungSeatIndex,
        this.leungBoardStartPos,
        this.leungBoardStartYaw,
        leungP,
        1.92
      );
      placeHopping(
        this.wang.root,
        this.wangSeatIndex,
        this.wangBoardStartPos,
        this.wangBoardStartYaw,
        wangP,
        1.98
      );
      return;
    }

    const placeOnSeat = (root: THREE.Group, seatIdx: number) => {
      const seat = b.seats[seatIdx];
      if (!seat) return;
      seat.getWorldPosition(this.tmpSeatPos);
      seat.getWorldQuaternion(this.tmpSeatQuat);
      this.tmpSeatEuler.setFromQuaternion(this.tmpSeatQuat, 'YXZ');
      root.position.copy(this.tmpSeatPos);
      root.rotation.set(0, this.tmpSeatEuler.y, 0);
    };

    placeOnSeat(this.leung.root, this.leungSeatIndex);
    placeOnSeat(this.wang.root, this.wangSeatIndex);

    // Always face OUTWARD over the shared side of the basket (never facing inward when on the back/side edges!)
    b.getWorldPosition(this.tmpBasketPos);
    const outX = (this.leung.root.position.x + this.wang.root.position.x) * 0.5 - this.tmpBasketPos.x;
    const outZ = (this.leung.root.position.z + this.wang.root.position.z) * 0.5 - this.tmpBasketPos.z;
    if (Math.hypot(outX, outZ) > 0.05) {
      const outwardYaw = Math.atan2(outX, outZ);
      this.leung.root.rotation.y = outwardYaw;
      this.wang.root.rotation.y = outwardYaw;
    }

    if (photoTarget) {
      // Posing together for the player's camera inside the balloon basket!
      const ldx = photoTarget.x - this.leung.root.position.x;
      const ldz = photoTarget.z - this.leung.root.position.z;
      if (Math.hypot(ldx, ldz) > 0.05) {
        this.leung.root.rotation.y = Math.atan2(ldx, ldz);
      }
      const wdx = photoTarget.x - this.wang.root.position.x;
      const wdz = photoTarget.z - this.wang.root.position.z;
      if (Math.hypot(wdx, wdz) > 0.05) {
        this.wang.root.rotation.y = Math.atan2(wdx, wdz);
      }
      return;
    }

    // When greeting Ferris wheel rabbits, turn & lean slightly out over the basket rim toward them!
    if (this.ferrisGreetLookTimer > 0) {
      const ldx = this.ferrisGreetTargetPos.x - this.leung.root.position.x;
      const ldz = this.ferrisGreetTargetPos.z - this.leung.root.position.z;
      const lLen = Math.hypot(ldx, ldz);
      if (lLen > 0.05) {
        this.leung.root.rotation.y = Math.atan2(ldx, ldz);
        this.leung.root.position.x += (ldx / lLen) * 0.28;
        this.leung.root.position.z += (ldz / lLen) * 0.28;
      }
      const wdx = this.ferrisGreetTargetPos.x - this.wang.root.position.x;
      const wdz = this.ferrisGreetTargetPos.z - this.wang.root.position.z;
      const wLen = Math.hypot(wdx, wdz);
      if (wLen > 0.05) {
        this.wang.root.rotation.y = Math.atan2(wdx, wdz);
        this.wang.root.position.x += (wdx / wLen) * 0.28;
        this.wang.root.position.z += (wdz / wLen) * 0.28;
      }
      return;
    }

    // Always keep 王柏然's phone photo hand synced to whichever arm is on the OUTSIDE of the basket rim!
    {
      const dx = this.wang.root.position.x - this.leung.root.position.x;
      const dz = this.wang.root.position.z - this.leung.root.position.z;
      if (Math.hypot(dx, dz) > 0.05 && Math.hypot(outX, outZ) > 0.05) {
        const wangFaceLeungYaw = Math.atan2(dx, dz) + Math.PI;
        const leftDotOut = Math.cos(wangFaceLeungYaw) * outX - Math.sin(wangFaceLeungYaw) * outZ;
        this.wang.setPhoneHand(leftDotOut >= 0 ? 'left' : 'right');
      }
    }

    // When 王柏然 is taking a phone photo of 梁敏嬋, face each other; for selfie, lean slightly toward his outstretched phone!
    if (this.ridePhoneStage === 'photoPose') {
      const dx = this.wang.root.position.x - this.leung.root.position.x;
      const dz = this.wang.root.position.z - this.leung.root.position.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const yaw = Math.atan2(dx, dz);
        this.leung.root.rotation.y = yaw;
        this.wang.root.rotation.y = yaw + Math.PI;
      }
      return;
    }
    if (this.ridePhoneStage === 'selfiePose') {
      const dx = this.wang.root.position.x - this.leung.root.position.x;
      const dz = this.wang.root.position.z - this.leung.root.position.z;
      const sep = Math.hypot(dx, dz);
      if (sep > 0.05) {
        // Angle 梁敏嬋 slightly toward 王柏然's raised selfie phone right in front of them
        const phoneApproxX = this.wang.root.position.x + Math.sin(this.wang.root.rotation.y) * 0.85;
        const phoneApproxZ = this.wang.root.position.z + Math.cos(this.wang.root.rotation.y) * 0.85;
        this.leung.root.rotation.y = Math.atan2(
          phoneApproxX - this.leung.root.position.x,
          phoneApproxZ - this.leung.root.position.z
        );
      }
      return;
    }

    // When scolding or whispering sweet love words under fireworks, turn 梁敏嬋 & 王柏然 to face each other!
    if (this.scoldAnimTimer > 0 || this.fireworkRomanceTimer > 0) {
      const dx = this.wang.root.position.x - this.leung.root.position.x;
      const dz = this.wang.root.position.z - this.leung.root.position.z;
      if (Math.hypot(dx, dz) > 0.05) {
        const yaw = Math.atan2(dx, dz);
        this.leung.root.rotation.y = yaw;
        this.wang.root.rotation.y = yaw + Math.PI;
      }
    }
  }
}
