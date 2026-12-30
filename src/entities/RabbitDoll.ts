import * as THREE from 'three';
import { PropAttachmentRegistry } from './PropAttachmentRegistry';
import { createFabricMaterial } from '../config/performance';
import { getItemDef, type OutfitSpec, type OutfitStyle } from '../data/items';
import type { BbqFoodId } from '../i18n/translations';
import { getHomeBedBlanketStyle, RABBIT_HOME_SPEC_BY_ID } from '../world/rabbitHomesData';
import {
  getBedDuvetTexture,
  type SleepBlanketStyle,
} from '../textures/bedBlanketTextures';
import {
  createClothingTexture,
  createPlushFurTexture,
  createShortsTexture,
  getFabricBumpTexture,
  getPlushBumpTexture,
  type ShirtPattern,
} from '../textures/proceduralTextures';

interface SharedRabbitGeos {
  bareBelly: THREE.SphereGeometry;
  bareTorso: THREE.CylinderGeometry;
  bareShoulders: THREE.SphereGeometry;
  skewerStick: THREE.CylinderGeometry;
  laiseeEnv: THREE.BoxGeometry;
  laiseeSeal: THREE.BoxGeometry;
  tail: THREE.SphereGeometry;
  headMain: THREE.SphereGeometry;
  eye: THREE.SphereGeometry;
  brow: THREE.BoxGeometry;
  blush: THREE.SphereGeometry;
  nose: THREE.SphereGeometry;
  mouthDash: THREE.BoxGeometry;
  mouthSmile: THREE.TorusGeometry;
  mouthOpen: THREE.SphereGeometry;
  dizzyStar: THREE.OctahedronGeometry;
  lowerLeg: THREE.CapsuleGeometry;
  foot: THREE.SphereGeometry;
  footPad: THREE.SphereGeometry;
  arm: THREE.CapsuleGeometry;
  earOuter: THREE.CapsuleGeometry;
  earInner: THREE.CapsuleGeometry;
}

let cachedRabbitGeos: SharedRabbitGeos | null = null;
function getSharedRabbitGeos(): SharedRabbitGeos {
  if (cachedRabbitGeos) return cachedRabbitGeos;
  cachedRabbitGeos = {
    bareBelly: new THREE.SphereGeometry(0.27, 18, 16),
    bareTorso: new THREE.CylinderGeometry(0.202, 0.305, 0.52, 24),
    bareShoulders: new THREE.SphereGeometry(0.222, 20, 14),
    skewerStick: new THREE.CylinderGeometry(0.012, 0.015, 0.92, 6),
    laiseeEnv: new THREE.BoxGeometry(0.16, 0.23, 0.025),
    laiseeSeal: new THREE.BoxGeometry(0.068, 0.068, 0.03),
    tail: new THREE.SphereGeometry(0.115, 16, 14),
    headMain: new THREE.SphereGeometry(0.365, 28, 24),
    eye: new THREE.SphereGeometry(0.029, 12, 12),
    brow: new THREE.BoxGeometry(0.068, 0.015, 0.015),
    blush: new THREE.SphereGeometry(0.056, 12, 10),
    nose: new THREE.SphereGeometry(0.072, 16, 14),
    mouthDash: new THREE.BoxGeometry(0.04, 0.012, 0.014),
    mouthSmile: new THREE.TorusGeometry(0.032, 0.007, 8, 14, Math.PI),
    mouthOpen: new THREE.SphereGeometry(0.022, 10, 10),
    dizzyStar: new THREE.OctahedronGeometry(0.085, 0),
    lowerLeg: new THREE.CapsuleGeometry(0.088, 0.46, 8, 14),
    foot: new THREE.SphereGeometry(0.112, 16, 14),
    footPad: new THREE.SphereGeometry(0.095, 14, 10),
    arm: new THREE.CapsuleGeometry(0.075, 0.44, 8, 14),
    earOuter: new THREE.CapsuleGeometry(0.105, 0.34, 10, 16),
    earInner: new THREE.CapsuleGeometry(0.062, 0.24, 8, 12),
  };
  return cachedRabbitGeos;
}

export interface RabbitDollConfig {
  id: string;
  name: string;
  furColor: string;
  innerEarColor: string;
  noseColor: string;
  shirtColor: string;
  shirtAccentColor: string;
  shirtPattern: ShirtPattern;
  bowColor: string;
  shortsColor: string;
  outfitStyle?: OutfitStyle;
  underShirtColor?: string;
  vestColor?: string;
  skirtColor?: string;
  skirtPattern?: ShirtPattern;
  furCollarColor?: string;
  bunnyCharmColor?: string;
  bunnyBag?: { color: string; earColor: string };
  eyeRimColor?: string;
  hoodColor?: string;
  capeColor?: string;
  scarfColor?: string;
  ribbonPattern?: 'polka' | 'gingham';
  ribbonAccentColor?: string;
  floppyRightEar?: boolean;
  blindLeftEye?: boolean;
  earBandColor?: string;
  headFlower?: { petalColor: string; centerColor: string };
  collarPatchColor?: string;
  buttonColor?: string;
  footPadColor?: string;
  scale?: number;
  seed?: number;
}

export type RabbitInteractionMode = 'none' | 'hug' | 'fight';
export type RabbitExpression = 'neutral' | 'happy' | 'surprised' | 'angry' | 'sleepy' | 'blush';
export type WeirdFaceStyle = 'none' | 'googlyWavy' | 'spiralTongue' | 'sourPucker' | 'queasyMelted';
export type KungFuPose = 'none' | 'stance' | 'flyingKick' | 'punch' | 'kick';

export interface RabbitAnimationInput {
  dt: number;
  elapsed: number;
  speed: number; // horizontal speed (units/s)
  maxSpeed: number;
  verticalVelocity: number;
  isGrounded: boolean;
  justLanded: boolean;
  interaction?: RabbitInteractionMode;
  expression?: RabbitExpression;
  roasting?: boolean;
  driving?: boolean;
  biking?: boolean;
  sleeping?: boolean;
  helicopter?: boolean;
  /** True when zooming forward mid-air like Superman with golden-yellow aura! */
  supermanFly?: boolean;
  kungfu?: KungFuPose;
  laisee?: boolean;
  pushing?: boolean;
  knockedDown?: boolean;
  sliding?: boolean;
  sitting?: boolean;
  rowingPull?: number;
  /** 0..1 turbo "motor-hands" (摩打手) rowing boost intensity. */
  rowingBoost?: number;
  thorStrike?: boolean;
  /** True when 大B is actively tightening/hammering a broken lamppost with a wrench. */
  repairing?: boolean;
  /** True when holding a fishing rod by the pond. */
  fishing?: boolean;
  /** True when a fish is tugging on the fishing line! */
  fishingBite?: boolean;
  /** True when lifting the rod to check if a fish is hooked. */
  fishingReeling?: boolean;
  /** True during the brief bread-tossing animation when feeding ducks. */
  feedingDuck?: boolean;
  /** True when cheeky pond birds are pecking/tugging at the rabbit's head! */
  birdPecked?: boolean;
  /** 0..1 dizziness intensity (e.g. from spinning rapidly on the merry-go-round). */
  dizzy?: number;
  /** True when carrying a scattered Christmas stall piece with both paws. */
  carrying?: boolean;
  /** True when covering the nose with both paws against a terrible smell (掩鼻). */
  holdingNose?: boolean;
  /** True when doing the iconic Bruce Lee kung-fu nose-flick gesture (招牌掃鼻). */
  noseFlick?: boolean;
  /** True when crouched and frantically picking up scattered items. */
  tidying?: boolean;
  /** True when tiptoeing/sneaking (e.g. 訓覺兔 stealing gifts). */
  sneaking?: boolean;
  /** True when tripping and flailing wildly (e.g. 蠢蠢 dropping things). */
  tripping?: boolean;
  /** True when lazily smoking a cigarette on the sidelines (黑裙兔). */
  smoking?: boolean;
  /** True when holding/sipping a warm mug of mulled wine from the Christmas stall. */
  drinkingMulledWine?: boolean;
  /** True when 聖誕兔 is pouring mulled wine from her copper pitcher for a customer. */
  pouringMulledWine?: boolean;
  /** Red-carpet fashion catwalk animation ('strut' while walking runway, 'pose' while striking a pose). */
  catwalk?: 'none' | 'strut' | 'pose';
  /** True when raising a handheld camera with both paws to photograph the catwalk! */
  takingPhoto?: boolean;
  /** Balloon champagne celebration animation ('shake' | 'pop' | 'pour' | 'pourSelf' | 'toast' | 'sip'). */
  champagneMode?: 'none' | 'shake' | 'pop' | 'pour' | 'pourSelf' | 'toast' | 'sip';
  /** Optional world-space target flute rim position so the champagne pour stream lands accurately inside the glass. */
  champagnePourTarget?: THREE.Vector3;
  /** True when happily eating food (at BBQ, dining table, or munching a snack from the backpack)! */
  eating?: boolean;
  /** True when another naughty rabbit just smashed an ice cream cone onto this bunny's face! */
  iceCreamSplatted?: boolean;
  /** 0..1 progress through an eating animation so the 3D food visibly shrinks bite by bite. */
  eatProgress?: number;
  /** True when standing at the kitchen stove stirring & cooking! */
  cooking?: boolean;
  /** True when 大B is presenting a diamond ring box to propose on the Ferris wheel! */
  proposing?: boolean;
  /** True when seated on the floor typing on the living room MacBook! */
  typing?: boolean;
  /** Hilarious distorted cartoon weird face after eating 王柏然's bizarre cooking! */
  weirdFace?: WeirdFaceStyle;
  /** True when happily taking a foamy shower/bath in the bathroom tub. */
  bathing?: boolean;
  /** True when caught showering in the bathroom and screaming in panic! */
  screaming?: boolean;
  /** True when cheerfully waving hello (e.g. between Ferris wheel capsules & passing hot air balloons!). */
  waving?: boolean;
  /** True when rocking out on electric guitar during 相葉雅兔's Band Show! */
  rockGuitar?: boolean;
  /** Firework launching choreography: carrying crate, setting it down, lighting fuse, covering ears, or tossing crate to plaza! */
  fireworkAction?: 'none' | 'carry' | 'place' | 'lightFuse' | 'coverEars' | 'throw';
  /** Handheld ice cream cone or bubble tea carried and eaten/sipped while walking! */
  walkTreat?: WalkTreatKind | null;
  /** 0..1 consumption progress (visibly shrinks soft-serve swirl / lowers boba milk tea level). */
  walkTreatProgress?: number;
}

export type WalkTreatKind = 'iceCream' | 'boba';

/**
 * Procedural 3D Le Sucre-inspired plush rabbit doll.
 * Structured with articulated pivots (body, head, ears, arms, legs, tail)
 * and a clean root group so external .glb meshes can be swapped in later if desired.
 */
export class RabbitDoll {
  public readonly config: RabbitDollConfig;
  public readonly root: THREE.Group;
  public readonly visualRoot: THREE.Group;
  public readonly propAttachments = new PropAttachmentRegistry();

  private readonly bodyGroup: THREE.Group;
  private readonly headGroup: THREE.Group;
  private readonly earRotorGroup: THREE.Group;
  private readonly leftEarPivot: THREE.Group;
  private readonly rightEarPivot: THREE.Group;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;
  private readonly tailMesh: THREE.Mesh;
  private readonly selectionRing: THREE.Mesh;

  // Expressive face parts
  private readonly leftEye: THREE.Mesh;
  private readonly rightEye: THREE.Mesh;
  private readonly leftBrow: THREE.Mesh;
  private readonly rightBrow: THREE.Mesh;
  private readonly leftBlush: THREE.Mesh;
  private readonly rightBlush: THREE.Mesh;
  private readonly mouthDash: THREE.Mesh;
  private readonly mouthSmile: THREE.Mesh;
  private readonly mouthOpen: THREE.Mesh;

  // BBQ roasting skewer attached to right paw
  private readonly skewerGroup: THREE.Group;
  private readonly skewerFoodSlot: THREE.Group;
  private currentSkewerFood: BbqFoodId | null = null;
  private currentSkewerFishColor: string | null = null;
  private skewerFishBodyMat: THREE.MeshStandardMaterial | null = null;
  private readonly skewerFishBaseColor = new THREE.Color('#ff9a3c');
  private skewerFishGrillMarks: THREE.MeshStandardMaterial[] = [];

  // Lazily created 3D handheld snack held between both paws when eating from backpack / gifts
  private eatingSnackGroup: THREE.Group | null = null;
  private currentEatingSnackId: string | null = null;
  private readonly eatingCrumbColor = new THREE.Color('#f4c678');
  // Lazily created 3D food crumb particles popping from the mouth while chewing
  private eatingCrumbsGroup: THREE.Group | null = null;
  private eatingCrumbs: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    vx: number;
    vy: number;
    vz: number;
    baseScale: number;
  }> = [];

  // Lazily created 3D freshly caught fish carried in right paw (pond -> BBQ walk)
  private carriedFishGroup: THREE.Group | null = null;
  private carriedFishMat: THREE.MeshStandardMaterial | null = null;
  private carriedFishVisible = false;

  // Cute 3D wedding red packet (利是) held out when asking for 人情
  private readonly laiseeMesh: THREE.Group;

  // Lazily created 3D repair wrench held in right paw (used by 大B when fixing lampposts)
  private wrenchGroup: THREE.Group | null = null;

  // Lazily created 3D Arashi-green electric guitar (slung across torso for 相葉雅兔's Band Show)
  private electricGuitarGroup: THREE.Group | null = null;

  // Lazily created 3D glowing Arashi-green concert glowstick held in right paw by cheering fans
  private glowstickGroup: THREE.Group | null = null;

  // Lazily created 3D fresh BBQ food tray held in right paw (used by 木咀兔 when replacing burnt grill food)
  private bbqTrayGroup: THREE.Group | null = null;

  // Lazily created 3D fishing rod + bobber + underwater bait + optional caught fish (held in right paw by the pond)
  private fishingRodGroup: THREE.Group | null = null;
  private fishingBobberGroup: THREE.Group | null = null;
  private fishingLineMesh: THREE.Mesh | null = null;
  private fishingFloatGroup: THREE.Group | null = null;
  private fishingSubmergedLineMesh: THREE.Mesh | null = null;
  private fishingBaitGroup: THREE.Group | null = null;
  private caughtFishGroup: THREE.Group | null = null;
  private caughtFishMat: THREE.MeshStandardMaterial | null = null;
  private fishingLineLength = 0;
  private readonly _fishingTipWorld = new THREE.Vector3();
  private readonly _fishingParentQuat = new THREE.Quaternion();
  private readonly _fishingSwayQuat = new THREE.Quaternion();
  private readonly _fishingZAxis = new THREE.Vector3(0, 0, 1);

  // Orbiting golden dizzy stars shown above the head when spinning fast / knocked dizzy
  private readonly dizzyStarsGroup: THREE.Group;

  // Optional removable gingham neckerchief (for 訓覺兔's Thor-Shawl Easter egg!)
  private scarfMesh: THREE.Object3D | null = null;

  // Night-time special gear:
  // - 巨B (barnaby): glowing Star Wars lightsaber in right paw
  // - 訓覺兔 (bluebell): thief face bandana + flashlight with beam in right paw
  private nightMode = false;
  private lightsaberGroup: THREE.Group | null = null;
  private lightsaberBladeGroup: THREE.Group | null = null;
  private lightsaberGlowMat: THREE.MeshBasicMaterial | null = null;
  private lightsaberOuterGlowMat: THREE.MeshBasicMaterial | null = null;
  private lightsaberLight: THREE.PointLight | null = null;
  private lightsaberExtend = 0;

  private bandanaGroup: THREE.Group | null = null;
  private bandanaForced = false;

  // Lazily created props for the Christmas stall crash event
  private sleepTimer = 0;
  private sleepBlanketGroup: THREE.Group | null = null;
  private sleepBlanketDuvetMat: THREE.MeshStandardMaterial | null = null;
  private sleepBlanketCuffMat: THREE.MeshStandardMaterial | null = null;
  private sleepBlanketStyleOverride: SleepBlanketStyle | null = null;
  private sleepBlanketProgress = 0;
  private footRubFlakesGroup: THREE.Group | null = null;
  private footRubFlakes: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    phase: number;
    dirX: number;
    dirY: number;
    liftZ: number;
    spinX: number;
    spinY: number;
    baseScale: number;
  }> = [];
  private sweatGroup: THREE.Group | null = null;
  private sweatDrops: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; scale: number }> = [];
  private sweating = false;
  private cigaretteGroup: THREE.Group | null = null;
  private cigaretteEmberMat: THREE.MeshStandardMaterial | null = null;
  private smokeGroup: THREE.Group | null = null;
  private smokePuffs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  private smokingProp = false;
  // Lazily created 3D festive mulled wine mug (with rising steam) & Noel's copper pouring pitcher
  private mulledWineMugGroup: THREE.Group | null = null;
  private mulledWineSteamPuffs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  private cookingSpatulaGroup: THREE.Group | null = null;
  private mulledWineProp = false;
  private mulledWinePitcherGroup: THREE.Group | null = null;
  private mulledWineStreamMesh: THREE.Mesh | null = null;
  private mulledWinePitcherProp = false;
  // Lazily created handheld walk-and-eat treats (soft-serve ice cream cone & Taiwanese boba milk tea)
  private walkTreatKind: WalkTreatKind | null = null;
  private walkTreatIceCreamGroup: THREE.Group | null = null;
  private walkTreatIceCreamSwirls: THREE.Group | null = null;
  private walkTreatIceCreamMatA: THREE.MeshStandardMaterial | null = null;
  private walkTreatIceCreamMatB: THREE.MeshStandardMaterial | null = null;
  private walkTreatBobaGroup: THREE.Group | null = null;
  private walkTreatBobaTeaMesh: THREE.Mesh | null = null;
  private walkTreatBobaStrawMat: THREE.MeshStandardMaterial | null = null;
  // Lazily created 3D splatted ice cream + upside-down cone stuck onto the victim's face!
  private iceCreamSplatGroup: THREE.Group | null = null;
  private iceCreamSplatMatA: THREE.MeshStandardMaterial | null = null;
  private iceCreamSplatMatB: THREE.MeshStandardMaterial | null = null;
  // Lazily created cute handheld retro camera with working flash for catwalk photography (大B 2 號)
  private handheldCameraGroup: THREE.Group | null = null;
  private handheldCameraFlashMat: THREE.MeshStandardMaterial | null = null;
  private handheldCameraFlashLight: THREE.PointLight | null = null;
  private handheldCameraFlashTimer = 0;
  private handheldCameraProp = false;
  private flashlightGroup: THREE.Group | null = null;
  private flashlightBeamOuterMat: THREE.MeshBasicMaterial | null = null;
  private flashlightBeamInnerMat: THREE.MeshBasicMaterial | null = null;
  private flashlightLight: THREE.PointLight | null = null;
  // Lazily created romantic velvet ring box + sparkling diamond ring for 大B's Ferris wheel proposal
  private proposalRingGroup: THREE.Group | null = null;
  private noseFlowerGroup: THREE.Group | null = null;
  private proposalRingDiamondMat: THREE.MeshStandardMaterial | null = null;
  private proposalRingSparkle: THREE.Mesh | null = null;
  private proposalRingProp = false;
  // Lazily created golden-yellow Superman flight aura + speed rings around the body
  private supermanAuraGroup: THREE.Group | null = null;
  private supermanAuraRings: THREE.Mesh[] = [];

  // Lazily created 3D champagne bottle (with flying cork, foam spray & golden pour stream) + crystal flute
  private champagneBottleGroup: THREE.Group | null = null;
  private champagneCorkMesh: THREE.Mesh | null = null;
  private champagnePourPivot: THREE.Group | null = null;
  private champagnePourStreamMesh: THREE.Mesh | null = null;
  private readonly _champagneBottleWorldQuat = new THREE.Quaternion();
  private readonly _champagneStreamWorldQuat = new THREE.Quaternion();
  private readonly _champagneMuzzleWorld = new THREE.Vector3();
  private readonly _champagneTargetWorld = new THREE.Vector3();
  private readonly _champagneStreamDir = new THREE.Vector3();
  private readonly _champagneDownAxis = new THREE.Vector3(0, -1, 0);
  private champagneSprayBurstGroup: THREE.Group | null = null;
  private champagneSprayParticles: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    vel: THREE.Vector3;
    life: number;
    maxLife: number;
    baseScale: number;
  }> = [];
  private champagneBottleProp = false;
  private champagneCorkPopped = false;
  private champagneCorkTimer = 0;
  private champagneFluteGroup: THREE.Group | null = null;
  private champagneFluteLiquidMesh: THREE.Mesh | null = null;
  private champagneFluteProp = false;
  private champagneFluteFill = 0;

  // Lazily created bath/shower visuals (towel wrap + head shampoo foam) & comic scream burst
  private bathingMode = false;
  private bathTowelGroup: THREE.Group | null = null;
  private bathFoamHeadGroup: THREE.Group | null = null;
  private bathFoamPuffs: Array<{ mesh: THREE.Mesh; baseY: number; phase: number; baseScale: number }> = [];
  private screamBurstGroup: THREE.Group | null = null;
  private screamMarks: Array<{ group: THREE.Group; baseX: number; baseY: number; phase: number }> = [];

  // Lazily created cute plushie-style weird-face overlays (after eating 王柏然's weird dark cuisine!)
  private weirdFaceGroup: THREE.Group | null = null;
  private weirdSpiralLeft: THREE.Mesh | null = null;
  private weirdSpiralRight: THREE.Mesh | null = null;
  private weirdGooglyGroup: THREE.Group | null = null;
  private weirdGooglyLeftEye: THREE.Mesh | null = null;
  private weirdGooglyRightEye: THREE.Mesh | null = null;
  private weirdChevronGroup: THREE.Group | null = null;
  private weirdBlankGroup: THREE.Group | null = null;
  private weirdWavyMouthGroup: THREE.Group | null = null;
  private weirdTongueMesh: THREE.Mesh | null = null;
  private weirdDroolMesh: THREE.Mesh | null = null;
  private weirdSickBlushGroup: THREE.Group | null = null;
  private weirdSickBlushMat: THREE.MeshStandardMaterial | null = null;

  // Externalized equipment slot containers & default accessory references
  private readonly equippedHeadSlot = new THREE.Group();
  private readonly equippedNeckSlot = new THREE.Group();
  private readonly equippedBagSlot = new THREE.Group();
  private readonly equippedHandSlot = new THREE.Group();
  private readonly bareTorsoGroup = new THREE.Group();
  private readonly outfitBodySlot = new THREE.Group();
  private readonly outfitHeadSlot = new THREE.Group();
  private readonly leftLegOutfitSlot = new THREE.Group();
  private readonly rightLegOutfitSlot = new THREE.Group();
  private readonly leftArmOutfitSlot = new THREE.Group();
  private readonly rightArmOutfitSlot = new THREE.Group();
  private readonly furMaterial: THREE.Material;
  private readonly eyeMaterial: THREE.Material;
  private readonly noseMaterial: THREE.Material;
  private readonly defaultHeadAccessories: THREE.Object3D[] = [];
  private readonly defaultBagAccessories: THREE.Object3D[] = [];
  private builtInScarfMesh: THREE.Object3D | null = null;
  private equippedOutfitId: string | null | undefined = undefined;
  private tryOnOutfitId: string | null = null;
  private shoppingBagGroup: THREE.Group | null = null;
  private equippedHeadId: string | null = null;
  private equippedNeckFaceId: string | null = null;
  private equippedBagId: string | null = null;
  private equippedHandId: string | null = null;
  private hidesRightEarForHat = false;
  private seatedButtLocalY = 0.48;
  private isCurrentlySeatedPose = false;

  private walkPhase = 0;
  private earBounce = 0;
  private earVelocity = 0;
  private squashTimer = 0;
  private idleOffset: number;
  private autoExpression: RabbitExpression = 'neutral';
  private expressionTimer: number;

  constructor(config: RabbitDollConfig) {
    this.config = config;
    this.idleOffset = (config.seed ?? 1) * 1.73;
    this.expressionTimer = 2.5 + ((config.seed ?? 1) % 5) * 1.1;

    this.root = new THREE.Group();
    this.root.name = `rabbit_${config.id}`;
    this.root.userData.rabbitId = config.id;

    this.visualRoot = new THREE.Group();
    const scale = config.scale ?? 1;
    this.visualRoot.scale.setScalar(scale);
    this.root.add(this.visualRoot);

    const plushBump = getPlushBumpTexture();
    const fabricBump = getFabricBumpTexture();
    const furTex = createPlushFurTexture(config.furColor, config.seed ?? 77);

    const furSheenColor = new THREE.Color(config.furColor).lerp(new THREE.Color('#ffffff'), 0.45);
    const furMaterial = createFabricMaterial({
      map: furTex,
      bumpMap: plushBump,
      bumpScale: 0.022,
      roughness: 0.94,
      metalness: 0.0,
      sheen: 0.9,
      sheenRoughness: 0.72,
      sheenColor: furSheenColor,
    });
    this.furMaterial = furMaterial;

    const innerEarMaterial = createFabricMaterial({
      color: config.innerEarColor,
      bumpMap: fabricBump,
      bumpScale: 0.006,
      roughness: 0.88,
      sheen: 0.45,
      sheenColor: new THREE.Color('#fff0f3'),
    });

    const isBride = config.outfitStyle === 'bride';
    const isSanta = config.outfitStyle === 'santa';

    const footPadMaterial = config.footPadColor
      ? new THREE.MeshStandardMaterial({
          color: config.footPadColor,
          roughness: 0.88,
        })
      : null;

    const bowMaterial = new THREE.MeshStandardMaterial({
      color: config.bowColor,
      roughness: 0.52,
      metalness: 0.04,
    });

    const eyeMaterial = new THREE.MeshStandardMaterial({
      color: '#1b1411',
      roughness: 0.14,
      metalness: 0.08,
    });
    this.eyeMaterial = eyeMaterial;

    const noseMaterial = createFabricMaterial({
      color: config.noseColor,
      bumpMap: fabricBump,
      bumpScale: 0.01,
      roughness: 0.82,
      sheen: 0.35,
      sheenColor: new THREE.Color('#7a4b34'),
    });
    this.noseMaterial = noseMaterial;

    // Body group sits at hip height (legs hang down to y = 0)
    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.y = 0.66;
    this.visualRoot.add(this.bodyGroup);

    const geos = getSharedRabbitGeos();
    // --- PERMANENT BARE PLUSH TORSO (revealed when outfit is unequipped or wearing a neck ribbon) ---
    const bareBelly = new THREE.Mesh(geos.bareBelly, furMaterial);
    bareBelly.position.y = 0.06;
    bareBelly.scale.set(1.04, 0.95, 0.92);
    bareBelly.castShadow = true;
    bareBelly.receiveShadow = true;
    const bareTorso = new THREE.Mesh(geos.bareTorso, furMaterial);
    bareTorso.position.y = 0.35;
    bareTorso.scale.set(1.03, 1, 0.87);
    bareTorso.castShadow = true;
    bareTorso.receiveShadow = true;
    const bareShoulders = new THREE.Mesh(geos.bareShoulders, furMaterial);
    bareShoulders.position.y = 0.56;
    bareShoulders.scale.set(1.05, 0.64, 0.89);
    bareShoulders.castShadow = true;
    this.bareTorsoGroup.add(bareBelly, bareTorso, bareShoulders);
    this.bodyGroup.add(this.bareTorsoGroup);

    // Dynamic outfit torso slot
    this.bodyGroup.add(this.outfitBodySlot);

    // Optional built-in removable gingham neckerchief (externalized into neckFace slot)
    if (config.scarfColor) {
      const scarfTex = createClothingTexture('gingham', config.scarfColor, '#ffffff');
      const scarfMat = createFabricMaterial({
        map: scarfTex,
        bumpMap: fabricBump,
        bumpScale: 0.008,
        roughness: 0.88,
      });
      const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.052, 12, 24), scarfMat);
      scarfRing.rotation.x = Math.PI / 2;
      scarfRing.position.y = 0.625;
      scarfRing.castShadow = true;
      this.scarfMesh = scarfRing;
      this.builtInScarfMesh = scarfRing;
      this.bodyGroup.add(scarfRing);
    }

    // Optional built-in plush bunny crossbody bag (externalized into bag slot)
    if (config.bunnyBag) {
      const fabric = new THREE.MeshStandardMaterial({
        color: config.bunnyBag.color,
        bumpMap: plushBump,
        bumpScale: 0.012,
        roughness: 0.92,
      });
      const pink = fabric.clone();
      pink.color.set(config.bunnyBag.earColor);
      const bag = this.createBunnyCharm(fabric, eyeMaterial, eyeMaterial, pink);
      bag.position.set(0.275, 0.115, 0.257);
      bag.rotation.set(-0.1, 0.32, 0.53);
      this.bodyGroup.add(bag);

      const strapPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.235, 0.145, 0.225),
        new THREE.Vector3(0.095, 0.285, 0.235),
        new THREE.Vector3(-0.075, 0.46, 0.21),
        new THREE.Vector3(-0.165, 0.58, 0.15),
        new THREE.Vector3(-0.18, 0.66, 0),
        new THREE.Vector3(-0.165, 0.58, -0.15),
        new THREE.Vector3(-0.075, 0.46, -0.21),
        new THREE.Vector3(0.095, 0.285, -0.235),
        new THREE.Vector3(0.245, 0.16, -0.17),
        new THREE.Vector3(0.32, 0.13, 0),
        new THREE.Vector3(0.31, 0.14, 0.205),
      ]);
      const strap = new THREE.Mesh(new THREE.TubeGeometry(strapPath, 48, 0.025, 8), fabric);
      strap.castShadow = true;
      this.bodyGroup.add(strap);
      this.defaultBagAccessories.push(bag, strap);
    }

    // --- LEGS (permanent plush legs + dynamic shorts outfit slots) ---
    this.leftLegPivot = this.createLeg(-0.145, furMaterial, footPadMaterial);
    this.rightLegPivot = this.createLeg(0.145, furMaterial, footPadMaterial);
    this.leftLegPivot.add(this.leftLegOutfitSlot);
    this.rightLegPivot.add(this.rightLegOutfitSlot);
    this.bodyGroup.add(this.leftLegPivot, this.rightLegPivot);

    // --- ARMS (permanent plush arms + dynamic sleeve outfit slots) ---
    this.leftArmPivot = this.createArm(-1, furMaterial);
    this.leftArmPivot.position.set(-0.225, 0.56, 0);
    this.leftArmPivot.add(this.leftArmOutfitSlot);
    this.rightArmPivot = this.createArm(1, furMaterial);
    this.rightArmPivot.position.set(0.225, 0.56, 0);
    this.rightArmPivot.add(this.rightArmOutfitSlot);
    this.bodyGroup.add(this.leftArmPivot, this.rightArmPivot);

    // --- BBQ ROASTING SKEWER (held in right paw when roasting) ---
    this.skewerGroup = new THREE.Group();
    this.skewerGroup.position.set(0.11, -0.52, 0.05);
    this.skewerGroup.rotation.x = Math.PI * 0.44;
    const stick = new THREE.Mesh(
      geos.skewerStick,
      new THREE.MeshStandardMaterial({ color: '#c49664', roughness: 0.85 })
    );
    stick.position.y = 0.42;
    this.skewerGroup.add(stick);
    this.skewerFoodSlot = new THREE.Group();
    this.skewerFoodSlot.position.y = 0.82;
    this.skewerGroup.add(this.skewerFoodSlot);
    this.skewerGroup.visible = false;
    this.rightArmPivot.add(this.skewerGroup);

    // --- WEDDING RED PACKET (利是) held in right paw for 婚B & 結B ---
    this.laiseeMesh = new THREE.Group();
    this.laiseeMesh.position.set(0.08, -0.54, 0.1);
    this.laiseeMesh.rotation.x = 0.35;
    const envelope = new THREE.Mesh(
      geos.laiseeEnv,
      new THREE.MeshStandardMaterial({ color: '#d92b2b', roughness: 0.45 })
    );
    const goldSeal = new THREE.Mesh(
      geos.laiseeSeal,
      new THREE.MeshStandardMaterial({ color: '#f5cb4c', metalness: 0.55, roughness: 0.3 })
    );
    goldSeal.rotation.z = Math.PI / 4;
    this.laiseeMesh.add(envelope, goldSeal);
    this.laiseeMesh.visible = false;
    this.rightArmPivot.add(this.laiseeMesh);

    // --- NIGHT-TIME SPECIAL GEAR ---
    if (config.id === 'barnaby') {
      this.initLightsaber();
    } else if (config.id === 'bluebell') {
      this.initFlashlight();
    }

    // --- FLUFFY COTTON TAIL ---
    this.tailMesh = new THREE.Mesh(geos.tail, furMaterial);
    this.tailMesh.position.set(0, 0.06, -0.26);
    this.bodyGroup.add(this.tailMesh);

    // --- HEAD (plush tall-oval Le Sucre head) ---
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.64, 0.01);
    this.bodyGroup.add(this.headGroup);

    const headMain = new THREE.Mesh(geos.headMain, furMaterial);
    headMain.position.y = 0.34;
    headMain.scale.set(0.95, 1.07, 0.94);
    headMain.castShadow = true;
    headMain.receiveShadow = true;
    this.headGroup.add(headMain);

    // Dynamic head bonnet slot for hoodie outfits
    this.headGroup.add(this.outfitHeadSlot);

    // --- EYES (small glossy black beads, warmly spaced & nestled into fur) ---
    const eyeGeo = geos.eye;
    const leftEyeMat = config.blindLeftEye
      ? new THREE.MeshStandardMaterial({
          color: '#e8e5dc',
          roughness: 0.45,
          metalness: 0.05,
        })
      : eyeMaterial;
    this.leftEye = new THREE.Mesh(eyeGeo, leftEyeMat);
    this.leftEye.position.set(-0.155, 0.405, 0.302);
    if (config.blindLeftEye) {
      // Subtle dark stitched outline ring around the pale blind eye (matching 大B's photo)
      const stitchRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.032, 0.008, 8, 16),
        eyeMaterial
      );
      stitchRing.position.z = 0.006;
      this.leftEye.add(stitchRing);
    }
    this.rightEye = new THREE.Mesh(eyeGeo, eyeMaterial);
    this.rightEye.position.set(0.155, 0.405, 0.302);
    this.headGroup.add(this.leftEye, this.rightEye);
    if (config.eyeRimColor) {
      const rim = new THREE.MeshStandardMaterial({ color: config.eyeRimColor });
      for (const eye of [this.leftEye, this.rightEye]) {
        const backing = new THREE.Mesh(eyeGeo, rim);
        backing.scale.set(1.44, 1.55, 0.5);
        backing.rotation.y = Math.sign(eye.position.x) * 0.47;
        eye.add(backing);
      }
    }

    // --- EXPRESSIVE EYEBROWS (shown when angry / mischievous) ---
    const browGeo = geos.brow;
    this.leftBrow = new THREE.Mesh(browGeo, noseMaterial);
    this.leftBrow.position.set(-0.15, 0.46, 0.298);
    this.leftBrow.rotation.z = -0.34;
    this.leftBrow.visible = false;
    this.rightBrow = new THREE.Mesh(browGeo, noseMaterial);
    this.rightBrow.position.set(0.15, 0.46, 0.298);
    this.rightBrow.rotation.z = 0.34;
    this.rightBrow.visible = false;
    this.headGroup.add(this.leftBrow, this.rightBrow);

    // --- ROSY BLUSH CHEEKS (shown when happy / blushing / hugging) ---
    const blushMat = new THREE.MeshStandardMaterial({
      color: '#f598aa',
      roughness: 0.9,
      transparent: true,
      opacity: 0.62,
    });
    const blushGeo = geos.blush;
    this.leftBlush = new THREE.Mesh(blushGeo, blushMat);
    this.leftBlush.position.set(-0.205, 0.315, 0.268);
    this.leftBlush.scale.set(1.15, 0.72, 0.32);
    this.leftBlush.rotation.y = -0.42;
    this.leftBlush.visible = false;
    this.rightBlush = new THREE.Mesh(blushGeo, blushMat);
    this.rightBlush.position.set(0.205, 0.315, 0.268);
    this.rightBlush.scale.set(1.15, 0.72, 0.32);
    this.rightBlush.rotation.y = 0.42;
    this.rightBlush.visible = false;
    this.headGroup.add(this.leftBlush, this.rightBlush);

    // --- STITCHED BROWN OVAL NOSE (directly on the head surface) ---
    const nose = new THREE.Mesh(geos.nose, noseMaterial);
    nose.position.set(0, 0.295, 0.336);
    nose.scale.set(1.22, 0.84, 0.52);
    if (isSanta) nose.scale.set(1.28, 1.14, 0.82);
    this.headGroup.add(nose);

    // --- MOUTH VARIANTS (more space below the nose, following the lower cheek curve) ---
    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, 0.148, 0.298);
    mouthGroup.rotation.x = 0.52;
    this.headGroup.add(mouthGroup);

    if (config.id === 'bluebell') {
      this.initBandanaMask(fabricBump);
    }

    // Neutral / grumpy stitched dash
    this.mouthDash = new THREE.Mesh(geos.mouthDash, noseMaterial);
    mouthGroup.add(this.mouthDash);

    // Happy curved smile arc
    this.mouthSmile = new THREE.Mesh(geos.mouthSmile, noseMaterial);
    this.mouthSmile.rotation.z = Math.PI;
    this.mouthSmile.position.y = 0.012;
    this.mouthSmile.visible = false;
    mouthGroup.add(this.mouthSmile);

    // Surprised / sleepy little 'o' mouth
    this.mouthOpen = new THREE.Mesh(geos.mouthOpen, noseMaterial);
    this.mouthOpen.scale.set(0.95, 1.15, 0.45);
    this.mouthOpen.visible = false;
    mouthGroup.add(this.mouthOpen);

    // --- EARS (tall upright plush ears — mounted on earRotorGroup for helicopter flight!) ---
    this.earRotorGroup = new THREE.Group();
    this.earRotorGroup.position.set(0, 0.67, -0.01);
    this.headGroup.add(this.earRotorGroup);

    // Orbiting dizzy star halo above the head (visible when dizzy > 0.12)
    this.dizzyStarsGroup = new THREE.Group();
    this.dizzyStarsGroup.position.set(0, 0.92, 0);
    this.dizzyStarsGroup.visible = false;
    const starGeo = geos.dizzyStar;
    const starColors = ['#ffe066', '#ffd1dc', '#b8f2e6'];
    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2;
      const starMat = new THREE.MeshStandardMaterial({
        color: starColors[s],
        emissive: starColors[s],
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.15,
      });
      const star = new THREE.Mesh(starGeo, starMat);
      star.position.set(Math.cos(ang) * 0.42, (s % 2 === 0 ? 1 : -1) * 0.04, Math.sin(ang) * 0.42);
      star.scale.set(1, 0.45, 1);
      this.dizzyStarsGroup.add(star);
    }
    this.headGroup.add(this.dizzyStarsGroup);

    this.leftEarPivot = this.createEar(-1, furMaterial, innerEarMaterial);
    this.leftEarPivot.position.set(-0.125, 0, 0);
    this.rightEarPivot = this.createEar(1, furMaterial, innerEarMaterial);
    this.rightEarPivot.position.set(0.125, 0, 0);

    // Optional cute fabric hairband/ribbon wrapped around the base of the ear
    if (config.earBandColor) {
      const bandMat = new THREE.MeshStandardMaterial({
        color: config.earBandColor,
        roughness: 0.72,
      });
      const earBand = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 10, 20), bandMat);
      earBand.rotation.x = Math.PI / 2;
      earBand.position.set(0, 0.09, 0);
      earBand.scale.set(0.95, 0.62, 1.0);
      this.rightEarPivot.add(earBand);
    }

    // Optional plush 5-petal flower head accessory nestled at the front base of her ear
    if (config.headFlower) {
      const flowerGroup = new THREE.Group();
      const petalMat = createFabricMaterial({
        color: config.headFlower.petalColor,
        bumpMap: plushBump,
        bumpScale: 0.015,
        roughness: 0.92,
        sheen: 0.75,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color('#c2d8e8'),
      });
      const centerMat = createFabricMaterial({
        color: config.headFlower.centerColor,
        bumpMap: plushBump,
        bumpScale: 0.014,
        roughness: 0.9,
        sheen: 0.65,
        sheenColor: new THREE.Color('#fff0ec'),
      });

      const petalGeo = new THREE.SphereGeometry(0.068, 14, 12);
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 + Math.PI / 2;
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(Math.cos(angle) * 0.088, Math.sin(angle) * 0.088, 0);
        petal.scale.set(1.0, 1.0, 0.56);
        petal.castShadow = true;
        flowerGroup.add(petal);
      }

      const center = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), centerMat);
      center.position.z = 0.028;
      center.scale.set(1.0, 1.0, 0.68);
      center.castShadow = true;
      flowerGroup.add(center);

      // Position right at the front base of her ear, gently angled outward like the photo
      flowerGroup.position.set(0.155, 0.64, 0.165);
      flowerGroup.rotation.set(-0.28, 0.24, -0.14);
      this.headGroup.add(flowerGroup);
      this.defaultHeadAccessories.push(flowerGroup);
    }

    // Optional sheer white wedding veil + pearl satin bow between the ears for Bride bunny!
    if (isBride) {
      const veilMat = createFabricMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.52,
        roughness: 0.45,
        side: THREE.DoubleSide,
      });
      const veil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.42, 0.92, 18, 1, true, Math.PI * 0.65, Math.PI * 0.7),
        veilMat
      );
      veil.position.set(0, 0.24, -0.18);
      veil.rotation.x = 0.12;
      this.headGroup.add(veil);

      const satinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28 });
      const headBow = this.createCollarBow(satinMat);
      headBow.position.set(0.06, 0.68, 0.18);
      headBow.scale.setScalar(1.25);
      this.headGroup.add(headBow);

      const pearl = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        createFabricMaterial({ color: '#fffdf8', roughness: 0.12, metalness: 0.15, clearcoat: 1 })
      );
      pearl.position.set(0.06, 0.685, 0.205);
      this.headGroup.add(pearl);
      this.defaultHeadAccessories.push(veil, headBow, pearl);
    }

    // Optional charming floppy right ear (e.g. 垂耳毛毛兔)
    if (config.floppyRightEar) {
      this.rightEarPivot.rotation.z = -1.25;
      this.rightEarPivot.rotation.x = 0.28;
    }

    this.earRotorGroup.add(this.leftEarPivot, this.rightEarPivot);
    if (isSanta) {
      this.rightEarPivot.visible = false;
      this.hidesRightEarForHat = true;
      const santaHat = this.createSantaHat(bowMaterial, furMaterial);
      this.earRotorGroup.add(santaHat);
      this.defaultHeadAccessories.push(santaHat);
    }

    // Attach externalized equipment slot containers
    this.headGroup.add(this.equippedHeadSlot);
    this.bodyGroup.add(this.equippedNeckSlot);
    this.bodyGroup.add(this.equippedBagSlot);
    this.rightArmPivot.add(this.equippedHandSlot);

    // Build initial default outfit from config until InventorySystem.applyEquipment syncs
    this.buildOutfitFromSpec(config);

    // --- SUBTLE ACTIVE SELECTION RING ON GROUND ---
    const ringGeo = new THREE.RingGeometry(0.46, 0.56, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#ff9cb3',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    this.selectionRing = new THREE.Mesh(ringGeo, ringMat);
    this.selectionRing.rotation.x = -Math.PI / 2;
    this.selectionRing.position.y = 0.03;
    this.selectionRing.visible = false;
    this.root.add(this.selectionRing);

    this.propAttachments.registerSocket('root', this.visualRoot);
    this.propAttachments.registerSocket('torso', this.bodyGroup);
    this.propAttachments.registerSocket('back', this.bodyGroup);
    this.propAttachments.registerSocket('head', this.headGroup);
    this.propAttachments.registerSocket('rightHand', this.rightArmPivot);
    this.propAttachments.registerSocket('leftHand', this.leftArmPivot);

    // Tag all child meshes for easy raycasting to this rabbit
    this.root.traverse((obj) => {
      obj.userData.rabbitId = config.id;
    });
    // Ensure translucent glow cones / beams do not steal raycast clicks
    if (this.lightsaberBladeGroup) {
      this.lightsaberBladeGroup.traverse((obj) => {
        obj.raycast = () => {};
      });
    }
    if (this.flashlightGroup) {
      this.flashlightGroup.traverse((obj) => {
        if (obj.userData.ignoreRaycast) {
          obj.raycast = () => {};
        }
      });
    }
  }

  /** Builds a glowing Jedi-style lightsaber held in 巨B's right paw at night. */
  private initLightsaber(): void {
    const group = new THREE.Group();
    // Held perpendicular to the forearm, pointing forward-up when arm is raised
    group.position.set(0.1, -0.52, 0.05);
    group.rotation.set(Math.PI * 0.5, 0, -0.18);

    const silverMat = new THREE.MeshStandardMaterial({
      color: '#cfd6de',
      metalness: 0.85,
      roughness: 0.24,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#20242a',
      metalness: 0.7,
      roughness: 0.35,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#e5484d',
      metalness: 0.4,
      roughness: 0.3,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#e5b94c',
      metalness: 0.8,
      roughness: 0.28,
    });

    // Hilt body
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.24, 14), silverMat);
    hilt.position.y = 0.02;
    hilt.castShadow = true;
    group.add(hilt);

    // Pommel cap
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.036, 12), darkMetalMat);
    pommel.position.y = -0.11;
    group.add(pommel);

    // Ribbed black grip rings
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), darkMetalMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.075 + i * 0.026;
      group.add(ring);
    }

    // Emitter guard & flared crown
    const emitterNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.035, 12), goldMat);
    emitterNeck.position.y = 0.148;
    group.add(emitterNeck);

    const emitterCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.028, 0.032, 14), silverMat);
    emitterCrown.position.y = 0.175;
    group.add(emitterCrown);

    // Activation box & red button
    const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.042, 0.016), darkMetalMat);
    switchBox.position.set(0.032, 0.055, 0);
    group.add(switchBox);

    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 8), accentMat);
    button.rotation.z = Math.PI / 2;
    button.position.set(0.04, 0.058, 0);
    group.add(button);

    // Retractable glowing cyan-blue blade (scaled along Y from emitter)
    const bladeGroup = new THREE.Group();
    bladeGroup.position.y = 0.19;
    bladeGroup.scale.set(1, 0.001, 1);

    const core = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.017, 1.02, 6, 12),
      new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
    );
    core.position.y = 0.52;
    bladeGroup.add(core);

    const glowMat = new THREE.MeshBasicMaterial({
      color: '#2ecbff',
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const innerGlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 1.05, 6, 12), glowMat);
    innerGlow.position.y = 0.525;
    bladeGroup.add(innerGlow);

    const outerGlowMat = new THREE.MeshBasicMaterial({
      color: '#008cff',
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const outerGlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 1.1, 6, 12), outerGlowMat);
    outerGlow.position.y = 0.53;
    bladeGroup.add(outerGlow);

    group.add(bladeGroup);

    const light = new THREE.PointLight('#38d9ff', 0, 6.0, 1.6);
    light.position.set(0, 0.7, 0);
    group.add(light);

    group.visible = false;
    this.rightArmPivot.add(group);

    this.lightsaberGroup = group;
    this.lightsaberBladeGroup = bladeGroup;
    this.lightsaberGlowMat = glowMat;
    this.lightsaberOuterGlowMat = outerGlowMat;
    this.lightsaberLight = light;
  }

  /** Builds a classic flashlight with a soft volumetric beam for 訓覺兔's night heist. */
  private initFlashlight(): void {
    const group = new THREE.Group();
    // Aligned along the forearm (-Y) so raising the arm forward aims the beam ahead
    group.position.set(0.095, -0.52, 0.04);
    group.rotation.set(Math.PI * 0.94, 0, -0.14);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: '#252a33',
      metalness: 0.55,
      roughness: 0.38,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#f2c94c',
      roughness: 0.45,
      metalness: 0.1,
    });

    // Handle barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.2, 14), bodyMat);
    barrel.position.y = 0.02;
    barrel.castShadow = true;
    group.add(barrel);

    // Tail cap & yellow stripe
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.036, 0.03, 14), accentMat);
    tail.position.y = -0.088;
    group.add(tail);

    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.026, 14), accentMat);
    stripe.position.y = 0.09;
    group.add(stripe);

    // Flared lamp head
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.038, 0.072, 16), bodyMat);
    head.position.y = 0.148;
    head.castShadow = true;
    group.add(head);

    // Glowing lens
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 16),
      new THREE.MeshBasicMaterial({ color: '#fff9dc', toneMapped: false })
    );
    lens.rotation.x = -Math.PI / 2;
    lens.position.y = 0.185;
    group.add(lens);

    // Soft additive volumetric beam cones (outer + brighter inner core)
    const outerBeamMat = new THREE.MeshBasicMaterial({
      color: '#ffefad',
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.74, 3.3, 20, 1, true), outerBeamMat);
    outerCone.rotation.x = Math.PI;
    outerCone.position.y = 0.18 + 3.3 / 2;
    outerCone.userData.ignoreRaycast = true;
    group.add(outerCone);

    const innerBeamMat = new THREE.MeshBasicMaterial({
      color: '#fff6d1',
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.35, 16, 1, true), innerBeamMat);
    innerCone.rotation.x = Math.PI;
    innerCone.position.y = 0.18 + 2.35 / 2;
    innerCone.userData.ignoreRaycast = true;
    group.add(innerCone);

    const light = new THREE.PointLight('#ffe89e', 0, 4.8, 1.7);
    light.position.set(0, 1.15, 0);
    group.add(light);

    group.visible = false;
    this.rightArmPivot.add(group);

    this.flashlightGroup = group;
    this.flashlightBeamOuterMat = outerBeamMat;
    this.flashlightBeamInnerMat = innerBeamMat;
    this.flashlightLight = light;
  }

  /** Builds a dark bandit bandana mask covering 訓覺兔's lower face at night. */
  private initBandanaMask(fabricBump: THREE.Texture): void {
    const group = new THREE.Group();
    const maskMat = createFabricMaterial({
      color: '#1f232b',
      bumpMap: fabricBump,
      bumpScale: 0.01,
      roughness: 0.92,
      sheen: 0.25,
      sheenColor: new THREE.Color('#3c4352'),
      side: THREE.DoubleSide,
    });

    // Main cloth wrap hugging the lower half of the head (below eyes, over nose & mouth)
    const wrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.382, 24, 16, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.37),
      maskMat
    );
    wrap.position.set(0, 0.34, 0.016);
    wrap.scale.set(0.98, 1.07, 1.03);
    wrap.castShadow = true;
    group.add(wrap);

    // Classic pointed triangular bandana flap hanging down at the front chin
    const flap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.018, 0.22, 3), maskMat);
    flap.rotation.y = Math.PI;
    flap.rotation.x = 0.26;
    flap.scale.set(1.05, 1.0, 0.22);
    flap.position.set(0, 0.145, 0.335);
    flap.castShadow = true;
    group.add(flap);

    // Subtle crisp folded top edge across the bridge of the nose
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.376, 0.014, 8, 28), maskMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(0.98, 1.03, 1.0);
    rim.position.set(0, 0.362, 0.016);
    group.add(rim);

    // Cute tied knot & fluttering tails at the back of the head
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), maskMat);
    knot.position.set(0, 0.285, -0.375);
    knot.castShadow = true;
    group.add(knot);

    const tailGeo = new THREE.BoxGeometry(0.048, 0.14, 0.016);
    const leftTail = new THREE.Mesh(tailGeo, maskMat);
    leftTail.position.set(-0.048, 0.225, -0.395);
    leftTail.rotation.set(0.32, 0.18, -0.38);
    const rightTail = new THREE.Mesh(tailGeo, maskMat);
    rightTail.position.set(0.048, 0.225, -0.395);
    rightTail.rotation.set(0.32, -0.18, 0.38);
    group.add(leftTail, rightTail);

    group.visible = false;
    this.headGroup.add(group);
    this.bandanaGroup = group;
  }

  private createSantaHat(velvet: THREE.Material, fleece: THREE.Material): THREE.Group {
    const hat = new THREE.Group();
    hat.position.set(0.085, -0.07, -0.025);
    hat.rotation.z = -0.38;
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.274, 0.057, 12, 32), fleece);
    brim.rotation.x = Math.PI / 2;
    // Bend the taper over the covered ear, leaving the other ear upright.
    const cone = new THREE.CylinderGeometry(0.025, 0.283, 1, 32, 24);
    const vertices = cone.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const t = vertices.getY(i) + 0.5;
      const angle = t * t * 2.75;
      const x = vertices.getX(i);
      vertices.setXY(i, 0.32 * t * t + x * Math.cos(angle),
        0.38 * Math.sin(t * 2.65) - x * Math.sin(angle));
    }
    cone.computeVertexNormals();
    const crown = new THREE.Mesh(cone, velvet);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.083, 18, 14), fleece);
    pom.position.set(0.32, 0.17, 0);
    brim.castShadow = crown.castShadow = pom.castShadow = true;
    hat.add(brim, crown, pom);
    return hat;
  }

  private createLeg(
    xOffset: number,
    furMat: THREE.Material,
    footPadMat: THREE.Material | null
  ): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, -0.01, 0);

    const geos = getSharedRabbitGeos();
    // Full plush leg extending cleanly up to the hip (visible when bare or wearing skirts/dresses)
    const lowerLeg = new THREE.Mesh(geos.lowerLeg, furMat);
    lowerLeg.position.y = -0.33;
    lowerLeg.castShadow = true;
    lowerLeg.receiveShadow = true;
    pivot.add(lowerLeg);

    // Cozy rounded plush foot pointing forward
    const foot = new THREE.Mesh(geos.foot, furMat);
    foot.position.set(0, -0.585, 0.075);
    foot.scale.set(0.92, 0.68, 1.38);
    foot.castShadow = true;
    foot.receiveShadow = true;
    pivot.add(foot);

    // Optional smooth cream fabric sole pad on bottom of foot
    if (footPadMat) {
      const pad = new THREE.Mesh(geos.footPad, footPadMat);
      pad.position.set(0, -0.642, 0.082);
      pad.scale.set(0.84, 0.26, 1.25);
      pivot.add(pad);
    }

    return pivot;
  }

  /** Lazily creates cute dead-skin & dust flakes that fly off when rubbing feet in bed. */
  private ensureFootRubFlakes(): void {
    if (this.footRubFlakesGroup) return;
    const group = new THREE.Group();
    group.visible = false;
    const flakeGeo = new THREE.BoxGeometry(0.028, 0.018, 0.01);
    const dirtGeo = new THREE.DodecahedronGeometry(0.014, 0);
    const colors = ['#f6f0e4', '#ece2ce', '#f3ead9', '#8a7866', '#6e6053'];
    for (let i = 0; i < 12; i++) {
      const isDirt = i % 3 === 2;
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(isDirt ? dirtGeo : flakeGeo, mat);
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 0.45 + ((i * 37) % 10) * 0.07;
      group.add(mesh);
      this.footRubFlakes.push({
        mesh,
        mat,
        phase: i / 12,
        dirX: side * (0.14 + spread * 0.16),
        dirY: -0.06 - ((i * 19) % 7) * 0.035,
        liftZ: 0.12 + ((i * 23) % 6) * 0.032,
        spinX: (side * 6) + (i % 4),
        spinY: (-side * 5) - (i % 3),
        baseScale: isDirt ? 0.85 + (i % 3) * 0.25 : 0.9 + (i % 3) * 0.28,
      });
    }
    this.bodyGroup.add(group);
    this.footRubFlakesGroup = group;
  }

  private createArm(side: -1 | 1, furMat: THREE.Material): THREE.Group {
    const pivot = new THREE.Group();
    const geos = getSharedRabbitGeos();

    // Long slender plush arm
    const arm = new THREE.Mesh(geos.arm, furMat);
    arm.position.set(side * 0.055, -0.3, 0);
    arm.rotation.z = side * 0.14;
    arm.castShadow = true;
    arm.receiveShadow = true;
    pivot.add(arm);

    // Slight resting outward angle like the plushie photo
    pivot.rotation.z = side * 0.18;
    return pivot;
  }

  private createEar(
    side: -1 | 1,
    furMat: THREE.Material,
    innerEarMat: THREE.Material
  ): THREE.Group {
    const pivot = new THREE.Group();
    const geos = getSharedRabbitGeos();

    // Outer plush ear
    const outer = new THREE.Mesh(geos.earOuter, furMat);
    outer.position.y = 0.24;
    outer.scale.set(0.95, 1.08, 0.54);
    outer.castShadow = true;
    outer.receiveShadow = true;
    pivot.add(outer);

    // Pale pink inner ear lining
    const inner = new THREE.Mesh(geos.earInner, innerEarMat);
    inner.position.set(0, 0.23, 0.038);
    inner.scale.set(0.92, 1.0, 0.35);
    pivot.add(inner);

    // Slight charming outward tilt
    pivot.rotation.z = -side * 0.1;
    pivot.rotation.y = side * 0.08;
    return pivot;
  }

  private createBunnyCharm(
    plush: THREE.Material, eyes: THREE.Material, nose: THREE.Material, earMaterial = plush
  ): THREE.Group {
    const charm = new THREE.Group();
    const sphere = new THREE.SphereGeometry(1, 16, 12);
    const head = new THREE.Mesh(sphere, plush);
    head.scale.set(0.14, 0.12, 0.105);
    head.castShadow = true;
    charm.add(head);

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(sphere, earMaterial);
      ear.scale.set(0.053, 0.158, 0.049);
      ear.position.set(side * 0.069, 0.2, 0.025);
      ear.rotation.z = -side * 0.17;
      ear.castShadow = true;
      const eye = new THREE.Mesh(sphere, eyes);
      eye.scale.setScalar(0.009);
      eye.position.set(side * 0.054, 0.02, 0.096);
      charm.add(ear, eye);
    }
    const buttonNose = new THREE.Mesh(sphere, nose);
    buttonNose.scale.set(0.021, 0.016, 0.012);
    buttonNose.position.set(0, -0.024, 0.103);
    charm.add(buttonNose);
    return charm;
  }

  private createCollarBow(bowMat: THREE.Material): THREE.Group {
    const bow = new THREE.Group();

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), bowMat);
    bow.add(knot);

    const loopGeo = new THREE.BoxGeometry(0.085, 0.042, 0.02);
    const leftLoop = new THREE.Mesh(loopGeo, bowMat);
    leftLoop.position.set(-0.052, 0.008, 0);
    leftLoop.rotation.z = 0.24;
    const rightLoop = new THREE.Mesh(loopGeo, bowMat);
    rightLoop.position.set(0.052, 0.008, 0);
    rightLoop.rotation.z = -0.24;

    const tailGeo = new THREE.BoxGeometry(0.028, 0.085, 0.012);
    const leftTail = new THREE.Mesh(tailGeo, bowMat);
    leftTail.position.set(-0.026, -0.05, 0.004);
    leftTail.rotation.z = -0.22;
    const rightTail = new THREE.Mesh(tailGeo, bowMat);
    rightTail.position.set(0.026, -0.05, 0.004);
    rightTail.rotation.z = 0.22;

    bow.add(leftLoop, rightLoop, leftTail, rightTail);
    return bow;
  }

  public setSelected(selected: boolean): void {
    this.selectionRing.visible = selected;
  }

  /** True while the rabbit is lying flat (sleeping in bed/bench/yard or knocked down). */
  public isLyingDown(): boolean {
    return this.visualRoot.rotation.x < -0.6;
  }

  private getDefaultSleepBlanketStyle(): SleepBlanketStyle {
    const spec = RABBIT_HOME_SPEC_BY_ID[this.config.id];
    if (spec) return getHomeBedBlanketStyle(spec);
    return {
      baseColor: this.config.shirtColor ?? '#7ea4d1',
      accentColor: '#fffaf2',
      pattern: 'quilted',
      cuffColor: '#fffaf2',
    };
  }

  /**
   * Matches the rabbit's tucked-in sleeping blanket to the exact color & pattern of the bed they are lying on!
   * Pass `null` to restore the rabbit's own personal home blanket style (e.g. for outdoor naps).
   */
  public setSleepBlanketStyle(style: SleepBlanketStyle | null): void {
    this.sleepBlanketStyleOverride = style;
    if (this.sleepBlanketDuvetMat) {
      const active = style ?? this.getDefaultSleepBlanketStyle();
      this.sleepBlanketDuvetMat.map = getBedDuvetTexture(active);
      this.sleepBlanketDuvetMat.needsUpdate = true;
      if (this.sleepBlanketCuffMat) {
        this.sleepBlanketCuffMat.color.set(active.cuffColor ?? '#fffaf2');
      }
    }
  }

  private ensureSleepBlanket(): THREE.Group {
    if (this.sleepBlanketGroup) return this.sleepBlanketGroup;

    const group = new THREE.Group();
    group.visible = false;

    const activeStyle = this.sleepBlanketStyleOverride ?? this.getDefaultSleepBlanketStyle();

    const duvetMat = createFabricMaterial({
      map: getBedDuvetTexture(activeStyle),
      roughness: 0.92,
      sheen: 0.45,
      sheenColor: new THREE.Color('#fff9f2'),
    });
    const cuffMat = createFabricMaterial({
      color: activeStyle.cuffColor ?? '#fffaf2',
      roughness: 0.9,
      sheen: 0.5,
      sheenColor: new THREE.Color('#ffffff'),
    });
    this.sleepBlanketDuvetMat = duvetMat;
    this.sleepBlanketCuffMat = cuffMat;

    // Helper: creates a thick pillowy arched blanket shell along local Y (from yMin to yMax),
    // curving smoothly from mattress level (z = -0.24) over the rabbit's body (z = +peakZ).
    const buildArchGeo = (
      halfW: number,
      peakZ: number,
      thickness: number,
      yMin: number,
      yMax: number
    ): THREE.ExtrudeGeometry => {
      const zBase = -0.24;
      const shape = new THREE.Shape();
      shape.moveTo(-halfW, zBase);
      shape.bezierCurveTo(-halfW, peakZ * 0.72, -halfW * 0.55, peakZ, 0, peakZ);
      shape.bezierCurveTo(halfW * 0.55, peakZ, halfW, peakZ * 0.72, halfW, zBase);
      const innerW = halfW - thickness;
      const innerPeak = peakZ - thickness;
      shape.lineTo(innerW, zBase);
      shape.bezierCurveTo(innerW, innerPeak * 0.65, innerW * 0.52, innerPeak, 0, innerPeak);
      shape.bezierCurveTo(-innerW * 0.52, innerPeak, -innerW, innerPeak * 0.65, -innerW, zBase);
      shape.closePath();

      const length = yMax - yMin;
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: length,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.024,
        bevelSegments: 2,
      });
      // Translate so extrude z spans [-yMax, -yMin], then rotateX(+PI/2) maps:
      // x -> x, y_shape -> +z (height above mattress), -z_extrude -> +y (foot-to-chin)!
      geo.translate(0, 0, -yMax);
      geo.rotateX(Math.PI / 2);
      return geo;
    };

    // Main quilted blanket covering ankles (0.22) up to chest/shoulders (1.06),
    // leaving an open arched foot hem so the rabbit's cute pair of feet & soles peek right out!
    const bodyMesh = new THREE.Mesh(buildArchGeo(0.49, 0.43, 0.085, 0.22, 1.06), duvetMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Puffy cream folded top cuff (翻邊被頭) snugly right under the rabbit's chin (y: 0.96 .. 1.15)
    const cuffMesh = new THREE.Mesh(buildArchGeo(0.515, 0.465, 0.09, 0.96, 1.15), cuffMat);
    cuffMesh.castShadow = true;
    cuffMesh.receiveShadow = true;
    group.add(cuffMesh);

    this.visualRoot.add(group);
    this.sleepBlanketGroup = group;
    return group;
  }

  /** Enables or disables night-time special props & poses (extra glow for lightsaber/flashlight). */
  public setNightMode(isNight: boolean): void {
    this.nightMode = isNight;
  }

  /** Applies externalized equipment slots (outfit, head, neckFace, bag, hand) to this rabbit doll. */
  public applyEquipment(equipped: {
    outfit?: string | null;
    head?: string | null;
    neckFace?: string | null;
    bag?: string | null;
    hand?: string | null;
  }): void {
    const outfitId = equipped.outfit ?? null;
    const headId = equipped.head ?? null;
    const neckFaceId = equipped.neckFace ?? null;
    const bagId = equipped.bag ?? null;
    const handId = equipped.hand ?? null;

    if (outfitId !== this.equippedOutfitId) {
      this.equippedOutfitId = outfitId;
      if (!this.tryOnOutfitId) {
        this.rebuildOutfitEquipment(outfitId);
      }
    }
    if (headId !== this.equippedHeadId) {
      this.equippedHeadId = headId;
      this.rebuildHeadEquipment(headId);
    }
    if (neckFaceId !== this.equippedNeckFaceId) {
      this.equippedNeckFaceId = neckFaceId;
      this.rebuildNeckFaceEquipment(neckFaceId);
    }
    if (bagId !== this.equippedBagId) {
      this.equippedBagId = bagId;
      this.rebuildBagEquipment(bagId);
    }
    if (handId !== this.equippedHandId) {
      this.equippedHandId = handId;
      this.rebuildHandEquipment(handId);
    }
  }

  private rebuildOutfitEquipment(outfitId: string | null): void {
    const spec = outfitId ? getItemDef(outfitId)?.outfitSpec ?? null : null;
    this.buildOutfitFromSpec(spec);
  }

  /**
   * Temporarily previews an outfit on the doll (e.g. NPC trying on clothes at the boutique stall)
   * without changing the rabbit's real saved equipment. Passing null restores the original outfit.
   */
  public setTryOnOutfit(outfitId: string | null): void {
    if (this.tryOnOutfitId === outfitId) return;
    this.tryOnOutfitId = outfitId;
    if (outfitId) {
      this.rebuildOutfitEquipment(outfitId);
    } else if (this.equippedOutfitId === undefined) {
      this.buildOutfitFromSpec(this.config);
    } else {
      this.rebuildOutfitEquipment(this.equippedOutfitId);
    }
  }

  /** Directly applies a custom OutfitSpec (e.g. seasonal costume switch for HaoHao). */
  public setCustomOutfitSpec(spec: OutfitSpec | null): void {
    this.buildOutfitFromSpec(spec);
  }

  /** Shows or hides a cute boutique shopping bag held in the right paw after buying clothes. */
  public setShoppingBagVisible(visible: boolean): void {
    if (!visible) {
      if (this.shoppingBagGroup) this.shoppingBagGroup.visible = false;
      return;
    }
    if (!this.shoppingBagGroup) {
      const bag = new THREE.Group();
      bag.position.set(0.08, -0.56, 0.08);
      bag.rotation.set(0.1, 0.25, -0.08);

      const bagMat = new THREE.MeshStandardMaterial({
        color: '#f5b8cc',
        roughness: 0.62,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: '#fff4e6',
        roughness: 0.55,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#e8c05a',
        roughness: 0.35,
        metalness: 0.4,
      });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.12), bagMat);
      body.position.y = -0.14;
      body.castShadow = true;
      const topCuff = new THREE.Mesh(new THREE.BoxGeometry(0.248, 0.038, 0.126), trimMat);
      topCuff.position.y = -0.025;
      const tissue = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.11, 6), trimMat);
      tissue.position.set(0, 0.03, 0);
      tissue.rotation.z = 0.12;
      const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), goldMat);
      emblem.position.set(0, -0.13, 0.064);
      emblem.scale.set(1.2, 0.8, 0.4);

      for (const hz of [-0.04, 0.04]) {
        const handle = new THREE.Mesh(
          new THREE.TorusGeometry(0.068, 0.011, 8, 16, Math.PI),
          goldMat
        );
        handle.position.set(0, -0.01, hz);
        bag.add(handle);
      }

      bag.add(body, topCuff, tissue, emblem);
      this.tagEquippedGroup(bag);
      this.rightArmPivot.add(bag);
      this.shoppingBagGroup = bag;
    }
    this.shoppingBagGroup.visible = true;
  }

  private buildOutfitFromSpec(spec: OutfitSpec | null): void {
    const prevSeatedOffset = this.getSeatedRootOffset();
    this.outfitBodySlot.clear();
    this.outfitHeadSlot.clear();
    this.leftLegOutfitSlot.clear();
    this.rightLegOutfitSlot.clear();
    this.leftArmOutfitSlot.clear();
    this.rightArmOutfitSlot.clear();

    if (!spec) {
      // Bare plush bunny!
      this.bareTorsoGroup.visible = true;
      this.seatedButtLocalY = 0.48;
      if (this.isCurrentlySeatedPose && this.root.visible) {
        this.root.position.y += prevSeatedOffset - this.getSeatedRootOffset();
      }
      return;
    }

    const plushBump = getPlushBumpTexture();
    const fabricBump = getFabricBumpTexture();
    const isCoat = spec.outfitStyle === 'coat';
    const isVest = spec.outfitStyle === 'vest';
    const isTunic = spec.outfitStyle === 'tunic';
    const isPinafore = spec.outfitStyle === 'pinafore';
    const isSleevelessDress = spec.outfitStyle === 'sleevelessDress';
    const isDress = spec.outfitStyle === 'dress' || isSleevelessDress;
    const isHoodie = spec.outfitStyle === 'hoodie';
    const isKnitHoodie = spec.outfitStyle === 'knitHoodie';
    const isBride = spec.outfitStyle === 'bride';
    const isSuit = spec.outfitStyle === 'suit';
    const isRibbon = spec.outfitStyle === 'ribbon';
    const isSanta = spec.outfitStyle === 'santa';
    const isHanfuMen = spec.outfitStyle === 'hanfuMen';
    const isHanfuWomen = spec.outfitStyle === 'hanfuWomen';
    const isKimonoMen = spec.outfitStyle === 'kimonoMen';
    const isKimonoWomen = spec.outfitStyle === 'kimonoWomen';
    const isIndianMen = spec.outfitStyle === 'indianMen';
    const isIndianWomen = spec.outfitStyle === 'indianWomen';
    const isAfricanMen = spec.outfitStyle === 'africanMen';
    const isAfricanWomen = spec.outfitStyle === 'africanWomen';
    const isRoyalMen = spec.outfitStyle === 'royalMen';
    const isRoyalWomen = spec.outfitStyle === 'royalWomen';
    const isCowboyMen = spec.outfitStyle === 'cowboyMen';
    const isCowboyWomen = spec.outfitStyle === 'cowboyWomen';
    const isMiddleEastMen = spec.outfitStyle === 'middleEastMen';
    const isMiddleEastWomen = spec.outfitStyle === 'middleEastWomen';
    const isHanbokMen = spec.outfitStyle === 'hanbokMen';
    const isHanbokWomen = spec.outfitStyle === 'hanbokWomen';
    const isKiltMen = spec.outfitStyle === 'kiltMen';
    const isFlamencoWomen = spec.outfitStyle === 'flamencoWomen';
    const isHiphop = spec.outfitStyle === 'hiphop';
    const isYoga = spec.outfitStyle === 'yoga';
    const isBasketball = spec.outfitStyle === 'basketball';
    const isWinterCape = spec.outfitStyle === 'winterCape';
    const isSummerTank = spec.outfitStyle === 'summerTank';
    const isEthnicStyle =
      isHanfuMen ||
      isHanfuWomen ||
      isKimonoMen ||
      isKimonoWomen ||
      isIndianMen ||
      isIndianWomen ||
      isAfricanMen ||
      isAfricanWomen ||
      isRoyalMen ||
      isRoyalWomen ||
      isCowboyMen ||
      isCowboyWomen ||
      isMiddleEastMen ||
      isMiddleEastWomen ||
      isHanbokMen ||
      isHanbokWomen ||
      isKiltMen ||
      isFlamencoWomen ||
      isHiphop ||
      isYoga ||
      isBasketball;
    const isWideSleeve = isHanfuMen || isHanfuWomen || isKimonoMen || isKimonoWomen;
    const isPuffSleeve = isRoyalWomen || isFlamencoWomen;
    const sleeveless =
      isVest ||
      isTunic ||
      isBride ||
      isRibbon ||
      isSanta ||
      isSleevelessDress ||
      isBasketball ||
      isYoga ||
      isWinterCape ||
      isSummerTank;
    const longSleeves =
      isHoodie ||
      isKnitHoodie ||
      isSuit ||
      Boolean(spec.furCollarColor) ||
      isIndianMen ||
      isAfricanMen ||
      isRoyalMen ||
      isCowboyMen ||
      isCowboyWomen ||
      isMiddleEastMen ||
      isMiddleEastWomen ||
      isHanbokMen ||
      isHanbokWomen ||
      isKiltMen ||
      isHiphop;
    const isRobeOrLongSkirt =
      isHanfuMen ||
      isHanfuWomen ||
      isKimonoMen ||
      isKimonoWomen ||
      isIndianMen ||
      isIndianWomen ||
      isAfricanMen ||
      isAfricanWomen ||
      isRoyalWomen ||
      isCowboyWomen ||
      isMiddleEastMen ||
      isMiddleEastWomen ||
      isHanbokMen ||
      isHanbokWomen ||
      isKiltMen ||
      isFlamencoWomen;
    const noShorts = isVest || isDress || isHoodie || isBride || isRibbon || isRobeOrLongSkirt;

    // Show bare plush torso when wearing a neck-ribbon-only outfit; hide underneath full clothes to prevent z-fighting
    this.bareTorsoGroup.visible = isRibbon;

    const shirtTex = createClothingTexture(
      spec.shirtPattern,
      spec.shirtColor,
      spec.shirtAccentColor
    );
    const shortsTex = isSummerTank
      ? createClothingTexture('corduroy', spec.shortsColor, '#2e1f12')
      : createShortsTexture(spec.shortsColor);

    const shirtMaterial = isRibbon
      ? this.furMaterial
      : createFabricMaterial({
          map: isBride || isSuit ? null : shirtTex,
          color: isBride || isSuit ? spec.shirtColor : '#ffffff',
          bumpMap: isBride || isSuit ? null : isCoat ? plushBump : fabricBump,
          bumpScale: isCoat ? 0.018 : 0.008,
          roughness: isBride ? 0.32 : isSuit ? 0.36 : isCoat ? 0.94 : 0.86,
          metalness: isSuit ? 0.14 : isBride ? 0.04 : 0.0,
          sheen: isBride ? 0.7 : isCoat ? 0.65 : 0.35,
          sheenRoughness: isBride ? 0.35 : 0.78,
          sheenColor: new THREE.Color(isCoat ? spec.shirtAccentColor : '#ffffff'),
        });

    const underShirtMaterial = spec.underShirtColor
      ? createFabricMaterial({
          color: spec.underShirtColor,
          bumpMap: fabricBump,
          bumpScale: 0.007,
          roughness: 0.9,
          sheen: 0.25,
          sheenColor: new THREE.Color('#dfe3e6'),
        })
      : null;

    const hoodMaterial = spec.hoodColor
      ? createFabricMaterial({
          color: spec.hoodColor,
          bumpMap: plushBump,
          bumpScale: 0.015,
          roughness: 0.9,
          sheen: 0.8,
          sheenRoughness: 0.72,
          sheenColor: new THREE.Color('#ffe8ee'),
        })
      : null;

    const shortsMaterial =
      isSuit || isSanta
        ? shirtMaterial
        : createFabricMaterial({
            map: shortsTex,
            bumpMap: fabricBump,
            bumpScale: 0.009,
            roughness: 0.88,
            sheen: 0.28,
            sheenColor: new THREE.Color('#e8f4fb'),
          });

    const bowMaterial = new THREE.MeshStandardMaterial({
      color: spec.bowColor,
      roughness: 0.52,
      metalness: 0.04,
    });

    // --- SHORTS / LEGGINGS / BAGGY PANTS ---
    if (!noShorts) {
      for (const legSlot of [this.leftLegOutfitSlot, this.rightLegOutfitSlot]) {
        if (isYoga) {
          // Sleek full-length fitted yoga leggings
          const legging = new THREE.Mesh(
            new THREE.CylinderGeometry(0.118, 0.096, 0.44, 16),
            shortsMaterial
          );
          legging.position.y = -0.22;
          legging.castShadow = true;
          legSlot.add(legging);
        } else if (isHiphop) {
          // Baggy hip-hop streetwear pants with cuff
          const baggyLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.132, 0.146, 0.42, 16),
            shortsMaterial
          );
          baggyLeg.position.y = -0.21;
          baggyLeg.castShadow = true;
          const cuff = new THREE.Mesh(
            new THREE.TorusGeometry(0.142, 0.022, 8, 18),
            shortsMaterial
          );
          cuff.rotation.x = Math.PI / 2;
          cuff.position.y = -0.41;
          legSlot.add(baggyLeg, cuff);
        } else {
          const shortLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.122, 0.128, 0.21, 16),
            shortsMaterial
          );
          shortLeg.position.y = -0.105;
          shortLeg.castShadow = true;
          const cuff = new THREE.Mesh(
            new THREE.TorusGeometry(0.124, 0.024, 10, 20),
            isBasketball && spec.trimColor
              ? new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.65 })
              : shortsMaterial
          );
          cuff.rotation.x = Math.PI / 2;
          cuff.position.y = -0.205;
          cuff.castShadow = true;
          legSlot.add(shortLeg, cuff);
        }
        this.tagEquippedGroup(legSlot);
      }
    }

    // --- ARM SLEEVES ---
    const armPairs: Array<[-1 | 1, THREE.Group]> = [
      [-1, this.leftArmOutfitSlot],
      [1, this.rightArmOutfitSlot],
    ];
    for (const [side, armSlot] of armPairs) {
      if (isCoat) {
        const coatShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 12), shirtMaterial);
        coatShoulder.position.set(side * 0.025, -0.03, 0);
        coatShoulder.castShadow = true;
        const coatSleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.102, 0.112, 0.23, 14),
          shirtMaterial
        );
        coatSleeve.position.set(side * 0.038, -0.145, 0);
        coatSleeve.rotation.z = side * 0.14;
        coatSleeve.castShadow = true;
        armSlot.add(coatShoulder, coatSleeve);
        if (underShirtMaterial) {
          const underSleeve = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.082, 0.22, 14),
            underShirtMaterial
          );
          underSleeve.position.set(side * 0.062, -0.32, 0);
          underSleeve.rotation.z = side * 0.14;
          underSleeve.castShadow = true;
          armSlot.add(underSleeve);
        }
      } else if (isWideSleeve) {
        // Flowing wide sleeves for Chinese Hanfu & Japanese Kimono / Furisode
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 12), shirtMaterial);
        shoulder.position.set(side * 0.025, -0.03, 0);
        shoulder.castShadow = true;
        const flareBottom = isKimonoWomen || isHanfuWomen ? 0.185 : 0.155;
        const sleeveLen = isKimonoWomen ? 0.48 : 0.42;
        const wideSleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.105, flareBottom, sleeveLen, 14),
          shirtMaterial
        );
        wideSleeve.position.set(side * 0.055, -sleeveLen * 0.52, 0);
        wideSleeve.rotation.z = side * 0.16;
        wideSleeve.scale.set(1.0, 1.0, 0.72);
        wideSleeve.castShadow = true;
        armSlot.add(shoulder, wideSleeve);
        if (spec.trimColor) {
          const cuffTrimMat = new THREE.MeshStandardMaterial({
            color: spec.trimColor,
            roughness: 0.45,
            metalness: 0.22,
          });
          const cuffTrim = new THREE.Mesh(
            new THREE.TorusGeometry(flareBottom * 0.92, 0.016, 8, 18),
            cuffTrimMat
          );
          cuffTrim.rotation.x = Math.PI / 2;
          cuffTrim.position.set(side * 0.082, -sleeveLen * 0.96, 0);
          cuffTrim.scale.set(1.0, 0.72, 1.0);
          armSlot.add(cuffTrim);
        }
      } else if (isPuffSleeve) {
        // Voluminous royal court puff sleeves / flamenco ruffled sleeves
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 14), shirtMaterial);
        puff.position.set(side * 0.04, -0.05, 0);
        puff.scale.set(1.06, 0.96, 1.0);
        puff.castShadow = true;
        armSlot.add(puff);
        if (spec.trimColor) {
          const trimMat = new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.6 });
          const ruffleBand = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 8, 16), trimMat);
          ruffleBand.rotation.x = Math.PI / 2;
          ruffleBand.position.set(side * 0.045, -0.15, 0);
          armSlot.add(ruffleBand);
        }
      } else if (longSleeves) {
        const sleeveMat =
          isKiltMen || isRoyalMen || isMiddleEastMen ? shirtMaterial : shirtMaterial;
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.116, 14, 12), sleeveMat);
        shoulder.position.set(side * 0.025, -0.03, 0);
        shoulder.castShadow = true;
        const longSleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.098, 0.096, 0.42, 14),
          sleeveMat
        );
        longSleeve.position.set(side * 0.048, -0.23, 0);
        longSleeve.rotation.z = side * 0.14;
        longSleeve.castShadow = true;
        armSlot.add(shoulder, longSleeve);
        if ((isRoyalMen || isIndianMen || isMiddleEastMen) && spec.trimColor) {
          const goldCuffMat = new THREE.MeshStandardMaterial({
            color: spec.trimColor,
            roughness: 0.38,
            metalness: 0.42,
          });
          const cuffRing = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.016, 8, 16), goldCuffMat);
          cuffRing.rotation.x = Math.PI / 2;
          cuffRing.position.set(side * 0.072, -0.41, 0);
          armSlot.add(cuffRing);
        }
      } else if (!sleeveless) {
        const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.118, 14, 12), shirtMaterial);
        sleeve.position.set(side * 0.03, -0.03, 0);
        sleeve.scale.set(1.05, 0.9, 1.0);
        sleeve.castShadow = true;
        armSlot.add(sleeve);
      }
      this.tagEquippedGroup(armSlot);
    }

    // --- PELVIS / SKIRT / TUNIC HEM ---
    if (isVest) {
      this.seatedButtLocalY = 0.48;
      const bubbleSkirt = new THREE.Mesh(new THREE.SphereGeometry(0.355, 22, 18), shirtMaterial);
      bubbleSkirt.position.y = 0.04;
      bubbleSkirt.scale.set(1.06, 0.68, 0.96);
      bubbleSkirt.castShadow = true;
      bubbleSkirt.receiveShadow = true;
      this.outfitBodySlot.add(bubbleSkirt);
    } else if (isDress || isBride) {
      this.seatedButtLocalY = 0.49;
      let skirtMat: THREE.Material = shirtMaterial;
      if (spec.skirtPattern) {
        const skTex = createClothingTexture(
          spec.skirtPattern,
          spec.skirtColor ?? '#f6f3ea',
          spec.bowColor
        );
        skirtMat = createFabricMaterial({
          map: skTex,
          bumpMap: fabricBump,
          bumpScale: 0.008,
          roughness: 0.86,
          sheen: 0.3,
          sheenColor: new THREE.Color('#ffffff'),
        });
      } else if (spec.skirtColor) {
        skirtMat = createFabricMaterial({
          color: spec.skirtColor,
          bumpMap: fabricBump,
          bumpScale: 0.008,
          roughness: 0.86,
          sheen: 0.35,
          sheenColor: new THREE.Color('#eef0ff'),
        });
      }
      const hemRadius = isBride ? 0.48 : isSleevelessDress ? 0.36 : 0.435;
      const dressSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.285, hemRadius, isBride ? 0.56 : 0.42, 24),
        skirtMat
      );
      dressSkirt.position.y = isBride ? -0.08 : -0.02;
      dressSkirt.scale.set(1.05, 1, 0.92);
      dressSkirt.castShadow = true;
      dressSkirt.receiveShadow = true;
      this.outfitBodySlot.add(dressSkirt);
    } else if (isRobeOrLongSkirt) {
      this.seatedButtLocalY = 0.49;
      let lowerMat: THREE.Material = shirtMaterial;
      if (spec.skirtPattern) {
        const skTex = createClothingTexture(
          spec.skirtPattern,
          spec.skirtColor ?? spec.shirtColor,
          spec.trimColor ?? spec.bowColor
        );
        lowerMat = createFabricMaterial({
          map: skTex,
          bumpMap: fabricBump,
          bumpScale: 0.008,
          roughness: 0.82,
          sheen: 0.4,
          sheenColor: new THREE.Color('#ffffff'),
        });
      } else if (spec.skirtColor) {
        lowerMat = createFabricMaterial({
          color: spec.skirtColor,
          bumpMap: fabricBump,
          bumpScale: 0.008,
          roughness: 0.82,
          sheen: 0.38,
          sheenColor: new THREE.Color('#fff8f0'),
        });
      }
      const isBallGown = isRoyalWomen || isHanbokWomen || isIndianWomen || isFlamencoWomen;
      const isKilt = isKiltMen || isCowboyWomen;
      this.seatedButtLocalY = isKilt ? 0.52 : 0.49;
      const topR = isHanbokWomen ? 0.31 : 0.285;
      const hemR = isRoyalWomen || isHanbokWomen
        ? 0.51
        : isIndianWomen || isHanfuWomen || isFlamencoWomen
        ? 0.465
        : isKilt
        ? 0.39
        : isKimonoWomen
        ? 0.355
        : 0.385;
      const skirtH = isKilt ? 0.33 : isBallGown || isHanfuWomen ? 0.54 : 0.48;
      const skirtY = isKilt ? 0.01 : isBallGown || isHanfuWomen ? -0.07 : -0.04;
      const robeSkirt = new THREE.Mesh(
        new THREE.CylinderGeometry(topR, hemR, skirtH, 24),
        lowerMat
      );
      robeSkirt.position.y = skirtY;
      robeSkirt.scale.set(1.05, 1, 0.92);
      robeSkirt.castShadow = true;
      robeSkirt.receiveShadow = true;
      this.outfitBodySlot.add(robeSkirt);

      // Decorative hem trim ring for royal/ethnic skirts & robes
      if (spec.trimColor && !isCowboyWomen) {
        const trimMat = new THREE.MeshStandardMaterial({
          color: spec.trimColor,
          roughness: 0.44,
          metalness: 0.32,
        });
        const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(hemR * 0.99, 0.019, 8, 28), trimMat);
        hemTrim.rotation.x = Math.PI / 2;
        hemTrim.position.y = skirtY - skirtH * 0.48;
        hemTrim.scale.set(1.05, 0.92, 1.0);
        this.outfitBodySlot.add(hemTrim);
      }

      // Layered tiered ruffle overskirt for Flamenco / European Royal Court
      if (isFlamencoWomen || isRoyalWomen) {
        const tierMat = new THREE.MeshStandardMaterial({
          color: isRoyalWomen ? spec.trimColor ?? '#fff7e6' : spec.sashColor ?? '#1a1518',
          roughness: 0.65,
        });
        const tier = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, hemR * 0.92, 0.22, 24),
          tierMat
        );
        tier.position.y = -0.04;
        tier.scale.set(1.07, 1, 0.94);
        tier.castShadow = true;
        this.outfitBodySlot.add(tier);
      }
    } else if (isHoodie) {
      this.seatedButtLocalY = 0.56;
      const tunicHem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.295, 0.365, 0.28, 22),
        shirtMaterial
      );
      tunicHem.position.y = 0.03;
      tunicHem.scale.set(1.04, 1, 0.89);
      tunicHem.castShadow = true;
      tunicHem.receiveShadow = true;
      this.outfitBodySlot.add(tunicHem);
    } else if (!isRibbon) {
      this.seatedButtLocalY = 0.595;
      const pelvis = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.275, 0.22, 20),
        shortsMaterial
      );
      pelvis.position.y = 0.04;
      pelvis.scale.set(1.06, 1, 0.88);
      pelvis.castShadow = true;
      pelvis.receiveShadow = true;
      this.outfitBodySlot.add(pelvis);
    } else {
      this.seatedButtLocalY = 0.48;
    }

    // --- SHIRT TORSO & SHOULDER DOME (skipped for ribbon-only plushie) ---
    if (!isRibbon) {
      const shirtTorso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.205, 0.31, 0.52, 24),
        shirtMaterial
      );
      shirtTorso.position.y = 0.35;
      shirtTorso.scale.set(1.04, 1, 0.88);
      shirtTorso.castShadow = true;
      shirtTorso.receiveShadow = true;
      this.outfitBodySlot.add(shirtTorso);

      const collarDome = new THREE.Mesh(new THREE.SphereGeometry(0.225, 20, 14), shirtMaterial);
      collarDome.position.y = 0.56;
      collarDome.scale.set(1.06, 0.65, 0.9);
      collarDome.castShadow = true;
      this.outfitBodySlot.add(collarDome);
    }

    // --- COLLAR / BODICE DETAILS ---
    if (isWinterCape) {
      // Cozy red winter cape flaring open in front to reveal cream shirt & navy shorts
      const capeMat = createFabricMaterial({
        color: spec.capeColor ?? '#b91d2b',
        bumpMap: fabricBump,
        bumpScale: 0.012,
        roughness: 0.84,
        sheen: 0.45,
        sheenColor: new THREE.Color('#ffccd2'),
        side: THREE.DoubleSide,
      });
      const capeMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.245, 0.50, 0.56, 24, 1, true, Math.PI * 0.24, Math.PI * 1.52),
        capeMat
      );
      capeMesh.position.set(0, 0.34, -0.02);
      capeMesh.scale.set(1.06, 1, 0.94);
      capeMesh.castShadow = true;
      capeMesh.receiveShadow = true;
      this.outfitBodySlot.add(capeMesh);

      // Soft white plush collar puffs flanking the neck
      const puffMat = createFabricMaterial({
        color: '#f6f4ee',
        bumpMap: plushBump,
        bumpScale: 0.018,
        roughness: 0.94,
        sheen: 0.55,
        sheenColor: new THREE.Color('#ffffff'),
      });
      for (const side of [-1, 1]) {
        const mainPuff = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), puffMat);
        mainPuff.position.set(side * 0.165, 0.585, 0.145);
        mainPuff.scale.set(1.08, 0.92, 0.95);
        mainPuff.castShadow = true;
        const backPuff = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), puffMat);
        backPuff.position.set(side * 0.205, 0.58, 0.05);
        this.outfitBodySlot.add(mainPuff, backPuff);
      }

      // Small wooden shirt button peeking under the red cape tie
      const smallBtnMat = new THREE.MeshStandardMaterial({
        color: spec.buttonColor ?? '#b48a5b',
        roughness: 0.62,
      });
      const smallBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.016, 14), smallBtnMat);
      smallBtn.position.set(0.055, 0.515, 0.228);
      smallBtn.rotation.x = Math.PI / 2 - 0.15;
      this.outfitBodySlot.add(smallBtn);

      // Red braided neck tie knot & two hanging cords tipped with fluffy white pom-poms
      const cordMat = new THREE.MeshStandardMaterial({
        color: '#b51b29',
        roughness: 0.78,
      });
      const tieKnot = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), cordMat);
      tieKnot.position.set(0, 0.585, 0.225);
      tieKnot.scale.set(1.25, 0.85, 0.85);
      this.outfitBodySlot.add(tieKnot);

      const leftCordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.015, 0.575, 0.232),
        new THREE.Vector3(-0.02, 0.44, 0.275),
        new THREE.Vector3(0.025, 0.29, 0.305),
        new THREE.Vector3(0.095, 0.185, 0.305),
      ]);
      const rightCordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.015, 0.575, 0.232),
        new THREE.Vector3(0.075, 0.47, 0.272),
        new THREE.Vector3(0.145, 0.38, 0.275),
      ]);
      const leftCord = new THREE.Mesh(new THREE.TubeGeometry(leftCordCurve, 14, 0.015, 8, false), cordMat);
      const rightCord = new THREE.Mesh(new THREE.TubeGeometry(rightCordCurve, 12, 0.015, 8, false), cordMat);
      leftCord.castShadow = true;
      rightCord.castShadow = true;
      this.outfitBodySlot.add(leftCord, rightCord);

      const leftPom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), puffMat);
      leftPom.position.set(0.108, 0.165, 0.305);
      leftPom.castShadow = true;
      const rightPom = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), puffMat);
      rightPom.position.set(0.158, 0.365, 0.275);
      rightPom.castShadow = true;
      this.outfitBodySlot.add(leftPom, rightPom);

      // Optional hooded fur-trimmed velvet cape (used by the Middle Eastern Oil King rabbits!)
      if (spec.hoodColor) {
        const hoodMat = createFabricMaterial({
          color: spec.hoodColor,
          bumpMap: fabricBump,
          bumpScale: 0.012,
          roughness: 0.84,
          sheen: 0.48,
          sheenColor: new THREE.Color('#ffccd2'),
        });
        // Fluffy white fur trim along the bottom hem of the red cape
        const capeHemTrim = new THREE.Mesh(
          new THREE.TorusGeometry(0.495, 0.048, 10, 26, Math.PI * 1.54),
          puffMat
        );
        capeHemTrim.rotation.x = Math.PI / 2;
        capeHemTrim.rotation.z = -Math.PI * 0.77 + Math.PI / 2;
        capeHemTrim.position.set(0, 0.07, -0.02);
        capeHemTrim.scale.set(1.06, 0.94, 1);
        capeHemTrim.castShadow = true;
        this.outfitBodySlot.add(capeHemTrim);

        // Red velvet hood wrapping the head with bunny ears poking out the top
        const capeHood = new THREE.Mesh(new THREE.SphereGeometry(0.392, 26, 22), hoodMat);
        capeHood.position.set(0, 0.35, -0.06);
        capeHood.scale.set(0.97, 1.07, 0.94);
        capeHood.castShadow = true;
        capeHood.receiveShadow = true;
        this.outfitHeadSlot.add(capeHood);

        // Fluffy white fur face-framing hood trim ring
        const hoodFaceTrim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.056, 12, 26), puffMat);
        hoodFaceTrim.position.set(0, 0.35, 0.13);
        hoodFaceTrim.scale.set(0.94, 1.05, 0.85);
        hoodFaceTrim.castShadow = true;
        this.outfitHeadSlot.add(hoodFaceTrim);
        this.tagEquippedGroup(this.outfitHeadSlot);
      }
    } else if (isSummerTank) {
      // Sleeveless striped tank neckline trim & signature center wooden button
      const neckTrimMat = new THREE.MeshStandardMaterial({
        color: spec.shirtAccentColor ?? '#566472',
        roughness: 0.78,
      });
      const neckTrim = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.016, 8, 22), neckTrimMat);
      neckTrim.rotation.x = Math.PI / 2;
      neckTrim.position.set(0, 0.605, 0.01);
      neckTrim.scale.set(1.04, 0.9, 1);
      this.outfitBodySlot.add(neckTrim);

      const woodBtnMat = new THREE.MeshStandardMaterial({
        color: spec.buttonColor ?? '#b48a5b',
        roughness: 0.58,
        metalness: 0.04,
      });
      const woodHoleMat = new THREE.MeshStandardMaterial({ color: '#5c3f21', roughness: 0.9 });
      const woodBtn = new THREE.Group();
      woodBtn.position.set(0, 0.565, 0.228);
      woodBtn.rotation.x = Math.PI / 2 - 0.22;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 18), woodBtnMat);
      disc.castShadow = true;
      woodBtn.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.008, 8, 18), woodBtnMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.009;
      woodBtn.add(rim);
      for (const [hx, hz] of [
        [-0.011, -0.011],
        [0.011, -0.011],
        [-0.011, 0.011],
        [0.011, 0.011],
      ]) {
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.024, 6), woodHoleMat);
        hole.position.set(hx, 0.002, hz);
        woodBtn.add(hole);
      }
      this.outfitBodySlot.add(woodBtn);
    } else if (isCoat) {
      const isOpenBlazer = Boolean(underShirtMaterial) && spec.shirtPattern === 'corduroy';
      if (underShirtMaterial) {
        const turtleneck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.165, 0.195, 0.14, 18),
          underShirtMaterial
        );
        turtleneck.position.y = 0.62;
        this.outfitBodySlot.add(turtleneck);
        if (isOpenBlazer) {
          // Crisp open-front white mandarin-collar shirt panel peeking under the dark blazer
          const shirtPlacket = new THREE.Mesh(
            new THREE.CylinderGeometry(0.208, 0.312, 0.5, 16, 1, true, -0.44, 0.88),
            underShirtMaterial
          );
          shirtPlacket.position.set(0, 0.35, 0.008);
          shirtPlacket.scale.set(1.04, 1, 0.89);
          this.outfitBodySlot.add(shirtPlacket);

          // Tiny pearl shirt buttons down the center placket
          const pearlBtnMat = new THREE.MeshStandardMaterial({
            color: '#e6e8ec',
            roughness: 0.32,
            metalness: 0.12,
          });
          for (const [by, bz] of [
            [0.54, 0.22],
            [0.42, 0.242],
            [0.3, 0.264],
          ]) {
            const sb = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pearlBtnMat);
            sb.position.set(0, by, bz);
            sb.scale.set(1, 1, 0.55);
            this.outfitBodySlot.add(sb);
          }
        }
      }
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(
          new THREE.BoxGeometry(isOpenBlazer ? 0.11 : 0.14, isOpenBlazer ? 0.26 : 0.1, 0.06),
          shirtMaterial
        );
        lapel.position.set(
          side * (isOpenBlazer ? 0.135 : 0.13),
          isOpenBlazer ? 0.5 : 0.59,
          isOpenBlazer ? 0.205 : 0.185
        );
        lapel.rotation.z = side * (isOpenBlazer ? 0.16 : 0.25);
        lapel.rotation.y = side * (isOpenBlazer ? 0.34 : 0.2);
        this.outfitBodySlot.add(lapel);
      }
      if (isOpenBlazer && spec.bowColor && spec.bowColor !== spec.shirtColor) {
        // Signature member-color star lapel pin (e.g. 相葉雅兔's Arashi Green 💚 pin!)
        const pinMat = new THREE.MeshStandardMaterial({
          color: spec.bowColor,
          emissive: spec.bowColor,
          emissiveIntensity: 0.35,
          roughness: 0.28,
          metalness: 0.45,
        });
        const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), pinMat);
        pin.position.set(-0.15, 0.515, 0.242);
        pin.scale.set(1.0, 1.0, 0.42);
        pin.rotation.z = Math.PI / 4;
        this.outfitBodySlot.add(pin);
      }
      const btnMat = new THREE.MeshStandardMaterial({
        color: spec.buttonColor ?? '#e3c066',
        roughness: 0.52,
        metalness: 0.05,
      });
      const holeMat = new THREE.MeshStandardMaterial({ color: '#6b5225', roughness: 0.9 });
      for (const [bx, by, bz] of [
        [0.085, 0.52, 0.228],
        [0.105, 0.31, 0.258],
      ]) {
        const btn = new THREE.Group();
        btn.position.set(bx, by, bz);
        btn.rotation.x = Math.PI / 2 - 0.16;
        btn.rotation.z = -0.25;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.022, 18), btnMat);
        disc.castShadow = true;
        btn.add(disc);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 8, 18), btnMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.01;
        btn.add(rim);
        for (const [hx, hz] of [
          [-0.012, -0.012],
          [0.012, -0.012],
          [-0.012, 0.012],
          [0.012, 0.012],
        ]) {
          const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 6), holeMat);
          hole.position.set(hx, 0.002, hz);
          btn.add(hole);
        }
        this.outfitBodySlot.add(btn);
      }
    } else if (isVest) {
      const vestMat = createFabricMaterial({
        color: spec.vestColor ?? '#d6cbb8',
        bumpMap: fabricBump,
        bumpScale: 0.011,
        roughness: 0.92,
        sheen: 0.22,
        sheenColor: new THREE.Color('#f5efe6'),
      });
      const vestBack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.222, 0.305, 0.44, 22, 1, true, Math.PI * 0.28, Math.PI * 1.44),
        vestMat
      );
      vestBack.position.y = 0.39;
      vestBack.scale.set(1.05, 1, 0.92);
      vestBack.castShadow = true;
      vestBack.receiveShadow = true;
      this.outfitBodySlot.add(vestBack);
      for (const side of [-1, 1]) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.39, 0.055), vestMat);
        panel.position.set(side * 0.14, 0.395, 0.205);
        panel.rotation.y = side * 0.34;
        panel.rotation.x = -0.14;
        panel.castShadow = true;
        this.outfitBodySlot.add(panel);
        const hem = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), vestMat);
        hem.position.set(side * 0.145, 0.22, 0.232);
        hem.scale.set(1.0, 0.65, 0.42);
        hem.rotation.y = side * 0.34;
        this.outfitBodySlot.add(hem);
      }
      const vestBow = this.createCollarBow(vestMat);
      vestBow.position.set(0, 0.26, 0.268);
      vestBow.scale.setScalar(1.35);
      this.outfitBodySlot.add(vestBow);
    } else if (isTunic) {
      const laceMat = new THREE.MeshStandardMaterial({ color: '#f3f2ee', roughness: 0.9 });
      for (let i = -4; i <= 4; i++) {
        const angle = i * 0.24;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), laceMat);
        bead.position.set(Math.sin(angle) * 0.205, 0.575, Math.cos(angle) * 0.195);
        this.outfitBodySlot.add(bead);
      }
      const feltDotMat = new THREE.MeshStandardMaterial({
        color: spec.buttonColor ?? '#d2d4d6',
        roughness: 0.95,
      });
      for (const [dy, dz] of [
        [0.48, 0.236],
        [0.35, 0.256],
        [0.22, 0.275],
      ]) {
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.016, 16), feltDotMat);
        dot.position.set(0, dy, dz);
        dot.rotation.x = Math.PI / 2 - 0.16;
        this.outfitBodySlot.add(dot);
      }
    } else if (isPinafore) {
      const apronMat = createFabricMaterial({
        color: spec.vestColor ?? '#b598ad',
        bumpMap: fabricBump,
        bumpScale: 0.009,
        roughness: 0.9,
        sheen: 0.25,
        sheenColor: new THREE.Color('#eadbe6'),
      });
      const apronBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.195, 0.305, 0.48, 20, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
        apronMat
      );
      apronBody.position.set(0, 0.34, 0.016);
      apronBody.scale.set(1.04, 1, 0.91);
      apronBody.castShadow = true;
      this.outfitBodySlot.add(apronBody);
      for (const side of [-1, 1]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 0.18), apronMat);
        strap.position.set(side * 0.155, 0.56, 0.04);
        strap.rotation.z = side * 0.12;
        this.outfitBodySlot.add(strap);
      }
    } else if (isHoodie && hoodMaterial) {
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.026, 10, 22), hoodMaterial);
      strap.rotation.x = Math.PI / 2;
      strap.position.y = 0.625;
      this.outfitBodySlot.add(strap);
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), hoodMaterial);
      knot.position.set(0, 0.59, 0.215);
      this.outfitBodySlot.add(knot);
      const pom1 = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), hoodMaterial);
      pom1.position.set(-0.068, 0.555, 0.235);
      pom1.castShadow = true;
      this.outfitBodySlot.add(pom1);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 8), hoodMaterial);
      cord.position.set(0.01, 0.505, 0.232);
      cord.rotation.z = 0.12;
      this.outfitBodySlot.add(cord);
      const pom2 = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), hoodMaterial);
      pom2.position.set(0.018, 0.43, 0.245);
      pom2.castShadow = true;
      this.outfitBodySlot.add(pom2);

      // Fleece bonnet wrapping the head
      const bonnet = new THREE.Mesh(new THREE.SphereGeometry(0.388, 28, 24), hoodMaterial);
      bonnet.position.set(0, 0.35, -0.055);
      bonnet.scale.set(0.97, 1.08, 0.93);
      bonnet.castShadow = true;
      bonnet.receiveShadow = true;
      this.outfitHeadSlot.add(bonnet);
      this.tagEquippedGroup(this.outfitHeadSlot);
    } else if (isKnitHoodie) {
      const knitMat = createFabricMaterial({
        color: spec.shirtColor,
        bumpMap: fabricBump,
        bumpScale: 0.014,
        roughness: 0.92,
        sheen: 0.4,
        sheenColor: new THREE.Color('#ffffff'),
      });
      const backHood = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.062, 10, 20), knitMat);
      backHood.rotation.x = Math.PI / 2 - 0.18;
      backHood.position.set(0, 0.61, -0.04);
      backHood.castShadow = true;
      this.outfitBodySlot.add(backHood);
      for (const side of [-1, 1]) {
        const stringLen = side === -1 ? 0.48 : 0.4;
        const cord = new THREE.Mesh(new THREE.BoxGeometry(0.028, stringLen, 0.012), knitMat);
        cord.position.set(side * 0.125, 0.56 - stringLen / 2, 0.245);
        cord.rotation.z = side * 0.06;
        cord.castShadow = true;
        this.outfitBodySlot.add(cord);
      }
    } else if (spec.bunnyCharmColor) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.035, 10, 24), bowMaterial);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.6;
      this.outfitBodySlot.add(band);
      const plush = createFabricMaterial({
        color: spec.bunnyCharmColor,
        bumpMap: plushBump,
        bumpScale: 0.015,
        roughness: 0.94,
        sheen: 0.7,
        sheenColor: new THREE.Color('#ffdbe3'),
      });
      const charm = this.createBunnyCharm(plush, this.eyeMaterial, this.noseMaterial);
      charm.position.set(-0.195, 0.51, 0.235);
      charm.rotation.z = 0.28;
      this.outfitBodySlot.add(charm);
    } else if (spec.furCollarColor) {
      const furCollarMat = createFabricMaterial({
        color: spec.furCollarColor,
        bumpMap: plushBump,
        bumpScale: 0.02,
        roughness: 0.94,
        sheen: 0.85,
        sheenColor: new THREE.Color('#ffffff'),
      });
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.068, 12, 24), furCollarMat);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 0.61;
      collarRing.castShadow = true;
      this.outfitBodySlot.add(collarRing);
    } else if (isSuit) {
      const whiteShirtMat = new THREE.MeshStandardMaterial({ color: '#f7f6f2', roughness: 0.6 });
      const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), whiteShirtMat);
      shirtV.rotation.z = Math.PI;
      shirtV.rotation.y = Math.PI / 4;
      shirtV.position.set(0, 0.56, 0.17);
      shirtV.scale.set(1, 1, 0.45);
      this.outfitBodySlot.add(shirtV);
      const pocketSq = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.04, 0.015), whiteShirtMat);
      pocketSq.position.set(0.145, 0.48, 0.215);
      pocketSq.rotation.z = 0.18;
      this.outfitBodySlot.add(pocketSq);
      const btnMat = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.35 });
      for (const [by, bz] of [
        [0.44, 0.232],
        [0.31, 0.252],
      ]) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.014, 12), btnMat);
        b.rotation.x = Math.PI / 2;
        b.position.set(0, by, bz);
        this.outfitBodySlot.add(b);
      }
    } else if (isRibbon) {
      const ribTex = createClothingTexture(
        spec.ribbonPattern ?? 'polka',
        spec.bowColor,
        spec.ribbonAccentColor ?? '#fff7ef'
      );
      const ribMat = new THREE.MeshStandardMaterial({ map: ribTex, roughness: 0.65 });
      const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 10, 22), ribMat);
      neckBand.rotation.x = Math.PI / 2;
      neckBand.position.y = 0.62;
      this.outfitBodySlot.add(neckBand);
      const bigBow = this.createCollarBow(ribMat);
      bigBow.position.set(0, 0.57, 0.225);
      bigBow.scale.set(1.65, 1.85, 1.4);
      this.outfitBodySlot.add(bigBow);
    } else if (spec.collarPatchColor) {
      const patchTex = createClothingTexture('polka', spec.collarPatchColor, '#7a9ea8');
      const patchMat = new THREE.MeshStandardMaterial({ map: patchTex, roughness: 0.85 });
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 14), patchMat);
      patch.position.set(0, 0.56, 0.165);
      patch.scale.set(1.0, 1.0, 0.45);
      this.outfitBodySlot.add(patch);
    } else if (isEthnicStyle) {
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: spec.trimColor ?? '#e8c45a',
        roughness: 0.38,
        metalness: 0.38,
      });
      const sashMat = createFabricMaterial({
        color: spec.sashColor ?? spec.bowColor,
        bumpMap: fabricBump,
        bumpScale: 0.008,
        roughness: 0.65,
        sheen: 0.5,
        sheenColor: new THREE.Color('#fff5e6'),
      });

      // Helper for diagonal cross-collar lapel (交領) used in Hanfu, Kimono & Hanbok
      const addCrossCollar = (lapelMat: THREE.Material) => {
        for (const side of [-1, 1]) {
          const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.3, 0.028), lapelMat);
          lapel.position.set(side * 0.072, 0.48, 0.215);
          lapel.rotation.z = side * 0.44;
          lapel.rotation.x = -0.18;
          this.outfitBodySlot.add(lapel);
        }
      };

      // Helper for diagonal draped stole / sash across chest
      const addDiagonalSash = (mat: THREE.Material, sideSign = 1, radius = 0.036) => {
        const sashCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.17 * sideSign, 0.61, 0.13),
          new THREE.Vector3(-0.04 * sideSign, 0.44, 0.245),
          new THREE.Vector3(0.14 * sideSign, 0.24, 0.265),
          new THREE.Vector3(0.24 * sideSign, 0.14, 0.12),
          new THREE.Vector3(0.18 * sideSign, 0.22, -0.22),
          new THREE.Vector3(-0.08 * sideSign, 0.48, -0.22),
          new THREE.Vector3(-0.17 * sideSign, 0.61, 0.13),
        ]);
        const sashMesh = new THREE.Mesh(new THREE.TubeGeometry(sashCurve, 32, radius, 8), mat);
        sashMesh.castShadow = true;
        this.outfitBodySlot.add(sashMesh);
      };

      if (isHanfuMen || isHanfuWomen) {
        addCrossCollar(goldTrimMat);
        // Waist sash (腰帶) — higher for women's Ruqun (齊胸襦裙), mid for men
        const beltY = isHanfuWomen ? 0.34 : 0.22;
        const beltR = isHanfuWomen ? 0.265 : 0.295;
        const waistBelt = new THREE.Mesh(
          new THREE.TorusGeometry(beltR, 0.034, 10, 26),
          sashMat
        );
        waistBelt.rotation.x = Math.PI / 2;
        waistBelt.position.y = beltY;
        waistBelt.scale.set(1.04, 0.89, 1.0);
        this.outfitBodySlot.add(waistBelt);

        // Hanging ribbon tails + jade pendant (玉佩)
        for (const side of [-1, 1]) {
          const tail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.32, 0.014), sashMat);
          tail.position.set(side * 0.045, beltY - 0.17, 0.265);
          tail.rotation.z = side * 0.08;
          this.outfitBodySlot.add(tail);
        }
        const jadeMat = new THREE.MeshStandardMaterial({
          color: '#4eb88a',
          roughness: 0.25,
          metalness: 0.12,
        });
        const jade = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.011, 8, 16), jadeMat);
        jade.position.set(0.11, beltY - 0.1, 0.265);
        this.outfitBodySlot.add(jade);

        // Flowing silk shawl ribbon (披帛) for women's Hanfu
        if (isHanfuWomen) {
          const piboMat = new THREE.MeshStandardMaterial({
            color: spec.capeColor ?? spec.sashColor ?? '#ffe3ec',
            roughness: 0.45,
            transparent: true,
            opacity: 0.86,
          });
          const piboCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.26, 0.46, 0.16),
            new THREE.Vector3(-0.22, 0.59, -0.14),
            new THREE.Vector3(0, 0.62, -0.24),
            new THREE.Vector3(0.22, 0.59, -0.14),
            new THREE.Vector3(0.26, 0.46, 0.16),
            new THREE.Vector3(0.32, 0.12, 0.14),
          ]);
          const pibo = new THREE.Mesh(new THREE.TubeGeometry(piboCurve, 28, 0.022, 8), piboMat);
          this.outfitBodySlot.add(pibo);
        }
      } else if (isKimonoMen || isKimonoWomen) {
        const whiteCollarMat = new THREE.MeshStandardMaterial({ color: '#fbf9f5', roughness: 0.72 });
        addCrossCollar(whiteCollarMat);

        // Wide Japanese Obi sash
        const obiY = isKimonoWomen ? 0.26 : 0.21;
        const obiH = isKimonoWomen ? 0.15 : 0.1;
        const obi = new THREE.Mesh(
          new THREE.CylinderGeometry(0.275, 0.295, obiH, 24),
          sashMat
        );
        obi.position.y = obiY;
        obi.scale.set(1.05, 1, 0.9);
        obi.castShadow = true;
        this.outfitBodySlot.add(obi);

        // Obi-jime decorative cord
        const cord = new THREE.Mesh(new THREE.TorusGeometry(0.288, 0.014, 8, 24), goldTrimMat);
        cord.rotation.x = Math.PI / 2;
        cord.position.y = obiY;
        cord.scale.set(1.05, 0.9, 1.0);
        this.outfitBodySlot.add(cord);

        if (isKimonoWomen) {
          // Big Taiko / butterfly Obi bow on the back!
          const backBow = this.createCollarBow(sashMat);
          backBow.position.set(0, obiY + 0.02, -0.285);
          backBow.rotation.y = Math.PI;
          backBow.scale.set(1.9, 1.9, 1.5);
          this.outfitBodySlot.add(backBow);
        } else {
          // Haori-himo braided chest cord for men's Montsuki Haori
          const haoriCord = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.02), goldTrimMat);
          haoriCord.position.set(0, 0.42, 0.245);
          this.outfitBodySlot.add(haoriCord);
          const haoriKnot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), goldTrimMat);
          haoriKnot.position.set(0, 0.42, 0.258);
          this.outfitBodySlot.add(haoriKnot);
        }
      } else if (isIndianMen || isIndianWomen) {
        if (isIndianMen) {
          // Mandarin standing collar + gold buttoned placket + draped silk dupatta stole
          const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.175, 0.195, 0.09, 18),
            goldTrimMat
          );
          collar.position.y = 0.615;
          this.outfitBodySlot.add(collar);
          for (const [by, bz] of [
            [0.52, 0.228],
            [0.42, 0.242],
            [0.32, 0.256],
            [0.22, 0.268],
          ]) {
            const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), goldTrimMat);
            btn.position.set(0, by, bz);
            this.outfitBodySlot.add(btn);
          }
          addDiagonalSash(sashMat, 1, 0.04);
        } else {
          // Indian Sari / Lehenga: draped silk pallu sash + golden waist chain & jeweled necklace
          addDiagonalSash(sashMat, -1, 0.044);
          const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.024, 8, 22), goldTrimMat);
          necklace.rotation.x = Math.PI / 2 + 0.15;
          necklace.position.set(0, 0.585, 0.03);
          this.outfitBodySlot.add(necklace);
          const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.02, 8, 24), goldTrimMat);
          waistBelt.rotation.x = Math.PI / 2;
          waistBelt.position.y = 0.23;
          waistBelt.scale.set(1.04, 0.9, 1.0);
          this.outfitBodySlot.add(waistBelt);
        }
      } else if (isAfricanMen || isAfricanWomen) {
        if (isAfricanMen) {
          // Embroidered V-neck trim + Kente woven shoulder stole
          addCrossCollar(goldTrimMat);
          addDiagonalSash(sashMat, 1, 0.045);
        } else {
          // Layered colorful beaded collar necklace + vibrant waist sash
          const beadColors = [spec.trimColor ?? '#f2c12e', spec.sashColor ?? '#d93829', '#1f7a4c'];
          for (let ring = 0; ring < 3; ring++) {
            const bMat = new THREE.MeshStandardMaterial({
              color: beadColors[ring],
              roughness: 0.35,
              metalness: 0.2,
            });
            const collar = new THREE.Mesh(
              new THREE.TorusGeometry(0.19 + ring * 0.022, 0.017, 8, 24),
              bMat
            );
            collar.rotation.x = Math.PI / 2 + 0.12;
            collar.position.set(0, 0.605 - ring * 0.026, 0.025);
            this.outfitBodySlot.add(collar);
          }
          const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.295, 0.09, 22), sashMat);
          belt.position.y = 0.24;
          belt.scale.set(1.05, 1, 0.9);
          this.outfitBodySlot.add(belt);
        }
      } else if (isRoyalMen || isRoyalWomen) {
        if (isRoyalMen) {
          // Golden epaulettes on both shoulders
          for (const side of [-1, 1]) {
            const ep = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.085), goldTrimMat);
            ep.position.set(side * 0.21, 0.62, 0.01);
            ep.rotation.z = side * -0.18;
            this.outfitBodySlot.add(ep);
          }
          // Lace cravat / jabot at collar
          const jabotMat = new THREE.MeshStandardMaterial({ color: '#fdfaf4', roughness: 0.7 });
          const jabot = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 8), jabotMat);
          jabot.rotation.z = Math.PI;
          jabot.position.set(0, 0.54, 0.215);
          jabot.scale.set(1.0, 1.0, 0.45);
          this.outfitBodySlot.add(jabot);

          // Royal sash + double-breasted gold buttons
          addDiagonalSash(sashMat, 1, 0.032);
          for (const side of [-1, 1]) {
            for (const [by, bz] of [
              [0.45, 0.232],
              [0.34, 0.248],
              [0.23, 0.262],
            ]) {
              const btn = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), goldTrimMat);
              btn.position.set(side * 0.075, by, bz);
              this.outfitBodySlot.add(btn);
            }
          }

          // Flowing royal velvet cape on the back!
          const capeMat = createFabricMaterial({
            color: spec.capeColor ?? '#8f1d2c',
            bumpMap: fabricBump,
            bumpScale: 0.01,
            roughness: 0.78,
            sheen: 0.6,
            sheenColor: new THREE.Color('#ffccd5'),
            side: THREE.DoubleSide,
          });
          const cape = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.39, 0.82, 18, 1, true, Math.PI * 0.68, Math.PI * 0.64),
            capeMat
          );
          cape.position.set(0, 0.21, -0.04);
          cape.castShadow = true;
          this.outfitBodySlot.add(cape);
        } else {
          // Royal Princess corset bodice lacing + satin waist bow + pearl collar
          const laceMat = new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.68 });
          const neckLace = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 10, 24), laceMat);
          neckLace.rotation.x = Math.PI / 2;
          neckLace.position.y = 0.6;
          this.outfitBodySlot.add(neckLace);
          for (const [by, bz] of [
            [0.48, 0.228],
            [0.4, 0.242],
            [0.32, 0.255],
          ]) {
            const ribbonCross = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.015), goldTrimMat);
            ribbonCross.position.set(0, by, bz);
            this.outfitBodySlot.add(ribbonCross);
          }
          const courtBow = this.createCollarBow(sashMat);
          courtBow.position.set(0, 0.23, 0.285);
          courtBow.scale.setScalar(1.45);
          this.outfitBodySlot.add(courtBow);
        }
      } else if (isCowboyMen || isCowboyWomen) {
        // Leather / suede cowboy vest panels
        const vestMat = createFabricMaterial({
          color: spec.vestColor ?? '#7a4a2a',
          bumpMap: fabricBump,
          bumpScale: 0.014,
          roughness: 0.9,
        });
        const vestBack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.222, 0.305, 0.42, 20, 1, true, Math.PI * 0.28, Math.PI * 1.44),
          vestMat
        );
        vestBack.position.y = 0.39;
        vestBack.scale.set(1.05, 1, 0.92);
        this.outfitBodySlot.add(vestBack);
        for (const side of [-1, 1]) {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.36, 0.05), vestMat);
          panel.position.set(side * 0.14, 0.4, 0.205);
          panel.rotation.y = side * 0.34;
          panel.rotation.x = -0.14;
          this.outfitBodySlot.add(panel);
        }
        // Triangle cowboy bandana neckerchief
        const bandana = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 4), sashMat);
        bandana.rotation.z = Math.PI;
        bandana.rotation.y = Math.PI / 4;
        bandana.position.set(0, 0.54, 0.215);
        bandana.scale.set(1.15, 1.0, 0.42);
        this.outfitBodySlot.add(bandana);
        const bandanaRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.028, 8, 22), sashMat);
        bandanaRing.rotation.x = Math.PI / 2;
        bandanaRing.position.y = 0.615;
        this.outfitBodySlot.add(bandanaRing);

        // Leather belt with big brass buckle
        const belt = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.026, 8, 24), vestMat);
        belt.rotation.x = Math.PI / 2;
        belt.position.y = 0.19;
        belt.scale.set(1.05, 0.9, 1.0);
        this.outfitBodySlot.add(belt);
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.075, 0.024), goldTrimMat);
        buckle.position.set(0, 0.19, 0.278);
        this.outfitBodySlot.add(buckle);

        // Golden sheriff star badge for cowboy men
        if (isCowboyMen) {
          const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), goldTrimMat);
          star.position.set(0.14, 0.47, 0.238);
          star.scale.set(1, 1, 0.35);
          this.outfitBodySlot.add(star);
        }
      } else if (isMiddleEastMen || isMiddleEastWomen) {
        if (isMiddleEastMen) {
          // Gold-trimmed Bisht outer cloak draped over the Thobe
          const bishtMat = createFabricMaterial({
            color: spec.capeColor ?? '#1d1b22',
            bumpMap: fabricBump,
            bumpScale: 0.008,
            roughness: 0.76,
            sheen: 0.45,
            sheenColor: new THREE.Color('#e8c45a'),
            side: THREE.DoubleSide,
          });
          const bisht = new THREE.Mesh(
            new THREE.CylinderGeometry(0.23, 0.41, 0.88, 20, 1, true, Math.PI * 0.26, Math.PI * 1.48),
            bishtMat
          );
          bisht.position.y = 0.22;
          bisht.scale.set(1.06, 1, 0.94);
          bisht.castShadow = true;
          this.outfitBodySlot.add(bisht);

          // Gold front trim strips on the Bisht
          for (const side of [-1, 1]) {
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.78, 0.02), goldTrimMat);
            strip.position.set(side * 0.16, 0.24, 0.245);
            strip.rotation.z = side * -0.1;
            this.outfitBodySlot.add(strip);
          }

          // Traditional Keffiyeh headcloth + black & gold Agal headband on head slot!
          const wrapTex = createClothingTexture(
            spec.headWrapPattern ?? 'gingham',
            spec.headWrapColor ?? '#ffffff',
            spec.sashColor ?? '#b8242e'
          );
          const wrapMat = createFabricMaterial({
            map: wrapTex,
            bumpMap: fabricBump,
            bumpScale: 0.008,
            roughness: 0.82,
            side: THREE.DoubleSide,
          });
          const keffiyehCap = new THREE.Mesh(
            new THREE.SphereGeometry(0.39, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
            wrapMat
          );
          keffiyehCap.position.set(0, 0.36, -0.02);
          keffiyehCap.scale.set(0.97, 1.06, 0.95);
          this.outfitHeadSlot.add(keffiyehCap);
          const keffiyehDrape = new THREE.Mesh(
            new THREE.CylinderGeometry(0.34, 0.38, 0.42, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9),
            wrapMat
          );
          keffiyehDrape.position.set(0, 0.18, -0.03);
          this.outfitHeadSlot.add(keffiyehDrape);
          const agalMat = new THREE.MeshStandardMaterial({ color: '#1b1a1f', roughness: 0.65 });
          const agal = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.034, 10, 26), agalMat);
          agal.rotation.x = Math.PI / 2 - 0.1;
          agal.position.set(0, 0.56, 0.0);
          this.outfitHeadSlot.add(agal);
          const agalGold = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.012, 8, 24), goldTrimMat);
          agalGold.rotation.x = Math.PI / 2 - 0.1;
          agalGold.position.set(0, 0.56, 0.0);
          this.outfitHeadSlot.add(agalGold);
          this.tagEquippedGroup(this.outfitHeadSlot);
        } else {
          // Middle Eastern Princess: sheer silk veil shawl + gold coin waist belt + jeweled collar
          const veilMat = new THREE.MeshStandardMaterial({
            color: spec.capeColor ?? '#f5d78e',
            transparent: true,
            opacity: 0.56,
            roughness: 0.4,
            side: THREE.DoubleSide,
          });
          const shawl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.24, 0.44, 0.72, 18, 1, true, Math.PI * 0.65, Math.PI * 0.7),
            veilMat
          );
          shawl.position.set(0, 0.25, -0.03);
          this.outfitBodySlot.add(shawl);

          const coinBelt = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 8, 24), goldTrimMat);
          coinBelt.rotation.x = Math.PI / 2;
          coinBelt.position.y = 0.23;
          coinBelt.scale.set(1.05, 0.9, 1.0);
          this.outfitBodySlot.add(coinBelt);
          for (let i = -3; i <= 3; i++) {
            const ang = i * 0.26;
            const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.008, 10), goldTrimMat);
            coin.rotation.x = Math.PI / 2;
            coin.position.set(Math.sin(ang) * 0.295, 0.195, Math.cos(ang) * 0.255);
            this.outfitBodySlot.add(coin);
          }
          const gemCollar = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.022, 8, 22), goldTrimMat);
          gemCollar.rotation.x = Math.PI / 2 + 0.14;
          gemCollar.position.set(0, 0.59, 0.02);
          this.outfitBodySlot.add(gemCollar);
        }
      } else if (isHanbokMen || isHanbokWomen) {
        const whiteCollarMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
        addCrossCollar(whiteCollarMat);
        // Goreum (long Korean chest ribbon bow)
        const goreumBow = this.createCollarBow(sashMat);
        goreumBow.position.set(0.06, 0.42, 0.248);
        goreumBow.scale.set(1.15, 1.15, 1.0);
        this.outfitBodySlot.add(goreumBow);
        const goreumTail = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.28, 0.012), sashMat);
        goreumTail.position.set(0.08, 0.28, 0.26);
        goreumTail.rotation.z = 0.12;
        this.outfitBodySlot.add(goreumTail);
      } else if (isKiltMen) {
        // Scottish Highland jacket buttons + tartan shoulder plaid + fur sporran pouch
        const tartanTex = createClothingTexture(
          'tartan',
          spec.skirtColor ?? '#a8222a',
          spec.trimColor ?? '#1b5e3c'
        );
        const tartanMat = createFabricMaterial({
          map: tartanTex,
          bumpMap: fabricBump,
          bumpScale: 0.009,
          roughness: 0.85,
        });
        addDiagonalSash(tartanMat, 1, 0.04);
        const sporranMat = createFabricMaterial({
          color: '#f2ece1',
          bumpMap: plushBump,
          bumpScale: 0.016,
          roughness: 0.94,
        });
        const sporran = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), sporranMat);
        sporran.position.set(0, 0.11, 0.295);
        sporran.scale.set(0.95, 1.15, 0.45);
        this.outfitBodySlot.add(sporran);
        const sporranCap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.045), goldTrimMat);
        sporranCap.position.set(0, 0.18, 0.292);
        this.outfitBodySlot.add(sporranCap);
      } else if (isFlamencoWomen) {
        // Flamenco ruffled shawl neckline + crimson rose chest ornament
        const shawlRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.042, 10, 24), sashMat);
        shawlRing.rotation.x = Math.PI / 2;
        shawlRing.position.y = 0.58;
        this.outfitBodySlot.add(shawlRing);
        const roseMat = new THREE.MeshStandardMaterial({ color: '#e01b3c', roughness: 0.5 });
        const rose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), roseMat);
        rose.position.set(0.11, 0.54, 0.235);
        rose.scale.set(1.0, 1.0, 0.65);
        this.outfitBodySlot.add(rose);
      } else if (isHiphop) {
        // Chunky gleaming gold hip-hop Cuban link chain + big gold medallion pendant
        const blingMat = new THREE.MeshStandardMaterial({
          color: spec.trimColor ?? '#ffd24c',
          roughness: 0.2,
          metalness: 0.85,
        });
        const chainCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.17, 0.59, 0.04),
          new THREE.Vector3(-0.14, 0.45, 0.22),
          new THREE.Vector3(0, 0.34, 0.275),
          new THREE.Vector3(0.14, 0.45, 0.22),
          new THREE.Vector3(0.17, 0.59, 0.04),
          new THREE.Vector3(0, 0.61, -0.19),
          new THREE.Vector3(-0.17, 0.59, 0.04),
        ]);
        const chain = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 32, 0.022, 8), blingMat);
        chain.castShadow = true;
        this.outfitBodySlot.add(chain);
        const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 18), blingMat);
        medallion.rotation.x = Math.PI / 2;
        medallion.position.set(0, 0.31, 0.285);
        medallion.castShadow = true;
        this.outfitBodySlot.add(medallion);

        // Relaxed hoodie collar around back of neck
        const collarHood = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.058, 10, 20), shirtMaterial);
        collarHood.rotation.x = Math.PI / 2 - 0.16;
        collarHood.position.set(0, 0.6, -0.03);
        this.outfitBodySlot.add(collarHood);

        // Streetwear backward snapback cap on head slot!
        const capMat = new THREE.MeshStandardMaterial({
          color: spec.headWrapColor ?? spec.sashColor ?? '#1b1b22',
          roughness: 0.72,
        });
        const capDome = new THREE.Mesh(
          new THREE.SphereGeometry(0.375, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
          capMat
        );
        capDome.position.set(0, 0.38, -0.01);
        capDome.scale.set(0.96, 1.0, 0.95);
        this.outfitHeadSlot.add(capDome);
        // Flat visor pointing backward for hip-hop style!
        const visorMat = new THREE.MeshStandardMaterial({
          color: spec.trimColor ?? '#ffd24c',
          roughness: 0.55,
        });
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.26), visorMat);
        visor.position.set(0, 0.47, -0.34);
        visor.rotation.x = 0.14;
        this.outfitHeadSlot.add(visor);
        this.tagEquippedGroup(this.outfitHeadSlot);
      } else if (isYoga) {
        // High-waisted athletic waistband + subtle contrast sporty trim
        const bandMat = new THREE.MeshStandardMaterial({
          color: spec.sashColor ?? spec.shortsColor,
          roughness: 0.72,
        });
        const waistband = new THREE.Mesh(
          new THREE.CylinderGeometry(0.268, 0.292, 0.11, 24),
          bandMat
        );
        waistband.position.y = 0.21;
        waistband.scale.set(1.05, 1, 0.9);
        this.outfitBodySlot.add(waistband);
        const trimLine = new THREE.Mesh(
          new THREE.TorusGeometry(0.272, 0.012, 8, 24),
          new THREE.MeshStandardMaterial({ color: spec.trimColor ?? '#ffffff', roughness: 0.6 })
        );
        trimLine.rotation.x = Math.PI / 2;
        trimLine.position.y = 0.265;
        trimLine.scale.set(1.05, 0.9, 1.0);
        this.outfitBodySlot.add(trimLine);
        const neckTrim = new THREE.Mesh(
          new THREE.TorusGeometry(0.195, 0.016, 8, 22),
          new THREE.MeshStandardMaterial({ color: spec.trimColor ?? '#ffffff', roughness: 0.6 })
        );
        neckTrim.rotation.x = Math.PI / 2;
        neckTrim.position.y = 0.6;
        this.outfitBodySlot.add(neckTrim);
      } else if (isBasketball) {
        // Ribbed contrast jersey neckline + armhole trim + chest stripe + bold jersey number badge
        const trimMat = new THREE.MeshStandardMaterial({
          color: spec.trimColor ?? '#ffffff',
          roughness: 0.62,
        });
        const neckRib = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 8, 24), trimMat);
        neckRib.rotation.x = Math.PI / 2;
        neckRib.position.y = 0.6;
        this.outfitBodySlot.add(neckRib);

        // Chest team stripe across torso
        const chestBand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.242, 0.262, 0.11, 24),
          sashMat
        );
        chestBand.position.y = 0.4;
        chestBand.scale.set(1.06, 1, 0.91);
        this.outfitBodySlot.add(chestBand);

        // Crisp jersey number emblem on front & back
        const numCanvas = document.createElement('canvas');
        numCanvas.width = 128;
        numCanvas.height = 128;
        const nctx = numCanvas.getContext('2d')!;
        nctx.clearRect(0, 0, 128, 128);
        nctx.fillStyle = spec.trimColor ?? '#ffffff';
        nctx.font = '900 84px sans-serif';
        nctx.textAlign = 'center';
        nctx.textBaseline = 'middle';
        nctx.fillText(spec.buttonColor ?? '23', 64, 68);
        const numTex = new THREE.CanvasTexture(numCanvas);
        numTex.colorSpace = THREE.SRGBColorSpace;
        const numMat = new THREE.MeshBasicMaterial({
          map: numTex,
          transparent: true,
          depthWrite: false,
        });
        const frontNum = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), numMat);
        frontNum.position.set(0, 0.37, 0.258);
        const backNum = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), numMat);
        backNum.position.set(0, 0.37, -0.258);
        backNum.rotation.y = Math.PI;
        this.outfitBodySlot.add(frontNum, backNum);

        // Sporty waistband on shorts
        const waistTrim = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.02, 8, 24), trimMat);
        waistTrim.rotation.x = Math.PI / 2;
        waistTrim.position.y = 0.15;
        waistTrim.scale.set(1.06, 0.9, 1.0);
        this.outfitBodySlot.add(waistTrim);
      }
    } else if (!isBride && !isSanta && !isSleevelessDress) {
      const bowGroup = this.createCollarBow(bowMaterial);
      bowGroup.position.set(0, 0.605, 0.205);
      this.outfitBodySlot.add(bowGroup);
    }

    this.tagEquippedGroup(this.outfitBodySlot);
    if (this.isCurrentlySeatedPose && this.root.visible) {
      this.root.position.y += prevSeatedOffset - this.getSeatedRootOffset();
    }
  }

  private tagEquippedGroup(group: THREE.Object3D): void {
    group.traverse((obj) => {
      obj.userData.rabbitId = this.config.id;
      if (obj.userData.ignoreRaycast) {
        obj.raycast = () => {};
      }
    });
  }

  private rebuildHeadEquipment(headId: string | null): void {
    // Always hide built-in default headwear when externalized system controls the head slot
    for (const obj of this.defaultHeadAccessories) {
      obj.visible = false;
    }
    this.equippedHeadSlot.clear();
    this.hidesRightEarForHat = false;
    this.rightEarPivot.visible = true;

    if (!headId) return;

    // Reuse native built-in meshes when equipping a rabbit's own native headwear
    if (headId === 'head_santa_hat' && this.config.outfitStyle === 'santa' && this.defaultHeadAccessories.length > 0) {
      for (const obj of this.defaultHeadAccessories) obj.visible = true;
      this.hidesRightEarForHat = true;
      this.rightEarPivot.visible = false;
      return;
    }
    if (headId === 'head_flower_blue' && this.config.headFlower && this.defaultHeadAccessories.length > 0) {
      for (const obj of this.defaultHeadAccessories) obj.visible = true;
      return;
    }
    if (headId === 'head_bride_veil' && this.config.outfitStyle === 'bride' && this.defaultHeadAccessories.length > 0) {
      for (const obj of this.defaultHeadAccessories) obj.visible = true;
      return;
    }

    const plushBump = getPlushBumpTexture();
    const built = new THREE.Group();

    if (headId === 'head_flower_blue') {
      const petalMat = createFabricMaterial({
        color: '#7b9bb0',
        bumpMap: plushBump,
        bumpScale: 0.015,
        roughness: 0.92,
        sheen: 0.75,
        sheenColor: new THREE.Color('#c2d8e8'),
      });
      const centerMat = createFabricMaterial({
        color: '#e8c6be',
        bumpMap: plushBump,
        bumpScale: 0.014,
        roughness: 0.9,
      });
      const petalGeo = new THREE.SphereGeometry(0.068, 12, 10);
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5 + Math.PI / 2;
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(Math.cos(angle) * 0.088, Math.sin(angle) * 0.088, 0);
        petal.scale.set(1, 1, 0.56);
        petal.castShadow = true;
        built.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), centerMat);
      center.position.z = 0.028;
      center.scale.set(1, 1, 0.68);
      built.add(center);
      built.position.set(0.155, 0.64, 0.165);
      built.rotation.set(-0.28, 0.24, -0.14);
    } else if (headId === 'head_sunglasses') {
      const frameMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', roughness: 0.28, metalness: 0.35 });
      const lensMat = new THREE.MeshStandardMaterial({
        color: '#111622',
        roughness: 0.08,
        metalness: 0.65,
        emissive: '#1e2c45',
        emissiveIntensity: 0.22,
      });
      for (const side of [-1, 1]) {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.105, 0.026), lensMat);
        lens.position.set(side * 0.125, 0.38, 0.365);
        lens.rotation.y = side * 0.16;
        built.add(lens);

        const rim = new THREE.Mesh(new THREE.BoxGeometry(0.172, 0.122, 0.018), frameMat);
        rim.position.set(side * 0.125, 0.38, 0.357);
        rim.rotation.y = side * 0.16;
        built.add(rim);

        const temple = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.024, 0.34), frameMat);
        temple.position.set(side * 0.255, 0.39, 0.19);
        temple.rotation.y = side * 0.14;
        built.add(temple);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.024, 0.024), frameMat);
      bridge.position.set(0, 0.405, 0.372);
      built.add(bridge);
    } else if (headId === 'head_ribbon_bow') {
      const ribbonMat = createFabricMaterial({
        color: '#f48fb1',
        bumpMap: getFabricBumpTexture(),
        bumpScale: 0.008,
        roughness: 0.72,
        sheen: 0.55,
        sheenColor: new THREE.Color('#ffd6e5'),
      });
      const bow = this.createCollarBow(ribbonMat);
      bow.scale.setScalar(1.55);
      bow.position.set(-0.155, 0.665, 0.145);
      bow.rotation.set(-0.22, -0.24, 0.24);
      built.add(bow);
    } else if (headId === 'head_beret') {
      const beretMat = createFabricMaterial({
        color: '#c95c5c',
        bumpMap: plushBump,
        bumpScale: 0.016,
        roughness: 0.92,
        sheen: 0.5,
        sheenColor: new THREE.Color('#f0a8a8'),
      });
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), beretMat);
      crown.scale.set(1.18, 0.42, 1.12);
      crown.castShadow = true;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.08, 8), beretMat);
      stem.position.set(0.02, 0.13, -0.02);
      stem.rotation.z = -0.25;
      built.add(crown, stem);
      built.position.set(-0.04, 0.72, -0.01);
      built.rotation.set(-0.08, 0, 0.18);
    } else if (headId === 'head_santa_hat') {
      const velvet = createFabricMaterial({
        color: '#c82b33',
        bumpMap: plushBump,
        bumpScale: 0.014,
        roughness: 0.85,
        sheen: 0.65,
        sheenColor: new THREE.Color('#ff8e94'),
      });
      const fleece = createFabricMaterial({
        color: '#fffbf5',
        bumpMap: plushBump,
        bumpScale: 0.018,
        roughness: 0.95,
      });
      const hat = this.createSantaHat(velvet, fleece);
      hat.position.set(0.085, 0.65, -0.025);
      built.add(hat);
      this.hidesRightEarForHat = true;
      this.rightEarPivot.visible = false;
    } else if (headId === 'head_bride_veil') {
      const veilMat = createFabricMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.52,
        roughness: 0.45,
        side: THREE.DoubleSide,
      });
      const veil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.42, 0.92, 18, 1, true, Math.PI * 0.65, Math.PI * 0.7),
        veilMat
      );
      veil.position.set(0, 0.24, -0.18);
      veil.rotation.x = 0.12;
      const satinMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28 });
      const headBow = this.createCollarBow(satinMat);
      headBow.position.set(0.06, 0.68, 0.18);
      headBow.scale.setScalar(1.25);
      const pearl = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        createFabricMaterial({ color: '#fffdf8', roughness: 0.12, metalness: 0.15, clearcoat: 1 })
      );
      pearl.position.set(0.06, 0.685, 0.205);
      built.add(veil, headBow, pearl);
    } else if (headId === 'head_crown') {
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#f5c542',
        metalness: 0.72,
        roughness: 0.22,
        emissive: '#6e4e00',
        emissiveIntensity: 0.18,
      });
      const gemMat = new THREE.MeshStandardMaterial({
        color: '#ff5277',
        emissive: '#ff3366',
        emissiveIntensity: 0.35,
        roughness: 0.15,
      });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.085, 16, 1, true), goldMat);
      band.castShadow = true;
      built.add(band);
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), goldMat);
        tip.position.set(Math.sin(a) * 0.132, 0.085, Math.cos(a) * 0.132);
        tip.castShadow = true;
        built.add(tip);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), i === 0 ? gemMat : goldMat);
        orb.position.set(Math.sin(a) * 0.132, 0.145, Math.cos(a) * 0.132);
        built.add(orb);
      }
      built.position.set(0, 0.735, 0.03);
      built.rotation.x = 0.08;
    } else if (headId === 'head_duck_hat') {
      const duckMat = createFabricMaterial({
        color: '#ffd644',
        bumpMap: plushBump,
        bumpScale: 0.016,
        roughness: 0.9,
      });
      const beakMat = new THREE.MeshStandardMaterial({ color: '#ff8a2b', roughness: 0.5 });
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.2 });
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
        duckMat
      );
      dome.castShadow = true;
      const beak = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), beakMat);
      beak.scale.set(1.35, 0.55, 1.05);
      beak.position.set(0, 0.06, 0.22);
      built.add(dome, beak);
      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), eyeMat);
        eye.position.set(side * 0.085, 0.125, 0.195);
        built.add(eye);
      }
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 8), duckMat);
      tuft.position.set(0, 0.25, 0);
      tuft.rotation.z = -0.18;
      built.add(tuft);
      built.position.set(0, 0.665, 0.03);
    }

    this.tagEquippedGroup(built);
    this.equippedHeadSlot.add(built);
  }

  private rebuildNeckFaceEquipment(neckFaceId: string | null): void {
    if (this.builtInScarfMesh) {
      this.builtInScarfMesh.visible = false;
    }
    this.equippedNeckSlot.clear();
    this.scarfMesh = this.builtInScarfMesh;

    if (!neckFaceId) return;

    if (neckFaceId === 'neck_red_scarf') {
      if (this.builtInScarfMesh) {
        this.builtInScarfMesh.visible = true;
        this.scarfMesh = this.builtInScarfMesh;
      } else {
        const scarfTex = createClothingTexture('gingham', '#c94343', '#ffffff');
        const scarfMat = createFabricMaterial({
          map: scarfTex,
          bumpMap: getFabricBumpTexture(),
          bumpScale: 0.008,
          roughness: 0.88,
        });
        const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.052, 12, 24), scarfMat);
        scarfRing.rotation.x = Math.PI / 2;
        scarfRing.position.y = 0.625;
        scarfRing.castShadow = true;
        this.tagEquippedGroup(scarfRing);
        this.equippedNeckSlot.add(scarfRing);
        this.scarfMesh = scarfRing;
      }
    } else if (neckFaceId === 'neck_blue_scarf') {
      const scarfMat = createFabricMaterial({
        color: '#6ec3f0',
        bumpMap: getFabricBumpTexture(),
        bumpScale: 0.012,
        roughness: 0.9,
        sheen: 0.45,
        sheenColor: new THREE.Color('#c8ecff'),
      });
      const group = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.052, 12, 24), scarfMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.625;
      ring.castShadow = true;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.24, 0.032), scarfMat);
      tail.position.set(0.11, 0.49, 0.205);
      tail.rotation.z = -0.18;
      tail.castShadow = true;
      group.add(ring, tail);
      this.tagEquippedGroup(group);
      this.equippedNeckSlot.add(group);
    } else if (neckFaceId === 'face_bandana') {
      if (!this.bandanaGroup) {
        this.initBandanaMask(getFabricBumpTexture());
        if (this.bandanaGroup) {
          this.tagEquippedGroup(this.bandanaGroup);
        }
      }
    }
  }

  private rebuildBagEquipment(bagId: string | null): void {
    for (const obj of this.defaultBagAccessories) {
      obj.visible = false;
    }
    this.equippedBagSlot.clear();
    if (!bagId) return;

    if (bagId === 'bag_bunny_pouch') {
      if (this.defaultBagAccessories.length > 0) {
        for (const obj of this.defaultBagAccessories) obj.visible = true;
        return;
      }
      const plushBump = getPlushBumpTexture();
      const fabric = new THREE.MeshStandardMaterial({
        color: '#fffaf4',
        bumpMap: plushBump,
        bumpScale: 0.012,
        roughness: 0.92,
      });
      const pink = fabric.clone();
      pink.color.set('#f09cae');
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1615', roughness: 0.2 });
      const bag = this.createBunnyCharm(fabric, eyeMat, eyeMat, pink);
      bag.position.set(0.275, 0.115, 0.257);
      bag.rotation.set(-0.1, 0.32, 0.53);
      const strapPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.235, 0.145, 0.225),
        new THREE.Vector3(0.095, 0.285, 0.235),
        new THREE.Vector3(-0.075, 0.46, 0.21),
        new THREE.Vector3(-0.165, 0.58, 0.15),
        new THREE.Vector3(-0.18, 0.66, 0),
        new THREE.Vector3(-0.165, 0.58, -0.15),
        new THREE.Vector3(-0.075, 0.46, -0.21),
        new THREE.Vector3(0.095, 0.285, -0.235),
        new THREE.Vector3(0.245, 0.16, -0.17),
        new THREE.Vector3(0.32, 0.13, 0),
        new THREE.Vector3(0.31, 0.14, 0.205),
      ]);
      const strap = new THREE.Mesh(new THREE.TubeGeometry(strapPath, 36, 0.024, 8), fabric);
      strap.castShadow = true;
      const group = new THREE.Group();
      group.add(bag, strap);
      this.tagEquippedGroup(group);
      this.equippedBagSlot.add(group);
    } else if (bagId === 'bag_mini_backpack') {
      const packMat = createFabricMaterial({
        color: '#c98650',
        bumpMap: getPlushBumpTexture(),
        bumpScale: 0.014,
        roughness: 0.88,
      });
      const trimMat = createFabricMaterial({
        color: '#f2d4a7',
        roughness: 0.85,
      });
      const buckleMat = new THREE.MeshStandardMaterial({ color: '#e8b948', metalness: 0.65, roughness: 0.28 });
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.17), packMat);
      body.position.set(0, 0.36, -0.295);
      body.castShadow = true;
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.17, 14), packMat);
      topCap.rotation.x = Math.PI / 2;
      topCap.scale.set(1.02, 1, 0.52);
      topCap.position.set(0, 0.52, -0.295);
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), trimMat);
      pocket.position.set(0, 0.27, -0.39);
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.025), buckleMat);
      buckle.position.set(0, 0.36, -0.39);
      group.add(body, topCap, pocket, buckle);
      for (const side of [-1, 1]) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 16), trimMat);
        strap.position.set(side * 0.175, 0.42, -0.12);
        strap.rotation.y = Math.PI / 2;
        strap.scale.set(1.25, 1.35, 1);
        group.add(strap);
      }
      this.tagEquippedGroup(group);
      this.equippedBagSlot.add(group);
    }
  }

  private rebuildHandEquipment(handId: string | null): void {
    this.equippedHandSlot.clear();
    if (!handId) return;

    if (handId === 'hand_lightsaber') {
      if (!this.lightsaberGroup) {
        this.initLightsaber();
        if (this.lightsaberGroup) this.tagEquippedGroup(this.lightsaberGroup);
        if (this.lightsaberBladeGroup) {
          this.lightsaberBladeGroup.traverse((obj) => {
            obj.raycast = () => {};
          });
        }
      }
    } else if (handId === 'hand_flashlight') {
      if (!this.flashlightGroup) {
        this.initFlashlight();
        if (this.flashlightGroup) this.tagEquippedGroup(this.flashlightGroup);
      }
    } else if (handId === 'hand_wrench') {
      if (!this.wrenchGroup) {
        this.setWrenchVisible(true);
        this.setWrenchVisible(false);
        if (this.wrenchGroup) this.tagEquippedGroup(this.wrenchGroup);
      }
    } else if (handId === 'hand_carrot_wand') {
      const group = new THREE.Group();
      group.position.set(0.09, -0.49, 0.12);
      group.rotation.set(Math.PI * 0.35, 0, -0.18);
      const stickMat = new THREE.MeshStandardMaterial({ color: '#f5d27a', metalness: 0.35, roughness: 0.32 });
      const carrotMat = createFabricMaterial({ color: '#ff7f32', roughness: 0.72 });
      const leafMat = createFabricMaterial({ color: '#4db85c', roughness: 0.78 });
      const starMat = new THREE.MeshStandardMaterial({
        color: '#ffe87c',
        emissive: '#ffbb33',
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.52, 10), stickMat);
      stick.position.y = 0.22;
      stick.castShadow = true;
      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.2, 12), carrotMat);
      carrot.rotation.x = Math.PI;
      carrot.position.y = 0.54;
      carrot.castShadow = true;
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 8), leafMat);
      leaves.position.y = 0.67;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), starMat);
      star.position.y = 0.75;
      group.add(stick, carrot, leaves, star);
      this.tagEquippedGroup(group);
      this.equippedHandSlot.add(group);
    }
  }

  /** Shows or hides the gingham neckerchief (used when 訓覺兔 drops & recalls its Shawl!). */
  public setScarfVisible(visible: boolean): void {
    if (this.scarfMesh) {
      this.scarfMesh.visible = visible;
    }
  }

  /** Shows or hides a cute 3D Arashi-green electric guitar slung across the chest for Band Show! */
  public setElectricGuitarVisible(visible: boolean): void {
    if (!visible) {
      if (this.electricGuitarGroup) this.electricGuitarGroup.visible = false;
      return;
    }
    if (!this.electricGuitarGroup) {
      const group = new THREE.Group();
      // Slung diagonally across the front torso, neck pointing up-left
      group.position.set(0.02, 0.42, 0.25);
      group.rotation.set(0.08, 0.05, 0.42);

      const bodyGreenMat = new THREE.MeshStandardMaterial({
        color: '#22b568',
        emissive: '#0e4d2c',
        emissiveIntensity: 0.25,
        roughness: 0.22,
        metalness: 0.35,
      });
      const pickguardMat = new THREE.MeshStandardMaterial({
        color: '#f8f9fa',
        roughness: 0.3,
        metalness: 0.1,
      });
      const mapleNeckMat = new THREE.MeshStandardMaterial({
        color: '#e6c38d',
        roughness: 0.55,
      });
      const fretboardMat = new THREE.MeshStandardMaterial({
        color: '#2d231e',
        roughness: 0.72,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: '#e3e8ef',
        roughness: 0.2,
        metalness: 0.85,
      });
      const strapMat = new THREE.MeshStandardMaterial({
        color: '#1b222c',
        roughness: 0.78,
      });

      // Lower & upper guitar body bouts (classic Strat-style silhouette)
      const lowerBout = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.055, 16),
        bodyGreenMat
      );
      lowerBout.rotation.x = Math.PI / 2;
      lowerBout.position.set(-0.08, 0, 0);
      lowerBout.castShadow = true;

      const upperBout = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.055, 14),
        bodyGreenMat
      );
      upperBout.rotation.x = Math.PI / 2;
      upperBout.position.set(0.07, 0.02, 0);
      upperBout.castShadow = true;

      // Upper & lower cutaway horns
      const hornTop = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.05), bodyGreenMat);
      hornTop.position.set(0.14, 0.08, 0);
      hornTop.rotation.z = 0.28;
      const hornBottom = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.05), bodyGreenMat);
      hornBottom.position.set(0.13, -0.06, 0);
      hornBottom.rotation.z = -0.22;

      // Pearl white pickguard + chrome pickups + bridge
      const pickguard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.012), pickguardMat);
      pickguard.position.set(-0.01, -0.01, 0.03);

      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.11, 0.018), chromeMat);
      bridge.position.set(-0.11, 0, 0.036);

      const pickup1 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.018), chromeMat);
      pickup1.position.set(-0.03, 0, 0.036);
      const pickup2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.095, 0.018), chromeMat);
      pickup2.position.set(0.04, 0, 0.036);

      // Maple neck + dark fretboard + headstock
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.058, 0.028), mapleNeckMat);
      neck.position.set(0.36, 0.01, -0.005);
      neck.castShadow = true;

      const fretboard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.052, 0.012), fretboardMat);
      fretboard.position.set(0.36, 0.01, 0.014);

      const headstock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.026), bodyGreenMat);
      headstock.position.set(0.64, 0.022, -0.004);
      headstock.rotation.z = 0.12;
      headstock.castShadow = true;

      // Guitar strap looping toward shoulder
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.016, 6, 16, Math.PI * 1.1), strapMat);
      strap.position.set(0.03, 0.05, -0.11);
      strap.rotation.set(0.35, 0.15, 0.2);

      group.add(
        lowerBout,
        upperBout,
        hornTop,
        hornBottom,
        pickguard,
        bridge,
        pickup1,
        pickup2,
        neck,
        fretboard,
        headstock,
        strap
      );
      this.bodyGroup.add(group);
      this.electricGuitarGroup = group;
    }
    this.electricGuitarGroup.visible = true;
  }

  /** Shows or hides a glowing Arashi-green concert glowstick held in the right paw! */
  public setGlowstickVisible(visible: boolean): void {
    if (!visible) {
      if (this.glowstickGroup) this.glowstickGroup.visible = false;
      return;
    }
    if (!this.glowstickGroup) {
      const group = new THREE.Group();
      group.position.set(0.05, -0.48, 0.12);
      group.rotation.set(Math.PI * 0.45, 0, -0.15);

      const handleMat = new THREE.MeshStandardMaterial({
        color: '#f2f4f8',
        roughness: 0.4,
      });
      const glowMat = new THREE.MeshStandardMaterial({
        color: '#4dff9a',
        emissive: '#22e574',
        emissiveIntensity: 1.45,
        roughness: 0.2,
      });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.14, 10), handleMat);
      handle.position.y = 0.06;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.28, 12), glowMat);
      tube.position.y = 0.27;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), glowMat);
      tip.position.y = 0.41;

      group.add(handle, tube, tip);
      this.rightArmPivot.add(group);
      this.glowstickGroup = group;
    }
    this.glowstickGroup.visible = true;
  }

  /** Shows or hides a cute 3D silver wrench held in the right paw (lazily built). */
  public setWrenchVisible(visible: boolean): void {
    if (!visible) {
      if (this.wrenchGroup) this.wrenchGroup.visible = false;
      return;
    }
    if (!this.wrenchGroup) {
      const group = new THREE.Group();
      group.position.set(0.08, -0.5, 0.14);
      group.rotation.set(Math.PI * 0.42, 0, -0.22);
      const steelMat = new THREE.MeshStandardMaterial({
        color: '#cfd6df',
        metalness: 0.72,
        roughness: 0.28,
      });
      const gripMat = new THREE.MeshStandardMaterial({
        color: '#e65c4f',
        roughness: 0.65,
      });
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.028), steelMat);
      handle.position.y = 0.22;
      handle.castShadow = true;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.18, 0.042), gripMat);
      grip.position.y = 0.1;
      const jawHead = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.024, 6, 12, Math.PI * 1.45),
        steelMat
      );
      jawHead.position.y = 0.44;
      jawHead.rotation.z = Math.PI * 0.78;
      jawHead.castShadow = true;
      group.add(handle, grip, jawHead);
      this.rightArmPivot.add(group);
      this.wrenchGroup = group;
    }
    this.wrenchGroup.visible = true;
  }

  /** Shows or hides a cute 3D wooden tray of fresh BBQ food held in the right paw (lazily built). */
  public setBbqTrayVisible(visible: boolean): void {
    if (!visible) {
      if (this.bbqTrayGroup) this.bbqTrayGroup.visible = false;
      return;
    }
    if (!this.bbqTrayGroup) {
      const group = new THREE.Group();
      group.position.set(-0.08, -0.46, 0.34);
      group.rotation.set(0.18, 0, 0);

      const woodMat = new THREE.MeshStandardMaterial({ color: '#c9935b', roughness: 0.85 });
      const rimMat = new THREE.MeshStandardMaterial({ color: '#a87442', roughness: 0.88 });
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), woodMat);
      board.castShadow = true;
      group.add(board);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.38), rimMat);
      rim.position.y = -0.015;
      group.add(rim);

      // Fresh yellow corn
      const corn = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.045, 0.14, 5, 8),
        new THREE.MeshStandardMaterial({ color: '#f5cc45', roughness: 0.65 })
      );
      corn.rotation.z = Math.PI / 2;
      corn.position.set(-0.09, 0.055, 0.06);
      group.add(corn);

      // Fresh sausages
      const sausageMat = new THREE.MeshStandardMaterial({ color: '#c4513b', roughness: 0.5 });
      for (const sz of [-0.07, 0.01]) {
        const sausage = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.12, 5, 8), sausageMat);
        sausage.rotation.z = Math.PI / 2;
        sausage.position.set(0.09, 0.048, sz);
        group.add(sausage);
      }

      // Fresh orange carrot
      const carrot = new THREE.Mesh(
        new THREE.ConeGeometry(0.038, 0.16, 7),
        new THREE.MeshStandardMaterial({ color: '#f28533', roughness: 0.7 })
      );
      carrot.rotation.z = -Math.PI / 2;
      carrot.position.set(0.07, 0.048, 0.09);
      group.add(carrot);

      this.rightArmPivot.add(group);
      this.bbqTrayGroup = group;
    }
    this.bbqTrayGroup.visible = true;
  }

  /** Forces 訓覺兔's bandit bandana mask visible even during daytime (e.g. when stealing stall gifts). */
  public setBandanaForced(forced: boolean): void {
    this.bandanaForced = forced;
  }

  /** Shows or hides animated cartoon sweat drops on the side of the head (lazily built). */
  public setSweating(visible: boolean): void {
    this.sweating = visible;
    if (!visible) {
      if (this.sweatGroup) this.sweatGroup.visible = false;
      return;
    }
    if (!this.sweatGroup) {
      const group = new THREE.Group();
      const dropMat = new THREE.MeshStandardMaterial({
        color: '#8ce8ff',
        emissive: '#38bdf8',
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92,
      });
      const specs: Array<[number, number, number, number, number]> = [
        [0.37, 0.48, 0.16, 0.0, 1.0],
        [-0.36, 0.42, 0.19, 1.9, 0.82],
        [0.34, 0.31, 0.24, 3.6, 0.68],
      ];
      for (const [bx, by, bz, phase, scale] of specs) {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), dropMat);
        drop.scale.set(0.72 * scale, 1.35 * scale, 0.68 * scale);
        drop.position.set(bx, by, bz);
        drop.rotation.z = bx > 0 ? -0.22 : 0.22;
        group.add(drop);
        this.sweatDrops.push({ mesh: drop, baseX: bx, baseY: by, baseZ: bz, phase, scale });
      }
      this.headGroup.add(group);
      this.sweatGroup = group;
    }
    this.sweatGroup.visible = true;
  }

  /** Shows or hides a little cigarette with glowing ember & rising smoke puffs (lazily built). */
  public setSmoking(visible: boolean): void {
    this.smokingProp = visible;
    if (!visible) {
      if (this.cigaretteGroup) this.cigaretteGroup.visible = false;
      if (this.smokeGroup) this.smokeGroup.visible = false;
      return;
    }
    if (!this.cigaretteGroup) {
      const cig = new THREE.Group();
      cig.position.set(-0.02, -0.49, 0.11);
      cig.rotation.set(Math.PI * 0.48, -0.25, 0.35);

      const filterMat = new THREE.MeshStandardMaterial({ color: '#d89b56', roughness: 0.85 });
      const paperMat = new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.9 });
      const emberMat = new THREE.MeshStandardMaterial({
        color: '#ff6a2b',
        emissive: '#ff4500',
        emissiveIntensity: 1.4,
        roughness: 0.4,
      });

      const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.048, 8), filterMat);
      filter.position.y = 0.024;
      const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.011, 0.125, 8), paperMat);
      paper.position.y = 0.11;
      const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0105, 0.018, 8), emberMat);
      ember.position.y = 0.181;
      cig.add(filter, paper, ember);
      this.rightArmPivot.add(cig);
      this.cigaretteGroup = cig;
      this.cigaretteEmberMat = emberMat;
    }
    if (!this.smokeGroup) {
      const sGroup = new THREE.Group();
      const puffGeo = new THREE.SphereGeometry(0.045, 8, 8);
      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: '#dce2e8',
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(puffGeo, mat);
        sGroup.add(mesh);
        this.smokePuffs.push({ mesh, mat, phase: i * 0.25 });
      }
      this.headGroup.add(sGroup);
      this.smokeGroup = sGroup;
    }
    this.cigaretteGroup.visible = true;
    this.smokeGroup.visible = true;
  }

  /** Shows or hides a fragrant flower tucked onto the rabbit's nose (used by 粗腳兔 to block stink!). */
  public setNoseFlowerVisible(visible: boolean): void {
    if (!visible) {
      if (this.noseFlowerGroup) this.noseFlowerGroup.visible = false;
      return;
    }
    if (!this.noseFlowerGroup) {
      const group = new THREE.Group();
      // Right on the front nose bridge / nostrils of the rabbit's head
      group.position.set(0, 0.298, 0.365);

      const stemMat = new THREE.MeshStandardMaterial({ color: '#4f9c4a', roughness: 0.78 });
      const centerMat = new THREE.MeshStandardMaterial({
        color: '#ffd94a',
        emissive: '#5e4300',
        emissiveIntensity: 0.22,
        roughness: 0.5,
      });

      const buildBlossom = (
        offsetX: number,
        offsetY: number,
        rotZ: number,
        petalHex: string,
        scale: number
      ): THREE.Group => {
        const f = new THREE.Group();
        f.position.set(offsetX, offsetY, 0.02);
        f.rotation.set(0.28, offsetX * 1.4, rotZ);
        f.scale.setScalar(scale);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.08, 6), stemMat);
        stem.rotation.x = Math.PI / 2;
        stem.position.z = -0.025;
        f.add(stem);

        const petalMat = new THREE.MeshStandardMaterial({
          color: petalHex,
          emissive: petalHex,
          emissiveIntensity: 0.12,
          roughness: 0.62,
        });
        const petalGeo = new THREE.SphereGeometry(0.032, 8, 8);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, petalMat);
          petal.scale.set(1.0, 1.35, 0.45);
          petal.position.set(Math.cos(ang) * 0.036, Math.sin(ang) * 0.036, 0.015);
          petal.rotation.z = ang - Math.PI / 2;
          f.add(petal);
        }

        const center = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), centerMat);
        center.position.z = 0.024;
        f.add(center);
        return f;
      };

      // Two cute fragrant blossoms tucked onto the nose (coral-pink & sunny-lavender)
      group.add(
        buildBlossom(-0.048, 0.005, 0.22, '#ff7799', 1.15),
        buildBlossom(0.048, 0.005, -0.22, '#ffae52', 1.1)
      );

      this.headGroup.add(group);
      this.noseFlowerGroup = group;
    }
    this.noseFlowerGroup.visible = true;
  }

  private ferrisSpotlightIntensity = 0;
  private ferrisSpotlightMats: Array<{
    mat: THREE.MeshStandardMaterial;
    origEmissive: THREE.Color;
    origIntensity: number;
    origEmissiveMap: THREE.Texture | null;
    origFog: boolean;
    isDarkBase: boolean;
  }> | null = null;
  private readonly ferrisSpotWarmColor = new THREE.Color('#fff2cc');
  private readonly ferrisSpotDarkFillColor = new THREE.Color('#8c7f70');

  /**
   * Warmly illuminates the rabbit doll as if under an overhead Ferris wheel cabin spotlight at night,
   * making the rabbit's entire face, body, and feet clearly stand out even from the hot air balloon
   * without over-brightening the pod itself.
   */
  public setFerrisSpotlight(amount: number): void {
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    if (Math.abs(clamped - this.ferrisSpotlightIntensity) < 0.01) return;
    this.ferrisSpotlightIntensity = clamped;

    if (!this.ferrisSpotlightMats) {
      const collected: Array<{
        mat: THREE.MeshStandardMaterial;
        origEmissive: THREE.Color;
        origIntensity: number;
        origEmissiveMap: THREE.Texture | null;
        origFog: boolean;
        isDarkBase: boolean;
      }> = [];
      const seen = new Set<THREE.Material>();
      const furCol = new THREE.Color(this.config.furColor);
      const furLum = 0.2126 * furCol.r + 0.7152 * furCol.g + 0.0722 * furCol.b;
      this.root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m instanceof THREE.MeshStandardMaterial && !seen.has(m)) {
            seen.add(m);
            if (m === this.eyeMaterial || m.emissiveIntensity > 0.25) continue;
            const cLum = 0.2126 * m.color.r + 0.7152 * m.color.g + 0.0722 * m.color.b;
            const isDarkBase = (m === this.furMaterial && furLum < 0.16) || cLum < 0.14;
            collected.push({
              mat: m,
              origEmissive: m.emissive.clone(),
              origIntensity: m.emissiveIntensity,
              origEmissiveMap: m.emissiveMap,
              origFog: m.fog,
              isDarkBase,
            });
          }
        }
      });
      this.ferrisSpotlightMats = collected;
    }

    const active = clamped > 0.01;
    for (let i = 0; i < this.ferrisSpotlightMats.length; i++) {
      const entry = this.ferrisSpotlightMats[i];
      const targetFog = active ? false : entry.origFog;
      // For dark-furred rabbits (like Poppy) or black dresses, don't multiply emissive by a near-black map
      const useMapAsEmissive =
        active && !entry.isDarkBase && entry.mat.map && !entry.origEmissiveMap;
      const targetEmissiveMap = useMapAsEmissive ? entry.mat.map : entry.origEmissiveMap;
      if (entry.mat.fog !== targetFog || entry.mat.emissiveMap !== targetEmissiveMap) {
        entry.mat.fog = targetFog;
        entry.mat.emissiveMap = targetEmissiveMap;
        entry.mat.needsUpdate = true;
      }
      if (active) {
        if (entry.isDarkBase) {
          entry.mat.emissive.copy(this.ferrisSpotDarkFillColor);
          entry.mat.emissiveIntensity = entry.origIntensity + clamped * 0.55;
        } else if (entry.mat.map) {
          entry.mat.emissive.copy(this.ferrisSpotWarmColor);
          entry.mat.emissiveIntensity = entry.origIntensity + clamped * 1.42;
        } else {
          entry.mat.emissive.copy(entry.mat.color).lerp(this.ferrisSpotWarmColor, 0.52);
          entry.mat.emissiveIntensity = entry.origIntensity + clamped * 1.15;
        }
      } else {
        entry.mat.emissive.copy(entry.origEmissive);
        entry.mat.emissiveIntensity = entry.origIntensity;
      }
    }
  }

  /** Shows or hides a romantic open velvet ring box with a sparkling diamond ring in the right paw (lazily built). */
  public setProposalRingVisible(visible: boolean): void {
    this.proposalRingProp = visible;
    if (!visible) {
      if (this.proposalRingGroup) this.proposalRingGroup.visible = false;
      return;
    }
    if (!this.proposalRingGroup) {
      const boxGroup = new THREE.Group();
      // Positioned cleanly at the tip of the right paw, oriented upright when arm is extended forward
      boxGroup.position.set(0.02, -0.52, 0.16);
      boxGroup.rotation.set(Math.PI * 0.48, 0, 0.08);

      const velvetMat = new THREE.MeshStandardMaterial({
        color: '#a8183b',
        roughness: 0.78,
        metalness: 0.05,
      });
      const cushionMat = new THREE.MeshStandardMaterial({
        color: '#fff6ee',
        roughness: 0.9,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#ffd659',
        emissive: '#6e4d00',
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.88,
      });
      const diamondMat = new THREE.MeshStandardMaterial({
        color: '#e8fbff',
        emissive: '#a8f0ff',
        emissiveIntensity: 1.15,
        roughness: 0.04,
        metalness: 0.2,
      });
      const sparkleMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      });

      // Lower velvet box base
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.16), velvetMat);
      base.castShadow = true;
      // Soft cream satin cushion inside
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.025, 0.135), cushionMat);
      cushion.position.y = 0.042;
      // Hinged open lid tilted back
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.045, -0.075);
      lidPivot.rotation.x = -1.25;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.16), velvetMat);
      lid.position.set(0, 0.018, 0.075);
      const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.008, 0.145), goldMat);
      lidTrim.position.set(0, 0.002, 0.075);
      lidPivot.add(lid, lidTrim);

      // Gold ring band standing upright in the cushion
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 18), goldMat);
      band.position.set(0, 0.095, 0.005);
      // Sparkling diamond gem mounted on top of the band
      const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), diamondMat);
      diamond.position.set(0, 0.15, 0.005);
      diamond.scale.set(1.0, 1.15, 1.0);
      // Twinkling sparkle halo around the diamond
      const sparkle = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 0), sparkleMat);
      sparkle.position.copy(diamond.position);

      boxGroup.add(base, cushion, lidPivot, band, diamond, sparkle);
      this.rightArmPivot.add(boxGroup);
      this.proposalRingGroup = boxGroup;
      this.proposalRingDiamondMat = diamondMat;
      this.proposalRingSparkle = sparkle;
    }
    this.proposalRingGroup.visible = true;
  }

  /** Shows or hides a festive steaming mug of mulled wine held in the right paw (lazily built). */
  public setMulledWineVisible(visible: boolean): void {
    this.mulledWineProp = visible;
    if (!visible) {
      if (this.mulledWineMugGroup) this.mulledWineMugGroup.visible = false;
      return;
    }
    if (!this.mulledWineMugGroup) {
      const mug = new THREE.Group();
      // Positioned at the end of the right paw, oriented upright when arm is held forward
      mug.position.set(-0.04, -0.5, 0.14);
      mug.rotation.set(Math.PI * 0.42, 0, 0.12);

      const ceramicMat = new THREE.MeshStandardMaterial({ color: '#c81d38', roughness: 0.42 });
      const rimMat = new THREE.MeshStandardMaterial({ color: '#ffd166', roughness: 0.32, metalness: 0.35 });
      const wineMat = new THREE.MeshStandardMaterial({
        color: '#7a0f24',
        emissive: '#4a0614',
        emissiveIntensity: 0.55,
        roughness: 0.2,
      });
      const cinnamonMat = new THREE.MeshStandardMaterial({ color: '#6b3a1f', roughness: 0.85 });
      const orangeMat = new THREE.MeshStandardMaterial({ color: '#f5821f', roughness: 0.65 });

      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.17, 12), ceramicMat);
      cup.castShadow = true;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 6, 16), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.082;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 6, 12), ceramicMat);
      handle.position.set(0.085, 0, 0);
      const wine = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.02, 12), wineMat);
      wine.position.y = 0.068;
      const cinnamon = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 6), cinnamonMat);
      cinnamon.position.set(-0.032, 0.095, 0.015);
      cinnamon.rotation.z = 0.38;
      const orange = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10), orangeMat);
      orange.position.set(0.035, 0.084, -0.015);
      orange.rotation.z = -0.5;

      // Soft rising warm steam puffs above the mug
      const puffGeo = new THREE.SphereGeometry(0.034, 7, 7);
      for (let i = 0; i < 3; i++) {
        const pMat = new THREE.MeshBasicMaterial({
          color: '#fff7ef',
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        const puff = new THREE.Mesh(puffGeo, pMat);
        mug.add(puff);
        this.mulledWineSteamPuffs.push({ mesh: puff, mat: pMat, phase: i / 3 });
      }

      mug.add(cup, rim, handle, wine, cinnamon, orange);
      this.rightArmPivot.add(mug);
      this.mulledWineMugGroup = mug;
    }
    this.mulledWineMugGroup.visible = true;
  }

  /**
   * Shows or hides a handheld soft-serve ice cream cone or Taiwanese boba milk tea cup
   * carried in the right paw so rabbits can drink/eat while strolling around the village!
   */
  public setWalkTreat(kind: WalkTreatKind | null, flavorIdx = 0): void {
    this.walkTreatKind = kind;
    if (!kind) {
      if (this.walkTreatIceCreamGroup) this.walkTreatIceCreamGroup.visible = false;
      if (this.walkTreatBobaGroup) this.walkTreatBobaGroup.visible = false;
      return;
    }

    if (kind === 'iceCream') {
      if (this.walkTreatBobaGroup) this.walkTreatBobaGroup.visible = false;
      const flavorPalettes: Array<[string, string]> = [
        ['#fff8ec', '#ff9eb5'], // Classic vanilla-strawberry swirl
        ['#95d99c', '#fff8ec'], // Matcha-cream swirl
        ['#ffd166', '#fff8ec'], // Mango-vanilla swirl
      ];
      const [colA, colB] = flavorPalettes[Math.abs(flavorIdx) % flavorPalettes.length];

      if (!this.walkTreatIceCreamGroup) {
        const coneGroup = new THREE.Group();
        // Held more upright & tucked slightly inward so lifting the arm brings the soft-serve
        // directly to the bunny's mouth (y=0.79) instead of poking up into the nose (y=0.94)!
        coneGroup.position.set(-0.02, -0.5, 0.12);
        coneGroup.rotation.set(Math.PI * 0.22, 0, 0.2);
        coneGroup.scale.setScalar(1.34);

        const waffleMat = new THREE.MeshStandardMaterial({ color: '#d89b52', roughness: 0.7 });
        const wrapperMat = new THREE.MeshStandardMaterial({ color: '#fff6eb', roughness: 0.55 });
        const wrapperStripeMat = new THREE.MeshStandardMaterial({ color: '#e64c65', roughness: 0.45 });

        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.22, 12), waffleMat);
        cone.rotation.x = Math.PI;
        cone.position.y = 0.04;
        cone.castShadow = true;

        const wrapper = new THREE.Mesh(new THREE.ConeGeometry(0.059, 0.125, 12), wrapperMat);
        wrapper.rotation.x = Math.PI;
        wrapper.position.y = -0.01;
        const wrapperRim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.007, 6, 14), wrapperStripeMat);
        wrapperRim.rotation.x = Math.PI / 2;
        wrapperRim.position.y = 0.05;

        const matA = new THREE.MeshStandardMaterial({ color: colA, roughness: 0.28 });
        const matB = new THREE.MeshStandardMaterial({ color: colB, roughness: 0.28 });
        this.walkTreatIceCreamMatA = matA;
        this.walkTreatIceCreamMatB = matB;

        const swirls = new THREE.Group();
        swirls.position.y = 0.15;

        const tier1 = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), matA);
        tier1.scale.set(1.06, 0.72, 1.06);
        tier1.position.y = 0.032;
        tier1.castShadow = true;

        const tier2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), matB);
        tier2.scale.set(1.05, 0.75, 1.05);
        tier2.position.y = 0.1;
        tier2.castShadow = true;

        const tier3 = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), matA);
        tier3.position.y = 0.158;

        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 10), matB);
        tip.position.set(0.006, 0.214, 0);
        tip.rotation.z = -0.18;

        // Glossy red cherry perched beside the soft-serve tip so it pops visually!
        const cherry = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 10, 8),
          new THREE.MeshStandardMaterial({ color: '#e62246', roughness: 0.18, metalness: 0.08 })
        );
        cherry.position.set(-0.038, 0.175, 0.034);
        swirls.add(cherry);

        // Cute colorful sprinkles dotted around the swirls
        const sprinkleColors = ['#ff5c8a', '#ffd166', '#4cc9f0', '#70e000', '#ff9f1c'];
        const sprinkleGeo = new THREE.SphereGeometry(0.011, 6, 6);
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 + 0.3;
          const sp = new THREE.Mesh(
            sprinkleGeo,
            new THREE.MeshStandardMaterial({ color: sprinkleColors[i % sprinkleColors.length], roughness: 0.32 })
          );
          const r = i % 2 === 0 ? 0.082 : 0.065;
          const sy = i % 2 === 0 ? 0.048 : 0.115;
          sp.position.set(Math.cos(angle) * r, sy, Math.sin(angle) * r);
          swirls.add(sp);
        }

        swirls.add(tier1, tier2, tier3, tip);
        coneGroup.add(cone, wrapper, wrapperRim, swirls);
        this.rightArmPivot.add(coneGroup);
        this.walkTreatIceCreamGroup = coneGroup;
        this.walkTreatIceCreamSwirls = swirls;
      } else {
        this.walkTreatIceCreamMatA?.color.set(colA);
        this.walkTreatIceCreamMatB?.color.set(colB);
      }
      if (this.walkTreatIceCreamSwirls) {
        this.walkTreatIceCreamSwirls.scale.setScalar(1);
      }
      this.walkTreatIceCreamGroup.visible = true;
      return;
    }

    // kind === 'boba'
    if (this.walkTreatIceCreamGroup) this.walkTreatIceCreamGroup.visible = false;
    const strawPalette = ['#ff6b81', '#ffd166', '#4cc9f0'];
    const strawHex = strawPalette[Math.abs(flavorIdx) % strawPalette.length];

    if (!this.walkTreatBobaGroup) {
      const cupGroup = new THREE.Group();
      cupGroup.position.set(-0.03, -0.5, 0.16);
      cupGroup.rotation.set(Math.PI * 0.35, 0, 0.12);
      cupGroup.scale.setScalar(1.36);

      const shellMat = new THREE.MeshStandardMaterial({
        color: '#fffdf8',
        transparent: true,
        opacity: 0.44,
        roughness: 0.16,
      });
      const teaMat = new THREE.MeshStandardMaterial({ color: '#d8a670', roughness: 0.32 });
      const caramelMat = new THREE.MeshStandardMaterial({ color: '#6b3315', roughness: 0.25 });
      const pearlMat = new THREE.MeshStandardMaterial({ color: '#20100a', roughness: 0.22 });
      const lidMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.68,
        roughness: 0.14,
      });
      const strawMat = new THREE.MeshStandardMaterial({ color: strawHex, roughness: 0.36 });
      this.walkTreatBobaStrawMat = strawMat;

      const outerCup = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.064, 0.25, 14), shellMat);
      outerCup.position.y = 0.105;
      outerCup.castShadow = true;

      const teaFill = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.059, 0.19, 14), teaMat);
      teaFill.position.y = 0.108;
      this.walkTreatBobaTeaMesh = teaFill;

      // Iconic brown-sugar caramel tiger-stripe rings around the cup
      const tigerRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.008, 6, 16), caramelMat);
      tigerRing.rotation.set(Math.PI / 2 + 0.18, 0, 0.12);
      tigerRing.position.y = 0.085;
      cupGroup.add(tigerRing);

      // Rich brown-sugar tapioca pearl base + bold glossy pearls clearly visible through the cup
      const pearlBase = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.058, 0.068, 14), pearlMat);
      pearlBase.position.y = 0.016;
      const pearlGeo = new THREE.SphereGeometry(0.017, 7, 7);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = new THREE.Mesh(pearlGeo, pearlMat);
        p.position.set(Math.cos(a) * 0.053, 0.032 + (i % 2) * 0.025, Math.sin(a) * 0.053);
        cupGroup.add(p);
      }

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        lidMat
      );
      lid.position.y = 0.23;
      const lidRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.088, 0.009, 6, 16),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.32 })
      );
      lidRim.rotation.x = Math.PI / 2;
      lidRim.position.y = 0.23;

      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.37, 8), strawMat);
      straw.position.set(0.01, 0.225, 0);
      straw.rotation.z = -0.1;

      cupGroup.add(outerCup, teaFill, pearlBase, lid, lidRim, straw);
      this.rightArmPivot.add(cupGroup);
      this.walkTreatBobaGroup = cupGroup;
    } else {
      this.walkTreatBobaStrawMat?.color.set(strawHex);
    }
    if (this.walkTreatBobaTeaMesh) {
      this.walkTreatBobaTeaMesh.scale.y = 1;
      this.walkTreatBobaTeaMesh.position.y = 0.103;
    }
    this.walkTreatBobaGroup.visible = true;
  }

  /**
   * Shows or hides a comical 3D splatted soft-serve ice cream + upside-down waffle cone
   * smashed right onto this rabbit's face after a naughty bunny prank!
   */
  public setIceCreamFaceSplat(flavorIdx: number | null, fadeScale = 1): void {
    if (flavorIdx === null || fadeScale <= 0.01) {
      if (this.iceCreamSplatGroup) this.iceCreamSplatGroup.visible = false;
      return;
    }
    const flavorPalettes: Array<[string, string]> = [
      ['#fff8ec', '#ff9eb5'], // Vanilla-strawberry swirl
      ['#95d99c', '#fff8ec'], // Matcha-cream swirl
      ['#ffd166', '#fff8ec'], // Mango-vanilla swirl
    ];
    const [colA, colB] = flavorPalettes[Math.abs(flavorIdx) % flavorPalettes.length];

    if (!this.iceCreamSplatGroup) {
      const splat = new THREE.Group();
      // Right across the snout / nose / cheeks on the front of headGroup!
      splat.position.set(0, 0.285, 0.338);

      const matA = new THREE.MeshStandardMaterial({ color: colA, roughness: 0.26 });
      const matB = new THREE.MeshStandardMaterial({ color: colB, roughness: 0.26 });
      this.iceCreamSplatMatA = matA;
      this.iceCreamSplatMatB = matB;

      // Messy flattened central cream splat + side blobs
      const mainBlob = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), matA);
      mainBlob.scale.set(1.22, 0.95, 0.42);
      splat.add(mainBlob);

      const blobOffsets: Array<[number, number, number, number, boolean]> = [
        [-0.11, 0.04, 0.01, 0.075, false],
        [0.11, 0.03, 0.01, 0.072, false],
        [-0.07, -0.09, 0.015, 0.062, true],
        [0.08, -0.08, 0.015, 0.058, false],
        [0.0, 0.1, 0.01, 0.065, false],
      ];
      for (const [bx, by, bz, br, useA] of blobOffsets) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(br, 10, 8), useA ? matA : matB);
        b.scale.set(1.05, 0.92, 0.45);
        b.position.set(bx, by, bz);
        splat.add(b);
      }

      // Cute melting cream drips running down the lower cheeks!
      for (const [dx, dy, len, useA] of [
        [-0.09, -0.14, 0.09, true],
        [0.03, -0.16, 0.11, false],
        [0.11, -0.12, 0.075, true],
      ] as Array<[number, number, number, boolean]>) {
        const drip = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.02, len, 4, 8),
          useA ? matA : matB
        );
        drip.position.set(dx, dy, 0.015);
        splat.add(drip);
      }

      // Colorful sprinkles stuck all over the cream splat
      const sprinkleColors = ['#ff5c8a', '#ffd166', '#4cc9f0', '#70e000', '#ff9f1c'];
      const spGeo = new THREE.SphereGeometry(0.014, 6, 6);
      const spCoords: Array<[number, number, number]> = [
        [-0.12, 0.05, 0.048],
        [0.11, 0.06, 0.048],
        [-0.05, -0.08, 0.052],
        [0.06, -0.07, 0.052],
        [0.02, 0.1, 0.045],
        [-0.09, -0.02, 0.056],
      ];
      spCoords.forEach(([sx, sy, sz], i) => {
        const sp = new THREE.Mesh(
          spGeo,
          new THREE.MeshStandardMaterial({
            color: sprinkleColors[i % sprinkleColors.length],
            roughness: 0.3,
          })
        );
        sp.position.set(sx, sy, sz);
        splat.add(sp);
      });

      // Glossy red cherry perched comically on the cheek splat!
      const cherry = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#e62246', roughness: 0.18, metalness: 0.08 })
      );
      cherry.position.set(-0.08, 0.08, 0.062);
      splat.add(cherry);

      // Upside-down waffle cone jammed onto their face sticking outward at a cartoon angle!
      const coneHolder = new THREE.Group();
      coneHolder.position.set(0.02, 0.03, 0.07);
      coneHolder.rotation.set(Math.PI * 0.44, 0.12, -0.22);
      const waffleMat = new THREE.MeshStandardMaterial({ color: '#d89b52', roughness: 0.72 });
      const wrapperMat = new THREE.MeshStandardMaterial({ color: '#fff6eb', roughness: 0.55 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: '#e64c65', roughness: 0.45 });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 12), waffleMat);
      cone.position.y = 0.11;
      cone.castShadow = true;
      const wrapper = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.145, 12), wrapperMat);
      wrapper.position.y = 0.15;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 14), stripeMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.08;
      coneHolder.add(cone, wrapper, rim);
      splat.add(coneHolder);

      this.headGroup.add(splat);
      this.iceCreamSplatGroup = splat;
    } else {
      this.iceCreamSplatMatA?.color.set(colA);
      this.iceCreamSplatMatB?.color.set(colB);
    }

    this.iceCreamSplatGroup.visible = true;
    this.iceCreamSplatGroup.scale.setScalar(THREE.MathUtils.clamp(fadeScale, 0.05, 1));
  }

  /** Shows or hides a festive 3D champagne bottle held in the right paw (lazily built). */
  public setChampagneBottleVisible(visible: boolean): void {
    this.champagneBottleProp = visible;
    if (!visible) {
      if (this.champagneBottleGroup) this.champagneBottleGroup.visible = false;
      if (this.champagnePourStreamMesh) this.champagnePourStreamMesh.visible = false;
      if (this.champagneSprayBurstGroup) this.champagneSprayBurstGroup.visible = false;
      this.champagneCorkPopped = false;
      this.champagneCorkTimer = 0;
      if (this.champagneCorkMesh) {
        this.champagneCorkMesh.visible = true;
        this.champagneCorkMesh.position.set(0, 0.365, 0);
        this.champagneCorkMesh.rotation.set(0, 0, 0);
      }
      return;
    }
    if (!this.champagneBottleGroup) {
      const bottle = new THREE.Group();
      bottle.position.set(-0.04, -0.46, 0.14);
      bottle.rotation.set(Math.PI * 0.36, 0, 0.12);

      const glassMat = new THREE.MeshStandardMaterial({
        color: '#12462a',
        roughness: 0.18,
        metalness: 0.15,
      });
      const goldFoilMat = new THREE.MeshStandardMaterial({
        color: '#f2c94c',
        emissive: '#6e4e08',
        emissiveIntensity: 0.25,
        roughness: 0.24,
        metalness: 0.72,
      });
      const labelMat = new THREE.MeshStandardMaterial({
        color: '#fff6df',
        roughness: 0.55,
      });
      const corkMat = new THREE.MeshStandardMaterial({
        color: '#c6935a',
        roughness: 0.82,
      });

      // Lower cylinder body
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.23, 14), glassMat);
      body.position.y = 0.04;
      body.castShadow = true;
      // Tapered shoulder
      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.068, 0.12, 14), glassMat);
      shoulder.position.y = 0.215;
      // Slender neck
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.095, 12), glassMat);
      neck.position.y = 0.31;
      // Gold foil collar around neck
      const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.036, 0.095, 12), goldFoilMat);
      foil.position.y = 0.295;
      // Cream & gold festive label
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.0705, 0.0715, 0.105, 14), labelMat);
      label.position.y = 0.055;
      const labelBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0715, 0.072, 0.018, 14), goldFoilMat);
      labelBand.position.y = 0.098;
      // Champagne cork sitting in the neck (detaches & launches on pop!)
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.048, 10), corkMat);
      cork.position.y = 0.365;
      this.champagneCorkMesh = cork;

      // Golden sparkling pour stream anchored at bottle muzzle, oriented downward under gravity!
      const pourPivot = new THREE.Group();
      pourPivot.position.set(0, 0.36, 0);
      const streamMat = new THREE.MeshBasicMaterial({
        color: '#ffe88a',
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      });
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.018, 0.38, 8), streamMat);
      stream.position.set(0, -0.188, 0.0265);
      stream.rotation.x = -0.14;
      stream.visible = false;
      pourPivot.add(stream);
      this.champagnePourPivot = pourPivot;
      this.champagnePourStreamMesh = stream;

      // Fizzy champagne foam & golden bubble spray burst at bottle muzzle
      const sprayGroup = new THREE.Group();
      sprayGroup.position.set(0, 0.36, 0);
      sprayGroup.visible = false;
      const bubbleGeo = new THREE.SphereGeometry(0.032, 7, 7);
      const sprayColors = [0xfffef2, 0xffe88c, 0xfff5c0, 0xffd166];
      for (let i = 0; i < 22; i++) {
        const pMat = new THREE.MeshBasicMaterial({
          color: sprayColors[i % sprayColors.length],
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const pMesh = new THREE.Mesh(bubbleGeo, pMat);
        pMesh.scale.setScalar(0.001);
        sprayGroup.add(pMesh);
        this.champagneSprayParticles.push({
          mesh: pMesh,
          mat: pMat,
          vel: new THREE.Vector3(),
          life: 0,
          maxLife: 0.7,
          baseScale: 0.55 + (i % 5) * 0.22,
        });
      }
      this.champagneSprayBurstGroup = sprayGroup;

      bottle.add(body, shoulder, neck, foil, label, labelBand, cork, pourPivot, sprayGroup);
      this.rightArmPivot.add(bottle);
      this.champagneBottleGroup = bottle;
    }
    this.champagneBottleGroup.visible = true;
    this.champagneCorkPopped = false;
    this.champagneCorkTimer = 0;
    if (this.champagneCorkMesh) {
      this.champagneCorkMesh.visible = true;
      this.champagneCorkMesh.position.set(0, 0.365, 0);
      this.champagneCorkMesh.rotation.set(0, 0, 0);
    }
  }

  /** Launches the champagne cork upward and erupts a festive golden foam & bubble spray! */
  public triggerChampagnePop(): void {
    if (!this.champagneBottleGroup) {
      this.setChampagneBottleVisible(true);
    }
    this.champagneCorkPopped = true;
    this.champagneCorkTimer = 0.001;
    if (this.champagneSprayBurstGroup) {
      this.champagneSprayBurstGroup.visible = true;
    }
    for (let i = 0; i < this.champagneSprayParticles.length; i++) {
      const p = this.champagneSprayParticles[i];
      p.mesh.position.set(
        (Math.random() - 0.5) * 0.03,
        Math.random() * 0.04,
        (Math.random() - 0.5) * 0.03
      );
      const ang = (i / this.champagneSprayParticles.length) * Math.PI * 2 + Math.random() * 0.5;
      const spread = 0.26 + Math.random() * 0.42;
      p.vel.set(
        Math.cos(ang) * spread,
        1.45 + Math.random() * 1.45,
        Math.sin(ang) * spread
      );
      p.life = 0.001;
      p.maxLife = 0.55 + Math.random() * 0.55;
      p.mat.opacity = 0.95;
    }
  }

  /** Shows or hides a slender crystal champagne flute held in the left paw (lazily built). */
  public setChampagneFluteVisible(visible: boolean, fill = 0): void {
    this.champagneFluteProp = visible;
    if (!visible) {
      if (this.champagneFluteGroup) this.champagneFluteGroup.visible = false;
      return;
    }
    if (!this.champagneFluteGroup) {
      const flute = new THREE.Group();
      flute.position.set(0.03, -0.47, 0.14);
      flute.rotation.set(Math.PI * 0.44, 0, -0.08);

      const glassMat = new THREE.MeshStandardMaterial({
        color: '#f2fbff',
        transparent: true,
        opacity: 0.46,
        roughness: 0.08,
        metalness: 0.18,
        depthWrite: false,
      });
      const rimMat = new THREE.MeshStandardMaterial({
        color: '#fff6d1',
        roughness: 0.2,
        metalness: 0.4,
      });
      const liquidMat = new THREE.MeshStandardMaterial({
        color: '#ffe073',
        emissive: '#f5b82e',
        emissiveIntensity: 0.45,
        roughness: 0.18,
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.01, 12), glassMat);
      base.position.y = -0.04;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.11, 8), glassMat);
      stem.position.y = 0.02;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.024, 0.16, 12), glassMat);
      bowl.position.y = 0.15;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.004, 6, 14), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.23;

      const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.02, 0.125, 12), liquidMat);
      liquid.position.y = 0.085;
      liquid.visible = false;
      this.champagneFluteLiquidMesh = liquid;

      flute.add(base, stem, bowl, rim, liquid);
      this.leftArmPivot.add(flute);
      this.champagneFluteGroup = flute;
    }
    this.champagneFluteGroup.visible = true;
    this.setChampagneFluteFill(fill);
  }

  /** Updates the golden champagne fill level (0..1) inside the player's flute. */
  public setChampagneFluteFill(fill: number): void {
    this.champagneFluteFill = THREE.MathUtils.clamp(fill, 0, 1);
    if (!this.champagneFluteLiquidMesh) return;
    if (this.champagneFluteFill <= 0.02) {
      this.champagneFluteLiquidMesh.visible = false;
    } else {
      this.champagneFluteLiquidMesh.visible = true;
      const h = 0.125 * this.champagneFluteFill;
      this.champagneFluteLiquidMesh.scale.set(
        0.65 + 0.35 * this.champagneFluteFill,
        this.champagneFluteFill,
        0.65 + 0.35 * this.champagneFluteFill
      );
      this.champagneFluteLiquidMesh.position.y = 0.082 + h * 0.5;
    }
  }

  /** Returns the world-space center of the player's champagne flute rim (false if hidden). */
  public getChampagneFluteRimWorldPosition(out: THREE.Vector3): boolean {
    if (!this.champagneFluteGroup || !this.champagneFluteGroup.visible) return false;
    this.champagneFluteGroup.updateWorldMatrix(true, false);
    out.set(0, 0.23, 0).applyMatrix4(this.champagneFluteGroup.matrixWorld);
    return true;
  }

  /** Shows or hides a cozy wooden cooking ladle/spatula held in the right paw (lazily built). */
  public setCookingSpatulaVisible(visible: boolean): void {
    if (!visible) {
      if (this.cookingSpatulaGroup) this.cookingSpatulaGroup.visible = false;
      return;
    }
    if (!this.cookingSpatulaGroup) {
      const spatula = new THREE.Group();
      spatula.position.set(0.06, -0.52, 0.12);
      spatula.rotation.set(Math.PI * 0.42, 0, -0.15);

      const woodMat = new THREE.MeshStandardMaterial({ color: '#c9935b', roughness: 0.72 });
      const headMat = new THREE.MeshStandardMaterial({ color: '#b57b42', roughness: 0.68 });
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.56, 8), woodMat);
      handle.position.y = 0.24;
      handle.castShadow = true;
      const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), headMat);
      scoop.scale.set(1.05, 0.48, 1.3);
      scoop.position.set(0, 0.54, 0.02);
      scoop.castShadow = true;

      spatula.add(handle, scoop);
      this.rightArmPivot.add(spatula);
      this.cookingSpatulaGroup = spatula;
    }
    this.cookingSpatulaGroup.visible = true;
  }

  /**
   * Toggles cozy bath/shower visuals: wraps a fluffy white bath towel around the torso,
   * puts bubbly shampoo foam on top of the head, and temporarily tucks away regular clothes.
   */
  public setBathingMode(active: boolean): void {
    if (this.bathingMode === active) return;
    this.bathingMode = active;

    // Hide/restore regular clothing layers cleanly without modifying equipped IDs
    this.outfitBodySlot.visible = !active;
    this.outfitHeadSlot.visible = !active;
    this.leftArmOutfitSlot.visible = !active;
    this.rightArmOutfitSlot.visible = !active;
    this.leftLegOutfitSlot.visible = !active;
    this.rightLegOutfitSlot.visible = !active;
    this.equippedBagSlot.visible = !active;
    for (const obj of this.defaultBagAccessories) {
      obj.visible = !active;
    }
    if (this.builtInScarfMesh) {
      this.builtInScarfMesh.visible = !active && !this.equippedNeckFaceId;
    }

    if (!active) {
      if (this.bathTowelGroup) this.bathTowelGroup.visible = false;
      if (this.bathFoamHeadGroup) this.bathFoamHeadGroup.visible = false;
      if (this.screamBurstGroup) this.screamBurstGroup.visible = false;
      return;
    }

    if (!this.bathTowelGroup) {
      const towel = new THREE.Group();
      const towelMat = createFabricMaterial({
        color: '#fffdf9',
        roughness: 0.95,
        sheen: 0.6,
        sheenColor: new THREE.Color('#eef7ff'),
      });
      const cuffMat = createFabricMaterial({
        color: '#d8eef8',
        roughness: 0.92,
      });

      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.242, 0.335, 0.48, 22),
        towelMat
      );
      wrap.position.y = 0.25;
      wrap.scale.set(1.06, 1, 0.91);
      wrap.castShadow = true;
      wrap.receiveShadow = true;

      const topCuff = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.044, 10, 22), cuffMat);
      topCuff.rotation.x = Math.PI / 2;
      topCuff.scale.set(1.06, 0.91, 1);
      topCuff.position.y = 0.48;

      // Cute folded overlap flap in front of the towel
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.055), towelMat);
      flap.position.set(0.06, 0.25, 0.245);
      flap.rotation.y = 0.14;

      towel.add(wrap, topCuff, flap);
      this.bodyGroup.add(towel);
      this.bathTowelGroup = towel;
    }
    this.bathTowelGroup.visible = true;

    if (!this.bathFoamHeadGroup) {
      const foam = new THREE.Group();
      const foamMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#e3f4ff',
        emissiveIntensity: 0.22,
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
      });
      const puffSpecs: Array<[number, number, number, number]> = [
        [0, 0.72, 0.02, 0.14],
        [-0.12, 0.69, 0.08, 0.105],
        [0.12, 0.7, 0.07, 0.11],
        [-0.06, 0.76, -0.06, 0.1],
        [0.08, 0.77, -0.04, 0.095],
        [0.0, 0.81, 0.04, 0.088],
        [-0.17, 0.64, 0.01, 0.078],
        [0.17, 0.65, 0.0, 0.08],
        [0.02, 0.67, 0.16, 0.074],
      ];
      this.bathFoamPuffs = [];
      puffSpecs.forEach(([x, y, z, r], i) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), foamMat);
        m.position.set(x, y, z);
        foam.add(m);
        this.bathFoamPuffs.push({ mesh: m, baseY: y, phase: i * 0.75, baseScale: 1 });
      });
      this.headGroup.add(foam);
      this.bathFoamHeadGroup = foam;
    }
    this.bathFoamHeadGroup.visible = true;
  }

  private ensureScreamBurst(): THREE.Group {
    if (this.screamBurstGroup) return this.screamBurstGroup;
    const burst = new THREE.Group();
    const pinkMat = new THREE.MeshStandardMaterial({
      color: '#ff9bb8',
      emissive: '#f4729a',
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const yellowMat = new THREE.MeshStandardMaterial({
      color: '#ffe07d',
      emissive: '#f6c244',
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });

    const specs: Array<{ x: number; y: number; rotZ: number; mat: THREE.Material }> = [
      { x: -0.46, y: 0.68, rotZ: 0.42, mat: pinkMat },
      { x: 0.46, y: 0.68, rotZ: -0.42, mat: yellowMat },
    ];
    this.screamMarks = [];
    specs.forEach((sp, i) => {
      const mark = new THREE.Group();
      const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.11, 6, 8), sp.mat);
      bar.position.y = 0.06;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), sp.mat);
      dot.position.y = -0.055;
      mark.add(bar, dot);
      mark.position.set(sp.x, sp.y, 0.06);
      mark.rotation.z = sp.rotZ;
      burst.add(mark);
      this.screamMarks.push({ group: mark, baseX: sp.x, baseY: sp.y, phase: i * 1.9 });
    });

    burst.visible = false;
    this.headGroup.add(burst);
    this.screamBurstGroup = burst;
    return burst;
  }

  private ensureWeirdFace(): THREE.Group {
    if (this.weirdFaceGroup) return this.weirdFaceGroup;
    const g = new THREE.Group();

    // 1. Delicate embroidered spiral eyes directly over the fur (transparent backdrop, plushie thread style!)
    const spCanvas = document.createElement('canvas');
    spCanvas.width = 128;
    spCanvas.height = 128;
    const sCtx = spCanvas.getContext('2d')!;
    sCtx.clearRect(0, 0, 128, 128);
    // Soft warm cocoa embroidered spiral thread matching the bunny's stitched features
    sCtx.strokeStyle = '#33221a';
    sCtx.lineWidth = 9;
    sCtx.lineCap = 'round';
    sCtx.beginPath();
    for (let a = 0; a < Math.PI * 4.5; a += 0.14) {
      const r = 5 + (a / (Math.PI * 4.5)) * 46;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      if (a === 0) sCtx.moveTo(x, y);
      else sCtx.lineTo(x, y);
    }
    sCtx.stroke();
    const spiralTex = new THREE.CanvasTexture(spCanvas);
    spiralTex.colorSpace = THREE.SRGBColorSpace;
    const spiralMat = new THREE.MeshBasicMaterial({
      map: spiralTex,
      transparent: true,
      depthWrite: false,
    });
    const spiralGeo = new THREE.CircleGeometry(0.052, 20);

    const spiralL = new THREE.Mesh(spiralGeo, spiralMat);
    spiralL.position.set(-0.155, 0.405, 0.332);
    spiralL.rotation.set(-0.14, -0.44, 0);
    const spiralR = new THREE.Mesh(spiralGeo, spiralMat);
    spiralR.position.set(0.155, 0.405, 0.332);
    spiralR.rotation.set(-0.14, 0.44, 0);
    g.add(spiralL, spiralR);
    this.weirdSpiralLeft = spiralL;
    this.weirdSpiralRight = spiralR;

    // 2. Adorable mismatched plushie bead eyes ('O_o' bewildered doll stare — same glossy black beads!)
    const googly = new THREE.Group();
    const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const bigBead = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 12), this.eyeMaterial);
    bigBead.position.set(-0.155, 0.412, 0.305);
    const bigShine = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), shineMat);
    bigShine.position.set(-0.012, 0.014, 0.036);
    bigBead.add(bigShine);

    const tinyBead = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), this.eyeMaterial);
    tinyBead.position.set(0.155, 0.396, 0.304);
    tinyBead.scale.set(1.15, 0.62, 0.9);
    const tinyShine = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 8), shineMat);
    tinyShine.position.set(-0.006, 0.008, 0.022);
    tinyBead.add(tinyShine);

    // One tiny tilted stitched eyebrow above the big eye for peak cute confusion!
    const raisedBrow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.006, 0.038, 4, 6),
      this.noseMaterial
    );
    raisedBrow.position.set(-0.152, 0.474, 0.296);
    raisedBrow.rotation.z = 0.26;
    googly.add(bigBead, tinyBead, raisedBrow);
    g.add(googly);
    this.weirdGooglyGroup = googly;
    this.weirdGooglyLeftEye = bigBead;
    this.weirdGooglyRightEye = tinyBead;

    // 3. Delicate stitched '> <' sour-cute plushie eyes (matching thread weight!)
    const chev = new THREE.Group();
    const barGeo = new THREE.CapsuleGeometry(0.0085, 0.036, 4, 8);
    const makeChev = (side: number) => {
      const cg = new THREE.Group();
      cg.position.set(side * 0.155, 0.405, 0.324);
      cg.rotation.y = side * 0.42;
      const topBar = new THREE.Mesh(barGeo, this.eyeMaterial);
      topBar.position.set(0, 0.014, 0);
      topBar.rotation.z = side > 0 ? 1.06 : -1.06;
      const botBar = new THREE.Mesh(barGeo, this.eyeMaterial);
      botBar.position.set(0, -0.014, 0);
      botBar.rotation.z = side > 0 ? -1.06 : 1.06;
      cg.add(topBar, botBar);
      return cg;
    };
    chev.add(makeChev(-1), makeChev(1));
    g.add(chev);
    this.weirdChevronGroup = chev;

    // 4. Cute stunned blank '· _ ·' plushie dot eyes (classic hilarious "what did I just eat..." stare!)
    const blank = new THREE.Group();
    const dotGeo = new THREE.SphereGeometry(0.018, 12, 10);
    const lidGeo = new THREE.CapsuleGeometry(0.006, 0.044, 4, 6);
    for (const side of [-1, 1]) {
      const dot = new THREE.Mesh(dotGeo, this.eyeMaterial);
      dot.position.set(side * 0.155, 0.398, 0.305);
      const lid = new THREE.Mesh(lidGeo, this.noseMaterial);
      lid.position.set(side * 0.155, 0.425, 0.308);
      lid.rotation.set(0, side * 0.36, Math.PI / 2 + side * 0.12);
      blank.add(dot, lid);
    }
    g.add(blank);
    this.weirdBlankGroup = blank;

    // 5. Delicate stitched wavy plushie mouth ('~w~' cute tiny embroidery wave!)
    const wavy = new THREE.Group();
    wavy.position.set(0, 0.154, 0.306);
    wavy.rotation.x = 0.48;
    const segGeo = new THREE.CapsuleGeometry(0.0065, 0.025, 4, 8);
    const segX = [-0.036, -0.012, 0.012, 0.036];
    segX.forEach((sx, i) => {
      const seg = new THREE.Mesh(segGeo, this.noseMaterial);
      seg.position.set(sx, i % 2 === 0 ? 0.005 : -0.005, 0);
      seg.rotation.z = i % 2 === 0 ? -0.9 : 0.9;
      wavy.add(seg);
    });
    g.add(wavy);
    this.weirdWavyMouthGroup = wavy;

    // 6. Tiny baby-pink plushie blep tongue peeking out cutely to the side!
    const tongueMat = new THREE.MeshStandardMaterial({ color: '#ff9eb6', roughness: 0.6 });
    const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.024, 6, 10), tongueMat);
    tongue.position.set(0.026, 0.132, 0.314);
    tongue.scale.set(1.0, 1.0, 0.52);
    tongue.rotation.set(0.38, 0.16, -0.35);
    g.add(tongue);
    this.weirdTongueMesh = tongue;

    // 7. Tiny cute sparkling aqua mouth-corner drool/sweat pearl (for stunned queasy face!)
    const droolMat = new THREE.MeshStandardMaterial({
      color: '#bceeff',
      emissive: '#7dd3fc',
      emissiveIntensity: 0.25,
      roughness: 0.18,
      transparent: true,
      opacity: 0.88,
    });
    const drool = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), droolMat);
    drool.scale.set(0.85, 1.35, 0.75);
    drool.position.set(0.038, 0.128, 0.312);
    g.add(drool);
    this.weirdDroolMesh = drool;

    // 8. Soft plush pastel cheek tint (same gentle size & warmth as normal rosy blush!)
    const sickBlush = new THREE.Group();
    const sickMat = new THREE.MeshStandardMaterial({
      color: '#b4dfb0',
      transparent: true,
      opacity: 0.54,
      roughness: 0.9,
    });
    const sGeo = new THREE.SphereGeometry(0.058, 12, 10);
    for (const side of [-1, 1]) {
      const patch = new THREE.Mesh(sGeo, sickMat);
      patch.position.set(side * 0.205, 0.315, 0.27);
      patch.scale.set(1.16, 0.74, 0.32);
      patch.rotation.y = side * 0.42;
      sickBlush.add(patch);
    }
    g.add(sickBlush);
    this.weirdSickBlushGroup = sickBlush;
    this.weirdSickBlushMat = sickMat;

    g.visible = false;
    this.headGroup.add(g);
    this.weirdFaceGroup = g;
    return g;
  }

  /** Shows or hides a cute retro handheld camera with flash (lazily built, used by 大B 2 號 for catwalk photography). */
  public setCameraVisible(visible: boolean): void {
    this.handheldCameraProp = visible;
    if (!visible) {
      this.handheldCameraFlashTimer = 0;
      if (this.handheldCameraGroup) this.handheldCameraGroup.visible = false;
      if (this.handheldCameraFlashLight) this.handheldCameraFlashLight.intensity = 0;
      return;
    }
    if (!this.handheldCameraGroup) {
      const cam = new THREE.Group();
      cam.position.set(0, 0.68, 0.46);

      const creamMat = new THREE.MeshStandardMaterial({
        color: '#fff6ec',
        roughness: 0.5,
        metalness: 0.08,
      });
      const pinkGripMat = new THREE.MeshStandardMaterial({
        color: '#e89aa8',
        roughness: 0.78,
        metalness: 0.05,
      });
      const metalMat = new THREE.MeshStandardMaterial({
        color: '#d8dde3',
        roughness: 0.32,
        metalness: 0.72,
      });
      const darkMetalMat = new THREE.MeshStandardMaterial({
        color: '#2b3038',
        roughness: 0.4,
        metalness: 0.58,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#e5be67',
        roughness: 0.3,
        metalness: 0.75,
      });
      const lensGlassMat = new THREE.MeshStandardMaterial({
        color: '#1b2b3d',
        roughness: 0.08,
        metalness: 0.88,
        emissive: '#1d3b5c',
        emissiveIntensity: 0.4,
      });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.16), creamMat);
      body.castShadow = true;
      cam.add(body);

      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.348, 0.125, 0.166), pinkGripMat);
      grip.position.y = -0.01;
      cam.add(grip);

      const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.344, 0.048, 0.164), metalMat);
      topPlate.position.y = 0.09;
      cam.add(topPlate);

      const viewfinder = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.12), metalMat);
      viewfinder.position.set(0, 0.13, -0.005);
      cam.add(viewfinder);

      const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.032, 10), goldMat);
      shutterBtn.position.set(-0.11, 0.125, 0.01);
      cam.add(shutterBtn);

      const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.09, 0.11, 16), darkMetalMat);
      lensBarrel.rotation.x = Math.PI / 2;
      lensBarrel.position.set(0, -0.005, 0.115);
      lensBarrel.castShadow = true;
      cam.add(lensBarrel);

      const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.024, 16), goldMat);
      lensRing.rotation.x = Math.PI / 2;
      lensRing.position.set(0, -0.005, 0.158);
      cam.add(lensRing);

      const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.066, 16), lensGlassMat);
      lensGlass.position.set(0, -0.005, 0.172);
      cam.add(lensGlass);

      const flashHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.065), darkMetalMat);
      flashHousing.position.set(0.105, 0.155, 0.01);
      cam.add(flashHousing);

      const flashBulbMat = new THREE.MeshStandardMaterial({
        color: '#fff9e6',
        emissive: '#fff4cc',
        emissiveIntensity: 0.35,
        roughness: 0.15,
      });
      const flashFace = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.052), flashBulbMat);
      flashFace.position.set(0.105, 0.155, 0.044);
      cam.add(flashFace);

      const flashLight = new THREE.PointLight('#fff6dd', 0, 12, 1.6);
      flashLight.position.set(0.105, 0.16, 0.24);
      cam.add(flashLight);

      this.bodyGroup.add(cam);
      this.handheldCameraGroup = cam;
      this.handheldCameraFlashMat = flashBulbMat;
      this.handheldCameraFlashLight = flashLight;
    }
    this.handheldCameraGroup.visible = true;
  }

  /** Fires a bright 3D flash burst from the handheld camera. */
  public triggerCameraFlash(): void {
    if (!this.handheldCameraProp) {
      this.setCameraVisible(true);
    }
    this.handheldCameraFlashTimer = 0.42;
    if (this.handheldCameraFlashLight) {
      this.handheldCameraFlashLight.intensity = 16.0;
    }
    if (this.handheldCameraFlashMat) {
      this.handheldCameraFlashMat.emissiveIntensity = 7.0;
    }
  }

  /** Shows or hides 聖誕兔's warm copper mulled wine pitcher with pouring ruby stream (lazily built). */
  public setMulledWinePitcherVisible(visible: boolean): void {
    this.mulledWinePitcherProp = visible;
    if (!visible) {
      if (this.mulledWinePitcherGroup) this.mulledWinePitcherGroup.visible = false;
      return;
    }
    if (!this.mulledWinePitcherGroup) {
      const pitcher = new THREE.Group();
      pitcher.position.set(-0.04, -0.52, 0.18);
      pitcher.rotation.set(Math.PI * 0.45, 0, 0.1);

      const copperMat = new THREE.MeshStandardMaterial({
        color: '#cf6f3e',
        roughness: 0.3,
        metalness: 0.55,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#ffcf5a',
        roughness: 0.3,
        metalness: 0.45,
      });
      const streamMat = new THREE.MeshStandardMaterial({
        color: '#9b1330',
        emissive: '#590819',
        emissiveIntensity: 0.6,
        roughness: 0.18,
        transparent: true,
        opacity: 0.9,
      });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.13, 0.25, 12), copperMat);
      body.castShadow = true;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.108, 0.04, 12), goldMat);
      lid.position.y = 0.14;
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), goldMat);
      knob.position.y = 0.175;
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.017, 6, 12), copperMat);
      handle.position.set(0, 0.01, -0.115);
      handle.rotation.y = Math.PI / 2;
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.15, 8), copperMat);
      spout.position.set(0, 0.06, 0.135);
      spout.rotation.x = 0.95;

      // Pouring ruby wine arc coming out of the spout
      const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.42, 8), streamMat);
      stream.position.set(0, -0.06, 0.245);
      stream.rotation.x = 0.24;
      this.mulledWineStreamMesh = stream;

      pitcher.add(body, lid, knob, handle, spout, stream);
      this.rightArmPivot.add(pitcher);
      this.mulledWinePitcherGroup = pitcher;
    }
    this.mulledWinePitcherGroup.visible = true;
  }

  /** Shows or hides a cute 3D bamboo fishing rod with line, floating bobber & underwater bait (lazily built). */
  public setFishingRodVisible(visible: boolean): void {
    if (!visible) {
      if (this.fishingRodGroup) this.fishingRodGroup.visible = false;
      if (this.caughtFishGroup) this.caughtFishGroup.visible = false;
      this.fishingLineLength = 0;
      return;
    }
    if (!this.fishingRodGroup) {
      const scale = this.visualRoot.scale.y || 1;
      const invScale = 1 / scale;

      const group = new THREE.Group();
      group.position.set(0.09, -0.5, 0.08);
      group.rotation.set(Math.PI * 0.62, 0, -0.06);

      const handleMat = new THREE.MeshStandardMaterial({ color: '#8d5b34', roughness: 0.85 });
      const rodMat = new THREE.MeshStandardMaterial({ color: '#d4a36a', roughness: 0.72 });
      const reelMat = new THREE.MeshStandardMaterial({ color: '#d8e0e8', metalness: 0.55, roughness: 0.35 });
      const lineMat = new THREE.MeshBasicMaterial({ color: '#f0f7ff', transparent: true, opacity: 0.82 });

      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.34, 8), handleMat);
      grip.position.y = 0.12;
      grip.castShadow = true;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.024, 1.95, 8), rodMat);
      pole.position.y = 1.24;
      pole.castShadow = true;

      const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.055, 10), reelMat);
      reel.rotation.z = Math.PI / 2;
      reel.position.set(0, 0.32, 0.05);

      // Fishing line, surface bobber & underwater bait hanging straight down from the rod tip in world space
      const bobberGroup = new THREE.Group();
      bobberGroup.position.set(0, 2.2, 0);

      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4), lineMat);
      line.position.y = -0.5;

      // Red-and-white bobber floating on the water surface
      const floatGroup = new THREE.Group();
      floatGroup.scale.setScalar(invScale);
      const bobTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#ff5247', roughness: 0.4 })
      );
      const bobBot = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45 })
      );
      const bobStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.055, 6),
        new THREE.MeshStandardMaterial({ color: '#ff5247', roughness: 0.45 })
      );
      bobStem.position.y = 0.06;
      floatGroup.add(bobTop, bobBot, bobStem);

      // Submerged leader line descending below the water surface to the hook & bait
      const submergedLine = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 1, 4), lineMat);
      submergedLine.position.y = -1.1;

      // Hook & warm-colored bait morsel hanging underwater below the bobber
      const baitGroup = new THREE.Group();
      baitGroup.scale.setScalar(invScale);
      const hookMat = new THREE.MeshStandardMaterial({ color: '#4c5664', metalness: 0.75, roughness: 0.3 });
      const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0055, 6, 10, Math.PI * 1.25), hookMat);
      hookCurve.rotation.z = Math.PI * 0.85;
      hookCurve.position.y = -0.02;

      const baitMat = new THREE.MeshStandardMaterial({
        color: '#ff9a52',
        emissive: '#ff7b29',
        emissiveIntensity: 0.22,
        roughness: 0.65,
      });
      const baitMain = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), baitMat);
      baitMain.scale.set(0.95, 1.15, 0.9);
      baitMain.position.set(0.008, -0.038, 0);
      const baitTip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), baitMat);
      baitTip.position.set(-0.022, -0.052, 0.012);
      baitGroup.add(hookCurve, baitMain, baitTip);

      // Cute tiny plush fish hanging from the hook when caught!
      const fishGroup = new THREE.Group();
      fishGroup.position.set(0, -1.2, 0);
      const fishMat = new THREE.MeshStandardMaterial({ color: '#ff9e44', roughness: 0.45 });
      const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), fishMat);
      fishBody.scale.set(0.75, 1.35, 0.95);
      const fishTail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.14, 6), fishMat);
      fishTail.position.y = -0.17;
      fishTail.scale.set(0.55, 1, 1);
      fishGroup.add(fishBody, fishTail);
      fishGroup.visible = false;

      bobberGroup.add(line, floatGroup, submergedLine, baitGroup, fishGroup);
      group.add(grip, pole, reel, bobberGroup);
      this.rightArmPivot.add(group);
      this.fishingRodGroup = group;
      this.fishingBobberGroup = bobberGroup;
      this.fishingLineMesh = line;
      this.fishingFloatGroup = floatGroup;
      this.fishingSubmergedLineMesh = submergedLine;
      this.fishingBaitGroup = baitGroup;
      this.caughtFishGroup = fishGroup;
      this.caughtFishMat = fishMat;
    }
    this.fishingRodGroup.visible = true;
    this.fishingLineLength = 0;
  }

  /** Returns the current world position of the fishing bobber on the water, or null if not fishing. */
  public getFishingBobberWorldPosition(out = new THREE.Vector3()): THREE.Vector3 | null {
    if (!this.fishingRodGroup || !this.fishingRodGroup.visible || !this.fishingFloatGroup) {
      return null;
    }
    this.root.updateMatrixWorld(true);
    return this.fishingFloatGroup.getWorldPosition(out);
  }

  /** Shows a cute dangling caught fish on the fishing line, or hides it when `color` is null. */
  public setCaughtFishColor(color: string | null): void {
    if (!this.caughtFishGroup || !this.caughtFishMat) return;
    if (!color) {
      this.caughtFishGroup.visible = false;
      return;
    }
    this.caughtFishMat.color.set(color);
    this.caughtFishGroup.visible = true;
  }

  /** Shows or hides a 3D handheld food item held up by the bunny's paws while munching. */
  public setEatingSnack(itemId: string | null, fishColor?: string | null): void {
    if (!itemId) {
      this.currentEatingSnackId = null;
      if (this.eatingSnackGroup) {
        this.eatingSnackGroup.visible = false;
      }
      return;
    }
    if (!this.eatingSnackGroup) {
      this.eatingSnackGroup = new THREE.Group();
      this.eatingSnackGroup.position.set(0, 0.72, 0.44);
      this.bodyGroup.add(this.eatingSnackGroup);
    }
    const snackKey = `${itemId}:${fishColor ?? ''}`;
    if (this.currentEatingSnackId !== snackKey) {
      this.currentEatingSnackId = snackKey;
      while (this.eatingSnackGroup.children.length > 0) {
        this.eatingSnackGroup.remove(this.eatingSnackGroup.children[0]);
      }

      if (itemId === 'food_bbq_fish' || itemId === 'food_fish_pond') {
        const isGrilled = itemId === 'food_bbq_fish';
        const baseColor = isGrilled ? '#d17c2a' : (fishColor ?? '#ff9a3c');
        this.eatingCrumbColor.set(isGrilled ? '#d98c3b' : '#ffb86c');
        const fishMat = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: isGrilled ? 0.72 : 0.42,
        });
        const fish = new THREE.Group();
        fish.rotation.z = Math.PI / 2;
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), fishMat);
        body.scale.set(0.6, 1.45, 0.94);
        body.castShadow = true;
        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 6), fishMat);
        tail.position.y = -0.18;
        tail.scale.set(0.45, 1, 1);
        const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.07), fishMat);
        dorsal.position.set(0, 0.01, 0.09);
        const eyeGeo = new THREE.SphereGeometry(0.016, 8, 8);
        const eyeL = new THREE.Mesh(eyeGeo, this.eyeMaterial);
        eyeL.position.set(-0.052, 0.085, 0.04);
        const eyeR = new THREE.Mesh(eyeGeo, this.eyeMaterial);
        eyeR.position.set(0.052, 0.085, 0.04);
        fish.add(body, tail, dorsal, eyeL, eyeR);
        if (isGrilled) {
          const searMat = new THREE.MeshStandardMaterial({ color: '#3b1e0c', roughness: 0.9 });
          for (const yOff of [-0.05, 0.0, 0.05]) {
            const sear = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.016, 0.13), searMat);
            sear.position.set(0, yOff, 0.004);
            sear.rotation.x = 0.24;
            fish.add(sear);
          }
        }
        this.eatingSnackGroup.add(fish);
      } else if (itemId === 'food_bbq_marshmallow') {
        this.eatingCrumbColor.set('#fff5e6');
        const m = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.085, 0.15, 14),
          new THREE.MeshStandardMaterial({ color: '#fff3e2', roughness: 0.72 })
        );
        m.rotation.z = Math.PI / 2;
        m.castShadow = true;
        this.eatingSnackGroup.add(m);
      } else if (itemId === 'food_bbq_sausage') {
        this.eatingCrumbColor.set('#d4694a');
        const s = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.06, 0.18, 8, 12),
          new THREE.MeshStandardMaterial({ color: '#c44d38', roughness: 0.45 })
        );
        s.rotation.z = Math.PI / 2;
        s.castShadow = true;
        this.eatingSnackGroup.add(s);
      } else if (itemId === 'food_bbq_corn') {
        this.eatingCrumbColor.set('#ffe066');
        const c = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.072, 0.2, 8, 12),
          new THREE.MeshStandardMaterial({ color: '#f5cc45', roughness: 0.6 })
        );
        c.rotation.z = Math.PI / 2;
        c.castShadow = true;
        this.eatingSnackGroup.add(c);
      } else if (itemId === 'food_bbq_carrot') {
        this.eatingCrumbColor.set('#ff9b42');
        const carrotGroup = new THREE.Group();
        carrotGroup.rotation.z = Math.PI / 2;
        const c = new THREE.Mesh(
          new THREE.ConeGeometry(0.068, 0.25, 10),
          new THREE.MeshStandardMaterial({ color: '#f28533', roughness: 0.65 })
        );
        c.rotation.x = Math.PI;
        c.castShadow = true;
        const leafMat = new THREE.MeshStandardMaterial({ color: '#58a84b', roughness: 0.78 });
        for (const a of [-0.45, 0, 0.45]) {
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 6), leafMat);
          leaf.position.set(Math.sin(a) * 0.028, 0.145, 0);
          leaf.rotation.z = -a * 0.9;
          carrotGroup.add(leaf);
        }
        carrotGroup.add(c);
        this.eatingSnackGroup.add(carrotGroup);
      } else if (itemId === 'food_bbq_sweetPotato') {
        this.eatingCrumbColor.set('#f5c74c');
        const spGroup = new THREE.Group();
        const outer = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 12, 10),
          new THREE.MeshStandardMaterial({ color: '#8f4758', roughness: 0.84 })
        );
        outer.scale.set(1.32, 0.85, 0.85);
        outer.castShadow = true;
        const inner = new THREE.Mesh(
          new THREE.SphereGeometry(0.072, 10, 8),
          new THREE.MeshStandardMaterial({ color: '#f5c74c', roughness: 0.7 })
        );
        inner.position.set(0.05, 0.02, 0.03);
        spGroup.add(outer, inner);
        this.eatingSnackGroup.add(spGroup);
      } else {
        this.eatingCrumbColor.set('#f4c678');
        const treat = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.045, 14),
          new THREE.MeshStandardMaterial({ color: '#e5a85c', roughness: 0.75 })
        );
        treat.rotation.x = Math.PI / 2;
        treat.castShadow = true;
        this.eatingSnackGroup.add(treat);
      }
    }
    this.eatingSnackGroup.scale.setScalar(1);
    this.eatingSnackGroup.visible = true;
  }

  private ensureEatingCrumbs(): void {
    if (this.eatingCrumbsGroup) return;
    const group = new THREE.Group();
    group.position.set(0, 0.145, 0.335);
    const crumbGeo = new THREE.BoxGeometry(0.026, 0.022, 0.024);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: this.eatingCrumbColor,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(crumbGeo, mat);
      group.add(mesh);
      const spread = (i - 2.5) * 0.055;
      this.eatingCrumbs.push({
        mesh,
        mat,
        phase: i / 6,
        vx: spread + (i % 2 === 0 ? 0.02 : -0.02),
        vy: 0.065 + (i % 3) * 0.028,
        vz: 0.09 + (i % 2) * 0.045,
        baseScale: 0.75 + (i % 3) * 0.28,
      });
    }
    group.visible = false;
    this.headGroup.add(group);
    this.eatingCrumbsGroup = group;
  }

  /** Shows or hides a freshly caught 3D fish held in the right paw while walking from the pond to the BBQ pit. */
  public setCarriedFishColor(color: string | null): void {
    if (!color) {
      this.carriedFishVisible = false;
      if (this.carriedFishGroup) this.carriedFishGroup.visible = false;
      return;
    }
    if (!this.carriedFishGroup) {
      const carryGroup = new THREE.Group();
      carryGroup.position.set(0.08, -0.52, 0.12);
      carryGroup.rotation.set(Math.PI * 0.42, 0.12, 0);

      const stickMat = new THREE.MeshStandardMaterial({ color: '#c49664', roughness: 0.85 });
      const carryStick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.014, 0.42, 6), stickMat);
      carryStick.position.y = 0.16;
      carryStick.castShadow = true;

      const fishMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42 });
      const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), fishMat);
      fishBody.position.set(0, 0.34, 0.02);
      fishBody.scale.set(0.62, 1.42, 0.96);
      fishBody.castShadow = true;

      const fishTail = new THREE.Mesh(new THREE.ConeGeometry(0.092, 0.14, 6), fishMat);
      fishTail.position.set(0, 0.16, 0.02);
      fishTail.scale.set(0.46, 1, 1);
      fishTail.castShadow = true;

      const dorsalFin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.068), fishMat);
      dorsalFin.position.set(0, 0.35, 0.11);
      dorsalFin.rotation.x = -0.25;

      const eyeGeo = new THREE.SphereGeometry(0.017, 8, 8);
      const eyeL = new THREE.Mesh(eyeGeo, this.eyeMaterial);
      eyeL.position.set(-0.056, 0.42, 0.06);
      const eyeR = new THREE.Mesh(eyeGeo, this.eyeMaterial);
      eyeR.position.set(0.056, 0.42, 0.06);

      carryGroup.add(carryStick, fishBody, fishTail, dorsalFin, eyeL, eyeR);
      this.rightArmPivot.add(carryGroup);
      this.carriedFishGroup = carryGroup;
      this.carriedFishMat = fishMat;
    }
    if (this.carriedFishMat) {
      this.carriedFishMat.color.set(color);
    }
    this.carriedFishGroup.visible = true;
    this.carriedFishVisible = true;
  }

  /** Updates how crispy & golden-brown the skewered fish looks as it grills over the campfire (0 = raw, 1 = grilled). */
  public setRoastDoneness(doneness: number): void {
    const d = THREE.MathUtils.clamp(doneness, 0, 1);
    if (this.skewerFishBodyMat) {
      this.skewerFishBodyMat.color
        .copy(this.skewerFishBaseColor)
        .lerp(new THREE.Color('#cf7828'), d * 0.74);
      this.skewerFishBodyMat.roughness = THREE.MathUtils.lerp(0.42, 0.72, d);
    }
    const markOpacity = Math.max(0, (d - 0.22) / 0.78) * 0.78;
    for (const markMat of this.skewerFishGrillMarks) {
      markMat.opacity = markOpacity;
    }
  }

  /** Shows or hides the 3D BBQ roasting skewer with the selected food on the tip. */
  public setRoastingFood(food: BbqFoodId | null, fishColor?: string | null): void {
    const normalizedFishColor = food === 'fish' ? (fishColor ?? '#ff9a3c') : null;
    if (food === this.currentSkewerFood && normalizedFishColor === this.currentSkewerFishColor) {
      return;
    }
    this.currentSkewerFood = food;
    this.currentSkewerFishColor = normalizedFishColor;
    this.skewerFishBodyMat = null;
    this.skewerFishGrillMarks = [];
    this.skewerGroup.visible = food !== null;
    this.skewerGroup.position.set(0.11, -0.52, 0.05);
    this.skewerGroup.rotation.set(Math.PI * 0.44, 0, 0);
    this.skewerFoodSlot.scale.setScalar(1);

    if (food === 'marshmallow') this.eatingCrumbColor.set('#fff5e6');
    else if (food === 'sausage') this.eatingCrumbColor.set('#d4694a');
    else if (food === 'corn') this.eatingCrumbColor.set('#ffe066');
    else if (food === 'carrot') this.eatingCrumbColor.set('#ff9b42');
    else if (food === 'sweetPotato') this.eatingCrumbColor.set('#f5c74c');
    else if (food === 'fish') this.eatingCrumbColor.set('#d98c3b');

    while (this.skewerFoodSlot.children.length > 0) {
      this.skewerFoodSlot.remove(this.skewerFoodSlot.children[0]);
    }
    if (!food) return;

    if (food === 'marshmallow') {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.072, 0.14, 12),
        new THREE.MeshStandardMaterial({ color: '#fff6eb', roughness: 0.72 })
      );
      m.castShadow = true;
      this.skewerFoodSlot.add(m);
    } else if (food === 'sausage') {
      const s = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.055, 0.16, 8, 12),
        new THREE.MeshStandardMaterial({ color: '#c44d38', roughness: 0.45 })
      );
      s.castShadow = true;
      this.skewerFoodSlot.add(s);
    } else if (food === 'corn') {
      const c = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.068, 0.18, 8, 12),
        new THREE.MeshStandardMaterial({ color: '#f5cc45', roughness: 0.62 })
      );
      c.castShadow = true;
      this.skewerFoodSlot.add(c);
    } else if (food === 'carrot') {
      const c = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.24, 10),
        new THREE.MeshStandardMaterial({ color: '#f28533', roughness: 0.68 })
      );
      c.rotation.x = Math.PI;
      c.castShadow = true;
      this.skewerFoodSlot.add(c);
    } else if (food === 'sweetPotato') {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#8f4758', roughness: 0.84 })
      );
      p.scale.set(0.85, 1.35, 0.85);
      p.castShadow = true;
      this.skewerFoodSlot.add(p);
    } else if (food === 'fish') {
      const baseColor = normalizedFishColor ?? '#ff9a3c';
      this.skewerFishBaseColor.set(baseColor);
      const fishMat = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.42 });
      this.skewerFishBodyMat = fishMat;

      const fishGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), fishMat);
      body.scale.set(0.6, 1.48, 0.96);
      body.castShadow = true;

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.145, 6), fishMat);
      tail.position.y = -0.185;
      tail.scale.set(0.44, 1, 1);
      tail.castShadow = true;

      const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.075), fishMat);
      dorsal.position.set(0, 0.01, 0.095);
      dorsal.rotation.x = -0.22;

      const eyeGeo = new THREE.SphereGeometry(0.017, 8, 8);
      const eyeL = new THREE.Mesh(eyeGeo, this.eyeMaterial);
      eyeL.position.set(-0.055, 0.088, 0.04);
      const eyeR = new THREE.Mesh(eyeGeo, this.eyeMaterial);
      eyeR.position.set(0.055, 0.088, 0.04);

      fishGroup.add(body, tail, dorsal, eyeL, eyeR);

      // Subtle charcoal grill sear marks that fade in as the fish cooks!
      for (const yOff of [-0.055, 0.0, 0.055]) {
        const searMat = new THREE.MeshStandardMaterial({
          color: '#3b1e0c',
          roughness: 0.9,
          transparent: true,
          opacity: 0,
        });
        const sear = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.016, 0.135), searMat);
        sear.position.set(0, yOff, 0.004);
        sear.rotation.x = 0.24;
        fishGroup.add(sear);
        this.skewerFishGrillMarks.push(searMat);
      }

      this.skewerFoodSlot.add(fishGroup);
    }
  }

  public updateAnimation(input: RabbitAnimationInput): void {
    const {
      dt,
      elapsed,
      speed,
      maxSpeed,
      verticalVelocity,
      isGrounded,
      justLanded,
      interaction = 'none',
      roasting = false,
      driving = false,
      biking = false,
      sleeping = false,
      helicopter = false,
      supermanFly = false,
      kungfu = 'none',
      laisee = false,
      pushing = false,
      knockedDown = false,
      sliding = false,
      sitting = false,
      rowingPull,
      rowingBoost = 0,
      thorStrike = false,
      repairing = false,
      fishing = false,
      fishingBite = false,
      fishingReeling = false,
      feedingDuck = false,
      birdPecked = false,
      dizzy = 0,
      carrying = false,
      holdingNose = false,
      noseFlick = false,
      tidying = false,
      sneaking = false,
      tripping = false,
      smoking = false,
      drinkingMulledWine = false,
      pouringMulledWine = false,
      catwalk = 'none',
      takingPhoto = false,
      champagneMode = 'none',
      champagnePourTarget,
      eating = false,
      eatProgress = 0,
      cooking = false,
      proposing = false,
      typing = false,
      weirdFace = 'none',
      bathing = false,
      screaming = false,
      waving = false,
      rockGuitar = false,
      fireworkAction = 'none',
      walkTreat = null,
      walkTreatProgress = 0,
      iceCreamSplatted = false,
    } = input;
    const moveFactor = THREE.MathUtils.clamp(speed / Math.max(maxSpeed, 0.01), 0, 3.5);
    const sprintBoost = THREE.MathUtils.clamp((moveFactor - 1.15) / 1.5, 0, 1);
    const isMoving = speed > 0.15;

    // Advance walk / turbo-sprint cycle
    if (isMoving && isGrounded) {
      this.walkPhase += dt * (7.5 + Math.min(moveFactor, 1.5) * 5.5 + sprintBoost * 12.0);
    } else if (!isGrounded) {
      // Gentle airtime anticipation
      this.walkPhase += dt * 2.5;
    }

    // Trigger landing squash & ear spring impulse
    if (justLanded) {
      this.squashTimer = 0.22;
      this.earVelocity -= 6.5;
    }

    // Spring-damper for ear bounce (ears sweep dramatically back when sprinting!)
    const targetEarPitch =
      interaction === 'fight'
        ? -0.25 + Math.sin(elapsed * 22 + this.idleOffset) * 0.22
        : isGrounded
          ? -Math.min(moveFactor, 1.2) * 0.16 - sprintBoost * 0.68
          : THREE.MathUtils.clamp(-verticalVelocity * 0.09, -0.55, 0.45);
    const springK = 36;
    const damping = 6.2;
    const accel = (targetEarPitch - this.earBounce) * springK - this.earVelocity * damping;
    this.earVelocity += accel * dt;
    this.earBounce += this.earVelocity * dt;

    // Gentle idle breathing
    const breath = Math.sin(elapsed * 2.3 + this.idleOffset);
    const stride = isGrounded && isMoving ? Math.sin(this.walkPhase) : 0;
    const bounce = isGrounded && isMoving ? Math.abs(Math.cos(this.walkPhase)) : 0;

    // Limb targets (big exaggerated arms, legs, bounce & forward lean when sprinting!)
    let leftLegTarget = isGrounded
      ? stride * (0.58 * Math.min(moveFactor, 1.15) + sprintBoost * 0.78)
      : THREE.MathUtils.clamp(-verticalVelocity * 0.06, -0.35, 0.35);
    let rightLegTarget = -leftLegTarget;
    let leftLegY = 0;
    let rightLegY = 0;
    let leftLegZ = 0;
    let rightLegZ = 0;

    if (sleeping) {
      this.sleepTimer += dt;
    } else {
      this.sleepTimer = 0;
    }
    const isRubbingFeet = sleeping && this.sleepTimer > 0.45 && this.sleepTimer < 4.5;

    let leftArmX = isGrounded
      ? -stride * (0.48 * Math.min(moveFactor, 1.15) + sprintBoost * 0.92)
      : -0.35;
    let rightArmX = -leftArmX;
    let leftArmZ = -(
      isGrounded
        ? 0.18 + Math.min(moveFactor, 1.4) * 0.08 + sprintBoost * 0.26
        : 0.42
    );
    let rightArmZ = -leftArmZ;

    let bodyPitch = isGrounded
      ? Math.min(moveFactor, 1.2) * 0.1 + sprintBoost * 0.36
      : -verticalVelocity * 0.025;
    let bodyRoll =
      isGrounded && isMoving
        ? Math.cos(this.walkPhase) * (0.055 * Math.min(moveFactor, 1) + sprintBoost * 0.11)
        : 0;
    let headRoll = breath * 0.03 + (isMoving ? -bodyRoll * 0.65 : 0);
    let headPitch = isGrounded ? breath * 0.02 - sprintBoost * 0.14 : -verticalVelocity * 0.02;
    let headYaw = 0;

    // Activity props temporarily override equipped held items
    const busyWithOtherProp =
      thorStrike ||
      knockedDown ||
      laisee ||
      sleeping ||
      sliding ||
      sitting ||
      biking ||
      driving ||
      roasting ||
      fishing ||
      feedingDuck ||
      birdPecked ||
      carrying ||
      holdingNose ||
      noseFlick ||
      tidying ||
      sneaking ||
      tripping ||
      smoking ||
      drinkingMulledWine ||
      pouringMulledWine ||
      repairing ||
      takingPhoto ||
      champagneMode !== 'none' ||
      this.handheldCameraProp ||
      this.carriedFishVisible ||
      eating ||
      bathing ||
      screaming ||
      fireworkAction !== 'none' ||
      walkTreat !== null ||
      this.walkTreatKind !== null ||
      (this.eatingSnackGroup !== null && this.eatingSnackGroup.visible);

    this.laiseeMesh.visible = laisee || (!busyWithOtherProp && this.equippedHandId === 'hand_laisee');

    const isNightBurglar = this.config.id === 'bluebell' && this.nightMode;
    const canShowBandana =
      (this.equippedNeckFaceId === 'face_bandana' || this.bandanaForced || isNightBurglar) &&
      !sleeping;
    const isHoldingSaber =
      !busyWithOtherProp && this.equippedHandId === 'hand_lightsaber' && this.lightsaberGroup !== null;
    const isNightStallSneak = this.nightMode && sneaking && this.bandanaForced && !carrying;
    const isHoldingFlashlight =
      this.flashlightGroup !== null &&
      ((this.nightMode && !busyWithOtherProp && this.equippedHandId === 'hand_flashlight') ||
        isNightStallSneak);
    const isSneakingWithFlashlight = isHoldingFlashlight;
    const isHoldingCustomHandProp =
      !busyWithOtherProp &&
      (this.equippedHandId === 'hand_carrot_wand' || this.equippedHandId === 'hand_wrench');
    const isDefaultPose =
      !busyWithOtherProp &&
      !pushing &&
      kungfu === 'none' &&
      !helicopter &&
      !supermanFly &&
      interaction === 'none' &&
      catwalk === 'none';

    if (this.wrenchGroup && !repairing) {
      this.wrenchGroup.visible = !busyWithOtherProp && this.equippedHandId === 'hand_wrench';
    }
    this.equippedHandSlot.visible = !busyWithOtherProp && this.equippedHandSlot.children.length > 0;

    if (this.lightsaberGroup && this.lightsaberBladeGroup) {
      const targetExtend = isHoldingSaber ? 1 : 0;
      this.lightsaberExtend = THREE.MathUtils.lerp(
        this.lightsaberExtend,
        targetExtend,
        1 - Math.exp(-10 * dt)
      );
      const showSaber = this.lightsaberExtend > 0.01 || isHoldingSaber;
      this.lightsaberGroup.visible = showSaber;
      if (showSaber) {
        const nightBoost = this.nightMode ? 1.25 : 0.78;
        this.lightsaberBladeGroup.scale.set(1, Math.max(0.001, this.lightsaberExtend), 1);
        const hum = 0.92 + Math.sin(elapsed * 42) * 0.05 + Math.sin(elapsed * 17) * 0.03;
        if (this.lightsaberGlowMat) {
          this.lightsaberGlowMat.opacity = Math.min(1, 0.58 * nightBoost * hum * this.lightsaberExtend);
        }
        if (this.lightsaberOuterGlowMat) {
          this.lightsaberOuterGlowMat.opacity = Math.min(1, 0.24 * nightBoost * hum * this.lightsaberExtend);
        }
        if (this.lightsaberLight) {
          this.lightsaberLight.intensity = (this.nightMode ? 2.8 : 1.0) * hum * this.lightsaberExtend;
        }
      } else if (this.lightsaberLight) {
        this.lightsaberLight.intensity = 0;
      }
    }

    if (this.bandanaGroup) {
      this.bandanaGroup.visible = canShowBandana;
    }

    if (this.flashlightGroup) {
      this.flashlightGroup.visible = isHoldingFlashlight;
      if (isHoldingFlashlight) {
        const flicker = 0.95 + Math.sin(elapsed * 11.3) * 0.03;
        if (this.flashlightBeamOuterMat) this.flashlightBeamOuterMat.opacity = 0.14 * flicker;
        if (this.flashlightBeamInnerMat) this.flashlightBeamInnerMat.opacity = 0.12 * flicker;
        if (this.flashlightLight) this.flashlightLight.intensity = 2.2 * flicker;
      } else if (this.flashlightLight) {
        this.flashlightLight.intensity = 0;
      }
    }

    if (this.handheldCameraGroup) {
      this.handheldCameraGroup.visible = this.handheldCameraProp;
      if (this.handheldCameraProp) {
        if (this.handheldCameraFlashTimer > 0) {
          this.handheldCameraFlashTimer = Math.max(0, this.handheldCameraFlashTimer - dt);
        }
        const flashT = this.handheldCameraFlashTimer / 0.34;
        const burst = flashT * flashT;
        if (this.handheldCameraFlashLight) {
          this.handheldCameraFlashLight.intensity = burst * 11.5;
        }
        if (this.handheldCameraFlashMat) {
          this.handheldCameraFlashMat.emissiveIntensity = 0.35 + burst * 6.0;
        }
        const targetCamY = takingPhoto ? 0.69 : 0.46;
        const targetCamZ = (takingPhoto ? 0.47 : 0.36) - burst * 0.045;
        this.handheldCameraGroup.position.y = THREE.MathUtils.lerp(
          this.handheldCameraGroup.position.y,
          targetCamY,
          1 - Math.exp(-12 * dt)
        );
        this.handheldCameraGroup.position.z = THREE.MathUtils.lerp(
          this.handheldCameraGroup.position.z,
          targetCamZ,
          1 - Math.exp(-16 * dt)
        );
      } else if (this.handheldCameraFlashLight) {
        this.handheldCameraFlashLight.intensity = 0;
      }
    }

    if (screaming) {
      // Panicked bathroom scream! Arms frantically covering chest / waving intruder away, splashing & shivering!
      const panic = Math.sin(elapsed * 28 + this.idleOffset);
      const flail = Math.cos(elapsed * 22 + this.idleOffset);
      if (sitting) {
        leftLegTarget = -1.42;
        rightLegTarget = -1.42;
      }
      leftArmX = -1.78 + panic * 0.45;
      rightArmX = -1.78 - panic * 0.45;
      leftArmZ = 0.55 + Math.abs(flail) * 0.28;
      rightArmZ = -0.55 - Math.abs(flail) * 0.28;
      bodyPitch = -0.14 + Math.abs(panic) * 0.08;
      bodyRoll = panic * 0.14;
      headRoll = -panic * 0.16;
      headPitch = -0.14 + flail * 0.06;
    } else if (bathing) {
      // Relaxed happy soapy shower/bath pose: scrubbing ears/tummy with bubbly paws!
      const scrub = Math.sin(elapsed * 7.5 + this.idleOffset);
      if (sitting) {
        leftLegTarget = -1.46;
        rightLegTarget = -1.46;
      }
      leftArmX = -1.35 + scrub * 0.24;
      rightArmX = -1.55 - scrub * 0.28;
      leftArmZ = 0.28;
      rightArmZ = -0.28;
      bodyPitch = 0.04;
      bodyRoll = Math.sin(elapsed * 2.8 + this.idleOffset) * 0.06;
      headRoll = Math.sin(elapsed * 3.4 + this.idleOffset) * 0.1;
    } else if (thorStrike) {
      // Heroic Thor lightning power-up pose: arms raised high to the sky + electric tremble!
      const zap = Math.sin(elapsed * 52) * 0.12;
      leftArmX = -2.65 + zap;
      rightArmX = -2.65 - zap;
      leftArmZ = -0.35;
      rightArmZ = 0.35;
      leftLegTarget = -0.15;
      rightLegTarget = 0.15;
      bodyPitch = -0.12;
      bodyRoll = zap * 0.6;
      headRoll = -zap;
      headPitch = -0.22;
    } else if (knockedDown) {
      // Dramatic plushie tumble flat on the ground, paws & legs flailing helplessly!
      const flail = Math.sin(elapsed * 18 + this.idleOffset);
      leftArmX = -0.9 + flail * 0.65;
      rightArmX = -0.9 - flail * 0.65;
      leftArmZ = -0.75;
      rightArmZ = 0.75;
      leftLegTarget = flail * 0.55;
      rightLegTarget = -flail * 0.55;
      bodyPitch = 0;
      bodyRoll = flail * 0.1;
      headRoll = flail * 0.16;
    } else if (pushing) {
      // Mischievous double-paw shove / poke forward!
      const poke = Math.sin(elapsed * 22);
      leftArmX = -1.62 + poke * 0.24;
      rightArmX = -1.62 - poke * 0.24;
      leftArmZ = -0.15;
      rightArmZ = 0.15;
      bodyPitch = 0.24;
      bodyRoll = poke * 0.06;
      leftLegTarget = -0.12;
      rightLegTarget = 0.12;
    } else if (laisee) {
      // Eagerly reaching both paws out to ask for or count 人情利是!
      if (sitting) {
        leftLegTarget = -1.46;
        rightLegTarget = -1.46;
      }
      const bob = Math.sin(elapsed * 7.5) * 0.14;
      leftArmX = -1.35 + bob;
      rightArmX = -1.35 - bob;
      leftArmZ = 0.22;
      rightArmZ = -0.22;
      bodyPitch = 0.12;
      headRoll = Math.sin(elapsed * 4.5) * 0.14;
    } else if (kungfu === 'stance') {
      // Classic Wong Fei-hung martial arts guard stance!
      leftArmX = -1.78;
      leftArmZ = -0.25;
      rightArmX = -0.45;
      rightArmZ = 0.72;
      leftLegTarget = -0.32;
      rightLegTarget = 0.28;
      bodyPitch = 0.08;
      bodyRoll = -0.14;
      headRoll = 0.1;
    } else if (kungfu === 'flyingKick') {
      // Iconic Shadowless Flying Kick (佛山無影腳)!
      const rapidKick = Math.sin(elapsed * 26);
      leftLegTarget = rapidKick > 0 ? -1.68 : -0.35;
      rightLegTarget = rapidKick > 0 ? -0.35 : -1.68;
      leftArmX = -0.9;
      rightArmX = 0.55;
      leftArmZ = -0.85;
      rightArmZ = 0.85;
      bodyPitch = -0.34;
      bodyRoll = rapidKick * 0.18;
      headRoll = -rapidKick * 0.1;
    } else if (kungfu === 'punch') {
      // Wing Chun / boxing wooden dummy rapid straight punches (連環直拳)!
      const combo = Math.sin(elapsed * 20 + this.idleOffset);
      leftArmX = -1.68 + combo * 0.62;
      rightArmX = -1.68 - combo * 0.62;
      leftArmZ = 0.16 - Math.max(0, combo) * 0.24;
      rightArmZ = -0.16 + Math.max(0, -combo) * 0.24;
      leftLegTarget = -0.26;
      rightLegTarget = 0.26;
      bodyPitch = 0.16;
      bodyRoll = combo * 0.16;
      headRoll = -combo * 0.08;
    } else if (kungfu === 'kick') {
      // Snappy alternating martial arts wooden dummy kicks (連環踢腿)!
      const kickCycle = Math.sin(elapsed * 14 + this.idleOffset);
      const kickPhase = kickCycle > 0 ? Math.pow(kickCycle, 0.7) : -Math.pow(-kickCycle, 0.7);
      leftLegTarget = kickPhase > 0 ? -1.55 * kickPhase : 0.22;
      rightLegTarget = kickPhase < 0 ? 1.55 * kickPhase : 0.22;
      leftArmX = -1.35;
      rightArmX = -1.15;
      leftArmZ = -0.45;
      rightArmZ = 0.45;
      bodyPitch = -0.22 * Math.abs(kickPhase);
      bodyRoll = -kickPhase * 0.22;
      headRoll = kickPhase * 0.1;
    } else if (supermanFly) {
      // Iconic Superman flight pose: tilted horizontal forward, right arm stretched straight ahead,
      // left hand heroically on hip, legs streamlined back!
      rightArmX = -2.95;
      rightArmZ = 0.06;
      leftArmX = 0.24;
      leftArmZ = -0.72;
      leftLegTarget = 0.16 + Math.sin(elapsed * 10) * 0.05;
      rightLegTarget = -0.06 - Math.sin(elapsed * 10) * 0.05;
      bodyPitch = 1.28;
      bodyRoll = Math.sin(elapsed * 4.5) * 0.05;
      headPitch = -0.82;
    } else if (helicopter) {
      // Helicopter bunny flight pose: arms out like wings, legs dangling happily!
      leftArmX = -0.25;
      rightArmX = -0.25;
      leftArmZ = -1.15;
      rightArmZ = 1.15;
      leftLegTarget = Math.sin(elapsed * 8) * 0.22;
      rightLegTarget = -Math.sin(elapsed * 8) * 0.22;
      bodyPitch = Math.min(moveFactor, 1) * 0.28;
    } else if (interaction === 'hug') {
      // Warm affectionate hug: arms reach forward & wrap inward, gentle cozy sway
      const sway = Math.sin(elapsed * 3.1) * 0.09;
      leftArmX = -1.25;
      rightArmX = -1.25;
      leftArmZ = 0.28;
      rightArmZ = -0.28;
      bodyPitch = 0.08;
      bodyRoll = sway;
      headRoll = 0.18 + sway * 0.7;
      headPitch = 0.08;
      leftLegTarget = 0;
      rightLegTarget = 0;
    } else if (interaction === 'fight') {
      // Silly cartoon plushie slap-fight: fast alternating paw flurries!
      const flurry = Math.sin(elapsed * 19 + this.idleOffset);
      leftArmX = -1.15 + flurry * 0.72;
      rightArmX = -1.15 - flurry * 0.72;
      leftArmZ = -0.22 - Math.abs(flurry) * 0.15;
      rightArmZ = 0.22 + Math.abs(flurry) * 0.15;
      bodyPitch = 0.16 + Math.sin(elapsed * 12) * 0.06;
      bodyRoll = flurry * 0.12;
      headRoll = -flurry * 0.14;
      headPitch = -0.06;
      leftLegTarget = flurry * 0.25;
      rightLegTarget = -flurry * 0.25;
    } else if (sleeping) {
      // Snuggly sleeping pose on the bed: paws resting softly on tummy, peaceful slow breath.
      // Right after lying down, bring both soles together and briskly rub off dead skin & dirt!
      if (isRubbingFeet) {
        const rubT = this.sleepTimer - 0.45;
        const rubDur = 4.05;
        const fadeIn = Math.min(1, rubT / 0.28);
        const fadeOut = Math.min(1, (rubDur - rubT) / 0.38);
        const rubEnv = Math.max(0, Math.min(fadeIn, fadeOut));
        const rub = Math.sin(rubT * 15);
        leftLegTarget = (-0.34 + rub * 0.24) * rubEnv;
        rightLegTarget = (-0.34 - rub * 0.24) * rubEnv;
        leftLegZ = (0.19 + Math.abs(rub) * 0.04) * rubEnv;
        rightLegZ = -(0.19 + Math.abs(rub) * 0.04) * rubEnv;
        leftLegY = (0.44 + rub * 0.14) * rubEnv;
        rightLegY = -(0.44 - rub * 0.14) * rubEnv;
        bodyRoll = rub * 0.035 * rubEnv;
      } else {
        // Relaxed little feet peeking out from under the blanket with a tiny cozy wiggle!
        const toeWiggle = Math.sin(elapsed * 1.6 + this.idleOffset) * 0.04;
        leftLegTarget = -0.06 + toeWiggle;
        rightLegTarget = -0.06 - toeWiggle;
        leftLegZ = -0.05;
        rightLegZ = 0.05;
        bodyRoll = 0;
      }
      leftArmX = -0.65;
      rightArmX = -0.65;
      leftArmZ = 0.25;
      rightArmZ = -0.25;
      bodyPitch = 0;
      headRoll = 0.14;
      headPitch = 0.04;
    } else if (sliding) {
      // Wheee!! Seated sliding down the chute: legs straight forward, arms raised high in joy!
      leftLegTarget = -1.42;
      rightLegTarget = -1.42;
      leftArmX = -2.45 + Math.sin(elapsed * 12) * 0.16;
      rightArmX = -2.45 - Math.sin(elapsed * 12) * 0.16;
      leftArmZ = -0.35;
      rightArmZ = 0.35;
      bodyPitch = -0.32;
      headRoll = Math.sin(elapsed * 8) * 0.08;
    } else if (sitting) {
      // Cozy seated pose (swings / sofa / dining table / floor typing): legs bent forward!
      leftLegTarget = typing ? -1.55 : -1.46;
      rightLegTarget = typing ? -1.55 : -1.46;
      if (rowingPull !== undefined) {
        const rb = THREE.MathUtils.clamp(rowingBoost, 0, 1);
        const turboFlare = rb > 0.02 ? Math.cos(elapsed * 32) * 0.16 * rb : 0;
        leftArmX = -1.15 + rowingPull * (0.47 + rb * 0.62);
        rightArmX = -1.15 + rowingPull * (0.47 + rb * 0.62);
        leftArmZ = 0.32 + rb * 0.24 + turboFlare;
        rightArmZ = -0.32 - rb * 0.24 - turboFlare;
        bodyPitch = rowingPull * (0.14 + rb * 0.16) + rb * 0.12;
        headPitch = -bodyPitch * 0.55 - rb * 0.08;
        if (rb > 0.02) {
          headRoll = Math.sin(elapsed * 28) * 0.11 * rb;
          bodyRoll = Math.cos(elapsed * 28) * 0.07 * rb;
        }
      } else if (eating) {
        // Happily scooping food from the bowl & munching at the kitchen dining table!
        const eatCycle = (elapsed * 0.95 + this.idleOffset * 0.23) % 1;
        const lift =
          eatCycle > 0.14 && eatCycle < 0.74
            ? Math.sin(((eatCycle - 0.14) / 0.6) * Math.PI)
            : 0;
        const chew = Math.sin(elapsed * 18 + this.idleOffset) * 0.075;
        leftArmX = -1.25 - lift * 0.35;
        leftArmZ = 0.28;
        rightArmX = THREE.MathUtils.lerp(-1.12, -1.92, lift);
        rightArmZ = THREE.MathUtils.lerp(-0.18, -0.48, lift);
        bodyPitch = 0.08 + lift * 0.06;
        headPitch = 0.1 - lift * 0.12 + chew;
        headRoll = Math.sin(elapsed * 3.8 + this.idleOffset) * 0.1;
      } else if (proposing) {
        // Tender proposal pose: right paw holds out the sparkling ring box, leaning gently forward!
        const gentleSway = Math.sin(elapsed * 3.2) * 0.04;
        leftArmX = -0.95;
        leftArmZ = -0.22;
        rightArmX = -1.62 + gentleSway;
        rightArmZ = 0.12;
        bodyPitch = 0.14;
        headPitch = -0.06;
        headRoll = Math.sin(elapsed * 2.2) * 0.06;
      } else if (typing) {
        // Cozy floor-sitting typing pose: both paws tapping rhythmically on the MacBook keyboard!
        const tapA = Math.sin(elapsed * 13 + this.idleOffset);
        const tapB = Math.sin(elapsed * 13 + this.idleOffset + Math.PI);
        leftArmX = -1.42 + tapA * 0.085;
        rightArmX = -1.42 + tapB * 0.085;
        leftArmZ = -0.14;
        rightArmZ = 0.14;
        bodyPitch = 0.12;
        headPitch = 0.08 + Math.sin(elapsed * 2.2 + this.idleOffset) * 0.03;
        headRoll = Math.sin(elapsed * 2.4 + this.idleOffset) * 0.055;
      } else if (drinkingMulledWine) {
        // Cozy seated sipping pose (e.g. sipping Zen mint tea at the dojo tea table or giant office chair!)
        const cycle = (elapsed * 0.36 + this.idleOffset * 0.17) % 1;
        const sip =
          cycle > 0.48 && cycle < 0.84
            ? Math.sin(((cycle - 0.48) / 0.36) * Math.PI)
            : 0;
        rightArmX = THREE.MathUtils.lerp(-1.02, -1.62, sip);
        rightArmZ = THREE.MathUtils.lerp(-0.2, -0.44, sip);
        leftArmX = -0.82;
        leftArmZ = -0.18;
        bodyPitch = 0.04;
        headPitch = -0.02 - sip * 0.14;
        headRoll = 0.06 + Math.sin(elapsed * 1.8 + this.idleOffset) * 0.05;
      } else if (walkTreat) {
        // Relaxed seated sipping boba or licking soft-serve ice cream on a bench!
        const cycle = (elapsed * 0.30 + this.idleOffset * 0.19) % 1;
        const action =
          cycle > 0.48 && cycle < 0.86
            ? Math.sin(((cycle - 0.48) / 0.38) * Math.PI)
            : 0;
        const lickBob =
          walkTreat === 'iceCream' ? Math.sin(elapsed * 14 + this.idleOffset) * 0.035 * action : 0;
        const baseArmX = walkTreat === 'iceCream' ? -0.78 : -1.06;
        const liftArmX = walkTreat === 'iceCream' ? -0.96 : -1.62;
        rightArmX = THREE.MathUtils.lerp(baseArmX, liftArmX, action) + lickBob;
        rightArmZ = THREE.MathUtils.lerp(
          walkTreat === 'iceCream' ? -0.12 : -0.16,
          walkTreat === 'iceCream' ? -0.52 : -0.45,
          action
        );
        leftArmX = -0.82;
        leftArmZ = -0.18;
        bodyPitch = 0.04;
        headPitch =
          0.02 + action * (walkTreat === 'iceCream' ? 0.12 : 0.07) + lickBob * 0.6;
        headRoll = 0.05 + Math.sin(elapsed * 2.2 + this.idleOffset) * 0.05;
      } else {
        leftArmX = -1.15;
        rightArmX = -1.15;
        leftArmZ = -0.18;
        rightArmZ = 0.18;
        bodyPitch = 0.04;
        headRoll = Math.sin(elapsed * 3.0 + this.idleOffset) * 0.07;
      }
    } else if (biking) {
      // Cozy bicycle pedaling pose: paws gripping handlebars, legs pedaling!
      const pedal = Math.sin(elapsed * (3 + moveFactor * 11));
      leftLegTarget = -0.85 + pedal * 0.48 * Math.min(moveFactor + 0.15, 1.2);
      rightLegTarget = -0.85 - pedal * 0.48 * Math.min(moveFactor + 0.15, 1.2);
      leftArmX = -1.25;
      rightArmX = -1.25;
      leftArmZ = -0.18;
      rightArmZ = 0.18;
      bodyPitch = 0.18;
      bodyRoll = pedal * 0.04 * Math.min(moveFactor, 1);
    } else if (driving) {
      // Cozy seated driving pose: legs forward, both paws gripping steering wheel!
      leftLegTarget = -1.25;
      rightLegTarget = -1.25;
      leftArmX = -1.15;
      rightArmX = -1.15;
      leftArmZ = 0.14;
      rightArmZ = -0.14;
      bodyPitch = -0.05;
      bodyRoll = Math.sin(elapsed * 4.5) * 0.025 * Math.min(moveFactor, 1);
    } else if (fishing) {
      // Relaxed fishing pose holding the rod out toward the pond; energetic tug on bite, lift on reel check!
      const tug = fishingBite
        ? Math.sin(elapsed * 22) * 0.14
        : fishingReeling
          ? Math.sin(elapsed * 5.0) * 0.04
          : Math.sin(elapsed * 2.1 + this.idleOffset) * 0.05;
      rightArmX = (fishingBite ? -1.32 : fishingReeling ? -1.52 : -1.08) + tug;
      rightArmZ = 0.08;
      leftArmX = -0.32;
      leftArmZ = -0.16;
      bodyPitch = fishingBite ? -0.06 : fishingReeling ? -0.05 : 0.05;
      if (this.caughtFishGroup && this.caughtFishGroup.visible) {
        this.caughtFishGroup.rotation.z = Math.sin(elapsed * 16) * 0.35;
      }
    } else if (birdPecked) {
      // Frantic arms-overhead shooing pose while cheeky birds peck at the bunny's head!
      const shoo = Math.sin(elapsed * 24.0);
      leftArmX = -2.42 + shoo * 0.42;
      rightArmX = -2.42 - shoo * 0.42;
      leftArmZ = -0.32 + Math.cos(elapsed * 18.0) * 0.14;
      rightArmZ = 0.32 - Math.cos(elapsed * 18.0) * 0.14;
      bodyPitch = 0.16;
      bodyRoll = shoo * 0.12;
      headPitch = 0.24 + Math.abs(shoo) * 0.12;
      headRoll = -shoo * 0.18;
    } else if (feedingDuck) {
      // Joyful bread-tossing pose scattering crumbs toward the swimming ducks!
      const toss = Math.sin(elapsed * 15);
      rightArmX = -1.28 + toss * 0.48;
      rightArmZ = 0.24 + Math.cos(elapsed * 15) * 0.18;
      leftArmX = -0.42;
      leftArmZ = -0.18;
      bodyPitch = 0.08 + Math.max(0, toss) * 0.06;
    } else if (roasting) {
      // Seated cozy BBQ pose: bunny sits down on the stool with legs forward & roasts or eats skewer!
      leftLegTarget = -1.46;
      rightLegTarget = -1.46;
      const skLerp = 1 - Math.exp(-12 * dt);
      if (eating) {
        const eatCycle = (elapsed * 1.1 + this.idleOffset * 0.2) % 1;
        const lift =
          eatCycle > 0.12 && eatCycle < 0.74
            ? Math.sin(((eatCycle - 0.12) / 0.62) * Math.PI)
            : 0;
        const chew = Math.sin(elapsed * 18 + this.idleOffset) * 0.08;
        // Hold the skewer cleanly out to the right-front and angle it across in front of the mouth
        // so the entire bamboo stick stays strictly outside the head (zero head clipping!).
        rightArmX = THREE.MathUtils.lerp(-0.8, -0.98, lift);
        rightArmZ = 0.66;
        leftArmX = THREE.MathUtils.lerp(-0.85, -1.18, lift);
        leftArmZ = 0.24;
        this.skewerGroup.position.x = THREE.MathUtils.lerp(this.skewerGroup.position.x, 0.08, skLerp);
        this.skewerGroup.position.y = -0.52;
        this.skewerGroup.position.z = THREE.MathUtils.lerp(this.skewerGroup.position.z, 0.04, skLerp);
        this.skewerGroup.rotation.x = THREE.MathUtils.lerp(
          this.skewerGroup.rotation.x,
          THREE.MathUtils.lerp(1.1, 0.86, lift),
          skLerp
        );
        this.skewerGroup.rotation.y = THREE.MathUtils.lerp(
          this.skewerGroup.rotation.y,
          THREE.MathUtils.lerp(-0.08, -0.18, lift),
          skLerp
        );
        this.skewerGroup.rotation.z = THREE.MathUtils.lerp(
          this.skewerGroup.rotation.z,
          THREE.MathUtils.lerp(0.62, 0.76, lift),
          skLerp
        );
        const biteScale = Math.max(0.18, 1 - Math.floor(THREE.MathUtils.clamp(eatProgress, 0, 0.99) * 4) * 0.22);
        this.skewerFoodSlot.scale.setScalar(biteScale);
        bodyPitch = 0.08 + lift * 0.05;
        bodyRoll = Math.sin(elapsed * 3.6 + this.idleOffset) * 0.05;
        headPitch = 0.08 - lift * 0.06 + chew;
        headRoll = Math.sin(elapsed * 4.2 + this.idleOffset) * 0.1;
      } else {
        rightArmX = -1.18 + Math.sin(elapsed * 3.4) * 0.1;
        rightArmZ = 0.08;
        leftArmX = -0.35;
        this.skewerGroup.position.x = THREE.MathUtils.lerp(this.skewerGroup.position.x, 0.11, skLerp);
        this.skewerGroup.position.y = -0.52;
        this.skewerGroup.position.z = THREE.MathUtils.lerp(this.skewerGroup.position.z, 0.05, skLerp);
        this.skewerGroup.rotation.x = THREE.MathUtils.lerp(this.skewerGroup.rotation.x, Math.PI * 0.44, skLerp);
        this.skewerGroup.rotation.y = THREE.MathUtils.lerp(
          this.skewerGroup.rotation.y,
          Math.sin(elapsed * 2.5) * 0.55,
          skLerp
        );
        this.skewerGroup.rotation.z = THREE.MathUtils.lerp(this.skewerGroup.rotation.z, 0, skLerp);
        this.skewerFoodSlot.scale.setScalar(1);
        bodyPitch = 0.05;
      }
    } else if (eating) {
      // Adorable two-paw bunny nibbling pose (for eating food from backpack or gifted treats!)
      const eatCycle = (elapsed * 1.15 + this.idleOffset * 0.2) % 1;
      const lift =
        eatCycle > 0.1 && eatCycle < 0.74
          ? Math.sin(((eatCycle - 0.1) / 0.64) * Math.PI)
          : 0;
      const chew = Math.sin(elapsed * 18 + this.idleOffset) * 0.08;
      leftArmX = THREE.MathUtils.lerp(-1.68, -2.02, lift);
      rightArmX = THREE.MathUtils.lerp(-1.68, -2.02, lift);
      leftArmZ = THREE.MathUtils.lerp(0.34, 0.44, lift);
      rightArmZ = THREE.MathUtils.lerp(-0.34, -0.44, lift);
      bodyPitch = 0.06 + lift * 0.05;
      if (!isMoving) {
        bodyRoll = Math.sin(elapsed * 4.2 + this.idleOffset) * 0.06;
      }
      headPitch = 0.06 - lift * 0.1 + chew;
      headRoll = Math.sin(elapsed * 4.0 + this.idleOffset) * 0.11;
      if (this.eatingSnackGroup && this.eatingSnackGroup.visible) {
        this.eatingSnackGroup.position.set(0, 0.72 + lift * 0.065, 0.46 - lift * 0.065);
        this.eatingSnackGroup.rotation.set(
          lift * 0.16,
          Math.sin(elapsed * 4.5 + this.idleOffset) * 0.12,
          Math.sin(elapsed * 10 + this.idleOffset) * 0.09
        );
        const biteScale = Math.max(0.16, 1 - Math.floor(THREE.MathUtils.clamp(eatProgress, 0, 0.99) * 4) * 0.22);
        this.eatingSnackGroup.scale.setScalar(biteScale);
      }
    } else if (tripping) {
      // Flailing clumsy stumble pose when 蠢蠢 drops/knocks things over!
      const flail = Math.sin(elapsed * 22.0);
      leftArmX = -1.6 + flail * 0.7;
      rightArmX = -1.6 - flail * 0.7;
      leftArmZ = -0.85;
      rightArmZ = 0.85;
      bodyPitch = 0.36 + Math.abs(flail) * 0.1;
      bodyRoll = flail * 0.28;
      headPitch = -0.18;
    } else if (fireworkAction === 'place') {
      // Bending/crouching down low with both paws gently setting the firework crate onto the ground
      const settle = Math.sin(elapsed * 6.0) * 0.04;
      leftArmX = -1.55 + settle;
      rightArmX = -1.55 + settle;
      leftArmZ = 0.22;
      rightArmZ = -0.22;
      bodyPitch = 0.56;
      headPitch = 0.28;
    } else if (fireworkAction === 'lightFuse') {
      // Crouched beside the firework crate, flicking right paw to light the fuse while left paw shields!
      const flick = Math.sin(elapsed * 16.0);
      rightArmX = -1.46 + flick * 0.14;
      rightArmZ = -0.18 + Math.cos(elapsed * 12.0) * 0.06;
      leftArmX = -1.16;
      leftArmZ = 0.34;
      bodyPitch = 0.48 + Math.abs(flick) * 0.03;
      headPitch = 0.25;
      headYaw = -0.12;
      headRoll = 0.06;
    } else if (fireworkAction === 'coverEars') {
      // Covering both ears while hopping/backing away excitedly as the fuse sizzles!
      const jitter = Math.sin(elapsed * 18.0) * 0.06;
      leftArmX = -2.35 + jitter;
      rightArmX = -2.35 - jitter;
      leftArmZ = 0.44;
      rightArmZ = -0.44;
      bodyPitch = -0.12;
      bodyRoll = jitter * 0.6;
      headPitch = -0.18;
    } else if (fireworkAction === 'throw') {
      // Enthusiastic two-paw heave tossing the firework crate toward the town center!
      const swing = Math.sin(elapsed * 14.0) * 0.08;
      leftArmX = -2.45 + swing;
      rightArmX = -2.45 + swing;
      leftArmZ = 0.34;
      rightArmZ = -0.34;
      bodyPitch = -0.14;
      headPitch = -0.26;
    } else if (fireworkAction === 'carry') {
      // Carrying the heavy red firework crate in front with both paws
      const bob = isMoving ? Math.sin(this.walkPhase * 2) * 0.06 : Math.sin(elapsed * 3.0) * 0.025;
      leftArmX = -1.3 + bob;
      rightArmX = -1.3 + bob;
      leftArmZ = 0.26;
      rightArmZ = -0.26;
      bodyPitch = isMoving ? 0.16 : 0.08;
    } else if (tidying) {
      // Frantic crouched scooping/picking-up pose
      const scoop = Math.sin(elapsed * 14.0);
      leftArmX = -1.15 + scoop * 0.32;
      rightArmX = -1.15 - scoop * 0.32;
      leftArmZ = 0.16;
      rightArmZ = -0.16;
      bodyPitch = 0.44 + Math.abs(scoop) * 0.08;
      headPitch = 0.22;
    } else if (holdingNose) {
      // Covering the nose with both paws while recoiling from a terrible smell!
      const shudder = Math.sin(elapsed * 16.0);
      leftArmX = -2.12 + shudder * 0.05;
      rightArmX = -2.12 - shudder * 0.05;
      leftArmZ = 0.56;
      rightArmZ = -0.56;
      bodyPitch = -0.14;
      bodyRoll = shudder * 0.08;
      headPitch = -0.16;
    } else if (noseFlick) {
      // Iconic Bruce Lee kung-fu thumb-flick across the nose (招牌掃鼻)!
      const flick = Math.sin(elapsed * 10.5);
      rightArmX = -2.06 + flick * 0.08;
      rightArmZ = -0.52 + flick * 0.22;
      leftArmX = -0.72;
      leftArmZ = -0.34;
      leftLegTarget = -0.22;
      rightLegTarget = 0.22;
      bodyPitch = 0.06;
      headPitch = -0.08;
      headYaw = -0.14;
      headRoll = 0.08;
    } else if (carrying) {
      // Holding a scattered stall piece or parcel out in front with both paws
      const bob = isMoving ? Math.sin(this.walkPhase * 2) * 0.05 : Math.sin(elapsed * 3.0) * 0.025;
      leftArmX = -1.28 + bob;
      rightArmX = -1.28 + bob;
      leftArmZ = 0.24;
      rightArmZ = -0.24;
      bodyPitch = isMoving ? 0.14 : 0.06;
    } else if (smoking) {
      // Cool unbothered bystander pose: left arm tucked across chest, right arm lazily taking a drag
      const cycle = (elapsed * 0.28) % 1; // ~3.5s cycle
      const puff = cycle > 0.62 && cycle < 0.86
        ? Math.sin(((cycle - 0.62) / 0.24) * Math.PI)
        : 0;
      leftArmX = -0.62;
      leftArmZ = 0.58;
      rightArmX = THREE.MathUtils.lerp(-0.52, -1.62, puff);
      rightArmZ = THREE.MathUtils.lerp(-0.18, -0.52, puff);
      headRoll = 0.08 - puff * 0.05;
      headPitch = -0.05 - puff * 0.12;
      bodyRoll = -0.05;
    } else if (pouringMulledWine) {
      // 聖誕兔 happily pouring steaming mulled wine from her copper pitcher!
      const pourSway = Math.sin(elapsed * 4.5) * 0.08;
      rightArmX = -1.38 + pourSway;
      rightArmZ = -0.22;
      leftArmX = -0.48;
      leftArmZ = 0.28;
      bodyPitch = 0.12;
      headPitch = 0.06 + Math.sin(elapsed * 3.2) * 0.04;
      headRoll = -0.08;
    } else if (cooking) {
      // Lively stove-top cooking pose: right paw stirs the simmering pot in circles, left paw steadies!
      const stir = elapsed * 4.4 + this.idleOffset;
      rightArmX = -1.22 + Math.sin(stir) * 0.24;
      rightArmZ = 0.22 + Math.cos(stir) * 0.24;
      leftArmX = -0.88 + Math.sin(stir * 0.5) * 0.08;
      leftArmZ = -0.22;
      bodyPitch = 0.09 + Math.sin(stir * 0.5) * 0.03;
      bodyRoll = Math.cos(stir * 0.5) * 0.04;
      headPitch = 0.14 + Math.sin(stir * 0.5) * 0.05;
      headRoll = Math.sin(elapsed * 2.2 + this.idleOffset) * 0.08;
    } else if (drinkingMulledWine) {
      // Cozy sipping pose: holds steaming mulled wine mug, lifts it periodically for a warm sip!
      const cycle = (elapsed * 0.34 + this.idleOffset * 0.17) % 1;
      const sip =
        !isMoving && cycle > 0.56 && cycle < 0.88
          ? Math.sin(((cycle - 0.56) / 0.32) * Math.PI)
          : 0;
      rightArmX = THREE.MathUtils.lerp(-0.98, -1.58, sip);
      rightArmZ = THREE.MathUtils.lerp(-0.22, -0.46, sip);
      if (!isMoving) {
        leftArmX = -0.46;
        leftArmZ = 0.36;
        headPitch = -0.04 - sip * 0.14;
        headRoll = 0.06 + Math.sin(elapsed * 1.8 + this.idleOffset) * 0.04;
        bodyRoll = Math.sin(elapsed * 1.6 + this.idleOffset) * 0.03;
      }
    } else if (walkTreat) {
      // Carry soft-serve ice cream or boba milk tea in right paw and sip/lick happily while walking OR standing!
      const cycle = (elapsed * 0.36 + this.idleOffset * 0.19) % 1;
      const action =
        cycle > 0.46 && cycle < 0.86
          ? Math.sin(((cycle - 0.46) / 0.4) * Math.PI)
          : 0;
      const holdBob = isMoving
        ? Math.sin(this.walkPhase * 2) * 0.045
        : Math.sin(elapsed * 2.4 + this.idleOffset) * 0.025;
      const lickWiggle =
        walkTreat === 'iceCream' ? Math.sin(elapsed * 14 + this.idleOffset) * 0.035 * action : 0;
      const baseArmX = (walkTreat === 'iceCream' ? -0.80 : -1.08) + holdBob;
      const liftArmX = walkTreat === 'iceCream' ? -0.96 : -1.64;
      rightArmX = THREE.MathUtils.lerp(baseArmX, liftArmX, action) + lickWiggle;
      rightArmZ = THREE.MathUtils.lerp(
        -0.1,
        walkTreat === 'iceCream' ? -0.52 : -0.45,
        action
      );
      headPitch += action * (walkTreat === 'iceCream' ? 0.12 : 0.07) + lickWiggle * 0.6;
      headRoll += Math.sin(elapsed * 3.8 + this.idleOffset) * 0.06 * action;
      if (!isMoving) {
        leftArmX = -0.34 + Math.sin(elapsed * 2.1 + this.idleOffset) * 0.04;
        leftArmZ = -0.22;
        bodyRoll = Math.sin(elapsed * 1.8 + this.idleOffset) * 0.03;
      }
    } else if (iceCreamSplatted) {
      // Indignantly shaking head & pawing near cheeks to wipe off the splatted ice cream!
      const shakeWave = Math.sin(elapsed * 14 + this.idleOffset);
      const wipeCycle = (elapsed * 0.55 + this.idleOffset * 0.3) % 1;
      const wiping = wipeCycle > 0.35 && wipeCycle < 0.85;
      if (wiping) {
        const wipe = Math.sin(elapsed * 15 + this.idleOffset);
        leftArmX = -1.65 + wipe * 0.16;
        rightArmX = -1.65 - wipe * 0.16;
        leftArmZ = 0.48;
        rightArmZ = -0.48;
      }
      headYaw += shakeWave * 0.28;
      headRoll += Math.cos(elapsed * 11 + this.idleOffset) * 0.1;
      headPitch -= 0.08;
    } else if (sneaking) {
      // Cheeky crouched burglar walk while stealing gifts (sweeps flashlight ahead at night!)
      const peek = Math.sin(elapsed * 2.6 + this.idleOffset);
      bodyPitch += isMoving ? 0.32 : 0.24;
      bodyRoll += isMoving ? Math.cos(this.walkPhase) * 0.07 : 0;
      headPitch -= 0.16;
      headYaw = peek * 0.42;
      leftArmX = -0.65 - (isMoving ? stride * 0.22 : 0);
      leftArmZ = -0.35;
      if (isHoldingFlashlight) {
        const sweep = Math.sin(elapsed * 2.1 + this.idleOffset);
        rightArmX = -1.18 + Math.sin(elapsed * 3.1) * 0.05;
        rightArmZ = 0.16 + sweep * 0.26;
      } else {
        rightArmX = -0.65 + (isMoving ? stride * 0.22 : 0);
        rightArmZ = 0.35;
      }
      if (isMoving) {
        leftLegTarget *= 0.82;
        rightLegTarget *= 0.82;
      }
    } else if (repairing) {
      // Energetic hammering / wrench-turning pose while fixing a snapped lamppost!
      const swing = Math.sin(elapsed * 15.0);
      rightArmX = -1.35 + swing * 0.52;
      rightArmZ = 0.24 - swing * 0.08;
      leftArmX = -0.68 - swing * 0.12;
      leftArmZ = -0.22;
      bodyPitch = 0.16 + Math.abs(swing) * 0.06;
      bodyRoll = swing * 0.05;
      headPitch = -0.1 + swing * 0.04;
    } else if (catwalk === 'strut') {
      // Glamorous red-carpet runway strut: sassy hip sway, poised arms & chin-up attitude!
      const runwayBeat = Math.sin(this.walkPhase);
      const swayBeat = Math.cos(this.walkPhase);
      leftLegTarget = runwayBeat * 0.62;
      rightLegTarget = -runwayBeat * 0.62;
      leftArmX = -0.22 - runwayBeat * 0.28;
      leftArmZ = -0.44 - Math.max(0, swayBeat) * 0.12;
      rightArmX = -0.22 + runwayBeat * 0.28;
      rightArmZ = 0.44 + Math.max(0, -swayBeat) * 0.12;
      bodyPitch = -0.05;
      bodyRoll = swayBeat * 0.15;
      headRoll = -swayBeat * 0.12;
      headPitch = -0.05;
      headYaw = swayBeat * 0.16;
    } else if (catwalk === 'pose') {
      // Dramatic fashion runway strike-a-pose at the end of the red carpet!
      const poseWave = Math.sin(elapsed * 3.8 + this.idleOffset);
      leftLegTarget = -0.22;
      rightLegTarget = 0.14;
      leftArmX = -0.34;
      leftArmZ = -0.64;
      rightArmX = -1.28 + poseWave * 0.14;
      rightArmZ = 0.56 + poseWave * 0.1;
      bodyPitch = -0.06;
      bodyRoll = 0.15 + poseWave * 0.03;
      headRoll = -0.18 - poseWave * 0.04;
      headPitch = -0.07;
      headYaw = 0.18 * Math.sin(elapsed * 2.1 + this.idleOffset);
    } else if (takingPhoto) {
      // Enthusiastic paparazzi pose: both paws holding the retro camera up to eye level!
      const focusBob = Math.sin(elapsed * 3.4 + this.idleOffset) * 0.03;
      const snapRecoil = this.handheldCameraFlashTimer > 0.16 ? 0.07 : 0;
      leftArmX = -1.42 + focusBob - snapRecoil;
      rightArmX = -1.42 + focusBob - snapRecoil;
      leftArmZ = 0.24;
      rightArmZ = -0.24;
      bodyPitch = 0.07 + snapRecoil * 0.35;
      bodyRoll = 0.04 * Math.sin(elapsed * 1.9 + this.idleOffset);
      headPitch = 0.06;
      headRoll = 0.09;
      headYaw = 0;
    } else if (champagneMode === 'shake') {
      // Energetic two-paw champagne bottle shaking aimed outward & upward toward the sky!
      const shake = Math.sin(elapsed * 22.0);
      const bounce = Math.abs(Math.sin(elapsed * 11.0));
      rightArmX = -1.55 + shake * 0.24;
      rightArmZ = -0.22 + Math.cos(elapsed * 22.0) * 0.08;
      leftArmX = -1.42 - shake * 0.2;
      leftArmZ = 0.28;
      bodyPitch = -0.04 + shake * 0.03;
      bodyRoll = shake * 0.06;
      headPitch = -0.14 + bounce * 0.05;
      headRoll = shake * 0.07;
    } else if (champagneMode === 'pop') {
      // Dramatic celebratory cork-pop pose: bottle aimed outward & high into the night sky!
      const cheer = Math.sin(elapsed * 10.0);
      rightArmX = -1.72 + cheer * 0.08;
      rightArmZ = -0.24;
      leftArmX = -1.85 + cheer * 0.14;
      leftArmZ = 0.42;
      bodyPitch = -0.08;
      bodyRoll = Math.sin(elapsed * 6.0) * 0.05;
      headPitch = -0.18;
      headRoll = -0.08;
    } else if (champagneMode === 'pour') {
      // Reaching forward & slightly up so the bottle muzzle hovers cleanly above 梁敏嬋 / 王柏然's flute!
      const pourSway = Math.sin(elapsed * 4.8) * 0.035;
      rightArmX = -1.78 + pourSway;
      rightArmZ = -0.14;
      leftArmX = -0.52;
      leftArmZ = 0.32;
      bodyPitch = 0.14;
      bodyRoll = -0.04;
      headPitch = 0.06;
      headRoll = -0.05;
    } else if (champagneMode === 'pourSelf') {
      // Holding own flute steady & lower in left paw while pouring accurately from above with right paw!
      const pourSway = Math.sin(elapsed * 4.5) * 0.03;
      rightArmX = -1.72 + pourSway;
      rightArmZ = -0.44;
      leftArmX = -1.02;
      leftArmZ = 0.36;
      bodyPitch = 0.08;
      headPitch = 0.14;
      headRoll = -0.04;
    } else if (champagneMode === 'toast') {
      // Raising filled champagne flute high & forward to clink ("乾杯!") with the couple!
      const cheerBob = Math.sin(elapsed * 6.5) * 0.04;
      leftArmX = -1.78 + cheerBob;
      leftArmZ = 0.16;
      rightArmX = -0.55 + Math.sin(elapsed * 4.2) * 0.08;
      rightArmZ = -0.36;
      bodyPitch = -0.05;
      bodyRoll = 0.05;
      headPitch = -0.06;
      headRoll = 0.08;
    } else if (champagneMode === 'sip') {
      // Cozy happy sip from the champagne flute!
      leftArmX = -1.92;
      leftArmZ = 0.46;
      rightArmX = -0.45;
      rightArmZ = -0.28;
      bodyPitch = -0.04;
      headPitch = -0.14;
      headRoll = 0.06;
    } else if (this.carriedFishVisible) {
      // Proudly holding a freshly caught fish in the right paw while trotting to the BBQ pit!
      rightArmX = -0.96 + Math.sin(elapsed * 4.5 + this.idleOffset) * 0.07;
      rightArmZ = 0.14;
      if (this.carriedFishGroup) {
        this.carriedFishGroup.rotation.z = Math.sin(elapsed * 8.5 + this.idleOffset) * 0.14;
      }
    } else if (this.handheldCameraProp) {
      // Jogging over to the runway while clutching the camera safely at chest height
      leftArmX = -0.92;
      rightArmX = -0.92;
      leftArmZ = 0.22;
      rightArmZ = -0.22;
    } else if (isHoldingSaber && isDefaultPose) {
      // Heroic Jedi guard pose for 巨B holding the glowing lightsaber!
      const sway = Math.sin(elapsed * 2.4 + this.idleOffset);
      rightArmX = -0.88 + sway * 0.07 - (isMoving ? stride * 0.14 : 0);
      rightArmZ = 0.28;
      if (!isMoving) {
        leftArmX = -0.34 - sway * 0.04;
        leftArmZ = -0.26;
      }
    } else if (isSneakingWithFlashlight && isDefaultPose) {
      // Mischievous crouched cartoon burglar pose for 訓覺兔 sweeping a flashlight!
      const sweep = Math.sin(elapsed * 2.1 + this.idleOffset);
      const peek = Math.sin(elapsed * 1.45 + this.idleOffset);
      bodyPitch += isMoving ? 0.3 : 0.24;
      bodyRoll += isMoving ? Math.cos(this.walkPhase) * 0.06 : 0;
      headPitch -= 0.18;
      headYaw = peek * 0.34;
      rightArmX = -1.18 + Math.sin(elapsed * 3.1) * 0.05;
      rightArmZ = 0.16 + sweep * 0.26;
      leftArmX = -0.68 - (isMoving ? stride * 0.22 : 0);
      leftArmZ = -0.4;
      if (isMoving) {
        leftLegTarget *= 0.85;
        rightLegTarget *= 0.85;
      }
    } else if (isHoldingCustomHandProp && isDefaultPose) {
      const sway = Math.sin(elapsed * 2.5 + this.idleOffset);
      rightArmX = -0.82 + sway * 0.06 - (isMoving ? stride * 0.14 : 0);
      rightArmZ = 0.2;
    }

    if (waving && !knockedDown && !sleeping && !proposing) {
      const wave = Math.sin(elapsed * 10.5 + this.idleOffset);
      rightArmX = -2.55;
      rightArmZ = 0.58 + wave * 0.42;
      headRoll = Math.sin(elapsed * 5.2 + this.idleOffset) * 0.14;
      headPitch = -0.08;
    }

    if (rockGuitar && !knockedDown && !sleeping && !proposing) {
      // Energetic 128 BPM guitar strumming + fretting + rockstar head-bob!
      const beatFreq = (128 / 60) * Math.PI * 2;
      const strum = Math.sin(elapsed * beatFreq * 2);
      const groove = Math.sin(elapsed * beatFreq * 0.5);
      // Right paw strums rapidly across the guitar strings
      rightArmX = -1.18 + strum * 0.34;
      rightArmZ = -0.42 + strum * 0.16;
      // Left paw holds & slides along the guitar neck
      leftArmX = -1.28 + groove * 0.18;
      leftArmZ = 0.28 + groove * 0.14;
      // Passionate rock head-bobbing
      headPitch = 0.08 + Math.sin(elapsed * beatFreq) * 0.16;
      headRoll = groove * 0.15;
    }

    const limbLerp = 1 - Math.exp(-(16 + sprintBoost * 14) * dt);
    this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, leftLegTarget, limbLerp);
    this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, rightLegTarget, limbLerp);
    const legAlignLerp = 1 - Math.exp(-14 * dt);
    this.leftLegPivot.rotation.y = THREE.MathUtils.lerp(this.leftLegPivot.rotation.y, leftLegY, legAlignLerp);
    this.rightLegPivot.rotation.y = THREE.MathUtils.lerp(this.rightLegPivot.rotation.y, rightLegY, legAlignLerp);
    this.leftLegPivot.rotation.z = THREE.MathUtils.lerp(this.leftLegPivot.rotation.z, leftLegZ, legAlignLerp);
    this.rightLegPivot.rotation.z = THREE.MathUtils.lerp(this.rightLegPivot.rotation.z, rightLegZ, legAlignLerp);

    const rowingBoostClamped = rowingPull !== undefined ? THREE.MathUtils.clamp(rowingBoost, 0, 1) : 0;
    const armLerp = 1 - Math.exp(-(18 + sprintBoost * 14 + rowingBoostClamped * 46) * dt);
    this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, leftArmX, armLerp);
    this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, rightArmX, armLerp);

    const armZLerp = 1 - Math.exp(-(14 + rowingBoostClamped * 34) * dt);
    this.leftArmPivot.rotation.z = THREE.MathUtils.lerp(this.leftArmPivot.rotation.z, leftArmZ, armZLerp);
    this.rightArmPivot.rotation.z = THREE.MathUtils.lerp(this.rightArmPivot.rotation.z, rightArmZ, armZLerp);

    // Body bob & forward lean (bigger joyful bounding strides when sprinting!)
    const dizzyClamped = THREE.MathUtils.clamp(dizzy, 0, 1);
    if (dizzyClamped > 0.01 && !sleeping) {
      const wobbleFreq = 6.5 + dizzyClamped * 13.0;
      const phase = elapsed * wobbleFreq + this.idleOffset;
      headRoll += Math.sin(phase) * dizzyClamped * 0.48;
      headPitch += Math.cos(phase * 0.9) * dizzyClamped * 0.28;
      headYaw += Math.sin(phase * 0.6) * dizzyClamped * 0.36;
      if (sitting && !knockedDown) {
        // Lean progressively backward & sway outward as centrifugal force builds!
        bodyPitch -= dizzyClamped * 0.46;
        bodyRoll += Math.sin(phase * 0.8) * dizzyClamped * 0.3;
      } else if (!knockedDown) {
        bodyRoll += Math.sin(phase * 0.7) * dizzyClamped * 0.2;
      }
    }

    const isSeatedPose =
      !sleeping && !knockedDown && (sitting || driving || biking || sliding || roasting);
    this.isCurrentlySeatedPose = isSeatedPose;
    const sneakCrouch =
      fireworkAction === 'place'
        ? -0.14
        : fireworkAction === 'lightFuse'
          ? -0.13
          : (isSneakingWithFlashlight && isDefaultPose) || sneaking
            ? -0.075
            : tidying
              ? -0.11
              : 0;
    const targetBodyY = isSeatedPose
      ? 0.66
      : 0.66 +
        sneakCrouch +
        bounce * (0.08 * Math.min(moveFactor, 1.2) + sprintBoost * 0.14) +
        breath * 0.012;
    this.bodyGroup.position.y = THREE.MathUtils.lerp(this.bodyGroup.position.y, targetBodyY, 1 - Math.exp(-(18 + sprintBoost * 10) * dt));
    this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, bodyPitch, 1 - Math.exp(-12 * dt));
    this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, bodyRoll, 1 - Math.exp(-12 * dt));

    // Keep the fishing line hanging straight down into the pond so the bobber floats on the surface
    // and the hook + bait sit submerged underwater (lifting cleanly out of the water when reeling in).
    if (
      fishing &&
      this.fishingRodGroup &&
      this.fishingRodGroup.visible &&
      this.fishingBobberGroup &&
      this.fishingLineMesh &&
      this.fishingFloatGroup &&
      this.fishingSubmergedLineMesh &&
      this.fishingBaitGroup
    ) {
      this.root.updateMatrixWorld(true);
      this.fishingBobberGroup.getWorldPosition(this._fishingTipWorld);
      this.fishingRodGroup.getWorldQuaternion(this._fishingParentQuat);
      this.fishingBobberGroup.quaternion
        .copy(this._fishingParentQuat)
        .invert()
        .multiply(this.root.quaternion);
      if (fishingBite) {
        this._fishingSwayQuat.setFromAxisAngle(this._fishingZAxis, Math.sin(elapsed * 18) * 0.12);
        this.fishingBobberGroup.quaternion.multiply(this._fishingSwayQuat);
      }

      // Matches pond water surface in CottageVillage.ts (-0.14 center + 0.09 half-height + gentle wave)
      const waterSurfaceY = -0.05 + Math.sin(elapsed * 1.8) * 0.018;
      let targetWorldLineLen: number;
      if (fishingReeling) {
        const liftedBobberY = Math.max(waterSurfaceY + 0.72, this._fishingTipWorld.y - 1.35);
        targetWorldLineLen = Math.max(0.32, this._fishingTipWorld.y - liftedBobberY);
      } else if (fishingBite) {
        const biteBobberY = waterSurfaceY - 0.055 + Math.sin(elapsed * 26) * 0.048;
        targetWorldLineLen = Math.max(0.3, this._fishingTipWorld.y - biteBobberY);
      } else {
        const idleBobberY = waterSurfaceY + Math.sin(elapsed * 3.0 + this.idleOffset) * 0.015;
        targetWorldLineLen = Math.max(0.3, this._fishingTipWorld.y - idleBobberY);
      }

      const lineLerp = fishingReeling ? 1 - Math.exp(-10 * dt) : 1 - Math.exp(-14 * dt);
      this.fishingLineLength =
        this.fishingLineLength <= 0
          ? targetWorldLineLen
          : THREE.MathUtils.lerp(this.fishingLineLength, targetWorldLineLen, lineLerp);

      const dollScale = this.visualRoot.scale.y || 1;
      const localLineLen = this.fishingLineLength / dollScale;
      const submergedWorldLen = 0.22;
      const localSubmergedLen = submergedWorldLen / dollScale;

      this.fishingLineMesh.scale.set(1, localLineLen, 1);
      this.fishingLineMesh.position.y = -localLineLen * 0.5;
      this.fishingFloatGroup.position.y = -localLineLen;
      this.fishingSubmergedLineMesh.scale.set(1, localSubmergedLen, 1);
      this.fishingSubmergedLineMesh.position.y = -(localLineLen + localSubmergedLen * 0.5);

      const hookLocalY = -(localLineLen + localSubmergedLen);
      this.fishingBaitGroup.position.y = hookLocalY;
      this.fishingBaitGroup.visible = !(this.caughtFishGroup && this.caughtFishGroup.visible);
      this.fishingBaitGroup.rotation.z =
        Math.sin(elapsed * 2.8 + this.idleOffset) * (fishingBite ? 0.35 : 0.12);
      if (this.caughtFishGroup) {
        this.caughtFishGroup.position.y = hookLocalY;
      }
    }

    // Animated shampoo foam bobbing on head while bathing & comic '!' scream burst when caught!
    if (this.bathFoamHeadGroup && this.bathFoamHeadGroup.visible) {
      for (const p of this.bathFoamPuffs) {
        const pulse = 1 + Math.sin(elapsed * (screaming ? 18 : 3.2) + p.phase) * (screaming ? 0.16 : 0.06);
        p.mesh.position.y = p.baseY + Math.sin(elapsed * 4.5 + p.phase) * 0.012;
        p.mesh.scale.setScalar(p.baseScale * pulse);
      }
    }
    if (screaming) {
      const burst = this.ensureScreamBurst();
      burst.visible = true;
      for (const m of this.screamMarks) {
        const pop = 0.85 + Math.abs(Math.sin(elapsed * 16 + m.phase)) * 0.42;
        m.group.scale.setScalar(pop);
        m.group.position.x = m.baseX + Math.sin(elapsed * 26 + m.phase) * 0.035;
        m.group.position.y = m.baseY + Math.abs(Math.sin(elapsed * 14 + m.phase)) * 0.09;
      }
    } else if (this.screamBurstGroup) {
      this.screamBurstGroup.visible = false;
    }

    // Cute plushie weird-face transformation after eating 王柏然's bizarre food!
    const isWeirdFace = weirdFace !== 'none' && !sleeping && !screaming;
    if (isWeirdFace) {
      const wf = this.ensureWeirdFace();
      wf.visible = true;
      const shiver = Math.sin(elapsed * 16 + this.idleOffset);
      const wobble = Math.sin(elapsed * 5.8 + this.idleOffset);

      if (this.weirdSpiralLeft && this.weirdSpiralRight) {
        const showSpirals = weirdFace === 'spiralTongue';
        this.weirdSpiralLeft.visible = showSpirals;
        this.weirdSpiralRight.visible = showSpirals;
        if (showSpirals) {
          this.weirdSpiralLeft.rotation.z = elapsed * 5.5;
          this.weirdSpiralRight.rotation.z = -elapsed * 5.5;
        }
      }
      if (this.weirdGooglyGroup && this.weirdGooglyLeftEye && this.weirdGooglyRightEye) {
        const showGoogly = weirdFace === 'googlyWavy';
        this.weirdGooglyGroup.visible = showGoogly;
        if (showGoogly) {
          const pulse = 1 + Math.sin(elapsed * 8.5 + this.idleOffset) * 0.1;
          this.weirdGooglyLeftEye.scale.setScalar(pulse);
          this.weirdGooglyRightEye.scale.set(1.15, 0.58 + Math.abs(shiver) * 0.15, 0.9);
        }
      }
      if (this.weirdChevronGroup) {
        this.weirdChevronGroup.visible = weirdFace === 'sourPucker';
      }
      if (this.weirdBlankGroup) {
        this.weirdBlankGroup.visible = weirdFace === 'queasyMelted';
      }
      if (this.weirdWavyMouthGroup) {
        this.weirdWavyMouthGroup.visible = true;
        this.weirdWavyMouthGroup.scale.set(
          1 + wobble * 0.08,
          1 + Math.abs(shiver) * 0.14,
          1
        );
      }
      if (this.weirdTongueMesh) {
        const showTongue = weirdFace === 'spiralTongue' || weirdFace === 'googlyWavy';
        this.weirdTongueMesh.visible = showTongue;
        if (showTongue) {
          this.weirdTongueMesh.rotation.z = -0.35 + Math.sin(elapsed * 10 + this.idleOffset) * 0.16;
        }
      }
      if (this.weirdDroolMesh) {
        const showDrool = weirdFace === 'queasyMelted';
        this.weirdDroolMesh.visible = showDrool;
        if (showDrool) {
          const dropPulse = 0.9 + Math.sin(elapsed * 4.5 + this.idleOffset) * 0.14;
          this.weirdDroolMesh.scale.set(0.85 * dropPulse, 1.35 * dropPulse, 0.75 * dropPulse);
        }
      }
      if (this.weirdSickBlushGroup && this.weirdSickBlushMat) {
        this.weirdSickBlushGroup.visible = true;
        if (weirdFace === 'queasyMelted') {
          this.weirdSickBlushMat.color.set('#b4dfb0');
          this.weirdSickBlushMat.opacity = 0.52;
        } else if (weirdFace === 'sourPucker') {
          this.weirdSickBlushMat.color.set('#e6b6d8');
          this.weirdSickBlushMat.opacity = 0.54;
        } else {
          this.weirdSickBlushMat.color.set('#f7a4ba');
          this.weirdSickBlushMat.opacity = 0.56;
        }
      }

      // Soft cute plushie squish & curious head tilt!
      const sx = weirdFace === 'sourPucker' ? 0.95 + shiver * 0.015 : 1.04 + wobble * 0.025;
      const sy = weirdFace === 'sourPucker' ? 1.05 - shiver * 0.015 : 0.96 - wobble * 0.025;
      const scLerp = 1 - Math.exp(-12 * dt);
      this.headGroup.scale.set(
        THREE.MathUtils.lerp(this.headGroup.scale.x, sx, scLerp),
        THREE.MathUtils.lerp(this.headGroup.scale.y, sy, scLerp),
        THREE.MathUtils.lerp(this.headGroup.scale.z, 1, scLerp)
      );
      headRoll += wobble * 0.16;
      headPitch += Math.sin(elapsed * 5.2 + this.idleOffset) * 0.06;
    } else {
      if (this.weirdFaceGroup) this.weirdFaceGroup.visible = false;
      const resetLerp = 1 - Math.exp(-12 * dt);
      this.headGroup.scale.set(
        THREE.MathUtils.lerp(this.headGroup.scale.x, 1, resetLerp),
        THREE.MathUtils.lerp(this.headGroup.scale.y, 1, resetLerp),
        THREE.MathUtils.lerp(this.headGroup.scale.z, 1, resetLerp)
      );
    }

    // Subtle head bob & ear springiness
    this.headGroup.rotation.z = THREE.MathUtils.lerp(this.headGroup.rotation.z, headRoll, 1 - Math.exp(-12 * dt));
    this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, headPitch, 1 - Math.exp(-12 * dt));
    this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, headYaw, 1 - Math.exp(-8 * dt));

    const earSway = Math.sin(elapsed * 1.9 + this.idleOffset) * 0.04;
    this.laiseeMesh.visible = laisee;

    // Spin cute golden stars around the head when dizzy!
    if (dizzyClamped > 0.12 && !sleeping) {
      this.dizzyStarsGroup.visible = true;
      const starScale = THREE.MathUtils.clamp((dizzyClamped - 0.12) / 0.35, 0.35, 1.15);
      this.dizzyStarsGroup.scale.setScalar(starScale);
      this.dizzyStarsGroup.rotation.y += dt * (4.2 + dizzyClamped * 11.5);
      this.dizzyStarsGroup.rotation.z = Math.sin(elapsed * 5.5 + this.idleOffset) * 0.16;
    } else {
      this.dizzyStarsGroup.visible = false;
    }

    if (isRubbingFeet) {
      this.ensureFootRubFlakes();
      if (this.footRubFlakesGroup) {
        this.footRubFlakesGroup.visible = true;
        const rubT = this.sleepTimer - 0.45;
        const rubEnv = Math.max(0, Math.min(1, rubT / 0.28, (4.05 - rubT) / 0.38));
        for (const f of this.footRubFlakes) {
          const life = (rubT * 1.65 + f.phase) % 1;
          // Burst from between the rubbing feet, arc upward (+Z) then drift down onto the bed (-Z)
          f.mesh.position.set(
            f.dirX * life,
            -0.58 + f.dirY * life,
            0.27 + f.liftZ * Math.sin(life * Math.PI) - 0.16 * life * life
          );
          f.mesh.rotation.set(rubT * f.spinX, rubT * f.spinY, life * 4);
          const fade = (life < 0.15 ? life / 0.15 : (1 - life) / 0.85) * rubEnv;
          f.mesh.scale.setScalar(f.baseScale * (0.65 + 0.35 * (1 - life)));
          f.mat.opacity = fade * 0.88;
        }
      }
    } else if (this.footRubFlakesGroup) {
      this.footRubFlakesGroup.visible = false;
    }

    if (this.eatingSnackGroup) {
      this.eatingSnackGroup.visible = eating && !roasting && this.currentEatingSnackId !== null;
    }

    if (eating && !sleeping && !knockedDown) {
      this.ensureEatingCrumbs();
      if (this.eatingCrumbsGroup) {
        this.eatingCrumbsGroup.visible = true;
        for (const c of this.eatingCrumbs) {
          const life = (elapsed * 1.45 + c.phase) % 1;
          c.mesh.position.set(
            c.vx * life,
            c.vy * Math.sin(life * Math.PI) - 0.18 * life * life,
            c.vz * life
          );
          c.mesh.rotation.set(life * 5.2, life * 4.1, life * 3.3);
          c.mat.color.copy(this.eatingCrumbColor);
          const fade = life < 0.15 ? life / 0.15 : (1 - life) / 0.85;
          c.mat.opacity = fade * 0.92;
          c.mesh.scale.setScalar(c.baseScale * (0.7 + 0.35 * (1 - life)));
        }
      }
    } else if (this.eatingCrumbsGroup) {
      this.eatingCrumbsGroup.visible = false;
    }

    if (this.sweatGroup && this.sweating && !sleeping) {
      this.sweatGroup.visible = true;
      for (const d of this.sweatDrops) {
        const t = ((elapsed * 1.65 + d.phase) % 1);
        d.mesh.position.set(
          d.baseX + (d.baseX > 0 ? 1 : -1) * Math.sin(t * Math.PI) * 0.025,
          d.baseY - t * 0.22,
          d.baseZ
        );
        const pop = t < 0.2 ? t / 0.2 : t > 0.82 ? (1 - t) / 0.18 : 1;
        d.mesh.scale.set(0.72 * d.scale * pop, 1.35 * d.scale * pop, 0.68 * d.scale * pop);
      }
    } else if (this.sweatGroup) {
      this.sweatGroup.visible = false;
    }

    if (this.smokeGroup && this.smokingProp && !sleeping) {
      this.smokeGroup.visible = true;
      const cycle = (elapsed * 0.28) % 1;
      const puffing = cycle > 0.62 && cycle < 0.86;
      if (this.cigaretteEmberMat) {
        this.cigaretteEmberMat.emissiveIntensity = puffing ? 2.6 + Math.sin(elapsed * 24) * 0.5 : 1.0;
      }
      for (const p of this.smokePuffs) {
        const life = (elapsed * 0.55 + p.phase) % 1;
        const driftX = 0.09 + Math.sin(elapsed * 1.9 + p.phase * 6) * 0.08 + life * 0.14;
        const driftZ = 0.34 + life * 0.22;
        p.mesh.position.set(driftX, 0.26 + life * 0.68, driftZ);
        const s = 0.55 + life * 1.75;
        p.mesh.scale.setScalar(s);
        const fade = life < 0.18 ? life / 0.18 : (1 - life) / 0.82;
        p.mat.opacity = fade * (puffing ? 0.5 : 0.32);
      }
    } else if (this.smokeGroup) {
      this.smokeGroup.visible = false;
    }

    if (this.mulledWineMugGroup && this.mulledWineProp && !sleeping) {
      this.mulledWineMugGroup.visible = true;
      for (const p of this.mulledWineSteamPuffs) {
        const life = (elapsed * 0.65 + p.phase) % 1;
        p.mesh.position.set(
          Math.sin(elapsed * 2.4 + p.phase * 6) * 0.03,
          0.12 + life * 0.32,
          Math.cos(elapsed * 2.1 + p.phase * 5) * 0.025
        );
        p.mesh.scale.setScalar(0.5 + life * 1.25);
        const fade = life < 0.2 ? life / 0.2 : (1 - life) / 0.8;
        p.mat.opacity = fade * 0.44;
      }
    } else if (this.mulledWineMugGroup) {
      this.mulledWineMugGroup.visible = false;
    }

    const canShowWalkTreat =
      this.walkTreatKind !== null &&
      !sleeping &&
      !knockedDown &&
      !driving &&
      !biking &&
      !bathing &&
      !screaming &&
      !helicopter &&
      !supermanFly &&
      kungfu === 'none' &&
      !roasting &&
      !fishing &&
      !pushing &&
      !carrying &&
      !tidying &&
      !takingPhoto &&
      champagneMode === 'none' &&
      !drinkingMulledWine &&
      !pouringMulledWine &&
      !cooking &&
      !repairing &&
      !eating &&
      !laisee &&
      !smoking &&
      !thorStrike &&
      fireworkAction === 'none';

    const clampedTreatProgress = THREE.MathUtils.clamp(walkTreatProgress, 0, 1);
    if (this.walkTreatIceCreamGroup) {
      const showIceCream = canShowWalkTreat && this.walkTreatKind === 'iceCream';
      this.walkTreatIceCreamGroup.visible = showIceCream;
      if (showIceCream && this.walkTreatIceCreamSwirls) {
        const swirlScale = Math.max(0.24, 1 - clampedTreatProgress * 0.76);
        this.walkTreatIceCreamSwirls.scale.setScalar(swirlScale);
      }
    }
    if (this.walkTreatBobaGroup) {
      const showBoba = canShowWalkTreat && this.walkTreatKind === 'boba';
      this.walkTreatBobaGroup.visible = showBoba;
      if (showBoba && this.walkTreatBobaTeaMesh) {
        const fillRatio = Math.max(0.2, 1 - clampedTreatProgress * 0.8);
        this.walkTreatBobaTeaMesh.scale.y = fillRatio;
        this.walkTreatBobaTeaMesh.position.y = 0.014 + fillRatio * 0.089;
      }
    }

    if (this.mulledWinePitcherGroup && this.mulledWinePitcherProp && !sleeping) {
      this.mulledWinePitcherGroup.visible = true;
      if (this.mulledWineStreamMesh) {
        this.mulledWineStreamMesh.visible = pouringMulledWine;
        if (pouringMulledWine) {
          const pulse = 0.86 + Math.sin(elapsed * 18) * 0.14;
          this.mulledWineStreamMesh.scale.set(pulse, 1, pulse);
        }
      }
    } else if (this.mulledWinePitcherGroup) {
      this.mulledWinePitcherGroup.visible = false;
    }

    if (this.champagneBottleGroup && this.champagneBottleProp && !sleeping) {
      this.champagneBottleGroup.visible = true;
      // Tilt bottle skyward & outward when shaking/popping, and downward past horizontal when pouring!
      const isPouringChampagne = champagneMode === 'pour' || champagneMode === 'pourSelf';
      const targetBottleRotX =
        champagneMode === 'pour'
          ? Math.PI * 1.15
          : champagneMode === 'pourSelf'
            ? Math.PI * 1.14
            : champagneMode === 'pop'
              ? Math.PI * 0.72
              : champagneMode === 'shake'
                ? Math.PI * 0.68
                : Math.PI * 0.36;
      const targetBottleRotZ = champagneMode === 'pourSelf' ? 0.56 : 0.1;
      const bk = 1 - Math.exp(-12 * dt);
      this.champagneBottleGroup.rotation.x = THREE.MathUtils.lerp(
        this.champagneBottleGroup.rotation.x,
        targetBottleRotX,
        bk
      );
      this.champagneBottleGroup.rotation.z = THREE.MathUtils.lerp(
        this.champagneBottleGroup.rotation.z,
        targetBottleRotZ,
        bk
      );
      if (this.champagnePourStreamMesh) {
        const bottleTiltedDown = this.champagneBottleGroup.rotation.x > Math.PI * 0.9;
        const showStream = isPouringChampagne && bottleTiltedDown;
        this.champagnePourStreamMesh.visible = showStream;
        if (showStream) {
          const pulse = 0.82 + Math.sin(elapsed * 22) * 0.18;
          if (this.champagnePourPivot) {
            this.champagneBottleGroup.updateWorldMatrix(true, false);
            this.champagneBottleGroup.getWorldQuaternion(this._champagneBottleWorldQuat);
            this.champagnePourPivot.updateWorldMatrix(false, false);
            this.champagnePourPivot.getWorldPosition(this._champagneMuzzleWorld);

            let hasAccurateTarget = false;
            if (champagneMode === 'pourSelf') {
              hasAccurateTarget = this.getChampagneFluteRimWorldPosition(this._champagneTargetWorld);
            } else if (champagnePourTarget) {
              this._champagneTargetWorld.copy(champagnePourTarget);
              hasAccurateTarget = true;
            }

            if (hasAccurateTarget && this._champagneTargetWorld.y < this._champagneMuzzleWorld.y - 0.03) {
              this._champagneStreamDir.subVectors(
                this._champagneTargetWorld,
                this._champagneMuzzleWorld
              );
              const worldDist = THREE.MathUtils.clamp(this._champagneStreamDir.length(), 0.1, 1.35);
              this._champagneStreamDir.normalize();
              this._champagneStreamWorldQuat.setFromUnitVectors(
                this._champagneDownAxis,
                this._champagneStreamDir
              );
              this.champagnePourPivot.quaternion
                .copy(this._champagneBottleWorldQuat)
                .invert()
                .multiply(this._champagneStreamWorldQuat);
              const localLen = worldDist / Math.max(0.25, this.root.scale.y);
              this.champagnePourStreamMesh.position.set(0, -localLen * 0.5, 0);
              this.champagnePourStreamMesh.rotation.set(0, 0, 0);
              this.champagnePourStreamMesh.scale.set(pulse, localLen / 0.38, pulse);
            } else {
              this.champagnePourPivot.quaternion
                .copy(this._champagneBottleWorldQuat)
                .invert()
                .multiply(this.root.quaternion);
              this.champagnePourStreamMesh.position.set(0, -0.188, 0.0265);
              this.champagnePourStreamMesh.rotation.set(-0.14, 0, 0);
              this.champagnePourStreamMesh.scale.set(pulse, 1, pulse);
            }
          } else {
            this.champagnePourStreamMesh.scale.set(pulse, 1, pulse);
          }
        }
      }
      // Animate popped cork launching upward & tumbling away!
      if (this.champagneCorkPopped && this.champagneCorkMesh) {
        this.champagneCorkTimer += dt;
        const ct = this.champagneCorkTimer;
        if (ct < 1.35) {
          this.champagneCorkMesh.visible = true;
          this.champagneCorkMesh.position.set(
            ct * 0.32,
            0.365 + ct * 3.1 - 0.5 * 5.2 * ct * ct,
            ct * 0.28
          );
          this.champagneCorkMesh.rotation.x = ct * 14;
          this.champagneCorkMesh.rotation.z = ct * 10;
        } else {
          this.champagneCorkMesh.visible = false;
        }
      }
      // Animate sparkling foam & bubble spray burst!
      if (this.champagneSprayBurstGroup && this.champagneSprayBurstGroup.visible) {
        let anyAlive = false;
        for (const p of this.champagneSprayParticles) {
          if (p.life <= 0) continue;
          p.life += dt;
          if (p.life >= p.maxLife) {
            p.life = 0;
            p.mat.opacity = 0;
            p.mesh.scale.setScalar(0.001);
            continue;
          }
          anyAlive = true;
          p.vel.y -= 3.6 * dt;
          p.mesh.position.addScaledVector(p.vel, dt);
          const frac = p.life / p.maxLife;
          p.mat.opacity = (1 - frac) * 0.92;
          p.mesh.scale.setScalar(p.baseScale * (0.45 + Math.sin(frac * Math.PI) * 1.1));
        }
        if (!anyAlive) {
          this.champagneSprayBurstGroup.visible = false;
        }
      }
    } else if (this.champagneBottleGroup) {
      this.champagneBottleGroup.visible = false;
    }

    if (this.champagneFluteGroup && this.champagneFluteProp && !sleeping) {
      this.champagneFluteGroup.visible = true;
      // Keep the flute upright during pourSelf/toast, and gently tilt toward mouth during sip!
      const targetFluteRotX =
        champagneMode === 'sip'
          ? Math.PI * 0.66
          : champagneMode === 'toast'
            ? Math.PI * 0.52
            : Math.PI * 0.4;
      this.champagneFluteGroup.rotation.x = THREE.MathUtils.lerp(
        this.champagneFluteGroup.rotation.x,
        targetFluteRotX,
        1 - Math.exp(-10 * dt)
      );
    } else if (this.champagneFluteGroup) {
      this.champagneFluteGroup.visible = false;
    }

    // Golden-yellow glowing Superman aura surrounding the bunny while superman-flying!
    if (supermanFly) {
      if (!this.supermanAuraGroup) {
        const aura = new THREE.Group();
        aura.position.set(0, 0.35, 0);
        const innerMat = new THREE.MeshBasicMaterial({
          color: '#ffe44d',
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const innerShell = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 14), innerMat);
        innerShell.scale.set(0.92, 1.58, 0.92);
        const outerMat = new THREE.MeshBasicMaterial({
          color: '#ffb81c',
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const outerShell = new THREE.Mesh(new THREE.SphereGeometry(0.94, 18, 14), outerMat);
        outerShell.scale.set(0.96, 1.72, 0.96);
        aura.add(innerShell, outerShell);

        const ringMat = new THREE.MeshBasicMaterial({
          color: '#fff27a',
          transparent: true,
          opacity: 0.62,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const ringGeo = new THREE.TorusGeometry(0.58, 0.032, 8, 24);
        this.supermanAuraRings = [];
        for (let r = 0; r < 2; r++) {
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = Math.PI / 2;
          aura.add(ring);
          this.supermanAuraRings.push(ring);
        }
        this.bodyGroup.add(aura);
        this.supermanAuraGroup = aura;
      }
      this.supermanAuraGroup.visible = true;
      const pulse = 1.0 + Math.sin(elapsed * 14) * 0.07;
      this.supermanAuraGroup.scale.setScalar(pulse);
      for (let r = 0; r < this.supermanAuraRings.length; r++) {
        const phase = (elapsed * 3.2 + r * 0.5) % 1;
        const ring = this.supermanAuraRings[r];
        ring.position.y = 0.75 - phase * 1.65;
        ring.scale.setScalar(0.75 + Math.sin(phase * Math.PI) * 0.45);
      }
    } else if (this.supermanAuraGroup) {
      this.supermanAuraGroup.visible = false;
    }

    if (this.proposalRingGroup && this.proposalRingProp && !sleeping) {
      this.proposalRingGroup.visible = true;
      if (this.proposalRingDiamondMat) {
        this.proposalRingDiamondMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 7.5) * 0.55;
      }
      if (this.proposalRingSparkle) {
        const s = 0.85 + Math.sin(elapsed * 8.5) * 0.35;
        this.proposalRingSparkle.scale.setScalar(s);
        this.proposalRingSparkle.rotation.y = elapsed * 2.4;
      }
    } else if (this.proposalRingGroup) {
      this.proposalRingGroup.visible = false;
    }

    if (thorStrike) {
      // Heroic Thor lightning power-up pose: arms raised high to the sky + electric tremble!
      const zap = Math.sin(elapsed * 52) * 0.12;
      leftArmX = -2.65 + zap;
      rightArmX = -2.65 - zap;
      leftArmZ = -0.35;
      rightArmZ = 0.35;
      leftLegTarget = -0.15;
      rightLegTarget = 0.15;
      bodyPitch = -0.12;
      bodyRoll = zap * 0.6;
      headRoll = -zap;
      headPitch = -0.22;
    } else if (knockedDown) {
      // Dramatic plushie tumble flat on the ground, paws & legs flailing helplessly!
      const flail = Math.sin(elapsed * 18 + this.idleOffset);
      leftArmX = -0.9 + flail * 0.65;
      rightArmX = -0.9 - flail * 0.65;
      leftArmZ = -0.75;
      rightArmZ = 0.75;
      leftLegTarget = flail * 0.55;
      rightLegTarget = -flail * 0.55;
      bodyPitch = 0;
      bodyRoll = flail * 0.1;
      headRoll = flail * 0.16;
    } else if (pushing) {
      // Mischievous double-paw shove / poke forward!
      const poke = Math.sin(elapsed * 22);
      leftArmX = -1.62 + poke * 0.24;
      rightArmX = -1.62 - poke * 0.24;
      leftArmZ = -0.15;
      rightArmZ = 0.15;
      bodyPitch = 0.24;
      bodyRoll = poke * 0.06;
      leftLegTarget = -0.12;
      rightLegTarget = 0.12;
    } else if (laisee) {
      // Eagerly reaching both paws out to ask for or count 人情利是!
      if (sitting) {
        leftLegTarget = -1.46;
        rightLegTarget = -1.46;
      }
      const bob = Math.sin(elapsed * 7.5) * 0.14;
      leftArmX = -1.35 + bob;
      rightArmX = -1.35 - bob;
      leftArmZ = 0.22;
      rightArmZ = -0.22;
      bodyPitch = 0.12;
      headRoll = Math.sin(elapsed * 4.5) * 0.14;
    } else if (kungfu === 'stance') {
      // Classic Wong Fei-hung martial arts guard stance!
      leftArmX = -1.78;
      leftArmZ = -0.25;
      rightArmX = -0.45;
      rightArmZ = 0.72;
      leftLegTarget = -0.32;
      rightLegTarget = 0.28;
      bodyPitch = 0.08;
      bodyRoll = -0.14;
      headRoll = 0.1;
    } else if (kungfu === 'flyingKick') {
      // Iconic Shadowless Flying Kick (佛山無影腳)!
      const rapidKick = Math.sin(elapsed * 26);
      leftLegTarget = rapidKick > 0 ? -1.68 : -0.35;
      rightLegTarget = rapidKick > 0 ? -0.35 : -1.68;
      leftArmX = -0.9;
      rightArmX = 0.55;
      leftArmZ = -0.85;
      rightArmZ = 0.85;
      bodyPitch = -0.34;
      bodyRoll = rapidKick * 0.18;
      headRoll = -rapidKick * 0.1;
    } else if (kungfu === 'punch') {
      // Wing Chun / boxing wooden dummy rapid straight punches (連環直拳)!
      const combo = Math.sin(elapsed * 20 + this.idleOffset);
      leftArmX = -1.68 + combo * 0.62;
      rightArmX = -1.68 - combo * 0.62;
      leftArmZ = 0.16 - Math.max(0, combo) * 0.24;
      rightArmZ = -0.16 + Math.max(0, -combo) * 0.24;
      leftLegTarget = -0.26;
      rightLegTarget = 0.26;
      bodyPitch = 0.16;
      bodyRoll = combo * 0.16;
      headRoll = -combo * 0.08;
    } else if (kungfu === 'kick') {
      // Snappy alternating martial arts wooden dummy kicks (連環踢腿)!
      const kickCycle = Math.sin(elapsed * 14 + this.idleOffset);
      const kickPhase = kickCycle > 0 ? Math.pow(kickCycle, 0.7) : -Math.pow(-kickCycle, 0.7);
      leftLegTarget = kickPhase > 0 ? -1.55 * kickPhase : 0.22;
      rightLegTarget = kickPhase < 0 ? 1.55 * kickPhase : 0.22;
      leftArmX = -1.35;
      rightArmX = -1.15;
      leftArmZ = -0.45;
      rightArmZ = 0.45;
      bodyPitch = -0.22 * Math.abs(kickPhase);
      bodyRoll = -kickPhase * 0.22;
      headRoll = kickPhase * 0.1;
    } else if (supermanFly) {
      // Streamlined ears swept back in the wind during Superman flight!
      const sAlpha = 1 - Math.exp(-14 * dt);
      this.leftEarPivot.rotation.x = THREE.MathUtils.lerp(this.leftEarPivot.rotation.x, -0.55, sAlpha);
      this.rightEarPivot.rotation.x = THREE.MathUtils.lerp(this.rightEarPivot.rotation.x, -0.55, sAlpha);
      this.leftEarPivot.rotation.z = THREE.MathUtils.lerp(this.leftEarPivot.rotation.z, 0.16, sAlpha);
      this.rightEarPivot.rotation.z = THREE.MathUtils.lerp(this.rightEarPivot.rotation.z, -0.16, sAlpha);
    } else if (helicopter) {
      // Splay ears horizontally like propeller blades and spin rapidly!
      // Temporarily hide top-of-head hats & show right ear to prevent clipping with spinning ears
      this.rightEarPivot.visible = true;
      if (this.equippedHeadId && this.equippedHeadId !== 'head_sunglasses') {
        this.equippedHeadSlot.visible = false;
        for (const obj of this.defaultHeadAccessories) obj.visible = false;
      }
      const splayAlpha = 1 - Math.exp(-14 * dt);
      this.leftEarPivot.rotation.z = THREE.MathUtils.lerp(this.leftEarPivot.rotation.z, 1.38, splayAlpha);
      this.rightEarPivot.rotation.z = THREE.MathUtils.lerp(this.rightEarPivot.rotation.z, -1.38, splayAlpha);
      this.leftEarPivot.rotation.x = THREE.MathUtils.lerp(this.leftEarPivot.rotation.x, 0.15, splayAlpha);
      this.rightEarPivot.rotation.x = THREE.MathUtils.lerp(this.rightEarPivot.rotation.x, -0.15, splayAlpha);
      this.earRotorGroup.rotation.y += dt * 26;
    } else {
      // Restore headwear & ear visibility after helicopter mode
      this.equippedHeadSlot.visible = true;
      if (this.hidesRightEarForHat) {
        this.rightEarPivot.visible = false;
      }
      if (
        (this.equippedHeadId === 'head_santa_hat' && this.config.outfitStyle === 'santa') ||
        (this.equippedHeadId === 'head_flower_blue' && this.config.headFlower) ||
        (this.equippedHeadId === 'head_bride_veil' && this.config.outfitStyle === 'bride')
      ) {
        for (const obj of this.defaultHeadAccessories) obj.visible = true;
      }
      const restLeftZ = sleeping
        ? 1.12
        : screaming
          ? 0.04 + Math.sin(elapsed * 34) * 0.08
          : isWeirdFace
            ? 0.34 + Math.sin(elapsed * 6.5 + this.idleOffset) * 0.09
            : 0.1;
      const restRightZ = sleeping
        ? -1.12
        : screaming
          ? -0.04 - Math.sin(elapsed * 34) * 0.08
          : isWeirdFace
            ? -0.56 - Math.cos(elapsed * 7.2 + this.idleOffset) * 0.1
            : this.config.floppyRightEar
              ? -1.25
              : -0.1;
      const earChew = eating && !sleeping && !isWeirdFace ? Math.sin(elapsed * 9.5 + this.idleOffset) * 0.09 : 0;
      const restLeftX = sleeping
        ? 0.16
        : screaming
          ? -0.18 + Math.sin(elapsed * 38) * 0.08
          : isWeirdFace
            ? 0.14 + Math.sin(elapsed * 8) * 0.06
            : this.earBounce + earSway + earChew;
      const restRightX = sleeping
        ? 0.16
        : screaming
          ? -0.18 - Math.sin(elapsed * 38) * 0.08
          : isWeirdFace
            ? -0.1 + Math.cos(elapsed * 8) * 0.06
            : this.config.floppyRightEar
              ? 0.28 + earChew * 0.5
              : this.earBounce - earSway * 0.8 + earChew;
      const returnAlpha = 1 - Math.exp(-10 * dt);
      this.leftEarPivot.rotation.z = THREE.MathUtils.lerp(this.leftEarPivot.rotation.z, restLeftZ, returnAlpha);
      this.rightEarPivot.rotation.z = THREE.MathUtils.lerp(this.rightEarPivot.rotation.z, restRightZ, returnAlpha);
      this.leftEarPivot.rotation.x = THREE.MathUtils.lerp(this.leftEarPivot.rotation.x, restLeftX, returnAlpha);
      this.rightEarPivot.rotation.x = THREE.MathUtils.lerp(this.rightEarPivot.rotation.x, restRightX, returnAlpha);
      // Smoothly unwind rotor back to front-facing 0
      const rotorDiff = Math.atan2(
        Math.sin(-this.earRotorGroup.rotation.y),
        Math.cos(-this.earRotorGroup.rotation.y)
      );
      this.earRotorGroup.rotation.y += rotorDiff * (1 - Math.exp(-10 * dt));
    }

    // Fluffy tail wiggle
    this.tailMesh.rotation.y =
      Math.sin(elapsed * (6 + sprintBoost * 8) + this.idleOffset) *
      (0.12 + Math.min(moveFactor, 1.5) * 0.2 + sprintBoost * 0.25);

    // Squash & stretch on hop / land (suppressed when seated so butt stays locked flush on the seat!)
    const baseScale = this.config.scale ?? 1;
    let sy = 1;
    let sxz = 1;
    if (isSeatedPose) {
      this.squashTimer = 0;
    } else if (this.squashTimer > 0) {
      this.squashTimer = Math.max(0, this.squashTimer - dt);
      const t = Math.sin((this.squashTimer / 0.22) * Math.PI);
      sy = 1 - t * 0.14;
      sxz = 1 + t * 0.09;
    } else if (!isGrounded) {
      const stretch = THREE.MathUtils.clamp(Math.abs(verticalVelocity) * 0.02, 0, 0.14);
      sy = 1 + stretch;
      sxz = 1 - stretch * 0.5;
    }
    this.visualRoot.scale.set(baseScale * sxz, baseScale * sy, baseScale * sxz);

    // Smoothly lie down when tucked in bed or knocked down on the ground, upright otherwise
    const targetLieAngle = sleeping || knockedDown ? -Math.PI / 2 : 0;
    this.visualRoot.rotation.x = THREE.MathUtils.lerp(
      this.visualRoot.rotation.x,
      targetLieAngle,
      1 - Math.exp(-(knockedDown ? 15 : 10) * dt)
    );
    const targetVisualY = knockedDown ? 0.26 : 0;
    this.visualRoot.position.y = THREE.MathUtils.lerp(
      this.visualRoot.position.y,
      targetVisualY,
      1 - Math.exp(-14 * dt)
    );

    // Cozy tucked-in quilted blanket whenever ANY rabbit is sleeping (beds, futons, bench, yard)!
    const wantBlanket = sleeping && !knockedDown;
    if (wantBlanket || this.sleepBlanketProgress > 0.01) {
      const blanket = this.ensureSleepBlanket();
      const targetProgress = wantBlanket ? 1 : 0;
      this.sleepBlanketProgress = THREE.MathUtils.lerp(
        this.sleepBlanketProgress,
        targetProgress,
        1 - Math.exp(-(wantBlanket ? 7.5 : 13) * dt)
      );
      if (this.sleepBlanketProgress <= 0.015 && !wantBlanket) {
        this.sleepBlanketProgress = 0;
        blanket.visible = false;
      } else {
        blanket.visible = true;
        const p = this.sleepBlanketProgress;
        const breatheLift = Math.sin(elapsed * 1.9 + this.idleOffset) * 0.028 * p;
        const footRustle = isRubbingFeet ? Math.sin(elapsed * 18) * 0.018 * p : 0;
        blanket.scale.set(
          0.86 + 0.14 * p + footRustle,
          Math.max(0.08, p),
          0.84 + 0.16 * p + breatheLift
        );
        // Anchor cleanly at the ankles (y = 0.22) as the duvet pulls up over the body, leaving feet peeking out!
        blanket.position.y = 0.22 * (1 - p);
      }
    }

    // Subtle pulse on selection ring
    if (this.selectionRing.visible) {
      const pulse = 1 + Math.sin(elapsed * 3.4) * 0.05;
      this.selectionRing.scale.setScalar(pulse);
    }

    // --- FACIAL EXPRESSION CYCLE & CONTEXTUAL OVERRIDES ---
    this.expressionTimer -= dt;
    if (this.expressionTimer <= 0) {
      const pool: RabbitExpression[] = ['neutral', 'happy', 'surprised', 'sleepy', 'blush', 'angry'];
      this.autoExpression = pool[Math.floor(Math.random() * pool.length)];
      this.expressionTimer = 3.2 + Math.random() * 4.5;
    }

    let expr: RabbitExpression = input.expression ?? this.autoExpression;
    if (screaming) {
      expr = 'surprised';
    } else if (thorStrike) {
      expr = 'surprised';
    } else if (sleeping) {
      expr = isRubbingFeet ? 'happy' : 'sleepy';
    } else if (knockedDown) {
      expr = 'surprised';
    } else if (dizzyClamped > 0.48) {
      expr = 'surprised';
    } else if (dizzyClamped > 0.2) {
      expr = 'sleepy';
    } else if (pushing) {
      expr = 'angry';
    } else if (proposing) {
      expr = 'blush';
    } else if (bathing) {
      expr = 'blush';
    } else if (sliding || sitting) {
      expr = input.expression ?? 'happy';
    } else if (laisee) {
      expr = 'blush';
    } else if (kungfu !== 'none') {
      expr = 'angry';
    } else if (helicopter) {
      expr = 'happy';
    } else if (interaction === 'hug') {
      expr = 'blush';
    } else if (interaction === 'fight') {
      expr = 'angry';
    } else if (birdPecked) {
      expr = 'surprised';
    } else if (fishingBite) {
      expr = 'surprised';
    } else if (
      eating ||
      roasting ||
      fishing ||
      feedingDuck ||
      pouringMulledWine ||
      drinkingMulledWine ||
      walkTreat !== null ||
      champagneMode !== 'none' ||
      cooking ||
      ((driving || biking) && moveFactor > 0.35)
    ) {
      expr = 'happy';
    } else if (!isGrounded && verticalVelocity > 4.5) {
      expr = 'surprised';
    } else if (isSneakingWithFlashlight) {
      expr = 'angry';
    }
    this.applyExpression(expr, dt);

    // Override eyes/mouth/blush cleanly for screaming or hilarious weird faces!
    if (screaming) {
      this.leftEye.visible = true;
      this.rightEye.visible = true;
      this.leftBlush.visible = true;
      this.rightBlush.visible = true;
      this.mouthDash.visible = false;
      this.mouthSmile.visible = false;
      this.mouthOpen.visible = true;
      const screamOpen = 1.45 + Math.abs(Math.sin(elapsed * 22)) * 0.45;
      this.mouthOpen.scale.set(1.42, screamOpen, 0.72);
    } else if (isWeirdFace) {
      // Hide normal eyes, blush, and mouths so the hilarious 3D weird-face overlays shine clearly!
      this.leftEye.visible = false;
      this.rightEye.visible = false;
      this.leftBlush.visible = false;
      this.rightBlush.visible = false;
      this.mouthDash.visible = false;
      this.mouthSmile.visible = false;
      this.mouthOpen.visible = false;
    } else {
      this.leftEye.visible = true;
      this.rightEye.visible = true;
      // Visibly chomp/chew mouth open and closed when happily eating!
      if (eating && !sleeping && !knockedDown) {
        const chompWave = Math.sin(elapsed * 18 + this.idleOffset);
        const chompOpen = chompWave > 0.08;
        this.mouthDash.visible = false;
        this.mouthSmile.visible = !chompOpen;
        this.mouthOpen.visible = chompOpen;
        this.mouthOpen.scale.set(1.06, 0.92 + Math.max(0, chompWave) * 0.48, 0.55);
      } else if (walkTreat !== null && !sleeping && !knockedDown) {
        const treatCycle = (elapsed * (sitting ? 0.30 : 0.36) + this.idleOffset * 0.19) % 1;
        const activeSipOrLick = treatCycle > 0.50 && treatCycle < 0.82;
        if (activeSipOrLick && walkTreat === 'boba') {
          this.mouthDash.visible = false;
          this.mouthSmile.visible = false;
          this.mouthOpen.visible = true;
          this.mouthOpen.scale.set(0.56, 0.64, 0.45);
        } else if (activeSipOrLick && walkTreat === 'iceCream') {
          const lickOpen = Math.sin(elapsed * 14 + this.idleOffset) > 0.05;
          this.mouthDash.visible = false;
          this.mouthSmile.visible = !lickOpen;
          this.mouthOpen.visible = lickOpen;
          this.mouthOpen.scale.set(0.84, 0.82, 0.48);
        } else {
          this.mouthOpen.scale.set(0.95, 1.15, 0.45);
        }
      } else {
        this.mouthOpen.scale.set(0.95, 1.15, 0.45);
      }
    }
  }

  /**
   * Returns the scaled vertical offset from `root.position.y` to the rabbit's seated bottom,
   * so placing `root.position.y = seatSurfaceY - getSeatedRootOffset()` rests the bunny's butt flush on a seat.
   */
  public getSeatedRootOffset(): number {
    return this.seatedButtLocalY * (this.config.scale ?? 1);
  }

  /** Returns the live world-space position of the upper head / crown (accounts for scale, jump & pitch). */
  public getHeadWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    return this.headGroup.localToWorld(out.set(0, 0.56, 0));
  }

  /** Returns the live world-space position of the rabbit's outstretched right paw. */
  public getRightHandWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    this.root.updateMatrixWorld(true);
    return this.rightArmPivot.localToWorld(out.set(0, -0.52, 0.08));
  }

  /** Immediately snaps the facial expression (no lerp lag) and holds it for `holdDuration` seconds. */
  public snapExpression(expr: RabbitExpression, holdDuration = 5.0): void {
    this.autoExpression = expr;
    this.expressionTimer = holdDuration;
    this.applyExpression(expr, 10);
  }

  private applyExpression(expr: RabbitExpression, dt: number): void {
    const lerpRate = 1 - Math.exp(-14 * dt);

    let eyeSX = 1;
    let eyeSY = 1;
    let showBrows = false;
    let showBlush = false;
    let mouthMode: 'dash' | 'smile' | 'open' = 'dash';

    switch (expr) {
      case 'happy':
        eyeSX = 1.28;
        eyeSY = 0.42;
        showBlush = true;
        mouthMode = 'smile';
        break;
      case 'blush':
        eyeSX = 1.12;
        eyeSY = 1.12;
        showBlush = true;
        mouthMode = 'smile';
        break;
      case 'surprised':
        eyeSX = 1.38;
        eyeSY = 1.38;
        mouthMode = 'open';
        break;
      case 'angry':
        eyeSX = 1.15;
        eyeSY = 0.72;
        showBrows = true;
        mouthMode = 'dash';
        break;
      case 'sleepy':
        eyeSX = 1.38;
        eyeSY = 0.26;
        mouthMode = 'open';
        break;
      default:
        break;
    }

    this.leftEye.scale.x = THREE.MathUtils.lerp(this.leftEye.scale.x, eyeSX, lerpRate);
    this.leftEye.scale.y = THREE.MathUtils.lerp(this.leftEye.scale.y, eyeSY, lerpRate);
    this.rightEye.scale.x = THREE.MathUtils.lerp(this.rightEye.scale.x, eyeSX, lerpRate);
    this.rightEye.scale.y = THREE.MathUtils.lerp(this.rightEye.scale.y, eyeSY, lerpRate);

    this.leftBrow.visible = showBrows;
    this.rightBrow.visible = showBrows;
    this.leftBlush.visible = showBlush;
    this.rightBlush.visible = showBlush;

    this.mouthDash.visible = mouthMode === 'dash';
    this.mouthSmile.visible = mouthMode === 'smile';
    this.mouthOpen.visible = mouthMode === 'open';
  }

  private lodDetailVisible = true;
  private lodShadowsEnabled = true;

  /**
   * Distance-based LOD control for faraway rabbits:
   * - hides tiny silhouette-free details (tail, fine accessories) when distant
   * - disables shadow casting outside the directional shadow frustum / mid-range
   */
  public setLodState(detailVisible: boolean, castShadows: boolean): void {
    if (this.lodDetailVisible !== detailVisible) {
      this.lodDetailVisible = detailVisible;
      this.tailMesh.visible = detailVisible;
      this.equippedBagSlot.visible = detailVisible;
      this.equippedNeckSlot.visible = detailVisible;
      for (let i = 0; i < this.defaultBagAccessories.length; i++) {
        this.defaultBagAccessories[i].visible = detailVisible && !this.equippedBagId;
      }
    }
    if (this.lodShadowsEnabled !== castShadows) {
      this.lodShadowsEnabled = castShadows;
      this.root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (castShadows) {
          if (mesh.userData._origCastShadow) {
            mesh.castShadow = true;
          }
        } else if (mesh.castShadow) {
          mesh.userData._origCastShadow = true;
          mesh.castShadow = false;
        }
      });
    }
  }
}
